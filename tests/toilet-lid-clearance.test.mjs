import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {installToiletLid,updateDeviceState,animateDevice} from '../src/cozy-device-effects.js'
test('stock lid stays clear of its tank and seat at 81 opening positions; reversing is continuous',async()=>{
 const data=readFileSync(new URL('../docs/home.glb',import.meta.url)),{scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
 const obj=scene.getObjectByName('fixed-5'),i={asset:'fixed-5',lidOpen:false};assert.ok(installToiletLid(obj));updateDeviceState(obj,i)
 const pivot=obj.getObjectByName('cozy-toilet-lid'),mesh=pivot.getObjectByName('mesh_86_3'),seat=obj.getObjectByName('cozy-toilet-seat'),inverse=obj.matrixWorld.clone().invert()
 seat.updateWorldMatrix(true,true);const seatTop=new T.Box3().setFromObject(seat).applyMatrix4(inverse).max.y,pos=mesh.geometry.attributes.position,v=new T.Vector3()
 for(let k=0;k<=80;k++){pivot.rotation.z=pivot.userData.openAngle*k/80;pivot.updateWorldMatrix(true,true);const m=inverse.clone().multiply(mesh.matrixWorld)
  for(let j=0;j<pos.count;j++){v.fromBufferAttribute(pos,j).applyMatrix4(m);assert.ok(v.x<=pivot.userData.tankFront-.006,'lid penetrates tank');assert.ok(v.y>=seatTop-.0002,'lid penetrates seat ring')}}
 pivot.rotation.z=0;i.lidOpen=false;updateDeviceState(obj,i,true);i.lidOpen=true;updateDeviceState(obj,i,true)
 let motion=pivot.userData.lidMotion;assert.ok(motion);animateDevice(obj,i,motion.start+190);const mid=pivot.rotation.z;assert.ok(mid<0&&mid>pivot.userData.openAngle);i.lidOpen=false;updateDeviceState(obj,i,true);assert.equal(pivot.userData.lidMotion.from,mid)
 animateDevice(obj,i,pivot.userData.lidMotion.start+500);assert.equal(pivot.rotation.z,0)
})
