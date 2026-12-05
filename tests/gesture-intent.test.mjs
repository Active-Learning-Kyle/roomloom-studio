import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { tapIntent,toggleEditSelection,initialRotation,rotationDetent,angularDelta } from '../src/gesture-intent.js'
import { rotationPulse,ROTATION_PULSE_MS } from '../src/step-feedback.js'
import { deskFanModel } from '../src/desk-fan.js'
test('first tap offers interaction, double tap edits; different doors and spatially distant taps never count as a double',()=>{
 const a=tapIntent(null,'lamp','',40,50,10)
 assert.equal(a.intent,'interact')
 assert.equal(tapIntent(a.next,'lamp','',42,52,225).intent,'edit')
 assert.equal(tapIntent(a.next,'lamp','',42,52,600).intent,'interact')
 assert.equal(tapIntent(a.next,'desk','',42,52,225).intent,'interact')
 assert.equal(tapIntent(a.next,'lamp','right',42,52,225).intent,'interact')
 assert.equal(tapIntent(a.next,'lamp','',80,100,225).intent,'interact')
 let ids=toggleEditSelection([],'monitor')
 ids=toggleEditSelection(ids,'keyboard');ids=toggleEditSelection(ids,'mouse')
 assert.deepEqual([...ids],['monitor','keyboard','mouse'])
 assert.deepEqual([...toggleEditSelection(ids,'keyboard')],['monitor','mouse'])
})
test('right angles latch at 90,180,270,360, and release at a wider threshold; each new accepted detent has one pulse',()=>{
 let state=initialRotation(0),calls=[]
 for(const raw of [1,4,13,40,84,87,92,99,103,160,178,182,194,268,274,284,357,361,372]){
   state=rotationDetent(raw,state);rotationPulse(n=>calls.push(n),state.entered,true)
   if([87,92,99].includes(raw))assert.equal(state.angle,90)
   if(raw===103)assert.equal(state.lock,null)
 }
 assert.deepEqual(calls,[ROTATION_PULSE_MS,ROTATION_PULSE_MS,ROTATION_PULSE_MS,ROTATION_PULSE_MS])
 assert.equal(rotationDetent(103,{lock:null,raw:80}).angle,90) // skipped across the capture band
 assert.ok(Math.abs(angularDelta(179*Math.PI/180,-179*Math.PI/180)+2)<1e-8)
 assert.equal(rotationPulse(()=>{throw Error()},true,true),false)
 assert.equal(rotationPulse(()=>true,true,false),false)
})
test('small desk fan has a real 3D guard, curved blades and base within stock dimensions',()=>{
 const g=deskFanModel(),b=new T.Box3().setFromObject(g),s=b.getSize(new T.Vector3())
 assert.ok(g.children.filter(o=>o.geometry.type==='TorusGeometry').length>=6)
 assert.equal(g.children.filter(o=>o.geometry.type==='ExtrudeGeometry').length,5)
 assert.ok(s.x<=.136&&s.x>.12&&s.y>.18&&s.y<.193&&s.z<=.126)
 assert.ok(Math.abs(b.min.y)<.0001)
})
