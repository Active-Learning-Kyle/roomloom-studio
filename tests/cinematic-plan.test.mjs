import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {sample} from '../src/layout.js'
import {horizontalPlanFrame,planPoint,planMorphAt,PLAN_MORPH_SECONDS} from '../src/cinematic-plan.js'
import {assemblyPoses} from '../src/assembly-preview.js'
const doc=sample(JSON.parse(readFileSync(new URL('../docs/home.json',import.meta.url))))
test('draft and furnished plan share exact horizontal coordinates at every room corner',()=>{
 const f=horizontalPlanFrame(doc.rooms)
 const cam=new T.OrthographicCamera(-f.worldWidth/2,f.worldWidth/2,f.worldHeight/2,-f.worldHeight/2,.02,80)
 cam.position.set(f.centerX,12,f.centerZ);cam.up.set(1,0,0);cam.lookAt(f.centerX,0,f.centerZ);cam.updateMatrixWorld(true);cam.updateProjectionMatrix()
 assert.ok(f.width>f.height*2)
 for(const r of doc.rooms){
  const [x,z,X,Z]=r.bounds
  for(const xx of [x,X])for(const zz of [z,Z]){
   const a=planPoint(f,xx,zz),p=new T.Vector3(xx,0,zz).project(cam),b=[(p.x+1)*f.width/2,(1-p.y)*f.height/2]
   assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-8)
   assert.ok(a[0]>0&&a[0]<f.width&&a[1]>0&&a[1]<f.height)
  }
 }
 const bed=doc.rooms.find(r=>r.id==='bed'),closet=doc.rooms.find(r=>r.id==='closet')
 assert.ok(planPoint(f,closet.bounds[0],closet.bounds[1])[1]<planPoint(f,bed.bounds[0],bed.bounds[1])[1])
 for(const aspect of [.46,1.7,2.16]){
  const p=assemblyPoses(T,doc,aspect)
  assert.equal(p.cinematic.planAzimuth,-Math.PI/2)
  assert.ok(p.bTop.position[1]<75)
 }
})
test('the morph shows A, B, A and B with eased continuous opacity and ends in about two seconds',()=>{
 assert.equal(planMorphAt(0).mix,0)
 assert.equal(planMorphAt(.6).mix,1)
 assert.equal(planMorphAt(1.37).mix,0)
 assert.equal(planMorphAt(PLAN_MORPH_SECONDS).mix,1)
 let previous=0,stages=[]
 for(let t=0;t<=PLAN_MORPH_SECONDS;t+=.005){
  const p=planMorphAt(t)
  assert.ok(p.mix>=0&&p.mix<=1&&Math.abs(p.mix-previous)<.02)
  if(stages.at(-1)!==p.stage)stages.push(p.stage)
  previous=p.mix
 }
 assert.deepEqual(stages,['to-model-1','model-1','to-draft','draft-2','to-model-2','model-2'])
})
