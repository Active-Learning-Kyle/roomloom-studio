// Original miniature amusement-park architecture, designed from the approved
// Cozy Room concept B. All dimensions below are in local game millimetres.
// Nothing here uses a reference photo as a texture or a flat image as a model.
import * as T from 'three'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {habitatHeight,PARK_STATIONS} from './hamster-habitat-terrain.js'
import {TUBE,TUBE_LENGTH,tubeFrame} from './hamster-tube-route.js'
const C={cream:'#ebd1ac',ivory:'#f9e5c5',shell:'#e1bd91',gold:'#c69b55',paleGold:'#e8c586',rose:'#cd8fa2',lav:'#a98ccf',blue:'#8dabc6',mint:'#b9c8a9',peach:'#e6b195',floor:'#d7b99f',dark:'#876c55',roof:'#aa8698',leaf:'#8ba77c',leaf2:'#658d62',pink:'#e4baca',white:'#fff1db'}
const materials=new Map()
const material=(c,o={})=>{let key=JSON.stringify([c,o]);if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color:c,roughness:.63,...o}));return materials.get(key)}
const opaque=(c)=>material(c),gold=material(C.gold,{metalness:.46,roughness:.39}),glow=material('#ffcc7c',{emissive:'#f6aa3c',emissiveIntensity:1.2,roughness:.47}),glass=material('#faefe6',{transparent:true,opacity:.036,depthWrite:false,roughness:.19,side:T.DoubleSide})
const G=(name,parent)=>{let g=new T.Group();g.name=name;if(parent)parent.add(g);return g}
const M=(g,geo,m,x=0,y=0,z=0,n='')=>{let o=new T.Mesh(geo,m);o.position.set(x,y,z);o.name=n;g.add(o);return o}
const box=(g,m,x,y,z,w,h,d,n)=>M(g,new T.BoxGeometry(w,h,d),m,x,y,z,n)
const V=(x,y,z)=>new T.Vector3(x,y,z)
const roundRect=(w,h,r)=>{let s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
function extrude(g,s,m,x,y,z,d=1,b=.45,n=''){return M(g,new T.ExtrudeGeometry(s,{depth:d,steps:1,curveSegments:6,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1}),m,x,y,z,n)}
function slab(g,m,x,y,z,w,d,h,r=5,n=''){let o=extrude(g,roundRect(w,d,r),m,x,y+h,z,h,.55,n);o.rotation.x=-Math.PI/2;o.position.y=y;return o}
function ellipseSlab(g,m,x,y,z,rx,rz,h,n=''){let s=new T.Shape();s.absellipse(0,0,rx,rz,0,Math.PI*2,false);let o=extrude(g,s,m,x,y,z,h,.5,n);o.rotation.x=-Math.PI/2;return o}
function lathe(g,m,profile,x,y,z,n='',segs=40){return M(g,new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),segs),m,x,y,z,n)}
function line(g,m,points,r=1,n='',closed=false){const p=points.map(a=>V(...a));const c=new T.CatmullRomCurve3(p,closed,'centripetal');return M(g,new T.TubeGeometry(c,Math.max(12,points.length*5),r,8,closed),m,0,0,0,n)}
function straight(g,m,a,b,r=1,n=''){let A=V(...a),B=V(...b),d=B.clone().sub(A);let o=M(g,new T.CylinderGeometry(r,r,d.length(),10),m,...A.clone().lerp(B,.5).toArray(),n);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
function torus(g,m,x,y,z,r,t,axis='z',n=''){let o=M(g,new T.TorusGeometry(r,t,8,40),m,x,y,z,n);if(axis==='x')o.rotation.y=Math.PI/2;if(axis==='y')o.rotation.x=Math.PI/2;return o}
function bead(g,m,x,y,z,r=1.4,n=''){return M(g,new T.IcosahedronGeometry(r,0),m,x,y,z,n)}
function flatten(group){
 // Merge ornamental meshes locally per material so each building is a few
 // draw calls; preserve separate movable rides and the glazed enclosure.
 const bucket=new Map();group.updateMatrixWorld(true)
 const inverse=group.matrixWorld.clone().invert()
 group.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material)||o.material.transparent)return
  const key=o.material.uuid,arr=bucket.get(key)||[];arr.push(o);bucket.set(key,arr)})
 for(const a of bucket.values()){if(a.length<2)continue
  const cooked=a.map(o=>{let k=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();k.applyMatrix4(inverse.clone().multiply(o.matrixWorld));for(const key of Object.keys(k.attributes))if(!['position','normal'].includes(key))k.deleteAttribute(key);if(!k.attributes.normal)k.computeVertexNormals();return k})
  let merged=mergeGeometries(cooked);cooked.forEach(p=>p.dispose());if(!merged)continue;let m=mergeVertices(merged,.0005);merged.dispose()
  a.forEach(p=>{p.removeFromParent();p.geometry.dispose()});M(group,m,a[0].material,0,0,0,'baked ornamental mesh')
 }
 return group
}
function arch(w,h){let s=new T.Shape(),r=w/2;const shoulder=h-r;s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,shoulder);s.absarc(0,shoulder,r,0,Math.PI,false);s.closePath();return s}
function archWall(w,h,doorW,doorH){
 const s=new T.Shape(),r=doorW/2,sh=doorH-r;s.moveTo(-w/2,0);s.lineTo(-r,0);s.lineTo(-r,sh);s.absarc(0,sh,r,Math.PI,0,true);s.lineTo(r,0);s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(-w/2,h);s.closePath();return s
}
function archTrim(g,m,x,y,z,w,h,t=1.5){
 const r=w/2,sh=h-r,pts=[[x-r,y,z],[x-r,y+sh,z]]
 for(let i=0;i<=20;i++){const a=Math.PI-i*Math.PI/20;pts.push([x+r*Math.cos(a),y+sh+r*Math.sin(a),z])}pts.push([x+r,y,z]);line(g,m,pts,t,'rounded arched molding')
}
function insetWindow(g,x,y,z,w,h,accent=C.cream){
 extrude(g,arch(w+4,h+2),opaque(accent),x,y-1,z,1,.5)
 extrude(g,arch(w,h),glow,x,y,z+1.7,.6,.25)
 straight(g,opaque(C.cream),[x,y+1,z+2.6],[x,y+h-2,z+2.6],.6)
 straight(g,opaque(C.cream),[x-w*.47,y+h*.43,z+2.6],[x+w*.47,y+h*.43,z+2.6],.6)
}
function paw(g,x,y,z,r,m=gold){
 let s=new T.Shape();s.moveTo(-r*.65,-r*.30);s.bezierCurveTo(-r,-r*.9,-r*.3,-r*.99,0,-r*.59);s.bezierCurveTo(r*.3,-r*.99,r,-r*.9,r*.65,-r*.30);s.bezierCurveTo(r*.1,r*.55,-r*.1,r*.55,-r*.65,-r*.30);s.closePath();extrude(g,s,m,x,y,z,.7,.36,'embossed paw crest')
 for(let k=0;k<4;k++){const a=(k-1.5)*.51,sh=new T.Shape();sh.absellipse(0,0,r*.23,r*.32,0,2*Math.PI,false);const q=extrude(g,sh,m,x+Math.sin(a)*r*.8,y+r*.54+Math.cos(a)*r*.26,z,.55,.26);q.rotation.z=-a*.7}
}
function lantern(g,x,y,z,small=1){
 let k=G('glowing Victorian lantern',g);k.position.set(x,y,z);k.scale.setScalar(small)
 lathe(k,gold,[[0,0],[2.4,0],[2.6,.7],[1.05,1.5],[1.05,12],[2.4,13],[2.6,14]],0,0,0)
 const sh=roundRect(5.8,7.1,1.1);for(let i=0;i<4;i++){let p=G('lantern side',k);p.rotation.y=i*Math.PI/2;extrude(p,sh,glow,0,17,2.9,.3,.2);for(const a of [-1,1])straight(p,gold,[a*3,13.1,3],[a*3,20.8,3],.48)}
 lathe(k,gold,[[0,20.5],[4.3,20.5],[4.7,21.4],[1.4,24],[.5,25]],0,0,0);bead(k,gold,0,25.5,0,.9)
}
// Curved, bevel-like petals and leaves are purpose-built miniature meshes,
// not spherical flower proxies; tiny geometry is deliberately LOD-friendly.
const petalGeo=(()=>{const g=new T.BufferGeometry(),p=[0,0,0,.65,.50,0,1.12,.38,.02,1.33,0,.03,1.12,-.38,.02,.65,-.5,0,.72,0,.30],i=[0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6];g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals();return g})()
function flowerBox(g,x,y,z,w,seed=1){
 let k=G('sculpted flower-box',g);k.position.set(x,y,z)
 slab(k,opaque(C.shell),0,0,0,w,8,4,1.8);slab(k,opaque(C.dark),0,3.7,0,w-2,6,.6,1)
 let rs=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 for(let i=0;i<Math.max(6,Math.ceil(w*.47));i++){let px=(rs()-.5)*(w-3),pz=(rs()-.5)*5,py=5+rs()*4
  straight(k,opaque(C.leaf2),[px,4,pz],[px,py,pz],.28)
  for(let j=0;j<2;j++){let a=rs()*6.28,leaf=M(k,petalGeo.clone(),material(j?C.leaf:C.leaf2,{side:T.DoubleSide}),px,py-1-j*.4,pz);leaf.scale.set(2.4,1.2,1);leaf.rotation.set(-.75,a,rs()-.5)}
  const rgb=[C.rose,C.lav,C.white,'#e8ba96'][Math.floor(rs()*4)]
  for(let j=0;j<5;j++){let a=j*Math.PI*2/5,f=M(k,petalGeo.clone(),material(rgb,{side:T.DoubleSide}),px+Math.cos(a)*.45,py+Math.sin(a)*.45,pz+.25);f.rotation.z=a;f.scale.set(1.2,.95,.85)}
  bead(k,opaque(C.paleGold),px,py,pz+.6,.54)
 }
 flatten(k)
}
function gableRoof(g,x,y,z,w,d,rise,c){
 // Sculpted gables and rows of overlapping individual curved shingles.
 const p=new T.Shape();p.moveTo(-w/2,0);p.quadraticCurveTo(-w*.23,rise*.32,0,rise);p.quadraticCurveTo(w*.23,rise*.32,w/2,0);p.lineTo(w/2,-1.8);p.quadraticCurveTo(w*.24,rise*.28,0,rise-2.6);p.quadraticCurveTo(-w*.24,rise*.28,-w/2,-1.8);p.closePath()
 extrude(g,p,opaque(c),x,y,z-d/2,d,.7,'continuous curved pitched roof')
 const rows=5,cols=Math.ceil(d/5)
 for(const s of [-1,1])for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
  let a=(i+.5)/rows,xx=s*a*w/2,yy=rise*(1-a)**1.30
  const m=opaque(new T.Color(c).lerp(new T.Color(i%2?C.ivory:C.dark),.08).getStyle())
  let o=extrude(g,roundRect(w/rows*.56, d/cols*.91, .65),m,x+xx,y+yy+.55,z-d/2+(j+.5)*d/cols,1,.28,'rounded slate shingle')
  o.rotation.set(-Math.PI/2,0,-s* Math.atan(rise*1.30/(w/2)*(1-a)**.30))
 }
 line(g,opaque(C.cream),[[x-w/2,y-.4,z+d/2+.3],[x-w*.25,y+rise*.35,z+d/2+.3],[x,y+rise,z+d/2+.3],[x+w*.25,y+rise*.35,z+d/2+.3],[x+w/2,y-.4,z+d/2+.3]],1.1,'gable cornice')
 straight(g,opaque(c),[x,y+rise+.9,z-d/2],[x,y+rise+.9,z+d/2],1.45)
}
function cottage(parent,x,y,z,w,d,h,roofColor,wallColor=C.cream,title='arched sleeping cottage'){
 let g=G(title,parent);g.position.set(x,y,z);const front=d/2,doorW=w*.52,doorH=h*.76
 slab(g,opaque(C.shell),0,-2.7,0,w+4,d+3,2.4,2)
 extrude(g,archWall(w,h,doorW,doorH),opaque(wallColor),0,0,front-2,2,.32,'real arched door wall')
 box(g,opaque(wallColor),-w/2+1.4,h/2,0,2.6,h,d,'left wall')
 box(g,opaque(wallColor),w/2-1.4,h/2,0,2.6,h,d,'right wall')
 box(g,opaque('#d3b69a'),0,h/2,-d/2+1.2,w-3,h,2.4,'back wall')
 slab(g,opaque('#e9d4b8'),0,.1,0,w-6,d-6,.7,2,'hollow cottage floor')
 archTrim(g,opaque(C.ivory),0,0,front+.25,doorW,doorH,1.25)
 for(let j=0;j<3;j++){const yy=h*(.24+j*.21);for(const a of [-1,1])box(g,opaque(C.shell),a*w*.39,yy,front+.55,w*.15,.75,.8)}
 for(const a of [-1,1]){box(g,opaque(C.ivory),a*(w/2-1.4),h/2,front+1.0,2.2,h,2.0);insetWindow(g,a*w*.35,h*.62,front,5,7)}
 box(g,opaque(C.ivory),0,h-1,front+1,w+2,2,2.2)
 gableRoof(g,0,h,0,w+8,d+8,h*.44,roofColor)
 flowerBox(g,-w*.24,1.0,front+3,w*.29,Math.round((x+300)*17))
 flowerBox(g,w*.24,1.0,front+3,w*.29,Math.round((x+300)*31))
 return flatten(g)
}
function conicalCanopy(g,x,y,z,r,h,cols,accent,pole=true){
 // Fabric is one custom indexed curved surface per panel, with a softly
 // scalloped valance, separate beadwork and ornamental fine radial seams.
 const q=G('scalloped carnival pavilion roof',g);q.position.set(x,y,z)
 const n=cols.length,radial=8,angular=10
 for(let k=0;k<n;k++){
  const pos=[],idx=[],val=[],vi=[]
  for(let i=0;i<=radial;i++)for(let j=0;j<=angular;j++){const u=i/radial,a=(k+j/angular)*Math.PI*2/n;let rr=r*u,yy=h*(1-u)**1.55+1.8*Math.sin(Math.PI*u);pos.push(rr*Math.cos(a),yy,rr*Math.sin(a));if(i<radial&&j<angular){let t=i*(angular+1)+j;idx.push(t,t+1,t+angular+1,t+1,t+angular+2,t+angular+1)}}
  for(let j=0;j<=angular;j++){const a=(k+j/angular)*Math.PI*2/n;val.push(r*Math.cos(a),.06,r*Math.sin(a),r*Math.cos(a),-3.5-2.4*Math.sin(Math.PI*j/angular),r*Math.sin(a));if(j<angular){let t=2*j;vi.push(t,t+1,t+2,t+1,t+3,t+2)}}
  for(const [p,i,name] of [[pos,idx,'curved striped canvas panel'],[val,vi,'scalloped fabric valance']]){let g1=new T.BufferGeometry();g1.setAttribute('position',new T.Float32BufferAttribute(p,3));g1.setIndex(i);g1.computeVertexNormals();M(q,g1,material(cols[k],{side:T.DoubleSide}),0,0,0,name)}
  const a=k*2*Math.PI/n,ps=[];for(let i=0;i<=8;i++){let u=i/8;ps.push([r*u*Math.cos(a),h*(1-u)**1.55+1.8*Math.sin(Math.PI*u)+.6,r*u*Math.sin(a)])}line(q,gold,ps,.47)
  const vp=[];for(let i=0;i<=16;i++){let b=(k+i/16)*Math.PI*2/n;vp.push([r*Math.cos(b),-3.5-2.4*Math.sin(Math.PI*i/16),r*Math.sin(b)])}line(q,gold,vp,.65)
  bead(q,glow,r*Math.cos(a),-3.6,r*Math.sin(a),.7)
 }
 torus(q,gold,0,.1,0,r,.9,'y');lathe(q,gold,[[0,h],[3.6,h],[3.5,h+1.6],[1.3,h+3],[.8,h+5]],0,0,0);bead(q,gold,0,h+5.7,0,1.8)
 if(pole)straight(q,gold,[0,-12,0],[0,h,0],.9)
 return q
}
function curvedDeck(parent,name,x1,z1,x2,z2,y,w,archHeight=7){
 let g=G(name,parent),dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L,N=36
 let vertices=[],index=[];const at=t=>[x1+t*dx,y+archHeight*Math.sin(t*Math.PI),z1+dz*t]
 for(let i=0;i<=N;i++){let a=at(i/N);for(const s of [-1,1])vertices.push(a[0]+nx*w/2*s,a[1],a[2]+nz*w/2*s);if(i<N){let k=i*2;index.push(k,k+1,k+2,k+1,k+3,k+2)}}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(index);geo.computeVertexNormals();M(g,geo,material(C.ivory,{side:T.DoubleSide}))
 for(let j=0;j<17;j++){let a=at((j+.5)/17),o=box(g,opaque(j%2?C.ivory:C.shell),a[0],a[1]-.55,a[2],w,1.4,L/17-.3);o.rotation.y=Math.atan2(dx,dz)}
 for(const sign of [-1,1]){let pts=[],under=[];for(let j=0;j<=22;j++){let a=at(j/22);pts.push([a[0]+nx*sign*w/2,a[1]+7,a[2]+nz*sign*w/2]);under.push([a[0]+nx*sign*w/2,a[1]-1.7,a[2]+nz*sign*w/2]);if(j%4===0){straight(g,opaque(C.cream),under.at(-1),pts.at(-1),.95);bead(g,gold,...pts.at(-1),1.3)}}line(g,opaque(C.ivory),pts,1.35);line(g,opaque(C.shell),under,1.8)}
 return flatten(g)
}
function ringFrame(g,m,w,d,r,y,t,height,n=''){
 const shape=roundRect(w,d,r),hole=roundRect(w-2*t,d-2*t,Math.max(1,r-t));shape.holes.push(hole)
 const o=extrude(g,shape,m,0,y,0,height,.55,n);o.rotation.x=-Math.PI/2;return o
}
function petals(g,x,y,z,r=1.6,seed=1){
 const color=[C.rose,C.peach,C.lav,C.ivory][seed%4];for(let k=0;k<5;k++){let a=k*2*Math.PI/5,s=new T.Shape();s.absellipse(0,0,r*.68,r*.35,0,2*Math.PI,false);let o=extrude(g,s,opaque(color),x+r*.55*Math.cos(a),y,z+r*.55*Math.sin(a),.22,.12);o.rotation.x=-Math.PI/2;o.rotation.z=a}
 bead(g,gold,x,y+.3,z,.53)
}
function pave(g){
 const pos=[],col=[],idx=[],rand=(i)=>{let a=Math.sin(i*134.58+13.7)*4175.2;return a-Math.floor(a)}
 let n=0;const radius=(x,z)=>Math.hypot(x*.76,z-43)
 for(let j=-8;j<14;j++)for(let i=-25;i<26;i++){
  let x=i*9+(j%2?4.5:0),z=j*8;if(Math.abs(x)>229||z<-122||z>127)continue
  // A winding plaza and small paved lanes, leaving soft bedding for digging.
  const plaza=radius(x,z)<91,spine=Math.abs(z+11)<12&&Math.abs(x)<176,arc=Math.abs(x+104+z*.28)<12&&z>-50&&z<105
  if(!plaza&&!spine&&!arc)continue
  let center=[x,z],color=new T.Color([C.shell,'#d4b8a4','#e1cbba','#e6d4bb','#d7bfaf'][Math.floor(rand(n)*5)])
  const points=[[0,0]];for(let k=0;k<6;k++){let a=k*Math.PI/3;points.push([Math.cos(a)*(4.7+.2*rand(n+k)),Math.sin(a)*3.8])}
  const base=pos.length/3;for(const [dx,dz] of points){let px=center[0]+dx,pz=center[1]+dz;pos.push(px,habitatHeight(px*.001,pz*.001)*1000+.64,pz);col.push(color.r,color.g,color.b)}for(let k=0;k<6;k++)idx.push(base,base+1+k,base+1+(k+1)%6);n++
 }
 let mesh=new T.BufferGeometry();mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3));mesh.setAttribute('color',new T.Float32BufferAttribute(col,3));mesh.setIndex(idx);mesh.computeVertexNormals();M(g,mesh,material('#ffffff',{vertexColors:true,side:T.DoubleSide}),0,0,0,'individual hexagonal plaza cobbles')
}
function clockTower(parent){
 const g=G('clocktower village — ornamental arched clock',parent);g.position.set(7,116,-53);g.scale.set(1.12,1.15,1.03)
 const m=opaque(C.cream),w=47,d=37,h=79
 extrude(g,archWall(w,h,24,32),m,0,0,d/2-2,2,.5,'entry arch')
 for(const s of [-1,1]){box(g,m,s*(w/2-1.3),h/2,0,2.6,h,d);box(g,opaque(C.ivory),s*(w/2-2.1),h/2,d/2+.9,3.0,h+1,3.1);for(let y=8;y<h;y+=7)box(g,opaque(C.shell),s*w*.365,y,d/2+.9,8,.7,.8)}
 box(g,opaque(C.shell),0,h/2,-d/2+1,w,h,2)
 archTrim(g,opaque(C.ivory),0,0,d/2+.35,24,32,1.7)
 for(const y of [36,66,h]){box(g,opaque(C.shell),0,y,d/2+1.1,w+4,2.6,3.6)}
 const z=d/2+2.6,y=51
 let circle=new T.Shape();circle.absarc(0,0,14,0,Math.PI*2,false);extrude(g,circle,opaque(C.ivory),0,y,z,1,.6,'raised clock face');torus(g,gold,0,y,z+2,14,1.25);torus(g,opaque(C.shell),0,y,z+1.7,11.9,.55)
 for(let i=0;i<12;i++){let a=i*Math.PI/6,rr=10;let hand=box(g,gold,Math.sin(a)*rr,y+Math.cos(a)*rr,z+2.3,i%3===0?1.05:.65,i%3===0?2.8:1.6,.65);hand.rotation.z=-a}
 for(const [a,r] of [[-.76,7.5],[1.28,10]])straight(g,opaque(C.dark),[0,y,z+3],[Math.sin(a)*r,y+Math.cos(a)*r,z+3],.72)
 bead(g,gold,0,y,z+3.4,1.25)
 gableRoof(g,0,h,0,w+9,d+7,29,C.blue)
 lathe(g,gold,[[0,0],[2,0],[1.6,1.2],[.55,4.7],[0,7]],0,h+30,0)
 return flatten(g)
}
function tentPavilion(parent){
 let g=G('striped circus sleeping pavilion',parent);g.position.set(-65,118,-101);g.scale.set(1.13,1.15,1.04)
 const r=23;ellipseSlab(g,opaque(C.shell),0,0,0,r+4,r*.70,3.4)
 const roof=conicalCanopy(g,0,53,0,r+5,22,Array.from({length:10},(_,i)=>i%2?C.ivory:C.lav),C.lav,false);roof.scale.z=.69
 // Back and side fabric folds are an actual layered Bézier mesh, leaving
 // the entire entrance completely hollow.
 for(const a of [-1,1]){
  for(let i=0;i<6;i++){let angle=(a*(i+2)*.245),xx=Math.sin(angle)*r,zz=-Math.cos(angle)*r*.69;
   straight(g,gold,[xx,4,zz],[xx,50,zz],.65)
   const f=G('sculpted curtain folds',g);f.position.set(a*(r*.61+i*.75),6,r*.54-i*1.1);f.rotation.y=a*.28
   let s=new T.Shape();s.moveTo(-3,0);s.bezierCurveTo(-7,15,-4,25,-8,39);s.lineTo(1,39);s.bezierCurveTo(5,24,3,15,4,0);s.closePath()
   extrude(f,s,opaque(i%2?C.rose:C.pink),0,0,0,1.4,.6)
  }
  const aTop=a*r*.76;straight(g,gold,[aTop,3,10],[aTop,50,10],1.15)
 }
 // padded bed with seam and quilt-like relief, not a sphere
 let bed=ellipseSlab(g,opaque(C.pink),0,4,-1,14,8,3.3,'soft round sleeping cushion');torus(g,opaque(C.ivory),0,7.6,-1,12,.48,'y');let n=G('cushion stitched motif',g);n.position.set(0,8.2,-1);n.rotation.x=-Math.PI/2;paw(n,0,0,0,3,opaque(C.cream))
 flowerBox(g,-r*.65,3,13,10,131);flowerBox(g,r*.65,3,13,10,229)
 return flatten(g)
}
function tower(parent){
 const g=G('spiral castle lookout with true helical walkway',parent);g.position.set(217,101,-107)
 const radius=20,d=36,h=94
 ellipseSlab(g,opaque(C.shell),0,0,0,radius+3,radius+3,3)
 // Hollow tower masonry: each wall span has genuine arched openings.
 for(let k=0;k<6;k++){let a=k*Math.PI/3,p=G('circular tower wall',g);p.rotation.y=a;extrude(p,archWall(20.8,h/2-1,12,27),opaque(C.cream),0,4,radius-2,2,.4);archTrim(p,opaque(C.shell),0,4,radius+1,12,27,1.2)
  extrude(p,archWall(20.8,36,11,24),opaque(C.cream),0,53,radius-2,2,.4);archTrim(p,opaque(C.shell),0,53,radius+1,11,24,1.05)
 }
 for(const y of [1,46,91]){torus(g,opaque(C.ivory),0,y,0,radius+1,1.3,'y');torus(g,gold,0,y+1.5,0,radius+1,.5,'y')}
 ellipseSlab(g,opaque(C.shell),0,46,0,radius-1,radius-1,1.9)
 // Swept ribbon with connected ramp and actual guardrail posts, distinct from
 // the surrounding tube route. Mesh points follow a one-turn helix.
 const start=-Math.PI*.13,turn=2.08*Math.PI,center=31.5,W=13,N=100
 const walk=(t,s=0)=>[Math.cos(start+turn*t)*(center+s),8+77*t,Math.sin(start+turn*t)*(center+s)]
 let p=[],ind=[];for(let i=0;i<=N;i++){for(let s of [-1,1])p.push(...walk(i/N,s*W/2));if(i<N){let a=i*2;ind.push(a,a+1,a+2,a+1,a+3,a+2)}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ind);geo.computeVertexNormals();M(g,geo,material(C.ivory,{side:T.DoubleSide}),0,0,0,'continuous spiral ramp')
 for(let k=0;k<22;k++){let a=walk((k+.5)/22),b=box(g,opaque(k%2?C.shell:C.ivory),a[0],a[1]-.7,a[2],W,1.4,8.5);b.rotation.y=-start-turn*(k+.5)/22}
 for(let s of [-1,1]){const rail=[],bottom=[];for(let i=0;i<=32;i++){let a=walk(i/32,s*W/2);bottom.push([a[0],a[1]-1.15,a[2]]);rail.push([a[0],a[1]+6.5,a[2]]);if(i%2===0){straight(g,opaque(C.cream),bottom.at(-1),rail.at(-1),.8);bead(g,gold,...rail.at(-1),.95)}}line(g,opaque(C.ivory),rail,1.05);line(g,opaque(C.shell),bottom,1.4)}
 const roof=conicalCanopy(g,0,96,0,radius+6,25,Array.from({length:10},(_,i)=>i%2?C.blue:'#a6bfd3'),C.blue,false)
 const flag=G('tiny roof banner',g);flag.position.set(0,128,0);straight(flag,gold,[0,0,0],[0,11,0],.65);let s=new T.Shape();s.moveTo(0,10);s.quadraticCurveTo(7,7,11,10);s.lineTo(11,4);s.quadraticCurveTo(5,2,0,4);s.closePath();extrude(flag,s,opaque(C.rose),0,0,0,.4,.15)
 return flatten(g)
}
function carousel(parent){
 const g=G('carousel — real swept canopy and hollow teacups',parent);g.position.set(0,111,68)
 // Fixed elevated plaza. Its lower surface is clear of the legacy floor
 // navigation and shallow terraced path beneath. The ride is ornamental.
 ellipseSlab(g,opaque(C.ivory),0,-5,0,64,74,3.5);ellipseSlab(g,gold,0,-1.5,0,62.7,72.7,1.2)
 // Solid load-bearing architectural facade, with hollow arch beneath.
 const supports=G('carousel arched pedestal',parent)
 extrude(supports,archWall(126,70,109,67),opaque(C.cream),0,36,139,4,.45,'genuine open bridge support')
 archTrim(supports,opaque(C.shell),0,36,143.5,109,67,1.0)
 box(supports,opaque(C.shell),0,106,142,128,3,5)
 // Front loading rail and the two pillars are out of the active center lane.
 for(let side of [-1,1]){slab(supports,opaque(C.shell),side*58,36,141,15,13,3,3);lantern(supports,side*60,82,144,.46)}
 flatten(supports)
 const rotor=G('park-carousel-rotor',g)
 ellipseSlab(rotor,opaque(C.ivory),0,0,0,49,49,2.4);torus(rotor,gold,0,2.6,0,47.8,.88,'y')
 lathe(rotor,gold,[[0,0],[4,0],[4,1.5],[2,3],[1.45,43],[3,44],[0,45]],0,1,0)
 const canopy=conicalCanopy(rotor,0,44,0,55,23,Array.from({length:12},(_,i)=>i%2?C.ivory:C.rose),C.rose)
 for(let k=0;k<6;k++){let a=k*Math.PI/3,p=G('paw crest marquee',rotor);p.position.set(55*Math.sin(a),39,55*Math.cos(a));p.rotation.y=a
  extrude(p,roundRect(23,9,4.3),gold,0,0,0,.9,.5);extrude(p,roundRect(20.7,7.1,3.4),opaque(C.ivory),0,0,1.6,.5,.32);paw(p,0,-.2,2.5,2.2,gold)
 }
 for(let k=0;k<3;k++){let a=k*Math.PI*2/3+Math.PI/2,q=G('hollow teacup seat',rotor);q.position.set(30*Math.sin(a),3,30*Math.cos(a));q.rotation.y=a;q.scale.set(1.16,1.19,1.16)
  let c=[C.mint,C.lav,C.rose][k],profile=[[0,0],[8.4,0],[10,1.5],[13,7],[13.7,10],[13.6,11.2],[12.3,11.8],[11.3,11],[10.9,8],[8.1,2.3],[0,2.3]]
  lathe(q,opaque(c),profile,0,0,0,'double-wall hollow cup',48)
  torus(q,gold,0,11.4,0,12.7,.65,'y');torus(q,opaque(C.ivory),0,.85,0,8.9,.52,'y')
  line(q,gold,[[12.6,9,0],[17,10,0],[19,7,0],[18,3,0],[12,3,0]],1.1,'swept porcelain teacup handle')
  paw(q,0,6,12.4,3.1,opaque(C.ivory))
  straight(rotor,gold,[30*Math.sin(a),15,30*Math.cos(a)],[30*Math.sin(a),42,30*Math.cos(a)],.6,'slim ride pole')
 }
 for(let j=0;j<48;j++){let a=j/48*Math.PI*2;bead(rotor,glow,54.6*Math.sin(a),42.0,54.6*Math.cos(a),.66)}
 flatten(rotor)
 // Decorative arch support runs under the rear end of the bridge, not in
 // the lower active walking lane.
 curvedDeck(parent,'arched footbridge to carousel',-44,-82,-18,19,116,30,4.5)
 return g
}
function maze(parent){
 const g=G('pastel labyrinth with cut-through archways',parent);g.position.set(162,109,-8)
 slab(g,opaque(C.shell),0,-2,0,96,60,2,5)
 slab(g,opaque(C.ivory),0,.1,0,92,56,.6,4)
 let cols=[C.mint,C.rose,C.lav,C.blue,C.peach]
 const wall=(x,z,w,h,d,c,archway=false)=>{if(archway){extrude(g,archWall(w,h,15,13.5),opaque(c),x,0,z-d/2,d,.65,'open labyrinth gate');archTrim(g,opaque(C.ivory),x,0,z+d/2+.3,15,13.5,.9)}else{let o=box(g,opaque(c),x,h/2,z,w,h,d,'labyrinth rounded partition');let cap=box(g,opaque(C.ivory),x,h+.45,z,w+.7,.9,d+.7);}}
 wall(0,27,90,16,4,cols[1],true);wall(-45,0,4,16,54,cols[3]);wall(45,0,4,16,54,cols[4]);wall(-17,-26,55,16,4,cols[2]);wall(36,-26,20,16,4,cols[0]);wall(-18,3,4,15,39,cols[0]);wall(10,6,48,15,4,cols[2]);wall(23,-10,4,15,26,cols[3]);wall(6,21,4,15,11,cols[4]);wall(-33,12,20,15,4,cols[4])
 flowerBox(g,-32,1,21,15,23);flowerBox(g,34,1,21,15,84)
 // Six-point embossed paw marker on arched front gate.
 paw(g,0,14.5,29.9,2.4,opaque(C.gold))
 return flatten(g)
}
function topiary(parent,x,y,z,r,seed){
 const g=G('layered petal-shaped leaves and miniature flowers',parent);g.position.set(x,y,z)
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 let stem=G('sculpted tree trunk',g)
 for(let i=0;i<4;i++){const a=i*1.57,t=r*.44;line(stem,opaque('#9a7754'),[[0,1,0],[r*.05,5,0],[t*Math.cos(a),r*.8,t*Math.sin(a)]],1.0)}
 const count=104
 for(let i=0;i<count;i++){const a=i*2.39996,u=(i+.5)/count,phi=Math.acos(2*u-1),rr=r*(.73+.26*rng()),px=Math.sin(phi)*Math.cos(a)*rr,pz=Math.sin(phi)*Math.sin(a)*rr,py=r*.75+Math.cos(phi)*rr*.68
  let leaf=M(g,petalGeo.clone(),material(i%3?C.leaf:C.leaf2,{side:T.DoubleSide}),px,py,pz);leaf.scale.set(r*.51,r*.36,r*.37);leaf.rotation.set(rng()*2.2-.8,a,rng()*3.1)
  if(i%4===0){for(let j=0;j<5;j++){const t=j*2*Math.PI/5,q=M(g,petalGeo.clone(),material(j%2?C.rose:C.ivory,{side:T.DoubleSide}),px+.6*Math.cos(t),py+.7*Math.sin(t),pz+.6);q.rotation.z=t;q.scale.set(1.35,1,1)}bead(g,opaque(C.paleGold),px,py,pz+1.0,.6)}
 }
 flatten(g)
}
function miniatureShop(parent){
 // Decorative sweet shop facade placed on the front rim, with true striped
 // sculpted canopy, window display and carved trim. The actual moveable
 // food bowl is the matching snack station inside the lower promenade.
 const g=G('front ice cream shop / decorative kiosk',parent);g.position.set(-96,35,128)
 slab(g,opaque(C.shell),0,0,0,43,34,2.2,5)
 const roof=conicalCanopy(g,0,48,0,25,11,Array.from({length:10},(_,i)=>i%2?C.ivory:C.rose),C.rose,false);roof.scale.z=.64
 for(const x of [-18,18])straight(g,opaque(C.cream),[x,2,-11],[x,47,-11],1.65)
 for(const x of [-17,17])straight(g,gold,[x,27,10],[x,48,10],1.1)
 slab(g,opaque(C.cream),0,21,0,39,27,4,3)
 for(let i=0;i<8;i++)box(g,opaque(i%2?C.rose:C.ivory),-17.5+i*5,11,14,4.6,18,2)
 let ps=G('carved miniature paw shop badge',g);ps.position.set(0,46,14.5);extrude(ps,roundRect(26,12,5),opaque(C.ivory),0,0,0,.8,.3);paw(ps,0,0,1.8,4.2,gold)
 for(let i=0;i<3;i++){
  let x=-11+i*11;lathe(g,opaque(C.shell),[[0,0],[2.3,0],[2.8,6],[3.7,7],[0,7]],x,25,-3,'tiny decorative waffle display',14)
  let q=M(g,petalGeo.clone(),material([C.rose,C.mint,C.lav][i],{side:T.DoubleSide}),x-3,32,-3);q.scale.set(4,3,4)
 }
 lantern(g,-20,19,12,.45);lantern(g,20,19,12,.45);flatten(g)
}
function sandboxGarden(parent){
 // Open walk-in play tray with low rounded edging. It stays outside the
 // old lower navigation lane; visual sand surface itself is real geometry.
 const g=G('front playful scalloped sandbox',parent);g.position.set(97,35,127)
 ellipseSlab(g,opaque(C.shell),0,0,0,29,25,1.9,'scalloped sandbox base')
 ellipseSlab(g,opaque('#dfbc89'),0,2,0,27,23,1.0,'sand surface')
 for(let i=0;i<14;i++){const a=Math.PI*.15+i*Math.PI*1.69/13,x=28*Math.cos(a),z=23*Math.sin(a),q=G('scalloped pastel fence',g);q.position.set(x,2,z);q.rotation.y=-a+Math.PI/2
  extrude(q,roundRect(9.5,11.1,4.1),opaque([C.rose,C.mint,C.lav,C.ivory][i%4]),0,4,0,2.5,.4)}
 const scoop=G('sculpted sand play scoop',g);scoop.position.set(8,4,-6);scoop.rotation.set(-.35,0,.45);straight(scoop,opaque(C.blue),[0,0,0],[0,11,0],.9);let shape=new T.Shape();shape.moveTo(-3,0);shape.quadraticCurveTo(-5,-4,0,-6);shape.quadraticCurveTo(5,-4,3,0);shape.closePath();extrude(scoop,shape,opaque(C.blue),0,0,0,.6,.45)
 // Embossed tiny paw stamp in the sand.
 let pp=G('paw print in play sand',g);pp.position.set(-8,3,6);pp.rotation.x=-Math.PI/2;paw(pp,0,0,0,3.5,opaque('#b98c58'))
 flatten(g)
}
function edgeFurniture(parent){
 const g=G('sandbox, buntings and mini play accessories',parent)
 // Flat tactile sand footprints are at the actual floor height. No walls
 // cross the existing safe lower floor lane or the two tunnel portals.
 const pit=G('sand play garden',g);pit.position.set(-76,35.2,106)
 let s=new T.Shape();s.absellipse(0,0,27,15,0,2*Math.PI,false);let p=extrude(pit,s,opaque('#d8bd90'),0,0,0,.55,.12);p.rotation.x=-Math.PI/2
 const rng=i=>{let r=Math.sin(i*12.99)*37234.13;return r-Math.floor(r)}
 for(let k=0;k<68;k++){let a=k*2.39996,rr=Math.sqrt(rng(k+32));let x=27*Math.cos(a)*rr,z=15*Math.sin(a)*rr,y=habitatHeight((x-76)*.001,(z+106)*.001)*1000-35.2;let pt=M(pit,new T.CircleGeometry(.6+.4*rng(k),5),opaque(k%2?'#efdbb7':'#bc9d75'),x,y+.85,z);pt.rotation.x=-Math.PI/2;pt.scale.y=.7}
 // Small planters along the front rim and back wall. Their footprints are
 // outside the navigation envelope or on elevated decorative structures.
 for(const [x,z,w,k] of [[-230,-51,20,13],[-235,115,23,14],[-82,154,28,19],[24,154,24,181],[234,143,29,22],[-17,-152,31,541],[125,-152,20,26]])flowerBox(g,x,35,z,w,k)
 const garland=[];for(let k=0;k<=30;k++){let x=-235+k/30*470,y=256-13*Math.sin(k/30*Math.PI),z=-55;garland.push([x,y,z]);if(k%2===0&&k!==30){const a=k/30,c=[C.rose,C.lav,C.mint,C.peach][(k/2)%4],sh=new T.Shape();sh.moveTo(-8,0);sh.lineTo(8,0);sh.lineTo(0,-11);sh.closePath();extrude(g,sh,opaque(c),x,y,z+.6,.4,.15,'festival flag')}}
 line(g,gold,garland,.55,'gold festival bunting cord')
 flatten(g)
}
function backPromenade(parent){
 const g=G('two-level village promenade',parent)
 // The main deck is supported behind the existing safe floor and is
 // placed over, not inside, the real food/feeding navigation zones.
 slab(g,opaque(C.shell),57,106,-116,198,61,4,7)
 slab(g,opaque(C.ivory),57,110,-116,198,61,1.2,6);slab(g,opaque(C.shell),9,110,-61,64,37,3,5)
 for(const x of [-40,1,44,86,129,154]){
  const z=-145;straight(g,opaque(C.cream),[x,36,z],[x,106,z],2.6)
  slab(g,opaque(C.shell),x,35,z,9,8,3,2)
 }
 for(const x of [-22,25,72,119]){
  const z=-87;extrude(g,archWall(46,19,32,15),opaque(C.ivory),x,87,z,3,.45,'real open promenade arch')
  archTrim(g,opaque(C.shell),x,87,z+3.3,32,15,1.15)
 }
 for(let k=0;k<22;k++){const x=-39+k*9.0;straight(g,opaque(C.ivory),[x,111,-86],[x,121,-86],.75);bead(g,gold,x,121,-86,1.0)}
 straight(g,opaque(C.ivory),[-39,121,-86],[151,121,-86],1.15)
 for(const x of [-29,36,105,147])flowerBox(g,x,112,-84,17,Math.floor(x+500))
 lantern(g,-41,111,-92,.86);lantern(g,47,111,-92,.86);lantern(g,145,111,-92,.86);lantern(g,92,111,-91,.7)
 flatten(g)
 // From the reference, pastel terraces and overhead bridge establish a
 // silhouette that a row of simple primitives would not reproduce.
 curvedDeck(parent,'arched right-side bridge',70,-88,152,-27,114,30,8)
}
function pod(parent){
 const g=G('panoramic gold-trimmed tunnel observation capsule',parent)
 // This capsule sits concentric with the existing roof passage. It is an
 // OPEN sleeve, without end caps; the original checked bore is unchanged.
 let profile=[];for(let i=0;i<=30;i++){let a=i/30,x=(a-.5)*114,rr=45.6+5.1*Math.sin(a*Math.PI)**.8;profile.push([rr,x])}
 const bubble=lathe(g,material('#e8e0f2',{transparent:true,opacity:.13,side:T.DoubleSide,depthWrite:false,roughness:.18}),profile,0,287,-111,'open capsule glazing',64);bubble.rotation.z=-Math.PI/2
 for(const x of [-57,57]){torus(g,gold,x,287,-111,46.8,1.8,'x','capsule gold collar');torus(g,opaque(C.ivory),x+(x<0?4:-4),287,-111,49,1.5,'x')}
 for(const sign of [-1,1]){const pts=[];for(let i=0;i<=24;i++){let a=i/24,x=(a-.5)*114,rr=45.8+5.1*Math.sin(Math.PI*a)**.8;pts.push([x,287+rr*.50*sign,-111+rr*.866])}line(g,gold,pts,.75)}
 // cap detail lies outside the traversable clear path
 lathe(g,gold,[[0,0],[4,0],[4,.8],[2.3,2],[1,4],[0,5.5]],0,337,-111,'capsule crown');bead(g,gold,0,343.4,-111,2)
}
export function parkEnclosure(){
 const mm=G('Carnival Village enclosure');mm.scale.setScalar(.001)
 const base=opaque(C.cream)
 slab(mm,base,0,0,0,551,337,17,25,'beveled cream molded base')
 ringFrame(mm,opaque(C.shell),550,336,24,15,6.4,11,'rounded gold-beige tray rim')
 ringFrame(mm,base,550,336,24,305,8.0,11,'rounded upper frame')
 ringFrame(mm,gold,546,332,22,316,1.6,1.3,'fine gold perimeter inlay')
 for(const x of [-229,229])for(const z of [-126,126])slab(mm,opaque(C.shell),x,-1,z,37,29,4.5,8,'rounded molded foot')
 // Low-opacity flat side glazing; actual front remains ray-transparent.
 const glassFront=box(mm,glass,0,164,165,502,274,1.25,'transparent front');glassFront.renderOrder=3
 box(mm,glass,0,164,-165,502,274,1.2,'clear rear panel')
 for(const x of [-272,272])box(mm,glass,x,164,0,1.25,274,288,'clear side glazing')
 for(const x of [-264,264])for(const z of [-158,158])straight(mm,opaque(C.shell),[x,25,z],[x,306,z],1.45,'slender rounded corner detail')
 return mm
}
// The central play park is not a decorative mezzanine. Every visible deck
// follows the very same height field and station coordinates the locomotion
// planner uses. All rails/pillars are on the outer rim, not across a route.
function playPatch(parent,name,x,z,rx,rz,style='disc'){
 const g=G(name,parent),N=48,R=5,meshPositions=[],meshIndices=[],colors=[]
 function point(u,a){const px=x+rx*u*Math.cos(a),pz=z+rz*u*Math.sin(a);return [px,habitatHeight(px*.001,pz*.001)*1000+.81,pz]}
 for(let i=0;i<=R;i++)for(let j=0;j<=N;j++){
  const a=j/N*Math.PI*2,u=i/R,p=point(u,a);meshPositions.push(...p)
  const col=new T.Color(style==='sand'?(i===R?'#b1b498':j%3?'#e4c698':'#dfbe8e'):style==='lookout'?(i===R?C.gold:j%8<4?'#b3c4cf':'#d7e1dc'):i===R?C.gold:j%8<4?C.ivory:C.rose);colors.push(col.r,col.g,col.b)
  if(i<R&&j<N){const k=i*(N+1)+j;meshIndices.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1)}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(meshPositions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(meshIndices);geo.computeVertexNormals();M(g,geo,material('#ffffff',{vertexColors:true,side:T.DoubleSide}),0,0,0,'actual walkable station surface')
 return g
}
function connectedPlayPark(mm){
 const park=G('connected two-level play park',mm)
 // Broad climb along the central lane. Use gentle sampled slopes, not
 // discrete stairs or suspended steps. Wooden tread bands are flush.
 const positions=[],indices=[],colors=[],NX=24,NZ=44
 for(let i=0;i<=NZ;i++)for(let j=0;j<=NX;j++){let x=-101+j/NX*202,z=2+i/NZ*109;positions.push(x,habitatHeight(x*.001,z*.001)*1000+.59,z);const col=new T.Color(i%4===0?'#bfa284':j%6<3?'#ecdfc7':'#dec6a8');colors.push(col.r,col.g,col.b);if(i<NZ&&j<NX){const k=i*(NX+1)+j;indices.push(k,k+NX+1,k+1,k+1,k+NX+1,k+NX+2)}}
 const deck=new T.BufferGeometry();deck.setAttribute('position',new T.Float32BufferAttribute(positions,3));deck.setAttribute('color',new T.Float32BufferAttribute(colors,3));deck.setIndex(indices);deck.computeVertexNormals();M(park,deck,material('#ffffff',{vertexColors:true,side:T.DoubleSide}),0,0,0,'continuous walkable oak ramp and upper promenade')
 const station=name=>({x:PARK_STATIONS[name].x*1000,z:PARK_STATIONS[name].z*1000})
 const c=station('carousel'),b=station('bridge'),s=station('sandpit')
 const carousel=playPatch(park,'walkable carousel flower plaza',c.x,c.z,32,26)
 // Open canopy, cantilevered from the outer edge so the real animal can
 // pass underneath and turn around. Spinning roof never intersects it.
 const rotor=G('park-carousel-rotor',carousel);rotor.position.set(c.x,158,c.z)
 conicalCanopy(rotor,0,0,0,36,18,Array.from({length:12},(_,i)=>i%2?C.ivory:C.rose),C.rose,false)
 torus(rotor,gold,0,0,0,36.2,.7,'y','brass carousel trim')
 for(let k=0;k<12;k++){let a=k*Math.PI/6;bead(rotor,glow,35.7*Math.cos(a),-2.1,35.7*Math.sin(a),.92)}
 flatten(rotor)
 const support=G('carousel supported roof arch',carousel)
 for(const x of [c.x-32,c.x+32]){straight(support,opaque(C.ivory),[x,35,137],[x,153,137],2.2);slab(support,opaque(C.shell),x,35,137,9,10,3,2);straight(support,gold,[x,153,137],[x,158,c.z],1.6)}
 straight(support,gold,[c.x-32,158,c.z],[c.x+32,158,c.z],1.25)
 flatten(support)
 const bridge=playPatch(park,'walkable upper lookout landing',b.x,b.z,28,24,'lookout')
 // Decorative back railing actually rests on posts at the outer rim, far
 // beyond the legal centre positions. Leave the middle front pickup open.
 for(const [a,d] of [[-108,-47],[47,108]]){
  let pts=[];for(let x=a;x<=d+.01;x+=9){const y=habitatHeight(x*.001,.133)*1000;straight(bridge,opaque(C.ivory),[x,35,137],[x,y+20,137],1.25);bead(bridge,gold,x,y+20,137,.94);pts.push([x,y+20,137])}
  if(pts.length>1)line(bridge,opaque(C.ivory),pts,1.3)
 }
 // Upper viewing pavilion, with two rim-supported curved braces.
 const gazebo=G('open upper lookout pavilion with supported arched canopy',bridge)
 const viewRoof=conicalCanopy(gazebo,b.x,183,b.z,36,24,Array.from({length:10},(_,i)=>i%2?C.ivory:C.blue),C.blue,false);viewRoof.scale.z=.75
 for(const x of [-108,108]){
  straight(gazebo,opaque(C.cream),[x,35,137],[x,154,137],2.2)
  const base=slab(gazebo,opaque(C.shell),x,35,137,10,11,3.2,3);lantern(gazebo,x,139,137,.56)
  line(gazebo,opaque(C.ivory),[[x,150,137],[x*.78,177,137],[x*.37,183,b.z+15],[x*.20,183,b.z]],2.45)
  line(gazebo,gold,[[x,150,137],[x*.78,178,137],[x*.37,184,b.z+15],[x*.20,184,b.z]],.65)
 }
 straight(gazebo,opaque(C.cream),[-22,183,b.z],[22,183,b.z],1.7);flatten(gazebo)
 const sand=playPatch(park,'walkable open sand garden',s.x,s.z,32,28,'sand')
 // Flattened embossed paw tiles are surface markings, not barriers.
 for(let k=0;k<5;k++){const a=k*2*Math.PI/5,px=s.x+18*Math.cos(a),pz=s.z+17*Math.sin(a),py=habitatHeight(px*.001,pz*.001)*1000+.9;let f=G('inlaid flower marker',sand);f.position.set(px,py,pz);f.rotation.x=-Math.PI/2;paw(f,0,0,0,2.5,opaque(C.shell))}
 // Rear-boundary architectural trim adds the old carnival character, but
 // none of these miniature arches pretends to be an inaccessible path.
 const marker=G('cream carnival skyline and clock landmark',mm)
 const clock=clockTower(marker);clock.position.set(11,35,-149);clock.scale.set(1.13,1.24,.66)
 for(const [x,col] of [[-94,C.lav],[87,C.blue]]){const roof=conicalCanopy(marker,x,132,-150,30,19,[col,C.ivory,col,C.ivory,col,C.ivory],col,false);roof.scale.z=.45;for(const a of [-18,18])straight(marker,opaque(C.shell),[x+a,35,-153],[x+a,132,-153],2.2)}
 // Decorative rear skyline, with molded, floor-supported rear columns
 // and pastel relief. This is outside the walking route, not a fake deck.
 for(const [x,col] of [[-94,C.lav],[87,C.blue]]){
  for(const a of [-23,23]){straight(marker,opaque(C.ivory),[x+a,35,-153],[x+a,130,-153],2.0);slab(marker,opaque(C.shell),x+a,35,-153,8,8,2.8,2)}
  extrude(marker,archWall(44,27,29,23),opaque(C.ivory),x,105,-154,2.4,.55,'rear carnival arched frieze')
  archTrim(marker,gold,x,105,-151,29,23,1.0)
  lantern(marker,x-24,86,-149,.54);lantern(marker,x+24,86,-149,.54)
 }
 // Keep support and plant details against the enclosure, not inside play.
 for(const x of [-215,215]){flowerBox(marker,x,35,150,26,Math.floor(x+400));lantern(marker,x,35,140,.72)}
 flatten(marker)
 return park
}
export function carnivalPark(){
 const mm=G('Dream Carnival Village — approved B');mm.scale.setScalar(.001)
 pave(mm);connectedPlayPark(mm)
 cottage(mm,177,35,-100,86,64,63,C.lav,C.cream,'nursery — walk-in arch at existing nest')
 pod(mm)
 // True tunnel, wheel, bowl and water station are constructed by the
 // enclosure. The accessible play deck is open, with a clear front gate.
 const trees=G('Carnival garden flower and foliage sculptures',mm)
 for(const [x,y,z,r,seed] of [[-237,35,-129,13,111],[250,35,-134,13,321],[-225,35,145,10,941],[231,37,145,12,458]])topiary(trees,x,y,z,r,seed)
 flatten(trees)
 return mm
}
export function carnivalWheel(parent){
 const g=G('pastel wheel with carved hub, solid tread and marquee lights',parent);g.scale.setScalar(.001)
 const x=-159,y=127,z=-101,r=80
 slab(g,opaque(C.shell),x,36,z,105,62,7.2,7);slab(g,opaque(C.lav),x,43,z,106,60,2.3,6)
 for(const a of [-1,1]){let s=new T.Shape();s.moveTo(a*26,0);s.lineTo(a*8,81);s.quadraticCurveTo(a*3,82,a*1,78);s.lineTo(a*14,0);s.closePath();extrude(g,s,opaque(C.cream),x,44,z-33,6,1.7,'curved wheel pedestal')}
 straight(g,gold,[x,y,z-40],[x,y,z-2],10,'wheel bearing')
 const w=G('lavender-wheel',g);w.position.set(x,y,z)
 const drum=M(w,new T.CylinderGeometry(r,r,55,72,1,true),material(C.lav,{side:T.DoubleSide,roughness:.48}),0,0,0,'solid circular running tread');drum.rotation.x=Math.PI/2
 const back=M(w,new T.CylinderGeometry(r-1.9,r-1.9,4,64),opaque('#b6a1d3'),0,0,-30,'back plate');back.rotation.x=Math.PI/2
 for(let k=0;k<12;k++){
  const a=k*Math.PI/6,s=new T.Shape();s.moveTo(0,0);s.lineTo(75*Math.cos(a+.02),75*Math.sin(a+.02));s.absarc(0,0,75,a+.02,a+Math.PI/6-.02,false);s.lineTo(0,0);s.closePath()
  extrude(w,s,opaque(k%2?C.ivory:'#c6b4df'),0,0,-27.6,1.05,.16,'segmented carnival spoke')
 }
 torus(w,opaque(C.ivory),0,0,28.0,77.4,2.2,'z','rounded smooth wheel front edge')
 torus(w,gold,0,0,30,80.0,1.1,'z','fine gold spoke trim')
 torus(w,opaque(C.lav),0,0,-28.5,79.4,1.35,'z')
 const hub=new T.Shape();hub.absarc(0,0,13.2,0,Math.PI*2,false);extrude(w,hub,gold,0,0,-25.6,3.2,.9);paw(w,0,0,-20.9,7.2,opaque(C.ivory))
 for(let i=0;i<36;i++){let a=i/36*Math.PI*2;bead(w,glow,78.6*Math.cos(a),78.6*Math.sin(a),29.3,.82)}
 for(let i=0;i<18;i++){let a=i/18*Math.PI*2;straight(w,opaque('#aa96ca'),[78*Math.cos(a),78*Math.sin(a),-25],[78*Math.cos(a),78*Math.sin(a),25],.65,'tread relief')}
 flatten(w)
 return g
}
export function carnivalCareDecor(food,water,toy,stations,defaultLayout){
 // These ornamental surrounds travel with their real movable care objects.
 let g=G('ice cream snack pavilion',food);g.scale.setScalar(.001);g.position.set(stations.food.x,0,stations.food.z)
 const canopy=conicalCanopy(g,0,78,-5,35,15,Array.from({length:10},(_,i)=>i%2?C.rose:C.ivory),C.rose,false);canopy.scale.z=.60
 for(const x of [-31,31])straight(g,gold,[x,36,-16],[x,77,-16],1.5)
 slab(g,opaque(C.shell),0,35,0,72,49,1.75,7)
 flowerBox(g,-26,38,-16,12,312);flowerBox(g,26,38,-16,12,599)
 let badge=G('snack kiosk embossed paw',g);badge.position.set(0,73,14);extrude(badge,roundRect(21,13,5),opaque(C.ivory),0,0,0,.65,.5);paw(badge,0,0,1.5,4,gold);flatten(g)
 g=G('blue drinking station and brass cradle',water);g.scale.setScalar(.001);g.position.set(stations.bottle.x,0,stations.bottle.z)
 slab(g,opaque(C.shell),0,35,0,42,37,2,5)
 for(let y of [66,147])torus(g,gold,0,y,0,15.8,.8,'y')
 flatten(g)
 g=G('miniature carved chew medal',toy);g.scale.setScalar(.001);g.position.set(defaultLayout.toy,0,-.116)
 const p=G('wooden paw pattern',g);p.position.set(0,48,8);paw(p,0,0,0,4,gold);flatten(g)
}
