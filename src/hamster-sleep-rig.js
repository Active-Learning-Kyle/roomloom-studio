import * as T from 'three'
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const ease=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
// Continuous longitudinal bend and local side roll. The original skin's
// indexed topology, limbs, cheeks, eyes, and vertex coat colors are retained.
export function sleepWarp(x,y,z,t){
 const lower=ease(0,.32,t),roll=ease(.14,.82,t),bend=ease(.32,1,t)
 // Bring each short paw toward the belly without removing its geometry.
 const paw=(1-ease(.62,1.46,y))*ease(.35,1.0,Math.abs(z))*(1-ease(2.45,3.30,Math.abs(z)))
 let zz=z*(1-.035*bend-.18*paw*lower),xx=x*(1-.16*paw*lower)
 const centerY=2.24+.37*ease(.6,2.6,zz)
 let dy=(y-centerY)*(1-.12*lower);dy+=(.22*lower+.23*roll)*paw
 // Use a broad arc whose radius exceeds the body cross-section; the
 // inner skin therefore remains ordered instead of folding through itself.
 const axis=.10,angle=2.03*bend,k=angle/7.5,theta=k*(zz-axis)+.16*bend
 const len=zz-axis
 const cx=Math.abs(k)>1e-6?(Math.cos(.16*bend)-Math.cos(theta))/k:0
 const cz=Math.abs(k)>1e-6?(Math.sin(theta)-Math.sin(.16*bend))/k:len
 const phase=(.86+.13*ease(-1.4,2.1,zz))*Math.PI/180*75*roll
 const sx=xx*Math.cos(phase)-dy*Math.sin(phase),sy=(xx*Math.sin(phase)+dy*Math.cos(phase))*(1-.32*roll)
 const headDrop=.39*bend*ease(.8,3.7,zz)
 return [cx+Math.cos(theta)*sx,centerY*(1-.12*lower)-.20*roll-headDrop+sy,axis+cz-Math.sin(theta)*sx]
}
const levels=[0,.25,.5,.75,1]
const cache=new Map(),supportCache=new Map()
const v=new T.Vector3(),p=new T.Vector3()
function warpV(q,t){return new T.Vector3(...sleepWarp(q.x,q.y,q.z,t))}
function visibleRootMesh(o){for(let a=o;a;a=a.parent)if(['sleep-nose-bubble','sleep-nose-pop','farewell-eye-cross'].includes(a.name))return false;return o.isMesh}
function mappedPositions(geo,matrix,inverse,t){
 const a=geo.attributes.position,values=new Float32Array(a.count*3)
 for(let i=0;i<a.count;i++){
  v.fromBufferAttribute(a,i).applyMatrix4(matrix);p.set(...sleepWarp(v.x,v.y,v.z,t)).applyMatrix4(inverse);values.set(p.toArray(),3*i)
 }
 return new T.BufferAttribute(values,3)
}
export function prepareSleepRig(model,color,supportKey='classic:short'){
 model.userData.sleepSupportKey=supportKey
 model.updateMatrixWorld(true)
 // All visible anatomical surfaces use one deformation field. The nose
 // bubble is not skinned; its actual nose-tip attachment is transformed.
 const meshes=[];model.traverse(o=>{if(visibleRootMesh(o))meshes.push(o)})
 for(const [meshIndex,o] of meshes.entries()){
  const matrix=o.matrixWorld.clone(),inverse=matrix.clone().invert(),orig=o.geometry
  const key=color+':'+meshIndex+':'+o.name
  let rig=key&&cache.get(key)
  if(!rig){
   rig=orig.clone();rig.morphAttributes={};const targets=[],normals=[]
   for(const t of levels.slice(1)){
    const values=mappedPositions(orig,matrix,inverse,t);targets.push(values)
    const copy=orig.clone();copy.morphAttributes={};copy.setAttribute('position',values);copy.computeVertexNormals();normals.push(copy.attributes.normal);copy.dispose()
   }
   rig.morphAttributes.position=targets;rig.morphAttributes.normal=normals;rig.computeBoundingBox();rig.computeBoundingSphere();if(key)cache.set(key,rig)
  }
  o.geometry=rig;o.updateMorphTargets();o.userData.sleepRig=true
 }
 const bubble=model.getObjectByName('sleep-nose-bubble');model.userData.sleepNoseTip=bubble.position.toArray();model.userData.sleepNoseQ=bubble.quaternion.toArray();for(const child of bubble.children){child.position.multiplyScalar(.72);child.scale.multiplyScalar(.72)}
 // Cache compact actual skin and ear point samples for conservative exact
 // ground support at every frame. Include ornaments that may touch ground.
 if(!supportCache.has(supportKey)){const supports=[];for(const o of meshes.filter(o=>['continuous-sculpted-fur-body','sculpted-ear','soft-triangular-nose'].includes(o.name))){
  const m=o.matrixWorld.clone(),a=o.geometry.attributes.position,targets=o.geometry.morphAttributes.position,points=[]
  for(let i=0;i<a.count;i++){const row=[];for(const at of [a,...targets]){v.fromBufferAttribute(at,i).applyMatrix4(m);row.push(v.y,v.z)}points.push(row)}
  supports.push(points)
 }
 supportCache.set(supportKey,supports)}
}
function blend(t){const k=clamp(t,0,1)*4,i=Math.min(3,Math.floor(k)),f=k-i;return {i,f}}
export function sleepRigPosition(q,t){
 const {i,f}=blend(t);return warpV(q,levels[i]).lerp(warpV(q,levels[i+1]),f)
}
const appliedSleepRig=new WeakMap()
export function applySleepRig(model,t){
 const previous=appliedSleepRig.get(model)
 if(previous?.t===t){model.position.set(0,-previous.low*model.scale.y,-previous.center*model.scale.z);return {low:previous.low,anchor:previous.anchor,weights:previous.weights}}
 const {i,f}=blend(t),weights=[0,0,0,0];if(i>0)weights[i-1]=1-f;weights[i]=f
 model.traverse(o=>{if(o.userData.sleepRig&&o.morphTargetInfluences)for(let k=0;k<4;k++)o.morphTargetInfluences[k]=weights[k]})
 const tip=new T.Vector3(...model.userData.sleepNoseTip),base=new T.Quaternion(...model.userData.sleepNoseQ),anchor=sleepRigPosition(tip,t)
 const fwd=new T.Vector3(0,0,1).applyQuaternion(base),up0=new T.Vector3(0,1,0).applyQuaternion(base)
 const f1=sleepRigPosition(tip.clone().addScaledVector(fwd,.04),t).sub(anchor).normalize(),u1=sleepRigPosition(tip.clone().addScaledVector(up0,.04),t).sub(anchor).normalize()
 const right=u1.clone().cross(f1).normalize(),up=f1.clone().cross(right).normalize(),q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,f1))
 for(const name of ['sleep-nose-bubble','sleep-nose-pop']){const o=model.getObjectByName(name);o.position.copy(anchor);o.quaternion.copy(q)}
 let low=Infinity,zlo=Infinity,zhi=-Infinity
 for(const points of supportCache.get(model.userData.sleepSupportKey)||[])for(const a of points){const j=i*2,y=a[j]+(a[j+2]-a[j])*f,z=a[j+1]+(a[j+3]-a[j+1])*f;low=Math.min(low,y);zlo=Math.min(zlo,z);zhi=Math.max(zhi,z)}
 const [baseLo,baseHi]=model.userData.bounds,baseCenter=(baseLo[2]+baseHi[2])*.5,center=baseCenter+((zlo+zhi)*.5-baseCenter)*ease(0,.22,t);model.position.set(0,-low*model.scale.y,-center*model.scale.z)
 const info={t,low,center,anchor:anchor.toArray(),weights};appliedSleepRig.set(model,info);return {low,anchor:info.anchor,weights}
}
