// Quiz drafts from atlas records. Each shows whether the records behind it are reviewed ("safe"). Nothing here is public.
import { buildQuiz } from '../rules.mjs'
export default async function run({atlas,params,log}){
  const qs=buildQuiz(atlas,{limit:Number(params.limit)||20,onlyVerified:params.onlyVerified===true}),safe=qs.filter(q=>q.payload.safe).length
  log(`${qs.length} questions, ${safe} exam-safe`)
  return {summary:`${qs.length} quiz drafts, ${safe} exam-safe (records reviewed). The Kannada question wording is a draft.`,items:qs.map(q=>({kind:'quiz',key:q.key,payload:q.payload}))}
}
