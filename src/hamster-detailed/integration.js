import {waterTanks,supplyTanks} from '../hamster-supply.js'
import * as T from 'three'
import {makeAssets,buildWorld,THEMES} from './world-kit.js'
import {buildEcology} from './ecology.js'
import {buildUnderground,LIFT} from './underground.js'
// Only observation mounts the taller detailed presentation; the measured
// house rack and original mounted cage geometry are preserved verbatim.
const cache=new WeakMap()
export async function prepareDetailedAssets(renderer){let p=cache.get(renderer);if(!p){p=makeAssets(renderer);cache.set(renderer,p);p.catch(()=>cache.delete(renderer))}return p}
const staticChild=o=>!o.userData.coat&&!o.userData.newborn&&!o.userData.rehomed&&!o.userData.hamsterMotion&&o.name!=='care-courtship-heart'
// Reuse only the previous static set and its paired navigation graph while
// arranging (simulation is paused). No resident meshes or saves are cloned.
const parked=new WeakMap()
export function dropPreview(root){
 const item=parked.get(root);if(!item)return
 parked.delete(root);item.world.dispose()
}
export function mountDetailedTheme(root,id,assets,state=null){
 const old=root.userData.detailedWorld;if(old?.id===id)return old;
 // Build and validate the new world before detaching the old one.
 const candidate=parked.get(root),keep=!!root.userData.arrangingPets&&!!THEMES[id]
 const reuse=keep&&candidate?.world.id===id&&candidate.state===state?candidate:null
 let world=reuse?.world||null;
 if(!world&&THEMES[id]){
  if(!assets)throw Error('Detailed theme assets not ready');
  world=buildWorld(id,assets,{});try{world.underground=buildUnderground(world,assets);const data=state?(state.detailedMemory||(state.detailedMemory={})):{};const memory=data[id]||(data[id]={stash:0,dig:0,carried:{}});world.ecology=buildEcology(world,assets,memory);if(world.cfg.deep)world.updateDig(memory.dig||0,0,false);world.root.position.y=LIFT}catch(e){world.dispose();throw e}
 }
 if(reuse)parked.delete(root);else dropPreview(root)
 if(old){
  old.root.removeFromParent()
  if(keep&&root.userData.hamsterMotion?.world===old)parked.set(root,{world:old,motion:root.userData.hamsterMotion,state})
  else old.dispose()
  delete root.userData.detailedWorld
 }
 if(!world){if(root.userData.detailedOriginal){for(const o of root.userData.detailedOriginal)root.add(o);delete root.userData.detailedOriginal}delete root.userData.hamsterMotion;return null}
 if(!root.userData.detailedOriginal){root.userData.detailedOriginal=root.children.filter(staticChild);for(const o of root.userData.detailedOriginal)o.removeFromParent()}
 root.add(world.root);world.root.traverse(o=>{o.layers.mask|=root.layers.mask;if(o.isMesh&&!o.material.transparent)o.receiveShadow=true});root.userData.detailedWorld=world;if(reuse)root.userData.hamsterMotion=reuse.motion;else delete root.userData.hamsterMotion;return world
}
export function unmountDetailedTheme(root){dropPreview(root);const d=root.userData.detailedWorld;if(d){d.root.removeFromParent();d.dispose();delete root.userData.detailedWorld}if(root.userData.detailedOriginal){for(const o of root.userData.detailedOriginal)root.add(o);delete root.userData.detailedOriginal}delete root.userData.detailedAssets;delete root.userData.hamsterMotion;delete root.userData.managedCare}
export function detailedBounds(root){root.updateMatrixWorld(true);if(root.userData.detailedWorld)return new T.Box3(new T.Vector3(-.285,-.010,-.181),new T.Vector3(.285,.440,.181)).applyMatrix4(root.matrixWorld);return new T.Box3().setFromObject(root)}
const detailedSupplyCache=new WeakMap()
export function syncDetailedCare(world,state){
 let refs=detailedSupplyCache.get(world)
 const dishes=world.foodStations?.length?world.foodStations:[{model:world.food}],stations=world.waterStations?.length?world.waterStations:[{model:world.water}];
 if(!refs||refs.foodModels.length!==dishes.length||refs.waterModels.length!==stations.length||refs.foodModels.some((m,i)=>m!==dishes[i].model)||refs.waterModels.some((m,i)=>m!==stations[i].model)){
  refs={foodModels:dishes.map(s=>s.model),waterModels:stations.map(s=>s.model),food:dishes.map(({model})=>model.children.filter(o=>o.name.startsWith('care-pellet-')).sort((a,b)=>Number(a.name.slice(12))-Number(b.name.slice(12)))),water:stations.map(({model})=>[model.getObjectByName('care-water-fill'),model.getObjectByName('care-water-meniscus')])};detailedSupplyCache.set(world,refs)
 }
 const food=supplyTanks(state,'food',dishes.length);refs.food.forEach((pellets,i)=>{const many=Math.ceil(pellets.length*food[i]/(100/dishes.length));pellets.forEach((p,j)=>p.visible=j<many)})
 const tanks=waterTanks(state,stations.length);refs.water.forEach(([w,m],i)=>{const amount=tanks[i],f=Math.max(.001,amount/(100/stations.length));if(w){w.visible=amount>0;w.scale.y=f;w.position.y=(w.userData.fillBase??.065)+(w.userData.fillHeight??.081)*.5*f}if(m){m.visible=amount>0;m.position.y=.065+.081*f}})
}
