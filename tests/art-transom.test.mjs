import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFileSync} from 'node:fs'
import {artCatalog,artSpecs} from '../src/art-catalog.js'
import {model} from '../src/models.js'
import {mounts} from '../src/layout.js'
import {replaceHallTransom,HALL_TRANSOM} from '../src/home-detail-models.js'
test('catalog adds 24 uniquely named wall artworks and 16 real decorative sculptures with appropriate mounts',()=>{
 assert.equal(artCatalog.length,40);assert.equal(new Set(artCatalog.map(i=>i.asset)).size,40)
 const wall=artCatalog.filter(i=>i.type==='art'),decor=artCatalog.filter(i=>i.type==='small')
 assert.equal(wall.length,24);assert.equal(decor.length,16)
 assert.ok(wall.every(i=>mounts(i.type).includes('wall')&&i.palette.length===4))
 assert.ok(decor.every(i=>mounts(i.type).includes('top')))
 for(const item of decor){
  const root=model(item),b=new T.Box3().setFromObject(root),d=b.getSize(new T.Vector3())
  assert.ok([d.x,d.y,d.z].every(v=>Math.abs(v-1)<.0001),item.asset)
  let vertices=0;root.traverse(o=>{if(o.isMesh)vertices+=o.geometry.attributes.position.count})
  assert.ok(vertices>=24,item.asset)
 }
})
test('hall transom uses one continuous frosted pane and neither of the two old internal bars remains on the actual GLB',async()=>{
 const data=readFileSync(new URL('../docs/walls.glb',import.meta.url)),{scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
 const root=scene.getObjectByName('shell')
 replaceHallTransom(root);replaceHallTransom(root)
 const pane=root.getObjectByName('hall-transom-frosted-pane'),b=new T.Box3().setFromObject(pane)
 assert.ok(pane.material.transparent&&pane.material.opacity>.5&&pane.material.opacity<1)
 assert.deepEqual(b.min.toArray().map(v=>+v.toFixed(4)),HALL_TRANSOM.min)
 assert.deepEqual(b.max.toArray().map(v=>+v.toFixed(4)),HALL_TRANSOM.max)
 let count=0;root.traverse(o=>{if(o.name==='hall-transom-frosted-pane')count++});assert.equal(count,1)
 // A ray across each old divider now reaches glass first, not wood; both outer
 // jambs remain untouched. Test rendered indexed triangles, not just AABBs.
 root.updateMatrixWorld(true)
 for(const x of [.25,.432,.57,.709,.90]){
  const ray=new T.Raycaster(new T.Vector3(x,2.16,2.88),new T.Vector3(0,0,1),0,.12)
  const hits=ray.intersectObject(root,true)
  assert.equal(hits[0]?.object.name,'hall-transom-frosted-pane',String(x))
 }
 for(const x of [.155,.982]){
  const ray=new T.Raycaster(new T.Vector3(x,2.16,2.88),new T.Vector3(0,0,1),0,.12)
  assert.notEqual(ray.intersectObject(root,true)[0]?.object.name,'hall-transom-frosted-pane')
 }
})
