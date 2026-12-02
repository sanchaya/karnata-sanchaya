// Reads src/data/imports/karnataka-bird-checklist-2025.csv (the Checklist of the Birds of Karnataka with standardised Kannada names, 2025,
// contributed by Team Karnataka Bird Monitoring Network) and writes src/data/species/karnataka-bird-checklist.generated.json.
// Each entry is matched to a bird already in karnataka-species.json (scientific name, then GBIF's accepted species for renamed names,
// then English name); the rest are new species. GBIF answers are cached in output/species-cache/ (git-ignored). Run:
//   node scripts/import-bird-checklist.mjs
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { gbifKeyOf, indexBirds, matchEntries, normSci, parseCsv, toEntries } from './lib/bird-checklist.mjs'

const root=new URL('../',import.meta.url),cacheDir=new URL('output/species-cache/',root),cacheFile=new URL('bird-checklist-gbif.json',cacheDir)
const read=async p=>readFile(new URL(p,root),'utf8')
const entries=toEntries(parseCsv(await read('src/data/imports/karnataka-bird-checklist-2025.csv')))
const species=JSON.parse(await read('src/data/species/karnataka-species.json')),birds=species.species.filter(s=>s.group==='bird'),index=indexBirds(birds)

// Names not found by scientific name are looked up at GBIF (open data) so renamed species find their record by the accepted taxon.
let cache={};try{cache=JSON.parse(await readFile(cacheFile,'utf8'))}catch{}
const gbifKeys={},pause=ms=>new Promise(r=>setTimeout(r,ms))
for(const e of entries){
  const n=normSci(e.scientificName);if(index.bySci.has(n))continue
  if(!(n in cache)){
    const url=`https://api.gbif.org/v1/species/match?name=${encodeURIComponent(e.scientificName)}&kingdom=Animalia&class=Aves&strict=false`
    try{const res=await fetch(url,{headers:{'User-Agent':'atlas-importer (non-commercial research atlas)'},signal:AbortSignal.timeout(30000)});cache[n]=res.ok?await res.json():null}catch{cache[n]=null}
    await pause(200)
  }
  const k=gbifKeyOf(cache[n]);if(k)gbifKeys[n]=k
}
await mkdir(cacheDir,{recursive:true});await writeFile(cacheFile,JSON.stringify(cache))

const matches=matchEntries(entries,index,gbifKeys),by={}
for(const m of matches)by[m.by||'new']=(by[m.by||'new']||0)+1
const matchedKeys=new Set(matches.map(m=>m.gbifKey).filter(Boolean))
const out=entries.map((e,i)=>{const m=matches[i];return {...e,match:{gbifKey:m.gbifKey,by:m.by,...(m.ourName&&normSci(m.ourName)!==normSci(e.scientificName)?{ourName:m.ourName}:{}),...(m.conflict?{conflict:m.conflict}:{}),...(m.similarTo?{similarTo:m.similarTo}:{}),...(!m.gbifKey&&m.newGbifKey?{newGbifKey:m.newGbifKey}:{})}}})
const notOnChecklist=birds.filter(b=>!matchedKeys.has(b.gbifKey)).map(b=>b.gbifKey)
const meta={
  title:'Checklist of the Birds of Karnataka with Standardised Kannada Names, 2025',
  contributedBy:'Team Karnataka Bird Monitoring Network',
  compiledBy:['Dr. Narasimhan S. V.','Shivaprakash A.'],
  sources:[{title:'eBird, region IN-KA (all years), accessed 05-01-2025',url:'https://ebird.org/region/IN-KA?yr=all'},{title:'Checklist of birds of Karnataka, Praveen J., S. Subramanya and Vijay Mohan Raj, published 18 June 2024',url:'http://www.indianbirds.in/indian-states/'}],
  file:'src/data/imports/karnataka-bird-checklist-2025.csv',
  counts:{species:entries.length,subspeciesRows:entries.reduce((n,e)=>n+e.subspecies.length,0),matchedToExisting:matchedKeys.size,newSpecies:matches.filter(m=>!m.gbifKey).length,matchedBy:by,ourBirdsNotOnChecklist:notOnChecklist.length}
}
await writeFile(new URL('src/data/species/karnataka-bird-checklist.generated.json',root),JSON.stringify({meta,notOnChecklist,entries:out},null,1)+'\n')
console.log(JSON.stringify(meta.counts,null,1))
for(const m of matches.filter(m=>m.by&&m.by!=='scientific-name'))console.log(`  ${m.by}: Sl. ${m.sl} ${entries[m.sl-1]?.scientificName||''} -> ${m.ourName}`)
for(const m of matches.filter(m=>m.conflict))console.log(`  CONFLICT Sl. ${m.sl}: ${m.conflict}`)
for(const m of matches.filter(m=>m.similarTo))console.log(`  NOT MERGED (split or lump?): Sl. ${m.sl} ${entries[matches.indexOf(m)].scientificName} (${entries[matches.indexOf(m)].en}) is close to ${m.similarTo} in our data`)
