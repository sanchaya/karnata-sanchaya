// New items in the Karnataka collections of the Internet Archive since the last run. Used as pointers only (identifier, title, year).
import { slug } from '../rules.mjs'
export const COLLECTIONS=['ServantsOfKnowledge','KarnatakaArchaeology']
export const url=(days,limit,now=new Date())=>{
  const since=new Date(now-days*86400000).toISOString().slice(0,10)
  const q=`collection:(${COLLECTIONS.join(' OR ')}) AND addeddate:[${since} TO 2100-01-01]`
  return `https://archive.org/advancedsearch.php?q=${encodeURIComponent(q)}&fl[]=identifier&fl[]=title&fl[]=creator&fl[]=date&fl[]=collection&rows=${Number(limit)||60}&sort[]=${encodeURIComponent('addeddate desc')}&output=json`
}
export const toCandidates=docs=>docs.filter(d=>d.identifier&&d.title).map(d=>{
  const col=[].concat(d.collection||[]).find(c=>COLLECTIONS.includes(c))||'archive'
  return {kind:'candidate',key:d.identifier,payload:{entity:'archive-item',title:{en:String(d.title).slice(0,200)},source:{url:`https://archive.org/details/${d.identifier}`,title:`Internet Archive ${d.identifier}`},
    creator:[].concat(d.creator||[]).join('; ')||null,year:Number(String(d.date||'').slice(0,4))||null,cluster:`archive:${slug(col)}`}}
})
export default async function run({params,log,fetch:f=fetch,now=new Date()}){
  let docs=[]
  try{const res=await f(url(params.days||14,params.limit||60,now),{headers:{'User-Agent':'atlas-scout (non-commercial research atlas)'},signal:AbortSignal.timeout(60000)});if(!res.ok)throw new Error(`HTTP ${res.status}`);docs=(await res.json()).response?.docs||[]}
  catch(e){log(`Internet Archive did not answer: ${e.message}`);return {summary:`Internet Archive did not answer (${e.message}); nothing staged.`,items:[]}}
  const items=toCandidates(docs);log(`${docs.length} items found`)
  return {summary:`${items.length} new Internet Archive items in the last ${params.days||14} days.`,items}
}
