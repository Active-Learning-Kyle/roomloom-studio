import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {OPENING_TIPS,shuffledTips,coverTipOrder,tipForDevice,TIP_INTERVAL_MS,COVER_ROOM_NAMES} from '../src/opening-tips.js'
import {buildPreviewShell} from '../tools/preview-shell.mjs'
import {coverRoomPose,coverRoomBounds,createCoverMotion,coverOpeningOffset,COVER_MOVE_MS} from '../src/assembly-preview.js'
import * as T from 'three'

test('tips are short, device-aware, paired with real rooms and do not request screenshots',()=>{
 assert.ok(OPENING_TIPS.length>=6)
 assert.equal(new Set(OPENING_TIPS.map(t=>t.id)).size,OPENING_TIPS.length)
 assert.ok(new Set(OPENING_TIPS.map(t=>t.room)).size>=5)
 for(const tip of OPENING_TIPS){
  for(const touch of [false,true]){const t=tipForDevice(tip,touch);assert.ok(t.title&&t.copy&&COVER_ROOM_NAMES[t.room]);assert.equal(t.image,undefined)}
 }
 assert.match(tipForDevice(OPENING_TIPS.find(t=>t.id==='walk'),false).copy,/WASD/)
 assert.match(tipForDevice(OPENING_TIPS.find(t=>t.id==='walk'),true).copy,/搖桿/)
 assert.ok(TIP_INTERVAL_MS>=4000&&TIP_INTERVAL_MS<=5000)
})
test('each visit starts with a random tip and the gallery visits different regions',()=>{
 const low=coverTipOrder(OPENING_TIPS,()=>0),high=coverTipOrder(OPENING_TIPS,()=>.9999)
 assert.notEqual(low[0].id,high[0].id)
 assert.deepEqual([...low.map(t=>t.id)].sort(),[...high.map(t=>t.id)].sort())
 assert.equal(new Set(low.map(t=>t.id)).size,OPENING_TIPS.length)
 assert.equal(OPENING_TIPS[0].id,'lighting')
 for(const deck of [low,high])assert.ok(deck.every((t,k)=>t.room!==deck[(k+1)%deck.length].room))
})
test('fast-loading model contains real major furniture and remains much smaller than the full assets',()=>{
 const p=buildPreviewShell('docs',{includeFurniture:true})
 assert.ok(p.furniture.includes('living-sofa')&&p.furniture.includes('bed-bed')&&p.furniture.includes('kitchen-fridge'))
 assert.ok(p.furniture.length>20&&p.vertices<65536)
 const size=JSON.stringify(p).length
 assert.ok(size<800_000&&size/(p.sizes['home.glb']+p.sizes['walls.glb'])<.05)
})
test('room cameras fit each actual room and use smooth interrupted transitions',()=>{
 const {rooms}=buildPreviewShell()
 for(const aspect of [.65,.88,1.1,1.6,2.1])for(const r of rooms){
  for(const progress of [0,.5,1]){
   const p=coverRoomPose(rooms,aspect,r.id,progress),c=new T.PerspectiveCamera(p.fov,aspect,.03,150)
   c.position.fromArray(p.position);c.lookAt(new T.Vector3(...p.target));c.updateMatrixWorld(true)
   for(const x of [r.bounds[0],r.bounds[2]])for(const y of [0,r.height])for(const z of [r.bounds[1],r.bounds[3]]){
    const s=new T.Vector3(x,y,z).project(c);assert.ok(Math.abs(s.x)<.97&&Math.abs(s.y)<.97,r.id)
   }
  }
 }
 const m=createCoverMotion(rooms),a=m.update('living',0,1),b=m.update('kitchen',100,1)
 assert.ok(Math.hypot(...a.position.map((v,i)=>v-b.position[i]))<1e-8)
 const mid=m.update('kitchen',100+COVER_MOVE_MS*.5,1),interrupted=m.update('bed',100+COVER_MOVE_MS*.5,1)
 assert.ok(Math.hypot(...mid.position.map((v,i)=>v-interrupted.position[i]))<1e-8)
 const end=m.update('bed',100+COVER_MOVE_MS*1.5,1)
 assert.ok(Math.hypot(...end.position.map((v,i)=>v-coverRoomPose(rooms,1,'bed').position[i]))<1e-8)
 assert.ok(Number.isFinite(coverOpeningOffset(end,.46)))
})

test('isolated gallery cuts keep the destination room intact, independent of neighbouring geometry',()=>{
 const {rooms}=buildPreviewShell(),m=createCoverMotion(rooms,{isolated:true})
 m.update('living',0,.8)
 const dest=m.update('kitchen',100,.8)
 assert.deepEqual(dest,coverRoomPose(rooms,.8,'kitchen'))
 const [x,z,X,Z]=coverRoomBounds(rooms,'kitchen'),r=rooms.find(r=>r.id==='kitchen')
 assert.ok(x<r.bounds[0]&&z<r.bounds[1]&&X>r.bounds[2]&&Z>r.bounds[3])
 const next=m.update('bath',200,.8);assert.deepEqual(next,coverRoomPose(rooms,.8,'bath'))
})

test('loading tips have no manual carousel and use real readiness instead of a dwell gate',()=>{
 const html=readFileSync(new URL('../src/opening-build-preview.html',import.meta.url),'utf8')
 const js=readFileSync(new URL('../src/opening-tips.js',import.meta.url),'utf8')
 assert.doesNotMatch(html,/id="tip(?:Prev|Next|Counter)"/)
 assert.doesNotMatch(js,/tip(?:Prev|Next|Counter)/)
 assert.match(js,/setTimeout\(\(\)=>show\(1\),TIP_INTERVAL_MS\)/)
 assert.match(html,/id="enterHome"/)
})
