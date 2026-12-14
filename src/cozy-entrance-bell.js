import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {preloadGodotHands,createGodotHand} from './hamster-detailed/godot-hand.js'
import {BELL_SECONDS} from './cozy-doorbell-chime.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)}
const range=(t,a,b)=>ease((t-a)/(b-a))
export const BELL_SHOT={hold:.26,pushEnd:1.02,reachStart:1.02,press:1.48,release:1.64,withdraw:2.02,returnStart:3.49,returnEnd:4.38,total:1.48+BELL_SECONDS+.36}
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
const blend=(a,b,t)=>({position:mix(a.position,b.position,t),target:mix(a.target,b.target,t),fov:a.fov+(b.fov-a.fov)*t})
export function bellShotFrame(t,front,anchor,aspect){
 const focus={position:[anchor[0]-.44,anchor[1]+.025,anchor[2]+.035],target:[anchor[0],anchor[1]-.017,anchor[2]+.028],fov:aspect<.93?47:43}
 // The finger visibly reaches the front face, then the cap travels into
 // the plate by its designed 4 mm. Never move the door during this shot.
 const inK=range(t,BELL_SHOT.hold,BELL_SHOT.pushEnd),outK=range(t,BELL_SHOT.returnStart,BELL_SHOT.returnEnd)
 const reach=range(t,BELL_SHOT.reachStart,BELL_SHOT.press-.08),withdraw=range(t,BELL_SHOT.release,BELL_SHOT.withdraw)
 const depression=range(t,BELL_SHOT.press-.08,BELL_SHOT.press)*(1-range(t,BELL_SHOT.release,BELL_SHOT.release+.12))
 return {pose:blend(blend(front,focus,inK),front,outK),depression,handVisible:t>=BELL_SHOT.reachStart&&t<BELL_SHOT.withdraw,reach,withdraw,phase:t<BELL_SHOT.hold?'doorway-hold':t<BELL_SHOT.pushEnd?'doorbell-closeup':t<BELL_SHOT.release?'doorbell-press':t<BELL_SHOT.returnStart?'doorbell-ringing':t<BELL_SHOT.returnEnd?'doorbell-return':'doorway-ready'}
}
const models=new WeakMap()
const materials={white:'#faf8f2',shadow:'#c6c4be',button:'#fdfdf9',ring:'#d2d6cd'}
function box(name,size,col,r=.004){const o=new T.Mesh(new RoundedBoxGeometry(...size,3,r),new T.MeshStandardMaterial({color:col,roughness:.68}));o.name=name;return o}
export function findBellMount(fullShell,door){
 fullShell.updateWorldMatrix(true,true)
 const ray=new T.Raycaster();ray.layers.enableAll();ray.far=2.2
 for(const offset of [.66,.55,.76,.84]){
  const z=door.z-offset,y=1.33
  ray.set(V(door.x-1.6,y,z),V(1,0,0))
  for(const h of ray.intersectObject(fullShell,true)){
   const n=h.face?.normal?.clone().transformDirection(h.object.matrixWorld)
   if(h.point.x>=door.x-.23&&h.point.x<=door.x+.035&&(!n||Math.abs(n.x)>.68))return [h.point.x,y,z]
  }
 }
 return null
}
export function ensureEntranceBell(fullShell,door){
 if(!fullShell||!door)return null
 if(models.has(fullShell))return models.get(fullShell)
 const wall=findBellMount(fullShell,door);if(!wall)return null
 const group=new T.Group();group.name='White doorbell mounted on entrance wall';group.position.set(wall[0]-.010,wall[1],wall[2])
 const plate=box('White doorbell plate',[.020,.108,.071],materials.white,.006)
 group.add(plate)
 const trim=box('Button inset bezel',[.003,.046,.045],materials.ring,.0015);trim.position.x=-.0105;trim.position.y=-.004;group.add(trim)
 const cap=box('Physical spring doorbell button',[.012,.039,.039],materials.button,.004);cap.position.set(-.0155,-.004,0);group.add(cap)
 const indicator=new T.Mesh(new T.SphereGeometry(.0024,12,8),new T.MeshStandardMaterial({color:'#b9c0b6',emissive:'#a5ba8e',emissiveIntensity:.08}));indicator.position.set(-.011,.032,0);group.add(indicator)
 fullShell.add(group);fullShell.updateWorldMatrix(true,true)
 // Full shell is normally at the scene origin, but retain the real world mount
 // even when its MatrixWorld has a transformed parent.
 group.position.copy(fullShell.worldToLocal(V(wall[0]-.010,wall[1],wall[2])));group.updateWorldMatrix(true,true)
 const anchor=group.localToWorld(V(-.0215,-.004,0)).toArray(),model={group,cap,anchor,wall,indicator}
 models.set(fullShell,model);return model
}
export let entryHands=null
export function prepareEntranceHand(){entryHands??=preloadGodotHands().catch(()=>null);return entryHands}
export async function makeEntryPressHand(scene,model){
 if(!model)return null
 try{await prepareEntranceHand();const rig=createGodotHand('right'),hand=rig.hand
  rig.pose('bell-press');const dir=V(1,.12,-.16).normalize()
  hand.quaternion.setFromUnitVectors(V(0,0,-1),dir);scene.add(hand);hand.updateMatrixWorld(true)
  const pad=rig.pad('Index'),tip=rig.ray(pad,dir,.035)?.point??rig.chains.Index.at(-1).getWorldPosition(V())
  const tipOffset=tip.clone().sub(hand.position)
  hand.visible=false
  return {hand,tipOffset,rig,dispose(){hand.removeFromParent();hand.traverse(o=>{if(o.isMesh){if(!o.userData.sharedHandGeometry)o.geometry?.dispose();o.material?.dispose()}})}}
 }catch(error){console.warn('Entrance hand unavailable',error);return null}
}
export function applyBellShot(model,hand,frame){
 if(!model)return
 model.cap.position.x=-.0155+.004*frame.depression
 model.indicator.material.emissiveIntensity=.08+.55*frame.depression
 if(!hand)return
 hand.hand.visible=frame.handVisible
 if(!frame.handVisible)return
 const a=V(...model.anchor),r=frame.reach,w=frame.withdraw
 // The visible fingertip travels to the button surface, not through the
 // wall. Reverse along a distinct lower, outward path after contact.
 const point=a.add(V(-.17*(1-r)-.20*w+.004*frame.depression,-.12*(1-r)-.14*w,.10*(1-r)+.10*w))
 hand.hand.position.copy(point.sub(hand.tipOffset));hand.hand.updateMatrixWorld(true)
}
