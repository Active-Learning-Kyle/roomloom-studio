import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {sample,validDoc,fits} from '../src/layout.js'
import {detailedSample} from '../src/home-detail-layout.js'
import {addImmersiveFixtures,availableNearActions,comfortPose,proximityTarget,DEVICE_SPECS} from '../src/cozy-immersive.js'
import {deviceProxyModel,animateDevice,updateDeviceState,installToiletLid} from '../src/cozy-device-effects.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const base=()=>detailedSample(sample(JSON.parse(readFileSync(new URL('../docs/home.json',import.meta.url),'utf8'))))
test('device migration adds only fixed non-solid proxies and leaves shower-side toilet edge constant',()=>{
 const d=base(),toilet=d.items.find(i=>i.id==='fixed-5'),edge=toilet.z-toilet.size[1]/2
 const old=d.items.length;addImmersiveFixtures(d);addImmersiveFixtures(d)
 assert.equal(d.items.length,old+DEVICE_SPECS.length);assert.ok(validDoc(d))
 assert.ok(Math.abs(toilet.z-toilet.size[1]/2-edge)<1e-8)
 assert.equal(toilet.size[1],.47)
 for(const i of d.items.filter(x=>x.immersiveDevice))assert.equal(i.solids[0][3]+i.solids[0][4]+i.solids[0][5],0)
})
test('all real seats and sofas have valid eye poses, bed is lie-only, proximity chooses one reachable same-room target',()=>{
 const d=addImmersiveFixtures(base())
 for(const id of ['living-sofa','closet-seat','bed-bed','closet-chair','living-stool','bed-vanity-chair','fixed-5']){
  const i=d.items.find(x=>x.id===id),r=d.rooms.find(x=>x.id===i.room)
  const actions=availableNearActions(i);assert.ok(actions.length)
  for(const a of actions.filter(a=>['sit','lie'].includes(a.key))){
   const p=comfortPose(i,a.key,r);assert.ok(p&&p.position.every(Number.isFinite));assert.ok(p.position[1]>.35&&p.position[1]<1.6)
   assert.ok(p.stand[0]>=r.bounds[0]&&p.stand[2]>=r.bounds[1])
   assert.equal(proximityTarget([i],r.id,[i.x,1.58,i.z],0)?.id,id)
   assert.equal(proximityTarget([i],'other',[i.x,1.58,i.z],0),null)
  }
 }
 assert.deepEqual(availableNearActions(d.items.find(x=>x.id==='living-sofa')).map(x=>x.key),['sit','lie'])
})
test('tap, exhaust and AC model effects animate only when powered; actual toilet hinge opens and closes',async()=>{
 const d=addImmersiveFixtures(base())
 for(const i of d.items.filter(x=>x.immersiveDevice)){
  const root=deviceProxyModel(i);assert.equal(root.getObjectByName('cozy-device-effect').visible,false)
  i.powered=true;updateDeviceState(root,i);assert.equal(root.getObjectByName('cozy-device-effect').visible,true)
  assert.equal(animateDevice(root,i,500),true)
  i.powered=false;updateDeviceState(root,i);assert.equal(animateDevice(root,i,1000),false)
 }
 const data=readFileSync(new URL('../docs/home.glb',import.meta.url)),{scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
 const obj=scene.getObjectByName('fixed-5');assert.ok(installToiletLid(obj))
 const i=d.items.find(x=>x.id==='fixed-5');i.lidOpen=true;updateDeviceState(obj,i);assert.ok(obj.getObjectByName('cozy-toilet-lid').rotation.z<-1)
 i.lidOpen=false;updateDeviceState(obj,i);assert.equal(obj.getObjectByName('cozy-toilet-lid').rotation.z,0)
})

 test('visible and hidden virtual effects never steal raycasts from furniture',()=>{
  for(const i of addImmersiveFixtures(base()).items.filter(x=>x.immersiveDevice)){
   const node=deviceProxyModel(i);node.updateMatrixWorld(true);const ray=new T.Raycaster(new T.Vector3(0,.5,3),new T.Vector3(0,0,-1));
   for(const power of [false,true]){i.powered=power;updateDeviceState(node,i);assert.deepEqual([...new Set(ray.intersectObject(node,true).map(h=>h.object.name))],['device-hit'])}
  }
 })
