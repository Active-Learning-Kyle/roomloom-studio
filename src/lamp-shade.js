import * as T from 'three'

// Shade meshes are collected from the real lamp, never from the item's
// nominal height or its full bounding box. Preserve their mesh identity even
// when the lamp is scaled, recolored, moved or copied.
export function markLampShade(root,item){
 root.updateMatrixWorld(true)
 const meshes=[]
 root.traverse(m=>{if(m.isMesh)meshes.push(m)})
 // The surveyed lamps have separate actual shade and pole primitives.
 for(const m of meshes){
  const name=m.material?.name||''
  if(/^finish-.*-lamp$/i.test(name))m.userData.lampShade=true
  if(item.asset==='living-lamp'||item.asset==='bed-lamp'){
   m.geometry.computeBoundingBox()
   const b=m.geometry.boundingBox
   // These are measured coordinates in the original, unscaled model.
   m.userData.lampShade=item.asset==='living-lamp'?b.min.y>1.2&&b.max.y>1.3:b.min.y>.15&&b.max.y>.3
  }
 }
 if(meshes.some(m=>m.userData.lampShade))return
 // For a custom/imported light with no authored shade marker, restrict
 // interaction to the lamp's luminous end instead of treating the pole as a switch.
 const bounds=new T.Box3().setFromObject(root),h=bounds.max.y-bounds.min.y
 if(!Number.isFinite(h)||h<=0)return
 for(const m of meshes){
  const b=new T.Box3().setFromObject(m)
  if(item.type==='ceilingLamp'?b.min.y<bounds.min.y+h*.45:b.min.y>bounds.min.y+h*.55)m.userData.lampShade=true
 }
}
export function lampShadeBounds(root,item){
 if(!root)return null
 root.updateWorldMatrix(true,true)
 const box=new T.Box3()
 root.traverse(m=>{if(m.isMesh&&m.userData.lampShade)box.union(new T.Box3().setFromObject(m))})
 if(!box.isEmpty())return box
 // Custom one-mesh photographic lamp: use only the luminous end.
 const b=new T.Box3().setFromObject(root),h=b.max.y-b.min.y
 if(!Number.isFinite(h)||h<=0)return null
 if(item.type==='ceilingLamp')b.max.y=b.min.y+h*.32
 else b.min.y=b.max.y-h*.25
 return b
}
export function lampShadeHit(root,item,mesh,point){
 if(!root||!mesh||!point)return false
 if(mesh.userData.lampShade)return true
 let marked=false
 root.traverse(m=>{if(m.isMesh&&m.userData.lampShade)marked=true})
 return !marked&&!!lampShadeBounds(root,item)?.containsPoint(point)
}
