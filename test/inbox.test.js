import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { importInbox, inboxProblems, listInboxFiles, readInbox, screenItems, seenKey } from '../scripts/agents/inbox.mjs'
import { collect } from '../scripts/agents/collect.mjs'
import { memoryStore } from '../scripts/agents/store.mjs'

const cand=(key,title='Some Writer')=>({kind:'candidate',key,payload:{entity:'person',title:{en:title},source:{url:`https://www.wikidata.org/wiki/${key}`,title:key}}})
const file=items=>({agent:'scout-wikidata',date:'2026-12-08',items})

test('every file merged into data/inbox passes the same checks the pull request ran',()=>{
  for(const f of readInbox())assert.deepEqual(inboxProblems(f),[],f.file)
  assert.ok(Array.isArray(listInboxFiles()))
})

test('an inbox file is refused when it is malformed, duplicated, rejected, or carries source text',()=>{
  assert.deepEqual(inboxProblems(file([cand('Q1')])),[])
  assert.match(inboxProblems({items:[]}).join(),/missing agent/)
  assert.match(inboxProblems(file([cand('Q1'),cand('Q1')])).join(),/duplicate key/)
  assert.match(inboxProblems(file([{...cand('Q2'),payload:{title:{en:'x'},source:{url:'http://insecure'}}}])).join(),/https source/)
  assert.match(inboxProblems(file([{...cand('Q3'),payload:{...cand('Q3').payload,checks:{decision:'reject'}}}])).join(),/rejected/)
  assert.match(inboxProblems(file([{...cand('Q4'),payload:{...cand('Q4').payload,text:'x'.repeat(5000)}}])).join(),/too long/)
  assert.match(inboxProblems(file(Array.from({length:501},(_,i)=>cand(`Q${i}`)))).join(),/too many/)
  assert.match(inboxProblems(file([{kind:'weird',key:'a',payload:{}}])).join(),/unknown kind/)
})

test('screening drops what was seen before and what the Verifier rejects, and keeps the reason',()=>{
  const verify=p=>p.title.en==='Dup'?{decision:'reject',reasons:['Already in the atlas.'],flags:[]}:{decision:'pass',reasons:[],flags:[],gate:{status:'ok',licence:'CC0',use:'fine'}}
  const r=screenItems([cand('Q1'),cand('Q2','Dup'),cand('Q3')],{verify,index:{},seen:{[seenKey(cand('Q3'))]:'2026-11-01'}})
  assert.deepEqual(r.keep.map(i=>i.key),['Q1']);assert.equal(r.keep[0].payload.checks.licence.licence,'CC0')
  const twice=screenItems([cand('Q7'),cand('Q7'),cand('Q7')],{verify,index:{},seen:{}})
  assert.deepEqual(twice.keep.map(i=>i.key),['Q7'],'a source that repeats an item yields it once');assert.equal(twice.already.length,2)
  assert.deepEqual(r.rejected,[{key:'Q2',title:'Dup',reasons:['Already in the atlas.']}]);assert.deepEqual(r.already,['Q3'])
})

test('a collection run writes one file and a seen index, and a second run proposes nothing twice',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'inbox-')),rows={results:{bindings:[{person:{value:'http://www.wikidata.org/entity/Q99999991'},personLabel:{value:'Zzyzx Qwerty'},born:{value:'1950-01-01T00:00:00Z'},placeLabel:{value:'Hassan'},coord:{value:'Point(76.1 13.0)'},occLabel:{value:'poet'}}]}}
  const f=async()=>({ok:true,status:200,json:async()=>rows})
  const lines=[],first=await collect(['scout-wikidata'],{dir,date:'2026-12-08',fetch:f,sleep:0,log:m=>lines.push(m)})
  assert.equal(first[0].kept+first[0].rejected,1,lines.join(' | '))
  const written=listInboxFiles(dir);assert.equal(written.length,1);assert.deepEqual(inboxProblems(readInbox(dir)[0]),[])
  const second=await collect(['scout-wikidata'],{dir,date:'2026-12-15',fetch:f,sleep:0,log:()=>{}})
  assert.equal(listInboxFiles(dir).length,1,'the same item is not written again');assert.ok(!second[0].kept)
  assert.ok(JSON.parse(readFileSync(join(dir,'seen.json'),'utf8')))
  assert.ok(readdirSync(dir).includes('scout-wikidata'))
})

test('merged inbox files are staged in the Agents tab once, however often the server looks',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'inbox2-')),{writeInboxFile}=await import('../scripts/agents/inbox.mjs')
  writeInboxFile({dir,agent:'scout-wikidata',date:'2026-12-08',summary:'t',items:[cand('Q10'),cand('Q11')],rejected:[]})
  const store=memoryStore(),lines=[]
  assert.equal(await importInbox(store,{dir,log:m=>lines.push(m)}),2);assert.equal(await importInbox(store,{dir}),0)
  assert.equal((await store.items({kind:'candidate'})).length,2)
})

test('the workflow runs weekly with no secrets, only inside data/inbox, and reports the required check',()=>{
  const wf=readFileSync(new URL('../.github/workflows/collect.yml',import.meta.url),'utf8')
  assert.match(wf,/cron: '0 2 \* \* 1'/);assert.match(wf,/workflow_dispatch/);assert.doesNotMatch(wf,/secrets\./);assert.doesNotMatch(wf,/pull_request_target/)
  assert.match(wf,/git add data\/inbox/);assert.match(wf,/npm run check/);assert.match(wf,/context=check/);assert.match(wf,/AGENTS_ENABLED != 'false'/)
  assert.match(readFileSync(new URL('../Dockerfile',import.meta.url),'utf8'),/COPY --from=build \/app\/data\/inbox/)
})

test('the ports and forts scout stages India-wide candidates, skips what the atlas already holds, and is exempt from the Karnataka-only rule',async()=>{
  const { default: run, toCandidates } = await import('../scripts/agents/agents/scout-ports.mjs')
  const { verifyCandidate, buildIndex } = await import('../scripts/agents/rules.mjs')
  const row=(q,label,lat,lng)=>({item:{value:`http://www.wikidata.org/entity/${q}`},itemLabel:{value:label},coord:{value:`Point(${lng} ${lat})`},classLabel:{value:'fort'},inception:{value:'1640-01-01T00:00:00Z'}})
  const c=toCandidates([row('Q1234567','Fort Zzyzx',21.5,86.9),row('Q1234568','Honnavar',14.28,74.44),row('Q99','Q99',1,1)])
  assert.deepEqual(c.map(x=>x.key),['Q1234567'],'a known site and a label-less item are dropped');assert.equal(c[0].payload.scope,'india')
  const v=verifyCandidate(c[0].payload,buildIndex({places:[],polities:[],externalPolities:[]},[]));assert.notEqual(v.decision,'reject',v.reasons.join())
  assert.equal(verifyCandidate({...c[0].payload,scope:undefined},buildIndex({places:[],polities:[],externalPolities:[]},[])).decision,'reject','without the India scope, Odisha is outside Karnataka')
  const out=await run({params:{},log:()=>{},fetch:async()=>({ok:true,json:async()=>({results:{bindings:[row('Q1234567','Fort Zzyzx',21.5,86.9)]}})})});assert.equal(out.items.length,1)
})
