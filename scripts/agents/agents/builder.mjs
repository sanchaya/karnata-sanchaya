// Packs accepted candidates into a reviewable git branch, as a staged data file that the atlas does not read yet.
// It never pushes to main. Pushing the branch (and opening a pull request with gh) happens only when AGENTS_ALLOW_PUSH=true on the runner.
import { spawnSync } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
export const stagedRecord=item=>({id:`staged-${item.payload.qid||item.keyHash.slice(0,12)}`,entity:item.payload.entity,title:item.payload.title,source:item.payload.source,born:item.payload.born??null,year:item.payload.year??null,place:item.payload.place??null,coords:item.payload.coords??null,licence:item.payload.checks?.licence||null,flags:item.payload.checks?.flags||[],review:{status:'needs-review'},stagedBy:'agent-builder'})
const git=(args,cwd)=>spawnSync('git',['-c','user.name=atlas-agent','-c','user.email=atlas-agent@users.noreply.github.com',...args],{cwd,encoding:'utf8'})
const gh=(args,cwd,env)=>spawnSync('gh',args,{cwd,encoding:'utf8',env})
export default async function run({store,params,log,cwd=process.cwd(),env=process.env,now=new Date()}){
  const accepted=await store.items({kind:'candidate',status:'accepted'})
  if(!accepted.length)return {summary:'No accepted candidates to build.',items:[]}
  const records=accepted.map(stagedRecord),day=now.toISOString().slice(0,10),file=`src/data/agent-staged/${day}-candidates.json`
  if(params.dryRun)return {summary:`Dry run: ${records.length} records would go to ${file}.`,items:[]}
  if(git(['status','--porcelain'],cwd).stdout.trim())return {summary:'The repository has uncommitted changes; the Builder will not touch it.',items:[]}
  const from=git(['rev-parse','--abbrev-ref','HEAD'],cwd).stdout.trim(),branch=`agent/staged-${day}-${accepted.length}`
  git(['fetch','origin','main'],cwd)
  const sw=git(['switch','-c',branch,'origin/main'],cwd);if(sw.status!==0)return {summary:`Could not create ${branch}: ${sw.stderr.trim().slice(0,200)}`,items:[]}
  await mkdir(`${cwd}/src/data/agent-staged`,{recursive:true});await writeFile(`${cwd}/${file}`,JSON.stringify(records,null,2)+'\n')
  git(['add',file],cwd);const c=git(['commit','-m',`Staged ${records.length} accepted candidate record(s) for review`],cwd)
  let note=`Committed ${records.length} records to branch ${branch}.`
  if(c.status!==0)note=`Commit failed: ${c.stderr.trim().slice(0,200)}`
  else if(env.AGENTS_ALLOW_PUSH==='true'&&params.push!==false){
    const p=git(['push','-u','origin',branch],cwd)
    if(p.status!==0)note+=` Push failed: ${p.stderr.trim().slice(0,200)}`
    else{
      note+=' Pushed the branch.'
      // A pull request opened with the workflow's own token does not start the checks; push an empty commit or reopen it to start them.
      const pr=gh(['pr','create','--base','main','--head',branch,'--title',`Staged ${records.length} accepted candidate record(s) for review`,'--body','Candidates an administrator accepted in the Agents tab, staged as a data file that the atlas does not read yet. Each is needs-review. Review the sources before wiring any of them in.'],cwd,env)
      note+=pr.status===0?` Opened a pull request: ${pr.stdout.trim()}`:' Open a pull request from it (gh was not available).'
    }
  }
  else note+=' Not pushed (set AGENTS_ALLOW_PUSH=true on the runner to push the branch and open a pull request).'
  git(['switch',from],cwd);log(note)
  if(c.status===0)for(const it of accepted)await store.updateItem(it.id,{status:'built',reason:`In branch ${branch}`})
  return {summary:note,items:[]}
}
