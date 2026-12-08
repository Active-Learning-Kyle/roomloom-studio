// Reproducible precomputation of the approved sculpted skins. No photo assets.
import * as T from 'three'
import {MarchingCubes} from 'three/addons/objects/MarchingCubes.js'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {writeFileSync} from 'node:fs'
import {palettes,smoothstep,sculptSpec} from '../src/hamster-sculpt-spec.js'
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25}
const sd=(x,y,z,l)=>Math.min(...l.r)*(Math.hypot((x-l.p[0])/l.r[0],(y-l.p[1])/l.r[1],(z-l.p[2])/l.r[2])-1)
const mat=c=>new T.MeshStandardMaterial({color:c})
function bodyGeo(spec){
 const N=44,range={cx:0,cy:4.0,cz:0,sx:3.65,sy:4.5,sz:4.65}
 const mc=new MarchingCubes(N,mat('#ffffff'),false,false,35000);mc.isolation=0
 for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const X=(x/N*2-1)*range.sx,Y=(y/N*2-1)*range.sy+range.cy,Z=(z/N*2-1)*range.sz
  let d=100
  for(const l of spec.shapes)d=smin(d,sd(X,Y,Z,l),l.k)
  // High-frequency detail is kept very small: a unified sculpt, not
  // disconnected fur bumps. Bump texture supplies the visible fine grain.
  d+=.008*Math.sin(X*15+Y*8+Z*11)*Math.sin(Y*21-Z*13)
  mc.field[x+y*N+z*N*N]=-d
 }
 mc.update()
 const pos=mc.geometry.attributes.position.array.slice(0,mc.count*3)
 for(let i=0;i<pos.length;i+=3){pos[i]=pos[i]*range.sx;pos[i+1]=pos[i+1]*range.sy+range.cy;pos[i+2]=pos[i+2]*range.sz}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g=mergeVertices(g,1e-4)
 // Smooth the marching-cube sampling lattice without reducing the
 // sculpt's silhouette. A single welded indexed skin is preserved.
 const pp=g.attributes.position,adj=Array.from({length:pp.count},()=>new Set()),ix=g.index.array
 for(let k=0;k<ix.length;k+=3){const a=ix[k],b=ix[k+1],c=ix[k+2];adj[a].add(b).add(c);adj[b].add(a).add(c);adj[c].add(a).add(b)}
 for(let pass=0;pass<2;pass++){
  const old=pp.array.slice()
  for(let n=0;n<pp.count;n++){
   if(!adj[n].size)continue
   let x=0,y=0,z=0;for(const v of adj[n]){x+=old[v*3];y+=old[v*3+1];z+=old[v*3+2]}
   pp.setXYZ(n,old[n*3]*.65+x/adj[n].size*.35,old[n*3+1]*.65+y/adj[n].size*.35,old[n*3+2]*.65+z/adj[n].size*.35)
  }
 }
 g.computeVertexNormals();g.computeBoundingBox()
 mc.geometry.dispose();mc.material.dispose()
 return g
}
const geoCache=new Map()
function coloredBody(spec,color){
 const k=spec.style+spec.pose
 if(!geoCache.has(k))geoCache.set(k,bodyGeo(spec))
 const g=geoCache.get(k).clone(),p=g.attributes.position,N=p.count,colors=new Float32Array(N*3),uv=new Float32Array(N*2),
  [coat,dorsal,cream,cheek]=palettes[color].map(x=>new T.Color(x)),pink=new T.Color('#d9a49d')
 for(let i=0;i<N;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),abs=Math.abs(x)
  const face=spec.pose==='upright'?smoothstep(3.8,5.8,y):smoothstep(.4,2.7,z)
  const front=spec.pose==='upright'?smoothstep(-.12,1.34,z):1-smoothstep(1.28,2.7,y)
  const belly=spec.pose==='upright'?front*(1-smoothstep(3.7,5.45,y)):front*(1-smoothstep(1.4,2.75,y))
  const cheekMask=spec.pose==='upright'?Math.exp(-(((abs-1)*.78)**2+((y-4.85)*1.28)**2+((z-2.12)*.85)**2))*.96:Math.exp(-(((abs-.9)*.8)**2+((y-(spec.pose==='sleep'?1.76:2.26))*1.28)**2+((z-(spec.pose==='sleep'?2.35:2.89))*.82)**2))*.96
  const back=spec.pose==='upright'?(1-smoothstep(-1.2,.2,z))*.62:smoothstep(2.72,3.9,y)*(1-smoothstep(1.1,2.8,z))*.65
  const stripe=spec.pose==='upright'?face*(1-smoothstep(.18,.72,abs))*smoothstep(5.6,6.8,y)*.43:smoothstep(3.45,4.2,y)*(1-smoothstep(.22,.85,abs))*.44
  let c=coat.clone().lerp(dorsal,Math.max(back,stripe)).lerp(cream,Math.max(belly,cheekMask)).lerp(cheek,cheekMask*.13)
  let paw=0
  for(const l of spec.shapes.filter(o=>o.kind==='pink')){
   const v=Math.hypot((x-l.p[0])/l.r[0],(y-l.p[1])/l.r[1],(z-l.p[2])/l.r[2])
   paw=Math.max(paw,(1-smoothstep(.96,1.52,v))*.91)
  }
  c.lerp(pink,paw)
  const grain=Math.sin(x*28.3+y*32.5+z*13.1)*Math.sin(z*41-y*17)*.022
  c.multiplyScalar(1+grain);colors.set([c.r,c.g,c.b],i*3);uv.set([Math.atan2(x,z)/(2*Math.PI)+.5,y/7.7],i*2)
 }
 g.setAttribute('color',new T.BufferAttribute(colors,3));g.setAttribute('uv',new T.BufferAttribute(uv,2))
 return g
}

const b64=x=>Buffer.from(x.buffer,x.byteOffset,x.byteLength).toString('base64')
const data={}
for(const pose of ['quad','upright','sleep']){
 const spec=sculptSpec('A',pose),g=coloredBody(spec,'gold'),pos=g.attributes.position.array;
 const colors={};for(const c of ['gold','white','gray']){const geo=coloredBody(spec,c);colors[c]=b64(Uint8Array.from(geo.attributes.color.array,x=>Math.round(Math.max(0,Math.min(1,x))*255)));geo.dispose()}
 data[pose]={p:b64(Int16Array.from(pos,x=>Math.round(x*4096))),i:b64(Uint16Array.from(g.index.array)),colors};
 console.log(pose,g.attributes.position.count,'vertices',g.index.count/3,'triangles');g.dispose()
}
writeFileSync(new URL('../src/hamster-sculpt-data.js',import.meta.url),'// Generated via tools/generate-hamster-sculpt.mjs; approved A skins.\nexport const sculptData='+JSON.stringify(data)+'\n')
