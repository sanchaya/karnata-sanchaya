import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { divIcon } from 'leaflet'
import { CircleMarker, GeoJSON, MapContainer, Marker, Polygon, Polyline, Popup, TileLayer, Tooltip, useMap } from 'react-leaflet'
import { ATLAS_RELEASE_VERSION, atlasData } from './data/atlas'
import { patrikaMapSites } from './data/patrika-sanchaya.generated.js'
import { getInitialLocale, messages, setStoredLocale } from './i18n'
import SourceLink from './SourceLink'
import ProvenanceBadge from './ProvenanceBadge'
import { buildSourceTiers, recordAuthorityCited } from './data/source-provenance'
import GuidedTour from './GuidedTour'
import { seoPages, pageTitle } from './seo-pages'
import WhatsNew, { useWhatsNew } from './WhatsNew'
import { sendPing } from './visit-ping'
import { safeStorage } from './safe-storage'
import { JoinBanner } from './JoinPrompt'
import Berunda from './Berunda'
import DynastyAreasLayer, { DynastyAreasLegend } from './DynastyAreasLayer'
import TradingPostsLayer, { TradingPostsLegend } from './TradingPostsLayer'
import PolityBaseLayer, { PolityBaseLegend } from './PolityBaseLayer'
import TradeRoutesLayer, { TradeRoutesLegend } from './TradeRoutesLayer'
import HistoricalMapLayer, { HistoricalMapLegend } from './HistoricalMapLayer'
import { isIndiaPoint, isKarnatakaPoint, mapViewForScope, mapZoomForPoint, mapZoomForPositions, regionalPoints } from './map-focus'
import { createShareUrlWriter, readAtlasUrlState } from './share-state'
import { timelineCameraAction, stepTimelineYear, timelineOwnsKey } from './timeline-map-interaction'
import { inscriptionsForMap } from './map-record-visibility'
import { eventsForPrimaryAtlas, inscriptionsForPrimaryAtlas } from './timeline-record-visibility'
import { compactTimelineStories } from './timeline-story-utils'
import { isTempleRecord, objectIcon, objectKindFor, timelineCategoryForCulture } from './object-icons'
import ContributeActions from './ContributeActions'
import RecordInspector from './RecordInspector'
import { canonicalDistrictId, canonicalDistrictName } from './data/district-normalization'
import { calculateDatasetDepth } from './data/dataset-depth'
import { buildSearchText, matchesSearch } from './search-normalization'
import IndiaBoundary from './IndiaBoundary'

const Admin=import.meta.env.VITE_STATIC_DATASET==='true'?null:lazy(()=>import('./Admin'))
const Community=lazy(()=>import('./Community'))
const LiteratureEpigraphyExplorer=lazy(()=>import('./LiteratureEpigraphyExplorer'))
import TimeRuler from './TimeRuler'
import { timeEras } from './time-eras'
const GlobalRelationsExplorer=lazy(()=>import('./GlobalRelationsExplorer'))
const ResourcesCollaborations=lazy(()=>import('./ResourcesCollaborations'))
const EvidenceWorkflow=lazy(()=>import('./EvidenceWorkflow'))
const DistrictHistoryExplorer=lazy(()=>import('./DistrictHistoryExplorer'))
const PeopleExplorer=lazy(()=>import('./PeopleExplorer'))
const FreedomMovementExplorer=lazy(()=>import('./FreedomMovementExplorer'))
const About=lazy(()=>import('./About'))
const Donate=lazy(()=>import('./Donate'))
const Contact=lazy(()=>import('./Contact'))
const TrailExplorer=lazy(()=>import('./TrailExplorer'))
const CommunityResearchTasks=lazy(()=>import('./CommunityResearchTasks'))
const CoinExplorer=lazy(()=>import('./CoinExplorer'))
const DynastyMapPage=lazy(()=>import('./DynastyMapPage'))
const WhoRuledPage=lazy(()=>import('./WhoRuledPage'))
const KarnatakaHistoryPage=lazy(()=>import('./KarnatakaHistoryPage'))
const ScriptEvolutionExplorer=lazy(()=>import('./ScriptEvolutionExplorer'))
const FontShowcase=lazy(()=>import('./FontShowcase'))
const RecreationPage=lazy(()=>import('./RecreationPage'))
const ArtsPage=lazy(()=>import('./ArtsPage'))
const AuthorsPage=lazy(()=>import('./AuthorsPage'))
const ClimatePage=lazy(()=>import('./ClimatePage'))
const EducationPage=lazy(()=>import('./EducationPage'))
const GlobePage=lazy(()=>import('./GlobePage'))
const FoodCulturePage=lazy(()=>import('./FoodCulturePage'))
const IndiaResearchExplorer=lazy(()=>import('./IndiaResearchExplorer'))
const GeographyNatureExplorer=lazy(()=>import('./GeographyNatureExplorer'))
const SpeciesExplorer=lazy(()=>import('./SpeciesExplorer'))
const MigrationExplorer=lazy(()=>import('./MigrationExplorer'))
const PressExplorer=lazy(()=>import('./PressExplorer'))
const DataWanted=lazy(()=>import('./DataWanted'))
const Licences=lazy(()=>import('./Licences'))
const AataPaata=lazy(()=>import('./AataPaata'))
const ExamCoach=lazy(()=>import('./ExamCoach'))
const TradingPostsPage=lazy(()=>import('./TradingPostsPage'))
const YearSheetPage=lazy(()=>import('./YearSheetPage'))
const HistoricalMapsPage=lazy(()=>import('./HistoricalMapsPage'))
const PortalFallback=()=> <main className="portal-page" aria-busy="true"><p>…</p></main>
const AdminAccessGate=({locale,staticBuild,user})=>{
  const isKannada=locale==='kn'
  const administrator=user?.roles?.includes('administrator')
  const title=staticBuild?(isKannada?'ಸ್ಥಿರ ತಾಣದಲ್ಲಿ ನಿರ್ವಾಹಕ ಪ್ರವೇಶ ಲಭ್ಯವಿಲ್ಲ':'Admin is unavailable on the static site'):(isKannada?'ನಿರ್ವಾಹಕ ಪ್ರವೇಶ ಅಗತ್ಯ':'Administrator access required')
  const body=staticBuild
    ?(isKannada?'ಸುರಕ್ಷತೆಗಾಗಿ GitHub Pages ಆವೃತ್ತಿಯಲ್ಲಿ ನಿರ್ವಾಹಕ ಕಾರ್ಯಕ್ಷೇತ್ರ ಮತ್ತು ಖಾಸಗಿ ಬೆಂಗಳೂರು ದಾಖಲೆಗಳನ್ನು ಸೇರಿಸಲಾಗಿಲ್ಲ. ಲೈವ್ ತಾಣದಲ್ಲಿ ನಿರ್ವಾಹಕ ಖಾತೆಯಿಂದ ಲಾಗಿನ್ ಮಾಡಿ.':'For security, the GitHub Pages build excludes the Admin workspace and private Bengaluru records. Sign in with an administrator account on the live site.')
    :administrator
      ?''
      :(user?(isKannada?'ಈ ಖಾತೆಗೆ ನಿರ್ವಾಹಕ ಪಾತ್ರವಿಲ್ಲ.':'This account does not have the administrator role.'):(isKannada?'ಮುಂದುವರಿಯಲು ಲೈವ್ ತಾಣದಲ್ಲಿ ನಿಮ್ಮ ನಿರ್ವಾಹಕ ಖಾತೆ ಮತ್ತು ಗುಪ್ತಪದದಿಂದ ಲಾಗಿನ್ ಮಾಡಿ.':'Sign in on the live site with your administrator account and password to continue.'))
  return <main className="portal-page admin-access-gate"><section><p className="eyebrow">Admin</p><h2>{title}</h2><p>{body}</p><a className="admin-cta" href={staticBuild?'#atlas':'#contribute'}>{staticBuild?(isKannada?'ಸಾರ್ವಜನಿಕ ಭೂಪಟಕ್ಕೆ ಹಿಂತಿರುಗಿ':'Return to public atlas'):(isKannada?'ಲಾಗಿನ್ ಪುಟ ತೆರೆಯಿರಿ':'Open sign-in')}</a></section></main>
}
const socialLinks=[
  ['YouTube',import.meta.env.VITE_SOCIAL_YOUTUBE_URL],
  ['Instagram',import.meta.env.VITE_SOCIAL_INSTAGRAM_URL],
  ['Facebook',import.meta.env.VITE_SOCIAL_FACEBOOK_URL],
  ['X',import.meta.env.VITE_SOCIAL_X_URL],
  ['LinkedIn',import.meta.env.VITE_SOCIAL_LINKEDIN_URL],
].filter(([,url])=>url)

function PwaControls({locale,t}){
  const [installPrompt,setInstallPrompt]=useState(null)
  const [offline,setOffline]=useState(()=>typeof navigator!=='undefined'&&!navigator.onLine)
  const [offlineReady,setOfflineReady]=useState(false)
  useEffect(()=>{
    const onBeforeInstall=event=>{event.preventDefault();setInstallPrompt(event)}
    const onOnline=()=>setOffline(false)
    const onOffline=()=>setOffline(true)
    window.addEventListener('beforeinstallprompt',onBeforeInstall)
    window.addEventListener('online',onOnline)
    window.addEventListener('offline',onOffline)
    if ('serviceWorker' in navigator) navigator.serviceWorker.ready.then(()=>setOfflineReady(true)).catch(()=>{})
    return()=>{window.removeEventListener('beforeinstallprompt',onBeforeInstall);window.removeEventListener('online',onOnline);window.removeEventListener('offline',onOffline)}
  },[])
  const install=async()=>{if(!installPrompt)return;await installPrompt.prompt();setInstallPrompt(null)}
  return <div className="pwa-controls">{offline&&<span className="pwa-status offline" role="status">{t.offlineMode}</span>}{!offline&&offlineReady&&<span className="pwa-status" role="status">{t.offlineReady}</span>}{installPrompt&&<button className="pwa-install" onClick={install}>{t.installApp}</button>}</div>
}

const MIN_YEAR=-300
const MAX_YEAR=1973
const placeById=new Map(atlasData.places.map(place=>[place.id,place]))
const primaryPolityIds=new Set(atlasData.polities.map(polity=>polity.id))
const entityById=new Map([...atlasData.polities,...atlasData.externalPolities].map(entity=>[entity.id,entity]))
const personById=new Map(atlasData.people.map(person=>[person.id,person]))
const candidateById=new Map([...(atlasData.peopleCandidates||[]),...(atlasData.martyrCandidates||[])].map(person=>[person.id,person]))
const sourceById=new Map(atlasData.sources.map(source=>[source.id,source]))
const sourceTiers=buildSourceTiers(atlasData)
const reignById=new Map(atlasData.reigns.map(period=>[period.id,period]))
const primary=(value,locale)=>value?.[locale]||value?.en||value?.kn||''
// Leaflet exposes each marker as role=button; the title is its accessible name.
const markerTitle=(record,locale)=>{const value=record?.name||record?.title||record?.label||record?.placeName;return (typeof value==='string'?value:primary(value,locale))||record?.id||''}
const secondary=(value,locale)=>value?.[locale==='kn'?'en':'kn']||''
const sourceByUrl=new Map(atlasData.sources.filter(source=>source.url).map(source=>[source.url,source]))
const localizedCitationTitle=(citation,locale)=>primary(sourceByUrl.get(citation.url)?.title,locale)||citation.title
const chronologicalYear=date=>date?.era==='BCE'?-Number(date.from):Number(date?.from)
const normalizeTimelineYear=value=>value===0?1:value
const timelineYearLabel=(year,locale)=>`${Math.abs(year)} ${year<0?(locale==='kn'?'ಕ್ರಿ.ಪೂ.':'BCE'):(locale==='kn'?'ಕ್ರಿ.ಶ.':'CE')}`
const eventColors={battle:'#a83e32',war:'#a83e32',invasion:'#703e82',campaign:'#bf742f','diplomatic-mission':'#4361ee','trade-contact':'#16867a','cultural-contact':'#8b5aa5',inscription:'#9a6b24','kingdom-foundation':'#26735f','regime-change':'#5b647a','capital-relocation':'#16867a',accession:'#2c6390','constitutional-transition':'#2c6390','state-reorganisation':'#2c6390'}
const connectionColors={trade:'#16867a','trade-diplomacy':'#257d9a',diplomacy:'#4361ee','knowledge-diplomacy':'#8b5aa5',military:'#a83e32',other:'#6a7180'}
const connectionCategory=event=>{const kind=event.reach?.relationKind;if(['merchant-guild-presence','overseas-commerce'].includes(kind))return'trade';if(kind==='diplomacy-and-commerce')return'trade-diplomacy';if(kind==='diplomacy')return'diplomacy';if(kind==='diplomatic-visit-and-travel-account')return'knowledge-diplomacy';if(['battle','war','invasion','campaign'].includes(event.type))return'military';return'other'}
const connectionDash={trade:'4 7','trade-diplomacy':'9 5',diplomacy:'3 6','knowledge-diplomacy':'11 5 2 5',military:'8 7',other:'6 6'}
const eventYearLabel=(event,locale)=>`${event.date.precision==='circa'?(locale==='kn'?'ಸು. ':'c. '):''}${event.year}`
const evidenceDateLabel=(date,locale)=>`${date.from}${date.to!==date.from?`–${date.to}`:''} ${date.era}`
const cultureColors={architecture:'#7a4aa5','visual-art':'#c05c78',literature:'#355fa8',performance:'#dc7a28',music:'#16867a',celebration:'#d09222','religious-tradition':'#9a4f35',craft:'#537a42','games-sports':'#1c8b8b'}
const personRoleColors={queen:'#a43d72',patron:'#a43d72','community-hero':'#a83e32',defender:'#a83e32','resistance-leader':'#a83e32','resistance-fighter':'#a83e32','community-leader':'#b06a1f',artisan:'#537a42',washerman:'#537a42',boatman:'#16867a','vachana-poet':'#8b5aa5','religious-figure':'#8b5aa5',explorer:'#16867a',traveller:'#16867a',scholar:'#355fa8',administrator:'#657084','military-leader':'#703e82',soldier:'#703e82',lieutenant:'#703e82',ruler:'#315f91','foreign-monarch':'#315f91'}
const personRoleLabels={queen:{en:'Queen',kn:'ರಾಣಿ'},patron:{en:'Patron',kn:'ಆಶ್ರಯದಾತೆ'},'community-hero':{en:'Community hero',kn:'ಜನಸಮುದಾಯದ ವೀರ ವ್ಯಕ್ತಿ'},defender:{en:'Defender',kn:'ರಕ್ಷಕಿ'},'resistance-leader':{en:'Resistance leader',kn:'ಪ್ರತಿರೋಧ ನಾಯಕಿ'},'resistance-fighter':{en:'Resistance fighter',kn:'ಪ್ರತಿರೋಧ ಹೋರಾಟಗಾರ'},'community-leader':{en:'Community leader',kn:'ಜನನಾಯಕ'},artisan:{en:'Artisan',kn:'ಕಾಯಕಜೀವಿ'},washerman:{en:'Washerman',kn:'ಮಡಿವಾಳ'},boatman:{en:'Boatman',kn:'ಅಂಬಿಗ'},'vachana-poet':{en:'Vachana poet',kn:'ವಚನಕಾರ'},'religious-figure':{en:'Religious figure',kn:'ಧಾರ್ಮಿಕ ವ್ಯಕ್ತಿ'},explorer:{en:'Explorer / traveller',kn:'ಅನ್ವೇಷಕ / ಪ್ರವಾಸಿಗ'},traveller:{en:'Traveller',kn:'ಪ್ರವಾಸಿಗ'},scholar:{en:'Scholar',kn:'ವಿದ್ವಾಂಸ'},administrator:{en:'Administrator',kn:'ಆಡಳಿತಗಾರ'},'military-leader':{en:'Military leader',kn:'ಸೇನಾನಾಯಕ'},soldier:{en:'Soldier',kn:'ಸೈನಿಕ'},lieutenant:{en:'Lieutenant',kn:'ಸೇನಾಧಿಕಾರಿ'},ruler:{en:'Ruler',kn:'ಅರಸು'},'foreign-monarch':{en:'Foreign monarch',kn:'ವಿದೇಶಿ ರಾಜ'}}
const personRoleLabel=(role,locale)=>personRoleLabels[role]?.[locale]||role.replaceAll('-',' ')
const personColorFor=person=>(person.roles||[]).map(role=>personRoleColors[role]).find(Boolean)||'#b26a22'
const reviewedStatuses=new Set(['reviewed','verified','published'])
const needsHumanReview=value=>!reviewedStatuses.has(typeof value==='string'?value:value?.status)
// React-Leaflet calls setIcon whenever the icon object changes. Reuse icons
// whose appearance is unchanged while thousands of records are being filtered.
const atlasMarkerIcons=new Map()
const categoryMarkerIcon=(record,{pending=false,selected=false,color='#5361c9'}={})=>{
  const kind=objectKindFor(record),size=selected?34:28,key=JSON.stringify([kind,pending,selected,color])
  if(!atlasMarkerIcons.has(key))atlasMarkerIcons.set(key,divIcon({className:'atlas-object-marker-shell',html:`<span class="atlas-object-marker ${kind}${pending?' pending':''}${selected?' selected':''}" style="--marker-color:${color}" aria-hidden="true"><b>${objectIcon(kind)}</b></span>`,iconSize:[size,size],iconAnchor:[size/2,size/2],popupAnchor:[0,-size/2]}))
  return atlasMarkerIcons.get(key)
}
const reviewClusterIcons=new Map()
const reviewClusterIcon=count=>{
  if(!reviewClusterIcons.has(count))reviewClusterIcons.set(count,divIcon({className:'review-cluster-shell',html:`<span class="review-cluster-marker" aria-hidden="true"><b>${count}</b></span>`,iconSize:[34,34],iconAnchor:[17,17],popupAnchor:[0,-17]}))
  return reviewClusterIcons.get(count)
}
const territoryColors={'core-administered':'#4361ee','tributary-influence':'#7357a6','contested-zone':'#d28b27','temporary-occupation':'#bd4a45','campaign-reach':'#2e7d70'}
const territoryStyles={
  'core-administered':{fillOpacity:.18,weight:1.5,dashArray:null},
  'tributary-influence':{fillOpacity:.1,weight:2,dashArray:'10 7'},
  'contested-zone':{fillOpacity:.2,weight:2.5,dashArray:'5 5'},
  'temporary-occupation':{fillOpacity:.16,weight:2,dashArray:'3 6'},
  'campaign-reach':{fillOpacity:0,weight:3,dashArray:'9 7'}
}
const comparisonPresets=[
  {key:'badamiComparison',from:618,to:655},
  {key:'rashtrakutaComparison',from:753,to:850},
  {key:'hoysalaComparison',from:1187,to:1311},
  {key:'talikotaComparison',from:1520,to:1570},
  {key:'mysoreComparison',from:1787,to:1800}
]

