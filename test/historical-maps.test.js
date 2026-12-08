import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { JOPPEN_MAPS, JOPPEN_SOURCE } from '../src/data/historical-maps.js'
test('every Joppen plate in the catalogue has its image file and a title',()=>{
  assert.equal(JOPPEN_MAPS.length,33);assert.equal(new Set(JOPPEN_MAPS.map(m=>m.id)).size,33)
  for(const m of JOPPEN_MAPS){assert.ok(existsSync(new URL(`../public/${m.image}`,import.meta.url)),m.image);assert.ok(m.title&&m.width>500&&m.height>500)}
  assert.match(JOPPEN_SOURCE.url,/historicalatlaso00jopprich/)
})
