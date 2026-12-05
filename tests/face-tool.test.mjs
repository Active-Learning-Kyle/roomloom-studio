import test from 'node:test'
import assert from 'node:assert/strict'
import { stretchFace, faceNormal, movableFace } from '../src/face-resize.js'
import { createItem, sample, upgradeLights } from '../src/layout.js'
import { readFileSync } from 'node:fs'

function fixture(angle=0) {
  const room = {id:'r',bounds:[0,0,6,6],height:2.7}
  const table = {...createItem('table','r'),id:'desk',size:[1,1,.8],x:3,z:3,y:0,angle}
  return { rooms:[room],items:[table] }
}
test('rotated local faces move independently, keeping the opposite face fixed', () => {
  for (const angle of [0,37,90,180]) for (const axis of [0,1,2]) for (const sign of [-1,1]) {
    const d = fixture(angle), i = d.items[0]
    if (!movableFace(i,axis,sign)) continue
    const [next] = stretchFace(d,i.id,axis,sign,.27)
    const n = faceNormal(i,axis,sign)
    function opposite(o) {return [o.x,o.y+o.size[2]/2,o.z].map((v,k)=>v-n[k]*o.size[axis]/2)}
    opposite(next).forEach((v,k)=>assert.ok(Math.abs(v-opposite(i)[k])<1e-9))
    next.size.forEach((v,k)=>assert.equal(v,i.size[k]+(k===axis?.27:0)))
  }
})
test('stretch stops at furniture or ceiling and preserves the mounting face and child support', () => {
  const d=fixture(), root=d.items[0]
  d.items.push({...createItem('small','r'),id:'cup',parent:'desk',mount:'top',x:2.8,z:3,y:.802})
  const [t,c] = stretchFace(d,'desk',2,1,.22)
  assert.equal(c.x,2.8)
  assert(Math.abs(c.y-1.022)<.00001)
  assert(Math.abs(t.size[2]-1.02)<.00001)
  const ceiling = stretchFace(d,'desk',2,1,10)[1]
  assert(ceiling.y+ceiling.size[2]<=2.704 && ceiling.y+ceiling.size[2]>2.69)
  d.items.push({...createItem('cabinet','r'),x:4.4,z:3,size:[1,1,1]})
  const stopped=stretchFace(d,'desk',0,1,4)[0]
  assert(Math.abs(stopped.x+stopped.size[0]/2-3.9)<.004)
  assert.equal(stretchFace(d,'desk',2,-1,.4),null)
  root.locked=true
  assert.equal(stretchFace(d,'desk',1,-1,.4),null)
})
test('old bedroom pair splits across the rooms exactly once',()=>{
  const d=sample(JSON.parse(readFileSync(new URL('../docs/home.json',import.meta.url))))
  const first=d.items.find(i=>i.id==='light-bed')
  const moved=d.items.find(i=>i.id==='light-closet')
  Object.assign(moved,{...first,id:'light-bed-2',z:first.z+.24,on:true})
  first.z-=.24
  d.night=true
  d.lightRevision=2
  upgradeLights(d)
  assert.equal(moved.id,'light-closet')
  assert.equal(moved.room,'closet')
  assert.equal(moved.on,false)
  moved.on=true
  upgradeLights(d)
  assert.equal(moved.on,true)
  assert.equal(d.items.filter(i=>i.mainLight && i.room==='bed').length,1)
})
