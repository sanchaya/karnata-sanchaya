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

test('Palimpsest is credited as a resource and only linked, never copied',async()=>{
  const { PALIMPSEST_LINKS } = await import('../src/data/palimpsest-links.js')
  const { collaborations } = await import('../src/data/collaborations.js')
  const all=[...PALIMPSEST_LINKS.dynasties,...PALIMPSEST_LINKS.stories]
  assert.equal(all.length,21);assert.equal(new Set(all.map(x=>x.url)).size,21)
  assert.ok(all.every(x=>/^https:\/\/palimpsest\.world\/(polity|dossier|trail)\/[a-z0-9-]+$/.test(x.url)&&x.title))
  const c=collaborations.find(x=>x.id==='collaboration-palimpsest-world-atlas')
  assert.ok(c&&c.contribution.en&&c.contribution.kn&&/CC BY-SA/.test(c.contribution.en)&&/not copied/.test(c.contribution.en))
  assert.match(await read('LICENSING.md'),/3\.18 Palimpsest/)
})

test('the globe is drawn by MapLibre with its worker served from this site, so the script policy stays strict',async()=>{
  const page=await read('src/GlobePage.jsx'),app=await read('server/app.js')
  assert.match(page,/from 'maplibre-gl'/);assert.match(page,/maplibre-gl-worker\.mjs\?url/);assert.match(page,/setWorkerUrl\(workerUrl\)/);assert.match(page,/projection:\{type:'globe'\}/)
  const policy=app.match(/'Content-Security-Policy':"([^"]+)"/)[1]
  assert.equal(policy.match(/script-src ([^;]*)/)[1],"'self'");assert.doesNotMatch(policy,/blob:|unsafe-eval/)
})

test('the globe frames Karnataka first and widens to India and the world only when records need it',async()=>{
  const page=await read('src/GlobePage.jsx')
  assert.match(page,/karnataka:\[\[73\.8,11\.4\],\[78\.7,18\.6\]\]/);assert.match(page,/india:\[\[67\.5,6\],\[98,37\.5\]\]/)
  assert.match(page,/Math\.max\(0,\.\.\.active\.map\(tierOf\)\)/);assert.match(page,/data-tier=\{tier\}/);assert.match(page,/fitBounds\(bounds/)
  for(const v of ['auto','karnataka','india','world'])assert.match(page,new RegExp(`${v}:'`))
})
