import { useMemo, useState } from 'react'
import RegionalInset from './RegionalInset'
import { CHRONOLOGY_CHECKS, POWERS, TRADING_POSTS, TRADING_POST_SOURCES, postsForYear } from './data/trading-posts'
import './trading-posts.css'
// The register of European trading posts and forts with the dated status of each and the sources behind it, plus the chronology checks and the method.
const copy={
  en:{eyebrow:'Site register',title:'European trading posts on the Indian coasts',intro:'Forts, factories and settlements of the Portuguese, Dutch, English and Danish, with the years each is documented and the sources behind every line. Show them on the atlas map with the layer “European trading posts”.',west:'Western coast',east:'Eastern coast',site:'Site',power:'Power',status:'Status and dates',refs:'Sources',all:'All sites',inYear:'Only those in',map:'Open the atlas map',references:'References',checks:'Chronology checks',method:'Method and limits',
    methodText:['Positions are approximate (the town centre or harbour), not surveyed. Start years marked “c.” are rounded estimates awaiting a cited date.','A post is shown in a year when the sources place it between its first and last documented years; where the sources disagree the range is given.','This is a selected register, not a census of every European merchant or trading village. Links are as cited by the works listed and are checked weekly by the Guardian.','Kannada names are drafts for native proofreading.'],approx:'start year approximate'},
  kn:{eyebrow:'ಸ್ಥಳವಾರು ದಾಖಲಾತಿ',title:'ಭಾರತದ ಕರಾವಳಿಯ ಯುರೋಪಿಯನ್ ವ್ಯಾಪಾರ ನೆಲೆಗಳು',intro:'ಪೋರ್ಚುಗೀಸ್, ಡಚ್, ಇಂಗ್ಲಿಷ್ ಮತ್ತು ಡ್ಯಾನಿಶ್ ಕೋಟೆಗಳು, ಕಚೇರಿಗಳು ಮತ್ತು ವಸಾಹತುಗಳು; ಪ್ರತಿಯೊಂದರ ದಾಖಲಿತ ವರ್ಷಗಳು ಮತ್ತು ಪ್ರತಿ ಸಾಲಿನ ಹಿಂದಿನ ಆಕರಗಳು. ಅಟ್ಲಸ್ ನಕ್ಷೆಯಲ್ಲಿ “ಯುರೋಪಿಯನ್ ವ್ಯಾಪಾರ ನೆಲೆಗಳು” ಪದರ ಬಳಸಿ.',west:'ಪಶ್ಚಿಮ ಕರಾವಳಿ',east:'ಪೂರ್ವ ಕರಾವಳಿ',site:'ಸ್ಥಳ',power:'ಶಕ್ತಿ',status:'ಸ್ಥಿತಿ ಮತ್ತು ವರ್ಷಗಳು',refs:'ಆಕರ',all:'ಎಲ್ಲ ಸ್ಥಳಗಳು',inYear:'ಈ ವರ್ಷದಲ್ಲಿರುವುದು ಮಾತ್ರ',map:'ಅಟ್ಲಸ್ ನಕ್ಷೆ ತೆರೆಯಿರಿ',references:'ಉಲ್ಲೇಖಗಳು',checks:'ಕಾಲಕ್ರಮ ಪರಿಶೀಲನೆ',method:'ವಿಧಾನ ಮತ್ತು ಮಿತಿಗಳು',
    methodText:['ಸ್ಥಾನಗಳು ಅಂದಾಜು (ಪಟ್ಟಣ ಕೇಂದ್ರ ಅಥವಾ ಬಂದರು), ಸಮೀಕ್ಷೆ ಮಾಡಿದ್ದಲ್ಲ. “ಸುಮಾರು” ಎಂದ ಆರಂಭ ವರ್ಷಗಳು ದಾಖಲೆ ಬಾಕಿ ಇರುವ ಅಂದಾಜುಗಳು.','ಆಕರಗಳು ಮೊದಲ ಮತ್ತು ಕೊನೆಯ ದಾಖಲಿತ ವರ್ಷಗಳ ನಡುವೆ ನೆಲೆಯನ್ನು ಇಟ್ಟರೆ ಮಾತ್ರ ಆ ವರ್ಷ ತೋರಿಸಲಾಗುತ್ತದೆ; ಭಿನ್ನಾಭಿಪ್ರಾಯವಿದ್ದರೆ ಅವಧಿ ನೀಡಲಾಗಿದೆ.','ಇದು ಆಯ್ದ ದಾಖಲೆ; ಪ್ರತಿ ವ್ಯಾಪಾರಿ ಅಥವಾ ವ್ಯಾಪಾರ ಗ್ರಾಮದ ಗಣತಿಯಲ್ಲ.','ಕನ್ನಡ ಹೆಸರುಗಳು ಕರಡು; ಕನ್ನಡ ಓದುಗರ ಪರಿಶೀಲನೆ ಬಾಕಿ.'],approx:'ಆರಂಭ ವರ್ಷ ಅಂದಾಜು'}
}
const Symbol=({power})=>{const p=POWERS[power];return <i className={`tp-sym tp-${p.shape}`} title={p.en} style={{background:p.shape==='hollow'?'#fff':p.color,borderColor:p.color}}/>}
export default function TradingPostsPage({locale='kn'}){
  const t=copy[locale]||copy.kn,kn=locale==='kn',[year,setYear]=useState(null)
  const visible=useMemo(()=>year==null?TRADING_POSTS:postsForYear(year),[year])
  const table=coast=><section><h3>{t[coast]}</h3><table className="tp-table"><thead><tr><th>{t.site}</th><th>{t.power}</th><th>{t.status}</th><th>{t.refs}</th></tr></thead><tbody>{visible.filter(p=>p.coast===coast).map(p=><tr key={p.id} className={p.keladi?'tp-keladi-row':''}>
    <td><strong>{kn?p.name.kn:p.name.en}</strong><small>{kn?p.name.en:p.name.kn}{p.alt?` · ${p.alt}`:''}</small></td><td>{p.powers.map(k=><Symbol key={k} power={k}/>)}</td>
    <td>{p.status}<small>{p.fromApprox?'c. ':''}{p.from??'?'}–{p.to??(kn?'ಮುಂದೆ':'later')}{p.fromApprox?` · ${t.approx}`:''}</small></td><td>{p.refs.map(n=><a key={n} href={`#ref-${n}`}>{n}</a>).reduce((a,b)=>[a,', ',b])}</td></tr>)}</tbody></table></section>
  return <main className="trading-posts-page portal-page" id="trading-posts"><header className="tp-hero"><p className="eyebrow">{t.eyebrow}</p><h2>{t.title}</h2><p>{t.intro}</p>
    <div className="tp-controls"><label>{t.inYear} <input type="number" min="1400" max="1850" placeholder="1650" value={year??''} onChange={e=>setYear(e.target.value===''?null:Number(e.target.value))}/></label>{year!=null&&<button type="button" onClick={()=>setYear(null)}>{t.all}</button>}<a href={`?year=${year??1650}#atlas`}>{t.map} →</a></div>
    <p className="tp-key">{Object.keys(POWERS).map(k=><span key={k}><Symbol power={k}/>{kn?POWERS[k].kn:POWERS[k].en}</span>)}</p></header>
    <RegionalInset year={year??1650} locale={locale}/>
    <div className="tp-columns">{table('west')}{table('east')}</div>
    <section className="tp-checks"><h3>{t.checks}</h3><ul>{CHRONOLOGY_CHECKS[kn?'kn':'en'].map(c=><li key={c}>{c}</li>)}</ul></section>
    <section><h3>{t.references}</h3><ol className="tp-refs">{TRADING_POST_SOURCES.map(s=><li key={s.n} id={`ref-${s.n}`} value={s.n}><strong>{s.title}</strong><small>{s.detail}</small>{s.url&&<a href={s.url} target="_blank" rel="noopener noreferrer">{s.url.replace(/^https?:\/\/(www\.)?/,'')}</a>}</li>)}</ol></section>
    <section className="tp-checks"><h3>{t.method}</h3><ul>{t.methodText.map(m=><li key={m}>{m}</li>)}</ul></section></main>
}
