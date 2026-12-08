import { ImageOverlay, Pane } from 'react-leaflet'
import { SHARED_FRAME_BOUNDS, plateForYear } from './data/historical-maps'
// A 1914 school-atlas plate (Joppen) laid over the map for the chosen year, as wide historical context. The plate is approximately aligned, drawn translucent, and credited.
const base=import.meta.env.BASE_URL
export default function HistoricalMapLayer({year,opacity=.6}){
  const plate=plateForYear(year)
  if(!plate)return null
  return <Pane name="historical-map" style={{zIndex:305}}><ImageOverlay key={plate.id} url={`${base}${plate.image}`} bounds={SHARED_FRAME_BOUNDS} opacity={opacity}/></Pane>
}
export const HistoricalMapLegend=({year,locale,opacity,onOpacity})=>{
  const kn=locale==='kn',plate=plateForYear(year)
  return <div className="tp-legend"><b>{kn?'ಹಳೆಯ ನಕ್ಷೆ (ಜಾಪ್ಪೆನ್, 1914)':'Historic map (Joppen, 1914)'}</b>
    {plate?<><span>{plate.title}</span><label style={{display:'flex',gap:6,alignItems:'center'}}>{kn?'ಪಾರದರ್ಶಕತೆ':'Opacity'}<input type="range" min="0.15" max="1" step="0.05" value={opacity} onChange={e=>onOpacity(Number(e.target.value))}/></label></>:<span>{kn?'ಈ ವರ್ಷಕ್ಕೆ ಫಲಕ ಇಲ್ಲ.':'No plate near this year.'}</span>}
    <small>{kn?'ಅಂದಾಜು ಜೋಡಣೆ; ಮುದ್ರಿತ ಪ್ರಕ್ಷೇಪಣ ಬೇರೆ, ಅಂಚುಗಳಲ್ಲಿ ಸುಮಾರು ಒಂದು ಡಿಗ್ರಿ ವ್ಯತ್ಯಾಸ ಇರಬಹುದು.':'Approximate alignment; the printed projection differs, so edges may be about a degree off.'} <a href="#historical-maps">{kn?'ಎಲ್ಲ ನಕ್ಷೆಗಳು →':'All maps →'}</a></small></div>
}
