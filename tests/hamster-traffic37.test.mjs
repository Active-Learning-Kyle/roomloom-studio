import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {defaultCare} from '../src/hamster-care.js'
import {mountDetailedTheme} from '../src/hamster-detailed/integration.js'
import {createDetailedMotion} from '../src/hamster-detailed/motion.js'

// Run the production graph with all its authored scenery. No WebGL context
// is needed for pathfinding. Only canvas painting and textures are stubbed.
const ctx=new Proxy({createImageData:(w,h)=>({data:new Uint8Array(w*h*4)})},{get:(o,k)=>k in o?o[k]:()=>ctx})
const assets={map:new Proxy({},{get:()=>({d:new T.Texture(),n:new T.Texture()})})}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)

for(const theme of ['rainforest','lake','desert','snow'])for(const count of [6,10]){
 test(theme+' with '+count+' residents: clear occupied targets and keep separation',t=>{
  const root=new T.Group(),state=defaultCare(),pair=state.residents
  const residents=Array.from({length:count},(_,k)=>({...pair[k%2],...(k<2?{}:{id:'guest'+k})}))
  state.residents=residents
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  t.after(()=>{root.userData.detailedWorld?.dispose();delete globalThis.document})
  mountDetailedTheme(root,theme,assets,state)
  const sim=createDetailedMotion(root.userData.detailedWorld,{residents,consume:()=>true})
  let agents=sim.advance(0,0).agents,completed=0
  assert.equal(agents.length,count)
  const id=agents[0].id
  for(const index of [1,2,3,4]){
   const target=agents[index]
   assert.ok(sim.beginGuideMode(id))
   const order=sim.requestGuide(id,target)
   if(['nest','burrow'].includes(target.detailedNode)){
    assert.equal(order.ok,false)
    sim.cancelGuide(id)
    continue
   }
   assert.ok(order.ok,'reachable surface '+target.detailedNode)
   assert.ok(dist(target,order.point)<.031)
   for(let i=0;i<850&&sim.orders;i++){
    const previous=agents[0]
    agents=sim.advance(.07,.07).agents
    assert.ok(dist(agents[0],previous)<.011,'no teleport')
    for(const a of agents)for(const b of agents){
     if(a===b||a.contactBuddy===b.id||b.contactBuddy===a.id)continue
     assert.ok(dist(a,b)>=a.radius+b.radius-1e-6,'body clearance '+a.id+' / '+b.id)
    }
   }
   assert.equal(sim.takeGuideFailure(),null)
   assert.ok(!sim.orders&&dist(agents[0],order.point)<.0015,'visit actual waypoint')
   completed++
  }
  assert.ok(completed>=3)
 })
}

test('snow: interrupt courtship, visit the occupied tile, then climb without retracing a clear step',t=>{
 const root=new T.Group(),state=defaultCare(),pair=state.residents
 const residents=Array.from({length:10},(_,k)=>({...pair[k%2],...(k<2?{}:{id:'guest'+k,name:'G'+k,fur:k%2?'long':'short'})}))
 state.residents=residents
 globalThis.document={createElement:()=>({getContext:()=>ctx})}
 t.after(()=>{root.userData.detailedWorld?.dispose();delete globalThis.document})
 mountDetailedTheme(root,'snow',assets,state)
 const sim=createDetailedMotion(root.userData.detailedWorld,{residents,consume:()=>true})
 const id=residents[0].id
 sim.setPairing({phase:'courtship',father:id,mother:'guest5'})
 for(let i=0;i<17;i++)sim.advance(.04,.04)
 for(const target of [{x:-.056,y:.19576,z:-.028},{x:0,y:.230018,z:.1105}]){
  assert.ok(sim.beginGuideMode(id))
  const order=sim.requestGuide(id,target)
  assert.ok(order.ok)
  let a
  for(let i=0;i<300&&sim.orders;i++)a=sim.advance(.065,.065).agents[0]
  assert.equal(sim.takeGuideFailure(),null)
  assert.ok(!sim.orders&&dist(a,order.point)<.0015)
  for(let i=0;i<14;i++)sim.advance(.04,.04)
 }
})

test('oasis: a lateral step clears the boxed-in resident at the road bend',t=>{
 const root=new T.Group(),state=defaultCare(),pair=state.residents
 const residents=Array.from({length:10},(_,k)=>({...pair[k%2],...(k<2?{}:{id:'guest'+k})}))
 state.residents=residents
 globalThis.document={createElement:()=>({getContext:()=>ctx})}
 t.after(()=>{root.userData.detailedWorld?.dispose();delete globalThis.document})
 mountDetailedTheme(root,'desert',assets,state)
 const sim=createDetailedMotion(root.userData.detailedWorld,{residents,consume:()=>true})
 const id=residents[0].id
 assert.ok(sim.beginGuideMode(id))
 const order=sim.requestGuide(id,{x:.007121,y:.189819,z:-.076172})
 assert.ok(order.ok)
 let a
 for(let k=0;k<400&&sim.orders;k++){
  const state=sim.advance(.065,.065)
  a=state.agents[0]
  for(const b of state.agents.slice(1))assert.ok(dist(a,b)>=a.radius+b.radius)
 }
 assert.equal(sim.takeGuideFailure(),null)
 assert.ok(!sim.orders&&dist(a,order.point)<.0015)
})
