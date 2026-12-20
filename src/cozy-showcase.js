// The welcome is the preparation sequence. These camera calculations only
// affect the preview renderer, never the saved household geometry.
import {COVER_AREAS,coverRoomBounds,kitchenRevealRank,ASSEMBLY_TIMING} from './assembly-preview.js'
// The hallway stays furnished in the continuous scene, without a close-up.
export const SHOWCASE_ROOMS=['bed','closet','living','bath','kitchen']
// Reference-based compositions: retain the clear side of each room from
// the original angle sheet, with a quieter, lower three-quarter camera.
// Chosen after comparing 26 actual furnished-camera candidates against
// the user's reference montage. In particular the kitchen door no
// longer obscures the induction counter, and the closet is seen face-on.
export const SHOWCASE_SHOTS={
 bed:{bearing:-1.23,tilt:.77},closet:{bearing:1.55,tilt:.74},living:{bearing:-1.65,tilt:.74},
 bath:{bearing:-1.30,tilt:.67},kitchen:{bearing:-1.85,tilt:.69}
}
// Give the camera time to ease in and out, and leave a short settled
// moment after the last furniture spring. No artificial ten-second cap.
export const ROOM_PUSH_SECONDS=.48
export const ROOM_PULL_SECONDS=.46
export const ARRIVAL_APPEAR_MS=250
export const ARRIVAL_HOLD_MS=3000
export const ARRIVAL_FADE_MS=1000
export const ARRIVAL_MS=ARRIVAL_APPEAR_MS+ARRIVAL_HOLD_MS+ARRIVAL_FADE_MS
export function roomRevealSeconds(count){return 1.36+.024*Math.min(22,Math.max(0,count))}

