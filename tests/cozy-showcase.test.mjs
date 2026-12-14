import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {sample} from '../src/layout.js'
import {GATE_OPEN_SECONDS} from '../src/cozy-entry-effects.js'
import {showcaseOrder,showcaseRoomPose,showcaseRoomWide,showcaseWideTurnPose,showcaseWholePose,poseAngles,mixOrbitPose,furniturePop,furnitureScale,furnitureLift,buildShowcaseTimeline,showcasePlaybackTime,showcaseTimelineFrame,ARRIVAL_MS,ARRIVAL_HOLD_MS,ARRIVAL_FADE_MS,roomRevealSeconds,wideTurnSeconds,entranceLead,entranceTime,SHOWCASE_ROOMS,SHOWCASE_SHOTS,readyOrbitSpeed,readyOrbitFitRadius,READY_ORBIT_SPEED,READY_ORBIT_PAUSE_MS,READY_ORBIT_RAMP_MS,frontEntryFrame,FRONT_APPEAR_SECONDS,FRONT_HOLD_SECONDS,buildEntranceApproach,entranceApproachFrame,ENTRY_ALIGN_TILT} from '../src/cozy-showcase.js'
import {ASSEMBLY_TIMING,entranceProgress,COVER_AREAS,openingWidePose,assemblyPoses,assemblyCamera,assemblyPhase} from '../src/assembly-preview.js'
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
    assert.ok(b.tilt>.39&&b.tilt<.55&&p.position[1]>maxHeight+.50,'clear intermediate viewing angle')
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
    assert.ok(wideTurnSeconds(previous,wide)>=.25&&wideTurnSeconds(previous,wide)<.66)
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
test('near-full size furniture springs pop promptly, overshoot subtly and settle at the exact original transform',()=>{
 for(const count of [1,2,10,30,200]){
  assert.ok(roomRevealSeconds(count)>=1.36&&roomRevealSeconds(count)<=1.89)
  for(let k=0;k<count;k++){
   assert.equal(furniturePop(0,k,count),0);assert.equal(furniturePop(1,k,count),1)
   assert.ok(furniturePop(.94,k,count)>=.999)
   if(k>=Math.max(1,Math.ceil(count/12)))assert.ok(furniturePop(.08,k,count)===0,'later groups remain unshown during first spring')
   let peak=1
   for(let n=0;n<=1000;n++){
    const q=furniturePop(n/1000,k,count),scale=furnitureScale(q),lift=furnitureLift(q)
    if(q>0){assert.ok(scale>=.78&&scale<=1.05);peak=Math.max(peak,scale)}
    assert.ok(lift>=0&&lift<=.125)
   }
   assert.ok(peak>1.015&&peak<1.045,'small elastic overshoot')
   assert.equal(furnitureScale(1),1);assert.equal(furnitureLift(1),0)
  }
 }
})
test('five quiet room shots give every spring time to settle; the hallway is not a shot',()=>{
 assert.deepEqual(showcaseOrder(doc.rooms,'hall'),showcaseOrder(doc.rooms,'living'))
 assert.ok(!SHOWCASE_ROOMS.includes('hall'))
 for(const aspect of [.48,.9,1.5,2.2])for(const first of SHOWCASE_ROOMS){
  const order=showcaseOrder(doc.rooms,first),counts=Object.fromEntries(order.map(id=>[id,doc.items.filter(i=>i.room===id).length]))
  for(const furnished of [counts,Object.fromEntries(order.map(id=>[id,200]))]){
   const t=buildShowcaseTimeline(doc.rooms,aspect,order,furnished,openingWidePose(doc.rooms,aspect))
   assert.ok(t.duration>12&&t.duration<18,JSON.stringify({aspect,first,duration:t.duration}))
   assert.equal(t.segments.length,21);assert.equal(t.segments.at(-1).id,"whole");visible(t.whole,doc.rooms,aspect);assert.equal(Object.keys(t.holds).length,5);assert.ok(!t.holds.hall)
   for(const id of order)assert.deepEqual(t.segments.filter(s=>s.id===id).map(s=>s.motion),['turn','push','hold','pull'])
   let prev=null
   for(const s of t.segments){
    if(prev)assert.ok(Math.abs(s.start-prev.end)<1e-10&&dist(s.from.position,prev.to.position)<1e-8)
    const f=showcaseTimelineFrame(t,doc.rooms,aspect,(s.start+s.end)/2)
    assert.equal(f.id,s.id);assert.equal(f.motion,s.motion);assert.ok(f.pose.position.every(Number.isFinite))
    prev=s
   }
   const seen=new Set();let completeAt=null
   for(let wall=0;wall<22;wall+=.68){
    const sample=showcasePlaybackTime(t,order,seen,wall),f=showcaseTimelineFrame(t,doc.rooms,aspect,sample)
    if(f.done){completeAt=wall;break}
    if(f.motion==='hold')seen.add(f.id)
   }
   assert.equal(seen.size,5,'frame drops must not skip an entire room shot')
   assert.ok(completeAt!==null&&completeAt<t.duration+2)
   const last=showcaseTimelineFrame(t,doc.rooms,aspect,t.duration+1)
   assert.equal(last.done,true);assert.deepEqual(last.pose,t.whole)
  }
 }
})
test('arrival uses the same readable notice surface and fade as normal scene feedback before tutorial begins',()=>{
 const css=readFileSync(new URL('../src/cozy-preview.css',import.meta.url),'utf8')
 const build=readFileSync(new URL('../tools/build-cozy-preview.mjs',import.meta.url),'utf8')
 const welcome=readFileSync(new URL('../src/cozy-welcome.js',import.meta.url),'utf8')
 const notice=readFileSync(new URL('../src/cozy-notice.js',import.meta.url),'utf8')
 assert.equal(ARRIVAL_MS,4250)
 assert.equal(ARRIVAL_HOLD_MS,3000);assert.equal(ARRIVAL_FADE_MS,1000)
 assert.match(css,/animation:cozyNoticeOut 1s ease both/)
 assert.match(welcome,/await showCozyNotice\(t\('歡迎到家'\)/)
 assert.match(notice,/document.getElementById\('toast'\)/)
 assert.match(build,/showCozyNotice\(t\(s\),\{persistent,error\}\)/)
 assert.ok(welcome.indexOf('await showCozyNotice')<welcome.indexOf('delete body.dataset.arrival'))
 assert.ok(build.indexOf('await playCozyArrival()')<build.indexOf('if(shouldStartTutorial({force}))startLesson()'))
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
 assert.doesNotMatch(adapter.split('async expand')[0],/setBounds\(|new T\.Plane|kind='cut'|s\.i\.room!==id|cv\.style\.opacity=String|orbitProgress/)
 assert.equal((adapter.match(/restoreItems\(\)/g)||[]).length,3,'only definition, last full-house activation and cleanup')
 assert.match(adapter,/for\(const s of revealStates\)\{s\.o\.visible=false/)
 assert.match(adapter,/const revealStates=sequence\.flatMap\(id=>ordered\[id\]\)/)
 assert.match(adapter,/const passive=Object\.keys\(ordered\)\.filter\(id=>!sequence\.includes\(id\)\)/)
 assert.match(adapter,/for\(const s of ordered\[id\]\)\{s\.o\.position\.copy/)
 assert.match(adapter,/buildShowcaseTimeline/);assert.match(adapter,/showcaseTimelineFrame/);assert.match(adapter,/performance\.now\(\)-startedAt/)
 const build=readFileSync(new URL('../tools/build-cozy-preview.mjs',import.meta.url),'utf8')
 assert.match(build,/gl\.uniform1f\(u\.clipEnabled,0\);body\.dataset\.bootScene='continuous'/)
})

test('the furnished ready overview slowly auto-rotates, yields to gestures, and eases back in after a pause',()=>{
 const t=10000
 for(let n=0;n<5000;n+=50){
  assert.equal(readyOrbitSpeed(t+n,t,true),0)
  assert.equal(readyOrbitSpeed(t+n,t,false,true),0)
 }
 assert.equal(readyOrbitSpeed(t+READY_ORBIT_PAUSE_MS,t),0)
 let last=0
 for(let n=0;n<=READY_ORBIT_RAMP_MS;n+=10){
  const speed=readyOrbitSpeed(t+READY_ORBIT_PAUSE_MS+n,t)
  assert.ok(speed>=last&&speed<=READY_ORBIT_SPEED);last=speed
 }
 assert.equal(readyOrbitSpeed(t+READY_ORBIT_PAUSE_MS+READY_ORBIT_RAMP_MS,t),READY_ORBIT_SPEED)
 assert.ok(READY_ORBIT_SPEED<1)
})
test('ready overview fits the entire home at every automatic bearing, including phone portrait',()=>{
 for(const aspect of [.48,.9,1.5,2.2])for(let i=0;i<=72;i++){
  const p=showcaseWholePose(doc.rooms,aspect,i*Math.PI/36)
  const radius=readyOrbitFitRadius(doc.rooms,aspect,p)
  assert.ok(Math.abs(radius-poseAngles(p).radius)<1e-8)
  visible(p,doc.rooms,aspect)
 }
})
test('both entries keep the real door animation closed until the front pose, then open in sequence before walking',()=>{
 for(const aspect of [.48,.9,1.5,2.2]){
  const poses=assemblyPoses(T,doc,aspect,0),cfg=ASSEMBLY_TIMING.B
  const start=frontEntryFrame(0)
  assert.equal(start.opacity,0);assert.equal(start.time,cfg.front)
  assert.equal(frontEntryFrame(FRONT_APPEAR_SECONDS).opacity,1)
  assert.deepEqual(entranceProgress(frontEntryFrame(FRONT_HOLD_SECONDS).time),{gate:0,wood:0})
  let g=0,w=0
  for(let n=0;n<=400;n++){
   const f=frontEntryFrame(start.duration*n/400),p=assemblyCamera('B',f.time,poses),progress=entranceProgress(f.time)
   assert.ok(progress.gate>=g&&progress.wood>=w)
   g=progress.gate;w=progress.wood
   if(w>0)assert.equal(g,1)
   assert.ok(['front','door','descent','done'].includes(assemblyPhase('B',f.time)))
   if(f.time<cfg.descent){assert.deepEqual(p,poses.front);assert.equal(p.position[2],p.target[2])}
   else assert.deepEqual(progress,{gate:1,wood:1})
  }
  const end=assemblyCamera('B',frontEntryFrame(start.duration+1).time,poses)
  assert.ok(dist(end.position,poses.inside.position)<1e-8&&dist(end.target,poses.inside.target)<1e-8)
 }
 const welcome=readFileSync(new URL('../src/cozy-welcome.js',import.meta.url),'utf8')
 assert.ok(welcome.indexOf('await cover.ready')<welcome.indexOf('cover.unlock()'))
 assert.ok(welcome.indexOf('choice=await new Promise')<welcome.indexOf('await cover.expand'))
})

test('entry turns toward the front-facing overhead view and descends outside the entrance without opening either door',()=>{
 for(const aspect of [.48,.9,1.5,2.2])for(const az of [-2.5,-1.2,.25,1.7,3]){
  const poses=assemblyPoses(T,doc,aspect,0),start=showcaseWholePose(doc.rooms,aspect,az)
  const flight=buildEntranceApproach(doc.rooms,aspect,start,poses)
  const first=entranceApproachFrame(flight,0);assert.ok(dist(first.pose.position,start.position)<1e-8)
  const aligned=entranceApproachFrame(flight,flight.turn)
  assert.equal(aligned.phase,'aligned');assert.ok(Math.abs(poseAngles(aligned.pose).azimuth+Math.PI/2)<1e-10)
  assert.ok(Math.abs(poseAngles(aligned.pose).tilt-ENTRY_ALIGN_TILT)<1e-10);visible(aligned.pose,doc.rooms,aspect)
  const end=entranceApproachFrame(flight,flight.duration)
  assert.ok(dist(end.pose.position,poses.front.position)<1e-8&&end.full)
  for(let k=0;k<=100;k++){
   const f=entranceApproachFrame(flight,flight.turn+flight.hold+flight.descent*k/100)
   assert.ok(f.pose.position[0]<poses.doorX-.5)
   assert.ok(f.pose.position[1]>=poses.front.position[1]-1e-8)
  }
 }
})

test('the welcome fly-down is shorter, monotonic, and does not brake to a stop between the overhead and front poses',()=>{
 for(const a of [.48,.9,1.5,2.2])for(const az of [-Math.PI/2,-2.5,.4,1.7]){
  const poses=assemblyPoses(T,doc,a,0),start=showcaseWholePose(doc.rooms,a,az)
  const plan=buildEntranceApproach(doc.rooms,a,start,poses)
  assert.ok(plan.duration<3.0)
  assert.ok(plan.hold<=.10)
  assert.ok(frontEntryFrame(0).duration-(GATE_OPEN_SECONDS-.55)<3.7)
  const begin=plan.turn+plan.hold,dt=plan.descent/100
  let last=entranceApproachFrame(plan,begin).pose.position
  const speed=[]
  for(let k=1;k<=100;k++){
   const p=entranceApproachFrame(plan,begin+dt*k).pose.position
   assert.ok(p[1]<=last[1]+1e-8,'height never rises again')
   assert.ok(p[0]<poses.doorX-.5,'camera stays outside')
   speed.push(dist(last,p)/dt);last=p
  }
  // The old pair of smoothsteps had near-zero speed at 66% of the descent.
  assert.ok(Math.min(...speed.slice(15,85))>Math.max(...speed)*.12)
  assert.ok(dist(last,poses.front.position)<1e-8)
 }
})
