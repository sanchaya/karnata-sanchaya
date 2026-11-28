import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const climate=JSON.parse(await readFile(new URL('../public/data/climate/karnataka-districts.json',import.meta.url),'utf8'))
const districts=JSON.parse(await readFile(new URL('../public/karnataka-districts.geojson',import.meta.url),'utf8')).features.map(f=>f.properties.district)

test('climate data: every district has a complete, plausible yearly series and a credited source',()=>{
  assert.equal(climate.districts.length,31)
  assert.deepEqual(climate.districts.map(d=>d.name).sort(),[...districts].sort(),'the climate districts match the boundary file')
  assert.match(climate.meta.citation,/POWER Project/);assert.ok(climate.meta.apiVersion&&climate.meta.generated&&climate.meta.note)
  for(const d of climate.districts){
    assert.ok(d.lat>11&&d.lat<19&&d.lng>74&&d.lng<79,`${d.name} point`)
    assert.equal(d.years.length,climate.meta.end-climate.meta.start+1,`${d.name} has a gap`)
    d.years.forEach((r,i)=>{
      assert.equal(r.y,climate.meta.start+i)
      assert.equal(r.year,r.pre+r.sw+r.ne+r.win,`${d.name} ${r.y} seasons add up to the year`)
      assert.ok(r.year>=0&&r.year<8000,`${d.name} ${r.y} rain ${r.year}`)
      assert.ok(r.tmax>r.tmin&&r.tmax>20&&r.tmax<45&&r.tmin>5&&r.tmin<30,`${d.name} ${r.y} temperatures`)
    })
  }
  // The coast is far wetter than the dry interior, and the south-west monsoon is the main season in the Ghats.
  const normal=name=>{const rows=climate.districts.find(d=>d.name===name).years.filter(r=>r.y>=1991&&r.y<=2020);return rows.reduce((s,r)=>s+r.year,0)/rows.length}
  assert.ok(normal('Dakshina Kannada')>2500&&normal('Dakshina Kannada')>normal('Ballari')*4)
})

test('climate page: wired in, with the caveat and the licence entry',async()=>{
  const app=await readFile(new URL('../src/App.jsx',import.meta.url),'utf8')
  assert.match(app,/climate:'nature'/);assert.match(app,/<ClimatePage locale=\{locale\}\/>/);assert.match(app,/\['climate',locale==='kn'/)
  const page=await readFile(new URL('../src/ClimatePage.jsx',import.meta.url),'utf8')
  assert.match(page,/not rain-gauge records/);assert.match(page,/NORMAL=\[1991,2020\]/)
  const { LICENCES }=await import('../src/data/licences.js')
  assert.equal(LICENCES.find(i=>i.id==='nasa-power').used,'data')
})

test('climate stats: the 30-year window, departures, extremes and axis ticks are right',async()=>{
  const { departureClass, lastYears, trendSummary, niceTicks, mean }=await import('../src/climate-stats.js')
  const rows=Array.from({length:44},(_,i)=>({y:1981+i,year:1000+(i%2?200:-200)}))
  const window=lastYears(rows)
  assert.equal(window.length,30);assert.equal(window[0].y,1995);assert.equal(window[29].y,2024)
  const s=trendSummary(window)
  assert.equal(s.average,1000);assert.equal(s.wettest.year,1200);assert.equal(s.driest.year,800)
  assert.equal(s.classes.excess,15,'+20% exactly counts as excess');assert.equal(s.classes.deficient,15,'-20% exactly counts as deficient');assert.equal(s.classes.normal,0)
  assert.equal(departureClass(19.9),'normal');assert.equal(departureClass(20),'excess');assert.equal(departureClass(-20),'deficient');assert.equal(departureClass(-60),'large')
  assert.equal(Math.round(mean(s.rows.map(r=>r.departure))),0,'departures from the window’s own average sum to zero')
  assert.deepEqual(niceTicks(1100),[0,250,500,750,1000,1250])
  assert.ok(niceTicks(3609)[niceTicks(3609).length-1]>=3609)
})
