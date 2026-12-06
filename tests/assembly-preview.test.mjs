import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {sample} from '../src/layout.js'
import {assemblyPoses,assemblyCamera,ASSEMBLY_TIMING,assemblyPhase,SCAN_GROUPS,B_SCAN_GROUPS,furnitureRevealTime,B_SHOTS,bShotAt,entranceProgress,kitchenRevealRank} from '../src/assembly-preview.js'
const doc=sample(JSON.parse(readFileSync(new URL('../docs/home.json',import.meta.url))))
test('both storyboards reveal real rooms and finish at the canonical living station',()=>{
 for(const aspect of [.46,1.78,2.16])for(const variant of ['A','B']){
  const p=assemblyPoses(T,doc,aspect),t=ASSEMBLY_TIMING[variant]
  assert.deepEqual(SCAN_GROUPS.flat().sort(),doc.rooms.map(r=>r.id).sort())
  for(let ms=0;ms<=t.end*1000;ms+=30){const pose=assemblyCamera(variant,ms/1000,p);assert.ok([...pose.position,...pose.target,pose.fov].every(Number.isFinite))}
  const end=assemblyCamera(variant,t.end,p)
  assert.ok(end.position.every((v,i)=>Math.abs(v-p.inside.position[i])<1e-8))
  assert.equal(assemblyPhase(variant,0),variant==='B'?'model':'floor')
  if(variant==='A'){assert.equal(assemblyPhase(variant,t.floor+.01),'floor');assert.equal(assemblyPhase(variant,t.wall+.01),'walls')}
  assert.equal(assemblyPhase(variant,t.furniture+.1),'furniture')
  assert.equal(assemblyPhase(variant,t.descent+.1),'descent')
  assert.equal(assemblyPhase(variant,t.end),'done')
  const cam=new T.PerspectiveCamera(p.whole.fov,aspect,.03,150);cam.position.fromArray(p.whole.position);cam.lookAt(new T.Vector3(...p.whole.target));cam.updateMatrixWorld(true)
  for(const r of doc.rooms){const [x,z,X,Z]=r.bounds;for(const xx of [x,X])for(const zz of [z,Z])for(const y of [0,r.height]){const q=new T.Vector3(xx,y,zz).project(cam);assert.ok(Math.abs(q.x)<.91&&Math.abs(q.y)<.91)}}
 }
})
test('furniture is staggered after the structural and opening stages',()=>{
 const i=doc.items.find(i=>i.id==='living-sofa')
 for(const v of ['A','B']){
  const a=furnitureRevealTime(v,i,0,10,0,0,10),b=furnitureRevealTime(v,i,9,10,0,9,10)
  assert.ok(a>=(v==='A'?ASSEMBLY_TIMING[v].doors:0)&&b>a)
 }
})