export function wideTurnSeconds(from,to){
 const a=poseAngles(from),b=poseAngles(to)
 const delta=Math.abs(Math.atan2(Math.sin(b.azimuth-a.azimuth),Math.cos(b.azimuth-a.azimuth)))
 return .25+delta*.13
}
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
export const ease=x=>{const p=clamp(x);return p*p*(3-2*p)}
const dot=(a,b)=>a.reduce((n,v,k)=>n+v*b[k],0)
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const mix=(a,b,p)=>a+(b-a)*p
const vec=(a,b,p)=>a.map((v,k)=>mix(v,b[k],p))
export function showcaseOrder(rooms,first){
 const order=SHOWCASE_ROOMS.filter(id=>rooms.some(r=>r.id===id))
 for(const r of rooms)if(r.id!=='hall'&&!order.includes(r.id))order.push(r.id)
 const k=order.indexOf(first==='hall'?'living':first)
 return k<0?order:[...order.slice(k),...order.slice(0,k)]
}
export function poseAngles(pose){
 const d=pose.position.map((v,k)=>v-pose.target[k])
 return {azimuth:Math.atan2(d[0],d[2]),tilt:Math.atan2(Math.hypot(d[0],d[2]),d[1]),radius:Math.hypot(...d)}
}
export function mixOrbitPose(a,b,p){
 p=ease(p)
 const polar=poseAngles(a),next=poseAngles(b),target=vec(a.target,b.target,p)
 const turn=((next.azimuth-polar.azimuth+Math.PI*3)%(Math.PI*2))-Math.PI
 const az=polar.azimuth+turn*p,tilt=mix(polar.tilt,next.tilt,p),radius=mix(polar.radius,next.radius,p)
 const dir=[Math.sin(az)*Math.sin(tilt),Math.cos(tilt),Math.cos(az)*Math.sin(tilt)]
 return {position:target.map((v,k)=>v+dir[k]*radius),target,fov:mix(a.fov,b.fov,p)}
}
function fit(rooms,aspect,azimuth,tilt,fov,whole=false,targetOverride=null){
 const x=Math.min(...rooms.map(r=>r.bounds[0]))-(whole?.55:.04),X=Math.max(...rooms.map(r=>r.bounds[2]))+.04
 const z=Math.min(...rooms.map(r=>r.bounds[1]))-.04,Z=Math.max(...rooms.map(r=>r.bounds[3]))+.04,h=Math.max(...rooms.map(r=>r.height))
 const target=targetOverride||[(x+X)/2,h*.29,(z+Z)/2]
 const dir=[Math.sin(azimuth)*Math.sin(tilt),Math.cos(tilt),Math.cos(azimuth)*Math.sin(tilt)],right=[Math.cos(azimuth),0,-Math.sin(azimuth)],up=cross(dir,right)
 const tan=Math.tan(fov*Math.PI/360),required=[1]
 for(const r of rooms){const [l,n,R,S]=r.bounds
  for(const xx of [l-(whole&&r.id==='living'?.65:.045),R+.045])for(const zz of [n-.045,S+.045])for(const yy of [0,r.height]){
   const d=[xx-target[0],yy-target[1],zz-target[2]]
   required.push(dot(d,dir)+Math.abs(dot(d,right))/(tan*aspect*.89)+.06,dot(d,dir)+Math.abs(dot(d,up))/(tan*.87)+.06)
  }
 }
 const max=Math.max(...required),distance=max+.10*Math.log(required.reduce((n,v)=>n+Math.exp((v-max)/.10),0))
 return {target,position:target.map((v,k)=>v+dir[k]*distance),fov}
}
// A room reveal is a settled camera, not a turntable. Choose the reference
// bearing once, then make a small, gentle dolly towards the furniture.
export function showcaseRoomPose(rooms,aspect,id,progress=0){
 const r=rooms.find(r=>r.id===id)||rooms[0],preset=COVER_AREAS[r.id]||COVER_AREAS.living
 const azimuth=SHOWCASE_SHOTS[r.id]?.bearing??preset.bearing,tilt=Math.min(.45,SHOWCASE_SHOTS[r.id]?.tilt??.45)
 const pose=fit([r],aspect,azimuth,tilt,aspect<.9?57:49)
 const radius=poseAngles(pose).radius
 const clearance=(Math.max(...rooms.map(q=>q.height))+.52-pose.target[1])/Math.cos(tilt)
 // Even the closest frame fits the complete focal room. Surrounding rooms
 // remain actual scene geometry and may appear naturally around the frame.
 const scale=Math.max(1.025,clearance/radius)*(1+.115*(1-ease(progress)))
 return {...pose,position:pose.position.map((v,k)=>pose.target[k]+(v-pose.target[k])*scale)}
}
export function showcaseRoomWide(rooms,aspect,id){
 const r=rooms.find(r=>r.id===id)||rooms[0],preset=COVER_AREAS[r.id]||COVER_AREAS.living
 return showcaseWholePose(rooms,aspect,SHOWCASE_SHOTS[r.id]?.bearing??preset.bearing,.35)
}
export function showcaseWholePose(rooms,aspect,azimuth,tilt=.59){
 return fit(rooms,aspect,azimuth,clamp(tilt,.35,.72),aspect<.94?50:44,true)
}
// Re-fit the full house continuously during the wide turn. Merely mixing
// the endpoints could clip the long plan at an intermediate phone angle.
export function showcaseWideTurnPose(rooms,aspect,from,to,progress){
 const pose=mixOrbitPose(from,to,progress),a=poseAngles(pose)
 const required=fit(rooms,aspect,a.azimuth,a.tilt,pose.fov,true,pose.target)
 const scale=Math.max(1,poseAngles(required).radius/a.radius)
 return {...pose,position:pose.position.map((v,k)=>pose.target[k]+(v-pose.target[k])*scale)}
}
export function showcaseBounds(rooms,id){
 if(id)return coverRoomBounds(rooms,id)
 return [Math.min(...rooms.map(r=>r.bounds[0]))-1,Math.min(...rooms.map(r=>r.bounds[1]))-1,Math.max(...rooms.map(r=>r.bounds[2]))+1,Math.max(...rooms.map(r=>r.bounds[3]))+1]
}
export function furnitureOrder(doc,items,room){
 const depth=i=>{let n=0,p=i;while(p.parent&&n<8){p=doc.items.find(q=>q.id===p.parent)||{};n++}return n}
 return [...items].sort((a,b)=>room==='kitchen'?kitchenRevealRank(doc,a)-kitchenRevealRank(doc,b):((a.type==='rug'?-10:depth(a)*5+a.y*.15)-(b.type==='rug'?-10:depth(b)*5+b.y*.15)))
}
// Small collections appear individually; busy rooms use pairs or small
// groups. Keep a quick spring but spread entrances across the shot and
// let the newly furnished room breathe briefly before pulling away.
export function furniturePop(progress,index,count){
 const duration=roomRevealSeconds(count),groupSize=Math.max(1,Math.ceil(count/12))
 const groups=Math.ceil(count/groupSize),group=Math.floor(index/groupSize)
 const at=.08+(duration-.54)*(groups<=1?0:group/(groups-1)),t=clamp((progress*duration-at)/.32)
 if(t===0)return 0
 if(t===1)return 1
 const x=t-1,c=2.0
 return 1+(c+1)*x*x*x+c*x*x
}
export const furnitureScale=q=>.78+.22*q
export function furnitureLift(q){return .125*(1-Math.min(1,Math.max(0,q)))}
// The stage can be wider than tall on a portrait tablet. Give the
// floor plan a diagonal view there and align it lengthwise on tall phones.
export function entryOverview(rooms,aspect,portrait){
 const bearing=portrait ? .29+.31*ease((aspect-.76)/.24) : -1.22-.15*ease((aspect-2.4)/.6)
 return showcaseWholePose(rooms,aspect,bearing,portrait ? .43 : .46)
}
export function buildShowcaseTimeline(rooms,aspect,sequence,counts,initialPose,portrait=aspect<.9){
 let previous=initialPose||showcaseWholePose(rooms,aspect,-Math.PI/2+.10),cursor=0
 const segments=[],holds={}
 const append=(id,motion,from,to,duration)=>{
  const s={id,motion,from,to,start:cursor,end:cursor+duration,duration}
  segments.push(s);cursor=s.end;return s
 }
 for(const id of sequence){
  const wide=showcaseRoomWide(rooms,aspect,id),close=showcaseRoomPose(rooms,aspect,id,0),end=showcaseRoomPose(rooms,aspect,id,1)
  append(id,'turn',previous,wide,wideTurnSeconds(previous,wide))
  append(id,'push',wide,close,ROOM_PUSH_SECONDS)
  holds[id]=append(id,'hold',close,end,roomRevealSeconds(counts[id]||0))
  append(id,'pull',end,wide,ROOM_PULL_SECONDS)
  previous=wide
 }
 // End the continuous reveal at a full-house composition suited to the viewport.
 const hero=entryOverview(rooms,aspect,portrait)
 append('whole','turn',previous,hero,wideTurnSeconds(previous,hero)+.12)
 return {segments,holds,duration:cursor,whole:hero}
}
// Do not let a slow device silently skip a room's actual reveal shot.
// A missed hold gets one visible spring frame, then the next frame
// catches up to the wall-clock rather than restarting the room timer.
export function showcasePlaybackTime(timeline,sequence,seen,elapsed){
 const missed=sequence.find(id=>!seen.has(id)&&elapsed>=timeline.holds[id].end)
 if(missed){const hold=timeline.holds[missed];return hold.start+hold.duration*.72}
 return elapsed
}
export function showcaseTimelineFrame(timeline,rooms,aspect,elapsed,reduced=false){
 const t=clamp(elapsed,0,timeline.duration)
 if(t>=timeline.duration)return {done:true,pose:timeline.whole}
 const segment=timeline.segments.find(s=>t<s.end)||timeline.segments.at(-1),p=clamp((t-segment.start)/segment.duration)
 const pose=reduced?(segment.motion==='hold'?segment.from:segment.to):
  segment.motion==='turn'?showcaseWideTurnPose(rooms,aspect,segment.from,segment.to,p):
  segment.motion==='hold'?showcaseRoomPose(rooms,aspect,segment.id,p):mixOrbitPose(segment.from,segment.to,p)
 return {done:false,id:segment.id,motion:segment.motion,p,pose}
}
export function entranceLead(start,arrival){
 const a=poseAngles(start),b=poseAngles(arrival),delta=Math.abs(Math.atan2(Math.sin(a.azimuth-b.azimuth),Math.cos(a.azimuth-b.azimuth)))
 return 1.12+Math.min(1.18,delta*.38)
}
export function entranceTime(elapsed,lead){return elapsed<lead?ASSEMBLY_TIMING.B.overviewEnd:Math.min(ASSEMBLY_TIMING.B.end,ASSEMBLY_TIMING.B.overviewEnd+elapsed-lead)}

