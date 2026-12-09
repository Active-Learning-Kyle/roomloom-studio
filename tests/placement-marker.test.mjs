import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {placementHitNormal,placementRingNormal,alignPlacementMarker,PLACEMENT_RING_OFFSET} from '../src/placement-marker.js'
const close=(a,b)=>assert.ok(a.distanceTo(b)<1e-7,JSON.stringify({actual:a.toArray(),expected:b.toArray()}))
test('placement ring is coplanar with floor, ceiling, table and each wall; changes reset previous rotation',()=>{
 const marker=new T.Mesh(new T.RingGeometry(.065,.09))
 const point={x:1,y:1.3,z:2},v=new T.Vector3(1,1.3,2)
 for(const [mount,expected] of [
  ['floor',new T.Vector3(0,1,0)],['wall',new T.Vector3(0,0,1)],['wall',new T.Vector3(0,0,-1)],
  ['wall',new T.Vector3(1,0,0)],['wall',new T.Vector3(-1,0,0)],['ceiling',new T.Vector3(0,-1,0)],
  ['top',new T.Vector3(0,1,0)],['floor',new T.Vector3(0,1,0)]
 ]){
  const normal=placementRingNormal(mount,expected)
  alignPlacementMarker(marker,{point,normal:normal.toArray()})
  close(new T.Vector3(0,0,1).applyQuaternion(marker.quaternion),expected)
  close(marker.position.clone().sub(v),expected.clone().multiplyScalar(PLACEMENT_RING_OFFSET))
 }
})
test('world-space normal tracks rotated/non-uniformly scaled shell; backface is oriented towards ray origin',()=>{
 const mesh=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({side:T.DoubleSide}))
 mesh.rotation.set(.12,.7,.2);mesh.scale.set(.6,1.5,.8);mesh.position.set(.1,1.6,-.4);mesh.updateMatrixWorld(true)
 const expected=new T.Vector3(0,0,1).applyNormalMatrix(new T.Matrix3().getNormalMatrix(mesh.matrixWorld))
 for(const side of [1,-1]){
  const from=mesh.position.clone().addScaledVector(expected,side)
  const dir=expected.clone().multiplyScalar(-side)
  const hit=new T.Raycaster(from,dir).intersectObject(mesh)[0];assert.ok(hit)
  const n=placementHitNormal(hit,dir);close(n,expected.clone().multiplyScalar(side))
  assert.ok(n.dot(dir)<0)
 }
 assert.equal(placementHitNormal(null,new T.Vector3(0,1,0)),null)
})
