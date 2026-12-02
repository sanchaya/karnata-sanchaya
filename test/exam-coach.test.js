import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { readFileSync } from 'node:fs'
import express from 'express'
import { registerExamRoutes } from '../server/exam-routes.js'

const ask=async(rows)=>{
  const app=express();registerExamRoutes(app,{pool:{query:async sql=>{assert.match(sql,/status='accepted'/);assert.match(sql,/kind='quiz'/);return rows}}})
  const server=http.createServer(app);await new Promise(r=>server.listen(0,r))
  const res=await fetch(`http://127.0.0.1:${server.address().port}/api/exam/questions`);const body=await res.json();server.close();return {res,body}
}
test('only accepted quiz drafts are served, in a public shape, and malformed ones are dropped',async()=>{
  const good={type:'capital',question:{en:'Capital of X?',kn:null},options:['A','B','C','D'],answer:'A',explanation:{en:'Answer: A.'},sources:['s1'],safe:true,recordIds:['secret-id']}
  const {res,body}=await ask([{id:7,payload:JSON.stringify(good)},{id:8,payload:{...good,answer:'Z'}},{id:9,payload:{...good,question:{}}}])
  assert.equal(res.status,200);assert.match(res.headers.get('cache-control'),/public/)
  assert.deepEqual(body.questions.map(q=>q.id),[7]);assert.equal(body.questions[0].safe,true);assert.ok(!('recordIds' in body.questions[0]),'internal record ids are not exposed')
})
test('the Exam coach page, menu and search entry exist, and the agents routes stay administrator-only',()=>{
  const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8')
  assert.match(app,/\['exam',locale==='kn'\?'ಪರೀಕ್ಷಾ ತರಬೇತಿ':'Exam coach'\]/);assert.match(app,/view==='exam'/)
  assert.doesNotMatch(readFileSync(new URL('../server/agents-routes.js',import.meta.url),'utf8'),/api\/exam/)
})
