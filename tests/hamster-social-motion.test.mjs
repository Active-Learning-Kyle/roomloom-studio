import test from 'node:test'
import assert from 'node:assert/strict'
import {createSocialHabitat} from '../src/hamster-social-motion.js'
import {safeHamsterPoint,HAMSTER_RADIUS} from '../src/hamster-motion.js'
import {TUBE_SEGMENTS} from '../src/hamster-tube-route.js'

test('virtual family starts with two adults, unlocks at most two smaller babies, and has a safe connected tube and wheel',()=>{
 let allColors=new Set(),full=0,hideVisits=0,tiers=new Set()
 for(const seed of [601,701,801,991,123456]){
  const home=createSocialHabitat(seed),initial=home.advance(0),performed=new Set(),segments=new Set(),directions=new Set();let run=0,maxRun=0,last
  assert.deepEqual(initial.agents.map(a=>[a.role,a.color,a.scale]),[['father','gray',1],['mother','white',1]])
  for(let k=0;k<10000;k++){
   const s=home.advance(.07),{agents,wheelOwner,tubeOwner}=s;last=s;assert.ok(agents.length>=2&&agents.length<=4);assert.ok(s.unlocks<=2)
   if(s.clock<70)assert.equal(agents.length,2)
   for(const a of agents){
    if(!a.tube&&!a.wheelPhase&&!a.hidePhase)assert.ok(safeHamsterPoint(a.x,a.z,a.radius))
    if(a.role==='baby'){allColors.add(a.color);assert.equal(a.scale,.57);assert.ok(a.radius<HAMSTER_RADIUS)}else assert.notEqual(a.color,'gold')
    if(a.phase==='perform')performed.add(a.behavior);if(a.hidePhase==='inside'){assert.equal(a.role,'baby');hideVisits++}if(a.terrain)tiers.add(a.terrain.tier)
    if(a.wheelPhase)assert.equal(wheelOwner,a.id)
    if(a.tube){assert.equal(tubeOwner,a.id);segments.add(a.tube.segment);directions.add(a.tube.reverse)}
   }
   for(let i=0;i<agents.length;i++)for(let j=i+1;j<agents.length;j++){const a=agents[i],b=agents[j];assert.ok(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)>=a.radius+b.radius+.00699)}
   assert.ok(agents.filter(a=>a.wheelPhase).length<=1);assert.ok(agents.filter(a=>a.tube).length<=1)
   if(agents.some(a=>a.wheelPhase==='running')){run+=.07;maxRun=Math.max(run,maxRun)}else run=0
  }
  assert.equal(last.agents.length,4);assert.equal(last.unlocks,2);assert.ok(last.loopCount>0);full+=last.fullLoopCount
  for(const name of ['drink','eat','explore','play','rest','tube','wheel','terrace'])assert.ok(performed.has(name),name+' performed');assert.ok(maxRun<=9.1)
  for(const p of TUBE_SEGMENTS)assert.ok(segments.has(p.name));assert.ok(segments.has('left-ramp')&&segments.has('right-ramp'));assert.equal(directions.size,2)
 }
 assert.ok(full>0&&hideVisits>0);assert.equal(tiers.size,3);assert.deepEqual([...allColors].sort(),['gold','gray','white'])
})
