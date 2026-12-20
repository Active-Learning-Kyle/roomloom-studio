import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {detailedSample} from '../src/home-detail-layout.js'
import {createItem,validDoc,sample,fits,family,attach} from '../src/layout.js'
import {shiftGroup} from '../src/organize.js'
import {pack,packed,locate,roomAt,placeChanges,destinations} from '../src/relocation.js'
import {placementOptions} from '../src/placement.js'
import {digitalPiano} from '../src/digital-piano.js'
import {upgradeGeometry} from '../src/sample-update.js'
const base=detailedSample(sample(JSON.parse(readFileSync(new URL('../docs/home.json',import.meta.url)))))
const get=(d,id)=>d.items.find(i=>i.id===id)
const room=id=>base.rooms.find(r=>r.id===id)
const doc=()=>({version:1,kind:'custom',rooms:[{id:'a',name:'A',bounds:[0,0,3,3],height:2.7},{id:'b',name:'B',bounds:[3.1,0,6,3],height:2.5}],items:[]})
test('all movable residential originals survive pack, JSON, reopen and restore without duplication',()=>{
  let n=0
  for(const item of base.items.filter(i=>!i.fixed&&!i.curtain&&!i.immersiveDevice&&!i.stored&&!i.id.includes('hamster'))){
    let d=structuredClone(base)
    pack(d,get(d,item.id))
    assert.ok(validDoc(d))
    d=upgradeGeometry(JSON.parse(JSON.stringify(d)),base)
    const i=get(d,item.id)
    assert.ok(packed(d).includes(i),item.id)
    const result=locate(d,i,{room:i.room,mount:'original'})
    assert.ok(result,item.id)
    placeChanges(d,result)
    assert.ok(validDoc(d))
    assert.equal(d.items.filter(o=>o.id===item.id).length,1)
    for(const key of ['x','y','z','room','parent','angle','mount','color','asset','stored'])assert.equal(get(d,item.id)[key],item[key],item.id+' '+key)
    n++
  }
  assert.ok(n>=60)
})
for(const r of base.rooms)test('find and validate a rotated bench in '+r.id,()=>{
 const d=structuredClone(base),bench=get(d,'living-stool')
 pack(d,bench)
 const changes=locate(d,bench,{room:r.id,mount:'floor'},90)
 assert.ok(changes)
 placeChanges(d,changes)
 const current=get(d,bench.id)
 assert.equal(current.room,r.id)
 assert.equal(current.angle,90)
 assert.equal(fits(d,current),'')
 assert.deepEqual(current.size,bench.size)
})
test('occupied spot stays packed, a surface is never its own host, re-place elsewhere',()=>{
 const d=doc(),a=d.rooms[0]
 const table=attach(createItem('table','a'),a,1,1,'floor')
 const pot=attach(createItem('plant','a',{size:[.12,.12,.16]}),a,1.1,1,'top',table)
 d.items.push(table,pot)
 pack(d,table)
 assert.deepEqual(packed(d),[table])
 d.items.push(attach(createItem('table','a'),a,1,1,'floor'))
 assert.ok(!locate(d,table,{room:'a',mount:'original'}))
 assert.ok(pot.stored&&table.stored)
 const result=locate(d,table,{room:'b',mount:'floor'},-90)
 assert.ok(result)
 placeChanges(d,result)
 for(const i of family(d,table.id)){assert.equal(i.room,'b');assert.equal(fits(d,i),'');assert.equal(i.stored,false)}
 assert.equal(get(d,pot.id).parent,table.id)
 assert.ok(Math.abs(get(d,pot.id).z-get(d,table.id).z-.1)<1e-6)
 assert.ok(!destinations(d,get(d,table.id),'b').some(([key])=>key.includes(table.id)))
})
test('near-wall rotation shifts inward but cannot shrink or force into a blocked room',()=>{
 const d=doc(),bench=attach(createItem('bench','a',{size:[1.1,.32,.5]}),d.rooms[0],1.2,.16,'floor')
 d.items.push(bench)
 const n=locate(d,bench,{mount:'floor',room:'a'},90,1,{rotate:true})
 assert.ok(n && n[0].z>=.549)
 const rot=locate(d,bench,{mount:'floor',room:'a'},17.5,1,{rotate:true})
 assert.equal(rot[0].angle,17.5)
 d.items.push(attach(createItem('bed','b',{size:[2.9,3,1]}),d.rooms[1],4.55,1.5,'floor'))
 const before=JSON.stringify(d)
 assert.ok(!locate(d,bench,{room:'b',mount:'floor'}))
 assert.equal(JSON.stringify(d),before)
})
test('whole-plan drag chooses destination only over actual floor; grouped move is atomic',()=>{
 const d=doc()
 for(const x of [.6,1.6])d.items.push(attach(createItem('seat','a'),d.rooms[0],x,1,'floor'))
 const ids=new Set(d.items.map(i=>i.id))
 assert.equal(roomAt(d,3.05,1),undefined)
 const b=roomAt(d,4.2,1)
 assert.ok(shiftGroup(d,ids,3.2,0,b).every(i=>i.room==='b'))
 assert.equal(typeof shiftGroup(d,ids,4.4,0,b),'string')
 assert.ok(d.items.every(i=>i.room==='a'))
})
test('stacked item can move separately, restore only to an actual support',()=>{
 const d=structuredClone(base),pot=get(d,'living-plant'),table=get(d,pot.parent)
 pack(d,pot)
 assert.ok(locate(d,pot,{room:'living',mount:'original'}))
 table.stored=true
 assert.ok(!locate(d,pot,{room:'living',mount:'original'}))
 const result=locate(d,pot,{room:'living',mount:'floor'})
 assert.ok(result)
 assert.equal(result[0].parent,undefined)
 assert.equal(result[0].surfaceId,undefined)
})
test('piano preserves the measured footprint and independent case, 52 + 36 keys and hardware',()=>{
 const model=digitalPiano()
 const bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3())
 assert.ok(size.distanceTo(new T.Vector3(.392,.90,1.36))<.00001)
 assert.equal(model.children.length,4)
 assert.deepEqual(model.children.filter(m=>m.userData.pianoFinish).map(m=>m.name),['case'])
 const count=name=>model.getObjectByName(name).geometry.attributes.position.count
 assert.equal(count('ivory')/52,count('ebony')/(36+7))
 assert.ok(!placementOptions(base,'living').some(([k])=>k.includes('living-piano')))
})


test('initial and rotated welcome use the same camera framing for each orientation', async()=>{
 const {entryOverview,buildShowcaseTimeline,poseAngles}=await import('../src/cozy-showcase.js')
 for(const [aspect,portrait,bearing] of [[.70,true,.29],[1.05,true,.60],[2.2,false,-1.22],[3.1,false,-1.37]]){
   const target=entryOverview(base.rooms,aspect,portrait)
   assert.ok(Math.abs(poseAngles(target).azimuth-bearing)<.001)
   assert.deepEqual(buildShowcaseTimeline(base.rooms,aspect,['living'],{living:10},null,portrait).whole,target)
 }
})
