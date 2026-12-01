// Reviews the JaiGyan and ServantsOfKnowledge collections on the Internet Archive for history, archaeology, epigraphy (Epigraphia
// Indica, Epigraphia Carnatica, South Indian Inscriptions and the like), language and the same subjects for other states, and
// stages the best new matches as candidates. Items are used as pointers only (identifier, title, year); no text is copied.
// State gazettes are left out: JaiGyan holds well over a million of them and they are not research sources for these topics.
import { slug } from '../rules.mjs'

export const COLLECTIONS=['JaiGyan','ServantsOfKnowledge']
const KARNATAKA=['karnataka','kannada','mysore','mysuru','carnatic','karnatak','kanara','dharwar','bijapur','bellary','hampi','vijayanagar','hoysala','chalukya','rashtrakuta','kadamba','western ganga','ಕರ್ನಾಟಕ','ಕನ್ನಡ']
const OTHER_STATES=['tamil nadu','madras','andhra','telangana','hyderabad','kerala','travancore','malabar','maharashtra','bombay','goa','odisha','orissa','gujarat','rajasthan','bengal','bihar','assam','punjab','kashmir','madhya pradesh','uttar pradesh','deccan']
export const TOPICS={
  epigraphy:['epigraphia','inscription','inscriptions','epigraphy','copper plate','copper-plate','south indian inscriptions','indian antiquary','ಶಾಸನ'],
  archaeology:['archaeology','archaeological','archeology','excavation','excavations','antiquities','monuments','temple architecture','annual report of the archaeological','ಪುರಾತತ್ವ'],
  history:['history','dynasty','dynasties','kingdom','chronicle','early history','medieval india','ಇತಿಹಾಸ'],
  language:['grammar','dictionary','lexicon','philology','linguistic','linguistics','kannada literature','literary history','ವ್ಯಾಕರಣ','ನಿಘಂಟು'],
}
const phrase=w=>/[\s-]/.test(w)?`"${w}"`:w
export const topicQuery=(topic,region)=>`collection:(${COLLECTIONS.join(' OR ')}) AND mediatype:texts AND NOT subject:(gazette OR gazettes) AND NOT title:(gazette) AND (${TOPICS[topic].map(phrase).join(' OR ')}) AND (${(region==='karnataka'?KARNATAKA:OTHER_STATES).map(phrase).join(' OR ')})`
export const searchUrl=(q,rows,page=1)=>`https://archive.org/advancedsearch.php?q=${encodeURIComponent(q)}&fl[]=identifier&fl[]=title&fl[]=creator&fl[]=date&fl[]=subject&fl[]=language&fl[]=collection&fl[]=downloads&rows=${rows}&page=${page}&sort[]=${encodeURIComponent('downloads desc')}&output=json`

const hay=d=>`${d.title||''} ${[].concat(d.subject||[]).join(' ')} ${[].concat(d.creator||[]).join(' ')}`.toLowerCase()
const has=(text,list)=>list.filter(w=>text.includes(w.toLowerCase()))
// What an item is about, from its own title and subjects: topics, a state group, and a plain score (distinct keyword hits).
export const classify=d=>{
  const text=hay(d),topics=Object.keys(TOPICS).filter(t=>has(text,TOPICS[t]).length),k=has(text,KARNATAKA),o=has(text,OTHER_STATES)
  const hits=Object.keys(TOPICS).flatMap(t=>has(text,TOPICS[t])).length+k.length+o.length
  return {topics,region:k.length?'karnataka':o.length?'other-state':'unknown',score:hits,states:[...new Set([...k.slice(0,3),...o.slice(0,3)])]}
}
// The archive's search also matches descriptions, so keep only items whose own title or subjects name a topic and the region asked for.
const onTopic=(d,region)=>{const c=classify(d);return c.topics.length>0&&c.region===region}
export const toCandidates=(docs,region)=>docs.filter(d=>d.identifier&&d.title&&!/gazette/i.test(`${d.title} ${[].concat(d.subject||[]).join(' ')}`)&&onTopic(d,region)).map(d=>{
  const c=classify(d),topic=c.topics[0]||'history',col=[].concat(d.collection||[]).find(x=>COLLECTIONS.includes(x))||'archive'
  return {kind:'candidate',key:d.identifier,payload:{entity:'archive-item',title:{en:String(d.title).slice(0,200)},source:{url:`https://archive.org/details/${d.identifier}`,title:`Internet Archive ${d.identifier}`},
    creator:[].concat(d.creator||[]).join('; ')||null,year:Number(String(d.date||'').slice(0,4))||null,language:[].concat(d.language||[]).join(', ')||null,collection:col,topics:c.topics,region:c.region,states:c.states,relevance:c.score,downloads:Number(d.downloads)||0,cluster:`library:${topic}-${region}`}}
})
const get=async(f,url)=>{const res=await f(url,{headers:{'User-Agent':'atlas-scout (non-commercial research atlas)'},signal:AbortSignal.timeout(60000)});if(!res.ok)throw new Error(`HTTP ${res.status}`);return (await res.json()).response}
const pause=ms=>new Promise(r=>setTimeout(r,ms))

export default async function run({params,log,fetch:f=fetch,now=new Date(),sleep=1000}){
  const per=Number(params.perTopic)||25,page=1+(Math.floor(now/(7*86400000))%Number(params.pages||4)),items=[],report=[]
  for(const region of ['karnataka','other-state'])for(const topic of Object.keys(TOPICS)){
    try{
      const q=topicQuery(topic,region),main=await get(f,searchUrl(q,per,page));await pause(sleep)
      const counts={};for(const c of COLLECTIONS){counts[c]=(await get(f,searchUrl(q.replace(`collection:(${COLLECTIONS.join(' OR ')})`,`collection:${c}`),0))).numFound;await pause(sleep)}
      const found=toCandidates(main.docs||[],region);items.push(...found)
      report.push(`${region} ${topic}: ${main.numFound} matches (${COLLECTIONS.map(c=>`${c} ${counts[c]}`).join(', ')}); ${found.length} staged from page ${page}`)
      log(report.at(-1))
    }catch(e){report.push(`${region} ${topic}: no answer (${e.message})`);log(report.at(-1))}
  }
  const seen=new Set(),unique=items.filter(i=>!seen.has(i.key)&&seen.add(i.key))
  return {summary:`${unique.length} candidates. ${report.join(' | ')}`,items:unique}
}