const tourStep=(target,kn,en)=>({target,title:{kn,en},body:{kn:kn.replace(/^[^·]+·\s*/,''),en}})
const guidedTourSteps=(view,locale,loggedIn=false)=>{
  const steps={
    atlas:[
      tourStep('#primary-navigation','ಮುಖ್ಯ ವಿಭಾಗಗಳು · ಪುಟಗಳನ್ನು ಬದಲಿಸಿ','Use the main navigation to move between the atlas, relations, literature, epigraphy and research workspaces.'),
      tourStep('.sidebar','ಹುಡುಕಾಟ ಮತ್ತು ನಕ್ಷೆ ಪದರಗಳು · ದಾಖಲೆ, ಜಿಲ್ಲೆ ಅಥವಾ ರಾಜ್ಯವನ್ನು ಹುಡುಕಿ','Search records and switch the visible map layers, review marks and heritage filters.'),
      tourStep('.map-stage','ಸಂವಾದಾತ್ಮಕ ಭೂಪಟ · ಗುರುತನ್ನು ಆಯ್ಕೆಮಾಡಿ','Select a marker, route or territory to open its historical detail without leaving the map.'),
      tourStep('.timeline-panel','ಕಾಲರೇಖೆ · ವರ್ಷ ಬದಲಿಸಿ','Move through the timeline, compare periods and use the BCE range for early research leads.'),
      tourStep('.event-rail','ಘಟನೆಗಳ ಸರಣಿ · ಕಥೆಯನ್ನು ತೆರೆಯಿರಿ','Filter wars, relations, people, literature, inscriptions and culture, then select a story.'),
    ],
    relations:[
      tourStep('.relations-matrix','ಸಂಬಂಧಗಳ ಮ್ಯಾಟ್ರಿಕ್ಸ್ · ದಿಕ್ಕುಗಳ ವ್ಯಾಪ್ತಿ ನೋಡಿ','Start with the north, south, east, west, China and wider India coverage matrix.'),
      tourStep('.relations-filters','ಹುಡುಕಾಟ ಮತ್ತು ಶೋಧಕಗಳು · ಸಂಬಂಧವನ್ನು ಕಿರಿದುಗೊಳಿಸಿ','Filter by corridor, relation type, territorial control, polity and century.'),
      tourStep('.relations-map','ಸಂಬಂಧಗಳ ಭೂಪಟ · ಮಾರ್ಗ ಅಥವಾ ಪ್ರದೇಶವನ್ನು ಆಯ್ಕೆಮಾಡಿ','Click a route, battle location or territory. Dashed marks identify records awaiting review.'),
      tourStep('.relations-detail','ಸಾಕ್ಷ್ಯ ವಿವರ · ಜನರು ಮತ್ತು ಆಕರಗಳನ್ನು ಓದಿ','The detail panel connects each relation to people, outcomes and record-level citations.'),
    ],
    literature:[
      tourStep('.explorer-map','ಸಾಹಿತ್ಯ ಭೂಪಟ · ಆಸ್ಥಾನಗಳನ್ನು ನೋಡಿ','Works are anchored to associated court capitals and can be opened directly from the map.'),
      tourStep('.explorer-toolbar','ಸಾಹಿತ್ಯ ಶೋಧಕಗಳು · ಕೃತಿ ಅಥವಾ ಲೇಖಕರನ್ನು ಹುಡುಕಿ','Search by title, author, century, polity, language and review status.'),
      tourStep('.explorer-grid','ಕೃತಿ ಪಟ್ಟಿ · ಪರಿಶೀಲನಾ ಪ್ರಗತಿ ನೋಡಿ','Open a work card to read its date, creator, sources and evidence gates.'),
      tourStep('.explorer-layout','ಕೃತಿ ವಿವರ · ಸಂಶೋಧನಾ ಸಾಕ್ಷ್ಯ ಪರಿಶೀಲಿಸಿ','Open a work card to reveal its detail panel, related works, citations and review workflow.'),
    ],
    epigraphy:[
      tourStep('.explorer-focus','ಬೆಂಗಳೂರು ಮತ್ತು ಕರ್ನಾಟಕ · ವಿಶೇಷ ಸಂಗ್ರಹ ಆಯ್ಕೆಮಾಡಿ','Switch between all Karnataka inscriptions, Bengaluru city records and hero-stone collections.'),
      tourStep('.explorer-map','ಶಾಸನ ಭೂಪಟ · ಗುರುತನ್ನು ಆಯ್ಕೆಮಾಡಿ','Solid markers are mapped records; dashed markers remain visible as research candidates.'),
      tourStep('.explorer-toolbar','ಶಾಸನ ಶೋಧಕಗಳು · ವರ್ಗ ಮತ್ತು ಸ್ಥಿತಿ ನೋಡಿ','Filter by district, script, language, classification, evidence type and review state.'),
      tourStep('.explorer-grid','ಶಾಸನ ಪಟ್ಟಿ · ದಾಖಲೆ ತೆರೆಯಿರಿ','Use the lazy-loaded list to explore corpus locators, coordinates and candidate records.'),
      tourStep('.explorer-layout','ಶಾಸನ ವಿವರ · ಪಠ್ಯ ಮತ್ತು ಅನುವಾದ ಪರಿಶೀಲಿಸಿ','Open a record card to reveal editions, transcription, translation, condition, protection and citations.'),
    ],
    freedom:[
      tourStep('.freedom-filters','ಹುಡುಕಾಟ ಮತ್ತು ಶೋಧಕಗಳು · ವ್ಯಕ್ತಿ, ಜಿಲ್ಲೆ ಅಥವಾ ಘಟನೆ ಆಯ್ಕೆಮಾಡಿ','Search and filter freedom-movement records by person, district, action and review state.'),
      tourStep('.freedom-map','ಸ್ವಾತಂತ್ರ್ಯ ಚಳವಳಿ ಭೂಪಟ · ಸ್ಥಳ ಸುಳಿವನ್ನು ಆಯ್ಕೆಮಾಡಿ','Select a map point to connect a freedom fighter, event window and source locator.'),
      tourStep('.freedom-list','ಹೋರಾಟಗಾರರ ಪಟ್ಟಿ · ಪರಿಶೀಲನಾ ದಾಖಲೆಯನ್ನು ತೆರೆಯಿರಿ','Browse all freedom fighters and open a record to inspect its source, review state and evidence still required; arrow keys also traverse the list.'),
    ],
    people:[
      tourStep('.people-filters','ವ್ಯಕ್ತಿ ಶೋಧಕಗಳು · ಹೆಸರು, ಪಾತ್ರ ಮತ್ತು ಕಾಲ ಆಯ್ಕೆಮಾಡಿ','Search by bilingual name and filter people by role, polity, century, district, gender record and review status.'),
      tourStep('.people-map','ವ್ಯಕ್ತಿಗಳ ಭೂಪಟ · ಸಂಬಂಧಿತ ಸ್ಥಳ ನೋಡಿ','Select a person marker to connect the profile with an associated event, work, court or historical relation.'),
      tourStep('.people-directory','ವ್ಯಕ್ತಿಗಳ ಪಟ್ಟಿ · ಎಲ್ಲ ಸಾಮಾಜಿಕ ಪಾತ್ರಗಳನ್ನು ಅನ್ವೇಷಿಸಿ','Browse rulers and queens alongside poets, soldiers, artisans, travellers and community figures.'),
      tourStep('.people-timeline','ವ್ಯಕ್ತಿಗಳ ಕಾಲರೇಖೆ · ಕೀಲಿಮಣೆ ಅಥವಾ ಕ್ಲಿಕ್ ಬಳಸಿ','Use arrow keys or click a dated profile to traverse people across historical periods.'),
    ],
    districts:[
      tourStep('.audit-map','ಜಿಲ್ಲಾ ಪರಂಪರೆ ಭೂಪಟ · ತಾಣಗಳನ್ನು ನೋಡಿ','Explore district boundaries and mapped temples, basadis, forts, churches, dargahs and other heritage.'),
      tourStep('.audit-filters','ಪರಂಪರೆ ಶೋಧಕಗಳು · ವರ್ಗ ಮತ್ತು ಪ್ರಾಧಿಕಾರ ಆಯ್ಕೆಮಾಡಿ','Filter sites by heritage category, UNESCO, ASI, State Archaeology or research status.'),
      tourStep('.audit-grid','ಜಿಲ್ಲಾ ದಾಖಲೆಗಳು · ಸಾಕ್ಷ್ಯ ತೆರೆಯಿರಿ','Open a district card and expand a site to review coordinates, phases, authority, condition and photographs.'),
    ],
    'district-history':[
      tourStep('.district-history-filters','ಜಿಲ್ಲಾ ಇತಿಹಾಸ ಶೋಧಕಗಳು · ಸುಳಿವು ಹುಡುಕಿ','Search locality histories and filter prehistoric, settlement, foundation-stone and memory leads.'),
      tourStep('.district-history-map-wrap','ಜಿಲ್ಲಾ ಇತಿಹಾಸ ಭೂಪಟ · ಸಂಶೋಧನಾ ಸುಳಿವು ತೆರೆಯಿರಿ','Orange dashed markers are research leads and are deliberately marked as needing review.'),
      tourStep('.district-history-detail','ಸಂಶೋಧನಾ ವಿವರ · ಆಕರದ ಸ್ಥಿತಿ ಓದಿ','Review the note, evidence basis and citations before treating a lead as established history.'),
      tourStep('.district-history-list','ಜಿಲ್ಲಾ ಪಟ್ಟಿ · ಎಲ್ಲ ಅಭ್ಯರ್ಥಿಗಳನ್ನು ನೋಡಿ','Use the card list when a marker is crowded or when you want to compare districts.'),
    ],
    inscriptions:[
      tourStep('.audit-map-inscriptions','ಶಾಸನ ಭೂಪಟ · ಜಿಲ್ಲಾವಾರು ಗುರುತುಗಳನ್ನು ನೋಡಿ','The map separates mapped inscriptions from dashed candidates awaiting human review.'),
      tourStep('.inscription-audit-filters','ಜಿಲ್ಲಾ ಶೋಧಕಗಳು · ಪರಿಶೀಲನಾ ಪಾಸ್ ಆಯ್ಕೆಮಾಡಿ','Switch between seeded, candidate-identified and unassessed district batches.'),
      tourStep('.inscription-audit-grid','ಜಿಲ್ಲಾ ಶಾಸನ ಪಟ್ಟಿ · ಅಭ್ಯರ್ಥಿ ವಿವರ ತೆರೆಯಿರಿ','Open a district record to follow its corpus references, notes and candidate locations.'),
    ],
    coins:[
      tourStep('.coin-filters','ನಾಣ್ಯ ಶೋಧಕಗಳು · ರಾಜ್ಯ, ಲೋಹ ಮತ್ತು ಸಾಕ್ಷ್ಯ ಹಂತ ಆಯ್ಕೆಮಾಡಿ','Filter coin records by polity, material, open evidence gate and review status.'),
      tourStep('.coin-map','ನಾಣ್ಯ ಭೂಪಟ · ಪತ್ತೆಸ್ಥಳ ಸಂದರ್ಭ ನೋಡಿ','Select a findspot or regional context marker to inspect the coin evidence packet.'),
      tourStep('.coin-detail','ಸಾಕ್ಷ್ಯ ಹಂತಗಳು · ಪಟ್ಟಿ, ಚಿತ್ರ, ಲೋಹ, ತೂಕ ಮತ್ತು ಪತ್ತೆಸ್ಥಳ ಪರಿಶೀಲಿಸಿ','Read the selected coin packet and see which publication gates remain open.'),
    ],
    trails:[
      tourStep('.trail-grid','ಕಥಾಮಾರ್ಗಗಳು · ನಿರೂಪಣೆ ಆರಿಸಿ','Choose a curation-backed trail that walks Karnataka\u2019s history step by step.'),
      tourStep('.trail-progress','ಹಂತಗಳ ಪ್ರಗತಿ · ಕಥೆಯಲ್ಲಿ ಚಲಿಸಿ','Jump between stops or read forward; every stop is rooted in the evidence ledger.'),
      tourStep('.trail-narrative','ನಿರೂಪಣೆ ಮತ್ತು ಸಾಕ್ಷ್ಯ · ಆಕರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ','Read the narrative, then open the citations and provenance behind each stop.'),
    ],
    'aata-paata':[
      tourStep('.aata-paata-hero','ಆಟ–ಪಾಠ · ಆಡಿ ಕಲಿಯಿರಿ','Play with words, years and clues generated from atlas records.'),
      tourStep('.aata-game-tabs','ಏಳು ಆಟಗಳು ಮತ್ತು ಕಾರ್ಯಪತ್ರ · ಆರಿಸಿ','Seven games and a printable worksheet: Word Trail, Time Grid, History Crossword, Where is it?, Who am I?, Script Detective and Name that species.'),
      tourStep('.aata-game-stage','ಅಟ್ಲಸ್ ಆಧಾರಿತ ಆಟ · ದಾಖಲೆಗೆ ಹಿಂತಿರುಗಿ','Solve the puzzle, use its hint and open the underlying atlas record when available.'),
    ],
    evidence:[
      tourStep('.evidence-procedure','ಪರಿಶೀಲನಾ ವಿಧಾನ · ಕೆಲಸದ ಕ್ರಮ ತಿಳಿಯಿರಿ','Follow the evidence gates from assignment to transcription, translation, review and publication.'),
      tourStep('.evidence-promotion-sprint',`v${ATLAS_RELEASE_VERSION} ಪ್ರಚಾರ ಹಂತ · ಏಳು ಆದ್ಯತೆಯ ದಾಖಲೆಗಳನ್ನು ನೋಡಿ`,'Compare all seven publication gates for the records closest to promotion, then open only their outstanding tasks.'),
      tourStep('.evidence-toolbar','ಕಾರ್ಯ ಶೋಧಕಗಳು · ನಿಮ್ಮ ಪಾಸ್ ಆಯ್ಕೆಮಾಡಿ','Filter the queue by domain, field, state and priority.'),
      tourStep('.evidence-board','ಪರಿಶೀಲನಾ ಫಲಕ · ಬಾಕಿ ಕೆಲಸ ನಿರ್ವಹಿಸಿ','Each column is a human-review state. Load more items as you work through the queue.'),
    ],
    research:[
      tourStep('.resources-hero','ಆಕರಗಳು ಮತ್ತು ಸಹಯೋಗ · ವಿಭಾಗ ಆಯ್ಕೆಮಾಡಿ','Switch between the reference catalogue, collaborations and research method.'),
      tourStep('.reference-tools','ಆಕರ ಶೋಧಕಗಳು · ಮೂಲ ಹುಡುಕಿ','Search by title, author, institution, type or review status.'),
      tourStep('.reference-list','ಉಲ್ಲೇಖಿಸಬಹುದಾದ ಮೂಲಗಳು · citation tools ಬಳಸಿ','Open a source and copy a citation or download BibTeX, RIS or CSL-JSON.'),
      tourStep('.resource-tabs','ಸಹಯೋಗ ಸ್ಥಳ · ಸಮುದಾಯಕ್ಕೆ ಸೇರಿ','Use the Collaborations tab to browse acknowledged stewards and open opportunities; proposals are handled through the community workflow.'),
    ],
    community:[
      tourStep('.community-hero','ಸಮುದಾಯ ಪ್ರವೇಶ · ನೋಂದಣಿ ಅಥವಾ ಲಾಗಿನ್ ಮಾಡಿ','Create a research identity with your affiliation and profession, or sign in to continue.'),
      tourStep('.community-role-guide','ಪಾತ್ರ ಮಾರ್ಗದರ್ಶಿ · ನಿಮ್ಮ ಕೆಲಸದ ಕ್ರಮ ಆಯ್ಕೆಮಾಡಿ','Choose the student, teacher, contributor, reviewer or administrator guide before starting.'),
      ...(loggedIn?[tourStep('.community-user','ನಿಮ್ಮ ಗುರುತು · karma ಮತ್ತು ಸ್ಥಿತಿ ನೋಡಿ','Your account status, affiliation, reviewer role and karma are shown here.')]:[]),
      ...(loggedIn?[tourStep('.community-workspace-tabs','ಕಾರ್ಯಸ್ಥಳ ಟ್ಯಾಬ್‌ಗಳು · ಕೊಡುಗೆ ಅಥವಾ ವಿಮರ್ಶೆ ಆಯ್ಕೆಮಾಡಿ','Approved contributors can submit records; reviewers see translation and evidence queues.')]:[]),
      ...(loggedIn?[tourStep('.community-workspace-tabs','ಕೊಡುಗೆ ಕಾರ್ಯಸ್ಥಳ · citation ಜೊತೆಗೆ ಸಲ್ಲಿಸಿ','Choose the workspace tab to add a proposed record, upload verification when needed and follow your contribution status.')]:[]),
    ],
    profile:[
      tourStep('.community-user','ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ · ಗುರುತು ಮತ್ತು karma ನೋಡಿ','Review your approved status, affiliation, roles and accumulated karma.'),
      tourStep('.profile-tabs','ಪ್ರೊಫೈಲ್ ಟ್ಯಾಬ್‌ಗಳು · ಮಾಹಿತಿ ನಿರ್ವಹಿಸಿ','Use overview, edit profile and activity tabs to keep your research identity current.'),
      tourStep('.profile-summary','ಸಾರಾಂಶ · ಪರಿಶೀಲಿತ ಮಾಹಿತಿಯನ್ನು ನೋಡಿ','Your public research identity is shown here after sign-in.'),
      tourStep('.profile-workspace','ಚಟುವಟಿಕೆ · ಕೊಡುಗೆಗಳ ಪ್ರಗತಿ ಅನುಸರಿಸಿ','Open the activity tab to track submitted corrections, reviews, points and certificates.'),
    ],
    about:[
      tourStep('.about-hero','ನಮ್ಮ ಬಗ್ಗೆ · ವೇದಿಕೆಯ ಉದ್ದೇಶ ತಿಳಿಯಿರಿ','Understand the atlas purpose, Kannada-first approach and public research model.'),
      tourStep('.about-grid','ವಿಧಾನ ಮತ್ತು ನಿರ್ವಹಣೆ · ಸಂಶೋಧನಾ ಕ್ರಮ ನೋಡಿ','Review the evidence method, language policy, stewardship and collaboration model.'),
      tourStep('.about-actions','ಮುಂದಿನ ಹೆಜ್ಜೆ · ಕೊಡುಗೆ ಅಥವಾ ಸಂಶೋಧನೆಗೆ ಹೋಗಿ','Open contribution, resources or the evidence workflow directly from this page.'),
    ],
  }
  return steps[view] || steps.atlas
}

const primaryKingdoms=atlasData.polities.map(polity=>({
  ...polity,start:polity.date.from,end:polity.date.to,
  capitalName:placeById.get(polity.capitalId)?.name||{en:'Unknown',kn:''},
  polygon:polity.extent.coordinates.map(([lng,lat])=>[lat,lng]),
  rulers:atlasData.people.filter(person=>person.polityId===polity.id&&person.roles.includes('ruler')),
  rulerNames:atlasData.people.filter(person=>person.polityId===polity.id).map(person=>person.name),
  literature:atlasData.works.filter(work=>work.polityId===polity.id)
}))
const externallyGovernedPhases=atlasData.externalGovernancePhases.map(phase=>({
  ...phase,start:phase.date.from,end:phase.date.to,capitalId:null,
  polygon:phase.geography.geometry.coordinates.map(([lng,lat])=>[lat,lng]),
  extent:phase.geography.geometry,
  rulers:atlasData.people.filter(person=>person.polityId===phase.governingPolityId&&person.roles.includes('ruler')),
  rulerNames:atlasData.people.filter(person=>person.polityId===phase.governingPolityId).map(person=>person.name),literature:[],
}))
const contextualExternalKingdoms=atlasData.externalPolities.filter(polity=>polity.date&&polity.extent).map(polity=>({
  ...polity,type:'external-context',start:polity.date.from,end:polity.date.to,capitalId:polity.capitalId||null,
  capitalName:placeById.get(polity.capitalId)?.name||polity.capital||{en:'Contextual centre',kn:'ಸಂದರ್ಭ ಕೇಂದ್ರ'},
  polygon:polity.extent.map(([lng,lat])=>[lat,lng]),
  extent:{type:'Polygon',coordinates:polity.extent,precision:'schematic-context'},
  rulers:[],rulerNames:[],literature:[],
}))
const kingdoms=[...primaryKingdoms,...externallyGovernedPhases]
const inscriptions=atlasData.inscriptions.map(item=>{const place=placeById.get(item.placeId);const [lng,lat]=place?.location.coordinates||[0,0];return {...item,year:item.date.from,placeName:place?.name||{en:'Unknown',kn:''},polity:entityById.get(item.polityId),coords:[lat,lng],source:sourceById.get(item.citations?.[0]?.sourceId)}})
const primaryAtlasInscriptions=inscriptionsForPrimaryAtlas(inscriptions)
const inscriptionById=new Map(inscriptions.map(item=>[item.id,item]))
const inscriptionCandidates=atlasData.inscriptionAudits.flatMap(audit=>(audit.priorityCandidates||[]).map(candidate=>({...candidate,district:audit.district,auditId:audit.id})))
const bceResearchStories=inscriptionCandidates.filter(candidate=>candidate.date?.era==='BCE'&&Number.isFinite(candidate.date.from)).map(candidate=>{const latitude=candidate.resolution?.coordinates?.latitude;const longitude=candidate.resolution?.coordinates?.longitude;return {...candidate,year:chronologicalYear(candidate.date),storyKind:'research-candidate',storyCategory:'inscriptions',storyLabel:candidate.district,publicationState:'research-candidate',coords:Number.isFinite(latitude)&&Number.isFinite(longitude)?[latitude,longitude]:null}})
const mappedResearchCandidates=inscriptionCandidates.filter(candidate=>Number.isFinite(candidate.resolution?.coordinates?.latitude)&&Number.isFinite(candidate.resolution?.coordinates?.longitude)).map(candidate=>({...candidate,coords:[candidate.resolution.coordinates.latitude,candidate.resolution.coordinates.longitude],startYear:candidate.date.era==='BCE'?-candidate.date.from:candidate.date.from,endYear:candidate.date.era==='BCE'?-candidate.date.to:candidate.date.to}))
const events=atlasData.events.map(event=>{const coords=[event.location.coordinates[1],event.location.coordinates[0]];const routePositions=event.route?.coordinates.map(([lng,lat])=>[lat,lng])||[];const placePosition=id=>{const [lng,lat]=placeById.get(id)?.location?.coordinates||[];return Number.isFinite(lat)&&Number.isFinite(lng)?[lat,lng]:null};const originPosition=placePosition(event.originPlaceId);const destinationPosition=placePosition(event.destinationPlaceId)||coords;const connectionPositions=event.reach?(routePositions.length?routePositions:[originPosition,destinationPosition].filter(Boolean)):routePositions;return {...event,year:event.date.from,coords,routePositions,connectionPositions,connectionCategory:connectionCategory(event),originPosition,destinationPosition}}).sort((a,b)=>a.year-b.year)
const primaryAtlasEvents=eventsForPrimaryAtlas(events,primaryPolityIds)
const territorialExtents=atlasData.territorialExtents.map(extent=>({...extent,positions:extent.geometry.coordinates.map(([lng,lat])=>[lat,lng])}))
const culturalRecords=atlasData.culturalHeritage.map(item=>{const place=placeById.get(item.placeIds[0]);const [lng,lat]=place?.location.coordinates||[0,0];return {...item,coords:[lat,lng],placeNames:item.placeIds.map(id=>placeById.get(id)?.name).filter(Boolean)}})
const periodicalMapRecords=patrikaMapSites.map(site=>({
  ...site,
  coords:[site.coordinates[1],site.coordinates[0]],
  year:site.yearFrom,
  date:Number.isFinite(site.yearFrom)?{from:site.yearFrom,to:site.yearFrom,era:'CE',precision:'year'}:{from:null,to:null,era:'CE',precision:'unknown'},
  storyKind:'periodical',
  storyCategory:'periodicals',
  storyLabel:site.place,
}))
const artifactMapRecords=atlasData.artifacts.map(record=>({
  ...record,
  coords:[record.location.coordinates[1],record.location.coordinates[0]],
  year:record.date.from,
  storyKind:'artifact',
  storyCategory:'artifacts',
  storyLabel:record.artifactKind,
}))
const contributionContextFor=person=>({
  events:events.filter(record=>(record.peopleIds||[]).includes(person.id)),
  works:atlasData.works.filter(record=>(record.creatorIds||[]).includes(person.id)),
  culture:culturalRecords.filter(record=>(record.peopleIds||[]).includes(person.id)),
  reigns:atlasData.reigns.filter(record=>(record.rulerIds||[]).includes(person.id)),
  relations:atlasData.politicalRelations.filter(record=>(record.peopleIds||[]).includes(person.id)),
})
const successionRelationships=atlasData.relationships.filter(record=>record.type==='succeeded-by')
const successionEdgesForPolity=polityId=>successionRelationships
  .filter(record=>record.polityId===polityId||personById.get(record.fromId)?.polityId===polityId||personById.get(record.toId)?.polityId===polityId)
  .sort((a,b)=>(a.date?.from??0)-(b.date?.from??0))
const successionEdgesForPerson=personId=>successionRelationships
  .filter(record=>record.fromId===personId||record.toId===personId)
  .sort((a,b)=>(a.date?.from??0)-(b.date?.from??0))
const feudatoryRelationsForPolity=polityId=>(atlasData.feudatoryRelations||[])
  .filter(record=>record.overlordPolityId===polityId||record.subordinatePolityId===polityId)
  .sort((a,b)=>(a.date?.from??0)-(b.date?.from??0))
const administrativeDivisionsForPolity=polityId=>(atlasData.administrativeDivisions||[])
  .filter(record=>record.polityId===polityId)
  .sort((a,b)=>(a.date?.from??0)-(b.date?.from??0))
const scriptsForPolity=polityId=>(atlasData.scriptEvolution||[])
  .filter(record=>(record.relatedPolityIds||[]).includes(polityId))
  .sort((a,b)=>(a.date?.from??0)-(b.date?.from??0))
const personStories=atlasData.people.map(person=>{
  const contributions=contributionContextFor(person)
  const preferredAnchors=contributions.reigns.length?contributions.reigns.map(record=>record.date):contributions.events.length?contributions.events.map(record=>record.date):contributions.works.length?contributions.works.map(record=>record.date):contributions.culture.length?contributions.culture.map(record=>record.date):contributions.relations.map(record=>record.date)
  const anchorDates=preferredAnchors.filter(record=>Number.isFinite(record?.from)).sort((a,b)=>chronologicalYear(a)-chronologicalYear(b))
  const anchorDate=anchorDates[0]
  const anchorYear=anchorDate?chronologicalYear(anchorDate):null
  if(!anchorDate)return null
  const polity=entityById.get(person.polityId)
  const place=placeById.get(polity?.capitalId)
  const relatedPosition=contributions.events.map(record=>Array.isArray(record.coords)?[record.coords[1],record.coords[0]]:null).find(point=>Array.isArray(point)&&Number.isFinite(point[0])&&Number.isFinite(point[1]))||contributions.relations.map(record=>{
    const geography=record.geography||{}
    const party=record.parties?.find(item=>item.polityId===person.polityId)
    const point=party?.role?.includes('origin')?geography.origin?.coordinates:geography.destination?.coordinates
    return point||geography.destination?.coordinates||geography.origin?.coordinates
  }).find(point=>Array.isArray(point)&&Number.isFinite(point[0])&&Number.isFinite(point[1]))
  const [lng,lat]=relatedPosition||place?.location?.coordinates||[]
  return {...person,person,contributions,year:anchorYear,date:{from:anchorDate.from,to:anchorDate.to??anchorDate.from,era:anchorDate.era||'CE',precision:anchorDate.precision||'circa'},storyKind:'person',storyCategory:'people',storyLabel:person.roles,coords:Number.isFinite(lat)&&Number.isFinite(lng)?[lat,lng]:null,contributionCount:Object.values(contributions).reduce((total,records)=>total+records.length,0)}
}).filter(Boolean)
const districtHistoryStories=atlasData.districtHistoryResearch.filter(record=>record.recordKind==='candidate'&&Number.isFinite(record.date?.from)).map(record=>({
  ...record,year:record.date.from,storyKind:'research-candidate',storyCategory:'history',storyLabel:record.district,publicationState:'research-candidate',coords:record.location?.coordinates?[record.location.coordinates[1],record.location.coordinates[0]]:null
}))
const heritageAuthorityTags=site=>{
  const verification=site.verification||{}
  const identity=JSON.stringify({externalIds:verification.externalIds,protectionStatus:verification.protectionStatus,managingAuthorities:verification.managingAuthorities}).toLowerCase()
  const tags=[]
  if(verification.externalIds?.unesco||identity.includes('unesco'))tags.push('unesco')
  if(verification.externalIds?.asiRegister||identity.includes('archaeological survey')||identity.includes('asi protected')||identity.includes('asi —'))tags.push('asi')
  if(verification.externalIds?.stateHeritage||identity.includes('state archaeology')||identity.includes('government of karnataka'))tags.push('state')
  return tags.length?tags:['research']
}
const heritageCandidates=atlasData.heritageAudits.flatMap(audit=>audit.prioritySites.filter(site=>site.verification.coordinates).map(site=>{const creationPhase=[...(site.verification.constructionPhases||[])].filter(phase=>phase.date?.era==='CE'&&Number.isFinite(phase.date.from)).sort((a,b)=>a.date.from-b.date.from)[0]||null;return {...site,district:audit.district,auditId:audit.id,coords:[site.verification.coordinates.latitude,site.verification.coordinates.longitude],creationPhase,startYear:creationPhase?.date.from??null,authorityTags:heritageAuthorityTags(site)}}))
const heritageTimelineStories=heritageCandidates.filter(item=>Number.isFinite(item.startYear)&&item.startYear<=MAX_YEAR).map(item=>({...item,date:item.creationPhase.date,year:item.startYear,storyKind:'research-candidate',storyCategory:'heritage',storyLabel:item.district,publicationState:'research-candidate'}))
const warEventTypes=new Set(['battle','war','invasion','campaign'])
const politicalEventTypes=new Set(['kingdom-foundation','regime-change','capital-relocation','accession','constitutional-transition','state-reorganisation'])
const timelineStories=[
  ...primaryAtlasEvents.map(record=>({...record,storyKind:'event',storyCategory:record.researchInput?.sourceCollection==='martyrCandidates'?'freedom':record.timelineCategory==='unification'?'unification':record.reach?'connections':warEventTypes.has(record.type)?'wars':politicalEventTypes.has(record.type)?'political':'history',storyLabel:null})),
  ...atlasData.works.map(record=>{const polity=entityById.get(record.polityId);const place=placeById.get(polity?.capitalId);const [lng,lat]=place?.location?.coordinates||[];return {...record,year:record.date.from,storyKind:'literature',storyCategory:'literature',storyLabel:record.creator,coords:Number.isFinite(lat)&&Number.isFinite(lng)?[lat,lng]:null}}),
  ...primaryAtlasInscriptions.map(record=>({...record,storyKind:'inscription',storyCategory:'inscriptions',storyLabel:record.placeName,storyPolityName:record.polity?.name||entityById.get(record.polityId)?.name||null})),
  ...atlasData.reigns.map(record=>{const capital=placeById.get(record.capitalIds?.[0]);const [lng,lat]=capital?.location?.coordinates||[];return {...record,year:record.date.from,storyKind:'reign',storyCategory:'reigns',storyLabel:capital?.name||null,coords:Number.isFinite(lat)&&Number.isFinite(lng)?[lat,lng]:null}}),
  ...territorialExtents.filter(record=>record.snapshotKind!=='prototype').map(record=>{const positions=record.geometry.coordinates.map(([lng,lat])=>[lat,lng]);return {...record,positions,year:record.snapshotYear||record.date.from,storyKind:'territory',storyCategory:'territory',storyLabel:entityById.get(record.polityIds?.[0])?.name||null}}),
  ...externallyGovernedPhases.map(record=>({...record,year:record.date.from,storyKind:'governance',storyCategory:record.timelineCategory||'political',storyLabel:record.capitalName,coords:record.polygon[0]})),
  ...contextualExternalKingdoms.map(record=>({...record,year:record.date.from,storyKind:'external-kingdom',storyCategory:'externalKingdoms',storyLabel:record.capitalName,coords:[record.center[1],record.center[0]]})),
  ...culturalRecords.map(record=>({...record,year:record.date.from,storyKind:'culture',storyCategory:timelineCategoryForCulture(record),storyLabel:record.placeNames[0]||null})),
  ...periodicalMapRecords.filter(record=>Number.isFinite(record.year)),
  ...artifactMapRecords.filter(record=>Number.isFinite(record.year)),
  ...personStories,
  ...districtHistoryStories,
  ...heritageTimelineStories,
  ...bceResearchStories,
].filter(record=>Number.isFinite(record.year)).sort((a,b)=>a.year-b.year)
const localTimelineStories=timelineStories.filter(story=>story.storyCategory!=='externalKingdoms')
const firstTimelineStory=timelineStories.find(story=>story.coords)||timelineStories[0]
const reviewBounds=date=>date&&Number.isFinite(date.from)?{startYear:chronologicalYear(date),endYear:date.era==='BCE'?-Number(date.to??date.from):Number(date.to??date.from)}:{startYear:null,endYear:null}
const sourceContextFor=record=>{const citation=record.citations?.[0];const source=citation&&sourceById.get(citation.sourceId);return {sourceTitle:source?.title||null,sourceUrl:source?.url||null,sourceLocator:citation?.locator||''}}
const publicReviewCandidates=[
  ...mappedResearchCandidates.map(item=>({...item,...sourceContextFor(item),recordKind:'inscription-candidate',reviewStatus:item.review?.status||'needs-review',description:item.researchNote,placeLabel:item.place})),
  ...districtHistoryStories.filter(item=>item.coords&&needsHumanReview(item.review)).map(item=>({...item,...reviewBounds(item.date),...sourceContextFor(item),recordKind:'district-history',reviewStatus:item.review.status,placeLabel:item.district})),
  ...heritageCandidates.filter(item=>item.verification.verificationStatus!=='verified').map(item=>{const citation=item.verification.siteCitations?.[0];const source=sourceByUrl.get(citation?.url);return {...item,startYear:item.startYear,endYear:item.startYear,...(citation?{sourceTitle:source?.title||{en:citation.title,kn:citation.title},sourceUrl:citation.url,sourceLocator:''}:{}),recordKind:item.category||'heritage',reviewStatus:item.verification.verificationStatus,description:item.verification.verificationNote,placeLabel:item.district}}),
  ...culturalRecords.filter(item=>needsHumanReview(item.review)).map(item=>({...item,...reviewBounds(item.date),...sourceContextFor(item),recordKind:isTempleRecord(item)?'temple':item.category,reviewStatus:item.review.status,placeLabel:item.placeNames[0]})),
  ...primaryAtlasEvents.filter(item=>needsHumanReview(item.review)).map(item=>({...item,...reviewBounds(item.date),...sourceContextFor(item),recordKind:item.type,reviewStatus:item.review.status,description:item.summary,placeLabel:null})),
]
const publicDataDepth=calculateDatasetDepth(atlasData)
const heritageStatusColors={verified:'#17835f','partially-verified':'#4361ee',identified:'#d08024','research-pending':'#8b8b98'}
const isCultureActive=(item,year)=>year>=item.date.from&&(year<=item.date.to||['continuing-practice','material-survival'].includes(item.continuity))
const territoriesForYear=year=>{
  const active=territorialExtents.filter(item=>year>=item.date.from&&year<=item.date.to)
  const specificCorePolities=new Set(active.filter(item=>item.classification==='core-administered'&&item.snapshotKind!=='prototype').flatMap(item=>item.polityIds))
  return active.filter(item=>item.snapshotKind!=='prototype'||!item.polityIds.some(polityId=>specificCorePolities.has(polityId)))
}

