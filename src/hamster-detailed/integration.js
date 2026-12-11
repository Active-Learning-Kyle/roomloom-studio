import * as T from 'three'
import {makeAssets,buildWorld,THEMES} from './world-kit.js'
import {buildEcology} from './ecology.js'
import {buildUnderground,LIFT} from './underground.js'
// Only observation mounts the taller detailed presentation; the measured
// house rack and original mounted cage geometry are preserved verbatim.
const cache=new WeakMap()
export async function prepareDetailedAssets(renderer){let p=cache.get(renderer);if(!p){p=makeAssets(renderer);cache.set(renderer,p);p.catch(()=>cache.delete(renderer))}return p}
const staticChild=o=>!o.userData.coat&&!o.userData.newborn&&!o.userData.rehomed&&!o.userData.hamsterMotion&&o.name!=='care-courtship-heart'
export function mountDetailedTheme(root,id,assets,state=null){
 const old=root.userData.detailedWorld;if(old?.id===id)return old;
 // Build and validate the new world before detaching the old one.
 let world=null;
 if(THEMES[id]){
  if(!assets)throw Error('Detailed theme assets not ready');
  world=buildWorld(id,assets,{});try{world.underground=buildUnderground(world,assets);const data=state?(state.detailedMemory||(state.detailedMemory={})):{};const memory=data[id]||(data[id]={stash:0,dig:0,carried:{}});world.ecology=buildEcology(world,assets,memory);if(world.cfg.deep)world.updateDig(memory.dig||0,0,false);world.root.position.y=LIFT}catch(e){world.dispose();throw e}
 }
 if(old){old.root.removeFromParent();old.dispose();delete root.userData.detailedWorld}
 if(!world){if(root.userData.detailedOriginal){for(const o of root.userData.detailedOriginal)root.add(o);delete root.userData.detailedOriginal}delete root.userData.hamsterMotion;return null}
 if(!root.userData.detailedOriginal){root.userData.detailedOriginal=root.children.filter(staticChild);for(const o of root.userData.detailedOriginal)o.removeFromParent()}
 root.add(world.root);world.root.traverse(o=>{o.layers.mask|=root.layers.mask;if(o.isMesh&&!o.material.transparent)o.receiveShadow=true});root.userData.detailedWorld=world;delete root.userData.hamsterMotion;return world
}
export function unmountDetailedTheme(root){const d=root.userData.detailedWorld;if(d){d.root.removeFromParent();d.dispose();delete root.userData.detailedWorld}if(root.userData.detailedOriginal){for(const o of root.userData.detailedOriginal)root.add(o);delete root.userData.detailedOriginal}delete root.userData.detailedAssets;delete root.userData.hamsterMotion;delete root.userData.managedCare}
export function detailedBounds(root){root.updateMatrixWorld(true);if(root.userData.detailedWorld)return new T.Box3(new T.Vector3(-.285,-.010,-.181),new T.Vector3(.285,.440,.181)).applyMatrix4(root.matrixWorld);return new T.Box3().setFromObject(root)}
export function syncDetailedCare(world,state){const pellets=world.food.children.filter(o=>o.name.startsWith('care-pellet-')).sort((a,b)=>Number(a.name.slice(12))-Number(b.name.slice(12)));const many=Math.ceil(pellets.length*state.food/100);pellets.forEach((p,i)=>p.visible=i<many);const w=world.water.getObjectByName('care-water-fill');if(w){const f=Math.max(.001,state.water/100);w.visible=state.water>0;w.scale.y=f;w.position.y=(w.userData.fillBase??.065)+(w.userData.fillHeight??.081)*.5*f}}
