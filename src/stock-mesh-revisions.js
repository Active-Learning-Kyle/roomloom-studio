import * as T from 'three'
import { INPUT_SPECS,inputPart } from './input-split.js'
// Extract exactly the component triangles from the published numeric mesh.
// No photos, imported images, external assets or user data participate.
function triangles(mesh, classify, consume){
  const g=mesh.geometry,p=g.attributes.position,n=g.attributes.normal,index=g.index
  if(!p||!n)return
  const m=mesh.matrixWorld,normalMatrix=new T.Matrix3().getNormalMatrix(m),v=new T.Vector3(),nv=new T.Vector3()
  const world=new Float32Array(p.count*3),normals=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m).toArray(world,i*3);nv.fromBufferAttribute(n,i).applyMatrix3(normalMatrix).normalize().toArray(normals,i*3)}
  const len=index?.count??p.count
  for(let k=0;k<len;k+=3){
    const a=index?index.getX(k):k,b=index?index.getX(k+1):k+1,c=index?index.getX(k+2):k+2
    const xyz=[a,b,c].map(i=>world.subarray(i*3,i*3+3))
    const kind=classify(xyz)
    consume(kind,[a,b,c],xyz,[a,b,c].map(i=>normals.subarray(i*3,i*3+3)))
  }
}
function emit(parent,material,pos,normal){
  if(!pos.length)return
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));g.computeBoundingBox()
  parent.add(new T.Mesh(g,material))
}
export function splitInputTemplates(templates){
  for(const [asset,s] of Object.entries(INPUT_SPECS)){
    const original=templates.get(asset);if(!original)continue
    original.updateMatrixWorld(true)
    const groups=new Map(s.parts.map(p=>{const g=new T.Group();g.name=p.asset;return [p.key,g]}))
    original.traverse(m=>{
      if(!m.isMesh)return
      const batches=new Map()
      triangles(m,pts=>{
        // The mat is its own shallow cuboid; the keyboard keycaps and mouse
        // reside above it. Distinct material primitives further separate them.
        const maxY=Math.max(...pts.map(p=>p[1])),z=pts.reduce((sum,p)=>sum+p[2],0)/3
        const key=asset==='closet-input'&&maxY<=.75251&&m.material.color.r<.2?'mat':inputPart(asset,maxY,z)
        // Keyboard bottom triangles can touch the mat plane. Keep them with
        // the keyboard shell when the whole primitive sits above the mat.
        return key
      },(key,_,pts,ns)=>{
        if(asset==='closet-input'&&key==='mat'){
          // Desk-pad bottom and sides extend across the surveyed pad. The
          // keyboard's low triangles use a different material (50).
          const b=m.geometry.boundingBox|| (m.geometry.computeBoundingBox(),m.geometry.boundingBox)
          if(b.min.y>.0049)key='keyboard'
        }
        const spec=s.parts.find(p=>p.key===key);if(!spec)return
        const batch=batches.get(key)||{p:[],n:[]};batches.set(key,batch)
        for(let j=0;j<3;j++){batch.p.push(...pts[j].map((v,d)=>v-spec.origin[d]));batch.n.push(...ns[j])}
      })
      for(const [k,b] of batches)emit(groups.get(k),m.material,b.p,b.n)
    })
    for(const p of s.parts)if(groups.get(p.key).children.length)templates.set(p.asset,groups.get(p.key))
  }
}
// The original living-room unit is the common template. The other two
// window openings face the opposite direction and their right edges differ.
export const WINDOW_AC={source:[2.4945,1.935,2.894],body:[.537,.432,.24],
  rooms:{bed:{center:[1.2665,1.835,-3.12],window:[.475,1.565],top:2.114,bottom:1.619},
         closet:{center:[2.6965,1.854,-3.12],window:[2.017,2.993],top:2.133,bottom:1.638}}}
