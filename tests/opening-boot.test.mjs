import {test} from 'node:test'
import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import * as T from 'three'
import {buildPreviewShell} from '../tools/preview-shell.mjs'
import {openingWidePose,assemblyCamera,assemblyPoses,openingTimelineTime,openingTurnExtra,B_SHOTS,ASSEMBLY_TIMING} from '../src/assembly-preview.js'
import {sample,upgradeLights} from '../src/layout.js'
import {upgradeGeometry} from '../src/sample-update.js'
import {readFileSync} from 'node:fs'
import {advanceOpeningOrbit,brakeOpeningOrbit,OPENING_ORBIT_MS,OPENING_BRAKE_MS} from '../src/opening-motion.js'
test('first-paint preview extracts the real cutaway, stays tiny and tracks exact asset sizes',()=>{
 const d=buildPreviewShell()
 assert.ok(d.vertices>1000&&d.triangles>1000)
 assert.ok(JSON.stringify(d).length<360000)
 assert.equal(Buffer.from(d.coords,'base64').byteLength,d.vertices*6)
 assert.equal(Buffer.from(d.colors,'base64').byteLength,d.vertices*3)
 assert.equal(Buffer.from(d.indices,'base64').byteLength,d.triangles*6)
 for(const [n,size] of Object.entries(d.sizes))assert.equal(size,statSync('docs/'+n).size)
})
test('first paint camera hands off to the native cinematic camera at exactly the same pose',()=>{
 const base=sample(JSON.parse(readFileSync('docs/home.json','utf8'))),doc=upgradeGeometry(upgradeLights(structuredClone(base)),base)
 for(const aspect of [.46,1.6,2.16]){
  for(const offset of [0,-.13,-.8,-2.2,-Math.PI,-2*Math.PI-1.82,-4*Math.PI]){
   const poses=assemblyPoses(T,doc,aspect,offset),extra=openingTurnExtra(aspect,offset)
   assert.deepEqual(openingWidePose(doc.rooms,aspect,offset),assemblyCamera('B',0,poses))
   const start=assemblyCamera('B',B_SHOTS[0].start,poses),wide=openingWidePose(doc.rooms,aspect,offset)
   assert.ok(Math.hypot(...start.position.map((v,k)=>v-wide.position[k]))<1e-9)
   assert.ok(extra>=0&&extra<1.3)
   assert.ok(Math.abs(openingTimelineTime(B_SHOTS[0].turnEnd+extra,extra)-B_SHOTS[0].turnEnd)<1e-9)
   assert.ok(Math.abs(openingTimelineTime(ASSEMBLY_TIMING.B.end+extra,extra)-ASSEMBLY_TIMING.B.end)<1e-9)
   for(const t of [B_SHOTS[0].start,B_SHOTS[0].turnEnd]){
    const a=assemblyCamera('B',t-.00001,poses),b=assemblyCamera('B',t+.00001,poses)
    assert.ok(Math.hypot(...a.position.map((v,k)=>v-b.position[k]))<.002)
   }
  }
 }
})

test('loading orbit completes a full turn without reversing, and deceleration never returns to the initial angle',()=>{
 let angle=0
 for(let ms=0;ms<OPENING_ORBIT_MS;ms+=20){
  const next=advanceOpeningOrbit(angle,20);assert.ok(next<angle);angle=next
 }
 assert.ok(Math.abs(angle+2*Math.PI)<1e-8)
 const start=angle,finish=brakeOpeningOrbit(start,OPENING_BRAKE_MS)
 assert.ok(finish<start&&start-finish<.15)
 for(let t=0;t<OPENING_BRAKE_MS;t+=10)assert.ok(brakeOpeningOrbit(start,t+10)<=brakeOpeningOrbit(start,t))
 assert.equal(brakeOpeningOrbit(start,OPENING_BRAKE_MS+1000),finish)
 assert.equal(advanceOpeningOrbit(angle,5000),advanceOpeningOrbit(angle,100),'background tab cannot fast-forward the visible orbit')
})
test('continuous rotation preserves the whole house at cardinal and intermediate angles',()=>{
 const shell=buildPreviewShell()
 for(const aspect of [.46,.74,1.57,2.16])for(let a=0;a<Math.PI*2;a+=Math.PI/12){
  const p=openingWidePose(shell.rooms,aspect,a),cam=new T.PerspectiveCamera(p.fov,aspect,.03,150)
  cam.position.fromArray(p.position);cam.lookAt(new T.Vector3(...p.target));cam.updateMatrixWorld(true)
  for(const r of shell.rooms){const [x,z,X,Z]=r.bounds;for(const xx of [x,X])for(const zz of [z,Z])for(const y of [0,r.height]){
   const pt=new T.Vector3(xx,y,zz).project(cam)
   assert.ok(Math.abs(pt.x)<.97&&Math.abs(pt.y)<.96)
  }}
 }
})
