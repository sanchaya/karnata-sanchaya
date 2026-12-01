// Administrator-only routes for the improvement agents (docs/agents.md). The portal queues jobs and decides on what agents propose;
// scripts/agents/runner.mjs, a separate process, runs the jobs. Nothing here publishes anything.
import { AGENT_IDS } from '../scripts/agents/names.mjs'

const clip=(value,max)=>typeof value==='string'?value.trim().slice(0,max):''

export function registerAgentRoutes(app,{pool,requireUser,requireApproved,requireRole}){
  const admin=[requireUser,requireApproved,requireRole('administrator')]
  const isEnabled=async()=>(await pool.query("SELECT value FROM agent_state WHERE name='enabled'"))[0]?.value!=='false'

  app.get('/api/administration/agents',...admin,async(req,res)=>{
    const [jobs,counts,lastRuns]=await Promise.all([
      pool.query('SELECT id,agent,status,requested_by,created_at,started_at,finished_at,summary FROM agent_jobs ORDER BY id DESC LIMIT 30'),
      pool.query('SELECT kind,status,COUNT(*) total FROM agent_items GROUP BY kind,status'),
      pool.query("SELECT agent,MAX(finished_at) finished_at FROM agent_jobs WHERE status='done' GROUP BY agent")
    ])
    const seen=(await pool.query("SELECT value FROM agent_state WHERE name='runner_seen'"))[0]?.value||null
    res.json({enabled:await isEnabled(),runnerSeen:seen,jobs,counts:counts.map(r=>({kind:r.kind,status:r.status,total:Number(r.total)})),lastRuns})
  })

  app.put('/api/administration/agents/enabled',...admin,async(req,res)=>{
    const enabled=req.body?.enabled===false?'false':'true'
    await pool.query("INSERT INTO agent_state (name,value) VALUES ('enabled',?) ON DUPLICATE KEY UPDATE value=VALUES(value)",[enabled])
    res.json({enabled:enabled==='true'})
  })

  app.post('/api/administration/agents/jobs',...admin,async(req,res)=>{
    const agent=clip(req.body?.agent,40)
    if(!AGENT_IDS.includes(agent))return res.status(400).json({error:'Unknown agent.'})
    const params=req.body?.params&&typeof req.body.params==='object'&&!Array.isArray(req.body.params)?req.body.params:{}
    if(JSON.stringify(params).length>2000)return res.status(400).json({error:'Parameters are too long.'})
    const queued=(await pool.query("SELECT COUNT(*) total FROM agent_jobs WHERE agent=? AND status IN ('queued','running')",[agent]))[0]
    if(Number(queued.total)>0)return res.status(409).json({error:'That agent already has a job waiting or running.'})
    const result=await pool.query('INSERT INTO agent_jobs (agent,params,requested_by) VALUES (?,?,?)',[agent,JSON.stringify(params),req.user.id])
    // Optional: wake the GitHub workflow at once instead of waiting for its next scheduled run (needs GITHUB_DISPATCH_TOKEN and GITHUB_REPOSITORY).
    if(process.env.GITHUB_DISPATCH_TOKEN&&process.env.GITHUB_REPOSITORY)fetch(`https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}/dispatches`,{method:'POST',headers:{authorization:`Bearer ${process.env.GITHUB_DISPATCH_TOKEN}`,accept:'application/vnd.github+json','user-agent':'atlas-portal','content-type':'application/json'},body:JSON.stringify({event_type:'agents-run'}),signal:AbortSignal.timeout(10000)}).catch(()=>{})
    res.status(201).json({id:Number(result.insertId)})
  })

  app.get('/api/administration/agents/jobs/:id',...admin,async(req,res)=>{
    const row=(await pool.query('SELECT id,agent,params,status,created_at,started_at,finished_at,summary,log FROM agent_jobs WHERE id=?',[Number(req.params.id)||0]))[0]
    row?res.json(row):res.status(404).json({error:'No such job.'})
  })

  app.get('/api/administration/agents/items',...admin,async(req,res)=>{
    const kind=clip(req.query.kind,30),status=clip(req.query.status,12),limit=Math.min(200,Math.max(1,Number(req.query.limit)||50))
    const where=[],args=[]
    if(kind){where.push('kind=?');args.push(kind)}
    if(['proposed','accepted','rejected','built'].includes(status)){where.push('status=?');args.push(status)}
    const rows=await pool.query(`SELECT id,agent,kind,payload,status,reason,decided_at,created_at FROM agent_items ${where.length?`WHERE ${where.join(' AND ')}`:''} ORDER BY id DESC LIMIT ${limit}`,args)
    res.json({items:rows.map(r=>({...r,payload:typeof r.payload==='string'?JSON.parse(r.payload):r.payload}))})
  })

  // The only way an item moves on: an administrator accepts or rejects it. Agents never accept their own work.
  app.post('/api/administration/agents/items/:id/decision',...admin,async(req,res)=>{
    const decision=req.body?.decision
    if(!['accepted','rejected','proposed'].includes(decision))return res.status(400).json({error:'Decision must be accepted, rejected or proposed.'})
    const result=await pool.query("UPDATE agent_items SET status=?,reason=?,decided_by=?,decided_at=UTC_TIMESTAMP() WHERE id=? AND status<>'built'",[decision,clip(req.body?.note,400)||null,req.user.id,Number(req.params.id)||0])
    result.affectedRows?res.json({ok:true}):res.status(404).json({error:'No such item, or it is already built.'})
  })
}
