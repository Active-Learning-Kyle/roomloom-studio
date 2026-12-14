import * as T from 'three'
import {studioShadowTexture} from '../hamster-studio.js'
import {LIFT} from './underground.js'
const tex=studioShadowTexture(),geoCache=new WeakMap(),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export function updateDetailedSleepShadow(pet,agent,world){
 let shadow=geoCache.get(pet);const sleeping=agent?.behavior==='sleep'&&agent.phase==='perform'&&!agent.walking&&(world?.height?agent.detailedNode==='floor':pet.position.y>=.031&&pet.position.y<=.039);
 if(!sleeping){if(shadow){shadow.visible=false;shadow.scale.setScalar(0);}return}
 if(!shadow){const geometry=new T.PlaneGeometry(1,1,6,6),material=new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.87,side:T.DoubleSide,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1});shadow=new T.Mesh(geometry,material);shadow.name='soft contact occlusion on bedding';shadow.raycast=()=>{};shadow.renderOrder=1;pet.add(shadow);geoCache.set(pet,shadow)}
 if(world?.height&&pet.userData.sleepStamp){
  const a=pet.userData.sleepStamp,h=agent.heading||0
  let floor=-Infinity
  for(const [i,j] of [[0,0],[.45,0],[-.45,0],[0,.53],[0,-.53]]){
   const u=i*a.rx,v=j*a.rz
   const level=world.height(agent.x+u*Math.cos(h)+v*Math.sin(h),agent.z-u*Math.sin(h)+v*Math.cos(h))+LIFT
   if(Number.isFinite(level)&&Math.abs(level-pet.position.y)<.004)floor=Math.max(floor,level)
  }
  if(Number.isFinite(floor))pet.position.y+=(floor+.00022-pet.position.y)*a.k
 }
 const age=pet.scale.x||.58,yaw=agent.heading||0,co=Math.cos(yaw),si=Math.sin(yaw),a=shadow.geometry.attributes.position,uv=shadow.geometry.attributes.uv,w=pet.userData.sleepStamp?.rx*3.64/age||.057,d=pet.userData.sleepStamp?.rz*3.5/age||.076;
 shadow.layers.enableAll();shadow.position.set(0,0,0);shadow.scale.setScalar(1);shadow.visible=true;
 for(let i=0;i<a.count;i++){const x=(uv.getX(i)-.5)*w,z=(uv.getY(i)-.5)*d,wx=agent.x+(x*co+z*si)*age,wz=agent.z+(-x*si+z*co)*age,wy=world?.height?world.height(wx,wz)+LIFT+.00055:.03553;a.setXYZ(i,x,(wy-pet.position.y)/age,z)}
 a.needsUpdate=true;shadow.geometry.computeBoundingSphere()
}
