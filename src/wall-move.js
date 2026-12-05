
import { installedPose, doorAttachmentSurface, motion, rotateXZ } from './room-doors.js'

// A vertical drag is always expressed in the plane of the selected item's mount.
// World-space pointer rays are converted to its stored (unrotated door) coordinates.
export function wallDragFrame(doc,item) {
  if(item.mount!=='wall'||item.fixed)return null
  const door=doorAttachmentSurface(doc,item)
  const posed=installedPose(doc,item)
  if(door){
    const host=doc.items.find(i=>i.id===item.doorMount)
    const [tx,tz]=motion(host)?.d.slide ? door.tangent : rotateXZ(...door.tangent,motion(host).delta)
    return {x:posed.x,y:posed.y,z:posed.z,tx,tz}
  }
  const r=doc.rooms.find(r=>r.id===item.room)
  if(!r)return null
  const [l,n,h,s]=r.bounds,dist=[item.z-n,h-item.x,s-item.z,item.x-l]
  const side=dist.indexOf(Math.min(...dist))
  return {x:item.x,y:item.y,z:item.z,tx:side%2===0?1:0,tz:side%2===0?0:1}
}
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]
export function slideWall(doc,item,along,up) {
  const frame=wallDragFrame(doc,item)
  if(!frame||![along,up].every(Number.isFinite))return null
  const r=doc.rooms.find(r=>r.id===item.room),door=doorAttachmentSurface(doc,item)
  if(door){
    const {origin,tangent,normal,lo,hi,bottom,top}=door
    if(item.size[0]>hi-lo||item.size[2]>top-bottom)return null
    const offset=dot([item.x-origin[0],item.z-origin[1]],tangent)
    const t=clamp(offset+along,lo+item.size[0]/2,hi-item.size[0]/2)
    const depth=door.depth(item)
    return {...item,x:origin[0]+t*tangent[0]+depth*normal[0],z:origin[1]+t*tangent[1]+depth*normal[1],
      y:clamp(item.y+up,bottom,top-item.size[2])}
  }
  // Preserve the selected mounting plane (and existing wall recess/trim offset).
  // Only its horizontal tangent and height may change.
  const a=item.angle*Math.PI/180,[w,d,h]=item.size
  const hx=(Math.abs(Math.cos(a))*w+Math.abs(Math.sin(a))*d)/2
  const hz=(Math.abs(Math.sin(a))*w+Math.abs(Math.cos(a))*d)/2
  const [l,n,R,S]=r.bounds
  if(h>r.height||hx*2>R-l||hz*2>S-n)return null
  return {...item,x:frame.tx?clamp(item.x+along,l+hx,R-hx):item.x,
    z:frame.tz?clamp(item.z+along,n+hz,S-hz):item.z,y:clamp(item.y+up,0,r.height-h)}
}
