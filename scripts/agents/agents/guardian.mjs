// The nightly Guardian (scripts/agents/guardian.mjs) as a job. Findings become items you can see in the portal.
import { spawnSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
export default async function run({params,log,cwd=process.cwd()}){
  const args=['scripts/agents/guardian.mjs','--days',String(params.days||7),'--links',String(params.links||25),...(params.skipTests?['--skip-tests']:[])]
  const r=spawnSync('node',args,{cwd,encoding:'utf8',maxBuffer:64*1024*1024});log((r.stdout||'').slice(-4000))
  const day=new Date().toISOString().slice(0,10);let report={}
  try{report=JSON.parse(await readFile(`${cwd}/var/agent-runs/${day}-guardian.json`,'utf8'))}catch{return {summary:'The Guardian produced no report.',items:[]}}
  const bad=report.checks.filter(c=>!c.ok).map(c=>c.name)
  return {summary:`${bad.length?`FAILED: ${bad.join(', ')}. `:'All checks passed. '}${report.deadLinks.length} link(s) not answering well; ${report.kannada.reduce((n,k)=>n+k.lines,0)} Kannada lines to proofread.`,
    items:report.deadLinks.map(d=>({kind:'finding',key:d.url,payload:{title:{en:`Cited link not answering (${d.status||'no reply'})`},url:d.url}}))}
}
