// Shared virtual tunnel topology, rendering and movement. All dimensions are
// local game-space coordinates; this is not real-world animal care guidance.
export const TUBE={x:.170,z0:.040,z1:.1015,y0:.078,y1:.239,inner:.044,outer:.0455,track:.027,gateZ:-.012,bedding:.035}
const R=TUBE.z1-TUBE.z0,half=Math.PI/2,x=TUBE.x,y0=TUBE.y0,y1=TUBE.y1,z0=TUBE.z0,z1=TUBE.z1
const len=Math.PI*R/2,vertical=y1-y0-2*R,across=2*(x-R)
const clamp=(a,b,c)=>Math.max(b,Math.min(c,a))
const norm=a=>{const n=Math.hypot(...a)||1;return a.map(v=>v/n)}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const v=(center,tangent,up)=>({center,tangent:norm(tangent),up:norm(up)})
const pieces=[
 {name:'left-entry-bend',length:len,f:t=>{const a=t*half,s=Math.sin(a),c=Math.cos(a);return v([-x,y0+R*(1-c),z0+R*s],[0,s,c],[0,c,-s])}},
 {name:'left-climb',length:vertical,f:t=>{const a=t*half;return v([-x,y0+R+vertical*t,z1],[0,1,0],[-Math.sin(a),0,-Math.cos(a)])}},
 {name:'left-roof-bend',length:len,f:t=>{const a=t*half,s=Math.sin(a),c=Math.cos(a);return v([-x+R*(1-c),y1-R+R*s,z1],[s,c,0],[-c,s,0])}},
 {name:'roof-crossing',length:across,f:t=>v([-x+R+across*t,y1,z1],[1,0,0],[0,1,0])},
 {name:'right-roof-bend',length:len,f:t=>{const a=t*half,s=Math.sin(a),c=Math.cos(a);return v([x-R+R*s,y1-R*(1-c),z1],[c,-s,0],[s,c,0])}},
 {name:'right-descent',length:vertical,f:t=>{const a=t*half;return v([x,y1-R-vertical*t,z1],[0,-1,0],[Math.cos(a),0,-Math.sin(a)])}},
 {name:'right-exit-bend',length:len,f:t=>{const a=t*half,s=Math.sin(a),c=Math.cos(a);return v([x,y0+R*(1-s),z0+R*c],[0,-c,-s],[0,s,-c])}}
]
export const TUBE_SEGMENTS=pieces.map(p=>({name:p.name,length:p.length}))
export const TUBE_LENGTH=pieces.reduce((a,b)=>a+b.length,0)
export const RAMP_LENGTH=.059
export const TUBE_TRAVEL_LENGTH=TUBE_LENGTH+2*RAMP_LENGTH
export const TUBE_GATES=[{x:-x,z:TUBE.gateZ},{x,z:TUBE.gateZ}]
export const TUBE_OBSTACLES=[{name:'left tunnel mouth',x:[-x-TUBE.outer,-x+TUBE.outer],z:[z0,.148]},{name:'right tunnel mouth',x:[x-TUBE.outer,x+TUBE.outer],z:[z0,.148]}]
export function tubeFrame(distance){
 let d=clamp(distance,0,TUBE_LENGTH),index=0
 while(index<pieces.length-1&&d>pieces[index].length){d-=pieces[index].length;index++}
 const p=pieces[index],f=p.f(clamp(d/p.length,0,1));return {...f,right:cross(f.up,f.tangent),segment:p.name,index}
}
function ramp(t,rightSide){
 // The track meets the bedding with a smooth slope, and is level at the bore.
 const u=clamp(t,0,1),s=u*u*(3-2*u),z=TUBE.gateZ+(z0-TUBE.gateZ)*u,height=y0-TUBE.track-TUBE.bedding
 const y=TUBE.bedding+height*s,dy=height*6*u*(1-u)/(z0-TUBE.gateZ),tangent=norm([0,dy,1]),up=norm([0,1,-dy])
 return {foot:[rightSide?x:-x,y,z],tangent,up,right:cross(up,tangent),segment:rightSide?'right-ramp':'left-ramp',inside:false}
}
// A traversable circuit runs from bedding through one mouth, around the
// complete connected U-route, through the opposite mouth, back onto bedding.
// The bedding lane connects both gates, completing the circuit in the cage.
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
