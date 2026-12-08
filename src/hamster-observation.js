// Pure scene-camera helpers. The observation mode never changes the layout.
import * as T from 'three'
const V=(...a)=>new T.Vector3(...a)
export function habitatViewRadius(size,aspect,fov=46){
 const tan=Math.tan(fov*Math.PI/360),a=Math.max(.32,aspect||1)
 return Math.max(size.x/(2*tan*a),size.y/(2*tan))*1.25+size.z*.55+.04
}
export function observationApproach(root,room,eye,opaque=[]){
 const b=new T.Box3().setFromObject(root),center=b.getCenter(V()),size=b.getSize(V()),q=root.getWorldQuaternion(new T.Quaternion())
 const axis=V(0,0,1).applyQuaternion(q);axis.y=0;axis.normalize();const right=V(1,0,0).applyQuaternion(q);right.y=0;right.normalize()
 const points=[eye.clone()],blocked=opaque.map(o=>new T.Box3().setFromObject(o)).filter(x=>!x.isEmpty()).map(x=>x.expandByScalar(.026))
 const safe=p=>p.x>=room.bounds[0]+.065&&p.x<=room.bounds[2]-.065&&p.z>=room.bounds[1]+.065&&p.z<=room.bounds[3]-.065&&p.y>.12&&p.y<room.height-.08&&!blocked.some(b=>b.containsPoint(p))
 const probe=V();const segment=(a,b)=>{for(let i=1;i<=17;i++)if(!safe(probe.copy(a).lerp(b,i/17)))return false;return true}
 const candidates=[]
 for(const sign of [1,-1])for(const side of [.42,.70,.95,0])for(const distance of [.33,.46,.60,.77]){
  const low=center.clone().addScaledVector(axis,size.z*.5+distance*.55).addScaledVector(right,sign*side*size.x);low.y=b.min.y+Math.max(.18,size.y*.68)
  const high=low.clone();high.y=eye.y
  if(safe(low)&&safe(high)&&segment(eye,high)&&segment(high,low))candidates.push({low,high,score:low.distanceTo(center)+eye.distanceTo(high)*.35})
 }
 candidates.sort((a,b)=>a.score-b.score)
 if(candidates.length){points.push(candidates[0].high,candidates[0].low)}
 // A crowded custom plan still works: keep the valid original station and
 // look down, then isolate the same actual cage; never fly through an obstacle.
 if(points.length===1)points.push(eye.clone())
 return {points,center,box:b,size,front:axis,right}
}
export function approachPoint(points,t){if(points.length<3)return points[0].clone().lerp(points.at(-1),t);const k=Math.max(0,Math.min(1,t));return k<.48?points[0].clone().lerp(points[1],k/.48):points[1].clone().lerp(points[2],(k-.48)/.52)}
