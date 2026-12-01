// One client for any OpenAI-compatible local server (Ollama, llama.cpp, LM Studio, MLX). Off unless LLM_BASE_URL is set,
// and every agent works without it. Temperature 0, JSON answers, cached by input. Which model does which task: agents/models.json.
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'

export const makeLlm=async(env=process.env,fetchImpl=fetch)=>{
  const base=env.LLM_BASE_URL?.replace(/\/$/,''),cache=new Map()
  if(!base)return {available:false,async json(){throw new Error('No local model is configured (LLM_BASE_URL).')}}
  let table={};try{table=JSON.parse(await readFile(new URL('./models.json',import.meta.url),'utf8')).tasks||{}}catch{}
  return {available:true,
    async json(task,prompt,validate=()=>true){
      const model=env.LLM_MODEL||table[task]||table.default
      if(!model)throw new Error(`No model is chosen for ${task}: set LLM_MODEL or fill scripts/agents/models.json.`)
      const key=createHash('sha256').update(`${model}\n${task}\n${prompt}`).digest('hex')
      if(cache.has(key))return cache.get(key)
      for(let attempt=0;attempt<3;attempt++){
        const res=await fetchImpl(`${base}/chat/completions`,{method:'POST',headers:{'content-type':'application/json',...(env.LLM_API_KEY?{authorization:`Bearer ${env.LLM_API_KEY}`}:{})},signal:AbortSignal.timeout(Number(env.LLM_TIMEOUT_MS)||180000),
          body:JSON.stringify({model,temperature:0,response_format:{type:'json_object'},messages:[{role:'system',content:'Answer with one JSON object and nothing else.'},{role:'user',content:prompt}]})})
        if(!res.ok)continue
        try{const out=JSON.parse((await res.json()).choices?.[0]?.message?.content||'');if(validate(out)){cache.set(key,out);return out}}catch{}
      }
      throw new Error(`The model gave no valid answer for ${task}.`)
    }}
}

// The one narrow question the Verifier may ask a model: are these two the same person or work? Answer is never trusted to accept anything.
export const askSameAs=(llm,a,b)=>llm.json('same-as',`Do these two records describe the same person or work? Answer {"same":true} or {"same":false}.\nA: ${JSON.stringify(a)}\nB: ${JSON.stringify(b)}`,o=>typeof o.same==='boolean')
