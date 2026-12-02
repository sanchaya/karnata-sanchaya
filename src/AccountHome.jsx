import { contributionStats, needsAttention, nextSteps, recent, roleLabel, unreadCount } from './account-workspace'
const STATUS={draft:['Draft','ಕರಡು'],submitted:['With reviewers','ಪರಿಶೀಲನೆಯಲ್ಲಿ'],'changes-requested':['Changes needed','ಬದಲಾವಣೆ ಬೇಕು'],approved:['Approved','ಅನುಮೋದಿತ'],rejected:['Not accepted','ಒಪ್ಪಿಲ್ಲ'],withdrawn:['Withdrawn','ಹಿಂಪಡೆಯಲಾಗಿದೆ']}
// The signed-in person's home: what they have done, what waits on them, and what to do next. Everything shown is already loaded by Community.
export default function AccountHome({locale,me,mine,notifications,certificates,reviewCount,pendingAccounts,verificationRequests,leaders}){
  const kn=locale==='kn',stats=contributionStats(mine),unread=unreadCount(notifications),attention=needsAttention(mine)
  const steps=nextSteps(me,{stats,queue:reviewCount,pendingAccounts,verificationRequests,unread},locale)
  const rank=leaders.findIndex(p=>p.id===me.id)+1
  const tiles=[[stats.approved,kn?'ಅನುಮೋದಿತ':'Approved'],[stats.waitingOnReviewers,kn?'ಪರಿಶೀಲನೆಯಲ್ಲಿ':'With reviewers'],[stats.waitingOnYou,kn?'ನಿಮ್ಮ ಕ್ರಮ ಬೇಕು':'Waiting on you'],[me.karma,kn?'ಅಂಕಗಳು':'Points']]
  return <div className="account-home">
    <section className="community-card account-welcome"><h3>{kn?'ನಮಸ್ಕಾರ, ':'Welcome, '}{me.displayNameKn||me.displayName}{me.verifiedBadge&&' ✓'}</h3>
      <p>{me.roles.map(r=>roleLabel(r,locale)).join(' · ')||(kn?'ಸದಸ್ಯ':'Member')}{rank>0&&` · ${kn?'ಪಟ್ಟಿಯಲ್ಲಿ ಸ್ಥಾನ':'Rank'} #${rank}`}{certificates.length>0&&` · ${certificates.length} ${kn?'ಪ್ರಮಾಣಪತ್ರ':'certificate(s)'}`}</p></section>
    <div className="account-tiles">{tiles.map(([n,label])=><div key={label}><b>{n}</b><span>{label}</span></div>)}</div>
    {steps.length>0&&<section className="community-card"><h3>{kn?'ಮುಂದೇನು?':'What next'}</h3><ul className="account-steps">{steps.map(step=><li key={step.id}><a href={`#${step.hash}`}>{step.label}</a>{step.why&&<small>{step.why}</small>}</li>)}</ul></section>}
    {attention.changes.length>0&&<section className="community-card"><h3>{kn?'ಪರಿಶೀಲಕರು ಬದಲಾವಣೆ ಕೇಳಿದ್ದಾರೆ':'Reviewers asked for changes'}</h3><ul className="account-steps">{attention.changes.slice(0,5).map(item=><li key={item.id}><a href="#contribute">{item.title}</a>{item.reviews?.length>0&&<small>{item.reviews[item.reviews.length-1].publicComment}</small>}</li>)}</ul></section>}
    <section className="community-card"><h3>{kn?'ಇತ್ತೀಚಿನ ಕೊಡುಗೆಗಳು':'Recent contributions'}</h3>
      {!mine.length?<p>{kn?'ಇನ್ನೂ ಕೊಡುಗೆಗಳಿಲ್ಲ.':'No contributions yet.'}</p>:<ul className="account-recent">{recent(mine).map(item=><li key={item.id}><span className={`community-status ${item.status}`}>{(STATUS[item.status]||[item.status,item.status])[kn?1:0]}</span><strong>{item.title}</strong></li>)}</ul>}
      {mine.length>5&&<p><a href="#contribute">{kn?`ಎಲ್ಲಾ ${mine.length} ನೋಡಿ`:`See all ${mine.length}`}</a></p>}</section>
  </div>
}
