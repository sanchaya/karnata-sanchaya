import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { EDUCATION_CATEGORIES, EDUCATION_KINDS, educationInstitutions } from '../src/data/education.js'
import { atlasData } from '../src/data/atlas.js'

const geo=JSON.parse(await readFile(new URL('../public/karnataka-districts.geojson',import.meta.url),'utf8'))
const inRing=(x,y,ring)=>{let c=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [xi,yi]=ring[i],[xj,yj]=ring[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
const districtAt=(lng,lat)=>{for(const f of geo.features){const polys=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;for(const p of polys)if(inRing(lng,lat,p[0])&&!p.slice(1).some(h=>inRing(lng,lat,h)))return f.properties.district}return null}

test('education: every institution has a unique id, a sourced record, and a point inside the district it names',()=>{
  const ids=new Set()
  for(const r of educationInstitutions){
    assert.ok(!ids.has(r.id),`duplicate ${r.id}`);ids.add(r.id)
    assert.ok(r.name.en,r.id);assert.ok(EDUCATION_KINDS.includes(r.kind),`${r.id} kind`)
    assert.ok(['current','historic'].includes(r.status)&&['historic','modern'].includes(r.era),r.id)
    assert.ok(r.evidence.length>0&&r.evidence.every(e=>e.title&&e.locator&&['read','lead'].includes(e.status)),`${r.id} evidence`)
    if(r.category)assert.ok(EDUCATION_CATEGORIES[r.category],`${r.id} category`)
    assert.ok(['institution','place','town'].includes(r.precision),`${r.id} precision`)
    assert.equal(districtAt(r.lng,r.lat),r.district,`${r.id}: the point is not in ${r.district}`)
    assert.ok((r.founded??r.sortYear)>=700&&(r.founded??r.sortYear)<=2026,`${r.id} year`)
    if(r.note)assert.ok(r.note.en&&r.note.kn,`${r.id} note needs both languages`)
    assert.doesNotMatch(JSON.stringify(r),/OCR|scann?ing/i,r.id)
    if(r.status==='historic'||r.era==='historic'&&!r.founded)assert.ok(r.note,`${r.id}: an older institution needs a written note`)
  }
})

test('education: the page covers old and current, links atlas records that exist, and is wired in',async()=>{
  assert.ok(educationInstitutions.filter(r=>r.era==='historic').length>=8)
  assert.ok(educationInstitutions.filter(r=>r.kind==='university').length>=40)
  assert.ok(educationInstitutions.some(r=>/Salotgi/.test(r.name.en))&&educationInstitutions.some(r=>/Mysore/.test(r.name.en)&&r.founded===1916))
  for(const r of educationInstitutions.filter(x=>x.atlas)){
    if(r.atlas.placeId)assert.ok(atlasData.places.some(p=>p.id===r.atlas.placeId),`${r.id} place`)
    if(r.atlas.eventId)assert.ok(atlasData.events.some(p=>p.id===r.atlas.eventId),`${r.id} event`)
  }
  const app=await readFile(new URL('../src/App.jsx',import.meta.url),'utf8')
  assert.match(app,/education:'explore'/);assert.match(app,/<EducationPage locale=\{locale\}\/>/);assert.match(app,/\['education',locale==='kn'/)
  const { LICENCES }=await import('../src/data/licences.js');assert.equal(LICENCES.find(i=>i.id==='education-institutions').commercial,'source')
})
