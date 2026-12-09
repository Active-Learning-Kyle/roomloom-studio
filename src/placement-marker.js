// RingGeometry lies in local XY, so its +Z normal follows the exact
// placement plane. Offset towards the visible side to avoid z-fighting.
import * as T from 'three'
export const PLACEMENT_RING_OFFSET=.006
const Z=new T.Vector3(0,0,1)
export function placementHitNormal(hit,rayDirection){
 if(!hit?.face?.normal||!hit.object?.matrixWorld)return null
 const n=hit.face.normal.clone().applyNormalMatrix(new T.Matrix3().getNormalMatrix(hit.object.matrixWorld))
 if(!Number.isFinite(n.lengthSq())||n.lengthSq()<1e-10)return null
 if(rayDirection&&n.dot(rayDirection)>0)n.negate()
 return n.normalize()
}
export function placementRingNormal(mount,hitNormal=null){
 if(mount==='wall'&&hitNormal)return hitNormal.clone().normalize()
 if(mount==='ceiling')return new T.Vector3(0,-1,0)
 return new T.Vector3(0,1,0) // floor, fallback floor and declared tabletop/shelf plane
}
export function alignPlacementMarker(marker,placement){
 const n=new T.Vector3().fromArray(placement.normal).normalize()
 const {x,y,z}=placement.point
 marker.position.set(x,y,z).addScaledVector(n,PLACEMENT_RING_OFFSET)
 marker.quaternion.setFromUnitVectors(Z,n)
 return marker
}
