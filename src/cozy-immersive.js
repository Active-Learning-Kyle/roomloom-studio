import {isLamp} from './layout.js'
import {cabinetPanels,cabinetAction,doorOpen} from './cabinet-doors.js'
const sq=x=>x*x
const rotate=(x,z,deg)=>{const t=(deg||0)*Math.PI/180;return [x*Math.cos(t)+z*Math.sin(t),-x*Math.sin(t)+z*Math.cos(t)]}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
// Centers were read from the current geometry, not claimed as new surveys.
// Virtual device proxies are non-solid and do not duplicate the original mesh.
export const DEVICE_SPECS=[
 ['cozy-ac-living','living','空调','ac',[2.4945,1.719,2.894],[.537,.24,.432],180],
 ['cozy-ac-bed','bed','空调','ac',[1.2665,1.619,-3.45],[.537,.24,.432],0],
 ['cozy-ac-closet','closet','空调','ac',[2.6965,1.638,-3.45],[.537,.24,.432],0],
 ['cozy-kitchen-tap','kitchen','厨房水龙头','tap',[2.354,.735,6.010],[.20,.13,.42],0],
 ['cozy-bath-tap','bath','洗手盆水龙头','tap',[1.500,.755,3.230],[.16,.18,.22],0],
 ['cozy-exhaust','kitchen','排气扇','exhaust',[2.433,1.819,5.95],[.315,.075,.316],270]
]
export function addImmersiveFixtures(doc){
 if(doc.kind!=='sample')return doc
 for(const [id,room,name,device,p,size,angle] of DEVICE_SPECS){
  if(doc.items.some(i=>i.id===id)||!doc.rooms.some(r=>r.id===room))continue
  doc.items.push({id,asset:id,name,type:'fixture',room,immersiveDevice:device,x:p[0],y:p[1],z:p[2],size:[...size],angle,mount:'wall',fixed:true,solids:[[0,0,0,0,0,0]],stored:false,powered:false})
 }
 // Photo-relative improvement only: keep the surveyed shower-side edge
 // unchanged; widen the estimated bidet-seat/toilet envelope by 7.7 cm.
 const toilet=doc.items.find(i=>i.id==='fixed-5'&&i.fixed)
 if(toilet&&Math.abs(toilet.size[1]-.393)<.001&&Math.abs(toilet.z-4.2865)<.005){
  toilet.z+=(.47-toilet.size[1])/2;toilet.size[1]=.47
 }
 return doc
}
export function deviceInteraction(i){
 if(i?.immersiveDevice==='ac')return {key:'powered',label:i.powered?'关闭空调':'打开空调'}
 if(i?.immersiveDevice==='tap')return {key:'powered',label:i.powered?'关闭水龙头':'打开水龙头'}
 if(i?.immersiveDevice==='exhaust')return {key:'powered',label:i.powered?'关闭排气扇':'打开排气扇'}
 if(i?.asset==='fixed-5')return {key:'lidOpen',label:i.lidOpen?'关上马桶盖':'打开马桶盖'}
 return null
}
export function comfortActions(i){
 if(!i||i.hidden||i.stored)return []
 if(i.type==='bed')return [{key:'lie',label:'躺下'}]
 if(i.type==='sofa')return [{key:'sit',label:'坐下'},{key:'lie',label:'躺下'}]
 if(i.asset==='fixed-5')return [{key:'sit',label:'坐下'},deviceInteraction(i)]
 if((i.type==='seat'&&i.id!=='bath-stool')||i.type==='bench')return [{key:'sit',label:'坐下'}]
 return []
}
export function availableNearActions(i){
 if(i?.asset==='living-hamster-cage'&&!i.hidden&&!i.stored)return [{key:'observe-hamster',label:'觀察倉鼠'}]
 const comfort=comfortActions(i);if(comfort.length)return comfort
 const device=deviceInteraction(i);if(device)return [device]
 if(i?.asset==='kitchen-fridge')return cabinetPanels(i).map(p=>({key:'doorStates',panel:p.key,label:cabinetAction(i,p.key)}))
 if(isLamp(i)||['living-tv-screen','living-monitor','closet-monitor'].includes(i?.asset)){
  if(isLamp(i))return [{key:'on',label:i.on?'关灯':'开灯'}]
  return [{key:'powered',label:i.powered?(i.asset==='living-tv-screen'?'关闭电视':'关闭显示器'):(i.asset==='living-tv-screen'?'打开电视':'打开显示器')}]
 }
 return []
}
const forwardMap={'living-sofa':[0,-1],'closet-seat':[0,1],'closet-chair':[1,0],'living-stool':[1,0],'bed-vanity-chair':[-1,0],'fixed-5':[-1,0],'living-bench':[1,0]}
export function comfortPose(i,action,room){
 if(!comfortActions(i).some(a=>a.key===action))return null
 const [w,d,h]=i.size,a=i.angle||0
 let localForward=forwardMap[i.asset]||[0,1],offset=[0,0],height,pitch=-.08
 if(action==='lie'){
  if(i.type==='bed'){
   // Mattress surface, head near the window-side headboard, feet toward door.
   offset=[0,-d*.33];localForward=[0,1];height=i.y+h*.62+.19;pitch=.25
  }else{
   // The user lies along the long sofa axis instead of across its depth.
   if(w>=d){offset=[-w*.32,0];localForward=[1,0]}
   else{offset=[0,-d*.32];localForward=[0,1]}
   height=i.y+h*.47+.18;pitch=.23
  }
 }else{
  if(i.asset==='fixed-5'){offset=[-w*.12,0];height=i.y+h*.54+.69}
  else if(i.type==='sofa'){offset=[localForward[0]*w*.10,localForward[1]*d*.10];height=i.y+h*.47+.69}
  else {height=i.y+(i.asset==='closet-chair'?h*.42:i.asset==='bed-vanity-chair'?h*.61:h*.92)+.69;offset=[0,0]}
 }
 const [x,z]=rotate(offset[0],offset[1],a),[fx,fz]=rotate(localForward[0],localForward[1],a)
 const p=[i.x+x,height,i.z+z],yaw=Math.atan2(fx,-fz)
 const bounds=room?.bounds||[-100,-100,100,100]
 const distance=Math.abs(localForward[0])*w/2+Math.abs(localForward[1])*d/2+.30
 const stand=[clamp(i.x+fx*distance,bounds[0]+.08,bounds[2]-.08),Math.min(1.58,(room?.height||2.6)-.12),clamp(i.z+fz*distance,bounds[1]+.08,bounds[3]-.08)]
 return {position:p,yaw,pitch,stand,itemId:i.id,action}
}
export function proximityTarget(items,room,eye,yaw,previous,pitch=0){
 if(!room)return null
 const list=[]
 for(const i of items){
  if(i.room!==room||i.stored||i.hidden)continue
  const actions=availableNearActions(i);if(!actions.length)continue
  const [dx,dz]=rotate(eye[0]-i.x,eye[2]-i.z,-(i.angle||0))
  const distance=Math.hypot(Math.max(0,Math.abs(dx)-i.size[0]/2),Math.max(0,Math.abs(dz)-i.size[1]/2))
  const cage=i.asset==='living-hamster-cage',max=cage?.98:comfortActions(i).length?.72:i.immersiveDevice==='ac'?1.05:.92
  if(distance>max+(previous?.id===i.id? .12:0))continue
  const vx=i.x-eye[0],vy=i.y+i.size[2]*.55-eye[1],vz=i.z-eye[2],length=Math.hypot(vx,vy,vz)
  const facing=length>.05?(vx*Math.sin(yaw)*Math.cos(pitch)+vy*Math.sin(pitch)-vz*Math.cos(yaw)*Math.cos(pitch))/length:1
  const vertical=Math.max(0,i.y-eye[1],eye[1]-(i.y+i.size[2]))
  const horizontalFacing=(vx*Math.sin(yaw)-vz*Math.cos(yaw))/Math.max(.01,Math.hypot(vx,vz))
  const cageFocus=cage&&(distance<.32||distance<.78&&horizontalFacing>.22)?.52:0
  const score=distance*.75+(1-facing)*.62+vertical*.06-(previous?.id===i.id?0.08:0)-cageFocus
  list.push({id:i.id,name:i.name,actions,distance,score})
 }
 return list.sort((a,b)=>a.score-b.score)[0]||null
}
