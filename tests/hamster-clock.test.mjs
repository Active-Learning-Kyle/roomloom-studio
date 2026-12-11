import test from 'node:test'
import assert from 'node:assert/strict'
import {defaultCare,advanceCare,sanitizeCare,lifeStage,fillSupply,consumeSupply,dailyUsage,ADULT_DAY,SPEEDS,createCareStore,sendToNewHome} from '../src/hamster-care.js'
import {beginPairing,advancePairing,lifePairReason,pairs,enrichResident,litterRoll,inviteUnrelated} from '../src/hamster-life.js'
import {newVirtualVitals,remainingFor,ageFromLegacy} from '../src/hamster-clock.js'
import {createSocialHabitat} from '../src/hamster-social-motion.js'
import {safeHamsterPoint} from '../src/hamster-motion.js'
import {habitatObstacles} from '../src/hamster-care.js'
const near=(a,b,e=1e-7)=>assert.ok(Math.abs(a-b)<e,`${a} != ${b}`)
function tick(s,days,active=true){let sec=days*SPEEDS[s.speed];while(sec>1e-9){const step=Math.min(2,sec);advanceCare(s,step,active);sec-=step}}
function pairStep(s,days,ready=true,canPlace=()=>true,random=()=>.99){tick(s,days);return advancePairing(s,days*SPEEDS[s.speed],true,ready,canPlace,random)}
test('all five rates use exactly the same age and resource calendar, including speed switching',()=>{
 const baseline=defaultCare();baseline.residents.push({...baseline.residents[0],id:'pup',age:29.3,life:170});baseline.speed='1x';tick(baseline,8)
 for(const speed of Object.keys(SPEEDS)){let s=defaultCare();s.residents.push({...s.residents[0],id:'pup',age:29.3,life:170});s.speed=speed;tick(s,8);near(s.day,baseline.day);near(s.food,baseline.food);near(s.water,baseline.water);for(let i=0;i<3;i++)near(s.residents[i].age,baseline.residents[i].age)}
 let s=defaultCare();s.residents.push({...s.residents[0],id:'pup',age:29.3,life:170});for(const speed of ['0.5x','10x','2x','5x']){s.speed=speed;tick(s,2)}near(s.day,8);near(s.food,baseline.food);near(s.water,baseline.water)
 const frozen=JSON.stringify(s);tick(s,99,false);assert.equal(JSON.stringify(s),frozen)
})
test('weighted litter range 1–2; capacity reserved and single committed arrivals with repeated calls',()=>{
 assert.equal(litterRoll(()=>0),1);assert.equal(litterRoll(()=>.999999),2)
 const s=defaultCare();s.autoPair=false;s.speed='10x';const r=beginPairing(s,()=>.999);assert.ok(r.ok);assert.equal(r.pairing.planned,2)
 for(let k=0;k<20;k++)assert.equal(beginPairing(s).reason,'nesting')
 assert.equal(inviteUnrelated(s).reason,'adopt')
 let arrivals=[]
 for(let n=0;n<100&&s.pairing;n++){
  const r=pairStep(s,.2,true,()=>true)
  if(r?.stage==='birth'){arrivals.push(r.resident.id);const count=s.residents.length;for(let i=0;i<10;i++)advancePairing(s,0,true,true,()=>true,()=>.99);assert.equal(s.residents.length,count)}
 }
 assert.equal(arrivals.length,2);assert.equal(new Set(arrivals).size,2);assert.equal(s.residents.length,4);assert.equal(s.pairing,null);assert.equal(lifePairReason(s),'cooldown');near(remainingFor(s.residents[0],s.day),30);near(remainingFor(s.residents[1],s.day),30)
})
test('per-parent cooldown does not freeze other eligible adults; changing speed never resets remaining days',()=>{
 const s=defaultCare();s.autoPair=false;s.residents.push(enrichResident({id:'otherM',name:'M',color:'gray',age:50,life:170,sex:'male',health:100}),enrichResident({id:'otherF',name:'F',color:'white',age:50,life:170,sex:'female',health:100}))
 for(const p of s.residents.slice(0,2))p.cooldownUntil=30;assert.equal(pairs(s,true).length,1);assert.ok(beginPairing(s,()=>.01).ok);assert.equal(s.pairing.father,'otherM');assert.equal(s.pairing.mother,'otherF')
 s.pairing=null;s.speed='10x';tick(s,10);s.speed='0.5x';tick(s,5);near(remainingFor(s.residents[0],s.day),15);tick(s,15);near(remainingFor(s.residents[0],s.day),0)
})
test('mid-litter save/reload exactly remembers delivered count, capacity, cooldown and IDs',()=>{
 let s=defaultCare();s.autoPair=false;s.speed='10x';beginPairing(s,()=>.99)
 let count=0
 for(let i=0;i<80&&count<1;i++){const r=pairStep(s,.2);if(r?.stage==='birth')count++}
 assert.equal(count,1);assert.equal(s.pairing.delivered,1);const prior=s.residents.map(x=>x.id);s=sanitizeCare(JSON.parse(JSON.stringify(s)));assert.equal(s.pairing.delivered,1);assert.equal(s.pairing.planned,2)
 const frozen=JSON.stringify(s);tick(s,100,false);advancePairing(s,999,false,true,()=>true);assert.equal(JSON.stringify(s),frozen)
 for(let i=0;i<100&&s.pairing;i++)pairStep(s,.2);assert.equal(s.residents.length,4);assert.ok(prior.every(id=>s.residents.some(x=>x.id===id)));assert.equal(new Set(s.residents.map(x=>x.id)).size,4)
})
test('blocked nest cannot claim phantom arrivals and cancellation preserves delivered pups',()=>{
 const s=defaultCare();s.autoPair=false;s.speed='10x';beginPairing(s,()=>.99);for(let i=0;i<30;i++)pairStep(s,.2,true,()=>false);assert.equal(s.residents.length,2);assert.equal(s.nextId,1)
 const r=pairStep(s,.2,true,()=>true);assert.equal(r.stage,'birth');assert.equal(s.residents.length,3);s.food=0
 assert.equal(advancePairing(s,0,true,true,()=>true).reason,'care');assert.equal(s.residents.length,3);assert.equal(s.pairing,null);near(remainingFor(s.residents[0],s.day),30)
})
test('rare fragility is persisted, care can rescue it, prolonged deprivation may cause infant mortality',()=>{
 assert.equal(newVirtualVitals('a',()=>0).frail,true);assert.equal(newVirtualVitals('b',()=>.5).frail,false)
 const make=()=>{const s=defaultCare();s.speed='10x';s.residents=[enrichResident({id:'pup',name:'Pup',color:'white',age:0,role:'resident',...newVirtualVitals('pup',()=>0)})];return s}
 const a=make();tick(a,15);assert.equal(a.residents.length,1);assert.equal(a.residents[0].health,100)
 const b=make();b.food=b.water=0;tick(b,8);assert.equal(b.residents.length,1);tick(b,18);assert.equal(b.residents.length,0);assert.equal(b.records[0].cause,'frail')
})
test('deprivation deaths are spaced even if health is exhausted; healthy seniors survive and unsafe position delays loss',()=>{
 const s=defaultCare();s.speed='10x';for(const p of s.residents){p.life=p.age+.05;p.health=0;p.shortageDays=25}s.food=s.water=0
 assert.deepEqual(advanceCare(s,2,true,()=>false),[]);assert.equal(s.residents.length,2)
 assert.equal(advanceCare(s,2,true).length,1);tick(s,2);assert.equal(s.residents.length,1);tick(s,1.1);assert.equal(s.residents.length,0);assert.ok(s.records[1].day-s.records[0].day>=2.99)
})
test('r6 save migrates stages, records, remaining cooldown and unfinished one-pup pregnancy idempotently',()=>{
 const raw={version:1,day:12,speed:'fast',food:51,water:42,activeSeconds:180,nextBirthAt:195,nextId:3,layout:{food:.075,water:-.055,toy:.005},autoPair:false,residents:[{id:'a',name:'A',color:'gray',age:16,life:27,role:'father',health:78},{id:'b',name:'B',color:'white',age:15,life:28,role:'mother',health:100},{id:'hamster-baby-2',name:'C',color:'gold',age:2,life:31,health:85}],records:[{name:'Old',age:27,stage:'senior',day:10}],pairing:{father:'a',mother:'b',phase:'nesting',dueAt:192}}
 const s=sanitizeCare(raw);assert.equal(s.clockSchema,2);assert.equal(s.speed,'2x');assert.equal(s.residents[0].age,ageFromLegacy(16));assert.equal(s.residents[2].age,15);assert.equal(s.residents[0].health,78);assert.equal(s.food,51);assert.equal(s.water,42);assert.equal(s.pairing.planned,1);assert.equal(s.pairing.delivered,0);near(remainingFor(s.residents[0],s.day),15);assert.equal(s.records[0].age,138);assert.deepEqual(sanitizeCare(JSON.parse(JSON.stringify(s))),s)
})
test('full litter traverses actual social scene safely with individually rendered arrivals',()=>{
 for(const seed of [601,763,321]){
  const s=defaultCare();s.speed='10x';s.autoPair=false;const m=createSocialHabitat(seed,{managed:true,residents:s.residents,layout:s.layout,consume:()=>true})
  beginPairing(s,()=>.99);let births=0
  for(let i=0;i<2000&&s.pairing;i++){const dt=.075;advanceCare(s,dt,true,id=>m.canDepart(id));m.syncResidents(s.residents);m.setPairing(s.pairing);const a=m.advance(dt,dt*10);const e=advancePairing(s,dt,true,s.pairing.phase==='nesting'?m.nestReady():m.pairReady(),p=>m.insertResidentNearNest(p),()=>.99);if(e?.stage==='birth')births++;if(s.food<25||s.water<25){fillSupply(s,'food');fillSupply(s,'water')}for(const p of a.agents)if(!p.tube&&!p.wheelPhase&&!p.hidePhase)assert.ok(safeHamsterPoint(p.x,p.z,p.radius,habitatObstacles(s.layout)))}
  assert.equal(births,2,`seed ${seed}`);assert.equal(s.residents.length,4);assert.equal(m.advance(0).agents.length,4)
 }
})
test('after confirmed rehoming, the freed breeding capacity allows a different eligible pair to reserve one pup',()=>{
 const s=defaultCare();s.autoPair=false;s.speed='10x';for(let i=0;i<18;i++)s.residents.push(enrichResident({id:'extra-'+i,color:i%2?'white':'gray',age:50,life:170,sex:i%2?'female':'male',health:100}))
 for(const p of s.residents.slice(0,2))p.cooldownUntil=30
 assert.equal(lifePairReason(s),'breeding-full');assert.ok(sendToNewHome(s,[s.residents.at(-1).id]).ok);assert.equal(s.residents.length,19);assert.equal(s.records.length,1)
 const r=beginPairing(s,()=>.99);assert.ok(r.ok);assert.equal(r.pairing.planned,1);assert.ok(r.pairing.father.startsWith('extra-')&&r.pairing.mother.startsWith('extra-'))
})
test('stored supplies remain stored and cannot be used; other resource drains on calendar without underflow',()=>{
 const s=defaultCare();s.speed='10x';s.layout.stored=['food'];const food=s.food;tick(s,5);assert.equal(s.food,food);assert.ok(s.water<80);assert.ok(s.residents.every(p=>p.shortageDays>0))
 s.water=.01;tick(s,.2);assert.equal(s.water,0);assert.equal(consumeSupply(s,'food',1),false)
})
