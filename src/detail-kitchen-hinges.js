// Private reference corrections. The two perpendicular corner leaves open
// toward the same aisle; limiting their travel keeps their swept volumes apart.
export const SINK_DOOR_KEYS=['hinge-neg-fixed-0-left','hinge-pos-fixed-0-right']
export const SINK_BAY={x0:2.036,x1:2.058,z0:5.420,z1:5.9728,mid:5.6964,gap:.006,y0:.079,y1:.783}
// Photo-relative estimate (not a surveyed measurement). Preserve the room,
 // counter, fan footprint and heights. Move the left jamb toward the exposed
 // double-door bay and use two equal window leaves.
export const KITCHEN_WINDOW={oldZ0:5.61,oldZ1:6.26,z0:5.37,z1:6.24,mid:5.805,y0:.96,y1:2.18,railY:1.79}
export function kitchenWindowZ(z){
 const {oldZ0:a,oldZ1:b,z0:A,z1:B}=KITCHEN_WINDOW
 if(z<=4.83||z>=6.63)return z
 if(z<a)return 4.83+(z-4.83)*(A-4.83)/(a-4.83)
 if(z<b)return A+(z-a)*(B-A)/(b-a)
 return B+(z-b)*(6.63-B)/(6.63-b)
}
export const sinkLeafBounds=key=>key===SINK_DOOR_KEYS[0]?[SINK_BAY.x0,SINK_BAY.z0,SINK_BAY.x1,SINK_BAY.mid-SINK_BAY.gap/2]:[SINK_BAY.x0,SINK_BAY.mid+SINK_BAY.gap/2,SINK_BAY.x1,SINK_BAY.z1]
export const DETAIL_KITCHEN_HINGES = Object.freeze({
 'hinge-neg-fixed-9-6': {asset:'fixed-9',x:'max',z:'max',degrees:38},
 'hinge-neg-kitchen-fan-cabinet-1': {asset:'kitchen-fan-cabinet',x:'min',z:'min',degrees:-38},
 'hinge-pos-fixed-11-0': {asset:'fixed-11',x:'max',z:'min',degrees:-78},
 [SINK_DOOR_KEYS[0]]:{asset:'fixed-0',x:'min',z:'min',degrees:-84},
 [SINK_DOOR_KEYS[1]]:{asset:'fixed-0',x:'min',z:'max',degrees:84}
})
export const isCorrectedKitchenHinge=key=>Object.hasOwn(DETAIL_KITCHEN_HINGES,key)
export const detailKitchenHingeYaw=(key,open)=>open?DETAIL_KITCHEN_HINGES[key].degrees*Math.PI/180:0
// Convex top-down rectangular leaf envelope, including its full thickness.
export function leafSweepRect(bounds,pivot,yaw){
 const [x0,z0,x1,z1]=bounds,[px,pz]=pivot,c=Math.cos(yaw),s=Math.sin(yaw)
 return [[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(([x,z])=>[px+(x-px)*c+(z-pz)*s,pz-(x-px)*s+(z-pz)*c])
}
export function leafClearance(a,b){
 let gap=-Infinity
 for(const p of [a,b])for(let k=0;k<4;k++){
  const q=p[k],r=p[(k+1)%4],dx=r[0]-q[0],dz=r[1]-q[1],d=Math.hypot(dx,dz)
  const project=u=>u.map(v=>(-dz*v[0]+dx*v[1])/d)
  const A=project(a),B=project(b)
  gap=Math.max(gap,Math.min(...A)-Math.max(...B),Math.min(...B)-Math.max(...A))
 }
 return gap
}

// The bay is fixed. Sweep the real door thickness through every intermediate
// pose against the other kitchen objects' actual solid parts, not their
// decorative bounding box, and ignore the thin floor mat.
export function sinkDoorBlocked(doc,item,key){
 if(!SINK_DOOR_KEYS.includes(key)||item?.asset!=='fixed-0')return ''
 const open=!!(item.doorStates?.[key]??item.open),b=sinkLeafBounds(key)
 const pivot=[b[0],key===SINK_DOOR_KEYS[0]?b[1]:b[3]],yaw=detailKitchenHingeYaw(key,true)
 const obstacle=[]
 for(const o of doc.items){
  if(o.id===item.id||o.room!==item.room||o.stored||o.curtain||o.type==='rug')continue
  const [w,d,h]=o.size,a=(o.angle||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
  for(const [x,z,cy,sw,sd,sh] of o.solids||[[0,0,.5,1,1,1]]){
   const lo=o.y+(cy-sh/2)*h,hi=lo+sh*h
   if(Math.min(hi,SINK_BAY.y1)-Math.max(lo,SINK_BAY.y0)<=.002)continue
   const center=[o.x+x*w*c+z*d*s,o.z-x*w*s+z*d*c],poly=leafSweepRect([center[0]-sw*w/2,center[1]-sd*d/2,center[0]+sw*w/2,center[1]+sd*d/2],center,a)
   obstacle.push({name:o.name,poly})
  }
 }
 const other=SINK_DOOR_KEYS.find(k=>k!==key),ob=sinkLeafBounds(other),oyaw=detailKitchenHingeYaw(other,!!(item.doorStates?.[other]??item.open))
 obstacle.push({name:'另一扇柜门',poly:leafSweepRect(ob,[ob[0],other===SINK_DOOR_KEYS[0]?ob[1]:ob[3]],oyaw)})
 for(let k=1;k<=84;k++){
  const f=open?1-k/84:k/84,poly=leafSweepRect(b,pivot,yaw*f)
  for(const o of obstacle)if(leafClearance(poly,o.poly)<-.002)return '门扇碰到'+o.name
 }
 return ''
}
