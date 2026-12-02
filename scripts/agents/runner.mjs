// Runs the agents. The portal queues jobs in MariaDB; this process picks them up, runs them and writes the results back.
//   node scripts/agents/runner.mjs --once            run every queued job, then stop (use as a Coolify scheduled task)
//   node scripts/agents/runner.mjs --loop            poll every 30 seconds
//   node scripts/agents/runner.mjs --schedule        also queue the agents that are due (Guardian daily, scouts weekly, Builder and Exam never)
//   node scripts/agents/runner.mjs --remote         use the app's HTTP API (AGENTS_API_URL, AGENTS_API_TOKEN) instead of the database: for GitHub Actions
//   node scripts/agents/runner.mjs --local <agent>   run one agent against an in-memory store and print the result (no database)
import { atlasData } from '../../src/data/atlas.js'
import { AGENT_IDS } from './names.mjs'
import { dueAgents } from './rules.mjs'
import { makeLlm } from './llm.mjs'
import { dbStore, httpStore, memoryStore } from './store.mjs'

export async function runJob(job,{store,llm,extra={}}){
  const lines=[],log=m=>lines.push(`${new Date().toISOString()} ${m}`)
  if(!AGENT_IDS.includes(job.agent))return {status:'failed',summary:`Unknown agent ${job.agent}`,log:lines.join('\n')}
  try{
    const mod=await import(`./agents/${job.agent}.mjs`),out=await mod.default({params:job.params||{},store,atlas:atlasData,llm,log,...extra})
    const added=await store.saveItems(job,(out.items||[]).map(i=>({...i,agent:job.agent})))
    return {status:'done',summary:`${out.summary}${out.items?.length?` (${added} new of ${out.items.length})`:''}`,log:lines.join('\n')}
  }catch(error){return {status:'failed',summary:String(error.message).slice(0,300),log:`${lines.join('\n')}\n${error.stack||error}`}}
}

// One pass: report that a runner is alive, queue what is due, and run every queued job. Used by this script and by the app server's built-in runner.
export async function runCycle({store,llm,schedule=false,log=()=>{}}){
  if(store.heartbeat)await store.heartbeat()
  if(!(await store.enabled())){log('Agents are switched off in the portal.');return}
  if(schedule)for(const agent of dueAgents(await store.lastRuns()))if(await store.enqueue(agent,{}))log(`Queued ${agent}`)
  for(let job=await store.claim();job;job=await store.claim()){
    const res=await runJob(job,{store,llm});await store.finish(job.id,res.status,res.summary,res.log);log(`#${job.id} ${job.agent}: ${res.status}. ${res.summary}`)
  }
}

if(import.meta.url===`file://${process.argv[1]}`){
  const flag=n=>process.argv.includes(`--${n}`),llm=await makeLlm()
  if(flag('local')){
    const agent=process.argv[process.argv.indexOf('--local')+1],store=memoryStore(),res=await runJob({id:0,agent,params:{}},{store,llm})
    console.log(res.status,res.summary);console.log(JSON.stringify(store.rows.slice(0,3),null,1));process.exit(res.status==='done'?0:1)
  }
  if(flag('remote')&&!(process.env.AGENTS_API_URL&&process.env.AGENTS_API_TOKEN)){console.error('--remote needs AGENTS_API_URL and AGENTS_API_TOKEN.');process.exit(2)}
  const store=flag('remote')?httpStore(process.env.AGENTS_API_URL,process.env.AGENTS_API_TOKEN):await dbStore()
  const cycle=()=>runCycle({store,llm,schedule:flag('schedule'),log:console.log})
  await cycle()
  if(flag('loop'))setInterval(()=>cycle().catch(e=>console.error(e)),30000);else await store.close()
}
