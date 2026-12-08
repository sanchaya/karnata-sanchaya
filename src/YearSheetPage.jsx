import { useMemo, useState } from 'react'
import { MapContainer, TileLayer } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import DynastyAreasLayer from './DynastyAreasLayer'
import PolityBaseLayer, { politiesForYear, usePolityBase } from './PolityBaseLayer'
import TradingPostsLayer, { TradingPostsLegend } from './TradingPostsLayer'
import TradeRoutesLayer, { TradeRoutesLegend } from './TradeRoutesLayer'
import RegionalInset from './RegionalInset'
import { dynastyAreasForYear } from './data/dynasty-areas'
import { CHRONOLOGY_CHECKS, TRADING_POST_SOURCES, postsForYear } from './data/trading-posts'
import { TRADE_SOURCES, portsForYear, routesForYear } from './data/trade-routes'
import './trading-posts.css'
// One printable sheet for a chosen year: the map with every layer, an inset, who held what, the posts and routes, and the sources behind them. "Print" saves it as a PDF.
const copy={
  en:{eyebrow:'Year sheet',title:'India in',year:'Year',print:'Print or save as PDF',map:'Map',polities:'Wider polities (generalised areas)',dynasties:'Dynasties in the atlas',posts:'European trading posts',routes:'Ports and routes',none:'None recorded for this year.',sources:'Sources',method:'Method and limits',
    methodText:['Polity areas are generalised (Cliopatria, CC BY 4.0) and the atlas’s own evidence areas are shown with them; neither is a surveyed border.','Trading-post positions are approximate; routes are schematic lines joining places, not tracks, and await review.','Kannada names are drafts for native proofreading. Sources are listed below; links are as cited.'],checks:'Chronology checks (1650)'},
  kn:{eyebrow:'ವರ್ಷದ ಹಾಳೆ',title:'ಭಾರತ',year:'ವರ್ಷ',print:'ಮುದ್ರಿಸಿ ಅಥವಾ PDF ಆಗಿ ಉಳಿಸಿ',map:'ನಕ್ಷೆ',polities:'ವಿಶಾಲ ರಾಜ್ಯಗಳು (ಸಾಮಾನ್ಯೀಕೃತ ಪ್ರದೇಶ)',dynasties:'ಅಟ್ಲಸ್‌ನ ರಾಜವಂಶಗಳು',posts:'ಯುರೋಪಿಯನ್ ವ್ಯಾಪಾರ ನೆಲೆಗಳು',routes:'ಬಂದರು ಮತ್ತು ಮಾರ್ಗಗಳು',none:'ಈ ವರ್ಷಕ್ಕೆ ದಾಖಲೆ ಇಲ್ಲ.',sources:'ಆಕರಗಳು',method:'ವಿಧಾನ ಮತ್ತು ಮಿತಿಗಳು',
    methodText:['ರಾಜ್ಯ ಪ್ರದೇಶಗಳು ಸಾಮಾನ್ಯೀಕೃತ (Cliopatria, CC BY 4.0); ಅಟ್ಲಸ್‌ನ ಸಾಕ್ಷ್ಯ ಪ್ರದೇಶಗಳನ್ನೂ ತೋರಿಸಲಾಗಿದೆ; ಯಾವುದೂ ಸಮೀಕ್ಷೆ ಗಡಿಯಲ್ಲ.','ವ್ಯಾಪಾರ ನೆಲೆಗಳ ಸ್ಥಾನ ಅಂದಾಜು; ಮಾರ್ಗಗಳು ಸ್ಥಳಗಳನ್ನು ಜೋಡಿಸುವ ಯೋಜನಾ ರೇಖೆಗಳು, ಪರಿಶೀಲನೆ ಬಾಕಿ.','ಕನ್ನಡ ಹೆಸರುಗಳು ಕರಡು. ಆಕರಗಳು ಕೆಳಗಿವೆ.'],checks:'ಕಾಲಕ್ರಮ ಪರಿಶೀಲನೆ (1650)'}
}
const startYear=()=>{const y=Number(new URLSearchParams(window.location.search).get('year'));return Number.isFinite(y)&&y>=-300&&y<=1973?y:1650}
export default function YearSheetPage({locale='kn'}){
  const t=copy[locale]||copy.kn,kn=locale==='kn',[year,setYear]=useState(startYear),data=usePolityBase()
  const polities=useMemo(()=>[...new Set(politiesForYear(data,year).map(r=>r.n))],[data,year])
  const dyn=useMemo(()=>dynastyAreasForYear(year).active,[year]),posts=useMemo(()=>postsForYear(year),[year]),ports=portsForYear(year),routes=routesForYear(year)
  const refNums=new Set(posts.flatMap(p=>p.refs)),tradeNums=new Set([...ports,...routes].flatMap(i=>i.refs))
  return <main className="year-sheet portal-page" id="year-sheet">
    <header className="ys-hero"><p className="eyebrow">{t.eyebrow}</p><h2>{t.title} {year<0?`${-year} ${kn?'ಕ್ರಿ.ಪೂ.':'BCE'}`:year}</h2>
      <div className="ys-controls"><label>{t.year} <input type="number" min="-300" max="1973" value={year} onChange={e=>{const v=Number(e.target.value);if(Number.isFinite(v))setYear(Math.max(-300,Math.min(1973,v)))}}/></label><button type="button" onClick={()=>window.print()}>{t.print}</button></div></header>
    <section className="ys-map"><h3>{t.map}</h3>
      <MapContainer key={year} center={[19,79]} zoom={5} minZoom={3} scrollWheelZoom={false} className="ys-map-canvas"><TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
        <PolityBaseLayer year={year} locale={locale}/><DynastyAreasLayer year={year} locale={locale}/><TradeRoutesLayer year={year} locale={locale}/><TradingPostsLayer year={year} locale={locale}/></MapContainer>
      <div className="ys-legends"><TradingPostsLegend year={year} locale={locale}/><TradeRoutesLegend year={year} locale={locale}/></div></section>
    <section className="ys-inset"><RegionalInset year={year} locale={locale}/></section>
    <div className="ys-columns">
      <section><h3>{t.polities} · {polities.length}</h3>{polities.length?<ul>{polities.map(n=><li key={n}>{n}</li>)}</ul>:<p>{t.none}</p>}</section>
      <section><h3>{t.dynasties} · {dyn.length}</h3>{dyn.length?<ul>{dyn.map(p=><li key={p.id}>{p.name[kn?'kn':'en']} <small>{p.from}–{p.to}</small></li>)}</ul>:<p>{t.none}</p>}</section>
      <section><h3>{t.posts} · {posts.length}</h3>{posts.length?<ul>{posts.map(p=><li key={p.id}>{kn?p.name.kn:p.name.en} <small>{p.status} [{p.refs.join(', ')}]</small></li>)}</ul>:<p>{t.none}</p>}</section>
      <section><h3>{t.routes} · {ports.length} / {routes.length}</h3>{ports.length+routes.length?<ul>{routes.map(r=><li key={r.id}>{kn?r.name.kn:r.name.en} <small>{r.from}–{r.to}</small></li>)}{ports.map(p=><li key={p.id}>{kn?p.name.kn:p.name.en}</li>)}</ul>:<p>{t.none}</p>}</section>
    </div>
    <section className="tp-checks"><h3>{t.checks}</h3><ul>{CHRONOLOGY_CHECKS[kn?'kn':'en'].map(c=><li key={c}>{c}</li>)}</ul></section>
    <section><h3>{t.sources}</h3><ol className="tp-refs">{TRADING_POST_SOURCES.filter(s=>refNums.has(s.n)).map(s=><li key={`p${s.n}`}><strong>{s.title}</strong><small>{s.detail}</small></li>)}
      {TRADE_SOURCES.filter(s=>tradeNums.has(s.n)).map(s=><li key={`t${s.n}`}><strong>{s.title}</strong><small>{s.detail}</small></li>)}</ol></section>
    <section className="tp-checks"><h3>{t.method}</h3><ul>{t.methodText.map(m=><li key={m}>{m}</li>)}</ul></section></main>
}
