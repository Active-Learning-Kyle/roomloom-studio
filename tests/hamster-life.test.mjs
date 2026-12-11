import test from 'node:test'
import assert from 'node:assert/strict'
import {defaultCare,advanceCare,createCareStore,lifeStage,displayScale,habitatObstacles} from '../src/hamster-care.js'
import {enrichResident,coatFromGenes,inheritGenes,beginPairing,advancePairing,lifePairReason,pairs,inviteUnrelated} from '../src/hamster-life.js'
import {createSocialHabitat} from '../src/hamster-social-motion.js'
import {safeHamsterPoint} from '../src/hamster-motion.js'
const seeds=[601,763,321]
const step=(state,m,dt=.05)=>{advanceCare(state,dt,true);m.syncResidents(state.residents);m.setPairing(state.pairing);const snap=m.advance(dt);const event=advancePairing(state,dt,true,state.pairing?.phase==='nesting'?m.nestReady():m.pairReady(),p=>m.insertResidentNearNest(p),()=>.25);return {snap,event}}
test('illustrative two-locus traits are inherited from both parents and white masks coat',()=>{
 const a=enrichResident({id:'a',role:'father',color:'gray'}),b=enrichResident({id:'b',role:'mother',color:'white'})
 assert.equal(coatFromGenes(inheritGenes(a.genes,b.genes,()=>0)),'gray')
 assert.equal(coatFromGenes(inheritGenes(a.genes,b.genes,()=>.99)),'white')
 let n=0;const g=inheritGenes(a.genes,b.genes,()=>[0,0,.99,.99][n++]);assert.equal(coatFromGenes(g),'gold')
})
test('pairing waits for an actual bonding display, nest time and a safe placement before one new baby',()=>{
 for(const seed of seeds){const s=defaultCare();s.autoPair=false;s.speed='2x';const m=createSocialHabitat(seed,{managed:true,residents:s.residents,layout:s.layout,consume:()=>true})
  assert.ok(beginPairing(s,()=>.3).ok);assert.equal(s.residents.length,2);assert.equal(lifePairReason(s),'nesting')
  let court=0,nest=false,born=false,young
  for(let i=0;i<2200;i++){const {snap,event}=step(s,m);if(snap.agents.filter(a=>a.behavior==='courtship').length===2)court++;if(s.pairing?.phase==='nesting')nest=true;for(const a of snap.agents)if(!a.tube&&!a.wheelPhase&&!a.hidePhase)assert.ok(safeHamsterPoint(a.x,a.z,a.radius,habitatObstacles(s.layout)));if(event?.stage==='birth'){young=event.resident;born=true;break}}
  assert.ok(court>24);assert.ok(nest&&born);assert.equal(s.residents.length,3);assert.equal(young.age,0);assert.equal(young.parents.length,2);assert.ok(['male','female'].includes(young.sex));assert.equal(young.color,coatFromGenes(young.genes));assert.ok(displayScale(young)<.4)
 }
})
test('old resident save preserves identity, age, lifespan, colour and adds genetics without offline birth',()=>{
 const original=defaultCare();const raw={...original,clockSchema:undefined,residents:original.residents.map(({sex,genes,bond,parents,...p})=>({...p,age:6,life:35})),autoPair:undefined,pairing:undefined}
 const s=createCareStore({getItem:()=>JSON.stringify(raw),setItem(){}}).state;assert.equal(s.residents[0].age,39);assert.equal(s.residents[0].life,186);assert.equal(s.autoPair,true);assert.equal(s.residents[0].sex,'male');assert.equal(s.residents[1].sex,'female');assert.ok(beginPairing(s).ok);const before=JSON.stringify(s);advancePairing(s,999,false,true,()=>true);assert.equal(JSON.stringify(s),before)
})
test('siblings and their direct parents cannot be paired; compatible partners and capacity are respected',()=>{
 const s=defaultCare();const a=enrichResident({id:'child1',age:38,color:'gray',sex:'male',parents:['oldA','oldB']}),b=enrichResident({id:'child2',age:38,color:'white',sex:'female',parents:['oldA','oldB']});s.residents=[a,b];assert.equal(pairs(s).length,0);assert.equal(lifePairReason(s),'partners');assert.ok(inviteUnrelated(s,()=>.99).ok);assert.ok(pairs(s).length>0)
 while(s.residents.length<20)s.residents.push(enrichResident({id:'extra'+s.residents.length,color:'gray',age:36}));assert.equal(beginPairing(s).reason,'breeding-full')
})
test('a tapped sleeping hamster safely wakes, turns and leaves other residents independent',()=>{
 const s=defaultCare(),m=createSocialHabitat(601,{managed:true,residents:s.residents,layout:s.layout,consume:()=>true})
 let target
 for(let i=0;i<1500;i++){target=m.advance(.07).agents.find(a=>a.behavior==='sleep'&&!a.tube&&!a.wheelPhase&&!a.hidePhase);if(target)break}
 assert.ok(target);const h=target.heading;assert.ok(m.interact(target.id));let last;for(let k=0;k<16;k++)last=m.advance(.07).agents.find(a=>a.id===target.id);assert.ok(['wake','curious','alert','scurry'].includes(last.behavior));let moved=false;for(let k=0;k<180;k++){last=m.advance(.07).agents.find(a=>a.id===target.id);if(last.behavior==='scurry'&&last.walking){moved=true;break}}assert.ok(moved,'the awakened resident turns and actually walks away')
})
test('rest is the majority across independent seeded schedules, with real meals and navigation',()=>{
 let rest=0,all=0,beh=new Set()
 for(const seed of [601,743,902]){const s=defaultCare(),m=createSocialHabitat(seed,{managed:true,residents:s.residents,layout:s.layout,consume:()=>true});for(let i=0;i<7000;i++)for(const a of m.advance(.07).agents){beh.add(a.behavior);all++;if(['sleep','rest'].includes(a.behavior))rest++}}
 assert.ok(rest/all>.53, String(rest/all));for(const k of ['sleep','eat','drink','wheel','tube','play'])assert.ok(beh.has(k),k)
 console.log('resting fraction across three schedules:',(rest/all).toFixed(3))
})

