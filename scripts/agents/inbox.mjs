// The inbox: what the weekly GitHub collectors found, kept as small JSON files in the repository (data/inbox/<agent>/<date>.json) and
// proposed through a pull request. Merging the pull request is the acceptance; the server then stages the files in the Agents tab.
// Facts only (identifier, title, year, links): no passage of a source's text is stored. Pure functions plus two file helpers, so they are tested.
import { existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

export const INBOX='data/inbox'
const KINDS=new Set(['candidate','idea','finding'])
const seenFile=dir=>join(dir,'seen.json')
export const seenKey=item=>`${item.kind}\n${item.key}`

export const readSeen=(dir=INBOX)=>existsSync(seenFile(dir))?JSON.parse(readFileSync(seenFile(dir),'utf8')):{}
export const listInboxFiles=(dir=INBOX)=>!existsSync(dir)?[]:readdirSync(dir,{withFileTypes:true}).filter(d=>d.isDirectory()).flatMap(d=>readdirSync(join(dir,d.name)).filter(f=>f.endsWith('.json')).sort().map(f=>join(dir,d.name,f)))
export const readInbox=(dir=INBOX)=>listInboxFiles(dir).map(file=>({file,...JSON.parse(readFileSync(file,'utf8'))}))

// What is wrong with one inbox file? An empty list means it may be merged.
export const inboxProblems=file=>{
  const out=[],items=Array.isArray(file?.items)?file.items:null
  if(!file||typeof file!=='object')return ['not an object']
  if(typeof file.agent!=='string'||!file.agent)out.push('missing agent')
  if(!/^\d{4}-\d{2}-\d{2}$/.test(file.date||''))out.push('missing date')
  if(!items)return [...out,'items is not a list']
  if(items.length>500)out.push(`too many items (${items.length}, at most 500 per file)`)
  const keys=new Set()
  items.forEach((item,i)=>{
    const where=`item ${i+1}`
    if(!KINDS.has(item?.kind))out.push(`${where}: unknown kind`)
    if(typeof item?.key!=='string'||!item.key.trim())out.push(`${where}: missing key`)
    else{if(keys.has(seenKey(item)))out.push(`${where}: duplicate key ${item.key}`);keys.add(seenKey(item))}
    const p=item?.payload
    if(!p||typeof p!=='object'||Array.isArray(p))return void out.push(`${where}: missing payload`)
    if(item.kind==='candidate'){
      if(!p.title?.en)out.push(`${where}: candidate needs an English title`)
      if(!/^https:\/\//.test(p.source?.url||''))out.push(`${where}: candidate needs an https source link`)
      if(p.checks?.decision==='reject')out.push(`${where}: a rejected candidate must not be in the inbox`)
    }
    if(JSON.stringify(p).length>4000)out.push(`${where}: payload is too long (facts only, no source text)`)
  })
  return out
}

// Run the checks the Verifier runs on a candidate and keep only those that are not rejected; the rest go to the report with their reasons.
export const screenItems=(items,{verify,index,seen={}})=>{
  const keep=[],rejected=[],already=[],thisRun=new Set()
  for(const item of items){
    // A source can return one thing several times (Wikidata lists a person once per occupation or birthplace); keep the first.
    if(seen[seenKey(item)]||thisRun.has(seenKey(item))){already.push(item.key);continue}
    thisRun.add(seenKey(item))
    if(item.kind!=='candidate'){keep.push(item);continue}
    const r=verify(item.payload,index)
    if(r.decision==='reject'){rejected.push({key:item.key,title:item.payload.title?.en||item.key,reasons:r.reasons});continue}
    keep.push({...item,payload:{...item.payload,checks:{decision:r.decision,reasons:r.reasons,flags:r.flags,licence:r.gate?{status:r.gate.status,licence:r.gate.licence,use:r.gate.use}:null}}})
  }
  return {keep,rejected,already}
}

export const writeInboxFile=({dir=INBOX,agent,date,summary,items,rejected})=>{
  mkdirSync(join(dir,agent),{recursive:true})
  const file=join(dir,agent,`${date}.json`),seen=readSeen(dir)
  for(const item of items)seen[seenKey(item)]=date
  writeFileSync(file,JSON.stringify({agent,date,summary,items,rejected:(rejected||[]).slice(0,200)},null,1)+'\n')
  writeFileSync(seenFile(dir),JSON.stringify(Object.fromEntries(Object.entries(seen).sort()),null,0)+'\n')
  return file
}

// On the server: stage the merged inbox files in the Agents tab as proposed items. Idempotent (a key is stored once), so it can run every cycle.
export const importInbox=async(store,{dir=INBOX,log=()=>{}}={})=>{
  let added=0
  for(const file of readInbox(dir)){
    if(inboxProblems(file).length){log(`Skipped ${file.file}: ${inboxProblems(file)[0]}`);continue}
    added+=await store.saveItems({id:null,agent:file.agent},file.items.map(i=>({...i,agent:file.agent})))
  }
  if(added)log(`Staged ${added} new item(s) from the inbox.`)
  return added
}
