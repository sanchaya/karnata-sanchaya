import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

test('the Dockerfile runs the same checks as `npm run check`, one step each, before the image is made',async()=>{
  const docker=await readFile(new URL('../Dockerfile',import.meta.url),'utf8'),pkg=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'))
  const steps=pkg.scripts.check.split(' && '),runs=[...docker.matchAll(/^RUN (.+)$/gm)].map(m=>m[1])
  const at=steps.map(s=>runs.indexOf(s));assert.ok(at.every(i=>i>=0),`every check step has its own RUN line: ${steps.join(' | ')}`);assert.deepEqual(at,[...at].sort((a,b)=>a-b),'in the same order')
  assert.ok(docker.indexOf('FROM node:22-alpine\n')>docker.indexOf('RUN npm run build'),'checks run in the build stage, before the runtime stage')
  assert.match(docker,/VITE_STATIC_DATASET=true must not be set/)
})
