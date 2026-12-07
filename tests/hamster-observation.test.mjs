import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three'
import{habitatViewRadius,observationApproach,approachPoint}from'../src/hamster-observation.js'
import{habitatHeight,habitatFootPose,habitatTier}from'../src/hamster-habitat-terrain.js'
import{openBabyHide,beddingAndTerraces}from'../src/hamster-habitat-scenery.js'
import{hamsterSculpt,animateHamsterSculpt}from'../src/hamster-sculpt.js'
const V=(...a)=>new T.Vector3(...a)
test('responsive observation fit and safe two-stage room approach retain original pose',()=>{
 const cage=new T.Mesh(new T.BoxGeometry(.552,.35,.338));cage.position.set(.326,.344,.218);cage.updateMatrixWorld(true);const eye=V(1.226,1.58,.918),room={bounds:[0,0,3.7,2.9],height:2.7};const blocker=new T.Mesh(new T.BoxGeometry(.36,.44,1.07));blocker.position.set(.202,.24,.95);blocker.updateMatrixWorld(true)
 const p=observationApproach(cage,room,eye,[blocker]);assert.equal(p.points.length,3);assert.deepEqual(approachPoint(p.points,0).toArray(),eye.toArray());assert.ok(approachPoint(p.points,1).y<.62);assert.ok(habitatViewRadius(p.size,.5)>habitatViewRadius(p.size,1.8));for(let k=1;k<100;k++)assert.equal(new T.Box3().setFromObject(blocker).containsPoint(approachPoint(p.points,k/100)),false)
})
test('two accessible virtual terraced levels preserve the tube gate lane; open small shelter has real bore',()=>{
 assert.equal(habitatHeight(-.17,-.012),.035);assert.equal(habitatHeight(.17,-.012),.035);assert.equal(habitatTier(0,.044),1);assert.equal(habitatTier(0,.088),2)
 const g=new T.Group();beddingAndTerraces(g);openBabyHide(g);g.updateMatrixWorld(true);const portal=g.getObjectByName('open arched shelter entrance');assert.equal(new T.Raycaster(V(.177,.053,-.052),V(0,0,-1),0,.022).intersectObject(portal).length,0)
 const baby=hamsterSculpt('gold','baby',.57);for(const z of [-.044,-.063,-.082,-.10]){animateHamsterSculpt(baby,{color:'gold',role:'baby',scale:.57,x:.177,y:.035,z,heading:Math.PI,behavior:'hide',phase:'perform',walking:true,stride:z*15,clock:1,bob:0},.07);baby.updateMatrixWorld(true);const b=new T.Box3().setFromObject(baby.children.find(p=>p.visible),true);assert.ok(b.min.x>.154&&b.max.x<.2&&b.max.y<.071)}
 for(const x of [-.07,0,.07])for(const z of [.023,.050,.083,.105]){const p=habitatFootPose(x,z,0,1);assert.ok(p.y>=habitatHeight(x,z));assert.ok(Math.abs(new T.Vector3(...p.up).dot(new T.Vector3(...p.tangent)))<1e-6)}
})
