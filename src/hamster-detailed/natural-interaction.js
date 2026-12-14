import {authoredHandGrips} from './hand-grip-tables.js'
import {chew,biteGeometry} from '../hamster-gestures.js'
import * as T from 'three'
import {preloadGodotHands,createGodotHand} from './godot-hand.js'
import {syncNaturalVisual,NATURAL_WORLD_SCALE,naturalMouthPoint} from '../hamster-natural-visual.js'
import {applyUnifiedPose,getUnifiedRig} from '../hamster-sculpt.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},f=(t,a,b)=>ease((t-a)/(b-a)),point=(root,o,p=V())=>root.worldToLocal(o.localToWorld(p.clone())),cache=new WeakMap()
// Separate whole-roster geometry trial: keep original navigation envelope,
 // and use the SAME scale for resident, both hands and treats. No visual
 // scaling discontinuity on pickup/return. The approved closeup remains
 // available independently, so the two can be compared before integration.
export const handStageScale=NATURAL_WORLD_SCALE;
export function supportedPalm(){const r=createGodotHand('left');r.hand.scale.multiplyScalar(handStageScale);return r.hand}
export function interactionHand(){const r=createGodotHand('right');r.pose('pet');r.hand.scale.multiplyScalar(handStageScale);return r.hand}
export function cupPalm(hand,value){if(!hand?.userData?.godotRig)return;const k=Math.round(value*10)/10;if(hand.userData.cup!==k){hand.userData.godotRig.pose('support',k);hand.userData.cup=k}}
export function syncR3Candidate(pet,quality=null){const driver=getUnifiedRig(pet);return syncNaturalVisual(pet,driver,quality)}
const rigOf=pet=>getUnifiedRig(pet)?.natural||syncR3Candidate(pet)||getUnifiedRig(pet)
function ray(mesh,origin,dir,length=.2){const rr=new T.Raycaster(origin,dir,0,length),hits=[],old=mesh.material.side;mesh.material.side=T.DoubleSide;if(mesh.isSkinnedMesh){mesh.computeBoundingSphere();T.SkinnedMesh.prototype.raycast.call(mesh,rr,hits)}else T.Mesh.prototype.raycast.call(mesh,rr,hits);mesh.material.side=old;return hits.sort((a,b)=>a.distance-b.distance)[0]??null}
// Project the deformed support mesh once per hand pose, in wrist-relative
// cage axes. A camera orbit or translation cannot change its contact heights.
const supports=new WeakMap()
function palmSurface(root,left,skin,inv){
 const key=[left.userData.cup,...left.quaternion.toArray(),...left.scale.toArray()].join('/')
 const saved=supports.get(left);if(saved?.key===key)return saved
 const g=skin.geometry,index=g.index?.array,n=g.attributes.position.count,pts=new Float32Array(n*3),v=V()
 const M=inv.clone().multiply(skin.matrixWorld)
 for(let i=0;i<n;i++){skin.getVertexPosition(i,v);v.applyMatrix4(M).sub(left.position).toArray(pts,i*3)}
 const grid=new Map(),cell=.005
 for(let i=0;i<(index?.length||n);i+=3){
  const a=(index?index[i]:i)*3,b=(index?index[i+1]:i+1)*3,c=(index?index[i+2]:i+2)*3
  const x=pts[a],z=pts[a+2],ux=pts[b]-x,uz=pts[b+2]-z,vx=pts[c]-x,vz=pts[c+2]-z,det=ux*vz-uz*vx
  if(Math.abs(det)<1e-13)continue
  const t=[x,z,pts[a+1],vz/det,-vx/det,-uz/det,ux/det,pts[b+1]-pts[a+1],pts[c+1]-pts[a+1]]
  for(let ix=Math.floor(Math.min(x,x+ux,x+vx)/cell);ix<=Math.floor(Math.max(x,x+ux,x+vx)/cell);ix++)
   for(let iz=Math.floor(Math.min(z,z+uz,z+vz)/cell);iz<=Math.floor(Math.max(z,z+uz,z+vz)/cell);iz++){
    const k=ix*4096+iz;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(t)
   }
 }
 const surface={key,height(x,z){
  const rows=grid.get(Math.floor(x/cell)*4096+Math.floor(z/cell));if(!rows)return -Infinity
  let h=-Infinity
  for(const t of rows){const dx=x-t[0],dz=z-t[1],u=dx*t[3]+dz*t[4],v=dx*t[5]+dz*t[6];if(u>=0&&v>=0&&u+v<=1)h=Math.max(h,t[2]+u*t[7]+v*t[8])}
  return h
 }}
 supports.set(left,surface);return surface
}
export function seatHamsterOnPalm(root,pet,left){
 const r=getUnifiedRig(pet)?.natural||rigOf(pet),skin=left.userData.godotRig?.mesh;if(!r||!skin)return null
 left.updateWorldMatrix(true,true);pet.updateWorldMatrix(true,true)
 const inv=root.matrixWorld.clone().invert(),surface=palmSurface(root,left,skin,inv)
 const M=inv.multiply(r.body.matrixWorld),v=V(),g=r.body.geometry,base=g.attributes.position
 const active=r.body.morphTargetInfluences.flatMap((w,i)=>w?[[g.morphAttributes.position[i].array,w]]:[])
 const key=active.map(([t,w],i)=>w).join(',')+'|'+r.body.morphTargetInfluences.join(',')+'|'+M.elements.join(',')+'|'+left.position.toArray()
 let q=surface.last
 if(!q||surface.signature!==key){
  let low=Infinity
  const points=surface.samples??=new Float32Array(base.count*3)
  for(let i=0;i<base.count;i+=3){
   v.fromBufferAttribute(base,i)
   for(const [a,w] of active){v.x+=a[i*3]*w;v.y+=a[i*3+1]*w;v.z+=a[i*3+2]*w}
   v.applyMatrix4(M).sub(left.position);low=Math.min(low,v.y);v.toArray(points,i*3)
  }
  let correction=-Infinity,count=0
  for(let i=0;i<base.count*3;i+=9){
   if(points[i+1]>low+.008*handStageScale)continue
   const y=surface.height(points[i],points[i+2]);if(!Number.isFinite(y))continue
   correction=Math.max(correction,y+.0004*handStageScale-points[i+1]);count++
  }
  surface.signature=key;surface.last=q={samples:count,correction:count?correction:null}
 }
 if(q.samples){pet.position.y+=T.MathUtils.clamp(q.correction,-.06,.06);pet.updateMatrixWorld(true)}
 pet.userData.r3PalmContact=q;return q
}

