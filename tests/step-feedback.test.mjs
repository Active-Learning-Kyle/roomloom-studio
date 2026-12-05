import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import {stepReading,measureDrag,signedNumber,stepTracker,canRequestHaptic,PULSE_MS,MIN_PULSE_INTERVAL} from '../src/step-feedback.js'
import {normalizePrecision,precisionMotion} from '../src/precision.js'
import {sample,attach,transform} from '../src/layout.js'
import {slideWall} from '../src/wall-move.js'
const base=()=>sample(JSON.parse(fs.readFileSync(new URL('../docs/home.json',import.meta.url))))
const get=(d,id)=>d.items.find(i=>i.id===id)
test('readout shows signed actual centimetres and cells for all four grid sizes, zero and free movement',()=>{
 for(const step of [.01,.02,.05,.1]){
   const r=stepReading(step*3,-step*2,step)
   assert.equal(signedNumber(r.axes[0].grids),'+3')
   assert.equal(signedNumber(r.axes[1].grids),'-2')
   assert.equal(signedNumber(r.axes[0].cm),'+'+signedNumber(step*300).replace('+',''))
   assert.deepEqual(r.axes.map(a=>a.cell),[3,-2])
 }
 const clamped=stepReading(.031,-.014,.02)
 assert.equal(signedNumber(clamped.axes[0].grids),'+1.6')
 assert.deepEqual(clamped.axes.map(a=>a.cell),[1,0])
 const f=stepReading(.0123,0,0)
 assert.equal(f.axes[0].grids,null);assert.equal(signedNumber(f.axes[0].cm),'+1.2')
 assert.equal(signedNumber(f.axes[1].cm),'0')
})
test('each new accepted grid cell requests one 10ms pulse with no queue, same cell or rapid repeats do not',()=>{
 const calls=[],tracker=stepTracker(n=>{calls.push(n);return true})
 const accept=(dx,dz,ms,enabled=true)=>tracker.accept(stepReading(dx,dz,.02),ms,enabled)
 assert.equal(accept(0,0,0).changed,false)
 assert.deepEqual(accept(.02,0,10),{changed:true,requested:true})
 assert.deepEqual(accept(.02,0,90),{changed:false,requested:false})
 assert.deepEqual(accept(.04,0,20),{changed:true,requested:false})
 assert.deepEqual(accept(.06,.02,70),{changed:true,requested:true})
 assert.deepEqual(accept(.18,.06,130),{changed:true,requested:true}) // many cells, one pulse
 assert.equal(accept(.18,.06,300).requested,false)
 assert.equal(accept(.16,.04,400,false).requested,false)
 assert.deepEqual(calls,[PULSE_MS,PULSE_MS,PULSE_MS]);assert.equal(MIN_PULSE_INTERVAL,60)
})
test('haptic is optional and only on a coarse touch pointer with an available API; fallback counts update',()=>{
 const nav={vibrate:()=>true}
 assert.ok(canRequestHaptic(nav,true,'touch'));assert.ok(!canRequestHaptic(nav,false,'touch'));assert.ok(!canRequestHaptic(nav,true,'mouse'));assert.ok(!canRequestHaptic({},true,'touch'))
 assert.equal(normalizePrecision({step:.02,axis:'auto'}).haptic,true);assert.equal(normalizePrecision({step:.02,axis:'auto',haptic:false}).haptic,false)
 const fallback=stepTracker(undefined)
 assert.deepEqual(fallback.accept(stepReading(.02,0,.02),100),{changed:true,requested:false})
 assert.deepEqual(fallback.accept(stepReading(.05,.04,0),200),{changed:false,requested:false})
 const refused=stepTracker(()=>false)
 assert.deepEqual(refused.accept(stepReading(.02,0,.02),100),{changed:true,requested:false})
 const throwing=stepTracker(()=>{throw Error('blocked')})
 assert.deepEqual(throwing.accept(stepReading(.02,0,.02),100),{changed:true,requested:false})
})
test('rejected collision attempts leave last accepted displacement and do not request a pulse',()=>{
 const d=base(),tv=get(d,'living-tv'),room=d.rooms.find(r=>r.id===tv.room)
 const calls=[],tracker=stepTracker(n=>{calls.push(n);return true})
 let accepted=tv
 const move=(dz,now)=>{
   const a=precisionMotion(0,dz,{step:.02,axis:'z'}),p=attach({...tv},room,tv.x+a.dx,tv.z+a.dz,'floor',null,0)
   const result=transform(d,tv.id,p)
   if(!Array.isArray(result))return {blocked:true,reading:measureDrag(d,tv,accepted,false,a.step)}
   accepted=result[0];const reading=measureDrag(d,tv,accepted,false,a.step)
   return {blocked:false,reading,...tracker.accept(reading,now)}
 }
 const good=move(-.18,100);assert.equal(good.blocked,false);assert.equal(good.reading.axes[1].cell,-9);assert.equal(calls.length,1)
 const blocked=move(-.22,200);assert.equal(blocked.blocked,true);assert.equal(blocked.reading.axes[1].cell,-9);assert.equal(signedNumber(blocked.reading.axes[1].cm),'-18');assert.equal(calls.length,1)
 assert.equal(move(-.18,300).requested,false);assert.equal(calls.length,1)
 const back=move(-.16,400);assert.equal(back.reading.axes[1].cell,-8);assert.equal(calls.length,2)
})
test('door-mounted mirror measures across and height correctly in both open and closed poses',()=>{
 const d=base(),m=get(d,'hall-door-mirror'),door=get(d,'fixed-16')
 for(const open of [true,false]){
   door.open=open
   const next=slideWall(d,m,.04,.08),r=measureDrag(d,m,next,true,.02)
   assert.equal(signedNumber(r.axes[0].cm),'+4');assert.equal(signedNumber(r.axes[1].cm),'+8');assert.deepEqual(r.axes.map(a=>a.cell),[2,4])
 }
})
