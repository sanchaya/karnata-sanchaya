// Stage 2, only for items the text screen found strong: read the whole text file page by page and keep structure only
// (pages with dates, places the atlas holds, entry headings). No text is stored. Anything weaker never gets here.
import { atlasNames, deepSummary } from '../text-screen.mjs'
import { txtUrl, findTextName } from './screen-text.mjs'
const UA={'User-Agent':'atlas-scout (non-commercial research atlas)'}
const MAX=8*1024*1024
export default async function run({store,atlas,params,log,fetch:f=fetch,sleep=1000}){
  const names=atlasNames(atlas),limit=Number(params.limit)||10
  const strong=(await store.items({kind:'candidate',status:['proposed','accepted']})).filter(i=>i.payload.screen?.decision==='strong'&&!i.payload.deep).slice(0,limit)
  let done=0
  for(const item of strong){
    const id=item.payload.source.url.split('/').pop(),url=item.payload.screen.txt||txtUrl(id)
    try{
      const res=await f(url,{headers:{...UA,Range:`bytes=0-${MAX-1}`},signal:AbortSignal.timeout(120000)});if(!res.ok){log(`${id}: HTTP ${res.status}`);continue}
      const deep=deepSummary((await res.text()).slice(0,MAX),names)
      await store.updateItem(item.id,{payload:{...item.payload,deep:{...deep,at:new Date().toISOString().slice(0,10)}}});done++;log(`${id}: ${deep.pages} pages, ${deep.pagesWithLeads} with leads`)
    }catch(e){log(`${id}: ${e.message}`)}
    await new Promise(r=>setTimeout(r,sleep))
  }
  return {summary:`Deep-read ${done} of ${strong.length} strong candidate(s).`,items:[]}
}
