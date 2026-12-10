import test from 'node:test'
import assert from 'node:assert/strict'
import {createSocialHabitat} from '../src/hamster-social-motion.js'
import {defaultCare,habitatObstacles,previewSupply,sanitizeCare,validHabitatLayout,createCareStore,CARE_KEY} from '../src/hamster-care.js'
import {selectedPairReason,beginPairing,enrichResident} from '../src/hamster-life.js'
import {PARK_STATIONS,habitatHeight} from '../src/hamster-habitat-terrain.js'
import {safeHamsterPoint,safeHamsterPath} from '../src/hamster-motion.js'
import {holdGeometry,blendPoint,virtualPalm} from '../src/hamster-hand-stage.js'
import * as T from 'three'
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
const A=()=>defaultCare()
function motion(s,seed=601){return createSocialHabitat(seed,{managed:true,residents:s.residents,layout:s.layout,consume:()=>true})}
test('specifying a pair never silently chooses another compatible couple',()=>{
 const s=A(),other=enrichResident({id:'new-female',name:'Cream 3',color:'gold',age:42,life:170,sex:'female',health:100}),male=enrichResident({id:'new-male',name:'Gray 4',color:'gray',age:43,life:160,sex:'male',health:100})
 s.residents.push(other,male);const id=s.residents[0].id
 assert.equal(selectedPairReason(s,[id,id]),'select-pair');assert.equal(selectedPairReason(s,[id,male.id]),'same-sex')
 other.parents=[id];assert.equal(selectedPairReason(s,[id,other.id]),'family');other.parents=[]
 other.cooldownUntil=5;assert.equal(beginPairing(s,()=>.1,[id,other.id]).reason,'cooldown');assert.equal(s.pairing,null)
 other.cooldownUntil=0;other.age=5;assert.equal(selectedPairReason(s,[id,other.id]),'adults');other.age=42
 const r=beginPairing(s,()=>.85,[male.id,other.id]);assert.ok(r.ok);assert.equal(r.pairing.father,male.id);assert.equal(r.pairing.mother,other.id);assert.equal(s.pairing.planned,3)
 const migrated=sanitizeCare(JSON.parse(JSON.stringify(s)));assert.equal(migrated.pairing.father,male.id);assert.equal(migrated.pairing.mother,other.id)
})
test('each selected play destination can actually be reached by a continuous safe walk',()=>{
 const s=A();s.residents.splice(1);const m=motion(s),id=s.residents[0].id
 let before=m.advance(0).agents[0],visits={}
 for(const k of Object.keys(PARK_STATIONS)){
  assert.ok(m.requestPark(id,k),k);let witnessed=false,steps=0
  for(let i=0;i<1000;i++){
   const state=m.advance(.055),a=state.agents[0];assert.ok(gap(before,a)<.015,JSON.stringify({k,from:before,to:a}))
   assert.ok(safeHamsterPoint(a.x,a.z,a.radius,habitatObstacles(s.layout)))
   if(dist(a,before)>1e-6){steps++;assert.ok(safeHamsterPath([before.x,before.z],[a.x,a.z],a.radius,habitatObstacles(s.layout)))}
   before=a;visits=a.visits
   if(a.behavior===k&&a.phase==='perform'&&a.visits[k]){assert.ok(dist(a,PARK_STATIONS[k])<.02);assert.ok(a.y>.047);witnessed=true;break}
  }
  assert.ok(witnessed&&steps>0,k)
 }
 assert.ok(visits.carousel&&visits.bridge&&visits.sandpit)
})
test('pickup walks to its legal front pad, suspends animation state, and returns at the same point',()=>{
 const s=A();s.residents.splice(1);const m=motion(s),id=s.residents[0].id;let before=m.advance(0).agents[0]
 assert.ok(m.requestPark(id,'sandpit'));for(let i=0;i<1000;i++){before=m.advance(.055).agents[0];if(before.behavior==='sandpit'&&before.phase==='perform')break};assert.equal(before.behavior,'sandpit');assert.ok(m.requestHold(id));let h,a,travel=0
 for(let i=0;i<1000;i++){const state=m.advance(.055);h=state.held;a=state.agents[0];assert.ok(gap(before,a)<.015);travel+=dist(before,a);before=a;if(h?.status==='ready')break}
 assert.equal(h.status,'ready');assert.ok(travel>.01);assert.ok(safeHamsterPoint(a.x,a.z,a.radius,habitatObstacles(s.layout)))
 const paused=m.advance(.08,.8);assert.deepEqual([paused.agents[0].x,paused.agents[0].y,paused.agents[0].z],[a.x,a.y,a.z]);assert.equal(paused.held.id,id);assert.equal(m.beginArrange(),false)
 const geo=holdGeometry(a);let prev=geo.pad
 for(let i=0;i<=100;i++){const p=blendPoint(geo.pad,geo.board,i/100);assert.ok(gap(p,prev)<.003);prev=p}
 assert.ok(geo.board.y>=habitatHeight(a.x,a.z)+.015);assert.ok(geo.outer.z>.166)
 assert.ok(m.releaseHold());const restored=m.advance(0);assert.equal(restored.held,null);assert.equal(gap(restored.agents[0],a),0)
 const palm=virtualPalm(),size=new T.Box3().setFromObject(palm).getSize(new T.Vector3());assert.ok(size.x>.08&&size.z>.145);assert.ok(palm.getObjectByName('continuous-sculpted-palm').geometry.attributes.position.count>150)
})
test('arrangement pauses all agents and can safely move a supply into an occupied spot while the pets are out of the way',()=>{
 const s=A(),m=motion(s),prior=m.advance(0),idset=prior.agents.map(a=>a.id);assert.ok(m.beginArrange());assert.equal(m.advance(.08,.8).clock,prior.clock)
 let candidate
 for(let x=-.19;x<=.19&&!candidate;x+=.01)for(let z=-.115;z<=.10;z+=.01){const r=previewSupply(s.layout,'toy',x,z);if(r.ok&&prior.agents.some(a=>!safeHamsterPoint(a.x,a.z,a.radius,habitatObstacles(r.layout)))&&m.canLayout(r.layout)){candidate=r.layout;break}}
 assert.ok(candidate,'fixture has an originally occupied legal accessory spot');assert.ok(m.applyLayout(candidate));assert.ok(m.endArrange());const after=m.advance(0).agents;assert.deepEqual(after.map(a=>a.id),idset)
 for(const a of after)assert.ok(safeHamsterPoint(a.x,a.z,a.radius,habitatObstacles(candidate)))
 assert.ok(dist(after[0],after[1])>=after[0].radius+after[1].radius+.00699)
 assert.equal(after[0].color,prior.agents[0].color)
 // Cancelling an unchanged arrangement leaves all coordinates intact.
 const copy=m.advance(0).agents;assert.ok(m.beginArrange());assert.ok(m.endArrange());assert.deepEqual(m.advance(0).agents.map(a=>[a.x,a.y,a.z,a.behavior]),copy.map(a=>[a.x,a.y,a.z,a.behavior]))
})