function placeLabel(placeId,locale){
  const place=placeById.get(placeId);return place?primary(place.name,locale):''
}
function citationRows(citations,locale){
  return citations.map(item=>({title:primary(item.source.title,locale),url:item.source.url,locator:item.locator,tier:sourceTiers.get(item.sourceId)}))
}
function peopleRows(ids,locale){
  return ids.map(id=>{const person=personById.get(id);if(!person)return null;return {kind:'person',id:person.id,record:person,name:primary(person.name,locale),sub:secondary(person.name,locale)||person.roles.map(role=>t.personRoleLabels[role]||role).join(', ')} }).filter(Boolean)
}
function polityRows(ids,locale){
  return ids.map(id=>{const p=entityById.get(id);if(!p)return null;return {kind:'polity',id:p.id,record:p,name:primary(p.name,locale),sub:secondary(p.name,locale)}}).filter(Boolean)
}
function buildInspectorRecord(record,kind,locale,t,related={}){
  const name=primary(record.name,locale)
  const nameAlt=secondary(record.name,locale)
  const citations=(record.citations||[]).map(item=>({...item,source:sourceById.get(item.sourceId)})).filter(item=>item.source)
  const citationItems=citationRows(citations,locale)
  const authority=recordAuthorityCited(record,sourceTiers)
  const reviewStatus=record.review?.status||'needs-review'
  const stableId=record.id
  const meta=[]
  const connections=[]
  const evidence={reviewStatus,authority}
  let description=null,descriptionAlt=null,summary=null,typeLabel,dateLabel
  const precisionLabel=record.date?.precision

  switch(kind){
    case 'polity':{
      typeLabel=t.searchKinds.polity||'Kingdom'
      dateLabel=record.start!=null&&record.end!=null?`${record.start}–${record.end} ${t.ce}`:(record.date&&record.date.from?`${record.date.from} ${t.ce}`:t.yearPrecision||'year')
      description=primary(record.description,locale)
      descriptionAlt=locale==='kn'&&record.description?record.description.en:null
      summary=record.interpretation?primary(record.interpretation,locale):(description?description.slice(0,160):null)
      meta.push({label:t.stableId||'Stable ID',value:stableId})
      if(record.capitalName)meta.push({label:t.capital||'Capital',value:primary(record.capitalName,locale),valueAlt:secondary(record.capitalName,locale)})
      if(record.extent?.precision)meta.push({label:t.boundaryPrecision||'Boundary precision',value:record.extent.precision})
      if(record.governanceType)meta.push({label:'Governance type',value:record.governanceType.replaceAll('-',' ')})
      evidence.precision=record.extent?.precision
      if(citationItems.length)evidence.citations=citationItems
      evidence.notes=record.interpretation?`Scope note: ${primary(record.interpretation,locale)}`:null
      // Connections
      const rulers=peopleRows(record.rulers||[],locale)
      if(rulers.length)connections.push({heading:t.rulers||'Rulers',headingLabel:'rulers',count:rulers.length,items:rulers})
      const polityId=record.governingPolityId||record.id
      const succession=successionEdgesForPolity(polityId)
      if(succession.length)connections.push({heading:t.connectionsSuccession||'Succession',headingLabel:'succession',count:succession.length,items:succession.map(edge=>{const from=personById.get(edge.fromId),to=personById.get(edge.toId);return {kind:'person',id:edge.id,record:edge,name:(from?primary(from.name,locale):edge.fromId)+(to?' → ':'')+(to?primary(to.name,locale):edge.toId),sub:`${edge.date?.from??''} ${edge.date?.era||'CE'} · ${edge.review?.status||'needs-review'}`}})})
      const feudatories=feudatoryRelationsForPolity(polityId)
      if(feudatories.length)connections.push({heading:t.connectionsFeudatories||'Feudatories',headingLabel:'feudatories',count:feudatories.length,items:feudatories.map(f=>{const isOverlord=f.overlordPolityId===polityId,other=entityById.get(isOverlord?f.subordinatePolityId:f.overlordPolityId);return {kind:'polity',id:f.id,record:f,name:primary(f.name,locale),sub:isOverlord?(locale==='kn'?'ಅಧೀನ ಘಟಕ':'Subordinate')+(other?': '+primary(other.name,locale):''):(locale==='kn'?'ಅಧಿಪತಿ':'Overlord')+(other?': '+primary(other.name,locale):f.subordinatePolityId)}})})
      const divisions=administrativeDivisionsForPolity(polityId)
      if(divisions.length)connections.push({heading:t.connectionsDivisions||'Administrative divisions',headingLabel:'divisions',count:divisions.length,items:divisions.map(d=>{const places=(d.placeIds||[]).map(id=>placeById.get(id)).filter(Boolean);return {kind:'polity',id:d.id,record:d,name:primary(d.name,locale),sub:places.map(p=>primary(p.name,locale)).join(', ')||'—'}})})
      const scripts=scriptsForPolity(polityId)
      if(scripts.length)connections.push({heading:'Scripts',headingLabel:'scripts',count:scripts.length,items:scripts.map(s=>{const samples=(s.sampleInscriptionIds||[]).map(id=>atlasData.inscriptions.find(r=>r.id===id)).filter(Boolean);return {kind:'polity',id:s.id,record:s,name:primary(s.name,locale),sub:samples.map(r=>primary(r.name,locale)).join(', ')||'—'}})})
      if(related.works&&related.works.length)connections.push({heading:t.literature||'Literature',headingLabel:'literature',count:related.works.length,items:related.works.map(w=>({kind:'work',id:w.id,record:w,name:primary(w.name,locale),sub:primary(w.creator,locale)}))})
      if(related.inscriptions&&related.inscriptions.length)connections.push({heading:t.inscriptions||'Inscriptions',headingLabel:'inscriptions',count:related.inscriptions.length,items:related.inscriptions.map(i=>({kind:'inscription',id:i.id,record:i,name:primary(i.name,locale),sub:primary(i.placeName,locale)}))})
      break
    }
    case 'person':{
      typeLabel=t.searchKinds.person||'Person'
      dateLabel=record.date&&record.date.from?`${record.date.from} ${t.ce}`:(record.year?`${record.year} ${t.ce}`:t.yearPrecision||'year')
      description=primary(record.description,locale)
      descriptionAlt=locale==='kn'&&record.description?record.description.en:null
      summary=description?description.slice(0,160):null
      meta.push({label:t.stableId||'Stable ID',value:stableId})
      const polity=entityById.get(record.polityId)
      if(polity)meta.push({label:t.associatedKingdom||'Associated kingdom',value:primary(polity.name,locale),valueAlt:secondary(polity.name,locale)})
      if(record.roles&&record.roles.length)meta.push({label:t.roles||'Roles',value:record.roles.map(role=>t.personRoleLabels[role]||role).join(', ')})
      evidence.precision=record.date?.precision
      if(citationItems.length)evidence.citations=citationItems
      // Connections
      const context=contributionContextFor(record)
      const groups=[
        {heading:t.historicalEvents||'Historical events',key:'events',records:context.events},
        {heading:t.reignsAndPeriods||'Reigns and periods',key:'reigns',records:context.reigns},
        {heading:t.literaryWorks||'Literary works',key:'works',records:context.works},
        {heading:t.cultureAndMonuments||'Culture and monuments',key:'culture',records:context.culture}
      ].filter(g=>g.records.length)
      groups.forEach(g=>{
        connections.push({heading:g.heading,headingLabel:g.key,count:g.records.length,items:g.records.map(r=>({kind:r.storyKind||'record',id:r.id,record:r,name:primary(r.name,locale),sub:`${r.date?.from??r.year} ${t.ce}`}))})
      })
      const succession=successionEdgesForPerson(record.id)
      if(succession.length)connections.push({heading:t.connectionsSuccession||'Succession',headingLabel:'succession',count:succession.length,items:succession.map(edge=>{const from=personById.get(edge.fromId),to=personById.get(edge.toId);return {kind:'person',id:edge.id,record:edge,name:(from?primary(from.name,locale):edge.fromId)+(to?' → ':'')+(to?primary(to.name,locale):edge.toId),sub:`${edge.date?.from??''} ${edge.date?.era||'CE'}`}})})
      break
    }
    case 'work':{
      typeLabel=t.searchKinds.work||'Literary work'
      dateLabel=record.date&&record.date.from?`${record.date.precision==='circa'?(locale==='kn'?'ಸು. ':'c. '):''}${record.date.from} ${t.ce}`:t.yearPrecision||'year'
      description=primary(record.description,locale)
      descriptionAlt=locale==='kn'&&record.description?record.description.en:null
      summary=description?description.slice(0,160):null
      meta.push({label:t.stableId||'Stable ID',value:stableId})
      meta.push({label:t.creator||'Creator',value:primary(record.creator,locale),valueAlt:secondary(record.creator,locale)})
      if(record.languages&&record.languages.length)meta.push({label:t.language||'Language',value:record.languages.join(', ')})
      if(record.date?.precision)meta.push({label:t.datePrecision||'Date precision',value:record.date.precision})
      const polity=entityById.get(record.polityId)
      if(polity)meta.push({label:t.associatedKingdom||'Associated kingdom',value:primary(polity.name,locale),valueAlt:secondary(polity.name,locale)})
      evidence.precision=record.date?.precision
      if(citationItems.length)evidence.citations=citationItems
      if(record.externalLinks&&record.externalLinks.length)evidence.sourceLinks=record.externalLinks.map(l=>({label:l.label||l.url,url:l.url}))
      // Connections
      const creators=peopleRows(record.creatorIds||[],locale)
      if(creators.length)connections.push({heading:t.people||'People',headingLabel:'people',count:creators.length,items:creators})
      break
    }
    case 'inscription':{
      typeLabel=t.searchKinds.inscription||'Inscription'
      const place=placeById.get(record.placeId)
      const polity=entityById.get(record.polityId)
      const displayedDate=`${record.date.precision==='circa'?(locale==='kn'?'ಸು. ':'c. '):''}${record.date.from}${record.date.to!==record.date.from?`–${record.date.to}`:''} ${record.date.era==='BCE'?(locale==='kn'?'ಕ್ರಿ.ಪೂ.':'BCE'):(locale==='kn'?'ಕ್ರಿ.ಶ.':'CE')}`
      dateLabel=displayedDate
      description=primary(record.description,locale)
      descriptionAlt=locale==='kn'&&record.description?record.description.en:null
      summary=description?description.slice(0,160):null
      meta.push({label:t.stableId||'Stable ID',value:stableId})
      if(place)meta.push({label:t.mappedPlace||'Mapped place',value:primary(place.name,locale),valueAlt:secondary(place.name,locale)})
      if(place?.location?.coordinates)meta.push({label:t.coordinates||'Coordinates',value:place.location.coordinates.slice().reverse().map(v=>v.toFixed(6)).join(', ')})
      if(record.languages&&record.languages.length)meta.push({label:t.language||'Language',value:record.languages.join(', ')})
      if(record.scripts&&record.scripts.length)meta.push({label:t.script||'Script',value:record.scripts.join(', ')})
      if(record.date?.precision)meta.push({label:t.datePrecision||'Date precision',value:record.date.precision})
      if(polity)meta.push({label:t.associatedKingdom||'Associated kingdom',value:primary(polity.name,locale),valueAlt:secondary(polity.name,locale)})
      if(place?.location?.precision)meta.push({label:t.geographicPrecision||'Geographic precision',value:place.location.precision})
      if(record.itemEdition)meta.push({label:t.itemEdition||'Item edition',value:record.itemEdition.primary.locator,valueAlt:record.itemEdition.alternateLocators?.length?record.itemEdition.alternateLocators.join(' · '):null})
      if(record.protection)meta.push({label:t.protectionStatus||'Protection status',value:primary(record.protection.designation,locale),valueAlt:primary(record.protection.authority,locale)})
      if(record.presentCondition)meta.push({label:t.presentCondition||'Present condition',value:t.inscriptionConditionLabels?.[record.presentCondition.status]||record.presentCondition.status,valueAlt:primary(record.presentCondition.description,locale)})
      evidence.precision=place?.location?.precision
      evidence.uncertainty=record.date.precision
      if(citationItems.length)evidence.citations=citationItems
      break
    }
    case 'event':{
      typeLabel='Event'
      dateLabel=record.year?`${record.year} ${t.ce}`:t.yearPrecision||'year'
      description=primary(record.summary,locale)
      descriptionAlt=locale==='kn'&&record.summary?record.summary.en:null
      summary=description?description.slice(0,160):null
      meta.push({label:t.stableId||'Stable ID',value:stableId})
      if(record.type)meta.push({label:'Type',value:record.type.replaceAll('-',' ')})
      evidence.precision=record.date?.precision
      if(citationItems.length)evidence.citations=citationItems
      // Connections
      const linkedPeople=peopleRows(record.peopleIds||[],locale)
      if(linkedPeople.length)connections.push({heading:t.people||'People',headingLabel:'people',count:linkedPeople.length,items:linkedPeople})
      const participants=(record.participants||[]).map(p=>{const polity=entityById.get(p.polityId);return polity?{kind:'polity',id:polity.id,record:polity,name:primary(polity.name,locale),sub:secondary(polity.name,locale)}:null}).filter(Boolean)
      if(participants.length)connections.push({heading:t.participants||'Participants',headingLabel:'participants',count:participants.length,items:participants})
      if(record.reach){
        const reachItems=[]
        if(record.reach.destination){const dest=placeById.get(record.destinationPlaceId);reachItems.push({name:t.destination||'Destination',sub:dest?primary(dest.name,locale):record.destinationPlaceId})}
        if(record.reach.modernCountries?.length)reachItems.push({name:t.modernCountries||'Present-day countries',sub:record.reach.modernCountries.join(', ')})
        if(record.reach.territorialControl!=null)reachItems.push({name:t.territorialControl||'Territorial control',sub:record.reach.territorialControl?t.yes:t.no})
        if(record.reach.note)reachItems.push({name:'Note',sub:primary(record.reach.note,locale)})
        if(reachItems.length)connections.push({heading:t.overseasConnection||'Connection beyond India',headingLabel:'reach',count:reachItems.length,items:reachItems.map(r=>({kind:'event',id:record.id,record:record,name:r.name,sub:r.sub}))})
      }
      break
    }
    case 'territory':{
      typeLabel='Territory'
      dateLabel=record.date.from?`${record.date.from}–${record.date.to} ${t.ce}`:t.yearPrecision||'year'
      description=primary(record.description,locale)
      descriptionAlt=locale==='kn'&&record.description?record.description.en:null
      summary=description?description.slice(0,160):null
      meta.push({label:t.stableId||'Stable ID',value:stableId})
      meta.push({label:'Classification',value:t.territoryClasses?.[record.classification]||record.classification})
      meta.push({label:t.controlLevel||'Control',value:t.controlValues?.[record.controlLevel]||record.controlLevel})
      meta.push({label:t.duration||'Duration',value:t.durationValues?.[record.duration]||record.duration})
      meta.push({label:t.confidence||'Confidence',value:t.confidenceValues?.[record.confidence]||record.confidence})
      meta.push({label:t.geographicPrecision||'Geographic precision',value:record.geometry?.precision})
      const period=reignById.get(record.reignId)
      if(period)meta.push({label:'Research period',value:primary(period.name,locale),valueAlt:secondary(period.name,locale)})
      evidence.precision=record.geometry?.precision
      if(citationItems.length)evidence.citations=citationItems
      // Connections
      const relatedPolities=record.polityIds.map(id=>entityById.get(id)).filter(Boolean)
      if(relatedPolities.length)connections.push({heading:t.participants||'Participants',headingLabel:'participants',count:relatedPolities.length,items:relatedPolities.map(p=>({kind:'polity',id:p.id,record:p,name:primary(p.name,locale),sub:secondary(p.name,locale)}))})
      break
    }
    case 'culture':{
      typeLabel=t.searchKinds.culture||'Culture'
      dateLabel=record.date.from?`${record.date.from}${record.date.to!==record.date.from?`–${record.date.to}`:''} ${t.ce}`:t.yearPrecision||'year'
      description=primary(record.description,locale)
      descriptionAlt=locale==='kn'&&record.description?record.description.en:null
      summary=description?description.slice(0,160):null
      meta.push({label:t.stableId||'Stable ID',value:stableId})
      if(t.cultureCategories&&t.cultureCategories[record.category])meta.push({label:'Category',value:t.cultureCategories[record.category]})
      if(t.continuityValues&&t.continuityValues[record.continuity])meta.push({label:t.continuity||'Continuity',value:t.continuityValues[record.continuity]})
      if(record.placeNames&&record.placeNames.length)meta.push({label:t.culturalPlace||'Place',value:record.placeNames.map(v=>primary(v,locale)).join(', ')})
      if(record.traditionTags&&record.traditionTags.length)meta.push({label:'Traditions',value:record.traditionTags.join(', ')})
      evidence.precision=record.geometry?.precision
      if(citationItems.length)evidence.citations=citationItems
      // Connections
      const relatedPolities=record.polityIds.map(id=>entityById.get(id)).filter(Boolean)
      const relatedPeople=record.peopleIds.map(id=>personById.get(id)).filter(Boolean)
      const items=[...relatedPolities.map(p=>({kind:'polity',id:p.id,record:p,name:primary(p.name,locale),sub:secondary(p.name,locale)})),...relatedPeople.map(p=>({kind:'person',id:p.id,record:p,name:primary(p.name,locale),sub:secondary(p.name,locale)}))]
      if(items.length)connections.push({heading:t.participants||'Participants',headingLabel:'participants',count:items.length,items})
      break
    }
  }
  const statusText=(()=>{switch(reviewStatus){case'published':return t.reviewStatusPublished||'Published · reviewed';case'reviewed':return t.reviewStatusReviewed||'Reviewed';case'verified':return t.reviewStatusVerified||'Verified';case'needs-review':return t.reviewStatusNeedsReview||'Needs review';case'research-pending':return t.reviewStatusResearchPending||'Research pending';case'identified':return t.reviewStatusIdentified||'Identified';default:return reviewStatus}})()
  evidence.stableId=stableId
  evidence.authorityBadge=authority
  return {id:stableId,kind,name,nameAlt,typeLabel,dateLabel,description,descriptionAlt,summary,review:{status:reviewStatus,label:statusText},authority,stableId,meta,connections,evidence,actions:{viewFull:true,suggestCorrection:true}}
}

function MapViewport({scope,scopeReset,selectedEvent,selectedTerritory,selectedCulture,selectedWorkPosition,selectedPersonPosition,selectedInscription,selectedSearchPlace,comparisonPositions,comparing,preserveInitialMapView=false}){
  const map=useMap()
  const previous=useRef(null)
  useEffect(()=>{
    const eventPositions=regionalPoints(selectedEvent?.connectionPositions?.length?selectedEvent.connectionPositions:(selectedEvent?.coords?[selectedEvent.coords]:[]))
    const territory=regionalPoints(selectedTerritory?.positions)
    const focus=eventPositions.length>1?{kind:'bounds',id:selectedEvent.id,positions:eventPositions}:
      eventPositions.length===1?{kind:'point',id:selectedEvent.id,position:eventPositions[0]}:
      territory.length?{kind:'bounds',id:selectedTerritory.id,positions:territory}:
      selectedCulture?.coords?{kind:'point',id:selectedCulture.id,position:selectedCulture.coords}:
      selectedWorkPosition?{kind:'point',position:selectedWorkPosition}:
      selectedPersonPosition?{kind:'point',position:selectedPersonPosition}:
      selectedInscription?.coords?{kind:'point',id:selectedInscription.id,position:selectedInscription.coords}:
      selectedSearchPlace?.coords?{kind:selectedSearchPlace.overview?'overview':'point',position:selectedSearchPlace.coords}:null
    const next={scope,reset:scopeReset,comparing,focusKey:focus?JSON.stringify(focus):null}
    const action=timelineCameraAction(previous.current,next,preserveInitialMapView)
    previous.current=next
    if(!action)return
    map.stop()
    if(action==='stop')return
    if(action==='scope'){const target=mapViewForScope(scope);map.setView(target.center,target.zoom,{animate:true});return}
    if(action==='compare'){
      const points=regionalPoints(comparisonPositions)
      if(points.length)map.fitBounds(points,{padding:[45,45],maxZoom:6})
      return
    }
    if(focus.kind==='bounds')map.fitBounds(focus.positions,{padding:[45,45],maxZoom:mapZoomForPositions(focus.positions)})
    else if(focus.kind==='overview')map.setView([14.7,76.2],6.35,{animate:true})
    else {
      const targetZoom=mapZoomForPoint(focus.position)
      const currentZoom=map.getZoom()
      if(!map.getBounds().contains(focus.position)||currentZoom<targetZoom||currentZoom>targetZoom+1.25)map.setView(focus.position,targetZoom,{animate:true})
    }
  },[map,scope,scopeReset,selectedEvent,selectedTerritory,selectedCulture,selectedWorkPosition,selectedPersonPosition,selectedInscription,selectedSearchPlace,comparisonPositions,comparing,preserveInitialMapView])
  return null
}

function MapShareSync({onMapMove}){
  const map=useMap()
  useEffect(()=>{
    const sync=()=>{
      const center=map.getCenter()
      onMapMove({lat:center.lat,lng:center.lng,zoom:map.getZoom()})
    }
    map.on('moveend',sync)
    map.on('zoomend',sync)
    return()=>{map.off('moveend',sync);map.off('zoomend',sync)}
  },[map,onMapMove])
  return null
}

function MapResizeOnMode({active}){
  const map=useMap()
  useEffect(()=>{
    const timers=[0,120,320].map(delay=>window.setTimeout(()=>map.invalidateSize({pan:false}),delay))
    return()=>timers.forEach(timer=>window.clearTimeout(timer))
  },[map,active])
  return null
}

const featureCenter=feature=>{
  const points=[]
  const collect=value=>{if(Array.isArray(value)&&value.length>=2&&Number.isFinite(value[0])&&Number.isFinite(value[1]))points.push(value);else if(Array.isArray(value))value.forEach(collect)}
  collect(feature.geometry?.coordinates)
  if(!points.length)return null
  const lngs=points.map(point=>point[0]),lats=points.map(point=>point[1])
  return [(Math.min(...lats)+Math.max(...lats))/2,(Math.min(...lngs)+Math.max(...lngs))/2]
}

function LocalizedMapLabels({locale,capitalIds,districtGeojson,showDistricts,suppressLabels=false}){
  const map=useMap()
  const [zoom,setZoom]=useState(map.getZoom())
  useEffect(()=>{const update=()=>setZoom(map.getZoom());map.on('zoomend',update);return()=>map.off('zoomend',update)},[map])
  if(locale!=='kn'||suppressLabels)return null
  const capitalSet=new Set(capitalIds)
  const placeLabels=atlasData.places.filter(place=>{
    if(place.kind!=='settlement'||!place.name?.kn)return false
    const [lng,lat]=place.location?.coordinates||[]
    const inKarnataka=lat>=11&&lat<=19&&lng>=73.5&&lng<=78.5
    // Keep the map readable while travelling through the timeline. Capital
    // labels remain useful at normal zoom; locality labels appear only when
    // the user is deliberately close to the map.
    return inKarnataka&&(capitalSet.has(place.id)||zoom>=9)
  })
  const districtLabels=showDistricts&&zoom>=8.5?(districtGeojson?.features||[]).map(feature=>({id:feature.properties.id,name:feature.properties.districtName?.kn,center:featureCenter(feature)})).filter(item=>item.name&&item.center):[]
  // Labels are hover-only so they never sit over inscription, heritage or
  // event markers while a researcher is traversing the map. The capital dot
  // remains as a quiet orientation cue; the name appears on hover.
  return <>{placeLabels.map(place=>{const [lng,lat]=place.location.coordinates;const isCapital=capitalSet.has(place.id);return <CircleMarker key={`label-${place.id}`} center={[lat,lng]} radius={isCapital?4:2} pathOptions={isCapital?{color:'#4361ee',fillColor:'#fff',opacity:1,fillOpacity:1,weight:2}:{opacity:0,fillOpacity:0}}><Tooltip direction="right" offset={[5,0]} className={`map-name-label ${isCapital?'capital':''}`}>{place.name.kn}</Tooltip></CircleMarker>})}{districtLabels.map(district=><CircleMarker key={`district-label-${district.id}`} center={district.center} radius={2} pathOptions={{opacity:0,fillOpacity:0}}><Tooltip direction="center" className="map-name-label district">{district.name}</Tooltip></CircleMarker>)}</>
}

