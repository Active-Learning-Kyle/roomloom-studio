// Shared virtual tunnel topology, rendering and movement. All dimensions are
// local game-space coordinates; this is not real-world animal care guidance.
export const TUBE={x:.170,z0:.040,z1:-.111,y0:.078,y1:.287,inner:.044,outer:.0455,track:.027,gateZ:-.012,bedding:.035}
import * as T3 from 'three'
const V=a=>new T3.Vector3(...a),xs=TUBE.x
const clamp=(a,b,c)=>Math.max(b,Math.min(c,a))
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const norm=a=>{const n=Math.hypot(...a)||1;return a.map(v=>v/n)}
// Both entrances remain at their established floor locations. The new
// side-to-back sweep brings the roof crossing behind the village, so the
// front observation window stays clear. Seven actual, tangent-matched
// Bezier sections have one shared arc-length route for mesh and movement.
const side=.215,top=.287,back=-.111,y0=TUBE.y0,z0=TUBE.z0
const data=[
 ['left-entry-bend',[[-xs,y0,z0],[-xs,y0,.092],[-side,.096,.098],[-side,.148,.098]]],
 ['left-climb',[[-side,.148,.098],[-side,.215,.098],[-side,top,.025],[-side,top,-.035]]],
 ['left-roof-bend',[[-side,top,-.035],[-side,top,-.077],[-.181,top,back],[-.139,top,back]]],
 ['roof-crossing',[[-.139,top,back],[-.0463,top,back],[.0463,top,back],[.139,top,back]]],
]
const mirror=a=>a.slice().reverse().map(([x,y,z])=>[-x,y,z])
data.push(['right-roof-bend',mirror(data[2][1])],['right-descent',mirror(data[1][1])],['right-exit-bend',mirror(data[0][1])])
const pieces=data.map(([name,ps])=>{const curve=new T3.CubicBezierCurve3(...ps.map(V));curve.arcLengthDivisions=160;return {name,curve,length:curve.getLength()}})
export const TUBE_SEGMENTS=pieces.map(p=>({name:p.name,length:p.length}))
export const TUBE_LENGTH=pieces.reduce((a,b)=>a+b.length,0)
export const RAMP_LENGTH=.059
export const TUBE_TRAVEL_LENGTH=TUBE_LENGTH+2*RAMP_LENGTH
export const TUBE_GATES=[{x:-xs,z:TUBE.gateZ},{x:xs,z:TUBE.gateZ}]
export const TUBE_OBSTACLES=[{name:'left tunnel mouth',x:[-xs-TUBE.outer,-xs+TUBE.outer],z:[z0,.148]},{name:'right tunnel mouth',x:[xs-TUBE.outer,xs+TUBE.outer],z:[z0,.148]}]
function rawFrame(distance){
 let d=clamp(distance,0,TUBE_LENGTH),i=0
 while(i<pieces.length-1&&d>pieces[i].length){d-=pieces[i].length;i++}
 const p=pieces[i],u=clamp(d/p.length,0,1),center=p.curve.getPointAt(u),tangent=p.curve.getTangentAt(u).normalize()
 return {center,tangent,index:i,segment:p.name}
}
// Parallel-transported orientation, corrected gently along the whole path
// so the exiting hamster has the same upright pose as the entering one.
const N=1400,ups=[],frames=[]
let up=new T3.Vector3(0,1,0),previous=rawFrame(0).tangent
for(let i=0;i<=N;i++){const f=rawFrame(i*TUBE_LENGTH/N);up=up.clone().applyQuaternion(new T3.Quaternion().setFromUnitVectors(previous,f.tangent));up.addScaledVector(f.tangent,-up.dot(f.tangent)).normalize();ups.push(up);frames.push(f);previous=f.tangent}
const end=frames[N].tangent,actual=ups[N],desired=new T3.Vector3(0,1,0),correction=Math.atan2(end.dot(actual.clone().cross(desired)),actual.dot(desired))
export function tubeFrame(distance){
 const d=clamp(distance,0,TUBE_LENGTH),f=rawFrame(d),k=d/TUBE_LENGTH*N,i=Math.min(N-1,Math.floor(k)),t=k-i
 let u=ups[i].clone().lerp(ups[i+1],t).normalize()
 u.applyAxisAngle(f.tangent,correction*(d/TUBE_LENGTH));u.addScaledVector(f.tangent,-u.dot(f.tangent)).normalize()
 return {center:f.center.toArray(),tangent:f.tangent.toArray(),up:u.toArray(),right:u.clone().cross(f.tangent).toArray(),index:f.index,segment:f.segment}
}
function ramp(t,rightSide){
 const u=clamp(t,0,1),s=u*u*(3-2*u),z=TUBE.gateZ+(z0-TUBE.gateZ)*u,height=y0-TUBE.track-TUBE.bedding
 const y=TUBE.bedding+height*s,dy=height*6*u*(1-u)/(z0-TUBE.gateZ),tangent=norm([0,dy,1]),up=norm([0,1,-dy])
 return {foot:[rightSide?xs:-xs,y,z],tangent,up,right:cross(up,tangent),segment:rightSide?'right-ramp':'left-ramp',inside:false}
}
export function tubeTravelPose(distance,reverse=false){
 const d=clamp(reverse?TUBE_TRAVEL_LENGTH-distance:distance,0,TUBE_TRAVEL_LENGTH)
 let f
 if(d<RAMP_LENGTH)f=ramp(d/RAMP_LENGTH,false)
 else if(d>TUBE_LENGTH+RAMP_LENGTH){f=ramp(1-(d-TUBE_LENGTH-RAMP_LENGTH)/RAMP_LENGTH,true);f.tangent=f.tangent.map(n=>-n);f.right=f.right.map(n=>-n)}
 else{const o=tubeFrame(d-RAMP_LENGTH);f={...o,foot:o.center.map((n,k)=>n-o.up[k]*TUBE.track),inside:true}}
 if(reverse){f.tangent=f.tangent.map(n=>-n);f.right=f.right.map(n=>-n)}
 return {...f,progress:clamp(distance/TUBE_TRAVEL_LENGTH,0,1),reverse}
}
// Dense centerline samples support exact model-enclosure regression checks.
export const TUBE_CENTER_SAMPLES=Array.from({length:421},(_,k)=>tubeFrame(k*TUBE_LENGTH/420).center)
const SAMPLE_SEGMENTS=TUBE_CENTER_SAMPLES.slice(1).map((b,i)=>{const a=TUBE_CENTER_SAMPLES[i],dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];return [a[0],a[1],a[2],dx,dy,dz,1/(dx*dx+dy*dy+dz*dz||1)]})
export function tubeCenterDistance([x,y,z]){let min=Infinity;for(const [ax,ay,az,dx,dy,dz,inv] of SAMPLE_SEGMENTS){const px=x-ax,py=y-ay,pz=z-az,t=clamp((px*dx+py*dy+pz*dz)*inv,0,1),q=(px-t*dx)**2+(py-t*dy)**2+(pz-t*dz)**2;if(q<min)min=q}return Math.sqrt(min)}
