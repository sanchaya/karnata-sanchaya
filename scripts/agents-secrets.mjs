// Makes the one random string the agents need and sets it where it belongs, so nothing is typed by hand.
//   node scripts/agents-secrets.mjs --url https://karnata.sanchaya.net --set-github     generate, and store as GitHub secrets (not printed)
//   node scripts/agents-secrets.mjs --url https://karnata.sanchaya.net --set-github --show   also print the token once, to paste into Coolify by hand
//   node scripts/agents-secrets.mjs --url https://karnata.sanchaya.net                  generate and print, with the exact lines to paste
// The deploy workflow then copies AGENTS_API_TOKEN into Coolify as AGENT_RUNNER_TOKEN (scripts/coolify-sync-env.mjs).
import { randomBytes } from 'node:crypto'
import { spawnSync } from 'node:child_process'

export const makeToken=()=>randomBytes(32).toString('hex')
const arg=n=>{const i=process.argv.indexOf(`--${n}`);return i>=0?process.argv[i+1]:null}

if(import.meta.url===`file://${process.argv[1]}`){
  const url=arg('url'),repo=arg('repo')||'sanchaya/karnata-sanchaya',token=makeToken(),set=process.argv.includes('--set-github'),show=process.argv.includes('--show')
  if(!url||!/^https:\/\//.test(url)){console.error('Give the app address with --url, for example --url https://karnata.sanchaya.net');process.exit(2)}
  if(set){
    for(const [name,value] of [['AGENTS_API_URL',url],['AGENTS_API_TOKEN',token]]){
      const r=spawnSync('gh',['secret','set',name,'--repo',repo],{input:value,encoding:'utf8'})
      if(r.status!==0){console.error(`Could not set ${name}: ${(r.stderr||'').trim()}`);process.exit(1)}
      console.log(`Set GitHub secret ${name} on ${repo}.`)
    }
    if(show)console.log(`\nAGENT_RUNNER_TOKEN=${token}\n\nPaste that into Coolify (the application, Environment Variables) and redeploy. It is shown only this once.`)
    else console.log('The token was not printed. If the deploy workflow is active (COOLIFY_DEPLOY_URL and COOLIFY_TOKEN set), the next deploy copies it into Coolify as AGENT_RUNNER_TOKEN.\nOtherwise run this again with --set-github --show to see a fresh token once and paste it into Coolify by hand.')
  }else{
    console.log(`AGENTS_API_URL=${url}\nAGENTS_API_TOKEN=${token}\n\nAdd both as GitHub Actions secrets, and in Coolify set AGENT_RUNNER_TOKEN to the same token value.\nOr run this again with --set-github to store them without printing.`)
  }
}
