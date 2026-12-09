import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {hamsterCageModel,updateHamster} from '../src/home-detail-models.js'
import {CAGE_SIZE} from '../src/home-detail-layout.js'
import {TUBE_LENGTH,TUBE_GATES,tubeFrame} from '../src/hamster-tube-route.js'
import {safeHamsterPath} from '../src/hamster-motion.js'
import {PARK_STATIONS,habitatHeight} from '../src/hamster-habitat-terrain.js'
test('approved B updated village has connected actual play surfaces and detailed architecture',()=>{
 const g=hamsterCageModel(),names=['connected two-level play park','walkable carousel flower plaza','walkable upper lookout landing','walkable open sand garden','nursery — walk-in arch at existing nest','cream carnival skyline and clock landmark']
 for(const name of names){const p=g.getObjectByName(name);assert.ok(p,name);let meshCount=0,triangles=0;p.traverse(o=>{if(o.isMesh){meshCount++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3}});assert.ok(meshCount>=1&&triangles>250,name+' has actual complex 3D geometry')}
 const b=new T.Box3().setFromObject(g,true).getSize(new T.Vector3());assert.ok(b.x<CAGE_SIZE[0]+.003&&b.y<CAGE_SIZE[2]+.003&&b.z<CAGE_SIZE[1]+.003,JSON.stringify(b.toArray()));assert.ok(g.getObjectByName('transparent front').material.transparent)
 assert.ok(g.getObjectByName('care-water-fill'));assert.ok(g.getObjectByName('care-pellet-13'))
 g.updateMatrixWorld(true)
 const surfaces=[];g.traverse(o=>{if(o.name==='actual walkable station surface')surfaces.push(o)})
 for(const [name,p] of Object.entries(PARK_STATIONS)){
  const ray=new T.Raycaster(new T.Vector3(p.x,.11,p.z),new T.Vector3(0,-1,0),0,.11),hit=ray.intersectObjects(surfaces,false)[0]
  assert.ok(hit,name);assert.ok(Math.abs(hit.point.y-habitatHeight(p.x,p.z))<.0015,name)
  assert.ok(habitatHeight(p.x,p.z)>.05)
 }
})
test('carnival roof crossing is truly behind the front opening and both existing doors stay joined',()=>{
 const f=tubeFrame(TUBE_LENGTH/2);assert.equal(f.segment,'roof-crossing');assert.ok(f.center[2]<-.095);assert.ok(f.center[1]>.26);assert.ok(safeHamsterPath(TUBE_GATES.map(g=>[g.x,g.z])[0],TUBE_GATES.map(g=>[g.x,g.z])[1]))
 const g=hamsterCageModel();g.updateMatrixWorld(true)
 const nursery=g.getObjectByName('nursery — walk-in arch at existing nest')
 const ray=new T.Raycaster(new T.Vector3(.177,.051,-.052),new T.Vector3(0,0,-1),0,.022)
 assert.equal(ray.intersectObject(nursery,true).length,0,'true nursery doorway')
 assert.ok(g.getObjectByName('park-carousel-rotor'));assert.ok(g.getObjectByName('carousel supported roof arch'))
})
test('play route has actual headroom under the canopies and the rim-supported arches',()=>{
 const g=hamsterCageModel();g.updateMatrixWorld(true)
 const park=g.getObjectByName('connected two-level play park'),walk=[]
 for(const o of park.children)if(o.name!=='continuous walkable oak ramp and upper promenade')walk.push(o)
 // Ray through a full adult avatar's playable body volume above the
 // matched surface, using the real geometry rather than treating an empty
 // nav grid as proof of clearance.
 for(const [x,z] of [[0,.006],[0,.023],[0,.045],[0,.066],[0,.085],[-.058,.080],[.058,.078],[-.028,.078],[.028,.078]]){
  const y=habitatHeight(x,z)
  for(const [dx,dz] of [[0,0],[-.020,0],[.020,0],[0,.017],[0,-.017]]){
   const sx=x+dx,sz=z+dz,base=Math.max(y-.006,habitatHeight(sx,sz))
   const r=new T.Raycaster(new T.Vector3(sx,base+.005,sz),new T.Vector3(0,1,0),0,.050)
   assert.equal(r.intersectObjects(walk,true).length,0,'clear actual route volume at '+sx+','+sz)
  }
 }
})
