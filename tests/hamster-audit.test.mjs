import test from 'node:test'
import assert from 'node:assert/strict'
import {defaultCare,advanceCare,sanitizeCare,createCareStore,requestSnack,cancelSnack,completeSnack,snackReason,validHabitatLayout,repairHabitatLayout,previewSupply,habitatObstacles,fillSupply,consumeSupply} from '../src/hamster-care.js'
import {enrichResident,compatible,pairs,potentialPairs,inviteReason,inviteUnrelated,pairAdvice,beginPairing,cancelPairing,advancePairing} from '../src/hamster-life.js'
import {safeHamsterPoint,safeHamsterPath} from '../src/hamster-motion.js'
import {TUBE_GATES} from '../src/hamster-tube-route.js'
import {createSocialHabitat} from '../src/hamster-social-motion.js'
const tick=(s,days,can=()=>true)=>{s.speed='10x';let sec=days*2;while(sec>1e-8){const dt=Math.min(sec,.2);advanceCare(s,dt,true,can);sec-=dt}}
const person=(id,sex,parents=[],grandparents=[],age=40)=>enrichResident({id,name:id,color:'gray',sex,age,life:180,health:100,parents,grandparents,snackReadyDay:0})
test('close-family restriction persists after a parent or grandparent dies, while an unrelated resident remains eligible',()=>{
 const a=person('A','male'),b=person('B','female'),p=person('P','female',['A','B']),q=person('Q','male',['A','B']),g=person('G','female',['Q','X'],['A','B']),c=person('C','male',['P','Y'],['A','B'])
 assert.equal(compatible(a,g),false);assert.equal(compatible(p,g),false);assert.equal(compatible(g,c),false);assert.equal(compatible(g,person('Z','male')),true)
 let s=defaultCare();s.residents=[a,g,c];s.records=[{id:'Q',name:'Q',parents:['A','B'],grandparents:[],age:140,stage:'senior',day:0}];s=sanitizeCare(JSON.parse(JSON.stringify(s)));assert.equal(pairs(s).length,0);assert.equal(pairAdvice(s),'family');assert.ok(inviteUnrelated(s,()=>.5).ok);assert.ok(pairs(s).length>0)
})
test('old live ancestry is reconstructed without changing valid old identity or fabricating missing parents',()=>{
 const s=defaultCare();s.residents=[person('grand','male'),person('parent','male',['grand','unknown']),person('young','female',['parent','outsider'],[],40)]
 const c=sanitizeCare(JSON.parse(JSON.stringify(s)));assert.deepEqual(c.residents[2].grandparents,['grand','unknown']);assert.equal(compatible(c.residents[0],c.residents[2]),false)
})
test('blocked births retain one rolled candidate across retries and reload; never create phantom or duplicate children',()=>{
 let s=defaultCare();s.autoPair=false;s.speed='10x';beginPairing(s,()=>.2);const candidates=[];let k=0,r=()=>((++k*.61803398875)%1)
 for(let i=0;i<80;i++){advanceCare(s,.1,true);advancePairing(s,.1,true,true,p=>{candidates.push(structuredClone(p));return false},r)}
 assert.ok(candidates.length>1&&candidates.length<10);assert.equal(new Set(candidates.map(p=>JSON.stringify(p))).size,1);assert.equal(s.residents.length,2);assert.equal(s.nextId,1)
 const pending=structuredClone(s.pairing.pendingBaby);s=sanitizeCare(JSON.parse(JSON.stringify(s)));assert.deepEqual(s.pairing.pendingBaby,pending)
 let event;for(let i=0;i<30&&!event;i++){advanceCare(s,.1,true);event=advancePairing(s,.1,true,true,()=>true,r)}
 assert.equal(event.stage,'birth');assert.deepEqual(event.resident,pending);assert.equal(s.residents.length,3);assert.equal(s.nextId,2)
})
test('unreachable courtship and nest cannot deadlock indefinitely; manual cancel preserves actual pups and fair cooldown',()=>{
 let s=defaultCare();s.autoPair=false;s.speed='10x';beginPairing(s,()=>.99)
 for(let i=0;i<600&&s.pairing;i++){advanceCare(s,.1,true);advancePairing(s,.1,true,false,()=>false)}
 assert.equal(s.pairing,null);assert.equal(s.lastPairOutcome.reason,'space');assert.equal(s.residents.length,2);assert.ok(s.residents[0].cooldownUntil-s.day<=3.0001)
 s=defaultCare();s.autoPair=false;s.speed='10x';beginPairing(s,()=>.99);let e
 for(let i=0;i<100&&!e;i++){advanceCare(s,.1,true);const r=advancePairing(s,.1,true,true,()=>true,()=>.99);if(r?.stage==='birth')e=r}
 assert.ok(e);assert.ok(cancelPairing(s).ok);assert.equal(s.residents.length,3);assert.ok(Math.abs(s.residents[0].cooldownUntil-s.day-30)<1e-7);assert.equal(s.lastPairOutcome.delivered,1)
})
test('manual pause freezes the entire calendar, resources, pending litter and snack through reload',()=>{
 let s=defaultCare();s.guideSeen=true;beginPairing(s,()=>.3);requestSnack(s,s.residents[0].id);s.paused=true
 const before=JSON.stringify(s);advanceCare(s,2,true);advancePairing(s,2,true,true,()=>true);assert.equal(JSON.stringify(s),before)
 s=sanitizeCare(JSON.parse(before));assert.equal(s.paused,true);assert.equal(s.guideSeen,true);assert.equal(s.pendingSnack.id,s.residents[0].id);s.paused=false;advanceCare(s,1,true);assert.ok(s.day>0)
})
test('snack is one persistent queue, only actual arrival debits 5%, and health and cooldown update atomically',()=>{
 let s=defaultCare();const a=s.residents[0].id;s.residents[0].health=82
 assert.ok(requestSnack(s,a).ok);assert.equal(requestSnack(s,a).reason,'snack-pending');assert.equal(s.food,80)
 s=sanitizeCare(JSON.parse(JSON.stringify(s)));s.paused=true;assert.equal(completeSnack(s,a).ok,false);assert.equal(s.food,80);assert.ok(s.pendingSnack);s.paused=false
 assert.equal(completeSnack(s,a).healthGain,8);assert.equal(s.food,75);assert.equal(s.residents[0].health,90);assert.equal(completeSnack(s,a).ok,false);assert.equal(s.food,75);assert.equal(snackReason(s,a),'snack-cooldown');tick(s,2.01);assert.ok(requestSnack(s,a).ok);const food=s.food;assert.ok(cancelSnack(s).ok);assert.equal(s.food,food)
 assert.ok(requestSnack(s,a).ok);s.food=0;assert.equal(completeSnack(s,a).ok,false);assert.equal(s.food,0);assert.equal(s.pendingSnack,null)
})
test('snack queue survives a paused motion journey, charges only once on real bowl arrival',()=>{
 const s=defaultCare(),id=s.residents[0].id;requestSnack(s,id);let payments=0
 const m=createSocialHabitat(601,{managed:true,residents:s.residents,layout:s.layout,consume:(kind,n,snack,pet)=>{if(!snack)return s[kind]>.05;const r=completeSnack(s,pet);if(r.ok)payments++;return r.ok}})
 m.feed(id);for(let i=0;i<8;i++)m.advance(.07);m.clearSnackExcept(null);assert.equal(s.food,80);assert.ok(s.pendingSnack)
 for(let i=0;i<2000&&s.pendingSnack;i++){m.feed(id);m.advance(.07)}
 assert.equal(payments,1);assert.equal(s.food,75);assert.equal(s.pendingSnack,null)
})
test('empty cage gives actionable recovery, avoids irresponsible invitation with empty supplies, and can restart a family',()=>{
 const s=defaultCare();s.autoPair=false;s.residents=[];s.food=s.water=0
 assert.equal(inviteReason(s),'care');assert.equal(inviteUnrelated(s).reason,'care');fillSupply(s,'food');fillSupply(s,'water');assert.equal(pairAdvice(s),'empty');assert.ok(inviteUnrelated(s,()=>.1).ok);assert.ok(inviteUnrelated(s,()=>.1).ok);assert.equal(inviteReason(s),'adopt');assert.ok(beginPairing(s).ok)
 const t=defaultCare();t.residents=[person('young1','male',[],[],10),person('young2','female',[],[],12)];assert.equal(pairAdvice(t),'growth');assert.equal(inviteReason(t),'adopt');t.residents[0].age=t.residents[1].age=40;t.residents[0].health=30;assert.equal(pairAdvice(t),'health');assert.equal(inviteReason(t),'adopt')
})
test('formerly legal food slot blocked nest access; minimally repair only that item, keep other positions',()=>{
 const s=defaultCare();const l={...s.layout,food:.095,toy:.015,z:{...s.layout.z,food:-.101}}
 assert.equal(validHabitatLayout(l),false);const r=repairHabitatLayout(l);assert.ok(validHabitatLayout(r));assert.equal(r.water,l.water);assert.equal(r.toy,l.toy)
 assert.ok(safeHamsterPath([TUBE_GATES[1].x,TUBE_GATES[1].z],[.177,-.018],.045,habitatObstacles(r)));s.layout=l;const c=sanitizeCare(s);assert.ok(c.layoutRepaired);assert.deepEqual(c.layout,r)
})
test('save migration keeps exact previous bytes and does not overwrite if the backup fails',()=>{
 const key='test-care',old=JSON.stringify({...defaultCare(),auditSchema:undefined,guideSeen:undefined}),map=new Map([[key,old]]),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)}
 let store=createCareStore(storage,key);store.state.guideSeen=true;assert.ok(store.changed());assert.equal(map.get(key+'.pre26.8'),old);assert.equal(JSON.parse(map.get(key)).guideSeen,true)
 const bad=new Map([[key,old]]),blocked={getItem:k=>bad.get(k),setItem:(k,v)=>{if(k.endsWith('.pre26.8'))throw Error('quota');bad.set(k,v)}}
 store=createCareStore(blocked,key);store.state.guideSeen=true;assert.equal(store.changed(),false);assert.equal(bad.get(key),old)
 const unread={getItem(){throw Error('denied')},setItem(){throw Error('must not overwrite')}};store=createCareStore(unread,key);assert.equal(store.saved,false);assert.equal(store.changed(),false)
})
test('a legitimately started litter may finish naturally as a parent reaches senior age; senior cannot start another',()=>{
 const s=defaultCare();s.autoPair=false;s.speed='10x';s.residents[0].age=119.95;s.residents[0].life=170
 assert.ok(beginPairing(s,()=>.01).ok);let e
 for(let i=0;i<120&&!e;i++){advanceCare(s,.1,true);const r=advancePairing(s,.1,true,true,()=>true,()=>.5);if(r?.stage==='birth')e=r}
 assert.ok(e);assert.equal(s.residents.length,3);assert.ok(s.residents[0].age>=120);assert.equal(s.pairing,null);assert.equal(beginPairing(s).ok,false)
})
test('save migration never reuses a known deceased ancestor ID or creates duplicate truncated IDs',()=>{
 const s=defaultCare(),long='x'.repeat(64);s.residents.push(person(long+'a','male'),person(long+'b','female'),person('pupil','male',['hamster-baby-48','parent']));s.records=[{id:'hamster-baby-50',name:'Old',age:158,stage:'senior',day:0}];s.nextId=1
 const c=sanitizeCare(JSON.parse(JSON.stringify(s)));assert.equal(new Set(c.residents.map(p=>p.id)).size,c.residents.length);assert.equal(c.nextId,51)
})
