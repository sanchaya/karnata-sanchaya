import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { CHRONOLOGY_CHECKS, POWERS, TRADING_POSTS, TRADING_POST_SOURCES, postSources, postsForYear } from '../src/data/trading-posts.js'

test('every trading post has a place, dates, a known power and sources that exist',()=>{
  assert.equal(TRADING_POSTS.length,39);assert.equal(new Set(TRADING_POSTS.map(p=>p.id)).size,39)
  for(const p of TRADING_POSTS){
    assert.ok(p.lat>5&&p.lat<26&&p.lng>66&&p.lng<93,`${p.id} lies on the Indian coasts`)
    assert.ok(p.powers.length&&p.powers.every(k=>POWERS[k]),p.id);assert.ok(p.refs.length&&postSources(p).length===p.refs.length,`${p.id} sources exist`)
    assert.equal(p.precision,'approximate');assert.ok(p.name.en&&p.name.kn&&p.status)
  }
  assert.deepEqual(TRADING_POST_SOURCES.map(s=>s.n),Array.from({length:24},(_,i)=>i+1))
})

test('a year shows only the posts documented then, and 1650 shows all of the sheet’s sites',()=>{
  assert.equal(postsForYear(1650).length,39);assert.equal(postsForYear(1450).length,0)
  assert.ok(!postsForYear(1660).some(p=>p.id==='honnavar'),'the Keladi forts are gone by 1660');assert.ok(postsForYear(1651).some(p=>p.id==='honnavar'))
  assert.ok(!postsForYear(1662).some(p=>p.id==='bombay'),'Bombay left the Portuguese in 1661');assert.ok(!postsForYear(1651).some(p=>p.id==='karwar'))
  assert.equal(TRADING_POSTS.filter(p=>p.keladi).length,4);assert.ok(TRADING_POSTS.filter(p=>p.fromApprox).every(p=>p.from!=null))
  assert.equal(CHRONOLOGY_CHECKS.en.length,CHRONOLOGY_CHECKS.kn.length)
})

test('the Cliopatria layer file is South Asia only, credited, versioned, and holds the states of 1650',()=>{
  const d=JSON.parse(readFileSync(new URL('../public/data/cliopatria-south-asia.json',import.meta.url),'utf8'))
  assert.equal(d.licence,'CC BY 4.0');assert.match(d.version,/^v\d/);assert.match(d.url,/Seshat-Global-History-Databank\/cliopatria/);assert.ok(d.rows.length>1000)
  const at=y=>d.rows.filter(r=>r.f<=y&&y<=r.t).map(r=>r.n)
  for(const name of ['Mughal Empire','Bijapur Sultanate','Golconda Sultanate','Kingdom of Mysore'])assert.ok(at(1650).includes(name),name)
  assert.ok(d.rows.every(r=>r.g.length&&r.f<=r.t&&r.t>=-300&&r.f<=1973))
  const lic=readFileSync(new URL('../LICENSING.md',import.meta.url),'utf8');assert.match(lic,/### 3\.20 Map overlays/);assert.match(lic,/Cliopatria/)
})

test('the new page-style views opt out of the shell grid, so their sections cannot overlap',()=>{
  const css=readFileSync(new URL('../src/styles.css',import.meta.url),'utf8')
  assert.match(css,/main\.trading-posts-page,\.app-shell main\.exam-page\{display:block;height:auto/)
  const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');assert.match(app,/layers\.polityBase&&<PolityBaseLayer/);assert.match(app,/layers\.tradingPosts&&<TradingPostsLayer/)
})

import { PORTS, ROUTES, ROUTE_KINDS, TRADE_SOURCES, portsForYear, routesForYear, tradeSources } from '../src/data/trade-routes.js'
test('ports and routes are schematic, sourced, in range, and follow the year',()=>{
  for(const item of [...PORTS,...ROUTES]){assert.equal(item.status,'schematic',item.id);assert.ok(item.refs.length&&tradeSources(item).length===item.refs.length,`${item.id} sources exist`);assert.ok(item.from<=item.to&&item.name.en&&item.name.kn)}
  for(const r of ROUTES){assert.ok(ROUTE_KINDS[r.kind]);assert.ok(r.path.length>=3&&r.path.every(([lat,lng])=>lat>0&&lat<35&&lng>35&&lng<110),`${r.id} waypoints are in the Indian Ocean world`)}
  assert.equal(TRADE_SOURCES.length,7);assert.ok(portsForYear(1650).length>=10);assert.ok(!routesForYear(1700).some(r=>r.id==='goa-hampi'),'the Goa to Hampi horse road ended with the city in 1565')
  assert.ok(routesForYear(1550).some(r=>r.id==='goa-hampi'))
})
test('the year sheet and the inset exist, are in the menu and search list, and print without the site chrome',()=>{
  const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8'),css=readFileSync(new URL('../src/trading-posts.css',import.meta.url),'utf8')
  assert.match(app,/view==='year-sheet'/);assert.match(app,/\['year-sheet',locale==='kn'/);assert.match(app,/layers\.tradeRoutes&&<TradeRoutesLayer/)
  assert.match(css,/@media print\{[^}]*\.app-shell>\*:not\(main\)\{display:none!important\}/);assert.match(readFileSync(new URL('../src/TradingPostsPage.jsx',import.meta.url),'utf8'),/<RegionalInset/)
})
