import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {sample, fits, transform, validDoc, surfaceY, createItem} from '../src/layout.js'
import {upgradeGeometry} from '../src/sample-update.js'
import {cabinetPanels, doorOpen, toggleCabinetDoor} from '../src/cabinet-doors.js'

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

test('the tiled pier blocks placement but the floor beside the bin remains usable', () => {
  const doc = home()
  const item = createItem('small','kitchen',{size:[.08,.10,.20],x:1.27,y:.01,z:5.09})
  assert.equal(fits(doc,item),'')
  assert.ok(fits(doc,{...item,x:1.09}))
  assert.ok(fits(doc,{...item,x:1.69}))
  assert.ok(fits(doc,{...item,y:.56}))
})

test('upgrading the open counter preserves the cooking surface and personal bin edits', () => {
  const base = home()
  const old = structuredClone(base)
  old.geometryRevision = 7
  const get = (doc,id) => doc.items.find(i=>i.id===id)
  const oldCounter = get(old,'fixed-1'), hob = get(old,'kitchen-hob')
  Object.assign(oldCounter,{y:.35294,size:[1.0525,.512,.37556]})
  oldCounter.faces[0].h = .83358
  const before = surfaceY(oldCounter,oldCounter.faces[0].id)
  const bin = get(old,'kitchen-bin')
  Object.assign(bin,{x:1.51,y:.0085,z:5.11,size:[.47,.339,.3145]})
  old.items.push({...structuredClone(bin),id:'stored-copy',stored:true,x:1.8,size:[.4,.3,.2]})
  const removed = structuredClone(old)
  removed.items = removed.items.filter(i=>i.id!==bin.id)
  const hobY = hob.y
  upgradeGeometry(old,base)
  assert.equal(old.geometryRevision,12)
  near(before,surfaceY(oldCounter,oldCounter.faces[0].id))
  assert.equal(hob.y,hobY)
  assert.deepEqual(bin.size,get(base,bin.id).size)
  near(bin.x,get(base,bin.id).x)
  near(bin.z,get(base,bin.id).z)
  const personal = get(old,'stored-copy')
  assert.equal(personal.x,1.8)
  assert.deepEqual(personal.size,[.4,.3,.2])
  assert.equal(personal.stored,true)
  const once = structuredClone(old)
  upgradeGeometry(old,base)
  assert.deepEqual(old,once)
  upgradeGeometry(removed,base)
  assert.equal(get(removed,'kitchen-bin'),undefined)
})

test('television mesh local bounds and normals agree with the editable rectangle',()=>{
  const bin=readFileSync(new URL('../docs/home.glb',import.meta.url))
  const length=bin.readUInt32LE(12), glb=JSON.parse(bin.subarray(20,20+length))
  const doc=home()
  for (const id of ['living-tv','living-tv-screen']) {
    const node=glb.nodes.find(n=>n.name===id),item=doc.items.find(i=>i.id===id)
    const primitives=glb.meshes[node.mesh].primitives
    const positions=primitives.map(p=>glb.accessors[p.attributes.POSITION])
    const dimensions=[0,2,1].map(k=>Math.max(...positions.map(a=>a.max[k]))-Math.min(...positions.map(a=>a.min[k])))
    dimensions.forEach((v,k)=>near(v,item.size[k]))
    assert.equal(item.angle,0)
    // The largest flat TV face has a local Z-axis normal. Previous assets included six degrees of yaw.
    if(id==='living-tv-screen'){
      const normals=glb.accessors[primitives[1].attributes.NORMAL],v=glb.bufferViews[normals.bufferView]
      const ofs=28+length+v.byteOffset+(normals.byteOffset||0)
      let forward=0,notAligned=0
      for(let n=0;n<normals.count;n++){
        const x=bin.readFloatLE(ofs+n*12),y=bin.readFloatLE(ofs+n*12+4),z=bin.readFloatLE(ofs+n*12+8)
        if(Math.abs(z)>.98&&Math.abs(y)<.02){forward++;if(Math.abs(x)>.005)notAligned++}
      }
      assert.ok(forward>0);assert.equal(notAligned,0)
    }
  }
})
test('television correction updates an untouched layout once and preserves custom rotation and sizes',()=>{
  const base=home(),older=structuredClone(base),get=(doc,id)=>doc.items.find(i=>i.id===id)
  older.geometryRevision=8
  const tv=get(older,'living-tv'),screen=get(older,'living-tv-screen')
  Object.assign(tv,{angle:5,size:[.82593,.38093,.3835]})
  Object.assign(screen,{x:2.83277,z:.36984,angle:5,size:[.77384,.19498,.56294]})
  const custom=structuredClone(older)
  Object.assign(get(custom,'living-tv'),{x:2.72,angle:29,size:[.81,.38,.3835]})
  Object.assign(get(custom,'living-tv-screen'),{x:2.72,angle:29,size:[.73,.19,.56]})
  upgradeGeometry(older,base)
  assert.equal(older.geometryRevision,12)
  assert.equal(tv.angle,0);assert.equal(screen.angle,0)
  assert.deepEqual(tv.size,get(base,tv.id).size)
  assert.deepEqual(screen.size,get(base,screen.id).size)
  assert.ok(!fits(older,tv)&&!fits(older,screen))
  const once=structuredClone(older);upgradeGeometry(older,base);assert.deepEqual(older,once)
  upgradeGeometry(custom,base)
  assert.deepEqual([get(custom,'living-tv').x,get(custom,'living-tv').angle],[2.72,29])
  assert.deepEqual(get(custom,'living-tv-screen').size,[.73,.19,.56])
})
test('range hood cabinet contains exactly four independent hinged doors, including the return',()=>{
  const bin=readFileSync(new URL('../docs/home.glb',import.meta.url))
  const glb=JSON.parse(bin.subarray(20,20+bin.readUInt32LE(12)))
  const doc=home(),straight=doc.items.find(i=>i.id==='fixed-9'),corner=doc.items.find(i=>i.id==='kitchen-fan-cabinet')
  const p=cabinetPanels(straight),q=cabinetPanels(corner)
  assert.deepEqual(p.map(v=>v.key.split('-')[1]),['neg','pos','neg'])
  assert.deepEqual(q.map(v=>v.key.split('-')[1]),['neg'])
  for(const item of [straight,corner]){
    const root=glb.nodes.find(n=>n.name===item.asset)
    const hinges=root.children.map(id=>glb.nodes[id].name).filter(n=>n.startsWith('hinge-'))
    assert.deepEqual(hinges.sort(),cabinetPanels(item).map(p=>p.key).sort())
  }
  toggleCabinetDoor(straight,p[0].key)
  assert.deepEqual(p.map(v=>doorOpen(straight,v.key)),[true,false,false])
  toggleCabinetDoor(straight,p[1].key)
  assert.deepEqual(p.map(v=>doorOpen(straight,v.key)),[true,true,false])
  toggleCabinetDoor(straight,p[0].key)
  toggleCabinetDoor(corner,q[0].key)
  assert.deepEqual(p.map(v=>doorOpen(straight,v.key)),[false,true,false])
  assert.equal(doorOpen(corner,q[0].key),true)
  delete straight.doorStates;straight.open=true
  toggleCabinetDoor(straight,p[2].key)
  assert.deepEqual(p.map(v=>doorOpen(straight,v.key)),[true,true,false])
  assert.ok(validDoc(doc))
})