// Welcome-ready orbit: one slow turn in about 100 s, with a quiet interval
// and an ease-in after any direct pointer/touch/zoom interaction.
export const READY_ORBIT_SPEED=.60
export const READY_ORBIT_PAUSE_MS=1600
export const READY_ORBIT_RAMP_MS=950
export function readyOrbitSpeed(now,lastInteraction,interacting=false,reduced=false){
 if(interacting||reduced)return 0
 return READY_ORBIT_SPEED*ease((now-lastInteraction-READY_ORBIT_PAUSE_MS)/READY_ORBIT_RAMP_MS)
}
// Retain the user's current relative zoom while fitting every rotating
// bearing. In particular the long portrait floorplan does not clip.
export function readyOrbitFitRadius(rooms,aspect,pose){
 const a=poseAngles(pose),p=fit(rooms,aspect,a.azimuth,a.tilt,pose.fov,true,pose.target)
 return poseAngles(p).radius
}
// The departure fades the current whole view; the next rendered image is
// already a straight-on, closed entrance. No intermediate angled approach.
export const FRONT_COVER_FADE_MS=180
export const FRONT_APPEAR_SECONDS=.26
export const FRONT_HOLD_SECONDS=.10
export function frontEntryFrame(elapsed){
 const cfg=ASSEMBLY_TIMING.B
 const e=Math.max(0,elapsed),t=Math.min(cfg.end,cfg.front+Math.max(0,e-FRONT_HOLD_SECONDS))
 return {time:t,opacity:ease(e/FRONT_APPEAR_SECONDS),duration:FRONT_HOLD_SECONDS+cfg.end-cfg.front}
}