const boxes={
  bed:[[.802,1.682,-3.223],[1.227,2.071,-2.950]],
  closet:[[2.307,1.679,-3.226],[2.773,2.091,-2.964]],
  living:[[2.225,1.718,2.737],[2.764,2.152,3.015]],
}
const inside=(p,b)=>p.every((v,k)=>v>=b[0][k]-.0002&&v<=b[1][k]+.0002)
export function reviseWindowUnits(root){
  root.updateMatrixWorld(true)
  const inv=root.matrixWorld.clone().invert(),v=new T.Vector3(),normal=new T.Vector3()
  const captures=[],edits=[]
  root.traverse(m=>{
    if(!m.isMesh)return
    const b=new T.Box3().setFromObject(m)
    if(!Object.values(boxes).some(([lo,hi])=>b.intersectsBox(new T.Box3(new T.Vector3(...lo),new T.Vector3(...hi)))))return
    const keep=[],copies={bed:{p:[],n:[]},closet:{p:[],n:[]}}
    let removed=0
    triangles(m,pts=>Object.keys(boxes).find(key=>pts.every(p=>inside(p,boxes[key]))),(kind,indices,pts,ns)=>{
      if(kind==='bed'||kind==='closet'){removed++;return}
      keep.push(...indices)
      if(kind!=='living')return
      for(const [room,info] of Object.entries(WINDOW_AC.rooms)){
        const target=info.center,src=WINDOW_AC.source,a=copies[room]
        for(let j=0;j<3;j++){
          const p=pts[j],n=ns[j]
          v.set(target[0]-(p[0]-src[0]),target[1]+p[1]-src[1],target[2]-(p[2]-src[2])).applyMatrix4(inv)
          normal.set(-n[0],n[1],-n[2]).transformDirection(inv)
          a.p.push(...v.toArray());a.n.push(...normal.toArray())
        }
      }
    })
    if(removed)edits.push({m,keep})
    for(const [k,batch] of Object.entries(copies))if(batch.p.length)captures.push({room:k,material:m.material,...batch})
  })
  if(!captures.length)return {removed:0,copied:0}
  for(const {m,keep} of edits){
    m.geometry=m.geometry.clone();m.geometry.setIndex(keep);m.geometry.computeBoundingBox();m.geometry.computeBoundingSphere()
  }
  for(const c of captures)emit(root,c.material,c.p,c.n)
  return {removed:edits.length,copied:captures.length}
}
// Pleated cloth leaves the new high-right AC grille uncovered. Narrow
// gathered mode sits at the opposite side, not over its air intake.
export function roomCurtainModel(item){
  const info=WINDOW_AC.rooms[item.room],g=new T.Group();g.name=item.id
  const color=item.room==='bed'?'#dfded5':'#e6e7e2'
  const mat=new T.MeshStandardMaterial({color,roughness:.95,side:T.DoubleSide})
  const unitLeft=info.center[0]-WINDOW_AC.body[0]/2
  const [left,right]=info.window,base=item.y,zh=item.z
  const maxY=info.top-.025,shortY=info.bottom-.035
  function cloth(group,x0,x1,top,folds,phase=0){
    if(x1-x0<.001)return
    const rows=12,cols=Math.max(24,folds*8),pos=[],indices=[]
    for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
      const u=j/cols,v=i/rows,x=x0+(x1-x0)*u
      const z=zh+.015+.016*Math.cos(u*folds*Math.PI*2+phase)*(1-.25*v)
      pos.push(x-item.x,(base+(top-base)*v)-item.y,z-item.z)
      if(i<rows&&j<cols){const k=i*(cols+1)+j;indices.push(k,k+1,k+cols+1,k+1,k+cols+2,k+cols+1)}
    }
    const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setIndex(indices);geom.computeVertexNormals()
    group.add(new T.Mesh(geom,mat))
  }
  const closed=new T.Group();closed.name='curtain-closed'
  cloth(closed,left,unitLeft-.01,maxY,7)
  cloth(closed,unitLeft-.01,right,shortY,7)
  const open=new T.Group();open.name='curtain-open'
  cloth(open,left,left+.25,maxY,12)
  g.add(closed,open);open.visible=false
  return g
}