test('older front accessory conflicts migrate individually and preserve exact old bytes, roster and unaffected supplies',()=>{
 // A legal 26.10 layout using the previously flat side of the new raised
 // deck; the food and water were also customized by the player.
 const s=A();s.layout.food=.095;s.layout.water=-.035;s.layout.toy=-.105;s.layout.z.toy=.054
 s.residents[0].age=94.5;s.residents[0].health=87;s.food=53;s.water=62;s.guideSeen=true
 const raw=JSON.stringify(s),m=new Map([[CARE_KEY,raw],[CARE_KEY+'.pre26.8','previous preserved snapshot']])
 const store=createCareStore({getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)})
 assert.ok(validHabitatLayout(store.state.layout));assert.ok(store.state.layoutRepaired)
 assert.equal(store.state.layout.food,.095);assert.equal(store.state.layout.water,-.035)
 assert.equal(store.state.layout.z.food,s.layout.z.food);assert.equal(store.state.layout.z.water,s.layout.z.water)
 assert.notEqual(store.state.layout.toy,s.layout.toy)
 assert.deepEqual(store.state.residents,s.residents);assert.equal(store.state.food,53);assert.equal(store.state.water,62)
 assert.ok(store.save());assert.equal(m.get(CARE_KEY+'.pre26.11'),raw);assert.equal(m.get(CARE_KEY+'.pre26.8'),'previous preserved snapshot')
 assert.equal(JSON.parse(m.get(CARE_KEY)).layout.food,.095)
})
