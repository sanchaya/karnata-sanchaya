// Where each source is cited, for the Admin dataset editor. `collectSourceUses` finds the uses of one source inside one value; `allSourceUses`
// finds the uses of every source in ONE pass over the dataset. The editor used to call the first for every source against every record
// (about 1,000 sources times 11,000 records, some 18 seconds of frozen browser); the single pass gives the same answer in a fraction of a second.
export const collectSourceUses=(value,sourceId,path='record',output=[])=>{
  if(Array.isArray(value))value.forEach((item,index)=>collectSourceUses(item,sourceId,`${path}[${index}]`,output))
  else if(value&&typeof value==='object'){
    if(value.sourceId===sourceId)output.push({path,locator:value.locator||value.page||value.note||''})
    Object.entries(value).forEach(([key,item])=>{if(key!=='sourceId')collectSourceUses(item,sourceId,`${path}.${key}`,output)})
  }
  return output
}
const walk=(value,path,visit)=>{
  if(Array.isArray(value))value.forEach((item,index)=>walk(item,`${path}[${index}]`,visit))
  else if(value&&typeof value==='object'){
    if(typeof value.sourceId==='string'||typeof value.sourceId==='number')visit(value.sourceId,path,value.locator||value.page||value.note||'')
    Object.entries(value).forEach(([key,item])=>{if(key!=='sourceId')walk(item,`${path}.${key}`,visit)})
  }
}
// Map of sourceId to [{collection,id,path,locator}], skipping a source's own record, in the same order the per-source scan produced.
export const allSourceUses=data=>{
  const uses=new Map()
  for(const [key,records] of Object.entries(data))if(Array.isArray(records))for(const record of records)walk(record,'record',(sourceId,path,locator)=>{
    if(record?.id===sourceId)return
    if(!uses.has(sourceId))uses.set(sourceId,[])
    uses.get(sourceId).push({collection:key,id:record.id,path,locator})
  })
  return uses
}
