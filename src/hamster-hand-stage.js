// Original solid, sculpted virtual hand props for the cozy game. The skin
// surface is a welded implicit mesh (not an extruded silhouette). Local
// +Y is the palm surface, -Z is the fingertips, +Z the wrist.
import * as T from 'three'
const V=(x,y,z)=>new T.Vector3(x,y,z)
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
export const smoothStep=t=>{const p=clamp(t);return p*p*(3-2*p)}
const mix=(a,b,t)=>a+(b-a)*t
const smin=(a,b,k)=>Math.min(a,b)-Math.max(0,k-Math.abs(a-b))**2/(4*k)
const cache=new Map()
const fingers=[
 {x:-.026,knuckle:-.026,len:.064,r:.010},
 {x:-.007,knuckle:-.030,len:.074,r:.0103},
 {x:.013,knuckle:-.027,len:.066,r:.0094},
 {x:.031,knuckle:-.019,len:.050,r:.0082}
]
function handParts(kind){
 const parts=[]
 const ell=(x,y,z,rx,ry,rz,k=.005)=>parts.push({ell:true,x,y,z,rx,ry,rz,k})
 const tube=(a,b,ra,rb,k=.0032)=>{let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];parts.push({a,dx,dy,dz,inv:1/(dx*dx+dy*dy+dz*dz),ra,rb,k})}
 // The muscular palm, thenar pad, little-finger side and wrist overlap
 // seamlessly. Their upper surface has a shallow central receiving area.
 ell(0,-.014,.021,.043,.0185,.054,.007)
 ell(-.028,-.009,.032,.020,.015,.038,.006)
 ell(.029,-.009,.027,.015,.014,.034,.005)
 ell(0,-.018,.088,.029,.016,.037,.007)
 const thumb=kind==='palm'?[[-.034,-.010,.035],[-.052,-.006,.013],[-.061,.000,-.010],[-.059,.006,-.020]]:kind==='pinch'?[[-.034,-.010,.035],[-.049,.003,.001],[-.042,.010,-.045],[-.028,.011,-.078]]:[[-.034,-.010,.035],[-.047,.002,.010],[-.035,.017,-.009],[-.025,.021,-.023]]
 for(let i=0;i<thumb.length-1;i++)tube(thumb[i],thumb[i+1],[.014,.012,.010][i],[.012,.010,.0086][i],.0045)
 for(let i=0;i<4;i++){
  const f=fingers[i],x=f.x,z=f.knuckle,r=f.r
  const straight=kind==='palm'||kind==='point'&&i===0||kind==='pinch'&&i===0
  const a=[x,-.007,z+.006],b=[x+(i-.9)*.001,-.003,z-f.len*.42]
  const c=straight?[x+(i-.8)*.002,.001,z-f.len*.75]:[x,.017,z-f.len*.44]
  const d=straight?[c[0],.002,z-f.len]:[x+.002,.029,z-f.len*.24]
  tube(a,b,r*1.13,r,.0046);tube(b,c,r,r*.84,.0026);tube(c,d,r*.84,r*.70,.0024)
 }
 return parts
}
function field(parts,x,y,z){let result=10
 for(const p of parts){let d
  if(p.ell)d=Math.min(p.rx,p.ry,p.rz)*(Math.hypot((x-p.x)/p.rx,(y-p.y)/p.ry,(z-p.z)/p.rz)-1)
  else{const ax=x-p.a[0],ay=y-p.a[1],az=z-p.a[2],t=clamp((ax*p.dx+ay*p.dy+az*p.dz)*p.inv);d=Math.hypot(ax-p.dx*t,ay-p.dy*t,az-p.dz*t)-mix(p.ra,p.rb,t)}
  result=smin(result,d,p.k)
 }return result
}
const TETS=[[0,5,1,6],[0,1,2,6],[0,2,3,6],[0,3,7,6],[0,7,4,6],[0,4,5,6]]
const CORNERS=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]]
function sculpt(kind){
 if(cache.has(kind))return cache.get(kind).clone()
 const parts=handParts(kind),lo=[-.076,-.047,-.116],hi=[.055,.047,.128],step=.0032,N=hi.map((u,i)=>Math.ceil((u-lo[i])/step)+1),[nx,ny,nz]=N,values=new Float32Array(nx*ny*nz),at=(x,y,z)=>(z*ny+y)*nx+x
 for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)values[at(x,y,z)]=field(parts,lo[0]+x*step,lo[1]+y*step,lo[2]+z*step)
 const positions=[],indices=[],edgeMap=new Map()
 const coords=i=>{let x=i%nx,y=Math.floor(i/nx)%ny,z=Math.floor(i/(nx*ny));return [lo[0]+x*step,lo[1]+y*step,lo[2]+z*step]}
 function edge(a,b){let key=a<b?a+':'+b:b+':'+a,n=edgeMap.get(key);if(n!==undefined)return n
  const u=coords(a),v=coords(b),t=values[a]/(values[a]-values[b]);n=positions.length/3;positions.push(...u.map((x,i)=>mix(x,v[i],t)));edgeMap.set(key,n);return n
 }
 function tri(a,b,c,outside){const A=V(...positions.slice(a*3,a*3+3)),B=V(...positions.slice(b*3,b*3+3)),C=V(...positions.slice(c*3,c*3+3)),n=B.clone().sub(A).cross(C.clone().sub(A));if(n.dot(V(...coords(outside)).sub(A))<0)[b,c]=[c,b];indices.push(a,b,c)}
 for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
  const v=CORNERS.map(([a,b,c])=>at(x+a,y+b,z+c));if(v.every(i=>values[i]<0)||v.every(i=>values[i]>=0))continue
  for(const t of TETS){const ins=[],out=[];for(const j of t)(values[v[j]]<0?ins:out).push(v[j]);if(!ins.length||!out.length)continue
   if(ins.length===1){tri(...out.map(o=>edge(ins[0],o)),out[0]);continue}
   if(out.length===1){tri(...ins.map(i=>edge(i,out[0])),out[0]);continue}
   const [a,b,c,d]=[edge(ins[0],out[0]),edge(ins[0],out[1]),edge(ins[1],out[0]),edge(ins[1],out[1])];tri(a,b,c,out[0]);tri(b,d,c,out[1])
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);const normals=[];for(let i=0;i<positions.length;i+=3){const [x,y,z]=positions.slice(i,i+3),e=.0005,n=V(field(parts,x+e,y,z)-field(parts,x-e,y,z),field(parts,x,y+e,z)-field(parts,x,y-e,z),field(parts,x,y,z+e)-field(parts,x,y,z-e)).normalize();normals.push(n.x,n.y,n.z)}g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.computeBoundingBox()
 if(kind==='palm'){
  // Continuous skin morph: fingers rise and cup ONLY after the hamster is
  // on the palm. No joint splits, rigid board or sweeping through the pet.
  const m=[],morphNormals=[],warp=(x,y,z)=>{const tip=smoothStep((-z-.034)/.072),side=smoothStep((Math.abs(x)-.029)/.027);return V(x*(1-.13*tip),y+tip*.040+side*.022*smoothStep((.066-z)/.060),z+.024*tip)}
  for(let i=0;i<positions.length;i+=3){const [x,y,z]=positions.slice(i,i+3),v=warp(x,y,z),e=.0005,dx=warp(x+e,y,z).sub(warp(x-e,y,z)).multiplyScalar(.5/e),dy=V(0,1,0),dz=warp(x,y,z+e).sub(warp(x,y,z-e)).multiplyScalar(.5/e),j=new T.Matrix3().set(dx.x,dy.x,dz.x,dx.y,dy.y,dz.y,dx.z,dy.z,dz.z).invert().transpose(),normal=V(...normals.slice(i,i+3)).applyMatrix3(j).normalize();m.push(...v.toArray());morphNormals.push(...normal.toArray())}
  g.morphAttributes.position=[new T.Float32BufferAttribute(m,3)];g.morphAttributes.normal=[new T.Float32BufferAttribute(morphNormals,3)]
 }
 cache.set(kind,g);return g.clone()
}
function cuff(g){
 // Closed-volume knit sleeve with a tapered wrist, no exposed hollow ring.
 // The continuous palm/wrist penetrates the closed inner layer slightly;
 // the cloth forearm extends beyond the game's restricted POV frame.
 const profile=[[0,.071],[.026,.071],[.032,.079],[.037,.103],[.040,.150],[.045,.230],[.050,.340],[.057,.460],[.060,.690],[.064,.840],[0,.844]].map(p=>new T.Vector2(...p))
 const sleeve=new T.Mesh(new T.LatheGeometry(profile,40),new T.MeshStandardMaterial({color:'#dfceb0',roughness:.95}));sleeve.rotation.x=Math.PI/2;sleeve.scale.z=.79;sleeve.position.y=-.018;sleeve.name='solid continuous knit forearm';g.add(sleeve)
 const cuffMat=new T.MeshStandardMaterial({color:'#e9dbc2',roughness:.92})
 for(let i=0;i<9;i++){const t=new T.Mesh(new T.TorusGeometry(.031+.00053*i,.00075,6,36),cuffMat);t.position.set(0,-.018,.078+i*.003);t.scale.y=.79;g.add(t)}
 // Fine longitudinal knit seams over the fabric; supported by the sleeve.
 for(let j=0;j<16;j++){const a=j*Math.PI/8,k=new T.CatmullRomCurve3([.113,.20,.30,.40,.455].map(z=>V(Math.cos(a)*(.036+(z-.113)*.060),-.018+Math.sin(a)*(.036+(z-.113)*.060)*.79,z)));const rib=new T.Mesh(new T.TubeGeometry(k,12,.00065,5,false),cuffMat);g.add(rib)}
}
function make(kind){
 const g=new T.Group(),skin=new T.MeshStandardMaterial({color:'#e9bfa8',roughness:.76})
 const body=new T.Mesh(sculpt(kind),skin);body.name='continuous-sculpted-palm';g.add(body);cuff(g)
 g.traverse(o=>{o.raycast=()=>{}});return g
}
export function virtualPalm(side='right',size=.82){const g=make('palm');g.name='virtual-palm-observation-hand-'+side;g.scale.set(side==='left'?-size:size,size,size);return g}
export function dualPalms(){const left=virtualPalm('left',.68),right=virtualPalm('right',.68);left.name='left supporting palm with continuous sleeve';right.name='right supporting palm with continuous sleeve';return {left,right}}
export function cupPalm(g,value){const body=g.getObjectByName('continuous-sculpted-palm');if(body?.morphTargetInfluences)body.morphTargetInfluences[0]=clamp(value)}
// The pivot for a second hand is the tip of its extended index finger.
// Moving this pivot to the pet surface makes actual contact measurable.
export function virtualGestureHand(kind='point'){
 const outer=new T.Group(),g=make(kind==='snack'?'pinch':'point');outer.name='sculpted-'+kind+'-hand';g.position.set(.026,-.004,.096);outer.add(g);outer.scale.setScalar(.66);return outer
}
export function virtualGripHand(){const g=make('grip');g.name='sculpted-gripping-hand';g.scale.setScalar(.58);return g}
export function holdGeometry(pad){
 return {pad:{...pad},board:{x:pad.x,y:pad.y+.019,z:pad.z+.041},outer:{x:pad.x,y:pad.y+.059,z:.274}}
}
export function blendPoint(a,b,t){const p=smoothStep(t);return {x:a.x+(b.x-a.x)*p,y:a.y+(b.y-a.y)*p,z:a.z+(b.z-a.z)*p}}
