import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {BREEDS,VARIETIES,COATS,FURS} from '../src/hamster-appearance.js'
import {hamsterSculpt,animateHamsterSculpt,getUnifiedRig,applyUnifiedPose} from '../src/hamster-sculpt.js'
import {createUnifiedGeometry} from '../src/hamster-unified-geometry.js'
import {displayScale} from '../src/hamster-care.js'
test('all 600 selectable breed/coat/fur combinations share a fixed, finite indexed skin and fitted morph bounds',()=>{
 let count=0
 for(const breed of BREEDS)for(const color of COATS)for(const fur of FURS){
  const {geometry:g,template:t}=createUnifiedGeometry({breed:breed.id,color:color.id,fur:fur.id});
  assert.equal(g.attributes.position.count,1490);assert.equal(g.index.count/3,2976);assert.equal(g.morphAttributes.position.length,31)
  assert.equal(g.attributes.color.count,t.N);assert.ok(g.attributes.color.array.every(Number.isFinite));assert.ok(g.boundingBox.getSize(new T.Vector3()).length()<14.25);const crawling=new T.Box3().setFromBufferAttribute(g.attributes.position).getSize(new T.Vector3()),standing=new T.Box3().setFromArray(t.u).getSize(new T.Vector3());assert.ok(Math.abs(crawling.z-standing.y)/standing.y<.05,'standing and crawling retain axial body length')
  assert.equal(g.attributes.footPaint.count,t.N);count++
 }
 assert.equal(count,600)
})
test('27 appearances maintain single continuous skin, smooth motion, ground support, and finite shape at young, adult and senior sizes',()=>{
 const kinds=['explore','curious','eat','wash','groom','dig','drink','sandbath','stretch','carry','sleep','rest','swim','steal','collect','unload','wheel','tube','hand-feed','held','hand-pet','courtship','dispute','play'];
 const v=new T.Vector3(),p0={x:0,y:0,z:0,heading:0,phase:'perform',walking:false,scale:.58};let ticks=0
 for(const breed of VARIETIES){
  const profile={breed:breed.id,color:breed.defaultColor,fur:breed.defaultFur},pet=hamsterSculpt(profile.color,'variant-'+breed.id,1,profile),r=getUnifiedRig(pet),id=r.body.geometry.uuid;
  for(let [age,scale] of [[5,.34],[60,.58],[200,.56]]){
    for(const behavior of kinds){
      for(let k=0;k<16;k++){const clock=ticks++/30,m=animateHamsterSculpt(pet,{...p0,scale:scale*(breed.size||1),behavior,clock,walking:['explore','carry','tube'].includes(behavior),stride:clock*8},1/30);assert.equal(m.meshIdentity,id);assert.ok(r.buffer.every(Number.isFinite));assert.equal(pet.children.length,1);assert.equal(pet.scale.x,scale*(breed.size||1));}
      pet.updateMatrixWorld(true);let low=Infinity;
      for(let i=0;i<r.template.N;i++){r.body.getVertexPosition(i,v).applyMatrix4(r.body.matrixWorld);low=Math.min(low,v.y)}
      assert.ok(low>=-.0004,breed.id+' '+behavior+' '+low);assert.ok(Number.isFinite(low))
    }
  }
 }
 console.log('27 appearances, 3 age scales, 24 actions, '+ticks+' sampled animation frames')
})
test('mounted template clones bind independent live skin state before the first move, after which mesh identity is stable',()=>{
 const template=hamsterSculpt('gray','hamster-gray',.58,{breed:'classic',fur:'short'}),p=template.clone(true),q=template.clone(true)
 const s={behavior:'explore',phase:'travel',x:.1,y:.035,z:-.03,heading:.4,scale:.58,walking:true,stride:.25,clock:.25}
 const a=animateHamsterSculpt(p,s,1/60),body=getUnifiedRig(p).body
 assert.ok(a);assert.equal(p.position.x,.1);assert.equal(p.position.z,-.03);assert.equal(p.children.length,1);assert.notEqual(body,template.getObjectByName('continuous-sculpted-fur-body'))
 animateHamsterSculpt(p,{...s,behavior:'held',walking:false,x:.23},1/60);assert.equal(getUnifiedRig(p).body,body);assert.equal(p.position.x,.23)
 const b=animateHamsterSculpt(q,{...s,x:-.1},1/60);assert.ok(b);assert.equal(q.position.x,-.1);assert.equal(p.position.x,.23);assert.notEqual(getUnifiedRig(p).face.lines[0].g,getUnifiedRig(q).face.lines[0].g)
})
test('each breed eyelid and farewell X follows exact deformed triangle coordinates and a tiny normal offset',()=>{
 const v=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),expected=new T.Vector3();
 let samples=0
 for(const breed of VARIETIES){
  const pet=hamsterSculpt(breed.defaultColor,'face-'+breed.id,.58,{breed:breed.id,fur:breed.defaultFur}),r=getUnifiedRig(pet);
  for(const pose of [{curl:.67,cheek:0,sleeping:true},{curl:1,cheek:1,sleeping:true},{rear:0,cheek:.24,dead:true},{rear:0,cheek:1,dead:true}]){
   applyUnifiedPose(pet,pose)
   const ribbons=pose.dead?r.face.crosses.flatMap(o=>o.children):r.face.lids;
   for(const o of ribbons){const p=o.geometry.attributes.position;
    for(let i=0;i<p.count;i++){
     const {indices:[ia,ib,ic],bary:[x,y,z],sign}=o.userData.bindings[i];
     assert.ok(Math.abs(x+y+z-1)<1e-6);assert.ok(Math.min(x,y,z)>-1e-5);
     a.fromArray(r.buffer,ia*3);b.fromArray(r.buffer,ib*3);c.fromArray(r.buffer,ic*3);
     expected.copy(a).multiplyScalar(x).addScaledVector(b,y).addScaledVector(c,z);
     v.fromBufferAttribute(p,i);assert.ok(Math.abs(v.distanceTo(expected)-.020)<2e-5);
     assert.ok(v.clone().sub(expected).dot(b.clone().sub(a).cross(c.clone().sub(a)).normalize())*sign>.0199);
     samples++
    }
   }
  }
 }
 console.log('Verified '+samples+' actual face ribbon vertices in altered cheeks and curled postures');
})
test('natural actions include explicit swimming/climbing, full sand roll, grain ownership and unpacking pouch',()=>{
 const p=hamsterSculpt('gold'),r=getUnifiedRig(p),id=r.body.uuid,s={x:0,y:0,z:0,heading:0,scale:.58,phase:'perform',walking:false};
 let clock=0,roll=0,m;
 const run=(behavior,n,extra={})=>{for(let j=0;j<n;j++){clock+=.05;m=animateHamsterSculpt(p,{...s,behavior,clock,...extra},.05);assert.equal(r.body.uuid,id);roll=Math.max(roll,Math.abs(r.last.roll||0))}return m}
 run('bath',120,{gestureEnvelope:1});assert.ok(roll>1.35);
 assert.equal(run('swim',30).locomotion,'swim');assert.equal(run('climb',30).locomotion,'climb');
 run('collect',30,{cheekAmount:1,foodRemaining:0});assert.equal(r.face.seed.visible,false);assert.ok(r.state.cheek>.5);
 run('collect',30,{cheekAmount:1,foodRemaining:.85});assert.equal(r.face.seed.visible,true);
 run('unload',90,{cheekAmount:.24,foodRemaining:0});assert.equal(r.face.seed.visible,false);assert.ok(r.state.cheek<.3);assert.ok(r.state.rear>.95);
})
