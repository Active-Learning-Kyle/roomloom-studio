import * as T from 'three'

function boundsAt(profile,y) {
  const half=profile.length/2,left=profile.slice(0,half),right=profile.slice(half).reverse()
  function interpolate(points){
    const j=points.findIndex(p=>p[1]>=y)
    if(j<=0)return points[j<0?points.length-1:0][0]
    const a=points[j-1],b=points[j],f=(y-a[1])/Math.max(.0001,b[1]-a[1])
    return a[0]+f*(b[0]-a[0])
  }
  return [interpolate(left),interpolate(right)]
}
// Intersect the front and side row envelopes with rounded elliptical cross-sections.
// This is a bounded, editable approximation and never stores the input image.
export function twoViewGeometry(front,side) {
  const sides=40, rows=40, p=[], indices=[]
  for(let j=0;j<=rows;j++){
    const y=j/rows,[l,r]=boundsAt(front,1-y),[n,s]=boundsAt(side,1-y)
    for(let k=0;k<=sides;k++){
      const a=k/sides*Math.PI*2
      p.push((l+r-1)/2+Math.max(.001,r-l)/2*Math.cos(a),y,(n+s-1)/2+Math.max(.001,s-n)/2*Math.sin(a))
      if(j<rows&&k<sides){
        const i=j*(sides+1)+k
        indices.push(i,i+sides+1,i+1,i+1,i+sides+1,i+sides+2)
      }
    }
  }
  for(const j of [0,rows]){
    const at=j*(sides+1),idx=p.length/3,[l,r]=boundsAt(front,1-j/rows),[n,s]=boundsAt(side,1-j/rows)
    p.push((l+r-1)/2,j/rows,(n+s-1)/2)
    for(let k=0;k<sides;k++){
      if(j===0)indices.push(idx,at+k,at+k+1)
      else indices.push(idx,at+k+1,at+k)
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));geometry.setIndex(indices);geometry.computeVertexNormals()
  return geometry
}
