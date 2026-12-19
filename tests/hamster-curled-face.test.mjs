import {sleepRigPosition,sleepWarp} from '../src/hamster-sleep-rig.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {hamsterSculpt,animateHamsterSculpt,poseHamsterFarewell,getUnifiedRig} from '../src/hamster-sculpt.js'
const base={behavior:'sleep',phase:'perform',walking:false,x:0,y:0,z:0,heading:0,clock:0,scale:.58,bob:0}
test('all three fallback sculpt coats have a lower continuous sleeping mesh and closed eyelids',()=>{
 for(const coat of ['gray','white','gold']){
  const p=hamsterSculpt(coat);animateHamsterSculpt(p,{...base,behavior:'rest'},.07)
  const rig=getUnifiedRig(p),height=()=>{const box=new T.Box3(),v=new T.Vector3();rig.body.updateWorldMatrix(true,false)
   for(let i=0;i<rig.body.geometry.attributes.position.count;i++)box.expandByPoint(rig.body.getVertexPosition(i,v).applyMatrix4(rig.body.matrixWorld))
   return box.max.y-box.min.y}
  const awake=height()
  for(let k=0;k<24;k++)animateHamsterSculpt(p,{...base,clock:k*.07},.07)
  const active=p.children.find(o=>o.visible);assert.equal(active.name,'hamster-pose-unified');assert.equal(p.children.filter(o=>o.visible).length,1)
  const ratio=height()/awake
  assert.ok(ratio<.88&&ratio>.82,'supported prone to awake height '+ratio);assert.equal(active.children.filter(o=>o.name==='sleep-eyelid'&&o.visible).length,2)
  assert.ok(active.getObjectByName('sleep-nose-bubble').visible)
 }
})
test('breathing bubble stays on actual nose tip, pulses, then bursts briefly on waking',()=>{
 const p=hamsterSculpt('white');for(let k=0;k<24;k++)animateHamsterSculpt(p,{...base,clock:k*.07},.07)
 const m=p.getObjectByName('hamster-pose-unified'),bubble=m.getObjectByName('sleep-nose-bubble'),nose=m.getObjectByName('soft-triangular-nose')
 const tip=nose.position.clone().addScaledVector(new T.Vector3(0,0,1).applyQuaternion(nose.quaternion),nose.scale.z*.95)
 assert.ok(bubble.position.distanceTo(tip)<1e-8);let min=100,max=0
 for(let k=0;k<60;k++){animateHamsterSculpt(p,{...base,clock:1+k*.07},.07);min=Math.min(min,bubble.scale.x);max=Math.max(max,bubble.scale.x);assert.ok(bubble.position.distanceTo(tip)<1e-8)}
 assert.ok(max-min>.5);animateHamsterSculpt(p,{...base,behavior:'curious',clock:6},.05);assert.ok(p.userData.motion.sleepPop);assert.ok(!bubble.visible)
 const actual=p.children.find(o=>o.visible).getObjectByName('sleep-nose-pop');assert.ok(actual.visible);assert.equal(actual.children.filter(o=>o.name==='sleep-pop-drop').length,8)
 for(let k=0;k<12;k++)animateHamsterSculpt(p,{...base,behavior:'curious',clock:6+k*.07},.07)
 assert.ok(!p.userData.motion.sleepPop);for(const g of p.children)assert.ok(!g.getObjectByName('sleep-nose-pop').visible)
})
test('each X stroke is sampled from the exact eye surface with a constant small offset; rotates with the body',()=>{
 for(const coat of ['gray','white','gold']){
  const p=hamsterSculpt(coat);poseHamsterFarewell(p,{heading:.7,roll:Math.PI,floorY:.04,scale:.58});p.updateMatrixWorld(true)
  const q=p.getObjectByName('hamster-pose-unified'),eyes=q.children.filter(o=>o.name==='glossy-eye'),body=q.getObjectByName('continuous-sculpted-fur-body'),marks=q.children.filter(o=>o.name==='farewell-eye-cross')
  assert.equal(marks.length,2);assert.ok(new T.Vector3(0,1,0).applyQuaternion(p.quaternion).y<-.999);let lowest=Infinity,v=new T.Vector3();for(let k=0;k<body.geometry.attributes.position.count;k++){v.fromBufferAttribute(body.geometry.attributes.position,k).applyMatrix4(body.matrixWorld);lowest=Math.min(lowest,v.y)}assert.ok(Math.abs(lowest-.04)<.0002,'real back rests on bedding, not on the ears')
  for(let j=0;j<2;j++){const cross=marks[j];assert.equal(cross.userData.eyeIndex,j);assert.ok(cross.visible)
   for(const ribbon of cross.children){const geo=ribbon.geometry.attributes.position,samples=ribbon.userData.skinSamples;assert.equal(samples.length,geo.count)
    for(let k=0;k<geo.count;k++){assert.ok(samples[k]);const vertex=new T.Vector3().fromBufferAttribute(geo,k),surface=new T.Vector3(...samples[k]);assert.ok(Math.abs(vertex.distanceTo(surface)-.020)<1e-5);const world=vertex.clone().applyMatrix4(ribbon.matrixWorld),skin=surface.applyMatrix4(body.matrixWorld);assert.ok(world.distanceTo(skin)<.00012)}
   }
  }
 }
})

