import test from 'node:test'
import assert from 'node:assert/strict'
import { labelSize, pickLabels } from '../src/label-declutter.js'

test('overlapping labels are dropped, the one with most evidence is kept, and separate ones all show',()=>{
  const items=[{key:'a',x:100,y:100,w:120,h:26,rank:5},{key:'b',x:140,y:105,w:120,h:26,rank:9},{key:'c',x:400,y:100,w:120,h:26,rank:1},{key:'d',x:150,y:112,w:120,h:26,rank:2}]
  assert.deepEqual([...pickLabels(items)].sort(),['b','c'])
  assert.deepEqual([...pickLabels([{key:'x',x:0,y:0,w:50,h:20,rank:1},{key:'y',x:300,y:300,w:50,h:20,rank:1}])].sort(),['x','y'])
  assert.equal(pickLabels([]).size,0)
})
test('zooming in (labels further apart) shows more of them',()=>{
  const at=k=>[{key:'a',x:0*k,y:0,w:100,h:26,rank:2},{key:'b',x:60*k,y:0,w:100,h:26,rank:1}]
  assert.equal(pickLabels(at(1)).size,1);assert.equal(pickLabels(at(4)).size,2)
  assert.ok(labelSize(['ಹಾನಗಲ್ ಕದಂಬರು','Kadambas of Hangal']).w>150)
})
