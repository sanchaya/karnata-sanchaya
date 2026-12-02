// Shared helpers for the improvement agents (see docs/agents.md). Pure functions, so they can be tested.
// Convention: agents write to var/agent-runs/ and to branches or issues; they never write to src/data directly or push to main.
import { mkdir, writeFile } from 'node:fs/promises'

export const KANNADA=/[ಀ-೿]/
export const enabled=(env=process.env)=>String(env.AGENTS_ENABLED??'true').toLowerCase()!=='false'

// Added lines that hold Kannada text, per file, from a unified diff taken with --unified=0.
export const kannadaAdded=diff=>{
  const files={};let file=null
  for(const line of diff.split('\n')){
    if(line.startsWith('+++ b/')){file=line.slice(6);continue}
    if(line.startsWith('+')&&!line.startsWith('+++')&&file&&KANNADA.test(line))files[file]=(files[file]||0)+1
  }
  return Object.entries(files).map(([name,lines])=>({file:name,lines})).sort((a,b)=>b.lines-a.lines)
}

// A rotating sample, so every cited URL is visited over time without hitting a site hard in one night.
export const sampleForDay=(items,perRun,dayIndex)=>{
  if(!items.length)return []
  const n=Math.min(perRun,items.length),start=(dayIndex*n)%items.length
  return Array.from({length:n},(_,i)=>items[(start+i)%items.length])
}
export const dayIndex=(date=new Date())=>Math.floor(date.getTime()/86400000)

export const TAP=output=>{
  const pass=Number(/^# pass (\d+)/m.exec(output)?.[1]??NaN),fail=Number(/^# fail (\d+)/m.exec(output)?.[1]??NaN)
  return {pass,fail,ok:fail===0&&Number.isFinite(pass)}
}

export const summary=(run)=>{
  const lines=[`# ${run.agent} report, ${run.date}`,'']
  for(const c of run.checks)lines.push(`- ${c.ok?'PASS':'FAIL'} ${c.name}: ${c.detail}`)
  if(run.kannada?.length){lines.push('','Kannada added in the last days, for native proofreading:');for(const k of run.kannada.slice(0,15))lines.push(`- ${k.file}: ${k.lines} lines`)}
  if(run.deadLinks?.length){lines.push('','Cited links that did not answer well:');for(const d of run.deadLinks)lines.push(`- ${d.status} ${d.url}`)}
  return lines.join('\n')+'\n'
}

export const writeRun=async(run,dir='var/agent-runs')=>{
  await mkdir(dir,{recursive:true})
  const base=`${dir}/${run.date}-${run.agent}`
  await writeFile(`${base}.json`,JSON.stringify(run,null,2)+'\n');await writeFile(`${base}.md`,summary(run))
  return base
}

// Does the live front page load? Fetch "/" as a visitor would, find the script and style files it asks for, and check each answers 200.
// A page that points at files the server no longer has leaves the app stuck on its loading screen (a CDN holding an old copy does this).
// From a network the CDN challenges (a bot check page, HTTP 403) the check is skipped, not failed.
export const assetsOf=html=>[...new Set([...String(html).matchAll(/(?:src|href)=["']((?:\.?\/)?assets\/[^"']+\.(?:js|css))["']/g)].map(m=>m[1].replace(/^\.?\//,'')))]
export async function checkLiveSite(url,fetchImpl=fetch){
  const base=url.replace(/\/$/,''),ua={'User-Agent':'atlas-site-check (non-commercial research atlas)'}
  const page=await fetchImpl(`${base}/`,{headers:ua,signal:AbortSignal.timeout(20000)}).catch(e=>({ok:false,status:0,error:e.message}))
  if(!page.ok&&page.status===403)return {ok:true,skipped:true,detail:`skipped: the front page answered HTTP 403 from this network (a bot check), so it could not be tested`}
  if(!page.ok)return {ok:false,detail:`the front page did not load (HTTP ${page.status||page.error})`}
  const html=await page.text()
  if(/Just a moment\.\.\./.test(html))return {ok:true,skipped:true,detail:'skipped: a bot check page was returned, so the front page could not be tested'}
  const assets=assetsOf(html),bad=[]
  if(!assets.length)return {ok:false,detail:'the front page lists no script or style files, so the app cannot start'}
  for(const a of assets){const r=await fetchImpl(`${base}/${a}`,{method:'HEAD',headers:ua,signal:AbortSignal.timeout(20000)}).catch(()=>({status:0}));if(r.status!==200)bad.push(`${a} (HTTP ${r.status})`)}
  return bad.length?{ok:false,detail:`the front page asks for files the server does not have: ${bad.join(', ')}. The app is stuck on its loading screen; a CDN cache may hold an old copy of the page, so purge it`}:{ok:true,detail:`the front page and its ${assets.length} files load`}
}
