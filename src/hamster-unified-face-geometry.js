import * as T from 'three'
import {palettes,smoothstep} from './hamster-sculpt-spec.js'
export function earGeometry(color){
 const [fur,back]=palettes[color],outside=new T.Color(fur),edge=new T.Color('#b39985'),pink=new T.Color('#d6a8a3')
 const pos=[],col=[],idx=[],segments=24,steps=5
 // A smooth, rounded cartilage cup with a recessed pink interior and
 // fur-colored convex back. Both surfaces meet at the rounded rim.
 for(let side=0;side<2;side++)for(let k=0;k<=steps;k++){
  const r=k/steps
  for(let j=0;j<segments;j++){
   const a=j/segments*Math.PI*2,x=Math.cos(a)*r*.76,y=Math.sin(a)*r*.83
   const z=side===0?-.21*Math.sqrt(Math.max(0,1-r*r))+.10*r*r:-.035+.135*r*r
   pos.push(x,y,z)
   const c=side===0?outside.clone():pink.clone().lerp(edge,smoothstep(.63,.84,r)).lerp(outside,smoothstep(.81,.98,r));col.push(c.r,c.g,c.b)
  }
 }
 const stride=(steps+1)*segments
 for(let s=0;s<2;s++)for(let k=0;k<steps;k++)for(let j=0;j<segments;j++){
  const a=s*stride+k*segments+j,b=s*stride+k*segments+(j+1)%segments,c=a+segments,d=b+segments
  if(s===0)idx.push(a,c,b,b,c,d);else idx.push(a,b,c,b,d,c)
 }
 for(let j=0;j<segments;j++){
  const a=steps*segments+j,b=steps*segments+(j+1)%segments;idx.push(a,b,a+stride,b,b+stride,a+stride)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals()
 return g
}
