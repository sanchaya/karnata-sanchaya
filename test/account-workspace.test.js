import test from 'node:test'
import assert from 'node:assert/strict'
import { contributionStats, needsAttention, nextSteps, recent, roleLabel, tabLabel, unreadCount, workspaceTabs } from '../src/account-workspace.js'

const user=(roles,accountStatus='approved')=>({roles,accountStatus})
const ids=u=>workspaceTabs(u).map(t=>t.id)

test('each role sees only the workspace tabs that are theirs, in one fixed order',()=>{
  assert.deepEqual(ids(null),[],'a signed-out visitor has no workspace')
  assert.deepEqual(ids(user(['contributor'])),['account','contribute','profile'])
  assert.deepEqual(ids(user([],'pending')),['account','contribute','profile'],'a new, unapproved account still gets the basics')
  assert.deepEqual(ids(user(['contributor','reviewer'])),['account','contribute','profile','reviews'])
  assert.deepEqual(ids(user(['administrator'])),['account','contribute','profile','reviews','operations','admin'])
  assert.deepEqual(ids(user(['verification-officer'])),['account','contribute','profile'],'a role with no page of its own adds no tab')
  assert.equal(tabLabel(workspaceTabs(user(['administrator']))[5],'en'),'Data and site');assert.match(tabLabel(workspaceTabs(user(['administrator']))[0],'kn'),/ಮುಖಪುಟ/)
  assert.equal(roleLabel('reviewer','kn'),'ಪರಿಶೀಲಕ');assert.equal(roleLabel('odd-role','en'),'odd-role')
})

test('the dashboard counts contributions by where they stand',()=>{
  const items=[{status:'draft'},{status:'draft'},{status:'changes-requested'},{status:'submitted'},{status:'approved'},{status:'approved'},{status:'approved'},{status:'rejected'},{status:'withdrawn'}]
  assert.deepEqual(contributionStats(items),{total:9,draft:2,changes:1,submitted:1,approved:3,rejected:1,withdrawn:1,waitingOnYou:3,waitingOnReviewers:1})
  assert.equal(contributionStats().total,0)
  const a=needsAttention(items);assert.equal(a.changes.length,1);assert.equal(a.drafts.length,2)
  assert.equal(unreadCount([{read_at:null},{read_at:'2026-12-01'},{readAt:null},{}]),3)
  assert.deepEqual(recent([{id:1,updated_at:'2026-01-01'},{id:2,updated_at:'2026-03-01'},{id:3,updated_at:'2026-02-01'}],2).map(i=>i.id),[2,3])
})

test('next steps point to something this person can do, never more than four, and never beyond their role',()=>{
  const empty=contributionStats([])
  assert.deepEqual(nextSteps(null,{}),[])
  assert.equal(nextSteps(user([],'pending'),{stats:empty})[0].id,'verify');assert.equal(nextSteps(user([],'pending'),{stats:empty})[0].hash,'profile')
  assert.ok(!nextSteps(user([],'pending'),{stats:empty}).some(s=>s.id==='first'),'an unapproved account is not told to contribute yet')
  const busy=nextSteps(user(['reviewer']),{stats:contributionStats([{status:'changes-requested'},{status:'draft'}]),queue:7,unread:2})
  assert.deepEqual(busy.map(s=>s.id),['changes','drafts','review','wanted'],'what waits on the person comes first');assert.ok(busy.length<=4)
  assert.ok(!nextSteps(user(['contributor']),{stats:empty,queue:9}).some(s=>s.id==='review'),'a contributor is not sent to the review queue')
  assert.ok(!nextSteps(user(['reviewer']),{stats:empty,pendingAccounts:3}).some(s=>s.id==='people'),'only an administrator is sent to People')
  assert.equal(nextSteps(user(['administrator']),{stats:contributionStats([{status:'approved'}]),pendingAccounts:3,verificationRequests:1})[0].id,'people')
  assert.equal(nextSteps(user(['contributor']),{stats:empty})[0].id,'first')
  assert.match(nextSteps(user(['contributor']),{stats:empty},'kn')[0].label,/ಮೊದಲ ಕೊಡುಗೆ/)
  assert.ok(nextSteps(user(['contributor']),{stats:contributionStats([{status:'changes-requested'}])})[0].why.includes('1 contribution(s)'))
})

import { readFileSync } from 'node:fs'
const src=f=>readFileSync(new URL(`../src/${f}`,import.meta.url),'utf8')

test('every signed-in page shares one workspace bar and the menu has one account entry',()=>{
  const app=src('App.jsx'),community=src('Community.jsx'),admin=src('Admin.jsx')
  assert.match(community,/<WorkspaceBar user=\{me\} active=\{section\}/);assert.match(admin,/<WorkspaceBar user=\{user\} active="admin"/)
  assert.doesNotMatch(community,/className="community-section-nav"/,'the old per-page link strip is gone')
  const menu=app.slice(app.indexOf('const communityNavItems'),app.indexOf('const isNavActive'))
  assert.match(menu,/\['account'/);for(const gone of ["['profile'","['reviews'","['operations'","['admin'"])assert.ok(!menu.includes(gone),`${gone} is reached through the workspace bar, not the project menu`)
  assert.match(app,/handleAuthenticated=user=>\{setCommunityUser\(user\);window\.location\.hash='account'\}/,'everyone lands on the same home after signing in')
  assert.match(app,/view==='account'/);assert.match(app,/user=\{communityUser\}/)
})
