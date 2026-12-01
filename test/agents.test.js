import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { dayIndex, enabled, kannadaAdded, sampleForDay, summary, TAP } from '../scripts/agents/lib.mjs'

test('the kill switch reads AGENTS_ENABLED and defaults to on',()=>{
  assert.equal(enabled({}),true);assert.equal(enabled({AGENTS_ENABLED:'true'}),true)
  assert.equal(enabled({AGENTS_ENABLED:'false'}),false);assert.equal(enabled({AGENTS_ENABLED:'FALSE'}),false)
})

test('new Kannada text is counted per file from added lines only',()=>{
  const diff=['+++ b/src/a.js','+ಕನ್ನಡ','+english','-ಹಳೆಯದು','+++ b/docs/b.md','+ಇನ್ನೊಂದು','+ಮತ್ತೊಂದು'].join('\n')
  assert.deepEqual(kannadaAdded(diff),[{file:'docs/b.md',lines:2},{file:'src/a.js',lines:1}])
  assert.deepEqual(kannadaAdded(''),[])
})

test('the link sample rotates through every URL without repeating inside a run',()=>{
  const urls=Array.from({length:10},(_,i)=>`u${i}`)
  const seen=new Set();for(let d=0;d<4;d++){const s=sampleForDay(urls,3,d);assert.equal(new Set(s).size,3);s.forEach(u=>seen.add(u))}
  assert.equal(seen.size,10);assert.deepEqual(sampleForDay([],5,3),[]);assert.equal(sampleForDay(['a'],5,3).length,1)
  assert.equal(dayIndex(new Date('1970-01-03T00:00:00Z')),2)
})

test('test output is read and the report names failures and Kannada files',()=>{
  assert.deepEqual(TAP('# pass 317\n# fail 0\n'),{pass:317,fail:0,ok:true})
  assert.equal(TAP('# pass 3\n# fail 2\n').ok,false);assert.equal(TAP('nothing').ok,false)
  const text=summary({agent:'guardian',date:'2026-12-01',checks:[{name:'tests',ok:false,detail:'2 failed'}],kannada:[{file:'src/a.js',lines:4}],deadLinks:[{status:404,url:'https://x.example/'}]})
  assert.match(text,/FAIL tests: 2 failed/);assert.match(text,/src\/a\.js: 4 lines/);assert.match(text,/404 https:\/\/x\.example/)
})

test('the workflows keep agents on a short leash',async()=>{
  const guardian=await readFile(new URL('../.github/workflows/agent-guardian.yml',import.meta.url),'utf8')
  assert.match(guardian,/AGENTS_ENABLED != 'false'/);assert.match(guardian,/contents: read/);assert.doesNotMatch(guardian,/contents: write|git push|secrets\./)
  const ci=await readFile(new URL('../.github/workflows/ci.yml',import.meta.url),'utf8')
  assert.match(ci,/pull_request/);assert.match(ci,/npm run check/)
})

// ---- phases 1 to 6: scouts, verifier, segments, strategist, builder, exam coach, model client, portal ----
import { readdir } from 'node:fs/promises'
import { atlasData } from '../src/data/atlas.js'
import { kannadaAuthors } from '../src/data/kannada-authors.js'
import { AGENT_IDS, AGENT_LIST } from '../scripts/agents/names.mjs'
import { buildIndex, buildQuiz, clusterCounts, dueAgents, inKarnataka, jaccard, licenceGate, normName, verifyCandidate } from '../scripts/agents/rules.mjs'
import { memoryStore } from '../scripts/agents/store.mjs'
import { askSameAs, makeLlm } from '../scripts/agents/llm.mjs'
import { runJob } from '../scripts/agents/runner.mjs'
import { evaluate } from '../scripts/agents/eval.mjs'
import { toCandidates as wikidataCandidates, query as wikidataQuery } from '../scripts/agents/agents/scout-wikidata.mjs'
import { toCandidates as archiveCandidates, url as archiveUrl } from '../scripts/agents/agents/scout-archive.mjs'
import { ideasFrom } from '../scripts/agents/agents/strategist.mjs'
import { stagedRecord } from '../scripts/agents/agents/builder.mjs'

const read2=file=>readFile(new URL(`../${file}`,import.meta.url),'utf8')

