// Preview-only lightweight mesh from the actual surveyed cutaway GLB.
// Keep large geometric surfaces; cluster tiny details that do not matter
// during the first paint. The authoritative model remains unchanged.
import {readFileSync,statSync} from 'node:fs'
import * as T from 'three'
import {sample,upgradeLights} from '../src/layout.js'
import {upgradeGeometry} from '../src/sample-update.js'
const units=.004
const srgb=v=>Math.round(255*Math.max(0,Math.min(1,v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055)))
export function buildPreviewShell(root='docs',{includeFurniture=false}={}){
 const b=readFileSync(root+'/home.glb'),length=b.readUInt32LE(12)
 const gltf=JSON.parse(b.subarray(20,20+length)),offset=20+length+8
 const raw=new DataView(b.buffer,b.byteOffset+offset,b.byteLength-offset)
 const getters={5126:'getFloat32',5123:'getUint16',5125:'getUint32',5121:'getUint8'}
 const sizes={5126:4,5123:2,5125:4,5121:1}
 function read(idx,n){
  const a=gltf.accessors[idx],v=gltf.bufferViews[a.bufferView],start=(v.byteOffset||0)+(a.byteOffset||0)
  const size=sizes[a.componentType],step=v.byteStride||n*size,fn=getters[a.componentType]
  if(!fn)throw Error('Unsupported preview mesh component')
  return (i,k=0)=>raw[fn](start+i*step+k*size,true)
 }
 const base=sample(JSON.parse(readFileSync(root+'/home.json'))),doc=upgradeGeometry(upgradeLights(structuredClone(base)),base)
 const coords=[],colors=[],indices=[],furniture=[]
 const local=n=>n.matrix?new T.Matrix4().fromArray(n.matrix):new T.Matrix4().compose(new T.Vector3(...(n.translation||[0,0,0])),new T.Quaternion(...(n.rotation||[0,0,0,1])),new T.Vector3(...(n.scale||[1,1,1])))
 // Only the real, recognizable large furnishings are needed in the first
 // paint. Fine hinges, screens, leaves and decorations arrive with the full
 // renderer. Source meshes and actual surveyed positions stay unchanged.
 const anchors=new Set(['living-piano','living-sofa','living-pc','living-tv','living-tv-screen','living-rug','living-console','living-lamp','living-bench','living-stool','bed-bed','bed-cab','bed-desk','bed-lamp','closet-ward','closet-desk','closet-chair','closet-monitor','closet-seat','kitchen-fridge','kitchen-washer','fixed-0','fixed-1','fixed-2','fixed-4','fixed-5','fixed-3','bath-rug'])
 const originals=new Map(base.items.map(i=>[i.asset,i]))
 function meshNode(n,matrix,step=1,override=null,children=true){
  if(n.mesh!==undefined)for(const p of gltf.meshes[n.mesh].primitives){
   const a=gltf.accessors[p.attributes.POSITION],P=read(p.attributes.POSITION,3),I=read(p.indices,1),vmap=new Map(),seen=new Set(),ids=[]
   const mat=gltf.materials[p.material]?.pbrMetallicRoughness?.baseColorFactor||[.8,.8,.8,1]
   const color=override?override.toArray():mat.slice(0,3)
   const tint=color.map(v=>srgb(v*(mat[3]??1)+.72*(1-(mat[3]??1))))
   for(let i=0;i<a.count;i++){
    const xyz=new T.Vector3(P(i,0),P(i,1),P(i,2)).applyMatrix4(matrix).toArray().map(x=>Math.round(x/units/step)*step)
    const key=xyz.join(',')
    if(!vmap.has(key)){vmap.set(key,coords.length/3);coords.push(...xyz);colors.push(...tint)}
    ids.push(vmap.get(key))
   }
   for(let i=0;i<gltf.accessors[p.indices].count;i+=3){
    const tri=[ids[I(i)],ids[I(i+1)],ids[I(i+2)]]
    if(new Set(tri).size<3)continue
    const key=[...tri].sort((a,b)=>a-b).join(',')
    if(!seen.has(key)){seen.add(key);indices.push(...tri)}
   }
  }
  if(children)for(const index of n.children||[]){const child=gltf.nodes[index];meshNode(child,matrix.clone().multiply(local(child)),step,override,true)}
 }
 const rootNodes=gltf.scenes[gltf.scene||0].nodes.map(i=>gltf.nodes[i])
 for(const n of rootNodes.filter(n=>['shell','architecture'].includes(n.name)))meshNode(n,local(n))
 if(includeFurniture)for(const i of doc.items){
  if(!anchors.has(i.id)||i.hidden||i.stored)continue
  const node=rootNodes.find(n=>n.name===i.asset),orig=originals.get(i.asset)
  if(!node||!orig)continue
  const [w,d,h]=orig.size,rotation=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),(i.angle||0)*Math.PI/180)
  const matrix=new T.Matrix4().compose(new T.Vector3(i.x,i.y,i.z),rotation,new T.Vector3(i.size[0]/w,i.size[2]/h,i.size[1]/d))
  meshNode(node,matrix,i.type==='rug'?1:5,i.color?new T.Color(i.color):null,true);furniture.push(i.id)
 }
 if(coords.length/3>=65536)throw Error('Loading mesh unexpectedly large')
 const encode=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64')
 return {units,coords:encode(Int16Array.from(coords)),colors:encode(Uint8Array.from(colors)),indices:encode(Uint16Array.from(indices)),vertices:coords.length/3,triangles:indices.length/3,furniture,
  rooms:doc.rooms.map(({id,bounds,height})=>({id,bounds,height})),
  sizes:Object.fromEntries(['home.json','home.glb','walls.glb'].map(n=>[n,statSync(root+'/'+n).size]))}
}
