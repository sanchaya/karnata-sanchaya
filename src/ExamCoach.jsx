import { useEffect, useMemo, useState } from 'react'
// Practice questions: the multiple-choice drafts the Exam agent made from atlas records and an administrator accepted. Each says whether
// every record behind it has been reviewed. The Kannada wording is a draft for native proofreading.
const copy={
  en:{eyebrow:'Exam coach',title:'Practise with the atlas',intro:'Multiple-choice questions made from atlas records and accepted by an administrator. Every question says whether the records behind it have been reviewed.',reviewedOnly:'Only questions from reviewed records',loading:'Loading questions…',none:'No questions have been accepted yet. They appear here once an administrator accepts drafts from the Exam coach agent.',offline:'Practice questions come from the live portal and are not part of this lighter edition.',reviewed:'Records behind this question are reviewed.',unreviewed:'Based on records still under review; treat the answer as provisional.',question:'Question',of:'of',correct:'Correct.',wrong:'Not quite. The answer is',next:'Next question',again:'Start again',score:'Score',done:'You have answered every question.',draft:'The Kannada wording is a draft and awaits a native reader.',sources:'Sources'},
  kn:{eyebrow:'ಪರೀಕ್ಷಾ ತರಬೇತಿ',title:'ಅಟ್ಲಸ್‌ನೊಂದಿಗೆ ಅಭ್ಯಾಸ ಮಾಡಿ',intro:'ಅಟ್ಲಸ್ ದಾಖಲೆಗಳಿಂದ ರೂಪಿಸಿ ನಿರ್ವಾಹಕರು ಒಪ್ಪಿದ ಬಹುಆಯ್ಕೆ ಪ್ರಶ್ನೆಗಳು. ಪ್ರತಿ ಪ್ರಶ್ನೆಯ ಹಿಂದಿನ ದಾಖಲೆಗಳು ಪರಿಶೀಲನೆಯಾಗಿವೆಯೇ ಎಂದು ತಿಳಿಸಲಾಗಿದೆ.',reviewedOnly:'ಪರಿಶೀಲಿತ ದಾಖಲೆಗಳ ಪ್ರಶ್ನೆಗಳು ಮಾತ್ರ',loading:'ಪ್ರಶ್ನೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ…',none:'ಇನ್ನೂ ಯಾವುದೇ ಪ್ರಶ್ನೆ ಒಪ್ಪಲಾಗಿಲ್ಲ. ನಿರ್ವಾಹಕರು ಪರೀಕ್ಷಾ ಏಜೆಂಟ್‌ನ ಕರಡುಗಳನ್ನು ಒಪ್ಪಿದ ಮೇಲೆ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.',offline:'ಅಭ್ಯಾಸ ಪ್ರಶ್ನೆಗಳು ಲೈವ್ ಪೋರ್ಟಲ್‌ನಿಂದ ಬರುತ್ತವೆ; ಈ ಹಗುರ ಆವೃತ್ತಿಯಲ್ಲಿ ಇಲ್ಲ.',reviewed:'ಈ ಪ್ರಶ್ನೆಯ ಹಿಂದಿನ ದಾಖಲೆಗಳು ಪರಿಶೀಲಿತ.',unreviewed:'ಇನ್ನೂ ಪರಿಶೀಲನೆಯಲ್ಲಿರುವ ದಾಖಲೆಗಳ ಆಧಾರದ ಪ್ರಶ್ನೆ; ಉತ್ತರ ತಾತ್ಕಾಲಿಕ.',question:'ಪ್ರಶ್ನೆ',of:'/',correct:'ಸರಿ.',wrong:'ಸರಿಯಲ್ಲ. ಉತ್ತರ',next:'ಮುಂದಿನ ಪ್ರಶ್ನೆ',again:'ಮತ್ತೆ ಆರಂಭಿಸಿ',score:'ಅಂಕ',done:'ನೀವು ಎಲ್ಲ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿದ್ದೀರಿ.',draft:'ಕನ್ನಡ ಪದಗಳು ಕರಡು; ಕನ್ನಡ ಓದುಗರ ಪರಿಶೀಲನೆ ಬಾಕಿ.',sources:'ಆಕರ'}
}
export default function ExamCoach({locale='kn'}){
  const t=copy[locale]||copy.kn,staticEdition=import.meta.env.VITE_STATIC_DATASET==='true'
  const [questions,setQuestions]=useState(staticEdition?[]:null),[reviewedOnly,setReviewedOnly]=useState(false),[index,setIndex]=useState(0),[picked,setPicked]=useState(null),[score,setScore]=useState(0)
  useEffect(()=>{if(staticEdition)return;let live=true;fetch(`${import.meta.env.VITE_COMMUNITY_API_URL||''}/api/exam/questions`).then(r=>r.ok?r.json():{questions:[]}).then(d=>{if(live)setQuestions(d.questions||[])}).catch(()=>live&&setQuestions([]));return()=>{live=false}},[staticEdition])
  const list=useMemo(()=>(questions||[]).filter(q=>!reviewedOnly||q.safe),[questions,reviewedOnly])
  const reset=()=>{setIndex(0);setPicked(null);setScore(0)}
  const q=list[index],finished=list.length>0&&index>=list.length
  const choose=option=>{if(picked!==null)return;setPicked(option);if(option===q.answer)setScore(n=>n+1)}
  return <main className="exam-page portal-page" id="exam"><header className="exam-hero"><p className="eyebrow">{t.eyebrow}</p><h2>{t.title}</h2><p>{t.intro}</p></header>
    {staticEdition?<p className="exam-note">{t.offline}</p>:questions===null?<p className="exam-note">{t.loading}</p>:!questions.length?<p className="exam-note">{t.none}</p>:<section className="exam-card">
      <label className="exam-filter"><input type="checkbox" checked={reviewedOnly} onChange={event=>{setReviewedOnly(event.target.checked);reset()}}/> {t.reviewedOnly}</label>
      {!list.length?<p className="exam-note">{t.none}</p>:finished?<div className="exam-done"><h3>{t.done}</h3><p>{t.score}: <b>{score}</b> {t.of} {list.length}</p><button type="button" onClick={reset}>{t.again}</button></div>:<>
        <p className="exam-progress">{t.question} {index+1} {t.of} {list.length} · {t.score} {score}</p>
        <h3>{locale==='kn'&&q.question.kn?q.question.kn:q.question.en}</h3>{locale==='kn'&&q.question.kn&&<small lang="en">{q.question.en}</small>}
        <ol className="exam-options" type="A">{q.options.map(option=><li key={option}><button type="button" disabled={picked!==null} className={picked===null?'':option===q.answer?'right':option===picked?'wrong':''} onClick={()=>choose(option)}>{option}</button></li>)}</ol>
        {picked!==null&&<div className="exam-result" role="status"><strong>{picked===q.answer?t.correct:`${t.wrong} ${q.answer}.`}</strong>{q.sources.length>0&&<small>{t.sources}: {q.sources.join('; ')}</small>}<button type="button" onClick={()=>{setPicked(null);setIndex(n=>n+1)}}>{t.next}</button></div>}
        <small className={q.safe?'exam-safe':'exam-unsafe'}>{q.safe?t.reviewed:t.unreviewed}</small>{locale==='kn'&&q.question.kn&&<small>{t.draft}</small>}</>}
    </section>}
  </main>
}
