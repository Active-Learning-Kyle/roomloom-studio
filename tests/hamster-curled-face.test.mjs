import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {hamsterSculpt,animateHamsterSculpt,poseHamsterFarewell} from '../src/hamster-sculpt.js'
const base={behavior:'sleep',phase:'perform',walking:false,x:0,y:0,z:0,heading:0,clock:0,scale:.58,bob:0}
test('all three real sculpt coats have a rounder independent sleeping mesh and closed eyelids',()=>{
 for(const coat of ['gray','white','gold']){
  const p=hamsterSculpt(coat);for(let k=0;k<12;k++)animateHamsterSculpt(p,{...base,clock:k*.07},.07)
  const active=p.children.find(o=>o.visible);assert.equal(active.name,'hamster-pose-sleep');assert.equal(p.children.filter(o=>o.visible).length,1)
  const body=active.getObjectByName('continuous-sculpted-fur-body'),s=new T.Box3().setFromBufferAttribute(body.geometry.attributes.position).getSize(new T.Vector3())
  const old=p.getObjectByName('hamster-pose-quad').getObjectByName('continuous-sculpted-fur-body'),q=new T.Box3().setFromBufferAttribute(old.geometry.attributes.position).getSize(new T.Vector3())
  assert.ok(s.z/s.x<1.24&&s.z/s.x<q.z/q.x);assert.equal(body.children.filter(o=>o.name==='sleep-eyelid'&&o.visible).length,2)
  assert.ok(active.getObjectByName('sleep-nose-bubble').visible)
 }
})
test('breathing bubble stays on actual nose tip, pulses, then bursts briefly on waking',()=>{
 const p=hamsterSculpt('white');for(let k=0;k<12;k++)animateHamsterSculpt(p,{...base,clock:k*.07},.07)
 const m=p.getObjectByName('hamster-pose-sleep'),bubble=m.getObjectByName('sleep-nose-bubble'),nose=m.getObjectByName('soft-triangular-nose')
 const tip=nose.position.clone().add(new T.Vector3(0,0,.157).applyQuaternion(nose.quaternion))
 assert.ok(bubble.position.distanceTo(tip)<1e-8);let min=100,max=0
 for(let k=0;k<60;k++){animateHamsterSculpt(p,{...base,clock:1+k*.07},.07);min=Math.min(min,bubble.scale.x);max=Math.max(max,bubble.scale.x);assert.ok(bubble.position.distanceTo(tip)<1e-8)}
 assert.ok(max-min>.7);animateHamsterSculpt(p,{...base,behavior:'curious',clock:6},.05);assert.ok(p.userData.motion.sleepPop);assert.ok(!bubble.visible)
 const actual=p.children.find(o=>o.visible).getObjectByName('sleep-nose-pop');assert.ok(actual.visible);assert.equal(actual.children.filter(o=>o.name==='sleep-pop-drop').length,8)
 for(let k=0;k<12;k++)animateHamsterSculpt(p,{...base,behavior:'curious',clock:6+k*.07},.07)
 assert.ok(!p.userData.motion.sleepPop);for(const g of p.children)assert.ok(!g.getObjectByName('sleep-nose-pop').visible)
})
test('each X stroke is sampled from the exact eye surface with a constant small offset; rotates with the body',()=>{
 for(const coat of ['gray','white','gold']){
  const p=hamsterSculpt(coat);poseHamsterFarewell(p,{heading:.7,roll:Math.PI,floorY:.04,scale:.58});p.updateMatrixWorld(true)
  const q=p.getObjectByName('hamster-pose-quad'),eyes=q.children.filter(o=>o.name==='glossy-eye'),body=q.getObjectByName('continuous-sculpted-fur-body'),marks=body.children.filter(o=>o.name==='farewell-eye-cross')
  assert.equal(marks.length,2);assert.ok(new T.Vector3(0,1,0).applyQuaternion(p.quaternion).y<-.999);let lowest=Infinity,v=new T.Vector3();for(let k=0;k<body.geometry.attributes.position.count;k++){v.fromBufferAttribute(body.geometry.attributes.position,k).applyMatrix4(body.matrixWorld);lowest=Math.min(lowest,v.y)}assert.ok(Math.abs(lowest-.04)<.00015,'real back rests on bedding, not on the ears')
  for(let j=0;j<2;j++){const cross=marks[j];assert.deepEqual(cross.userData.eyeSurface,eyes[j].userData.eyeSurface);assert.ok(cross.visible)
   for(const ribbon of cross.children){const geo=ribbon.geometry.attributes.position,samples=ribbon.userData.skinSamples;assert.equal(samples.length,geo.count)
    for(let k=0;k<geo.count;k++){assert.ok(samples[k]);const vertex=new T.Vector3().fromBufferAttribute(geo,k),surface=new T.Vector3(...samples[k]);assert.ok(Math.abs(vertex.distanceTo(surface)-.019)<1e-5);const world=vertex.clone().applyMatrix4(ribbon.matrixWorld),skin=surface.applyMatrix4(body.matrixWorld);assert.ok(world.distanceTo(skin)<.00012)}
   }
  }
 }
})
