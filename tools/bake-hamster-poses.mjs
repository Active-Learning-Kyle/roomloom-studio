// Offline pose pass for the four lossless avatar lanes. Keep the approved
// source data intact. The runtime must never pay for fitting each vertex.
import { gunzipSync, gzipSync } from 'node:zlib'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { fitFeedingPose } from '../src/hamster-gestures.js'
const prefix='docs/cozy-model-preview/coat24-'
const raw=Buffer.alloc(32743432)
for(let lane=0;lane<4;lane++){
 const bytes=gunzipSync(readFileSync(prefix+'r24-'+lane+'.bin'))
 assert.equal(bytes.length,raw.length/4)
 for(let i=0,x=0;i<bytes.length;i++)raw[4*i+lane]=x=(x+bytes[i])&255
}
const loader=new GLTFLoader()
const decode=()=>loader.parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),'./')
const data=await decode()
fitFeedingPose(data.scene)
const length=raw.readUInt32LE(12),json=JSON.parse(raw.toString('utf8',20,20+length))
json.asset.extras={...json.asset.extras,poseFit31:true}
const checks=[]
data.scene.traverse(m=>{
 if(!m.isMesh||m.geometry.morphAttributes.position?.length!==63)return
 const info=data.parser.associations.get(m)
 const targets=json.meshes[info.meshes].primitives[info.primitives??0].targets
 for(const [i,t] of targets.entries())for(const key of ['POSITION','NORMAL']){
  const attr=json.accessors[t[key]],view=json.bufferViews[attr.bufferView]
  const a=m.geometry.morphAttributes[key.toLowerCase()][i].array
  assert.equal(attr.count*3,a.length)
  assert.equal(attr.componentType,5126)
  assert(!view.byteStride&&!attr.sparse&&a.every(Number.isFinite))
  const offset=28+length+(view.byteOffset||0)+(attr.byteOffset||0)
  Buffer.from(a.buffer,a.byteOffset,a.byteLength).copy(raw,offset)
  if(attr.min||attr.max){
   const low=[Infinity,Infinity,Infinity],high=low.map(()=>-Infinity)
   for(let n=0;n<a.length;n++){
    const dim=n%3;low[dim]=Math.min(low[dim],a[n]);high[dim]=Math.max(high[dim],a[n])
   }
   attr.min=low.map(v=>Math.floor(v*1e6)/1e6)
   attr.max=high.map(v=>Math.ceil(v*1e6)/1e6)
  }
  checks.push([m.name,key.toLowerCase(),i,a])
 }
})
const encoded=Buffer.from(JSON.stringify(json))
assert(encoded.length<=length)
raw.fill(32,20,20+length);encoded.copy(raw,20)
const check=await decode()
assert(check.asset.extras.poseFit31&&checks.length>=1008)
for(const [name,key,i,a] of checks){
 const b=check.scene.getObjectByName(name).geometry.morphAttributes[key][i].array
 assert.equal(b.length,a.length)
 assert(b.every((v,j)=>v===a[j]),name+' '+key+' '+i)
}
for(let lane=0;lane<4;lane++){
 const out=Buffer.alloc(raw.length/4)
 for(let i=0;i<out.length;i++)out[i]=raw[i*4+lane]-(i?raw[i*4+lane-4]:0)
 writeFileSync(prefix+'r31pose-'+lane+'.bin',gzipSync(out,{level:7}))
}
console.log('Verified',checks.length,'morph attributes')

