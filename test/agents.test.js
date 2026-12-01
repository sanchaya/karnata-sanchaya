import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { dayIndex, enabled, kannadaAdded, sampleForDay, summary, TAP } from '../scripts/agents/lib.mjs'

test('the kill switch reads AGENTS_ENABLED and defaults to on',()=>{
  assert.equal(enabled({}),true);assert.equal(enabled({AGENTS_ENABLED:'true'}),true)
  assert.equal(enabled({AGENTS_ENABLED:'false'}),false);assert.equal(enabled({AGENTS_ENABLED:'FALSE'}),false)
})

test('new Kannada text is counted per file from added lines only',()=>{
  const diff=['+++ b/src/a.js','+ಕನ್ನಡ','+english','-ಹಳೆಯದು','+++ b/docs/b.md','+ಇನ್ನೊಂದು','+ಮತ್ತೊಂದು'].join('\n')
  assert.deepEqual(kannadaAdded(diff),[{file:'docs/b.md',lines:2},{file:'src/a.js',lines:1}])
  assert.deepEqual(kannadaAdded(''),[])
})

test('the link sample rotates through every URL without repeating inside a run',()=>{
  const urls=Array.from({length:10},(_,i)=>`u${i}`)
  const seen=new Set();for(let d=0;d<4;d++){const s=sampleForDay(urls,3,d);assert.equal(new Set(s).size,3);s.forEach(u=>seen.add(u))}
  assert.equal(seen.size,10);assert.deepEqual(sampleForDay([],5,3),[]);assert.equal(sampleForDay(['a'],5,3).length,1)
  assert.equal(dayIndex(new Date('1970-01-03T00:00:00Z')),2)
})

test('test output is read and the report names failures and Kannada files',()=>{
  assert.deepEqual(TAP('# pass 317\n# fail 0\n'),{pass:317,fail:0,ok:true})
  assert.equal(TAP('# pass 3\n# fail 2\n').ok,false);assert.equal(TAP('nothing').ok,false)
  const text=summary({agent:'guardian',date:'2026-12-01',checks:[{name:'tests',ok:false,detail:'2 failed'}],kannada:[{file:'src/a.js',lines:4}],deadLinks:[{status:404,url:'https://x.example/'}]})
  assert.match(text,/FAIL tests: 2 failed/);assert.match(text,/src\/a\.js: 4 lines/);assert.match(text,/404 https:\/\/x\.example/)
})

test('the workflows keep agents on a short leash',async()=>{
  const guardian=await readFile(new URL('../.github/workflows/agent-guardian.yml',import.meta.url),'utf8')
  assert.match(guardian,/AGENTS_ENABLED != 'false'/);assert.match(guardian,/contents: read/);assert.doesNotMatch(guardian,/contents: write|git push|secrets\./)
  const ci=await readFile(new URL('../.github/workflows/ci.yml',import.meta.url),'utf8')
  assert.match(ci,/pull_request/);assert.match(ci,/npm run check/)
})
