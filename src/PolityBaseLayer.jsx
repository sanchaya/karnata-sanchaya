import { useEffect, useMemo, useState } from 'react'
import { GeoJSON, Pane } from 'react-leaflet'

// Generalised polity areas for South Asia from Cliopatria (Seshat Global History Databank, CC BY 4.0), shown under the atlas's own evidence layers as wide context.
// They are one project's reading of each state's extent in a year, not surveyed borders, and the atlas says so. Loaded only when the layer is switched on.
const URL=`${import.meta.env.BASE_URL}data/cliopatria-south-asia.json`
let promise
const load=()=>promise??=fetch(URL).then(r=>r.ok?r.json():null).catch(()=>null)
const hue=name=>{let h=7;for(const c of name)h=(h*31+c.charCodeAt(0))>>>0;return h%360}
export const usePolityBase=()=>{const [data,setData]=useState(null);useEffect(()=>{let live=true;load().then(d=>live&&setData(d));return()=>{live=false}},[]);return data}
export const politiesForYear=(data,year)=>(data?.rows||[]).filter(r=>r.f<=year&&year<=r.t)

export default function PolityBaseLayer({year,locale}){
  const data=usePolityBase(),kn=locale==='kn'
  const features=useMemo(()=>politiesForYear(data,year).map(r=>({type:'Feature',properties:{name:r.n,from:r.f,to:r.t,wiki:r.w,qid:r.q},geometry:{type:'MultiPolygon',coordinates:r.g}})),[data,year])
  if(!features.length)return null
  return <Pane name="polity-base" style={{zIndex:315}}><GeoJSON key={year} data={{type:'FeatureCollection',features}} style={f=>{const c=`hsl(${hue(f.properties.name)} 45% 55%)`;return {color:c,weight:1.2,dashArray:'4 4',fillColor:c,fillOpacity:.16}}}
    onEachFeature={(f,layer)=>layer.bindTooltip(`${f.properties.name} · ${f.properties.from}–${f.properties.to} · ${kn?'ಸಾಮಾನ್ಯೀಕೃತ ಪ್ರದೇಶ (ಅಂದಾಜು)':'generalised area, not a border'}`,{sticky:true})}/></Pane>
}
export function PolityBaseLegend({year,locale}){
  const data=usePolityBase(),kn=locale==='kn',active=politiesForYear(data,year)
  return <div className="polity-legend"><b>{kn?'ವಿಶಾಲ ಸಂದರ್ಭದ ರಾಜ್ಯಗಳು (ಅಂದಾಜು)':'Wider polities (generalised)'} · {active.length}</b>
    {active.slice(0,12).map(r=><span key={r.n+r.f}><i style={{background:`hsl(${hue(r.n)} 45% 55%)`}}/>{r.n}</span>)}{active.length>12&&<small>+{active.length-12}</small>}
    <small>{kn?'ಆಧಾರ: Cliopatria (Seshat Global History Databank), CC BY 4.0. ಇವು ಸಮೀಕ್ಷೆ ಮಾಡಿದ ಗಡಿಗಳಲ್ಲ.':'Source: Cliopatria (Seshat Global History Databank), CC BY 4.0. These are not surveyed borders.'}</small></div>
}
