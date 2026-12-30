import { startAgentsAutorun } from './agents-autorun.js'
import express from 'express'
import multer from 'multer'
import path from 'node:path'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { config } from './config.js'
import { closeDatabase, pool, transaction } from './db.js'
import { decryptDocument, encryptDocument, hashPassword, randomToken, sha256, verifyPassword } from './security.js'
import { normalizeTranslationAssessment, translationApprovalIssues, translationProposalIssues } from './review-policy.js'
import { validateAtlas } from '../src/data/validate.js'
import { insertDatasetRevision, latestDataset, publicDataset, repositoryDataset } from './dataset-store.js'
import { emailDeliveryConfigured, sendPasswordResetEmail } from './mailer.js'
import { notificationSettingsSummary, saveNotificationSettings, sendPortalNotifications } from './notifications.js'
import { PUBLIC_DATA_ATTRIBUTION } from '../src/data/public-attribution.js'
import { speciesCommunity } from './species-community.js'
import { isBot, LiveSessions, parseOutbound, parsePing, visitorHash } from './visits.js'
import { buildIndex, createLimiter, effectiveMode as effectiveBerundaMode, loadSettings as loadBerundaSettings, retrievalAnswer, runBerunda, saveSettings as saveBerundaSettings, validateAsk } from './berunda.js'
import { registerAgentRoutes } from './agents-routes.js'
import { registerAgentRunnerRoutes } from './agent-runner-routes.js'
import { registerExamRoutes } from './exam-routes.js'

