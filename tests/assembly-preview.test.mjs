import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {sample} from '../src/layout.js'
import {assemblyPoses,assemblyCamera,ASSEMBLY_TIMING,assemblyPhase,SCAN_GROUPS,furnitureRevealTime} from '../src/assembly-preview.js'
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
