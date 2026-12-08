import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { JOPPEN_MAPS, JOPPEN_SOURCE } from '../src/data/historical-maps.js'
test('every Joppen plate in the catalogue has its image file and a title',()=>{
  assert.equal(JOPPEN_MAPS.length,33);assert.equal(new Set(JOPPEN_MAPS.map(m=>m.id)).size,33)
  for(const m of JOPPEN_MAPS){assert.ok(existsSync(new URL(`../public/${m.image}`,import.meta.url)),m.image);assert.ok(m.title&&m.width>500&&m.height>500)}
  assert.match(JOPPEN_SOURCE.url,/historicalatlaso00jopprich/)
})

import { ALL_HISTORICAL_MAPS, COMMONS_MAPS, SHARED_FRAME_BOUNDS, overlayPlates, plateForYear } from '../src/data/historical-maps.js'
test('the library holds 33 plates and 4 public-domain Commons maps, each credited and with its image',()=>{
  assert.equal(ALL_HISTORICAL_MAPS.length,37);assert.equal(COMMONS_MAPS.length,4)
  for(const m of ALL_HISTORICAL_MAPS){assert.ok(existsSync(new URL(`../public/${m.image}`,import.meta.url)),m.image);assert.ok(m.credit&&m.page&&m.licence&&m.author,m.id)}
  assert.ok(COMMONS_MAPS.every(m=>/Public domain/.test(m.licence)),'no share-alike file is copied')
})
test('the overlay picks the nearest plate, and none when nothing is near',()=>{
  assert.ok(overlayPlates().length>=10);assert.ok(overlayPlates().every(m=>m.sharedFrame))
  assert.equal(plateForYear(1236).year,1236);assert.equal(plateForYear(1270).year,1236,'nearer the earlier plate');assert.equal(plateForYear(1300).year,1318,'nearer the later plate');assert.equal(plateForYear(1316).year,1318)
  assert.equal(plateForYear(200),null,'no shared-frame plate near 200 CE');assert.equal(plateForYear(1990),null)
  const [[s,w],[n,e]]=SHARED_FRAME_BOUNDS;assert.ok(s<n&&w<e&&s>-5&&n<45&&w>55&&e<105)
})
