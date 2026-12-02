import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { gbifKeyOf, indexBirds, matchEntries, parseCsv, sameEpithet, toEntries } from '../scripts/lib/bird-checklist.mjs'
import { speciesSlugs } from '../scripts/prerender-pages.mjs'
import { applyBirdChecklist, applyNameSources, applyReviewedNames, filterSpecies } from '../src/species-normalize.js'

const json=async f=>JSON.parse(await readFile(new URL(`../src/data/species/${f}`,import.meta.url),'utf8'))
const HEAD='Sl. No.,Subspecies Code,Group No.,Group (English),Group (Kannada),Order,Family,Subfamily,Scientific Name,Common English Name,Kannada Name,IUCN Status,IUCN Code,Notes'
const row=(sl,code,sci,en,kn,iucn='LC',note='')=>`${sl},${code},1,Falcons,ಚಾಣಗಳು,Falconiformes,Falconidae,,${sci},${en},${kn},Least Concern,${iucn},${note}`

test('the checklist rows become one entry per species with subspecies hanging under their species',()=>{
  const csv=[HEAD,row(115,'115a','Falco peregrinus','Peregrine Falcon','ದೊಡ್ಡ ಚಾಣ'),row(115,'115b','Falco peregrinus peregrinator','Shaheen Falcon','ದೊಡ್ಡ ಕಂದು ಚಾಣ'),row(280,'','Ketupa nipalensis','Spot-bellied Eagle-Owl','ಗಿಡುಗ ಗೂಬೆ','LC','Printed as Sl.no 290 in PDF'),row(7,'','Grus virgo','"Demoiselle Crane, a ""test"""','ಕೊಕ್ಕರೆ','VU','Seen in winter')].join('\n')
  const entries=toEntries(parseCsv(csv))
  assert.equal(entries.length,3);assert.equal(entries[0].subspecies.length,1);assert.equal(entries[0].subspecies[0].code,'115b');assert.equal(entries[0].code,'115a')
  assert.equal(entries[1].note,undefined,'notes about the source PDF are kept out');assert.equal(entries[2].en,'Demoiselle Crane, a "test"');assert.equal(entries[2].note,'Seen in winter');assert.deepEqual(entries[2].iucn,{code:'VU',status:'Least Concern'})
  assert.equal(entries[0].groupKn,'ಚಾಣಗಳು')
})

test('renamed species are merged on the species epithet or the English name, and split species are not merged blindly',()=>{
  assert.ok(sameEpithet('Ardenna grisea','Puffinus griseus')&&sameEpithet('Argya striata','Turdoides striata')&&sameEpithet('Zapornia akool','Amaurornis akool'))
  assert.ok(!sameEpithet('Montecincla jerdoni','Trochalopteron cachinnans')&&!sameEpithet('Porphyrio poliocephalus','Porphyrio porphyrio')&&!sameEpithet('Ducula cuprea','Ducula badia'))
  const ours=[{gbifKey:1,scientificName:'Puffinus griseus',name:{en:'Sooty Shearwater'}},{gbifKey:2,scientificName:'Trochalopteron cachinnans',name:{en:'Nilgiri Laughingthrush'}},{gbifKey:3,scientificName:'Aus bus',name:{en:'Blue Bird'}},{gbifKey:4,scientificName:'Old name',name:{en:'Pied Thing'}},{gbifKey:5,scientificName:'Same sci',name:{en:'Same Sci Bird'}}]
  const entries=[{sl:1,scientificName:'Ardenna grisea',en:'Sooty Shearwater'},{sl:2,scientificName:'Montecincla jerdoni',en:'Banasura Laughingthrush'},{sl:3,scientificName:'Aus bus',en:'Blue Bird'},{sl:4,scientificName:'Brand new',en:'Pied Thing'},{sl:5,scientificName:'Never seen',en:'Never Seen Bird'},{sl:6,scientificName:'Same sci',en:'Duplicate claim'}]
  const keys={'ardenna grisea':{key:1,matchType:'EXACT'},'montecincla jerdoni':{key:2,matchType:'EXACT'},'never seen':{key:99,matchType:'EXACT'},'brand new':{key:4,matchType:'EXACT'}}
  const m=matchEntries(entries,indexBirds(ours),keys),by=Object.fromEntries(m.map(x=>[x.sl,x]))
  assert.deepEqual([by[1].gbifKey,by[1].by],[1,'gbif-accepted-name']);assert.equal(by[2].gbifKey,null);assert.equal(by[2].similarTo,'Trochalopteron cachinnans','a split is kept apart and flagged')
  assert.deepEqual([by[3].gbifKey,by[3].by],[3,'scientific-name']);assert.equal(by[4].by,'gbif-accepted-name','the English names agree, so a renamed species merges');assert.equal(by[5].gbifKey,null);assert.equal(by[5].newGbifKey,99)
  assert.equal(by[6].gbifKey,5);assert.equal(m.filter(x=>x.gbifKey===5).length,1,'each of our birds is claimed once')
  assert.equal(gbifKeyOf({matchType:'NONE'}),null);assert.equal(gbifKeyOf({matchType:'EXACT',confidence:50,speciesKey:5}),null);assert.equal(gbifKeyOf({matchType:'EXACT',confidence:98,speciesKey:7,acceptedUsageKey:8}).key,7)
})