test('names and boxes are normalised, and Karnataka is a box',()=>{
  assert.equal(normName('  Kuvempu, K.V. Puttappa! '),'kuvempu k v puttappa');assert.equal(normName('Nārāyaṇabhaṭṭapāda'),'narayanabhattapada')
  assert.ok(jaccard('Da Ra Bendre','D R Bendre')<1&&jaccard('ab cd','ab cd')===1)
  assert.ok(inKarnataka([76.2,14.7])&&!inKarnataka([88.4,22.6])&&!inKarnataka([NaN,1]))
})

test('the licence gate lets facts and pointers in and keeps CC BY-SA content out',()=>{
  assert.equal(licenceGate('https://www.wikidata.org/wiki/Q1').status,'ok');assert.equal(licenceGate('https://en.wikipedia.org/wiki/X').status,'flag')
  assert.equal(licenceGate('https://archive.org/details/x').status,'ok');assert.equal(licenceGate('https://palimpsest.world/polity/x').status,'blocked')
  assert.equal(licenceGate('nonsense').status,'blocked');assert.equal(licenceGate('https://example.org/').status,'flag')
})

test('the verifier rejects duplicates, outsiders and blocked sources, and never accepts',()=>{
  const index=buildIndex(atlasData,kannadaAuthors),kuvempu=kannadaAuthors.find(a=>a.id==='kuvempu')
  assert.ok(kuvempu,'fixture writer exists')
  const base={title:{en:'Zzyzx Qwertyuiop'},source:{url:'https://www.wikidata.org/wiki/Q99999999'},coords:[76,14]}
  assert.equal(verifyCandidate(base,index).decision,'pass')
  assert.equal(verifyCandidate({...base,title:{en:kuvempu.name.en}},index).decision,'reject')
  assert.equal(verifyCandidate({...base,qid:kuvempu.q},index).decision,'reject')
  assert.equal(verifyCandidate({...base,coords:[88,22]},index).decision,'reject')
  assert.equal(verifyCandidate({...base,source:{url:'https://palimpsest.world/x'}},index).decision,'reject')
  assert.equal(verifyCandidate({...base,source:{url:'https://en.wikipedia.org/wiki/Z'}},index).decision,'flag')
  assert.equal(verifyCandidate({title:{}},index).decision,'reject')
  assert.equal(verifyCandidate({...base,title:{en:'Pampa'}},index,{llmSameAs:{verdict:true,label:'x'}}).decision,'reject')
  assert.ok(!['accept','accepted'].includes(verifyCandidate(base,index).decision))
})

test('golden cases pass for the rules, and a fake local model is scored on the same-as question',async()=>{
  const golden=JSON.parse(await read2('test/fixtures/agent-golden.json'))
  const rules=await evaluate({golden,llm:{available:false}})
  assert.equal(rules['licence-gate'].ok,rules['licence-gate'].total,rules['licence-gate'].wrong.join('; '));assert.equal(rules['verify-rules'].ok,rules['verify-rules'].total,rules['verify-rules'].wrong.join('; '))
  assert.ok(rules['same-as (model)'].skipped)
  const perfect={available:true,async json(task,prompt){const m=golden.sameAs.find(c=>prompt.includes(JSON.stringify(c.a))&&prompt.includes(JSON.stringify(c.b)));return {same:m.same}}}
  const scored=await evaluate({golden,llm:perfect});assert.equal(scored['same-as (model)'].ok,golden.sameAs.length)
})

test('the model client is off without a server, and validates, retries and caches with one',async()=>{
  assert.equal((await makeLlm({})).available,false)
  await assert.rejects(()=>(makeLlm({})).then(l=>l.json('x','y')))
  let calls=0;const answers=[{ok:false},{ok:true,body:{choices:[{message:{content:'not json'}}]}},{ok:true,body:{choices:[{message:{content:'{"same":true}'}}]}}]
  const fake=async()=>{const a=answers[Math.min(calls++,2)];return {ok:a.ok!==false,json:async()=>a.body}}
  const llm=await makeLlm({LLM_BASE_URL:'http://x/v1',LLM_MODEL:'m'},fake)
  assert.deepEqual(await askSameAs(llm,{n:1},{n:2}),{same:true});assert.equal(calls,3)
  await askSameAs(llm,{n:1},{n:2});assert.equal(calls,3,'a repeated question is answered from the cache')
  await assert.rejects(()=>(makeLlm({LLM_BASE_URL:'http://x/v1'},fake)).then(l=>l.json('same-as','p')),/No model is chosen/)
})

