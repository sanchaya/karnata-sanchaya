// Scores the rules, and a local model if one is set, against test/fixtures/agent-golden.json. Run before changing models.json.
//   npm run agents:eval        (set LLM_BASE_URL and LLM_MODEL to include the model)
import { readFile } from 'node:fs/promises'
import { atlasData } from '../../src/data/atlas.js'
import { kannadaAuthors } from '../../src/data/kannada-authors.js'
import { askSameAs, makeLlm } from './llm.mjs'
import { buildIndex, licenceGate, verifyCandidate } from './rules.mjs'

export const evaluate=async({golden,llm,atlas=atlasData,authors=kannadaAuthors})=>{
  const index=buildIndex(atlas,authors),out={}
  const rules=(name,cases,check)=>{let ok=0;const wrong=[];for(const c of cases){const got=check(c);if(got.pass)ok++;else wrong.push(`${got.label}: got ${got.got}`)}out[name]={ok,total:cases.length,wrong}}
  rules('licence-gate',golden.licence,c=>{const s=licenceGate(c.url).status;return {pass:s===c.status,label:c.url,got:s}})
  rules('verify-rules',golden.verify,c=>{const d=verifyCandidate(c.candidate,index).decision;return {pass:d===c.decision,label:c.name,got:d}})
  if(llm?.available){
    let ok=0;const wrong=[]
    for(const c of golden.sameAs){try{const r=await askSameAs(llm,c.a,c.b);if(r.same===c.same)ok++;else wrong.push(`${c.a.name} / ${c.b.name}: got ${r.same}`)}catch(e){wrong.push(`${c.a.name} / ${c.b.name}: ${e.message}`)}}
    out['same-as (model)']={ok,total:golden.sameAs.length,wrong}
  }else out['same-as (model)']={skipped:'no local model configured (LLM_BASE_URL)'}
  return out
}
if(import.meta.url===`file://${process.argv[1]}`){
  const golden=JSON.parse(await readFile(new URL('../../test/fixtures/agent-golden.json',import.meta.url),'utf8')),res=await evaluate({golden,llm:await makeLlm()})
  let failed=false
  for(const [name,r] of Object.entries(res)){if(r.skipped){console.log(`${name}: skipped, ${r.skipped}`);continue}console.log(`${name}: ${r.ok}/${r.total}`);for(const w of r.wrong){console.log(`   - ${w}`)}if(r.ok<r.total&&name!=='same-as (model)')failed=true}
  process.exit(failed?1:0)
}
