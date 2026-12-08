import { useMemo } from 'react'
import { Marker, Pane, Popup } from 'react-leaflet'
import { divIcon } from 'leaflet'
import { POWERS, TRADING_POSTS, postSources, postsForYear } from './data/trading-posts'
import './trading-posts.css'

// European trading posts and forts that existed in the chosen year, one marker per site (several powers share one marker, shown as a ring of the colours).
// Coordinates are approximate and the popup says so. The register page (#trading-posts) lists every site with its sources.
const icon=post=>{
  const main=POWERS[post.powers[0]],ring=post.powers.length>1?`;box-shadow:0 0 0 2px #fff,0 0 0 4px ${POWERS[post.powers[1]].color}`:''
  return divIcon({className:'trading-post-icon',iconSize:[14,14],html:`<i class="tp-${main.shape}" style="background:${main.shape==='hollow'?'#fff':main.color};border-color:${main.color};color:${main.color}${ring}"></i>`})
}
const years=(post,kn)=>`${post.fromApprox?(kn?'ಸುಮಾರು ':'c. '):''}${post.from??'?'}–${post.to??(kn?'ಮುಂದೆ':'later')}`
export default function TradingPostsLayer({year,locale}){
  const kn=locale==='kn',shown=useMemo(()=>postsForYear(year),[year])
  return <Pane name="trading-posts" style={{zIndex:645}}>{shown.map(post=><Marker key={post.id} pane="trading-posts" position={[post.lat,post.lng]} icon={icon(post)}>
    <Popup><div className="tp-popup"><strong>{kn?post.name.kn:post.name.en}</strong>{post.alt&&<small>{post.alt}</small>}<span>{post.powers.map(p=>kn?POWERS[p].kn:POWERS[p].en).join(' · ')}</span>
      <span>{years(post,kn)}</span><p>{post.status}</p>{post.keladi&&<p className="tp-keladi">{kn?'ಕೆಳದಿಯ ನಾಲ್ಕು ಕೋಟೆಗಳಲ್ಲಿ ಒಂದು.':'One of the four Keladi coastal forts.'}</p>}
      <small>{kn?'ಸ್ಥಾನ ಅಂದಾಜು. ':'Position approximate. '}{post.fromApprox?(kn?'ಆರಂಭ ವರ್ಷ ಅಂದಾಜು. ':'Start year approximate. '):''}{kn?'ಆಕರ: ':'Sources: '}{postSources(post).map(s=>s.n).join(', ')}</small>
      <a href="#trading-posts">{kn?'ದಾಖಲೆ ಮತ್ತು ಆಕರಗಳು →':'Register and sources →'}</a></div></Popup></Marker>)}</Pane>
}
export const TradingPostsLegend=({year,locale})=>{
  const kn=locale==='kn',n=postsForYear(year).length
  return <div className="tp-legend"><b>{kn?'ಯುರೋಪಿಯನ್ ವ್ಯಾಪಾರ ನೆಲೆಗಳು':'European trading posts'} · {n}</b>{Object.entries(POWERS).map(([key,p])=><span key={key}><i className={`tp-${p.shape}`} style={{background:p.shape==='hollow'?'#fff':p.color,borderColor:p.color}}/>{kn?p.kn:p.en}</span>)}<small>{kn?'ಒಂದಕ್ಕಿಂತ ಹೆಚ್ಚು ಬಣ್ಣದ ಉಂಗುರ = ಒಂದೇ ಬಂದರಿನಲ್ಲಿ ಹಲವು ಕಂಪನಿಗಳು.':'A ring of a second colour = several companies in one port.'}</small></div>
}
