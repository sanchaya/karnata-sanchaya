import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { seoPages } from '../src/seo-pages.js'
import { timeEras } from '../src/time-eras.js'
import { WHATS_NEW } from '../src/whats-new.js'

const read=file=>readFile(new URL(`../${file}`,import.meta.url),'utf8')

test('the Globe page is wired in: route, navigation, search page text and what\'s-new item',async()=>{
  const app=await read('src/App.jsx')
  assert.match(app,/view==='globe'&&<Suspense/);assert.match(app,/\['globe',locale==='kn'/);assert.match(app,/'climate','education','globe'/)
  assert.ok(seoPages.globe.kn[0]&&seoPages.globe.en[0])
  assert.ok(WHATS_NEW.some(item=>item.view==='globe'))
})

test('the ruler eras cover every year of the atlas without a gap, in both languages',()=>{
  for(const locale of ['kn','en']){
    const eras=timeEras(locale)
    assert.ok(eras.every(e=>e.label))
    for(let i=1;i<eras.length;i++)assert.equal(eras[i].from,eras[i-1].to+1,`${locale}: gap before ${eras[i].id}`)
    assert.ok(eras[0].from<=-300&&eras.at(-1).to>=1973)
  }
})

test('the ruler credits the design it follows and the dependency licences are recorded',async()=>{
  assert.match(await read('src/TimeRuler.jsx'),/Palimpsest[\s\S]*MIT/)
  const doc=await read('LICENSING.md')
  assert.match(doc,/d3-geo, topojson-client, world-atlas/);assert.match(doc,/bebhuvan\/Palimpsest/)
})
