// Each record contains the original Float32 attributes + indices, never live state.
// Keep two recently visited terrains. Older browsers keep procedural generation.
const recent=new Map()
let inflight
export function cancelTerrain(){inflight?.controller.abort();inflight=null}
export function cacheTerrain(id){
 if(!['desert','rainforest','snow'].includes(id)){cancelTerrain();return Promise.resolve()}
 if(inflight?.id===id)return inflight.job
 cancelTerrain()
 if(recent.has(id)||!globalThis.DecompressionStream)return Promise.resolve()
 const controller=new AbortController(),signal=controller.signal
 const job=(async()=>{
  const res=await fetch('./habitat-assets/cave-'+id+'.gz',{signal})
  if(!res.ok||!res.body)throw Error('terrain')
  const data=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const [vertices,count]=new Uint32Array(data,0,2)
  if(signal.aborted||!vertices||!count||count%3||8+44*vertices+4*count!==data.byteLength)return
  recent.set(id,{attributes:new Float32Array(data,8,11*vertices),indices:new Uint32Array(data,8+44*vertices,count)})
  if(recent.size>2)recent.delete(recent.keys().next().value)
 })().catch(()=>{}).finally(()=>{if(inflight?.controller===controller)inflight=null})
 inflight={id,controller,job};return job
}
export function soilMesh(T,id){
 const record=recent.get(id);if(!record)return null
 recent.delete(id);recent.set(id,record)
 const geo=new T.BufferGeometry(),shared=new T.InterleavedBuffer(record.attributes,11)
 for(const [name,width,offset] of [['position',3,0],['normal',3,3],['uv',2,6],['color',3,8]])geo.setAttribute(name,new T.InterleavedBufferAttribute(shared,width,offset))
 geo.setIndex(new T.BufferAttribute(record.indices,1));return geo
}
