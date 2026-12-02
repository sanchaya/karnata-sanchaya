import { useCallback, useEffect, useState } from 'react'
import { AGENT_LIST } from '../scripts/agents/names.mjs'
import './admin-agents.css'

// Administrators only. Queue an agent, watch it run, and accept or reject what it proposes. Nothing here is public;
// agents never accept their own work. See docs/agents.md. Kannada is a draft for native proofreading.
const api=(path,options)=>fetch(`${import.meta.env.VITE_COMMUNITY_API_URL||''}/api/administration/agents${path}`,{credentials:'include',headers:{'Content-Type':'application/json'},...options}).then(r=>r.ok?r.json():r.json().catch(()=>({})).then(b=>Promise.reject(new Error(b.error||String(r.status)))))
const KINDS=['candidate','ocr-job','quiz','idea','segment','finding']
const copy={
  kn:{title:'ಸುಧಾರಣಾ ಏಜೆಂಟ್‌ಗಳು',intro:'ಏಜೆಂಟ್ ಹುಡುಕುತ್ತದೆ, ಪರಿಶೀಲಿಸುತ್ತದೆ, ಸಲಹೆ ನೀಡುತ್ತದೆ. ಏನನ್ನು ಸ್ವೀಕರಿಸಬೇಕೆಂದು ನೀವು ತೀರ್ಮಾನಿಸುತ್ತೀರಿ. ಇಲ್ಲಿನ ಯಾವುದೂ ಸಾರ್ವಜನಿಕವಲ್ಲ.',on:'ಏಜೆಂಟ್‌ಗಳು ಚಾಲೂ',off:'ಏಜೆಂಟ್‌ಗಳು ನಿಲ್ಲಿಸಲಾಗಿದೆ',turnOff:'ನಿಲ್ಲಿಸಿ',turnOn:'ಚಾಲೂ ಮಾಡಿ',run:'ಈಗ ಚಲಾಯಿಸಿ',last:'ಕೊನೆಯ ಬಾರಿ',never:'ಇನ್ನೂ ಇಲ್ಲ',jobs:'ಇತ್ತೀಚಿನ ಕೆಲಸಗಳು',queue:'ಸಲಹೆಗಳು',kinds:{candidate:'ಅಭ್ಯರ್ಥಿಗಳು','ocr-job':'ಓಸಿಆರ್ ಸರತಿ',quiz:'ರಸಪ್ರಶ್ನೆ ಕರಡು',idea:'ಆಲೋಚನೆಗಳು',segment:'ವಿಭಾಗಗಳು',finding:'ಸಂಶೋಧನೆಗಳು'},status:{proposed:'ಕಾಯುತ್ತಿದೆ',accepted:'ಸ್ವೀಕೃತ',rejected:'ತಿರಸ್ಕೃತ',built:'ಶಾಖೆಯಲ್ಲಿ'},accept:'ಸ್ವೀಕರಿಸಿ',reject:'ತಿರಸ್ಕರಿಸಿ',none:'ಇಲ್ಲಿ ಏನೂ ಇಲ್ಲ.',failed:'ಲೋಡ್ ಆಗಲಿಲ್ಲ (ಮೈಗ್ರೇಷನ್ 018 ಚಲಾಯಿಸಿದ್ದೀರಾ?).',noRunner:'ಇದುವರೆಗೆ ಯಾವ ರನ್ನರ್ ಕೂಡ ಅಪ್ಲಿಕೇಶನ್ ಸಂಪರ್ಕಿಸಿಲ್ಲ, ಆದ್ದರಿಂದ ಏನೂ ಚಲಿಸಿಲ್ಲ; ಈ ಪಟ್ಟಿ ಖಾಲಿ. ಗಿಟ್‌ಹಬ್ ರನ್ನರ್ ಅಥವಾ ಕೂಲಿಫೈ ಕಾರ್ಯ ಹೊಂದಿಸಿ (docs/agents.md), ನಂತರ “ಈಗ ಚಲಾಯಿಸಿ” ಒತ್ತಿ.',staleRunner:'ರನ್ನರ್ ಕೊನೆಯ ಬಾರಿ ಸಂಪರ್ಕಿಸಿದ್ದು',seenRunner:'ರನ್ನರ್ ಕೊನೆಯ ಸಂಪರ್ಕ',empty:'ಇನ್ನೂ ಏನೂ ಇಲ್ಲ. ಒಂದು ಏಜೆಂಟ್ ಚಲಿಸಿದ ಮೇಲೆ ಅದರ ಸಲಹೆಗಳು ಇಲ್ಲಿ ಕಾಣುತ್ತವೆ.',runner:'ಕೆಲಸಗಳನ್ನು ಪ್ರತ್ಯೇಕ ರನ್ನರ್ ಚಲಾಯಿಸುತ್ತದೆ: ಗಿಟ್‌ಹಬ್ ಆಕ್ಷನ್ಸ್ (ಪ್ರತಿ ೩೦ ನಿಮಿಷ) ಅಥವಾ npm run agents:run. ಕೆಲಸ ಅಲ್ಲಿಯವರೆಗೆ ಸರತಿಯಲ್ಲಿರುತ್ತದೆ.',dry:'ಒಣ ಚಲಾವಣೆ',safeOnly:'ಪರಿಶೀಲಿತ ದಾಖಲೆಗಳು ಮಾತ್ರ',flags:'ಗಮನಿಸಿ',screen:'ಪಠ್ಯ ಶೋಧನೆ',deep:'ಆಳವಾದ ಓದು',pagesWord:'ಪುಟ',safe:'ಪರೀಕ್ಷೆಗೆ ಸುರಕ್ಷಿತ',notSafe:'ಪರಿಶೀಲನೆ ಬಾಕಿ ದಾಖಲೆಗಳ ಮೇಲೆ ಆಧಾರಿತ'},
  en:{title:'Improvement agents',intro:'Agents scout, check and suggest; you decide what to accept. Nothing here is public.',on:'Agents are on',off:'Agents are switched off',turnOff:'Switch off',turnOn:'Switch on',run:'Run now',last:'Last run',never:'not yet',jobs:'Recent jobs',queue:'Proposals',kinds:{candidate:'Candidates','ocr-job':'OCR queue',quiz:'Quiz drafts',idea:'Ideas',segment:'Segments',finding:'Findings'},status:{proposed:'Waiting',accepted:'Accepted',rejected:'Rejected',built:'In a branch'},accept:'Accept',reject:'Reject',none:'Nothing here.',failed:'Could not load (has migration 018 been run?).',noRunner:'No runner has contacted the app yet, so nothing has run and these lists are empty. Set up the GitHub runner or the Coolify task (docs/agents.md), then press Run now.',staleRunner:'The runner last contacted the app',seenRunner:'Runner last seen',empty:'Nothing here yet. Once an agent has run, what it proposes appears here.',runner:'Jobs are run by a separate runner: GitHub Actions (every 30 minutes) or npm run agents:run. A queued job waits until it runs.',dry:'Dry run',safeOnly:'Reviewed records only',flags:'Look at',screen:'Text screen',deep:'Deep read',pagesWord:'pages',safe:'Exam-safe',notSafe:'Rests on records still needing review'}
}
const when=v=>v?String(v).slice(0,16).replace('T',' '):null
function Item({item,t,locale,onDecide}){
  const p=item.payload||{},kn=locale==='kn',title=p.title?.[locale]||p.title?.en||p.question?.en||p.cluster||p.url||item.kind
  return <li className={`agent-item ${item.status}`}>
    <div><strong>{title}</strong>{item.kind==='candidate'&&p.source&&<a href={p.source.url} target="_blank" rel="noopener noreferrer"> {p.source.title}</a>}
      {item.kind==='candidate'&&<small>{[p.entity,p.place,p.born,p.checks?.licence?`${p.checks.licence.licence}: ${p.checks.licence.use}`:null].filter(Boolean).join(' · ')}</small>}
      {item.kind==='candidate'&&p.checks?.flags?.length>0&&<small className="agent-flag">{t.flags}: {p.checks.flags.join(' ')}</small>}
      {item.kind==='quiz'&&<><ol type="A">{p.options.map(o=><li key={o} className={o===p.answer?'right':''}>{o}</li>)}</ol>{kn&&p.question?.kn&&<small lang="kn">{p.question.kn}</small>}<small className={p.safe?'agent-safe':'agent-flag'}>{p.safe?t.safe:t.notSafe}</small><small>{kn?'ಒಪ್ಪಿದರೆ ಇದು ಸಾರ್ವಜನಿಕ ಪರೀಕ್ಷಾ ತರಬೇತಿ ಪುಟದಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ.':'Accepting puts this question on the public Exam coach page.'}</small></>}
      {item.kind==='candidate'&&p.screen&&<small>{t.screen}: <b>{p.screen.decision}</b> {p.screen.score!=null?`${p.screen.score}/100`:''}{p.screen.parts?.quality!=null?` (${Object.entries(p.screen.parts).map(([k,v])=>`${k} ${v}`).join(' · ')})`:''}{p.screen.signals?.years?` · ${p.screen.signals.years.join('–')}`:''}</small>}
      {item.kind==='candidate'&&p.deep&&<small>{t.deep}: {p.deep.pages} {t.pagesWord}, {p.deep.pagesWithLeads} with dates or known places{p.deep.years?`, ${p.deep.years.join('–')}`:''}{p.deep.entryHeadings?`, ${p.deep.entryHeadings} entry headings`:''}{p.deep.places?.length?` · ${p.deep.places.slice(0,8).join(', ')}`:''}</small>}
      {item.kind==='ocr-job'&&<small>{p.reason} <a href={p.source?.url} target="_blank" rel="noopener noreferrer">{p.source?.title}</a></small>}
      {item.kind==='idea'&&<small>{p.why}</small>}
      {item.kind==='segment'&&<small>{p.suggestion} ({(p.examples||[]).join(', ')})</small>}
      {item.reason&&<small className="agent-flag">{item.reason}</small>}</div>
    <div className="agent-actions"><span>{t.status[item.status]}</span>
      {item.status!=='built'&&item.status!=='accepted'&&<button type="button" onClick={()=>onDecide(item,'accepted')}>{t.accept}</button>}
      {item.status!=='built'&&item.status!=='rejected'&&<button type="button" className="ghost" onClick={()=>onDecide(item,'rejected')}>{t.reject}</button>}</div>
  </li>
}
export default function AdminAgents({locale}){
  const t=copy[locale]||copy.kn,[state,setState]=useState(null),[error,setError]=useState(false),[kind,setKind]=useState('candidate'),[status,setStatus]=useState('proposed'),[items,setItems]=useState([]),[opts,setOpts]=useState({dryRun:false,onlyVerified:false}),[busy,setBusy]=useState(null),[message,setMessage]=useState('')
  const load=useCallback(()=>api('').then(setState).then(()=>setError(false)).catch(()=>setError(true)),[])
  const loadItems=useCallback(()=>api(`/items?kind=${kind}&status=${status}&limit=60`).then(r=>setItems(r.items)).catch(()=>setItems([])),[kind,status])
  useEffect(()=>{load();const timer=setInterval(load,10000);return()=>clearInterval(timer)},[load])
  useEffect(()=>{loadItems()},[loadItems,state?.jobs?.[0]?.status])
  const run=async agent=>{setBusy(agent);setMessage('');try{await api('/jobs',{method:'POST',body:JSON.stringify({agent:agent.id,params:{...agent.defaults,...(agent.id==='builder'?{dryRun:opts.dryRun}:{}),...(agent.id==='exam'?{onlyVerified:opts.onlyVerified}:{})}})});await load()}catch(e){setMessage(e.message)}setBusy(null)}
  const toggle=async()=>{await api('/enabled',{method:'PUT',body:JSON.stringify({enabled:!state.enabled})});load()}
  const decide=async(item,decision)=>{await api(`/items/${item.id}/decision`,{method:'POST',body:JSON.stringify({decision})});loadItems();load()}
  if(error&&!state)return <section className="admin-agents"><p>{t.failed}</p></section>
  if(!state)return null
  const last=Object.fromEntries((state.lastRuns||[]).map(r=>[r.agent,r.finished_at])),count=(k,s)=>state.counts.find(c=>c.kind===k&&c.status===s)?.total||0,running=new Set(state.jobs.filter(j=>['queued','running'].includes(j.status)).map(j=>j.agent))
  return <section className="admin-agents" aria-label={t.title}>
    <header><div><p className="eyebrow">{t.title}</p><p>{t.intro}</p></div><button type="button" className={state.enabled?'':'on'} onClick={toggle}>{state.enabled?`${t.on} · ${t.turnOff}`:`${t.off} · ${t.turnOn}`}</button></header>
    <div className="agent-grid">{AGENT_LIST.map(a=>{const [name,desc]=locale==='kn'?a.kn:a.en;return <article key={a.id} className="agent-card"><h4>{name}</h4><p>{desc}</p>
      {a.id==='builder'&&<label><input type="checkbox" checked={opts.dryRun} onChange={e=>setOpts({...opts,dryRun:e.target.checked})}/> {t.dry}</label>}
      {a.id==='exam'&&<label><input type="checkbox" checked={opts.onlyVerified} onChange={e=>setOpts({...opts,onlyVerified:e.target.checked})}/> {t.safeOnly}</label>}
      <footer><small>{t.last}: {when(last[a.id])||t.never}</small><button type="button" disabled={!state.enabled||running.has(a.id)||busy===a.id} onClick={()=>run(a)}>{running.has(a.id)?'…':t.run}</button></footer></article>})}</div>
    {(()=>{const seen=state.runnerSeen?new Date(state.runnerSeen):null,hours=seen?(Date.now()-seen)/3600000:null;return !seen?<p className="agent-flag" role="status">{t.noRunner}</p>:<p className={hours>2?'agent-flag':'agent-note'} role="status">{hours>2?t.staleRunner:t.seenRunner}: {when(state.runnerSeen)} UTC</p>})()}
    {message&&<p className="agent-flag" role="alert">{message}</p>}
    <p className="agent-note">{t.runner}</p>
    <h3>{t.queue}</h3>
    <nav className="agent-tabs">{KINDS.map(k=><button key={k} type="button" aria-pressed={kind===k} className={kind===k?'on':''} onClick={()=>setKind(k)}>{t.kinds[k]} <b>{count(k,'proposed')}</b></button>)}
      <select aria-label="status" value={status} onChange={e=>setStatus(e.target.value)}>{Object.entries(t.status).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></nav>
    {items.length===0?<p>{state.jobs.length===0?t.empty:t.none}</p>:<ul className="agent-items">{items.map(it=><Item key={it.id} item={it} t={t} locale={locale} onDecide={decide}/>)}</ul>}
    <h3>{t.jobs}</h3>
    <table className="agent-jobs"><tbody>{state.jobs.slice(0,12).map(j=><tr key={j.id}><td>#{j.id}</td><td>{j.agent}</td><td className={`s-${j.status}`}>{j.status}</td><td>{when(j.finished_at||j.created_at)}</td><td>{j.summary}</td></tr>)}</tbody></table>
  </section>
}
