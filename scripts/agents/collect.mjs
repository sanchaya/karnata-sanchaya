// Weekly collection on GitHub: node scripts/agents/collect.mjs [scout-wikidata scout-archive scout-library]
// Runs the scouts against the public sources (never against the app or its database), screens the candidates with the Verifier's rules, and writes
// data/inbox/<agent>/<date>.json for a pull request. See docs/data-collection-practice.md. Needs no secrets and no model.
import { atlasData } from '../../src/data/atlas.js'
import { kannadaAuthors } from '../../src/data/kannada-authors.js'
import { buildIndex, verifyCandidate } from './rules.mjs'
import { INBOX, readSeen, screenItems, writeInboxFile } from './inbox.mjs'

export const SCOUTS=['scout-wikidata','scout-archive','scout-library','scout-ports']
const PARAMS={'scout-wikidata':{limit:300},'scout-archive':{days:8,limit:80},'scout-library':{},'scout-ports':{limit:300}}

export async function collect(agents=SCOUTS,{dir=INBOX,date=new Date().toISOString().slice(0,10),fetch:f=fetch,sleep=1000,log=console.log}={}){
  const index=buildIndex(atlasData,kannadaAuthors),seen=readSeen(dir),results=[]
  for(const agent of agents){
    if(!SCOUTS.includes(agent)){log(`${agent} is not a collector.`);continue}
    const lines=[]
    try{
      const mod=await import(`./agents/${agent}.mjs`),out=await mod.default({params:PARAMS[agent],log:m=>lines.push(m),fetch:f,sleep,atlas:atlasData})
      const items=(out.items||[]).map(i=>({...i,agent})),screened=screenItems(items,{verify:verifyCandidate,index,seen})
      if(screened.keep.length||screened.rejected.length){
        const summary=`${out.summary} Kept ${screened.keep.length}; ${screened.rejected.length} rejected by the checks; ${screened.already.length} already seen.`
        writeInboxFile({dir,agent,date,summary,items:screened.keep.map(({agent:_a,...i})=>i),rejected:screened.rejected,already:screened.already})
        log(`${agent}: ${summary}`)
      }else log(`${agent}: nothing new. ${out.summary}`)
      results.push({agent,kept:screened.keep.length,rejected:screened.rejected.length})
    }catch(error){log(`${agent} failed: ${error.message}`);results.push({agent,error:error.message})}
  }
  return results
}

if(import.meta.url===`file://${process.argv[1]}`){
  const args=process.argv.slice(2).filter(a=>!a.startsWith('--')),results=await collect(args.length?args:SCOUTS)
  // A source that is down is reported, not fatal: the next week retries. Only a crash of every collector fails the run.
  process.exit(results.length&&results.every(r=>r.error)?1:0)
}