test('B starts in a real oblique 3D view and shows five distinct room shots without a plan interlude',()=>{
 const cfg=ASSEMBLY_TIMING.B
 const yaw=p=>Math.atan2(p.position[0]-p.target[0],p.position[2]-p.target[2])
 const tilt=p=>Math.atan2(Math.hypot(p.position[0]-p.target[0],p.position[2]-p.target[2]),p.position[1]-p.target[1])
 const difference=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))
 for(const aspect of [.46,.74,1.78,2.16]){
  const poses=assemblyPoses(T,doc,aspect)
  assert.deepEqual(B_SCAN_GROUPS.flat().sort(),doc.rooms.map(r=>r.id).sort())
  assert.equal(B_SHOTS.length,5)
  assert.equal(assemblyPhase('B',0),'model')
  assert.equal(assemblyPhase('B',cfg.overviewEnd+.1),'overview')
  assert.equal(cfg.furniture,B_SHOTS[0].reveal)
  assert.ok(cfg.furniture>B_SHOTS[0].arrived)
  assert.ok(tilt(assemblyCamera('B',0,poses))>.5)
  assert.ok(tilt(assemblyCamera('B',cfg.overviewEnd,poses))>.5)
  for(let t=0;t<cfg.approach;t+=.033){
   assert.ok(!['outline','floor','walls','plan'].includes(assemblyPhase('B',t)))
   assert.ok(tilt(assemblyCamera('B',t,poses))>.23)
  }
  for(const t of [0,cfg.overviewEnd]){
   const p=assemblyCamera('B',t,poses),cam=new T.PerspectiveCamera(p.fov,aspect,.03,150)
   cam.position.fromArray(p.position);cam.lookAt(new T.Vector3(...p.target));cam.updateMatrixWorld(true)
   for(const r of doc.rooms){const [x,z,X,Z]=r.bounds;for(const xx of [x,X])for(const zz of [z,Z])for(const y of [0,r.height]){
    const q=new T.Vector3(xx,y,zz).project(cam);assert.ok(Math.abs(q.x)<.96&&Math.abs(q.y)<.93)
   }}
  }
  for(const shot of B_SHOTS){
   const midpoint=(shot.reveal+shot.settled)/2,pose=assemblyCamera('B',midpoint,poses)
   assert.ok(Math.abs(difference(yaw(pose),shot.bearing))<.12)
   assert.deepEqual(bShotAt(shot.start+.1),{index:shot.index,motion:'transfer'})
   assert.deepEqual(bShotAt(midpoint),{index:shot.index,motion:'reveal'})
   assert.ok(shot.start<shot.turnEnd&&shot.turnEnd<shot.arrived&&shot.arrived<shot.reveal&&shot.reveal<shot.settled&&shot.settled<shot.pullStart&&shot.pullStart<shot.end)
   assert.deepEqual(bShotAt((shot.turnEnd+shot.arrived)/2),{index:shot.index,motion:'push-in'})
   assert.deepEqual(bShotAt((shot.pullStart+shot.end)/2),{index:shot.index,motion:'pull-out'})
   const list=doc.rooms.filter(r=>(shot.focus||shot.rooms).includes(r.id))
   for(let t=shot.arrived;t<shot.settled;t+=.09){
    const p=assemblyCamera('B',t,poses),cam=new T.PerspectiveCamera(p.fov,aspect,.03,150)
    cam.position.fromArray(p.position);cam.lookAt(new T.Vector3(...p.target));cam.updateMatrixWorld(true)
    for(const r of list){const [x,z,X,Z]=r.bounds;for(const xx of [x,X])for(const zz of [z,Z])for(const y of [0,r.height]){
     const q=new T.Vector3(xx,y,zz).project(cam);assert.ok(Math.abs(q.x)<.96&&Math.abs(q.y)<.93)
    }}
   }
   // Exact endpoints meet continuously rather than teleporting or crossing a wall.
   for(const t of [shot.start,shot.turnEnd,shot.arrived,shot.reveal,shot.settled,shot.pullStart,shot.end]){
    const a=assemblyCamera('B',t-.00001,poses),b=assemblyCamera('B',t,poses)
    assert.ok(Math.hypot(...a.position.map((x,i)=>x-b.position[i]))<.01)
   }
  }
  assert.deepEqual(assemblyCamera('A',1.6,poses),assemblyCamera('A',3.2,poses))
 }
})
test('B pulls back from the kitchen and walks through the open main door',()=>{
 const cfg=ASSEMBLY_TIMING.B
 assert.ok(furnitureRevealTime('B',{room:'kitchen'},0,1,B_SHOTS.length-1,9,10)+.50<=B_SHOTS.at(-1).pullStart)
 assert.ok(B_SHOTS.at(-1).end===cfg.shotEnd)
 assert.ok(cfg.approach-cfg.overviewEnd>=.30,'hold the final home view long enough even at a low frame rate')
 assert.equal(assemblyPhase('B',cfg.front+.01),'front')
 assert.deepEqual(entranceProgress(cfg.front),{gate:0,wood:0})
 assert.deepEqual(entranceProgress(cfg.woodOpen),{gate:1,wood:0})
 assert.deepEqual(entranceProgress(cfg.descent),{gate:1,wood:1})
 for(const aspect of [.46,1.78,2.16]){
  const p=assemblyPoses(T,doc,aspect)
  for(const t of [cfg.shotEnd,cfg.overviewEnd,cfg.approach,cfg.front,cfg.descent]){const a=assemblyCamera('B',t-.00001,p),b=assemblyCamera('B',t,p);assert.ok(Math.hypot(...a.position.map((x,i)=>x-b.position[i]))<.01)}
  assert.deepEqual(assemblyCamera('B',cfg.front,p),p.front)
  assert.deepEqual(assemblyCamera('B',cfg.woodOpen+.2,p),p.front)
  assert.ok(p.front.position[0]<p.doorX-1)
  assert.equal(p.front.position[2],p.doorZ)
  assert.equal(p.front.target[2],p.doorZ)
  const camera=new T.PerspectiveCamera(p.front.fov,aspect,.03,150)
  camera.position.fromArray(p.front.position);camera.lookAt(new T.Vector3(...p.front.target));camera.updateMatrixWorld(true)
  for(const y of [.015,1.98])for(const z of [p.doorZ-.45,p.doorZ+.45]){const q=new T.Vector3(p.doorX,y,z).project(camera);assert.ok(Math.abs(q.x)<.95&&Math.abs(q.y)<.95)}
  const duration=cfg.end-cfg.descent
  for(let q=0;q<.64;q+=.025){
   const pose=assemblyCamera('B',cfg.descent+duration*q,p)
   assert.ok(Math.abs(pose.position[2]-p.doorZ)<1e-8)
   assert.ok(Math.abs(pose.position[1]-1.53)<.04)
  }
  const arrived=assemblyCamera('B',cfg.descent+duration*.64,p)
  assert.ok(arrived.position[0]>p.doorX+.6)
  const end=assemblyCamera('B',cfg.end,p)
  assert.deepEqual(end,p.inside)
 }
})

