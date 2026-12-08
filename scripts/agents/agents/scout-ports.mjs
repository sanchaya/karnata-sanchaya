// Finds historic ports and forts on and near the Indian coasts in Wikidata (CC0) that the atlas's ports and trading-posts layers do not hold yet. It stages candidates only;
// a person reviews the pull request and the Agents tab. `scope:'india'` tells the Verifier these are not limited to Karnataka. Used by the weekly GitHub collection.
import { slug } from '../rules.mjs'
import { PORTS } from '../../../src/data/trade-routes.js'
import { TRADING_POSTS } from '../../../src/data/trading-posts.js'
const CLASSES='wd:Q44782 wd:Q2063507 wd:Q1785071 wd:Q57821'
export const query=limit=>`SELECT ?item ?itemLabel ?itemKn ?coord ?classLabel ?inception WHERE {
  VALUES ?class { ${CLASSES} }
  SERVICE wikibase:box { ?item wdt:P625 ?coord . bd:serviceParam wikibase:cornerSouthWest "Point(68.0 6.0)"^^geo:wktLiteral . bd:serviceParam wikibase:cornerNorthEast "Point(93.0 24.5)"^^geo:wktLiteral . }
  ?item wdt:P31 ?class ; wdt:P17 wd:Q668 .
  OPTIONAL { ?item wdt:P571 ?inception } OPTIONAL { ?item rdfs:label ?itemKn FILTER(LANG(?itemKn)="kn") }
  FILTER(!BOUND(?inception) || YEAR(?inception) < 1860)
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en" }
} LIMIT ${Number(limit)||300}`
const known=new Set([...PORTS,...TRADING_POSTS].flatMap(p=>[p.name.en,p.alt].filter(Boolean).map(n=>slug(n))))
export const toCandidates=rows=>rows.map(r=>{
  const qid=r.item?.value?.split('/').pop(),m=/Point\(([-\d.]+) ([-\d.]+)\)/.exec(r.coord?.value||''),en=r.itemLabel?.value
  return {kind:'candidate',key:qid,payload:{entity:'place',scope:'india',qid,title:{en,kn:r.itemKn?.value||null},source:{url:`https://www.wikidata.org/wiki/${qid}`,title:`Wikidata ${qid}`},
    place:r.classLabel?.value||null,year:r.inception?.value?Number(r.inception.value.slice(0,4)):null,coords:m?[Number(m[1]),Number(m[2])]:null,cluster:`places:${slug(r.classLabel?.value||'place')}`}}
}).filter(c=>/^Q\d+$/.test(c.key||'')&&c.payload.title.en&&!/^Q\d+$/.test(c.payload.title.en)&&c.payload.coords&&!known.has(slug(c.payload.title.en)))
export default async function run({params,log,fetch:f=fetch}){
  const url=`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(query(params.limit))}`
  let rows=[]
  try{const res=await f(url,{headers:{Accept:'application/sparql-results+json','User-Agent':'atlas-scout (non-commercial research atlas)'},signal:AbortSignal.timeout(60000)});if(!res.ok)throw new Error(`HTTP ${res.status}`);rows=(await res.json()).results.bindings}
  catch(e){log(`Wikidata did not answer: ${e.message}`);return {summary:`Wikidata did not answer (${e.message}); nothing staged.`,items:[]}}
  const seen=new Set(),items=toCandidates(rows).filter(i=>!seen.has(i.key)&&seen.add(i.key));log(`${rows.length} rows, ${items.length} candidates`)
  return {summary:`${items.length} port and fort candidates from ${rows.length} Wikidata rows.`,items}
}
