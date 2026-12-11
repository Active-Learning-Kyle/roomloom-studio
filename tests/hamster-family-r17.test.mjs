import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {defaultCare,sanitizeCare,advanceCare,emptyHabitatLayout,previewCatalog,habitatObstacles,createCareStore,CARE_KEY,MAX_RESIDENTS} from '../src/hamster-care.js'
import {COATS,BREEDS,FURS,VARIETIES,LOOK_GROUPS,appearanceOf,inheritAppearance,validAppearance} from '../src/hamster-appearance.js'
import {inviteCouple,inviteCoupleReason,beginPairing,advancePairing,lifePairReason,enrichResident,selectedPairReason,reservedPups,litterRoll} from '../src/hamster-life.js'
import {createSocialHabitat} from '../src/hamster-social-motion.js'
import {safeHamsterPoint} from '../src/hamster-motion.js'
import {hamsterPortraitModel,hamsterSculpt,animateHamsterSculpt} from '../src/hamster-sculpt.js'
const choice=[{color:'black',breed:'round',fur:'long'},{color:'piebald',breed:'slender',fur:'short'}]
function tick(s,days){for(let i=0;i<days*10;i++)advanceCare(s,2,true)}
test('two independently chosen adults are added atomically, including save/restore and cancellation',()=>{
 const s=defaultCare(),before=JSON.stringify(s);assert.equal(inviteCouple(s,choice,()=>.5,()=>false).reason,'space');assert.equal(JSON.stringify(s),before)
 assert.equal(inviteCouple(s,[choice[0],{}]).reason,'invite-choice')
 const r=inviteCouple(s,choice,()=>.5);assert.ok(r.ok);assert.equal(s.residents.length,4);assert.equal(s.nextId,3)
 assert.deepEqual(r.residents.map(appearanceOf),choice);assert.equal(r.residents[0].sex,'male');assert.equal(r.residents[1].sex,'female');assert.equal(r.residents[0].bond,r.residents[1].id)
 const saved=sanitizeCare(JSON.parse(JSON.stringify(s)));assert.deepEqual(saved.residents.map(appearanceOf),s.residents.map(appearanceOf));assert.deepEqual(saved,s)
})
test('20 breeding places and 30 resident places are distinct, with reserved pups and atomic invitation',()=>{
 const s=defaultCare();for(let i=0;i<15;i++)s.residents.push(enrichResident({...s.residents[i%2],id:'other'+i,parents:[],grandparents:[]}))
 assert.equal(beginPairing(s,()=>.99).pairing.planned,2);assert.equal(reservedPups(s),2);assert.equal(inviteCoupleReason(s),'invite-pending')
 s.pairing=null;assert.ok(inviteCouple(s,choice).ok);assert.equal(s.residents.length,19);assert.equal(inviteCoupleReason(s),null);assert.equal(beginPairing(s,()=>.99).pairing.planned,1)
})
test('natural families require sufficient happiness, food, water, maturity, health and actual active time',()=>{
 const s=defaultCare();s.residents.forEach(p=>p.happiness=65);s.day=1
 assert.equal(lifePairReason(s),'happiness');assert.equal(selectedPairReason(s,s.residents.map(p=>p.id)),'happiness');assert.equal(advancePairing(s,0,true,true,()=>true),null)
 s.residents.forEach(p=>p.happiness=75);s.food=0;assert.equal(lifePairReason(s),'care');s.food=100;s.water=100
 assert.equal(advancePairing(s,1,false,true,()=>true),null);s.paused=true;assert.equal(advancePairing(s,1,true,true,()=>true),null);s.paused=false
 assert.ok(advancePairing(s,1,true,true,()=>true,()=>.99).ok);assert.equal(s.pairing.planned,2)
})
test('visual inheritance mostly matches parent profiles with rare fictional variations',()=>{
 let seed=191,r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},mutated=0,colors=new Set(),fur=new Set(),breed=new Set()
 for(let i=0;i<200;i++){const a=inheritAppearance(...choice,r);assert.ok(validAppearance(a));colors.add(a.color);fur.add(a.fur);breed.add(a.breed);if(!choice.some(p=>p.color===a.color))mutated++}
 assert.ok(mutated>0&&mutated<40);assert.ok(colors.has('black')&&colors.has('piebald'));assert.equal(fur.size,2);assert.ok(breed.size>=2)
})
test('old pending litter is capped without deleting delivered babies; legacy migration backs up original bytes',()=>{
 const s=defaultCare(),raw=JSON.parse(JSON.stringify(s));delete raw.familySchema;raw.autoPair=false;raw.pairing={father:s.residents[0].id,mother:s.residents[1].id,phase:'nesting',planned:8,delivered:2,dueDay:1,lastDay:0}
 const old=JSON.stringify(raw),map=new Map([[CARE_KEY,old]]),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)},store=createCareStore(storage)
 assert.equal(store.state.autoPair,true);assert.equal(store.state.pairing,null);assert.equal(store.state.lastPairOutcome.delivered,2);store.save();assert.equal(map.get(CARE_KEY+'.pre26.17'),old)
 store.state.autoPair=false;store.changed();assert.equal(createCareStore(storage).state.autoPair,false)
 raw.pairing.delivered=4;let upgraded=sanitizeCare(raw);assert.equal(upgraded.pairing,null);assert.equal(upgraded.lastPairOutcome.delivered,4)
})
test('all selectable coats and long fur use actual welded meshes, not detached primitive bodies',()=>{
 assert.equal(COATS.length,10);assert.equal(BREEDS.length,30);assert.equal(VARIETIES.length,27);assert.equal(FURS.length,2)
 const boxes=[]
 for(const [i,c] of COATS.entries()){const a={color:c.id,breed:BREEDS[i%3].id,fur:i%2?'long':'short'},p=hamsterPortraitModel(a),body=p.getObjectByName('continuous-sculpted-fur-body');assert.ok(body.geometry.index.count===2976*3);assert.ok(body.geometry.attributes.color.count===body.geometry.attributes.position.count);boxes.push(new T.Box3().setFromObject(p).getSize(new T.Vector3()))}
 const short=hamsterPortraitModel({color:'black',breed:'classic',fur:'short'}),long=hamsterPortraitModel({color:'black',breed:'classic',fur:'long'});assert.ok(new T.Box3().setFromObject(long).getSize(new T.Vector3()).x>new T.Box3().setFromObject(short).getSize(new T.Vector3()).x)
 const pet=hamsterSculpt('piebald','pet',.58,{breed:'round',fur:'long'});for(let i=0;i<90;i++)animateHamsterSculpt(pet,{x:0,y:.035,z:0,heading:0,scale:.58,color:'piebald',clock:i*.05,behavior:'sleep',phase:'perform',walking:false,bob:0},.05);assert.ok(pet.position.y>=.0349)
})
test('30 dense adult residents restore visibly and remain collision safe in old and custom habitats',()=>{
 for(const seed of [601,27,911]){const s=defaultCare();for(let i=0;i<28;i++)s.residents.push(enrichResident({...s.residents[i%2],id:'x'+i,...choice[i%2],age:40,parents:[],grandparents:[]}))
  let custom=emptyHabitatLayout();for(const [id,k] of [['house',2],['wheel',0]])custom=previewCatalog(custom,id,k).layout
  for(const layout of [s.layout,custom]){const m=createSocialHabitat(seed,{managed:true,residents:s.residents,layout,consume:()=>true});for(let j=0;j<120;j++){const a=m.advance(.055).agents;assert.equal(a.length,MAX_RESIDENTS);for(let i=0;i<a.length;i++){const p=a[i];if(!p.tube&&!p.wheelPhase&&!p.hidePhase)assert.ok(safeHamsterPoint(p.x,p.z,p.radius,habitatObstacles(layout)));for(let k=i+1;k<a.length;k++){const b=a[k];assert.ok(Math.hypot(p.x-b.x,p.y-b.y,p.z-b.z)>=p.radius+b.radius+.0069)}}}}
 }
})
test('real movement placement for each invited couple is safe and an invalid pair does not move existing animals',()=>{
 const s=defaultCare(),m=createSocialHabitat(601,{managed:true,residents:s.residents,layout:s.layout}),before=m.advance(0).agents.map(a=>[a.id,a.x,a.z])
 const result=inviteCouple(s,choice,()=>.5,list=>m.insertResidents(list));assert.ok(result.ok);assert.equal(m.advance(0).agents.length,4);assert.deepEqual(m.advance(0).agents.slice(0,2).map(a=>[a.id,a.x,a.z]),before);assert.deepEqual(m.advance(0).agents.slice(2).map(appearanceOf),choice)
})
test('autonomous happy families run through actual courtship and nesting routes without any manual birth command',()=>{
 for(const seed of [601,763,321]){
  const s=defaultCare();s.speed='10x';s.residents.forEach(p=>{p.happiness=69});const m=createSocialHabitat(seed,{managed:true,residents:s.residents,layout:s.layout,consume:()=>true})
  let started=false,arrivals=[],completed=false
  for(let i=0;i<2400&&!completed;i++){
   const dt=.075;advanceCare(s,dt,true,id=>m.canDepart(id));m.syncResidents(s.residents);m.setPairing(s.pairing);m.advance(dt,dt*10)
   const e=advancePairing(s,dt,true,s.pairing?.phase==='nesting'?m.nestReady():m.pairReady(),p=>m.insertResidentNearNest(p),()=>.99)
   if(e?.pairing)started=true;if(e?.stage==='birth'){arrivals.push(e.resident.id);completed=e.complete}
   if(s.food<30)s.food=100;if(s.water<30)s.water=100
   assert.ok(s.residents.length<=MAX_RESIDENTS)
  }
  assert.ok(started);assert.ok(completed);assert.equal(arrivals.length,2);assert.equal(new Set(arrivals).size,2)
 }
})

test('all 27 reference look presets have original 3D geometry and distinctive labelled profiles',()=>{
 const labels=['布丁','奶茶','銀狐','紫倉','雪球','黃金','三線','一線','冥王','金絲熊','奶牛','黑熊','琥珀','巧克力','花斑','白熊','老公公','老婆婆','鼠球','紫衣','緞毛','天竺鼠紋','公婆類','黑腹','長毛熊','短尾侏儒','羅伯羅夫斯基']
 assert.deepEqual(VARIETIES.map(x=>x.zh),labels);assert.equal(new Set(VARIETIES.map(x=>x.id)).size,27)
 let patterns=new Set(),sizes=new Set();for(const v of VARIETIES){const profile={color:v.defaultColor,breed:v.id,fur:v.defaultFur};assert.ok(validAppearance(profile));assert.ok(LOOK_GROUPS.some(g=>g.id===v.group));const body=hamsterPortraitModel(profile).getObjectByName('continuous-sculpted-fur-body');assert.ok(body.geometry.index.count===2976*3);patterns.add(v.pattern);sizes.add(v.width+':'+v.length+':'+v.ear)}
 assert.ok(patterns.size>=20&&sizes.size>=25)
})