config.assertProductionSecrets()
const app=express()
if(config.trustProxy)app.set('trust proxy',1)
app.disable('x-powered-by')
app.use((req,res,next)=>{res.set({'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'strict-origin-when-cross-origin','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Content-Security-Policy':"default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self' https://tile.openstreetmap.org https://api.gbif.org; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",'X-Robots-Tag':'noai, noimageai','X-Karnata-Origin':PUBLIC_DATA_ATTRIBUTION.canonicalUrl,'Cross-Origin-Resource-Policy':'same-site'});
  // "/" opens inside the Sanchaya project wall; the games ("/?embed=1") open on any portal (EMBED_ANCESTORS, space-separated origins). Everything else stays unframeable.
  if(req.path==='/'){const ancestors=req.query.embed==='1'?process.env.EMBED_ANCESTORS||'*':'https://sanchaya.org https://sanchaya.github.io';res.removeHeader('X-Frame-Options');res.set('Content-Security-Policy',res.get('Content-Security-Policy').replace("frame-ancestors 'none'",`frame-ancestors ${ancestors}`))}
  next()})
app.use(express.json({limit:'12mb'}))

const allowedOrigins=new Set([config.appOrigin])
const publicMessageOrigins=new Set([config.appOrigin,...config.publicMessageOrigins])
app.use('/api/public/messages',(req,res,next)=>{const origin=req.get('origin');if(origin&&!publicMessageOrigins.has(origin))return res.status(403).json({error:'Origin is not allowed.'});if(origin)res.set({'Access-Control-Allow-Origin':origin,Vary:'Origin','Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'POST, OPTIONS'});if(req.method==='OPTIONS')return res.status(204).end();next()})
app.use('/api/berunda',(req,res,next)=>{const origin=req.get('origin');if(origin&&!publicMessageOrigins.has(origin))return res.status(403).json({error:'Origin is not allowed.'});if(origin)res.set({'Access-Control-Allow-Origin':origin,Vary:'Origin','Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'GET, POST, OPTIONS'});if(req.method==='OPTIONS')return res.status(204).end();next()})
app.use('/api',(req,res,next)=>{if(req.path==='/public/messages'||req.path.startsWith('/berunda/')||['GET','HEAD','OPTIONS'].includes(req.method))return next();const origin=req.get('origin');if(origin&&!allowedOrigins.has(origin))return res.status(403).json({error:'Origin is not allowed.'});next()})

const attempts=new Map()
const rateLimit=(bucket,max,windowMs)=>(req,res,next)=>{const key=`${bucket}:${req.ip}`;const now=Date.now();const entry=attempts.get(key);if(!entry||entry.until<now){attempts.set(key,{count:1,until:now+windowMs});return next()}if(entry.count>=max)return res.status(429).json({error:'Too many attempts. Please try again later.'});entry.count+=1;next()}
const cookies=req=>Object.fromEntries((req.headers.cookie||'').split(';').map(value=>value.trim().split(/=(.*)/s)).filter(parts=>parts[0]).map(([key,value])=>[decodeURIComponent(key),decodeURIComponent(value||'')]))
const clean=(value,max=255)=>typeof value==='string'?value.trim().slice(0,max):''
const email=value=>clean(value,254).toLowerCase()
const safeJson=value=>{try{return typeof value==='string'?JSON.parse(value):value}catch{return null}}
const safeUrl=value=>{const text=clean(value,1000);if(!text)return null;try{const url=new URL(text);return ['http:','https:'].includes(url.protocol)?url.href:null}catch{return null}}
const rolesFor=async(db,userId)=>(await db.query('SELECT role FROM user_roles WHERE user_id=?',[userId])).map(row=>row.role)
const publicUser=(row,roles,karma=0)=>({id:row.id,email:row.email,displayName:row.display_name,displayNameKn:row.display_name_kn,preferredLocale:row.preferred_locale,profession:row.profession,professionDetails:row.profession_details,affiliationType:row.affiliation_type,institutionName:row.institution_name,institutionUrl:row.institution_url,publicBio:row.public_bio,accountStatus:row.account_status,verifiedBadge:Boolean(row.verified_badge),roles,canExport:row.account_status==='approved'&&roles.some(role=>['exporter','administrator'].includes(role)),karma:Number(karma||0)})
const audit=async(db,actor,action,entityType,entityId,metadata={})=>db.query('INSERT INTO audit_log (id,actor_user_id,action,entity_type,entity_id,metadata_json) VALUES (?,?,?,?,?,?)',[randomUUID(),actor||null,action,entityType,entityId||null,JSON.stringify(metadata)])
const notify=async(db,userId,kind,titleEn,titleKn,messageEn,messageKn,entityType=null,entityId=null)=>db.query('INSERT INTO community_notifications (id,user_id,kind,title_en,title_kn,message_en,message_kn,entity_type,entity_id) VALUES (?,?,?,?,?,?,?,?,?)',[randomUUID(),userId,kind,titleEn,titleKn,messageEn,messageKn,entityType,entityId])
const normalizeImportRows=rows=>Array.isArray(rows)?rows.slice(0,500).filter(row=>row&&typeof row==='object'&&!Array.isArray(row)).map(row=>Object.fromEntries(Object.entries(row).slice(0,80).map(([key,value])=>[clean(key,120),clean(value==null?'':String(value),4000)]).filter(([key])=>key))):[]

async function loadSession(req,res,next){
  const token=cookies(req).kha_session;if(!token)return next()
  const rows=await pool.query(`SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>UTC_TIMESTAMP(3) LIMIT 1`,[sha256(token)])
  if(!rows.length){res.clearCookie('kha_session',{path:'/'});return next()}
  req.user=rows[0];req.roles=await rolesFor(pool,rows[0].id);next()
}
app.use('/api',loadSession)
const requireUser=(req,res,next)=>req.user?next():res.status(401).json({error:'Sign in is required.'})
const requireApproved=(req,res,next)=>req.user?.account_status==='approved'?next():res.status(403).json({error:'Sanchaya approval is required before contributing.'})
const requireRole=(...roles)=>(req,res,next)=>roles.some(role=>req.roles?.includes(role))?next():res.status(403).json({error:'This action requires an appointed role.'})
const datasetIssues=value=>validateAtlas(value).filter(issue=>issue.severity==='error')

app.get('/api/health',async(req,res)=>{await pool.query('SELECT 1');res.json({ok:true,service:'Karnataka Historical Atlas community API'})})
app.post('/api/public/messages',rateLimit('public-message',10,60*60*1000),async(req,res)=>{
  const body=req.body||{};if(clean(body.website,200))return res.status(400).json({error:'Message could not be accepted.'})
  const senderEmail=email(body.email),subject=clean(body.subject,255),message=clean(body.message,10000),category=['question','correction','source','technical','collaboration','other'].includes(body.category)?body.category:'other'
  if(senderEmail&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail))return res.status(400).json({error:'Enter a valid email address or leave it blank.'})
  if(!subject||message.length<10||body.consent!==true)return res.status(400).json({error:'A subject, message of at least 10 characters and consent are required.'})
  const id=randomUUID(),referenceCode=`KHA-${new Date().getUTCFullYear()}-${id.slice(0,8).toUpperCase()}`,sourceDeployment=body.sourceDeployment==='github-pages'?'github-pages':'live'
  await transaction(async db=>{await db.query(`INSERT INTO portal_messages (id,reference_code,user_id,sender_name,sender_email,category,subject,message,locale,source_deployment,page_url,record_id) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,[id,referenceCode,req.user?.id||null,clean(body.name,160)||req.user?.display_name||null,senderEmail||req.user?.email||null,category,subject,message,body.locale==='en'?'en':'kn',sourceDeployment,safeUrl(body.pageUrl),clean(body.recordId,191)||null]);await audit(db,req.user?.id||null,'portal-message.created','portal-message',id,{referenceCode,category,sourceDeployment})})
  sendPortalNotifications(`Karnataka Historical Atlas\n${referenceCode} · ${category}\n${subject}\n${config.appOrigin}/#admin`,pool,config).catch(error=>console.error(error.message))
  res.status(201).json({ok:true,referenceCode})
})
// Berunda, the portal's question-answering guide. Settings (off / records only / AI) live in portal_settings and are
// cached briefly; the search index is rebuilt only when a newer dataset revision is published.
let berundaIndex=null,berundaSettings=null
const berundaUsage={day:'',ai:0,retrieval:0,fallback:0}
const countBerunda=kind=>{const today=new Date().toISOString().slice(0,10);if(berundaUsage.day!==today)Object.assign(berundaUsage,{day:today,ai:0,retrieval:0,fallback:0});berundaUsage[kind]+=1}
const berundaKeyConfigured=()=>Boolean(config.berunda.apiKey)
async function berundaSettingsNow(){
  if(berundaSettings&&Date.now()-berundaSettings.at<30000)return berundaSettings.value
  berundaSettings={value:await loadBerundaSettings(pool),at:Date.now()}
  return berundaSettings.value
}
const berundaAiLimit=createLimiter(()=>({perVisitor:berundaSettings?.value.perVisitor??12,daily:berundaSettings?.value.dailyLimit??300}))
const berundaSearchLimit=createLimiter({perVisitor:60,daily:Infinity})
async function berundaIndexFor(){
  const rows=await pool.query('SELECT revision FROM dataset_snapshots ORDER BY revision DESC LIMIT 1')
  if(!rows.length)return null
  const revision=Number(rows[0].revision)
  if(berundaIndex?.revision===revision)return berundaIndex.index
  const latest=await latestDataset(pool)
  if(!latest)return null
  berundaIndex={revision,index:buildIndex(publicDataset(latest.dataset))}
  return berundaIndex.index
}
// Account, review and admin data changes constantly and is per-user: never let a browser or CDN reuse an old answer.
app.use(['/api/administration','/api/auth','/api/reviews','/api/contributions','/api/notifications','/api/certificates','/api/collaboration-proposals','/api/research-imports'],(req,res,next)=>{res.set('Cache-Control','no-store');next()})
app.get('/api/berunda/status',async(req,res)=>{const settings=await berundaSettingsNow();const mode=effectiveBerundaMode(settings,berundaKeyConfigured());res.set('Cache-Control','public, max-age=60').json({enabled:mode!=='off',mode})})
app.post('/api/berunda/ask',async(req,res)=>{
  res.set('Cache-Control','no-store')
  const settings=await berundaSettingsNow()
  const mode=effectiveBerundaMode(settings,berundaKeyConfigured())
  if(mode==='off')return res.status(503).json({error:'Berunda is resting right now.',code:'disabled'})
  const input=validateAsk(req.body)
  const index=await berundaIndexFor()
  if(!index)return res.status(503).json({error:'The atlas dataset is not available yet.',code:'no-dataset'})
  const fromRecords=notice=>{countBerunda(notice?'fallback':'retrieval');return res.json({...retrievalAnswer({question:input.question,locale:input.locale,index}),...(notice?{notice}:{})})}
  if(mode==='retrieval'){
    if(!berundaSearchLimit(req.ip).ok)return res.status(429).json({error:'Please wait a few minutes before asking more questions.',code:'visitor'})
    return fromRecords()
  }
  const verdict=berundaAiLimit(req.ip)
  if(verdict.reason==='visitor')return res.status(429).json({error:'Please wait a few minutes before asking more questions.',code:'visitor'})
  if(verdict.reason==='daily')return fromRecords('daily')
  try{countBerunda('ai');res.json(await runBerunda({...input,index,apiKey:config.berunda.apiKey,model:config.berunda.model}))}
  catch(error){console.error('berunda:',error.message);fromRecords('model')}
})
app.get('/api/administration/berunda',requireUser,requireApproved,requireRole('administrator'),async(req,res)=>{
  berundaSettings=null
  const settings=await berundaSettingsNow()
  res.json({settings,keyConfigured:berundaKeyConfigured(),model:config.berunda.model,effectiveMode:effectiveBerundaMode(settings,berundaKeyConfigured()),usageToday:{...berundaUsage}})
})
app.put('/api/administration/berunda',requireUser,requireApproved,requireRole('administrator'),async(req,res)=>{
  const settings=await saveBerundaSettings(pool,req.body,req.user.id)
  berundaSettings={value:settings,at:Date.now()}
  await audit(pool,req.user.id,'berunda.settings-updated','settings','berunda',settings)
  res.json({settings,keyConfigured:berundaKeyConfigured(),model:config.berunda.model,effectiveMode:effectiveBerundaMode(settings,berundaKeyConfigured()),usageToday:{...berundaUsage}})
})
app.get('/api/dataset',rateLimit('public-dataset',180,60*60*1000),async(req,res)=>{
  const latest=await latestDataset(pool)
  if(!latest)return res.status(503).set('Cache-Control','no-store').json({error:'The MariaDB atlas dataset has not been initialized.'})
  const publicPayload=publicDataset(latest.dataset)
  publicPayload.meta={...publicPayload.meta,attribution:PUBLIC_DATA_ATTRIBUTION}
  const payloadSha256=sha256(JSON.stringify(publicPayload))
  if(req.get('if-none-match')===`"${payloadSha256}"`)return res.status(304).end()
  const attribution={...PUBLIC_DATA_ATTRIBUTION,payloadSha256}
  const dataset={...publicPayload,meta:{...publicPayload.meta,attribution}}
  res.set({'Cache-Control':'no-cache',ETag:`"${payloadSha256}"`,'X-Karnata-Payload-SHA256':payloadSha256}).json({...latest,payloadSha256,attribution,dataset})
})

app.post('/api/auth/register',rateLimit('register',8,60*60*1000),async(req,res)=>{
  const body=req.body||{};const userEmail=email(body.email);const displayName=clean(body.displayName,160);const profession=clean(body.profession,80)||'other'
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userEmail)||!displayName)return res.status(400).json({error:'A valid email and name are required.'})
  if(typeof body.password!=='string'||body.password.length<12||body.password.length>200)return res.status(400).json({error:'Password must contain 12–200 characters.'})
  if(body.acceptTerms!==true||body.acceptPrivacy!==true)return res.status(400).json({error:'Terms and privacy consent are required.'})
  const passwordHash=await hashPassword(body.password);const id=randomUUID();const now=new Date()
  try{await transaction(async db=>{await db.query(`INSERT INTO users (id,email,password_hash,display_name,display_name_kn,preferred_locale,profession,profession_details,affiliation_type,institution_name,institution_url,public_bio,terms_accepted_at,privacy_accepted_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,[id,userEmail,passwordHash,displayName,clean(body.displayNameKn,160)||null,body.preferredLocale==='en'?'en':'kn',profession,clean(body.professionDetails)||null,['school','college','university','research-institute','museum','government','nonprofit','other'].includes(body.affiliationType)?body.affiliationType:'none',clean(body.institutionName)||null,clean(body.institutionUrl,500)||null,clean(body.publicBio,2000)||null,now,now]);await db.query(`INSERT INTO user_roles (user_id,role) VALUES (?,'contributor')`,[id]);await audit(db,id,'account.registered','user',id,{profession,affiliationType:body.affiliationType||'none'})})}
  catch(error){if(error.code==='ER_DUP_ENTRY')return res.status(409).json({error:'An account already exists for this email.'});throw error}
  res.status(201).json({ok:true,status:'pending',message:'Account submitted for Sanchaya approval.'})
})

app.post('/api/auth/forgot-password',rateLimit('forgot-password',5,60*60*1000),async(req,res)=>{
  if(config.env==='production'&&!emailDeliveryConfigured(config))return res.status(503).json({error:'Password recovery is temporarily unavailable. Please contact Sanchaya.'})
  const userEmail=email(req.body?.email);const rows=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userEmail)?await pool.query('SELECT id,email,preferred_locale FROM users WHERE email=? LIMIT 1',[userEmail]):[]
  let previewUrl
  if(rows.length){const user=rows[0],token=randomToken(32),tokenHash=sha256(token),expires=new Date(Date.now()+config.passwordResetMinutes*60000);const resetUrl=`${config.appOrigin}/?resetToken=${encodeURIComponent(token)}#contribute`
    await transaction(async db=>{await db.query('DELETE FROM password_reset_tokens WHERE user_id=? AND used_at IS NULL',[user.id]);await db.query('INSERT INTO password_reset_tokens (token_hash,user_id,expires_at) VALUES (?,?,?)',[tokenHash,user.id,expires]);await audit(db,user.id,'account.password-reset-requested','user',user.id,{expiresAt:expires.toISOString()})})
    try{const result=await sendPasswordResetEmail({to:user.email,url:resetUrl,locale:user.preferred_locale,config});previewUrl=result.previewUrl}catch(error){await pool.query('DELETE FROM password_reset_tokens WHERE token_hash=?',[tokenHash]);throw error}
  }
  res.json({ok:true,message:'If the email belongs to an account, a password-reset link has been sent.',...(config.env!=='production'&&previewUrl?{previewUrl}:{})})
})

app.post('/api/auth/reset-password',rateLimit('reset-password',8,60*60*1000),async(req,res)=>{
  const token=clean(req.body?.token,500);if(!token)return res.status(400).json({error:'Password-reset link is invalid or expired.'})
  if(typeof req.body?.password!=='string'||req.body.password.length<12||req.body.password.length>200)return res.status(400).json({error:'Password must contain 12–200 characters.'})
  const passwordHash=await hashPassword(req.body.password),tokenHash=sha256(token)
  const changed=await transaction(async db=>{const rows=await db.query('SELECT user_id FROM password_reset_tokens WHERE token_hash=? AND used_at IS NULL AND expires_at>UTC_TIMESTAMP(3) LIMIT 1 FOR UPDATE',[tokenHash]);if(!rows.length)return false;const userId=rows[0].user_id;await db.query('UPDATE users SET password_hash=? WHERE id=?',[passwordHash,userId]);await db.query('UPDATE password_reset_tokens SET used_at=UTC_TIMESTAMP(3) WHERE token_hash=?',[tokenHash]);await db.query('DELETE FROM sessions WHERE user_id=?',[userId]);await audit(db,userId,'account.password-reset','user',userId,{});return true})
  if(!changed)return res.status(400).json({error:'Password-reset link is invalid or expired.'})
  res.json({ok:true,message:'Password updated. Sign in with the new password.'})
})

app.post('/api/auth/login',rateLimit('login',12,15*60*1000),async(req,res)=>{
  const rows=await pool.query('SELECT * FROM users WHERE email=? LIMIT 1',[email(req.body?.email)]);const user=rows[0]
  if(!user||!await verifyPassword(req.body?.password||'',user.password_hash))return res.status(401).json({error:'Email or password is incorrect.'})
  if(['rejected','suspended'].includes(user.account_status))return res.status(403).json({error:'This account is not available.'})
  const token=randomToken();const expires=new Date(Date.now()+config.sessionDays*86400000)
  await pool.query('INSERT INTO sessions (token_hash,user_id,expires_at,ip_hash,user_agent_hash) VALUES (?,?,?,?,?)',[sha256(token),user.id,expires,sha256(req.ip||''),sha256(req.get('user-agent')||'')])
  res.cookie('kha_session',token,{httpOnly:true,secure:config.env==='production',sameSite:'lax',path:'/',maxAge:config.sessionDays*86400000})
  const roles=await rolesFor(pool,user.id);res.json({user:publicUser(user,roles)})
})
app.post('/api/auth/logout',requireUser,async(req,res)=>{const token=cookies(req).kha_session;if(token)await pool.query('DELETE FROM sessions WHERE token_hash=?',[sha256(token)]);res.clearCookie('kha_session',{path:'/'});res.json({ok:true})})
// A signed-out visitor is a normal state: answer 200 with no user so browsers do not log a red 401 on every page load.
app.get('/api/auth/me',async(req,res)=>{if(!req.user)return res.json({user:null});const rows=await pool.query('SELECT COALESCE(SUM(points),0) karma FROM karma_ledger WHERE user_id=?',[req.user.id]);res.json({user:publicUser(req.user,req.roles,rows[0]?.karma)})})
app.put('/api/auth/profile',requireUser,async(req,res)=>{
  const body=req.body||{}
  const displayName=clean(body.displayName,160),displayNameKn=clean(body.displayNameKn,160)||null,profession=clean(body.profession,80)
  const affiliationType=['none','school','college','university','research-institute','museum','government','nonprofit','other'].includes(body.affiliationType)?body.affiliationType:'none'
  if(!displayName||!profession)return res.status(400).json({error:'Name and profession are required.'})
  await pool.query('UPDATE users SET display_name=?,display_name_kn=?,preferred_locale=?,profession=?,profession_details=?,affiliation_type=?,institution_name=?,institution_url=?,public_bio=? WHERE id=?',[displayName,displayNameKn,body.preferredLocale==='en'?'en':'kn',profession,clean(body.professionDetails,255)||null,affiliationType,clean(body.institutionName,255)||null,clean(body.institutionUrl,500)||null,clean(body.publicBio,2000)||null,req.user.id])
  await audit(pool,req.user.id,'account.profile-updated','user',req.user.id,{profession,affiliationType})
  const rows=await pool.query('SELECT COALESCE(SUM(points),0) karma FROM karma_ledger WHERE user_id=?',[req.user.id]);const userRows=await pool.query('SELECT * FROM users WHERE id=? LIMIT 1',[req.user.id])
  res.json({ok:true,user:publicUser(userRows[0],req.roles,rows[0]?.karma)})
})

app.get('/api/administration/dataset',requireUser,requireApproved,requireRole('administrator'),async(req,res)=>{
  const current=await latestDataset(pool)
  if(current)return res.json(current)
  const dataset=repositoryDataset();const saved=await insertDatasetRevision(pool,dataset,{revision:1,updatedBy:req.user.id})
  await audit(pool,req.user.id,'dataset.snapshot-seeded','dataset',saved.id,{revision:1,contentSha256:saved.contentSha256})
  res.json({revision:1,schemaVersion:dataset.meta.schemaVersion,contentSha256:saved.contentSha256,dataset,updatedBy:req.user.id,updatedAt:new Date().toISOString()})
})

app.put('/api/administration/dataset',requireUser,requireApproved,requireRole('administrator'),async(req,res)=>{
  const dataset=req.body?.dataset;const baseRevision=Number(req.body?.baseRevision||0);if(!dataset||typeof dataset!=='object'||Array.isArray(dataset))return res.status(400).json({error:'A complete atlas dataset object is required.'})
  const issues=datasetIssues(dataset);if(issues.length)return res.status(422).json({error:`Dataset has ${issues.length} validation error(s).`,issues})
  const result=await transaction(async db=>{
    const latest=await latestDataset(db,{lock:true});const currentRevision=Number(latest?.revision||0);if(currentRevision!==baseRevision)throw Object.assign(new Error(`Dataset changed on the server. Reload revision ${currentRevision} before saving.`),{status:409})
    const saved=await insertDatasetRevision(db,dataset,{revision:currentRevision+1,updatedBy:req.user.id});await audit(db,req.user.id,'dataset.snapshot-created','dataset',saved.id,{revision:saved.revision,contentSha256:saved.contentSha256});return saved
  })
  res.status(201).json({ok:true,...result})
})

app.get('/api/administration/release-readiness',requireUser,requireApproved,requireRole('administrator'),async(req,res)=>{
  const requiredMigrations=['011_v029_community_operations.sql','012_password_reset.sql','013_portal_messages.sql','014_message_notification_settings.sql','015_portal_settings.sql']
  const [accounts,contributions,verifications,reviewers,contributors,latest,published,migrations,evidence]=await Promise.all([
    pool.query("SELECT COUNT(*) total FROM users WHERE account_status='pending'"),
    pool.query("SELECT COUNT(*) total FROM contributions WHERE status='submitted'"),
    pool.query("SELECT COUNT(*) total FROM verification_requests WHERE status='pending'"),
    pool.query("SELECT COUNT(DISTINCT ur.user_id) total FROM user_roles ur JOIN users u ON u.id=ur.user_id WHERE ur.role='reviewer' AND u.account_status='approved'"),
    pool.query("SELECT COUNT(DISTINCT ur.user_id) total FROM user_roles ur JOIN users u ON u.id=ur.user_id WHERE ur.role='contributor' AND u.account_status='approved' AND NOT EXISTS (SELECT 1 FROM user_roles reviewer_role WHERE reviewer_role.user_id=ur.user_id AND reviewer_role.role='reviewer')"),
    pool.query('SELECT revision,created_at FROM dataset_snapshots ORDER BY revision DESC LIMIT 1'),
    pool.query('SELECT contribution_count,published_at FROM published_snapshots ORDER BY published_at DESC LIMIT 1'),
    pool.query(`SELECT version FROM schema_migrations WHERE version IN (${requiredMigrations.map(()=>'?').join(',')})`,requiredMigrations),
    pool.query("SELECT COUNT(*) assigned,SUM(status='awaiting-review') awaiting_review,SUM(assignee IS NOT NULL AND assignee<>'' AND reviewer IS NOT NULL AND reviewer<>'' AND assignee<>reviewer) independently_assigned FROM evidence_assignments")
  ])
  const appliedMigrations=new Set(migrations.map(row=>row.version)),communityOperationsReady=appliedMigrations.has(requiredMigrations[0])
  const [campaigns,campaignMembers,imports]=communityOperationsReady?await Promise.all([
    pool.query("SELECT COUNT(*) total FROM research_campaigns WHERE status='active'"),
    pool.query("SELECT COUNT(DISTINCT m.user_id) total FROM research_campaign_members m JOIN research_campaigns c ON c.id=m.campaign_id WHERE c.status='active'"),
    pool.query("SELECT COUNT(*) total FROM research_import_batches WHERE status IN ('submitted','changes-requested')")
  ]):[[{total:0}],[{total:0}],[{total:0}]]
  const revision=Number(latest[0]?.revision||0),reviewerCount=Number(reviewers[0]?.total||0),contributorCount=Number(contributors[0]?.total||0),activeCampaigns=Number(campaigns[0]?.total||0),members=Number(campaignMembers[0]?.total||0),assigned=Number(evidence[0]?.assigned||0),independent=Number(evidence[0]?.independently_assigned||0)
  const checks=[
    {id:'migrations',ready:requiredMigrations.every(version=>appliedMigrations.has(version)),detail:`${requiredMigrations.filter(version=>appliedMigrations.has(version)).length}/${requiredMigrations.length}`},
    {id:'mail',ready:emailDeliveryConfigured(config),detail:emailDeliveryConfigured(config)?'configured':'missing'},
    {id:'reviewers',ready:reviewerCount>=2,detail:String(reviewerCount)},
    {id:'contributors',ready:contributorCount>=3,detail:String(contributorCount)},
    {id:'campaign',ready:activeCampaigns>0&&members>=3,detail:`${activeCampaigns}/${members}`},
    {id:'assignments',ready:assigned>0&&independent>0,detail:`${independent}/${assigned}`},
    {id:'dataset',ready:revision>0,detail:String(revision)}
  ]
  res.json({community:{pendingAccounts:Number(accounts[0]?.total||0),submittedContributions:Number(contributions[0]?.total||0),pendingVerifications:Number(verifications[0]?.total||0),appointedReviewers:reviewerCount,approvedContributors:contributorCount},dataset:{revision,updatedAt:latest[0]?.created_at||null},published:{contributionCount:Number(published[0]?.contribution_count||0),publishedAt:published[0]?.published_at||null},operations:{activeCampaigns,campaignMembers:members,pendingImports:Number(imports[0]?.total||0),evidenceAssignments:assigned,awaitingEvidenceReview:Number(evidence[0]?.awaiting_review||0),independentAssignments:independent},pilot:{version:'0.30',ready:checks.every(check=>check.ready),passed:checks.filter(check=>check.ready).length,total:checks.length,checks,manualChecks:['backup-restore','signup-recovery','approved-static-release']}})
})

app.get('/api/evidence/assignments',requireUser,requireApproved,async(req,res)=>{
  const [rows,historyRows,citationRows]=await Promise.all([
    pool.query('SELECT task_id,status,assignee,reviewer,due_date,review_note,updated_by,updated_at FROM evidence_assignments ORDER BY updated_at DESC'),
    pool.query('SELECT task_id,status,assignee,reviewer,due_date,review_note,updated_by,created_at FROM evidence_assignment_history ORDER BY created_at DESC LIMIT 500'),
    pool.query('SELECT c.id,c.task_id,c.url,c.title,c.locator,c.created_at,u.display_name added_by_name FROM evidence_task_citations c JOIN users u ON u.id=c.added_by ORDER BY c.created_at ASC')
  ])
  const historyByTask=historyRows.reduce((groups,row)=>{const list=groups.get(row.task_id)||[];list.push({status:row.status,assignee:row.assignee||'',reviewer:row.reviewer||'',due:row.due_date?String(row.due_date).slice(0,10):'',reviewNote:row.review_note||'',updatedBy:row.updated_by,updatedAt:row.created_at});groups.set(row.task_id,list);return groups},new Map())
  const citationsByTask=citationRows.reduce((groups,row)=>{const list=groups.get(row.task_id)||[];list.push({id:row.id,url:row.url,title:row.title||'',locator:row.locator||'',addedBy:row.added_by_name,addedAt:row.created_at});groups.set(row.task_id,list);return groups},new Map())
  const taskIds=new Set([...rows.map(row=>row.task_id),...citationsByTask.keys()])
  res.json({assignments:[...taskIds].map(taskId=>{const row=rows.find(item=>item.task_id===taskId);return {taskId,status:row?.status||'todo',assignee:row?.assignee||'',reviewer:row?.reviewer||'',due:row?.due_date?String(row.due_date).slice(0,10):'',reviewNote:row?.review_note||'',history:historyByTask.get(taskId)||[],citations:citationsByTask.get(taskId)||[],updatedBy:row?.updated_by||null,updatedAt:row?.updated_at||null}})})
})

app.post('/api/evidence/assignments/:taskId/citations',requireUser,requireApproved,async(req,res)=>{
  const taskId=clean(req.params.taskId,240)
  if(!taskId||!/^[^/]+$/.test(taskId))return res.status(400).json({error:'A valid evidence task ID is required.'})
  const [citation]=normalizeCitationList([req.body||{}],1)
  if(!citation)return res.status(400).json({error:'A valid HTTP(S) citation URL is required.'})
  const id=randomUUID()
  await transaction(async db=>{await db.query(`INSERT INTO evidence_assignments (task_id,status,updated_by) VALUES (?,'todo',?) ON DUPLICATE KEY UPDATE task_id=VALUES(task_id)`,[taskId,req.user.id]);await db.query(`INSERT INTO evidence_task_citations (id,task_id,url,title,locator,added_by) VALUES (?,?,?,?,?,?)`,[id,taskId,citation.url,citation.title||null,citation.locator||null,req.user.id]);await audit(db,req.user.id,'evidence-citation.added','evidence-task',taskId,{citationId:id,url:citation.url})})
  res.status(201).json({ok:true,citation:{id,url:citation.url,title:citation.title||'',locator:citation.locator||'',addedBy:req.user.display_name,addedAt:new Date().toISOString()}})
})

app.put('/api/evidence/assignments/:taskId',requireUser,requireApproved,async(req,res)=>{
  const taskId=clean(req.params.taskId,240);const status=req.body?.status;const assignee=clean(req.body?.assignee,255)||null;const reviewer=clean(req.body?.reviewer,255)||null;const due=clean(req.body?.due,10)||null;const reviewNote=clean(req.body?.reviewNote,10000)||null
  if(!taskId||!/^[^/]+$/.test(taskId))return res.status(400).json({error:'A valid evidence task ID is required.'})
  if(!['todo','in-progress','awaiting-review','blocked','complete'].includes(status))return res.status(400).json({error:'Evidence task status is invalid.'})
  if(due&&!/^\d{4}-\d{2}-\d{2}$/.test(due))return res.status(400).json({error:'Due date must use YYYY-MM-DD.'})
  if(status==='complete'&&!reviewer)return res.status(400).json({error:'A named independent reviewer is required before a task can be marked complete.'})
  if(status==='complete'&&assignee&&reviewer&&assignee.toLowerCase()===reviewer.toLowerCase())return res.status(400).json({error:'The assignee and independent reviewer must be different.'})
  if(['awaiting-review','complete'].includes(status)){const [{total}={total:0}]=await pool.query('SELECT COUNT(*) total FROM evidence_task_citations WHERE task_id=?',[taskId]);if(!Number(total))return res.status(422).json({error:'At least one source citation must be attached before this task can move to review or completion.'})}
  await transaction(async db=>{await db.query(`INSERT INTO evidence_assignments (task_id,status,assignee,reviewer,due_date,review_note,updated_by) VALUES (?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE status=VALUES(status),assignee=VALUES(assignee),reviewer=VALUES(reviewer),due_date=VALUES(due_date),review_note=VALUES(review_note),updated_by=VALUES(updated_by),updated_at=CURRENT_TIMESTAMP(3)`,[taskId,status,assignee,reviewer,due,reviewNote,req.user.id]);await db.query(`INSERT INTO evidence_assignment_history (id,task_id,status,assignee,reviewer,due_date,review_note,updated_by) VALUES (?,?,?,?,?,?,?,?)`,[randomUUID(),taskId,status,assignee,reviewer,due,reviewNote,req.user.id]);await audit(db,req.user.id,'evidence-assignment.updated','evidence-task',taskId,{status,assignee,reviewer,due,hasReviewNote:Boolean(reviewNote)})})
  res.json({ok:true,taskId,status,assignee:assignee||'',reviewer:reviewer||'',due:due||'',reviewNote:reviewNote||''})
})

const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:5*1024*1024,files:1,fields:5,parts:6},fileFilter:(req,file,callback)=>callback(null,['image/jpeg','image/png','application/pdf'].includes(file.mimetype))})
app.post('/api/verification-requests',requireUser,upload.single('institutionId'),async(req,res)=>{
  if(!req.file)return res.status(400).json({error:'A JPEG, PNG or PDF institution ID is required.'})
  if(!config.documentEncryptionKey)return res.status(503).json({error:'Private document storage is not configured.'})
  const institutionName=clean(req.body.institutionName,255);if(!institutionName)return res.status(400).json({error:'Institution name is required.'})
  const existing=await pool.query(`SELECT id FROM verification_requests WHERE user_id=? AND status='pending' LIMIT 1`,[req.user.id]);if(existing.length)return res.status(409).json({error:'A verification request is already pending.'})
  await mkdir(config.uploadDir,{recursive:true,mode:0o700});const id=randomUUID();const storageKey=`${id}.enc`;await writeFile(path.join(config.uploadDir,storageKey),encryptDocument(req.file.buffer,config.documentEncryptionKey),{mode:0o600})
  await pool.query(`INSERT INTO verification_requests (id,user_id,institution_name,institutional_identifier,document_storage_key,document_mime,document_sha256,document_size) VALUES (?,?,?,?,?,?,?,?)`,[id,req.user.id,institutionName,clean(req.body.institutionalIdentifier,120)||null,storageKey,req.file.mimetype,sha256(req.file.buffer),req.file.size]);await audit(pool,req.user.id,'verification.requested','verification-request',id,{institutionName});res.status(201).json({ok:true,id,status:'pending'})
})
app.get('/api/verification-requests/mine',requireUser,async(req,res)=>{const rows=await pool.query('SELECT id,institution_name,status,review_note,reviewed_at,created_at FROM verification_requests WHERE user_id=? ORDER BY created_at DESC',[req.user.id]);res.json({requests:rows})})

// Oral testimony (village games, customs) has no URL. It is accepted only for contributions, only with the informant's consent, and carries who collected it, where and when.
const isOralCitation=item=>item?.sourceType==='oral-testimony'&&item.consent===true
const normalizeCitationList=(list,max=20,allowOral=false)=>Array.isArray(list)?list.filter(item=>item&&((typeof item.url==='string'&&/^https?:\/\//i.test(item.url))||(allowOral&&isOralCitation(item)))).slice(0,max).map(item=>({url:typeof item.url==='string'&&/^https?:\/\//i.test(item.url)?clean(item.url,1000):'',title:clean(item.title,255),locator:clean(item.locator,500),sourceType:clean(item.sourceType,80)||'unspecified',supportNote:clean(item.supportNote,2000),...(allowOral&&isOralCitation(item)?{consent:true,mayNameInformant:item.mayNameInformant===true,village:clean(item.village,255),collectedOn:clean(item.collectedOn,10),collector:clean(item.collector,255),informantAge:Number.isInteger(Number(item.informantAge))&&Number(item.informantAge)>=3&&Number(item.informantAge)<=120?Number(item.informantAge):null,guardianConsent:item.guardianConsent===true}:{})})):[]
const contributionPrefix={event:'event',polity:'polity',person:'person',peopleCandidate:'person-candidate',martyrCandidate:'martyr-candidate',reign:'reign',place:'place',work:'work',inscription:'inscription',culturalHeritage:'culture',territorialExtent:'extent',heritageCandidate:'heritage-candidate',periodical:'periodical',source:'src',species:'species'}
const normalizeContribution=body=>{const action=['create','update','correction','citation','translation'].includes(body.action)?body.action:'update',recordType=clean(body.recordType,80),parsed=safeJson(body.proposedRecord),record=parsed&&typeof parsed==='object'&&!Array.isArray(parsed)?{...parsed}:parsed;if(action==='create'&&record&&!record.id)record.id=`${contributionPrefix[recordType]||'record'}-${randomUUID().slice(0,12)}`;const citations=normalizeCitationList(body.citations,20,true);return {action,recordType,targetRecordId:clean(body.targetRecordId,160)||null,campaignId:clean(body.campaignId,36)||null,title:clean(body.title,255),rationale:clean(body.rationale,10000),record,citations}}
const discoveryDatasets=new Set(['history','inscriptions','sources','failures'])
const discoveryStatuses=new Set(['needs-review','in-progress','reviewed','rejected'])
const discoveryRow=row=>({id:row.record_id,provider:row.provider,dataset:row.dataset_name,kind:row.record_kind,scope:row.scope_name,title:row.title,url:row.source_url||'',source:safeJson(row.source_payload_json)||{},editorial:safeJson(row.editorial_payload_json)||{},reviewStatus:row.review_status,reviewedBy:row.reviewed_by||null,reviewedAt:row.reviewed_at||null,managedBy:row.managed_by,sourceUpdatedAt:row.source_updated_at||null,updatedAt:row.updated_at})

app.get('/api/administration/discovery',requireUser,requireApproved,requireRole('administrator'),async(req,res)=>{
  const dataset=discoveryDatasets.has(req.query.dataset)?req.query.dataset:null,status=discoveryStatuses.has(req.query.status)?req.query.status:null,query=clean(req.query.query,240),page=Math.max(1,Number.parseInt(req.query.page,10)||1),limit=Math.min(100,Math.max(10,Number.parseInt(req.query.limit,10)||50)),where=[],params=[]
  if(dataset){where.push('dataset_name=?');params.push(dataset)}
  if(status){where.push('review_status=?');params.push(status)}
  if(query){where.push('(LOWER(title) LIKE ? OR LOWER(provider) LIKE ? OR LOWER(record_kind) LIKE ? OR LOWER(source_payload_json) LIKE ?)');const needle=`%${query.toLowerCase()}%`;params.push(needle,needle,needle,needle)}
  const clause=where.length?` WHERE ${where.join(' AND ')}`:''
  const [countRows,rows,statRows]=await Promise.all([
    pool.query(`SELECT COUNT(*) total FROM research_discovery_records${clause}`,params),
    pool.query(`SELECT record_id,provider,dataset_name,record_kind,scope_name,title,source_url,source_payload_json,editorial_payload_json,review_status,reviewed_by,reviewed_at,managed_by,source_updated_at,updated_at FROM research_discovery_records${clause} ORDER BY updated_at DESC,title ASC LIMIT ${limit} OFFSET ${(page-1)*limit}`,params),
    pool.query('SELECT dataset_name,review_status,COUNT(*) total FROM research_discovery_records GROUP BY dataset_name,review_status ORDER BY dataset_name,review_status'),
  ])
  res.json({records:rows.map(discoveryRow),page,limit,total:Number(countRows[0]?.total||0),stats:statRows.map(row=>({dataset:row.dataset_name,status:row.review_status,total:Number(row.total)}))})
})

app.post('/api/administration/discovery',requireUser,requireApproved,requireRole('administrator'),async(req,res)=>{
  const id=clean(req.body?.id,191),provider=clean(req.body?.provider,120)||'Administrator intake',dataset=discoveryDatasets.has(req.body?.dataset)?req.body.dataset:null,kind=clean(req.body?.kind,96),scope=clean(req.body?.scope,80)||'india',title=clean(req.body?.title,1000),url=clean(req.body?.url,2048),source=safeJson(req.body?.source)||{}
  if(!/^[a-z0-9]+(?::[a-z0-9-]+)+$/.test(id)||!dataset||!kind||!title)return res.status(400).json({error:'A namespaced stable ID, dataset, record kind and title are required.'})
  if(url&&!/^https?:\/\//i.test(url))return res.status(400).json({error:'Source URL must use HTTP or HTTPS.'})
  const payload={...source,id,provider,dataset,kind,scope,title,url,reviewStatus:'needs-review'},sourcePayload=JSON.stringify(payload)
  try{await pool.query(`INSERT INTO research_discovery_records (record_id,provider,dataset_name,record_kind,scope_name,title,source_url,source_hash,source_payload_json,review_status,managed_by,source_updated_at) VALUES (?,?,?,?,?,?,?,?,?,'needs-review','administrator',UTC_DATE())`,[id,provider,dataset,kind,scope,title,url||null,sha256(sourcePayload),sourcePayload])}
  catch(error){if(error.code==='ER_DUP_ENTRY')return res.status(409).json({error:'That discovery record ID already exists.'});throw error}
  await audit(pool,req.user.id,'research-discovery.created','research-discovery',id,{provider,dataset,kind})
  const row=(await pool.query('SELECT * FROM research_discovery_records WHERE record_id=? LIMIT 1',[id]))[0]
  res.status(201).json({ok:true,record:discoveryRow(row)})
})

app.put('/api/administration/discovery/:id',requireUser,requireApproved,requireRole('administrator'),async(req,res)=>{
  const id=clean(req.params.id,191),status=discoveryStatuses.has(req.body?.reviewStatus)?req.body.reviewStatus:null,citations=normalizeCitationList(req.body?.citations,50),reviewerNote=clean(req.body?.reviewerNote,10000),normalizedTitle=clean(req.body?.normalizedTitle,1000),canonicalTargetId=clean(req.body?.canonicalTargetId,191)
  if(!id||!status)return res.status(400).json({error:'A stable record ID and supported review status are required.'})
  if(status==='reviewed'&&(!citations.length||!reviewerNote))return res.status(422).json({error:'Reviewed discovery records require a reviewer note and at least one HTTP(S) citation.'})
  const editorial={normalizedTitle,canonicalTargetId,reviewerNote,citations}
  const result=await pool.query(`UPDATE research_discovery_records SET editorial_payload_json=?,review_status=?,reviewed_by=?,reviewed_at=IF(? IN ('reviewed','rejected'),UTC_TIMESTAMP(3),NULL) WHERE record_id=?`,[JSON.stringify(editorial),status,req.user.id,status,id])
  if(!result.affectedRows)return res.status(404).json({error:'Discovery record not found.'})
  await audit(pool,req.user.id,'research-discovery.reviewed','research-discovery',id,{status,canonicalTargetId,citationCount:citations.length})
  const row=(await pool.query('SELECT * FROM research_discovery_records WHERE record_id=? LIMIT 1',[id]))[0]
  res.json({ok:true,record:discoveryRow(row)})
})
const proposalIssues=value=>{const issues=[];if(!value.recordType||!value.title||!value.rationale||!value.record||typeof value.record!=='object'||Array.isArray(value.record))issues.push('Record type, title, rationale and a valid proposed record are required.');if(value.action==='create'&&!/^[a-z0-9]+(?:-[a-z0-9]+)+$/.test(value.record?.id||''))issues.push('New records require a stable lowercase hyphenated ID.');if(value.action!=='create'&&!value.targetRecordId)issues.push('Changes to an existing record require its stable target ID.');if(value.action==='create'&&!value.record?.name?.kn&&!value.record?.name?.en)issues.push('New records require a Kannada or English name.');if(value.record?.date&&(!Number.isFinite(value.record.date.from)||!['BCE','CE'].includes(value.record.date.era)||!['exact','year','circa','range','century','unknown'].includes(value.record.date.precision)))issues.push('Dates require a numeric from year, BCE/CE era and supported precision.');if(!value.citations.length)issues.push('At least one HTTP(S) citation is required before submission.');if(value.citations.some(item=>!item.title||!item.locator))issues.push('Every citation requires a title and item-level page, inscription or record locator.');if(value.citations.some(item=>item.sourceType==='oral-testimony'&&(!item.village||!/^\d{4}-\d{2}-\d{2}$/.test(item.collectedOn)||!item.collector)))issues.push('Oral testimony requires the village, the collection date (YYYY-MM-DD) and the collector, and the informant\'s consent.');if(value.citations.some(item=>item.sourceType==='oral-testimony'&&(item.informantAge===null||(item.informantAge<18&&!item.guardianConsent))))issues.push('Oral testimony requires the informant\'s age (3 to 120); a parent or guardian must also consent for anyone under 18.');issues.push(...translationProposalIssues(value));return issues}
app.post('/api/contributions',requireUser,requireApproved,async(req,res)=>{const value=normalizeContribution(req.body||{});if(!value.recordType||!value.title||!value.rationale||!value.record||typeof value.record!=='object')return res.status(400).json({error:'Record type, title, rationale and a valid proposed record are required.'});if(value.campaignId){const campaign=(await pool.query(`SELECT id FROM research_campaigns WHERE id=? AND status='active' LIMIT 1`,[value.campaignId]))[0];if(!campaign)return res.status(422).json({error:'The selected research campaign is not active.'})}const id=randomUUID();await pool.query(`INSERT INTO contributions (id,contributor_id,campaign_id,action,record_type,target_record_id,title,rationale,proposed_record_json,citations_json) VALUES (?,?,?,?,?,?,?,?,?,?)`,[id,req.user.id,value.campaignId,value.action,value.recordType,value.targetRecordId,value.title,value.rationale,JSON.stringify(value.record),JSON.stringify(value.citations)]);await audit(pool,req.user.id,'contribution.created','contribution',id,{recordType:value.recordType,targetRecordId:value.targetRecordId,proposedRecordId:value.record.id,campaignId:value.campaignId});res.status(201).json({ok:true,id,proposedRecordId:value.record.id,status:'draft'})})
app.get('/api/contributions/mine',requireUser,async(req,res)=>{const rows=await pool.query(`SELECT c.*,rc.title_en campaign_title_en,rc.title_kn campaign_title_kn,COALESCE((SELECT JSON_ARRAYAGG(JSON_OBJECT('decision',r.decision,'publicComment',r.public_comment,'createdAt',r.created_at)) FROM contribution_reviews r WHERE r.contribution_id=c.id),JSON_ARRAY()) reviews FROM contributions c LEFT JOIN research_campaigns rc ON rc.id=c.campaign_id WHERE c.contributor_id=? ORDER BY c.updated_at DESC`,[req.user.id]);res.json({contributions:rows.map(row=>({...row,proposed_record_json:safeJson(row.proposed_record_json),citations_json:safeJson(row.citations_json),reviews:safeJson(row.reviews)||[]}))})})
app.put('/api/contributions/:id',requireUser,requireApproved,async(req,res)=>{const current=(await pool.query('SELECT * FROM contributions WHERE id=? AND contributor_id=? LIMIT 1',[req.params.id,req.user.id]))[0];if(!current)return res.status(404).json({error:'Contribution not found.'});if(!['draft','changes-requested'].includes(current.status))return res.status(409).json({error:'Only drafts or change requests can be edited.'});const value=normalizeContribution(req.body||{});if(!value.recordType||!value.title||!value.rationale||!value.record)return res.status(400).json({error:'Complete contribution fields are required.'});if(value.campaignId){const campaign=(await pool.query(`SELECT id FROM research_campaigns WHERE id=? AND status='active' LIMIT 1`,[value.campaignId]))[0];if(!campaign)return res.status(422).json({error:'The selected research campaign is not active.'})}await pool.query(`UPDATE contributions SET campaign_id=?,action=?,record_type=?,target_record_id=?,title=?,rationale=?,proposed_record_json=?,citations_json=?,version=version+1,status='draft',decided_at=NULL WHERE id=?`,[value.campaignId,value.action,value.recordType,value.targetRecordId,value.title,value.rationale,JSON.stringify(value.record),JSON.stringify(value.citations),current.id]);await audit(pool,req.user.id,'contribution.revised','contribution',current.id,{version:Number(current.version)+1});res.json({ok:true,status:'draft'})})
app.post('/api/contributions/:id/submit',requireUser,requireApproved,async(req,res)=>{const current=(await pool.query(`SELECT * FROM contributions WHERE id=? AND contributor_id=? AND status='draft' LIMIT 1`,[req.params.id,req.user.id]))[0];if(!current)return res.status(409).json({error:'Only a draft can be submitted.'});const issues=proposalIssues({action:current.action,recordType:current.record_type,targetRecordId:current.target_record_id,title:current.title,rationale:current.rationale,record:safeJson(current.proposed_record_json),citations:safeJson(current.citations_json)||[]});if(issues.length)return res.status(422).json({error:issues.join(' '),issues});await pool.query(`UPDATE contributions SET status='submitted',submitted_at=UTC_TIMESTAMP(3) WHERE id=?`,[current.id]);await audit(pool,req.user.id,'contribution.submitted','contribution',req.params.id);res.json({ok:true,status:'submitted'})})

app.post('/api/collaboration-proposals',requireUser,requireApproved,async(req,res)=>{const entityKind=['organization','university','individual'].includes(req.body?.entityKind)?req.body.entityKind:null;const organizationName=clean(req.body?.organizationName,255),contactName=clean(req.body?.contactName,160),contactEmail=clean(req.body?.contactEmail,254),websiteUrl=clean(req.body?.websiteUrl,1000)||null,collaborationType=clean(req.body?.collaborationType,120),scopeEn=clean(req.body?.scopeEn,10000),scopeKn=clean(req.body?.scopeKn,10000);if(!entityKind||!organizationName||!contactName||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)||!collaborationType||!scopeEn||!scopeKn)return res.status(400).json({error:'Entity, contact, collaboration type and bilingual scope are required.'});if(websiteUrl&&!/^https:\/\//i.test(websiteUrl))return res.status(400).json({error:'Collaboration website must use HTTPS.'});const id=randomUUID();await pool.query(`INSERT INTO collaboration_proposals (id,proposer_user_id,entity_kind,organization_name,contact_name,contact_email,website_url,collaboration_type,scope_en,scope_kn) VALUES (?,?,?,?,?,?,?,?,?,?)`,[id,req.user.id,entityKind,organizationName,contactName,contactEmail,websiteUrl,collaborationType,scopeEn,scopeKn]);await audit(pool,req.user.id,'collaboration.submitted','collaboration-proposal',id,{entityKind,organizationName,collaborationType});res.status(201).json({ok:true,id,status:'submitted'})})
app.get('/api/notifications/mine',requireUser,async(req,res)=>{const rows=await pool.query('SELECT id,kind,title_en,title_kn,message_en,message_kn,entity_type,entity_id,read_at,created_at FROM community_notifications WHERE user_id=? ORDER BY created_at DESC LIMIT 100',[req.user.id]);res.json({notifications:rows,unread:rows.filter(row=>!row.read_at).length})})
app.post('/api/notifications/:id/read',requireUser,async(req,res)=>{const result=await pool.query('UPDATE community_notifications SET read_at=COALESCE(read_at,UTC_TIMESTAMP(3)) WHERE id=? AND user_id=?',[clean(req.params.id,36),req.user.id]);if(!result.affectedRows)return res.status(404).json({error:'Notification not found.'});res.json({ok:true})})

app.get('/api/campaigns',requireUser,requireApproved,async(req,res)=>{const rows=await pool.query(`SELECT c.*,EXISTS(SELECT 1 FROM research_campaign_members m WHERE m.campaign_id=c.id AND m.user_id=?) joined,(SELECT COUNT(*) FROM research_campaign_members m WHERE m.campaign_id=c.id) member_count FROM research_campaigns c WHERE c.status='active' OR c.created_by=? ORDER BY c.status='active' DESC,c.due_date IS NULL,c.due_date,c.created_at DESC`,[req.user.id,req.user.id]);res.json({campaigns:rows.map(row=>({...row,scope:safeJson(row.scope_json)||{}}))})})
app.post('/api/administration/campaigns',requireUser,requireApproved,requireRole('administrator'),async(req,res)=>{const body=req.body||{},titleEn=clean(body.titleEn,255),titleKn=clean(body.titleKn,255),slug=clean(body.slug,120).toLowerCase().replace(/[^a-z0-9-]+/g,'-').replace(/^-|-$/g,''),status=['draft','active'].includes(body.status)?body.status:'draft',scope=safeJson(body.scope)||{};if(!titleEn||!titleKn||!slug)return res.status(400).json({error:'Bilingual campaign titles and a slug are required.'});const id=randomUUID();try{await pool.query('INSERT INTO research_campaigns (id,slug,title_en,title_kn,description_en,description_kn,scope_json,status,due_date,created_by) VALUES (?,?,?,?,?,?,?,?,?,?)',[id,slug,titleEn,titleKn,clean(body.descriptionEn,10000),clean(body.descriptionKn,10000),JSON.stringify(scope),status,clean(body.dueDate,10)||null,req.user.id])}catch(error){if(error.code==='ER_DUP_ENTRY')return res.status(409).json({error:'That campaign slug already exists.'});throw error}await pool.query("INSERT INTO research_campaign_members (campaign_id,user_id,member_role) VALUES (?,?,'coordinator')",[id,req.user.id]);await audit(pool,req.user.id,'campaign.created','research-campaign',id,{slug,status,scope});res.status(201).json({ok:true,id,status})})
app.post('/api/campaigns/:id/join',requireUser,requireApproved,async(req,res)=>{const campaign=(await pool.query(`SELECT id,title_en,title_kn FROM research_campaigns WHERE id=? AND status='active' LIMIT 1`,[clean(req.params.id,36)]))[0];if(!campaign)return res.status(404).json({error:'Active campaign not found.'});await pool.query("INSERT INTO research_campaign_members (campaign_id,user_id,member_role) VALUES (?,?,'participant') ON DUPLICATE KEY UPDATE member_role=member_role",[campaign.id,req.user.id]);await notify(pool,req.user.id,'campaign','Campaign joined','ಅಭಿಯಾನಕ್ಕೆ ಸೇರಿದ್ದೀರಿ',`You joined ${campaign.title_en}.`,`${campaign.title_kn} ಅಭಿಯಾನಕ್ಕೆ ನೀವು ಸೇರಿದ್ದೀರಿ.`,'research-campaign',campaign.id);await audit(pool,req.user.id,'campaign.joined','research-campaign',campaign.id);res.json({ok:true})})

app.get('/api/research-imports/mine',requireUser,requireApproved,async(req,res)=>{const rows=await pool.query('SELECT id,file_name,import_format,record_type,row_count,status,reviewer_note,created_at,updated_at FROM research_import_batches WHERE submitted_by=? ORDER BY created_at DESC LIMIT 100',[req.user.id]);res.json({batches:rows})})
app.post('/api/research-imports',requireUser,requireApproved,async(req,res)=>{const format=['csv','kml'].includes(req.body?.format)?req.body.format:null,fileName=clean(req.body?.fileName,255),recordType=clean(req.body?.recordType,80),rows=normalizeImportRows(req.body?.rows);if(!format||!fileName||!recordType||!rows.length)return res.status(400).json({error:'A CSV/KML file, record type and at least one parsed row are required.'});if((req.body?.rows||[]).length>500)return res.status(413).json({error:'A staging batch is limited to 500 rows.'});const id=randomUUID();await pool.query(`INSERT INTO research_import_batches (id,submitted_by,file_name,import_format,record_type,row_count,payload_json,status) VALUES (?,?,?,?,?,?,?,'submitted')`,[id,req.user.id,fileName,format,recordType,rows.length,JSON.stringify(rows)]);await audit(pool,req.user.id,'research-import.submitted','research-import',id,{format,recordType,rowCount:rows.length});res.status(201).json({ok:true,id,status:'submitted',rowCount:rows.length})})
app.get('/api/administration/research-imports',requireUser,requireApproved,requireRole('reviewer','administrator'),async(req,res)=>{const rows=await pool.query(`SELECT b.*,u.display_name contributor_name FROM research_import_batches b JOIN users u ON u.id=b.submitted_by WHERE b.status IN ('submitted','changes-requested') ORDER BY b.created_at ASC LIMIT 100`);res.json({batches:rows.map(row=>({...row,payload:safeJson(row.payload_json)||[]}))})})
app.post('/api/administration/research-imports/:id/decision',requireUser,requireApproved,requireRole('reviewer','administrator'),async(req,res)=>{const status=req.body?.decision==='approve'?'approved':req.body?.decision==='request-changes'?'changes-requested':req.body?.decision==='reject'?'rejected':null,note=clean(req.body?.note,10000);if(!status||!note)return res.status(400).json({error:'A decision and reviewer note are required.'});const batch=(await pool.query(`SELECT * FROM research_import_batches WHERE id=? AND status IN ('submitted','changes-requested') LIMIT 1`,[clean(req.params.id,36)]))[0];if(!batch)return res.status(409).json({error:'Import batch is no longer awaiting review.'});await pool.query('UPDATE research_import_batches SET status=?,reviewer_note=?,reviewed_by=?,reviewed_at=UTC_TIMESTAMP(3) WHERE id=?',[status,note,req.user.id,batch.id]);await notify(pool,batch.submitted_by,'import','Research import reviewed','ಸಂಶೋಧನಾ ಆಮದು ಪರಿಶೀಲಿಸಲಾಗಿದೆ',`Your ${batch.import_format.toUpperCase()} batch is ${status}.`,`${batch.import_format.toUpperCase()} ಕಡತದ ಸ್ಥಿತಿ: ${status}.`,'research-import',batch.id);await audit(pool,req.user.id,`research-import.${status}`,'research-import',batch.id,{rowCount:batch.row_count});res.json({ok:true,status})})

app.get('/api/collaboration-proposals/mine',requireUser,requireApproved,async(req,res)=>{const rows=await pool.query('SELECT id,entity_kind,organization_name,collaboration_type,scope_en,scope_kn,status,reviewer_note,reviewed_at,created_at FROM collaboration_proposals WHERE proposer_user_id=? ORDER BY created_at DESC',[req.user.id]);res.json({proposals:rows})})
app.get('/api/administration/collaboration-proposals',requireUser,requireApproved,requireRole('reviewer','administrator'),async(req,res)=>{const rows=await pool.query(`SELECT p.*,u.display_name proposer_name,u.institution_name proposer_institution FROM collaboration_proposals p JOIN users u ON u.id=p.proposer_user_id WHERE p.status IN ('submitted','under-review','changes-requested') ORDER BY p.created_at ASC LIMIT 100`);res.json({proposals:rows})})
app.post('/api/administration/collaboration-proposals/:id/decision',requireUser,requireApproved,requireRole('reviewer','administrator'),async(req,res)=>{const decision=req.body?.decision,status=decision==='approve'?'approved':decision==='request-changes'?'changes-requested':decision==='decline'?'declined':null,note=clean(req.body?.note,10000);if(!status||!note)return res.status(400).json({error:'A decision and reviewer note are required.'});const result=await pool.query(`UPDATE collaboration_proposals SET status=?,reviewer_user_id=?,reviewer_note=?,reviewed_at=UTC_TIMESTAMP(3) WHERE id=? AND status IN ('submitted','under-review','changes-requested')`,[status,req.user.id,note,req.params.id]);if(!result.affectedRows)return res.status(409).json({error:'Proposal is no longer awaiting review.'});await audit(pool,req.user.id,`collaboration.${status}`,'collaboration-proposal',req.params.id,{decision});res.json({ok:true,status})})

app.get('/api/reviews/queue',requireUser,requireApproved,requireRole('reviewer','administrator'),async(req,res)=>{const rows=await pool.query(`SELECT c.*,u.display_name contributor_name,u.verified_badge FROM contributions c JOIN users u ON u.id=c.contributor_id WHERE c.status='submitted' AND c.contributor_id<>? ORDER BY c.submitted_at ASC LIMIT 100`,[req.user.id]);res.json({contributions:rows.map(row=>({...row,proposed_record_json:safeJson(row.proposed_record_json),citations_json:safeJson(row.citations_json)}))})})
app.post('/api/reviews/:contributionId',requireUser,requireApproved,requireRole('reviewer','administrator'),async(req,res)=>{
  const decision=req.body?.decision;const publicComment=clean(req.body?.publicComment,10000);if(!['approve','request-changes','reject'].includes(decision)||!publicComment)return res.status(400).json({error:'A decision and public review comment are required.'})
  const outcome=await transaction(async db=>{const rows=await db.query('SELECT * FROM contributions WHERE id=? FOR UPDATE',[req.params.contributionId]);const contribution=rows[0];if(!contribution||contribution.status!=='submitted')throw Object.assign(new Error('Contribution is no longer awaiting review.'),{status:409});if(contribution.contributor_id===req.user.id)throw Object.assign(new Error('Reviewers cannot decide their own contributions.'),{status:403});const normalizedContribution={...contribution,record:safeJson(contribution.proposed_record_json)};const assessment=normalizeTranslationAssessment(req.body?.assessment);const approvalIssues=translationApprovalIssues({decision,contribution:normalizedContribution,assessment});if(approvalIssues.length)throw Object.assign(new Error(approvalIssues.join(' ')),{status:422});const reviewId=randomUUID();await db.query(`INSERT INTO contribution_reviews (id,contribution_id,reviewer_id,contribution_version,decision,language_code,review_scope,public_comment,private_note,assessment_json) VALUES (?,?,?,?,?,?,?,?,?,?)`,[reviewId,contribution.id,req.user.id,contribution.version,decision,assessment.languageCode||null,assessment.reviewScope||null,publicComment,clean(req.body?.privateNote,10000)||null,contribution.action==='translation'?JSON.stringify(assessment):null]);const status=decision==='approve'?'approved':decision==='request-changes'?'changes-requested':'rejected';await db.query('UPDATE contributions SET status=?,decided_at=UTC_TIMESTAMP(3) WHERE id=?',[status,contribution.id]);if(decision==='approve'){const citations=safeJson(contribution.citations_json)||[];const contributorPoints=20+Math.min(citations.length,5)*2;await db.query(`INSERT INTO karma_ledger (id,user_id,contribution_id,points,reason,note,created_by) VALUES (?,?,?,?,?,?,?)`,[randomUUID(),contribution.contributor_id,contribution.id,contributorPoints,'approved-contribution',`Approved contribution with ${citations.length} citation(s).`,req.user.id]);await db.query(`INSERT INTO karma_ledger (id,user_id,review_id,points,reason,note,created_by) VALUES (?,?,?,?,?,?,?)`,[randomUUID(),req.user.id,reviewId,5,'approved-review','Completed an approval review.',req.user.id])}await notify(db,contribution.contributor_id,'review','Contribution review completed','ಕೊಡುಗೆ ಪರಿಶೀಲನೆ ಪೂರ್ಣಗೊಂಡಿದೆ',`Your contribution “${contribution.title}” is ${status}. ${publicComment}`,`“${contribution.title}” ಕೊಡುಗೆಯ ಸ್ಥಿತಿ: ${status}. ${publicComment}`,'contribution',contribution.id);await audit(db,req.user.id,`contribution.${status}`,'contribution',contribution.id,{reviewId,decision,reviewScope:assessment.reviewScope||null,languageCode:assessment.languageCode||null});return {status,reviewId}});res.json({ok:true,...outcome})
})

const liveVisits=new LiveSessions(),visitSecret=config.documentEncryptionKey||randomUUID()
app.post('/api/visits/ping',rateLimit('visit-ping',240,60*1000),async(req,res)=>{
  const ping=parsePing(req.body);if(!ping||isBot(req.get('user-agent')))return res.status(204).end()
  const visitor=visitorHash(visitSecret,ping.v),session=visitorHash(visitSecret,`s:${ping.s}`),fresh=liveVisits.touch(session,visitor,ping.view)
  if(ping.kind==='view')try{
    const sessions=fresh?1:0
    await pool.query('INSERT INTO site_visitors (visitor_hash,sessions,views) VALUES (?,?,1) ON DUPLICATE KEY UPDATE last_seen=UTC_TIMESTAMP(3),sessions=sessions+VALUES(sessions),views=views+1',[visitor,sessions])
    await pool.query('INSERT INTO site_visitor_days (day,visitor_hash,sessions,views) VALUES (UTC_DATE(),?,?,1) ON DUPLICATE KEY UPDATE sessions=sessions+VALUES(sessions),views=views+1',[visitor,sessions])
  }catch{/* counting must never break the page */}
  res.status(204).end()
})
app.post('/api/visits/outbound',rateLimit('visit-outbound',60,60*1000),async(req,res)=>{
  const click=parseOutbound(req.body);if(!click||isBot(req.get('user-agent')))return res.status(204).end()
  try{await pool.query('INSERT INTO outbound_clicks (day,target,source_view,clicks) VALUES (UTC_DATE(),?,?,1) ON DUPLICATE KEY UPDATE clicks=clicks+1',[click.target,click.view])}catch{/* counting must never break the page */}
  res.status(204).end()
})
registerAgentRoutes(app,{pool,requireUser,requireApproved,requireRole})
registerAgentRunnerRoutes(app,{pool})
registerExamRoutes(app,{pool})
app.get('/api/administration/visitors',requireUser,requireApproved,requireRole('administrator'),async(req,res)=>{
  const days=Math.min(90,Math.max(1,Number(req.query.days)||30))
  const total=(await pool.query('SELECT COUNT(*) visitors,COALESCE(SUM(sessions),0) sessions,COALESCE(SUM(views),0) views FROM site_visitors'))[0]||{}
  const daily=await pool.query('SELECT day,COUNT(*) visitors,SUM(sessions) sessions,SUM(views) views FROM site_visitor_days WHERE day>=DATE_SUB(UTC_DATE(),INTERVAL ? DAY) GROUP BY day ORDER BY day DESC',[days-1])
  const rows=daily.map(row=>({day:String(row.day instanceof Date?row.day.toISOString():row.day).slice(0,10),visitors:Number(row.visitors),sessions:Number(row.sessions),views:Number(row.views)}))
  const outbound=await pool.query('SELECT target,SUM(clicks) clicks,COUNT(DISTINCT day) days FROM outbound_clicks WHERE day>=DATE_SUB(UTC_DATE(),INTERVAL ? DAY) GROUP BY target',[days-1]).then(rows=>rows.map(row=>({target:row.target,clicks:Number(row.clicks),days:Number(row.days)}))).catch(()=>[])
  res.set('Cache-Control','no-store').json({outbound,live:liveVisits.snapshot(),total:{visitors:Number(total.visitors||0),sessions:Number(total.sessions||0),views:Number(total.views||0)},daily:rows,note:'Days are UTC. "Live" counts sessions with a heartbeat in the last 2 minutes on this server process.'})
})
app.get('/api/species/community',rateLimit('species-community',120,60*60*1000),async(req,res)=>{const rows=await pool.query(`SELECT c.target_record_id,c.proposed_record_json,c.decided_at,u.id user_id,u.display_name,u.display_name_kn FROM contributions c JOIN users u ON u.id=c.contributor_id WHERE c.record_type='species' AND c.status='approved' AND u.account_status='approved' ORDER BY c.decided_at ASC LIMIT 5000`);res.set('Cache-Control','public, max-age=60');res.json(speciesCommunity(rows))})
app.get('/api/community/leaderboard',async(req,res)=>{const rows=await pool.query(`SELECT u.id,u.display_name,u.display_name_kn,u.profession,u.institution_name,u.verified_badge,COALESCE(SUM(k.points),0) karma FROM users u LEFT JOIN karma_ledger k ON k.user_id=u.id WHERE u.account_status='approved' GROUP BY u.id ORDER BY karma DESC,u.display_name ASC LIMIT 100`);res.json({people:rows.map(row=>({...row,verified_badge:Boolean(row.verified_badge),karma:Number(row.karma)}))})})

app.get('/api/administration/users',requireUser,requireRole('administrator'),async(req,res)=>{const rows=await pool.query(`SELECT u.id,u.email,u.display_name,u.display_name_kn,u.profession,u.affiliation_type,u.institution_name,u.account_status,u.verified_badge,u.created_at,u.updated_at,u.approved_at,u.rejection_reason,ap.display_name approved_by_name,COALESCE(GROUP_CONCAT(DISTINCT r.role),'') roles FROM users u LEFT JOIN user_roles r ON r.user_id=u.id LEFT JOIN users ap ON ap.id=u.approved_by GROUP BY u.id ORDER BY FIELD(u.account_status,'pending','approved','suspended','rejected'),u.created_at`);const events=await pool.query(`SELECT a.entity_id,a.action,a.created_at,actor.display_name actor_name FROM audit_log a LEFT JOIN users actor ON actor.id=a.actor_user_id WHERE a.entity_type='user' AND a.action LIKE 'account.%' ORDER BY a.created_at DESC LIMIT 2000`);const history=new Map();for(const e of events){if(!history.has(e.entity_id))history.set(e.entity_id,[]);history.get(e.entity_id).push({action:e.action,at:e.created_at,by:e.actor_name})}res.json({users:rows.map(user=>({...user,history:history.get(user.id)||[]}))})})
app.get('/api/administration/messages',requireUser,requireApproved,requireRole('administrator'),async(req,res)=>{const status=['new','triaged','in-progress','replied','closed','spam'].includes(req.query.status)?req.query.status:'new',category=['question','correction','source','technical','collaboration','other'].includes(req.query.category)?req.query.category:null,params=[status];let where='m.status=?';if(category){where+=' AND m.category=?';params.push(category)}const rows=await pool.query(`SELECT m.*,u.display_name account_name,a.display_name assignee_name FROM portal_messages m LEFT JOIN users u ON u.id=m.user_id LEFT JOIN users a ON a.id=m.assigned_to WHERE ${where} ORDER BY m.created_at DESC LIMIT 200`,params);res.json({messages:rows})})
app.patch('/api/administration/messages/:id',requireUser,requireApproved,requireRole('administrator'),async(req,res)=>{const status=['new','triaged','in-progress','replied','closed','spam'].includes(req.body?.status)?req.body.status:null;if(!status)return res.status(400).json({error:'A supported message status is required.'});const result=await pool.query(`UPDATE portal_messages SET status=?,assigned_to=IF(?, ?, assigned_to),admin_note=?,closed_at=IF(? IN ('closed','spam'),UTC_TIMESTAMP(3),NULL) WHERE id=?`,[status,req.body?.assignToMe===true,req.user.id,clean(req.body?.adminNote,10000)||null,status,clean(req.params.id,36)]);if(!result.affectedRows)return res.status(404).json({error:'Message not found.'});await audit(pool,req.user.id,'portal-message.updated','portal-message',req.params.id,{status});res.json({ok:true,status})})
app.get('/api/administration/notification-settings',requireUser,requireApproved,requireRole('administrator'),async(req,res)=>res.json({providers:await notificationSettingsSummary(pool,config)}))
app.put('/api/administration/notification-settings/:provider',requireUser,requireApproved,requireRole('administrator'),async(req,res)=>{const provider=clean(req.params.provider,32);const settings=await saveNotificationSettings(pool,config,provider,req.body||{},req.user.id);await audit(pool,req.user.id,'notification-settings.updated','notification-provider',provider,{enabled:settings.enabled});res.json({ok:true,settings})})
app.post('/api/administration/notification-settings/:provider/test',requireUser,requireApproved,requireRole('administrator'),async(req,res)=>{const provider=clean(req.params.provider,32);if(!['telegram','whatsapp'].includes(provider))return res.status(400).json({error:'Unsupported notification provider.'});await sendPortalNotifications(`Karnataka Historical Atlas\n${provider} integration test\n${config.appOrigin}/#admin`,pool,config,fetch,provider);res.json({ok:true})})
app.patch('/api/administration/users/:id',requireUser,requireRole('administrator'),async(req,res)=>{const status=req.body?.accountStatus;if(!['approved','rejected','suspended'].includes(status))return res.status(400).json({error:'Account decision is invalid.'});if(req.params.id===req.user.id&&status!=='approved')return res.status(400).json({error:'Administrators cannot suspend or reject their own account.'});await transaction(async db=>{const target=(await db.query('SELECT id FROM users WHERE id=? LIMIT 1 FOR UPDATE',[req.params.id]))[0];if(!target)throw Object.assign(new Error('Account not found.'),{status:404});await db.query("UPDATE users SET account_status=?,approved_by=?,approved_at=IF(?='approved',UTC_TIMESTAMP(3),approved_at),rejection_reason=? WHERE id=?",[status,req.user.id,status,clean(req.body?.reason,500)||null,target.id]);for(const role of (Array.isArray(req.body?.roles)?req.body.roles:[]).filter(role=>['reviewer','verification-officer','exporter','administrator'].includes(role)))await db.query('INSERT IGNORE INTO user_roles (user_id,role,appointed_by) VALUES (?,?,?)',[target.id,role,req.user.id]);await notify(db,target.id,'account','Account status updated','ಖಾತೆ ಸ್ಥಿತಿ ನವೀಕರಿಸಲಾಗಿದೆ',`Your Sanchaya account is ${status}.`,`ನಿಮ್ಮ ಸಂಚಯ ಖಾತೆಯ ಸ್ಥಿತಿ: ${status}.`,'user',target.id);await audit(db,req.user.id,`account.${status}`,'user',target.id,{roles:req.body?.roles||[]})});const stored=(await pool.query('SELECT account_status FROM users WHERE id=? LIMIT 1',[req.params.id]))[0]?.account_status;res.json({ok:true,status:stored||status})})
app.get('/api/administration/verifications',requireUser,requireRole('verification-officer','administrator'),async(req,res)=>{const rows=await pool.query(`SELECT v.id,v.user_id,v.institution_name,v.institutional_identifier,v.document_mime,v.document_size,v.status,v.created_at,u.display_name,u.email FROM verification_requests v JOIN users u ON u.id=v.user_id WHERE v.status='pending' ORDER BY v.created_at`);res.json({requests:rows})})
app.get('/api/administration/verifications/:id/document',requireUser,requireRole('verification-officer','administrator'),async(req,res)=>{const row=(await pool.query('SELECT * FROM verification_requests WHERE id=? LIMIT 1',[req.params.id]))[0];if(!row)return res.status(404).json({error:'Verification request not found.'});if(!row.document_storage_key)return res.status(410).json({error:'This private document has been deleted under the retention policy.'});const encrypted=await readFile(path.join(config.uploadDir,row.document_storage_key));res.type(row.document_mime).set('Cache-Control','no-store').send(decryptDocument(encrypted,config.documentEncryptionKey))})
app.post('/api/administration/verifications/:id/decision',requireUser,requireRole('verification-officer','administrator'),async(req,res)=>{const status=req.body?.decision==='approve'?'approved':req.body?.decision==='reject'?'rejected':null;if(!status)return res.status(400).json({error:'Verification decision is invalid.'});await transaction(async db=>{const row=(await db.query('SELECT * FROM verification_requests WHERE id=? FOR UPDATE',[req.params.id]))[0];if(!row||row.status!=='pending')throw Object.assign(new Error('Request is no longer pending.'),{status:409});await db.query('UPDATE verification_requests SET status=?,review_note=?,reviewed_by=?,reviewed_at=UTC_TIMESTAMP(3),delete_after=DATE_ADD(UTC_TIMESTAMP(3),INTERVAL 30 DAY) WHERE id=?',[status,clean(req.body?.note,1000)||null,req.user.id,row.id]);if(status==='approved')await db.query('UPDATE users SET verified_badge=1 WHERE id=?',[row.user_id]);await audit(db,req.user.id,`verification.${status}`,'verification-request',row.id,{userId:row.user_id})});res.json({ok:true,status})})

app.post('/api/administration/certificates',requireUser,requireRole('administrator'),async(req,res)=>{const userId=clean(req.body?.userId,36);const from=clean(req.body?.periodFrom,10);const to=clean(req.body?.periodTo,10);if(!userId||!/^\d{4}-\d{2}-\d{2}$/.test(from)||!/^\d{4}-\d{2}-\d{2}$/.test(to))return res.status(400).json({error:'User and certificate period are required.'});const totals=await pool.query(`SELECT COALESCE(SUM(CASE WHEN reason IN ('approved-contribution','citation-quality') THEN points ELSE 0 END),0) contribution_points,COALESCE(SUM(CASE WHEN reason IN ('approved-review','verification-service') THEN points ELSE 0 END),0) reviewer_points FROM karma_ledger WHERE user_id=? AND DATE(created_at) BETWEEN ? AND ?`,[userId,from,to]);const id=randomUUID(),code=randomToken(18).slice(0,32);await pool.query(`INSERT INTO certificates (id,verification_code,user_id,title_en,title_kn,period_from,period_to,contribution_points,reviewer_points,statement_en,statement_kn,issued_by) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,[id,code,userId,clean(req.body?.titleEn,255)||'Certificate of contribution',clean(req.body?.titleKn,255)||'ಕೊಡುಗೆ ಪ್ರಮಾಣಪತ್ರ',from,to,totals[0].contribution_points,totals[0].reviewer_points,clean(req.body?.statementEn,3000)||'For contributions to Kannada language technology and the Karnataka Historical Atlas.',clean(req.body?.statementKn,3000)||'ಕನ್ನಡ ಭಾಷಾ ತಂತ್ರಜ್ಞಾನ ಮತ್ತು ಕರ್ನಾಟಕ ಇತಿಹಾಸ ಭೂಪಟಕ್ಕೆ ನೀಡಿದ ಕೊಡುಗೆಗಾಗಿ.',req.user.id]);await audit(pool,req.user.id,'certificate.issued','certificate',id,{userId,code});res.status(201).json({ok:true,id,verificationCode:code})})
app.get('/api/certificates/mine',requireUser,async(req,res)=>{const rows=await pool.query('SELECT * FROM certificates WHERE user_id=? ORDER BY issued_at DESC',[req.user.id]);res.json({certificates:rows})})
app.get('/api/certificates/verify/:code',async(req,res)=>{const rows=await pool.query(`SELECT c.verification_code,c.title_en,c.title_kn,c.period_from,c.period_to,c.contribution_points,c.reviewer_points,c.statement_en,c.statement_kn,c.issued_at,c.revoked_at,u.display_name,u.display_name_kn FROM certificates c JOIN users u ON u.id=c.user_id WHERE c.verification_code=? LIMIT 1`,[req.params.code]);if(!rows.length)return res.status(404).json({error:'Certificate not found.'});res.json({certificate:rows[0],valid:!rows[0].revoked_at})})

app.use('/api',(req,res)=>res.status(404).json({error:'API route not found.'}))
if(existsSync(config.publicDir)){
  // Hashed build assets never change, and a missing one must be a real 404: answering with index.html makes browsers still
  // running an older build fail with "Expected a JavaScript module but the server responded with text/html".
  app.use('/assets',express.static(path.join(config.publicDir,'assets'),{index:false,immutable:true,maxAge:'1y'}))
  app.use('/assets',(req,res)=>res.status(404).type('text/plain').set('Cache-Control','no-store').send('Asset not found'))
  app.use(express.static(config.publicDir,{index:'index.html',maxAge:config.env==='production'?'1h':0,setHeaders:(res,file)=>{// no-store as well as no-cache: a CDN that keeps a copy of the page can pin an old build whose files are gone, and the app then never starts.
  if(/[\\/](sw\.js|index\.html)$/.test(file))res.set('Cache-Control','no-cache, no-store')}}))
  app.use((req,res,next)=>{
    if(req.method!=='GET')return next()
    if(/\.[a-z0-9]+$/i.test(req.path)&&!req.path.endsWith('.html'))return res.status(404).type('text/plain').set('Cache-Control','no-store').send('Not found')
    // Only "/" and the prerendered pages (served above) are real pages. Anything else is a 404, not a 200: search engines treat
    // a 200 for every URL as a soft 404 and may drop the site. The app shell is still sent, so a mistyped link lands in the app.
    res.status(req.path==='/'?200:404).set('Cache-Control','no-cache, no-store').sendFile(path.join(config.publicDir,'index.html'))
  })
}
app.use((error,req,res,next)=>{console.error(error);if(res.headersSent)return next(error);res.status(error.status||500).json({error:error.status?error.message:'The service could not complete this request.'})})

const server=app.listen(config.port,()=>console.log(`Karnataka Historical Atlas community service listening on ${config.port}`))
const stopAgents=config.env==='production'?startAgentsAutorun({pool}):()=>{}
const shutdown=async()=>{stopAgents();server.close();await closeDatabase()}
process.on('SIGINT',shutdown);process.on('SIGTERM',shutdown)

export { app }
