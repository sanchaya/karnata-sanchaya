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

test('climate stats: agreement between two sources',async()=>{
  const { agreement, pearson }=await import('../src/climate-stats.js')
  const ref=new Map(),same=new Map(),wet=new Map(),noise=new Map()
  for(let y=1981;y<=2010;y++){const v=800+((y*37)%300);ref.set(y,v);same.set(y,v);wet.set(y,v+100);noise.set(y,800+((y*91)%300))}
  const exact=agreement(ref,same);assert.equal(exact.n,30);assert.ok(Math.abs(exact.r-1)<1e-9);assert.equal(exact.bias,0);assert.equal(exact.rmse,0)
  const w=agreement(ref,wet);assert.ok(Math.abs(w.r-1)<1e-9,'a constant offset keeps r at 1');assert.equal(Math.round(w.bias),100);assert.ok(w.biasPct>0)
  assert.ok(agreement(ref,noise).r<0.9)
  assert.equal(agreement(ref,new Map([[1990,1]])),null,'fewer than five shared years gives no statistic')
  assert.equal(agreement(ref,same,1990,1999).n,10,'a window limits the years compared')
  assert.ok(Math.abs(pearson([1,2,3],[3,2,1])+1)<1e-9)
})

test('rainfall sources: GPCC and CRU district series are complete, credited and licensed',async()=>{
  const sources=JSON.parse(await readFile(new URL('../public/data/climate/karnataka-rainfall-sources.json',import.meta.url),'utf8'))
  assert.deepEqual(Object.keys(sources.meta.sources).sort(),['cru','gpcc'])
  assert.match(sources.meta.sources.gpcc.citation,/10\.5676\/DWD_GPCC\/MONTHLY_V2025_050/);assert.match(sources.meta.sources.cru.citation,/10\.1038\/s41597-020-0453-3/)
  assert.match(sources.meta.sources.cru.licence,/ODbL/);assert.ok(sources.meta.sources.gpcc.licence)
  assert.equal(sources.districts.length,31);assert.deepEqual(sources.districts.map(d=>d.name).sort(),[...districts].sort())
  assert.equal(sources.meta.sources.gpcc.from,1891);assert.ok(sources.meta.sources.gpcc.to>=2024);assert.equal(sources.meta.sources.cru.from,1901)
  for(const d of sources.districts)for(const key of ['gpcc','cru']){
    const rows=d[key].rows,first=sources.meta.sources[key].from
    assert.ok(d[key].cells.used>=1,`${d.name} ${key} uses at least one cell`)
    rows.forEach(([y,pre,sw,ne,win,g],i)=>{
      assert.equal(y,first+i,`${d.name} ${key} has a gap at ${y}`)
      const total=pre+sw+ne+win
      assert.ok(total>150&&total<9000,`${d.name} ${key} ${y}: ${total} mm`)
      assert.ok(sw>=0&&ne>=0&&pre>=0&&win>=0)
      if(key==='gpcc')assert.ok(g==null||g>=0)
    })
  }
  // Both gauge-based grids see the coast as far wetter than the dry interior, and they broadly agree with NASA POWER.
  const mean=rows=>rows.filter(r=>r[0]>=1991&&r[0]<=2020).reduce((s,r)=>s+r[1]+r[2]+r[3]+r[4],0)/30
  const find=n=>sources.districts.find(d=>d.name===n)
  for(const key of ['gpcc','cru']){assert.ok(mean(find('Dakshina Kannada')[key].rows)>2500);assert.ok(mean(find('Dakshina Kannada')[key].rows)>mean(find('Ballari')[key].rows)*4)}
  // GPCC has more gauges per cell in the middle of the twentieth century than recently: the page tells readers so.
  const g=y=>find('Uttara Kannada').gpcc.rows.find(r=>r[0]===y)[5]
  assert.ok(g(1960)>g(2015))
})
