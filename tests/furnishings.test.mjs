import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {sample, fits, transform, validDoc, surfaceY} from '../src/layout.js'
import {upgradeGeometry} from '../src/sample-update.js'

const home = () => sample(JSON.parse(readFileSync(new URL('../docs/home.json',import.meta.url))))
const near = (a,b) => assert.ok(Math.abs(a-b)<.0001, `${a} vs ${b}`)
test('surveyed freestanding items and countertop equipment all fit in their installed positions', () => {
  const doc=home(), get=id=>doc.items.find(i=>i.id===id)
  assert.ok(validDoc(doc))
  for (const i of doc.items.filter(i=>!i.fixed || i.curtain)) assert.equal(fits(doc,i),'',i.id)
  const piano=get('living-piano'), desk=get('living-pc'), sofa=get('living-sofa')
  near(piano.z+piano.size[1]/2,desk.z-desk.size[1]/2)
  near(desk.z+desk.size[1]/2,sofa.z-sofa.size[1]/2)
  const hob=get('kitchen-hob'), bin=get('kitchen-bin')
  near(hob.y,.668)
  assert.ok(bin.y+bin.size[2]<hob.y-.05)
  for (const id of ['living-tv-screen','living-monitor','living-input','closet-input','closet-monitor']) {
    const i=get(id), p=get(i.parent)
    near(i.y,surfaceY(p,i.surfaceId)+.002)
  }
  const screen=get('living-tv-screen')
  const changes=transform(doc,screen.id,{...screen,x:screen.x+.025})
  assert.deepEqual(changes.map(i=>i.id),[screen.id])
})
test('a stored, rotated and scaled copy of a 1.5 TV splits into its own stand and screen once', () => {
  const base=home(), doc=structuredClone(base)
  const tv=doc.items.find(i=>i.id==='living-tv')
  doc.items=[{...tv,id:'personal-tv',room:'bed',x:.8,z:-1.4,angle:33,
    name:'我的电视',size:[.82593*1.2,.38093,.94344*1.2],hidden:true,stored:true,powered:true}]
  doc.geometryRevision=4
  upgradeGeometry(doc,base)
  const stand=doc.items[0], children=doc.items.filter(i=>i.parent===stand.id)
  assert.equal(children.length,1)
  const [screen]=children
  assert.equal(screen.asset,'living-tv-screen')
  assert.equal(screen.room,'bed')
  assert.equal(screen.powered,true)
  assert.equal(stand.powered,undefined)
  assert.ok(screen.hidden&&screen.stored)
  assert.equal(stand.name,'我的电视')
  near(stand.size[2],.3835*1.2)
  near(screen.size[2],.56294*1.2)
  assert.equal(screen.angle,33)
  assert.equal(doc.items.some(i=>i.asset==='living-monitor'),false)
  assert.ok(validDoc(doc))
  const once=structuredClone(doc)
  upgradeGeometry(doc,base)
  assert.deepEqual(doc,once)
})
