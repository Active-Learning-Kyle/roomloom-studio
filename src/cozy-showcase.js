// The welcome is the preparation sequence. These camera calculations only
// affect the preview renderer, never the saved household geometry.
import {COVER_AREAS,coverRoomBounds,kitchenRevealRank,ASSEMBLY_TIMING} from './assembly-preview.js'
export const SHOWCASE_ROOMS=['bed','closet','living','hall','bath','kitchen']
// Reference-based compositions: retain the clear side of each room from
// the original angle sheet, with a quieter, lower three-quarter camera.
// Chosen after comparing 26 actual furnished-camera candidates against
// the user's reference montage. In particular the kitchen door no
// longer obscures the induction counter, and the closet is seen face-on.
export const SHOWCASE_SHOTS={
 bed:{bearing:-1.23,tilt:.77},closet:{bearing:1.55,tilt:.74},living:{bearing:-1.65,tilt:.74},
 hall:{bearing:-2.37,tilt:.72},bath:{bearing:-1.30,tilt:.67},kitchen:{bearing:-1.85,tilt:.69}
}
export const ROOM_PUSH_SECONDS=1.06
export const ROOM_PULL_SECONDS=1.08
export function roomRevealSeconds(count){return Math.max(2.65,Math.min(5.35,2.40+.135*count))}
export function wideTurnSeconds(from,to){
 const a=poseAngles(from),b=poseAngles(to)
 const delta=Math.abs(Math.atan2(Math.sin(b.azimuth-a.azimuth),Math.cos(b.azimuth-a.azimuth)))
 return .66+delta*.31
}
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
export const ease=x=>{const p=clamp(x);return p*p*(3-2*p)}
const dot=(a,b)=>a.reduce((n,v,k)=>n+v*b[k],0)
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const mix=(a,b,p)=>a+(b-a)*p
const vec=(a,b,p)=>a.map((v,k)=>mix(v,b[k],p))
export function showcaseOrder(rooms,first){
 const order=SHOWCASE_ROOMS.filter(id=>rooms.some(r=>r.id===id))
 for(const r of rooms)if(!order.includes(r.id))order.push(r.id)
 const k=order.indexOf(first)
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
 const azimuth=SHOWCASE_SHOTS[r.id]?.bearing??preset.bearing,tilt=SHOWCASE_SHOTS[r.id]?.tilt??.76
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
 return showcaseWholePose(rooms,aspect,SHOWCASE_SHOTS[r.id]?.bearing??preset.bearing,.58)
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
export function furniturePop(progress,index,count){
 const at=.055+.68*(count<=1?0:index/(count-1)),p=clamp((progress-at)/.205)
 // Smooth growth and landing, without a jarring oversized bounce.
 return ease(p)
}
export function entranceLead(start,arrival){
 const a=poseAngles(start),b=poseAngles(arrival),delta=Math.abs(Math.atan2(Math.sin(a.azimuth-b.azimuth),Math.cos(a.azimuth-b.azimuth)))
 return 1.12+Math.min(1.18,delta*.38)
}
export function entranceTime(elapsed,lead){return elapsed<lead?ASSEMBLY_TIMING.B.overviewEnd:Math.min(ASSEMBLY_TIMING.B.end,ASSEMBLY_TIMING.B.overviewEnd+elapsed-lead)}
