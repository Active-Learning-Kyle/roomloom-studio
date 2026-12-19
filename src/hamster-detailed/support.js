import {Matrix4,Vector3} from 'three'

// Walk paths place the centre of the actor. At slope breaks the animated
// feet can be over a different board, or already over the horizontal floor.
const cache=new WeakMap(),samples=new WeakMap()
function boards(root,world){
 if(cache.has(world))return cache.get(world)
 const list=[]
 world.root.updateWorldMatrix(true,true)
 const local=new Matrix4().copy(root.matrixWorld).invert()
 world.root.traverse(o=>{
  if(!o.isMesh||!o.userData.walkSurface||o.geometry.type!=='RoundedBoxGeometry')return
  const g=o.geometry
  if(!g.boundingBox)g.computeBoundingBox()
  const m=local.clone().multiply(o.matrixWorld),top=new Vector3(0,g.boundingBox.max.y,0).applyMatrix4(m)
  const n=new Vector3(0,1,0).transformDirection(m)
  if(n.y<.45)return
  list.push({top,n,inv:m.invert(),box:g.boundingBox,reach:g.boundingBox.max.length()})
 })
 cache.set(world,list)
 return list
}
const point=new Vector3(),probe=new Vector3(),matrix=new Matrix4()
export function supportOnBoards(root,pet,a,world){
 if(!world||a.mountPitch||a.waterPhase||a.wheelPhase||a.contactBuddy||['held','dig','sandbath','nesting'].includes(a.behavior))return
 const near=boards(root,world).filter(({top,reach})=>Math.abs(top.y-a.y)<.021&&Math.hypot(top.x-a.x,top.z-a.z)<reach+.046)
 if(!near.length)return
 const body=pet.getObjectByName('New_awake_anatomical_continuous_target')
 if(!body)return
 body.updateWorldMatrix(true,false)
 matrix.copy(root.matrixWorld).invert().multiply(body.matrixWorld)
 let indices=samples.get(body.geometry)
 if(!indices){
  const set=new Set(body.userData.supportSamples)
  for(let i=0;i<body.geometry.attributes.position.count;i+=17)set.add(i)
  samples.set(body.geometry,indices=[...set])
 }
 let lift=0
 for(const i of indices){
  body.getVertexPosition(i,point).applyMatrix4(matrix)
  if(point.y>a.y+.016)continue
  const {x,y,z}=point
  const floor=world.height(x,z)+world.root.position.y
  if(floor<a.y+.009)lift=Math.max(lift,floor-y+.0003)
  for(const {top,n,inv,box} of near){
   const h=top.y-((x-top.x)*n.x+(z-top.z)*n.z)/n.y
   if(h-y+.0004<=lift||h>a.y+.016)continue
   probe.set(x,h,z).applyMatrix4(inv)
   if(probe.x>=box.min.x&&probe.x<=box.max.x&&probe.z>=box.min.z&&probe.z<=box.max.z)lift=h-y+.0004
  }
 }
 pet.position.y+=Math.min(.016,lift)
}