test('applying the checklist names matched birds, keeps old suggestions, appends new birds and flags the ones it does not list',()=>{
  const species=[{id:'a',gbifKey:1,group:'bird',scientificName:'Aus bus',name:{en:'Blue Bird',kn:'ಹಳೆಯ'},knCandidates:[{value:'ಹಳೆಯ',sources:['GBIF']}]},{id:'b',gbifKey:2,group:'bird',scientificName:'Cus dus',name:{en:'Red Bird',kn:''},knCandidates:[]},{id:'c',gbifKey:3,group:'bird',scientificName:'Escaped cage',name:{en:'Cage Bird',kn:''},knCandidates:[]},{id:'m',gbifKey:4,group:'mammal',scientificName:'Mammalus',name:{en:'M',kn:''},knCandidates:[]}]
  const checklist={notOnChecklist:[3],entries:[{sl:1,scientificName:'Aus bus',en:'Blue Bird',kn:'ನೀಲಿ ಹಕ್ಕಿ',groupEn:'Birds',groupKn:'ಹಕ್ಕಿಗಳು',order:'O',family:'F',iucn:{code:'VU',status:'Vulnerable'},subspecies:[],match:{gbifKey:1}},{sl:2,scientificName:'Cus dus',en:'Red Bird',kn:'English only',groupEn:'Birds',groupKn:'ಹಕ್ಕಿಗಳು',order:'O',family:'F',iucn:{code:'LC',status:'Least Concern'},subspecies:[],match:{gbifKey:2}},{sl:3,scientificName:'Nova nova',en:'New Bird',kn:'ಹೊಸ ಹಕ್ಕಿ',groupEn:'Birds',groupKn:'ಹಕ್ಕಿಗಳು',order:'O',family:'F',iucn:{code:'CR',status:'Critically Endangered'},subspecies:[],match:{gbifKey:null,newGbifKey:77}},{sl:4,scientificName:'Nulla',en:'No Key',kn:'ಕೀಲಿಯಿಲ್ಲ',groupEn:'Birds',groupKn:'ಹಕ್ಕಿಗಳು',order:'O',family:'F',iucn:{code:'LC',status:'Least Concern'},subspecies:[],match:{gbifKey:null}}]}
  const before=JSON.stringify(species),out=applyBirdChecklist(species,checklist);assert.equal(JSON.stringify(species),before,'the input is not changed')
  assert.equal(out.length,6);const [a,b,c,m,n1,n2]=out
  assert.equal(a.name.kn,'ನೀಲಿ ಹಕ್ಕಿ');assert.equal(a.knChecklist,true);assert.deepEqual(a.knCandidates.map(x=>x.value),['ನೀಲಿ ಹಕ್ಕಿ','ಹಳೆಯ'],'the checklist name is first and the old suggestion stays');assert.deepEqual(a.knCandidates[0].sources,['KBMN checklist 2025']);assert.equal(a.checklist.iucn.code,'VU')
  assert.equal(b.name.kn,'','a name that is not Kannada is ignored');assert.equal(b.knChecklist,undefined);assert.equal(b.checklist.sl,2)
  assert.equal(c.onChecklist,false);assert.equal(m.checklist,undefined);assert.equal(m.onChecklist,undefined,'only birds are touched')
  assert.deepEqual([n1.id,n1.gbifKey,n1.name.kn,n1.group,n1.observations],['species-kbmn-3',77,'ಹೊಸ ಹಕ್ಕಿ','bird',0]);assert.equal(n2.gbifKey,null);assert.match(n1.review.note,/2025 Karnataka checklist/)
  assert.equal(applyBirdChecklist(species,null),species);assert.equal(applyBirdChecklist(species,{entries:[]}),species)
  const reviewed=applyReviewedNames(out,{1:{kn:'ಅನುಮೋದಿತ',note:'reviewer'}});assert.equal(reviewed[0].name.kn,'ಅನುಮೋದಿತ','a name a reviewer accepts still wins over the checklist')
  assert.deepEqual(filterSpecies(out,{threatened:true}).map(s=>s.id),['a','species-kbmn-3'],'the threatened filter keeps CR, EN and VU')
  assert.equal(filterSpecies(out,{needsKannada:true}).some(s=>s.id==='a'),false,'a checklist-named bird no longer needs a name')
})

