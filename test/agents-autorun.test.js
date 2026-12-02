import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runCycle } from '../scripts/agents/runner.mjs'
import { startAgentsAutorun } from '../server/agents-autorun.js'

const fakeStore=(over={})=>{const calls=[];return {calls,heartbeat:async()=>calls.push('heartbeat'),enabled:async()=>true,lastRuns:async()=>({}),enqueue:async a=>{calls.push(`enqueue:${a}`);return true},claim:async()=>null,finish:async()=>{},...over}}

test('a cycle reports it is alive, queues the agents that are due, and does nothing when agents are switched off',async()=>{
  const on=fakeStore();await runCycle({store:on,llm:null,schedule:true})
  assert.equal(on.calls[0],'heartbeat');assert.ok(on.calls.some(c=>c.startsWith('enqueue:')),'something is due on a fresh install')
  const off=fakeStore({enabled:async()=>false});const lines=[];await runCycle({store:off,llm:null,schedule:true,log:m=>lines.push(m)})
  assert.deepEqual(off.calls,['heartbeat']);assert.match(lines[0],/switched off/)
  const noSchedule=fakeStore();await runCycle({store:noSchedule,llm:null});assert.ok(!noSchedule.calls.some(c=>c.startsWith('enqueue:')))
})

test('the built-in runner can be switched off, and the server starts it only in production',()=>{
  const stop=startAgentsAutorun({pool:{},env:{AGENTS_AUTORUN:'false'}});assert.equal(typeof stop,'function');stop()
  const real=startAgentsAutorun({pool:{},env:{AGENTS_AUTORUN_MINUTES:'1'},log:()=>{}});real()
  const app=readFileSync(new URL('../server/app.js',import.meta.url),'utf8')
  assert.match(app,/config\.env==='production'\?startAgentsAutorun\(\{pool\}\)/);assert.match(app,/stopAgents\(\)/)
})
