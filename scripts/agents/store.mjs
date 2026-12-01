// Where agents keep jobs and proposals. The real store is MariaDB (migration 018); the memory store is for tests and dry runs.
import { createHash } from 'node:crypto'

export const keyHash=(kind,key)=>createHash('sha256').update(`${kind}\n${key}`).digest('hex')

export const memoryStore=()=>{
  const rows=[],state={enabled:'true'},jobs=[]
  return {rows,jobs,
    async enabled(){return state.enabled!=='false'},
    async setEnabled(v){state.enabled=v?'true':'false'},
    async saveItems(job,list){let added=0;for(const it of list){const h=keyHash(it.kind,it.key);if(rows.some(x=>x.kind===it.kind&&x.keyHash===h))continue;rows.push({id:rows.length+1,jobId:job?.id??null,agent:it.agent||job?.agent||'test',kind:it.kind,keyHash:h,payload:it.payload,status:it.status||'proposed',reason:it.reason||null});added++}return added},
    async items({kind,status}={}){return rows.filter(i=>(!kind||i.kind===kind)&&(!status||(Array.isArray(status)?status:[status]).includes(i.status)))},
    async updateItem(id,patch){const it=rows.find(i=>i.id===id);if(it)Object.assign(it,patch);return Boolean(it)},
    async lastRun(){return null},async lastRuns(){return {}}}
}

export const dbStore=async()=>{
  const {pool}=await import('../../server/db.js')
  const parse=r=>({...r,payload:typeof r.payload==='string'?JSON.parse(r.payload):r.payload,keyHash:r.key_hash})
  return {pool,
    async enabled(){return (await pool.query("SELECT value FROM agent_state WHERE name='enabled'"))[0]?.value!=='false'},
    async claim(){
      const row=(await pool.query("SELECT id,agent,params FROM agent_jobs WHERE status='queued' ORDER BY id LIMIT 1"))[0];if(!row)return null
      const r=await pool.query("UPDATE agent_jobs SET status='running',started_at=UTC_TIMESTAMP() WHERE id=? AND status='queued'",[row.id])
      return r.affectedRows?{id:Number(row.id),agent:row.agent,params:typeof row.params==='string'?JSON.parse(row.params||'{}'):row.params||{}}:null
    },
    async finish(id,status,summary,log){await pool.query('UPDATE agent_jobs SET status=?,finished_at=UTC_TIMESTAMP(),summary=?,log=? WHERE id=?',[status,String(summary||'').slice(0,2000),String(log||'').slice(0,500000),id])},
    async enqueue(agent,params={}){const open=(await pool.query("SELECT COUNT(*) n FROM agent_jobs WHERE agent=? AND status IN ('queued','running')",[agent]))[0];if(Number(open.n))return null;return Number((await pool.query('INSERT INTO agent_jobs (agent,params,requested_by) VALUES (?,?,NULL)',[agent,JSON.stringify(params)])).insertId)},
    async saveItems(job,list){let added=0;for(const it of list){const r=await pool.query('INSERT IGNORE INTO agent_items (job_id,agent,kind,key_hash,payload,status,reason) VALUES (?,?,?,?,?,?,?)',[job?.id??null,it.agent||job?.agent,it.kind,keyHash(it.kind,it.key),JSON.stringify(it.payload),it.status||'proposed',it.reason?.slice(0,400)||null]);added+=Number(r.affectedRows)}return added},
    async items({kind,status,limit=2000}={}){const where=[],args=[];if(kind){where.push('kind=?');args.push(kind)}const st=status?(Array.isArray(status)?status:[status]):null;if(st){where.push(`status IN (${st.map(()=>'?').join(',')})`);args.push(...st)}
      return (await pool.query(`SELECT * FROM agent_items ${where.length?'WHERE '+where.join(' AND '):''} ORDER BY id LIMIT ${Number(limit)}`,args)).map(parse)},
    async updateItem(id,patch){const sets=[],args=[];if(patch.status){sets.push('status=?');args.push(patch.status)}if('reason' in patch){sets.push('reason=?');args.push(patch.reason?.slice(0,400)||null)}if(patch.payload){sets.push('payload=?');args.push(JSON.stringify(patch.payload))}if(!sets.length)return false;return Boolean((await pool.query(`UPDATE agent_items SET ${sets.join(',')} WHERE id=?`,[...args,id])).affectedRows)},
    async lastRuns(){const rows=await pool.query("SELECT agent,MAX(finished_at) f FROM agent_jobs WHERE status='done' GROUP BY agent");return Object.fromEntries(rows.map(r=>[r.agent,r.f]))},
    async lastRun(agent){return (await this.lastRuns())[agent]||null},
    async close(){await pool.end()}}
}
