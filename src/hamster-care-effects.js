// Presentation of actual committed care resources, never a second counter.
import * as T from 'three'
import {SUPPLIES} from './hamster-care.js'
const supplyRefs=new WeakMap()
export function applySupplyPose(root,id,p){
 let refs=supplyRefs.get(root);if(!refs){refs=new Map();supplyRefs.set(root,refs)}if(!refs.has(id))refs.set(id,root.getObjectByName('care-'+id));const o=refs.get(id);if(!o)return
 o.visible=!p.stored;o.position.x=p.x-SUPPLIES[id].x;o.position.z=p.z-SUPPLIES[id].z
}
const pelletGeo=new T.SphereGeometry(.004,10,6),dropGeo=new T.SphereGeometry(.0043,10,6)
const scoopMat=new T.MeshStandardMaterial({color:'#e5c79a',roughness:.6}),jugMat=new T.MeshStandardMaterial({color:'#a9c7c3',roughness:.35})
const scoopGeo=new T.CylinderGeometry(.016,.010,.022,18,1,true),handleGeo=new T.TorusGeometry(.009,.002,8,20)
const streamGeo=new T.CylinderGeometry(.0023,.0015,.048,8)
const pelletMat=new T.MeshStandardMaterial({color:'#a17a4b',roughness:.86}),dropMat=new T.MeshStandardMaterial({color:'#b0d7dc',transparent:true,opacity:.76,roughness:.2,depthWrite:false})
function clear(g){if(g)g.parent?.remove(g)}
export function beginRefillEffect(root,id,before){
 const effects=root.userData.careRefills||(root.userData.careRefills={})
 clear(effects[id]?.group)
 const host=root.getObjectByName('care-'+id);if(!host)return
 const group=new T.Group();group.name='care-refill-'+id;group.layers.mask=host.layers.mask;group.raycast=()=>{};host.add(group)
 const count=id==='food'?Math.max(4,Math.ceil((100-before)*.2)):10
 for(let i=0;i<count;i++){const m=new T.Mesh(id==='food'?pelletGeo:dropGeo,id==='food'?pelletMat:dropMat);m.raycast=()=>{};m.layers.mask=host.layers.mask;group.add(m);m.visible=false;m.userData.i=i}
 const pitcher=new T.Group();pitcher.name='care-pouring-vessel';pitcher.layers.mask=host.layers.mask;group.add(pitcher)
 const vessel=new T.Mesh(scoopGeo,id==='food'?scoopMat:jugMat),handle=new T.Mesh(handleGeo,id==='food'?scoopMat:jugMat)
 vessel.material.side=T.DoubleSide;handle.position.set(.016,0,0);pitcher.add(vessel,handle)
 pitcher.traverse(o=>{o.layers.mask=host.layers.mask;o.raycast=()=>{}})
 let stream=null
 if(id==='water'){stream=new T.Mesh(streamGeo,dropMat);stream.name='care-pouring-stream';stream.layers.mask=host.layers.mask;stream.raycast=()=>{};group.add(stream)}
 effects[id]={group,time:0,before,pitcher,stream}
}
export function tickRefillEffects(root,state,dt){
 const es=root.userData.careRefills;if(!es)return
 for(const [id,e] of Object.entries(es)){
  e.time+=Math.max(0,Math.min(.1,dt||0));const food=id==='food',station=SUPPLIES[id],duration=food?1.7:1.5
  const settle=Math.max(0,Math.min(1,e.time/duration))
  e.pitcher.visible=settle<.9
  e.pitcher.position.set(station.x-.017,food?.142:.216,station.z+.018)
  e.pitcher.rotation.z=-(.85+Math.sin(Math.PI*settle)*.78)
  if(e.stream){e.stream.visible=e.time>.13&&settle<.83;e.stream.position.set(station.x,.177,station.z);e.stream.rotation.z=.16}
  for(const m of e.group.children.filter(o=>Number.isInteger(o.userData.i))){
   const i=m.userData.i,q=(e.time-i*.054)/.68,a=i*2.39996,r=food?.018*Math.sqrt((i+1)/e.group.children.length):.003
   m.visible=q>=0&&q<1
   m.position.set(station.x+Math.cos(a)*r-.012*(1-q),food?.054+.078*(1-q*q):.146+.062*(1-q*q),station.z+Math.sin(a)*r+.018*(1-q))
   if(!food)m.scale.set(.55,1.5,.55)
  }
  if(e.time>=duration||state.layout.stored?.includes(id)){clear(e.group);delete es[id]}
 }
}