test('the generated checklist data is complete, consistent and joins the species list without collisions',async()=>{
  const c=await json('karnataka-bird-checklist.generated.json'),base=await json('karnataka-species.json'),lists=await json('kn-name-sources.json'),reviewed=await json('kn-names-reviewed.json')
  assert.equal(c.entries.length,557);assert.equal(c.meta.counts.species,557);assert.equal(c.entries.reduce((n,e)=>n+e.subspecies.length,0),c.meta.counts.subspeciesRows)
  assert.deepEqual(c.entries.map(e=>e.sl),[...c.entries.map(e=>e.sl)].sort((a,b)=>a-b));assert.equal(new Set(c.entries.map(e=>e.sl)).size,557)
  for(const e of c.entries){assert.match(e.kn,/[ಀ-೿]/,`Sl. ${e.sl} Kannada name`);assert.ok(e.en&&e.scientificName&&e.groupKn&&e.family&&e.order,`Sl. ${e.sl}`);assert.ok(['CR','EN','VU','NT','LC'].includes(e.iucn.code),`Sl. ${e.sl} IUCN`)}
  const baseKeys=new Set(base.species.map(s=>s.gbifKey)),matched=c.entries.filter(e=>e.match.gbifKey!=null)
  assert.ok(matched.every(e=>baseKeys.has(e.match.gbifKey)));assert.equal(new Set(matched.map(e=>e.match.gbifKey)).size,matched.length,'each of our birds is claimed once')
  const fresh=c.entries.filter(e=>e.match.gbifKey==null),newKeys=fresh.map(e=>e.match.newGbifKey).filter(Boolean)
  assert.equal(matched.length+fresh.length,557);assert.equal(c.meta.counts.newSpecies,fresh.length);assert.equal(new Set(newKeys).size,newKeys.length);assert.ok(newKeys.every(k=>!baseKeys.has(k)),'a new species never reuses one of our GBIF keys')
  assert.ok(c.notOnChecklist.every(k=>baseKeys.has(k))&&c.notOnChecklist.length===c.meta.counts.ourBirdsNotOnChecklist)
  const merged=applyReviewedNames(applyBirdChecklist(applyNameSources(base.species,lists.sources),c),reviewed)
  assert.equal(merged.length,base.species.length+fresh.length);assert.equal(new Set(merged.map(s=>s.id)).size,merged.length)
  const keys=merged.map(s=>s.gbifKey).filter(k=>k!=null);assert.equal(new Set(keys).size,keys.length,'no two species share a GBIF key')
  const birds=merged.filter(s=>s.group==='bird'),named=birds.filter(s=>s.name.kn).length
  assert.ok(named>=557,`every checklist species has a Kannada name (${named} of ${birds.length} birds named)`)
  assert.equal(new Set(speciesSlugs(merged).values()).size,merged.length,'every species, including those with no GBIF key, has its own page address')
  assert.deepEqual(c.meta.compiledBy,['Dr. Narasimhan S. V.','Shivaprakash A.']);assert.match(c.meta.contributedBy,/Bird Monitoring Network/)
})
