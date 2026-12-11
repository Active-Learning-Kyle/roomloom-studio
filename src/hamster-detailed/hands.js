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
 {x:-.025,knuckle:-.026,len:.070,r:.010},
 {x:-.006,knuckle:-.030,len:.082,r:.0102},
 {x:.014,knuckle:-.026,len:.074,r:.0095},
 {x:.032,knuckle:-.018,len:.055,r:.0083}
]
function handParts(kind){
 const parts=[]
 const ell=(x,y,z,rx,ry,rz,k=.005)=>parts.push({ell:true,x,y,z,rx,ry,rz,k})
 const tube=(a,b,ra,rb,k=.0032)=>{let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];parts.push({a,dx,dy,dz,inv:1/(dx*dx+dy*dy+dz*dz),ra,rb,k})}
 // The muscular palm, thenar pad, little-finger side and wrist overlap
 // seamlessly. Their upper surface has a shallow central receiving area.
 ell(0,-.015,.019,.041,.019,.054,.006)
 ell(-.028,-.005,.032,.021,.019,.036,.007)
 ell(.029,-.008,.028,.015,.016,.034,.005)
 ell(0,-.018,.088,.029,.016,.037,.007)
 const thumb=kind==='palm'?[[-.032,-.010,.037],[-.053,-.002,.008],[-.061,.014,-.019],[-.061,.023,-.037]]:kind==='pinch'?[[-.027,-.002,.035],[-.051,.004,.003],[-.064,.017,-.030],[-.048,.028,-.062]]:[[-.034,-.010,.035],[-.050,.003,.012],[-.040,.012,-.003],[-.029,.024,.009]]
 for(let i=0;i<thumb.length-1;i++){
  if(kind==='pinch')tube(thumb[i],thumb[i+1],[.018,.015,.012][i],[.015,.012,.0104][i],i===0?.006:.003)
  else tube(thumb[i],thumb[i+1],[.014,.012,.010][i],[.012,.010,.0086][i],.004)
 }
 if(kind==='pinch'){ell(-.039,.000,.021,.021,.019,.030,.007);ell(-.057,.009,-.004,.014,.014,.023,.005)}
 for(let i=0;i<4;i++){
  const f=fingers[i],x=f.x,z=f.knuckle,r=f.r
  const a=[x,-.008,z+.009];let b,c,d
  if(kind==='palm'){
   const spread=(i-1.5)*.003
   b=[x+spread*.45,-.003,z-f.len*.43];c=[x+spread*.80,.005,z-f.len*.76];d=[x+spread,.012+(i===3?.006:0),z-f.len]
  }else if(kind==='pinch'&&i===0){
   b=[-.028,-.007,-.043];c=[-.036,-.002,-.060];d=[-.047,.005,-.068]
  }else if(kind==='pet'&&i===0){
   b=[x,-.003,z-f.len*.42];c=[x,.013,z-f.len*.70];d=[x,.027,z-f.len*.83]
  }else{
   b=[x,.000,z-f.len*.42];c=[x,.016+i*.002,z-f.len*.52];d=[x+.002,.029+i*.001,z-f.len*.28]
  }
  tube(a,b,r*1.10,r,.0039);tube(b,c,r,r*.85,.002);tube(c,d,r*.85,r*.76,.0018)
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
 const parts=handParts(kind),lo=[-.093,-.050,-.126],hi=[.059,.064,.128],step=.0025,N=hi.map((u,i)=>Math.ceil((u-lo[i])/step)+1),[nx,ny,nz]=N,values=new Float32Array(nx*ny*nz),at=(x,y,z)=>(z*ny+y)*nx+x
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
  const m=[],morphNormals=[],warp=(x,y,z)=>{const tip=smoothStep((-z-.034)/.072),side=smoothStep((Math.abs(x)-.029)/.027);return V(x*(1-.13*tip),y+tip*.023+side*.011*smoothStep((.066-z)/.060),z+.014*tip)}
  for(let i=0;i<positions.length;i+=3){const [x,y,z]=positions.slice(i,i+3),v=warp(x,y,z),e=.0005,dx=warp(x+e,y,z).sub(warp(x-e,y,z)).multiplyScalar(.5/e),dy=V(0,1,0),dz=warp(x,y,z+e).sub(warp(x,y,z-e)).multiplyScalar(.5/e),j=new T.Matrix3().set(dx.x,dy.x,dz.x,dx.y,dy.y,dz.y,dx.z,dy.z,dz.z).invert().transpose(),normal=V(...normals.slice(i,i+3)).applyMatrix3(j).normalize();m.push(...v.toArray());morphNormals.push(...normal.toArray())}
  g.morphAttributes.position=[new T.Float32BufferAttribute(m,3)];g.morphAttributes.normal=[new T.Float32BufferAttribute(morphNormals,3)]
 }

 if(kind==='pinch'){
  // Two anatomically weighted joint rotations. Pivot the distal index
  // and thumb phalanges around their own joints, not the entire hand.
  const morphs=[],morphNormals=[];
  for(const [key,angle] of [['close-pinch',-.13],['open-pinch',.25]]){
   const points=[],ns=[],warp=(x,y,z)=>jointWarp(x,y,z,angle)
   for(let k=0;k<positions.length;k+=3){
    const [x,y,z]=positions.slice(k,k+3),v=warp(x,y,z),e=.0005,
     dx=warp(x+e,y,z).sub(warp(x-e,y,z)).multiplyScalar(.5/e),
     dy=warp(x,y+e,z).sub(warp(x,y-e,z)).multiplyScalar(.5/e),
     dz=warp(x,y,z+e).sub(warp(x,y,z-e)).multiplyScalar(.5/e),
     jm=new T.Matrix3().set(dx.x,dy.x,dz.x,dx.y,dy.y,dz.y,dx.z,dy.z,dz.z).invert().transpose(),
     normal=V(...normals.slice(k,k+3)).applyMatrix3(jm).normalize();
    points.push(...v.toArray());ns.push(...normal.toArray())
   }
   const at=new T.Float32BufferAttribute(points,3);at.name=key;morphs.push(at);morphNormals.push(new T.Float32BufferAttribute(ns,3))
  }
  g.morphAttributes.position=morphs;g.morphAttributes.normal=morphNormals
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
function pinchNail(which){
 const parts=handParts('pinch'),thumb=which==='thumb',tip=V(...(thumb?studyTips.pinchThumb:studyTips.pinchIndex)),joint=thumb?V(-.064,.017,-.030):V(-.036,-.002,-.060),
  other=V(...(thumb?studyTips.pinchIndex:studyTips.pinchThumb)),out=tip.clone().sub(other).normalize(),long=tip.clone().sub(joint).normalize();
 long.addScaledVector(out,-long.dot(out)).normalize();const across=out.clone().cross(long).normalize(),center=tip.clone().addScaledVector(long,thumb?-.0059:-.0042);
 const rx=thumb?.0081:.0055,ry=thumb?.0082:.0062,N=36,R=5,pos=[],inds=[],cols=[];
 const colorA=new T.Color('#e0b6a5'),colorB=new T.Color('#f0d4bd');
 function vertex(u,v){
  const p=center.clone().addScaledVector(across,u*rx).addScaledVector(long,v*ry);
  let lo=-.004,hi=.026;for(let i=0;i<22;i++){let mid=(lo+hi)/2,a=p.clone().addScaledVector(out,mid);if(field(parts,a.x,a.y,a.z)<0)lo=mid;else hi=mid}
  p.addScaledVector(out,hi+.00034);pos.push(...p.toArray());const c=colorA.clone().lerp(colorB,smoothStep((v+.70)/1.70)*.54);cols.push(c.r,c.g,c.b)
 }
 vertex(0,0);for(let ring=1;ring<=R;ring++)for(let i=0;i<N;i++){let a=i/N*Math.PI*2,ra=ring/R;vertex(Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.77)*ra,Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.77)*ra)}
 for(let i=0;i<N;i++)inds.push(0,1+i,1+(i+1)%N);
 for(let r=1;r<R;r++)for(let i=0;i<N;i++){let a=1+(r-1)*N+i,b=1+(r-1)*N+(i+1)%N,c=1+r*N+i,d=1+r*N+(i+1)%N;inds.push(a,c,b,b,c,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(inds);g.computeVertexNormals();
 // Morph nails with the same joint motion as the skin underneath.
 const m=[],mn=[];for(const [key,angle] of [['close-pinch',-.13],['open-pinch',.25]]){let pts=[];for(let i=0;i<pos.length;i+=3)pts.push(...jointWarp(...pos.slice(i,i+3),angle).toArray());let at=new T.Float32BufferAttribute(pts,3);at.name=key;m.push(at);const q=g.clone();q.setAttribute('position',at);q.computeVertexNormals();mn.push(q.attributes.normal);q.dispose()}g.morphAttributes.position=m;g.morphAttributes.normal=mn;
 const nail=new T.Mesh(g,new T.MeshStandardMaterial({color:'#ffffff',vertexColors:true,roughness:.48,side:T.DoubleSide}));nail.name=which+'-surface-fitted-nail';return nail
}
function make(kind){
 const g=new T.Group(),skin=new T.MeshStandardMaterial({color:'#d8a68b',roughness:.68})
 const body=new T.Mesh(sculpt(kind),skin);body.name='continuous-sculpted-palm';g.add(body);if(kind==='pinch')g.add(pinchNail('thumb'),pinchNail('index'));cuff(g)
 g.traverse(o=>{o.raycast=()=>{}});return g
}
export function virtualPalm(side='right',size=.82){const g=make('palm');g.name='virtual-palm-observation-hand-'+side;g.scale.set(side==='right'?-size:size,size,size);g.userData.anatomicalSide=side;g.userData.thumbLocalX=side==='right'?.059:-.059;g.userData.palmLocalY=1;return g}
export function dualPalms(){const left=virtualPalm('left',.68),right=virtualPalm('right',.68);left.name='left supporting palm with continuous sleeve';right.name='right supporting palm with continuous sleeve';return {left,right}}
export function cupPalm(g,value){const body=g.getObjectByName('continuous-sculpted-palm');if(body?.morphTargetInfluences)body.morphTargetInfluences[0]=clamp(value)}
// The pivot for a second hand is the tip of its extended index finger.
// Moving this pivot to the pet surface makes actual contact measurable.
export function virtualGestureHand(kind='point'){
 const outer=new T.Group(),g=make(kind==='snack'?'pinch':'point');outer.name='sculpted-'+kind+'-hand';g.scale.x=-1;g.position.set(-.026,-.004,.096);outer.add(g);outer.scale.setScalar(.66);outer.userData.anatomicalSide='right';outer.userData.thumbLocalX=.059;return outer
}
export function virtualGripHand(){const g=make('grip');g.name='sculpted-gripping-hand';g.scale.set(-.58,.58,.58);g.userData.anatomicalSide='right';g.userData.thumbLocalX=.059;return g}
export function holdGeometry(pad){
 return {pad:{...pad},board:{x:pad.x,y:pad.y+.019,z:pad.z+.041},outer:{x:pad.x,y:pad.y+.059,z:.274}}
}
export function blendPoint(a,b,t){const p=smoothStep(t);return {x:a.x+(b.x-a.x)*p,y:a.y+(b.y-a.y)*p,z:a.z+(b.z-a.z)*p}}

// Handedness: raw left is palm-up / thumb to image-left; mirror only for right.
export function studyHand(kind='palm',side='left',size=.82){
 const h=make(kind);h.name='study-'+side+'-'+kind;h.scale.set(side==='right'?-size:size,size,size);h.userData.side=side;h.userData.kind=kind;return h
}
export const studyTips={leftThumb:[-.061,.023,-.037],leftIndex:[-.0295,.012,-.096],petIndex:[-.025,.027,-.0841],pinchIndex:[-.047,.005,-.068],pinchThumb:[-.048,.028,-.062],pinchSnack:[-.0475,.0165,-.065]}


function jointWarp(x,y,z,angle){
 const indexY=-.002,thumbY=.017,mid=.0165+.16*(z+.065),side=Math.tanh((y-mid)/.0045),w=smoothStep((-z-.024)/.035)*smoothStep((-.016-x)/.026);
 const pivotY=mix(indexY,thumbY,(side+1)/2),pivotZ=mix(-.043,-.030,(side+1)/2),a=angle*side*w,dy=y-pivotY,dz=z-pivotZ;
 return V(x,pivotY+dy*Math.cos(a)-dz*Math.sin(a),pivotZ+dy*Math.sin(a)+dz*Math.cos(a))
}
export function setPinchAperture(hand,value){
 const v=Math.max(-1,Math.min(1,value));hand.traverse(o=>{if(o.morphTargetInfluences&&o.morphTargetInfluences.length===2){o.morphTargetInfluences[0]=Math.max(0,-v);o.morphTargetInfluences[1]=Math.max(0,v)}});hand.userData.aperture=v
}
export function pinchTip(hand,p){
 const v=hand.userData.aperture||0,base=V(...p),end=jointWarp(...p,v<0?-.13:.25);return base.lerp(end,Math.abs(v))
}
export const addCuff=cuff