function GlobalSearch({locale,t,query,setQuery,filters,setFilters,results,onSelect}){
  const update=(key,value)=>setFilters(current=>({...current,[key]:value}))
  const closeResults=()=>{setQuery('');setFilters({kind:'all',century:'all',polity:'all',language:'all',script:'all',district:'all',review:'all'})}
  // On a phone the results sit over the map, so close them once a record is chosen and bring the map into view.
  const pickOnPhone=()=>{if(!window.matchMedia('(max-width: 720px)').matches)return;closeResults();requestAnimationFrame(()=>document.querySelector('.map-stage')?.scrollIntoView({behavior:'smooth',block:'start'}))}
  return <section className="global-search"><label><span>{t.searchAtlas}</span><input value={query} onChange={event=>setQuery(event.target.value)} placeholder={t.searchAtlasPlaceholder}/></label><details><summary>{t.researchFilters}</summary><div className="global-search-filters"><select aria-label={t.recordType} value={filters.kind} onChange={event=>update('kind',event.target.value)}><option value="all">{t.allRecordTypes}</option>{Object.entries(t.searchKinds).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select><select aria-label={t.century} value={filters.century} onChange={event=>update('century',event.target.value)}><option value="all">{t.allCenturies}</option>{Array.from({length:17},(_,index)=>index+4).map(value=><option key={value} value={value}>{value}{locale==='kn'?'ನೇ ಶತಮಾನ':'th century'}</option>)}</select><select aria-label={t.associatedKingdom} value={filters.polity} onChange={event=>update('polity',event.target.value)}><option value="all">{t.allKingdoms}</option>{atlasData.polities.map(polity=><option key={polity.id} value={polity.id}>{primary(polity.name,locale)}</option>)}</select><select aria-label={t.language} value={filters.language} onChange={event=>update('language',event.target.value)}><option value="all">{t.allLanguages}</option>{['Kannada','Sanskrit','Prakrit','Telugu','Persian','Arabic'].map(value=><option key={value}>{value}</option>)}</select><select aria-label={t.script} value={filters.script} onChange={event=>update('script',event.target.value)}><option value="all">{t.allScripts}</option>{['Old Kannada','Early Kannada','Kannada','Southern Brahmi','Nagari','Telugu'].map(value=><option key={value}>{value}</option>)}</select><select aria-label={t.allDistricts} value={filters.district} onChange={event=>update('district',event.target.value)}><option value="all">{t.allDistricts}</option>{atlasData.heritageAudits.map(audit=><option key={audit.id} value={audit.id}>{primary(audit.district,locale)}</option>)}</select><select aria-label={t.reviewStatus} value={filters.review} onChange={event=>update('review',event.target.value)}><option value="all">{t.allReviewStatuses}</option>{['draft','needs-review','reviewed','published','verified','partially-verified','identified','research-pending'].map(value=><option key={value}>{value}</option>)}</select><button onClick={()=>setFilters({kind:'all',century:'all',polity:'all',language:'all',script:'all',district:'all',review:'all'})}>{t.clearFilters}</button></div></details>{(query.trim()||Object.values(filters).some(value=>value!=='all'))&&<div className="global-search-results"><header><small>{results.length} {t.searchResults}</small><button type="button" className="global-search-close" aria-label={locale==='kn'?'ಮುಚ್ಚಿ':'Close'} onClick={closeResults}>×</button></header>{results.map(result=><button key={`${result.kind}-${result.id}`} onClick={()=>{onSelect(result);pickOnPhone()}}><span>{t.searchKinds[result.kind]}</span><strong>{primary(result.name,locale)}</strong><small>{secondary(result.name,locale)}{result.year?` · ${result.year} ${t.ce}`:''}{result.kind==='inscription'&&result.polityName?` · ${t.associatedKingdom}: ${primary(result.polityName,locale)}`:''}</small></button>)}{results.length===0&&<p>{t.noSearchResults}</p>}</div>}</section>
}

// Two-year comparison is built and working but hidden (little used); set true to bring the button back, or reuse it on another page.
const SHOW_YEAR_COMPARE=false
const rulerMarkCache={}
const rulerMarks=locale=>rulerMarkCache[locale]||(rulerMarkCache[locale]=timelineStories.filter(story=>story.storyKind==='event'&&Number.isFinite(story.year)).map(story=>({id:story.id,year:story.year,title:story.name?.[locale]||story.name?.en||''})))
function Timeline({year,setYear,compareYear,setCompareYear,onPreset,t,locale}){
  const comparing=compareYear!=null
  return <section className={`timeline-panel ${comparing?'compare':''}`}>{(comparing||SHOW_YEAR_COMPARE)&&<div className="timeline-head"><span>{comparing?t.yearA:t.historicalYear}</span>{comparing&&<strong>{timelineYearLabel(year,locale)}</strong>}{SHOW_YEAR_COMPARE&&<button className="compare-toggle" onClick={()=>setCompareYear(comparing?null:normalizeTimelineYear(Math.min(MAX_YEAR,year+50)))}>{comparing?t.closeComparison:t.compareYears}</button>}</div>}{comparing?<input aria-label={t.yearA} type="range" min={MIN_YEAR} max={MAX_YEAR} value={year} onChange={e=>setYear(normalizeTimelineYear(Number(e.target.value)))}/>:<TimeRuler year={year} min={MIN_YEAR} max={MAX_YEAR} onChange={v=>setYear(normalizeTimelineYear(v))} format={y=>timelineYearLabel(y,locale)} marks={rulerMarks(locale)} eras={timeEras(locale)} ariaLabel={t.historicalYear} locale={locale}/>}{comparing&&<div className="compare-row"><div className="timeline-head"><span>{t.yearB}</span><strong>{timelineYearLabel(compareYear,locale)}</strong></div><input aria-label={t.yearB} type="range" min={MIN_YEAR} max={MAX_YEAR} value={compareYear} onChange={e=>setCompareYear(normalizeTimelineYear(Number(e.target.value)))}/><div className="preset-list" aria-label={t.comparisonStories}>{comparisonPresets.map(preset=><button className="comparison-preset" key={preset.key} onClick={()=>onPreset(preset)}>{t[preset.key]}</button>)}</div></div>}</section>
}

function EventRail({locale,t,year,stories,selectedId,onSelect,onCategoryChange}){
  const [category,setCategory]=useState('all')
  const [query,setQuery]=useState('')
  const track=useRef(null)
  const [expanded,setExpanded]=useState(()=>typeof window==='undefined'||!window.matchMedia('(max-width: 720px), (max-height: 820px)').matches)
  useEffect(()=>{const query=window.matchMedia('(max-width: 720px), (max-height: 820px)');const follow=event=>setExpanded(!event.matches);query.addEventListener('change',follow);return()=>query.removeEventListener('change',follow)},[])
  const timelineCategories=['all','wars','freedom','unification','political','connections','people','literature','periodicals','artifacts','inscriptions','temples','monuments','heritage','reigns','territory','externalKingdoms','culture']
  const chooseCategory=value=>{setCategory(value);onCategoryChange?.(value)}
  const needle=query.trim().toLowerCase()
  const visibleStories=useMemo(()=>compactTimelineStories(stories.filter(story=>(category==='all'||story.storyCategory===category)&&(!needle||JSON.stringify(story).toLowerCase().includes(needle)))),[stories,category,needle])
  const isStorySelected=story=>story.id===selectedId||story.timelineGroupIds?.includes(selectedId)
  const selectedIndex=visibleStories.findIndex(isStorySelected)
  useEffect(()=>{
    const rail=track.current
    if(!rail||!visibleStories.length)return
    const nearest=visibleStories.reduce((best,story,index)=>Math.abs(story.year-year)<Math.abs(visibleStories[best].year-year)?index:best,0)
    const target=selectedIndex>=0&&Math.abs(visibleStories[selectedIndex].year-year)<=18?selectedIndex:nearest
    const card=rail.children[target]
    if(!card)return
    const bounds=rail.getBoundingClientRect(),item=card.getBoundingClientRect()
    if(item.left<bounds.left||item.right>bounds.right)rail.scrollLeft+=item.left-bounds.left
  },[year,visibleStories,selectedIndex,expanded])
  const primaryStory=story=>story.timelineGroupItems?.find(item=>item.id===selectedId)||story.timelineGroupItems?.[0]||story
  const moveSelection=event=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key)||!visibleStories.length)return;event.preventDefault();const current=selectedIndex<0?0:selectedIndex;const next=event.key==='Home'?0:event.key==='End'?visibleStories.length-1:Math.max(0,Math.min(visibleStories.length-1,current+(['ArrowLeft','ArrowUp'].includes(event.key)?-1:1)));onSelect(primaryStory(visibleStories[next]))}
  useEffect(()=>{const handler=event=>{if(!event.target.closest?.('.event-rail')||['INPUT','SELECT','TEXTAREA'].includes(event.target.tagName))return;moveSelection(event)};window.addEventListener('keydown',handler);return()=>window.removeEventListener('keydown',handler)},[selectedIndex,visibleStories,selectedId])
  const colorFor=story=>story.storyKind==='research-candidate'?'#b06a1f':story.storyKind==='event'?(story.storyCategory==='unification'?'#8a5a2b':story.reach?connectionColors[story.connectionCategory]:eventColors[story.type]||'#785f45'):story.storyKind==='literature'?cultureColors.literature:story.storyKind==='periodical'?'#5f6796':story.storyKind==='artifact'?'#8b5aa5':story.storyKind==='person'?'#b26a22':story.storyKind==='inscription'?'#9a6b24':story.storyKind==='reign'?'#315f91':story.storyKind==='territory'?territoryColors[story.classification]:story.storyKind==='external-kingdom'?story.color:story.storyCategory==='temples'?'#a65f24':cultureColors[story.category]||'#8b5aa5'
  const labelFor=story=>story.storyKind==='research-candidate'?t.researchCandidate:story.storyKind==='event'?(story.reach?t.connectionTypes[story.connectionCategory]:t.timelineCategories[story.storyCategory]):story.storyKind==='person'?`${t.timelineCategories.people} · ${story.contributionCount}`:story.storyKind==='inscription'?`${t.timelineCategories.inscriptions} · ${primary(story.storyPolityName,locale)}`:t.timelineCategories[story.storyCategory]||t.timelineCategories.history
  return <section className={`event-rail ${expanded?'':'is-collapsed'}`}><div className="event-rail-title"><strong>{t.timelineStories}</strong><div className="event-rail-actions">{expanded&&<label><span>{t.searchTimeline}</span><input aria-label={t.searchTimeline} value={query} onChange={event=>setQuery(event.target.value)} placeholder={t.searchTimelinePlaceholder}/></label>}<button className="event-rail-toggle" type="button" aria-expanded={expanded} aria-controls="timeline-stories-content" onClick={()=>setExpanded(value=>!value)}>{expanded?t.minimizeTimelineStories:t.showTimelineStories}<span aria-hidden="true">{expanded?'▾':'▴'}</span></button></div></div>{expanded&&<div id="timeline-stories-content"><select className="timeline-category-select" aria-label={t.timelineCategoryLabel} value={category} onChange={event=>chooseCategory(event.target.value)}>{timelineCategories.map(value=><option key={value} value={value}>{t.timelineCategories[value]}</option>)}</select><div className="timeline-filters">{timelineCategories.map(value=><button key={value} className={category===value?'active':''} onClick={()=>chooseCategory(value)}><span aria-hidden="true">{value==='all'?'':objectIcon(value==='temples'?'temple':value==='monuments'?'monument':value==='wars'?'war':value==='freedom'?'person':value==='connections'?'connection':value==='inscriptions'?'inscription':value==='people'?'person':value==='reigns'?'reign':value==='territory'||value==='externalKingdoms'?'territory':value==='periodicals'?'literature':value==='artifacts'?'artifact':value)}</span>{t.timelineCategories[value]}</button>)}</div><div className="event-track" ref={track}>{visibleStories.map(story=>{const kind=objectKindFor(story);const storyDate=story.date||{};const periodText=(story.storyKind==='reign'||story.storyKind==='external-kingdom')&&storyDate.to!=null?`${timelineYearLabel(storyDate.from,locale)}–${timelineYearLabel(storyDate.to,locale)}`:`${storyDate.precision==='circa'?(locale==='kn'?'ಸು. ':'c. '):''}${timelineYearLabel(story.year,locale)}`;const groupCount=story.timelineGroupCount||1;return <button key={story.timelineCardId||`${story.storyKind}-${story.id}`} data-story-category={story.storyCategory} className={`${story.storyKind} ${story.reach?'connection-event':''} ${groupCount>1?'compact-group':''} ${isStorySelected(story)?'selected':''} ${Math.abs(story.year-year)<=18?'near':''}`} onClick={()=>onSelect(primaryStory(story))} style={{'--event-color':colorFor(story)}} title={groupCount>1?story.timelineGroupItems.map(item=>primary(item.name,locale)).join(' · '):undefined}><i aria-hidden="true"><span>{objectIcon(kind)}</span></i><span>{periodText}</span><strong title={primary(story.name,locale)}>{primary(story.name,locale)}</strong>{(story.storyKind!=='research-candidate'||groupCount>1)&&<em>{story.storyKind==='research-candidate'?'':labelFor(story)}{groupCount>1?`${story.storyKind==='research-candidate'?'':' · '}+${groupCount-1}`:''}</em>}<small className="story-more" aria-hidden="true">{locale==='kn'?'ಇನ್ನಷ್ಟು ›':'More ›'}</small></button>})}{visibleStories.length===0&&<p className="timeline-empty">{t.noTimelineStories}</p>}</div></div>}</section>
}

function BceResearchContext({locale,t,year,onOpenEpigraphy}){
  const candidates=bceResearchStories.filter(item=>year>=-item.date.from&&year<=-item.date.to)
  return <aside className="detail-panel bce-research-context"><div className="detail-accent"></div><div className="review-badge needs-review">{t.researchCandidate}</div><p className="eyebrow">{timelineYearLabel(year,locale)}</p><h2>{t.bceResearchTitle}</h2><p>{t.noPublishedPolity}</p><p className="bce-safety-note">{t.bceResearchNote}</p>{candidates.length>0&&<div className="bce-candidate-list">{candidates.map(item=><article key={item.id}><strong>{primary(item.name,locale)}</strong><span>{Math.abs(item.date.from)}–{Math.abs(item.date.to)} {t.bce}</span><small>{primary(item.district,locale)} · {item.promotionReview.completedEvidence.length}/{item.promotionReview.requiredEvidence.length}</small></article>)}</div>}<button className="return-detail" onClick={onOpenEpigraphy}>{t.openEpigraphy}</button></aside>
}

function EvidenceChecks({verification,t}){
  const checks=verification.verificationChecks
  if(!checks)return null
  return <div className="evidence-checks" aria-label={t.verificationChecks}><strong>{t.verificationChecks}</strong>{[['photoLicence',t.photoLicenceCheck],['protectionRegister',t.protectionRegisterCheck],['managingAuthority',t.managerCheck],['currentCondition',t.conditionCheck]].map(([key,label])=><span key={key} className={checks[key]?.status||'not-provided'}><i>{checks[key]?.status==='verified'||checks[key]?.status==='matched'||checks[key]?.status==='identified'?'✓':'!'}</i>{label}: {t.checkStatusLabels[checks[key]?.status]||checks[key]?.status}</span>)}</div>
}

function AuditMapViewport({points}){
  const map=useMap(),pointKey=points.map(point=>point.join(',')).join('|')
  useEffect(()=>{if(points.length>1)map.fitBounds(points,{padding:[24,24],maxZoom:8});else if(points[0])map.setView(points[0],7)},[map,pointKey])
  return null
}

function AuditMap({kind,locale,t,districtGeojson,heritageSites=[],inscriptions=[],candidates=[]}){
  const isDistricts=kind==='districts'
  const markers=useMemo(()=>isDistricts?heritageSites.map(site=>{const point=site.verification?.coordinates;return point&&Number.isFinite(point.latitude)&&Number.isFinite(point.longitude)?{id:site.id,coords:[point.latitude,point.longitude],name:site.name,context:site.district,kind:'heritage',status:site.verification.verificationStatus,category:site.category}:null}).filter(Boolean):[...inscriptions.map(item=>{const place=placeById.get(item.placeId),[lng,lat]=place?.location?.coordinates||[];return Number.isFinite(lat)&&Number.isFinite(lng)?{id:item.id,coords:[lat,lng],name:item.name,context:place?.name,kind:'inscription',status:item.review?.status,year:item.date?.from}:null}),...candidates.map(item=>{const point=item.resolution?.coordinates||item.coordinates;return point&&Number.isFinite(point.latitude)&&Number.isFinite(point.longitude)?{id:item.id,coords:[point.latitude,point.longitude],name:item.name,context:item.place,kind:'candidate',status:item.review?.status||'needs-review',year:item.date?.from}:null}).filter(Boolean)],[isDistricts,heritageSites,inscriptions,candidates])
  const title=isDistricts?(locale==='kn'?'ಜಿಲ್ಲಾ ಪರಂಪರೆ ಸ್ಥಳ ನಕ್ಷೆ':'District heritage sites map'):(locale==='kn'?'ಜಿಲ್ಲಾವಾರು ಶಾಸನ ನಕ್ಷೆ':'District inscription map')
  const note=isDistricts?(locale==='kn'?'ಪರಿಶೀಲನಾ ಅಭ್ಯರ್ಥಿಗಳ ಸ್ಥಳಗಳನ್ನು ನಕ್ಷೆಯಲ್ಲಿ ಹೋಲಿಸಿ; ಸ್ಥಿತಿ ಮತ್ತು ಆಕರವನ್ನು ಕೆಳಗಿನ ಪಟ್ಟಿಯಲ್ಲಿ ತೆರೆಯಿರಿ.':'Compare mapped heritage candidates; open the status and sources in the list below.'):(locale==='kn'?'ನಕ್ಷೆಯ ಗುರುತುಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಿ ಸಂಬಂಧಿತ ಜಿಲ್ಲೆ ಮತ್ತು ಶಾಸನ候 ಅಭ್ಯರ್ಥಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.':'Use the markers to compare mapped inscriptions and candidate locations by district.')
  return <section className={`audit-map audit-map-${kind}`} aria-label={title}><div className="audit-map-heading"><div><p className="eyebrow">{locale==='kn'?'ನಕ್ಷೆ ವೀಕ್ಷಣೆ':'Map view'}</p><h3>{title}</h3><p>{note}</p></div><span>{markers.length} {locale==='kn'?'ಸ್ಥಳಗಳು':'locations'}</span></div><MapContainer center={[15.3,75.7]} zoom={6} minZoom={5} scrollWheelZoom={false}><AuditMapViewport points={markers.map(marker=>marker.coords)}/><TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>{isDistricts&&districtGeojson&&<GeoJSON interactive={false} data={districtGeojson} style={{color:'#8790b5',weight:1,fillColor:'#e8ebff',fillOpacity:.12,dashArray:'4 5'}}/>}{markers.map(marker=>{const pending=!reviewedStatuses.has(marker.status);return <CircleMarker key={marker.id} center={marker.coords} radius={marker.kind==='candidate'?5:4} pathOptions={{color:pending?'#b06a1f':'#3f37c9',fillColor:pending?'#fff0c9':'#5361c9',fillOpacity:pending?.55:.9,weight:pending?3:1.5,dashArray:pending?'3 4':null}}><Popup><strong>{primary(marker.name,locale)}</strong><br/><small>{primary(marker.context,locale)}{marker.year?` · ${marker.year} ${locale==='kn'?'ಕ್ರಿ.ಶ.':'CE'}`:''}</small><br/><span>{pending?t.pendingHumanReview:marker.kind==='heritage'?t.verificationLabels[marker.status]||marker.status:marker.kind==='candidate'?(locale==='kn'?'ಸಂಶೋಧನಾ ಅಭ್ಯರ್ಥಿ':'Research candidate'):(locale==='kn'?'ನಕ್ಷೆಗೊಳಿಸಿದ ಶಾಸನ':'Mapped inscription')}</span></Popup></CircleMarker>})}</MapContainer><div className="audit-map-legend"><span><i className="audit-map-dot mapped"></i>{isDistricts?(locale==='kn'?'ಪರಂಪರೆ ಅಭ್ಯರ್ಥಿ':'Heritage candidate'):(locale==='kn'?'ನಕ್ಷೆಗೊಳಿಸಿದ ಶಾಸನ':'Mapped inscription')}</span><span><i className="audit-map-dot candidate"></i>{t.pendingHumanReview}</span>{isDistricts&&<span><i className="audit-map-boundary"></i>{locale==='kn'?'ಜಿಲ್ಲಾ ಗಡಿ':'District boundary'}</span>}</div></section>
}

