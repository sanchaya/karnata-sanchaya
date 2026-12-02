// Guardian: the nightly check. Runs the project's own checks, lists new Kannada text that needs a native reader,
// samples cited links for rot, and counts records by review status. It changes nothing in the repository.
//   node scripts/agents/guardian.mjs [--days 7] [--links 25] [--skip-tests]
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { appendFile } from 'node:fs/promises'
import { atlasData } from '../../src/data/atlas.js'
import { checkLiveSite, dayIndex, enabled, kannadaAdded, sampleForDay, TAP, writeRun, summary } from './lib.mjs'

if(!enabled()){console.log('AGENTS_ENABLED is false; Guardian is switched off.');process.exit(0)}
const arg=(name,fallback)=>{const i=process.argv.indexOf(`--${name}`);return i>=0?process.argv[i+1]:fallback}
const days=Number(arg('days',7)),perRun=Number(arg('links',25)),skipTests=process.argv.includes('--skip-tests')||!existsSync('test')
const run={agent:'guardian',date:new Date().toISOString().slice(0,10),checks:[],kannada:[],deadLinks:[]}
const sh=(cmd,args)=>spawnSync(cmd,args,{encoding:'utf8',maxBuffer:64*1024*1024})

if(!skipTests){
  const t=sh('npm',['test']),r=TAP(t.stdout+t.stderr)
  run.checks.push({name:'tests',ok:r.ok,detail:r.ok?`${r.pass} passed`:`${r.fail} failed of ${r.pass+r.fail}`})
}

// The live front page must load: this is the failure that leaves visitors on the loading screen.
const live=await checkLiveSite(process.env.LIVE_URL||'https://karnata.sanchaya.net');run.checks.push({name:'live-site',ok:live.ok,detail:live.detail})

const diff=sh('git',['log',`--since=${days} days ago`,'-p','--unified=0','--','src','docs','README.md']).stdout||''
run.kannada=kannadaAdded(diff)
run.checks.push({name:'kannada-review',ok:true,detail:`${run.kannada.reduce((n,k)=>n+k.lines,0)} lines of new Kannada in ${run.kannada.length} files over ${days} days (all drafts until a native reader signs off)`})

const counts={}
for(const [key,list] of Object.entries(atlasData))if(Array.isArray(list))for(const rec of list){const s=rec?.review?.status;if(s)counts[s]=(counts[s]||0)+1}
run.reviewStatus=counts
run.checks.push({name:'review-status',ok:true,detail:Object.entries(counts).map(([k,v])=>`${k} ${v}`).join(', ')||'none'})

// Links: a polite sample (one request a second, a generic user-agent, no personal details).
const urls=[...new Set(atlasData.sources.map(s=>s.url).filter(u=>/^https:\/\//.test(u||'')))].sort()
const sample=sampleForDay(urls,perRun,dayIndex())
for(const url of sample){
  let status=0
  try{const res=await fetch(url,{method:'HEAD',redirect:'follow',signal:AbortSignal.timeout(10000),headers:{'User-Agent':'atlas-link-check (non-commercial research atlas)'}});status=res.status}catch{status=0}
  if(status===405||status===403)try{status=(await fetch(url,{redirect:'follow',signal:AbortSignal.timeout(10000),headers:{'User-Agent':'atlas-link-check (non-commercial research atlas)'}})).status}catch{status=0}
  if(status===0||status>=400)run.deadLinks.push({url,status})
  await new Promise(r=>setTimeout(r,1000))
}
run.checks.push({name:'link-sample',ok:true,detail:`${sample.length} of ${urls.length} cited links visited, ${run.deadLinks.length} not answering well (a 403 or timeout is often a site refusing automated visits, not a dead link)`})

const base=await writeRun(run)
console.log(summary(run))
if(process.env.GITHUB_STEP_SUMMARY)await appendFile(process.env.GITHUB_STEP_SUMMARY,summary(run))
console.log(`Saved ${base}.json`)
process.exit(run.checks.every(c=>c.ok)?0:1)