import {hamsterSculpt,animateHamsterSculpt,setHamsterFarewellFace,poseHamsterFarewell} from '../src/hamster-sculpt.js'
test('sleep bubble pulses only while sleeping, and decorative X eyes are hidden on a live resident',()=>{
 const p=hamsterSculpt('white','test-pet'),s={behavior:'sleep',phase:'perform',walking:false,x:0,y:0,z:0,heading:0,clock:0,scale:.6,bob:0}
 for(let k=0;k<24;k++)animateHamsterSculpt(p,{...s,clock:k*.07},.07);const m=p.getObjectByName('hamster-pose-unified'),b=m.getObjectByName('sleep-nose-bubble');assert.ok(b.visible);const q=b.scale.x
 animateHamsterSculpt(p,{...s,clock:1.2},.07);assert.notEqual(b.scale.x,q);let xs=0;m.traverse(o=>{if(o.name==='farewell-eye-cross'&&o.visible)xs++});assert.equal(xs,0)
 animateHamsterSculpt(p,{...s,behavior:'curious',clock:2},.07);assert.equal(b.visible,false)
})

test('farewell face visibly has two X marks on the live pose and no normal eyes or bubble',()=>{
 const p=hamsterSculpt('gray','farewell-test'),m=p.getObjectByName('hamster-pose-unified')
 setHamsterFarewellFace(p);let x=0,eyes=0;m.traverse(o=>{if(o.name==='farewell-eye-cross'&&o.visible)x++;if(o.name==='glossy-eye'&&o.visible)eyes++});assert.equal(x,2);assert.equal(eyes,0);assert.equal(m.getObjectByName('sleep-nose-bubble').visible,false)
})

import * as T from 'three'
test('finished farewell is an actual inverted quadruped with four paws up, grounded on its back',()=>{
 const p=hamsterSculpt('gray','roll-test'),base=.08
 poseHamsterFarewell(p,{heading:.6,roll:Math.PI,floorY:base,scale:.58})
 assert.ok(p.getObjectByName('hamster-pose-unified').visible);assert.equal(p.children.length,1);assert.equal(p.userData.motion.rear,0)
 assert.ok(new T.Vector3(0,1,0).applyQuaternion(p.quaternion).y<-.999);assert.ok(p.position.y>base)
})
test('deprivation departure waits until a safe floor position; healthy age is not capped',()=>{
 const s=defaultCare();const p=s.residents[0];p.age=p.life-.0001;assert.deepEqual(advanceCare(s,2,true),[]);assert.ok(p.age>p.life);p.health=0;p.shortageDays=30;s.food=s.water=0
 assert.deepEqual(advanceCare(s,2,true,id=>id!==p.id),[]);assert.ok(s.residents.includes(p))
 assert.deepEqual(advanceCare(s,2,true,()=>true),[p.id])
})

test('a managed resident walks safely to a rest point and slows before settling',()=>{
 const s=defaultCare(),m=createSocialHabitat(601,{managed:true,residents:s.residents,layout:s.layout,consume:()=>true});const prev=new Map(),history=new Map();let passed=false
 for(let k=0;k<1500&&!passed;k++)for(const a of m.advance(.04).agents){
  const old=prev.get(a.id);prev.set(a.id,a)
  if(a.behavior==='sleep'&&a.phase==='travel'&&a.walking){const list=history.get(a.id)||[];if(old)list.push(Math.hypot(a.x-old.x,a.z-old.z));history.set(a.id,list);assert.ok(safeHamsterPoint(a.x,a.z,a.radius,habitatObstacles(s.layout)))}
  if(a.behavior==='sleep'&&a.phase==='perform'&&old?.phase==='travel'){const list=history.get(a.id)||[];if(list.length>5){const peak=Math.max(...list);assert.ok(list.at(-1)<peak*.62);passed=true}}
 }
 assert.ok(passed,'normal travel and eased final approach must precede sleep')
})
