import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
import {sample, fits, validDoc, showerPanelBlocked} from '../src/layout.js'
import {cabinetPanels,doorOpen,panelMotion,toggleCabinetDoor} from '../src/cabinet-doors.js'
import {upgradeGeometry} from '../src/sample-update.js'
import {showerModel} from '../src/shower-model.js'
import {SHOWER_LEFT,SHOWER_RIGHT,SHOWER_ORIGIN,SHOWER_SIZE,SHOWER_FIXED,SHOWER_PANELS,showerSolids} from '../src/shower-layout.js'
const base=()=>sample(JSON.parse(fs.readFileSync(new URL('../docs/home.json',import.meta.url))))
const get=(d,id='fixed-6')=>d.items.find(i=>i.id===id)
const near=(a,b)=>assert.ok(Math.abs(a-b)<.0001,a+' != '+b)

test('two actual L-shaped leaves move independently, along perpendicular tracks away from the corner',()=>{
  const d=base(),i=get(d),model=showerModel();model.position.set(...SHOWER_ORIGIN)
  const left=model.getObjectByName(SHOWER_LEFT),right=model.getObjectByName(SHOWER_RIGHT)
  const bounds=o=>{model.updateMatrixWorld(true);return new T.Box3().setFromObject(o)}
  const a=bounds(left),b=bounds(right)
  assert.ok(a.max.z-a.min.z>.47&&a.max.x-a.min.x<.09)
  assert.ok(b.max.x-b.min.x>.39&&b.max.z-b.min.z<.09)
  assert.deepEqual(cabinetPanels(i).map(p=>p.key),[SHOWER_LEFT,SHOWER_RIGHT])
  assert.equal(showerPanelBlocked(d,i,SHOWER_LEFT),'')
  assert.equal(showerPanelBlocked(d,i,SHOWER_RIGHT),'')
  toggleCabinetDoor(i,SHOWER_LEFT)
  assert.equal(doorOpen(i,SHOWER_LEFT),true);assert.equal(doorOpen(i,SHOWER_RIGHT),false)
  left.position.set(...panelMotion(i,SHOWER_LEFT,true));near(bounds(left).max.z,a.max.z-.472);near(bounds(right).max.x,b.max.x)
  toggleCabinetDoor(i,SHOWER_RIGHT)
  right.position.set(...panelMotion(i,SHOWER_RIGHT,true));near(bounds(right).min.x,b.min.x+.393)
  assert.ok(bounds(left).max.z<3.52);assert.ok(bounds(right).min.x>2.34)
  // The corner has no stationary upright or glass at adult torso height.
  assert.ok(SHOWER_FIXED.every(p=>p.max[1]<.19||p.min[1]>1.91||p.max[2]<3.55||p.min[0]>2.32))
  // Clear opening across the diagonal is around 60 cm rather than a fixed post.
  assert.ok(Math.hypot(bounds(right).min.x-bounds(left).max.x,bounds(right).min.z-bounds(left).max.z)>.56)
  // Every mesh stays in the same declared envelope, with the far window-side
  // jamb and the existing curb unchanged.
  for(const p of [...SHOWER_FIXED,...Object.values(SHOWER_PANELS).flat()]){
    const [x,y,z]=SHOWER_ORIGIN,[w,dep,h]=SHOWER_SIZE
    assert.ok(p.min[0]>=x-w/2-.0001&&p.max[0]<=x+w/2+.0001)
    assert.ok(p.min[2]>=z-dep/2-.0001&&p.max[2]<=z+dep/2+.0001)
    assert.ok(p.min[1]>=y-.0001&&p.max[1]<=y+h+.0001)
  }
  assert.ok(validDoc(d))
})

test('solid geometry follows each leaf and a blocked door cannot sweep through a placed item',()=>{
  const d=base(),i=get(d)
  toggleCabinetDoor(i,SHOWER_LEFT);toggleCabinetDoor(i,SHOWER_RIGHT)
  // Place a small object in the right-side clear opening above the low curb.
  const obstacle={id:'shower-test-obstacle',room:'bath',type:'small',name:'测试物体',size:[.055,.055,.18],x:2.12,z:3.981,y:.26,angle:0,mount:'floor'}
  assert.equal(fits(d,obstacle),'')
  d.items.push(obstacle)
  assert.match(showerPanelBlocked(d,i,SHOWER_RIGHT),/门扇碰到测试物体/)
  assert.equal(showerPanelBlocked(d,i,SHOWER_LEFT),'')
  toggleCabinetDoor(i,SHOWER_RIGHT) // Simulate a rejected state for collision testing.
  assert.match(fits(d,obstacle),/铝框玻璃隔断/)
  // Move left-side obstacle, verify the other leaf independently.
  toggleCabinetDoor(i,SHOWER_RIGHT)
  Object.assign(obstacle,{x:1.943,z:3.748})
  assert.equal(fits(d,obstacle),'')
  assert.match(showerPanelBlocked(d,i,SHOWER_LEFT),/门扇碰到测试物体/)
  assert.equal(showerPanelBlocked(d,i,SHOWER_RIGHT),'')
  assert.notDeepEqual(showerSolids(i),showerSolids(i,true))
})
test('existing saved right-door state migrates without changing unrelated user edits or restoring it later',()=>{
  const b=base(),d=structuredClone(b);d.geometryRevision=12;const i=get(d)
  i.doorStates={'slide-shower':true};get(d,'living-pc').color='#124455'
  const tray=structuredClone(get(d,'fixed-3')), toilet=structuredClone(get(d,'fixed-5'))
  upgradeGeometry(d,b)
  assert.equal(d.geometryRevision,13)
  assert.deepEqual(i.doorStates,{[SHOWER_LEFT]:false,[SHOWER_RIGHT]:true})
  assert.deepEqual(get(d,'fixed-3'),tray);assert.deepEqual(get(d,'fixed-5'),toilet)
  assert.equal(get(d,'living-pc').color,'#124455')
  toggleCabinetDoor(i,SHOWER_LEFT);toggleCabinetDoor(i,SHOWER_RIGHT)
  const saved=structuredClone(d);upgradeGeometry(d,b);assert.deepEqual(d,saved)
  assert.ok(validDoc(d))
})
