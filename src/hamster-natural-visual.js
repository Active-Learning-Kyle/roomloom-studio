import {preloadAnatomicalAvatar,anatomicalStatus,canUseAnatomical,makeAnatomicalAvatar,updateAnatomicalAvatar,anatomicalMouthPoint,anatomicalPortrait} from './hamster-anatomical-avatar.js'
// Approved continuous R3 resident visual. Only the local candidate build
// enables it; the original driver remains available for compatibility.
import * as T from 'three'
import {naturalHamster} from './hamster-natural-model.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const NATURAL_WORLD_SCALE=.35725
export let naturalVisualEnabled=false
export function enableNaturalVisual(){naturalVisualEnabled=true;if(typeof window==='undefined')return;preloadAnatomicalAvatar();if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa'))window.__cozyAnatomicalStatus=anatomicalStatus}
export function syncNaturalVisual(pet,rig,quality=null){
 if(!naturalVisualEnabled||!rig?.last)return null
 let r=rig.natural
 if(canUseAnatomical(pet.userData.appearance)){
  if(!r?.anatomical){for(const old of [...pet.children].filter(x=>x.name==='cozy-natural-resident'))pet.remove(old);r=rig.natural=makeAnatomicalAvatar(pet,rig,NATURAL_WORLD_SCALE);pet.add(r.model)}
  const close=quality?quality==='close':!!pet.userData.naturalClose;pet.userData.naturalClose=close;updateAnatomicalAvatar(pet,r,rig.last,rig,close);rig.model.visible=false;if(rig.model.parent===pet)rig.model.removeFromParent();return r
 }
 if(!r){
  for(const old of [...pet.children].filter(x=>x.name==='cozy-natural-resident'))pet.remove(old)
  // Do not make a different head or mesh resolution for newborns. Age is
  // the resident root's uniform multiplier, never a geometry/coat selector.
  const m=naturalHamster('R',{appearance:pet.userData.appearance,detail:'medium',hairCount:2400})
  m.body.geometry.computeBoundingBox();const raw=m.body.geometry.boundingBox.getSize(V()).z
  r=rig.natural={model:m.group,body:m.body,face:{nose:m.nose},candidate:m,profileScale:m.group.scale.clone(),baseScale:.105*NATURAL_WORLD_SCALE/(raw*.58),lastState:null,lastClock:-Infinity,lastTick:-1,phase:[...String(pet.name)].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,17)%100/100,normalHair:2400}
  m.group.name='cozy-natural-resident';m.group.traverse(o=>{o.layers.mask=pet.layers.mask});pet.add(m.group)
 }
 const m=r.candidate,state=rig.last,close=quality?quality==='close':!!pet.userData.naturalClose
 pet.userData.naturalClose=close
 const changed=m.setHairCount(close?34000:r.normalHair)
 // Root transform remains full frame-rate; distant soft-tissue animation
 // uses a bounded clock cadence. Contact/pose transitions always update.
 const contact=state.behavior==='drink'||state.eating||state.dead||state.behavior==='held'||state.behavior==='hand-feed'
 const major=r.lastState?.behavior!==state.behavior||r.lastState?.sleeping!==state.sleeping||r.lastState?.dead!==state.dead
 const cadence=r.normalHair===1000?.135:.075,tick=Math.floor((state.clock||0)/cadence+r.phase);
 if(changed||!r.lastState||state!==r.lastState&&(close||contact||major||tick!==r.lastTick)){
  m.applyPose(state.rear,{...state,sleepTraits:rig.sleepTraits});m.group.scale.copy(r.profileScale).multiplyScalar(r.baseScale);m.group.position.multiplyScalar(r.baseScale)
  m.body.geometry.computeBoundingBox();const box=m.body.geometry.boundingBox,center=box.getCenter(V()).multiply(m.group.scale);
  // A turned sleeper's actual skin envelope, not the unrotated AABB,
  // stays centred within the same navigational footprint.
  const asleepAmount=Math.max(state.curl||0,state.proneSettle||0);if(asleepAmount>0){
   const b=new T.Box3(),v=V(),a=m.body.geometry.attributes.position;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).multiply(m.group.scale).applyQuaternion(m.group.quaternion);b.expandByPoint(v)}center.lerp(b.getCenter(V()),asleepAmount)
  }m.group.position.x=-center.x;m.group.position.z=-center.z
  r.lastClock=state.clock||0;r.lastTick=tick;r.lastState=state
 }
 rig.model.visible=false;if(rig.model.parent===pet)rig.model.removeFromParent();m.group.visible=true;if(close||contact)pet.updateMatrixWorld(true)
 return r
}
// The real animated lip ribbon supplies the mouth contact point. Coordinates
// are in the pet parent's space, as required by the existing water solver.
export function naturalMouthPoint(pet,r){
 if(r?.anatomical)return anatomicalMouthPoint(pet,r)
 if(!r?.candidate?.mouth)return null
 const lip=r.candidate.mouth,attr=lip.geometry.attributes.position,v=V(),q=V();let best=null
 for(let i=0;i<attr.count;i++){v.fromBufferAttribute(attr,i);if(Math.abs(v.x)>.12)continue;if(!best||v.z>best.z)best=v.clone()}
 if(!best)return null
 lip.updateMatrix();r.model.updateMatrix();pet.updateMatrix();return q.copy(best).applyMatrix4(lip.matrix).applyMatrix4(r.model.matrix).applyMatrix4(pet.matrix)
}
export function naturalPortrait(profile){
 const same=anatomicalPortrait(profile);if(same)return same;
 const m=naturalHamster('R',{appearance:profile,detail:'medium',hairCount:5000});m.group.name='hamster-portrait-natural';return m.group
}