function palmDownBasis(dir){const z=dir.clone().normalize(),y=V(0,-1,0).addScaledVector(z,z.y).normalize(),x=y.clone().cross(z).normalize();return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))}
function sidePinchBasis(dir){const z=dir.clone().normalize(),x=V(0,-1,0).addScaledVector(z,z.y).normalize(),y=z.clone().cross(x).normalize();return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))}
// Finger pads and the back are both evaluated in the projected cage's local space.
export function petHamsterGently(root,pet,right,t){
 const r=rigOf(pet);if(!r)return
 root.updateMatrixWorld(true)
 const sc=handStageScale,rig=right.userData.godotRig
 // Three short, uneven passes. Release, return to the crown, then one light tap.
 const beats=[.56,1.02,1.47,1.88,2.32,2.78,3.24],poses=[0,1,.07,.94,.02,1,.06]
 let stroke=0;for(let i=1;i<beats.length;i++)stroke+=(poses[i]-poses[i-1])*f(t,beats[i-1],beats[i])
 const tap=f(t,3.27,3.65),start=f(t,0,.56),end=f(t,4.01,4.72)
 const release=f(t,3.20,3.51)*(1-f(t,3.54,3.88)),up=V(0,1,0).transformDirection(root.matrixWorld),down=up.clone().negate()
 const span=T.MathUtils.clamp(pet.scale.x/.58,.5,1.25),forward=V(Math.sin(pet.rotation.y),0,Math.cos(pet.rotation.y))
 const back=pet.position.clone().addScaledVector(forward,sc*span*(.010-.032*stroke+.012*tap))
 right.quaternion.copy(palmDownBasis(V(.86,.215+.06*stroke,.49+.105*stroke)))
 right.rotateZ(-.18+.035*stroke);right.position.set(0,0,0)
 if(!rig.strokePose)rig.strokePose=rig.getPose()
 rig.setPose(rig.strokePose)
 const fingers=['Index','Middle','Ring','Little']
 const pad=finger=>{
  const center=rig.pad(finger),hit=ray(rig.mesh,center.clone().addScaledVector(up,-.020),up,.040)
  return root.worldToLocal(hit?.point.clone()||center)
 }
 const middle=pad('Middle').lerp(pad('Ring'),.65)
 right.position.copy(back).sub(middle);right.updateMatrixWorld(true)
 function gap(finger){
  const foot=pad(finger),h=ray(r.body,root.localToWorld(foot.clone().add(V(0,.095,0))),down,.19)
  return h?foot.y-root.worldToLocal(h.point.clone()).y:null
 }
 const gaps=fingers.map(gap),valid=gaps.filter(x=>x!=null)
 const min=valid.length?Math.min(...valid):-.05*sc
 right.position.y-=min;right.updateMatrixWorld(true)
 // Each finger drapes independently over the actual posed back.
 for(let i=0;i<4;i++){
  if(gaps[i]===null)continue
  const finger=fingers[i],base=rig.chains[finger][1],target=rig.pad(finger).addScaledVector(up,min-gaps[i])
  rig.rotateJointToward(base,()=>rig.pad(finger),target,19,.29)
 }
 rig.mesh.skeleton.update()
 const adjusted=fingers.map(gap),closest=Math.min(...adjusted.filter(x=>x!=null),.004)
 const lift=sc*(.0005+.092*(1-start+end)+.013*release)
 right.position.y+=lift-closest;right.position.x+=sc*.063*(1-start+end)
 right.updateMatrixWorld(true);right.visible=true
 pet.userData.r3PetContact={palmY:V(0,1,0).applyQuaternion(right.quaternion).y,hit:valid.length>0,activePad:adjusted.indexOf(closest),gap:lift,clearance:adjusted.map(x=>x==null?null:x-closest+lift),elapsed:t,stroke}
}
const calibratedGrip={"small":[0.6958789062499999,0.727109375,0.7567382812500001,0.7863671875000001,0.8167968749999999,0.8472265624999998,0.8784570312499997],"medium":[0.43242187499999996,0.46044921874999994,0.48847656249999993,0.51490234375,0.54373046875,0.5717578124999999,0.59978515625],"large":[0.144140625,0.169765625,0.19458984375,0.21861328124999996,0.24423828124999997,0.27066406249999997,0.2962890625]};
const foods={small:{dimensions:[.0044,.00115,.002],color:'#796748'},medium:{dimensions:[.008,.00215,.0028],color:'#be9655'},large:{dimensions:[.0063,.00335,.0039],color:'#d39f5d'}}
function skinMinDistance(rig,worldPoint){const a=rig.mesh.geometry.attributes.position,v=V();let d=Infinity;rig.mesh.skeleton.update();for(let i=0;i<a.count;i+=3){rig.mesh.getVertexPosition(i,v);v.applyMatrix4(rig.mesh.matrixWorld);d=Math.min(d,v.distanceTo(worldPoint))}return d}
export async function createAnatomicalFeeder(){
 await preloadGodotHands();const stage=new T.Group(),rig=createGodotHand('right'),pinch=rig.hand,seed=new T.Mesh(new T.SphereGeometry(1,32,22),new T.MeshStandardMaterial({color:'#bd9655',roughness:.87}));stage.add(pinch,seed);
 const releaseQ=new T.Quaternion();let variant='medium',base=V(...foods.medium.dimensions).multiplyScalar(handStageScale),table=[],currentReport=null,tipFactor=1;
 const stored=new Map()
 // Grip target quaternions were calculated offline from these exact
 // immutable hand assets; retain the original live solver as a safe
 // fallback if a future hand skeleton does not match.
 if(rig.mesh.skeleton.bones.map(b=>b.name).join('|')===authoredHandGrips.bones.join('|')){
  const hydrate=v=>({...v,bones:v.bones.map(q=>new T.Quaternion().fromArray(q))})
  for(const [id,rows] of Object.entries(authoredHandGrips.tables))stored.set(id,rows.map(s=>({closed:hydrate(s.closed),open:hydrate(s.open)})))
 }
 function solve(gap,ext){let best=null,lo=0,hi=1.7;for(let i=0;i<10;i++){const v=(lo+hi)/2;rig.pose('pinch',v,ext);const g=rig.grip(),err=Math.abs(g.gap-gap);if(!best||err<best.err)best={v,err,gap:g.gap,bones:rig.getPose(),ext,center:g.center.toArray()};if(g.gap>gap)lo=v;else hi=v}return best}
 function prepare(style){variant=style==='seed'?'small':style==='cookie'?'large':'medium';base=V(...foods[variant].dimensions).multiplyScalar(handStageScale);tipFactor=1+.008*handStageScale/base.x;
 // Ellipsoid widest at the actual two pads; only its forward half is
 // elongated to protrude beyond them, rather than offsetting the entire
 // ellipsoid and leaving a gap between the pads and the narrow back.
 seed.geometry.dispose();seed.geometry=new T.SphereGeometry(1,32,22);const pos=seed.geometry.attributes.position;for(let i=0;i<pos.count;i++)if(pos.getX(i)>0)pos.setX(i,pos.getX(i)*tipFactor);pos.needsUpdate=true;seed.geometry.computeVertexNormals();seed.geometry.computeBoundingSphere();seed.material.color.set(foods[variant].color);stage.add(pinch,seed);pinch.position.set(0,0,0);pinch.rotation.set(0,0,0);pinch.scale.setScalar(.86);pinch.updateMatrixWorld(true);if(!stored.has(variant)){const list=Array.from({length:7},(_,i)=>{const ext=i/6;const grip=(v,target)=>{rig.pose('pinch',v,ext);const g=rig.grip();return {v,err:Math.abs(g.gap-target),gap:g.gap,bones:rig.getPose(),ext,center:g.center.toArray()}};return {closed:grip(calibratedGrip[variant][i],base.y*2/handStageScale),open:grip(-.46,.016)}});stored.set(variant,list)}table=stored.get(variant);pinch.scale.setScalar(.86*handStageScale);pinch.visible=seed.visible=false;return {variant,maxGapError:Math.max(...table.map(s=>s.closed.err)),table:table.map(s=>({extension:s.closed.ext,gap:s.closed.gap,error:s.closed.err}))}}
 const attach=root=>{root.add(pinch,seed);return {hand:pinch,treat:seed}}
 function interpolate(ext,open){const x=clamp(ext)*(table.length-1),i=Math.min(table.length-2,Math.floor(x)),q=x-i,a=table[i],b=table[i+1];const values=a.closed.bones.map((v,k)=>v.clone().slerp(b.closed.bones[k],q).slerp(a.open.bones[k].clone().slerp(b.open.bones[k],q),open));rig.setPose(values)}
 function pose(root,pet,left,t,twist=-2.06,yaw=.46){
 const cycle=chew(t),lift=f(t,.78,1.60),rear=lift*(1-f(t,7.1,8.15)),reach=f(t,2.25,3.0),hold=reach*(1-f(t,6.8,7.2)),take=reach*(1-f(t,3.25,3.95)),cheek=.43+.57*f(t,3.75,6.75),heading=Math.PI*.34;
 pet.rotation.set(0,heading-.24*f(t,0,.48),0);pet.position.copy(point(root,left,V(.003,.010,.014)));applyUnifiedPose(pet,{rear,clock:t,chomp:cycle.pulse,cheek,gait:0,reachL:take,reachR:take*.96,nibbleL:hold*.7,nibbleR:hold*.65,eating:hold>.3,foodRemaining:0,behavior:'hand-feed'});seatHamsterOnPalm(root,pet,left);const r=rigOf(pet),m=r.model,nose=r.face.nose,faceDir=V(Math.sin(pet.rotation.y),0,Math.cos(pet.rotation.y)),mouth=r.anatomical?(naturalMouthPoint(pet,r)||point(root,m,nose.position.clone())):point(root,m,nose.position.clone().add(V(0,-.15,.10)));
 const approachDir=faceDir.clone().applyAxisAngle(V(0,1,0),yaw),extension=f(t,1.77,2.73),open=f(t,3.12,3.46),retreat=f(t,3.29,4.12),advance=f(t,.35,2.78);pinch.quaternion.copy(sidePinchBasis(approachDir.clone().add(V(0,-.39-.06*extension,0)))).multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),twist));pinch.position.set(0,0,0);interpolate(extension,open);root.updateMatrixWorld(true);
 let g=rig.grip(),gap=g.gap,axis=root.worldToLocal(g.b.clone()).sub(root.worldToLocal(g.a.clone())).normalize(),forward=approachDir.clone().negate().addScaledVector(axis,approachDir.dot(axis)).normalize(),across=forward.clone().cross(axis).normalize(),foodQ=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(forward,axis,across)),lead=base.x+.008*handStageScale;
 const goal=mouth.clone().addScaledVector(forward.clone().negate(),lead+.00012*handStageScale).addScaledVector(approachDir,handStageScale*(.13*(1-advance)+.14*retreat)).add(V(0,handStageScale*(.026*(1-advance)+.038*retreat),0));pinch.position.copy(goal.clone().sub(root.worldToLocal(g.center.clone())));pinch.updateMatrixWorld(true);g=rig.grip();pinch.visible=t>=.35&&t<4.12;seed.visible=t>=.35&&t<6.84;
 const gripCenter=root.worldToLocal(g.center.clone())
 seed.scale.copy(base);seed.visible=t>=.35&&cycle.n<7
 if(t<3.10){seed.position.copy(gripCenter);seed.quaternion.copy(foodQ);releaseQ.copy(foodQ)}
 else{
  // Turn the snack in the paws, keeping the first contact at the lips.
  const liftAxis=V(0,1,0).addScaledVector(faceDir,-.35).normalize()
  const grasp=new T.Quaternion().setFromUnitVectors(V(1,0,0),liftAxis)
  seed.quaternion.copy(releaseQ).slerp(grasp,cycle.reach)
  forward.set(1,0,0).applyQuaternion(seed.quaternion)
  seed.position.copy(mouth).addScaledVector(forward,-base.x*(tipFactor-(tipFactor+1)*cycle.feed/7)-.00012*handStageScale)
 }
 biteGeometry(seed,tipFactor,cycle.n)
 seed.updateMatrixWorld(true)
 const tip=seed.position.clone().addScaledVector(forward,base.x*(tipFactor-(tipFactor+1)*cycle.n/7)),targetError=tip.distanceTo(mouth),fingerDistance=pinch.visible&&t>=2.50&&t<=3.65?skinMinDistance(rig,root.localToWorld(mouth.clone())):null;
 const index=rig.chains.Index,indexTip=index.at(-1).getWorldPosition(V()),indexBase=index[1].getWorldPosition(V()),total=index.slice(1,-1).reduce((sum,b,i)=>sum+b.getWorldPosition(V()).distanceTo(index[i+2].getWorldPosition(V())),0);
 currentReport={bites:cycle.n,foodScale:seed.scale.toArray(),cup:r.body.morphTargetInfluences[52],gnaw:r.body.morphTargetInfluences[53],palm:V(0,1,0).applyQuaternion(pinch.quaternion).toArray(),axis:axis.toArray(),t,variant,extension,open,rear,gap,gapError:Math.abs(gap-base.y*2),foodTipDistance:targetError,fingerDistance,indexReach:indexTip.distanceTo(indexBase)/total,transferred:t>=3.10,finished:t>=8.9,cheek,zoom:f(t,.25,1.85)*(1-f(t,7.1,8.6))};pet.userData.r3FeedContact=currentReport;return currentReport;
 }
 function detach(){stage.add(pinch,seed);pinch.visible=seed.visible=false}
 return {pinch,seed,prepare,attach,pose,detach,dispose(){detach();stage.clear()},get report(){return currentReport}}
}
export function r3Diagnostics(root,pet,left,right,feeder){const r=rigOf(pet);if(!r?.candidate)return null;const c=r.candidate;root.updateMatrixWorld(true);return {avatar:pet.userData.anatomicalAvatar||null,mesh:c.body.geometry.uuid,scale:c.group.scale.x*pet.scale.x,position:pet.position.toArray(),rear:c.lastState?.rear,palm:pet.userData.r3PalmContact,palmUp:left?V(0,1,0).applyQuaternion(left.quaternion).y:null,pet:right?.visible?pet.userData.r3PetContact:null,feed:feeder?.report||null}}
