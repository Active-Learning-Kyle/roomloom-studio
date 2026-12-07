import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFileSync} from 'node:fs'
import {replaceKitchenWindow} from '../src/home-detail-models.js'
import {KITCHEN_WINDOW,kitchenWindowZ,SINK_BAY,SINK_DOOR_KEYS,sinkLeafBounds} from '../src/detail-kitchen-hinges.js'
import {measuredBedroomFrames} from '../src/home-detail-layout.js'
const bounds=o=>new T.Box3().setFromObject(o)
const near=(a,b)=>assert.ok(Math.abs(a-b)<.00001,a+' != '+b)
for(const [kind,file,rootName,fanName] of [['full','walls','shell','mesh_0_9'],['cutWalls','home','architecture','mesh_1_4']]){
 test(kind+' kitchen has two genuine equal glazing leaves, narrower side piers and an unchanged exhaust fan',async()=>{
  const data=readFileSync(new URL('../docs/'+file+'.glb',import.meta.url)),{scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
  const root=scene.getObjectByName(rootName),fan=root.getObjectByName(fanName),before=bounds(fan)
  replaceKitchenWindow(root,kind);replaceKitchenWindow(root,kind)
  const {z0,z1,mid}=KITCHEN_WINDOW
  near(kitchenWindowZ(4.83),4.83);near(kitchenWindowZ(6.63),6.63)
  assert.ok(z1-z0>.8)
  assert.deepEqual(bounds(fan),before)
  const g=root.getObjectByName('kitchen-double-window')
  assert.ok(g)
  const glass=['left','right'].map(side=>g.getObjectByName('kitchen-window-'+side+'-glass'))
  const [l,r]=glass.map(bounds)
  near(l.max.z,r.min.z);near(l.max.z-l.min.z,r.max.z-r.min.z)
  assert.ok(Math.abs(mid-SINK_BAY.mid)<.12)
  for(let i=0;i<2;i++){
   const b=bounds(glass[i]),side=i?'right':'left',z=(b.min.z+b.max.z)/2
   assert.ok(g.getObjectByName('kitchen-window-'+side+'-handle'))
   const ray=new T.Raycaster(new T.Vector3(2.44,1.35,z),new T.Vector3(1,0,0),0,.19)
   const hits=ray.intersectObject(root,true)
   assert.equal(hits[0]?.object.name,'kitchen-window-'+side+'-glass',side)
   assert.ok(!hits.some(h=>!h.object.name.startsWith('kitchen-window-')),'opaque wall behind '+side)
  }
  // Existing side-wall margins still contain tile/opaque wall.
  for(const z of [z0-.06,z1+.06]){
   const hits=new T.Raycaster(new T.Vector3(2.44,1.35,z),new T.Vector3(1,0,0),0,.19).intersectObject(root,true)
   assert.ok(hits.length&& !hits[0].object.name.startsWith('kitchen-window-'))
  }
 })
}
test('corrected jamb collision positions and two balanced sink doors',()=>{
 const frames=[[0,0,0,0,0,0],[0,0,0,0,0,0],[0,0,0,0,0,0],[2.492,.96,5.61,2.548,2.18,5.65],[2.492,.96,6.22,2.548,2.18,6.26]]
 const updated=measuredBedroomFrames({detailRevision:5},'kitchen',frames)
 near(updated[3][2],KITCHEN_WINDOW.z0);near(updated[4][5],KITCHEN_WINDOW.z1)
 assert.equal(SINK_DOOR_KEYS.length,2)
 const [a,b]=SINK_DOOR_KEYS.map(sinkLeafBounds)
 near(a[3]-a[1],b[3]-b[1]);near(b[1]-a[3],SINK_BAY.gap)
})
