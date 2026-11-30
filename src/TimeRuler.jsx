import { useEffect, useMemo, useRef, useState } from 'react'
import './time-ruler.css'
// A ruler of years: the red needle stays in the middle and the scale slides beneath it, so the year being read is always in the same place.
// The idea and layout follow the timeline of Palimpsest (github.com/bebhuvan/Palimpsest, MIT licence, Copyright (c) 2026 Bhuvanesh); this is a fresh React version.
const H=86,RULE=48,NUM=72
const STEPS=[10,25,50,100,250,500]
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
export default function TimeRuler({year,min,max,onChange,format,marks=[],eras=[],ariaLabel,onMark,locale='en'}){
  const ref=useRef(null),drag=useRef(null)
  const [width,setWidth]=useState(900),[dragging,setDragging]=useState(false)
  useEffect(()=>{
    const el=ref.current;if(!el)return
    const watch=new ResizeObserver(()=>setWidth(el.clientWidth||900));watch.observe(el);setWidth(el.clientWidth||900)
    return()=>watch.disconnect()
  },[])
  // Years either side of the needle grow with the width of the ruler; on a phone fewer years show.
  const half=Math.max(60,Math.min(420,width*0.27)),ppy=(width/2-10)/half,cx=width/2
  const X=y=>cx+(y-year)*ppy
  const lo=Math.max(min,year-half),hi=Math.min(max,year+half)
  const scale=useMemo(()=>{
    const label=STEPS.find(s=>s*ppy>=(width<600?64:84))||500
    const fifth=(label/5)*ppy>=11?label/5:label/2
    const ticks=[],nums=[]
    for(let y=Math.ceil(lo/fifth)*fifth;y<=hi;y+=fifth){
      const major=y%label===0
      ticks.push({y,len:major?9:y%(label/2)===0?6:3.5,major})
      if(major&&Math.abs(y-year)*ppy>28)nums.push(y)
    }
    return {ticks,nums}
  },[lo,hi,ppy,width,year])
  const inView=useMemo(()=>marks.filter(m=>m.year>=lo&&m.year<=hi),[marks,lo,hi])
  // Name at most two events: the nearest on each side that clear the needle and each other.
  const named=useMemo(()=>{
    if(width<600)return []
    const out=[],taken=[]
    for(const m of [...inView].sort((a,b)=>Math.abs(a.year-year)-Math.abs(b.year-year))){
      if(out.length>=2)break
      const x=X(m.year),w=(m.title||'').length*6.8+8,left=x<cx
      const a=left?x-w:x,b=left?x:x+w
      if(!m.title||(Math.abs(x-cx)>=6&&a<cx+8&&b>cx-8)||a<width*0.12||b>width*0.88||taken.some(s=>a<s.b+14&&b>s.a-14))continue
      taken.push({a,b});out.push({...m,x,left})
    }
    return out
  },[inView,year,width])
  const bands=eras.filter(e=>e.to>=lo&&e.from<=hi).map(e=>({...e,x0:X(Math.max(e.from,lo)),x1:X(Math.min(e.to,hi))}))
  const set=v=>onChange(clamp(Math.round(v),min,max))
  const down=e=>{drag.current={x:e.clientX,year,moved:false};e.currentTarget.setPointerCapture(e.pointerId);setDragging(true)}
  const move=e=>{const d=drag.current;if(!d)return;const dx=e.clientX-d.x;if(Math.abs(dx)>3)d.moved=true;set(d.year-dx/ppy)}
  const up=e=>{const d=drag.current;drag.current=null;setDragging(false)
    // A tap that did not drag moves the needle to the tapped year.
    if(d&&!d.moved){const r=e.currentTarget.getBoundingClientRect();set(year+(e.clientX-r.left-cx)/ppy)}}
  const key=e=>{
    const big=e.shiftKey?10:1,keys={ArrowLeft:-big,ArrowDown:-big,ArrowRight:big,ArrowUp:big,PageDown:-50,PageUp:50}
    if(e.key in keys){e.preventDefault();set(year+keys[e.key])}
    else if(e.key==='Home'){e.preventDefault();set(min)}else if(e.key==='End'){e.preventDefault();set(max)}
  }
  const era=eras.find(x=>year>=x.from&&year<=x.to)
  return <div className={`time-ruler ${dragging?'dragging':''}`} ref={ref}>
    <div className="time-ruler-read"><strong>{format(year)}</strong>{era&&<span>{era.label}</span>}</div>
    <svg role="slider" tabIndex={0} aria-label={ariaLabel} aria-valuemin={min} aria-valuemax={max} aria-valuenow={year} aria-valuetext={format(year)} width="100%" height={H} viewBox={`0 0 ${width} ${H}`}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={()=>{drag.current=null;setDragging(false)}} onKeyDown={key}>
      {bands.map(b=><g key={b.id}>
        {b.from>lo&&<line className="tr-edge" x1={b.x0} x2={b.x0} y1={4} y2={RULE}/>}
        {b.x1-b.x0>b.label.length*7.6+30&&<text className="tr-era" x={(b.x0+b.x1)/2} y={14} textAnchor="middle">{b.label}</text>}
      </g>)}
      <line className="tr-rule" x1={X(lo)} x2={X(hi)} y1={RULE} y2={RULE}/>
      {scale.ticks.map(t=><line key={t.y} className={t.major?'tr-major':'tr-tick'} x1={X(t.y)} x2={X(t.y)} y1={RULE} y2={RULE+t.len}/>)}
      {scale.nums.map(y=><text key={y} className="tr-num" x={X(y)} y={NUM} textAnchor="middle">{format(y)}</text>)}
      {inView.map((m,i)=><line key={`${m.year}-${i}`} className="tr-mark" x1={X(m.year)} x2={X(m.year)} y1={RULE-12} y2={RULE} onClick={e=>{if(onMark){e.stopPropagation();onMark(m)}}}><title>{m.title}</title></line>)}
      {named.map(m=><text key={m.id||m.title} className="tr-name" x={m.x+(m.left?-4:4)} y={34} textAnchor={m.left?'end':'start'}>{m.title}</text>)}
      <line className="tr-needle" x1={cx} x2={cx} y1={2} y2={RULE+14}/><path className="tr-needle-head" d={`M${cx-5} 0h10l-5 7z`}/>
    </svg>
  </div>
}
