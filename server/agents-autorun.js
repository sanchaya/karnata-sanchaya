// The agents run inside the app server itself, so nothing outside it (GitHub Actions, a Coolify scheduled task) is needed. Every few minutes this
// queues the agents that are due and runs what is queued, using the same database tables as the Agents tab. Switch off with AGENTS_AUTORUN=false
// (or with the switch in the Agents tab); it only starts in production. A second runner (a scheduled task) is harmless: a job is claimed by one runner.
export function startAgentsAutorun({pool,env=process.env,log=console.log}){
  if(env.AGENTS_AUTORUN==='false')return ()=>{}
  const minutes=Math.max(1,Number(env.AGENTS_AUTORUN_MINUTES)||15)
  let busy=false,llm=null
  const tick=async()=>{
    if(busy)return;busy=true
    try{
      const [{runCycle},{poolStore},{makeLlm}]=await Promise.all([import('../scripts/agents/runner.mjs'),import('../scripts/agents/store.mjs'),import('../scripts/agents/llm.mjs')])
      llm??=await makeLlm()
      // Merged inbox files (weekly GitHub collection) become proposed items in the Agents tab.
      await (await import('../scripts/agents/inbox.mjs')).importInbox(poolStore(pool),{log:message=>log(`[agents] ${message}`)})
      await runCycle({store:poolStore(pool),llm,schedule:true,log:message=>log(`[agents] ${message}`)})
    }catch(error){log(`[agents] cycle failed: ${error.message}`)}finally{busy=false}
  }
  const first=setTimeout(tick,60000),every=setInterval(tick,minutes*60000)
  first.unref?.();every.unref?.()
  return ()=>{clearTimeout(first);clearInterval(every)}
}
