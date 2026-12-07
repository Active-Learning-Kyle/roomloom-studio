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

// Orthographic visual hull: a cell survives only if each supplied silhouette
// contains its projection. Coordinates: front looks towards -Z, right toward -X,
// back is horizontally mirrored; top image's top is the rear of the object.
export function visualHullGeometry(masks) {
  const N=32, occupied=new Uint8Array(N*N*N)
  const bit=(m,u,v)=>!m||!!(parseInt(m[v*8+(u>>2)],16)&(1<<(u%4)))
  const at=(x,y,z)=>x>=0&&y>=0&&z>=0&&x<N&&y<N&&z<N&&occupied[x+N*(z+N*y)]
  let count=0
  for(let y=0;y<N;y++)for(let z=0;z<N;z++)for(let x=0;x<N;x++)
    if(bit(masks.front,x,N-1-y)&&bit(masks.side,N-1-z,N-1-y)&&bit(masks.back,N-1-x,N-1-y)&&bit(masks.top,x,z)){occupied[x+N*(z+N*y)]=1;count++}
  if(!count)throw Error('Inconsistent silhouettes')
  const points=[],indices=[]
  const faces=[
    [[-1,0,0],[[0,0,0],[0,0,1],[0,1,1],[0,1,0]]],
    [[1,0,0],[[1,0,1],[1,0,0],[1,1,0],[1,1,1]]],
    [[0,-1,0],[[0,0,1],[0,0,0],[1,0,0],[1,0,1]]],
    [[0,1,0],[[0,1,0],[0,1,1],[1,1,1],[1,1,0]]],
    [[0,0,-1],[[1,0,0],[0,0,0],[0,1,0],[1,1,0]]],
    [[0,0,1],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]]]
  for(let y=0;y<N;y++)for(let z=0;z<N;z++)for(let x=0;x<N;x++)if(at(x,y,z)){
    for(const [[dx,dy,dz],corners] of faces)if(!at(x+dx,y+dy,z+dz)){
      const i=points.length/3
      for(const [a,b,c] of corners)points.push((x+a)/N-.5,(y+b)/N,(z+c)/N-.5)
      indices.push(i,i+1,i+2,i,i+2,i+3)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingBox()
  return g
}