test('scouts turn source rows into candidates and ask politely',()=>{
  const rows=[{person:{value:'http://www.wikidata.org/entity/Q123'},personLabel:{value:'A Poet'},born:{value:'1900-01-01T00:00:00Z'},placeLabel:{value:'Dharwad'},coord:{value:'Point(75.0 15.4)'},occLabel:{value:'poet'}},{person:{value:'http://www.wikidata.org/entity/Q124'},personLabel:{value:'Q124'}}]
  const c=wikidataCandidates(rows);assert.equal(c.length,1);assert.deepEqual(c[0].payload.coords,[75,15.4]);assert.equal(c[0].payload.born,1900);assert.equal(c[0].payload.cluster,'people:poet')
  assert.match(wikidataQuery(50),/LIMIT 50/);assert.match(wikidataQuery(50),/cornerSouthWest/)
  const a=archiveCandidates([{identifier:'abc',title:'A Book',collection:['x','KarnatakaArchaeology'],date:'1923-01-01'},{identifier:'no-title'}]);assert.equal(a.length,1);assert.equal(a[0].payload.cluster,'archive:karnatakaarchaeology');assert.equal(a[0].payload.year,1923)
  assert.match(archiveUrl(14,60,new Date('2026-12-15T00:00:00Z')),/2026-12-01/)
})

test('verify, segments and strategist work on a store, and decisions stay with people',async()=>{
  const store=memoryStore()
  const cand=(key,title,cluster,extra={})=>({kind:'candidate',key,payload:{entity:'person',qid:key,title:{en:title},source:{url:`https://www.wikidata.org/wiki/${key}`},coords:[76,14],cluster,...extra}})
  await store.saveItems({id:1,agent:'scout'},[cand('Q901','Zzyzx One','people:poet'),cand('Q902','Zzyzx Two','people:poet'),cand('Q903',kannadaAuthors[0].name.en,'people:poet'),cand('Q904','Far Away','people:poet',{coords:[88,22]})])
  assert.equal(await store.saveItems({id:1},[cand('Q901','Zzyzx One','people:poet')]),0,'a repeated candidate is not saved twice')
  const out=await runJob({id:2,agent:'verify',params:{}},{store,llm:{available:false}});assert.equal(out.status,'done');assert.match(out.summary,/2 rejected/)
  assert.deepEqual((await store.items({kind:'candidate',status:'rejected'})).length,2);assert.equal((await store.items({kind:'candidate',status:'accepted'})).length,0)
  assert.equal((await runJob({id:3,agent:'verify',params:{}},{store,llm:{available:false}})).summary.startsWith('Checked 0'),true,'checked candidates are not checked again')
  const seg=await runJob({id:4,agent:'segments',params:{min:2}},{store});assert.match(seg.summary,/1 cluster/);assert.equal((await store.items({kind:'segment'})).length,1)
  const ideas=await runJob({id:5,agent:'strategist',params:{}},{store});assert.equal(ideas.status,'done');assert.ok((await store.items({kind:'idea'})).length>=3)
  assert.equal((await runJob({id:6,agent:'nope',params:{}},{store})).status,'failed')
})

test('ideas are ranked from real gaps and the Data wanted list',()=>{
  const ideas=ideasFrom({atlas:atlasData,counts:[{kind:'candidate',status:'accepted',total:3},{kind:'segment',status:'proposed',total:1}],wanted:[{priority:'high',title:{en:'Forest boundaries'},why:{en:'A page waits.'}},{priority:'normal',title:{en:'Soil'},why:{en:'x'}}]})
  assert.ok(ideas.every((x,i)=>x.rank===i+1&&(i===0||ideas[i-1].score>=x.score)))
  assert.ok(ideas.some(x=>/Forest boundaries/.test(x.title))&&!ideas.some(x=>/Soil/.test(x.title))&&ideas.some(x=>/Builder/.test(x.title)))
})

