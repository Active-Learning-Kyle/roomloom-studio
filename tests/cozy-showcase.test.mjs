import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {sample} from '../src/layout.js'
import {showcaseOrder,showcaseRoomPose,showcaseWholePose,poseAngles,mixOrbitPose,furniturePop,entranceLead,entranceTime,SHOWCASE_ROOMS} from '../src/cozy-showcase.js'
import {ASSEMBLY_TIMING,entranceProgress} from '../src/assembly-preview.js'
const doc=sample(JSON.parse(readFileSync(new URL('../docs/home.json',import.meta.url))))
const angleDelta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
function visible(p,rooms,aspect){
 const c=new T.PerspectiveCamera(p.fov,aspect,.03,150)
 c.position.fromArray(p.position);c.lookAt(new T.Vector3(...p.target));c.updateMatrixWorld(true)
 for(const r of rooms){const [x,z,X,Z]=r.bounds;for(const xx of [x,X])for(const zz of [z,Z])for(const y of [0,r.height]){
  const q=new T.Vector3(xx,y,zz).project(c);assert.ok(Math.abs(q.x)<.93&&Math.abs(q.y)<.93,JSON.stringify({room:r.id,q:q.toArray(),aspect}))
 }}
}
test('all six rooms fit throughout a complete continuous 360 degree orbit on narrow and wide screens',()=>{
 for(const aspect of [.48,.9,1.5,2.2]){
  const order=showcaseOrder(doc.rooms,'kitchen');assert.deepEqual(new Set(order),new Set(SHOWCASE_ROOMS));assert.equal(order[0],'kitchen')
  for(const id of order){
   let total=0,last
   for(let t=0;t<=72;t++){
    const p=showcaseRoomPose(doc.rooms,aspect,id,t/72),a=poseAngles(p).azimuth
    visible(p,doc.rooms.filter(r=>r.id===id),aspect)
    if(last!==undefined)total+=angleDelta(last,a)
    last=a
   }
   assert.ok(Math.abs(total-Math.PI*2)<1e-8)
  }
  for(const turn of [-2.4,-.9,.6,2.7])visible(showcaseWholePose(doc.rooms,aspect,turn),doc.rooms,aspect)
 }
})
test('every furniture reveal settles before the room is completed, including crowded rooms',()=>{
 for(const count of [1,2,10,30])for(let k=0;k<count;k++){
  assert.equal(furniturePop(0,k,count),0);assert.equal(furniturePop(1,k,count),1)
  assert.ok(furniturePop(.95,k,count)>=.999)
 }
})
test('entering starts after the showcase and opens the iron gate before the wooden door',()=>{
 const cfg=ASSEMBLY_TIMING.B
 for(const bearing of [-2.9,-1,.4,2.9]){
  const a=showcaseWholePose(doc.rooms,1.4,bearing),b=showcaseWholePose(doc.rooms,1.4,.5)
  const lead=entranceLead(a,b);assert.ok(lead>1&&lead<2.4)
  assert.equal(entranceTime(0,lead),cfg.overviewEnd);assert.ok(Math.abs(entranceTime(lead,lead)-cfg.overviewEnd)<1e-10)
  assert.deepEqual(entranceProgress(entranceTime(lead+cfg.woodOpen-cfg.overviewEnd,lead)),{gate:1,wood:0})
  assert.deepEqual(entranceProgress(entranceTime(lead+cfg.end-cfg.overviewEnd+.01,lead)),{gate:1,wood:1})
  const mid=mixOrbitPose(a,b,.5);assert.ok(poseAngles(mid).radius>0)
 }
 const welcome=readFileSync(new URL('../src/cozy-welcome.js',import.meta.url),'utf8')
 assert.ok(welcome.indexOf('await cover.ready')<welcome.indexOf("phase('entry')"))
 assert.match(welcome,/enterHome:'film',cozyTutorialEntry:'tutorial'/)
 assert.equal((welcome.match(/await scene.playCozyEntrance/g)||[]).length,1)
 const css=readFileSync(new URL('../src/cozy-preview.css',import.meta.url),'utf8')
 assert.match(css,/data-phase="processing"\] :is\(#enterHome,#cozyTutorialEntry\)\{display:none!important\}/)
})
