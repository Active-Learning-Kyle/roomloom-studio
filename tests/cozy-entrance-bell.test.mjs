import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {BELL_SECONDS as HISTORIC_BELL_SECONDS,traditionalBellSamples} from '../src/cozy-doorbell-chime.js'
import {BELL_SECONDS} from '../src/cozy-entry-effects.js'
import {BELL_SHOT,bellShotFrame,findBellMount,ensureEntranceBell,applyBellShot} from '../src/cozy-entrance-bell.js'
test('B chime has two separated strikes, original long decay, bounded gain and no pre-roll',()=>{
 const hz=44100,x=traditionalBellSamples(hz)
 assert.equal(x.length,Math.ceil(hz*HISTORIC_BELL_SECONDS));assert.equal(x[0],0);assert.ok(Math.abs(x.at(-1))<1e-6)
 let peak=Math.max(...x.slice(0,48000).map(Math.abs));assert.ok(peak>.62&&peak<.821)
 const energy=(a,b)=>x.slice(Math.floor(a*hz),Math.floor(b*hz)).reduce((v,k)=>v+k*k,0)
 assert.ok(energy(.005,.06)>.01);assert.ok(energy(.90,.95)>energy(.78,.83))
})
test('doorbell camera pauses, approaches, presses, rebounds, and returns before door opens',()=>{
 const front={position:[-2,1.51,2.3],target:[0,1.14,2.3],fov:60},anchor=[-.11,1.326,1.65]
 assert.deepEqual(bellShotFrame(0,front,anchor,.46).pose,front)
 const p=bellShotFrame(BELL_SHOT.press,front,anchor,.46)
 assert.equal(p.depression,1);assert.equal(p.handVisible,undefined);assert.ok(p.pose.position[0]>front.position[0]);assert.ok(p.pose.position[0]<anchor[0])
 const r=bellShotFrame(BELL_SHOT.returnEnd,front,anchor,1.5);assert.equal(r.handVisible,undefined);assert.equal(r.depression,0);assert.deepEqual(r.pose,front)
 assert.ok(BELL_SHOT.total>=BELL_SHOT.press+BELL_SECONDS)
})
test('a white plate is mounted on a real left wall surface, and the cap depresses 4 mm',()=>{
 const root=new T.Group(),wall=new T.Mesh(new T.BoxGeometry(.16,2.5,3.0),new T.MeshBasicMaterial());wall.position.set(0,1.25,1.5);root.add(wall);root.updateMatrixWorld(true)
 const door={x:0,z:2.3065},hit=findBellMount(root,door);assert.ok(hit);assert.ok(Math.abs(hit[0]+.08)<1e-6);assert.ok(hit[2]<door.z-.5)
 const model=ensureEntranceBell(root,door);assert.ok(model);assert.equal(ensureEntranceBell(root,door),model);assert.ok(Math.abs(model.anchor[0]+.1115)<1e-6)
 const before=model.cap.position.x;applyBellShot(model,{depression:1});assert.ok(Math.abs(model.cap.position.x-before-.004)<1e-8);applyBellShot(model,{depression:0});assert.equal(model.cap.position.x,before)
 assert.equal(model.group.children.length,4);assert.ok(model.group.children.every(o=>!o.isSkinnedMesh));assert.equal(findBellMount(new T.Group(),door),null)
})