// Align the actual whole-house scene with the west entrance at the bottom,
// then follow one continuous curve outside that face. No stop at the
// old high exterior waypoint and no door motion before the front pose.
export const ENTRY_ALIGN_TILT=.48
export const ENTRY_DESCENT_SECONDS=1.48
export const ENTRY_ALIGN_HOLD=.08
function entryQuadratic(a,b,c,u){return a.map((v,k)=>(1-u)*(1-u)*v+2*(1-u)*u*b[k]+u*u*c[k])}
function entryArc(a,b,c){
 const lengths=[0],count=96;let last=a,total=0
 for(let k=1;k<=count;k++){
  const point=entryQuadratic(a,b,c,k/count)
  total+=Math.hypot(...point.map((v,j)=>v-last[j]));lengths.push(total);last=point
 }
 return lengths.map(x=>x/Math.max(total,1e-8))
}
function arcParameter(lengths,fraction){
 if(fraction<=0||fraction>=1)return clamp(fraction)
 let lo=0,hi=lengths.length-1
 while(hi-lo>1){const m=(lo+hi)>>1;if(lengths[m]<fraction)lo=m;else hi=m}
 return (lo+(fraction-lengths[lo])/Math.max(1e-8,lengths[hi]-lengths[lo]))/(lengths.length-1)
}
export function buildEntranceApproach(rooms,aspect,start,poses){
 const aligned=showcaseWholePose(rooms,aspect,-Math.PI/2,ENTRY_ALIGN_TILT)
 const delta=Math.abs(Math.atan2(Math.sin(poseAngles(start).azimuth+Math.PI/2),Math.cos(poseAngles(start).azimuth+Math.PI/2)))
 const turn=.62+Math.min(.60,delta*.19),descent=ENTRY_DESCENT_SECONDS+(aspect<.75?.12:0)
 return {start,aligned,high:poses.exteriorHigh,front:poses.front,arc:entryArc(aligned.position,poses.exteriorHigh.position,poses.front.position),turn,hold:ENTRY_ALIGN_HOLD,descent,duration:turn+ENTRY_ALIGN_HOLD+descent}
}
export function entranceApproachFrame(plan,time){
 const t=Math.max(0,time),{start,aligned,high,front,turn,hold,descent,duration}=plan
 if(t<turn)return {phase:'align',pose:mixOrbitPose(start,aligned,t/turn),full:false}
 if(t<turn+hold)return {phase:'aligned',pose:aligned,full:false}
 const p=clamp((t-turn-hold)/descent),progress=ease(p),u=arcParameter(plan.arc,progress)
 // The former high station is now a Bezier control, not a second shot.
 // One easing envelope means the camera never brakes midway or accelerates
 // from rest again. Every control position stays on the exterior side.
 const pose={position:entryQuadratic(aligned.position,high.position,front.position,u),target:entryQuadratic(aligned.target,high.target,front.target,u),fov:mix(aligned.fov,front.fov,progress)}
 const full=p>=.76&&pose.position[1]<=3.65
 return {phase:full?'front-descent':'descend',pose,full,done:t>=duration}
}
