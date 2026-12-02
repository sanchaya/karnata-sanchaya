// The one public door to the agents' work: quiz drafts that an administrator has accepted (the Exam coach page). Nothing else an agent made is served.
export function registerExamRoutes(app,{pool}){
  app.get('/api/exam/questions',async(req,res)=>{
    const rows=await pool.query("SELECT id,payload FROM agent_items WHERE kind='quiz' AND status='accepted' ORDER BY id LIMIT 300")
    res.set('Cache-Control','public, max-age=300').json({questions:rows.map(r=>{const p=typeof r.payload==='string'?JSON.parse(r.payload):r.payload;return {id:Number(r.id),type:p.type,question:p.question,options:p.options,answer:p.answer,explanation:p.explanation,sources:p.sources||[],safe:p.safe===true}}).filter(q=>q.question?.en&&Array.isArray(q.options)&&q.options.includes(q.answer))})
  })
}
