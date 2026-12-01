// Stage 1 (params.rescreen:true looks again at items earlier left as maybe, after the rules change): read a few slices of each candidate's archive text file (_djvu.txt), never the PDF, and score it. Strong ones wait for the
// deep read; weak ones are rejected with the reason; items with description but no usable text go to the OCR queue; the rest stay as they are.
import { atlasNames, sampleRanges, screenText, stripText } from '../text-screen.mjs'

export const txtUrl=(id,name)=>`https://archive.org/download/${id}/${encodeURIComponent(name||`${id}_djvu.txt`)}`
const UA={'User-Agent':'atlas-scout (non-commercial research atlas)'}
const pause=ms=>new Promise(r=>setTimeout(r,ms))

// The text file's name is almost always <id>_djvu.txt; when it is not, the item's file list says which file holds the text.
export const findTextName=async(f,id)=>{
  try{const res=await f(`https://archive.org/metadata/${id}/files`,{headers:UA,signal:AbortSignal.timeout(30000)});if(!res.ok)return null
    return (await res.json()).result?.find(x=>/djvutxt|^text$/i.test(x.format||'')||/_djvu\.txt$/.test(x.name))?.name||null}catch{return null}
}
// A few slices by byte range, so a long book costs about 200 KB, not several megabytes.
export const fetchSlices=async(f,id,sleep=0)=>{
  let name=`${id}_djvu.txt`,res=await f(txtUrl(id,name),{headers:{...UA,Range:'bytes=0-98303'},signal:AbortSignal.timeout(60000)})
  if(res.status===404){name=await findTextName(f,id);if(!name)return null;res=await f(txtUrl(id,name),{headers:{...UA,Range:'bytes=0-98303'},signal:AbortSignal.timeout(60000)})}
  if(!res.ok)return null
  const total=Number(/\/(\d+)$/.exec(res.headers?.get?.('content-range')||'')?.[1])||null
  let head=await res.text();if(res.status===200)head=head.slice(0,98304)
  const parts=[head]
  if(res.status===206&&total&&total>196608)for(const [a,b] of sampleRanges(total).slice(1)){await pause(sleep);const r=await f(txtUrl(id,name),{headers:{...UA,Range:`bytes=${a}-${b}`},signal:AbortSignal.timeout(60000)});if(r.ok||r.status===206)parts.push(await r.text())}
  return {text:stripText(parts.join('\n')),total,name}
}
export default async function run({store,atlas,params,log,fetch:f=fetch,sleep=1000}){
  const limit=Number(params.limit)||40,names=atlasNames(atlas),counts={strong:0,maybe:0,weak:0,'needs-ocr':0,'no-text':0,error:0},ocr=[]
  const pending=(await store.items({kind:'candidate',status:'proposed'})).filter(i=>i.payload.entity==='archive-item'&&i.payload.checks&&(!i.payload.screen||(params.rescreen===true&&i.payload.screen.decision==='maybe'))).slice(0,limit)
  for(const item of pending){
    const id=item.payload.source.url.split('/').pop()
    let got=null;try{got=await fetchSlices(f,id,sleep)}catch(e){counts.error++;log(`${id}: ${e.message}`);await pause(sleep);continue}
    let screen
    if(!got||got.text.trim().length<500)screen={decision:(item.payload.relevance||0)>=3?'needs-ocr':'no-text',score:0,parts:{},signals:{words:0},reason:'No usable text file.'}
    else screen={...screenText(got.text,item.payload,names),txt:txtUrl(id,got.name),bytes:got.total}
    counts[screen.decision]++
    const patch={payload:{...item.payload,screen:{...screen,at:new Date().toISOString().slice(0,10)}}}
    if(screen.decision==='weak')Object.assign(patch,{status:'rejected',reason:`Text screen: weak (score ${screen.score}, ${screen.signals.words} words read).`})
    if(screen.decision==='needs-ocr')ocr.push({kind:'ocr-job',key:id,payload:{title:item.payload.title,source:item.payload.source,reason:screen.reason||'The text layer is too poor to read, but the description matches the topics.',relevance:item.payload.relevance||0,screen:screen.score}})
    await store.updateItem(item.id,patch);await pause(sleep)
  }
  log(`${pending.length} screened`)
  return {summary:`Screened ${pending.length}: ${counts.strong} strong, ${counts.maybe} maybe, ${counts.weak} rejected as weak, ${counts['needs-ocr']} to the OCR queue, ${counts['no-text']} without text, ${counts.error} errors.`,items:ocr}
}
