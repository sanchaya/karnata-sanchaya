import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { bengaluruKmlCandidates } from '../src/data/bengaluru-kml.js'
import { communityPeople, communityPeopleEvents } from '../src/data/community-people.js'

const appSource = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8')
const i18nSource = await readFile(new URL('../src/i18n.js', import.meta.url), 'utf8')
const htmlSource = await readFile(new URL('../index.html', import.meta.url), 'utf8')
const indexSource = await readFile(new URL('../src/main.jsx', import.meta.url), 'utf8')
const serviceWorkerSource = await readFile(new URL('../public/sw.js', import.meta.url), 'utf8')
const serverSource = await readFile(new URL('../server/app.js', import.meta.url), 'utf8')
const explorerSource = await readFile(new URL('../src/LiteratureEpigraphyExplorer.jsx', import.meta.url), 'utf8')
const relationsSource = await readFile(new URL('../src/GlobalRelationsExplorer.jsx', import.meta.url), 'utf8')
const coinSource = await readFile(new URL('../src/CoinExplorer.jsx', import.meta.url), 'utf8')
const scriptSource = await readFile(new URL('../src/ScriptEvolutionExplorer.jsx', import.meta.url), 'utf8')
const districtHistorySource = await readFile(new URL('../src/DistrictHistoryExplorer.jsx', import.meta.url), 'utf8')
const peopleSource = await readFile(new URL('../src/PeopleExplorer.jsx', import.meta.url), 'utf8')
const freedomSource = await readFile(new URL('../src/FreedomMovementExplorer.jsx', import.meta.url), 'utf8')
const communityPeopleSource = await readFile(new URL('../src/data/community-people.js', import.meta.url), 'utf8')
const evidenceSource = await readFile(new URL('../src/EvidenceWorkflow.jsx', import.meta.url), 'utf8')
const adminSource = await readFile(new URL('../src/Admin.jsx', import.meta.url), 'utf8')
const tourSource = await readFile(new URL('../src/GuidedTour.jsx', import.meta.url), 'utf8')
const tourStylesSource = await readFile(new URL('../src/guided-tour.css', import.meta.url), 'utf8')
const stylesSource = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8')
const evidenceStylesSource = await readFile(new URL('../src/evidence-workflow.css', import.meta.url), 'utf8')
const relationsStylesSource = await readFile(new URL('../src/global-relations.css', import.meta.url), 'utf8')
const coinStylesSource = await readFile(new URL('../src/coins.css', import.meta.url), 'utf8')
const scriptStylesSource = await readFile(new URL('../src/scripts.css', import.meta.url), 'utf8')
const explorerStylesSource = await readFile(new URL('../src/explorer.css', import.meta.url), 'utf8')
const peopleStylesSource = await readFile(new URL('../src/people.css', import.meta.url), 'utf8')
const freedomStylesSource = await readFile(new URL('../src/freedom-movement.css', import.meta.url), 'utf8')
const tabletStylesSource = await readFile(new URL('../src/tablet.css', import.meta.url), 'utf8')
const packageSource = await readFile(new URL('../package.json', import.meta.url), 'utf8')
const openDatasetExportSource = await readFile(new URL('../scripts/generate-open-datasets.mjs', import.meta.url), 'utf8')
const atlasSource = await readFile(new URL('../src/data/atlas.js', import.meta.url), 'utf8')
const datasetDepthSource = await readFile(new URL('../src/data/dataset-depth.js', import.meta.url), 'utf8')
const epigraphiaLinksSource = await readFile(new URL('../src/data/epigraphia-links.js', import.meta.url), 'utf8')

test('new visitors start in Kannada with the historical map theme', () => {
  assert.match(i18nSource, /safeStorage\.get\('karnataka-atlas-locale'\) \|\| 'kn'/)
  assert.match(appSource, /safeStorage\.get\('karnataka-atlas-map-theme'\)\|\|'historical'/)
})

