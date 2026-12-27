import test from 'node:test'
import assert from 'node:assert/strict'
import { timelineCameraAction, createTimelineScrubber, stepTimelineYear, timelineOwnsKey } from '../src/timeline-map-interaction.js'

const situation = (overrides = {}) => ({ scope: 'karnataka', reset: 0, comparing: false, focusKey: null, ...overrides })

test('dragging years without a selected record does not reset the camera', () => {
  const previous = situation()
  assert.equal(timelineCameraAction(previous, situation()), null)
  assert.equal(timelineCameraAction(previous, situation({year: 1300})), null)
})

test('clearing a selected story stops its animation without resetting the map', () => {
  const selected = situation({focusKey: 'event-a'})
  assert.equal(timelineCameraAction(selected, situation()), 'stop')
  assert.equal(timelineCameraAction(situation(), situation()), null)
  assert.equal(timelineCameraAction(situation(), selected), 'focus')
  assert.equal(timelineCameraAction(selected, situation({focusKey: 'event-b'})), 'focus')
  assert.equal(timelineCameraAction(selected, situation({focusKey: 'event-a'})), null)
})

test('scope switches and explicit reset remain deliberate camera actions', () => {
  assert.equal(timelineCameraAction(situation(), situation({scope: 'india'})), 'scope')
  assert.equal(timelineCameraAction(situation(), situation({reset: 1})), 'scope')
  assert.equal(timelineCameraAction(situation(), situation({scope: 'india',focusKey:'event-b'})), 'focus')
})

test('comparison fits once, not on every year change or when closing comparison', () => {
  const comparison = situation({comparing: true})
  assert.equal(timelineCameraAction(situation(), comparison), 'compare')
  assert.equal(timelineCameraAction(comparison, {...comparison,year: 1700}), null)
  assert.equal(timelineCameraAction(comparison, situation()), null)
  assert.equal(timelineCameraAction(comparison, {...comparison, reset: 1}), 'compare')
})

test('shared or restored center survives initial mount and effect replay', () => {
  const current = situation({focusKey:'event-a'})
  assert.equal(timelineCameraAction(null,current,true), null)
  assert.equal(timelineCameraAction(current,current,true), null)
  assert.equal(timelineCameraAction(current,situation({scope:'world'}),true), 'scope')
})

test('scrubber coalesces pointer moves, always flushes final year and cancels pending work', () => {
  let id=0
  const queue=new Map(), values=[]
  const timers={setTimeout(fn){queue.set(++id,fn);return id},clearTimeout(i){queue.delete(i)}}
  const run=()=>{for(const [i,fn] of [...queue]){queue.delete(i);fn()}}
  const scrubber=createTimelineScrubber(value=>values.push(value),80,timers)
  scrubber.push(900);scrubber.push(901);scrubber.push(902)
  assert.equal(queue.size,1)
  assert.deepEqual(values,[])
  run()
  assert.deepEqual(values,[902])
  scrubber.push(903);scrubber.flush(907);run()
  assert.deepEqual(values,[902,907])
  scrubber.push(1000);scrubber.cancel();run()
  assert.deepEqual(values,[902,907])
})

test('keyboard steps cross BCE/CE in both directions and obey bounds', () => {
  assert.equal(stepTimelineYear(1,-1,-300,1973),-1)
  assert.equal(stepTimelineYear(-1,1,-300,1973),1)
  assert.equal(stepTimelineYear(1973,1,-300,1973),1973)
  assert.equal(stepTimelineYear(-300,-10,-300,1973),-300)
})

test('map-only shortcuts leave child timeline controls and their handled keys alone', () => {
  assert.equal(timelineOwnsKey({defaultPrevented:true}),true)
  assert.equal(timelineOwnsKey({target:{closest:s=>s.includes('[role="slider"]')?{}:null}}),true)
  assert.equal(timelineOwnsKey({target:{closest:()=>null}}),false)
})
