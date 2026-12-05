// Measured hinge pivots and leaf axes in metres, derived from the surveyed GLB.
// Stored furniture coordinates remain in the original (surveyed) reference pose.
const doors = {
  'fixed-13': {hinge:[1.154,4.696], vector:[.6252,-.047], thick:.031, closed:85.7, opened:0, initial:true},
  'fixed-14': {hinge:[1.548,-.083], vector:[-.0928,-.6605], thick:.034, closed:82, opened:0, initial:true},
  'fixed-15': {hinge:[1.8139,-.0442], vector:[.2587,-.6094], thick:.038, closed:-67, opened:0, initial:true},
  'fixed-16': {hinge:[.1702,2.941], vector:[.084,.7996], thick:.033, closed:84, opened:0, initial:true},
  'fixed-17': {hinge:[0,2.735], vector:[0,-.857], thick:.038, closed:0, opened:-90, initial:false},
  'living-iron-gate': {slide:true, closed:-.334, opened:.52, initial:true},
}
export const roomDoor = i => Object.hasOwn(doors,i?.asset) ? doors[i.asset] : null
export const isRoomDoor = i => !!roomDoor(i)
export const roomDoorOpen = i => i.open ?? roomDoor(i)?.initial ?? false
export const doorAction = i => roomDoorOpen(i) ? '关门' : '开门'
export function rotateXZ(x,z,degrees) {
  const a=degrees*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
  return [c*x+s*z,-s*x+c*z]
}
export function motion(i,fraction=roomDoorOpen(i)?1:0) {
  const d=roomDoor(i)
  if(!d)return null
  return {d,delta:d.closed+(d.opened-d.closed)*fraction}
}
export function doorPose(i, fraction=roomDoorOpen(i)?1:0, attached=i) {
  const state=motion(i,fraction)
  if(!state)return attached
  const {d,delta}=state
  if(d.slide)return {...attached,z:attached.z+delta}
  const [x,z]=rotateXZ(attached.x-d.hinge[0],attached.z-d.hinge[1],delta)
  return {...attached,x:d.hinge[0]+x,z:d.hinge[1]+z,angle:(attached.angle||0)+delta}
}
export function installedPose(doc,item) {
  if(isRoomDoor(item))return doorPose(item)
  if(item.doorMount){
    const parent=doc.items.find(i=>i.id===item.doorMount&&!i.stored)
    if(parent&&isRoomDoor(parent))return doorPose(parent,roomDoorOpen(parent)?1:0,item)
  }
  return item
}
export function doorSlab(i,fraction=roomDoorOpen(i)?1:0) {
  const state=motion(i,fraction)
  if(!state)return null
  const {d,delta}=state
  if(d.slide)return null // exterior sliding gate; never blocks indoor furniture
  const [dx,dz]=rotateXZ(...d.vector,delta)
  return {id:i.id,name:i.name,room:i.room,x:d.hinge[0]+dx/2,z:d.hinge[1]+dz/2,y:i.y,
    size:[Math.hypot(dx,dz),d.thick,i.size[2]],angle:Math.atan2(-dz,dx)*180/Math.PI}
}
export const gatePapers=['living-gate-fu','living-gate-left-paper','living-gate-right-paper']

export function doorAttachmentSurface(doc,i) {
  if(i?.mount!=='wall'||!i.doorMount)return null
  const host=doc.items.find(o=>o.id===i.doorMount&&!o.stored&&isRoomDoor(o))
  if(!host)return null
  if(host.asset==='fixed-16'&&i.room===host.room&&i.asset==='hall-door-mirror'){
    const d=roomDoor(host),len=Math.hypot(...d.vector),tangent=d.vector.map(x=>x/len)
    return {origin:d.hinge,tangent,normal:[tangent[1],-tangent[0]],lo:.006,hi:len-.006,
      bottom:host.y+.015,top:host.y+host.size[2]-.012,depth:o=>d.thick/2+o.size[1]/2+.002,angle:96}
  }
  if(host.asset==='living-iron-gate'&&i.room===host.room&&i.doorPaper&&i.type==='art')
    return {origin:[-.1535,2.16],tangent:[0,1],normal:[-1,0],lo:0,hi:.886,
      bottom:1.299,top:2.042,depth:o=>o.size[1]/2,angle:-90}
  return null
}
export function validDoorAttachment(doc,i) {
  const s=doorAttachmentSurface(doc,i)
  if(!s||i.size[1]>.035)return false
  const [dx,dz]=[i.x-s.origin[0],i.z-s.origin[1]]
  const t=dx*s.tangent[0]+dz*s.tangent[1],normal=dx*s.normal[0]+dz*s.normal[1]
  const a=((i.angle-s.angle+180)%360+360)%360-180
  return Math.abs(a)<.5&&Math.abs(normal-s.depth(i))<.004&&
    t-i.size[0]/2>=s.lo-.003&&t+i.size[0]/2<=s.hi+.003&&
    i.y>=s.bottom-.003&&i.y+i.size[2]<=s.top+.003
}