test('the loading screen offers the lightweight public fallback', () => {
  assert.match(htmlSource, /https:\/\/try-karnata\.sanchaya\.net\//)
})

test('public navigation keeps the complete release route set and admin private', () => {
  const expectedRoutes = ['atlas', 'relations', 'people', 'freedom', 'literature', 'epigraphy', 'districts', 'district-history', 'inscriptions', 'coins', 'scripts', 'evidence', 'research', 'research-tasks', 'contribute', 'profile', 'reviews', 'operations', 'about', 'india-research', 'geography']
  const routeBlock = appSource.match(/const publicViews=\[(.*?)\]/s)?.[1] || ''
  for (const route of expectedRoutes) assert.match(routeBlock, new RegExp(`['"]${route}['"]`), `${route} must remain a public route`)
  assert.doesNotMatch(routeBlock, /['"]admin['"]/, 'admin must never be part of public navigation')
  assert.match(appSource, /hash==='history'\?'district-history'/, 'legacy history links must resolve to district history')
  assert.match(appSource, /hash==='community'\?'contribute'/, 'legacy community links must resolve to the focused contribution workspace')
  for (const section of ['district-audit', 'inscription-audit', 'district-inventory']) {
    assert.match(routeBlock, new RegExp(`['"]${section}['"]`), `${section} must be its own District Atlas menu page instead of falling back to the main atlas`)
  }
  assert.match(appSource, /districtSectionRoutes=\{districts:'district-history',inscriptions:'inscription-audit'\}/, 'legacy #districts and #inscriptions links must resolve to the matching workspace')
})

test('navigation separates historical exploration from project utilities', () => {
  for(const group of ['exploreNavItems','researchNavItems','communityNavItems'])assert.match(appSource,new RegExp(`const ${group}=`),`${group} must remain an explicit navigation segment`)
  const districtNav = appSource.match(/const districtNavItems=(.*?)\n/s)?.[1] || ''
  for (const route of ['district-history', 'district-audit', 'inscription-audit', 'district-inventory']) assert.match(districtNav, new RegExp(`'${route}'`), `${route} must be a direct District Atlas menu item`)
  assert.match(appSource, /function DistrictHub/, 'the District Atlas hub must gather the district sections without dropping legacy routes')
  assert.match(appSource, /DISTRICT_SECTION=\{/, 'each district menu route must select its matching compact workspace')
  assert.match(appSource, /section==='history'&&/, 'the District Atlas must mount one selected workspace instead of every long section')
  assert.match(districtHistorySource, /district-history-view-menu/, 'district history must expose compact map, records and freedom views')
  assert.match(appSource, /className="header-utility-nav"/, 'utility routes must be available in the desktop header')
  for(const segment of ['explore','research','community'])assert.match(appSource,new RegExp(`navGroup\\('${segment}'`),`${segment} must remain available in the responsive menu`)
  for(const segment of ['nav-group-explore','nav-group-research','nav-segment-district','nav-group-community'])assert.match(stylesSource,new RegExp(segment),`${segment} needs a distinct visual segment`)
  assert.match(stylesSource,/\.nav-group-menu a\{[^}]*border-inline-start:/,'each grouped menu item must retain its segment colour cue')
  const publicHeader = appSource.slice(appSource.indexOf('<header><div className="sanchaya-product-brand"'), appSource.indexOf('<nav id="primary-navigation"'))
  assert.doesNotMatch(publicHeader, /href="https:\/\/sanchaya\.org"/, 'the public header must link to the internal About page instead of leaving the atlas')
})

test('public navigation reports the depth of the published research dataset', () => {
  assert.match(appSource, /const publicDataDepth=calculateDatasetDepth\(atlasData\)/, 'public dataset counts must use the shared depth calculation')
  assert.match(adminSource, /calculateDatasetDepth\(data\)/, 'Admin must use the same portal-depth calculation as the public header')
  assert.match(datasetDepthSource, /peopleCandidateMeta\?\.candidateCount/, 'dataset depth must include the public Wikimedia candidate corpus without bundling every row into the top-level app')
  assert.match(datasetDepthSource, /length\(dataset\.epigraphiaArchiveTexts\)/, 'dataset depth must include the review-gated Epigraphia Archive corpus')
  assert.match(datasetDepthSource, /countEpigraphiaPointers\(dataset\.epigraphiaArchiveTexts\)/, 'dataset depth must include review-gated source-to-record pointers')
  assert.match(epigraphiaLinksSource, /sourceRecord\.id}:\$\{targetId}/, 'duplicate OCR hints must not inflate the relationship count')
  assert.match(datasetDepthSource, /discoveryMeta\.recordCount/, 'dataset depth must include the separately code-split India research corpus')
  assert.match(datasetDepthSource, /discoveryMeta\.sourceCount/, 'dataset depth must include India research source candidates')
  assert.match(datasetDepthSource, /feudatoryRelations','genealogicalRelations','administrativeDivisions','boundaryEvidence','coinRecords','manuscriptWitnesses','inscriptionEditions','scriptEvolution'/, 'dataset depth must include the P1 and P2 model-foundation collections')
  assert.match(appSource, /className="public-data-depth"/, 'dataset depth must remain visible in the top navigation')
  assert.match(appSource, /publicDataDepth\.relationships\.toLocaleString/, 'the collapsed dataset-depth badge must expose updated relationship counts')
  for (const metric of ['totalRecords','researchLeads','sources','relationships']) assert.match(appSource,new RegExp(`publicDataDepth\\.${metric}`),`${metric} must be presented publicly`)
  assert.match(openDatasetExportSource, /datasetDepth/, 'static open-data packets must publish the same depth summary used by the portal')
})

test('source-volume extraction sprint is assembled into the atlas dataset', () => {
  assert.match(atlasSource, /source-volume-extraction\.js/, 'source-volume extraction records must be imported into the atlas bundle')
  for (const collection of ['sourceVolumeExtractionSources','sourceVolumeExtractionPlaces','sourceVolumeExtractionPeople','sourceVolumeExtractionEvents','sourceVolumeExtractionInscriptions','sourceVolumeExtractionInscriptionEditions','sourceVolumeExtractionManuscriptWitnesses','sourceVolumeExtractionCoinRecords','sourceVolumeExtractionHeritage']) {
    assert.match(atlasSource, new RegExp(collection), `${collection} must be appended into the atlas dataset`)
  }
  assert.match(atlasSource, /sourceVolumeInscriptionDistrictAssignments/, 'source-volume inscription leads must retain district audit assignments')
})

test('coin explorer is public, searchable and evidence-gated', () => {
  assert.match(appSource, /const CoinExplorer=lazy\(\(\)=>import\('\.\/CoinExplorer'\)\)/, 'the coin explorer must be lazy-loaded')
  assert.match(appSource, /'coins'/, 'coins must be a public route')
  assert.match(appSource, /kind:'coin'/, 'coin records must participate in global search')
  assert.match(appSource, /view==='coins'/, 'the coin route must render a public page')
  assert.match(coinSource, /atlasData\.coinRecords\.map/, 'the page must derive records from the mature coin collection')
  assert.match(coinSource, /const gateFields=\['catalogue','image','metal','weight','findspot'\]/, 'coin evidence gates must remain explicit')
  assert.match(coinSource, /const gateRequiredFields=/, 'coin evidence gates must show specimen-level required fields')
  assert.match(coinSource, /coin-publication-state/, 'coin details must label catalogue-grade versus review-only records')
  assert.match(coinSource, /coin-next-action/, 'coin details must tell reviewers the next numismatic action')
  assert.match(coinSource, /MapContainer/, 'coin findspots must be explorable on a map')
  assert.match(coinSource, /href="#evidence"/, 'coin packets must link back to the evidence workflow')
  assert.match(coinStylesSource, /\.coin-workspace/, 'coin explorer needs a dedicated map/list/detail layout')
  assert.match(coinStylesSource, /\.coin-publication-state/, 'coin publication state needs dedicated styling')
  assert.match(coinStylesSource, /\.coin-next-action/, 'coin next action needs dedicated styling')
})

test('script evolution explorer is public, searchable and evidence-gated', () => {
  assert.match(appSource, /const ScriptEvolutionExplorer=lazy\(\(\)=>import\('\.\/ScriptEvolutionExplorer'\)\)/, 'the script explorer must be lazy-loaded')
  assert.match(appSource, /'scripts'/, 'scripts must be a public route')
  assert.match(appSource, /kind:'scriptEvolution'/, 'script evolution records must participate in global search')
  assert.match(appSource, /view==='scripts'/, 'the script route must render a public page')
  assert.match(scriptSource, /atlasData\.scriptEvolution\.map/, 'the page must derive records from the script evolution collection')
  assert.match(scriptSource, /sampleInscriptionIds/, 'script phases must expose sample inscriptions')
  assert.match(scriptSource, /predecessorIds/, 'script phases must expose predecessor links')
  assert.match(scriptSource, /morphologicalStage/, 'script phases must expose broad morphological eras')
  assert.match(scriptSource, /dynasticClassification/, 'script phases must expose dynastic classification')
  assert.match(scriptSource, /visualTraits/, 'script phases must expose visible paleographic traits')
  assert.match(scriptSource, /href="#evidence"/, 'script packets must link back to the evidence workflow')
  assert.match(scriptSource, /href="#epigraphy"/, 'script packets must link to epigraphy records')
  assert.match(scriptStylesSource, /\.app-shell main\.script-page\{display:block;height:auto/, 'script explorer must not inherit the atlas fixed map-grid main layout')
  assert.match(scriptStylesSource, /\.script-workspace/, 'script explorer needs a dedicated timeline/detail layout')
  assert.match(scriptStylesSource, /\.script-classification/, 'script explorer needs a visible classification panel')
  assert.match(scriptStylesSource, /@media\(max-width:560px\).*\.script-stats\{grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/s, 'script explorer needs compact mobile stats and responsive layout')
})

test('public open dataset packets are generated during static builds', () => {
  assert.match(packageSource, /generate-open-datasets\.mjs/, 'static builds must emit the public open dataset packets')
  assert.match(packageSource, /import:epigraphia-archive/, 'Epigraphia Archive TXT imports must be reproducible from npm scripts')
  assert.match(openDatasetExportSource, /atlasData\.openDatasetCatalogue/, 'the exporter must derive packets from the public catalogue')
  assert.match(openDatasetExportSource, /public\/data\/open/, 'open dataset packets must be written to the public static data path')
  assert.match(openDatasetExportSource, /atlasData\.meta\.exportedAt\|\|null/, 'static packets must not churn timestamps on every build')
  for (const field of ['reviewWorkflow','verification','promotionReview','privateNotes','moderation']) assert.match(openDatasetExportSource,new RegExp(field),`${field} must be stripped from public packets`)
})

test('mobile and bilingual navigation expose accessible controls', () => {
  assert.match(appSource, /aria-expanded=\{mobileNavOpen\}/, 'mobile menu state must be exposed to assistive technology')
  assert.match(appSource, /aria-controls="primary-navigation"/, 'mobile menu must identify its controlled navigation')
  assert.match(appSource, /aria-label=\{t\.primaryNavigation\}/, 'primary navigation must have an accessible name')
  assert.match(appSource, /aria-label=\{t\.languageLabel\}/, 'language switch must have an accessible name')
  assert.match(indexSource, /React\.StrictMode/, 'release builds must keep strict-mode diagnostics enabled')
})

test('tablet layouts preserve maps, readable cards and non-obstructing controls', () => {
  assert.match(indexSource, /import '\.\/tablet\.css'/, 'tablet overrides must load after the component styles')
  assert.match(stylesSource, /@media\(max-width:1366px\), \(max-height:820px\), \(any-pointer:coarse\)[\s\S]*\.mobile-overlay-toggle\{display:flex/, 'tablet maps must use compact overlay controls at tablet widths and on touch-first devices')
  assert.match(tabletStylesSource, /@media \(max-width: 1366px\), \(max-height: 820px\), \(any-pointer: coarse\)/, 'large landscape tablets must receive compact overlay controls')
  for (const source of [explorerSource,relationsSource,districtHistorySource]) assert.match(source,/map-overlay-disclosure-toggle/, 'each tablet map explorer must expose a collapsible legend')
  assert.match(tabletStylesSource, /\.explorer-grid \{ grid-template-columns: repeat\(2/, 'tablet literature and epigraphy cards must use two readable columns')
  assert.match(tabletStylesSource, /\.relations-detail \{ position: static/, 'tablet relation details must not cover the map')
  assert.match(tabletStylesSource, /\.evidence-procedure ol \{ grid-template-columns: repeat\(2/, 'tablet evidence steps must avoid a needlessly long single column')
  assert.match(tabletStylesSource, /pointer: coarse/, 'touch-first tablets need larger interaction targets')
  assert.match(peopleStylesSource, /@media\(max-width:1180px\)/, 'the People Explorer must adapt its map, directory and profile at tablet widths')
  assert.match(coinStylesSource, /\.coin-page\{display:block!important;height:auto!important/, 'coin explorer must not inherit the atlas three-column main shell')
  assert.match(coinStylesSource, /@media\(max-width:1100px\)[\s\S]*\.coin-workspace\{grid-template-columns:280px minmax\(0,1fr\) 280px/, 'coin explorer must fit landscape tablets without horizontal page overflow')
  assert.match(coinStylesSource, /@media\(min-width:721px\) and \(max-width:900px\)/, 'coin explorer needs a tablet portrait layout between desktop and phone')
  assert.match(coinStylesSource, /\.coin-detail\{position:static;grid-column:1\/-1/, 'coin details must not cover the map on tablet portrait screens')
  assert.match(scriptStylesSource, /\.app-shell main\.script-page\{display:block;height:auto/, 'script evolution must not inherit the atlas fixed-height map shell')
  assert.match(scriptStylesSource, /@media\(max-width:980px\)[\s\S]*\.script-workspace\{grid-template-columns:1fr;min-height:0/, 'script evolution must collapse to one readable column on narrow tablets and phones')
  assert.match(evidenceStylesSource, /\.evidence-page\{display:block!important[\s\S]*overflow-x:hidden/, 'evidence workflow must prevent board scrolling from widening the full phone page')
  assert.match(evidenceStylesSource, /\.evidence-board\{display:grid[\s\S]*max-width:100%;overflow-x:auto;contain:inline-size/, 'evidence workflow board scrolling must remain inside the board')
  assert.match(tabletStylesSource, /\.evidence-board \{ grid-template-columns: repeat\(5, minmax\(340px, 62vw\)\)/, 'evidence workflow columns must stay horizontally reviewable on tablets')
  assert.match(explorerStylesSource, /\.explorer-map-heading\{left:52px;right:auto;width:fit-content;max-width:360px/, 'literature and epigraphy map headings must stay compact and clear Leaflet zoom controls')
  assert.match(stylesSource, /\.district-history-map-wrap \.map-theme-control\{left:52px\}/, 'district history map style controls must clear Leaflet zoom controls')
})

test('mobile timeline categories and kingdom boundaries remain unambiguous', () => {
  assert.match(appSource, /className="timeline-category-select"/, 'mobile timeline must expose a touch-native category selector')
  assert.match(appSource, /aria-label=\{t\.timelineCategoryLabel\}/, 'the mobile timeline selector must have a bilingual accessible name')
  assert.match(appSource, /data-story-category=\{story\.storyCategory\}/, 'filtered timeline cards must expose their category for regression checks')
  assert.match(appSource, /const highlightedKingdom=chosen/, 'one active kingdom must drive the boundary highlight')
  assert.match(appSource, /const highlightedCoreTerritories=coreTerritories\.filter/, 'core boundaries must be restricted to the chosen kingdom')
  assert.match(appSource, /const highlightedReachTerritories=reachTerritories\.filter/, 'territorial reach must be restricted to the chosen kingdom')
  assert.match(appSource, /highlightedKingdom\?\.type==='external-governance'/, 'external governance boundaries must render only when chosen')
  assert.doesNotMatch(appSource, /layers\.boundaries&&coreTerritories\.map/, 'the map must not render every active kingdom boundary together')
  assert.doesNotMatch(appSource, /layers\.territorialReach&&reachTerritories\.map/, 'the map must not render every active kingdom reach overlay together')
})

test('timeline stories can be minimized and start collapsed on mobile', () => {
  assert.match(appSource, /matchMedia\('\(max-width: 720px\), \(max-height: 820px\)'\)/, 'mobile and short windows must start with timeline stories collapsed')
  assert.match(appSource, /className="event-rail-toggle"/, 'timeline stories must expose a dedicated collapse control')
  assert.match(appSource, /aria-expanded=\{expanded\}/, 'the collapse control must expose its state to assistive technology')
  assert.match(appSource, /event-rail \$\{expanded\?'':'is-collapsed'\}/, 'the minimized state must have a compact layout hook')
  assert.match(stylesSource, /\.event-rail\.is-collapsed/, 'the minimized timeline must use a compact map overlay')
})

test('timeline categories coordinate with their required map layers', () => {
  assert.match(appSource, /onCategoryChange\?\.\(value\)/, 'category changes must notify the atlas map')
  assert.match(appSource, /inscriptions:'inscriptions'/, 'the inscription category must enable its map layer')
  assert.match(appSource, /heritage:'heritageSites'/, 'the heritage timeline category must enable mapped sites')
  assert.match(appSource, /onCategoryChange=\{coordinateTimelineCategory\}/, 'the timeline rail must be connected to map-layer coordination')
  assert.match(appSource, /\.\.\.heritageTimelineStories/, 'dated mapped heritage candidates must feed the timeline')
  assert.match(appSource, /chooseInscription=item=>\{enableMapLayer\('inscriptions'\)/, 'opening an inscription must recover a disabled inscription layer')
  assert.match(appSource, /story\.storyKind==='research-candidate'\)\{enableMapLayer\('researchCandidates'\)/, 'opening a review candidate must recover its public map layer')
  assert.match(appSource, /if\(story\.coords\)setSelectedSearchPlace\(\{coords:story\.coords,reviewCandidateId:story\.id\}\)/, 'opening a review candidate must focus and highlight its mapped location')
})

test('external kingdom context is optional on the map and timeline', () => {
  assert.match(appSource, /const contextualExternalKingdoms=atlasData\.externalPolities\.filter\(polity=>polity\.date&&polity\.extent\)/, 'dated external polities must feed a contextual kingdom layer')
  assert.match(appSource, /externalKingdoms:false/, 'external kingdoms must be hidden by default')
  assert.match(appSource, /storyKind:'external-kingdom',storyCategory:'externalKingdoms'/, 'external kingdoms must appear as their own timeline story category')
  assert.match(appSource, /const localTimelineStories=timelineStories\.filter\(story=>story\.storyCategory!=='externalKingdoms'\)/, 'the local timeline must exclude external kingdoms')
  assert.match(appSource, /layers\.externalKingdoms\?timelineStories:localTimelineStories/, 'the timeline must hide external kingdom stories when the layer is off')
  assert.match(appSource, /layers\.externalKingdoms&&activeExternalKingdoms\.map/, 'the map must render external kingdom polygons only when enabled')
  assert.match(appSource, /externalKingdoms:'externalKingdoms'/, 'choosing the external kingdom category must enable the map layer')
  assert.match(stylesSource, /\.external-context-boundary/, 'external context outlines need a distinct visual style')
})

test('people and keyboard timeline traversal stay connected to map selection', () => {
  assert.match(appSource, /relations:atlasData\.politicalRelations\.filter/, 'people must inherit bilateral relation context')
  assert.match(appSource, /layers\.people&&activePeople\.map/, 'people with mapped context must be individually clickable on the atlas')
  assert.match(appSource, /people-map-toggle/, 'the people layer must be independently toggleable')
  assert.match(appSource, /events:t\.events,people:`\$\{t\.people\} · \$\{activePeople\.length\}`/, 'the people control must live with the other map-layer controls')
  assert.doesNotMatch(stylesSource, /\.people-map-toggle\{position:absolute/, 'the people control must not cover the map')
  assert.match(appSource, /ArrowLeft.*ArrowRight.*ArrowUp.*ArrowDown/, 'the atlas timeline must support keyboard traversal')
  assert.match(relationsSource, /closest\?\.\('\.relations-timeline'\)/, 'relations timeline keyboard handling must be scoped to its controls')
})

test('the public history graph includes cited non-royal and occupational people', () => {
  for (const id of ['person-onake-obavva','person-sangolli-rayanna','person-gurusiddappa-kittur','person-amatur-balappa','person-madivala-machayya','person-ambigara-chowdaiah']) {
    const person=communityPeople.find(record=>record.id===id)
    assert.ok(person,`${id} must remain in the community-people packet`)
    assert.ok(person.citations.length,`${id} must retain a direct source`)
    assert.equal(person.review.status,'needs-review',`${id} must remain visibly review-pending`)
    assert.ok(communityPeopleEvents.some(event=>event.peopleIds.includes(id)),`${id} must be connected to a dated map event`)
  }
  assert.match(appSource,/personRoleColors/, 'community roles need visually distinct map markers')
  assert.match(appSource,/personRoleLabel/, 'community roles need bilingual map labels')
})

test('the People Explorer exposes the complete linked research workflow', () => {
  assert.match(peopleSource, /epigraphiaRecordsForTargets/, 'people profiles must expose related epigraphical research pointers')
  assert.match(appSource,/const PeopleExplorer=lazy/, 'the public people page must remain code-split')
  assert.match(appSource,/\['people',locale==='kn'\?'ವ್ಯಕ್ತಿಗಳು':'People'\]/, 'people must remain visible in primary navigation')
  assert.match(peopleSource,/atlasData\.people\.map/, 'the directory must derive from the normalized people collection')
  for (const filter of ['role','polity','century','district','gender','review']) assert.match(peopleSource,new RegExp(`\\[${filter},set${filter[0].toUpperCase()+filter.slice(1)}\\]`),`${filter} filter must remain available`)
  for (const collection of ['events','works','culture','reigns','relations','inscriptions']) assert.match(peopleSource,new RegExp(`${collection}:`),`${collection} must remain linked to person profiles`)
  assert.match(peopleSource,/PeopleMapViewport/, 'the people map must synchronize with selection')
  assert.match(peopleSource,/ArrowLeft.*ArrowRight.*ArrowUp.*ArrowDown/, 'the people timeline must support keyboard traversal')
  assert.match(peopleSource,/searchParams\.set\('person'/, 'individual profiles must be shareable through the URL')
})

test('the Epigraphy Explorer exposes the P2 corpus review queue', () => {
  assert.match(explorerSource, /CorpusReviewQueue/, 'P2 inscription edition packets need a visible review queue')
  assert.match(explorerSource, /atlasData\.inscriptionEditions\.map/, 'the queue must derive from inscription edition packets')
  for (const gate of ['itemEdition','transcription','translation','photographs','authorityCoordinate']) {
    assert.match(explorerSource, new RegExp(gate), `${gate} must remain filterable or visible in the queue`)
  }
  assert.match(explorerSource, /EditionPacket/, 'opening a queue record must expose its edition packet detail')
  assert.match(explorerSource, /edition-locator-review/, 'edition packets must expose locator-review next actions')
  assert.match(explorerSource, /scriptPhaseById/, 'edition packet details must show linked script-evolution phases')
  assert.match(explorerSource, /corpusScope/, 'the corpus review queue must keep a dedicated sprint scope filter')
  assert.match(explorerSource, /script-support/, 'the corpus review queue must expose a script-support sprint')
  assert.match(explorerSource, /high-priority/, 'the corpus review queue must expose high-priority locator work')
  assert.match(explorerSource, /const scopedQueue=allQueue\.filter/, 'P2 queue gate counts must follow the active scope')
  assert.match(explorerSource, /<b>\{queue\.length\}<\/b>\{t\.reviewPacket\}/, 'P2 queue headline count must match the visible filtered queue')
  assert.match(explorerSource, /ArchiveTextCorpus/, 'the epigraphy page must expose Archive.org TXT corpus citations')
  assert.match(explorerSource, /atlasData\.epigraphiaArchiveTexts/, 'the Archive.org TXT corpus panel must derive from generated data')
  assert.match(explorerSource, /locatorCandidates/, 'Archive.org OCR locator hints must remain visible for reviewer triage')
  assert.match(explorerSource, /ItihasaDarshanaCorpus/, 'the epigraphy page must expose linked research-volume review leads')
  assert.match(explorerSource, /karnatakaParampareSources/, 'the epigraphy page must include Karnataka Parampare source leads')
  assert.match(explorerSource, /atlasLinks/, 'research volumes must surface atlas link groups')
  assert.match(explorerSource, /itihasa-locator-hint/, 'Karnataka Parampare locator hints must be visible in the research-volume drawer')
  assert.match(explorerSource, /epigraphy-command-center/, 'the epigraphy page should keep map and filters together as a command center')
  assert.match(explorerSource, /epigraphy-workbench/, 'the epigraphy page should organize queue, source corpora and records as one workbench')
  assert.match(explorerSource, /epigraphy-work-tabs/, 'the epigraphy page should expose records, review packets and sources as accessible tabs')
  assert.match(explorerSource, /epigraphy-source-library/, 'archive sources and inscription volumes should remain discoverable in one source library')
  assert.match(explorerSource, /epigraphy-corpus-drawer/, 'source corpus data must remain available in disclosure drawers')
  assert.match(explorerStylesSource, /\.corpus-review-queue/, 'the P2 queue needs dedicated layout styles')
})

test('the Evidence Workflow includes P2 inscription edition packet tasks', () => {
  assert.match(evidenceSource, /editionTasks=atlasData\.inscriptionEditions\.flatMap/, 'P2 inscription edition packets must feed the evidence board')
  for (const field of ['itemEdition','transcription','translation','photographs','authorityCoordinate']) {
    assert.match(evidenceSource, new RegExp(`${field}:\\{submissionType`), `${field} needs a task template`)
  }
  assert.match(evidenceSource, /taskPools=\{epigraphy:\[\.\.\.inscriptionTasks,\.\.\.editionTasks\],literature:literatureTasks/, 'P2 inscription edition tasks must remain included with existing evidence tasks')
})

test('the Evidence Workflow exposes P2 material evidence task streams', () => {
  for (const collection of ['coinRecords','manuscriptWitnesses','genealogicalRelations','boundaryEvidence','scriptEvolution']) {
    assert.match(evidenceSource, new RegExp(`atlasData\\.${collection}`), `${collection} must feed the evidence workflow`)
  }
  for (const domain of ['coinage','manuscripts','genealogy','boundaries','scripts','sourceLinks']) {
    assert.match(evidenceSource, new RegExp(`['"]${domain}['"]`), `${domain} must be filterable as a task domain`)
    assert.match(evidenceStylesSource, new RegExp(`\\.evidence-task\\.${domain}`), `${domain} tasks need a visible board accent`)
  }
  for (const field of ['catalogue','repositoryRecord','relationshipProof','sampleWitnesses','archiveLocator','articlePageReview']) {
    assert.match(evidenceSource, new RegExp(`${field}:\\{submissionType`), `${field} needs a task template`)
  }
  assert.match(evidenceSource, /source-map-comparison/, 'boundary source-map comparison needs a task template')
  assert.match(evidenceSource, /archiveLocatorTasks=atlasData\.epigraphiaArchiveTexts\.flatMap/, 'Epigraphia OCR locator hints must feed the evidence workflow')
  assert.match(evidenceSource, /sourceReviewVolumes=atlasData\.sources\.filter/, 'research-volume atlas links must feed the evidence workflow')
  assert.match(evidenceSource, /p2-karnataka-parampare-article-review/, 'Karnataka Parampare volumes must create source-link review tasks')
  assert.match(evidenceSource, /Locator hints:/, 'source-link tasks must include page and OCR locator hints when available')
  assert.match(evidenceSource, /sourceLinkStats=\[/, 'source-link review workload must have a visible summary')
  assert.match(evidenceSource, /className="source-link-panel"/, 'source-link review tasks must be surfaced before the board')
  assert.match(evidenceSource, /taskPools=\{epigraphy:\[\.\.\.inscriptionTasks,\.\.\.editionTasks\],literature:literatureTasks,coinage:coinTasks,manuscripts:manuscriptTasks,genealogy:genealogyTasks,boundaries:boundaryTasks,scripts:scriptTasks,sourceLinks:sourceLinkTasks\}/, 'all P2 material streams must be included in the board task pool')
  assert.match(evidenceSource, /const domainSummaries=taskDomains\.map/, 'the workflow must expose a readiness summary for each task domain')
  assert.match(evidenceSource, /const focusDomain=value=>/, 'domain readiness cards must jump into the matching board filter')
  assert.match(evidenceSource, /className="evidence-domain-overview"/, 'domain readiness must be visible before the review board')
  assert.match(evidenceStylesSource, /\.evidence-domain-overview/, 'domain readiness needs dedicated layout styles')
  assert.match(evidenceStylesSource, /\.evidence-domain-card\.coinage/, 'material streams need visible readiness accents')
  assert.match(evidenceStylesSource, /\.source-link-panel/, 'source-link review needs a visible summary panel')
})

test('P2/P3 evidence maturity exposes publication, coin and boundary readiness', () => {
  assert.match(evidenceSource, /const maturityStreams=\[/, 'P2/P3 maturity must be computed from evidence streams')
  assert.match(evidenceSource, /publicationReadyPackets/, 'publication-ready packets must be counted separately from discovery leads')
  assert.match(evidenceSource, /className="evidence-maturity-panel"/, 'the workflow must expose a maturity panel before the board')
  assert.match(evidenceSource, /className="coin-evidence-panel"/, 'coin evidence maturity must be visible')
  assert.match(evidenceSource, /className="boundary-evidence-panel"/, 'boundary evidence maturity must be visible')
  assert.match(evidenceStylesSource, /\.coin-evidence-panel/, 'coin maturity needs dedicated layout styles')
  assert.match(evidenceStylesSource, /\.boundary-evidence-panel/, 'boundary maturity needs dedicated layout styles')
})

test('Evidence Workflow exposes P3 reviewer notes and status history', () => {
  assert.match(evidenceSource, /reviewer:assignments\[task\.id\]\?\.reviewer/, 'tasks must hydrate independent reviewer assignments')
  assert.match(evidenceSource, /reviewNote:assignments\[task\.id\]\?\.reviewNote/, 'tasks must hydrate reviewer notes')
  assert.match(evidenceSource, /history:assignments\[task\.id\]\?\.history/, 'tasks must hydrate assignment status history')
  assert.match(evidenceSource, /const reviewerDashboard=\[\.\.\.tasks\.reduce/, 'reviewer operations must summarize assignments across the board')
  assert.match(evidenceSource, /const readyForPromotionQueue=p1PromotionCandidates\.map/, 'reviewed P1 candidates need a ready-for-promotion queue')
  assert.match(evidenceSource, /className="reviewer-ops-panel"/, 'reviewer operations must be visible before the board')
  assert.match(evidenceSource, /focusPromotionPacket\(item\.candidate\)/, 'promotion queue cards must narrow the task board')
  assert.match(evidenceSource, /t\.reviewer/, 'the board must expose a reviewer field')
  assert.match(evidenceSource, /className="evidence-review-note"/, 'the board must expose a review-note field')
  assert.match(evidenceSource, /className="evidence-history"/, 'the board must show saved status history')
  assert.match(evidenceStylesSource, /\.reviewer-ops-panel/, 'reviewer operations need dedicated compact workflow styles')
  assert.match(evidenceStylesSource, /\.evidence-history/, 'history needs dedicated compact card styling')
})

test('freedom fighters remain discoverable by cited district associations', () => {
  assert.match(peopleSource,/focus==='freedom'/, 'people must expose a dedicated freedom-fighter view')
  assert.match(peopleSource,/person\.districtIds\.includes\(district\)/, 'district filtering must include every researched activity district, not only the map anchor')
  assert.match(peopleSource,/people-district-coverage/, 'the starter district coverage must remain visible and selectable')
  assert.match(peopleSource,/freedomResearchCount/, 'the people view must disclose the freedom-movement corpus size')
  assert.match(peopleSource,/This is not a final count of verified, distinct people/, 'the corpus count must not imply that research leads are verified unique people')
  for (const id of ['kittur-chennamma','sangolli-rayanna','umabai-kundapur','kamaladevi-chattopadhyay','hardekar-manjappa']) assert.match(communityPeopleSource,new RegExp(`person\\('${id}'`),`${id} must remain in the starter set`)
  assert.match(communityPeopleSource,/districtAssociations/, 'freedom-fighter district links must remain explicit research data')
  assert.match(communityPeopleSource,/src-amrit-umabai-kundapur/, 'new district records must retain government biographical citations')
})

test('freedom movement has a dedicated map, timeline and evidence handoff', () => {
  assert.match(appSource,/const FreedomMovementExplorer=lazy/, 'the freedom explorer must remain code-split')
  assert.match(appSource,/\['freedom',locale==='kn'\?'ಸ್ವಾತಂತ್ರ್ಯ ಚಳವಳಿ':'Freedom movement'\]/, 'freedom movement must be visible in primary navigation')
  assert.match(freedomSource,/researchInput\?\.sourceCollection==='martyrCandidates'/, 'the page must reuse permanent event projections')
  assert.match(freedomSource,/className="freedom-map/, 'the page must expose a dedicated map')
  assert.match(freedomSource,/className="freedom-list"/, 'the page must expose a chronological records list')
  assert.match(freedomSource,/contributeType','martyrCandidate'/, 'review leads must hand off to the moderated contribution workflow')
  assert.match(freedomSource,/location.*district\/city-centre|district\/city-centre leads/, 'provisional map locations must be explained')
  assert.match(freedomSource,/initialParams\.get\('freedomDistrict'\)/, 'district-level freedom views must be shareable')
  assert.match(peopleSource,/href="#freedom"/, 'the People Explorer must link its historical connections to the dedicated page')
  assert.match(districtHistorySource,/<FreedomMovementExplorer embedded/, 'district history must embed the full freedom-movement explorer so people stay inside District Atlas')
  assert.match(freedomSource,/embedded\?'#district-history':'#freedom'/, 'the embedded explorer must keep the address on District Atlas')
  assert.match(freedomSource,/freedomPeopleCount/, 'the freedom explorer must disclose the size of its wider people research corpus')
  assert.match(freedomSource,/t\.people/, 'the people count must have a visible bilingual label')
  assert.match(freedomStylesSource,/\.app-shell main\.freedom-page\{display:block;height:auto/, 'the explorer must not inherit the atlas fixed three-column main layout')
})

test('selected timeline stories retain readable text contrast', () => {
  assert.match(stylesSource,/\.event-track button\.selected\{background:#eef2ff;color:var\(--sanchaya-ink\);border-color:var\(--sanchaya-blue\)\}/, 'selected timeline cards need a light, high-contrast surface')
  assert.match(stylesSource,/\.event-track button\.selected span,\.event-track button\.selected strong\{color:var\(--sanchaya-ink\)\}/, 'selected timeline titles must not inherit unreadable white text')
  assert.match(stylesSource,/\.event-track button\.selected em\{color:var\(--sanchaya-blue\)\}/, 'selected timeline metadata must remain legible')
})

test('the static release is installable and keeps map context available offline', () => {
  assert.match(indexSource, /serviceWorker\.register/, 'production builds must register the offline service worker')
  assert.match(indexSource, /VITE_BUILD_SHA/, 'each deployment must version the service-worker URL with its commit SHA')
  assert.match(serviceWorkerSource, /karnataka-districts\.geojson/, 'district boundaries must be cached with the app shell')
  assert.match(serviceWorkerSource, /tile\.openstreetmap\.org/, 'visited map tiles must be cached for offline reuse')
  assert.match(serviceWorkerSource, /cache:request\.mode === 'navigate' \? 'reload' : 'no-cache'/, 'online navigation must bypass a stale HTTP shell cache')
  assert.match(serviceWorkerSource, /caches\.match\('\.\/index\.html'\)/, 'offline navigation must fall back to the cached app shell')
  assert.match(serviceWorkerSource, /const copy = response\.clone\(\)[\s\S]*await caches\.open/, 'responses must be cloned before asynchronous cache access')
  assert.doesNotMatch(serviceWorkerSource, /caches\.open\([^\n]+\.then\([^\n]+response\.clone\(\)/, 'response cloning must not be deferred until after the body may be consumed')
  assert.match(serverSource, /connect-src 'self' https:\/\/tile\.openstreetmap\.org/, 'the live CSP must allow service-worker tile requests')
})

test('map and timeline safety guards remain wired into the public app', () => {
  assert.match(appSource, /mapZoomForPositions/, 'candidate selections must use bounded map focus')
  assert.match(appSource, /routePositions\.length>0/, 'empty routes must not render map polylines')
  assert.match(appSource, /record\.externalLinks/, 'optional external links are still surfaced in record evidence')
  assert.match(appSource, /function MapResizeOnMode/, 'map-only mode must ask Leaflet to redraw after the full-screen layout change')
  assert.match(appSource, /<MapResizeOnMode active=\{mapOnlyMode\}\/>/, 'the atlas map must wire the resize guard to the map-only toggle')
  assert.match(appSource, /className="map-only-style-toggle"/, 'map-only mode must be merged into the map style control')
  assert.doesNotMatch(appSource, /<button className="map-only-toggle"/, 'map-only mode must not use a separate floating button')
  assert.match(stylesSource, /\.map-only-atlas\{position:fixed;inset:0/, 'map-only mode must occupy the viewport instead of scrolling below the page chrome')
  assert.match(stylesSource, /\.map-only-atlas>header,\.map-only-atlas>\.portal-nav,\.map-only-atlas>footer\{display:none\}/, 'map-only mode must hide all surrounding page chrome')
  assert.match(stylesSource, /\.map-only-style-toggle/, 'the merged map-only control needs dedicated button styling')
  assert.match(stylesSource, /\.atlas-map-only-main \.map-theme-control\{top:14px;left:14px;right:auto;z-index:860/, 'map-only map style and exit controls must share one top-left cluster')
  assert.match(appSource, /className="map-layer-suboption"/, 'review controls must be nested inside the map layer list')
  assert.doesNotMatch(appSource, /public-map-notice/, 'review controls must not use a separate floating map overlay')
  assert.match(stylesSource, /\.map-layer-suboption/, 'nested review controls need compact map-layer styling')
  assert.match(stylesSource, /\.atlas-map-only-main \.map-only-controls\{top:58px;left:14px;z-index:850/, 'map-only layer controls must sit below the exit button')
  assert.match(stylesSource, /\.atlas-map-only-main \.map-only-controls\{top:100px;left:10px;width:min\(300px,calc\(100vw - 20px\)\)/, 'mobile map-only layer controls must stack below the top overlay buttons')
  assert.match(stylesSource, /\.atlas-map-only-main \.event-rail\{left:16px;right:16px;bottom:126px/, 'map-only timeline story rail must clear the slider panel')
  const labelSource = appSource.slice(appSource.indexOf('function LocalizedMapLabels'), appSource.indexOf('function GlobalSearch'))
  assert.doesNotMatch(labelSource, /<Tooltip permanent/, 'city and district labels must not remain permanently over map candidates')
})

test('public map exposes review-pending information across mapped categories', () => {
  assert.match(appSource, /const publicReviewCandidates=\[/, 'the public review layer must aggregate mapped research records')
  for (const collection of ['mappedResearchCandidates','districtHistoryStories','heritageCandidates','culturalRecords','primaryAtlasEvents']) {
    assert.match(appSource, new RegExp(`\\.\\.\\.${collection}`), `${collection} must feed the public review layer`)
  }
  assert.match(appSource, /showAllReviewCandidates,setShowAllReviewCandidates\]=useState\(false\)/, 'pending information must start timeline-filtered instead of flooding the opening map')
  assert.match(appSource, /checked=\{showAllReviewCandidates\}/, 'the complete public review layer must remain available through an explicit control')
  assert.match(appSource, /href="#contribute"/, 'review candidates must link to the contribution workflow')
  assert.match(appSource, /pending:true/, 'review candidates must retain a visibly pending marker style')
  assert.match(appSource, /mobile-overlay-toggle/, 'dense map overlays must expose compact mobile toggles')
  assert.match(appSource, /aria-expanded=\{mapLegendOpen\}/, 'the mobile map legend must expose its open state')
  assert.match(appSource, /showMapLegend/, 'the atlas map legend must provide a visible restore control when minimized')
  assert.match(appSource, /minimizeMapLegend/, 'the atlas map legend must provide a visible minimize control')
  assert.match(appSource, /mapLegendOpen&&renderObjectIconKey\(\)/, 'the complete map icon key must live in the collapsible map legend')
  assert.doesNotMatch(appSource, /renderReviewLayerNote=.*sidebar-object-icon-key/, 'the map icon key must not be buried inside the scrollable map-layer list')
  assert.match(stylesSource, /\.map-object-icon-key-title\{grid-column:1\/-1/, 'the external icon key must retain a distinct bilingual heading')
  assert.match(stylesSource, /\.map-legend\.is-minimized \.map-legend-content\{display:none\}/, 'the minimized atlas legend must hide only the legend panel content')
  assert.match(appSource, /renderMapLayerControl/, 'review options must share the same layer-control path on the sidebar and map-only drawer')
})

test('Atlas v0.23 exposes a focused seven-record promotion sprint without bypassing review', () => {
  assert.match(evidenceSource,/const p1PromotionCandidates=candidates\.filter/, 'the promotion sprint must derive records from the durable evidence candidates')
  assert.match(evidenceSource,/review\.requiredEvidence\.map/, 'every promotion card must show the complete seven-gate checklist')
  assert.match(evidenceSource,/review\.blockingEvidence\.length/, 'the card must report the current blocking-task count')
  assert.match(evidenceSource,/focusPromotionPacket/, 'researchers must be able to narrow the permanent task board to one promotion packet')
  assert.doesNotMatch(evidenceSource,/status=['"]promoted['"]/, 'the workflow UI must not promote a record merely by completing an assignment')
})

test('the first atlas view starts at the earliest story and reveals objects progressively', () => {
  assert.match(appSource,/initialShareState\.year\?\?firstTimelineStory\?\.year\?\?MIN_YEAR/, 'a shared year may override the earliest mapped-story opening state')
  assert.match(appSource,/reviewCandidateId:firstTimelineStory\.id,overview:true/, 'the earliest mapped record must be selected without abandoning the Karnataka overview')
  assert.match(appSource,/selected,setSelected\]=useState\(null\)/, 'the opening map must not preselect a later kingdom')
  assert.match(appSource,/showAllInscriptions,setShowAllInscriptions\]=useState\(false\)/, 'the opening map must timeline-filter inscriptions')
  assert.doesNotMatch(appSource,/const isCultureActive=\(item,year\)=>item\.timelineIndependent/, 'timeline-independent research layers must not flood the initial map')
})

test('Bengaluru epigraphy access hydrates from the live session without a public restriction banner', () => {
  assert.match(appSource, /fetch\(`\$\{import\.meta\.env\.VITE_COMMUNITY_API_URL\|\|''\}\/api\/auth\/me`/, 'the app must restore a live session after refresh')
  assert.match(appSource, /isCommunityMember=\{Boolean\(communityUser\)\}/, 'the authenticated parent state must reach the epigraphy explorer')
  assert.match(appSource, /onLogout=\{handleLoggedOut\}/, 'logout must revoke the parent epigraphy access state')
  assert.match(explorerSource, /import\('\.\/data\/bengaluru-kml\.js'\)/, 'the authenticated explorer must load the supplied Bengaluru KML candidate set')
  assert.match(explorerSource, /bengaluruAllowed&&placeFocus\.startsWith\('bengaluru'\)/, 'Bengaluru candidates must remain scoped to the authenticated city views')
  assert.doesNotMatch(explorerSource, /\{t\.bengaluruLoginRequired\}/, 'the public explorer must not disclose a login-only Bengaluru collection')
  assert.doesNotMatch(explorerSource, /city-access-gate/, 'the public explorer must not render a Bengaluru access gate')
})

test('Bengaluru explorer keeps the full KML inventory available without rendering every card at once', () => {
  assert.match(explorerSource, /visibleCount/, 'the explorer must cap the initial card batch')
  assert.match(explorerSource, /displayedRecords=filtered\.slice\(0,visibleCount\)/, 'cards must render from the visible slice')
  assert.match(explorerSource, /IntersectionObserver/, 'the explorer must load another batch as the list approaches the viewport')
  assert.match(explorerSource, /Load more records|ಇನ್ನಷ್ಟು ದಾಖಲೆಗಳನ್ನು ತೋರಿಸಿ/, 'a keyboard-accessible load-more fallback must remain available')
  assert.match(explorerSource, /classificationOptions/, 'Bengaluru classification filters must remain discoverable')
  assert.ok(bengaluruKmlCandidates.length > 1000, 'the full supplied KML inventory must remain bundled for the authenticated explorer')
  for (const candidate of bengaluruKmlCandidates.slice(0, 10)) {
    assert.match(candidate.id, /^bengaluru-kml-/)
    assert.ok(Number.isFinite(candidate.coordinates?.latitude) && Number.isFinite(candidate.coordinates?.longitude), `${candidate.id} must retain coordinates`)
    assert.equal(candidate.review?.status, 'needs-review', `${candidate.id} must remain a research candidate`)
    assert.ok(candidate.citations?.length, `${candidate.id} must retain its KML source locator`)
  }
})

test('relations explorer includes first-class bilateral political records and battle locations', () => {
  assert.match(relationsSource, /epigraphiaRecordsForTargets/, 'relations must expose review-gated epigraphical pointers for the selected record')
  assert.match(relationsSource, /archiveLeadNote/, 'relations must explain that OCR pointers are not verified evidence')
  assert.match(relationsSource, /atlasData\.politicalRelations/, 'the relations page must consume the bilateral relation collection')
  assert.match(relationsSource, /politicalRelationRecords/, 'bilateral records must be normalized for filters and the map')
  assert.match(relationsSource, /battleLocations/, 'battle locations must be retained in map positions')
})

test('relations map separates polity identity, relationship type and review status', () => {
  assert.match(relationsSource,/const routeColorFor=item=>primaryPolityId\(item\)\?colorForPolity/, 'route colour must identify the participating polity')
  assert.match(relationsSource,/const relationDashes=\{trade:/, 'relationship types must use stable, distinct route patterns')
  assert.match(relationsSource,/color:routeColorFor\(item\)[\s\S]*dashArray:relationDashes\[item\.category\]/, 'pending review must not replace the route identity colour')
  assert.match(relationsSource,/relations-polity-legend/, 'the map legend must explain polity colours')
  assert.match(relationsSource,/relations-type-legend/, 'the map legend must explain relationship styles')
})

test('relations explorer exposes genealogy and feudatory network edges', () => {
  assert.match(relationsSource, /atlasData\.genealogicalRelations\.map/, 'genealogy assertions must feed the network panel')
  assert.match(relationsSource, /atlasData\.feudatoryRelations\.map/, 'samanta and feudatory links must feed the network panel')
  assert.match(relationsSource, /function GenealogyNetwork/, 'relations must include a network UI component')
  assert.match(relationsSource, /evidenceLevel==='derived'/, 'derived genealogy edges must be visibly distinguished from source-backed edges')
  assert.match(relationsSource, /<GenealogyNetwork locale=\{locale\} t=\{t\}\/>/, 'the network panel must render on the relations page')
  assert.match(relationsSource, /relations-network-mini/, 'the network panel must include a graph visualization')
  assert.match(relationsSource, /positions\[node\.id\]/, 'network nodes must be positioned visually instead of only listed')
  assert.match(relationsStylesSource, /\.relations-network-panel/, 'the network panel needs dedicated layout styles')
  assert.match(relationsStylesSource, /\.relations-network-mini/, 'the network graph needs dedicated visual styles')
})

test('relations layout keeps the map and timeline usable on narrow screens', () => {
  assert.match(relationsSource,/className="relations-timeline"/, 'relations needs an in-map timeline for direct traversal')
  assert.match(relationsSource,/const \[panel,setPanel\]=useState\('matrix'\)/, 'the relation research panels must use a compact tabbed view')
  assert.match(relationsStylesSource,/relations-extra\[data-panel="matrix"\]/, 'only the active relation research tab should be visible')
  assert.match(relationsStylesSource,/relations-filters \.map-theme-control\{position:static/, 'the historical map control must remain visible inside the filters')
  assert.match(relationsSource,/timelineStories=filtered\.slice\(\)\.sort/, 'the in-map timeline must follow the active filtered relation set')
  assert.match(relationsStylesSource,/\.relations-map\{height:68svh;min-height:480px\}/, 'mobile relations maps need enough height for map exploration')
  assert.match(relationsStylesSource,/\.relations-timeline\{position:absolute/, 'the timeline must stay attached to the map instead of pushing the matrix below the page')
  assert.match(relationsSource,/--timeline-color':colors\[item\.category\]/, 'timeline cards must carry the relationship colour')
  assert.match(relationsStylesSource,/\.relations-timeline button\{position:relative;border-top:3px solid var\(--timeline-color/, 'timeline cards must expose their relationship colour')
  assert.match(relationsStylesSource,/grid-template-columns:minmax\(230px,250px\) minmax\(560px,1fr\) minmax\(250px,280px\)/, 'wide layouts should reserve more space for the map')
  assert.match(relationsStylesSource,/\.relations-filters\{display:block;grid-column:2;grid-row:1/, 'wide layouts should keep filters in a stable side rail')
  assert.match(relationsStylesSource,/\.relations-list\{display:grid;grid-column:auto;grid-row:auto/, 'wide layouts should keep the relation list visible inside the side rail')
  assert.match(relationsStylesSource,/\.relations-map \.relations-legend\{top:12px;bottom:auto/, 'the map key must stay clear of the bottom timeline')
  assert.match(relationsSource,/const visibleRelations=isolateSelection&&selected\?\[selected\]:filtered/, 'selecting a relation must isolate its map paths')
  assert.match(relationsSource,/className="relations-clear-selection"/, 'the map needs a clear-selection control to restore all paths')
  assert.match(relationsStylesSource,/\.relations-clear-selection\{position:absolute;z-index:1200;left:52px/, 'clear selection must sit beside the Leaflet zoom controls')
  assert.match(relationsStylesSource,/\.relations-map \.map-theme-control\{top:54px;left:52px\}/, 'mobile map controls must stack instead of overlap')
  assert.match(relationsStylesSource,/\.relations-filters \.relations-clear-selection\{position:static/, 'clear selection should live below the filter controls')
  assert.match(relationsStylesSource,/\.relations-filters \.map-theme-control\{position:static/, 'relations map style control should live outside the map')
})

test('guided tours cover public pages and the private admin workspace', () => {
  assert.match(appSource, /<GuidedTour tourKey=\{view\}/, 'public routes must render the reusable tour')
  assert.match(appSource, /view==='atlas'&&<a className="contact-chat-launcher" href="#contact"/, 'the atlas home view must offer a direct contact launcher')
  assert.match(tourStylesSource, /\.guided-tour-launcher \{[\s\S]*?left: 18px;/, 'the guide launcher must stay left of the right-aligned contact control')
  for (const route of ['atlas', 'relations', 'literature', 'epigraphy', 'districts', 'district-history', 'inscriptions', 'evidence', 'research', 'community', 'profile', 'about']) {
    const key = route.includes('-') ? `['"]${route}['"]` : route
    assert.match(appSource, new RegExp(`${key}:\\[`), `${route} must have page-specific tour steps`)
  }
  assert.match(adminSource, /<GuidedTour tourKey="admin"/, 'admin must have its own workflow tour')
  assert.match(tourSource, /role="dialog"/, 'tour instructions must be exposed as a dialog')
  assert.match(tourSource, /aria-modal="false"/, 'tour guidance must not present itself as a blocking modal')
  assert.match(tourSource, /karnataka-atlas-tour:welcome-v1/, 'the automatic tour offer must be shared across the whole application')
  assert.doesNotMatch(tourSource, /scrollIntoView/, 'the tour must not move the page away from what the user is exploring')
  assert.doesNotMatch(tourSource, /guided-tour-backdrop/, 'the tour must not dim or block the application')
  assert.match(tourSource, /ArrowRight|ArrowLeft|Escape/, 'tour must support keyboard navigation')
})

test('admin Kannada search controls keep readable contrast', () => {
  assert.match(adminSource, /search:'ಎಲ್ಲ ಕ್ಷೇತ್ರಗಳಲ್ಲಿ ಹುಡುಕಿ'/, 'admin search label must exist in Kannada')
  assert.match(adminSource, /searchPlaceholder:'ಹೆಸರು, ID, ಸ್ಥಿತಿ…'/, 'admin search placeholder must exist in Kannada')
  assert.match(stylesSource, /\.admin-shell \.search\{color:var\(--sanchaya-ink\)\}/, 'admin search label must use dark readable text')
  assert.match(stylesSource, /\.admin-shell \.search input[\s\S]*color:var\(--sanchaya-ink\)/, 'admin search input text must use dark readable text')
  assert.match(stylesSource, /\.admin-shell \.search input::placeholder[\s\S]*opacity:1/, 'admin search placeholder must remain visible')
  for (const collection of ['epigraphiaArchiveTexts','karnatakaArchaeologyTexts','feudatoryRelations','genealogicalRelations','administrativeDivisions','boundaryEvidence','coinRecords','manuscriptWitnesses','inscriptionEditions','scriptEvolution','openDatasetCatalogue']) {
    assert.match(adminSource,new RegExp(`${collection}:'[^']+'`),`${collection} must have a visible Kannada menu label`)
  }
  assert.match(adminSource,/translations\[key\] \|\| collectionLabels\[key\] \|\| key/,'new collection menu items must never render a blank label')
})

test('admin separates overview, editing, translation and discovery workspaces', () => {
  for (const tab of ['overview','data','translation','discovery','stats']) assert.match(adminSource,new RegExp(`${tab}:'[^']+'`),`${tab} must have a bilingual Admin tab label`)
  assert.match(adminSource,/className="admin-workspace-tabs"/, 'Admin must expose a compact workspace tab bar')
  // The coverage statistics used to sit on the Overview and made it slow to open; they now have their own, last tab (test/admin-load.test.js).
  assert.match(adminSource,/workspaceTab==='stats'&&dataReady&&<section className="admin-progress"/, 'statistics belong to their own tab, after the others')
  assert.match(adminSource,/workspaceTab==='data'&&<main className="admin-main"/, 'record editing belongs to the Dataset editor tab')
  assert.match(adminSource,/workspaceTab==='translation'&&dataReady&&<section className="admin-translation-glossary"/, 'translation queues belong to their own tab')
  assert.match(adminSource,/workspaceTab==='discovery'&&<div className="admin-workspace-panel"/, 'research discovery belongs to its own tab')
  assert.match(stylesSource,/\.admin-workspace-tabs\{/, 'Admin workspace tabs need responsive visual styling')
})

test('a redeploy never leaves older tabs failing with an HTML response for a missing script chunk', async () => {
  const mainSource = await readFile(new URL('../src/main.jsx', import.meta.url), 'utf8')
  const workerSource = await readFile(new URL('../public/sw.js', import.meta.url), 'utf8')
  assert.match(serverSource, /app\.use\('\/assets'.*status\(404\)/s, 'a missing hashed asset must return 404, not the SPA index.html')
  assert.match(serverSource, /immutable:true,maxAge:'1y'/, 'hashed build assets must be cached as immutable')
  assert.match(serverSource, /\(sw\\\.js\|index\\\.html\).*no-cache/s, 'the service worker and index.html must always revalidate')
  assert.match(mainSource, /vite:preloadError/, 'a failed chunk preload must trigger a one-time reload onto the new build')
  assert.match(mainSource, /chunk-reload-at/, 'the chunk reload must be rate-limited so it cannot loop')
  assert.match(mainSource, /searchParams\.set\('_r'/, 'the recovery reload must bypass a CDN-cached copy of the old page')
  const viteConfig = await readFile(new URL('../vite.config.js', import.meta.url), 'utf8')
  assert.match(viteConfig, /data-cfasync="false"/, 'built scripts must opt out of Cloudflare Rocket Loader')
  assert.match(workerSource, /text\/html/, 'the service worker must not cache an HTML page as a script or style response')
})
