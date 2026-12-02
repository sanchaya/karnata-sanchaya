// The signed-in person's workspace: which tabs they see for their role, what their dashboard counts, and what to suggest next.
// Pure functions, so the rules are tested (test/account-workspace.test.js). The pages themselves stay where they were (#contribute, #profile,
// #reviews, #operations, #admin); this decides which of them a person is shown, in one bar that every one of those pages uses.
const has=(user,...roles)=>roles.some(role=>user?.roles?.includes(role))
export const isReviewer=user=>has(user,'reviewer','administrator')
export const isAdministrator=user=>has(user,'administrator')
export const isApproved=user=>user?.accountStatus==='approved'

export const WORKSPACE_TABS=[
  {id:'account',en:'Home',kn:'ಮುಖಪುಟ',roles:null},
  {id:'contribute',en:'Contribute',kn:'ಕೊಡುಗೆ',roles:null},
  {id:'profile',en:'Profile',kn:'ಪ್ರೊಫೈಲ್',roles:null},
  {id:'reviews',en:'Review',kn:'ಪರಿಶೀಲನೆ',roles:['reviewer','administrator']},
  {id:'operations',en:'People',kn:'ಸದಸ್ಯರು',roles:['administrator']},
  {id:'admin',en:'Data and site',kn:'ದತ್ತಾಂಶ ಮತ್ತು ತಾಣ',roles:['administrator']}
]
// A signed-out visitor has no workspace; everyone signed in has Home, Contribute and Profile; reviewers add Review; administrators add People and Data and site.
export const workspaceTabs=user=>user?WORKSPACE_TABS.filter(tab=>!tab.roles||has(user,...tab.roles)):[]
export const tabLabel=(tab,locale)=>tab[locale==='kn'?'kn':'en']

const ROLE_LABELS={contributor:['Contributor','ಕೊಡುಗೆದಾರ'],reviewer:['Reviewer','ಪರಿಶೀಲಕ'],administrator:['Administrator','ನಿರ್ವಾಹಕ'],'verification-officer':['Verification officer','ಪರಿಶೀಲನಾ ಅಧಿಕಾರಿ'],exporter:['Exporter','ರಫ್ತುದಾರ']}
export const roleLabel=(role,locale)=>(ROLE_LABELS[role]||[role,role])[locale==='kn'?1:0]

// Counts of a person's contributions by where they stand. "Open" are those waiting on the contributor or on a reviewer.
export const contributionStats=(items=[])=>{
  const n=status=>items.filter(item=>item.status===status).length
  const draft=n('draft'),changes=n('changes-requested'),submitted=n('submitted'),approved=n('approved'),rejected=n('rejected')
  return {total:items.length,draft,changes,submitted,approved,rejected,withdrawn:n('withdrawn'),waitingOnYou:draft+changes,waitingOnReviewers:submitted}
}
export const needsAttention=(items=[])=>({
  changes:items.filter(item=>item.status==='changes-requested'),
  drafts:items.filter(item=>item.status==='draft')
})
export const unreadCount=(notifications=[])=>notifications.filter(n=>!n.read_at&&!n.readAt).length
export const recent=(items=[],n=5)=>[...items].sort((a,b)=>String(b.updated_at||b.updatedAt||'').localeCompare(String(a.updated_at||a.updatedAt||''))).slice(0,n)

// Up to four suggestions, most useful first, for what this person can actually do. Each points at a page or a tab, never at a dead end.
export const nextSteps=(user,{stats,queue=0,pendingAccounts=0,verificationRequests=0,unread=0}={},locale='en')=>{
  const kn=locale==='kn',steps=[],add=(id,hash,en,knText,why=[''  ,''])=>steps.push({id,hash,label:kn?knText:en,why:kn?why[1]:why[0]})
  if(!user)return steps
  if(!isApproved(user))add('verify','profile','Finish your profile so we can approve your account','ನಿಮ್ಮ ಖಾತೆ ಅನುಮೋದನೆಗೆ ಪ್ರೊಫೈಲ್ ಪೂರ್ಣಗೊಳಿಸಿ',['Contributing opens once an administrator approves you.','ನಿರ್ವಾಹಕರು ಅನುಮೋದಿಸಿದ ಮೇಲೆ ಕೊಡುಗೆ ನೀಡಬಹುದು.'])
  if(stats?.changes)add('changes','contribute','Answer the reviewers’ comments','ಪರಿಶೀಲಕರ ಕಾಮೆಂಟ್‌ಗಳಿಗೆ ಉತ್ತರಿಸಿ',[`${stats.changes} contribution(s) need changes.`,`${stats.changes} ಕೊಡುಗೆಗಳಿಗೆ ಬದಲಾವಣೆ ಬೇಕು.`])
  if(stats?.draft)add('drafts','contribute','Submit your drafts','ನಿಮ್ಮ ಕರಡುಗಳನ್ನು ಸಲ್ಲಿಸಿ',[`${stats.draft} draft(s) are saved but not sent.`,`${stats.draft} ಕರಡುಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ, ಸಲ್ಲಿಸಿಲ್ಲ.`])
  if(isReviewer(user)&&queue)add('review','reviews','Review what is waiting','ಕಾಯುತ್ತಿರುವುದನ್ನು ಪರಿಶೀಲಿಸಿ',[`${queue} item(s) are waiting for a reviewer.`,`${queue} ಅಂಶಗಳು ಪರಿಶೀಲನೆಗೆ ಕಾಯುತ್ತಿವೆ.`])
  if(isAdministrator(user)&&(pendingAccounts||verificationRequests))add('people','operations','Approve new members','ಹೊಸ ಸದಸ್ಯರನ್ನು ಅನುಮೋದಿಸಿ',[`${pendingAccounts} account(s) and ${verificationRequests} verification request(s) wait.`,`${pendingAccounts} ಖಾತೆ ಮತ್ತು ${verificationRequests} ಪರಿಶೀಲನಾ ಕೋರಿಕೆಗಳು ಕಾಯುತ್ತಿವೆ.`])
  if(isApproved(user)&&!stats?.total)add('first','contribute','Make your first contribution','ನಿಮ್ಮ ಮೊದಲ ಕೊಡುಗೆ ನೀಡಿ',['Correct a record or suggest a Kannada name; every contribution needs a source.','ದಾಖಲೆ ತಿದ್ದಿ ಅಥವಾ ಕನ್ನಡ ಹೆಸರು ಸೂಚಿಸಿ; ಪ್ರತಿ ಕೊಡುಗೆಗೂ ಆಕರ ಬೇಕು.'])
  if(isApproved(user))add('wanted','data-wanted','See what data is wanted','ಬೇಕಾದ ದತ್ತಾಂಶ ನೋಡಿ',['The sources and datasets the atlas is looking for.','ಅಟ್ಲಾಸ್ ಹುಡುಕುತ್ತಿರುವ ಆಕರ ಮತ್ತು ದತ್ತಾಂಶ.'])
  if(unread)add('inbox','profile','Read your notifications','ನಿಮ್ಮ ಅಧಿಸೂಚನೆಗಳನ್ನು ಓದಿ',[`${unread} unread.`,`${unread} ಓದದಿರುವುದು.`])
  return steps.slice(0,4)
}
