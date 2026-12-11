import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {sleepTraits,sleepBubbleState} from '../src/hamster-sleep-traits.js'
import {hamsterSculpt,animateHamsterSculpt,getUnifiedRig} from '../src/hamster-sculpt.js'
import {createSocialHabitat} from '../src/hamster-social-motion.js'
import {defaultCare} from '../src/hamster-care.js'
test('independent sleep bubble patterns burst and reform without synchronization',()=>{
 const traits=['a','b','c'].map(sleepTraits);assert.equal(new Set(traits.map(t=>t.rate)).size,3);let popped=[0,0,0],formed=[0,0,0]
 for(let i=0;i<600;i++){const t=i/30,b=traits.map(p=>sleepBubbleState(p,t,t));b.forEach((p,j)=>{popped[j]+=p.pop;formed[j]+=p.visible;assert.ok(p.size>0&&p.size<1.5)})}assert.ok(popped.every(Boolean)&&formed.every(Boolean));assert.ok(new Set(traits.map(x=>x.burstEvery)).size===3)
})
test('three individually settled sleep stances retain one skin, closed eyes and floor support, then wake',()=>{
 for(const stance of ['curl','prone','belly']){const p=hamsterSculpt('gold','test-'+stance,1),r=getUnifiedRig(p),uuid=r.body.geometry.uuid;let bubbles=0,pops=0;for(let k=0;k<360;k++){const t=k/30,m=animateHamsterSculpt(p,{behavior:'sleep',sleepPose:stance,phase:'perform',clock:t,scale:1},1/30);assert.equal(m.meshIdentity,uuid);bubbles+=m.bubbleVisible;pops+=m.bubblePop;if(k>60){p.updateMatrixWorld(true);let ly=Infinity;const v=new T.Vector3();for(let j=0;j<r.template.N;j++){r.body.getVertexPosition(j,v);r.body.localToWorld(v);ly=Math.min(ly,v.y)}assert.ok(ly>=-.0003&&ly<.0025,stance+' body support: '+ly);assert.equal(r.face.lids.filter(o=>o.visible).length,2)}}assert.ok(bubbles>50&&pops>0);for(let k=0;k<60;k++)animateHamsterSculpt(p,{behavior:'wake',phase:'idle',clock:12+k/30,scale:1},1/30);assert.ok(Math.abs(r.state.roll)<.001&&r.state.curl<.001);assert.ok(!r.face.bubble.visible)}
})
test('autonomous managed sleepers choose reachable nearby buddies while keeping normal navigation safety',()=>{
 let group=0;const stances=new Set()
 for(const seed of [601,743,902,1219]){const s=defaultCare(),m=createSocialHabitat(seed,{managed:true,residents:s.residents,layout:s.layout,consume:()=>true});for(let k=0;k<5000;k++){const a=m.advance(.07).agents;for(const p of a){if(p.behavior==='sleep'&&p.phase==='perform')stances.add(p.sleepPose)}if(a.length===2){assert.ok(Math.hypot(a[0].x-a[1].x,a[0].z-a[1].z,a[0].y-a[1].y)>=a[0].radius+a[1].radius+.00699);if(a.every(p=>p.behavior==='sleep'&&p.phase==='perform')&&a.some(p=>p.sleepBuddy))group++}}}assert.ok(group>100);assert.deepEqual([...stances].sort(),['belly','curl','prone'])
})
