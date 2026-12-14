// Contact between two fictional sleeping residents. All sampled skin and
// face vertices must have a separating plane across the breathing envelope.
import * as T from 'three'
import {naturalVisualEnabled} from '../hamster-natural-visual.js'
import {hamsterSculpt,applyUnifiedPose,getUnifiedRig} from '../hamster-sculpt.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),axes=[];
for(let i=0;i<16;i++)for(let j=-5;j<=5;j++){const a=i*Math.PI/8,b=j*Math.PI/12;axes.push(V(Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)))}
const cache=new Map()
function envelope(a,pose,heading){
 const key=[naturalVisualEnabled?'natural':'legacy',a.breed,a.color,a.fur,Math.round(a.scale*1000),pose,Math.round(heading*100)].join(':');
 if(cache.has(key))return cache.get(key);
 const p=hamsterSculpt(a.color,'contact-sample',a.scale,{breed:a.breed,fur:a.fur,detail:'medium'});p.rotation.y=heading;
 let out=axes.map(()=>[Infinity,-Infinity]);const r=getUnifiedRig(p),v=V();
 for(let q=0;q<5;q++){const selected=pose==='prone-contact'?'prone':pose,tilt=pose==='prone-contact'?(.10-.23*q/4):0;applyUnifiedPose(p,{curl:selected==='curl'?1:0,tilt,crouch:selected==='prone'?.85:0,proneSettle:selected==='prone'?1:0,sleeping:true,sleepSettled:true,sleepPose:selected,visualSleepPose:selected,cheek:.40,clock:q*.65});p.updateMatrixWorld(true);
  const add=()=>{for(let k=0;k<axes.length;k++){const dot=v.dot(axes[k]);out[k][0]=Math.min(out[k][0],dot);out[k][1]=Math.max(out[k][1],dot)}};
  if(r.natural){
   const skin=r.natural.body;for(let i=0;i<skin.geometry.attributes.position.count;i++){skin.getVertexPosition(i,v);skin.localToWorld(v);add()}
   r.natural.model.traverse(o=>{if(!o.isMesh||o===skin||!o.visible||o.name.includes('bubble')||o.parent?.name==='candidate-nose-pop')return;for(let q=o;q&&q!==r.natural.model;q=q.parent)if(!q.visible)return;const g=o.geometry.attributes.position;for(let i=0;i<g.count;i+=2){v.fromBufferAttribute(g,i);o.localToWorld(v);add()}})
  }else{for(let i=0;i<r.template.N;i++){r.body.getVertexPosition(i,v);r.body.localToWorld(v);add()}
   for(const o of r.face.items.filter(o=>['sculpted-ear','soft-triangular-nose'].includes(o.name))){const g=o.geometry.attributes.position;for(let i=0;i<g.count;i++){v.fromBufferAttribute(g,i);o.localToWorld(v);add()}}}
 }
 // Additional margin covers the finite sample and posture interpolation.
 out=out.map(([a,b])=>[a-.00022,b+.00022]);if(cache.size>128)cache.clear();cache.set(key,out);return out
}
export function solveSleepContact(a,b,height){
 let direction=V(a.x-b.x,0,a.z-b.z),dist=direction.length();if(dist<.01||dist>.09)return null;direction.normalize();
 const yaw=Math.atan2(-direction.x,-direction.z),A=envelope(a,'prone-contact',yaw),B=envelope(b,'prone',b.heading);let t=dist,y=a.y,axis=null;
 for(let n=0;n<3;n++){let best=Infinity,k=-1;for(let i=0;i<axes.length;i++){const p=axes[i].dot(direction);if(p<.05)continue;const d=(B[i][1]-A[i][0]+.00012-axes[i].y*(y-b.y))/p;if(d<best){best=d;k=i}}if(!Number.isFinite(best)||best<.012||best>dist-.001||dist-best>.038||k<0)return null;t=best;axis=axes[k];y=height(b.x+direction.x*t,b.z+direction.z*t)}
 return {x:b.x+direction.x*t,y,z:b.z+direction.z*t,yaw,axis:axis.toArray(),distance:t}
}