function DistrictAuditSection({locale,t,districtGeojson}){
  const categories=Object.keys(atlasData.heritageAudits[0]?.categoryCoverage||{})
  const [category,setCategory]=useState('all')
  const [authority,setAuthority]=useState('all')
  const [auditQuery,setAuditQuery]=useState('')
  const needle=auditQuery.trim().toLowerCase()
  const filtered=atlasData.heritageAudits.map(audit=>({...audit,prioritySites:audit.prioritySites.filter(site=>{
    const haystack=`${audit.district.en} ${audit.district.kn} ${site.name.en} ${site.name.kn} ${site.category} ${t.heritageCategoryLabels[site.category]||''}`.toLowerCase()
    return (!needle||haystack.includes(needle))&&(category==='all'||site.category===category)&&(authority==='all'||heritageAuthorityTags(site).includes(authority))
  })})).filter(audit=>audit.prioritySites.length)
  const allSites=filtered.flatMap(audit=>audit.prioritySites.map(site=>({...site,district:audit.district,auditId:audit.id})))
  const resolved=allSites.filter(site=>site.verification.verificationStatus!=='research-pending').length
  return <section className="district-audit" id="district-audit"><div className="audit-head"><div><p className="eyebrow">{t.seeded} · 31 · {resolved}/{allSites.length} {t.candidatesResolved}</p><h2>{t.districtAuditTitle}</h2><p>{t.districtAuditIntro}</p></div><label><span>{t.searchDistricts}</span><input value={auditQuery} onChange={event=>setAuditQuery(event.target.value)} placeholder={t.searchDistricts}/></label></div><AuditMap kind="districts" locale={locale} t={t} districtGeojson={districtGeojson} heritageSites={allSites}/><div className="audit-filters"><button className={category==='all'?'active':''} onClick={()=>setCategory('all')}>{t.allCategories}</button>{categories.map(value=><button key={value} className={category===value?'active':''} onClick={()=>setCategory(value)}>{t.heritageCategoryLabels[value]}</button>)}<select aria-label={t.heritageAuthorityFilter} value={authority} onChange={event=>setAuthority(event.target.value)}>{Object.entries(t.heritageAuthorityLabels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></div><p className="audit-count"><strong>{filtered.length}</strong> {t.districtsShown}</p><div className="audit-grid">{filtered.map(audit=><article key={audit.id}><div className="audit-card-head"><div><h3>{primary(audit.district,locale)}</h3><p>{secondary(audit.district,locale)}</p></div><span>{t.heritageRegionLabels[audit.region]||audit.region}</span></div><div className="coverage-strip">{categories.map(value=><i key={value} className={audit.categoryCoverage[value]} title={`${t.heritageCategoryLabels[value]}: ${t[audit.categoryCoverage[value]]||audit.categoryCoverage[value]}`}></i>)}</div><div className="audit-sites">{audit.prioritySites.filter(site=>(category==='all'||site.category===category)&&(authority==='all'||heritageAuthorityTags(site).includes(authority))).map(site=>{const verification=site.verification;const photo=verification.photographs[0];const authorityLabels=heritageAuthorityTags(site).map(tag=>t.heritageAuthorityLabels[tag]).join(' · ');return <details key={site.id} className={`heritage-site ${verification.verificationStatus}`}><summary><span>{t.heritageCategoryLabels[site.category]}</span><strong>{primary(site.name,locale)}</strong><small>{secondary(site.name,locale)} · {t.verificationLabels[verification.verificationStatus]} · {authorityLabels}</small></summary><div className="site-evidence">{photo&&<figure><img loading="lazy" src={photo.url} alt={primary(site.name,locale)}/><figcaption><a href={photo.sourceUrl} target="_blank" rel="noreferrer">{t.photoSource}</a> · {photo.credit} · {photo.licenseStatus}</figcaption></figure>}<EvidenceChecks verification={verification} t={t}/><p><b>{t.heritageAuthorityFilter}</b> {authorityLabels}</p>{verification.coordinates&&<p><b>{t.coordinates}</b>{verification.coordinates.latitude.toFixed(5)}, {verification.coordinates.longitude.toFixed(5)} · {verification.coordinates.precision}</p>}{verification.constructionPhases.map((phase,index)=><p key={index}><b>{t.constructionPhase}</b>{primary(phase.name,locale)} · {evidenceDateLabel(phase.date,locale)}</p>)}<p><b>{t.protectionStatus}</b>{verification.protectionStatus.length?verification.protectionStatus.map(item=>primary(item.designation,locale)).join(', '):t.researchPending}</p><p><b>{t.managingAuthority}</b>{verification.managingAuthorities.length?verification.managingAuthorities.map(item=>primary(item.name,locale)).join(', '):t.researchPending}</p><div className="site-citations">{verification.siteCitations.map((citation,index)=><a key={index} href={citation.url} target="_blank" rel="noreferrer">{localizedCitationTitle(citation,locale)} ↗</a>)}</div><small>{primary(verification.verificationNote,locale)}</small></div></details>})}</div><p className="audit-note">{primary(audit.methodologyNote,locale)}</p></article>)}</div></section>
}

const heritageDistrictKey=value=>canonicalDistrictId(value)||`source:${typeof value==='object'?(value.en||value.kn):value}`

function HeritageInventorySection({locale,t}){
  const [query,setQuery]=useState('')
  const [limit,setLimit]=useState(24)
  const [protection,setProtection]=useState('all')
  const [district,setDistrict]=useState('all')
  const needle=query.trim().toLowerCase()
  const districtRecords=new Map(atlasData.heritageInventoryLeads.map(item=>[heritageDistrictKey(item.district),item.district]))
  const districtKeys=[...districtRecords.keys()].sort((a,b)=>canonicalDistrictName(districtRecords.get(a),locale).localeCompare(canonicalDistrictName(districtRecords.get(b),locale),locale))
  const matches=atlasData.heritageInventoryLeads.filter(item=>{const localizedSearch=`${canonicalDistrictName(item.district,locale)} ${t.heritageCategoryLabels[item.category]||''}`.toLowerCase();return (!needle||JSON.stringify(item).toLowerCase().includes(needle)||localizedSearch.includes(needle))&&(protection==='all'||item.protectionLevel===protection)&&(district==='all'||heritageDistrictKey(item.district)===district)})
  const sources=new Map(atlasData.heritageInventoryLeads.map(item=>[item.sourceId,item.sourceUrl]))
  const resetLimit=()=>setLimit(24)
  return <section className="heritage-inventory-section"><div className="heritage-inventory-head"><div><p className="eyebrow">{locale==='kn'?'ಸಂಶೋಧನಾ ಸಮಗ್ರ ಪಟ್ಟಿ · ಪರಿಶೀಲನೆ ಬಾಕಿ':'Research inventory · needs review'}</p><h2>{locale==='kn'?'ದೇವಾಲಯ, ಕೋಟೆ ಮತ್ತು ಸ್ಮಾರಕ ಅನ್ವೇಷಣಾ ಪಟ್ಟಿ':'Temple, fort and monument discovery inventory'}</h2><p>{locale==='kn'?'ಆಕರ ಪಟ್ಟಿಗಳಿಂದ ಆಮದು ಮಾಡಿದ ಅಭ್ಯರ್ಥಿಗಳು. ಪ್ರಾಧಿಕಾರದ ಪಟ್ಟಿ, ನಿರ್ದೇಶಾಂಕ, ಕಾಲ–ವಂಶ ಸಂಬಂಧ ಮತ್ತು ಪ್ರಸ್ತುತ ಸ್ಥಿತಿಯೊಂದಿಗೆ ಹೊಂದಿದ ನಂತರವೇ ಪರಿಶೀಲಿತ ತಾಣವಾಗಿ ಉತ್ತೇಜಿಸಲಾಗುತ್ತದೆ.':'Candidates imported from attributed discovery and authority lists. A record is promoted as verified only after its authority register, coordinates, chronology, attribution and present condition are reconciled.'}</p></div><label><span>{t.searchDistricts}</span><input value={query} onChange={event=>{setQuery(event.target.value);resetLimit()}} placeholder={locale==='kn'?'ಜಿಲ್ಲೆ, ತಾಣ, ವರ್ಗ…':'District, site, category…'}/></label></div><div className="heritage-inventory-filters"><label><span>{t.heritageInventoryProtection}</span><select value={protection} onChange={event=>{setProtection(event.target.value);resetLimit()}}>{Object.entries(t.heritageInventoryProtectionLabels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label><label><span>{t.heritageInventoryDistrict}</span><select value={district} onChange={event=>{setDistrict(event.target.value);resetLimit()}}><option value="all">{t.allDistricts}</option>{districtKeys.map(value=><option key={value} value={value}>{canonicalDistrictName(districtRecords.get(value),locale)}</option>)}</select></label></div><div className="heritage-inventory-stats"><span><b>{matches.length}</b>{locale==='kn'?'ಹೊಂದುವ ಅಭ್ಯರ್ಥಿಗಳು':'matching candidates'}</span><span><b>{atlasData.heritageInventoryLeads.length}</b>{locale==='kn'?'ಒಟ್ಟು ಆಮದು':'total imported'}</span><span><b>{sources.size}</b>{locale==='kn'?'ಮೂಲ ಪಟ್ಟಿಗಳು':'source lists'}</span></div><details className="heritage-inventory-sources"><summary>{locale==='kn'?'ಆಕರ ಪಟ್ಟಿಗಳನ್ನು ನೋಡಿ':'View source indexes'}</summary><div>{[...sources].map(([sourceId,url])=><a key={sourceId} href={url} target="_blank" rel="noreferrer">{sourceId.replace('src-wikipedia-heritage-','').replaceAll('-',' ')} ↗</a>)}</div></details><div className="heritage-inventory-preview" tabIndex={0} role="region" aria-label={locale==='kn'?'ಆಮದು ಮಾಡಿದ ಸ್ಮಾರಕ ಪಟ್ಟಿ':'Imported monument inventory'}>{matches.slice(0,limit).map(item=>{const protectionLabel=t.heritageInventoryProtectionLabels[item.protectionLevel]||item.protectionLevel;return <article key={item.id}><span>{t.heritageCategoryLabels[item.category]||item.category} · {canonicalDistrictName(item.district,locale)}</span><strong>{primary(item.name,locale)}</strong><small>{item.locationLabel||t.researchPending}</small><b className={`heritage-protection-badge ${item.protectionLevel}`}>{protectionLabel}</b>{item.registryId&&<small>{t.heritageRegistryId}: {item.registryId}</small>}{item.designationStatus==='unverified'&&<em>{t.heritageDesignationUnverified}</em>}<em>{t.pendingHumanReview}</em></article>})}</div>{limit<matches.length&&<button className="inventory-load-more" onClick={()=>setLimit(value=>value+24)}>{locale==='kn'?`ಇನ್ನೂ 24 ದಾಖಲೆಗಳನ್ನು ತೋರಿಸಿ · ${matches.length-limit} ಬಾಕಿ`:`Show 24 more · ${matches.length-limit} remaining`}</button>}</section>
}

function ReviewCandidatePopup({item,locale,t,compact=false}){
  return <div className={`review-candidate-popup ${compact?'compact':''}`}><strong>{primary(item.name,locale)}</strong>{!compact&&secondary(item.name,locale)&&<><br/><span>{secondary(item.name,locale)}</span></>}<br/><b>{t.reviewCandidateCategory}:</b> {t.reviewCategoryLabels[item.recordKind]||item.recordKind}{!compact&&<>{item.startYear!=null&&<><br/>{timelineYearLabel(item.startYear,locale)}{item.endYear!=null&&item.endYear!==item.startYear?`–${timelineYearLabel(item.endYear,locale)}`:''}</>}{item.placeLabel&&<><br/>{primary(item.placeLabel,locale)}</>}<br/><small>{primary(item.description,locale)||t.publicReviewNote}</small>{item.sourceTitle&&<><br/>{item.sourceUrl?<SourceLink href={item.sourceUrl} label={primary(item.sourceTitle,locale)} locale={locale}/>:primary(item.sourceTitle,locale)}{item.sourceLocator&&<><br/><small>{item.sourceLocator}</small></>}{recordAuthorityCited(item,sourceTiers)&&<ProvenanceBadge tier="authority" locale={locale} short/>}</>}</>}<br/><a href="#contribute">{t.contributeReview} →</a></div>
}

// Query parameters that belong to one page; they are removed when the reader moves to another page.
const PAGE_PARAMS={game:['aata-paata'],puzzle:['aata-paata'],quiz:['aata-paata'],person:['people','freedom'],writer:['authors'],work:['literature'],freedomEvent:['freedom'],freedomDistrict:['freedom'],species:['species','aata-paata'],contributeType:['contribute'],contributeTarget:['contribute'],contributeName:['contribute'],contributeAction:['contribute']}
const ACTIVITY_OF={atlas:'explore',trails:'experience',relations:'explore','india-relations':'india',people:'explore',press:'explore',freedom:'explore',literature:'research',authors:'research',climate:'nature',education:'explore',globe:'explore',epigraphy:'research',coins:'research',scripts:'research',fonts:'research',recreation:'experience',kale:'experience',food:'experience',donate:'community','india-research':'india','india-inscriptions':'india','india-languages':'india','india-sources':'india','india-failures':'india','district-history':'districts','district-audit':'districts','inscription-audit':'districts','district-inventory':'districts',geography:'nature',species:'nature',migration:'nature','data-wanted':'community',licenses:'community',research:'community','research-tasks':'community',evidence:'community',about:'community',contact:'community',contribute:'community',profile:'community',reviews:'community',operations:'community',admin:'community'}
const NAV_HINTS={atlas:['Map and timeline of dynasties','ರಾಜವಂಶಗಳ ನಕ್ಷೆ ಮತ್ತು ಕಾಲರೇಖೆ'],dynasties:['Every dynasty’s area, shareable','ಪ್ರತಿ ರಾಜವಂಶದ ಪ್ರದೇಶ, ಹಂಚಿಕೊಳ್ಳಬಹುದು'],'who-ruled':['Dynasties recorded near a place, in time order','ಒಂದು ಸ್ಥಳದ ಹತ್ತಿರ ದಾಖಲಾದ ರಾಜವಂಶಗಳು, ಕಾಲಕ್ರಮದಲ್ಲಿ'],'karnataka-history':['The name Karnataka and its divisions, 1657 to 1997','ಕರ್ನಾಟಕ ಹೆಸರು ಮತ್ತು ಆಡಳಿತ ವಿಭಾಗಗಳು, 1657–1997'],trails:['Guided story paths','ಮಾರ್ಗದರ್ಶಿತ ಕಥಾಮಾರ್ಗಗಳು'],relations:['Karnataka’s ties with India and the world','ಭಾರತ-ಜಗತ್ತಿನೊಂದಿಗೆ ಕರ್ನಾಟಕದ ಸಂಬಂಧ'],'india-relations':['India’s trade, diplomacy and travel','ಭಾರತದ ವ್ಯಾಪಾರ, ರಾಜತಾಂತ್ರಿಕತೆ'],people:['Rulers, poets and thinkers','ದೊರೆಗಳು, ಕವಿಗಳು, ಚಿಂತಕರು'],freedom:['Fighters and movements','ಹೋರಾಟಗಾರರು, ಚಳವಳಿಗಳು'],press:['Newspapers, magazines, editors','ಪತ್ರಿಕೆಗಳು, ಸಂಪಾದಕರು'],literature:['Works and authors by era','ಯುಗಾನುಸಾರ ಕೃತಿಗಳು'],education:['Old and current universities and institutions','ಹಳೆಯ ಮತ್ತು ಇಂದಿನ ವಿಶ್ವವಿದ್ಯಾಲಯ, ಸಂಸ್ಥೆಗಳು'],globe:['Connections on a turning globe, by year','ತಿರುಗುವ ಭೂಗೋಳದಲ್ಲಿ ವರ್ಷವಾರು ಸಂಬಂಧಗಳು'],climate:['District rainfall and temperature since 1981','ಜಿಲ್ಲೆವಾರು ಮಳೆ ಮತ್ತು ತಾಪಮಾನ, ೧೯೮೧ರಿಂದ'],authors:['Men and women writers, their works and birthplaces','ಕವಿ–ಲೇಖಕ, ಕೃತಿ ಮತ್ತು ಜನ್ಮಸ್ಥಳ'],epigraphy:['Search inscriptions and texts','ಶಾಸನ, ಪಠ್ಯ ಹುಡುಕಾಟ'],coins:['Coin types, mints, rulers','ನಾಣ್ಯ, ಟಂಕಸಾಲೆ, ದೊರೆಗಳು'],scripts:['How scripts evolved','ಲಿಪಿಗಳ ವಿಕಾಸ'],fonts:['Typefaces of the dynasties','ರಾಜವಂಶಗಳ ಫಾಂಟ್‌ಗಳು'],recreation:['Old games, festivals and leisure','ಹಳೆಯ ಆಟ, ಹಬ್ಬ, ವಿನೋದ'],kale:['Kamsale, Veeragase, Gorava Kunita and more','ಕಂಸಾಳೆ, ವೀರಗಾಸೆ, ಗೊರವರ ಕುಣಿತ ಮುಂತಾದವು'],food:['Old recipes, daily food and festival meals','ಹಳೆಯ ಅಡುಗೆ, ದಿನನಿತ್ಯದ ಊಟ, ಹಬ್ಬದ ಊಟ'],'india-research':['India history data and wider context','ಭಾರತ ಇತಿಹಾಸ ದತ್ತಾಂಶ ಮತ್ತು ವಿಶಾಲ ಸಂದರ್ಭ'],'india-inscriptions':['Inscription index across India','ಭಾರತದಾದ್ಯಂತ ಶಾಸನ ಸೂಚಿ'],'india-languages':['Languages and scripts through time (unverified)','ಕಾಲದಲ್ಲಿ ಭಾಷೆ-ಲಿಪಿಗಳು (ಪರಿಶೀಲನೆ ಆಗಿಲ್ಲ)'],'india-sources':['Underlying source candidates','ಮೂಲ ಆಕರ ಅಭ್ಯರ್ಥಿಗಳು'],'district-history':['Origins and local leads by district','ಜಿಲ್ಲಾವಾರು ಮೂಲ, ಸ್ಥಳೀಯ ಸುಳಿವು'],'district-audit':['Priority heritage sites','ಆದ್ಯತೆಯ ಪರಂಪರೆ ತಾಣಗಳು'],'inscription-audit':['Inscriptions audited by district','ಜಿಲ್ಲಾವಾರು ಶಾಸನ ಪರಿಶೀಲನೆ'],'district-inventory':['Imported monument lists','ಆಮದು ಸ್ಮಾರಕ ಪಟ್ಟಿಗಳು'],geography:['Land, rivers and nature','ನೆಲ, ನದಿ, ನಿಸರ್ಗ'],species:['Birds, animals, plants','ಪಕ್ಷಿ, ಪ್ರಾಣಿ, ಸಸ್ಯ'],migration:['Where migratory birds come from','ವಲಸೆ ಹಕ್ಕಿಗಳು ಎಲ್ಲಿಂದ ಬರುತ್ತವೆ'],'data-wanted':['Sources we are looking for','ನಮಗೆ ಬೇಕಾದ ಆಕರಗಳು'],licenses:['What each kind of data is licensed under','ಪ್ರತಿ ದತ್ತಾಂಶದ ಪರವಾನಗಿ'],research:['Sources and collaborations','ಆಕರ, ಸಹಯೋಗ'],'research-tasks':['Open tasks to help with','ನೆರವಾಗಬಹುದಾದ ಕಾರ್ಯ'],evidence:['How claims are verified','ಪರಿಶೀಲನಾ ವಿಧಾನ'],about:['The project and team','ಯೋಜನೆ, ತಂಡ'],contact:['Reach the team','ತಂಡವನ್ನು ಸಂಪರ್ಕಿಸಿ'],contribute:['Add or correct a record','ದಾಖಲೆ ಸೇರಿಸಿ/ತಿದ್ದಿ'],donate:['Support the atlas','ಅಟ್ಲಸ್ ಬೆಂಬಲಿಸಿ'],profile:['Your contributions','ನಿಮ್ಮ ಕೊಡುಗೆಗಳು'],reviews:['Records awaiting review','ಪರಿಶೀಲನೆ ಬಾಕಿ'],operations:['Manage members','ಸದಸ್ಯರ ನಿರ್ವಹಣೆ'],admin:['Manage datasets','ದತ್ತಾಂಶ ನಿರ್ವಹಣೆ']}
ACTIVITY_OF['aata-paata']='experience';ACTIVITY_OF.exam='experience';ACTIVITY_OF['trading-posts']='explore';ACTIVITY_OF['year-sheet']='explore';ACTIVITY_OF['historical-maps']='explore'
ACTIVITY_OF.account='community';ACTIVITY_OF.admin='community'
NAV_HINTS['historical-maps']=['Old maps of India, free to view, with their sources','ಭಾರತದ ಹಳೆಯ ನಕ್ಷೆಗಳು, ಆಕರ ಸಹಿತ']
NAV_HINTS['year-sheet']=['One printable page for any year: map, inset, sources','ಯಾವುದೇ ವರ್ಷದ ಮುದ್ರಣ ಹಾಳೆ: ನಕ್ಷೆ, ಒಳನಕ್ಷೆ, ಆಕರ']
NAV_HINTS['trading-posts']=['European forts and factories, dated and sourced','ಯುರೋಪಿಯನ್ ಕೋಟೆ, ಕಚೇರಿಗಳು: ದಿನಾಂಕ, ಆಕರ ಸಹಿತ']
NAV_HINTS.exam=['Practice questions from reviewed atlas records','ಅಟ್ಲಸ್ ದಾಖಲೆಗಳ ಅಭ್ಯಾಸ ಪ್ರಶ್ನೆಗಳು']
NAV_HINTS['aata-paata']=['Play and learn from atlas data','ಅಟ್ಲಸ್ ದತ್ತಾಂಶದೊಂದಿಗೆ ಆಡಿ ಕಲಿ']

function PublicDataDepth({t}){
  const compactTotal=new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1}).format(publicDataDepth.totalRecords)
  const summaryLabel=`${t.dataDepth}: ${publicDataDepth.totalRecords.toLocaleString('en-IN')} ${t.publicRecords}`
  return <details className="public-data-depth"><summary aria-label={summaryLabel} title={summaryLabel}><span aria-hidden="true">◫</span><b>{compactTotal}</b></summary><div className="public-data-depth-panel" aria-label={t.dataDepth}><strong>{t.dataDepth}</strong><span><b>{publicDataDepth.totalRecords.toLocaleString('en-IN')}</b> {t.publicRecords}</span><span><b>{publicDataDepth.researchLeads.toLocaleString('en-IN')}</b> {t.publicResearchLeads}</span><span><b>{publicDataDepth.geographyRecords.toLocaleString('en-IN')}</b> {t.publicGeographyRecords}</span><span><b>{publicDataDepth.sources.toLocaleString('en-IN')}</b> {t.publicSources}</span><span><b>{publicDataDepth.relationships.toLocaleString('en-IN')}</b> {t.publicRelationships}</span><span><b>{publicDataDepth.inscriptions.toLocaleString('en-IN')}</b> {t.publicInscriptions}</span><span><b>{publicDataDepth.karnatakaLinkedNonKannadaInscriptions.toLocaleString('en-IN')}</b> {t.publicCrossLanguageInscriptions}</span></div></details>
}

function InscriptionAuditSection({locale,t,onChooseInscription,districtGeojson}){
  const [status,setStatus]=useState('all')
  const [auditQuery,setAuditQuery]=useState('')
  const seeded=atlasData.inscriptionAudits.filter(audit=>audit.inscriptionIds.length>0).length
  const candidateDistricts=atlasData.inscriptionAudits.filter(audit=>audit.priorityCandidates.length>0).length
  const candidateCount=atlasData.inscriptionAudits.reduce((total,audit)=>total+audit.priorityCandidates.length,0)
  const needle=auditQuery.toLowerCase()
  const records=atlasData.inscriptionAudits.filter(audit=>(status==='all'||audit.auditStatus===status)&&`${audit.district.en} ${audit.district.kn} ${audit.inscriptionIds.map(id=>primary(inscriptionById.get(id)?.name,locale)).join(' ')} ${audit.priorityCandidates.flatMap(item=>[item.name.en,item.name.kn,item.place.en,item.place.kn]).join(' ')}`.toLowerCase().includes(needle))
  const dateLabel=date=>date.precision==='unknown'?(locale==='kn'?'ದಿನಾಂಕ ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ':'Date under review'):`${date.precision==='circa'?(locale==='kn'?'ಸು. ':'c. '):''}${date.from}${date.to!==date.from?`–${date.to}`:''} ${date.era==='BCE'?(locale==='kn'?'ಕ್ರಿ.ಪೂ.':'BCE'):(locale==='kn'?'ಕ್ರಿ.ಶ.':'CE')}`
  return <section className="inscription-audit" id="inscription-audit">
    <div className="inscription-audit-head"><div><p className="eyebrow">{seeded}/31 {t.districtsSeeded} · {candidateDistricts} {t.candidateIdentified} · {candidateCount} {t.priorityCandidates}</p><h2>{t.inscriptionAuditTitle}</h2><p>{t.inscriptionAuditIntro}</p></div><label><span>{t.searchDistricts}</span><input value={auditQuery} onChange={event=>setAuditQuery(event.target.value)} placeholder={t.searchDistricts}/></label></div><AuditMap kind="inscriptions" locale={locale} t={t} districtGeojson={districtGeojson} inscriptions={records.flatMap(audit=>audit.inscriptionIds.map(id=>inscriptionById.get(id)).filter(Boolean))} candidates={records.flatMap(audit=>audit.priorityCandidates)}/>
    <div className="inscription-audit-filters"><button className={status==='all'?'active':''} onClick={()=>setStatus('all')}>{t.allDistricts}</button><button className={status==='seeded'?'active':''} onClick={()=>setStatus('seeded')}>{t.seeded}</button><button className={status==='candidate-identified'?'active':''} onClick={()=>setStatus('candidate-identified')}>{t.candidateIdentified}</button><button className={status==='unassessed'?'active':''} onClick={()=>setStatus('unassessed')}>{t.unassessed}</button></div>
    <div className="inscription-audit-grid">{records.map(audit=><article key={audit.id} className={audit.auditStatus}>
      <div><h3>{primary(audit.district,locale)}</h3><small>{secondary(audit.district,locale)}</small></div>
      <span>{audit.inscriptionIds.length?`${audit.inscriptionIds.length} ${t.inscriptions}`:`${audit.priorityCandidates.length} ${t.priorityCandidates}`}</span>
      {audit.reviewPass&&<div className="inscription-review-pass"><b>{locale==='kn'?'ಜಿಲ್ಲಾ ಪರಿಶೀಲನಾ ಪಾಸ್':'District review pass'}</b><strong>{primary(audit.reviewPass.focus,locale)}</strong><small>{audit.reviewPass.status} · {audit.reviewPass.checkedAt}</small><em>{primary(audit.reviewPass.next,locale)}</em></div>}
      {audit.inscriptionIds.length>0&&<div className="inscription-audit-records">{audit.inscriptionIds.map(id=>{const item=inscriptionById.get(id);const polity=item?.polity||entityById.get(item?.polityId);return item&&<button key={id} onClick={()=>onChooseInscription(item)}><b>{item.year}</b><strong>{primary(item.name,locale)}</strong><small>{primary(polity?.name,locale)} · {item.languages.join(', ')} · {item.scripts.join(', ')}</small></button>})}</div>}
      {audit.priorityCandidates.length>0&&<div className="inscription-candidate-records">{audit.priorityCandidates.map(item=>{const citation=item.citations[0];const source=sourceById.get(citation.sourceId);return <details key={item.id}><summary><b>{dateLabel(item.date)}</b><strong>{primary(item.name,locale)}</strong><small>{primary(item.place,locale)} · {t.corpusLocated}</small></summary><div><p>{primary(item.researchNote,locale)}</p>{source?.url&&<SourceLink href={source.url} label={t.openCandidateSource} locale={locale}/>}<small>{citation.locator}</small><code>{item.id}</code></div></details>})}</div>}
      {!audit.inscriptionIds.length&&!audit.priorityCandidates.length&&<p>{t.inscriptionResearchGap}</p>}
      <p className="inscription-audit-note">{primary(audit.methodologyNote,locale)}</p>
    </article>)}</div>
  </section>
}

const INDIA_DATASET={'india-research':'history','india-inscriptions':'inscriptions','india-languages':'languages','india-sources':'sources','india-failures':'failures'}
const DISTRICT_SECTION={'district-history':'history','district-audit':'heritage','inscription-audit':'inscriptions','district-inventory':'inventory'}
const DISTRICT_SECTION_COPY={
  history:{kn:['ಸ್ಥಳೀಯ ಇತಿಹಾಸ','ಪೂರ್ವೈತಿಹಾಸಿಕ ತಾಣಗಳು, ವಸತಿ ಮೂಲಗಳು, ಸ್ಥಾಪನಾ ಶಿಲೆಗಳು ಮತ್ತು ಜಿಲ್ಲಾವಾರು ಸ್ಥಳೀಯ ಇತಿಹಾಸದ ಸಂಶೋಧನಾ ಸುಳಿವುಗಳು.'],en:['Local history','Prehistoric sites, settlement origins, foundation stones and local-history research leads, district by district.']},
  heritage:{kn:['ಪರಂಪರೆ ತಾಣಗಳು','ಪ್ರತಿ ಜಿಲ್ಲೆಯ ಆದ್ಯತೆಯ ಪರಂಪರೆ ತಾಣಗಳ ಪರಿಶೀಲನೆ ಮತ್ತು ಗುರುತಿಸಿದ ಅಭ್ಯರ್ಥಿಗಳು.'],en:['Heritage sites','Priority heritage sites in each district and which candidates have been resolved.']},
  inscriptions:{kn:['ಶಾಸನ ಪರಿಶೀಲನೆ','ಜಿಲ್ಲಾವಾರು ಶಾಸನ ಪರಿಶೀಲನೆ: ದಾಖಲೆಗಳು, ಅಭ್ಯರ್ಥಿ ಗುರುತಿಸುವಿಕೆ ಮತ್ತು ಆದ್ಯತೆಯ ಸುಳಿವುಗಳು.'],en:['Inscription review','District-wise inscription audit: seeded records, candidate identifications and priority leads.']},
  inventory:{kn:['ಸ್ಮಾರಕ ಪಟ್ಟಿ','ಆಮದು ಮಾಡಿದ ಸ್ಮಾರಕ ಪಟ್ಟಿಗಳು; ಪರಿಶೀಲನೆಯಾಗುವವರೆಗೆ ಸಂಶೋಧನಾ ಅಭ್ಯರ್ಥಿಗಳಾಗಿ ಉಳಿಯುತ್ತವೆ.'],en:['Monument inventory','Imported monument inventories, kept as research candidates until reviewed.']}
}

function DistrictHub({locale,t,districtGeojson,mapTheme,setMapTheme,onChooseInscription,section}){
  const districtScopes=atlasData.districtHistoryResearch.filter(record=>record.recordKind==='district-scope').length
  const mappedLeads=atlasData.districtHistoryResearch.filter(record=>record.recordKind==='candidate'&&record.location?.coordinates).length
  const heritageSites=atlasData.heritageAudits.reduce((total,audit)=>total+audit.prioritySites.length,0)
  const inscriptionCandidates=atlasData.inscriptionAudits.reduce((total,audit)=>total+audit.priorityCandidates.length,0)
  const [title,description]=DISTRICT_SECTION_COPY[section][locale==='kn'?'kn':'en']
  const stats=[['history',districtScopes,locale==='kn'?'ಜಿಲ್ಲಾ ವ್ಯಾಪ್ತಿಗಳು':'district scopes'],['history',mappedLeads,locale==='kn'?'ನಕ್ಷೆಗೊಳಿಸಿದ ಸುಳಿವುಗಳು':'mapped leads'],['heritage',heritageSites,locale==='kn'?'ಪರಂಪರೆ ಅಭ್ಯರ್ಥಿಗಳು':'heritage candidates'],['inscriptions',inscriptionCandidates,locale==='kn'?'ಶಾಸನ ಅಭ್ಯರ್ಥಿಗಳು':'inscription candidates']]
  return <div className="portal-page district-hub" id="districts">
    <section className={`district-head district-head-${section}`}>
      <div><p className="eyebrow">{locale==='kn'?'ಜಿಲ್ಲಾ ಸಮಗ್ರ ಅಟ್ಲಸ್':'District Atlas'}</p><h2>{title}</h2><p>{description}</p></div>
      <div className="district-head-stats" aria-label={locale==='kn'?'ಜಿಲ್ಲಾ ಅಂಕಿಅಂಶಗಳು':'District statistics'}>{stats.map(([key,value,label])=><span key={label} className={key===section?'current':''}><b>{value}</b>{label}</span>)}</div>
    </section>
    <div className="district-hub-workspace" aria-live="polite">
      {section==='history'&&<Suspense fallback={<PortalFallback/>}><DistrictHistoryExplorer locale={locale} districtGeojson={districtGeojson} mapTheme={mapTheme} setMapTheme={setMapTheme}/></Suspense>}
      {section==='heritage'&&<DistrictAuditSection locale={locale} t={t} districtGeojson={districtGeojson}/>}
      {section==='inscriptions'&&<InscriptionAuditSection locale={locale} t={t} districtGeojson={districtGeojson} onChooseInscription={onChooseInscription}/>}
      {section==='inventory'&&<div id="district-inventory"><HeritageInventorySection locale={locale} t={t}/></div>}
    </div>
  </div>
}

const districtSectionRoutes={districts:'district-history',inscriptions:'inscription-audit'}

export default function App(){
  const publicViews=['atlas','kale','who-ruled','karnataka-history','relations','india-relations','people','freedom','literature','authors','climate','education','globe','epigraphy','districts','district-history','district-audit','inscription-audit','district-inventory','inscriptions','coins','scripts','dynasties','fonts','recreation','food','donate','trails','aata-paata','exam','trading-posts','year-sheet','historical-maps','evidence','research','research-tasks','contribute','account','profile','reviews','operations','about','contact','india-research','india-inscriptions','india-languages','india-sources','india-failures','geography','species','migration','press','data-wanted','licenses']
  const normalizeView=hash=>hash==='history'?'district-history':hash==='community'?'contribute':districtSectionRoutes[hash]||hash
  const initialHash=normalizeView(window.location.hash.slice(1))
  const [initialShareState]=useState(()=>readAtlasUrlState(window.location.search))
  const [admin,setAdmin]=useState(()=>window.location.hash.slice(1)==='admin')
  const [view,setView]=useState(()=>publicViews.includes(initialHash)||initialHash==='admin'?initialHash:'atlas')
  const whatsNew=useWhatsNew(view)
  // Anonymous visit count: one ping per page view, one heartbeat a minute while the tab is visible.
  useEffect(()=>{sendPing(view,'view');const timer=window.setInterval(()=>{if(document.visibilityState==='visible')sendPing(view,'beat')},60000);return()=>window.clearInterval(timer)},[view])
  const [activity,setActivity]=useState(()=>ACTIVITY_OF[initialHash]||'explore')
  useEffect(()=>{if(ACTIVITY_OF[view])setActivity(ACTIVITY_OF[view])},[view])
  // ?embed=1 shows only the games, for other portals to frame (docs/embedding-games.md)
  const [embedGame]=useState(()=>{const q=new URLSearchParams(window.location.search);return q.get('embed')==='1'})
  const [locale,setLocale]=useState(()=>{const lang=new URLSearchParams(window.location.search).get('lang');return lang==='kn'||lang==='en'?lang:getInitialLocale()})
  const [year,setYear]=useState(()=>initialShareState.year??firstTimelineStory?.year??MIN_YEAR)
  const lastAtlasMapView=useRef(initialShareState.map)
  const atlasMapView=lastAtlasMapView.current||{lat:14.7,lng:76.2,zoom:6.35}
  const [mapZoom,setMapZoom]=useState(()=>initialShareState.map?.zoom||6.35)
  // Little room (narrow or short window, touch device): the key starts closed and follows the window as it is resized.
  const [mapLegendOpen,setMapLegendOpen]=useState(false)
  useEffect(()=>{const query=window.matchMedia('(max-width: 1366px), (max-height: 820px), (any-pointer: coarse)');const follow=event=>setMapLegendOpen(!event.matches);query.addEventListener('change',follow);return()=>query.removeEventListener('change',follow)},[])
  const [compareYear,setCompareYear]=useState(null)
  const [selected,setSelected]=useState(null)
  const [selectedEvent,setSelectedEvent]=useState(null)
  const [selectedTerritory,setSelectedTerritory]=useState(null)
  const [selectedCulture,setSelectedCulture]=useState(null)
  const [selectedPerson,setSelectedPerson]=useState(null)
  const [selectedWork,setSelectedWork]=useState(null)
  const [selectedInscription,setSelectedInscription]=useState(null)
  const [selectedScriptId,setSelectedScriptId]=useState(null)
  const [selectedPeriodicalSite,setSelectedPeriodicalSite]=useState(null)
  const [selectedSearchPlace,setSelectedSearchPlace]=useState(()=>initialShareState.year==null&&!initialShareState.map&&firstTimelineStory?.coords?{coords:firstTimelineStory.coords,reviewCandidateId:firstTimelineStory.id,overview:true}:null)
  const [scope,setScope]=useState('karnataka')
  const [scopeReset,setScopeReset]=useState(0)
  const [layers,setLayers]=useState({boundaries:false,territorialReach:false,externalKingdoms:false,polityBase:false,tradingPosts:false,tradeRoutes:false,historicalMap:false,terrain:false,dynastyAreas:true,districts:true,heritageSites:true,culture:true,periodicals:true,artifacts:true,temples:true,inscriptions:true,researchCandidates:true,events:true,people:true,modern:true})
  const [query,setQuery]=useState('')
  const [searchFilters,setSearchFilters]=useState({kind:'all',century:'all',polity:'all',language:'all',script:'all',district:'all',review:'all'})
  const [districtGeojson,setDistrictGeojson]=useState(null)
  const [selectedDistrict,setSelectedDistrict]=useState('all')
  const [heritageCategory,setHeritageCategory]=useState('all')
  const [heritageAuthority,setHeritageAuthority]=useState('all')
  const [showAllHeritage,setShowAllHeritage]=useState(false)
  const [showAllInscriptions,setShowAllInscriptions]=useState(false)
  const [showAllReviewCandidates,setShowAllReviewCandidates]=useState(false)
  const [mapTheme,setMapTheme]=useState(()=>safeStorage.get('karnataka-atlas-map-theme')||'historical')
  const [mapOnlyMode,setMapOnlyMode]=useState(false)
  const [historicalOpacity,setHistoricalOpacity]=useState(.6)
  // Side panels can be tucked away on desktop to give the map the room; remembered in this browser only.
  const [hiddenPanels,setHiddenPanels]=useState(()=>{try{return JSON.parse(localStorage.getItem('kha-hidden-panels')||'{}')}catch{return {}}})
  const togglePanel=side=>{setHiddenPanels(current=>{const next={...current,[side]:!current[side]};try{localStorage.setItem('kha-hidden-panels',JSON.stringify(next))}catch{};return next});setTimeout(()=>window.dispatchEvent(new Event('resize')),260)}
  const [communityUser,setCommunityUser]=useState(null)
  const [communityAuthChecked,setCommunityAuthChecked]=useState(false)
  const [mobileNavOpen,setMobileNavOpen]=useState(false)
  const [inspectorOpen,setInspectorOpen]=useState(()=>typeof window==='undefined'||!window.matchMedia('(max-width: 1050px)').matches)
  const lastFocusedRef=useRef(null)
  useEffect(()=>{
    const mq=window.matchMedia('(max-width: 1050px)')
    const onChange=()=>setInspectorOpen(!mq.matches)
    mq.addEventListener('change',onChange)
    return()=>mq.removeEventListener('change',onChange)
  },[])
  useEffect(()=>{document.documentElement.lang=locale},[locale])
  useEffect(()=>{safeStorage.set('karnataka-atlas-map-theme',mapTheme)},[mapTheme])
  useEffect(()=>{
    if(!mapOnlyMode)return
    const step=event=>{
      if(timelineOwnsKey(event))return
      const delta=event.key==='ArrowLeft'?-10:event.key==='ArrowRight'?10:event.key==='ArrowDown'?-1:event.key==='ArrowUp'?1:0
      if(!delta)return
      event.preventDefault()
      changeTimelineYear(stepTimelineYear(year,delta,MIN_YEAR,MAX_YEAR))
    }
    window.addEventListener('keydown',step)
    return()=>window.removeEventListener('keydown',step)
  },[mapOnlyMode,year])
  const lastShareYear=useRef(year)
  const replaceShareUrl=useMemo(()=>createShareUrlWriter(),[])
  useEffect(()=>{if(lastShareYear.current===year)return;lastShareYear.current=year;if(view==='atlas')replaceShareUrl({year})},[year,view])
  // Hydrate the parent auth state once from the live session. Do not clear a
  // successful login because a transient API request fails during navigation;
  // that used to make the epigraphy explorer hide Bengaluru after login.
  useEffect(()=>{if(import.meta.env.VITE_STATIC_DATASET==='true'){setCommunityAuthChecked(true);return}let active=true;fetch(`${import.meta.env.VITE_COMMUNITY_API_URL||''}/api/auth/me`,{credentials:'include'}).then(response=>response.ok?response.json():null).then(data=>{if(active&&data?.user)setCommunityUser(data.user)}).catch(()=>{}).finally(()=>{if(active)setCommunityAuthChecked(true)});return()=>{active=false}},[])
  // A stale link such as ?game=word&puzzle=...#species never mounts the games page, so its parameters would stay in the address bar.
  useEffect(()=>{const url=new URL(window.location.href);let changed=false;for(const [param,views] of Object.entries(PAGE_PARAMS)){if(url.searchParams.has(param)&&!views.includes(view)){url.searchParams.delete(param);changed=true}}if(changed)window.history.replaceState(null,'',url)},[view])
  useEffect(()=>{const syncHash=()=>{const rawHash=window.location.hash.slice(1);const hash=normalizeView(rawHash);setAdmin(rawHash==='admin');if(rawHash==='history')window.history.replaceState(null,'','#district-history');if(publicViews.includes(hash))setView(hash);else setView(hash==='admin'?'admin':'atlas')};if(window.location.hash.slice(1)==='history')window.history.replaceState(null,'','#district-history');window.addEventListener('hashchange',syncHash);return()=>window.removeEventListener('hashchange',syncHash)},[])
  useEffect(()=>{setMobileNavOpen(false)},[view])
  useEffect(()=>{const [,description]=seoPages[view]?.[locale]||seoPages.atlas[locale];const title=pageTitle(view);document.documentElement.lang=locale;document.title=title;const descriptionMeta=document.querySelector('meta[name="description"]');if(descriptionMeta)descriptionMeta.setAttribute('content',description);const ogTitle=document.querySelector('meta[property="og:title"]');if(ogTitle)ogTitle.setAttribute('content',title);const ogDescription=document.querySelector('meta[property="og:description"]');if(ogDescription)ogDescription.setAttribute('content',description);let canonical=document.querySelector('link[rel="canonical"]');if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.append(canonical)}canonical.href=`${window.location.origin}${window.location.pathname}`},[view,locale])
  const t=messages[locale]
  useEffect(()=>{let active=true;fetch(`${import.meta.env.BASE_URL}karnataka-districts.geojson`).then(response=>response.json()).then(data=>{if(active)setDistrictGeojson(data)}).catch(()=>{if(active)setDistrictGeojson(null)});return()=>{active=false}},[])
  const searchIndex=useMemo(()=>[
    ...kingdoms.map(record=>({kind:'polity',id:record.id,name:record.name,year:record.date.from,polityId:record.governingPolityId||record.id,review:record.review?.status,record})),
    ...contextualExternalKingdoms.map(record=>({kind:'polity',id:record.id,name:record.name,year:record.date.from,polityId:record.id,review:record.review?.status,record})),
    ...atlasData.people.map(record=>({kind:'person',id:record.id,name:record.name,year:record.date?.from,polityId:record.polityId,review:record.review?.status,record})),
    ...atlasData.works.map(record=>({kind:'work',id:record.id,name:record.name,year:record.date.from,polityId:record.polityId,languages:record.languages,review:record.review?.status,record})),
    ...primaryAtlasInscriptions.map(record=>({kind:'inscription',id:record.id,name:record.name,year:record.year,polityId:record.polityId,polityName:record.polity?.name||entityById.get(record.polityId)?.name||null,districtId:record.districtAuditId,languages:record.languages,scripts:record.scripts,review:record.review?.status,coords:record.coords,record})),
    ...primaryAtlasEvents.map(record=>({kind:'event',id:record.id,name:record.name,year:record.year,polityIds:record.participants.map(participant=>participant.polityId),review:record.review?.status,coords:record.coords,record})),
    ...culturalRecords.map(record=>({kind:'culture',id:record.id,name:record.name,year:record.date.from,polityIds:record.polityIds,review:record.review?.status,coords:record.coords,record})),
    ...artifactMapRecords.map(record=>({kind:'artifact',id:record.id,name:record.name,year:record.date.from,polityId:record.polityId,review:record.review?.status,coords:record.coords,record})),
    ...atlasData.coinRecords.map(record=>{const place=placeById.get(record.placeId);return {kind:'coin',id:record.id,name:record.name,year:record.date.from,polityId:record.polityId,review:record.review?.status,coords:place?.location?.coordinates?[place.location.coordinates[1],place.location.coordinates[0]]:null,record}}),
    ...atlasData.scriptEvolution.map(record=>({kind:'scriptEvolution',id:record.id,name:record.name,year:record.date.from,polityIds:record.relatedPolityIds,review:record.review?.status,scripts:[record.scriptFamily],record})),
    ...atlasData.places.map(record=>({kind:'place',id:record.id,name:record.name,year:null,review:record.review?.status,coords:[record.location.coordinates[1],record.location.coordinates[0]],record})),
    ...heritageCandidates.map(record=>({kind:'heritage',id:record.id,name:record.name,year:record.startYear,districtId:record.auditId,review:record.verification.verificationStatus,coords:record.coords,record})),
    ...atlasData.districtHistoryResearch.map(record=>({kind:'districtHistory',id:record.id,name:record.name,year:record.date?.from,districtId:record.districtId,review:record.review?.status,coords:record.location?.coordinates?[record.location.coordinates[1],record.location.coordinates[0]]:null,record})),
  ].map(item=>({...item,searchText:buildSearchText(item.record)})),[])
  const searchResults=useMemo(()=>searchIndex.filter(item=>{
    const century=item.year?Math.floor((item.year-1)/100)+1:null
    return matchesSearch(item.searchText,query)&&(searchFilters.kind==='all'||item.kind===searchFilters.kind)&&(searchFilters.century==='all'||century===Number(searchFilters.century))&&(searchFilters.polity==='all'||item.polityId===searchFilters.polity||item.polityIds?.includes(searchFilters.polity))&&(searchFilters.language==='all'||item.languages?.includes(searchFilters.language))&&(searchFilters.script==='all'||item.scripts?.includes(searchFilters.script))&&(searchFilters.district==='all'||item.districtId===searchFilters.district)&&(searchFilters.review==='all'||item.review===searchFilters.review)
  }).slice(0,20),[query,searchFilters,searchIndex])
  const activeCoreKingdoms=useMemo(()=>kingdoms.filter(k=>year>=k.start&&year<=k.end),[year])
  const activeExternalKingdoms=useMemo(()=>contextualExternalKingdoms.filter(k=>year>=k.start&&year<=k.end),[year])
  const active=useMemo(()=>layers.externalKingdoms?[...activeCoreKingdoms,...activeExternalKingdoms]:activeCoreKingdoms,[activeCoreKingdoms,activeExternalKingdoms,layers.externalKingdoms])
  const activeCapitalIds=useMemo(()=>active.map(polity=>polity.capitalId),[active])
  const visible=active
  const overlapNames=active.length>1?active.map(polity=>primary(polity.name,locale)).join(' · '):''
  const chosen=visible.find(k=>k.id===selected)||visible[0]||active[0]||null
  const activeLiterature=useMemo(()=>atlasData.works.filter(work=>active.some(polity=>polity.id===work.polityId)&&Math.abs(work.date.from-year)<=125).sort((a,b)=>Math.abs(a.date.from-year)-Math.abs(b.date.from-year)).slice(0,6),[active,year])
  const literatureWorks=useMemo(()=>activeLiterature.length?activeLiterature:[...atlasData.works].sort((a,b)=>Math.abs(a.date.from-year)-Math.abs(b.date.from-year)).slice(0,4),[activeLiterature,year])
  const activeInscriptions=inscriptionsForMap(primaryAtlasInscriptions,{year,showAll:showAllInscriptions,activePolityIds:new Set(active.flatMap(k=>[k.id,k.governingPolityId].filter(Boolean)))})
  const visibleResearchCandidates=mappedResearchCandidates.filter(item=>year>=item.startYear&&year<=item.endYear)
  const inscriptionRecords=useMemo(()=>[...activeInscriptions].sort((a,b)=>Math.abs(a.year-year)-Math.abs(b.year-year)).slice(0,6),[activeInscriptions,year])
  const inspectorRecord=useMemo(()=>{
    if(selectedEvent)return buildInspectorRecord(selectedEvent,'event',locale,t)
    if(selectedTerritory)return buildInspectorRecord(selectedTerritory,'territory',locale,t)
    if(selectedCulture)return buildInspectorRecord(selectedCulture,'culture',locale,t)
    if(selectedPerson)return buildInspectorRecord(selectedPerson,'person',locale,t)
    if(selectedInscription)return buildInspectorRecord(selectedInscription,'inscription',locale,t)
    if(selectedWork)return buildInspectorRecord(selectedWork,'work',locale,t)
    if(chosen)return buildInspectorRecord(chosen,'polity',locale,t,{works:literatureWorks,inscriptions:inscriptionRecords})
    return null
  },[selectedEvent,selectedTerritory,selectedCulture,selectedPerson,selectedInscription,selectedWork,chosen,literatureWorks,inscriptionRecords,locale,t])
  const activeTerritories=useMemo(()=>territoriesForYear(year),[year])
  const coreTerritories=activeTerritories.filter(item=>item.classification==='core-administered'&&item.polityIds.some(id=>visible.some(polity=>polity.id===id)))
  const highlightedKingdom=chosen
  const highlightedPolityIds=new Set([highlightedKingdom?.id,highlightedKingdom?.governingPolityId].filter(Boolean))
  const highlightedCoreTerritories=coreTerritories.filter(item=>item.polityIds.some(id=>highlightedPolityIds.has(id)))
  const reachTerritories=activeTerritories.filter(item=>item.classification!=='core-administered')
  const highlightedReachTerritories=reachTerritories.filter(item=>item.polityIds.some(id=>highlightedPolityIds.has(id)))
  const comparisonTerritories=useMemo(()=>compareYear==null?[]:territoriesForYear(compareYear),[compareYear])
  const activeTerritoryIds=new Set(activeTerritories.map(item=>item.id))
  const comparisonChanges=comparisonTerritories.filter(item=>!activeTerritoryIds.has(item.id))
  const unchangedTerritoryCount=comparisonTerritories.length-comparisonChanges.length
  const comparisonPositions=useMemo(()=>compareYear==null?null:[...activeTerritories,...comparisonTerritories].flatMap(item=>item.positions),[activeTerritories,comparisonTerritories,compareYear])
  const activeCulture=culturalRecords.filter(item=>isCultureActive(item,year))
  const activeMapCulture=activeCulture.filter(item=>isTempleRecord(item)?layers.temples:layers.culture)
  const activePeriodicalSites=periodicalMapRecords.filter(site=>site.year==null||site.year<=year)
  const activeArtifacts=artifactMapRecords.filter(item=>item.date.from<=year&&year<=item.date.to)
  const heritageFilterPool=heritageCandidates.filter(site=>(selectedDistrict==='all'||site.auditId===selectedDistrict)&&(heritageCategory==='all'||site.category===heritageCategory)&&(heritageAuthority==='all'||site.authorityTags.includes(heritageAuthority)))
  const visibleHeritage=showAllHeritage?heritageFilterPool:heritageFilterPool.filter(site=>site.startYear!=null&&site.startYear<=year)
  const futureHeritage=heritageFilterPool.filter(site=>site.startYear!=null&&site.startYear>year)
  const undatedHeritage=heritageFilterPool.filter(site=>site.startYear==null)
  const nearbyEvents=primaryAtlasEvents.filter(event=>Math.abs(event.year-year)<=18&&(scope==='world'||(scope==='india'&&event.coords[0]>=5&&event.coords[0]<=38&&event.coords[1]>=67&&event.coords[1]<=98)||(scope==='karnataka'&&event.coords[0]>=10&&event.coords[0]<=19.5&&event.coords[1]>=73&&event.coords[1]<=81)))
  const nearbyConnections=nearbyEvents.filter(event=>event.reach&&event.connectionPositions.length>1)
  const selectedWorkPosition=selectedWork?timelineStories.find(story=>story.storyKind==='literature'&&story.id===selectedWork.id)?.coords:null
  const selectedPersonPosition=selectedPerson?personStories.find(story=>story.id===selectedPerson.id)?.coords:null
  const activePeople=personStories.filter(person=>person.coords&&Math.abs(person.year-year)<=18)
  const alreadyMappedReviewIds=new Set([...activeInscriptions,...activeMapCulture,...activeArtifacts,...visibleHeritage,...nearbyEvents].map(item=>item.id))
  const reviewCandidateInScope=item=>scope==='world'||(scope==='india'&&isIndiaPoint(item.coords))||(scope==='karnataka'&&isKarnatakaPoint(item.coords))
  const visiblePublicReviewCandidates=publicReviewCandidates.filter(item=>!alreadyMappedReviewIds.has(item.id)&&reviewCandidateInScope(item)&&(showAllReviewCandidates||item.startYear!=null&&year>=item.startYear&&year<=(item.endYear??item.startYear)))
  const reviewGridSize=scope==='world'?(mapZoom>=6 ? 1.5 : 6):scope==='india'?(mapZoom>=7 ? .6 : 2.5):(mapZoom>=10 ? .08 : mapZoom>=8 ? .25 : mapZoom>=6 ? .75 : 1.5)
  const reviewCandidateGroups=[...visiblePublicReviewCandidates.reduce((groups,item)=>{const key=`${Math.round(item.coords[0]/reviewGridSize)}:${Math.round(item.coords[1]/reviewGridSize)}`;const group=groups.get(key)||[];group.push(item);groups.set(key,group);return groups},new Map()).entries()].map(([key,items])=>({key,items,coords:[items.reduce((sum,item)=>sum+item.coords[0],0)/items.length,items.reduce((sum,item)=>sum+item.coords[1],0)/items.length]}))
  const changeLocale=()=>setLocale(current=>{const next=current==='kn'?'en':'kn';setStoredLocale(next);return next})
  const handleAuthenticated=user=>{setCommunityUser(user);window.location.hash='account'}
  const handleLoggedOut=()=>setCommunityUser(null)
  const clearRecordDetails=()=>{setSelectedPerson(null);setSelectedWork(null);setSelectedInscription(null);setSelectedPeriodicalSite(null);setSelectedSearchPlace(null);if(window.matchMedia('(max-width: 1050px)').matches)setInspectorOpen(false)}
  const changeTimelineYear=value=>{
    if(value===year)return
    setYear(value)
    clearRecordDetails()
    setSelectedEvent(current=>current&&Math.abs(current.year-value)>18?null:current)
    setSelectedTerritory(current=>current&&(value<current.date.from||value>current.date.to)?null:current)
    setSelectedCulture(current=>current&&!isCultureActive(current,value)?null:current)
  }
  const captureFocus=()=>{lastFocusedRef.current=document.activeElement}
  const chooseMapScope=next=>{setScope(next);setScopeReset(value=>value+1);setCompareYear(null);setSelectedEvent(null);setSelectedTerritory(null);setSelectedCulture(null);clearRecordDetails()}
  const enableMapLayer=key=>setLayers(value=>value[key]?value:{...value,[key]:true})
  const coordinateTimelineCategory=category=>{if(category==='unification'){setLayers(value=>({...value,events:true,boundaries:true}));return}const layerByCategory={wars:'events',freedom:'events',political:'events',connections:'events',people:'people',inscriptions:'inscriptions',temples:'temples',monuments:'culture',heritage:'heritageSites',culture:'culture',literature:'periodicals',periodicals:'periodicals',artifacts:'artifacts',reigns:'boundaries',territory:'territorialReach',externalKingdoms:'externalKingdoms'};const layer=layerByCategory[category];if(layer)enableMapLayer(layer)}
  const chooseEvent=event=>{captureFocus();enableMapLayer('events');setSelectedEvent(event);const eventPolity=event.participants?.find(item=>item.polityId)?.polityId;if(eventPolity)setSelected(eventPolity);setSelectedTerritory(null);setSelectedCulture(null);clearRecordDetails();const hasRoute=event.connectionPositions?.length>1;const isKarnataka=isKarnatakaPoint(event.coords);const isIndia=isIndiaPoint(event.coords);if(hasRoute&&event.reach?.scale==='overseas')setScope('world');else if(hasRoute&&isIndia&&!isKarnataka)setScope('india');else if(isKarnataka&&scope==='world')setScope('karnataka')}
  const chooseTerritory=territory=>{captureFocus();enableMapLayer(territory.classification==='core-administered'?'boundaries':'territorialReach');setSelectedTerritory(territory);setSelectedEvent(null);setSelectedCulture(null);clearRecordDetails();if(territory.classification!=='core-administered')setScope('india')}
  const chooseCulture=item=>{captureFocus();enableMapLayer(isTempleRecord(item)?'temples':'culture');setSelectedCulture(item);setSelectedEvent(null);setSelectedTerritory(null);clearRecordDetails();if(item.coords[0]>19.5||item.coords[1]<73||item.coords[1]>81)setScope('india')}
  const chooseWork=work=>{captureFocus();setYear(work.date.from);setSelected(work.polityId);setSelectedWork(work);setSelectedPerson(null);setSelectedInscription(null);setSelectedSearchPlace(null);setSelectedEvent(null);setSelectedTerritory(null);setSelectedCulture(null)}
  const chooseInscription=item=>{enableMapLayer('inscriptions');captureFocus();setYear(item.year);setSelected(item.polityId);setSelectedInscription(item);setSelectedPerson(null);setSelectedWork(null);setSelectedSearchPlace(null);setSelectedEvent(null);setSelectedTerritory(null);setSelectedCulture(null)}
  const choosePerson=(person,anchorYear=null)=>{captureFocus();const story=personStories.find(item=>item.id===person.id);const targetYear=Number.isFinite(anchorYear)?anchorYear:story?.year;if(Number.isFinite(targetYear))setYear(targetYear);if(person.polityId)setSelected(person.polityId);setSelectedPerson(person);setSelectedEvent(null);setSelectedTerritory(null);setSelectedCulture(null);setSelectedWork(null);setSelectedInscription(null);setSelectedSearchPlace(null)}
  const choosePersonRecord=(kind,record)=>{if(kind==='person')return choosePerson(record);if(kind==='events')return chooseEvent(record);if(kind==='works')return chooseWork(record);if(kind==='culture')return chooseCulture(record);const ruler=(record.rulerIds||[]).map(id=>personById.get(id)).find(Boolean);if(ruler)return choosePerson(ruler,record.date.from)}
  const chooseTimelineStory=story=>{setYear(story.year);setSelectedPeriodicalSite(null);if(story.storyKind==='research-candidate'){enableMapLayer('researchCandidates');clearRecordDetails();if(story.coords)setSelectedSearchPlace({coords:story.coords,reviewCandidateId:story.id});setSelectedEvent(null);setSelectedTerritory(null);setSelectedCulture(null);return}if(story.storyKind==='periodical'){enableMapLayer('periodicals');clearRecordDetails();setSelectedEvent(null);setSelectedTerritory(null);setSelectedCulture(null);setSelectedPeriodicalSite(story);setSelectedSearchPlace({coords:story.coords,periodicalSiteId:story.id});return}if(story.storyKind==='artifact'){enableMapLayer('artifacts');clearRecordDetails();setSelectedSearchPlace({coords:story.coords,artifactId:story.id});setSelectedEvent(null);setSelectedTerritory(null);setSelectedCulture(null);return}if(story.storyKind==='external-kingdom'){enableMapLayer('externalKingdoms');setSelected(story.id);setSelectedEvent(null);setSelectedTerritory(null);setSelectedCulture(null);clearRecordDetails();if(story.contextScope==='world')setScope('world');else if(scope==='karnataka')setScope('india');return}if(story.storyKind==='event')return chooseEvent(story);if(story.storyKind==='literature')return chooseWork(story);if(story.storyKind==='person')return choosePerson(story.person);if(story.storyKind==='inscription')return chooseInscription(story);if(story.storyKind==='territory')return chooseTerritory(story);if(story.storyKind==='governance'){enableMapLayer('boundaries');setSelected(story.id);setSelectedEvent(null);setSelectedTerritory(null);setSelectedCulture(null);clearRecordDetails();setScope('karnataka');return}if(story.storyKind==='reign'){enableMapLayer('boundaries');const ruler=(story.rulerIds||[]).map(id=>personById.get(id)).find(Boolean);if(ruler)return choosePerson(ruler,story.year);setSelected(story.polityId);clearRecordDetails();setSelectedEvent(null);setSelectedTerritory(null);setSelectedCulture(null);return}return chooseCulture(story)}
  const chooseSearchResult=result=>{
    if(result.kind==='work')return chooseWork(result.record)
    if(result.kind==='inscription')return chooseInscription(result.record)
    if(result.kind==='event'){setYear(result.year);return chooseEvent(result.record)}
    if(result.kind==='culture'){setYear(result.year);return chooseCulture(result.record)}
    setSelectedEvent(null);setSelectedTerritory(null);setSelectedCulture(null);setSelectedPerson(null);setSelectedWork(null);setSelectedInscription(null)
    if(result.kind==='polity'){const polity=[...kingdoms,...contextualExternalKingdoms].find(item=>item.id===result.id);if(polity?.type==='external-context'){enableMapLayer('externalKingdoms');if(polity.contextScope==='world')setScope('world');else if(scope==='karnataka')setScope('india')}setSelected(result.id);if(polity&&(year<polity.start||year>polity.end))setYear(polity.start);const place=placeById.get(polity?.capitalId);if(place)setSelectedSearchPlace({coords:[place.location.coordinates[1],place.location.coordinates[0]]});else if(polity?.center)setSelectedSearchPlace({coords:[polity.center[1],polity.center[0]]});return}
    if(result.kind==='person')return choosePerson(result.record)
    if(result.kind==='artifact'){enableMapLayer('artifacts');setYear(result.year);setSelected(result.polityId);setSelectedSearchPlace({coords:result.coords,artifactId:result.id});return}
    if(result.kind==='coin'){navigateView('coins');return}
    if(result.kind==='scriptEvolution'){setSelectedScriptId(result.id);navigateView('scripts');return}
    if(result.year)setYear(Math.max(MIN_YEAR,Math.min(MAX_YEAR,result.year)))
    if(result.coords){setSelectedSearchPlace({coords:result.coords});if(result.coords[0]>19.5||result.coords[1]<73||result.coords[1]>81)setScope('india')}
  }
  const returnToStateView=()=>{setScope('karnataka');setScopeReset(value=>value+1);setCompareYear(null);setSelectedEvent(null);setSelectedTerritory(null);setSelectedCulture(null);clearRecordDetails();requestAnimationFrame(()=>lastFocusedRef.current?.focus())}
  const closeAdmin=()=>{window.location.hash='atlas';window.location.reload()}
  const navigateView=next=>{setView(next);window.location.hash=next;window.scrollTo({top:0,behavior:'smooth'})}
  const exploreNavItems=[['atlas',t.atlas],['dynasties',locale==='kn'?'ರಾಜವಂಶ ಭೂಪಟ':'Dynasty map'],['who-ruled',locale==='kn'?'ಇಲ್ಲಿ ಯಾರು ಆಳಿದರು?':'Who ruled here?'],['karnataka-history',locale==='kn'?'ಹೆಸರು ಮತ್ತು ಆಡಳಿತ':'Name and administration'],['relations',locale==='kn'?'ಜಾಗತಿಕ ಸಂಬಂಧಗಳು':'Global relations'],['globe',locale==='kn'?'ಭೂಗೋಳ':'Globe'],['trading-posts',locale==='kn'?'ಯುರೋಪಿಯನ್ ವ್ಯಾಪಾರ ನೆಲೆಗಳು':'European trading posts'],['year-sheet',locale==='kn'?'ವರ್ಷದ ಹಾಳೆ':'Year sheet'],['historical-maps',locale==='kn'?'ಐತಿಹಾಸಿಕ ನಕ್ಷೆಗಳು':'Historical maps'],['people',locale==='kn'?'ವ್ಯಕ್ತಿಗಳು':'People'],['press',locale==='kn'?'ಪತ್ರಿಕೆಗಳು':'Press'],['education',locale==='kn'?'ಶಿಕ್ಷಣ ಸಂಸ್ಥೆಗಳು':'Education'],['freedom',locale==='kn'?'ಸ್ವಾತಂತ್ರ್ಯ ಚಳವಳಿ':'Freedom movement']]
  const experienceNavItems=[['aata-paata',locale==='kn'?'ಆಟ–ಪಾಠ':'Aata–Paata'],['exam',locale==='kn'?'ಪರೀಕ್ಷಾ ತರಬೇತಿ':'Exam coach'],['recreation',locale==='kn'?'ಹಳೆಯ ಆಟ, ವಿನೋದ':'Old games & recreation'],['kale',locale==='kn'?'ಜನಪದ ಕಲೆ':'Folk arts'],['food',locale==='kn'?'ಆಹಾರ ಸಂಸ್ಕೃತಿ':'Food culture'],['trails',locale==='kn'?'ಕಥಾಮಾರ್ಗ':'Trails']]
  const natureNavItems=[['geography',locale==='kn'?'ಭೂಗೋಳ ಮತ್ತು ನಿಸರ್ಗ':'Geography & nature'],['climate',locale==='kn'?'ಮಳೆ ಮತ್ತು ಹವಾಮಾನ':'Rain & climate'],['species',locale==='kn'?'ಪಕ್ಷಿ, ಪ್ರಾಣಿ, ಸಸ್ಯ':'Birds, animals, plants'],['migration',locale==='kn'?'ವಲಸೆ ಹಕ್ಕಿಗಳು':'Migratory birds']]
  const researchNavItems=[['literature',locale==='kn'?'ಸಾಹಿತ್ಯ':'Literature'],['authors',locale==='kn'?'ಕವಿ–ಲೇಖಕರು':'Poets and writers'],['epigraphy',locale==='kn'?'ಶಾಸನ ಅನ್ವೇಷಣೆ':'Epigraphy'],['coins',locale==='kn'?'ನಾಣ್ಯಗಳು':'Coins'],['scripts',locale==='kn'?'ಲಿಪಿ ವಿಕಾಸ':'Scripts'],['fonts',locale==='kn'?'ಫಾಂಟ್ಸ್':'Fonts']]
  const indiaNavItems=[['india-research',locale==='kn'?'ಭಾರತ ಇತಿಹಾಸ ದತ್ತಾಂಶ':'History data'],['india-inscriptions',locale==='kn'?'ಶಾಸನ ಸೂಚಿ':'Inscription index'],['india-languages',locale==='kn'?'ಭಾಷೆ-ಲಿಪಿ ಭೂಪಟ':'Languages map'],['india-sources',locale==='kn'?'ಮೂಲ ಆಕರಗಳು':'Source candidates'],['india-relations',locale==='kn'?'ಭಾರತದ ಜಾಗತಿಕ ಸಂಬಂಧಗಳು':'India’s global relations']]
  const districtNavItems=[['district-history',locale==='kn'?'ಸ್ಥಳೀಯ ಇತಿಹಾಸ':'Local history'],['district-audit',locale==='kn'?'ಪರಂಪರೆ ತಾಣಗಳು':'Heritage sites'],['inscription-audit',locale==='kn'?'ಶಾಸನ ಪರಿಶೀಲನೆ':'Inscription review'],['district-inventory',locale==='kn'?'ಸ್ಮಾರಕ ಪಟ್ಟಿ':'Monument inventory']]
  // One menu for the project itself and for getting involved. About and Contact are one item (they share a tab strip), and
  // Support appears here and as a header link; nothing is listed twice.
  const communityNavItems=[['about',locale==='kn'?'ನಮ್ಮ ಬಗ್ಗೆ ಮತ್ತು ಸಂಪರ್ಕ':'About & contact'],...(communityUser?[]:[['contribute',locale==='kn'?'ಕೊಡುಗೆ ನೀಡಿ':'Contribute']]),['data-wanted',locale==='kn'?'ದತ್ತಾಂಶ ಬೇಕು':'Data wanted'],['licenses',locale==='kn'?'ಪರವಾನಗಿ ಮತ್ತು ಮೂಲಗಳು':'Licences & sources'],['donate',locale==='kn'?'ಬೆಂಬಲ ಮತ್ತು ದೇಣಿಗೆ':'Support & donate'],['research-tasks',locale==='kn'?'ಸಂಶೋಧನಾ ಕಾರ್ಯಗಳು':'Research tasks'],['research',locale==='kn'?'ಆಕರಗಳು':'Resources'],['evidence',locale==='kn'?'ಸಾಕ್ಷ್ಯ ಕಾರ್ಯವಿಧಾನ':'Evidence'],...(communityUser?[['account',locale==='kn'?'ನನ್ನ ಖಾತೆ':'My account']]:[])]
  const headerUtilityItems=[['donate',locale==='kn'?'♥ ಬೆಂಬಲಿಸಿ':'♥ Support']]
  const isNavActive=key=>view===key||(key==='about'&&view==='contact')||(key==='account'&&['contribute','profile','reviews','operations','admin'].includes(view))
  const navLink=([key,label],className='')=><a key={key} className={`${className} ${isNavActive(key)?'active':''}`.trim()} aria-current={isNavActive(key)?'page':undefined} href={`#${key}`} onClick={event=>{setMobileNavOpen(false);event.currentTarget.closest('details')?.removeAttribute('open');if(isNavActive(key)){event.preventDefault();window.scrollTo({top:0,behavior:'smooth'})}}}>{label}</a>
  const navGroup=(key,label,items)=><details className={`nav-group nav-group-${key} ${items.some(([itemKey])=>isNavActive(itemKey))?'active':''}`}><summary><i aria-hidden="true"></i>{label}<span aria-hidden="true">▾</span></summary><div className="nav-group-menu">{items.map(item=>navLink(item))}</div></details>
  const kn=locale==='kn'
  const activities=[{key:'explore',label:kn?'ಅನ್ವೇಷಣೆ':'Explore',items:exploreNavItems},{key:'experience',label:kn?'ಅನುಭವ':'Experience',items:experienceNavItems},{key:'nature',label:kn?'ಪ್ರಕೃತಿ':'Nature',items:natureNavItems},{key:'research',label:kn?'ಸಂಶೋಧನೆ':'Research',items:researchNavItems},{key:'india',label:kn?'ಭಾರತ ಸಂಶೋಧನೆ':'India research',items:indiaNavItems},{key:'districts',label:kn?'ಜಿಲ್ಲಾ ಅಟ್ಲಸ್':'District Atlas',items:districtNavItems},{key:'community',label:kn?'ಯೋಜನೆ ಮತ್ತು ಸಹಯೋಗ':'Project & contribute',items:communityNavItems}]
  const currentActivity=activities.find(item=>item.key===activity)||activities[0]
  const renderReviewLayerNote=()=>layers.inscriptions||layers.researchCandidates?<small className="map-layer-review-note">{t.publicReviewNote}</small>:null
  const renderMapLayerControl=([key,label])=><div className={`map-layer-row map-layer-row-${key}`} key={key}><label className={key==='people'?'people-map-toggle':''}><input type="checkbox" checked={layers[key]} onChange={()=>setLayers(value=>({...value,[key]:!value[key],...(key==='dynastyAreas'?{boundaries:value.dynastyAreas,territorialReach:value.dynastyAreas}:{})}))}/><span>{label}</span></label>{key==='dynastyAreas'&&layers.dynastyAreas&&<label className="map-layer-suboption"><input type="checkbox" checked={layers.boundaries&&layers.territorialReach} onChange={event=>setLayers(value=>({...value,boundaries:event.target.checked,territorialReach:event.target.checked}))}/><span>{locale==='kn'?'ಹಳೆಯ ಯೋಜನಾ ಗಡಿಗಳನ್ನೂ ತೋರಿಸಿ':'Also show the older schematic boundaries'}</span></label>}{key==='inscriptions'&&layers.inscriptions&&<label className="map-layer-suboption"><input type="checkbox" checked={showAllInscriptions} onChange={event=>setShowAllInscriptions(event.target.checked)}/><span>{t.showAllInscriptions}</span></label>}{key==='researchCandidates'&&layers.researchCandidates&&<label className="map-layer-suboption"><input type="checkbox" checked={showAllReviewCandidates} onChange={event=>setShowAllReviewCandidates(event.target.checked)}/><span>{t.showAllReviewCandidates}</span></label>}</div>
  const sidebarIconEntries=[['temple',t.timelineCategories.temples],['inscription',t.timelineCategories.inscriptions],['artifact',t.timelineCategories.artifacts],['war',t.timelineCategories.wars],['monument',t.timelineCategories.monuments],['fort',t.heritageCategoryLabels.fort],['palace',t.heritageCategoryLabels.palace],['museum',t.heritageCategoryLabels.museum],['archive',t.heritageCategoryLabels.archive],['library',t.heritageCategoryLabels.library],['park',t.heritageCategoryLabels['historic-park']],['territory',t.externalKingdoms]]
  const renderObjectIconKey=()=> <div className="map-object-icon-key"><strong className="map-object-icon-key-title">{locale==='kn'?'ನಕ್ಷೆ ಗುರುತುಗಳ ಸೂಚಿ':'Map icon key'}</strong>{sidebarIconEntries.map(([kind,label])=><span key={kind}><i className={`legend-object-icon ${kind}`}>{objectIcon(kind)}</i>{label}</span>)}</div>
  if(embedGame)return <Suspense fallback={<PortalFallback/>}><AataPaata locale={locale} embed/></Suspense>

  return <div className={`app-shell ${view==='atlas'&&mapOnlyMode?'map-only-atlas':''}`} lang={locale}>
    <header><div className="sanchaya-product-brand"><a className="sanchaya-mark" href="#atlas" aria-label={t.appTitle}><img src={`${import.meta.env.BASE_URL}sanchaya-logo.png`} alt="Sanchaya"/></a><div><p className="eyebrow">{t.digitalAtlas}</p><h1>{t.appTitle}</h1><p className="header-secondary">{t.appSubtitle} · v{ATLAS_RELEASE_VERSION}</p></div></div><div className="header-actions"><nav className="activity-switch" aria-label={kn?'ಚಟುವಟಿಕೆಗಳು':'Activities'}>{activities.map(item=><button key={item.key} type="button" className={`activity-${item.key} ${item.key===currentActivity.key?'picked':''} ${item.key===ACTIVITY_OF[view]?'here':''}`} aria-pressed={item.key===currentActivity.key} aria-current={item.key===ACTIVITY_OF[view]?'true':undefined} title={item.key===ACTIVITY_OF[view]?(kn?'ಈಗಿನ ಪುಟ ಇಲ್ಲಿದೆ':'Current page is here'):undefined} onClick={()=>{setActivity(item.key);if(ACTIVITY_OF[view]!==item.key)navigateView(item.items[0][0])}}><i aria-hidden="true"></i>{item.label}{item.items.some(([itemKey])=>whatsNew.newViews.has(itemKey))&&<em className="nav-new nav-new-dot" role="img" aria-label={kn?'ಹೊಸದು':'New'}></em>}</button>)}</nav><nav className="header-utility-nav" aria-label={locale==='kn'?'ಉಪಯುಕ್ತ ಕೊಂಡಿಗಳು':'Utility links'}>{headerUtilityItems.map(item=>navLink(item))}</nav><Berunda locale={locale}/><button className="mobile-nav-toggle" aria-expanded={mobileNavOpen} aria-controls="primary-navigation" aria-label={mobileNavOpen?(locale==='kn'?'ಮೆನು ಮುಚ್ಚಿ':'Close menu'):(locale==='kn'?'ಮೆನು ತೆರೆಯಿರಿ':'Open menu')} onClick={()=>setMobileNavOpen(open=>!open)}><span aria-hidden="true">☰</span></button><button className="language-switch" aria-label={t.languageLabel} onClick={changeLocale}>{t.switchLanguage}</button></div></header>
    <nav className={`activity-bar activity-${currentActivity.key}`} aria-label={currentActivity.label}><strong className="activity-bar-title"><i aria-hidden="true"></i>{currentActivity.label}</strong><div className="activity-bar-items">{currentActivity.items.map(([key,label])=>{const active=view===key;return <a key={key} className={active?'active':''} aria-current={active?'page':undefined} href={`#${key}`} onClick={event=>{if(active){event.preventDefault();window.scrollTo({top:0,behavior:'smooth'})}}}><span>{label}{whatsNew.newViews.has(key)&&<em className="nav-new">{kn?'ಹೊಸದು':'New'}</em>}</span>{NAV_HINTS[key]&&<small>{NAV_HINTS[key][kn?1:0]}</small>}</a>})}</div><WhatsNew locale={locale} state={whatsNew}/><PublicDataDepth t={t}/></nav>
    <nav id="primary-navigation" className={`portal-nav ${mobileNavOpen?'open':''}`} aria-label={t.primaryNavigation}><WhatsNew locale={locale} state={whatsNew}/>{navGroup('explore',locale==='kn'?'ಅನ್ವೇಷಣೆ':'Explore',exploreNavItems)}{navGroup('experience',locale==='kn'?'ಅನುಭವ':'Experience',experienceNavItems)}{navGroup('nature',locale==='kn'?'ಪ್ರಕೃತಿ':'Nature',natureNavItems)}{navGroup('research',locale==='kn'?'ಸಂಶೋಧನೆ':'Research',researchNavItems)}{navGroup('india',locale==='kn'?'ಭಾರತ ಸಂಶೋಧನೆ':'India research',indiaNavItems)}{navGroup('districts',locale==='kn'?'ಜಿಲ್ಲಾ ಸಮಗ್ರ ಅಟ್ಲಸ್':'District Atlas',districtNavItems)}{navGroup('community',locale==='kn'?'ಯೋಜನೆ ಮತ್ತು ಸಹಯೋಗ':'Project & contribute',communityNavItems)}<PublicDataDepth t={t}/></nav>
    {view==='atlas'&&<main id="atlas" className={`${mapOnlyMode?'atlas-map-only-main':''} ${hiddenPanels.left?'hide-left-panel':''} ${hiddenPanels.right?'hide-right-panel':''}`.trim()}>
      <aside className="sidebar"><GlobalSearch locale={locale} t={t} query={query} setQuery={setQuery} filters={searchFilters} setFilters={setSearchFilters} results={searchResults} onSelect={chooseSearchResult}/><div className="scope-switch"><span>{t.mapScope}</span><div><button className={scope==='karnataka'?'active':''} onClick={()=>chooseMapScope('karnataka')}>{t.karnatakaView}</button><button className={scope==='india'?'active':''} onClick={()=>chooseMapScope('india')}>{t.indiaView}</button><button className={scope==='world'?'active':''} onClick={()=>chooseMapScope('world')}>{t.worldView}</button></div></div><div className="section-title"><span>{t.kingdomsIn} {timelineYearLabel(year,locale)}</span><b>{visible.length}</b></div>{overlapNames&&<div className="kingdom-overlap-note"><strong>{t.overlappingKingdoms}</strong><span>{overlapNames}</span></div>}<div className="kingdom-list">{visible.map(k=><button className={highlightedKingdom?.id===k.id?'selected':''} key={k.id} onClick={()=>{setSelected(k.id);setSelectedEvent(null);setSelectedTerritory(null);setSelectedCulture(null);clearRecordDetails();if(k.type==='external-context'&&k.contextScope==='world')setScope('world');else if(k.type==='external-context'&&scope==='karnataka')setScope('india')}}><i style={{background:k.color}}></i><span><strong>{primary(k.name,locale)}</strong><small>{secondary(k.name,locale)} · {k.start}–{k.end}</small></span></button>)}{!visible.length&&<p className="empty">{t.noKingdom}</p>}</div><div className="layers"><div className="section-title"><span>{t.mapLayers}</span></div>{Object.entries({boundaries:t.boundaries,territorialReach:t.territorialReach,externalKingdoms:`${t.externalKingdoms} · ${activeExternalKingdoms.length}`,dynastyAreas:locale==='kn'?'ರಾಜವಂಶ ಪ್ರದೇಶಗಳು (ಅಂದಾಜು)':'Dynasty areas (approximate)',polityBase:locale==='kn'?'ವಿಶಾಲ ಸಂದರ್ಭದ ರಾಜ್ಯಗಳು (ಅಂದಾಜು)':'Wider polities (generalised)',tradingPosts:locale==='kn'?'ಯುರೋಪಿಯನ್ ವ್ಯಾಪಾರ ನೆಲೆಗಳು':'European trading posts',tradeRoutes:locale==='kn'?'ಬಂದರು ಮತ್ತು ವ್ಯಾಪಾರ ಮಾರ್ಗಗಳು':'Ports and trade routes',historicalMap:locale==='kn'?'ಹಳೆಯ ನಕ್ಷೆ ಪದರ (1914)':'Historic map overlay (1914)',terrain:locale==='kn'?'ಭೂರೂಪ (ಎತ್ತರ) ಹಿನ್ನೆಲೆ':'Terrain background (relief)',districts:t.districtBoundaries,heritageSites:t.heritageCandidates,culture:t.culturalHeritage,temples:t.searchKinds.templeSites,artifacts:t.timelineCategories.artifacts,inscriptions:`${t.inscriptions} · ${activeInscriptions.length}`,researchCandidates:`${t.mapResearchCandidates} · ${visiblePublicReviewCandidates.length}`,events:t.events,people:`${t.people} · ${activePeople.length}`,modern:t.modernMap}).map(renderMapLayerControl)}{renderReviewLayerNote()}</div><details className="sidebar-object-icon-key"><summary>{locale==='kn'?'ನಕ್ಷೆ ಗುರುತುಗಳ ಸೂಚಿ':'Map icon key'}</summary><div><span><i className="legend-object-icon temple">{objectIcon('temple')}</i>{t.timelineCategories.temples}</span><span><i className="legend-object-icon inscription">{objectIcon('inscription')}</i>{t.timelineCategories.inscriptions}</span><span><i className="legend-object-icon artifact">{objectIcon('artifact')}</i>{t.timelineCategories.artifacts}</span><span><i className="legend-object-icon event">{objectIcon('war')}</i>{t.timelineCategories.wars}</span><span><i className="legend-object-icon culture">{objectIcon('monument')}</i>{t.timelineCategories.monuments}</span><span><i className="legend-object-icon external">{objectIcon('territory')}</i>{t.externalKingdoms}</span></div></details>{(layers.heritageSites||layers.districts)&&<div className="heritage-map-filters"><strong>{t.mapHeritageFilters}</strong><select aria-label={t.allDistricts} value={selectedDistrict} onChange={event=>setSelectedDistrict(event.target.value)}><option value="all">{t.allDistricts}</option>{atlasData.heritageAudits.map(audit=><option key={audit.id} value={audit.id}>{primary(audit.district,locale)}</option>)}</select><select aria-label={t.allHeritageCategories} value={heritageCategory} onChange={event=>setHeritageCategory(event.target.value)}><option value="all">{t.allHeritageCategories}</option>{Object.keys(t.heritageCategoryLabels).map(value=><option key={value} value={value}>{t.heritageCategoryLabels[value]}</option>)}</select><select aria-label={t.heritageAuthorityFilter} value={heritageAuthority} onChange={event=>setHeritageAuthority(event.target.value)}>{Object.entries(t.heritageAuthorityLabels).map(([value,label])=> <option key={value} value={value}>{label}</option>)}</select><label className="heritage-show-all"><input type="checkbox" checked={showAllHeritage} onChange={event=>setShowAllHeritage(event.target.checked)}/><span>{t.showAllHeritage}</span></label><small><b>{visibleHeritage.length}</b> {showAllHeritage?t.allHeritageShown:t.visibleThisYear} · <b>{futureHeritage.length}</b> {t.appearLater} · <b>{undatedHeritage.length}</b> {t.awaitingDate}</small></div>}</aside>
      <section className={`map-stage theme-${mapTheme} ${compareYear!=null?'compare-mode':''}`}>
        <button type="button" className="panel-toggle panel-toggle-left" aria-expanded={!hiddenPanels.left} onClick={()=>togglePanel('left')} title={hiddenPanels.left?(locale==='kn'?'ಎಡ ಫಲಕ ತೋರಿಸಿ':'Show left panel'):(locale==='kn'?'ಎಡ ಫಲಕ ಮರೆಮಾಡಿ':'Hide left panel')}>{hiddenPanels.left?'›':'‹'}</button>
        <button type="button" className="panel-toggle panel-toggle-right" aria-expanded={!hiddenPanels.right} onClick={()=>togglePanel('right')} title={hiddenPanels.right?(locale==='kn'?'ವಿವರ ಫಲಕ ತೋರಿಸಿ':'Show details panel'):(locale==='kn'?'ವಿವರ ಫಲಕ ಮರೆಮಾಡಿ':'Hide details panel')}>{hiddenPanels.right?'‹':'›'}</button>
        {mapOnlyMode&&<div className="map-only-controls"><div><strong>{timelineYearLabel(year,locale)}</strong><span>{t.mapOnlyHint}</span></div><div className="map-only-scope" role="group" aria-label={t.mapScope}><button className={scope==='karnataka'?'active':''} onClick={()=>chooseMapScope('karnataka')}>{t.karnatakaView}</button><button className={scope==='india'?'active':''} onClick={()=>chooseMapScope('india')}>{t.indiaView}</button><button className={scope==='world'?'active':''} onClick={()=>chooseMapScope('world')}>{t.worldView}</button></div><details><summary>{t.mapOnlyLayers}</summary><div>{[['boundaries',t.boundaries],['territorialReach',t.territorialReach],['dynastyAreas',locale==='kn'?'ರಾಜವಂಶ ಪ್ರದೇಶಗಳು (ಅಂದಾಜು)':'Dynasty areas (approximate)'],['externalKingdoms',t.externalKingdoms],['polityBase',locale==='kn'?'ವಿಶಾಲ ಸಂದರ್ಭದ ರಾಜ್ಯಗಳು':'Wider polities'],['tradingPosts',locale==='kn'?'ಯುರೋಪಿಯನ್ ವ್ಯಾಪಾರ ನೆಲೆಗಳು':'European trading posts'],['tradeRoutes',locale==='kn'?'ಬಂದರು ಮತ್ತು ಮಾರ್ಗಗಳು':'Ports and routes'],['historicalMap',locale==='kn'?'ಹಳೆಯ ನಕ್ಷೆ (1914)':'Historic map (1914)'],['terrain',locale==='kn'?'ಭೂರೂಪ ಹಿನ್ನೆಲೆ':'Terrain background'],['events',t.events],['people',t.people],['inscriptions',t.inscriptions],['temples',t.searchKinds.templeSites],['culture',t.culturalHeritage],['artifacts',t.timelineCategories.artifacts],['researchCandidates',t.mapResearchCandidates]].map(renderMapLayerControl)}{renderReviewLayerNote()}</div></details></div>}
        <MapContainer center={[atlasMapView.lat,atlasMapView.lng]} zoom={atlasMapView.zoom} minZoom={2} scrollWheelZoom><IndiaBoundary/>
          <MapViewport scope={scope} scopeReset={scopeReset} comparing={compareYear!=null} selectedEvent={selectedEvent} selectedTerritory={selectedTerritory} selectedCulture={selectedCulture} selectedWorkPosition={selectedWorkPosition} selectedPersonPosition={selectedPersonPosition} selectedInscription={selectedInscription} selectedSearchPlace={selectedSearchPlace} comparisonPositions={comparisonPositions} preserveInitialMapView={Boolean(lastAtlasMapView.current)}/>
          <MapResizeOnMode active={mapOnlyMode}/>
          <MapShareSync onMapMove={position=>{lastAtlasMapView.current=position;setMapZoom(position.zoom);if(view==='atlas')replaceShareUrl({map:position})}}/>
          {layers.terrain?<TileLayer maxZoom={17} attribution='Map data &copy; OpenStreetMap contributors, SRTM | Style &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA)' url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"/>:layers.modern&&<TileLayer attribution='&copy; OpenStreetMap contributors' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"/>}
          <LocalizedMapLabels locale={locale} capitalIds={activeCapitalIds} districtGeojson={districtGeojson} showDistricts={layers.districts} suppressLabels={Boolean(selectedEvent||selectedTerritory||selectedCulture||selectedPerson||selectedWork||selectedInscription||selectedSearchPlace)}/>
          {layers.historicalMap&&<HistoricalMapLayer year={year} opacity={historicalOpacity}/>}
          {layers.polityBase&&<PolityBaseLayer year={year} locale={locale}/>}
          {layers.dynastyAreas&&<DynastyAreasLayer year={year} locale={locale}/>}
          {layers.tradeRoutes&&<TradeRoutesLayer year={year} locale={locale}/>}
          {layers.tradingPosts&&<TradingPostsLayer year={year} locale={locale}/>}
          {layers.districts&&districtGeojson&&<GeoJSON interactive={false} key={`${locale}-${selectedDistrict}-${districtGeojson.features.length}`} data={districtGeojson} style={feature=>({color:selectedDistrict===feature.properties.id?'#3f37c9':'#68738b',weight:selectedDistrict===feature.properties.id?3:1.2,fillColor:'#4361ee',fillOpacity:selectedDistrict===feature.properties.id ? .12 : .025,dashArray:selectedDistrict===feature.properties.id?null:'5 4'})}/>}
          {layers.boundaries&&highlightedKingdom?.type==='external-governance'&&<Polygon key={highlightedKingdom.id} positions={highlightedKingdom.polygon} pathOptions={{className:'kingdom-boundary selected-kingdom-boundary',color:highlightedKingdom.color,fillColor:highlightedKingdom.color,fillOpacity:.3,weight:3,dashArray:'8 6'}} eventHandlers={{click:()=>{setSelected(highlightedKingdom.id);setSelectedEvent(null);setSelectedTerritory(null);setSelectedCulture(null);clearRecordDetails()}}}></Polygon>}
          {layers.externalKingdoms&&activeExternalKingdoms.map(polity=>{
            const selectedContext=highlightedKingdom?.id===polity.id
            return <Polygon key={`context-${polity.id}`} positions={polity.polygon} pathOptions={{className:'external-context-boundary',color:polity.color,fillColor:polity.color,fillOpacity:selectedContext ? .18 : .07,weight:selectedContext?3:1.5,dashArray:'6 7'}} eventHandlers={{click:()=>{setSelected(polity.id);setSelectedEvent(null);setSelectedTerritory(null);setSelectedCulture(null);clearRecordDetails();if(polity.contextScope==='world')setScope('world');else if(scope==='karnataka')setScope('india')}}}></Polygon>
          })}
          {layers.boundaries&&highlightedCoreTerritories.map(territory=>{const polity=territory.polityIds.map(id=>entityById.get(id)).find(item=>highlightedPolityIds.has(item?.id))||entityById.get(territory.polityIds[0]);const color=polity?.color||territoryColors['core-administered'];return <Polygon key={territory.id} positions={territory.positions} pathOptions={{className:'kingdom-boundary selected-kingdom-boundary',color,fillColor:color,fillOpacity:selectedTerritory?.id===territory.id ? .38 : .22,weight:selectedTerritory?.id===territory.id ? 3 : 2}} eventHandlers={{click:()=>chooseTerritory(territory)}}></Polygon>})}
          {layers.territorialReach&&highlightedReachTerritories.map(territory=>{const style=territoryStyles[territory.classification];const color=territoryColors[territory.classification];const props={color,fillColor:color,fillOpacity:style.fillOpacity,weight:selectedTerritory?.id===territory.id?4:style.weight,dashArray:style.dashArray};return territory.geometry.type==='LineString'?<Polyline key={territory.id} positions={territory.positions} pathOptions={props} eventHandlers={{click:()=>chooseTerritory(territory)}}></Polyline>:<Polygon key={territory.id} positions={territory.positions} pathOptions={props} eventHandlers={{click:()=>chooseTerritory(territory)}}></Polygon>})}
          {compareYear!=null&&comparisonChanges.map(territory=>{const props={color:'#009a9d',fillColor:'#009a9d',fillOpacity:territory.geometry.type==='Polygon'?.08:0,weight:selectedTerritory?.id===territory.id?5:3,dashArray:'7 5'};return territory.geometry.type==='LineString'?<Polyline key={`compare-${territory.id}`} positions={territory.positions} pathOptions={props} eventHandlers={{click:()=>chooseTerritory(territory)}}></Polyline>:<Polygon key={`compare-${territory.id}`} positions={territory.positions} pathOptions={props} eventHandlers={{click:()=>chooseTerritory(territory)}}></Polygon>})}
          {layers.inscriptions&&activeInscriptions.map(item=>{const pending=needsHumanReview(item.review?.status);const polity=item.polity||entityById.get(item.polityId);return <Marker key={item.id} title={markerTitle(item,locale)} position={item.coords} icon={categoryMarkerIcon({...item,kind:'inscription'},{pending,selected:selectedInscription?.id===item.id,color:'#9a6b24'})} zIndexOffset={selectedInscription?.id===item.id?500:100} eventHandlers={{click:()=>chooseInscription(item)}}><Popup><strong>{primary(item.name,locale)}</strong><br/><span>{primary(item.placeName,locale)}</span><br/><span>{t.associatedKingdom}: {primary(polity?.name,locale)}</span><br/><small>{pending?t.pendingHumanReview:item.review?.status}</small></Popup></Marker>})}
          {layers.researchCandidates&&reviewCandidateGroups.map(group=>group.items.length===1?(()=>{const item=group.items[0];const kind=objectKindFor({...item,kind:item.recordKind,storyKind:item.recordKind});const selectedCandidate=selectedSearchPlace?.reviewCandidateId===item.id;return <Marker key={`research-${item.id}`} title={markerTitle(item,locale)} position={item.coords} icon={categoryMarkerIcon({...item,kind,storyKind:item.recordKind},{pending:true,selected:selectedCandidate,color:'#b06a1f'})} zIndexOffset={selectedCandidate?500:40}><Popup><ReviewCandidatePopup item={item} locale={locale} t={t}/></Popup></Marker>})():<Marker key={`research-cluster-${group.key}`} title={markerTitle(group,locale)} position={group.coords} icon={reviewClusterIcon(group.items.length)} zIndexOffset={35}><Popup maxWidth={330}><div className="review-cluster-popup"><strong>{group.items.length} {t.pendingReviewRecords}</strong><small>{t.zoomForIndividualMarkers}</small><div>{group.items.slice(0,12).map(item=><ReviewCandidatePopup key={item.id} item={item} locale={locale} t={t} compact/>)}</div>{group.items.length>12&&<em>+ {group.items.length-12} {t.moreRecords}</em>}</div></Popup></Marker>)}
          {layers.periodicals&&activePeriodicalSites.map(site=>{const selected=selectedPeriodicalSite?.id===site.id;return <Marker key={`periodical-${site.id}`} title={markerTitle(site,locale)} position={site.coords} icon={categoryMarkerIcon({...site,kind:'literature'},{pending:true,selected,color:'#5f6796'})} zIndexOffset={selected?560:210} eventHandlers={{click:()=>{setSelectedPeriodicalSite(site);setSelectedSearchPlace({coords:site.coords,periodicalSiteId:site.id})}}}><Popup><strong>{primary(site.name,locale)}</strong><br/><span>{primary(site.place,locale)}</span><br/><small>{site.periodicalIds.length.toLocaleString('en-IN')} {locale==='kn'?'ಪತ್ರಿಕೆ/ಮಾಸಿಕೆ ದಾಖಲೆಗಳು':'newspaper and magazine records'}</small><br/>{site.yearFrom?`${site.yearFrom}–${site.yearTo||site.yearFrom} ${t.ce}`:(locale==='kn'?'ದಿನಾಂಕ ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ':'Dates under review')}<br/><small>{t.pendingHumanReview} · Patrika Sanchaya</small></Popup></Marker>})}
          {layers.artifacts&&activeArtifacts.map(item=>{const selected=selectedSearchPlace?.artifactId===item.id;const polity=entityById.get(item.polityId);return <Marker key={`artifact-${item.id}`} title={markerTitle(item,locale)} position={item.coords} icon={categoryMarkerIcon({...item,kind:'artifact'},{pending:true,selected,color:polity?.color||'#8b5aa5'})} zIndexOffset={selected?570:230} eventHandlers={{click:()=>setSelectedSearchPlace({coords:item.coords,artifactId:item.id})}}><Popup><strong>{primary(item.name,locale)}</strong><br/><span>{t.timelineCategories.artifacts} · {primary(polity?.name,locale)}</span><br/><small>{evidenceDateLabel(item.date,locale)}</small><br/>{primary(item.description,locale)}<br/><small>{t.pendingHumanReview} · {item.location.precision}</small></Popup></Marker>})}
          {activeMapCulture.map(item=>{const pending=needsHumanReview(item.review?.status);const color=isTempleRecord(item)?'#a65f24':cultureColors[item.category];return <Marker key={item.id} title={markerTitle(item,locale)} position={item.coords} icon={categoryMarkerIcon(item,{pending,selected:selectedCulture?.id===item.id,color})} zIndexOffset={selectedCulture?.id===item.id?500:200} eventHandlers={{click:()=>chooseCulture(item)}}><Popup><strong>{primary(item.name,locale)}</strong><br/>{isTempleRecord(item)?t.timelineCategories.temples:t.cultureCategories[item.category]} · {item.date.from} {t.ce}<br/>{primary(item.description,locale)}<br/><small>{pending?t.pendingHumanReview:item.review?.status}</small></Popup></Marker>})}
          {layers.people&&activePeople.map(person=>{const pending=needsHumanReview(person.review?.status);const selectedPersonMarker=selectedPerson?.id===person.id;const color=personColorFor(person);return <Marker key={`person-${person.id}`} title={markerTitle(person,locale)} position={person.coords} icon={categoryMarkerIcon({...person,kind:'person'},{pending,selected:selectedPersonMarker,color})} zIndexOffset={selectedPersonMarker?650:320} eventHandlers={{click:()=>choosePerson(person)}}><Popup><strong>{primary(person.name,locale)}</strong><br/><span>{secondary(person.name,locale)}</span><br/><small>{person.roles?.map(role=>personRoleLabel(role,locale)).join(' · ')} · {timelineYearLabel(person.year,locale)}</small><br/><small>{pending?t.pendingHumanReview:person.review?.status}</small>{person.citations?.[0]&&<><br/><SourceLink href={sourceById.get(person.citations[0].sourceId)?.url} label={t.openSource} locale={locale}/></>}</Popup></Marker>})}
          {selectedWork&&selectedWorkPosition&&<CircleMarker center={selectedWorkPosition} radius={10} pathOptions={{color:'#fff',fillColor:cultureColors.literature,fillOpacity:1,weight:3}}><Tooltip permanent direction="top">{t.associatedCourt}: {primary(selectedWork.name,locale)}</Tooltip></CircleMarker>}
          {selectedPerson&&selectedPersonPosition&&<CircleMarker center={selectedPersonPosition} radius={10} pathOptions={{color:'#fff',fillColor:'#b26a22',fillOpacity:1,weight:3}}/>}
          {layers.heritageSites&&visibleHeritage.map(site=>{const pending=site.verification.verificationStatus!=='verified';return <Marker key={`heritage-${site.id}`} title={markerTitle(site,locale)} position={site.coords} icon={categoryMarkerIcon({...site,kind:'heritage'},{pending,color:heritageStatusColors[site.verification.verificationStatus]})} zIndexOffset={50}><Popup><strong>{primary(site.name,locale)}</strong><br/><span>{secondary(site.name,locale)}</span><br/>{primary(site.district,locale)} · {t.verificationLabels[site.verification.verificationStatus]}<br/><small>{pending?t.pendingHumanReview:site.authorityTags.map(tag=>t.heritageAuthorityLabels[tag]).join(' · ')}</small><br/>{site.verification.protectionStatus[0]&&<>{primary(site.verification.protectionStatus[0].designation,locale)}<br/></>}{site.creationPhase&&<>{t.timelineAppearance}: {evidenceDateLabel(site.creationPhase.date,locale)}<br/>{primary(site.creationPhase.name,locale)}<br/></>}{t.coordinates}: {site.coords[0].toFixed(5)}, {site.coords[1].toFixed(5)}{site.verification.siteCitations[0]&&<><br/><SourceLink href={site.verification.siteCitations[0].url} label={t.openSource} locale={locale}/></>}</Popup></Marker>})}
          {layers.events&&nearbyConnections.map(event=><Polyline key={`connection-${event.id}`} positions={event.connectionPositions} pathOptions={{color:connectionColors[event.connectionCategory],weight:selectedEvent?.id===event.id?5:3,opacity:selectedEvent?.id===event.id?1:.72,dashArray:connectionDash[event.connectionCategory]}} eventHandlers={{click:()=>chooseEvent(event)}}></Polyline>)}
          {layers.events&&nearbyEvents.map(event=>{const pending=!['reviewed','verified','published'].includes(event.review?.status);return <Marker key={event.id} title={markerTitle(event,locale)} position={event.coords} icon={categoryMarkerIcon({...event,storyKind:'event'},{pending,selected:selectedEvent?.id===event.id,color:eventColors[event.type]||'#785f45'})} zIndexOffset={selectedEvent?.id===event.id?500:150} eventHandlers={{click:()=>chooseEvent(event)}}/>})}
          {layers.events&&selectedEvent&&!selectedEvent.reach&&selectedEvent.routePositions.length>0&&<Polyline positions={selectedEvent.routePositions} pathOptions={{color:eventColors[selectedEvent.type]||'#785f45',weight:3,dashArray:'8 7'}}/>}
        </MapContainer>
        <div className="map-theme-control" role="group" aria-label={t.mapTheme} title={t.mapThemeNote}><span>{t.mapTheme}</span><div><button className={mapTheme==='modern'?'active':''} aria-pressed={mapTheme==='modern'} onClick={()=>setMapTheme('modern')}>{t.modernTheme}</button><button className={mapTheme==='historical'?'active':''} aria-pressed={mapTheme==='historical'} onClick={()=>setMapTheme('historical')}>{t.historicalTheme}</button></div><button className="map-only-style-toggle dynasty-toggle" aria-pressed={layers.dynastyAreas} onClick={()=>setLayers(value=>({...value,dynastyAreas:!value.dynastyAreas,boundaries:value.dynastyAreas,territorialReach:value.dynastyAreas}))}>{locale==='kn'?'ರಾಜವಂಶ ಪ್ರದೇಶಗಳು':'Dynasty areas'}</button><button className="map-only-style-toggle" aria-pressed={mapOnlyMode} onClick={()=>setMapOnlyMode(value=>!value)}>{mapOnlyMode?t.exitMapOnly:t.enterMapOnly}</button></div>
        <div className={`map-legend ${mapLegendOpen?'mobile-open':'is-minimized'}`}>
          <button className="map-legend-toggle mobile-overlay-toggle" aria-expanded={mapLegendOpen} aria-label={mapLegendOpen?t.minimizeMapLegend:t.showMapLegend} onClick={()=>setMapLegendOpen(open=>!open)}>
            {mapLegendOpen?t.minimizeMapLegend:t.showMapLegend}
          </button>
          {mapLegendOpen&&renderObjectIconKey()}
          <div className="map-legend-content">{layers.dynastyAreas&&<DynastyAreasLegend year={year} locale={locale}/>}{layers.polityBase&&<PolityBaseLegend year={year} locale={locale}/>}{layers.tradingPosts&&<TradingPostsLegend year={year} locale={locale}/>}{layers.tradeRoutes&&<TradeRoutesLegend year={year} locale={locale}/>}{layers.historicalMap&&<HistoricalMapLegend year={year} locale={locale} opacity={historicalOpacity} onOpacity={setHistoricalOpacity}/>}{compareYear!=null?<div className="comparison-legend"><span><i className="territory-symbol core"></i>{year}: {t.beforeLayer}</span><span><i className="territory-symbol comparison"></i>{compareYear}: {t.afterLayer}</span><span>{t.unchangedEvidence}: {unchangedTerritoryCount}</span><small>{t.comparisonHelp}</small></div>:<><span><i className="territory-symbol core"></i>{t.territoryClasses['core-administered']}</span>{layers.districts&&<><span><i className="district-symbol"></i>{t.districtBoundaries}</span><a href="https://mapservice.gov.in/mapserviceserv176/rest/services/BharatMapService_Karnataka/Admin_Boundary_District/MapServer" target="_blank" rel="noreferrer">{t.districtBoundarySource} ↗</a></>}{layers.heritageSites&&<><span><i className="dot heritage-dot"></i>{t.heritageCandidates} · {visibleHeritage.length}</span><div className="heritage-authority-legend"><b>{t.heritageAuthorityFilter}</b>{['unesco','asi','state','research'].map(tag=><span key={tag}>{t.heritageAuthorityLabels[tag]}</span>)}</div></>}{layers.territorialReach&&<><span><i className="territory-symbol influence"></i>{t.territoryClasses['tributary-influence']}</span><span><i className="territory-symbol contested"></i>{t.territoryClasses['contested-zone']}</span><span><i className="territory-symbol temporary"></i>{t.territoryClasses['temporary-occupation']}</span></>}<span><i className="dot event-dot"></i>{t.events}</span>{(layers.events||layers.researchCandidates||layers.inscriptions||layers.culture||layers.temples||layers.heritageSites)&&<span><i className="research-ring"></i>{t.pendingHumanReview}</span>}{layers.events&&<div className="connection-legend"><b>{t.historicalConnections}</b>{Object.entries(connectionColors).filter(([key])=>key!=='military'&&key!=='other').map(([key,color])=><span key={key}><i className="connection-line" style={{'--connection-color':color}}></i>{t.connectionTypes[key]}</span>)}</div>}{layers.culture&&<span><i className="dot culture-dot"></i>{t.culturalHeritage} · {activeMapCulture.filter(item=>!isTempleRecord(item)).length}</span>}{layers.temples&&<span><i className="dot culture-dot"></i>{t.searchKinds.templeSites} · {activeMapCulture.filter(isTempleRecord).length}</span>}{layers.territorialReach&&highlightedReachTerritories.length>0&&<div className="active-territories"><b>{t.activeTerritorialEvidence}</b>{highlightedReachTerritories.map(territory=><button key={territory.id} className={selectedTerritory?.id===territory.id?'active':''} onClick={()=>chooseTerritory(territory)}><i style={{background:territoryColors[territory.classification]}}></i>{primary(territory.name,locale)}</button>)}</div>}</>}</div>
        </div>
        <div className="map-bottom-stack">
        <EventRail locale={locale} t={t} year={year} stories={layers.externalKingdoms?timelineStories:localTimelineStories} selectedId={selectedEvent?.id||selectedTerritory?.id||selectedPerson?.id||selectedWork?.id||selectedInscription?.id||selectedCulture?.id||selectedPeriodicalSite?.id||selectedSearchPlace?.reviewCandidateId||selectedSearchPlace?.periodicalSiteId||selectedSearchPlace?.artifactId||selected} onSelect={chooseTimelineStory} onCategoryChange={coordinateTimelineCategory}/>
        <Timeline year={year} setYear={changeTimelineYear} compareYear={compareYear} setCompareYear={setCompareYear} onPreset={preset=>{setYear(preset.from);setCompareYear(preset.to);setScope('india');setScopeReset(value=>value+1);setSelectedEvent(null);setSelectedTerritory(null);setSelectedCulture(null);clearRecordDetails()}} t={t} locale={locale}/>
        </div>
      </section>
      <section className="detail-panel-stack">
        {inspectorRecord?(
          <RecordInspector
            record={inspectorRecord}
            locale={locale}
            t={t}
            open={inspectorOpen}
            onClose={()=>window.matchMedia('(min-width: 1051px)').matches?(!hiddenPanels.right&&togglePanel('right')):returnToStateView()}
            onSuggestCorrection={()=>navigateView('contribute')}
            onChooseRecord={choosePersonRecord}
          />
        ):(
          <BceResearchContext locale={locale} t={t} year={year} onOpenEpigraphy={()=>navigateView('epigraphy')}/>
        )}
        {inspectorRecord&&inspectorOpen===false&&typeof window!=='undefined'&&window.matchMedia('(max-width: 1050px)').matches&&(
          <button className="record-inspector-trigger" type="button" onClick={()=>setInspectorOpen(true)} aria-label={t.viewDetails||'View details'} title={t.viewDetails||'View details'}>
            {t.viewDetails||'View details'}
          </button>
        )}
        {inspectorRecord&&(
          <ContributeActions recordId={inspectorRecord.id} recordType={inspectorRecord.kind==='territory'?'territorialExtent':inspectorRecord.kind==='culture'?'culturalHeritage':inspectorRecord.kind} name={inspectorRecord.name} locale={locale}/>
        )}
      </section>
    </main>}
    {view==='research'&&<Suspense fallback={<PortalFallback/>}><ResourcesCollaborations locale={locale} methodCards={t.cards}/></Suspense>}
    {view==='relations'&&<Suspense fallback={<PortalFallback/>}><GlobalRelationsExplorer locale={locale} mapTheme={mapTheme} setMapTheme={setMapTheme} onOpenAtlas={item=>{if(item.kind==='event'){const event=events.find(record=>record.id===item.id);if(event)chooseEvent(event)}else{const territory=territorialExtents.find(record=>record.id===item.id);if(territory)chooseTerritory(territory)}navigateView('atlas')}}/></Suspense>}
    {view==='india-relations'&&<Suspense fallback={<PortalFallback/>}><GlobalRelationsExplorer scope="india" locale={locale} mapTheme={mapTheme} setMapTheme={setMapTheme} onOpenAtlas={item=>{if(item.kind==='event'){const event=events.find(record=>record.id===item.id);if(event)chooseEvent(event)}else{const territory=territorialExtents.find(record=>record.id===item.id);if(territory)chooseTerritory(territory)}navigateView('atlas')}}/></Suspense>}
    {DISTRICT_SECTION[view]&&<DistrictHub section={DISTRICT_SECTION[view]} locale={locale} t={t} districtGeojson={districtGeojson} mapTheme={mapTheme} setMapTheme={setMapTheme} onChooseInscription={item=>{chooseInscription(item);navigateView('atlas')}}/>}
    {view==='people'&&<Suspense fallback={<PortalFallback/>}><PeopleExplorer locale={locale} districtGeojson={districtGeojson} mapTheme={mapTheme} setMapTheme={setMapTheme} onOpenAtlas={person=>{choosePerson(person);navigateView('atlas')}}/></Suspense>}
    {view==='freedom'&&<Suspense fallback={<PortalFallback/>}><FreedomMovementExplorer locale={locale} districtGeojson={districtGeojson} mapTheme={mapTheme} setMapTheme={setMapTheme}/></Suspense>}
    {view==='globe'&&<Suspense fallback={<PortalFallback/>}><GlobePage locale={locale}/></Suspense>}
    {view==='education'&&<Suspense fallback={<PortalFallback/>}><EducationPage locale={locale}/></Suspense>}
    {view==='climate'&&<Suspense fallback={<PortalFallback/>}><ClimatePage locale={locale}/></Suspense>}
    {view==='authors'&&<Suspense fallback={<PortalFallback/>}><AuthorsPage locale={locale}/></Suspense>}
    {view==='literature'&&<Suspense fallback={<PortalFallback/>}><LiteratureEpigraphyExplorer kind="literature" locale={locale} mapTheme={mapTheme} onOpenAtlas={item=>{chooseWork(item);navigateView('atlas')}}/></Suspense>}
    {view==='epigraphy'&&<Suspense fallback={<PortalFallback/>}><LiteratureEpigraphyExplorer kind="epigraphy" locale={locale} mapTheme={mapTheme} isCommunityMember={Boolean(communityUser)} onOpenAtlas={item=>{chooseInscription(inscriptionById.get(item.id)||item);navigateView('atlas')}}/></Suspense>}
    {view==='coins'&&<Suspense fallback={<PortalFallback/>}><CoinExplorer locale={locale}/></Suspense>}
    {view==='donate'&&<Suspense fallback={<PortalFallback/>}><Donate locale={locale}/></Suspense>}
    {view==='food'&&<Suspense fallback={<PortalFallback/>}><FoodCulturePage locale={locale}/></Suspense>}
    {view==='kale'&&<Suspense fallback={<PortalFallback/>}><ArtsPage locale={locale}/></Suspense>}
    {view==='recreation'&&<Suspense fallback={<PortalFallback/>}><RecreationPage locale={locale}/></Suspense>}
    {view==='fonts'&&<Suspense fallback={<PortalFallback/>}><FontShowcase locale={locale}/></Suspense>}
    {view==='dynasties'&&<Suspense fallback={<PortalFallback/>}><DynastyMapPage locale={locale}/></Suspense>}
    {view==='karnataka-history'&&<Suspense fallback={<PortalFallback/>}><KarnatakaHistoryPage locale={locale}/></Suspense>}
    {view==='who-ruled'&&<Suspense fallback={<PortalFallback/>}><WhoRuledPage locale={locale}/></Suspense>}
    {view==='scripts'&&<Suspense fallback={<PortalFallback/>}><ScriptEvolutionExplorer locale={locale} initialSelectedId={selectedScriptId}/></Suspense>}
    {view==='trails'&&<Suspense fallback={<PortalFallback/>}><TrailExplorer locale={locale}/></Suspense>}
    {view==='historical-maps'&&<Suspense fallback={<PortalFallback/>}><HistoricalMapsPage locale={locale}/></Suspense>}
    {view==='year-sheet'&&<Suspense fallback={<PortalFallback/>}><YearSheetPage locale={locale}/></Suspense>}
    {view==='trading-posts'&&<Suspense fallback={<PortalFallback/>}><TradingPostsPage locale={locale}/></Suspense>}
    {view==='exam'&&<Suspense fallback={<PortalFallback/>}><ExamCoach locale={locale}/></Suspense>}
    {view==='aata-paata'&&<Suspense fallback={<PortalFallback/>}><AataPaata locale={locale}/></Suspense>}
    {view==='evidence'&&<Suspense fallback={<PortalFallback/>}><EvidenceWorkflow locale={locale} communityUser={communityUser}/></Suspense>}
    {view==='research-tasks'&&<Suspense fallback={<PortalFallback/>}><CommunityResearchTasks locale={locale}/></Suspense>}
    {view==='contribute'&&<Suspense fallback={<PortalFallback/>}><Community locale={locale} section="contribute" onAuthenticated={handleAuthenticated} onLogout={handleLoggedOut}/></Suspense>}
    {view==='admin'&&(import.meta.env.VITE_STATIC_DATASET==='true'?<AdminAccessGate locale={locale} staticBuild/>:!communityAuthChecked?<PortalFallback/>:!communityUser?.roles?.includes('administrator')?<AdminAccessGate locale={locale} user={communityUser}/>:<Suspense fallback={<PortalFallback/>}><Admin embedded locale={locale} user={communityUser}/></Suspense>)}
    {view==='account'&&<Suspense fallback={<PortalFallback/>}><Community locale={locale} section="account" onAuthenticated={handleAuthenticated} onLogout={handleLoggedOut}/></Suspense>}
    {view==='profile'&&<Suspense fallback={<PortalFallback/>}><Community locale={locale} section="profile" onAuthenticated={handleAuthenticated} onLogout={handleLoggedOut}/></Suspense>}
    {view==='reviews'&&<Suspense fallback={<PortalFallback/>}><Community locale={locale} section="reviews" onAuthenticated={handleAuthenticated} onLogout={handleLoggedOut}/></Suspense>}
    {view==='operations'&&<Suspense fallback={<PortalFallback/>}><Community locale={locale} section="operations" onAuthenticated={handleAuthenticated} onLogout={handleLoggedOut}/></Suspense>}
    {(view==='about'||view==='contact')&&<nav className="about-contact-tabs" aria-label={locale==='kn'?'ನಮ್ಮ ಬಗ್ಗೆ ಮತ್ತು ಸಂಪರ್ಕ':'About and contact'}><a href="#about" className={view==='about'?'active':''} aria-current={view==='about'?'page':undefined}>{locale==='kn'?'ನಮ್ಮ ಬಗ್ಗೆ':'About'}</a><a href="#contact" className={view==='contact'?'active':''} aria-current={view==='contact'?'page':undefined}>{locale==='kn'?'ಸಂಪರ್ಕಿಸಿ':'Contact'}</a></nav>}
    {view==='about'&&<Suspense fallback={<PortalFallback/>}><About locale={locale}/></Suspense>}
    {view==='contact'&&<Suspense fallback={<PortalFallback/>}><Contact locale={locale}/></Suspense>}
    {INDIA_DATASET[view]&&<Suspense fallback={<PortalFallback/>}><IndiaResearchExplorer key={view} dataset={INDIA_DATASET[view]} locale={locale}/></Suspense>}
    {view==='licenses'&&<Suspense fallback={<PortalFallback/>}><Licences locale={locale}/></Suspense>}
    {view==='data-wanted'&&<Suspense fallback={<PortalFallback/>}><DataWanted locale={locale}/></Suspense>}
    {view==='press'&&<Suspense fallback={<PortalFallback/>}><PressExplorer locale={locale}/></Suspense>}
    {view==='migration'&&<Suspense fallback={<PortalFallback/>}><MigrationExplorer locale={locale}/></Suspense>}
    {view==='species'&&<Suspense fallback={<PortalFallback/>}><SpeciesExplorer locale={locale}/></Suspense>}
    {view==='geography'&&<Suspense fallback={<PortalFallback/>}><GeographyNatureExplorer locale={locale} districtGeojson={districtGeojson}/></Suspense>}
    {view==='atlas'&&<a className="contact-chat-launcher" href="#contact" aria-label={locale==='kn'?'ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ':'Contact us'} title={locale==='kn'?'ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ':'Contact us'}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4.75h16v11.5H9.75L5 20v-3.75H4z"/></svg>
      <span>{locale==='kn'?'ಸಂಪರ್ಕಿಸಿ':'Contact'}</span>
    </a>}
    <GuidedTour tourKey={view} locale={locale} steps={guidedTourSteps(view,locale,Boolean(communityUser))}/>
    {!communityUser&&<JoinBanner locale={locale} view={view}/>}
    <footer><PwaControls locale={locale} t={t}/><span className="footer-brand"><img src={`${import.meta.env.BASE_URL}sanchaya-logo.png`} alt=""/>{atlasData.meta.title.kn} · Karnataka Historical Atlas · v{ATLAS_RELEASE_VERSION}</span><span className="footer-partners"><a href="#about"><span className="partner-icon"><img src={`${import.meta.env.BASE_URL}sanchaya-logo.png`} alt=""/></span>{locale==='kn'?'ನಮ್ಮ ಬಗ್ಗೆ':'About'}</a><i aria-hidden="true">·</i><a href="#donate">{locale==='kn'?'♥ ಬೆಂಬಲಿಸಿ':'♥ Support the atlas'}</a><i aria-hidden="true">·</i><a href="#licenses">{locale==='kn'?'ವಾಣಿಜ್ಯೇತರ ಬಳಕೆಗೆ ಮಾತ್ರ · ಪರವಾನಗಿ':'Non-commercial use only · Licence'}</a>{socialLinks.length>0&&<><i aria-hidden="true">·</i><span className="footer-social"><small>{locale==='kn'?'ನವೀಕರಣಗಳನ್ನು ಅನುಸರಿಸಿ':'Follow project updates'}</small>{socialLinks.map(([label,url])=><a href={url} target="_blank" rel="noreferrer" key={label}>{label} ↗</a>)}</span></>}</span></footer>
  </div>
}
