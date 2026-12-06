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
export const ASSEMBLY_TIMING={
 A:{floor:0,wall:.90,doors:1.55,furniture:1.88,built:3.95,doorOpen:4.18,descent:4.48,end:6.90},
 B:{outline:0,floor:.78,wall:1.72,doors:2.48,furniture:2.78,built:10.93,orbitStart:2.72,orbitEnd:10.93,plan:11.81,approach:12.28,facade:13.53,front:14.05,doorOpen:14.43,woodOpen:15.03,descent:15.78,end:19.04}
}
export function assemblyPhase(variant,elapsed){
 const t=ASSEMBLY_TIMING[variant]||ASSEMBLY_TIMING.A
 if(elapsed>=t.end)return 'done'
 if(elapsed>=t.descent)return 'descent'
 if(elapsed>=t.doorOpen)return 'door'
 if(variant==='B'&&elapsed>=t.front)return 'front'
 if(variant==='B'&&elapsed>=t.approach)return 'approach'
 if(variant==='B'&&elapsed>=t.plan)return 'plan'
 if(elapsed>=t.built)return 'overview'
 if(elapsed>=t.furniture)return 'furniture'
 if(elapsed>=t.doors)return 'doors'
 if(elapsed>=t.wall)return 'walls'
 if(variant==='B'&&elapsed<t.floor)return 'outline'
 return 'floor'
}
export function furnitureRevealTime(variant,item,rank,count,groupIndex=0,groupRank=0,groupCount=1){
 if(isRoomDoor(item)||item.curtain)return (variant==='A'?1.52:2.48)+.045*(rank%11)
 if(variant==='B')return 2.78+groupIndex*2.27+.18+.68*(groupCount<=1?0:groupRank/(groupCount-1))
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
// One full clockwise tour of the four sides, starting at the plan bearing.
// Slow slightly at each cardinal view, without freezing the floating model.
export function bOrbitAngle(t){
 const cfg=ASSEMBLY_TIMING.B,p=clamp((t-cfg.orbitStart)/(cfg.orbitEnd-cfg.orbitStart))*4
 const quarter=Math.min(3,Math.floor(p)),fraction=p-quarter
 return -Math.PI/2*(quarter+.54*fraction+.46*smooth(fraction))
}
function orbitFit(list,aspect,azimuth,tilt,fov,full=false,heightFactor=1){
 const b=bounds(list,full?.08:.06),target=[(b.x+b.X)/2,b.h*.29*heightFactor,(b.z+b.Z)/2]
 const dir=[Math.sin(azimuth)*Math.sin(tilt),Math.cos(tilt),Math.cos(azimuth)*Math.sin(tilt)]
 const right=[Math.cos(azimuth),0,-Math.sin(azimuth)],up=cross(dir,right),tan=Math.tan(fov*Math.PI/360)
 let distance=1
 for(const r of list){
  const [l,n,rgt,s]=r.bounds,extra=full&&r.id==='living'?.63:0,pad=full?.07:.04
  for(const x of [l-pad-extra,rgt+pad])for(const z of [n-pad,s+pad])for(const y of [0,Math.max(.06,r.height*heightFactor)]){
   const d=[x-target[0],y-target[1],z-target[2]]
   distance=Math.max(distance,dot(d,dir)+Math.max(Math.abs(dot(d,right))/(tan*aspect*.94),Math.abs(dot(d,up))/(tan*.91))+.07)
  }
 }
 return {position:target.map((v,k)=>v+dir[k]*distance),target,fov}
}
function bRotatingPose(poses,t){
 const {rooms,aspect,wholeFov,planAzimuth}=poses.orbit
 const a=planAzimuth+bOrbitAngle(t)
 // Subtle elevation change lets viewers look into the rooms from all sides.
 const tilt=.68+.10*Math.cos(a*2)
 return orbitFit(rooms,aspect,a,tilt,wholeFov,true)
}
export function assemblyPoses(T,doc,aspect){
 const portrait=aspect<.94,dir=portrait?[-.075,2.5,1.0]:[-1.55,2.35,.24]
 const whole=fitPose(T,doc.rooms,aspect,dir,portrait?51:45,true)
 const top=fitPose(T,doc.rooms,aspect,portrait?[0,1,.001]:[-.001,1,0],portrait?51:45,true,true)
 const stops=SCAN_GROUPS.map(ids=>fitPose(T,doc.rooms.filter(r=>ids.includes(r.id)),aspect,portrait?[-1.15,2.4,1.15]:dir,portrait?56:52))
 const living=doc.rooms.find(r=>r.id==='living')||doc.rooms[0],station=walkingStation(doc,living,'')
 const [x,z,X,Z]=living.bounds
 const above={position:[station.eye[0],Math.max(living.height+1.55,4.3),station.eye[2]+.13],target:[(x+X)/2,.6,(z+Z)/2],fov:Math.max(whole.fov,64)}
 const inside={position:[...station.eye],target:[...station.target],fov:verticalFov(station.width,aspect)}
 // The two plan views keep the same screen orientation. A narrow FOV
 // and near-vertical axis give the last furnished view a clean plan appearance.
 const planAzimuth=portrait?0:-Math.PI/2
 const bTop=orbitFit(doc.rooms,aspect,planAzimuth,.003,19,true,0)
 const bFinalTop=orbitFit(doc.rooms,aspect,planAzimuth,.003,19,true,1)
 // The preview walks through the measured west-facing main entrance.
 // These camera waypoints do not change the door, furniture or saved layout.
 const entrance=doc.items.find(i=>i.id==='fixed-17')
 const doorX=entrance?.x??x,doorZ=entrance?.z??(z+Z)/2
 const frontFov=verticalFov(83,aspect),tan=Math.tan(frontFov*Math.PI/360)
 const frontDist=Math.max(1.48,1.17/tan,.64/(tan*aspect))
 const front={position:[doorX-frontDist,1.51,doorZ],target:[doorX,1.14,doorZ],fov:frontFov}
 const exteriorHigh={position:[doorX-frontDist-.70,3.35,doorZ],target:[doorX,1.30,doorZ],fov:frontFov}
 const threshold={position:[doorX+.65,1.55,doorZ],target:[doorX+2.26,1.25,doorZ],fov:inside.fov}
 return {top,whole,stops,above,inside,living,bTop,bFinalTop,front,exteriorHigh,threshold,doorX,doorZ,orbit:{rooms:doc.rooms,aspect,planAzimuth,wholeFov:portrait?49:43}}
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
  return p<.70?blend(poses.bFinalTop,poses.exteriorHigh,smooth(p/.70)):blend(poses.exteriorHigh,poses.front,smooth((p-.70)/.30))
 }
 if(t>=cfg.plan)return poses.bFinalTop
 if(t<cfg.wall)return poses.bTop
 const whole=bRotatingPose(poses,t)
 const {rooms,aspect,wholeFov,planAzimuth}=poses.orbit
 const tilt=.68+.10*Math.cos(planAzimuth*2)
 const sweep=u=>orbitFit(rooms,aspect,planAzimuth,mix(.003,tilt,u),mix(19,wholeFov,u),true,u)
 if(t<cfg.orbitStart)return sweep(smooth((t-cfg.wall)/(cfg.orbitStart-cfg.wall)))
 if(t<=cfg.orbitEnd)return whole
 const p=smooth((t-cfg.orbitEnd)/(cfg.plan-cfg.orbitEnd))
 return orbitFit(rooms,aspect,planAzimuth,mix(tilt,.003,p),mix(wholeFov,19,p),true,1)
}
function depth(doc,i){
 let d=0,c=i
 while(c.parent&&d<5){d++;c=doc.items.find(p=>p.id===c.parent)||{}}
 return d
}
function rankItem(doc,i){
 return (i.type==='rug'?-3:i.doorMount?4:depth(doc,i)*5)+(i.fixed?-.6:0)+(i.mount==='wall'?.5:0)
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
function planSketch(T,rooms,scene){
 const edges=[]
 for(const r of rooms){
  const [x,z,X,Z]=r.bounds,y=.048
  const corners=[[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]]
  for(let k=0;k<4;k++)edges.push([corners[k],corners[(k+1)%4]])
 }
 const coords=new Float32Array(edges.length*6),geo=new T.BufferGeometry()
 const pos=new T.BufferAttribute(coords,3);pos.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',pos)
 const material=new T.LineBasicMaterial({color:'#9d7957',transparent:true,opacity:1,depthTest:false,depthWrite:false,toneMapped:false})
 const mesh=new T.LineSegments(geo,material);mesh.frustumCulled=false;mesh.renderOrder=20;scene.add(mesh)
 return {update(t){
  const p=clamp(t/.72)*edges.length
  mesh.visible=t<1.65
  material.opacity=1-smooth((t-.94)/.65)
  edges.forEach(([a,b],k)=>{coords.set(a,k*6);coords.set(vec(a,b,clamp(p-k)),k*6+3)})
  geo.setDrawRange(0,2*Math.min(edges.length,Math.ceil(p)));pos.needsUpdate=true
 },dispose(){mesh.removeFromParent();geo.dispose();material.dispose()}}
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
 floorGroups.forEach(g=>floorRoot.add(g));floorRoot.add(highShell);scene.add(floorRoot)
 const cloneMesh=o=>{
  const clone=o.clone(false);o.matrixWorld.decompose(clone.position,clone.quaternion,clone.scale)
  clone.matrixAutoUpdate=true;return clone
 }
 cutShell.traverse(o=>{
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
 const sketch=variant==='B'?planSketch(T,doc.rooms,scene):null
 const roomOrder=SCAN_GROUPS.flat(),items=doc.items.filter(i=>nodes.get(i.id)?.visible)
 const architectural=items.filter(i=>isRoomDoor(i)||i.curtain)
 const furnishings=items.filter(i=>!architectural.includes(i)).sort((a,b)=>roomOrder.indexOf(a.room)-roomOrder.indexOf(b.room)||rankItem(doc,a)-rankItem(doc,b))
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

 let restored=false,inside=false,poseCache=null,aspectCache=0,lastPhase='',lastVisible=-1,lastShadow=0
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
  if(!poseCache||Math.abs(a-aspectCache)>.002){aspectCache=a;poseCache=assemblyPoses(T,doc,a)}
  return assemblyCamera(variant,t,poseCache)
 }
 function apply(t){
  const stage=assemblyPhase(variant,t),pose=camera(t)
  sketch?.update(t)
  if(variant==='B'){
   // Lower only the temporary preview backdrop, leaving the surveyed home's
   // own floor, door, and furniture elevations exactly as they were.
   const floatY=shellState.groundY-.54+.025*Math.sin(t*2.05)
   const landing=smooth((t-cfg.approach)/.8)
   ground.position.y=mix(floatY,shellState.groundY,landing)
   floatingShadow.mesh.position.y=ground.position.y+.009
   floatingShadow.mesh.material.opacity=.78*(1-landing)*smooth((t-cfg.floor)/.5)
  }
  if(t<cfg.built){
   if(getFullShell())getFullShell().visible=false
   // For B the same real floor is presented from a true top-down starting pose.
   for(let k=0;k<floorGroups.length;k++){
    const p=variant==='B'?clamp((t-cfg.floor-k*.075)/.32):clamp((t-k*.075)/.46)
    const g=floorGroups[k];g.visible=p>0;g.position.y=-.15*(1-smooth(p))
   }
   const w=smooth((t-cfg.wall)/(variant==='A'?.76:.72))
   cutWalls.visible=w>.001;cutWalls.scale.copy(shellState.wallScale);cutWalls.scale.y*=Math.max(.001,w)
   highShell.visible=w>.05;highShell.scale.y=Math.max(.001,w)
   let visible=0
   for(const s of states){
    const k=clamp((t-s.start)/(s.arch?.38:.43)),r=pop(k)
    s.o.visible=k>0
    s.o.scale.copy(s.scale).multiplyScalar(s.arch?mix(.80,1,r):mix(.70,1,r))
    s.o.position.copy(s.position);s.o.position.y+=(1-r)*(s.arch?.045:.12)
    if(k>0&&!s.arch)visible++
   }
   if(stage!==lastPhase||visible!==lastVisible){onProgress?.({phase:stage,visible,total:furnishings.length});lastVisible=visible;lastPhase=stage}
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
  if(variant==='B')animateEntrance(t)
  // Reuse shadows during lightweight motion; refresh when stage/geometry changes.
  if(t-lastShadow>.11||t===0){renderer.shadowMap.needsUpdate=true;lastShadow=t}
  setPose(pose);paint()
 }
 ground.material.color.set('#eee5d5')
 cutShell.visible=false;cutWalls.visible=false;if(getFullShell())getFullShell().visible=false
 for(const s of states)s.o.visible=false
 try{
  apply(0);await waitFrames()
  if(signal?.aborted)return
  onReady?.()
  await new Promise((resolve,reject)=>{
   let raf,last=null,t=0,waiting=false
   const done=()=>{cancelAnimationFrame(raf);signal?.removeEventListener('abort',done);resolve()}
   const tick=now=>{
    if(signal?.aborted){done();return}
    if(interiorError){cancelAnimationFrame(raf);signal?.removeEventListener('abort',done);reject(interiorError);return}
    if(last!==null)t=Math.min(cfg.end,t+Math.min(.25,(now-last)/1000))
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
  restore();resetEntrance()
  ground.material.color.copy(shellState.background)
  ground.position.y=shellState.groundY
  floatingShadow?.dispose();sketch?.dispose()
  if(!interiorLoaded&&!interiorError)onProgress?.({phase:'waiting',visible:furnishings.length,total:furnishings.length})
  await interior
  if(interiorError)throw interiorError
  if(!inside)enterInside()
 }
}
