import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {sample, fits, transform, attach, findSpace, doorBlocked, wallCollision, validDoc} from '../src/layout.js'
import {doorPose, installedPose, isRoomDoor, doorSlab, roomDoorOpen} from '../src/room-doors.js'
import {cabinetPanels,doorOpen,toggleCabinetDoor,panelMotion} from '../src/cabinet-doors.js'
import {showerModel} from '../src/shower-model.js'
import {SHOWER_LEFT,SHOWER_RIGHT} from '../src/shower-layout.js'
import {interaction} from '../src/interactions.js'
import {shiftGroup} from '../src/organize.js'
import {stretchFace} from '../src/face-resize.js'
import {upgradeGeometry} from '../src/sample-update.js'
const base=()=>sample(JSON.parse(fs.readFileSync(new URL('../docs/home.json',import.meta.url))))
const get=(d,id)=>d.items.find(i=>i.id===id)
const near=(a,b,eps=.0001)=>assert.ok(Math.abs(a-b)<eps, a+' vs '+b)

test('the pictured television stand cannot cross the surveyed closet jamb, but legal contact is retained',()=>{
  const d=base(), tv=get(d,'living-tv')
  const atWall={...tv,z:.15}, good={...tv,z:.19}
  assert.match(wallCollision(d,atWall),/门框/)
  assert.match(transform(d,tv.id,atWall),/门框/)
  assert.equal(wallCollision(d,good),'');assert.ok(Array.isArray(transform(d,tv.id,good)))
  assert.match(shiftGroup(d,[tv.id],0,-.22),/门框/)
  const moved=transform(d,tv.id,good);for(const i of moved)Object.assign(get(d,i.id),i)
  const result=stretchFace(d,tv.id,1,-1,.09)
  assert.ok(result)
  const candidate=result.find(i=>i.id===tv.id)
  assert.equal(wallCollision(d,candidate),'')
  assert.ok(candidate.size[1]<tv.size[1]+.03)
  const rotated={...tv,x:2.53,z:.15,angle:90}
  assert.ok(fits(d,rotated))
})
test('every architectural door has a true alternative pose; new bench and waste bin do not block the entrance',()=>{
  const d=base()
  assert.equal(d.items.filter(isRoomDoor).length,6)
  for(const door of d.items.filter(isRoomDoor)){
    assert.ok(interaction(door)); const before=doorPose(door)
    assert.equal(doorBlocked(d,door),'',door.id)
    door.open=!roomDoorOpen(door)
    const after=doorPose(door)
    assert.ok(Math.hypot(before.x-after.x,before.z-after.z)>0.1)
    assert.equal(doorBlocked(d,door),'',door.id)
    door.open=!roomDoorOpen(door)
  }
  const bench=get(d,'living-bench'),bin=get(d,'living-trash-bin')
  assert.ok(bench.size[1]>1.05);assert.ok(bin.size[2]>bin.size[1])
  assert.ok(bench.z+bench.size[1]/2<bin.z-bin.size[1]/2)
  assert.ok(bin.z+bin.size[1]/2<1.832)
  assert.equal(fits(d,bench),'');assert.equal(fits(d,bin),'')
  const door=get(d,'fixed-17')
  const obstruction={...bin,id:'test-block',x:.44,z:2.28,size:[.21,.21,.5]}
  d.items.push(obstruction)
  assert.match(doorBlocked(d,door),/门扇碰到/)
})
test('the hall mirror follows its door until detached and can be placed in a different room',()=>{
  const d=base(),door=get(d,'fixed-16'),m=get(d,'hall-door-mirror')
  assert.equal(m.fixed,undefined);assert.equal(m.mount,'wall');assert.equal(fits(d,m),'')
  const a=installedPose(d,m);door.open=false;const b=installedPose(d,m)
  assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>.1)
  const moved=attach({...m},d.rooms.find(r=>r.id==='hall'),.96,4.18,'wall',null,.35)
  assert.equal(moved.doorMount,undefined)
  m.stored=true;delete m.doorMount
  const target=findSpace(d,m,'living')
  assert.ok(target);assert.equal(target.mount,'wall')
  assert.equal(target.doorMount,undefined);assert.equal(fits(d,target),'')
})
test('cabinet, fridge, washer, drawers, mirror and shower panels refer to independently operable actual mesh nodes',()=>{
  const d=base(),glb=fs.readFileSync(new URL('../docs/home.glb',import.meta.url))
  const g=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)))
  for(const i of d.items.filter(i=>cabinetPanels(i).length)){
    const node=g.nodes.find(n=>n.name===i.asset),panels=cabinetPanels(i)
    const actual=new Set(i.asset==='fixed-6'?showerModel().children.map(n=>n.name):(node.children||[]).map(k=>g.nodes[k].name))
    for(const p of panels)assert.ok(actual.has(p.key),p.key)
    const old=panels.map(p=>doorOpen(i,p.key));toggleCabinetDoor(i,panels[0].key)
    assert.equal(doorOpen(i,panels[0].key),!old[0])
    panels.slice(1).forEach((p,k)=>assert.equal(doorOpen(i,p.key),old[k+1]))
  }
  assert.equal(cabinetPanels(get(d,'bath-mirror-cabinet')).length,1)
  assert.equal(cabinetPanels(get(d,'kitchen-fridge')).length,2)
  assert.deepEqual(panelMotion(get(d,'fixed-2'),'slide-drawer-0',true),[0,0,-.255])
  assert.deepEqual(panelMotion(get(d,'fixed-6'),SHOWER_LEFT,false),[0,0,0])
  assert.deepEqual(panelMotion(get(d,'fixed-6'),SHOWER_RIGHT,false),[0,0,0])
})
test('new furniture dimensions and heater location match the reference arrangement without overlaps',()=>{
  const d=base(),p=get(d,'living-piano'),pc=get(d,'living-pc'),monitor=get(d,'living-monitor'),input=get(d,'living-input'),sofa=get(d,'living-sofa')
  assert.ok(p.size[1]>1.29&&pc.size[1]>.64&&pc.size[2]>.6985)
  near(p.z+p.size[1]/2,pc.z-pc.size[1]/2);near(pc.z+pc.size[1]/2,sofa.z-sofa.size[1]/2)
  near(monitor.z,pc.z);const mouse=get(d,'living-mouse');near((input.z-input.size[1]/2+mouse.z+mouse.size[1]/2)/2,pc.z,.0002)
  const vanity=get(d,'bed-desk'),bed=get(d,'bed-bed')
  assert.ok(vanity.size[1]>.337&&bed.size[1]<1.928)
  near(bed.z-bed.size[1]/2,vanity.z+vanity.size[1]/2,.004)
  const h=get(d,'bath-heater');near(h.angle,90);assert.ok(h.x>2.45&&h.x<2.53&&h.z<3.11)
  for(const i of d.items.filter(i=>!i.fixed||i.curtain))assert.equal(fits(d,i),'',i.id)
  assert.ok(validDoc(d))
})
test('v1.11 stock migration updates dimensions and new fixtures without overriding a custom item or restoring subsequently removed items',()=>{
  const b=base(),d=structuredClone(b);d.geometryRevision=9
  d.items=d.items.filter(i=>!['bath-mirror-cabinet','hall-door-mirror','living-iron-gate','living-trash-bin'].includes(i.id))
  const bench=get(d,'living-bench');Object.assign(bench,{x:.202,z:.747,size:[.358,.668,.4395]})
  const desk=get(d,'living-pc');desk.color='#345678'
  upgradeGeometry(d,b)
  assert.equal(d.geometryRevision,13);assert.equal(bench.size[1],get(b,'living-bench').size[1])
  assert.equal(desk.color,'#345678');assert.ok(get(d,'hall-door-mirror'))
  d.items=d.items.filter(i=>i.id!=='living-trash-bin')
  const once=structuredClone(d);upgradeGeometry(d,b);assert.deepEqual(d,once)
})
