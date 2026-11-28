import { useMemo, useState } from 'react'
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { EDUCATION_CATEGORIES, EDUCATION_KINDS, educationAccessed, educationInstitutions } from './data/education'
import MapAutoSize from './MapAutoSize'
import './education.css'

const copy={
  kn:{
    eyebrow:'ಶಿಕ್ಷಣ',title:'ಕರ್ನಾಟಕದ ಶಿಕ್ಷಣ ಸಂಸ್ಥೆಗಳು ಮತ್ತು ವಿಶ್ವವಿದ್ಯಾಲಯಗಳು: ಹಳೆಯವು ಮತ್ತು ಇಂದಿನವು',
    intro:'ಹತ್ತನೇ ಶತಮಾನದ ಸಾಲೋಟಗಿ ಕಾಲೇಜಿನಿಂದ ಇಂದಿನ ವಿಶ್ವವಿದ್ಯಾಲಯಗಳವರೆಗೆ, ಸ್ಥಾಪನೆಯ ವರ್ಷ ಮತ್ತು ಸ್ಥಳದೊಂದಿಗೆ. ಮೊದಲ ಹಂತದಲ್ಲಿ ವಿಶ್ವವಿದ್ಯಾಲಯ ಮತ್ತು ಸಂಸ್ಥೆಗಳು, ಜೊತೆಗೆ ಆಕರ ಓದಿದ ಕೆಲವು ಹಳೆಯ ಕೇಂದ್ರಗಳು; ಕಾಲೇಜು ಮತ್ತು ಶಾಲೆಗಳ ಪೂರ್ಣ ಪಟ್ಟಿ ಇನ್ನೂ ಬಂದಿಲ್ಲ.',
    all:'ಎಲ್ಲ',historic:'೧೯೦೦ರ ಮೊದಲು',modern:'೧೯೦೦ರ ನಂತರ',search:'ಹೆಸರು, ಊರು, ಜಿಲ್ಲೆ…',category:'ವರ್ಗ',kind:'ಬಗೆ',
    kinds:{university:'ವಿಶ್ವವಿದ್ಯಾಲಯ',institute:'ಸಂಸ್ಥೆ',college:'ಕಾಲೇಜು','sanskrit-college':'ಸಂಸ್ಕೃತ ಕಾಲೇಜು',madrasa:'ಮದರಸಾ',matha:'ಮಠ',society:'ಸಂಘ'},
    founded:'ಸ್ಥಾಪನೆ',place:'ಸ್ಥಳ',field:'ಕ್ಷೇತ್ರ',current:'ಈಗಲೂ ಇದೆ',historic_:'ಇತಿಹಾಸ',
    precision:{institution:'ಸಂಸ್ಥೆಯ ಸ್ಥಳ',place:'ಊರಿನ ಸ್ಥಳ',town:'ಊರಿನ ಕೇಂದ್ರ ಮಾತ್ರ'},
    sources:'ಆಕರ',showMap:'ನಕ್ಷೆಯಲ್ಲಿ ತೋರಿಸಿ',atlasAt:'ಆ ವರ್ಷದ ಅಟ್ಲಸ್ ನಕ್ಷೆ',stats:{total:'ಸಂಸ್ಥೆಗಳು',uni:'ವಿಶ್ವವಿದ್ಯಾಲಯ',old:'೧೯೦೦ರ ಮೊದಲಿನವು',districts:'ಜಿಲ್ಲೆಗಳು'},
    chart:'ಸ್ಥಾಪನೆಯ ದಶಕಗಳು',none:'ಈ ಆಯ್ಕೆಗೆ ಯಾವುದೂ ಸಿಗಲಿಲ್ಲ.',legend:'ಹೊಳೆಯುವ ಹಾಲೋ = ಊರಿನ ಕೇಂದ್ರದ ಬಿಂದು ಮಾತ್ರ, ಸಂಸ್ಥೆಯದ್ದಲ್ಲ.',
    note:'ವಿಶ್ವವಿದ್ಯಾಲಯಗಳು ಮತ್ತು ಸಂಸ್ಥೆಗಳು ವಿಕಿಪೀಡಿಯಾದ “ಕರ್ನಾಟಕದ ವಿಶ್ವವಿದ್ಯಾಲಯಗಳ ಪಟ್ಟಿ” (ಪಡೆದದ್ದು {d}) ಮತ್ತು ವಿಕಿಡೇಟಾದಿಂದ. ಪಟ್ಟಿಯ ವರ್ಷ ಪರಿಶೀಲಿಸಿದ ದಿನಾಂಕ ಅಲ್ಲ; ಹಳೆಯ ಕಾಲೇಜಿನಿಂದ ಬೆಳೆದ ಸಂಸ್ಥೆಗೆ ಅದು ಕಾಲೇಜಿನ ವರ್ಷವಾಗಿರಬಹುದು. ಕೆಲವು ಬಿಂದುಗಳು ಊರಿನದ್ದು ಮಾತ್ರ. ಕಾಲೇಜು ಮತ್ತು ಶಾಲೆಗಳಿಗೆ ಯುಜಿಸಿ ಮತ್ತು ಐಎಸ್‌ಎಚ್‌ಇ ಅಧಿಕೃತ ಪಟ್ಟಿಗಳನ್ನು ಸೇರಿಸಬೇಕು. ಪರಿಶೀಲನೆ ಬಾಕಿ. ಕನ್ನಡ ಪಠ್ಯ ಸ್ಥಳೀಯ ಪರಿಶೀಲನೆ ಬಾಕಿ.',
    add:'ಬಿಟ್ಟುಹೋದ ಸಂಸ್ಥೆಯನ್ನು ಸೂಚಿಸಿ',
  },
  en:{
    eyebrow:'Education',title:'Karnataka’s educational institutions and universities, old and current',
    intro:'From the Sanskrit college at Salotgi in the tenth century to today’s universities, with founding year and place. This first step has the universities and institutes, plus a few older centres whose sources were read; the full list of colleges and schools is not in yet.',
    all:'All',historic:'Before 1900',modern:'1900 and after',search:'Name, town, district…',category:'Category',kind:'Kind',
    kinds:{university:'University',institute:'Institute',college:'College','sanskrit-college':'Sanskrit college',madrasa:'Madrasa',matha:'Matha',society:'Society'},
    founded:'Founded',place:'Place',field:'Field',current:'Still running',historic_:'Historic',
    precision:{institution:'Institution’s own point',place:'Point of the place',town:'Town centre only'},
    sources:'Sources',showMap:'Show on map',atlasAt:'Atlas map at that year',stats:{total:'institutions',uni:'universities',old:'founded before 1900',districts:'districts'},
    chart:'Foundings by decade',none:'Nothing matches this choice.',legend:'A glowing halo = a town-centre point only, not the institution’s own.',
    note:'Universities and institutes come from Wikipedia’s “List of universities in Karnataka” (accessed {d}) and Wikidata. A year in the list is not a checked date; for an institution that grew from an older college it can be the college’s year. Some points are the town’s only. For colleges and schools the official UGC and AISHE lists are still to be added. Not yet reviewed. The Kannada text needs a native proofread.',
    add:'Suggest an institution we missed',
  },
}
const text=(value,locale)=>value?.[locale]||value?.kn||value?.en||''
const KIND_COLOR={university:'#2b3a8c',institute:'#0f8b8d',college:'#b06a1f','sanskrit-college':'#8a5a2b',madrasa:'#2a7f62',matha:'#a43d72',society:'#7a6f5d'}
const yearOf=r=>r.founded??r.sortYear

