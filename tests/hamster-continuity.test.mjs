import test from 'node:test'
import assert from 'node:assert/strict'
import {createSocialHabitat} from '../src/hamster-social-motion.js'
import {defaultCare,habitatObstacles,SUPPLIES,supplyPosition} from '../src/hamster-care.js'
import {safeHamsterPoint,safeHamsterPath} from '../src/hamster-motion.js'
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
test('feeding, drinking, chasing, sleeping, wheel, nest and tube remain continuous across multiple seeded journeys',()=>{
 let visits=new Set(),payments=0,walkMax=0,overallMax=0
 for(const seed of [601,701,801,991,123456]){
  const s=defaultCare(),id=s.residents[0].id;let active,previous,wakeFrames=0
  const m=createSocialHabitat(seed,{managed:true,residents:s.residents,layout:s.layout,consume:(kind,n,snack,pet)=>{
   const a=previous.agents.find(p=>p.id===pet),p=supplyPosition(s.layout,kind),d=SUPPLIES[kind]
   assert.equal(a.phase,'align');assert.ok(Math.hypot(Math.max(0,Math.abs(a.x-p.x)-d.half),Math.max(0,Math.abs(a.z-p.z)-d.depth))<=a.radius+(snack?.0080001:.0200001))
   if(snack){assert.equal(pet,id);payments++}
   return true
  }})
  previous=m.advance(0)
  for(let i=0;i<4500;i++){
   if(i%720===50)m.feed(id)
   if(i%950===300)m.interact(id)
   active=m.advance(.07,i%800<400?.035:.7)
   for(const a of active.agents){
    const b=previous.agents.find(p=>p.id===a.id)
    if(!b)continue
    const d=dist(a,b),d3=gap(a,b);overallMax=Math.max(overallMax,d3)
    assert.ok(d3<.018,JSON.stringify({seed,i,d3,from:b.behavior,to:a.behavior}))
    if(!a.tubePhase&&!a.wheelPhase&&!a.hidePhase&&!b.tubePhase&&!b.wheelPhase&&!b.hidePhase){
     walkMax=Math.max(walkMax,d);assert.ok(d<=.0074)
     assert.ok(safeHamsterPoint(a.x,a.z,a.radius,habitatObstacles(s.layout)))
     if(d>1e-7)assert.ok(safeHamsterPath([b.x,b.z],[a.x,a.z],a.radius,habitatObstacles(s.layout)))
     if(a.behavior==='wake'&&b.behavior==='sleep'){assert.ok(d<1e-8);wakeFrames++}
    }
    if(a.phase==='perform'||a.tubePhase||a.wheelPhase||a.hidePhase)visits.add(a.behavior)
   }
   previous=active
  }
  assert.ok(wakeFrames>0)
 }
 assert.ok(payments>=5);for(const b of ['eat','drink','tube','wheel','sleep','play'])assert.ok(visits.has(b),b)
 console.log('continuity:',{walkMax,overallMax,payments,visits:[...visits]})
})
test('feeding a sleeping pet waits for the uncurl instead of moving its curled body',()=>{
 const s=defaultCare(),id=s.residents[0].id,m=createSocialHabitat(601,{managed:true,residents:s.residents,layout:s.layout,consume:()=>true})
 let a
 for(let i=0;i<5000;i++){a=m.advance(.07).agents.find(p=>p.id===id);if(a.behavior==='sleep'&&a.phase==='perform')break}
 assert.equal(a.behavior,'sleep');assert.equal(a.phase,'perform')
 assert.ok(m.feed(id))
 for(let i=0;i<9;i++){const b=m.advance(.07).agents.find(p=>p.id===id);assert.equal(b.behavior,'wake');assert.equal(dist(a,b),0)}
})

import {readFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
test('every versioned offline runtime asset exists after building',()=>{const folder='docs/cozy-model-preview',sw=readFileSync(folder+'/sw.js','utf8'),assets=JSON.parse(sw.match(/const ASSETS=(\[[^\n]+?\]), BASE=/)[1]);for(const name of assets)assert.ok(existsSync(resolve(folder,name)),name)})
test('moving the food bowl mid-journey and changing virtual speed replan from the actual current point',()=>{
 const s=defaultCare(),id=s.residents[0].id;let old,charged=0,newFood
 const m=createSocialHabitat(601,{managed:true,residents:s.residents,layout:s.layout,consume:(kind,n,snack,pet)=>{
  if(snack){assert.equal(pet,id);assert.ok(newFood);assert.equal(old.phase,'align')
   const d=SUPPLIES.food;assert.ok(Math.hypot(Math.max(0,Math.abs(old.x-newFood.x)-d.half),Math.max(0,Math.abs(old.z-newFood.z)-d.depth))<=old.radius+.008001);charged++}
  return true
 }})
 old=m.advance(0).agents.find(a=>a.id===id);m.feed(id);let changes=0
 for(let i=0;i<2400&&!charged;i++){
  const a=m.advance(.045,i%3===0?.45:.0225).agents.find(a=>a.id===id)
  if(!a.tubePhase&&!a.wheelPhase&&!a.hidePhase&&!old.tubePhase&&!old.wheelPhase&&!old.hidePhase)assert.ok(dist(a,old)<.005)
  if(!changes&&a.behavior==='eat'&&a.walking){const candidate={...s.layout,food:.085,z:{...s.layout.z,food:-.101}};assert.ok(m.applyLayout(candidate));s.layout=candidate;newFood=supplyPosition(candidate,'food');changes++}
  old=a
 }
 assert.equal(changes,1);assert.equal(charged,1)
})
