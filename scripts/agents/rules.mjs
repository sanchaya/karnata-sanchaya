// The decisions agents make, as plain functions (docs/agents.md). Code decides; a model may only be asked a narrow yes or no.
export const KARNATAKA_BOX={lng:[74,78.7],lat:[11.4,18.6]}
export const inKarnataka=([lng,lat])=>Number.isFinite(lng)&&Number.isFinite(lat)&&lng>=KARNATAKA_BOX.lng[0]&&lng<=KARNATAKA_BOX.lng[1]&&lat>=KARNATAKA_BOX.lat[0]&&lat<=KARNATAKA_BOX.lat[1]

export const normName=value=>String(value||'').normalize('NFKD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9ಀ-೿]+/g,' ').trim().replace(/\s+/g,' ')
const tokens=value=>new Set(normName(value).split(' ').filter(t=>t.length>1))
export const jaccard=(a,b)=>{const x=tokens(a),y=tokens(b);if(!x.size||!y.size)return 0;let n=0;for(const t of x)if(y.has(t))n++;return n/(x.size+y.size-n)}

// What the atlas already holds, by normalised name and by Wikidata id, so a candidate that is already known is rejected.
export const buildIndex=(atlas,authors=[])=>{
  const names=new Map(),qids=new Set(),urls=new Set()
  const add=(name,label)=>{const n=normName(name);if(n&&!names.has(n))names.set(n,label)}
  for(const key of ['people','places','works','polities','externalPolities','periodicals'])for(const r of atlas[key]||[]){add(r.name?.en,`${key}:${r.id}`);add(r.name?.kn,`${key}:${r.id}`)}
  for(const s of atlas.sources||[]){add(s.title?.en,`source:${s.id}`);if(s.url)urls.add(s.url)}
  for(const a of authors){add(a.name?.en,`author:${a.id}`);add(a.name?.kn,`author:${a.id}`);if(a.q)qids.add(a.q)}
  return {names,qids,urls}
}

// The licence gate. Facts and links may enter; text may not be copied; CC BY-SA content cannot be merged into the atlas's non-commercial terms (LICENSING.md 3.18).
export const licenceGate=url=>{
  let host='';try{host=new URL(url).hostname}catch{return {status:'blocked',licence:'none',use:'No usable source link.'}}
  if(host==='wikidata.org'||host.endsWith('.wikidata.org'))return {status:'ok',licence:'CC0',use:'Facts may be used as data.'}
  if(host.endsWith('wikipedia.org'))return {status:'flag',licence:'CC BY-SA 4.0',use:'Facts only, in our own words; no text copied.'}
  if(host==='archive.org'||host.endsWith('.archive.org'))return {status:'ok',licence:"Each item's own rights",use:'Pointer only: identifier, title, year; no text copied.'}
  if(host==='palimpsest.world')return {status:'blocked',licence:'CC BY-SA 4.0 content',use:'Link only; cannot be merged into non-commercial terms.'}
  return {status:'flag',licence:'unknown',use:'Check the source terms before use.'}
}

// One candidate in, a decision out: reject (with reasons), flag (for you to look at) or pass. Never accepts anything.
export const verifyCandidate=(candidate,index,{llmSameAs}={})=>{
  const reasons=[],flags=[],p=candidate
  if(!p.title?.en&&!p.title?.kn)return {decision:'reject',reasons:['No title.'],flags,gate:null}
  const gate=licenceGate(p.source?.url)
  if(gate.status==='blocked')reasons.push(`Licence gate: ${gate.use}`)
  if(p.qid&&index.qids.has(p.qid))reasons.push(`Already in the atlas (${p.qid}).`)
  const exact=index.names.get(normName(p.title?.en))||index.names.get(normName(p.title?.kn))
  if(exact)reasons.push(`Same name as ${exact}.`)
  if(p.coords&&p.scope!=='india'&&!inKarnataka(p.coords))reasons.push('Point lies outside Karnataka.')
  if(p.source?.url&&index.urls.has(p.source.url)&&p.entity==='archive-item')reasons.push('Source already cited.')
  if(!reasons.length){
    for(const [name,label] of index.names)if(jaccard(p.title?.en,name)>=0.8){flags.push(`Possible duplicate of ${label}.`);break}
    if(gate.status==='flag')flags.push(`Licence: ${gate.licence}. ${gate.use}`)
    if(llmSameAs?.verdict===true)reasons.push(`The model judged it the same as ${llmSameAs.label}.`)
  }
  return {decision:reasons.length?'reject':flags.length?'flag':'pass',reasons,flags,gate}
}

// When is each scheduled agent due? Builder and Exam are never scheduled: they run only when an administrator asks.
export const SCHEDULE={guardian:1,'scout-wikidata':7,'scout-archive':7,'scout-library':7,verify:1,'screen-text':1,'deep-read':1,segments:7,strategist:7}
export const dueAgents=(lastRuns,now=new Date())=>Object.entries(SCHEDULE).filter(([agent,days])=>{
  const last=lastRuns[agent]?new Date(lastRuns[agent]):null
  return !last||(now-last)/86400000>=days
}).map(([agent])=>agent)

// Quiz drafts from atlas records. Each carries the source status of every record it rests on; "safe" means all of them are reviewed.
const hash=s=>[...String(s)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7)
const pick=(list,seed,n)=>{const out=[],pool=[...list];let h=hash(seed);while(out.length<n&&pool.length){h=(h*1103515245+12345)>>>0;out.push(pool.splice(h%pool.length,1)[0])}return out}
const century=y=>{const c=Math.floor((Math.abs(y)-1)/100)+1;const s=c%10===1&&c%100!==11?'st':c%10===2&&c%100!==12?'nd':c%10===3&&c%100!==13?'rd':'th';return `${c}${s} century ${y<0?'BCE':'CE'}`}
export const buildQuiz=(atlas,{limit=20,onlyVerified=false}={})=>{
  const ok=r=>['reviewed','published'].includes(r?.review?.status),placeById=new Map((atlas.places||[]).map(p=>[p.id,p]))
  const qs=[]
  const polities=(atlas.polities||[]).filter(p=>p.capitalId&&placeById.get(p.capitalId)?.name?.en)
  for(const p of polities){const cap=placeById.get(p.capitalId),wrong=pick([...new Set(polities.map(x=>placeById.get(x.capitalId).name.en))].filter(n=>n!==cap.name.en),p.id,3);if(wrong.length<3)continue
    qs.push({id:`cap-${p.id}`,type:'capital',q:{en:`What was the capital of the ${p.name.en}?`,kn:p.name.kn?`${p.name.kn} ರಾಜ್ಯದ ರಾಜಧಾನಿ ಯಾವುದು?`:null},answer:cap.name.en,options:pick([cap.name.en,...wrong],`o-${p.id}`,4),records:[p,cap]})}
  const works=(atlas.works||[]).filter(w=>w.creatorDisplay&&w.name?.en)
  for(const w of works){const wrong=pick([...new Set(works.map(x=>x.creatorDisplay))].filter(n=>n!==w.creatorDisplay),w.id,3);if(wrong.length<3)continue
    qs.push({id:`work-${w.id}`,type:'work',q:{en:`Who is named as the creator of ${w.name.en}?`,kn:w.name.kn?`${w.name.kn} ಕೃತಿಯ ಕರ್ತೃ ಯಾರು?`:null},answer:w.creatorDisplay,options:pick([w.creatorDisplay,...wrong],`o-${w.id}`,4),records:[w]})}
  const events=(atlas.events||[]).filter(e=>e.date?.precision==='year'&&Number.isFinite(e.date.from)&&e.name?.en)
  for(const e of events){const right=century(e.date.from),wrong=pick([...new Set(events.map(x=>century(x.date.from)))].filter(c=>c!==right),e.id,3);if(wrong.length<3)continue
    qs.push({id:`event-${e.id}`,type:'event',q:{en:`In which century did "${e.name.en}" take place?`,kn:e.name.kn?`“${e.name.kn}” ಯಾವ ಶತಮಾನದಲ್ಲಿ ನಡೆಯಿತು?`:null},answer:right,options:pick([right,...wrong],`o-${e.id}`,4),records:[e]})}
  return qs.map(q=>{const safe=q.records.every(ok),cite=q.records.flatMap(r=>(r.citations||[]).slice(0,1)).map(c=>`${c.sourceId}${c.locator?` (${c.locator})`:''}`)
    return {key:q.id,payload:{type:q.type,question:q.q,options:q.options,answer:q.answer,explanation:{en:`Answer: ${q.answer}. Source status of the records used: ${q.records.map(r=>`${r.id} ${r.review?.status||'unknown'}`).join(', ')}.`},sources:cite,recordIds:q.records.map(r=>r.id),safe,note:safe?'All records reviewed.':'Rests on records still marked needs-review; not exam-safe.',kannadaDraft:Boolean(q.q.kn)}}})
    .filter(q=>!onlyVerified||q.payload.safe).sort((a,b)=>Number(b.payload.safe)-Number(a.payload.safe)||hash(a.key)-hash(b.key)).slice(0,limit)
}

export const clusterCounts=items=>{const m=new Map();for(const it of items){const c=it.payload?.cluster;if(!c)continue;(m.get(c)||m.set(c,[]).get(c)).push(it)}return m}
export const slug=s=>normName(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)||'item'
