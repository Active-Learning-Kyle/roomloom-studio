// Contact between two fictional sleeping residents. All sampled skin and
// face vertices must have a separating plane across the breathing envelope.
import * as T from 'three'
import {hamsterSculpt,applyUnifiedPose,getUnifiedRig} from '../hamster-sculpt.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),axes=[];
for(let i=0;i<16;i++)for(let j=-5;j<=5;j++){const a=i*Math.PI/8,b=j*Math.PI/12;axes.push(V(Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)))}
const cache=new Map()
function envelope(a,pose,heading){
 const key=[a.breed,a.color,a.fur,Math.round(a.scale*1000),pose,Math.round(heading*100)].join(':');
 if(cache.has(key))return cache.get(key);
 const p=hamsterSculpt(a.color,'contact-sample',a.scale,{breed:a.breed,fur:a.fur,detail:'medium'});p.rotation.y=heading;
 let out=axes.map(()=>[Infinity,-Infinity]);const r=getUnifiedRig(p),v=V();
 for(let q=0;q<5;q++){applyUnifiedPose(p,{curl:pose==='curl'?1:0,tilt:pose==='lean'?-.42:0,crouch:pose==='lean'?.85:0,proneSettle:pose==='lean'?.65:0,sleeping:true,sleepSettled:true,sleepPose:pose,cheek:.40,clock:q*.65});p.updateMatrixWorld(true);
  const add=()=>{for(let k=0;k<axes.length;k++){const dot=v.dot(axes[k]);out[k][0]=Math.min(out[k][0],dot);out[k][1]=Math.max(out[k][1],dot)}};
  for(let i=0;i<r.template.N;i++){r.body.getVertexPosition(i,v);r.body.localToWorld(v);add()}
  for(const o of r.face.items.filter(o=>['sculpted-ear','soft-triangular-nose'].includes(o.name))){const g=o.geometry.attributes.position;for(let i=0;i<g.count;i++){v.fromBufferAttribute(g,i);o.localToWorld(v);add()}}
 }
 // Additional margin covers the finite sample and posture interpolation.
 out=out.map(([a,b])=>[a-.00022,b+.00022]);if(cache.size>128)cache.clear();cache.set(key,out);return out
}
export function solveSleepContact(a,b,height){
 let direction=V(a.x-b.x,0,a.z-b.z),dist=direction.length();if(dist<.01||dist>.09)return null;direction.normalize();
 const yaw=Math.atan2(-direction.x,-direction.z),A=envelope(a,'lean',yaw),B=envelope(b,'curl',b.heading);let t=dist,y=a.y,axis=null;
 for(let n=0;n<3;n++){let best=Infinity,k=-1;for(let i=0;i<axes.length;i++){const p=axes[i].dot(direction);if(p<.05)continue;const d=(B[i][1]-A[i][0]+.00012-axes[i].y*(y-b.y))/p;if(d<best){best=d;k=i}}if(!Number.isFinite(best)||best<.012||best>dist-.001||dist-best>.038||k<0)return null;t=best;axis=axes[k];y=height(b.x+direction.x*t,b.z+direction.z*t)}
 return {x:b.x+direction.x*t,y,z:b.z+direction.z*t,yaw,axis:axis.toArray(),distance:t}
}
