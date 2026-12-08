import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {TUBE,TUBE_GATES,TUBE_LENGTH,TUBE_TRAVEL_LENGTH,TUBE_SEGMENTS,RAMP_LENGTH,tubeFrame,tubeTravelPose,tubeCenterDistance} from '../src/hamster-tube-route.js'
import {virtualTubeModel} from '../src/hamster-tube-model.js'
import {hamsterSculpt,animateHamsterSculpt} from '../src/hamster-sculpt.js'
import {safeHamsterPath} from '../src/hamster-motion.js'

test('continuous annular open-bore tunnel, connected direction frames and two real access ramps',()=>{
 const gate=TUBE_GATES.map(p=>[p.x,p.z]);assert.ok(safeHamsterPath(gate[0],gate[1]));assert.ok(safeHamsterPath(gate[1],gate[0]))
 const model=virtualTubeModel(),b=new T.Box3().setFromObject(model);assert.ok(b.min.x>-.270&&b.max.x<.270&&b.min.z>-.167&&b.max.z<.167&&b.max.y<.345)
 model.updateMatrixWorld(true);const shell=model.getObjectByName('open-bore acrylic tube')
 for(const d of [0,TUBE_LENGTH]){
  const f=tubeFrame(d),p=new T.Vector3(...f.center),t=new T.Vector3(...f.tangent).multiplyScalar(d===0?1:-1);const origin=p.clone().addScaledVector(t,-.012)
  const ray=new T.Raycaster(origin,t,0,.018);assert.equal(ray.intersectObject(shell,false).length,0,'portal bore is not capped')
 }
 for(const rev of [false,true]){
  const first=tubeTravelPose(0,rev),last=tubeTravelPose(TUBE_TRAVEL_LENGTH,rev);assert.deepEqual(first.foot,[TUBE_GATES[rev?1:0].x,TUBE.bedding,TUBE.gateZ]);assert.deepEqual(last.foot,[TUBE_GATES[rev?0:1].x,TUBE.bedding,TUBE.gateZ])
  let prev=first,sections=new Set()
  for(let k=1;k<=1000;k++){const f=tubeTravelPose(k*TUBE_TRAVEL_LENGTH/1000,rev);sections.add(f.segment);assert.ok(new T.Vector3(...f.foot).distanceTo(new T.Vector3(...prev.foot))<.004);assert.ok(Math.abs(new T.Vector3(...f.tangent).dot(new T.Vector3(...f.up)))<1e-7);assert.ok(new T.Vector3(...f.tangent).dot(new T.Vector3(...prev.tangent))>.99);prev=f}
  for(const p of TUBE_SEGMENTS)assert.ok(sections.has(p.name));assert.equal(sections.size,9)
 }
})
test('actual animated adult and young skin vertices clear the virtual bore through every bend, both travel directions',()=>{
 let max=0
 for(const scale of [1,.57]){
  const pet=hamsterSculpt('gray','hamster-test',scale),v=new T.Vector3()
  for(const reverse of [false,true])for(let i=1;i<53;i++){
   const f=tubeTravelPose(RAMP_LENGTH+TUBE_LENGTH*i/53,reverse)
   animateHamsterSculpt(pet,{color:'gray',role:scale===1?'father':'baby',scale,x:f.foot[0],y:f.foot[1],z:f.foot[2],tube:f,tubePhase:'traversing',behavior:'tube',phase:'perform',walking:true,stride:i*.53,clock:i*.07,bob:0},.07)
   pet.updateMatrixWorld(true)
   pet.children.find(o=>o.visible).traverse(m=>{if(!m.isMesh||!m.visible)return;const p=m.geometry.attributes.position;for(let n=0;n<p.count;n+=3){m.getVertexPosition(n,v);v.applyMatrix4(m.matrixWorld);if(v.z<TUBE.z0&&v.y<.115&&Math.abs(v.x)>.105)continue;const distance=tubeCenterDistance(v.toArray());max=Math.max(max,distance);assert.ok(distance<TUBE.inner-.002,'mesh within inner bore: '+f.segment)}})
  }
 }
 assert.ok(max>.02)
})
