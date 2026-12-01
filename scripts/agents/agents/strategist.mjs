// Ranks what to do next from the data itself: review backlog, missing Kannada, the Data wanted list, queues and what other agents found.
import { DATA_WANTED } from '../../../src/data/data-wanted.js'
import { slug } from '../rules.mjs'
export const ideasFrom=({atlas,counts,wanted=DATA_WANTED})=>{
  const ideas=[],add=(title,why,score)=>ideas.push({title,why,score:Math.round(score)})
  const collections=['polities','events','works','people','places','reigns','inscriptions','culturalHeritage'].filter(k=>Array.isArray(atlas[k]))
  const needs=collections.map(k=>[k,atlas[k].filter(r=>r.review?.status==='needs-review').length]).sort((a,b)=>b[1]-a[1])
  if(needs[0]?.[1])add(`Review the ${needs[0][1]} needs-review ${needs[0][0]}`,'Every public fact rests on review; the largest collection first.',Math.min(100,30+needs[0][1]/40))
  const noKn=collections.map(k=>[k,atlas[k].filter(r=>r.name&&!r.name.kn).length]).sort((a,b)=>b[1]-a[1])[0]
  if(noKn?.[1])add(`Add Kannada names to ${noKn[1]} ${noKn[0]}`,'The portal is bilingual; these records have an English name only.',Math.min(90,25+noKn[1]/5))
  for(const w of wanted.filter(x=>x.priority==='high'))add(`Source: ${w.title.en}`,`A live page is waiting for it. ${w.why.en}`,75)
  const c=(kind,status)=>counts.find(x=>x.kind===kind&&x.status===status)?.total||0
  if(c('segment','proposed'))add(`Look at ${c('segment','proposed')} proposed segment(s)`,'Agents found clusters of candidates that may deserve a page.',70)
  if(c('candidate','accepted'))add(`Run the Builder on ${c('candidate','accepted')} accepted candidate(s)`,'Accepted candidates are waiting to be packed into a branch.',65)
  if(c('candidate','proposed'))add(`Decide on ${c('candidate','proposed')} candidate(s) waiting in the queue`,'Scouts found them and the Verifier passed or flagged them.',60)
  if(c('ocr-job','proposed'))add(`${c('ocr-job','proposed')} archive item(s) have strong descriptions but unusable text`,'Only these need a real OCR pass; everything else was judged from the text files.',55)
  if(c('quiz','accepted'))add(`${c('quiz','accepted')} quiz draft(s) accepted`,'Public Exam mode needs enough exam-safe questions first: those whose records are reviewed.',50)
  return ideas.sort((a,b)=>b.score-a.score).map((x,i)=>({...x,rank:i+1}))
}
export default async function run({store,atlas,log}){
  const rows=await store.items({}),tally=new Map()
  for(const r of rows){const k=`${r.kind}|${r.status}`;tally.set(k,(tally.get(k)||0)+1)}
  const counts=[...tally].map(([k,total])=>({kind:k.split('|')[0],status:k.split('|')[1],total}))
  const ideas=ideasFrom({atlas,counts});log(`${ideas.length} ideas`)
  return {summary:`${ideas.length} ranked ideas.`,items:ideas.map(i=>({kind:'idea',key:slug(i.title),payload:i}))}
}
