// Preview-only lightweight mesh from the actual surveyed cutaway GLB.
// Keep large geometric surfaces; cluster tiny details that do not matter
// during the first paint. The authoritative model remains unchanged.
import {readFileSync,statSync} from 'node:fs'
import * as T from 'three'
import {sample,upgradeLights} from '../src/layout.js'
import {upgradeGeometry} from '../src/sample-update.js'
const units=.004
const srgb=v=>Math.round(255*Math.max(0,Math.min(1,v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055)))
export function buildPreviewShell(root='docs'){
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
 const coords=[],colors=[],indices=[]
 for(const n of gltf.nodes.filter(n=>['shell','architecture'].includes(n.name))){
  const matrix=n.matrix?new T.Matrix4().fromArray(n.matrix):new T.Matrix4().compose(new T.Vector3(...(n.translation||[0,0,0])),new T.Quaternion(...(n.rotation||[0,0,0,1])),new T.Vector3(...(n.scale||[1,1,1])))
  for(const p of gltf.meshes[n.mesh].primitives){
   const a=gltf.accessors[p.attributes.POSITION],P=read(p.attributes.POSITION,3),I=read(p.indices,1),vmap=new Map(),seen=new Set(),ids=[]
   const base=gltf.materials[p.material]?.pbrMetallicRoughness?.baseColorFactor||[.8,.8,.8,1]
   const tint=base.slice(0,3).map(v=>srgb(v*(base[3]??1)+.72*(1-(base[3]??1))))
   for(let i=0;i<a.count;i++){
    const xyz=new T.Vector3(P(i,0),P(i,1),P(i,2)).applyMatrix4(matrix).toArray().map(x=>Math.round(x/units))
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
 }
 if(coords.length/3>=65536)throw Error('Loading mesh unexpectedly large')
 const base=sample(JSON.parse(readFileSync(root+'/home.json'))),doc=upgradeGeometry(upgradeLights(structuredClone(base)),base)
 const encode=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64')
 return {units,coords:encode(Int16Array.from(coords)),colors:encode(Uint8Array.from(colors)),indices:encode(Uint16Array.from(indices)),vertices:coords.length/3,triangles:indices.length/3,
  rooms:doc.rooms.map(({id,bounds,height})=>({id,bounds,height})),
  sizes:Object.fromEntries(['home.json','home.glb','walls.glb'].map(n=>[n,statSync(root+'/'+n).size]))}
}
