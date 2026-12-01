// Sets the agent settings on the Coolify application as part of a deploy, from GitHub secrets, so nothing is pasted into Coolify by hand.
// Reads COOLIFY_DEPLOY_URL (its origin and ?uuid= say which Coolify and which application) and COOLIFY_TOKEN (needs permission to write
// environment variables, not only to deploy). Values are never printed. A failure is a warning, not a failed deploy.
//   AGENTS_API_TOKEN       becomes AGENT_RUNNER_TOKEN in the app
//   AGENTS_DISPATCH_TOKEN  becomes GITHUB_DISPATCH_TOKEN (optional)
//   GITHUB_REPOSITORY      is passed through (the workflow supplies it)
//   node scripts/coolify-sync-env.mjs [--dry-run]
export const parseDeployUrl=url=>{
  const u=new URL(url),uuid=u.searchParams.get('uuid')
  if(!uuid)throw new Error('COOLIFY_DEPLOY_URL has no ?uuid= part.')
  const root=u.pathname.includes('/api/')?u.pathname.slice(0,u.pathname.indexOf('/api/')):''
  return {api:`${u.origin}${root}/api/v1`,uuid}
}
export const desiredVars=env=>[['AGENT_RUNNER_TOKEN',env.AGENTS_API_TOKEN],['GITHUB_DISPATCH_TOKEN',env.AGENTS_DISPATCH_TOKEN],['GITHUB_REPOSITORY',env.GITHUB_REPOSITORY]].filter(([,v])=>v&&String(v).trim())
export const mask=(text,secrets)=>secrets.reduce((t,s)=>s?t.split(s).join('***'):t,String(text))

export async function syncEnv({deployUrl,token,env=process.env,fetchImpl=fetch,dryRun=false,log=console.log}){
  const vars=desiredVars(env),secrets=vars.map(([,v])=>v)
  if(!vars.length){log('No agent settings to send.');return {sent:0}}
  const {api,uuid}=parseDeployUrl(deployUrl),headers={authorization:`Bearer ${token}`,'content-type':'application/json',accept:'application/json'}
  const body=vars.map(([key,value])=>({key,value,is_preview:false,is_build_time:false,is_literal:true}))
  if(dryRun){log(`Would set on ${api}/applications/${uuid}: ${vars.map(([k])=>k).join(', ')}`);return {sent:0,dryRun:true}}
  const call=async(method,path,b)=>fetchImpl(`${api}/applications/${uuid}${path}`,{method,headers,body:JSON.stringify(b),signal:AbortSignal.timeout(30000)})
  let res=await call('PATCH','/envs/bulk',{data:body}),how='bulk'
  if(!res.ok){
    // Older or differently configured instances: create each one, and update it if it already exists.
    how='one by one';let failed=0
    for(const item of body){
      let r=await call('POST','/envs',item)
      if(!r.ok)r=await call('PATCH','/envs',item)
      if(!r.ok){failed++;log(`::warning::Could not set ${item.key} on Coolify (HTTP ${r.status}). Check the token's permissions: ${mask(await r.text().catch(()=>''),secrets).slice(0,160)}`)}
    }
    if(failed)return {sent:body.length-failed,failed}
  }
  log(`Set ${vars.map(([k])=>k).join(', ')} on Coolify (${how}).`);return {sent:body.length}
}

if(import.meta.url===`file://${process.argv[1]}`){
  const {COOLIFY_DEPLOY_URL:deployUrl,COOLIFY_TOKEN:token}=process.env
  if(!deployUrl||!token){console.log('COOLIFY_DEPLOY_URL or COOLIFY_TOKEN is not set; nothing to sync.');process.exit(0)}
  try{await syncEnv({deployUrl,token,dryRun:process.argv.includes('--dry-run')})}catch(e){console.log(`::warning::Coolify settings were not synced: ${mask(e.message,desiredVars(process.env).map(([,v])=>v))}`)}
}
