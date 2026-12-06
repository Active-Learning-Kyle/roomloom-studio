// The welcome is the preparation sequence. These camera calculations only
// affect the preview renderer, never the saved household geometry.
import {COVER_AREAS,coverRoomBounds,kitchenRevealRank,ASSEMBLY_TIMING} from './assembly-preview.js'
export const SHOWCASE_ROOMS=['bed','closet','living','hall','bath','kitchen']
export const ROOM_ORBIT_SECONDS=5.6
export const ROOM_TRANSITION_SECONDS=.46
export const WHOLE_TRANSITION_SECONDS=1.12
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
function fit(rooms,aspect,azimuth,tilt,fov,whole=false){
 const x=Math.min(...rooms.map(r=>r.bounds[0]))-(whole?.55:.04),X=Math.max(...rooms.map(r=>r.bounds[2]))+.04
 const z=Math.min(...rooms.map(r=>r.bounds[1]))-.04,Z=Math.max(...rooms.map(r=>r.bounds[3]))+.04,h=Math.max(...rooms.map(r=>r.height))
 const target=[(x+X)/2,h*.29,(z+Z)/2]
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
export function showcaseRoomPose(rooms,aspect,id,progress,bearing){
 const r=rooms.find(r=>r.id===id)||rooms[0],preset=COVER_AREAS[r.id]||COVER_AREAS.living
 const azimuth=(Number.isFinite(bearing)?bearing:preset.bearing)+Math.PI*2*clamp(progress)
 // High oblique view keeps the furniture readable from all four sides.
 const tilt=Math.min(.65,Math.max(.53,preset.tilt-.11))
 return fit([r],aspect,azimuth,tilt,aspect<.9?58:50)
}
export function showcaseWholePose(rooms,aspect,azimuth,tilt=.59){
 return fit(rooms,aspect,azimuth,clamp(tilt,.35,.72),aspect<.94?50:44,true)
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
 const at=.08+.68*(count<=1?0:index/(count-1)),p=clamp((progress-at)/.13)
 if(p===1)return 1
 return 1-Math.pow(1-p,3)+.025*Math.sin(p*Math.PI)*Math.sin(p*Math.PI*2)
}
export function entranceLead(start,arrival){
 const a=poseAngles(start),b=poseAngles(arrival),delta=Math.abs(Math.atan2(Math.sin(a.azimuth-b.azimuth),Math.cos(a.azimuth-b.azimuth)))
 return 1.12+Math.min(1.18,delta*.38)
}
export function entranceTime(elapsed,lead){return elapsed<lead?ASSEMBLY_TIMING.B.overviewEnd:Math.min(ASSEMBLY_TIMING.B.end,ASSEMBLY_TIMING.B.overviewEnd+elapsed-lead)}
