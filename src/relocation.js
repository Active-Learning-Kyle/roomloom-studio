import { attach, corners, family, mounts, transform, fits, findSpace } from './layout.js'
import { placementOptions, placementFor } from './placement.js'
import { surfacePlane } from './supports.js'

export const degrees = a => ((a % 360) + 360) % 360
export function roomAt(doc,x,z) {
  return doc.rooms.find(({bounds:[l,n,r,s]}) => x>=l && x<=r && z>=n && z<=s)
}
export function packed(doc) {
  return doc.items.filter(i=>i.stored && !i.parent)
}
export function pack(doc,item) {
  if(item.fixed || item.curtain || item.stored)return
  for(const part of family(doc,item.id))part.stored=true
  if(item.parent)item.previousSupport={id:item.parent,face:item.surfaceId}
  delete item.parent
  delete item.surfaceId
  if(!item.doorPaper)delete item.doorMount
}
export function destinations(doc,item,room) {
  const excluded = new Set(family(doc,item.id).map(o=>o.id))
  return placementOptions(doc,room).filter(([key])=>{
    const p=placementFor(doc,room,key)
    return mounts(item.type).includes(p.mount) && !excluded.has(p.target)
  })
}
export function placeChanges(doc,changes) {
  const byId=new Map(changes.map(o=>[o.id,o]))
  doc.items=doc.items.map(o=>byId.get(o.id)||o)
}
// Search in footprint space. Always test the complete family in the projected
// document, never move the saved objects or detach children during a search.
export function locate(doc,item,p,angle=item.angle,scale=1,{rotate=false}={}) {
  const room=doc.rooms.find(o=>o.id===p.room)
  if(!room || item.fixed || item.curtain || !Number.isFinite(angle) || !(scale>0 && scale<=5))return
  const existing=doc.items.some(o=>o.id===item.id)
  const draft={...item,stored:false,hidden:item.stored?false:item.hidden,room:room.id,
    angle:degrees(angle),size:item.size.map(v=>v*scale)}
  delete draft.previousSupport
  const test=o=>{
    if(!existing)return fits(doc,o)?null:[o]
    const result=transform(doc,item.id,o)
    return Array.isArray(result)?result:null
  }
  if(p.mount==='original'){
    if(!item.stored || item.room!==room.id || scale!==1)return
    draft.angle=item.angle
    if(item.previousSupport){
      const parent=doc.items.find(o=>o.id===item.previousSupport.id&&!o.hidden&&!o.stored&&o.room===room.id)
      if(!parent)return
      const plane=surfacePlane(parent,item.previousSupport.face)
      if(!plane || Math.abs(plane.y+.002-draft.y)>.004)return
      draft.parent=parent.id
      draft.surfaceId=plane.id
    }
    return test(draft)
  }
  if(!mounts(item.type).includes(p.mount))return
  if(p.mount==='wall') {
    if(p.point){
      const wall=attach({...draft},room,p.point.x,p.point.z,'wall',null,p.point.y==null?draft.y:p.point.y-draft.size[2]/2)
      return test(wall)
    }
    const wall=findSpace(doc,{...draft,mount:'wall',doorMount:undefined},room.id)
    return wall&&test(wall)
  }
  const top=p.mount==='top'
  const host=top&&doc.items.find(o=>!o.stored&&!o.hidden&&o.room===room.id&&o.id===p.target)
  const plane=host&&surfacePlane(host,p.face)
  if(top&&(!plane||host.asset==='living-piano'&&item.parent!==host.id||family(doc,item.id).some(o=>o.id===host.id)))return
  const [l,n,r,s]=room.bounds
  const local=rotate||(!item.stored && existing && item.room===room.id && (item.parent||null)===(p.target||null))
  const x=p.point?.x??(local?item.x:(plane?.x??(l+r)/2))
  const z=p.point?.z??(local?item.z:(plane?.z??(n+s)/2))
  const seen=new Set()
  function at(u,v){
    const o=attach({...draft},room,u,v,p.mount,host,undefined,p.face)
    if(rotate&&p.mount==='floor')o.y=item.y
    if(p.point?.strict&&Math.hypot(o.x-x,o.z-z)>.004)return
    if(rotate && Math.hypot(o.x-x,o.z-z)>.52)return
    const key=Math.round(o.x*1000)+':'+Math.round(o.z*1000)
    if(seen.has(key))return
    seen.add(key)
    return test(o)
  }
  const pts=corners(draft)
  const half=k=>Math.max(...pts.map(pt=>pt[k]))-Math.min(...pts.map(pt=>pt[k]))
  if(half(0)>r-l+.006||half(1)>s-n+.006)return
  const exact=at(x,z)
  if(exact||p.point?.strict)return exact
  if(rotate||top){
    const limit=rotate ? .52 : Math.min(2,Math.hypot(plane.w,plane.d)/2)
    for(let d=.025;d<=limit+.001;d+=.025)
      for(let k=0;k<16;k++){
        const found=at(x+d*Math.cos(k*Math.PI/8),z+d*Math.sin(k*Math.PI/8))
        if(found)return found
      }
    return
  }
  // Include both walls even if the grid spacing does not divide the room.
  const nx=Math.ceil((r-l-half(0))/.075),nz=Math.ceil((s-n-half(1))/.075)
  const points=[]
  const stride=Math.max(1,Math.ceil(Math.sqrt(nx*nz/3200)))
  for(let a=0;a<=nx;a+=stride)for(let b=0;b<=nz;b+=stride){
    const u=l+half(0)/2+(r-l-half(0))*a/(nx||1),v=n+half(1)/2+(s-n-half(1))*b/(nz||1)
    points.push([u,v,(u-x)**2+(v-z)**2])
  }
  for(const [u,v] of points.sort((a,b)=>a[2]-b[2])){
    const found=at(u,v)
    if(found)return found
  }
}

