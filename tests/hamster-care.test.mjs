import test from 'node:test'
import assert from 'node:assert/strict'
import {defaultCare,lifeStage,displayScale,addResident,adoptResident,advanceCare,birthReason,createCareStore,fillSupply,consumeSupply,moveSupply,habitatObstacles,validHabitatLayout,MAX_BREEDING_RESIDENTS,sendToNewHome,BIRTH_COOLDOWN,SPEEDS,ADULT_DAY,SENIOR_DAY} from '../src/hamster-care.js'
import {createSocialHabitat} from '../src/hamster-social-motion.js'
import {safeHamsterPoint,safeHamsterPath} from '../src/hamster-motion.js'
import {TUBE_GATES,TUBE_SEGMENTS} from '../src/hamster-tube-route.js'
import {prepareProjectionScreen,projectorSolids,SCREEN_ID} from '../src/home-detail-layout.js'
import {projectorModel,setProjectorFraction} from '../src/home-detail-models.js'
import * as T from 'three'
const ready=s=>{s.day=Math.max(s.day,...s.residents.map(p=>p.cooldownUntil||0));fillSupply(s,'food');fillSupply(s,'water')}
const advanceDays=(s,days)=>{const seconds=days*SPEEDS[s.speed];for(let i=0;i<Math.ceil(seconds/2);i++)advanceCare(s,Math.min(2,seconds-i*2),true)}
test('explicit birth adds exactly one, requires adults and cooldown; at most twenty, rare gold',()=>{
 const s=defaultCare();assert.equal(s.residents.length,2);assert.equal(addResident(s,()=>.05).resident.color,'gold');assert.equal(s.residents.length,3)
 assert.equal(addResident(s).reason,'cooldown')
 for(let i=0;i<MAX_BREEDING_RESIDENTS-3;i++){ready(s);assert.ok(addResident(s,()=>.5).ok)}
 assert.equal(s.residents.length,MAX_BREEDING_RESIDENTS);assert.equal(addResident(s).reason,'breeding-full')
 assert.equal(new Set(s.residents.map(p=>p.id)).size,MAX_BREEDING_RESIDENTS)
 s.residents=[s.residents[2]];ready(s);assert.equal(addResident(s).reason,'adults')
})
test('active game time only; healthy seniors live and rehoming opens breeding capacity',()=>{
 const s=defaultCare();s.speed='1x';const b=addResident(s,()=>.4).resident
 const before=b.age;advanceCare(s,1e9,false);assert.equal(b.age,before)
 advanceDays(s,ADULT_DAY);fillSupply(s,'food');fillSupply(s,'water');b.sex='male';assert.equal(lifeStage(b),'adult');assert.ok(displayScale(b)>.5)
 s.residents[0].age=SENIOR_DAY-.01;advanceDays(s,.02);assert.equal(lifeStage(s.residents[0]),'senior')
 for(let i=0;i<MAX_BREEDING_RESIDENTS-3;i++){ready(s);assert.ok(addResident(s,()=>.5).ok)}
 const old=s.residents[0];old.age=old.life-.015;advanceDays(s,.03);assert.ok(s.residents.includes(old));assert.ok(old.age>old.life);assert.ok(sendToNewHome(s,[old.id]).ok);assert.deepEqual(s.records[0].name,old.name);assert.equal(s.records[0].stage,'senior');assert.equal(s.records[0].cause,'adopted')
 ready(s);assert.ok(addResident(s,()=>.9).ok);assert.equal(s.residents.length,MAX_BREEDING_RESIDENTS)
})
test('empty habitat stays recoverable with one adult at a time, no automatic repopulation',()=>{
 const s=defaultCare();s.residents=[];assert.equal(birthReason(s),'adults');assert.ok(adoptResident(s).ok);assert.ok(adoptResident(s).ok);assert.equal(adoptResident(s).reason,'adopt');assert.equal(s.residents.length,2)
})
test('refills and snack consumption never overdraw',()=>{const s=defaultCare();assert.ok(consumeSupply(s,'food',5));assert.equal(s.food,75);assert.ok(fillSupply(s,'food'));assert.equal(s.food,100);s.water=1;assert.equal(consumeSupply(s,'water',2),false);assert.equal(s.water,1);assert.ok(fillSupply(s,'water'));assert.equal(s.water,100)})
test('safe slots permit real movement and reject overlap, every accepted slot leaves both tube portals connected',()=>{
 const s=defaultCare();assert.ok(validHabitatLayout(s.layout));assert.ok(moveSupply(s,'food',.095).ok);assert.ok(moveSupply(s,'toy',.025).ok);assert.ok(moveSupply(s,'water',-.035).ok);assert.equal(moveSupply(s,'food',.035).ok,false)
 assert.ok(safeHamsterPath([TUBE_GATES[0].x,TUBE_GATES[0].z],[TUBE_GATES[1].x,TUBE_GATES[1].z],.045,habitatObstacles(s.layout)))
 const before={...s.layout};assert.equal(moveSupply(s,'unknown',0).ok,false);assert.deepEqual(s.layout,before)
})
test('local care save restores roster and layout but never consumes offline time',()=>{
 const m=new Map(),storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)},store=createCareStore(storage)
 addResident(store.state,()=>.1);moveSupply(store.state,'food',.095);fillSupply(store.state,'water');store.changed()
 const copy=createCareStore(storage);assert.deepEqual(copy.state,store.state);copy.tick(100000,false);assert.deepEqual(copy.state,store.state);copy.state.residents[0].age+=.1;copy.changed();assert.equal(createCareStore(storage).state.residents[0].age,82.1)
})
test('ten actual animated residents occupy legal positions and can traverse the original seven tube sections plus ramps',()=>{
 const s=defaultCare(),m=createSocialHabitat(701,{managed:true,residents:s.residents,layout:s.layout,consume:()=>true})
 for(let i=0;i<8;i++){ready(s);assert.ok(addResident(s,()=>.5,p=>m.insertResident(p)).ok)}
 let segments=new Set(),last;const obs=habitatObstacles(s.layout)
 for(let k=0;k<3600;k++){const state=m.advance(.07);last=state;assert.equal(state.agents.length,10)
  for(const a of state.agents){if(a.tube)segments.add(a.tube.segment);if(!a.tube&&!a.wheelPhase&&!a.hidePhase)assert.ok(safeHamsterPoint(a.x,a.z,a.radius,obs))}
  for(let i=0;i<10;i++)for(let j=i+1;j<10;j++){const a=state.agents[i],b=state.agents[j];assert.ok(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)>=a.radius+b.radius+.00698)}
 }
 assert.ok(last.loopCount>0);for(const seg of TUBE_SEGMENTS)assert.ok(segments.has(seg.name));assert.ok(segments.has('left-ramp')&&segments.has('right-ramp'))
 const departed=s.residents.shift();m.syncResidents(s.residents);assert.ok(!m.advance(0).agents.some(p=>p.id===departed.id))
 ready(s);assert.ok(addResident(s,()=>.9,p=>m.insertResident(p)).reason==='adults') // only one adult remains
})
test('managed pair completes the bedding return as well as both tube directions with relocated accessories',()=>{
 const s=defaultCare();moveSupply(s,'food',.095);moveSupply(s,'toy',.025);moveSupply(s,'water',-.035)
 const m=createSocialHabitat(601,{managed:true,residents:s.residents,layout:s.layout,consume:()=>true});let a,dirs=new Set()
 for(let k=0;k<8000;k++){a=m.advance(.07);for(const p of a.agents)if(p.tube)dirs.add(p.tube.reverse)}
 assert.ok(a.fullLoopCount>0);assert.equal(dirs.size,2)
})
test('projector entry applies closed geometry to stale saved flags and preserves every unrelated field',()=>{
 const i={id:SCREEN_ID,asset:SCREEN_ID,open:true,name:'screen',x:2,size:[1.78,.072,1.34]},other={id:'other',open:true,x:5}
 const d={items:[i,other]};i.solids=projectorSolids(i);prepareProjectionScreen(d);assert.equal(i.open,false);assert.equal(i.solids.length,1);assert.deepEqual(other,{id:'other',open:true,x:5})
 const m=projectorModel(),cloth=m.getObjectByName('screen-fabric'),bar=m.getObjectByName('screen-weight');assert.equal(cloth.visible,false);assert.equal(cloth.material.color.getHexString(),'a9aaa7')
 assert.ok(new T.Box3().setFromObject(bar).min.y>1.23)
 setProjectorFraction(m,1);assert.ok(cloth.visible);assert.ok(new T.Box3().setFromObject(cloth).min.y<.04);setProjectorFraction(m,0);assert.equal(cloth.visible,false);assert.ok(new T.Box3().setFromObject(bar).min.y>1.23)
})
test('saved ten adults restore as ten nonoverlapping bodies with relocated supplies',()=>{
 const s=defaultCare();for(let i=0;i<8;i++){ready(s);addResident(s,()=>.5)}for(const p of s.residents)p.age=ADULT_DAY+10
 moveSupply(s,'food',.095);moveSupply(s,'toy',.025);moveSupply(s,'water',-.035)
 for(const seed of [2,5,7,80,99,104,601,701,901,1001]){
  const m=createSocialHabitat(seed,{managed:true,residents:s.residents,layout:s.layout,consume:()=>true}),a=m.advance(0).agents;assert.equal(a.length,10)
  for(let i=0;i<10;i++){assert.ok(safeHamsterPoint(a[i].x,a[i].z,a[i].radius,habitatObstacles(s.layout)));for(let j=i+1;j<10;j++)assert.ok(Math.hypot(a[i].x-a[j].x,a[i].z-a[j].z)>=a[i].radius+a[j].radius+.00699)}
 }
})
test('unavailable storage reports failure rather than claiming the care save succeeded',()=>{const s=createCareStore(null);s.state.food=100;assert.equal(s.changed(),false);assert.equal(s.saved,false)})
