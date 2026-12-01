// The machine door for the improvement agents (docs/agents.md). A runner that cannot reach the database, such as a GitHub Actions job,
// uses these routes with AGENT_RUNNER_TOKEN. Without that variable they do not exist. The token can read and write only the agent tables,
// and the server refuses what must stay with people: a runner can never accept an item, and can only reject an item that is still waiting.
import { timingSafeEqual } from 'node:crypto'
import { AGENT_IDS } from '../scripts/agents/names.mjs'
import { dueAgents } from '../scripts/agents/rules.mjs'
import { poolStore } from '../scripts/agents/store.mjs'

const KINDS=new Set(['candidate','quiz','idea','segment','finding','ocr-job'])
const same=(a,b)=>{const x=Buffer.from(String(a)),y=Buffer.from(String(b));return x.length===y.length&&timingSafeEqual(x,y)}

export function registerAgentRunnerRoutes(app,{pool,env=process.env}){
  const token=env.AGENT_RUNNER_TOKEN
  if(!token||token.length<24)return false
  const store=poolStore(pool),hits=new Map()
  const guard=(req,res,next)=>{
    const now=Date.now(),entry=hits.get(req.ip)&&hits.get(req.ip).until>now?hits.get(req.ip):{count:0,until:now+60000};entry.count++;hits.set(req.ip,entry)
    if(entry.count>600)return res.status(429).json({error:'Too many requests.'})
    const given=(req.get('authorization')||'').replace(/^Bearer /,'')
    if(!given||!same(given,token))return res.status(401).json({error:'A runner token is required.'})
    next()
  }
  const base='/api/agent-runner'

  app.get(`${base}/pending`,guard,async(req,res)=>{
    await store.heartbeat()
    const enabled=await store.enabled(),queued=Number((await pool.query("SELECT COUNT(*) n FROM agent_jobs WHERE status='queued'"))[0].n)
    const lastRuns=await store.lastRuns(),running=new Set((await pool.query("SELECT agent FROM agent_jobs WHERE status IN ('queued','running')")).map(r=>r.agent))
    const due=dueAgents(lastRuns).filter(a=>!running.has(a))
    res.json({enabled,queued,due,work:enabled&&(queued>0||due.length>0)})
  })
  app.post(`${base}/claim`,guard,async(req,res)=>{res.json({job:(await store.enabled())?await store.claim():null})})
  app.post(`${base}/jobs/:id/finish`,guard,async(req,res)=>{
    const status=req.body?.status;if(!['done','failed'].includes(status))return res.status(400).json({error:'Status must be done or failed.'})
    const r=await pool.query("UPDATE agent_jobs SET status=?,finished_at=UTC_TIMESTAMP(),summary=?,log=? WHERE id=? AND status='running'",[status,String(req.body.summary||'').slice(0,2000),String(req.body.log||'').slice(0,500000),Number(req.params.id)||0])
    r.affectedRows?res.json({ok:true}):res.status(404).json({error:'No such running job.'})
  })
  app.post(`${base}/enqueue`,guard,async(req,res)=>{
    const agent=req.body?.agent;if(!AGENT_IDS.includes(agent))return res.status(400).json({error:'Unknown agent.'})
    res.json({id:await store.enqueue(agent,req.body?.params&&typeof req.body.params==='object'?req.body.params:{})})
  })
  app.get(`${base}/last-runs`,guard,async(req,res)=>{res.json({lastRuns:await store.lastRuns()})})
  app.get(`${base}/items`,guard,async(req,res)=>{
    const kind=KINDS.has(req.query.kind)?req.query.kind:undefined,status=String(req.query.status||'').split(',').filter(s=>['proposed','accepted','rejected','built'].includes(s))
    res.json({items:await store.items({kind,status:status.length?status:undefined,limit:Math.min(2000,Number(req.query.limit)||2000)})})
  })
  app.post(`${base}/items/save`,guard,async(req,res)=>{
    const list=Array.isArray(req.body?.items)?req.body.items:[]
    if(list.length>500)return res.status(400).json({error:'At most 500 items at a time.'})
    const clean=[]
    for(const it of list){
      if(!KINDS.has(it?.kind)||typeof it.key!=='string'||!it.key||it.key.length>300||!it.payload||typeof it.payload!=='object'||JSON.stringify(it.payload).length>20000)return res.status(400).json({error:'An item is malformed or too large.'})
      clean.push({agent:AGENT_IDS.includes(it.agent)?it.agent:'runner',kind:it.kind,key:it.key,payload:it.payload}) // new items always start as proposed
    }
    res.json({added:await store.saveItems({id:Number(req.body?.jobId)||null,agent:'runner'},clean)})
  })
  app.post(`${base}/items/:id/update`,guard,async(req,res)=>{
    const id=Number(req.params.id)||0,row=(await pool.query('SELECT status FROM agent_items WHERE id=?',[id]))[0]
    if(!row)return res.status(404).json({error:'No such item.'})
    const want=req.body?.status
    if(want==='accepted')return res.status(403).json({error:'Only a person can accept an item.'})
    if(want&&want!==row.status){
      const ok=(want==='rejected'&&row.status==='proposed')||(want==='built'&&row.status==='accepted')
      if(!ok)return res.status(409).json({error:`A runner cannot move an item from ${row.status} to ${want}.`})
    }
    const patch={};if(want)patch.status=want;if('reason' in (req.body||{}))patch.reason=req.body.reason;if(req.body?.payload&&typeof req.body.payload==='object'&&JSON.stringify(req.body.payload).length<=20000)patch.payload=req.body.payload
    res.json({ok:await store.updateItem(id,patch)})
  })
  return true
}
