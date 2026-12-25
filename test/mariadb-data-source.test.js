import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { mergeRepositorySeed, normalizeDatasetCollections, repositoryDataset } from '../server/dataset-store.js'

const root=new URL('../',import.meta.url)
const source=async path=>readFile(new URL(path,root),'utf8')

test('the complete installation seed includes all Wikimedia review candidates',()=>{
  const dataset=repositoryDataset()
  assert.equal(dataset.peopleCandidates.length,905)
  assert.equal(dataset.peopleCandidateMeta.candidateCount,905)
  assert.equal(dataset.martyrCandidates.length,269)
  assert.equal(dataset.martyrCandidateMeta.candidateCount,269)
})

test('server-side seed synchronization preserves existing MariaDB records',()=>{
  const dataset=repositoryDataset()
  dataset.people[0].name.en='MariaDB edit'
  dataset.peopleCandidates=[]
  dataset.martyrCandidates=[]
  const merged=mergeRepositorySeed(dataset)
  assert.equal(merged.dataset.people[0].name.en,'MariaDB edit')
  assert.equal(merged.dataset.peopleCandidates.length,905)
  assert.equal(merged.dataset.martyrCandidates.length,269)
})

test('legacy MariaDB snapshots receive every current collection as an array',()=>{
  const legacy={meta:{schemaVersion:'0.20.0'},sources:{one:{id:'src-legacy'}},politicalRelations:null}
  const normalized=normalizeDatasetCollections(legacy)
  assert.ok(Array.isArray(normalized.externalGovernancePhases))
  assert.ok(Array.isArray(normalized.templeInventoryLeads))
  assert.ok(Array.isArray(normalized.heritageInventoryLeads))
  assert.ok(Array.isArray(normalized.districtHistoryResearch))
  assert.ok(Array.isArray(normalized.politicalRelations))
  assert.ok(Array.isArray(normalized.martyrCandidates))
  assert.deepEqual(normalized.sources,[{id:'src-legacy'}])
})

test('live application hydrates before App evaluates and public API reads MariaDB',async()=>{
  const [main,runtime,server]=await Promise.all([source('src/main.jsx'),source('src/data/runtime.js'),source('server/app.js')])
  assert.match(main,/await hydrateAtlasData\(\)[\s\S]*await import\('\.\/App'\)/)
  assert.match(runtime,/fetch\(`\$\{API_BASE\}\/api\/dataset`/)
  assert.match(server,/app\.get\('\/api\/dataset'[\s\S]*latestDataset\(pool\)/)
})

test('static startup only requests an exported snapshot when it exists and skips live session lookup',async()=>{
  const [app,runtime,vite]=await Promise.all([source('src/App.jsx'),source('src/data/runtime.js'),source('vite.config.js')])
  assert.match(vite,/__ATLAS_HAS_PUBLISHED_SNAPSHOT__: JSON.stringify\(existsSync\(new URL\('\.\/public\/data\/published-atlas\.json'/)
  assert.match(runtime,/if\(!__ATLAS_HAS_PUBLISHED_SNAPSHOT__\)return false[\s\S]*?fetch\(/)
  assert.match(app,/if\(import\.meta\.env\.VITE_STATIC_DATASET==='true'\)\{setCommunityAuthChecked\(true\);return\}[^\n]*\/api\/auth\/me/)
})

test('research records and assignments have no browser persistence path',async()=>{
  const [admin,evidence,people,discovery]=await Promise.all([source('src/Admin.jsx'),source('src/EvidenceWorkflow.jsx'),source('src/PeopleExplorer.jsx'),source('src/AdminDiscoveryQueue.jsx')])
  for(const [name,value] of Object.entries({admin,evidence,people,discovery})){
    assert.doesNotMatch(value,/localStorage\.|sessionStorage\.|indexedDB\s*\(/,`${name} must not persist research data in the browser`)
  }
  assert.match(people,/atlasData\.peopleCandidates/)
  assert.match(people,/atlasData\.martyrCandidates/)
  assert.doesNotMatch(people,/wikimedia-people-candidates\.json/)
  assert.match(admin,/sourceReviewTitle:'Reference review register'/)
  assert.match(admin,/collection==='sources'\?t\.newSource:t\.new/)
  assert.match(admin,/Save MariaDB revision/)
})

test('evidence assignments retain reviewer metadata and status history in MariaDB',async()=>{
  const [server,migration]=await Promise.all([source('server/app.js'),source('server/migrations/008_evidence_review_maturity.sql')])
  assert.match(migration,/ADD COLUMN reviewer VARCHAR\(255\)/)
  assert.match(migration,/CREATE TABLE IF NOT EXISTS evidence_assignment_history/)
  assert.match(migration,/FOREIGN KEY \(task_id\) REFERENCES evidence_assignments\(task_id\)/)
  assert.match(server,/SELECT task_id,status,assignee,reviewer,due_date,review_note/)
  assert.match(server,/INSERT INTO evidence_assignment_history/)
  assert.match(server,/A named independent reviewer is required/)
  assert.match(server,/The assignee and independent reviewer must be different/)
})

test('live install and update scripts synchronize the MariaDB dataset',async()=>{
  const [install,update,dockerfile]=await Promise.all([source('scripts/install-linux-nginx.sh'),source('scripts/update-live.sh'),source('Dockerfile')])
  assert.match(install,/run db:sync-dataset/)
  assert.match(update,/run db:sync-dataset/)
  assert.match(dockerfile,/run db:migrate && npm run db:sync-dataset && npm start/)
  assert.match(install,/run db:sync-research-discovery/)
  assert.match(update,/run db:sync-research-discovery/)
})

test('India-wide discovery imports have a permanent, review-safe MariaDB workflow',async()=>{
  const [migration,sync,server,admin,queue,manifest]=await Promise.all([
    source('server/migrations/010_research_discovery_records.sql'),source('scripts/sync-research-discovery.mjs'),source('server/app.js'),source('src/Admin.jsx'),source('src/AdminDiscoveryQueue.jsx'),source('package.json')
  ])
  assert.match(migration,/CREATE TABLE IF NOT EXISTS research_discovery_records/)
  assert.match(migration,/source_payload_json LONGTEXT NOT NULL/)
  assert.match(migration,/editorial_payload_json LONGTEXT NULL/)
  assert.match(sync,/ON DUPLICATE KEY UPDATE/)
  assert.doesNotMatch(sync,/editorial_payload_json=VALUES/)
  assert.match(sync,/source_payload_json=IF\(managed_by='repository'/)
  assert.match(server,/app\.get\('\/api\/administration\/discovery'/)
  assert.match(server,/Reviewed discovery records require a reviewer note and at least one HTTP\(S\) citation/)
  assert.match(admin,/AdminDiscoveryQueue/)
  assert.match(queue,/Save review/)
  assert.match(queue,/Create in MariaDB/)
  assert.match(manifest,/db:sync-research-discovery/)
})