test('the exam coach drafts questions with their source status, and marks almost none as exam-safe while records await review',()=>{
  const all=buildQuiz(atlasData,{limit:500});assert.ok(all.length>=20)
  for(const q of all){assert.equal(q.payload.options.length,4);assert.ok(q.payload.options.includes(q.payload.answer));assert.equal(new Set(q.payload.options).size,4);assert.match(q.payload.explanation.en,/Source status/);assert.equal(typeof q.payload.safe,'boolean')}
  const safe=buildQuiz(atlasData,{limit:500,onlyVerified:true});assert.ok(safe.length<all.length&&safe.every(q=>q.payload.safe))
  assert.deepEqual(buildQuiz(atlasData,{limit:7}).map(q=>q.key),buildQuiz(atlasData,{limit:7}).map(q=>q.key),'the same data gives the same questions')
  const fake={places:['A','B','C','D'].map((n,i)=>({id:`p${i+1}`,name:{en:n},review:{status:'reviewed'}})),polities:['p1','p2','p3','p4'].map((c,i)=>({id:`k${i}`,name:{en:`K${i}`},capitalId:c,review:{status:'reviewed'},citations:[{sourceId:'s',locator:'p. 1'}]}))}
  const q=buildQuiz(fake,{limit:10,onlyVerified:true});assert.equal(q.length,4);assert.ok(q.every(x=>x.payload.safe&&x.payload.sources[0]==='s (p. 1)'))
})

test('the builder stages records as needs-review and never exposes more than the source gave',()=>{
  const r=stagedRecord({keyHash:'a'.repeat(64),payload:{entity:'person',qid:'Q5',title:{en:'X'},source:{url:'https://www.wikidata.org/wiki/Q5'},born:1900,coords:[76,14],checks:{licence:{status:'ok'},flags:['f']}}})
  assert.equal(r.id,'staged-Q5');assert.equal(r.review.status,'needs-review');assert.equal(r.stagedBy,'agent-builder');assert.deepEqual(r.flags,['f'])
})

test('anything the builder has staged on a branch is valid and still needs review',async()=>{
  let files=[];try{files=(await readdir(new URL('../src/data/agent-staged/',import.meta.url))).filter(f=>f.endsWith('.json'))}catch{}
  for(const f of files)for(const rec of JSON.parse(await read2(`src/data/agent-staged/${f}`)))assert.ok(rec.id&&rec.title&&rec.source?.url&&rec.review.status==='needs-review',`${f}: ${rec.id}`)
})

test('schedules put the Guardian daily and the scouts weekly, and never schedule the Builder or Exam coach',()=>{
  const now=new Date('2026-12-10T00:00:00Z')
  assert.deepEqual(dueAgents({},now).sort(),['guardian','scout-archive','scout-library','scout-wikidata','segments','strategist','verify'].sort())
  const fresh=Object.fromEntries(['guardian','scout-archive','scout-library','scout-wikidata','segments','strategist','verify'].map(a=>[a,'2026-12-08T00:00:00Z']))
  assert.deepEqual(dueAgents(fresh,now).sort(),['guardian','verify'].sort())
  assert.ok(!dueAgents({},now).includes('builder')&&!dueAgents({},now).includes('exam'))
})