test('continuous walking-to-side-rest keeps identity, four-paw skin, ground contact and face attachments',()=>{
 const p=hamsterSculpt('gray'),quad=p.getObjectByName('hamster-pose-unified').getObjectByName('continuous-sculpted-fur-body'),sleep=p.getObjectByName('hamster-pose-unified'),skin=sleep.getObjectByName('continuous-sculpted-fur-body')
 assert.equal(skin.geometry.attributes.position.count,quad.geometry.attributes.position.count)
 assert.deepEqual(skin.geometry.index.array,quad.geometry.index.array)
 assert.equal(skin.geometry.morphAttributes.position.length,31)
 let previous=null,maxStep=0,seen=new Set(),tmp=new T.Vector3(),startBox=new T.Box3(),endBox=new T.Box3()
 for(let k=0;k<152;k++){
  const t=k/60,walking=t<.50,d=walking?.03*t:.015
  animateHamsterSculpt(p,{...base,behavior:walking?'explore':'sleep',phase:walking?'travel':'perform',walking,z:d,stride:d*145,clock:t,scale:1},1/60);p.updateMatrixWorld(true)
  const body=p.children.find(o=>o.visible).getObjectByName('continuous-sculpted-fur-body'),now=[];assert.equal(body,quad);let low=Infinity
  seen.add(p.userData.motion.pose)
  for(let i=0;i<body.geometry.attributes.position.count;i++){body.getVertexPosition(i,tmp).applyMatrix4(body.matrixWorld);assert.ok(tmp.toArray().every(Number.isFinite));now.push(tmp.clone());low=Math.min(low,tmp.y);if(k===0)startBox.expandByPoint(tmp);if(k===151)endBox.expandByPoint(tmp)}
  if(previous)for(let i=0;i<now.length;i++)maxStep=Math.max(maxStep,now[i].distanceTo(previous[i]))
  assert.ok(low>=-.0006,'no skin through ground')
  previous=now
 }
 assert.ok(maxStep<.006,'no large single-frame anatomical jump: '+maxStep)
 assert.ok(seen.has('quad')&&seen.has('sleep'));assert.ok(endBox.getSize(tmp).y<startBox.getSize(new T.Vector3()).y*.86)
 const front=sleepWarp(0,2.5,2.7,1),mid=sleepWarp(0,2.3,0,1),back=sleepWarp(0,2.3,-2.7,1)
 assert.ok((front[0]+back[0])/2-mid[0]>.48,'spine is curved, not a rigid roll')
 const bubble=sleep.getObjectByName('sleep-nose-bubble');const r=getUnifiedRig(p),nose=r.face.nose;assert.ok(bubble.position.distanceTo(nose.position.clone().addScaledVector(new T.Vector3(0,0,1).applyQuaternion(nose.quaternion),nose.scale.z*.95))<1e-8)
 assert.equal(sleep.children.filter(o=>o.name==='sculpted-ear').length,2)
})

test('sleep deformation remains orientation-preserving at intermediate stages and preserves triangulation',()=>{
 const p=hamsterSculpt('gray'),a=p.getObjectByName('hamster-pose-unified').getObjectByName('continuous-sculpted-fur-body').geometry.attributes.position
 let determinant=Infinity
 for(let frame=1;frame<=8;frame++)for(let i=0;i<a.count;i+=3){
  const q=new T.Vector3().fromBufferAttribute(a,i);q.z-=2.21;const v=sleepRigPosition(q,frame/8),basis=[]
  for(let j=0;j<3;j++){const n=q.clone();n.setComponent(j,n.getComponent(j)+.001);basis.push(sleepRigPosition(n,frame/8).sub(v).multiplyScalar(1000))}
  determinant=Math.min(determinant,basis[0].dot(basis[1].clone().cross(basis[2])))
 }
 assert.ok(determinant>.008,'continuous field must not fold over: '+determinant)
})

// The four byte lanes below belong to the shipped anatomical actor.
// Check the original 85% requirement on its two real, fully settled poses.
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
test('release geometry has lower, wider settled C and D poses and eight finite poses on each transition',()=>{
 const lanes=[0,1,2,3].map(i=>gunzipSync(readFileSync(new URL('../docs/cozy-model-preview/coat24-r35-'+i+'.bin',import.meta.url))))
 const bytes=Buffer.alloc(lanes[0].length*4)
 lanes.forEach((lane,k)=>{let n=0;for(let i=0;i<lane.length;i++)bytes[4*i+k]=(n+=lane[i])&255})
 const end=20+bytes.readUInt32LE(12),doc=JSON.parse(bytes.toString('utf8',20,end))
 const mesh=doc.meshes[doc.nodes.find(n=>/^New[ _]awake/.test(n.name)).mesh],primitive=mesh.primitives[0]
 function values(i){
  const a=doc.accessors[i],b=doc.bufferViews[a.bufferView]
  assert.equal(a.componentType,5126);assert.equal(a.type,'VEC3')
  return new Float32Array(bytes.buffer,bytes.byteOffset+end+8+(b.byteOffset||0)+(a.byteOffset||0),a.count*3)
 }
 const base=values(primitive.attributes.POSITION)
 function span(axis,delta){
  let lo=Infinity,hi=-Infinity
  for(let i=axis;i<base.length;i+=3){const v=base[i]+(delta?delta[i]:0);lo=Math.min(lo,v);hi=Math.max(hi,v)}
  assert.ok(Number.isFinite(hi-lo));return hi-lo
 }
 for(const family of ['Prone sleep C ','Supine sleep D ']){
  const steps=mesh.extras.targetNames.flatMap((s,i)=>s.startsWith(family)?[values(primitive.targets[i].POSITION)]:[])
  assert.equal(steps.length,8)
  for(const delta of steps)for(const axis of [0,1,2])assert.ok(span(axis,delta)>0)
  assert.ok(span(1,steps.at(-1))<.85*span(1))
  assert.ok(span(0,steps.at(-1))>span(0))
 }
})
