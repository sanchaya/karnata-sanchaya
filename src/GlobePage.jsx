import { useEffect, useMemo, useRef, useState } from 'react'
import * as maplibregl from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import 'maplibre-gl/dist/maplibre-gl.css'
import { geoGraticule10, geoInterpolate } from 'd3-geo'
import { feature } from 'topojson-client'
import land50 from 'world-atlas/land-50m.json'
import { relationColors, relationRecords } from './GlobalRelationsExplorer'
import TimeRuler from './TimeRuler'
import { PALIMPSEST_LINKS } from './data/palimpsest-links'
import { messages } from './i18n'
import { timeEras } from './time-eras'
import './globe.css'
// An orthographic globe of the atlas's dated global relations (trade, diplomacy, travel, war, political ties, territory).
// Land: Natural Earth (public domain) through the world-atlas package, modern coastlines; the globe draws no borders.
// The globe is drawn by MapLibre GL (as Palimpsest does) from our own GeoJSON: no tile server, and the worker is served from this site so the script policy stays strict.
maplibregl.setWorkerUrl(workerUrl)
const KARNATAKA=[76.2,14.7],WINDOW=40,LAND=feature(land50,land50.objects.land),GRATICULE=geoGraticule10()
// Three steps of framing: Karnataka alone, India when a record reaches beyond Karnataka but stays in India, then wider only when a record goes beyond India.
const BOX={karnataka:[[73.8,11.4],[78.7,18.6]],india:[[67.5,6],[98,37.5]]}
const inside=(box,[lng,lat])=>lng>=box[0][0]&&lng<=box[1][0]&&lat>=box[0][1]&&lat<=box[1][1]
const tierOf=r=>lonLat(r).every(c=>inside(BOX.karnataka,c))?0:lonLat(r).every(c=>inside(BOX.india,c))?1:2
const SEAS=[{id:'arabian',lnglat:[62,13],en:'Arabian Sea',kn:'ಅರಬ್ಬೀ ಸಮುದ್ರ'},{id:'bengal',lnglat:[90,12],en:'Bay of Bengal',kn:'ಬಂಗಾಳ ಕೊಲ್ಲಿ'},{id:'indian',lnglat:[78,-12],en:'Indian Ocean',kn:'ಹಿಂದೂ ಮಹಾಸಾಗರ'}]
const text=(v,l)=>v?.[l]||v?.en||v?.kn||''
const copy={
  kn:{title:'ಸಂಬಂಧಗಳ ಭೂಗೋಳ',intro:'ವರ್ಷ ಆರಿಸಿ, ಭೂಗೋಳವನ್ನು ತಿರುಗಿಸಿ ನೋಡಿ: ಆ ಕಾಲದ ಕರ್ನಾಟಕದ ವ್ಯಾಪಾರ, ರಾಜತಾಂತ್ರಿಕ, ಪ್ರಯಾಣ, ಯುದ್ಧ ಮತ್ತು ರಾಜಕೀಯ ಸಂಬಂಧಗಳು ಕಾಣುತ್ತವೆ. ಮೊದಲು ಕರ್ನಾಟಕ ಕಾಣುತ್ತದೆ; ಆ ಕಾಲದ ದಾಖಲೆಗಳು ಭಾರತಕ್ಕೆ, ಬಳಿಕ ಹೊರದೇಶಗಳಿಗೆ ಹರಡಿದಾಗ ಮಾತ್ರ ನೋಟ ಹಿಗ್ಗುತ್ತದೆ. ಒಂದು ಸಂಬಂಧವನ್ನು ಒತ್ತಿದರೆ ಭೂಗೋಳ ಅತ್ತ ತಿರುಗುತ್ತದೆ.',
    cats:{trade:'ವ್ಯಾಪಾರ',diplomacy:'ರಾಜತಾಂತ್ರಿಕ',travel:'ಪ್ರಯಾಣ ಮತ್ತು ಜ್ಞಾನ',war:'ಯುದ್ಧ',political:'ರಾಜಕೀಯ',territory:'ಪ್ರದೇಶ'},
    near:'ಈ ವರ್ಷದ ಸುತ್ತ',none:'ಈ ಕಾಲದ ಹತ್ತಿರ ಯಾವ ಸಂಬಂಧವೂ ದಾಖಲಾಗಿಲ್ಲ.',views:{auto:'ಸ್ವಯಂ',karnataka:'ಕರ್ನಾಟಕ',india:'ಭಾರತ',world:'ವಿಶ್ವ'},viewLabel:'ನೋಟ',nogl:'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಭೂಗೋಳ ತೋರಿಸಲಾಗುತ್ತಿಲ್ಲ (WebGL ಬೇಕು). ಕೆಳಗಿನ ಕಥಾಪಥಗಳ ಪಟ್ಟಿ ಇನ್ನೂ ಕೆಲಸ ಮಾಡುತ್ತದೆ.',aria:'ಸಂಬಂಧಗಳ ಭೂಗೋಳ; ಎಳೆದು ತಿರುಗಿಸಿ',year:'ವರ್ಷ',
    more:'ವಿಶ್ವ ಇತಿಹಾಸ ಭೂಗೋಳದಲ್ಲಿ ಇನ್ನಷ್ಟು',moreIntro:'ಪ್ಯಾಲಿಂಪ್ಸೆಸ್ಟ್ (palimpsest.world) ಎಂಬ ಮುಕ್ತ ಯೋಜನೆಯ ಈ ಪುಟಗಳು ಕರ್ನಾಟಕದ ರಾಜವಂಶಗಳನ್ನು ಜಗತ್ತಿನ ಸಂದರ್ಭದಲ್ಲಿ ತೋರಿಸುತ್ತವೆ. ಪುಟಗಳು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿವೆ; ಅವುಗಳ ಬರಹವನ್ನು ನಾವು ನಕಲಿಸಿಲ್ಲ, ಕೊಂಡಿ ಮಾತ್ರ.',dyn:'ರಾಜವಂಶಗಳು ಮತ್ತು ರಾಜ್ಯಗಳು',stories:'ಕಥೆಗಳು ಮತ್ತು ಹಾದಿಗಳು',
    note:`ಸಂಬಂಧಗಳು ಈ ಅಟ್ಲಾಸ್‌ನದೇ ದಾಖಲೆಗಳು; ಇನ್ನೂ ಪರಿಶೀಲನೆಗೆ ಬಾಕಿ. ಓದಿದ ವರ್ಷದ ಸುತ್ತ ±${WINDOW} ವರ್ಷಗಳ ಒಳಗಿನ ದಾಖಲೆಗಳನ್ನು ತೋರಿಸಲಾಗುತ್ತದೆ. ಭೂಭಾಗ: ನ್ಯಾಚುರಲ್ ಅರ್ಥ್ (ಸಾರ್ವಜನಿಕ ಬಳಕೆಗೆ ಮುಕ್ತ), ಇಂದಿನ ತೀರರೇಖೆ; ಗಡಿ ರೇಖೆಗಳನ್ನು ಚಿತ್ರಿಸುವುದಿಲ್ಲ.`},
  en:{title:'Globe of connections',intro:'Pick a year and turn the globe to see Karnataka’s trade, diplomatic, travel, war and political ties of that time. It shows Karnataka first and zooms out to India, then the world, only when the records of that time reach there. Press a connection to turn the globe towards it.',
    cats:{trade:'Trade',diplomacy:'Diplomacy',travel:'Travel and learning',war:'War',political:'Political',territory:'Territory'},
    near:'Around this year',none:'No connection is recorded near this year.',views:{auto:'Auto',karnataka:'Karnataka',india:'India',world:'World'},viewLabel:'View',nogl:'The globe cannot be shown in this browser (it needs WebGL). The stories list below it still works.',aria:'Globe of connections; drag to turn',year:'Year',
    more:'More on a world-history globe',moreIntro:'These pages of Palimpsest (palimpsest.world), an open project, place Karnataka’s dynasties in a world setting. They are in English; we link to them and have not copied their text.',dyn:'Dynasties and realms',stories:'Stories and trails',
    note:`Connections are the atlas's own records, not yet reviewed. Window: within ${WINDOW} years of the year read. Land: Natural Earth (public domain), modern coastlines; the globe draws no borders.`}
}
const span=r=>{const from=r.date?.from??r.year,to=r.date?.to??from;return [from,Math.max(from,to)]}
const lonLat=r=>r.positions.map(([lat,lng])=>[lng,lat])
const arc=coords=>coords.length<2?coords:coords.slice(1).reduce((out,c,i)=>{const f=geoInterpolate(coords[i],c),n=Math.max(2,Math.ceil(Math.hypot(c[0]-coords[i][0],c[1]-coords[i][1])/4));for(let k=1;k<=n;k++)out.push(f(k/n));return out},[coords[0]])
const centroid=ring=>[ring.reduce((a,c)=>a+c[0],0)/ring.length,ring.reduce((a,c)=>a+c[1],0)/ring.length]
const EMPTY={type:'FeatureCollection',features:[]}
export default function GlobePage({locale='kn'}){
  const t=copy[locale]||copy.kn,boxRef=useRef(null),mapRef=useRef(null),markers=useRef([]),readyRef=useRef(false)
  const [year,setYear]=useState(1000),[category,setCategory]=useState('all'),[query,setQuery]=useState(''),[expanded,setExpanded]=useState(()=>typeof window==='undefined'||!window.matchMedia('(max-width: 720px)').matches),[picked,setPicked]=useState(null),[view,setView]=useState('auto'),[ready,setReady]=useState(false),[webgl,setWebgl]=useState(true)
  const records=useMemo(()=>relationRecords.filter(r=>r.positions?.length&&Number.isFinite(r.year)),[])
  const [min,max]=useMemo(()=>[Math.min(...records.map(r=>span(r)[0])),Math.max(...records.map(r=>span(r)[1]))],[records])
  const marks=useMemo(()=>records.map(r=>({id:r.id,year:span(r)[0],title:text(r.name,locale)})),[records,locale])
  const active=useMemo(()=>records.filter(r=>{const [a,b]=span(r);return year>=a-WINDOW&&year<=b+WINDOW&&(category==='all'||r.category===category)}).sort((x,y2)=>Math.abs(span(x)[0]-year)-Math.abs(span(y2)[0]-year)),[records,year,category])
  // The cards run along the whole timeline, like the main atlas; the globe draws only those near the year read.
  const cards=useMemo(()=>{const needle=query.trim().toLowerCase();return records.filter(r=>(category==='all'||r.category===category)&&(!needle||text(r.name,locale).toLowerCase().includes(needle))).sort((a,b)=>span(a)[0]-span(b)[0])},[records,category,query,locale])
  const trackRef=useRef(null)
  useEffect(()=>{const el=trackRef.current?.querySelector('.near');if(el&&trackRef.current)trackRef.current.scrollTo({left:el.offsetLeft-trackRef.current.clientWidth/2+el.clientWidth/2,behavior:'smooth'})},[year,category,query,expanded])
  // The step shown: the widest of the records near the year (Karnataka when there are none), or the one the reader chose.
  const tier=view==='karnataka'?0:view==='india'?1:view==='world'?2:Math.max(0,...active.map(tierOf))
  useEffect(()=>{
    const map=mapRef.current;if(!map||!ready)return
    const pts=tier===2?[...active.flatMap(lonLat),KARNATAKA]:null
    const bounds=tier===0?BOX.karnataka:tier===1?BOX.india:pts.reduce((b,c)=>[[Math.min(b[0][0],c[0]),Math.min(b[0][1],c[1])],[Math.max(b[1][0],c[0]),Math.max(b[1][1],c[1])]],[[pts[0][0],pts[0][1]],[pts[0][0],pts[0][1]]])
    map.fitBounds(bounds,{padding:{top:30,left:30,right:30,bottom:expanded?420:190},maxZoom:tier===0?7:tier===1?6:3.2,duration:1100})
  },[tier,ready,expanded,tier===2?Math.round(year/25):0])
  const choose=r=>{setPicked(r.id);const m=mapRef.current;if(!(year>=span(r)[0]-WINDOW&&year<=span(r)[1]+WINDOW))setYear(span(r)[0]);if(m){const [lng,lat]=lonLat(r)[Math.floor(r.positions.length/2)];m.easeTo({center:[lng,lat],padding:{top:30,left:30,right:30,bottom:expanded?420:190},duration:900})}}
  const chooseRef=useRef(choose);chooseRef.current=choose
  // The map is made once; its data layers are refilled when the year, filters or choice change.
  useEffect(()=>{
    const el=boxRef.current;if(!el)return
    let map
    try{
      map=new maplibregl.Map({container:el,center:[KARNATAKA[0],KARNATAKA[1]-4],zoom:2.4,minZoom:.8,maxZoom:8,attributionControl:false,
        style:{version:8,projection:{type:'globe'},sky:{'sky-color':'#0f1d33','horizon-color':'#8fb4e8','fog-color':'#0f1d33','sky-horizon-blend':.6,'atmosphere-blend':['interpolate',['linear'],['zoom'],0,1,5,.6,7,0]},sources:{land:{type:'geojson',data:LAND},grid:{type:'geojson',data:GRATICULE},lines:{type:'geojson',data:EMPTY},polys:{type:'geojson',data:EMPTY},points:{type:'geojson',data:EMPTY}},
          layers:[{id:'sea',type:'background',paint:{'background-color':'#dfeaf5'}},
            {id:'grid',type:'line',source:'grid',paint:{'line-color':'#b8c9dc','line-width':.5}},
            {id:'land',type:'fill',source:'land',paint:{'fill-color':'#efe6d2'}},
            {id:'coast',type:'line',source:'land',paint:{'line-color':'#b9a98a','line-width':.6}},
            {id:'polys',type:'fill',source:'polys',paint:{'fill-color':['get','color'],'fill-opacity':['case',['get','sel'],.35,.2]}},
            {id:'polys-line',type:'line',source:'polys',paint:{'line-color':['get','color'],'line-width':['case',['get','sel'],2.6,1.3]}},
            {id:'lines',type:'line',source:'lines',layout:{'line-cap':'round'},paint:{'line-color':['get','color'],'line-width':['case',['get','sel'],3.4,2],'line-opacity':['get','fade'],'line-dasharray':[2,1.6]}},
            {id:'lines-solid',type:'line',source:'lines',filter:['==',['get','solid'],true],paint:{'line-color':['get','color'],'line-width':['case',['get','sel'],3.4,2],'line-opacity':['get','fade']}},
            {id:'points',type:'circle',source:'points',paint:{'circle-color':['get','color'],'circle-radius':['case',['get','sel'],7,4.5],'circle-stroke-color':'#fff','circle-stroke-width':1.2,'circle-opacity':['get','fade']}}]},
        cooperativeGestures:false})
    }catch(e){setWebgl(false);return}
    mapRef.current=map
    map.addControl(new maplibregl.NavigationControl({showCompass:false}),'top-right')
    map.on('load',()=>{readyRef.current=true;setReady(true);map.resize()})
    for(const id of ['lines','lines-solid','polys','points'])map.on('click',id,e=>{const f=e.features?.[0];const r=f&&records.find(x=>x.id===f.properties.id);if(r)chooseRef.current(r)}),map.on('mouseenter',id,()=>{map.getCanvas().style.cursor='pointer'}),map.on('mouseleave',id,()=>{map.getCanvas().style.cursor=''})
    const home=document.createElement('div');home.className='globe-home-dot';new maplibregl.Marker({element:home}).setLngLat(KARNATAKA).addTo(map)
    return()=>{markers.current.forEach(m=>m.remove());markers.current=[];readyRef.current=false;map.remove();mapRef.current=null}
  },[records])
  useEffect(()=>{
    const map=mapRef.current;if(!map||!ready)return
    const lines=[],polys=[],points=[],labels=[]
    for(const r of active){
      const color=relationColors[r.category]||'#657084',sel=picked===r.id,fade=sel?1:Math.max(.4,1-Math.abs(span(r)[0]-year)/(WINDOW*2)),ll=lonLat(r),props={id:r.id,color,sel,fade,solid:r.category==='war'}
      if(r.kind==='territory'&&ll.length>=3){polys.push({type:'Feature',properties:props,geometry:{type:'Polygon',coordinates:[[...ll,ll[0]]]}});labels.push({id:r.id,at:centroid(ll),text:text(r.name,locale).replace(/,.*$/,'').slice(0,34),color})}
      else if(ll.length>1){lines.push({type:'Feature',properties:props,geometry:{type:'LineString',coordinates:arc(ll)}});points.push({type:'Feature',properties:props,geometry:{type:'Point',coordinates:ll[0]}},{type:'Feature',properties:props,geometry:{type:'Point',coordinates:ll.at(-1)}})}
      else points.push({type:'Feature',properties:props,geometry:{type:'Point',coordinates:ll[0]}})
    }
    map.getSource('lines').setData({type:'FeatureCollection',features:lines});map.getSource('polys').setData({type:'FeatureCollection',features:polys});map.getSource('points').setData({type:'FeatureCollection',features:points})
    markers.current.forEach(m=>m.remove())
    // Realm and sea names are set as HTML labels (a vector-tile font server is not needed); the globe hides the ones on its far side.
    markers.current=[...labels.map(l=>({at:l.at,text:l.text,cls:'globe-label realm',color:l.color})),...SEAS.map(x=>({at:x.lnglat,text:x[locale]||x.en,cls:'globe-label sea'}))].map(l=>{const d=document.createElement('div');d.className=l.cls;d.textContent=l.text;if(l.color)d.style.color=l.color;return new maplibregl.Marker({element:d}).setLngLat(l.at).addTo(map)})
  },[active,picked,year,ready,locale])
  const format=y=>`${Math.abs(y)} ${y<0?(locale==='kn'?'ಕ್ರಿ.ಪೂ.':'BCE'):(locale==='kn'?'ಕ್ರಿ.ಶ.':'CE')}`
  const msg=messages[locale]||messages.kn,near=r=>Math.abs(span(r)[0]-year)<=18
  const yearText=y=>format(y)
  return <main className="portal-page globe-page" id="globe">
    <section className="globe-hero explore-hero"><div><p className="eyebrow">{locale==='kn'?'ಅನ್ವೇಷಿಸಿ':'Explore'}</p><h2>{t.title}</h2><p>{t.intro}</p></div></section>
    <div className="globe-stage" data-tier={tier}><div className="globe-map" ref={boxRef} role="application" aria-label={t.aria}/>
      {!webgl&&<p className="globe-nogl">{t.nogl}</p>}
      <div className="globe-tools" role="group" aria-label={t.viewLabel}>{['auto','karnataka','india','world'].map(v=><button key={v} type="button" aria-pressed={view===v} className={view===v?'on':''} onClick={()=>{setView(v)}}>{t.views[v]}</button>)}</div>
      <section className={`event-rail ${expanded?'':'is-collapsed'}`}><div className="event-rail-title"><strong>{msg.timelineStories}</strong><div className="event-rail-actions">{expanded&&<label><span>{msg.searchTimeline}</span><input aria-label={msg.searchTimeline} value={query} onChange={e=>setQuery(e.target.value)} placeholder={msg.searchTimelinePlaceholder}/></label>}<button className="event-rail-toggle" type="button" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded?msg.minimizeTimelineStories:msg.showTimelineStories}<span aria-hidden="true">{expanded?'▾':'▴'}</span></button></div></div>
        {expanded&&<div><div className="timeline-filters">{['all',...Object.keys(t.cats)].map(c=><button key={c} type="button" className={category===c?'active':''} onClick={()=>setCategory(c)}>{c!=='all'&&<span aria-hidden="true"><i style={{background:relationColors[c]}}/></span>}{c==='all'?msg.timelineCategories.all:t.cats[c]}</button>)}</div>
          <div className="event-track" ref={trackRef}>{cards.map(r=><button key={r.id} type="button" className={`${picked===r.id?'selected':''} ${near(r)?'near':''}`} style={{'--event-color':relationColors[r.category]}} onClick={()=>{setYear(span(r)[0]);choose(r)}}><i aria-hidden="true"/><span>{yearText(span(r)[0])}{span(r)[1]>span(r)[0]?` – ${yearText(span(r)[1])}`:''}</span><strong>{text(r.name,locale)}</strong><em>{t.cats[r.category]}</em></button>)}{cards.length===0&&<p className="timeline-empty">{msg.noTimelineStories}</p>}</div></div>}
      </section>
      <section className="timeline-panel globe-ruler"><TimeRuler year={year} min={min} max={max} onChange={setYear} format={format} marks={marks} eras={timeEras(locale)} ariaLabel={t.year} onMark={m=>{const r=records.find(x=>x.id===m.id);if(r){setYear(span(r)[0]);choose(r)}}} locale={locale}/></section>
    </div>
    <section className="globe-more"><h3>{t.more}</h3><p>{t.moreIntro}</p>
      {[['dyn',PALIMPSEST_LINKS.dynasties],['stories',PALIMPSEST_LINKS.stories]].map(([k,list])=><div key={k}><h4>{t[k]}</h4><ul>{list.map(x=><li key={x.url}><a href={x.url} target="_blank" rel="noopener noreferrer">{x.title}</a></li>)}</ul></div>)}</section>
    <p className="globe-note">{t.note}</p>
  </main>
}