test('the portal and server wire the agents as administrator-only, with decisions kept by people',async()=>{
  const routes=await read2('server/agents-routes.js'),app=await read2('server/app.js'),admin=await read2('src/Admin.jsx'),ui=await read2('src/AdminAgents.jsx'),sql=await read2('server/migrations/018_agents.sql')
  assert.match(app,/registerAgentRoutes\(app,\{pool,requireUser,requireApproved,requireRole\}\)/);assert.match(routes,/requireRole\('administrator'\)/)
  assert.doesNotMatch(routes,/app\.(get|post|put)\('\/api\/(?!administration)/,'no agent route outside /api/administration')
  assert.match(routes,/AGENT_IDS\.includes\(agent\)/);assert.match(routes,/already has a job waiting or running/);assert.match(routes,/status<>'built'/)
  assert.match(admin,/workspaceTab==='agents'&&<AdminAgents/);assert.match(admin,/agents:'Agents'/)
  assert.match(ui,/Nothing here is public/)
  for(const t of ['agent_jobs','agent_items','agent_state'])assert.match(sql,new RegExp(`CREATE TABLE IF NOT EXISTS ${t}`))
  assert.deepEqual(AGENT_LIST.map(a=>a.id),AGENT_IDS);assert.ok(AGENT_LIST.every(a=>a.en[1]&&a.kn[1]&&a.kn[0]))
  for(const id of AGENT_IDS)await readFile(new URL(`../scripts/agents/agents/${id}.mjs`,import.meta.url),'utf8')
})

test('the public site gains nothing from agents: no public route or page reads their tables',async()=>{
  const app=await read2('server/app.js'),appJsx=await read2('src/App.jsx')
  assert.doesNotMatch(app,/FROM agent_(items|jobs)/);assert.doesNotMatch(appJsx,/agent_items|AdminAgents|\/api\/administration\/agents/)
})

import libraryRun, { classify as libClassify, toCandidates as libCandidates, topicQuery, TOPICS as LIB_TOPICS, COLLECTIONS as LIB_COLLECTIONS } from '../scripts/agents/agents/scout-library.mjs'
test('the library review asks for both collections, leaves gazettes out, and keeps only on-topic items',async()=>{
  assert.deepEqual(LIB_COLLECTIONS,['JaiGyan','ServantsOfKnowledge'])
  const q=topicQuery('epigraphy','karnataka');assert.match(q,/collection:\(JaiGyan OR ServantsOfKnowledge\)/);assert.match(q,/NOT subject:\(gazette OR gazettes\)/);assert.match(q,/"south indian inscriptions"/);assert.match(q,/karnataka/)
  assert.match(topicQuery('history','other-state'),/madras/)
  const docs=[{identifier:'ec10',title:'Epigraphia Carnatica Inscription In Kolar District Vol.10',date:'1912-01-01',collection:['JaiGyan'],downloads:50},
    {identifier:'gz',title:'Karnataka Gazette, 2018-08-09',subject:'Karnataka Gazette'},
    {identifier:'noise',title:'A Streetcar Named Desire',subject:['drama']},
    {identifier:'ganges',title:'Critical Studies In The Mahabharata Vol.i',subject:['ganga river history']},
    {identifier:'ia',title:'The Indian Antiquary Vol-xxxviii(1909) Bombay inscriptions',collection:['ServantsOfKnowledge']}]
  const k=libCandidates(docs,'karnataka');assert.deepEqual(k.map(x=>x.key),['ec10']);assert.equal(k[0].payload.cluster,'library:epigraphy-karnataka');assert.equal(k[0].payload.year,1912);assert.deepEqual(k[0].payload.topics,['epigraphy'])
  assert.deepEqual(libCandidates(docs,'other-state').map(x=>x.key),['ia']);assert.equal(libClassify({title:'Kannada grammar'}).region,'karnataka')
  assert.ok(Object.keys(LIB_TOPICS).includes('language')&&Object.keys(LIB_TOPICS).includes('archaeology'))
  const pages=[];const f=async url=>{pages.push(url);return {ok:true,json:async()=>({response:{numFound:3,docs:url.includes('rows=0')?[]:docs}})}}
  const out=await libraryRun({params:{perTopic:5},log:()=>{},fetch:f,sleep:0,now:new Date('2026-12-01')})
  assert.match(out.summary,/karnataka epigraphy: 3 matches/);assert.ok(out.items.length>=2);assert.equal(new Set(out.items.map(i=>i.key)).size,out.items.length)
  assert.equal((await libraryRun({params:{},log:()=>{},fetch:async()=>{throw new Error('down')},sleep:0})).items.length,0)
})

test('the AI policy exists, matches what is enforced, and is shown to readers in both languages without naming a vendor',async()=>{
  const doc=await read2('docs/ai-use.md'),about=await read2('src/About.jsx'),readme=await read2('README.md')
  assert.match(doc,/never decides what is true/);assert.match(doc,/needs-review/);assert.match(doc,/branch protection/i);assert.match(doc,/Guardian/)
  for(const file of ['server/agents-routes.js','test/agents.test.js','scripts/agents/rules.mjs','scripts/agents/guardian.mjs','docs/agents.md','LICENSING.md','docs/data-model.md'])await readFile(new URL(`../${file}`,import.meta.url),'utf8')
  assert.match(about,/How AI is used/);assert.match(about,/ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆಯ ಬಳಕೆ ಹೇಗೆ/);assert.match(about,/docs\/ai-use\.md/)
  assert.doesNotMatch(doc+about,/claude|anthropic|openai|chatgpt|gemini/i);assert.match(readme,/docs\/ai-use\.md/)
})
