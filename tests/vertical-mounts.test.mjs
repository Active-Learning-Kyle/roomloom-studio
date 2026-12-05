
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {sample, fits, transform, wallCollision} from '../src/layout.js'
import {slideWall, wallDragFrame} from '../src/wall-move.js'
import {installedPose, validDoorAttachment, doorAttachmentSurface, doorPose} from '../src/room-doors.js'
import {panelMotion,panelYaw,doorOpen} from '../src/cabinet-doors.js'
import {upgradeGeometry} from '../src/sample-update.js'
const base=()=>sample(JSON.parse(fs.readFileSync(new URL('../docs/home.json',import.meta.url))))
const get=(d,id)=>d.items.find(i=>i.id===id)
const near=(a,b,eps=.0001)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b)
test('every editable vertical fitting moves in height, tangent and within its mounting bounds',()=>{
  const d=base()
  for(const i of d.items.filter(i=>i.mount==='wall')){
    const a=slideWall(d,i,0,.045)
    near(a.y,i.y+.045);near(a.x,i.x,.003);near(a.z,i.z,.003)
    assert.equal(fits(d,a),'',i.id)
    const beyond=slideWall(d,i,0,30),r=d.rooms.find(r=>r.id===i.room)
    assert.ok(beyond.y+beyond.size[2]<=r.height+.001)
    if(i.doorMount)assert.ok(validDoorAttachment(d,beyond))
  }
  const art=get(d,'bed-posters'),f=wallDragFrame(d,art)
  assert.equal(f.tx,0);near(f.tz,1)
  const shifted=slideWall(d,art,.1,.05);near(shifted.x,art.x);near(shifted.z,art.z+.1);near(shifted.y,art.y+.05)
  const cabinet=get(d,'closet-shelves')
  const bad={...cabinet,x:4.2};assert.ok(fits(d,bad));assert.ok(!fits(d,slideWall(d,cabinet,0,.06)))
})
test('mirror is on the door face, follows the rotating plane, and cannot be saved outside the leaf',()=>{
  const d=base(), m=get(d,'hall-door-mirror'),door=get(d,'fixed-16')
  for(const state of [true,false]){
    door.open=state;const f=wallDragFrame(d,m),p=installedPose(d,m)
    near(f.x,p.x);near(f.z,p.z)
    const a=slideWall(d,m,-.07,.05),posed=installedPose(d,a)
    near(posed.x-p.x,-.07*f.tx);near(posed.z-p.z,-.07*f.tz)
    near(posed.y-p.y,.05);assert.equal(fits(d,a),'')
    assert.ok(Array.isArray(transform(d,m.id,a)))
    const out=slideWall(d,m,-50,-50);assert.ok(validDoorAttachment(d,out))
    assert.match(fits(d,{...m,y:2}),/高度|安装范围/)
    assert.match(fits(d,{...m,x:m.x+.2}),/安装范围/)
  }
  assert.equal(doorAttachmentSurface(d,m).angle,96)
  const gate=get(d,'living-gate-fu')
  const move=slideWall(d,gate,0,.03);assert.equal(fits(d,move),'')
  assert.equal(move.doorMount,'living-iron-gate')
})
function meshInfo(){
 const b=fs.readFileSync(new URL('../docs/home.glb',import.meta.url));const len=b.readUInt32LE(12)
 const g=JSON.parse(b.toString('utf8',20,20+len)),data=28+len
 const node=id=>g.nodes.find(n=>n.name===id)
 const bounds=(n,origin,material)=>{
   let mn=[Infinity,Infinity,Infinity],mx=[-Infinity,-Infinity,-Infinity]
   for(const p of g.meshes[n.mesh].primitives.filter(p=>material===undefined||p.material===material)){
     const a=g.accessors[p.attributes.POSITION],v=g.bufferViews[a.bufferView]
     for(let k=0;k<a.count;k++)for(let j=0;j<3;j++){
       const x=b.readFloatLE(data+(v.byteOffset||0)+(a.byteOffset||0)+k*12+j*4)+origin[j]
       mn[j]=Math.min(mn[j],x);mx[j]=Math.max(mx[j],x)
     }
   }
   return {mn,mx}
 }
 const child=(parent,id)=>{const root=node(parent),leaf=node(id),origin=root.translation.map((x,k)=>x+leaf.translation[k]);return {origin,bounds:bounds(leaf,origin)}}
 return {g,node,bounds,child}
}
test('mirror cabinet and corner cabinet actually hinge on the right, with a thin corner reveal',()=>{
 const {node,child}=meshInfo(),m=child('bath-mirror-cabinet','hinge-neg-bath-mirror-cabinet-0')
 near(m.origin[0],m.bounds.mx[0],.004);assert.ok(panelYaw('hinge-neg-bath-mirror-cabinet-0',true)>0)
 const c=child('kitchen-fan-cabinet','hinge-neg-kitchen-fan-cabinet-1')
 near(c.origin[2],c.bounds.mx[2],.004);assert.ok(panelYaw('hinge-neg-kitchen-fan-cabinet-1',true)>0)
 const adj=child('fixed-9','hinge-neg-fixed-9-6')
 assert.ok(c.bounds.mn[0]-adj.bounds.mx[0]>.004&&c.bounds.mn[0]-adj.bounds.mx[0]<.025)
 near(node('bath-heater').translation[0],2.49)
})
test('shower fixed pane remains mirror-side while right leaf slides left on a distinct parallel track',()=>{
 const {node,child,bounds}=meshInfo(),root=node('fixed-6'),leaf=child('fixed-6','slide-shower')
 const glass=bounds(node('slide-shower'),leaf.origin,164)
 assert.ok(glass.mn[0]>2.33&&glass.mx[0]>2.77)
 const fixed=bounds(root,root.translation,164)
 assert.ok(fixed.mx[0]<2.38) // side pane and front fixed pane now both lie on the mirror side
 const closed=panelMotion(get(base(),'fixed-6'),'slide-shower',false),open=panelMotion(get(base(),'fixed-6'),'slide-shower',true)
 assert.deepEqual(closed,[0,0,0]);assert.deepEqual(open,[-.415,0,0])
 assert.ok(leaf.bounds.mx[0]+open[0]<2.38&&leaf.bounds.mn[0]+open[0]>1.90)
})
test('revision 11 preserves custom layout and state while repairing old embedded mounted mirror',()=>{
 const b=base(),d=structuredClone(b),m=get(d,'hall-door-mirror'),h=get(d,'bath-heater')
 d.geometryRevision=10;Object.assign(m,{x:.2385,z:3.437,y:.41});h.x=2.225
 get(d,'bath-mirror-cabinet').doorStates={'hinge-neg-bath-mirror-cabinet-0':true}
 get(d,'living-pc').color='#123456'
 upgradeGeometry(d,b);assert.equal(d.geometryRevision,11);near(h.x,2.49);near(m.y,.41)
 assert.ok(validDoorAttachment(d,m));assert.equal(get(d,'living-pc').color,'#123456')
 assert.equal(doorOpen(get(d,'bath-mirror-cabinet'),'hinge-neg-bath-mirror-cabinet-0'),true)
 const before=structuredClone(d);upgradeGeometry(d,b);assert.deepEqual(d,before)
})
