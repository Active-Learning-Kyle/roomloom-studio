import * as T from 'three'
import {cabinetPanels,doorOpen} from './cabinet-doors.js'
const mat=(color,props={})=>new T.MeshStandardMaterial({color,roughness:.48,...props})
const mesh=(g,geo,m,x,y,z,name)=>{const a=new T.Mesh(geo,m);a.position.set(x,y,z);a.name=name||'';g.add(a);return a}
const group=(g,name)=>{const a=new T.Group();a.name=name;g.add(a);return a}
export function deviceProxyModel(item){
 const g=new T.Group()
 // Ray-hit target only; no duplicate housing, collision volume or shadow.
 mesh(g,new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),0,.5,0,'device-hit')
 const effects=group(g,'cozy-device-effect');effects.visible=!!item.powered
 if(item.immersiveDevice==='tap'){
  const m=new T.MeshBasicMaterial({color:'#c8e9f2',transparent:true,opacity:.57,depthWrite:false})
  mesh(effects,new T.CylinderGeometry(.027,.019,.70,10),m,0,.44,0,'water-stream')
  for(let k=0;k<9;k++)mesh(effects,new T.SphereGeometry(.022,8,6),m,0,.79-k*.075,0,'droplet-'+k)
  const splash=mesh(effects,new T.TorusGeometry(.12,.009,6,24),new T.MeshBasicMaterial({color:'#d6f2ff',transparent:true,opacity:.30,depthWrite:false}),0,.08,0,'water-ripple');splash.rotation.x=Math.PI/2
 }else if(item.immersiveDevice==='ac'){
  const m=new T.LineBasicMaterial({color:'#cdf0ff',transparent:true,opacity:.38,depthWrite:false})
  for(let k=0;k<8;k++){
   const points=[];for(let v=0;v<=12;v++){const t=v/12;points.push(new T.Vector3((k-3.5)*.11,-.1-t*.24,.48+t*1.4))}
   const a=new T.Line(new T.BufferGeometry().setFromPoints(points),m.clone());a.name='wind-'+k;effects.add(a)
  }
 }else if(item.immersiveDevice==='exhaust'){
  // Existing grille remains untouched; a thin rotating vane layer is
  // visible only while the fan is powered.
  const rotor=group(effects,'vent-rotor');rotor.position.y=.5
  const m=mat('#747d7b',{transparent:true,opacity:.74,side:T.DoubleSide,depthWrite:false})
  for(let k=0;k<5;k++){
   const a=group(rotor,'blade');a.rotation.z=k*Math.PI*2/5
   mesh(a,new T.BoxGeometry(.16,.31,.016),m,.08,.235,0)
  }
  mesh(rotor,new T.CircleGeometry(.085,24),m,0,0,.02,'hub')
 }
 // Visual effects must never intercept furniture picking. Three raycasters
 // can intersect invisible children and use a one-unit line threshold.
 effects.traverse(o=>{o.raycast=()=>{}})
 return g
}
// Stock lid is a retained mesh, hinged along the local Z axis. Derive the
// clearance from the existing tank geometry instead of changing toilet layout.
export function installToiletLid(root){
 if(!root||root.getObjectByName('cozy-toilet-lid'))return false
 const lid=root.getObjectByName('mesh_86_3'),tank=root.getObjectByName('mesh_86_2')
 if(!lid||!tank)return false
 root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),lidToRoot=inv.clone().multiply(lid.matrixWorld),rootToLid=lidToRoot.clone().invert()
 const v=new T.Vector3(),original=new T.Box3(),geo=lid.geometry.clone(),positions=geo.attributes.position
 for(let k=0;k<positions.count;k++)original.expandByPoint(v.fromBufferAttribute(positions,k).applyMatrix4(lidToRoot))
 const tankToRoot=inv.clone().multiply(tank.matrixWorld),tankPos=tank.geometry.attributes.position
 let tankFront=Infinity
 for(let k=0;k<tankPos.count;k++){v.fromBufferAttribute(tankPos,k).applyMatrix4(tankToRoot);if(v.y>original.max.y+.04)tankFront=Math.min(tankFront,v.x)}
 if(!Number.isFinite(tankFront))return false
 // Only the stock rear edge hidden inside the tank is shortened. The
 // visible front/side contour, material and original closed location remain.
 const halfThickness=(original.max.y-original.min.y)/2,hingeX=Math.min(original.max.x,tankFront-halfThickness-.012),center=original.getCenter(new T.Vector3()),seatLift=.020
 if(hingeX<=original.min.x+.05){geo.dispose();return false}
 for(let k=0;k<positions.count;k++){v.fromBufferAttribute(positions,k).applyMatrix4(lidToRoot);if(v.x>hingeX)v.x=hingeX;v.y+=seatLift;v.applyMatrix4(rootToLid);positions.setXYZ(k,v.x,v.y,v.z)}
 positions.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();lid.geometry=geo
 const pivot=new T.Group();pivot.name='cozy-toilet-lid';pivot.position.set(hingeX,center.y+seatLift,center.z);root.add(pivot);root.updateMatrixWorld(true);pivot.attach(lid)
 pivot.userData.openAngle=-Math.PI*.48
 pivot.userData.tankFront=tankFront
 // The seat ring sits just below the lid's lowest sweep. Its rear edge
 // stays on the bowl side of the tank, independent of the housing mesh.
 const seatX=(original.min.x+hingeX)/2,seatY=original.min.y+.001,rx=(hingeX-original.min.x)/2-.007,rz=(original.max.z-original.min.z)/2-.009
 const outer=new T.Shape();outer.absellipse(0,0,rx,rz,0,Math.PI*2,false)
 const hole=new T.Path();hole.absellipse(0,0,rx*.67,rz*.66,0,Math.PI*2,true);outer.holes.push(hole)
 const seat=mesh(root,new T.ExtrudeGeometry(outer,{depth:.012,bevelEnabled:true,bevelSize:.004,bevelThickness:.003,bevelSegments:2,steps:1}),mat('#ece9df'),seatX,seatY,center.z,'cozy-toilet-seat');seat.rotation.x=-Math.PI/2
 const bowl=mesh(root,new T.CircleGeometry(1,40),mat('#a6b0ae'),seatX,seatY+.003,center.z,'cozy-toilet-inner');bowl.rotation.x=-Math.PI/2;bowl.scale.set(rx*.66,rz*.65,1)
 seat.visible=true;bowl.visible=false
 return true
}
function seatVisibility(root,visible){for(const name of ['cozy-toilet-seat','cozy-toilet-inner']){const part=root.getObjectByName(name);if(part)part.visible=name==='cozy-toilet-seat'||visible}}
export function updateDeviceState(root,i,animateLid=false){
 if(i.immersiveDevice){const effect=root.getObjectByName('cozy-device-effect');if(effect)effect.visible=!!i.powered}
 if(i.asset==='fixed-5'){
  const lid=root.getObjectByName('cozy-toilet-lid')
  if(lid){
   const target=i.lidOpen?lid.userData.openAngle:0
   if(!animateLid||lid.userData.lidTarget===undefined){lid.rotation.z=target;lid.userData.lidMotion=null;seatVisibility(root,!!i.lidOpen)}
   else if(lid.userData.lidTarget!==target){lid.userData.lidMotion={from:lid.rotation.z,to:target,start:performance.now()};seatVisibility(root,true)}
   lid.userData.lidTarget=target
  }
 }
 if(i.asset==='kitchen-fridge'){
  let light=root.getObjectByName('cozy-fridge-lamp')
  if(!light){light=new T.PointLight('#fff6dc',0,.75,1.5);light.name='cozy-fridge-lamp';light.position.set(0,1.42,-.03);root.add(light)}
  const open=cabinetPanels(i).some(p=>doorOpen(i,p.key));light.intensity=open?.52:0
 }
}
export function animateDevice(root,i,time){
 if(i.asset==='fixed-5'){
  const lid=root.getObjectByName('cozy-toilet-lid'),a=lid?.userData.lidMotion
  if(!a)return false
  const q=Math.min(1,Math.max(0,(time-a.start)/380)),e=q*q*(3-2*q);lid.rotation.z=a.from+(a.to-a.from)*e
  if(q===1){lid.rotation.z=a.to;lid.userData.lidMotion=null;seatVisibility(root,!!i.lidOpen)}
  return true
 }
 if(!i.immersiveDevice||!i.powered||!root.visible)return false
 const effect=root.getObjectByName('cozy-device-effect');if(!effect?.visible)return false
 if(i.immersiveDevice==='tap'){
  for(let k=0;k<9;k++){const o=effect.getObjectByName('droplet-'+k);if(o)o.position.y=.79-((time*.0018+k/9)%1)*.71}
  const r=effect.getObjectByName('water-ripple');if(r)r.scale.setScalar(.65+((time*.002)%1)*.55)
 }else if(i.immersiveDevice==='ac'){
  for(let k=0;k<8;k++){const o=effect.getObjectByName('wind-'+k);if(o){o.position.y=Math.sin(time*.0023+k*.55)*.045;o.material.opacity=.14+.19*(1+Math.sin(time*.0025+k*.8))/2}}
 }else if(i.immersiveDevice==='exhaust'){
  const o=effect.getObjectByName('vent-rotor');if(o)o.rotation.z=time*.016
 }
 return true
}
