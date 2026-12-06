import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {sample} from '../src/layout.js'
import {assemblyPoses,assemblyCamera,ASSEMBLY_TIMING,assemblyPhase,SCAN_GROUPS,furnitureRevealTime,bOrbitAngle} from '../src/assembly-preview.js'
const doc=sample(JSON.parse(readFileSync(new URL('../docs/home.json',import.meta.url))))
test('both storyboards reveal real rooms and finish at the canonical living station',()=>{
 for(const aspect of [.46,1.78,2.16])for(const variant of ['A','B']){
  const p=assemblyPoses(T,doc,aspect),t=ASSEMBLY_TIMING[variant]
  assert.deepEqual(SCAN_GROUPS.flat().sort(),doc.rooms.map(r=>r.id).sort())
  for(let ms=0;ms<=t.end*1000;ms+=30){const pose=assemblyCamera(variant,ms/1000,p);assert.ok([...pose.position,...pose.target,pose.fov].every(Number.isFinite))}
  const end=assemblyCamera(variant,t.end,p)
  assert.ok(end.position.every((v,i)=>Math.abs(v-p.inside.position[i])<1e-8))
  assert.equal(assemblyPhase(variant,0),'floor')
  assert.equal(assemblyPhase(variant,t.wall+.01),'walls')
  assert.equal(assemblyPhase(variant,t.furniture+.1),'furniture')
  assert.equal(assemblyPhase(variant,t.descent+.1),'descent')
  assert.equal(assemblyPhase(variant,t.end),'done')
  const cam=new T.PerspectiveCamera(p.whole.fov,aspect,.03,150);cam.position.fromArray(p.whole.position);cam.lookAt(new T.Vector3(...p.whole.target));cam.updateMatrixWorld(true)
  for(const r of doc.rooms){const [x,z,X,Z]=r.bounds;for(const xx of [x,X])for(const zz of [z,Z])for(const y of [0,r.height]){const q=new T.Vector3(xx,y,zz).project(cam);assert.ok(Math.abs(q.x)<.91&&Math.abs(q.y)<.91)}}
 }
})
test('furniture is staggered after the structural and opening stages',()=>{
 const i=doc.items.find(i=>i.id==='living-sofa')
 for(const v of ['A','B']){
  const a=furnitureRevealTime(v,i,0,10,0,0,10),b=furnitureRevealTime(v,i,9,10,0,9,10)
  assert.ok(a>=ASSEMBLY_TIMING[v].doors&&b>a)
 }
})

test('B keeps turning during the room holds and joins the final descent without a jump',()=>{
 for(const aspect of [.46,1.78]){
  const poses=assemblyPoses(T,doc,aspect)
  for(const [t,u] of [[2.22,2.53],[3.36,3.62],[4.5,4.7],[5.58,5.88]]){
   const a=assemblyCamera('B',t,poses),b=assemblyCamera('B',u,poses)
   const yaw=p=>Math.atan2(p.position[0]-p.target[0],p.position[2]-p.target[2])
   assert.ok(Math.abs(yaw(b)-yaw(a))>.04)
  }
  const end=ASSEMBLY_TIMING.B.descent,a=assemblyCamera('B',end-.0001,poses),b=assemblyCamera('B',end,poses)
  assert.ok(Math.hypot(...a.position.map((x,i)=>x-b.position[i]))<.01)
  assert.ok(Math.abs(bOrbitAngle(end))>Math.PI*.70)
  assert.deepEqual(assemblyCamera('A',1.6,poses),assemblyCamera('A',3.2,poses))
 }
})
