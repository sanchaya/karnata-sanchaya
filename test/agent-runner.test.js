import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import express from 'express'
import { registerAgentRunnerRoutes } from '../server/agent-runner-routes.js'
import { httpStore } from '../scripts/agents/store.mjs'
import { runJob } from '../scripts/agents/runner.mjs'

// A tiny stand-in for the MariaDB pool that understands exactly the statements the agent store and routes use.
const fakePool=()=>{
  const jobs=[],items=[],state={enabled:'true'};let jid=0,iid=0
  return {jobs,items,state,async query(sql,a=[]){
    const q=sql.replace(/\s+/g,' ').trim()
    if(/INSERT INTO agent_state \(name,value\) VALUES \('runner_seen'/.test(q)){state.runner_seen=a[0];return {affectedRows:1}}
    if(/SELECT value FROM agent_state WHERE name='runner_seen'/.test(q))return state.runner_seen?[{value:state.runner_seen}]:[]
    if(/SELECT value FROM agent_state/.test(q))return [{value:state.enabled}]
    if(/SELECT COUNT\(\*\) n FROM agent_jobs WHERE status='queued'/.test(q))return [{n:jobs.filter(j=>j.status==='queued').length}]
    if(/SELECT agent,MAX\(finished_at\) f FROM agent_jobs WHERE status='done'/.test(q)){const m={};for(const j of jobs.filter(j=>j.status==='done'))m[j.agent]=j.finished_at;return Object.entries(m).map(([agent,f])=>({agent,f}))}
    if(/SELECT agent FROM agent_jobs WHERE status IN/.test(q))return jobs.filter(j=>['queued','running'].includes(j.status)).map(j=>({agent:j.agent}))
    if(/SELECT id,agent,params FROM agent_jobs WHERE status='queued'/.test(q)){const j=jobs.find(j=>j.status==='queued');return j?[{id:j.id,agent:j.agent,params:j.params}]:[]}
    if(/UPDATE agent_jobs SET status='running'/.test(q)){const j=jobs.find(j=>j.id===a[0]&&j.status==='queued');if(j)j.status='running';return {affectedRows:j?1:0}}
    if(/UPDATE agent_jobs SET status=\?,finished_at/.test(q)){const j=jobs.find(j=>j.id===a[3]&&(!/AND status='running'/.test(q)||j.status==='running'));if(j)Object.assign(j,{status:a[0],finished_at:new Date().toISOString(),summary:a[1],log:a[2]});return {affectedRows:j?1:0}}
    if(/SELECT COUNT\(\*\) n FROM agent_jobs WHERE agent=\?/.test(q))return [{n:jobs.filter(j=>j.agent===a[0]&&['queued','running'].includes(j.status)).length}]
    if(/INSERT INTO agent_jobs/.test(q)){const j={id:++jid,agent:a[0],params:a[1],status:'queued'};jobs.push(j);return {insertId:j.id,affectedRows:1}}
    if(/INSERT IGNORE INTO agent_items/.test(q)){if(items.some(i=>i.kind===a[2]&&i.key_hash===a[3]))return {affectedRows:0};items.push({id:++iid,job_id:a[0],agent:a[1],kind:a[2],key_hash:a[3],payload:a[4],status:a[5],reason:a[6]});return {affectedRows:1}}
    if(/SELECT \* FROM agent_items/.test(q)){let r=[...items];let i=0;if(/kind=\?/.test(q)){const k=a[i++];r=r.filter(x=>x.kind===k)}const m=/status IN \(([?,]+)\)/.exec(q);if(m){const st=a.slice(i,i+m[1].split(',').length);r=r.filter(x=>st.includes(x.status))}return r}
    if(/SELECT status FROM agent_items WHERE id=\?/.test(q)){const x=items.find(i=>i.id===a[0]);return x?[{status:x.status}]:[]}
    const up=/UPDATE agent_items SET (.+) WHERE id=\?/.exec(q)
    if(up){const x=items.find(i=>i.id===a.at(-1));if(!x)return {affectedRows:0};up[1].split(',').forEach((s,n)=>{x[s.split('=')[0]]=a[n]});return {affectedRows:1}}
    throw new Error(`fake pool does not know: ${q}`)
  }}
}
const TOKEN='t'.repeat(32)
const start=async(env={AGENT_RUNNER_TOKEN:TOKEN})=>{
  const pool=fakePool(),app=express();app.use(express.json());const on=registerAgentRunnerRoutes(app,{pool,env})
  const server=await new Promise(r=>{const s=app.listen(0,()=>r(s))});return {pool,on,server,base:`http://127.0.0.1:${server.address().port}`}
}
const cand=(key,title,extra={})=>({kind:'candidate',key,payload:{entity:'person',qid:key,title:{en:title},source:{url:`https://www.wikidata.org/wiki/${key}`},coords:[76,14],cluster:'people:poet',...extra}})

test('the runner door does not exist without a long token, and refuses a wrong or missing one',async()=>{
  const off=await start({});assert.equal(off.on,false);assert.equal((await fetch(`${off.base}/api/agent-runner/pending`)).status,404);off.server.close()
  const short=await start({AGENT_RUNNER_TOKEN:'short'});assert.equal(short.on,false);short.server.close()
  const {server,base}=await start()
  assert.equal((await fetch(`${base}/api/agent-runner/pending`)).status,401)
  assert.equal((await fetch(`${base}/api/agent-runner/pending`,{headers:{authorization:'Bearer wrong'}})).status,401)
  assert.equal((await fetch(`${base}/api/agent-runner/pending`,{headers:{authorization:`Bearer ${TOKEN}`}})).status,200)
  server.close()
})

test('a GitHub-style runner works through HTTP only: it learns there is work, runs a job and writes results back',async()=>{
  const {pool,server,base}=await start(),store=httpStore(base,TOKEN)
  assert.equal(pool.state.runner_seen,undefined,'no runner has been seen yet')
  const first=await store.pending();assert.ok(Date.now()-new Date(pool.state.runner_seen)<5000,'asking what is pending counts as the runner checking in');assert.equal(first.enabled,true);assert.ok(first.due.includes('guardian')&&first.work,'nothing has run yet, so agents are due')
  assert.ok(await store.enqueue('verify',{}));assert.equal(await store.enqueue('verify',{}),null,'one open job per agent')
  assert.equal(await store.saveItems({id:1},[cand('Q901','Zzyzx One'),cand('Q904','Far Away',{coords:[88,22]})]),2)
  assert.equal(await store.saveItems({id:1},[cand('Q901','Zzyzx One')]),0)
  const job=await store.claim();assert.equal(job.agent,'verify');assert.equal(await store.claim(),null)
  const res=await runJob(job,{store,llm:{available:false}});assert.equal(res.status,'done');assert.match(res.summary,/1 rejected/)
  await store.finish(job.id,res.status,res.summary,res.log)
  assert.equal(pool.jobs[0].status,'done');assert.equal((await store.items({kind:'candidate',status:'rejected'})).length,1);assert.equal(pool.items.find(i=>i.status==='proposed').payload.checks?.decision??JSON.parse(pool.items.find(i=>i.status==='proposed').payload).checks.decision,'pass')
  assert.ok((await store.lastRuns()).verify);pool.state.enabled='false';assert.equal((await store.pending()).work,false,'the kill switch stops all work');assert.equal(await store.claim(),null)
  server.close()
})

test('a runner token can never publish: it cannot accept, reopen or build what a person has not accepted',async()=>{
  const {pool,server,base}=await start(),store=httpStore(base,TOKEN)
  await store.saveItems({id:1},[cand('Q1','One'),cand('Q2','Two'),cand('Q3','Three')])
  const [a,b,c]=pool.items.map(i=>i.id)
  await assert.rejects(()=>store.updateItem(a,{status:'accepted'}),/403/)
  await assert.rejects(()=>store.updateItem(a,{status:'built'}),/409/,'a proposed item cannot be built')
  assert.equal(await store.updateItem(a,{status:'rejected',reason:'duplicate'}),true)
  await assert.rejects(()=>store.updateItem(a,{status:'proposed'}),/409/,'a rejection is not undone by a runner')
  pool.items.find(i=>i.id===b).status='accepted'   // what an administrator does in the portal
  await assert.rejects(()=>store.updateItem(b,{status:'rejected'}),/409/,'an accepted item is not rejected by a runner')
  assert.equal(await store.updateItem(b,{status:'built',reason:'In branch x'}),true)
  assert.equal(await store.updateItem(c,{payload:{checked:true}}),true)
  const bad=await fetch(`${base}/api/agent-runner/items/save`,{method:'POST',headers:{authorization:`Bearer ${TOKEN}`,'content-type':'application/json'},body:JSON.stringify({items:[{kind:'nonsense',key:'x',payload:{}}]})});assert.equal(bad.status,400)
  const big=await fetch(`${base}/api/agent-runner/items/save`,{method:'POST',headers:{authorization:`Bearer ${TOKEN}`,'content-type':'application/json'},body:JSON.stringify({items:[{kind:'idea',key:'x',payload:{t:'x'.repeat(30000)}}]})});assert.equal(big.status,400)
  const sneaky=await fetch(`${base}/api/agent-runner/items/save`,{method:'POST',headers:{authorization:`Bearer ${TOKEN}`,'content-type':'application/json'},body:JSON.stringify({items:[{...cand('Q9','Nine'),status:'accepted'}]})});assert.equal(sneaky.status,200)
  assert.equal(pool.items.find(i=>i.key_hash&&JSON.parse(typeof i.payload==='string'?i.payload:JSON.stringify(i.payload)).qid==='Q9').status,'proposed','a status sent with a new item is ignored')
  server.close()
})

test('the GitHub workflow asks first, runs only when there is work, and keeps the Builder behind a variable',async()=>{
  const wf=await readFile(new URL('../.github/workflows/agents.yml',import.meta.url),'utf8'),runner=await readFile(new URL('../scripts/agents/runner.mjs',import.meta.url),'utf8'),builder=await readFile(new URL('../scripts/agents/agents/builder.mjs',import.meta.url),'utf8')
  assert.match(wf,/cron: '\*\/30/);assert.match(wf,/repository_dispatch/);assert.match(wf,/\/api\/agent-runner\/pending/);assert.match(wf,/steps\.gate\.outputs\.work == 'true'/)
  assert.match(wf,/HTTP \$code/);assert.match(wf,/\[ "\$code" = "401" \] \|\| \[ "\$code" = "403" \]/);assert.match(wf,/cf-ray/,'the Cloudflare Ray ID is printed so the blocking rule can be found');assert.match(wf,/exit 1/,'a refusal by the app or Cloudflare fails the run instead of being hidden')
  assert.match(wf,/vars\.AGENTS_GITHUB_RUNNER == 'true'/);assert.match(wf,/github\.event_name == 'workflow_dispatch'/,'scheduled runs are opt-in; a manual run always works')
  assert.match(wf,/vars\.AGENTS_ENABLED != 'false'/);assert.match(wf,/AGENTS_ALLOW_PUSH: \$\{\{ vars\.AGENTS_ALLOW_PUSH \}\}/);assert.match(wf,/runner\.mjs --once --schedule --remote/)
  assert.doesNotMatch(wf,/secrets\.(?!AGENTS_API_URL|AGENTS_API_TOKEN)/,'only the two runner secrets')
  assert.match(runner,/--remote/);assert.match(builder,/AGENTS_ALLOW_PUSH==='true'/);assert.doesNotMatch(builder,/push['"],\s*['"]origin['"],\s*['"]main/)
  const app=await readFile(new URL('../server/app.js',import.meta.url),'utf8');assert.match(app,/registerAgentRunnerRoutes\(app,\{pool\}\)/)
})

import { desiredVars, mask, parseDeployUrl, syncEnv } from '../scripts/coolify-sync-env.mjs'
import { makeToken } from '../scripts/agents-secrets.mjs'

test('the deploy sends only the agent settings to Coolify, never prints a value, and warns instead of failing',async()=>{
  assert.deepEqual(parseDeployUrl('https://c.example.org/api/v1/deploy?uuid=abc&force=false'),{api:'https://c.example.org/api/v1',uuid:'abc'})
  assert.equal(parseDeployUrl('https://c.example.org/coolify/api/v1/deploy?uuid=abc').api,'https://c.example.org/coolify/api/v1')
  assert.throws(()=>parseDeployUrl('https://c.example.org/api/v1/deploy'),/uuid/)
  assert.deepEqual(desiredVars({AGENTS_API_TOKEN:'tok',GITHUB_REPOSITORY:'o/r',AGENTS_DISPATCH_TOKEN:' ',OTHER:'x'}),[['AGENT_RUNNER_TOKEN','tok'],['GITHUB_REPOSITORY','o/r']])
  assert.equal(mask('failed with tok and tok',['tok']),'failed with *** and ***')
  const env={AGENTS_API_TOKEN:'t'.repeat(40),GITHUB_REPOSITORY:'o/r'},lines=[]
  const calls=[];const ok=async(url,o)=>{calls.push({url,method:o.method,body:JSON.parse(o.body),auth:o.headers.authorization});return {ok:true,status:200,text:async()=>''}}
  const r=await syncEnv({deployUrl:'https://c.example.org/api/v1/deploy?uuid=abc',token:'cooltoken',env,fetchImpl:ok,log:m=>lines.push(m)})
  assert.equal(r.sent,2);assert.equal(calls.length,1);assert.equal(calls[0].method,'PATCH');assert.match(calls[0].url,/\/applications\/abc\/envs\/bulk$/);assert.deepEqual(calls[0].body.data.map(x=>x.key),['AGENT_RUNNER_TOKEN','GITHUB_REPOSITORY']);assert.equal(calls[0].auth,'Bearer cooltoken')
  assert.ok(calls[0].body.data.every(x=>x.is_build_time===false&&x.is_preview===false))
  assert.ok(!lines.join('\n').includes(env.AGENTS_API_TOKEN),'the token is never logged')
  // bulk refused: falls back to one by one (create, then update when the key exists)
  const seq=[];const flaky=async(url,o)=>{seq.push(`${o.method} ${url.split('/applications/abc')[1]}`);const bulk=url.endsWith('/bulk'),dup=o.method==='POST';return {ok:!(bulk||dup),status:bulk?404:dup?409:200,text:async()=>`no ${env.AGENTS_API_TOKEN}`}}
  const lines2=[];const r2=await syncEnv({deployUrl:'https://c.example.org/api/v1/deploy?uuid=abc',token:'x',env,fetchImpl:flaky,log:m=>lines2.push(m)})
  assert.deepEqual(seq,['PATCH /envs/bulk','POST /envs','PATCH /envs','POST /envs','PATCH /envs']);assert.equal(r2.sent,2)
  // everything refused: a warning that does not leak the token
  const lines3=[];const no=async()=>({ok:false,status:403,text:async()=>`denied for ${env.AGENTS_API_TOKEN}`})
  const r3=await syncEnv({deployUrl:'https://c.example.org/api/v1/deploy?uuid=abc',token:'x',env,fetchImpl:no,log:m=>lines3.push(m)});assert.equal(r3.failed,2);assert.match(lines3.join('\n'),/::warning::Could not set AGENT_RUNNER_TOKEN/);assert.ok(!lines3.join('\n').includes(env.AGENTS_API_TOKEN))
  assert.equal((await syncEnv({deployUrl:'https://c.example.org/api/v1/deploy?uuid=abc',token:'x',env:{},fetchImpl:no,log:()=>{}})).sent,0)
  assert.equal((await syncEnv({deployUrl:'https://c.example.org/api/v1/deploy?uuid=abc',token:'x',env,fetchImpl:no,dryRun:true,log:m=>lines.push(m)})).dryRun,true)
})

test('the token generator makes long random strings, and the deploy workflow wires the sync in after the tests and before the deploy',async()=>{
  const a=makeToken(),b=makeToken();assert.match(a,/^[0-9a-f]{64}$/);assert.notEqual(a,b)
  const wf=await readFile(new URL('../.github/workflows/deploy-live.yml',import.meta.url),'utf8')
  assert.ok(wf.indexOf('npm ci && npm test')<wf.indexOf('coolify-sync-env.mjs')&&wf.indexOf('coolify-sync-env.mjs')<wf.indexOf('Trigger the Coolify deploy'))
  assert.match(wf,/AGENTS_API_TOKEN: \$\{\{ secrets\.AGENTS_API_TOKEN \}\}/);assert.match(wf,/env\.AGENTS_API_TOKEN != ''/)
  assert.doesNotMatch(await readFile(new URL('../scripts/coolify-sync-env.mjs',import.meta.url),'utf8'),/console\.log\([^)]*(value|token)\b(?!s)/,'values are not logged')
  const ex=await readFile(new URL('../.env.example',import.meta.url),'utf8');assert.match(ex,/AGENT_RUNNER_TOKEN=\n/)
})

test('the portal says why it is empty and when a runner last checked in',async()=>{
  const ui=await readFile(new URL('../src/AdminAgents.jsx',import.meta.url),'utf8'),routes=await readFile(new URL('../server/agents-routes.js',import.meta.url),'utf8'),runner=await readFile(new URL('../scripts/agents/runner.mjs',import.meta.url),'utf8')
  assert.match(ui,/No runner has contacted the app yet/);assert.match(ui,/state\.runnerSeen/);assert.match(routes,/runner_seen/);assert.match(runner,/store\.heartbeat/)
})

test('the compose file hands the agent settings to the container, blank by default, because Coolify passes only what it lists',async t=>{
  const c=await readFile(new URL('../compose.yaml',import.meta.url),'utf8')
  // Coolify builds from its own rewritten copy of compose.yaml (comments dropped, networks and labels added). A deploy must never depend on a
  // file Coolify rewrites, so this check runs on the original in git and skips itself on a rewritten copy.
  if(!c.includes('Improvement agents (docs/agents.md)'))return t.skip('compose.yaml here is not the original (Coolify rewrites it in its build copy)')
  const portal=c.slice(c.indexOf('  portal:'))
  for(const name of ['AGENT_RUNNER_TOKEN','GITHUB_REPOSITORY','GITHUB_DISPATCH_TOKEN'])assert.match(portal,new RegExp(`      ${name}: \\$\\{${name}:-\\}`),`${name} must be passed to the portal service`)
  assert.doesNotMatch(c,/AGENT_RUNNER_TOKEN: [^$\s]/,'no token is written into the compose file')
})