test('every room is approached before furnishing, gently pushed in during reveals, then pulled back',()=>{
 const radius=p=>Math.hypot(...p.position.map((n,k)=>n-p.target[k]))
 const scale=p=>1/(radius(p)*Math.tan(p.fov*Math.PI/360))
 const tilt=p=>Math.atan2(Math.hypot(p.position[0]-p.target[0],p.position[2]-p.target[2]),p.position[1]-p.target[1])
 for(const shot of B_SHOTS){
  const a=furnitureRevealTime('B',{room:shot.rooms[0]},0,10,shot.index,0,10)
  const b=furnitureRevealTime('B',{room:shot.rooms[0]},9,10,shot.index,9,10)
  assert.ok(a>=shot.arrived&&b+.50<=shot.settled+.00001)
  assert.ok(b+.50<shot.pullStart)
 }
 for(const aspect of [.46,.74,1.78,2.16]){
  const poses=assemblyPoses(T,doc,aspect)
  for(const shot of B_SHOTS){
   const p=t=>assemblyCamera('B',t,poses),wide=p(shot.turnEnd),entry=p(shot.arrived),close=p(shot.pullStart),out=p(shot.end)
   assert.ok(scale(entry)>scale(wide)*1.12,shot.rooms.join(',')+' must already be brought closer before furniture appears')
   assert.ok(scale(close)>scale(entry)*1.04,'quiet continuous push during reveal')
   assert.ok(scale(out)<scale(close)*.85,'pull back rather than cut to a different object')
   assert.ok(tilt(close)>tilt(wide)+.07,'lower, semi-immersive angle')
   assert.ok(tilt(close)<1.12,'never become first-person during room shots')
   const speed=t=>Math.hypot(...p(t-.004).position.map((x,i)=>x-p(t+.004).position[i]))/.008
   assert.ok(speed((shot.turnEnd+shot.arrived)/2)>speed((shot.reveal+shot.settled)/2)*2)
   for(let t=shot.start;t<shot.end;t+=.033){
    assert.ok(p(t).position[1]>Math.max(...doc.rooms.map(r=>r.height)), 'no camera-wall interference before entrance')
    assert.ok(!['detail','closeup'].includes(bShotAt(t)?.motion))
   }
   for(const t of [shot.turnEnd,shot.arrived,shot.pullStart,shot.end]){
    assert.ok(speed(t)<.07,'smooth easing at shot boundaries')
   }
  }
 }
})

test('kitchen reveal looks in from the hallway side and brings in lower fixtures before high cabinets',()=>{
 const shot=B_SHOTS.find(s=>s.rooms.includes('kitchen')),room=doc.rooms.find(r=>r.id==='kitchen')
 for(const aspect of [.46,.74,1.78,2.16]){
  const p=assemblyPoses(T,doc,aspect),v=assemblyCamera('B',(shot.reveal+shot.settled)/2,p)
  assert.ok(v.position[2]<room.bounds[1]-.2,'camera is on the entrance side, rather than outside the side wall')
  assert.ok(v.position[1]>Math.max(...doc.rooms.map(r=>r.height)))
  assert.ok(v.target[0]>room.bounds[0]&&v.target[0]<room.bounds[2]&&v.target[2]>room.bounds[1]&&v.target[2]<room.bounds[3])
 }
 const order=doc.items.filter(i=>i.room==='kitchen').sort((a,b)=>kitchenRevealRank(doc,a)-kitchenRevealRank(doc,b)).map(i=>i.id)
 assert.ok(order.indexOf('kitchen-rug')<order.indexOf('fixed-1'))
 assert.ok(order.indexOf('fixed-1')<order.indexOf('kitchen-hob'))
 assert.ok(order.indexOf('kitchen-hob')<order.indexOf('fixed-10'))
 assert.ok(order.indexOf('kitchen-fridge')<order.indexOf('kitchen-plant'))
 assert.ok(shot.pullStart>shot.settled)
})
