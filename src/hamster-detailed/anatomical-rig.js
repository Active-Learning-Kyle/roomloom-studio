import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import {addCuff,studyTips} from './hands.js'
import {smoothAnatomicalSkin} from './smooth-skin.js'
const V=(x,y,z)=>new T.Vector3(x,y,z),Z=V(0,0,1),Q=(axis,a)=>new T.Quaternion().setFromAxisAngle(axis,a)
const scl=.74
const chains={
 thumb:['thumb-metacarpal','thumb-phalanx-proximal','thumb-phalanx-distal','thumb-tip'],
 index:['index-finger-phalanx-proximal','index-finger-phalanx-intermediate','index-finger-phalanx-distal','index-finger-tip'],
 middle:['middle-finger-phalanx-proximal','middle-finger-phalanx-intermediate','middle-finger-phalanx-distal','middle-finger-tip'],
 ring:['ring-finger-phalanx-proximal','ring-finger-phalanx-intermediate','ring-finger-phalanx-distal','ring-finger-tip'],
 pinky:['pinky-finger-phalanx-proximal','pinky-finger-phalanx-intermediate','pinky-finger-phalanx-distal','pinky-finger-tip']
}
export async function anatomicalRightHand(url='./habitat-assets/right-xr.glb'){
 const loaded=await new GLTFLoader().loadAsync(url),arm=loaded.scene.getObjectByName('Armature'),mesh=loaded.scene.getObjectByProperty('isSkinnedMesh',true);
 const wrist=arm.getObjectByName('wrist'),hand=new T.Group();hand.name='rigged-anatomical-right-hand';hand.scale.setScalar(scl);
 const model=new T.Group(),m=new T.Matrix4().set(0,0,-1,0,-1,0,0,0,0,1,0,0,0,0,0,1);model.quaternion.setFromRotationMatrix(m);const wristDest=V(0,-.018,.088);model.position.copy(wristDest.clone().sub(wrist.position.clone().applyQuaternion(model.quaternion)));model.add(loaded.scene);hand.add(model);
 mesh.material=new T.MeshStandardMaterial({color:'#d8a68b',roughness:.73});mesh.name='continuous-sculpted-palm';mesh.frustumCulled=false;addCuff(hand);
 const data={};for(const [name,names] of Object.entries(chains)){let bs=names.map(n=>arm.getObjectByName(n)),p=bs.map(b=>b.position.clone()),q=bs.map(b=>b.quaternion.clone()),l=p.slice(1).map((v,i)=>v.distanceTo(p[i]));data[name]={bs,p,q,l}}
 const nailFrames=[];
 for(const [key,d] of Object.entries(data)){
  const t=key==='thumb',long=d.p.at(-1).clone().sub(d.p.at(-2)).normalize(),outward=t?V(-.55,.1,-.83):V(1,0,0);outward.addScaledVector(long,-outward.dot(long)).normalize();
  nailFrames.push({center:d.p.at(-2).clone().lerp(d.p.at(-1),.52),long,outward,across:outward.clone().cross(long).normalize(),width:t?.0066:.0048,length:t?.0076:.0061});
 }
 mesh.geometry=smoothAnatomicalSkin(mesh.geometry,nailFrames);mesh.material.color.set('#ffffff');mesh.material.vertexColors=true;mesh.material.roughness=.8;
 function setChain(d,pts){for(let i=0;i<d.bs.length;i++){let j=Math.min(i,d.bs.length-2),before=d.p[j+1].clone().sub(d.p[j]).normalize(),after=pts[j+1].clone().sub(pts[j]).normalize();d.bs[i].position.copy(pts[i]);d.bs[i].quaternion.copy(new T.Quaternion().setFromUnitVectors(before,after).multiply(d.q[i]))}}
 function curl(d,angles){let pts=[d.p[0].clone()],a=0;for(let i=0;i<d.l.length;i++){a+=angles[i];pts.push(pts[i].clone().add(d.p[i+1].clone().sub(d.p[i]).applyQuaternion(Q(Z,a))))}setChain(d,pts)}
 function solveThumb(d,target,bend){
  const base=d.p[0].clone(),length=d.l.reduce((a,b)=>a+b,0),dest=target.clone(),dist=Math.min(dest.distanceTo(base),length*.995);
  const axis=dest.clone().sub(base).normalize(),pole=bend.clone().addScaledVector(axis,-bend.dot(axis)).normalize();
  let lo=0,hi=1.65,curve=(theta)=>{const angles=[0,-theta,-theta*1.62],x=d.l.reduce((sum,l,i)=>sum+l*Math.cos(angles[i]),0),y=d.l.reduce((sum,l,i)=>sum+l*Math.sin(angles[i]),0);return {angles,x,y,dist:Math.hypot(x,y)}};
  for(let k=0;k<28;k++){const mid=(lo+hi)/2;if(curve(mid).dist>dist)lo=mid;else hi=mid}
  const q=curve((lo+hi)/2),shift=Math.atan2(q.y,q.x),pts=[base];
  for(let i=0;i<d.l.length;i++){const a=q.angles[i]-shift;pts.push(pts.at(-1).clone().addScaledVector(axis,Math.cos(a)*d.l[i]).addScaledVector(pole,Math.sin(a)*d.l[i]))}
  setChain(d,pts);return pts
 }
 function aperture(v,extend=0){
  // Actual index flexion is limited at all three anatomical joints. The
  // finger extends by reducing flexion continuously, not by PIP overfold.
  // Thumb opposition follows the live index pad, with its two phalanges
  // moving on a length-preserving arc. The final aperture is solved
  // against the actual skin and actual food geometry.
  const i=data.index,d=i.p[0].clone(),angles=[92-6*extend,42-22*extend,13-7*extend],pts=[d],axis=V(.10,.36,-.93).normalize();
  let a=0;for(let k=0;k<3;k++){a+=T.MathUtils.degToRad(angles[k]);const dir=V(-Math.sin(a),-Math.cos(a),-.10).normalize();pts.push(pts.at(-1).clone().addScaledVector(dir,i.l[k]))}
  setChain(i,pts);
  const ix=pts.at(-2).clone().lerp(pts.at(-1),.68),gap=.018+v*.012,tc=ix.clone().addScaledVector(axis,gap);
  const thTarget=tc.clone().addScaledVector(axis,-.0038).add(V(-.001,.001,0));solveThumb(data.thumb,thTarget,V(-.2,.05,-.96));
 // Rotate the thumb phalanx around its own anatomical axis (without
 // moving its joints), bringing the dorsal thumbnail towards the viewer.
 {const d=data.thumb,dir=d.bs.at(-1).position.clone().sub(d.bs.at(-2).position).normalize(),orig=d.p.at(-1).clone().sub(d.p.at(-2)).normalize(),delta=new T.Quaternion().setFromUnitVectors(orig,dir),n=nailFrames[0].outward.clone().applyQuaternion(delta);
 const wristQ=new T.Quaternion().setFromEuler(new T.Euler(1.0584073464102086,.33840734641020864,-Math.PI,'YXZ')),desired=V(-.123,.090,.166).normalize().applyQuaternion(wristQ.invert()).applyQuaternion(model.quaternion.clone().invert());
 desired.addScaledVector(dir,-desired.dot(dir)).normalize();n.addScaledVector(dir,-n.dot(dir)).normalize();const angle=T.MathUtils.clamp(Math.atan2(dir.dot(n.clone().cross(desired)),n.dot(desired)),-.79,.79);
 for(let k=2;k<4;k++)d.bs[k].quaternion.premultiply(Q(dir,angle));d.bs[1].quaternion.premultiply(Q(d.bs[2].position.clone().sub(d.bs[1].position).normalize(),angle*.23));}

  curl(data.middle,[-1.40,-1.65,-.95]);curl(data.ring,[-1.45,-1.65,-.92]);curl(data.pinky,[-1.45,-1.55,-.85]);
  arm.updateMatrixWorld(true);mesh.skeleton.update();mesh.computeBoundingSphere();hand.userData.aperture=v;hand.userData.extension=extend;hand.userData.flex=angles;
 }
 function tip(kind){
  const d=data[kind],p=d.bs.at(-2).position.clone().lerp(d.bs.at(-1).position,.68);
  return p.applyQuaternion(model.quaternion).add(model.position)
 }
 function report(){
  const out={};for(const key of ['index','thumb']){const d=data[key],pts=d.bs.map(b=>b.position.clone()),length=d.l.reduce((a,b)=>a+b,0),dirs=pts.slice(1).map((v,i)=>v.clone().sub(pts[i]).normalize()),angles=dirs.slice(1).map((v,i)=>T.MathUtils.radToDeg(v.angleTo(dirs[i])));out[key]={reach:pts[0].distanceTo(pts.at(-1))/length,bend:angles.reduce((a,b)=>a+b,0),joints:angles,maxLengthError:Math.max(...d.l.map((l,i)=>Math.abs(pts[i].distanceTo(pts[i+1])-l)))}}
  return out
 }
 function directions(){
 const out={};for(const [name,d] of Object.entries(data)){const end=d.bs.at(-1).position.clone(),prev=d.bs.at(-2).position.clone(),delta=new T.Quaternion().setFromUnitVectors(d.p.at(-1).clone().sub(d.p.at(-2)).normalize(),end.clone().sub(prev).normalize()),n=nailFrames[Object.keys(data).indexOf(name)].outward.clone().applyQuaternion(delta).applyQuaternion(model.quaternion);
 out[name]={end:end.clone().applyQuaternion(model.quaternion).add(model.position).toArray(),dir:end.sub(prev).normalize().applyQuaternion(model.quaternion).toArray(),nail:n.toArray()}}
 return out}
 hand.userData.rig={aperture,tip,mesh,report,directions};aperture(0);return hand
}
