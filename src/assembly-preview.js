// Preview-only choreography. All revealed meshes are existing Roomloom scene objects.
import { verticalFov,walkingStation } from './room-view.js'
import { isRoomDoor,doorPose } from './room-doors.js'
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
const vec=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const blend=(a,b,t)=>({position:vec(a.position,b.position,t),target:vec(a.target,b.target,t),fov:mix(a.fov,b.fov,t)})
export const SCAN_GROUPS=[['bed','closet'],['living'],['hall','bath'],['kitchen']]
export const ASSEMBLY_TIMING={
 A:{floor:0,wall:.90,doors:1.55,furniture:1.88,built:3.95,doorOpen:4.18,descent:4.48,end:6.90},
 B:{floor:0,wall:.62,doors:1.27,furniture:1.63,built:6.65,doorOpen:6.91,descent:7.18,end:9.60}
}
export function assemblyPhase(variant,elapsed){
 const t=ASSEMBLY_TIMING[variant]||ASSEMBLY_TIMING.A
 if(elapsed>=t.end)return 'done'
 if(elapsed>=t.descent)return 'descent'
 if(elapsed>=t.doorOpen)return 'door'
 if(elapsed>=t.built)return 'overview'
 if(elapsed>=t.furniture)return 'furniture'
 if(elapsed>=t.doors)return 'doors'
 if(elapsed>=t.wall)return 'walls'
 return 'floor'
}
export function furnitureRevealTime(variant,item,rank,count,groupIndex=0,groupRank=0,groupCount=1){
 if(isRoomDoor(item)||item.curtain)return (variant==='A'?1.52:1.25)+.045*(rank%11)
 if(variant==='B')return 1.72+groupIndex*1.08+.29+.44*(groupCount<=1?0:groupRank/(groupCount-1))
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
export function assemblyPoses(T,doc,aspect){
 const portrait=aspect<.94,dir=portrait?[-.075,2.5,1.0]:[-1.55,2.35,.24]
 const whole=fitPose(T,doc.rooms,aspect,dir,portrait?51:45,true)
 const top=fitPose(T,doc.rooms,aspect,portrait?[0,1,.001]:[-.001,1,0],portrait?51:45,true,true)
 const stops=SCAN_GROUPS.map(ids=>fitPose(T,doc.rooms.filter(r=>ids.includes(r.id)),aspect,portrait?[-1.15,2.4,1.15]:dir,portrait?56:52))
 const living=doc.rooms.find(r=>r.id==='living')||doc.rooms[0],station=walkingStation(doc,living,'')
 const [x,z,X,Z]=living.bounds
 const above={position:[station.eye[0],Math.max(living.height+1.55,4.3),station.eye[2]+.13],target:[(x+X)/2,.6,(z+Z)/2],fov:Math.max(whole.fov,64)}
 const inside={position:[...station.eye],target:[...station.target],fov:verticalFov(station.width,aspect)}
 return {top,whole,stops,above,inside,living}
}
export function assemblyCamera(variant,t,poses){
 const cfg=ASSEMBLY_TIMING[variant]
 if(t>=cfg.descent){
  const p=clamp((t-cfg.descent)/(cfg.end-cfg.descent))
  return p<.51?blend(poses.whole,poses.above,smooth(p/.51)):blend(poses.above,poses.inside,smooth((p-.51)/.49))
 }
 if(variant==='A')return poses.whole
 if(t<1.48)return blend(poses.top,poses.whole,smooth((t-.34)/1.14))
 const start=1.63,step=1.08
 if(t<start)return poses.whole
 const k=Math.floor((t-start)/step)
 if(k<poses.stops.length){
  const prev=k===0?poses.whole:poses.stops[k-1]
  return blend(prev,poses.stops[k],smooth((t-start-k*step)/.54))
 }
 const returnAt=start+poses.stops.length*step
 return blend(poses.stops.at(-1),poses.whole,smooth((t-returnAt)/.65))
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
 const shellState={shell:cutShell.visible,wall:cutWalls.visible,wallScale:cutWalls.scale.clone(),background:ground.material.color.clone()}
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
  if(t<cfg.built){
   if(getFullShell())getFullShell().visible=false
   // For B the same real floor is presented from a true top-down starting pose.
   for(let k=0;k<floorGroups.length;k++){
    const p=variant==='B'?1:clamp((t-k*.075)/.46)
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
   if(!inside&&t>=cfg.descent&&pose.position[1]<poseCache.living.height-.12){
    inside=true;enterInside()
   }
   if(doorNode&&door&&t>=cfg.doorOpen&&!inside){
    const fraction=smooth((t-cfg.doorOpen)/.54),p=doorPose(door,fraction)
    doorNode.position.x=p.x;doorNode.position.z=p.z;doorNode.rotation.y=p.angle*Math.PI/180
   }
  }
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
    if(t>=cfg.descent&&!interiorLoaded){
     t=cfg.descent-.002;apply(t)
     if(!waiting){waiting=true;onProgress?.({phase:'waiting',visible:furnishings.length,total:furnishings.length})}
    }else{waiting=false;apply(t)}
    if(t>=cfg.end)done();else raf=requestAnimationFrame(tick)
   }
   signal?.addEventListener('abort',done,{once:true});raf=requestAnimationFrame(tick)
  })
 }finally{
  restore()
  ground.material.color.copy(shellState.background)
  if(!interiorLoaded&&!interiorError)onProgress?.({phase:'waiting',visible:furnishings.length,total:furnishings.length})
  await interior
  if(interiorError)throw interiorError
  if(!inside)enterInside()
 }
}
