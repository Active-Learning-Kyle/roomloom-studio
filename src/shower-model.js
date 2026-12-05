import * as T from 'three'
import { SHOWER_FIXED, SHOWER_PANELS, SHOWER_ORIGIN } from './shower-layout.js'

// This isolated procedural template supersedes the single-slide survey mesh.
// Using physical dimensions, metal/glass materials and separate movable groups
// keeps the published asset numeric and the rest of the surveyed GLB untouched.
export function showerModel(){
  const g=new T.Group();g.name='fixed-6'
  const materials={
    aluminium:new T.MeshStandardMaterial({color:new T.Color(.36625,.39676,.39157),metalness:.70,roughness:.32}),
    glass:new T.MeshStandardMaterial({color:new T.Color(.41254,.61050,.57112),metalness:.04,roughness:.14,transparent:true,opacity:.21,depthWrite:false,side:T.DoubleSide}),
    steel:new T.MeshStandardMaterial({color:new T.Color(.58408,.61721,.63076),metalness:.88,roughness:.16}),
    seal:new T.MeshStandardMaterial({color:'#444b48',roughness:.82}),
  }
  function add(parent,p){
    const size=p.max.map((v,k)=>v-p.min[k])
    const mid=p.min.map((v,k)=>(v+p.max[k])/2-SHOWER_ORIGIN[k])
    const geom=p.shape==='cylinder'?new T.CylinderGeometry(p.radius,p.radius,p.depth,32):new T.BoxGeometry(...size)
    const mesh=new T.Mesh(geom,materials[p.material])
    if(p.shape==='cylinder'){
      if(p.axis===0)mesh.rotation.z=Math.PI/2
      if(p.axis===2)mesh.rotation.x=Math.PI/2
    }
    mesh.position.set(...mid);parent.add(mesh)
  }
  for(const part of SHOWER_FIXED)add(g,part)
  for(const [key,parts] of Object.entries(SHOWER_PANELS)){
    const leaf=new T.Group();leaf.name=key;g.add(leaf)
    for(const part of parts)add(leaf,part)
  }
  return g
}
