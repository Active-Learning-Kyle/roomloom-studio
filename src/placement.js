import {attach,findSpace,fits,mounts} from './layout.js'
import {surfacePlane,surfaces,supportPoint} from './supports.js'

export function placementOptions(doc,room){
 const result=[['floor','地面'],['ceiling','天花板'],['wall','墙面']]
 for(const i of doc.items.filter(i=>i.room===room&&!i.stored&&!i.hidden&&i.asset!=='living-piano'))
  for(const f of surfaces(i))result.push(['top:'+i.id+':'+f.id,i.name+' · '+f.label+' · '+Math.round(surfacePlane(i,f.id).y*100)+' cm'])
 return result
}
export function placementKey(p){return p.mount==='top'?'top:'+p.target+':'+p.face:p.mount}
export function placementFor(doc,room,key,point){
 if(key==='auto'||!key)return {room,mount:'auto',point}
 const [mount,target,face]=key.split(':')
 return {room,mount,target,face,point}
}
export function findPlacement(doc,item,p){
 if(!p||p.mount==='auto')return findSpace(doc,item,item.room)
 const r=doc.rooms.find(r=>r.id===p.room)
 if(!r||!mounts(item.type).includes(p.mount))return null
 const target=p.mount==='top'?doc.items.find(i=>i.id===p.target&&i.asset!=='living-piano'&&!i.stored&&!i.hidden&&i.room===p.room):null
 const plane=target&&surfacePlane(target,p.face)
 if(p.mount==='top'&&!plane)return null
 const [l,n,h,s]=r.bounds
 if(!p.point && p.mount==='top')return findSpace(doc,item,p.room,target,p.face)
 if(!p.point&&p.mount==='wall')return findSpace(doc,{...item,mount:'wall'},p.room)
 const center=p.point||{x:(l+h)/2,z:(n+s)/2}
 const test=(x,z)=>{
  const o=attach({...item,room:p.room},r,x,z,p.mount,target,center.y==null?1.15:center.y-item.size[2]/2,p.face)
  return fits(doc,o)?null:o
 }
 const exact=test(center.x,center.z)
 if(exact)return exact
 // Search nearby (same support only) and never silently store or transfer to a different surface.
 const radius=p.point?.strict ? .001 : Math.min(Math.hypot(h-l,s-n),plane?Math.hypot(plane.w,plane.d):1.4)
 for(let distance=.04;distance<=radius;distance+=.04)for(let a=0;a<16;a++){
  const q=test(center.x+Math.cos(a*Math.PI/8)*distance,center.z+Math.sin(a*Math.PI/8)*distance)
  if(q)return q
 }
 return null
}
// Ray-plane intersections use the declared, rotated support surface, not an
// arbitrary triangle normal. A small edge margin catches intentional snaps.
export function raySupports(doc,ray,accept=()=>true,lift=()=>0,margin=.035){
 if(Math.abs(ray.direction.y)<1e-7)return []
 const all=[]
 for(const item of doc.items.filter(i=>!i.hidden&&!i.stored&&i.asset!=='living-piano'&&accept(i)))for(const f of surfaces(item)){
  const p=surfacePlane(item,f.id),height=p.y+lift(item.id),
   distance=(height-ray.origin.y)/ray.direction.y
  if(distance<0)continue
  const x=ray.origin.x+ray.direction.x*distance,z=ray.origin.z+ray.direction.z*distance,
    a=p.angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a),
    dx=x-p.x,dz=z-p.z
  if(Math.abs(c*dx-s*dz)>p.w/2+margin||Math.abs(s*dx+c*dz)>p.d/2+margin)continue
  all.push({item,face:f.id,plane:p,x,z,distance})
 }
 return all.sort((a,b)=>a.distance-b.distance)
}
