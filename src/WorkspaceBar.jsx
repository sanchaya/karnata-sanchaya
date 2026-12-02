import { tabLabel, workspaceTabs } from './account-workspace'
// One bar for every signed-in page (account, contribute, profile, review, people, data and site), so a person moves between them
// in one place and sees only the tabs their role allows.
export default function WorkspaceBar({user,active,locale}){
  const tabs=workspaceTabs(user)
  if(!tabs.length)return null
  return <nav className="workspace-bar" aria-label={locale==='kn'?'ನನ್ನ ಕಾರ್ಯಕ್ಷೇತ್ರ':'My workspace'}>{tabs.map(tab=><a key={tab.id} href={`#${tab.id}`} className={tab.id===active?'active':''} aria-current={tab.id===active?'page':undefined}>{tabLabel(tab,locale)}</a>)}</nav>
}
