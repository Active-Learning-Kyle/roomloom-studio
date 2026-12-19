import test from 'node:test'
import assert from 'node:assert/strict'
import {createSocialHabitat} from '../src/hamster-social-motion.js'
import {defaultCare,emptyHabitatLayout} from '../src/hamster-care.js'
test('a custom layout resident walks clear of the marked spot without overlap or a teleport',()=>{
 for(const seed of [121,601,989,7]){
  const sim=createSocialHabitat(seed,{managed:true,residents:defaultCare().residents,layout:emptyHabitatLayout(),consume:()=>true})
  const [start,other]=sim.advance(0,0).agents
  assert.ok(sim.beginGuideMode(start.id))
  const goal=sim.requestGuide(start.id,other)
  assert.ok(goal.ok)
  let last=start,done=false
  for(let i=0;i<350;i++){
   const [a,b]=sim.advance(.04,0).agents
   assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>=a.radius+b.radius+.00699)
   assert.ok(Math.hypot(a.x-last.x,a.z-last.z)<.006)
   last=a
   if(Math.hypot(a.x-other.x,a.z-other.z)<.0001){done=true;break}
  }
  assert.ok(done,'actual target seed '+seed)
 }
})
