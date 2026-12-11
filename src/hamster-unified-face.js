import * as T from 'three'
import {anchors} from './hamster-unified-anchors.js'
import {earGeometry} from './hamster-unified-face-geometry.js'
import {breedSpec,coatSpec} from './hamster-appearance.js'
import {curledPoint,CURL_STEPS,lengthPoint} from './hamster-unified-geometry.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t,mat=(c,r=.84)=>new T.MeshStandardMaterial({color:c,roughness:r})
const faceCache=new Map(),ribbonCache=new Map(),sphere=new T.SphereGeometry(1,20,14),noseGeo=(()=>{let g=new T.SphereGeometry(1,20,14),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)*(.76+.24*p.getY(i)));g.computeVertexNormals();return g})()
const direction=V(0,0,1),up=V(0,1,0)
const GLOW=new T.MeshBasicMaterial({color:'#fff9ed'})
const EYE=new T.MeshStandardMaterial({color:'#180f12',roughness:.22,metalness:.02}),NOSE=mat('#d59a98',.64)
function frame(rear){const n=clamp(rear)*16,k=Math.min(15,Math.floor(n));return [anchors.frames[k],anchors.frames[k+1],n-k]}
const FL0=anchors.fill.find(f=>f.fill===0&&f.rear===0),FH0=anchors.fill.find(f=>f.fill===1&&f.rear===0),FL1=anchors.fill.find(f=>f.fill===0&&f.rear===1),FH1=anchors.fill.find(f=>f.fill===1&&f.rear===1)
function fillDelta(i,rear,kind,number){
 if(kind==='face')return mix(FH0.face[i].pos[number]-FL0.face[i].pos[number],FH1.face[i].pos[number]-FL1.face[i].pos[number],rear)
 return mix(FH0.lines[i][number]-FL0.lines[i][number],FH1.lines[i][number]-FL1.lines[i][number],rear)
}
const ss=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
function warp(p,curl,pose={}){
 p=V(...lengthPoint(p.x,p.y,p.z,pose.rear||0));let out=p.clone();
 if(curl>0){const n=clamp(curl)*CURL_STEPS,i=Math.min(CURL_STEPS-1,Math.floor(n)),f=n-i,a=V(...curledPoint(p.x,p.y,p.z,i/CURL_STEPS)),b=V(...curledPoint(p.x,p.y,p.z,(i+1)/CURL_STEPS));out=a.lerp(b,f)}
 // The same additive body field drives the muzzle, ears and whiskers when
 // crouching or stretching. Otherwise these details could sink into the skin.
 const low=(1-clamp(pose.rear||0))*(1-curl),a=low*clamp(pose.stretch||0),b=low*clamp(pose.crouch||0);
 out.x+=p.x*(-.03*a+.028*ss(.6,1.7,p.y)*b);
 out.y+=p.y*((-.10+.06*(1-ss(.4,1.3,p.y)))*a-.09*ss(.28,1.3,p.y)*b);
 out.z+=(p.z-2.12)*.085*a;
 return out
}
function warpRotation(p,q,curl,pose){if(!curl&&!pose.stretch&&!pose.crouch&&pose.rear===1)return q;const a=warp(p,curl,pose),f=warp(p.clone().addScaledVector(direction.clone().applyQuaternion(q),.06),curl,pose).sub(a).normalize(),u0=warp(p.clone().addScaledVector(up.clone().applyQuaternion(q),.06),curl,pose).sub(a).normalize(),x=u0.clone().cross(f).normalize(),y=f.clone().cross(x).normalize();return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,f))}
function shared(mesh){mesh.userData.shared=true;mesh.castShadow=true;mesh.receiveShadow=true;return mesh}
function lineGroup(start,end,name,color){
 let N=(end-start)*78,indices=[];for(let k=0;k<end-start;k++)for(let j=0;j<12;j++)for(let m=0;m<6;m++){const a=k*78+j*6+m,b=k*78+j*6+(m+1)%6,c=k*78+(j+1)*6+m,d=k*78+(j+1)*6+(m+1)%6;indices.push(a,c,b,b,c,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(N*3),3));g.setIndex(indices);const o=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.87,side:T.DoubleSide}));o.name=name;o.frustumCulled=false
 return {mesh:o,start,end,g}
}
// Build a marker directly on the indexed skin. Each ribbon vertex retains
// its triangle indices and barycentric coordinates, so the mark follows
// the true deformed skin even when cheek volume, sleep or rolls change.
function shapeContact(body,p,dir){
 const probe=new T.Mesh(body.geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));probe.morphTargetInfluences?.fill(0);probe.updateMatrixWorld(true)
 const r=new T.Raycaster(p.clone().addScaledVector(dir,2.4),dir.clone().negate(),0,5.0),h=r.intersectObject(probe,false)[0];probe.material.dispose();
 const a=V(),b=V(),c=V(),g=body.geometry,pa=g.attributes.position;
 let face=h?.face,point=h?.point?.clone();
 if(!face){
  // Only necessary if an atlas edge hits between coarse triangles.
  let best=Infinity,tmp=V(),tri=new T.Triangle()
  for(let i=0;i<g.index.count;i+=3){const ia=g.index.getX(i),ib=g.index.getX(i+1),ic=g.index.getX(i+2);a.fromBufferAttribute(pa,ia);b.fromBufferAttribute(pa,ib);c.fromBufferAttribute(pa,ic);tri.set(a,b,c).closestPointToPoint(p,tmp);let d=tmp.distanceToSquared(p);if(d<best){best=d;face={a:ia,b:ib,c:ic};point=tmp.clone()}}
 }
 a.fromBufferAttribute(pa,face.a);b.fromBufferAttribute(pa,face.b);c.fromBufferAttribute(pa,face.c)
 const bary=T.Triangle.getBarycoord(point,a,b,c,V());
 const normal=b.clone().sub(a).cross(c.clone().sub(a)).normalize(),sign=normal.dot(dir)>=0?1:-1;
 return {point,normal:normal.multiplyScalar(sign),binding:{indices:[face.a,face.b,face.c],bary:bary.toArray(),sign}};
}
function eyeRibbon(body,eye,curve,width,color,name,key){
 const cached=ribbonCache.get(key);if(cached){const o=new T.Mesh(cached.geometry.clone(),cached.material.clone());o.name=name;o.frustumCulled=false;o.visible=false;o.userData.skinSamples=cached.samples.map(a=>a.slice());o.userData.bindings=cached.bindings;o.userData.basePositions=cached.positions;return o}
 const q=eye.quaternion.clone(),normal=direction.clone().applyQuaternion(q),right=V(1,0,0).applyQuaternion(q),up0=V(0,1,0).applyQuaternion(q),p=eye.position.clone(),a=[],samples=[],bindings=[],idx=[]
 for(let i=0;i<=18;i++){const t=i/18,c=curve(t),aa=curve(Math.max(0,t-.001)),bb=curve(Math.min(1,t+.001)),dx=bb[0]-aa[0],dy=bb[1]-aa[1],l=Math.hypot(dx,dy)||1
  for(const side of [-1,1]){const x=c[0]+side*(-dy/l)*width*.5,y=c[1]+side*(dx/l)*width*.5,probe=p.clone().addScaledVector(right,x).addScaledVector(up0,y),hit=shapeContact(body,probe,normal);samples.push(hit.point.toArray());bindings.push(hit.binding);a.push(...hit.point.clone().addScaledVector(hit.normal,.020).toArray())}
  if(i<18){let j=i*2;idx.push(j,j+1,j+2,j+1,j+3,j+2)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(idx);g.computeVertexNormals();const o=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.85,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));o.name=name;o.frustumCulled=false;o.visible=false;o.userData.skinSamples=samples;o.userData.bindings=bindings;o.userData.basePositions=a;ribbonCache.set(key,{geometry:g.clone(),material:o.material,samples:samples.map(v=>v.slice()),bindings,positions:a})
 return o
}
function bindRibbon(o,positions){
 const a=o.geometry.attributes.position,A=V(),B=V(),C=V(),n=V(),point=V(),ab=V(),ac=V()
 for(let i=0;i<a.count;i++){const b=o.userData.bindings[i],[ia,ib,ic]=b.indices,[x,y,z]=b.bary;
  A.fromArray(positions,ia*3);B.fromArray(positions,ib*3);C.fromArray(positions,ic*3);
  point.copy(A).multiplyScalar(x).addScaledVector(B,y).addScaledVector(C,z);o.userData.skinSamples[i]=point.toArray();
  n.crossVectors(ab.subVectors(B,A),ac.subVectors(C,A)).normalize().multiplyScalar(b.sign);point.addScaledVector(n,.020);a.setXYZ(i,point.x,point.y,point.z)
 }
 a.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingSphere()
}
function createBubble(model){
 const b=new T.Group();b.name='sleep-nose-bubble';b.visible=false;const o=new T.Mesh(new T.SphereGeometry(1,18,14),new T.MeshPhysicalMaterial({color:'#c8e6e5',transparent:true,opacity:.58,roughness:.13,clearcoat:1,depthWrite:false}));o.scale.set(.48,.50,.48);o.position.set(0,.09,.44);b.add(o);const g=new T.Mesh(sphere,new T.MeshBasicMaterial({color:'#fffdf5',transparent:true,opacity:.72,depthWrite:false}));g.scale.set(.095,.13,.025);g.position.set(-.14,.26,.80);b.add(g);model.add(b)
 const p=new T.Group();p.name='sleep-nose-pop';p.visible=false;for(let k=0;k<8;k++){const o=new T.Mesh(sphere,new T.MeshStandardMaterial({color:'#b9dfdf',transparent:true,opacity:.7,depthWrite:false,roughness:.23}));o.name='sleep-pop-drop';o.userData.angle=k*Math.PI/4;o.scale.setScalar(.08);p.add(o)}const r=new T.Mesh(new T.RingGeometry(.8,1,24),new T.MeshBasicMaterial({color:'#d8eeee',transparent:true,opacity:.6,depthWrite:false,side:T.DoubleSide}));r.name='sleep-pop-ripple';r.position.z=.26;p.add(r);model.add(p);return{bubble:b,pop:p}
}
export function createFaceRig(model,body,profile){
 const look=breedSpec(profile.breed),base=anchors.frames[0].face,items=[]
 let ears=faceCache.get(profile.color);if(!ears){ears={geometry:earGeometry(profile.color),material:new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide})};faceCache.set(profile.color,ears)}
 for(let i=0;i<base.length;i++){
  const f=base[i];let o
  if(f.name==='sculpted-ear')o=shared(new T.Mesh(ears.geometry,ears.material))
  else if(f.name==='glossy-eye')o=shared(new T.Mesh(sphere,EYE))
  else if(f.name==='eye-catchlight')o=shared(new T.Mesh(sphere,GLOW))
  else o=shared(new T.Mesh(noseGeo,NOSE))
  o.name=f.name;const basePos=V(...f.pos),baseQ=new T.Quaternion(...f.q);o.position.copy(warp(basePos,0,{rear:0}));o.quaternion.copy(warpRotation(basePos,baseQ,0,{rear:0}));o.scale.fromArray(f.scale);if(o.name==='sculpted-ear')o.scale.multiplyScalar(look.ear/.98);if(o.name==='glossy-eye'||o.name==='eye-catchlight')o.scale.multiplyScalar(look.eye||1)
  model.add(o);items.push(o)
 }
 const eyes=items.filter(o=>o.name==='glossy-eye'),glints=items.filter(o=>o.name==='eye-catchlight'),nose=items.find(o=>o.name==='soft-triangular-nose'),crosses=[],lids=[]
 for(let j=0;j<eyes.length;j++){const e=eyes[j],r=e.scale.x,key=(body.geometry.userData.unifiedTemplate||'medium')+':'+profile.fur+':'+look.eye+':'+j;const mark=new T.Group();mark.name='farewell-eye-cross';mark.visible=false;mark.userData.eyeIndex=j;model.add(mark);crosses.push(mark);for(let sign of [-1,1]){const o=eyeRibbon(body,e,t=>[(t-.5)*r*1.58,sign*(t-.5)*r*1.58],.085,'#5d4b3f','surface-fitted-eye-x-stroke',key+':x:'+sign);o.userData.eyeName=e.name;o.visible=true;mark.add(o)}const lid=eyeRibbon(body,e,t=>[(t-.5)*r*1.85,-.07+.09*Math.sin(t*Math.PI)],.058,'#655143','sleep-eyelid',key+':lid');model.add(lid);lids.push(lid)}
 const lines=[lineGroup(0,8,'surface-anchored-whiskers','#b7a18a'),lineGroup(8,11,'surface-anchored-mouth','#9f7773')];for(let l of lines)model.add(l.mesh)
 const {bubble,pop}=createBubble(model)
 const seed=new T.Mesh(sphere,mat('#aa7950',.83));seed.name='hamster-seed';seed.scale.set(.25,.18,.39);seed.visible=false;model.add(seed);seed.userData.shared=false
 return {model,body,items,eyes,glints,nose,crosses,lids,lines,bubble,pop,seed,look,profile,previousKey:null}
}
export function applyFace(r,p){
 const rear=p.curl>0?0:clamp(p.rear||0),curl=clamp(p.curl||0),fill=clamp(p.cheek??.72),[a,b,t]=frame(rear),blink=clamp(p.blink??1),closed=curl>.63||!!p.sleeping&&!!p.sleepSettled,dead=!!p.dead
 const cheekOffset=fill-.72
 for(let i=0;i<r.items.length;i++){
  const o=r.items[i],f=a.face[i],g=b.face[i],pos=V(...f.pos.map((x,k)=>mix(x,g.pos[k],t)+cheekOffset*fillDelta(i,rear,'face',k))),q=new T.Quaternion(...f.q).slerp(new T.Quaternion(...g.q),t)
  o.position.copy(warp(pos,curl,p));o.quaternion.copy(warpRotation(pos,q,curl,p));o.scale.fromArray(f.scale.map((x,k)=>mix(x,g.scale[k],t)))
  if(o.name==='sculpted-ear'){o.scale.multiplyScalar(r.look.ear/.98);if(p.expression&&!closed&&!dead){const ear=r.items.filter(x=>x.name==='sculpted-ear').indexOf(o);o.rotateX(p.expression.earTilt*.45);o.rotateY(ear?p.expression.rightEar:p.expression.leftEar)}}
  if(o.name==='glossy-eye'||o.name==='eye-catchlight')o.scale.multiplyScalar(r.look.eye||1)
  if(o.name==='glossy-eye'){o.visible=!dead&&!closed;o.scale.y*=Math.max(.07,blink*(1-curl*.8))}
  if(o.name==='eye-catchlight')o.visible=!dead&&!closed&&blink>.38
 }
 // All lines share the same continuously interpolated anchors. Update
 // only when posture or cheek state changes; avoid rebuilding meshes.
 const key=[Math.round(rear*2000),Math.round(curl*2000),Math.round(fill*150),Math.round((p.stretch||0)*100),Math.round((p.crouch||0)*100)].join(':')
 if(key!==r.previousKey){
  for(const l of r.lines){const pos=l.g.attributes.position;let cursor=0;for(let k=l.start;k<l.end;k++)for(let i=0;i<a.lines[k].length;i+=3){const q=V(...[0,1,2].map(j=>mix(a.lines[k][i+j],b.lines[k][i+j],t)+cheekOffset*fillDelta(k,rear,'line',i+j))),n=warp(q,curl,p);pos.setXYZ(cursor++,n.x,n.y,n.z)}pos.needsUpdate=true;l.g.computeVertexNormals();l.g.computeBoundingSphere()}
  r.previousKey=key
 }
 for(let o of r.crosses){o.visible=dead;if(dead&&p.positions)for(const stroke of o.children)bindRibbon(stroke,p.positions)}
 for(let o of r.lids){o.visible=closed&&!dead;if(o.visible&&p.positions)bindRibbon(o,p.positions)}
 let tip=r.nose.position.clone().addScaledVector(direction.clone().applyQuaternion(r.nose.quaternion),r.nose.scale.z*.95)
 for(let o of [r.bubble,r.pop]){o.position.copy(tip);o.quaternion.copy(r.nose.quaternion)}
 r.bubble.visible=!!p.sleeping&&(p.sleepSettled??(curl>.985))&&!dead&&(p.bubble?.visible??true);r.bubble.scale.setScalar(p.bubble?.size??(.72+.56*(.5+.5*Math.sin((p.clock||0)*2.1))))
 r.pop.visible=(!!p.pop||!!p.bubble?.pop)&&!dead;const burst=clamp(p.bubble?.pop?p.bubble.progress:p.popProgress||0)
 if(r.pop.visible)for(let d of r.pop.children){if(d.name==='sleep-pop-drop'){const k=d.userData.angle,rr=.30+.81*burst;d.position.set(Math.cos(k)*rr,Math.sin(k)*rr+.08,.28+.25*burst);d.scale.setScalar(.075*(1-.62*burst));d.material.opacity=.68*(1-burst)}else{d.scale.setScalar(.35+.90*burst);d.material.opacity=.56*(1-burst)}}
 const food=clamp(p.foodRemaining??0);r.seed.visible=!dead&&rear>.72&&food>.02&&!!p.eating;
 if(r.seed.visible){r.seed.position.set(0,3.81+.10*Math.sin((p.clock||0)*11),3.08+.05*Math.cos((p.clock||0)*11));r.seed.scale.set(.25*(.35+.65*food),.18*(.45+.55*food),.39*(.3+.7*food));r.seed.rotation.set(.15*Math.sin((p.clock||0)*11),Math.PI*.28,0)}
 return{nose:tip.toArray(),closed,seed:r.seed.visible,faceCount:r.items.length}
}
