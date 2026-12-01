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
