import { useState } from 'react'
import { MapContainer, TileLayer } from 'react-leaflet'
import DynastyAreasLayer from './DynastyAreasLayer'
import PolityBaseLayer from './PolityBaseLayer'
import TradingPostsLayer from './TradingPostsLayer'
import TradeRoutesLayer from './TradeRoutesLayer'
import 'leaflet/dist/leaflet.css'
// A zoomed second map for one region, with the same year-aware layers as the main map: the sheets of the atlas use insets to show a coast or a core area at a scale the full map cannot.
export const REGIONS={
  kanara:{center:[13.6,74.9],zoom:8,en:'Kanara coast and the Keladi forts',kn:'ಕೆನರಾ ಕರಾವಳಿ ಮತ್ತು ಕೆಳದಿಯ ಕೋಟೆಗಳು'},
  malabar:{center:[10.6,76.2],zoom:7,en:'Malabar coast',kn:'ಮಲಬಾರ್ ಕರಾವಳಿ'},
  coromandel:{center:[13.2,80.0],zoom:6,en:'Coromandel coast',kn:'ಕೋರಮಂಡಲ ಕರಾವಳಿ'},
  gujarat:{center:[21.4,72.8],zoom:7,en:'Gujarat and the Konkan',kn:'ಗುಜರಾತ್ ಮತ್ತು ಕೊಂಕಣ'}
}
export default function RegionalInset({year,locale='kn',initial='kanara'}){
  const kn=locale==='kn',[region,setRegion]=useState(initial),r=REGIONS[region]
  return <section className="regional-inset" aria-label={kn?'ಪ್ರಾದೇಶಿಕ ಒಳನಕ್ಷೆ':'Regional inset map'}>
    <nav className="inset-tabs">{Object.entries(REGIONS).map(([key,v])=><button type="button" key={key} className={key===region?'active':''} aria-pressed={key===region} onClick={()=>setRegion(key)}>{kn?v.kn:v.en}</button>)}</nav>
    <MapContainer key={region} center={r.center} zoom={r.zoom} minZoom={5} scrollWheelZoom={false} className="inset-map">
      <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
      <PolityBaseLayer year={year} locale={locale}/><DynastyAreasLayer year={year} locale={locale} labels={false}/><TradeRoutesLayer year={year} locale={locale}/><TradingPostsLayer year={year} locale={locale}/>
    </MapContainer>
  </section>
}
