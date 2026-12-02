// Pure helpers for the Karnataka bird checklist import (scripts/import-bird-checklist.mjs), so they can be tested without the network.
export function parseCsv(text){
  const rows=[];let row=[],field='',quoted=false
  for(let i=0;i<text.length;i++){
    const c=text[i]
    if(quoted){if(c==='"'){if(text[i+1]==='"'){field+='"';i++}else quoted=false}else field+=c}
    else if(c==='"')quoted=true
    else if(c===','){row.push(field);field=''}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(field);field='';if(row.some(v=>v!==''))rows.push(row);row=[]}
    else field+=c
  }
  if(field!==''||row.length){row.push(field);if(row.some(v=>v!==''))rows.push(row)}
  return rows
}
const clean=v=>String(v??'').normalize('NFC').trim()
export const normSci=v=>clean(v).toLowerCase().replace(/\s+/g,' ')
export const normEn=v=>clean(v).toLowerCase().replace(/[’']/g,'').replace(/[-–/]/g,' ').replace(/\s+/g,' ').trim()
const IUCN={CR:'Critically Endangered',EN:'Endangered',VU:'Vulnerable',NT:'Near Threatened',LC:'Least Concern'}

// Rows to one entry per species (Sl. No.). A row with a subspecies code other than "a" is a subspecies of the species on its "a" row
// (or, when there is no "a" row, of the previous row with the same Sl. No.), and hangs under it.
export function toEntries(csvRows){
  const [header,...rows]=csvRows,col=Object.fromEntries(header.map((h,i)=>[clean(h),i])),get=(r,n)=>clean(r[col[n]])
  const entries=[],bySl=new Map()
  for(const r of rows){
    const sl=Number(get(r,'Sl. No.')),code=get(r,'Subspecies Code'),sci=get(r,'Scientific Name')
    if(!Number.isFinite(sl)||!sci)continue
    const kn=get(r,'Kannada Name'),en=get(r,'Common English Name')
    if(code&&!/a$/.test(code)){const parent=bySl.get(sl);if(parent)parent.subspecies.push({code,scientificName:sci,en,kn});continue}
    const iucnCode=get(r,'IUCN Code'),note=get(r,'Notes')
    const entry={sl,scientificName:sci,en,kn,groupNo:Number(get(r,'Group No.'))||null,groupEn:get(r,'Group (English)'),groupKn:get(r,'Group (Kannada)'),order:get(r,'Order'),family:get(r,'Family'),subfamily:get(r,'Subfamily')||null,
      iucn:{code:iucnCode,status:get(r,'IUCN Status')||IUCN[iucnCode]||''},subspecies:[],...(code?{code}:{})}
    // Notes in the workbook record corrections to the source PDF's numbering and spelling; kept out of the public record.
    if(note&&!/PDF/i.test(note))entry.note=note
    bySl.set(sl,entry);entries.push(entry)
  }
  return entries
}

export function indexBirds(birds){
  const bySci=new Map(),byEn=new Map(),byKey=new Map()
  for(const b of birds){
    bySci.set(normSci(b.scientificName),b);byKey.set(b.gbifKey,b)
    const en=normEn(b.name?.en);if(en)byEn.set(en,byEn.has(en)?null:b) // null marks an English name used by two of ours, which cannot decide a match
  }
  return {bySci,byEn,byKey}
}
// Do two scientific names share the species epithet (only the genus changed)? Endings differ with the genus's gender (striata, striatus), so
// the longest shared start is compared. Names whose epithets differ are renamings or splits and need an English-name agreement to merge.
export const sameEpithet=(a,b)=>{
  const x=normSci(a).split(' ').pop(),y=normSci(b).split(' ').pop();if(!x||!y)return false
  if(x===y)return true
  let n=0;while(n<x.length&&n<y.length&&x[n]===y[n])n++
  return n>=5&&n>=Math.min(x.length,y.length)-3
}
// Which of our records is this entry? Scientific name, then GBIF's accepted species for the name (renamed species), then English name.
// Each of our records can be claimed once; a second claim is reported as a conflict and the entry is then treated as new.
export function matchEntries(entries,index,gbifKeys={}){
  const claimed=new Map(),out=[]
  for(const e of entries){
    let hit=null,by=null,similarTo=null
    const sci=index.bySci.get(normSci(e.scientificName))
    if(sci){hit=sci;by='scientific-name'}
    else{
      const key=gbifKeys[normSci(e.scientificName)]?.key
      if(key&&index.byKey.has(key)){
        const cand=index.byKey.get(key)
        // GBIF's backbone lumps some species that checklists split, so a different epithet is merged only when the English names agree too.
        if(sameEpithet(e.scientificName,cand.scientificName)||normEn(e.en)===normEn(cand.name?.en)){hit=cand;by='gbif-accepted-name'}
        else similarTo=cand
      }
      if(!hit){const en=index.byEn.get(normEn(e.en));if(en){hit=en;by='english-name';similarTo=null}}
    }
    let conflict=null
    if(hit&&claimed.has(hit.gbifKey)){conflict=`also claimed by Sl. No. ${claimed.get(hit.gbifKey)}`;hit=null;by=null}
    if(hit)claimed.set(hit.gbifKey,e.sl)
    const g=gbifKeys[normSci(e.scientificName)]
    out.push({sl:e.sl,gbifKey:hit?.gbifKey??null,ourName:hit?.scientificName??null,by,...(conflict?{conflict}:{}),...(similarTo&&!hit?{similarTo:similarTo.scientificName}:{}),newGbifKey:!hit&&g?.key&&!index.byKey.has(g.key)?g.key:null,gbifMatch:g?{matchType:g.matchType,status:g.status,name:g.name}:null})
  }
  return out
}
// A GBIF species/match answer to the one key we trust (the accepted species), or null for a doubtful match.
export const gbifKeyOf=a=>{
  if(!a||a.matchType==='NONE'||a.matchType==='HIGHERRANK')return null
  if((a.confidence??0)<90)return null
  const key=a.speciesKey||a.acceptedUsageKey||a.usageKey
  return key?{key:Number(key),matchType:a.matchType,status:a.status,name:a.scientificName||a.canonicalName}:null
}
