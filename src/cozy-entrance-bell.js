import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {BELL_SECONDS} from './cozy-entry-effects.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)}
const range=(t,a,b)=>ease((t-a)/(b-a))
export const BELL_SHOT={hold:.26,pushEnd:1.02,press:1.48,release:1.64,returnStart:1.48+BELL_SECONDS-1.36,returnEnd:1.48+BELL_SECONDS-.47,total:1.48+BELL_SECONDS+.36}
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
const blend=(a,b,t)=>({position:mix(a.position,b.position,t),target:mix(a.target,b.target,t),fov:a.fov+(b.fov-a.fov)*t})
export function bellShotFrame(t,front,anchor,aspect){
 const focus={position:[anchor[0]-.44,anchor[1]+.025,anchor[2]+.035],target:[anchor[0],anchor[1]-.017,anchor[2]+.028],fov:aspect<.93?47:43}
 // The spring cap presses itself by its designed 4 mm at the chime trigger.
 // No hand or other entrance actor is created. Never move the door during this shot.
 const inK=range(t,BELL_SHOT.hold,BELL_SHOT.pushEnd),outK=range(t,BELL_SHOT.returnStart,BELL_SHOT.returnEnd)
 const depression=range(t,BELL_SHOT.press-.08,BELL_SHOT.press)*(1-range(t,BELL_SHOT.release,BELL_SHOT.release+.12))
 return {pose:blend(blend(front,focus,inK),front,outK),depression,phase:t<BELL_SHOT.hold?'doorway-hold':t<BELL_SHOT.pushEnd?'doorbell-closeup':t<BELL_SHOT.release?'doorbell-press':t<BELL_SHOT.returnStart?'doorbell-ringing':t<BELL_SHOT.returnEnd?'doorbell-return':'doorway-ready'}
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
export function applyBellShot(model,frame){
 if(!model)return
 model.cap.position.x=-.0155+.004*frame.depression
 model.indicator.material.emissiveIntensity=.08+.55*frame.depression
}
