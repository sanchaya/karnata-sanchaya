// Checks every candidate that has not been checked: duplicate, outside Karnataka, licence gate. It may reject; it never accepts.
// With a local model it also asks one narrow question about near-duplicates (same person or not).
import { kannadaAuthors } from '../../../src/data/kannada-authors.js'
import { buildIndex, jaccard, verifyCandidate } from '../rules.mjs'
import { askSameAs } from '../llm.mjs'
export default async function run({store,atlas,llm,log}){
  const pending=(await store.items({kind:'candidate',status:'proposed'})).filter(i=>!i.payload.checks)
  const index=buildIndex(atlas,kannadaAuthors),counts={reject:0,flag:0,pass:0}
  for(const item of pending){
    let llmSameAs=null
    if(llm?.available){
      const near=[...index.names].find(([name])=>{const j=jaccard(item.payload.title?.en,name);return j>=0.6&&j<1})
      if(near)try{llmSameAs={verdict:(await askSameAs(llm,item.payload,{name:near[0],record:near[1]})).same,label:near[1]}}catch(e){log(`Model skipped for ${item.id}: ${e.message}`)}
    }
    const r=verifyCandidate(item.payload,index,{llmSameAs});counts[r.decision]++
    await store.updateItem(item.id,{status:r.decision==='reject'?'rejected':'proposed',reason:r.decision==='reject'?r.reasons.join(' '):null,payload:{...item.payload,checks:{decision:r.decision,reasons:r.reasons,flags:r.flags,licence:r.gate?{status:r.gate.status,licence:r.gate.licence,use:r.gate.use}:null,model:llmSameAs?'asked':'not used'}}})
  }
  log(`${pending.length} candidates checked`)
  return {summary:`Checked ${pending.length}: ${counts.reject} rejected, ${counts.flag} flagged for you, ${counts.pass} clean.`,items:[]}
}
