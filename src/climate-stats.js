// Statistics for the "last 30 years" charts on the Rain and climate page. Pure functions, tested in test/climate.test.js.
// IMD classes for a departure from normal: excess +20% or more, normal -19 to +19, deficient -20 to -59, large deficient -60 or less.
export const departureClass=pct=>pct>=20?'excess':pct>-20?'normal':pct>-60?'deficient':'large'
export const lastYears=(rows,n=30)=>[...rows].sort((a,b)=>a.y-b.y).slice(-n)
export const mean=(values)=>values.reduce((sum,v)=>sum+v,0)/values.length
export const stdDev=(values)=>{const m=mean(values);return Math.sqrt(mean(values.map(v=>(v-m)**2)))}
// Summary of one window of yearly rows (each row has y and year, in mm): the window's own average is the reference.
export function trendSummary(rows){
  const years=rows.map(r=>r.year),avg=mean(years),sd=stdDev(years)
  const withDeparture=rows.map(r=>({...r,departure:((r.year-avg)/avg)*100}))
  const wettest=withDeparture.reduce((a,b)=>b.year>a.year?b:a),driest=withDeparture.reduce((a,b)=>b.year<a.year?b:a)
  const classes={excess:0,normal:0,deficient:0,large:0}
  withDeparture.forEach(r=>{classes[departureClass(r.departure)]++})
  return {rows:withDeparture,average:avg,stdDev:sd,variation:(sd/avg)*100,wettest,driest,classes,from:rows[0].y,to:rows[rows.length-1].y}
}
// A tidy axis: a step of 1, 2, 2.5 or 5 times a power of ten, and the tick values that cover 0 to max.
export function niceTicks(max,target=5){
  const raw=max/target,pow=10**Math.floor(Math.log10(raw)),step=[1,2,2.5,5,10].map(m=>m*pow).find(s=>s>=raw)
  const ticks=[];for(let v=0;v<=max+step*0.001;v+=step)ticks.push(v)
  if(ticks[ticks.length-1]<max)ticks.push(ticks[ticks.length-1]+step)
  return ticks
}

// Agreement between two yearly series (maps of year -> total in mm) over the years both have.
export const pearson=(a,b)=>{const ma=mean(a),mb=mean(b);let num=0,da=0,db=0;for(let i=0;i<a.length;i++){num+=(a[i]-ma)*(b[i]-mb);da+=(a[i]-ma)**2;db+=(b[i]-mb)**2}return da&&db?num/Math.sqrt(da*db):NaN}
export function agreement(reference,other,from=-Infinity,to=Infinity){
  const years=[...reference.keys()].filter(y=>y>=from&&y<=to&&other.has(y)).sort((x,y)=>x-y)
  if(years.length<5)return null
  const a=years.map(y=>reference.get(y)),b=years.map(y=>other.get(y))
  const bias=mean(b.map((v,i)=>v-a[i]))
  return {n:years.length,from:years[0],to:years[years.length-1],r:pearson(a,b),bias,biasPct:(bias/mean(a))*100,rmse:Math.sqrt(mean(b.map((v,i)=>(v-a[i])**2)))}
}
