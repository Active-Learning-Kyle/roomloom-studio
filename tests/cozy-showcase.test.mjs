import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {sample} from '../src/layout.js'
import {showcaseOrder,showcaseRoomPose,showcaseRoomWide,showcaseWideTurnPose,showcaseWholePose,poseAngles,mixOrbitPose,furniturePop,roomRevealSeconds,wideTurnSeconds,entranceLead,entranceTime,SHOWCASE_ROOMS,SHOWCASE_SHOTS} from '../src/cozy-showcase.js'
import {ASSEMBLY_TIMING,entranceProgress,COVER_AREAS,openingWidePose} from '../src/assembly-preview.js'
const doc=sample(JSON.parse(readFileSync(new URL('../docs/home.json',import.meta.url))))
const angleDelta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
const dist=(a,b)=>Math.hypot(...a.map((v,k)=>v-b[k]))
function visible(p,rooms,aspect){
 const c=new T.PerspectiveCamera(p.fov,aspect,.03,150)
 c.position.fromArray(p.position);c.lookAt(new T.Vector3(...p.target));c.updateMatrixWorld(true)
 for(const r of rooms){const [x,z,X,Z]=r.bounds;for(const xx of [x,X])for(const zz of [z,Z])for(const y of [0,r.height]){
  const q=new T.Vector3(xx,y,zz).project(c);assert.ok(Math.abs(q.x)<.96&&Math.abs(q.y)<.96,JSON.stringify({room:r.id,q:q.toArray(),aspect}))
 }}
}
test('each room holds its chosen reference bearing for the entire furniture reveal, gently dollies and fits on all screens',()=>{
 const maxHeight=Math.max(...doc.rooms.map(r=>r.height))
 for(const aspect of [.48,.9,1.5,2.2]){
  const order=showcaseOrder(doc.rooms,'kitchen');assert.deepEqual(new Set(order),new Set(SHOWCASE_ROOMS));assert.equal(order[0],'kitchen')
  for(const id of order){
   const start=showcaseRoomPose(doc.rooms,aspect,id,0),a=poseAngles(start)
   let last=a.radius
   for(let t=0;t<=72;t++){
    const p=showcaseRoomPose(doc.rooms,aspect,id,t/72),b=poseAngles(p)
    visible(p,doc.rooms.filter(r=>r.id===id),aspect)
    assert.ok(Math.abs(angleDelta(a.azimuth,b.azimuth))<1e-9,'no room turntable')
    assert.ok(Math.abs(angleDelta(SHOWCASE_SHOTS[id].bearing,b.azimuth))<1e-9,'reference bearing retained')
    assert.ok(b.tilt>.62&&b.tilt<.9&&p.position[1]>maxHeight+.50,'clear intermediate viewing angle')
    assert.ok(b.radius<=last+1e-9,'only a gentle inward dolly');last=b.radius
    assert.deepEqual(p.target,start.target)
   }
   assert.ok(last<a.radius*.91&&last>a.radius*.88,'small controlled push-in')
  }
 }
})
test('before every new room the camera pulls out to the full home, turns while whole, then pushes at a fixed azimuth',()=>{
 const maxHeight=Math.max(...doc.rooms.map(r=>r.height))
 for(const aspect of [.48,.9,1.50,2.2]){
  for(const first of SHOWCASE_ROOMS){
   const order=showcaseOrder(doc.rooms,first)
   let previous=openingWidePose(doc.rooms,aspect)
   for(const id of order){
    const wide=showcaseRoomWide(doc.rooms,aspect,id),start=showcaseRoomPose(doc.rooms,aspect,id,0),end=showcaseRoomPose(doc.rooms,aspect,id,1)
    assert.ok(wideTurnSeconds(previous,wide)>.65&&wideTurnSeconds(previous,wide)<1.65)
    for(const [p,q] of [[0,previous],[1,wide]]){const k=showcaseWideTurnPose(doc.rooms,aspect,previous,wide,p);assert.ok(dist(k.position,q.position)<1e-7&&dist(k.target,q.target)<1e-7)}
    for(let n=0;n<=64;n++){
     const p=n/64,turn=showcaseWideTurnPose(doc.rooms,aspect,previous,wide,p)
     visible(turn,doc.rooms,aspect)
     for(const [a,b] of [[wide,start],[end,wide]]){
      const move=mixOrbitPose(a,b,p),angle=poseAngles(move)
      assert.ok(Math.abs(angleDelta(SHOWCASE_SHOTS[id].bearing,angle.azimuth))<1e-8,'push/pull do not rotate')
      assert.ok(move.position[1]>maxHeight+.48&&move.position.every(Number.isFinite))
     }
    }
    assert.ok(poseAngles(start).tilt>poseAngles(wide).tilt)
    assert.ok(poseAngles(wide).radius>poseAngles(start).radius)
    previous=wide
   }
  }
 }
})
test('furniture growth is smooth, monotonic and settles before each hold completes',()=>{
 for(const count of [1,2,10,30]){
  assert.ok(roomRevealSeconds(count)>=2.65&&roomRevealSeconds(count)<=5.35)
  for(let k=0;k<count;k++){
   assert.equal(furniturePop(0,k,count),0);assert.equal(furniturePop(1,k,count),1)
   assert.ok(furniturePop(.95,k,count)>=.999)
   let last=0
   for(let n=0;n<=100;n++){const q=furniturePop(n/100,k,count);assert.ok(q>=last-1e-12&&q<=1);last=q}
  }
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
 }
 const welcome=readFileSync(new URL('../src/cozy-welcome.js',import.meta.url),'utf8')
 assert.ok(welcome.indexOf('await cover.ready')<welcome.indexOf("phase('entry')"))
 assert.match(welcome,/enterHome:'film',cozyTutorialEntry:'tutorial'/)
 assert.equal((welcome.match(/await scene.playCozyEntrance/g)||[]).length,1)
 const css=readFileSync(new URL('../src/cozy-preview.css',import.meta.url),'utf8')
 assert.match(css,/data-phase="processing"\] :is\(#enterHome,#cozyTutorialEntry\)\{display:none!important\}/)
})
test('the preview never clips neighbouring rooms, clears finished furniture, or uses a room orbit',()=>{
 const adapter=readFileSync(new URL('../tools/cozy-showcase-adapter.mjs',import.meta.url),'utf8').split('async function playCozyEntrance')[0]
 assert.doesNotMatch(adapter,/setBounds\(|new T\.Plane|kind='cut'|s\.i\.room!==id|cv\.style\.opacity=String|orbitProgress/)
 assert.equal((adapter.match(/restoreItems\(\)/g)||[]).length,3,'only definition, last full-house activation and cleanup')
 assert.match(adapter,/for\(const s of revealStates\)\{s\.o\.visible=false/)
 assert.match(adapter,/for\(const s of ordered\[id\]\)\{s\.o\.position\.copy/)
 assert.match(adapter,/kind='pull'/);assert.match(adapter,/kind='turn'/);assert.match(adapter,/kind='push'/)
 const build=readFileSync(new URL('../tools/build-cozy-preview.mjs',import.meta.url),'utf8')
 assert.match(build,/gl\.uniform1f\(u\.clipEnabled,0\);body\.dataset\.bootScene='continuous'/)
})
