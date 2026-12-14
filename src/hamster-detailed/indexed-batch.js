import * as T from 'three'
// Batching used to expand every indexed primitive into three vertices per
// triangle. Preserve its original indices and vertex attributes. Add an
// identity index only for genuinely unindexed inputs. This emits exactly
// the same triangles, UVs and normals, with a smaller GPU vertex workload.
export function indexedBatchClone(source){
 const g=source.clone()
 if(!g.index){
  const n=g.attributes.position.count,indices=n>65535?new Uint32Array(n):new Uint16Array(n)
  for(let i=0;i<n;i++)indices[i]=i
  g.setIndex(new T.BufferAttribute(indices,1))
 }
 return g
}
