import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {DEFAULT_PRECISION,normalizePrecision,precisionMotion} from '../src/precision.js'
import {sample,attach,fits,transform,doorBlocked,validDoc} from '../src/layout.js'
import {slideWall} from '../src/wall-move.js'
import {doorAttachmentSurface,validDoorAttachment} from '../src/room-doors.js'
import {upgradeGeometry} from '../src/sample-update.js'
const base=()=>sample(JSON.parse(fs.readFileSync(new URL('../docs/home.json',import.meta.url))))
const get=(d,id)=>d.items.find(i=>i.id===id)
const near=(a,b,eps=.000001)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b)

test('2cm relative grid and straight assist quantize only motion, not the original position',()=>{
 assert.deepEqual(normalizePrecision(null),DEFAULT_PRECISION)
 assert.deepEqual(precisionMotion(.004,.007,DEFAULT_PRECISION),{dx:0,dz:0,axis:null,step:.02})
 let m=precisionMotion(.071,.008,DEFAULT_PRECISION);near(m.dx,.08);near(m.dz,0);assert.equal(m.axis,'x')
 m=precisionMotion(.081,.017,DEFAULT_PRECISION,m.axis);assert.equal(m.axis,'x')
 m=precisionMotion(.081,.060,DEFAULT_PRECISION,m.axis);assert.equal(m.axis,null);near(m.dz,.06)
 m=precisionMotion(.037,.071,{step:.01,axis:'z'});near(m.dx,0);near(m.dz,.07)
 m=precisionMotion(.037,.071,{step:0,axis:'off'});near(m.dx,.037);near(m.dz,.071);assert.equal(m.axis,null)
})
test('grid retains non-grid mounting offsets and cannot bypass collision validation',()=>{
 const d=base(),tv=get(d,'living-tv'),r=d.rooms.find(r=>r.id===tv.room)
 const move=(distance,minor=0)=>{
   const a=precisionMotion(minor,distance,{step:.02,axis:'z'})
   return attach({...tv},r,tv.x+a.dx,tv.z+a.dz,'floor',null,0)
 }
 const bad=move(-.22,.014),good=move(-.18,.014)
 near(bad.z,.15);near(good.z,.19);near(good.x,tv.x);assert.match(transform(d,tv.id,bad),/墙体或门框/);assert.ok(Array.isArray(transform(d,tv.id,good)))
 const m=get(d,'hall-door-mirror'),a=precisionMotion(.004,.072,{step:.02,axis:'auto'})
 const moved=slideWall(d,m,a.dx,a.dz);near(moved.y,m.y+.08);near(moved.x,m.x);near(moved.z,m.z)
 assert.equal(fits(d,moved),'');assert.ok(validDoorAttachment(d,moved));assert.ok(Array.isArray(transform(d,m.id,moved)))
})
test('mirror default is centred on actual door leaf in both axes; custom mirror stays where edited',()=>{
 const b=base(),m=get(b,'hall-door-mirror'),s=doorAttachmentSurface(b,m),host=get(b,'fixed-16')
 const along=(m.x-s.origin[0])*s.tangent[0]+(m.z-s.origin[1])*s.tangent[1]
 near(along,(s.lo+s.hi)/2);near(m.y+m.size[2]/2,host.y+host.size[2]/2)
 assert.ok(validDoorAttachment(b,m));assert.equal(fits(b,m),'')
 const d=structuredClone(b);d.geometryRevision=11;const q=get(d,'hall-door-mirror')
 Object.assign(q,{x:.2478432637897476,y:.342,z:3.436018466535344})
 upgradeGeometry(d,b);near(q.x,m.x);near(q.y,m.y);near(q.z,m.z)
 const c=structuredClone(b);c.geometryRevision=11;const custom=get(c,'hall-door-mirror')
 Object.assign(custom,{x:.2478432637897476,y:.42,z:3.436018466535344})
 upgradeGeometry(c,b);near(custom.y,.42);near(custom.z,3.436018466535344)
})
test('shower expansion keeps back edge and toilet centred in remaining bay, with safe entry and no furniture collision',()=>{
 const b=base(),tray=get(b,'fixed-3'),glass=get(b,'fixed-6'),wc=get(b,'fixed-5'),stool=get(b,'bath-stool')
 near(tray.z-tray.size[1]/2,3.012);near(tray.size[1],1.016);near(glass.size[1],1.0155)
 const end=tray.z+tray.size[1]/2;near(end,4.028);near(wc.z,(end+4.745)/2)
 near(wc.z-wc.size[1]/2-end,.162);near(stool.z-wc.z,.014)
 assert.equal(fits(b,stool),'');assert.equal(fits(b,get(b,'bath-rug')),'');assert.equal(doorBlocked(b,get(b,'fixed-13')),'');assert.ok(validDoc(b))
 const d=structuredClone(b);d.geometryRevision=11
 Object.assign(get(d,'fixed-3'),{z:3.4825,size:[.918,.941,.1455]})
 Object.assign(get(d,'fixed-5'),{z:4.291});Object.assign(get(d,'bath-stool'),{z:4.305})
 upgradeGeometry(d,b);near(get(d,'bath-stool').z,stool.z);near(get(d,'fixed-5').z,wc.z);near(get(d,'fixed-3').z,tray.z)
 assert.equal(d.geometryRevision,12);const prior=structuredClone(d);upgradeGeometry(d,b);assert.deepEqual(d,prior)
})