function Focus({target}){const map=useMap();if(target)map.flyTo([target.lat,target.lng],Math.max(map.getZoom(),9),{duration:.6});return null}

export default function EducationPage({locale='kn'}){
  const t=copy[locale]||copy.kn,kn=locale==='kn'
  const [era,setEra]=useState('all'),[kind,setKind]=useState('all'),[category,setCategory]=useState('all'),[query,setQuery]=useState(''),[focusId,setFocusId]=useState(null)
  const rows=useMemo(()=>{
    const needle=query.trim().toLowerCase()
    return educationInstitutions.filter(r=>(era==='all'||(era==='historic'?(yearOf(r)||0)<1900:(yearOf(r)||0)>=1900))&&(kind==='all'||r.kind===kind)&&(category==='all'||r.category===category)&&(!needle||JSON.stringify([r.name,r.place,r.district]).toLowerCase().includes(needle)))
  },[era,kind,category,query])
  const focus=rows.find(r=>r.id===focusId)||null
  const decades=useMemo(()=>{const m=new Map();educationInstitutions.filter(r=>yearOf(r)>=1800).forEach(r=>{const d=Math.floor(yearOf(r)/10)*10;m.set(d,(m.get(d)||0)+1)});return [...m.entries()].sort((a,b)=>a[0]-b[0])},[])
  const maxDecade=Math.max(...decades.map(d=>d[1]))
  const stats={total:educationInstitutions.length,uni:educationInstitutions.filter(r=>r.kind==='university').length,old:educationInstitutions.filter(r=>(yearOf(r)||0)<1900).length,districts:new Set(educationInstitutions.map(r=>r.district)).size}
  return <main className="portal-page education-page" id="education">
    <section className="education-hero explore-hero"><div><p className="eyebrow">{t.eyebrow}</p><h2>{t.title}</h2><p>{t.intro}</p></div>
      <div className="education-stats">{Object.entries(t.stats).map(([k,label])=><span key={k}><b>{stats[k]}</b>{label}</span>)}</div></section>
    <section className="education-filters">
      <div className="education-chips" role="group" aria-label={t.founded}>{[['all',t.all],['historic',t.historic],['modern',t.modern]].map(([k,l])=><button key={k} type="button" className={era===k?'on':''} aria-pressed={era===k} onClick={()=>setEra(k)}>{l}</button>)}</div>
      <div className="education-chips" role="group" aria-label={t.kind}>{['all',...EDUCATION_KINDS.filter(k=>educationInstitutions.some(r=>r.kind===k))].map(k=><button key={k} type="button" className={kind===k?'on':''} aria-pressed={kind===k} onClick={()=>setKind(k)}>{k==='all'?t.all:t.kinds[k]}</button>)}</div>
      <label>{t.category} <select value={category} onChange={e=>setCategory(e.target.value)}><option value="all">{t.all}</option>{Object.entries(EDUCATION_CATEGORIES).map(([k,v])=><option key={k} value={k}>{text(v,locale)}</option>)}</select></label>
      <input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.search} aria-label={t.search}/>
    </section>
    <section className="education-layout">
      <div className="education-map"><MapContainer center={[14.8,76.2]} zoom={7} scrollWheelZoom={false} style={{height:'100%',minHeight:420}}>
        <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"/>
        <MapAutoSize/><Focus target={focus}/>
        {rows.map(r=>{const town=r.precision==='town',sel=r.id===focusId;return <CircleMarker key={r.id} center={[r.lat,r.lng]} radius={sel?11:r.kind==='university'?6:7} pathOptions={{color:town?'#c98f1a':'#fff',weight:town?3:1.5,fillColor:KIND_COLOR[r.kind]||'#555',fillOpacity:.9}} eventHandlers={{click:()=>setFocusId(r.id)}}>
          <Popup><strong>{text(r.name,locale)}</strong><br/>{yearOf(r)?`${(typeof r.foundedText==='object'?text(r.foundedText,locale):r.foundedText)||yearOf(r)}`:''}<br/><small>{text(r.place,locale)}, {r.district}</small></Popup></CircleMarker>})}
      </MapContainer><small className="press-note">{t.legend}</small></div>
      <ol className="education-list">{rows.length===0&&<li className="education-empty">{t.none}</li>}{rows.map(r=><li key={r.id} className={`education-card ${r.id===focusId?'focus':''}`} style={{'--kind-color':KIND_COLOR[r.kind]||'#555'}}>
        <div className="education-head"><strong>{text(r.name,locale)}</strong>{kn&&r.name.kn&&<span className="education-en">{r.name.en}</span>}<span className="education-kind">{t.kinds[r.kind]}</span></div>
        <p className="education-meta"><b>{t.founded}:</b> {(typeof r.foundedText==='object'?text(r.foundedText,locale):r.foundedText)||yearOf(r)||'—'} · <b>{t.place}:</b> {text(r.place,locale)||r.district}, {r.district}{r.category&&<> · {text(EDUCATION_CATEGORIES[r.category],locale)}</>}{r.field&&r.field!=='General'&&<> · {t.field}: {r.field}</>} · {r.status==='current'?t.current:t.historic_} <span className={`education-prec ${r.precision}`}>{t.precision[r.precision]}</span></p>
        {r.note&&<p className="education-note">{text(r.note,locale)}</p>}
        <div className="education-actions"><button type="button" onClick={()=>setFocusId(r.id)}>📍 {t.showMap}</button>
          {yearOf(r)&&yearOf(r)>=-300&&<a href={`?year=${Math.min(yearOf(r),1973)}&lat=${r.lat}&lng=${r.lng}&zoom=11#atlas`}>{t.atlasAt} {Math.min(yearOf(r),1973)} →</a>}
          <details><summary>{t.sources}</summary><ul>{r.evidence.map((e,i)=><li key={i}>{e.title} · <em>{e.locator}</em></li>)}</ul></details></div>
      </li>)}</ol>
    </section>
    <section className="education-decades" aria-label={t.chart}><strong>{t.chart}</strong>
      <div className="education-bars">{decades.map(([d,n])=><span key={d} title={`${d}s: ${n}`}><i style={{height:`${(n/maxDecade)*100}%`}}/><small>{String(d).slice(2)}</small></span>)}</div></section>
    <p className="press-note education-foot">{t.note.replace('{d}',educationAccessed)} <a href="#contribute">{t.add} →</a></p>
  </main>
}
