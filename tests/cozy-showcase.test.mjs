import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {sample} from '../src/layout.js'
import {showcaseOrder,showcaseRoomPose,showcaseWholePose,showcaseTravelPose,orbitProgress,poseAngles,mixOrbitPose,furniturePop,entranceLead,entranceTime,SHOWCASE_ROOMS} from '../src/cozy-showcase.js'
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

test('continuous travelling camera matches both room endpoints, opens the view in transit and stays above the house',()=>{
 const maxHeight=Math.max(...doc.rooms.map(r=>r.height))
 const dist=(a,b)=>Math.hypot(...a.map((v,k)=>v-b[k]))
 for(const aspect of [.48,.9,1.5,2.2]){
  for(const first of SHOWCASE_ROOMS){
   const order=showcaseOrder(doc.rooms,first)
   for(let k=0;k<order.length-1;k++){
    const a=showcaseRoomPose(doc.rooms,aspect,order[k],1),b=showcaseRoomPose(doc.rooms,aspect,order[k+1],0)
    for(const [p,expected] of [[0,a],[1,b]]){
     const pose=showcaseTravelPose(a,b,p)
     assert.ok(dist(pose.position,expected.position)<1e-8&&dist(pose.target,expected.target)<1e-8)
    }
    let last=a,steps=0
    for(let n=1;n<=80;n++){
     const pose=showcaseTravelPose(a,b,n/80)
     assert.ok(pose.position.every(Number.isFinite)&&pose.position[1]>maxHeight+.45)
     assert.ok(dist(pose.position,last.position)<1,'no discontinuous room cut')
     if(dist(pose.target,last.target)>1e-6)steps++
     last=pose
    }
    assert.ok(steps>75)
    assert.ok(poseAngles(showcaseTravelPose(a,b,.5)).radius>poseAngles(mixOrbitPose(a,b,.5)).radius)
   }
  }
 }
 assert.ok(orbitProgress(.001)<.000001&&1-orbitProgress(.999)<.000001)
 assert.equal(orbitProgress(0),0);assert.equal(orbitProgress(1),1)
})
test('the preview scene never clips neighbouring rooms or clears previously revealed furniture on a camera move',()=>{
 const adapter=readFileSync(new URL('../tools/cozy-showcase-adapter.mjs',import.meta.url),'utf8').split('async function playCozyEntrance')[0]
 assert.doesNotMatch(adapter,/setBounds\(|new T\.Plane|kind='cut'|s\.i\.room!==id|cv\.style\.opacity=String/)
 assert.equal((adapter.match(/restoreItems\(\)/g)||[]).length,3,'only definition, final full-house activation and cleanup')
 assert.match(adapter,/for\(const s of revealStates\)\{s\.o\.visible=false/)
 assert.match(adapter,/for\(const s of ordered\[sequence\[roomIndex\]\]\)\{s\.o\.position\.copy/)
 assert.match(adapter,/body\.dataset\.showcaseClipPlanes=String\(renderer\.clippingPlanes\.length\)/)
 const build=readFileSync(new URL('../tools/build-cozy-preview.mjs',import.meta.url),'utf8')
 assert.match(build,/gl\.uniform1f\(u\.clipEnabled,0\);body\.dataset\.bootScene='continuous'/)
})
