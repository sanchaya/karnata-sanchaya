// Finds people born inside Karnataka who write: poets, writers, novelists, playwrights, historians. Wikidata is CC0.
// It stages candidates only; the Verifier and then you decide. A time-out from Wikidata is logged and the run ends empty.
import { slug } from '../rules.mjs'
const OCC='wd:Q49757 wd:Q36180 wd:Q6625963 wd:Q214917 wd:Q201788'
export const query=limit=>`SELECT ?person ?personLabel ?personKn ?born ?placeLabel ?coord ?occLabel WHERE {
  SERVICE wikibase:box { ?place wdt:P625 ?coord . bd:serviceParam wikibase:cornerSouthWest "Point(74.0 11.5)"^^geo:wktLiteral . bd:serviceParam wikibase:cornerNorthEast "Point(78.6 18.5)"^^geo:wktLiteral }
  ?person wdt:P19 ?place ; wdt:P31 wd:Q5 ; wdt:P106 ?occ . VALUES ?occ { ${OCC} }
  OPTIONAL { ?person wdt:P569 ?born } OPTIONAL { ?person rdfs:label ?personKn FILTER(LANG(?personKn)="kn") }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en" }
} LIMIT ${Number(limit)||200}`
export const toCandidates=rows=>rows.map(r=>{
  const qid=r.person?.value?.split('/').pop(),m=/Point\(([-\d.]+) ([-\d.]+)\)/.exec(r.coord?.value||'')
  return {kind:'candidate',key:qid,payload:{entity:'person',qid,title:{en:r.personLabel?.value,kn:r.personKn?.value||null},source:{url:`https://www.wikidata.org/wiki/${qid}`,title:`Wikidata ${qid}`},
    born:r.born?.value?Number(r.born.value.slice(0,4)):null,place:r.placeLabel?.value||null,coords:m?[Number(m[1]),Number(m[2])]:null,occupation:r.occLabel?.value||null,cluster:`people:${slug(r.occLabel?.value||'writers')}`}}
}).filter(c=>c.key&&/^Q\d+$/.test(c.key)&&c.payload.title.en&&!/^Q\d+$/.test(c.payload.title.en))
export default async function run({params,log,fetch:f=fetch}){
  const url=`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(query(params.limit))}`
  let rows=[]
  try{const res=await f(url,{headers:{Accept:'application/sparql-results+json','User-Agent':'atlas-scout (non-commercial research atlas)'},signal:AbortSignal.timeout(60000)});if(!res.ok)throw new Error(`HTTP ${res.status}`);rows=(await res.json()).results.bindings}
  catch(e){log(`Wikidata did not answer: ${e.message}`);return {summary:`Wikidata did not answer (${e.message}); nothing staged.`,items:[]}}
  const items=toCandidates(rows);log(`${rows.length} rows, ${items.length} candidates`)
  return {summary:`${items.length} candidates from ${rows.length} Wikidata rows.`,items}
}
