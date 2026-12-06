// Preview-only choreography. All revealed meshes are existing Roomloom scene objects.
import { verticalFov,walkingStation } from './room-view.js'
import { isRoomDoor,doorPose } from './room-doors.js'
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
const vec=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const blend=(a,b,t)=>({position:vec(a.position,b.position,t),target:vec(a.target,b.target,t),fov:mix(a.fov,b.fov,t)})
// Interpolate the orbit itself rather than taking a chord through its centre.
// This avoids a sudden yaw flip when the orbit hands off to a room camera.
function orbitBlend(a,b,t){
 const polar=p=>{
  const d=p.position.map((v,k)=>v-p.target[k])
  return {radius:Math.hypot(...d),azimuth:Math.atan2(d[0],d[2]),tilt:Math.atan2(Math.hypot(d[0],d[2]),d[1])}
 }
 const x=polar(a),y=polar(b),target=vec(a.target,b.target,t)
 const turn=((y.azimuth-x.azimuth+Math.PI*3)%(Math.PI*2))-Math.PI
 const az=x.azimuth+turn*t,tilt=mix(x.tilt,y.tilt,t),radius=mix(x.radius,y.radius,t)
 const dir=[Math.sin(az)*Math.sin(tilt),Math.cos(tilt),Math.cos(az)*Math.sin(tilt)]
 return {target,position:target.map((v,k)=>v+dir[k]*radius),fov:mix(a.fov,b.fov,t)}
}
export const SCAN_GROUPS=[['bed','closet'],['living'],['hall','bath'],['kitchen']]
// The four shot bearings cover the model from different sides. A short
// speed-ramped move lands before a room's first piece of furniture appears.
const SHOT_START=.20,TRANSFER=.38,REVEAL=.46,STAGGER=.66,SETTLED=REVEAL+STAGGER+.43
const shotSpecs=[
 {duration:1.92,bearing:Math.PI,tilt:.51,detail:[]},
 {duration:2.36,bearing:-Math.PI/2,tilt:.62,detail:['living-piano','living-stool']},
 {duration:1.92,bearing:0,tilt:.53,detail:[]},
 {duration:2.68,bearing:Math.PI+.22,tilt:.28,detail:['kitchen-fridge','kitchen-plant'],detailBearing:Math.PI-.12,detailTilt:.26,detailDelay:.32},
]
let shotCursor=SHOT_START
export const B_SHOTS=shotSpecs.map((spec,index)=>{
 const start=shotCursor;shotCursor+=spec.duration
 return {...spec,index,rooms:SCAN_GROUPS[index],start,end:shotCursor,arrived:start+TRANSFER,reveal:start+REVEAL,settled:start+SETTLED,detailAt:start+SETTLED+(spec.detailDelay??.04)}
})
const B_END=shotCursor
export const ASSEMBLY_TIMING={
 A:{floor:0,wall:.90,doors:1.55,furniture:1.88,built:3.95,doorOpen:4.18,descent:4.48,end:6.90},
 B:{model:0,furniture:B_SHOTS[0].reveal,built:B_END,shotStart:SHOT_START,shotEnd:B_END,overviewEnd:B_END+.55,approach:B_END+.92,facade:B_END+1.62,front:B_END+1.97,doorOpen:B_END+2.17,woodOpen:B_END+2.77,descent:B_END+3.52,end:B_END+5.94}
}
export function bShotAt(t){
 const shot=B_SHOTS.find(s=>t>=s.start&&t<s.end)
 if(!shot)return null
 const motion=t<shot.arrived?'transfer':t<shot.settled?'reveal':shot.detail.length&&t>=shot.detailAt?(t>=shot.detailAt+.43?'closeup':'detail'):'hold'
 return {index:shot.index,motion}
}
export function assemblyPhase(variant,elapsed){
 const t=ASSEMBLY_TIMING[variant]||ASSEMBLY_TIMING.A
 if(elapsed>=t.end)return 'done'
 if(elapsed>=t.descent)return 'descent'
 if(elapsed>=t.doorOpen)return 'door'
 if(variant==='B'&&elapsed>=t.front)return 'front'
 if(variant==='B'&&elapsed>=t.approach)return 'approach'
 if(variant==='B'&&elapsed>=t.built&&elapsed<t.overviewEnd)return 'pullback'
 if(elapsed>=t.built)return 'overview'
 if(elapsed>=t.furniture)return 'furniture'
 if(variant==='B')return 'model'
 if(elapsed>=t.doors)return 'doors'
 if(elapsed>=t.wall)return 'walls'
 return 'floor'
}
export function furnitureRevealTime(variant,item,rank,count,groupIndex=0,groupRank=0,groupCount=1){
 if(isRoomDoor(item)||item.curtain)return variant==='B'?0:1.52+.045*(rank%11)
 if(variant==='B')return B_SHOTS[Math.min(B_SHOTS.length-1,Math.max(0,groupIndex))].reveal+STAGGER*(groupCount<=1?0:groupRank/(groupCount-1))
 return 1.88+1.66*(count<=1?0:rank/(count-1))
}
function bounds(list,padding=0){
 const x=Math.min(...list.map(r=>r.bounds[0]))-padding,X=Math.max(...list.map(r=>r.bounds[2]))+padding
 const z=Math.min(...list.map(r=>r.bounds[1]))-padding,Z=Math.max(...list.map(r=>r.bounds[3]))+padding
 return {x,X,z,Z,h:Math.max(...list.map(r=>r.height))}
}
function fitPose(T,list,aspect,direction,fov,full=false,flat=false){
 const b=bounds(list,full?.20:.06),target=new T.Vector3((b.x+b.X)/2,flat?0:b.h*.29,(b.z+b.Z)/2)
 const dir=new T.Vector3(...direction).normalize(),camera=new T.PerspectiveCamera(fov,aspect,.03,150)
 let dist=Math.max(b.X-b.x,b.Z-b.z)*.58+1
 for(let n=0;n<55;n++){
  camera.position.copy(target).addScaledVector(dir,dist)
  camera.lookAt(target);camera.updateMatrixWorld(true);camera.updateProjectionMatrix()
  let mx=0,my=0
  for(const r of list){
   const [l,n,rgt,s]=r.bounds,extra=full&&r.id==='living'?.63:0,pad=full?.11:.06
   for(const x of [l-pad-extra,rgt+pad])for(const z of [n-pad,s+pad])for(const y of [0,flat?0:r.height]){
    const p=new T.Vector3(x,y,z).project(camera)
    mx=Math.max(mx,Math.abs(p.x));my=Math.max(my,Math.abs(p.y))
    if(p.z< -1||p.z>1){mx=Infinity;my=Infinity}
   }
  }
  if(mx<.89&&my<.87)break
  dist*=1.055
 }
 return {position:camera.position.toArray(),target:target.toArray(),fov}
}
// Solve the perspective framing analytically at every orbit angle, so the
// rotating whole home remains inside a portrait or landscape viewport.
const dot=(a,b)=>a.reduce((n,v,k)=>n+v*b[k],0)
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
function orbitFit(list,aspect,azimuth,tilt,fov,full=false,heightFactor=1){
 const b=bounds(list,full?.08:.06),target=[(b.x+b.X)/2-(full&&list.some(r=>r.id==='living')?.315:0),b.h*.29*heightFactor,(b.z+b.Z)/2]
 const dir=[Math.sin(azimuth)*Math.sin(tilt),Math.cos(tilt),Math.cos(azimuth)*Math.sin(tilt)]
 const right=[Math.cos(azimuth),0,-Math.sin(azimuth)],up=cross(dir,right),tan=Math.tan(fov*Math.PI/360)
 const required=[1]
 for(const r of list){
  const [l,n,rgt,s]=r.bounds,extra=full&&r.id==='living'?.63:0,pad=full?.07:.04
  for(const x of [l-pad-extra,rgt+pad])for(const z of [n-pad,s+pad])for(const y of [0,Math.max(.06,r.height*heightFactor)]){
   const d=[x-target[0],y-target[1],z-target[2]]
   const horizontal=Math.abs(dot(d,right))/(tan*aspect*.94),vertical=Math.abs(dot(d,up))/(tan*.91)
   // Include both constraints, smoothing the transition when either one controls framing.
   required.push(dot(d,dir)+horizontal+.07,dot(d,dir)+vertical+.07)
  }
 }
 const largest=Math.max(...required),softness=.11
 const distance=largest+softness*Math.log(required.reduce((sum,d)=>sum+Math.exp((d-largest)/softness),0))
 return {position:target.map((v,k)=>v+dir[k]*distance),target,fov}
}
const quintic=p=>{const u=clamp(p);return u*u*u*(10+u*(-15+6*u))}
function detailPose(doc,ids,aspect,bearing,tilt,roomPose){
 const items=doc.items.filter(i=>ids.includes(i.id)&&!i.stored&&!i.hidden)
 if(!items.length)return roomPose
 // Derive a real bounding box from the featured furniture; no fabricated
 // models or arbitrary look-at offsets.
 const corners=[]
 for(const i of items){
  const [w,d,h]=i.size,a=(i.angle||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
  for(const x of [-w/2,w/2])for(const z of [-d/2,d/2])for(const y of [i.y,i.y+h])
   corners.push([i.x+c*x+s*z,y,i.z-s*x+c*z])
 }
 const lo=[0,1,2].map(k=>Math.min(...corners.map(p=>p[k])))
 const hi=[0,1,2].map(k=>Math.max(...corners.map(p=>p[k])))
 const target=lo.map((v,k)=>(v+hi[k])/2)
 const fov=aspect<.94?40:33,viewTilt=Math.min(.71,tilt+.055)
 const dir=[Math.sin(bearing)*Math.sin(viewTilt),Math.cos(viewTilt),Math.cos(bearing)*Math.sin(viewTilt)]
 const right=[Math.cos(bearing),0,-Math.sin(bearing)],up=cross(dir,right),tan=Math.tan(fov*Math.PI/360)
 // Keep the lens above the full-height walls even when featuring a low object.
 let distance=(Math.max(...doc.rooms.map(r=>r.height))+.24-target[1])/dir[1]
 for(const p of corners){
  const d=p.map((v,k)=>v-target[k])
  distance=Math.max(distance,dot(d,dir)+Math.max(Math.abs(dot(d,right))/(tan*aspect*.81),Math.abs(dot(d,up))/(tan*.80))+.20)
 }
 return {target,position:target.map((v,k)=>v+dir[k]*distance),fov}
}
function shotRoomPose(poses,index,local){
 const shot=B_SHOTS[index],{rooms,aspect,shotFov}=poses.cinematic
 const list=rooms.filter(r=>shot.rooms.includes(r.id))
 const p=clamp((local-TRANSFER)/(shot.duration-TRANSFER))
 // Dolly slowly across a tiny arc while the room fills. Fast movement is
 // confined to the transition between completed and empty rooms.
 return orbitFit(list,aspect,shot.bearing+(p-.5)*.18,shot.tilt+.025*Math.sin(Math.PI*p),shotFov,false)
}
function shotPose(poses,index,local){
 const shot=B_SHOTS[index],base=shotRoomPose(poses,index,local),detail=poses.cinematic.details[index]
 if(!detail||local<shot.detailAt-shot.start)return base
 const p=quintic((local-(shot.detailAt-shot.start))/.43)
 return orbitBlend(base,detail,p)
}
export function openingWidePose(rooms,aspect,offset=0){
 const portrait=aspect<.94,azimuth=(portrait?-.10:-Math.PI/2+.10)+offset
 const pose=orbitFit(rooms,aspect,azimuth,.63,portrait?49:43,true)
 const clearance=portrait?1.115:1.09
 return {...pose,position:pose.target.map((v,k)=>v+(pose.position[k]-v)*clearance)}
}
function establishingPose(poses){
 const {rooms,aspect}=poses.cinematic
 return openingWidePose(rooms,aspect)
}
export function assemblyPoses(T,doc,aspect,makeCinematic=true){
 const portrait=aspect<.94,dir=portrait?[-.075,2.5,1.0]:[-1.55,2.35,.24]
 const whole=fitPose(T,doc.rooms,aspect,dir,portrait?51:45,true)
 const top=fitPose(T,doc.rooms,aspect,portrait?[0,1,.001]:[-.001,1,0],portrait?51:45,true,true)
 const stops=SCAN_GROUPS.map(ids=>fitPose(T,doc.rooms.filter(r=>ids.includes(r.id)),aspect,portrait?[-1.15,2.4,1.15]:dir,portrait?56:52))
 const living=doc.rooms.find(r=>r.id==='living')||doc.rooms[0],station=walkingStation(doc,living,'')
 const [x,z,X,Z]=living.bounds
 const above={position:[station.eye[0],Math.max(living.height+1.55,4.3),station.eye[2]+.13],target:[(x+X)/2,.6,(z+Z)/2],fov:Math.max(whole.fov,64)}
 const inside={position:[...station.eye],target:[...station.target],fov:verticalFov(station.width,aspect)}
 const overviewAzimuth=portrait?-.10:-Math.PI/2+.10
 // The preview walks through the measured west-facing main entrance.
 // These camera waypoints do not change the door, furniture or saved layout.
 const entrance=doc.items.find(i=>i.id==='fixed-17')
 const doorX=entrance?.x??x,doorZ=entrance?.z??(z+Z)/2
 const frontFov=verticalFov(83,aspect),tan=Math.tan(frontFov*Math.PI/360)
 const frontDist=Math.max(1.48,1.17/tan,.64/(tan*aspect))
 const front={position:[doorX-frontDist,1.51,doorZ],target:[doorX,1.14,doorZ],fov:frontFov}
 const exteriorHigh={position:[doorX-frontDist-.70,3.35,doorZ],target:[doorX,1.30,doorZ],fov:frontFov}
 const threshold={position:[doorX+.65,1.55,doorZ],target:[doorX+2.26,1.25,doorZ],fov:inside.fov}
 const poses={top,whole,stops,above,inside,living,front,exteriorHigh,threshold,doorX,doorZ,cinematic:{rooms:doc.rooms,aspect,overviewAzimuth,wholeFov:portrait?49:43,shotFov:portrait?52:46,details:[]}}
 if(makeCinematic)poses.cinematic.details=B_SHOTS.map((s,k)=>s.detail.length?detailPose(doc,s.detail,aspect,s.detailBearing??s.bearing+.09,s.detailTilt??s.tilt,shotRoomPose(poses,k,s.duration)):null)
 return poses
}
// Closed sliding gate, followed by its wooden entrance door. Never begin
// the walk while either leaf is still covering the doorway.
export function entranceProgress(t){
 const cfg=ASSEMBLY_TIMING.B
 return {gate:smooth((t-cfg.doorOpen)/.55),wood:smooth((t-cfg.woodOpen)/.66)}
}
export function assemblyCamera(variant,t,poses){
 const cfg=ASSEMBLY_TIMING[variant]
 if(variant==='A'){
  if(t<cfg.descent)return poses.whole
  const p=clamp((t-cfg.descent)/(cfg.end-cfg.descent))
  return p<.51?blend(poses.whole,poses.above,smooth(p/.51)):blend(poses.above,poses.inside,smooth((p-.51)/.49))
 }
 if(t>=cfg.descent){
  const p=clamp((t-cfg.descent)/(cfg.end-cfg.descent))
  // Move straight through the real threshold at eye height before turning
  // into the canonical living-room camera station.
  return p<.64?blend(poses.front,poses.threshold,smooth(p/.64)):blend(poses.threshold,poses.inside,smooth((p-.64)/.36))
 }
 if(t>=cfg.front)return poses.front
 if(t>=cfg.approach){
  const p=clamp((t-cfg.approach)/(cfg.front-cfg.approach))
  return p<.70?blend(establishingPose(poses),poses.exteriorHigh,smooth(p/.70)):blend(poses.exteriorHigh,poses.front,smooth((p-.70)/.30))
 }
 if(t>=cfg.overviewEnd)return establishingPose(poses)
 if(t<cfg.shotStart)return establishingPose(poses)
 const shot=B_SHOTS.find(s=>t>=s.start&&t<s.end)
 if(shot){
  const local=t-shot.start,k=shot.index
  if(local<TRANSFER){
   const previous=k===0?establishingPose(poses):shotPose(poses,k-1,B_SHOTS[k-1].duration)
   return orbitBlend(previous,shotRoomPose(poses,k,TRANSFER),quintic(local/TRANSFER))
  }
  return shotPose(poses,k,local)
 }
 // Pull out to the furnished 3D overview and continue straight to the entrance.
 const last=B_SHOTS.at(-1),p=smooth((t-cfg.shotEnd)/(cfg.overviewEnd-cfg.shotEnd))
 return orbitBlend(shotPose(poses,last.index,last.duration),establishingPose(poses),p)
}
function depth(doc,i){
 let d=0,c=i
 while(c.parent&&d<5){d++;c=doc.items.find(p=>p.id===c.parent)||{}}
 return d
}
function rankItem(doc,i){
 return (i.type==='rug'?-3:i.doorMount?4:depth(doc,i)*5)+(i.fixed?-.6:0)+(i.mount==='wall'?.5:0)
}
// Reveal the kitchen from its hallway entrance: floor and lower supports,
// freestanding appliances, then upper cabinets and supported small objects.
// This orders existing visual pops only; no layout coordinates are changed.
export function kitchenRevealRank(doc,i){
 if(i.type==='rug')return -20
 if(i.id==='kitchen-hob')return 1 // placed on the already-visible low counter before the upper hood
 if(i.parent)return 12+depth(doc,i)
 if(i.y>=1.35)return 7+i.y*.1
 if(i.id.startsWith('fixed-'))return -3+(i.z-4.83)*.2
 return 2+(i.z-4.83)*.2
}

const pop=t=>{
 const p=clamp(t)
 // A small, cushioned ease-out and settle, not exaggerated elastic motion.
 return p===1?1:1-Math.pow(1-p,3)+.035*Math.sin(p*Math.PI)*Math.sin(p*Math.PI*2)
}
function waitFrames(){return new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))}
function hoveringShadow(T,rooms,scene){
 const n=128,data=new Uint8Array(n*n*4)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const r=Math.hypot((x+.5-n/2)/(n/2),(y+.5-n/2)/(n/2))
  const i=(y*n+x)*4,v=Math.max(0,1-r*r)
  data[i]=110;data[i+1]=86;data[i+2]=63;data[i+3]=Math.round(72*v*v)
 }
 const map=new T.DataTexture(data,n,n);map.needsUpdate=true;map.colorSpace=T.SRGBColorSpace
 const b=bounds(rooms,.18)
 const material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.78,toneMapped:false})
 const mesh=new T.Mesh(new T.PlaneGeometry((b.X-b.x)*1.38,(b.Z-b.z)*1.20),material)
 mesh.rotation.x=-Math.PI/2;mesh.position.set((b.x+b.X)/2,0,(b.z+b.Z)/2);scene.add(mesh)
 return {mesh,dispose(){mesh.removeFromParent();mesh.geometry.dispose();material.dispose();map.dispose()}}
}
export async function runAssemblyPreview(ctx,variant,{signal,onReady,onProgress}={}){
 const {T,doc,scene,cutShell,cutWalls,getFullShell,nodes,renderer,host,setPose,enterInside,paint,ground,interiorReady}=ctx
 const cfg=ASSEMBLY_TIMING[variant]||ASSEMBLY_TIMING.A
 let interiorLoaded=!!getFullShell(),interiorError=null
 const interior=Promise.resolve(interiorReady).then(()=>{
  if(!getFullShell())throw Error('完整室內模型未能載入')
  interiorLoaded=true
 }).catch(e=>{interiorError=e})
 variant=ASSEMBLY_TIMING[variant]?variant:'A'
 if(signal?.aborted)return
 // The original surveyed GLB has combined floor primitives. Copy only their
 // transforms/material references; the source mesh buffers remain unchanged.
 scene.updateMatrixWorld(true)
 const floorRoot=new T.Group(),highShell=new T.Group()
 const floorGroups=doc.rooms.map(()=>new T.Group())
 if(variant==='A'){floorGroups.forEach(g=>floorRoot.add(g));floorRoot.add(highShell);scene.add(floorRoot)}
 const cloneMesh=o=>{
  const clone=o.clone(false);o.matrixWorld.decompose(clone.position,clone.quaternion,clone.scale)
  clone.matrixAutoUpdate=true;return clone
 }
 if(variant==='A')cutShell.traverse(o=>{
  if(!o.isMesh)return
  const b=new T.Box3().setFromObject(o),clone=cloneMesh(o),c=b.getCenter(new T.Vector3())
  if(b.max.y<=.041){
   let ix=doc.rooms.findIndex(r=>c.x>=r.bounds[0]-.07&&c.x<=r.bounds[2]+.07&&c.z>=r.bounds[1]-.07&&c.z<=r.bounds[3]+.07)
   if(ix<0)ix=doc.rooms.findIndex(r=>r.id==='living')
   floorGroups[Math.max(0,ix)].add(clone)
  }else highShell.add(clone)
 })
 const shellState={shell:cutShell.visible,wall:cutWalls.visible,wallScale:cutWalls.scale.clone(),background:ground.material.color.clone(),groundY:ground.position.y}
 const floatingShadow=variant==='B'?hoveringShadow(T,doc.rooms,scene):null
 const roomOrder=SCAN_GROUPS.flat(),items=doc.items.filter(i=>nodes.get(i.id)?.visible)
 const architectural=items.filter(i=>isRoomDoor(i)||i.curtain)
 const furnishings=items.filter(i=>!architectural.includes(i)).sort((a,b)=>roomOrder.indexOf(a.room)-roomOrder.indexOf(b.room)||(variant==='B'&&a.room==='kitchen'&&b.room==='kitchen'?kitchenRevealRank(doc,a)-kitchenRevealRank(doc,b):rankItem(doc,a)-rankItem(doc,b)))
 const groupFor=i=>Math.max(0,SCAN_GROUPS.findIndex(ids=>ids.includes(i.room)))
 const counts=SCAN_GROUPS.map((_,k)=>furnishings.filter(i=>groupFor(i)===k).length),seen=counts.map(()=>0)
 const animation=[...architectural.map((i,k)=>({i,start:furnitureRevealTime(variant,i,k,architectural.length),arch:true})),
  ...furnishings.map((i,k)=>{const group=groupFor(i);return {i,start:furnitureRevealTime(variant,i,k,furnishings.length,group,seen[group]++,counts[group]),arch:false}})]
 const states=animation.map(a=>{const o=nodes.get(a.i.id);return {...a,o,position:o.position.clone(),scale:o.scale.clone(),rotation:o.rotation.clone(),visible:o.visible}})
 const door=doc.items.find(i=>i.id==='fixed-17'),doorNode=door&&nodes.get(door.id)
 const originalDoor=doorNode&&{position:doorNode.position.clone(),rotation:doorNode.rotation.clone()}
 const gate=doc.items.find(i=>i.id==='living-iron-gate')
 const entranceStates=variant==='B'?states.filter(s=>s.i.id===door?.id||s.i.id===gate?.id||(gate&&s.i.doorMount===gate.id)):[]
 function animateEntrance(t){
  const {gate:slide,wood:swing}=entranceProgress(t)
  for(const s of entranceStates){
   const wooden=s.i.id===door?.id,host=wooden?door:gate
   if(!host)continue
   const p=doorPose(host,wooden?swing:slide,s.i)
   s.o.position.x=p.x;s.o.position.z=p.z;s.o.rotation.y=p.angle*Math.PI/180
  }
 }
 function resetEntrance(){
  for(const s of entranceStates){s.o.position.copy(s.position);s.o.rotation.copy(s.rotation)}
 }

 let restored=false,inside=false,poseCache=null,aspectCache=0,lastPhase='',lastVisible=-1,lastShadow=0,lastShot=''
 const originalRatio=renderer.getPixelRatio()
 let previewRatio=originalRatio,averageFrame=16.7,nextQualityCheck=.9,shadowDirty=false
 function setQuality(ratio){
  if(Math.abs(previewRatio-ratio)<.001)return
  previewRatio=ratio;renderer.setPixelRatio(ratio)
 }
 function adjustQuality(t,delta){
  if(variant!=='B')return
  if(t>=cfg.approach){setQuality(originalRatio);return}
  averageFrame=.88*averageFrame+.12*Math.min(delta,100)
  if(t>=nextQualityCheck){
   nextQualityCheck=t+1.25
   if(averageFrame>33&&previewRatio>.82)setQuality(Math.max(.82,previewRatio*.86))
  }
 }
 function restore(){
  if(restored)return
  restored=true;floorRoot.removeFromParent()
  cutShell.visible=shellState.shell;cutWalls.visible=shellState.wall;cutWalls.scale.copy(shellState.wallScale)
  if(getFullShell())getFullShell().visible=true
  for(const s of states){s.o.position.copy(s.position);s.o.scale.copy(s.scale);s.o.rotation.copy(s.rotation);s.o.visible=s.visible}
  if(doorNode&&originalDoor){doorNode.position.copy(originalDoor.position);doorNode.rotation.copy(originalDoor.rotation)}
  renderer.shadowMap.needsUpdate=true
 }
 function camera(t){
  const a=Math.max(.25,host.clientWidth/Math.max(1,host.clientHeight))
  if(!poseCache||Math.abs(a-aspectCache)>.002){aspectCache=a;poseCache=assemblyPoses(T,doc,a,variant==='B')}
  return assemblyCamera(variant,t,poseCache)
 }
 function apply(t){
  const stage=assemblyPhase(variant,t),pose=camera(t)
  let movingGeometry=false
  if(variant==='B'){
   // Lower only the temporary preview backdrop, leaving the surveyed home's
   // own floor, door, and furniture elevations exactly as they were.
   const floatY=shellState.groundY-.54+.025*Math.sin(t*2.05)
   const landing=smooth((t-cfg.approach)/.8)
   ground.position.y=mix(floatY,shellState.groundY,landing)
   floatingShadow.mesh.position.y=ground.position.y+.009
   floatingShadow.mesh.material.opacity=.78*(1-landing)
  }
  if(t<cfg.built){
   if(getFullShell())getFullShell().visible=false
   if(variant==='A'){
    for(let k=0;k<floorGroups.length;k++){
     const p=clamp((t-k*.075)/.46),g=floorGroups[k];g.visible=p>0;g.position.y=-.15*(1-smooth(p))
    }
    movingGeometry=t>=cfg.floor&&t<cfg.wall+.75
    const w=smooth((t-cfg.wall)/.76)
    cutWalls.visible=w>.001;cutWalls.scale.copy(shellState.wallScale);cutWalls.scale.y*=Math.max(.001,w)
    highShell.visible=w>.05;highShell.scale.y=Math.max(.001,w)
   }else{
    cutShell.visible=true;cutWalls.visible=shellState.wall;cutWalls.scale.copy(shellState.wallScale)
   }
   let visible=0
   for(const s of states){
    const k=variant==='B'&&s.arch?1:clamp((t-s.start)/(s.arch?.38:.43)),r=pop(k)
    if(k>0&&!s.arch)visible++
    if(variant==='B'&&s.lastK===k)continue
    s.lastK=k;movingGeometry=true
    s.o.visible=k>0
    s.o.scale.copy(s.scale).multiplyScalar(s.arch?mix(.80,1,r):mix(.70,1,r))
    s.o.position.copy(s.position);s.o.position.y+=(1-r)*(s.arch?.045:.12)
   }
   const shot=variant==='B'?bShotAt(t):null,shotKey=shot?shot.index+':'+shot.motion:''
   if(stage!==lastPhase||visible!==lastVisible||shotKey!==lastShot){
    onProgress?.({phase:stage,visible,total:furnishings.length,shot})
    lastVisible=visible;lastPhase=stage;lastShot=shotKey
   }
  }else{
   restore()
   if(stage!==lastPhase){onProgress?.({phase:stage,visible:furnishings.length,total:furnishings.length});lastPhase=stage}
   if(!inside&&(variant==='B'?t>=cfg.facade:t>=cfg.descent&&pose.position[1]<poseCache.living.height-.12)){
    inside=true;enterInside()
   }
   if(variant==='A'&&doorNode&&door&&t>=cfg.doorOpen&&!inside){
    const fraction=smooth((t-cfg.doorOpen)/.54),p=doorPose(door,fraction)
    doorNode.position.x=p.x;doorNode.position.z=p.z;doorNode.rotation.y=p.angle*Math.PI/180
   }
  }
  if(variant==='B'){
   animateEntrance(t)
   if(t>=cfg.doorOpen&&t<=cfg.descent)movingGeometry=true
   // Camera motion alone does not invalidate fixed daylight shadow maps.
   // Recompute during actual geometry changes and once after settling.
   shadowDirty=shadowDirty||movingGeometry
   if(t===0||shadowDirty&&(t-lastShadow>.15||!movingGeometry)){
    renderer.shadowMap.needsUpdate=true;lastShadow=t;shadowDirty=false
   }
  }else if(t-lastShadow>.11||t===0){renderer.shadowMap.needsUpdate=true;lastShadow=t}
  setPose(pose);paint()
 }
 ground.material.color.set('#eee5d5')
 cutShell.visible=variant==='B';cutWalls.visible=variant==='B'&&shellState.wall;if(getFullShell())getFullShell().visible=false
 for(const s of states)s.o.visible=false
 try{
  if(variant==='B')setQuality(Math.min(originalRatio,1.15))
  apply(0);await waitFrames()
  if(signal?.aborted)return
  onReady?.()
  await new Promise((resolve,reject)=>{
   let raf,last=null,t=0,waiting=false
   const done=()=>{cancelAnimationFrame(raf);signal?.removeEventListener('abort',done);resolve()}
   const tick=now=>{
    if(signal?.aborted){done();return}
    if(interiorError){cancelAnimationFrame(raf);signal?.removeEventListener('abort',done);reject(interiorError);return}
    if(last!==null){const delta=Math.max(0,now-last);t=Math.min(cfg.end,t+Math.min(.25,delta/1000));adjustQuality(t,delta)}
    last=now
    // Let the assembly run while full-height interior assets are downloading.
    // Only the real final resource gate may briefly hold an assembled view.
    const gateAt=variant==='B'?cfg.facade:cfg.descent
    if(t>=gateAt&&!interiorLoaded){
     t=gateAt-.002;apply(t)
     if(!waiting){waiting=true;onProgress?.({phase:'waiting',visible:furnishings.length,total:furnishings.length})}
    }else{waiting=false;apply(t)}
    if(t>=cfg.end)done();else raf=requestAnimationFrame(tick)
   }
   signal?.addEventListener('abort',done,{once:true});raf=requestAnimationFrame(tick)
  })
 }finally{
  restore();resetEntrance();setQuality(originalRatio)
  ground.material.color.copy(shellState.background)
  ground.position.y=shellState.groundY
  floatingShadow?.dispose()
  if(!interiorLoaded&&!interiorError)onProgress?.({phase:'waiting',visible:furnishings.length,total:furnishings.length})
  await interior
  if(interiorError)throw interiorError
  if(!inside)enterInside()
 }
}
