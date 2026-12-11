import * as T from 'three'
import {studyHand,cupPalm,studyTips} from './hands.js'
import {anatomicalRightHand} from './anatomical-rig.js'
import {applyUnifiedPose,getUnifiedRig} from '../hamster-sculpt.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},f=(t,a,b)=>ease((t-a)/(b-a))
const setPinchAperture=(h,v,extend=0)=>h.userData.rig.aperture(v,extend),pinchTip=(h,p)=>h.userData.rig.tip(p===studyTips.pinchIndex?'index':'thumb')
export function supportedPalm(){return studyHand('palm','left',.84)}
export function interactionHand(){return studyHand('pet','right',.78)}
const point=(root,o,p=V())=>root.worldToLocal(o.localToWorld(p.clone()))
function ray(mesh,origin,dir,max=.16){const rr=new T.Raycaster(origin,dir,0,max),hits=[];T.Mesh.prototype.raycast.call(mesh,rr,hits);return hits.sort((a,b)=>a.distance-b.distance)[0]??null}
// Support is measured against the actual cupped skin, in world coordinates.
const palmFields=new WeakMap()
function palmHeightField(mesh){
 const value=mesh.morphTargetInfluences?.[0]||0;let state=palmFields.get(mesh);if(!state||Math.abs(state.value-value)>1e-7){state={value,frames:0,field:null};palmFields.set(mesh,state)}
 if(++state.frames<4||state.field)return state.field;
 const dummy=new T.Mesh(mesh.geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));if(dummy.morphTargetInfluences)dummy.morphTargetInfluences[0]=value;dummy.updateMatrixWorld(true)
 const N=25,cell=.004,extent=(N-1)*cell/2,grid=new Float32Array(N*N),down=V(0,-1,0);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const hit=ray(dummy,V(-extent+i*cell,.10,-extent+j*cell),down,.20);grid[j*N+i]=hit?hit.point.y:NaN}dummy.material.dispose();
 state.field=(x,z)=>{let X=(x+extent)/cell,Z=(z+extent)/cell,i=Math.floor(X),j=Math.floor(Z);if(i<0||j<0||i>=N-1||j>=N-1)return null;let a=grid[j*N+i],b=grid[j*N+i+1],c=grid[(j+1)*N+i],d=grid[(j+1)*N+i+1];if(![a,b,c,d].every(Number.isFinite))return null;return T.MathUtils.lerp(T.MathUtils.lerp(a,b,X-i),T.MathUtils.lerp(c,d,X-i),Z-j)};return state.field
}
export function seatHamsterOnPalm(root,pet,left){
 const r=getUnifiedRig(pet),mesh=left.getObjectByName('continuous-sculpted-palm');if(!r||!mesh)return null
 root.updateWorldMatrix(true,false);pet.updateMatrixWorld(true);left.updateMatrixWorld(true);
 const inverse=root.matrixWorld.clone().invert(),mi=mesh.matrixWorld.clone().invert(),v=V(),low=pet.position.y,up=V(0,1,0).transformDirection(root.matrixWorld),side=mesh.material.side,field=palmHeightField(mesh);
 let correction=-Infinity,samples=0;const bottom=[];
 for(let i=0;i<r.template.N;i+=3){r.body.getVertexPosition(i,v);v.applyMatrix4(r.body.matrixWorld).applyMatrix4(inverse);if(v.y<low+.0038)bottom.push(v.clone())}
 const batch=field?bottom:bottom.filter((_,i)=>i%Math.max(1,Math.floor(bottom.length/8))===0).slice(0,12);
 if(!field)mesh.material.side=T.DoubleSide;
 for(const p of batch){let h=null;if(field){let q=p.clone().applyMatrix4(root.matrixWorld).applyMatrix4(mi),y=field(q.x,q.z);if(y!==null){q.y=y;h=q.applyMatrix4(mesh.matrixWorld).applyMatrix4(inverse).y}}
  else{const o=p.clone().add(V(0,.055,0)).applyMatrix4(root.matrixWorld),hit=ray(mesh,o,up.clone().negate(),.12);if(hit)h=hit.point.clone().applyMatrix4(inverse).y}
  if(h!==null&&Number.isFinite(h)){correction=Math.max(correction,h+.00010-p.y);samples++}}
 mesh.material.side=side;if(samples&&Number.isFinite(correction)){pet.position.y+=T.MathUtils.clamp(correction,-.012,.012);pet.updateMatrixWorld(true)}return {samples,correction:Number.isFinite(correction)?correction:null}
}
export async function createAnatomicalFeeder(){
 const stage=new T.Group(),pinch=await anatomicalRightHand(),seed=new T.Mesh(new T.SphereGeometry(.0035,20,12),new T.MeshStandardMaterial({color:'#a77943',roughness:.8}));stage.add(pinch,seed);const heading=Math.PI*.34,contactAnchor=V(.4,3.75,3.28);
 const worldLocal=(o,p)=>{stage.updateMatrixWorld(true);return stage.worldToLocal(o.localToWorld(V(...p)))};
const foods={
 small:{label:'小瓜子',dimensions:[.0044,.00115,.0020],color:'#695a42',shape:'kernel'},
 medium:{label:'細長零食',dimensions:[.0080,.00215,.0028],color:'#bd9654',shape:'grain'},
 large:{label:'較大的脆片',dimensions:[.0063,.00335,.0039],color:'#d29b57',shape:'wafer'}
}
function snackGeometry(kind){
 let q=foods[kind],g=new T.SphereGeometry(1,32,24),p=g.attributes.position,colors=[];
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i),c=new T.Color(q.color),X=x,Y=y,Z=z;
  if(q.shape==='kernel'){Z*=.76+.24*(1-x)*.5;Y*=.90+.1*(1-x*x);c.multiplyScalar(.94+.12*Math.sin(z*26+x*7));if(Math.abs(z-.24*Math.sin(x*3))<.10)c.lerp(new T.Color('#c8b68b'),.70)}
  else if(q.shape==='grain'){const r=1+.045*Math.sin(x*14+z*9)*Math.cos(y*17);X*=r;Y*=r;Z*=r;c.multiplyScalar(.93+.13*Math.sin(x*23+z*17+y*11))}
  else {const norm=(a)=>Math.sign(a)*Math.pow(Math.abs(a),.70);X=norm(x);Y=norm(y);Z=norm(z);const r=1+.035*Math.sin(x*22+z*17);X*=r;Z*=r;c.multiplyScalar(.89+.24*(.5+.5*Math.sin(x*21+z*31)*Math.cos(y*17)))}
  p.setXYZ(i,X+.63,Y,Z);colors.push(c.r,c.g,c.b)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();g.computeBoundingBox();return g
}
const snackAxis=V(0,1,0),auditMat=new T.MeshBasicMaterial({side:T.FrontSide}),auditFood=new T.Mesh(new T.SphereGeometry(1),auditMat)
let variant='medium',seedBase=V(...foods[variant].dimensions),grip,gripTable=[],solved={},wristPose=[1.0584073464102086,.33840734641020864,-Math.PI]
seed.material.color.set('#ffffff');seed.material.vertexColors=true;seed.material.roughness=.87
function measuredRay(mesh,origin,dir,max=.1){const rr=new T.Raycaster(origin,dir,0,max),hits=[];if(mesh.isSkinnedMesh){mesh.computeBoundingSphere();T.SkinnedMesh.prototype.raycast.call(mesh,rr,hits)}else T.Mesh.prototype.raycast.call(mesh,rr,hits);return hits.sort((a,b)=>a.distance-b.distance)[0]??null}
function radialFood(shape,orientation,dir){
 auditFood.geometry=seed.geometry;auditFood.scale.copy(shape);auditFood.quaternion.copy(orientation);auditFood.updateMatrixWorld(true);
 const hit=measuredRay(auditFood,dir.clone().multiplyScalar(.05),dir.clone().negate(),.1);
 return hit?hit.point.dot(dir):1/Math.hypot(dir.x/shape.x,dir.y/shape.y,dir.z/shape.z)
}
function apertureAt(v,extend=0){
 setPinchAperture(pinch,v,extend);stage.updateMatrixWorld(true);
 const i=pinch.localToWorld(pinchTip(pinch,studyTips.pinchIndex)),th=pinch.localToWorld(pinchTip(pinch,studyTips.pinchThumb)),center=i.clone().lerp(th,.5),axis=th.clone().sub(i).normalize(),mesh=pinch.getObjectByName('continuous-sculpted-palm');
 // Measure the two actual opposing skin surfaces along their pad-center
 // line. The midpoint need not be outside both pads (thumb is thicker).
 const material=mesh.material,oldSide=material.side;material.side=T.DoubleSide;
 const ri=measuredRay(mesh,i,axis)?.distance,rt=measuredRay(mesh,th,axis.clone().negate())?.distance;
 material.side=oldSide;const half=i.distanceTo(th)*.5;
 const di=ri!=null?half-ri:null,dt=rt!=null?half-rt:null;

 return {i,th,center,axis,di,dt,gap:di!=null&&dt!=null?di+dt:-1,v,extend}
}
function foodOrientation(axis){
 const f=V(-Math.sin(heading-.24),0,-Math.cos(heading-.24)),x=f.addScaledVector(axis,-f.dot(axis)).normalize(),z=x.clone().cross(axis).normalize(),y=z.clone().cross(x).normalize();
 return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
}
function foodExtent(shape,orientation,dir){let max=-Infinity,attr=seed.geometry.attributes.position,p=V(0,0,0);for(let i=0;i<attr.count;i++){p.fromBufferAttribute(attr,i).multiply(shape).applyQuaternion(orientation);max=Math.max(max,p.dot(dir))}return max}
function makeGrip(q,upper,lower){
 if(q.di==null||q.dt==null)throw Error('No physical pad contact');
 const c=q.center.clone().addScaledVector(q.axis,lower-q.di),local=pinch.worldToLocal(c),axisLocal=q.axis.clone().transformDirection(pinch.matrixWorld.clone().invert()),
  align=foodOrientation(q.axis),width=upper+lower;
 return {v:q.v,extend:q.extend,center:local,orient:align,axisLocal,measured:q.gap,width,lower,upper,indexPad:q.di,thumbPad:q.dt,gapError:Math.abs(q.gap-width)}
}
function solveGrip(extend=0){
 pinch.rotation.set(...wristPose,'YXZ');pinch.position.set(0,0,0);stage.updateMatrixWorld(true);
 const upper=radialFood(seedBase,new T.Quaternion(),snackAxis),lower=radialFood(seedBase,new T.Quaternion(),snackAxis.clone().negate()),width=upper+lower;
 let lo=-1.30,hi=1.32,best=apertureAt(0,extend);
 for(let k=0;k<22;k++){let mid=(lo+hi)/2,q=apertureAt(mid,extend);if(q.di!=null&&q.dt!=null&&(best.di==null||best.dt==null||Math.abs(q.gap-width)<Math.abs(best.gap-width)))best=q;if(q.gap<width)lo=mid;else hi=mid}
 if(best.di==null||best.dt==null||Math.abs(best.gap-width)>.0001){
  let prev=null,bracket=null;for(let k=0;k<=60;k++){let q=apertureAt(-1.30+k*2.62/60,extend);if(q.di==null||q.dt==null)continue;if(best.di==null||best.dt==null||Math.abs(q.gap-width)<Math.abs(best.gap-width))best=q;if(prev&&(prev.gap-width)*(q.gap-width)<=0){bracket=[prev,q];break}prev=q}
  if(bracket){let [a,b]=bracket;for(let k=0;k<23;k++){let q=apertureAt((a.v+b.v)/2,extend);if(q.di==null||q.dt==null){a=q;continue}if(Math.abs(q.gap-width)<Math.abs(best.gap-width))best=q;if((a.gap-width)*(q.gap-width)<=0)b=q;else a=q}}
 }
 if(best.di==null||best.dt==null||Math.abs(best.gap-width)>.00015)throw Error('Grip outside anatomical range '+variant+' e='+extend+' target='+width+' actual='+best.gap);

 best=apertureAt(best.v,extend);return makeGrip(best,upper,lower)
}
// Pre-solve a small continuous parameter table from actual mesh contacts.
// At runtime refine the interpolated angle from the live skinned surface.
function liveGrip(extend){
 if(extend<1e-8){setPinchAperture(pinch,gripTable[0].v,0);return gripTable[0]}
 if(extend>1-1e-8){let end=gripTable.at(-1);setPinchAperture(pinch,end.v,1);return end}
 const pos=extend*(gripTable.length-1),i=Math.floor(pos),a=gripTable[i],b=gripTable[i+1],width=a.width;
 let v=T.MathUtils.lerp(a.v,b.v,pos-i),q=apertureAt(v,extend);
 if(q.di==null||q.dt==null||Math.abs(q.gap-width)>.000035){
  for(let k=0;k<4;k++){let q2=apertureAt(Math.min(1.319,v+.012),extend),slope=(q2.gap-q.gap)/(q2.v-v||.012);if(q.di==null||q.dt==null||!Number.isFinite(slope)||Math.abs(slope)<.0003)break;v=Math.max(-1.30,Math.min(1.32,v+(width-q.gap)/slope));q=apertureAt(v,extend);if(Math.abs(q.gap-width)<.000012)break}
 }
 if(q.di==null||q.dt==null||Math.abs(q.gap-width)>.00012)return solveGrip(extend);
 return makeGrip(q,a.upper,a.lower)
}
function setFood(n){
 // A physically safe contact point on the reaching paw, adjusted to the
 // actual small/medium/large snack. The approved medium wrist is unchanged.
 const presets={small:{wrist:[.5184073464102086,.33840734641020864,-2.7815926535897932],paw:[.70,3.8]},medium:{wrist:[1.0584073464102086,.33840734641020864,-Math.PI],paw:[.4,3.75]},large:{wrist:[1.0584073464102086,.51840734641020864,-Math.PI],paw:[.55,3.6]}}
 const preset=presets[n];wristPose=preset.wrist;contactAnchor.set(...preset.paw,3.28);
 variant=n;seed.geometry=snackGeometry(n);seedBase=V(...foods[n].dimensions);seed.scale.copy(seedBase);
 grip=solveGrip(1);const orientation={chosen:wristPose,mode:'approved-side-on'};gripTable=Array.from({length:13},(_,i)=>solveGrip(i/12));grip=gripTable[0];
 solved[n]={width:grip.width,initial:gripTable[0].v,extended:gripTable.at(-1).v,maxGapError:Math.max(...gripTable.map(g=>g.gapError)),wrist:orientation,table:gripTable.map(g=>({v:g.v,extend:g.extend,gap:g.measured,error:g.gapError}))};
 return solved[n]
}
const toolAxis=()=>pinch.localToWorld(pinchTip(pinch,studyTips.pinchThumb)).sub(pinch.localToWorld(pinchTip(pinch,studyTips.pinchIndex))).normalize()
const attachSeed=()=>{seed.position.copy(worldLocal(pinch,grip.center.toArray()));seed.quaternion.copy(grip.orient)}

 const cache=new Map()
 function prepare(style){
  const n=style==='seed'?'small':style==='cookie'?'large':'medium';
  stage.add(pinch,seed);pinch.position.set(0,0,0);let previous=cache.get(n);
  if(!previous){setFood(n);previous={variant:n,geometry:seed.geometry,base:seedBase.clone(),table:gripTable,wrist:[...wristPose],anchor:contactAnchor.clone(),report:solved[n]};cache.set(n,previous)}
  else {variant=n;seed.geometry=previous.geometry;seedBase.copy(previous.base);gripTable=previous.table;wristPose=previous.wrist;contactAnchor.copy(previous.anchor)}
  pinch.visible=false;seed.visible=false;return previous.report
 }
 function attach(root){root.add(pinch,seed);return {hand:pinch,treat:seed}}
 function interp(extension){
  const q=clamp(extension)*(gripTable.length-1),i=Math.min(gripTable.length-2,Math.floor(q)),u=q-i,a=gripTable[i],b=gripTable[i+1];return {v:T.MathUtils.lerp(a.v,b.v,u),center:a.center.clone().lerp(b.center,u),orient:a.orient.clone().slerp(b.orient,u)}
 }
 function pose(root,pet,left,t){
  const lift=f(t,.65,1.55),rear=lift*(1-f(t,7.1,8.15)),reach=f(t,2.25,3.0),hold=reach*(1-f(t,6.8,7.2)),take=reach*(1-f(t,3.25,3.95)),extendPaw=take*(variant==='small'?1:variant==='large'?.70:.30),w=hold*(.70+.15*Math.sin(t*13)),nib=.65+.24*Math.sin(t*14);
  pet.rotation.set(0,heading-.24*lift,0);pet.position.copy(point(root,left,V(.003,.010,.014)));
  const cheek=.43+.57*f(t,3.75,6.75);applyUnifiedPose(pet,{rear,clock:t,cheek,gait:0,washL:w*(1-extendPaw*.75),washR:w*.96*(1-extendPaw*.75),nibbleL:hold*nib*.30*(1-extendPaw),nibbleR:hold*nib*.28*(1-extendPaw),reachL:extendPaw,reachR:extendPaw*.96,eating:false,behavior:'hand-feed'});
  seatHamsterOnPalm(root,pet,left);root.updateWorldMatrix(true,false);pet.updateMatrixWorld(true);const r=getUnifiedRig(pet),m=r.model,nose=r.face.nose,faceDir=V(Math.sin(pet.rotation.y),0,Math.cos(pet.rotation.y)),snout=point(root,m,nose.position.clone().add(V(0,-.36,.18)));
  const extension=f(t,2.05,2.82),g=interp(extension),open=f(t,3.05,3.38);pinch.rotation.set(...wristPose,'YXZ');setPinchAperture(pinch,T.MathUtils.lerp(g.v,Math.min(1.45,Math.max(1.18,g.v+.63)),open),extension);
  const orient=g.orient,anchor=rear>.72?point(root,m,contactAnchor):snout;
  function surfaceContact(anchor,shape,orientation){
   const direction=faceDir.clone().transformDirection(root.matrixWorld),origin=root.localToWorld(anchor.clone().addScaledVector(faceDir,.030)),hit=ray(r.body,origin,direction.negate(),.085),radial=foodExtent(shape,orientation,faceDir.clone().negate());return (hit?root.worldToLocal(hit.point.clone()):anchor.clone()).addScaledVector(faceDir,radial)
  }
  const clearance=.001*(rear>.72?f(t,2.25,2.8)*(1-f(t,2.85,3.05)):0),grasp=surfaceContact(anchor,seedBase,orient).addScaledVector(faceDir,clearance),away=V(.143,.034,.016),withdraw=V(.145,.048,.025),extra=variant==='small'?.013*f(t,3.05,3.26):0,target=grasp.clone().addScaledVector(away,1-f(t,.35,2.85)).addScaledVector(faceDir,extra).addScaledVector(withdraw,f(t,3.38,4.10));
  pinch.position.set(0,0,0);pinch.updateMatrixWorld(true);const gripOffset=point(root,pinch,g.center);pinch.position.copy(target.clone().sub(gripOffset));pinch.updateMatrixWorld(true);
  pinch.visible=t>=.35&&t<4.10;seed.visible=t>=.35&&t<6.84;
  if(t<3.05){seed.position.copy(point(root,pinch,g.center));seed.scale.copy(seedBase);seed.quaternion.copy(orient)}
  else{const remaining=1-f(t,3.6,6.8),bites=Math.floor(Math.max(0,t-3.48)/.62);seed.scale.copy(seedBase).multiplyScalar(Math.min(Math.max(.12,1-bites*.18),Math.max(.11,remaining+.18)));seed.quaternion.copy(orient).slerp(new T.Quaternion(),f(t,3.38,3.9));const eatAnchor=anchor.clone().lerp(point(root,m,V(0,4.10+.10*Math.sin((t-3.5)*13),3.03)),f(t,3.38,3.90));seed.position.copy(surfaceContact(eatAnchor,seed.scale,seed.quaternion)).addScaledVector(faceDir,clearance*(1-f(t,3.38,3.95)))}
  return {transferred:t>=3.05,finished:t>=8.9,zoom:f(t,.25,1.85)*(1-f(t,7.1,8.6)),gap:Math.abs(gripTable[0].gapError),gripTargetError:point(root,pinch,g.center).distanceTo(target),cheek};
 }
 function detach(){stage.add(pinch,seed);pinch.visible=seed.visible=false}
 function dispose(){detach();for(const g of new Set([seed.geometry,...[...cache.values()].map(e=>e.geometry)]))g?.dispose();seed.material.dispose();pinch.traverse(o=>{if(o.isMesh){o.geometry?.dispose();o.material?.dispose?.()}});stage.clear()}
 return {pinch,seed,prepare,attach,pose,detach,dispose}
}
export function petHamsterGently(root,pet,right,t){
 const r=getUnifiedRig(pet);if(!r)return;root.updateMatrixWorld(true);
 // Right index runs along the upper back: actual surface target from above.
 const target=pet.position.clone().add(V(.005,.028,-.003-.012*Math.sin(t*Math.PI/2.5))),up=V(0,1,0).transformDirection(root.matrixWorld),origin=root.localToWorld(target.clone().add(V(0,.05,0))),hit=ray(r.body,origin,up.clone().negate(),.10);
 if(hit)target.copy(root.worldToLocal(hit.point.clone())).y+=.0015;
 const env=f(t,0,.55)*(1-f(t,1.85,2.5));target.y+=.065*(1-env);const z=V(.86,.26,.43).normalize(),y=V(0,-1,0).addScaledVector(z,z.y).normalize(),x=y.clone().cross(z).normalize();right.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));right.position.set(0,0,0);root.updateMatrixWorld(true);const tipOffset=point(root,right,V(...studyTips.petIndex));right.position.copy(target.clone().sub(tipOffset));right.visible=true;
}
