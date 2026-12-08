import { useMemo } from 'react'
import { CircleMarker, Pane, Polyline, Popup, Tooltip } from 'react-leaflet'
import { PORTS, ROUTES, ROUTE_KINDS, portsForYear, routesForYear, tradeSources } from './data/trade-routes'
// Ports (small rings) and trade routes (schematic lines) for the chosen year. The lines join places; they are not tracks and say so in every popup.
export default function TradeRoutesLayer({year,locale}){
  const kn=locale==='kn',ports=useMemo(()=>portsForYear(year),[year]),routes=useMemo(()=>routesForYear(year),[year])
  const refs=item=><small>{kn?'ಆಕರ: ':'Sources: '}{tradeSources(item).map(s=>s.n).join(', ')} · {kn?'ಯೋಜನಾ ರೇಖೆ, ಪರಿಶೀಲನೆ ಬಾಕಿ':'schematic, awaiting review'}</small>
  return <Pane name="trade-routes" style={{zIndex:420}}>
    {routes.map(r=>{const k=ROUTE_KINDS[r.kind];return <Polyline key={r.id} positions={r.path} pathOptions={{color:k.color,weight:2.4,opacity:.75,dashArray:k.dash}}><Tooltip sticky>{kn?r.name.kn:r.name.en}</Tooltip>
      <Popup><div className="tp-popup"><strong>{kn?r.name.kn:r.name.en}</strong><span>{kn?k.kn:k.en} · {r.from}–{r.to}</span><p>{r.note}</p>{refs(r)}<a href="#year-sheet">{kn?'ವರ್ಷದ ಹಾಳೆ →':'Year sheet →'}</a></div></Popup></Polyline>})}
    {ports.map(p=><CircleMarker key={p.id} center={[p.lat,p.lng]} radius={5} pathOptions={{color:'#44505a',weight:2,fillColor:'#fff',fillOpacity:1}}><Tooltip>{kn?p.name.kn:p.name.en}</Tooltip>
      <Popup><div className="tp-popup"><strong>{kn?p.name.kn:p.name.en}</strong><span>{p.from}–{p.to}</span><p>{p.note}</p>{refs(p)}</div></Popup></CircleMarker>)}
  </Pane>
}
export const TradeRoutesLegend=({year,locale})=>{
  const kn=locale==='kn',n=routesForYear(year).length,m=portsForYear(year).length
  return <div className="tp-legend"><b>{kn?'ಬಂದರು ಮತ್ತು ವ್ಯಾಪಾರ ಮಾರ್ಗಗಳು':'Ports and trade routes'} · {m} / {n}</b>
    {Object.values(ROUTE_KINDS).map(k=><span key={k.en}><i style={{width:18,height:0,border:0,borderTop:`3px ${k.dash?'dashed':'solid'} ${k.color}`}}/>{kn?k.kn:k.en}</span>)}
    <span><i className="tp-circle" style={{background:'#fff',borderColor:'#44505a'}}/>{kn?'ಬಂದರು':'Port'}</span><small>{kn?'ರೇಖೆಗಳು ಸ್ಥಳಗಳನ್ನು ಜೋಡಿಸುತ್ತವೆ; ಅವು ನಿಖರ ಮಾರ್ಗವಲ್ಲ.':'Lines join places; they are not exact tracks.'}</small></div>
}
