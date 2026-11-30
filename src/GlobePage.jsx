import { useEffect, useMemo, useRef, useState } from 'react'
import { geoGraticule10, geoOrthographic, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import land50 from 'world-atlas/land-50m.json'
import { relationColors, relationRecords } from './GlobalRelationsExplorer'
import TimeRuler from './TimeRuler'
import { PALIMPSEST_LINKS } from './data/palimpsest-links'
import { timeEras } from './time-eras'
import './globe.css'
// An orthographic globe of the atlas's dated global relations (trade, diplomacy, travel, war, political ties, territory).
// Land: Natural Earth (public domain) through the world-atlas package, modern coastlines; the globe draws no borders.
const KARNATAKA=[76.2,14.7],WINDOW=40,LAND=feature(land50,land50.objects.land),GRATICULE=geoGraticule10()
const text=(v,l)=>v?.[l]||v?.en||v?.kn||''
const copy={
  kn:{title:'ಸಂಬಂಧಗಳ ಭೂಗೋಳ',intro:'ವರ್ಷ ಆರಿಸಿ ಭೂಗೋಳವನ್ನು ತಿರುಗಿಸಿ: ಆ ಕಾಲದ ಕರ್ನಾಟಕದ ವ್ಯಾಪಾರ, ರಾಜತಾಂತ್ರಿಕ, ಪ್ರಯಾಣ, ಯುದ್ಧ ಮತ್ತು ರಾಜಕೀಯ ಸಂಬಂಧಗಳು. ಸಂಬಂಧದ ಮೇಲೆ ಒತ್ತಿದರೆ ಭೂಗೋಳ ಅತ್ತ ತಿರುಗುತ್ತದೆ.',
    cats:{trade:'ವ್ಯಾಪಾರ',diplomacy:'ರಾಜತಾಂತ್ರಿಕ',travel:'ಪ್ರಯಾಣ, ಜ್ಞಾನ',war:'ಯುದ್ಧ',political:'ರಾಜಕೀಯ',territory:'ಪ್ರದೇಶ'},
    near:'ಈ ವರ್ಷದ ಸುತ್ತ',none:'ಈ ಕಾಲದ ಹತ್ತಿರ ಯಾವ ಸಂಬಂಧವೂ ದಾಖಲಾಗಿಲ್ಲ.',centre:'ಕರ್ನಾಟಕಕ್ಕೆ ತಿರುಗಿಸಿ',zoomIn:'ದೊಡ್ಡದು',zoomOut:'ಚಿಕ್ಕದು',aria:'ಸಂಬಂಧಗಳ ಭೂಗೋಳ; ಎಳೆದು ತಿರುಗಿಸಿ',year:'ವರ್ಷ',
    more:'ವಿಶ್ವ ಇತಿಹಾಸ ಭೂಗೋಳದಲ್ಲಿ ಇನ್ನಷ್ಟು',moreIntro:'ಪ್ಯಾಲಿಂಪ್ಸೆಸ್ಟ್ (palimpsest.world) ಎಂಬ ಮುಕ್ತ ಯೋಜನೆಯ ಈ ಪುಟಗಳು ಕರ್ನಾಟಕದ ರಾಜವಂಶಗಳನ್ನು ಜಗತ್ತಿನ ಸಂದರ್ಭದಲ್ಲಿ ತೋರಿಸುತ್ತವೆ. ಪುಟಗಳು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿವೆ; ಅವುಗಳ ಬರಹವನ್ನು ನಾವು ನಕಲಿಸಿಲ್ಲ, ಕೊಂಡಿ ಮಾತ್ರ.',dyn:'ರಾಜವಂಶಗಳು ಮತ್ತು ರಾಜ್ಯಗಳು',stories:'ಕಥೆಗಳು ಮತ್ತು ಹಾದಿಗಳು',
    note:`ಸಂಬಂಧಗಳು ಈ ಭೂಪಟದ ದಾಖಲೆಗಳಿಂದ, ಇನ್ನೂ ಪರಿಶೀಲನೆಗೆ ಬಾಕಿ. ಹತ್ತಿರದ ಅವಧಿ: ±${WINDOW} ವರ್ಷ. ನೆಲ: ನ್ಯಾಚುರಲ್ ಅರ್ಥ್ (ಸಾರ್ವಜನಿಕ), ಇಂದಿನ ತೀರರೇಖೆ; ಗಡಿಗಳನ್ನು ಬರೆಯಿಲ್ಲ.`},
  en:{title:'Globe of connections',intro:'Pick a year and turn the globe: Karnataka’s trade, diplomatic, travel, war and political ties of that time. Press a connection to turn the globe towards it.',
    cats:{trade:'Trade',diplomacy:'Diplomacy',travel:'Travel and learning',war:'War',political:'Political',territory:'Territory'},
    near:'Around this year',none:'No connection is recorded near this year.',centre:'Turn to Karnataka',zoomIn:'Zoom in',zoomOut:'Zoom out',aria:'Globe of connections; drag to turn',year:'Year',
    more:'More on a world-history globe',moreIntro:'These pages of Palimpsest (palimpsest.world), an open project, place Karnataka’s dynasties in a world setting. They are in English; we link to them and have not copied their text.',dyn:'Dynasties and realms',stories:'Stories and trails',
    note:`Connections are the atlas's own records, not yet reviewed. Window: within ${WINDOW} years of the year read. Land: Natural Earth (public domain), modern coastlines; the globe draws no borders.`}
}
const span=r=>{const from=r.date?.from??r.year,to=r.date?.to??from;return [from,Math.max(from,to)]}
const lonLat=r=>r.positions.map(([lat,lng])=>[lng,lat])
export default function GlobePage({locale='kn'}){
  const t=copy[locale]||copy.kn,boxRef=useRef(null),drag=useRef(null)
  const [width,setWidth]=useState(640)
  const [year,setYear]=useState(1000),[rot,setRot]=useState([-KARNATAKA[0],-20]),[zoom,setZoom]=useState(1.5)
  const [off,setOff]=useState(()=>new Set()),[picked,setPicked]=useState(null)
  useEffect(()=>{const el=boxRef.current;if(!el)return;const w=new ResizeObserver(()=>setWidth(el.clientWidth||640));w.observe(el);setWidth(el.clientWidth||640);return()=>w.disconnect()},[])
  const records=useMemo(()=>relationRecords.filter(r=>r.positions?.length&&Number.isFinite(r.year)),[])
  const [min,max]=useMemo(()=>[Math.min(...records.map(r=>span(r)[0])),Math.max(...records.map(r=>span(r)[1]))],[records])
  const marks=useMemo(()=>records.map(r=>({id:r.id,year:span(r)[0],title:text(r.name,locale)})),[records,locale])
  const size=Math.min(width,620),proj=useMemo(()=>geoOrthographic().scale(size/2.15*zoom).translate([size/2,size/2]).rotate([rot[0],rot[1]]).clipAngle(90).precision(.4),[size,rot,zoom])
  const path=useMemo(()=>geoPath(proj),[proj])
  const active=useMemo(()=>records.filter(r=>{const [a,b]=span(r);return year>=a-WINDOW&&year<=b+WINDOW&&!off.has(r.category)}).sort((x,y2)=>Math.abs(span(x)[0]-year)-Math.abs(span(y2)[0]-year)),[records,year,off])
  const geometry=r=>r.kind==='territory'&&r.positions.length>=3?{type:'Polygon',coordinates:[[...lonLat(r),lonLat(r)[0]]]}:r.positions.length>1?{type:'LineString',coordinates:lonLat(r)}:{type:'Point',coordinates:lonLat(r)[0]}
  const turnTo=r=>{const [lng,lat]=lonLat(r)[Math.floor(r.positions.length/2)];setRot([-lng,-Math.max(-60,Math.min(60,lat))])}
  const choose=r=>{setPicked(r.id);turnTo(r)}
  const down=e=>{drag.current={x:e.clientX,y:e.clientY,rot};e.currentTarget.setPointerCapture(e.pointerId)}
  const move=e=>{const d=drag.current;if(!d)return;const k=.35/zoom;setRot([d.rot[0]+(e.clientX-d.x)*k,Math.max(-85,Math.min(85,d.rot[1]-(e.clientY-d.y)*k))])}
  const key=e=>{const step=8,m={ArrowLeft:[step,0],ArrowRight:[-step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key];if(m){e.preventDefault();setRot(([a,b])=>[a+m[0],Math.max(-85,Math.min(85,b+m[1]))])}else if(e.key==='+'||e.key==='=')setZoom(z=>Math.min(6,z*1.3));else if(e.key==='-')setZoom(z=>Math.max(.7,z/1.3))}
  const home=proj(KARNATAKA)
  const format=y=>`${Math.abs(y)} ${y<0?(locale==='kn'?'ಕ್ರಿ.ಪೂ.':'BCE'):(locale==='kn'?'ಕ್ರಿ.ಶ.':'CE')}`
  return <main className="portal-page globe-page" id="globe">
    <section className="globe-hero explore-hero"><div><p className="eyebrow">{locale==='kn'?'ಅನ್ವೇಷಿಸಿ':'Explore'}</p><h2>{t.title}</h2><p>{t.intro}</p></div></section>
    <div className="globe-layout">
      <div className="globe-stage" ref={boxRef}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" tabIndex={0} aria-label={t.aria} onPointerDown={down} onPointerMove={move} onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}} onKeyDown={key}>
          <path className="globe-sea" d={path({type:'Sphere'})}/>
          <path className="globe-grid" d={path(GRATICULE)}/>
          <path className="globe-land" d={path(LAND)}/>
          {active.map(r=>{const col=relationColors[r.category]||'#657084',g=geometry(r),d=path(g);if(!d)return null
            const on=picked===r.id,fade=Math.max(.35,1-Math.abs(span(r)[0]-year)/(WINDOW*2))
            return <g key={r.id} opacity={on?1:fade} onClick={()=>choose(r)}>
              {g.type==='Polygon'?<path d={d} fill={col} fillOpacity=".18" stroke={col} strokeWidth={on?2.4:1.2}/>:g.type==='LineString'?<path d={d} fill="none" stroke={col} strokeWidth={on?3.2:1.8} strokeDasharray={r.category==='war'?'':'5 4'}/>:<path d={d} fill={col} stroke="#fff" strokeWidth="1" pointerEvents="all"/>}
              {g.type==='LineString'&&[g.coordinates[0],g.coordinates.at(-1)].map((c,i)=>{const q=proj(c);return q?<circle key={i} cx={q[0]} cy={q[1]} r={on?4:2.6} fill={col}/>:null})}
              <title>{text(r.name,locale)}</title></g>})}
          {home&&<g className="globe-home"><circle cx={home[0]} cy={home[1]} r="3.5"/><circle cx={home[0]} cy={home[1]} r="7" fill="none"/></g>}
        </svg>
        <div className="globe-tools">
          <button type="button" onClick={()=>setZoom(z=>Math.min(6,z*1.3))} aria-label={t.zoomIn}>+</button>
          <button type="button" onClick={()=>setZoom(z=>Math.max(.7,z/1.3))} aria-label={t.zoomOut}>−</button>
          <button type="button" className="wide" onClick={()=>{setRot([-KARNATAKA[0],-20]);setZoom(1.5)}}>{t.centre}</button>
        </div>
      </div>
      <aside className="globe-side">
        <div className="globe-cats" role="group">{Object.keys(t.cats).map(c=><button key={c} type="button" aria-pressed={!off.has(c)} className={off.has(c)?'off':''} onClick={()=>setOff(s=>{const n=new Set(s);n.has(c)?n.delete(c):n.add(c);return n})}><i style={{background:relationColors[c]}}/>{t.cats[c]}</button>)}</div>
        <h3>{t.near} · {format(year)}</h3>
        {active.length===0?<p className="globe-none">{t.none}</p>:<ul className="globe-list">{active.slice(0,14).map(r=><li key={r.id}><button type="button" className={picked===r.id?'on':''} onClick={()=>choose(r)}><i style={{background:relationColors[r.category]}}/><span>{text(r.name,locale)}</span><small>{format(span(r)[0])}{span(r)[1]>span(r)[0]?` – ${format(span(r)[1])}`:''}</small></button></li>)}</ul>}
        {active.length>14&&<p className="globe-count">+{active.length-14}</p>}
      </aside>
    </div>
    <section className="globe-ruler"><TimeRuler year={year} min={min} max={max} onChange={setYear} format={format} marks={marks} eras={timeEras(locale)} ariaLabel={t.year} onMark={m=>{const r=records.find(x=>x.id===m.id);if(r)choose(r)}} locale={locale}/></section>
    <section className="globe-more"><h3>{t.more}</h3><p>{t.moreIntro}</p>
      {[['dyn',PALIMPSEST_LINKS.dynasties],['stories',PALIMPSEST_LINKS.stories]].map(([k,list])=><div key={k}><h4>{t[k]}</h4><ul>{list.map(x=><li key={x.url}><a href={x.url} target="_blank" rel="noopener noreferrer">{x.title}</a></li>)}</ul></div>)}</section>
    <p className="globe-note">{t.note}</p>
  </main>
}
