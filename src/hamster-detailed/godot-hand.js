import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {smoothAnatomicalSkin} from './smooth-skin.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),rad=x=>x*Math.PI/180;
const qaxis=(a,v)=>new T.Quaternion().setFromAxisAngle(a,v)
const fingers=['Thumb','Index','Middle','Ring','Little']
const sources=new Map(),preparedGeometry=new Map();let handPreload=null;
export async function preloadGodotHands(){if(!handPreload)handPreload=Promise.all(['left','right'].map(async side=>{if(sources.has(side))return;const suffix=side==='left'?'l':'r',asset=await new GLTFLoader().loadAsync('./hand-source/hand_'+suffix+'.gltf');sources.set(side,asset.scene);const mesh=asset.scene.getObjectByProperty('isSkinnedMesh',true);preparedGeometry.set(side,smoothAnatomicalSkin(mesh.geometry,[]))})).catch(e=>{handPreload=null;throw e});await handPreload}
export function createGodotHand(side='left'){
 const suffix=side==='left'?'L':'R',model=clone(sources.get(side)),mesh=model.getObjectByProperty('isSkinnedMesh',true);
 const hand=new T.Group();hand.name='CC0 Godot anatomical '+side+' hand';hand.userData.side=side;const frame=new T.Group();hand.add(frame);frame.add(model);
 // Separate genuine left/right meshes, proper rotation (no negative scale).
 const matrix=side==='left'?new T.Matrix4().set(0,-1,0,0,1,0,0,0,0,0,1,0,0,0,0,1):new T.Matrix4().set(0,1,0,0,-1,0,0,0,0,0,1,0,0,0,0,1);frame.quaternion.setFromRotationMatrix(matrix);
 hand.scale.setScalar(.86);frame.position.z=.061;
 const wrist=model.getObjectByName('Wrist_'+suffix),n=(finger,part)=>model.getObjectByName(finger+'_'+part+'_'+suffix),chains={};for(const f of fingers)chains[f]=(f==='Thumb'?['Metacarpal','Proximal','Distal','Tip']:['Metacarpal','Proximal','Intermediate','Distal','Tip']).map(p=>n(f,p));
 mesh.name='actual weighted anatomical skin';mesh.material=new T.MeshStandardMaterial({color:'#d9aa8f',roughness:.69,side:T.FrontSide});mesh.frustumCulled=false;
 // Soft smoothing retains the original skin joints and weights; no
 // geometric palm/finger primitives are introduced.
 mesh.geometry=preparedGeometry.get(side)||smoothAnatomicalSkin(mesh.geometry,[]);mesh.userData.sharedHandGeometry=preparedGeometry.has(side);mesh.material.color.set('#fff');mesh.material.vertexColors=true;
 const rest=new Map(mesh.skeleton.bones.map(b=>[b,b.quaternion.clone()]));const baseQ=frame.quaternion.clone();
 const pWorld=bone=>bone.getWorldPosition(V());function reset(){for(const [b,q]of rest)b.quaternion.copy(q);hand.updateMatrixWorld(true)}
 function flex(b,next,deg){hand.updateMatrixWorld(true);const dir=pWorld(next).sub(pWorld(b)).normalize(),palm=V(0,1,0).applyQuaternion(hand.quaternion).normalize(),axis=dir.cross(palm).normalize();if(axis.lengthSq()<.5)return;const parentQ=b.parent.getWorldQuaternion(new T.Quaternion());axis.applyQuaternion(parentQ.invert());b.quaternion.premultiply(qaxis(axis,rad(deg)));hand.updateMatrixWorld(true)}
 function curl(f,angles){const c=chains[f],start=f==='Thumb'?0:1;for(let i=start;i<c.length-1;i++)flex(c[i],c[i+1],angles[i-start]||0)}
 function rotateJointToward(b,tip,target,limit=75,step=.38){hand.updateMatrixWorld(true);const origin=pWorld(b),a=(typeof tip==='function'?tip():pWorld(tip)).sub(origin).normalize(),c=target.clone().sub(origin).normalize();const angle=a.angleTo(c);if(angle<.001)return;const axis=a.cross(c).normalize();if(axis.lengthSq()<.5)return;axis.applyQuaternion(b.parent.getWorldQuaternion(new T.Quaternion()).invert());b.quaternion.premultiply(qaxis(axis,Math.min(angle,step)));const bind=rest.get(b),delta=bind.clone().invert().multiply(b.quaternion),theta=2*Math.acos(clamp(Math.abs(delta.w),0,1));if(theta>rad(limit))b.quaternion.copy(bind.clone().slerp(b.quaternion,rad(limit)/theta));hand.updateMatrixWorld(true)}
 function ik(f,target,passes=18,maxima=null){const c=chains[f],tip=()=>pWorld(c.at(-1)).lerp(pWorld(c.at(-2)),.24),start=f==='Thumb'?0:1;for(let k=0;k<passes;k++){for(let j=c.length-2;j>=start;j--)rotateJointToward(c[j],tip,target,maxima?.[j-start]??(f==='Thumb'?48:72),.25)}}
 const pad=(f)=>{hand.updateMatrixWorld(true);const c=chains[f],tip=pWorld(c.at(-1)),d=pWorld(c.at(-2)),q=tip.clone().lerp(d,.24);return q};
 const pointLocal=p=>hand.worldToLocal(p.clone())
 function pose(kind,amount=1,extension=0){reset();if(kind==='support'){for(const f of fingers.slice(1))curl(f,[5*amount,8*amount,5*amount]);curl('Thumb',[2,5,2]);}
  else if(kind==='pet'){
   curl('Thumb',[-12,-2,3])
   for(const [i,f] of ['Index','Middle','Ring','Little'].entries()){
    curl(f,[[5,9,4],[4,8,4],[4,8,3],[5,7,4]][i])
    const tip=pointLocal(pad(f));tip.x=[.028,.006,-.015,-.033][i]
    const c=chains[f];rotateJointToward(c[1],()=>pad(f),hand.localToWorld(tip),26,.44)
   }
  }
  else if(kind==='bell-press'){
   curl('Index',[2,3,2]);curl('Middle',[47,55,24]);curl('Ring',[53,61,27]);curl('Little',[57,65,30]);curl('Thumb',[25,37,24])
  }
  else if(kind==='pinch'){
   curl('Middle',[52,56,21]);curl('Ring',[55,61,24]);curl('Little',[56,60,26])
   curl('Index',[17-12*extension,28-21*extension,5])
   const goal=hand.localToWorld(V(.039,.027,-.044-.003*extension))
   const axis=V(.04,1,-.51).applyQuaternion(hand.quaternion).normalize(),spread=.035-.014*amount
   ik('Index',goal.clone().addScaledVector(axis,-spread/2),22,[65,56,24])
   ik('Thumb',goal.clone().addScaledVector(axis,spread/2),25,[64,58,28])
  }
  hand.updateMatrixWorld(true);mesh.skeleton.update();mesh.boundingBox=null;mesh.boundingSphere=null;return {index:pointLocal(pad('Index')).toArray(),thumb:pointLocal(pad('Thumb')).toArray()}
 }
 function ray(origin,dir,length=.05){if(!mesh.boundingSphere)mesh.computeBoundingSphere();const r=new T.Raycaster(origin,dir,0,length),hits=[],old=mesh.material.side;mesh.material.side=T.DoubleSide;T.SkinnedMesh.prototype.raycast.call(mesh,r,hits);mesh.material.side=old;return hits.sort((a,b)=>a.distance-b.distance)[0]??null}
 function grip(){const a=pad('Index'),b=pad('Thumb'),axis=b.clone().sub(a).normalize(),d=a.distanceTo(b);const ia=ray(a,axis,d+.02),tb=ray(b,axis.clone().negate(),d+.02);const p=ia?.point??a,q=tb?.point??b;return{a:p,b:q,center:p.clone().lerp(q,.5),axis,gap:q.clone().sub(p).dot(axis),padDistance:d}}
 // The weighted wrist ends in a physically overlapping solid cuff, not
 // a floating limb. Length extends past the allowed preview framing.
 const sleeveMat=new T.MeshStandardMaterial({color:'#e4ddcb',roughness:.96}),rimMat=new T.MeshStandardMaterial({color:'#c8c2b2',roughness:.89});const sleeve=new T.Mesh(new T.CylinderGeometry(.043,.034,.44,40),sleeveMat);sleeve.rotation.x=Math.PI/2;sleeve.position.z=.297;hand.add(sleeve);const cuff=new T.Mesh(new T.TorusGeometry(.034,.0025,10,40),rimMat);cuff.scale.set(1,.82,1);cuff.position.z=.084;hand.add(cuff);
 pose('support');const getPose=()=>mesh.skeleton.bones.map(b=>b.quaternion.clone()),setPose=qs=>{mesh.skeleton.bones.forEach((b,i)=>b.quaternion.copy(qs[i]));hand.updateMatrixWorld(true);mesh.skeleton.update();mesh.boundingBox=null;mesh.boundingSphere=null};
 const rig={hand,mesh,pose,pad,grip,ray,side,chains,rotateJointToward,getPose,setPose};hand.userData.godotRig=rig;return rig;
}
