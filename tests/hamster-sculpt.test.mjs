import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {hamsterSculpt} from '../src/hamster-sculpt.js'
import {hamsterCageModel,updateHamster} from '../src/home-detail-models.js'
import {HAMSTER_RADIUS,safeHamsterPoint,BEDDING_Y} from '../src/hamster-motion.js'
const coats=['gold','white','gray']
const connected=g=>{const N=g.attributes.position.count,parent=Array.from({length:N},(_,i)=>i),find=x=>{while(parent[x]!==x){parent[x]=parent[parent[x]];x=parent[x]}return x};for(let i=0;i<g.index.count;i+=3){const a=g.index.getX(i),b=g.index.getX(i+1),c=g.index.getX(i+2);parent[find(a)]=find(b);parent[find(c)]=find(b)}return new Set(parent.map((_,i)=>find(i))).size===1}
test('approved A actual indexed body meshes are continuous, three palettes, one retained topology for every pose and mobile-sized morph skins',()=>{
 const models=coats.map(c=>hamsterSculpt(c));for(const p of models)assert.equal(p.children.length,1)
 for(const p of models)for(const o of p.children){
  const g=o.getObjectByName('continuous-sculpted-fur-body').geometry
  assert.ok(connected(g));assert.ok(g.index.count/3===2976)
  assert.ok(g.attributes.color.normalized);assert.ok(g.morphAttributes.position.length===31);assert.equal(o.name,"hamster-pose-unified")
 }
 const colors=models.map(p=>p.getObjectByName('continuous-sculpted-fur-body').geometry.attributes.color.array)
 assert.notDeepEqual(colors[0],colors[1]);assert.notDeepEqual(colors[1],colors[2])
})
test('mounted family animates, keeps each virtual state independent, and creates small babies only after the event',()=>{
 const g=hamsterCageModel(),other=g.clone(true),behaviors=new Set();g.userData.hamsterSeed=701;let wheelChanged=false,walkingMorph=false,standingEat=false,tube=false
 const start=other.getObjectByName('hamster-gray').position.clone();assert.equal(g.getObjectByName('hamster-gold'),undefined)
 let last
 for(let k=0;k<5400;k++){
  const state=updateHamster(g,.07);last=state;assert.ok(state.agents.length>=2&&state.agents.length<=4)
  for(const a of state.agents){
   if(a.phase==='perform')behaviors.add(a.behavior)
   if(!a.tube&&!a.wheelPhase&&!a.hidePhase)assert.ok(safeHamsterPoint(a.x,a.z,a.radius))
   const p=g.getObjectByName(a.id);assert.equal(p.position.x,a.x);assert.equal(p.position.z,a.z);assert.equal(p.scale.x,a.scale)
   const active=p.children.filter(o=>o.visible);assert.equal(active.length,1)
   const skin=active[0].getObjectByName('continuous-sculpted-fur-body');if(a.walking&&skin.morphTargetInfluences.some(v=>v>.05))walkingMorph=true
   if(a.behavior==='eat'&&a.phase==='perform'&&p.userData.motion.pose==='upright')standingEat=true
   if(a.tube){tube=true;p.updateMatrixWorld(true);const heading=new T.Vector3(0,0,1).applyQuaternion(p.quaternion);assert.ok(heading.distanceTo(new T.Vector3(...a.tube.tangent))<1e-6);assert.equal(p.userData.motion.pose,'quad')}
  }
  if(state.wheelAngle>.1)wheelChanged=true
 }
 for(const name of ['drink','eat','explore','play','rest','tube','wheel','terrace'])assert.ok(behaviors.has(name),name);assert.ok(wheelChanged&&walkingMorph&&standingEat&&tube);assert.equal(last.agents.length,4)
 assert.deepEqual(other.getObjectByName('hamster-gray').position,start);assert.equal(other.userData.hamsterMotion,undefined)
})
