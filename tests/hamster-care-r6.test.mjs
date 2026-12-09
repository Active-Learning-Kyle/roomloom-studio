import test from 'node:test'
import assert from 'node:assert/strict'
import {defaultCare,advanceCare,addResident,lifeStage,fillSupply,consumeSupply,remainingCooldown,sanitizeCare,copyLayout,previewSupply,replaceSupplyLayout,supplyPosition,validHabitatLayout,habitatObstacles,createCareStore,SPEEDS} from '../src/hamster-care.js'
import {beginPairing,lifePairReason,advancePairing} from '../src/hamster-life.js'
import {createSocialHabitat} from '../src/hamster-social-motion.js'
import {safeHamsterPath} from '../src/hamster-motion.js'
import {TUBE_GATES} from '../src/hamster-tube-route.js'
import {hamsterCageModel} from '../src/home-detail-models.js'
import {beginRefillEffect,tickRefillEffects,applySupplyPose} from '../src/hamster-care-effects.js'
const tick=(s,n,a=true,fn=()=>true)=>{let d=[];for(let t=0;t<n;t+=Math.min(1,n-t))d.push(...advanceCare(s,Math.min(1,n-t),a,fn));return d}
test('each speed uses 30 virtual days of cooldown and the same adult age',()=>{
 for(const speed of Object.keys(SPEEDS)){const s=defaultCare();s.speed=speed;const b=addResident(s,()=>.4).resident
  assert.equal(remainingCooldown(s),30);tick(s,29*SPEEDS[speed]);assert.ok(Math.abs(remainingCooldown(s)-1)<1e-6);const old=b.age;tick(s,600,false);assert.equal(b.age,old)
  assert.equal(lifeStage(b),'young');tick(s,SPEEDS[speed]);assert.equal(remainingCooldown(s),0);assert.equal(lifeStage(b),'adult')
 }
})
test('pairing is suspended when resources are unsafe, cancelled if a pending family loses supplies',()=>{
 const s=defaultCare();s.food=5;assert.equal(lifePairReason(s),'care');fillSupply(s,'food');assert.ok(beginPairing(s).ok);s.water=0
 assert.equal(advancePairing(s,1,true,true,()=>true).reason,'care');assert.equal(s.pairing,null);assert.equal(remainingCooldown(s),3)
})
test('individual shortage grace, staged deaths, rescue and immutable offline state',()=>{
 const s=defaultCare();s.speed='10x';s.autoPair=false;s.food=0;s.water=0;for(const p of s.residents)p.life=300
 tick(s,18);assert.ok(s.residents.every(p=>p.health===100));tick(s,30);assert.ok(s.residents.every(p=>p.health<100&&p.health>0))
 const frozen=JSON.stringify(s);tick(s,400,false);assert.equal(JSON.stringify(s),frozen)
 fillSupply(s,'food');fillSupply(s,'water');tick(s,70);assert.ok(s.residents.every(p=>p.health===100))
 s.food=0;s.water=0;const times=[];for(let t=0;t<120;t++)if(tick(s,1).length)times.push(t)
 assert.equal(times.length,2);assert.ok(times[0]>40);assert.ok(times[1]-times[0]>=5);assert.equal(s.records.length,2);assert.ok(s.records.every(r=>r.cause==='shortage'));assert.equal(s.food,0);assert.equal(s.water,0)
})
test('young age remains on the calendar but poor health needs rescue before becoming eligible',()=>{
 const s=defaultCare();s.speed='10x';const b=addResident(s,()=>.4).resident;s.water=0;tick(s,48);assert.ok(b.age>0&&b.age<30);assert.ok(b.health<100);const old=b.age;fillSupply(s,'water');fillSupply(s,'food');tick(s,18);assert.ok(b.age>old);assert.equal(lifeStage(b),'adult');assert.ok(b.health>70)
})
test('2D preview is transactional, rejects fixed objects, preserves tube corridor; storage and undo',()=>{
 const s=defaultCare(),before=copyLayout(s.layout)
 const bad=previewSupply(s.layout,'food',-.159,-.1);assert.equal(bad.ok,false);assert.deepEqual(s.layout,before)
 const draft=previewSupply(s.layout,'toy',.005,-.096);assert.ok(draft.ok);assert.notEqual(draft.position.z,before.z.toy);assert.deepEqual(s.layout,before)
 assert.ok(replaceSupplyLayout(s,draft.layout).ok)
 const stored=previewSupply(s.layout,'food',s.layout.food,s.layout.z.food,true);assert.ok(stored.ok);assert.ok(replaceSupplyLayout(s,stored.layout).ok);assert.equal(fillSupply(s,'food'),false);assert.equal(consumeSupply(s,'food',3),false)
 assert.ok(replaceSupplyLayout(s,before).ok);assert.deepEqual(s.layout,before)
 assert.ok(safeHamsterPath([TUBE_GATES[0].x,TUBE_GATES[0].z],[TUBE_GATES[1].x,TUBE_GATES[1].z],.045,habitatObstacles(s.layout)))
})
test('legacy numeric layout and resident health migrate without replacing identity, age, or saved quantities',()=>{
 const old={...defaultCare(),layout:{food:.095,water:-.035,toy:.025},day:7,food:44,water:23}
 delete old.clockSchema;delete old.activeSeconds;old.nextBirth=7.2
 old.residents=old.residents.map(({health,shortageDays,...p})=>({...p,age:16,life:27}))
 const s=sanitizeCare(old);assert.equal(s.layout.food,.095);assert.equal(s.layout.water,-.035);assert.equal(s.layout.toy,.025);assert.equal(s.food,44);assert.equal(s.water,23);assert.equal(s.residents[0].health,100);assert.equal(s.residents[0].age,84);assert.ok(remainingCooldown(s)>0&&remainingCooldown(s)<=30)
})
test('snack is requested once, actual motion reaches bowl before consuming, no instant decrement',()=>{
 const s=defaultCare();let totals=0;const m=createSocialHabitat(601,{managed:true,residents:s.residents,layout:s.layout,consume:(id,n,snack)=>{if(!snack)return s[id]>.05;const ok=consumeSupply(s,id,n);if(ok&&id==='food')totals+=n;return ok}})
 assert.ok(m.feed(s.residents[0].id));assert.equal(m.feed(s.residents[0].id),false);assert.equal(s.food,80)
 for(let n=0;n<1800&&totals<5;n++)m.advance(.07)
 assert.equal(totals,5);assert.equal(s.food,80-totals)
})
test('refill effects animate on the actual food and water groups, then clean up',()=>{
 const root=hamsterCageModel(),s=defaultCare();beginRefillEffect(root,'food',20);beginRefillEffect(root,'water',10);fillSupply(s,'food');fillSupply(s,'water')
 const e=root.userData.careRefills;tickRefillEffects(root,s,.1);assert.ok(e.food.group.children.some(m=>m.visible));assert.ok(e.water.group.children.some(m=>m.visible))
 const y=e.food.group.children[0].position.y;tickRefillEffects(root,s,.1);assert.ok(e.food.group.children[0].position.y<y)
 for(let i=0;i<28;i++)tickRefillEffects(root,s,.1);assert.equal(Object.keys(root.userData.careRefills).length,0)
 const pos=supplyPosition(s.layout,'toy');applySupplyPose(root,'toy',{...pos,z:pos.z+.02});assert.ok(Math.abs(root.getObjectByName('care-toy').position.z-.02)<1e-8)
})
