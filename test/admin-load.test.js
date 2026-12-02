import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const admin=await readFile(new URL('../src/Admin.jsx',import.meta.url),'utf8')

test('the admin Overview opens without waiting for the dataset: nothing heavy runs on mount',()=>{
  assert.doesNotMatch(admin,/useState\(\(\)=>clone\(atlasData\)\)/,'the whole bundled atlas is no longer deep-copied when the screen opens')
  assert.match(admin,/const emptyAtlas=\(\)=>Object\.fromEntries\(/);assert.match(admin,/useState\(emptyAtlas\)/)
  assert.match(admin,/useState\('idle'\)/)
  // the 18 MB dataset is fetched only once a tab that needs it has been opened
  assert.match(admin,/const needsDataset=\['data','translation','discovery','stats'\]\.includes\(workspaceTab\)/)
  assert.match(admin,/if\(!wantData\)return\s+let active=true\s+setConnection\('loading'\)/)
  assert.match(admin,/\},\[wantData\]\)/)
  // release readiness no longer waits for the dataset
  const readiness=admin.slice(admin.indexOf("release-readiness`"),admin.indexOf("release-readiness`")+400)
  assert.doesNotMatch(readiness,/connection!=='ready'/);assert.match(readiness,/\},\[\]\)/)
})

test('record checks, source usage and statistics are computed only on the tabs that show them',()=>{
  assert.match(admin,/const issues = useMemo\(\(\)=>onIssues\?validateAtlas\(data\):\[\],\[data,onIssues\]\)/)
  assert.match(admin,/const sourceUsageById = useMemo\(\(\)=>\{\s+if\(!onEditor\)return new Map\(\)/);assert.match(admin,/\},\[data,onEditor\]\)/)
  assert.match(admin,/const selectedSourceUses = useMemo\(\(\)=>onEditor&&/)
  assert.match(admin,/const recordIssues = useMemo\(\(\)=>\{\s+if\(!onEditor\)return \[\]/)
  assert.match(admin,/const progress = useMemo\(\(\)=>\{\s+if\(!onStats\)return/)
  assert.match(admin,/const datasetDepth = useMemo\(\(\)=>onStats\?calculateDatasetDepth\(data\):null,\[data,onStats\]\)/)
  assert.match(admin,/onIssues=workspaceTab==='data'\|\|workspaceTab==='translation',onStats=workspaceTab==='stats'/)
})

test('the coverage statistics have their own last tab, and Overview keeps only the quick panels',()=>{
  assert.match(admin,/stats:'Data statistics'\}/);assert.match(admin,/stats:'ದತ್ತಾಂಶ ಅಂಕಿಅಂಶ'\}/)
  assert.ok(admin.indexOf("agents:'Agents',stats:'Data statistics'")>0,'the statistics tab comes after the others')
  assert.match(admin,/workspaceTab==='stats'&&dataReady&&<section className="admin-progress"/)
  assert.doesNotMatch(admin,/workspaceTab==='overview'&&<section className="admin-progress"/)
  assert.match(admin,/workspaceTab==='overview'&&<AdminVisitors/);assert.match(admin,/workspaceTab==='overview'&&readiness&&<section className="admin-release-readiness"/)
  assert.match(admin,/workspaceTab==='stats'&&!dataReady&&/);assert.match(admin,/workspaceTab==='translation'&&!dataReady&&/,'a tab waiting for the dataset says so instead of looking empty')
  assert.match(admin,/connection==='loading'\|\|connection==='idle'\?'Connecting to MariaDB…'/)
})

test('if the dataset cannot be loaded the editor falls back to the bundled atlas, as before',()=>{
  assert.match(admin,/setConnection\('error'\);setNotice\(error\.message\);setData\(current=>current\.polities\?\.length\?current:clone\(atlasData\)\)/)
  assert.match(admin,/const dataReady = connection==='ready'\|\|connection==='error'/)
})

import { atlasData } from '../src/data/atlas.js'
import { allSourceUses, collectSourceUses } from '../src/admin-source-usage.js'
const oldWay=(data,sourceId)=>Object.entries(data).flatMap(([key,records])=>Array.isArray(records)?records.filter(r=>r?.id!==sourceId).flatMap(r=>collectSourceUses(r,sourceId).map(use=>({collection:key,id:r.id,...use}))):[])

test('one pass over the dataset finds the same source uses as scanning once per source, including the edge cases',()=>{
  const data={sources:[{id:'s1',title:'own record cites itself',citations:[{sourceId:'s1',locator:'x'}]},{id:'s2'},{id:'s3'}],
    events:[{id:'e1',citations:[{sourceId:'s1',locator:'p. 4'},{sourceId:'s2',page:'7'}],nested:{deep:[{sourceId:'s2',note:'n'}]}},{id:'e2',sourceId:'s3'},{id:'e3',citations:[{sourceId:'nope'}]}],
    meta:{title:'not a collection',citations:[{sourceId:'s1'}]},places:[{id:'p1'},null]}
  const all=allSourceUses(data)
  for(const id of ['s1','s2','s3','missing'])assert.deepEqual(all.get(id)||[],oldWay(data,id),`source ${id}`)
  assert.equal((all.get('s1')||[]).some(u=>u.collection==='sources'),false,"a source's own record is skipped")
  assert.deepEqual(all.get('s2').map(u=>u.path),['record.citations[1]','record.nested.deep[0]'])
  // and against the real atlas, on a spread of sources, with the answers identical
  const sources=atlasData.sources,sample=sources.filter((_,i)=>i%25===0).concat(sources.slice(0,10)),real=allSourceUses(atlasData)
  for(const s of sample)assert.deepEqual(real.get(s.id)||[],oldWay(atlasData,s.id),`real source ${s.id}`)
  assert.ok([...real.values()].reduce((n,u)=>n+u.length,0)>1000,'the atlas does cite its sources')
})

test('the single pass is fast enough to run when the editor opens',()=>{
  const start=performance.now();allSourceUses(atlasData);const ms=performance.now()-start
  assert.ok(ms<3000,`allSourceUses took ${Math.round(ms)} ms; the per-source scan took about 18 seconds`)
})

test('the Admin editor uses the single pass and no longer defines its own per-source scan',()=>{
  assert.match(admin,/import \{ allSourceUses, collectSourceUses \} from '\.\/admin-source-usage'/);assert.match(admin,/const uses=allSourceUses\(data\)/)
  assert.doesNotMatch(admin,/const collectSourceUses = /)
})
