// A cluster of candidates that share a theme (for example 12 poets from one district) may be worth a page or a tab of its own.
import { clusterCounts } from '../rules.mjs'
export default async function run({store,params,log}){
  const min=Number(params.min)||8,live=await store.items({kind:'candidate',status:['proposed','accepted']}),items=[]
  for(const [cluster,list] of clusterCounts(live)){
    if(list.length<min)continue
    items.push({kind:'segment',key:cluster,payload:{cluster,count:list.length,examples:list.slice(0,5).map(i=>i.payload.title?.en),suggestion:`${list.length} staged candidates share "${cluster}". Consider a page or tab, after checking the sources.`}})
  }
  log(`${live.length} live candidates in ${clusterCounts(live).size} clusters`)
  return {summary:`${items.length} cluster(s) of ${min} or more candidates.`,items}
}
