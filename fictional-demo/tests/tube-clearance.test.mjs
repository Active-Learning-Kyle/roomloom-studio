import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {makeHabitat,newPet} from '../src/demo-models.js'
import {animateHamsterSculpt} from '../src/hamster-sculpt.js'
test('actual continuous adult hamster skin clears every sampled curve segment of the fictional tube',()=>{
 const h=makeHabitat(),p=newPet('gray');h.root.add(p);const samples=h.path.getSpacedPoints(600)
 let max=0
 for(let k=1;k<40;k++){const q=k/40,pose=h.tubePose(q,false,1)
  animateHamsterSculpt(p,{clock:0,behavior:'wander',phase:'travel',walking:true,tube:{right:[1,0,0],up:[0,1,0],tangent:[0,0,1]},color:'gray',scale:1,x:pose.p.x,y:pose.p.y,z:pose.p.z,heading:0,bob:0,stride:0},.1)
  p.quaternion.copy(pose.rotation);p.updateMatrixWorld(true)
  p.getObjectByName('hamster-pose-quad').traverse(o=>{if(!o.isMesh||!['continuous-sculpted-fur-body','sculpted-ear','soft-triangular-nose'].includes(o.name))return
   const v=new T.Vector3();for(let n=0;n<o.geometry.attributes.position.count;n+=12){v.fromBufferAttribute(o.geometry.attributes.position,n).applyMatrix4(o.matrixWorld);let d=Infinity;for(let j=Math.max(0,Math.floor(q*600)-35);j<=Math.min(600,Math.floor(q*600)+35);j++)d=Math.min(d,v.distanceTo(samples[j]));max=Math.max(max,d)}})
 }
 assert.ok(max<.083-.008,'inner bore clearance margin')
})
