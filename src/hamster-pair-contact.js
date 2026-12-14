import * as T from 'three'
import {breedSpec} from './hamster-appearance.js'
import hull from './hamster-pair-hull.js'
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
function dims(a){
 const spec=breedSpec(a.breed)
 return {height:(.105*.35725/(4.189*.58))*a.scale*spec.size,width:.4+.6*spec.width,depth:.4+.6*spec.length}
}
// Lookup a distance to the actual hindquarter surface in the recipient's
// local coordinates. The table and the two support hulls are authored offline.
function back(x,y){
 const u=clamp(Math.abs(x)*52,0,76.999),v=clamp(y*52,0,132.999)
 const i=u|0,j=v|0,dx=u-i,dy=v-j,a=hull.rear[i],b=hull.rear[i+1]
 const near=Math.max(a[j],b[j],a[j+1],b[j+1])
 if(near<0)return -10
 if(Math.min(a[j],b[j],a[j+1],b[j+1])<0)return near
 return (1-dy)*((1-dx)*a[j]+dx*b[j])+dy*((1-dx)*a[j+1]+dx*b[j+1])
}
// Derive one shared pose from the authored weight transfer, before fur generation.
// Tilt both full arms with the thorax. Carry the haunches forward as weight settles.
const offset=1.075228204558791, key='Pair support'
const ease=(l,h,x)=>{let t=clamp((x-l)/(h-l),0,1);return t*t*(3-2*t)}
let surface=null,baseFeet=null
const cache=new Map()
export function preparePairSupport(group){
 const c=Math.cos(14*Math.PI/180),s=Math.sin(14*Math.PI/180)
 const floor=-.0981109621906433
 cache.clear()
 group.traverse(mesh=>{
  if(!mesh.isMesh||mesh.morphTargetInfluences?.length!==63)return
  const g=mesh.geometry,base=g.attributes.position,shape=g.morphAttributes.position[5]
  const target=base.clone(),body=mesh.name.startsWith('New_awake')
  const P=new T.Vector3(),B=new T.Vector3(),raw=[]
  for(let i=0;i<base.count;i++){
   B.fromBufferAttribute(base,i).add(mesh.position)
   P.fromBufferAttribute(shape,i).add(B)
   const h=P.y*c+P.z*s-floor
   let r=P.z*c-P.y*s
   if(body){
    const flank=Math.exp(-(((h-.74)/.46)**2))*ease(-.06,-.99,r)*(1-ease(.08,.90,Math.abs(P.x)))*ease(.04,.61,h)*(1-ease(.04,.24,-B.z-.07548))
    r-=.354*flank
    raw.push([Math.abs(P.x),h,r+offset,(B.y<.255&&B.z<-.70)?1:0])
   }
   target.setXYZ(i,P.x-B.x,h-B.y,r-B.z)
  }
  const work=new T.BufferGeometry();work.setIndex(g.index)
  const coords=target.clone()
  for(let i=0;i<coords.array.length;i++)coords.array[i]+=base.array[i]
  work.setAttribute('position',coords);work.computeVertexNormals()
  const normals=work.attributes.normal.clone()
  for(let i=0;i<normals.array.length;i++)normals.array[i]-=g.attributes.normal.array[i]
  normals.name=target.name=key
  g.morphAttributes.position.push(target);g.morphAttributes.normal.push(normals)
  mesh.morphTargetDictionary[key]=63;mesh.morphTargetInfluences.push(0);work.dispose()
  if(body){
   // Cache only the front-facing envelope and supporting pads.
   baseFeet=raw.filter(([x,h])=>h<.64)
   surface=raw.filter(([x,h,r])=>r<.81&&h<3.96)
  }
 })
}
function resolve(A,B,angle){
 const ratio=B.height/A.height,s=Math.sin(angle),c=Math.cos(angle)
 let floor=-Infinity
 for(const [x,y,z] of baseFeet)floor=Math.max(floor,-y*c-s*z*A.depth)
 let body=-Infinity,low=-Infinity,paws=-Infinity
 const w=A.width/(B.width*ratio)
 for(const [x,y,z,paw] of surface){
  const h=(y*c+s*z*A.depth+floor)/ratio
  if(h<0||h>2.49||x*w>1.42)continue
  const gap=back(x*w,h)*ratio*B.depth-(z*c*A.depth-y*s)
  body=Math.max(body,gap)
  if(h>=.43&&h<=1.21&&x*w<.28)low=Math.max(low,gap)
  if(paw)paws=Math.max(paws,gap)
 }
 return {angle,floor,gap:body,lowerGap:body-low,pawGap:body-paws}
}
function solve(A,B){
 const ratio=B.height/A.height
 const sig=[A.width,A.depth,B.width,B.depth,ratio.toFixed(6)].join('/')
 let hit=cache.get(sig)
 if(hit)return hit
 const target=clamp(36*(1-ratio),-22,23)
 let best=Infinity
 for(const deg of [target,0,-6,6,-12,12,-18,18,-23,23]){
  const q=resolve(A,B,deg*Math.PI/180)
  const cost=q.lowerGap*5+Math.min(.52,q.pawGap)*.55+Math.abs(deg-target)*.003
  if(cost<best){best=cost;hit=q}
  if(q.lowerGap<.004&&q.pawGap<.07)break
 }
 if(cache.size>128)cache.clear()
 cache.set(sig,hit)
 return hit
}
export function mountContact(a,b,lift,pulse){
 const A=dims(a),B=dims(b),wait=2.26*(A.depth*A.height+B.depth*B.height)
 if(!surface)return {wait,gap:wait,ready:false,shift:0,pitch:0,height:0}
 const q=solve(A,B)
 const shift=Math.min(A.height,B.height)*.143*pulse
 return {wait,gap:(q.gap+.004)*A.height,shift,ready:true,pitch:q.angle,height:q.floor*A.height,lowerGap:q.lowerGap,pawGap:q.pawGap}
}
