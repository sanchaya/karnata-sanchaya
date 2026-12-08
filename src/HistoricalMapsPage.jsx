import { useEffect, useMemo, useState } from 'react'
import { ALL_HISTORICAL_MAPS, COMMONS_BY_SA_POINTER, JOPPEN_SOURCE } from './data/historical-maps'
import './historical-maps.css'
// A public library of historical maps of India: the plates of Joppen's 1914 atlas and public-domain 1650s maps from Wikimedia Commons, each with its credit and licence.
// A viewer zooms and pans a map; plates drawn on the common frame can also be laid over the atlas map for their year.
const base=import.meta.env.BASE_URL
const copy={
  en:{eyebrow:'Map library',title:'Historical maps of India',intro:'Maps from the 17th and early 20th centuries, free to view and share, each with its source. Plates from the 1914 atlas can be laid over the atlas map as a translucent layer.',all:'All',joppen:'Joppen atlas, 1914',commons:'Maps of the 1650s',open:'Open',close:'Close',zoomIn:'Zoom in',zoomOut:'Zoom out',fit:'Fit',source:'Source',licence:'Licence',overlay:'Show over the atlas map',page:'Source page',undated:'undated',
    note:'Scans are shown at reduced size. Dates are those the maps depict (Joppen) or were made (Commons). The 1914 plates are approximate pictures of a past that later research has revised; read them as period views, not as authorities.',bySa:'Also on Commons, not copied (CC BY-SA 4.0)'},
  kn:{eyebrow:'ನಕ್ಷೆ ಗ್ರಂಥಾಲಯ',title:'ಭಾರತದ ಐತಿಹಾಸಿಕ ನಕ್ಷೆಗಳು',intro:'17ನೇ ಮತ್ತು 20ನೇ ಶತಮಾನದ ಆರಂಭದ ನಕ್ಷೆಗಳು; ನೋಡಲು, ಹಂಚಲು ಮುಕ್ತ; ಪ್ರತಿಯೊಂದರ ಆಕರ ಸಹಿತ. 1914ರ ಅಟ್ಲಸ್ ಫಲಕಗಳನ್ನು ಅಟ್ಲಸ್ ನಕ್ಷೆಯ ಮೇಲೆ ಪಾರದರ್ಶಕ ಪದರವಾಗಿ ಇಡಬಹುದು.',all:'ಎಲ್ಲ',joppen:'ಜಾಪ್ಪೆನ್ ಅಟ್ಲಸ್, 1914',commons:'1650ರ ದಶಕದ ನಕ್ಷೆಗಳು',open:'ತೆರೆಯಿರಿ',close:'ಮುಚ್ಚಿ',zoomIn:'ಹಿಗ್ಗಿಸಿ',zoomOut:'ಕುಗ್ಗಿಸಿ',fit:'ಹೊಂದಿಸಿ',source:'ಆಕರ',licence:'ಪರವಾನಗಿ',overlay:'ಅಟ್ಲಸ್ ನಕ್ಷೆಯ ಮೇಲೆ ತೋರಿಸಿ',page:'ಆಕರ ಪುಟ',undated:'ದಿನಾಂಕವಿಲ್ಲ',
    note:'ಸ್ಕ್ಯಾನ್‌ಗಳನ್ನು ಕುಗ್ಗಿಸಿ ತೋರಿಸಲಾಗಿದೆ. 1914ರ ಫಲಕಗಳು ಆ ಕಾಲದ ನೋಟ; ನಂತರದ ಸಂಶೋಧನೆ ಕೆಲವನ್ನು ತಿದ್ದಿದೆ; ಅಧಿಕೃತ ಆಧಾರವೆಂದು ಓದಬೇಡಿ.',bySa:'Commons‌ನಲ್ಲೂ ಇದೆ, ನಕಲಿಸಿಲ್ಲ (CC BY-SA 4.0)'}
}
export default function HistoricalMapsPage({locale='kn'}){
  const t=copy[locale]||copy.kn,kn=locale==='kn',[filter,setFilter]=useState('all'),[open,setOpen]=useState(null),[zoom,setZoom]=useState(1)
  const list=useMemo(()=>ALL_HISTORICAL_MAPS.filter(m=>filter==='all'||(filter==='joppen'?m.id.startsWith('joppen'):m.id.startsWith('commons'))),[filter])
  useEffect(()=>{if(!open)return;const key=e=>{if(e.key==='Escape')setOpen(null)};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[open])
  const show=map=>{setOpen(map);setZoom(1)}
  return <main className="maps-library portal-page" id="historical-maps"><header className="ml-hero"><p className="eyebrow">{t.eyebrow}</p><h2>{t.title}</h2><p>{t.intro}</p>
    <div className="ml-filters" role="group">{[['all',t.all],['joppen',t.joppen],['commons',t.commons]].map(([k,l])=><button type="button" key={k} className={filter===k?'active':''} aria-pressed={filter===k} onClick={()=>setFilter(k)}>{l}</button>)}</div></header>
    <ul className="ml-grid">{list.map(m=><li key={m.id}><button type="button" className="ml-card" onClick={()=>show(m)}><img src={`${base}${m.image}`} alt={m.title} loading="lazy" width={m.width} height={m.height}/><strong>{m.title}</strong><small>{m.year==null?t.undated:m.year<0?`${-m.year} ${kn?'ಕ್ರಿ.ಪೂ.':'BCE'}`:m.year} · {m.id.startsWith('joppen')?'Joppen 1914':m.author}</small></button></li>)}</ul>
    <p className="ml-note">{t.note}</p><p className="ml-note">{t.bySa}: <a href={COMMONS_BY_SA_POINTER.url} target="_blank" rel="noopener noreferrer">{COMMONS_BY_SA_POINTER.title}</a></p>
    {open&&<div className="ml-viewer" role="dialog" aria-modal="true" aria-label={open.title}><div className="ml-bar"><strong>{open.title}</strong><span><button type="button" onClick={()=>setZoom(z=>Math.max(.5,z/1.4))}>{t.zoomOut}</button><button type="button" onClick={()=>setZoom(z=>Math.min(6,z*1.4))}>{t.zoomIn}</button><button type="button" onClick={()=>setZoom(1)}>{t.fit}</button><button type="button" onClick={()=>setOpen(null)}>{t.close}</button></span></div>
      <div className="ml-stage"><img src={`${base}${open.image}`} alt={open.title} style={{width:`${zoom*100}%`}}/></div>
      <p className="ml-credit">{t.source}: {open.credit} · {open.author} · {t.licence}: {open.licence} · <a href={open.page} target="_blank" rel="noopener noreferrer">{t.page}</a>{open.sharedFrame&&open.year!=null&&<> · <a href={`?year=${open.year}#atlas`}>{t.overlay} →</a></>}</p></div>}</main>
}
