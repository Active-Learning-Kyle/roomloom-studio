// Independent fictional public playground. Original procedural geometry in
// the imaginary demo's existing 1.25-unit terrarium, not a measured home.
import * as T from 'three'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
export const PARK_DIMENSIONS=Object.freeze({width:1.25,depth:.84,height:.72})
export const PARK_GATES=Object.freeze([{x:-.50,z:.24},{x:.50,z:.24}])
const P={cream:'#f2dfbd',ivory:'#fff2d7',sand:'#e2c29a',rose:'#d39aa8',lav:'#ad96d2',blue:'#8daec7',mint:'#a4bd97',peach:'#e7b59b',brass:'#caa366',green:'#729267',green2:'#a0b68b',dark:'#91775c'}
const V=(...p)=>new T.Vector3(...p)
export function makeCarnivalPark(){
 const mats=new Map(),mat=(c,o={})=>{let k=JSON.stringify([c,o]);if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,roughness:.66,...o}));return mats.get(k)}
 const gold=mat(P.brass,{metalness:.14,roughness:.46}),lamp=mat('#ffd28e',{emissive:'#f7bd77',emissiveIntensity:.7})
 const G=(name,par)=>{let g=new T.Group();g.name=name;if(par)par.add(g);return g}
 const M=(g,geo,m,x=0,y=0,z=0,name='')=>{let o=new T.Mesh(geo,typeof m==='string'?mat(m):m);o.name=name;o.position.set(x,y,z);g.add(o);return o}
 const B=(g,w,h,d,x,y,z,m,n)=>M(g,new T.BoxGeometry(w,h,d),m,x,y,z,n)
 const rr=(w,h,r)=>{let s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
 const E=(g,s,m,x,y,z,d=.004,b=.001,n='')=>M(g,new T.ExtrudeGeometry(s,{depth:d,steps:1,curveSegments:6,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1}),m,x,y,z,n)
 const slab=(g,w,d,h,x,y,z,m,r=.01,n='')=>{let o=E(g,rr(w,d,r),m,x,y,z,h,.001,n);o.rotation.x=-Math.PI/2;return o}
 const lathe=(g,pts,m,x,y,z,n='')=>M(g,new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),32),m,x,y,z,n)
 const circle=(g,r,h,x,y,z,m,n='')=>M(g,new T.CylinderGeometry(r,r,h,40),m,x,y,z,n)
 const ring=(g,r,t,x,y,z,m,axis='z',n='')=>{let o=M(g,new T.TorusGeometry(r,t,6,40),m,x,y,z,n);if(axis==='y')o.rotation.x=Math.PI/2;else if(axis==='x')o.rotation.y=Math.PI/2;return o}
 const line=(g,points,r,m,n='')=>M(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p)),false,'centripetal'),Math.max(8,points.length*3),r,6,false),m,0,0,0,n)
 const rod=(g,a,b,r,m)=>{let v=V(...b).sub(V(...a));let o=M(g,new T.CylinderGeometry(r,r,v.length(),8),m,...V(...a).lerp(V(...b),.5).toArray());o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o}
 const jewel=(g,r,x,y,z,m)=>M(g,new T.IcosahedronGeometry(r,0),m,x,y,z)
 function batch(g){
  // Compact ornaments are true indexed geometry, merged by material locally.
  g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),groups=new Map()
  g.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.material.transparent&&!Array.isArray(o.material)){let a=groups.get(o.material.uuid)||[];a.push(o);groups.set(o.material.uuid,a)}})
  for(const a of groups.values()){if(a.length<2)continue;const pieces=a.map(o=>{let k=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();for(const id of Object.keys(k.attributes))if(!['position','normal'].includes(id))k.deleteAttribute(id);k.applyMatrix4(inv.clone().multiply(o.matrixWorld));return k});const combined=mergeGeometries(pieces);pieces.forEach(x=>x.dispose());if(!combined)continue;const geo=mergeVertices(combined,.00001);combined.dispose();const m=a[0].material;for(const o of a){o.removeFromParent();o.geometry.dispose()}M(g,geo,m,0,0,0,'ornamental mesh batch')}
  return g
 }
 function arch(w,h){let s=new T.Shape(),r=w/2,base=h-r;s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,base);s.absarc(0,base,r,0,Math.PI,false);s.closePath();return s}
 function archWall(w,h,doorWidth,doorHeight){let s=new T.Shape(),r=doorWidth/2,base=doorHeight-r;s.moveTo(-w/2,0);s.lineTo(-r,0);s.lineTo(-r,base);s.absarc(0,base,r,Math.PI,0,true);s.lineTo(r,0);s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(-w/2,h);s.closePath();return s}
 function trim(g,x,y,z,w,h,m=P.ivory){let r=w/2,pts=[[x-r,y,z],[x-r,y+h-r,z]];for(let k=0;k<=16;k++){let a=Math.PI-k*Math.PI/16;pts.push([x+r*Math.cos(a),y+h-r+r*Math.sin(a),z])}pts.push([x+r,y,z]);line(g,pts,.003,m,'arched carved molding')}
 function roof(g,w,d,y,rise,color){
  // Swept curved gable, with distinct overlapping slate rows.
  let s=new T.Shape();s.moveTo(-w/2,0);s.quadraticCurveTo(-w*.20,rise*.28,0,rise);s.quadraticCurveTo(w*.20,rise*.28,w/2,0);s.lineTo(w/2,-.006);s.quadraticCurveTo(w*.20,rise*.28,0,rise-.008);s.quadraticCurveTo(-w*.20,rise*.28,-w/2,-.006);s.closePath()
  E(g,s,color,0,y,-d/2,d,.001,'continuous swept gable')
  for(let sign of [-1,1])for(let k=0;k<5;k++)for(let j=0;j<Math.ceil(d/.022);j++){let t=(k+.5)/5,x=sign*t*w/2,yy=rise*(1-t)**1.27,z=-d/2+(j+.5)*d/Math.ceil(d/.022);let o=slab(g,w/10+.003,.020,.003,x,y+yy,z,k%2?color:new T.Color(color).lerp(new T.Color(P.ivory),.11).getStyle(),.002,'individual rounded shingle');o.rotation.z=-sign*Math.atan(1.27*rise/(w/2)*(1-t)**.27)}
  line(g,[[-w/2,y,d/2+.002],[-w*.25,y+rise*.35,d/2+.002],[0,y+rise,d/2+.002],[w*.25,y+rise*.35,d/2+.002],[w/2,y,d/2+.002]],.003,P.ivory)
 }
 function lantern(g,x,y,z,k=1){let o=G('warm miniature lantern',g);o.position.set(x,y,z);o.scale.setScalar(k);lathe(o,[[0,0],[.011,0],[.010,.004],[.003,.007],[.003,.055],[.011,.061],[.010,.064]],gold,0,0,0);let sh=rr(.020,.027,.003);for(let i=0;i<4;i++){let b=G('lantern window',o);b.rotation.y=i*Math.PI/2;E(b,sh,lamp,0,.079,.010,.001,.0006);for(const s of [-1,1])rod(b,[s*.012,.064,.011],[s*.012,.094,.011],.0015,gold)}lathe(o,[[0,.094],[.015,.094],[.014,.099],[.004,.108],[0,.111]],gold,0,0,0);jewel(o,.004,0,.112,0,gold)}
 const petal=(()=>{let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.004,.004,0,.009,.003,.001,.012,0,0,.009,-.003,.001,.004,-.004,0,.006,0,.003],3));g.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);g.computeVertexNormals();return g})()
 function garden(g,x,y,z,r=.036,seed=1){let h=G('layered leaf sculpture',g);h.position.set(x,y,z);const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};slab(h,r*1.7,r*1.4,.008,0,0,0,P.sand,.004)
  for(let i=0;i<45;i++){let a=i*2.39996,u=(i+.5)/45,phi=Math.acos(2*u-1),px=Math.sin(phi)*Math.cos(a)*r*.72,pz=Math.sin(phi)*Math.sin(a)*r*.60,py=.012+r*.65+Math.cos(phi)*r*.66;let o=M(h,petal.clone(),mat(i%3?P.green:P.green2,{side:T.DoubleSide}),px,py,pz);o.rotation.set(rnd()*3,a,rnd()*3);o.scale.setScalar(r*34);if(i%6===0){for(let k=0;k<5;k++){let q=M(h,petal.clone(),mat([P.rose,P.ivory,P.peach][i%3],{side:T.DoubleSide}),px,py,pz+.006);q.rotation.z=k*Math.PI*2/5;q.scale.setScalar(.49)}jewel(h,.0025,px,py,pz+.007,gold)}}return batch(h)}
 function cottage(g,x,y,z,w,d,h,color,tag){
  let q=G(tag,g);q.position.set(x,y,z);const doorW=w*.59,doorH=h*.73
  slab(q,w+.012,d+.012,.009,0,-.008,0,P.sand,.008);E(q,archWall(w,h,doorW,doorH),P.cream,0,0,d/2-.005,.005,.001,'true cut-through arch')
  B(q,.008,h,d,-w/2+.004,h/2,0,P.cream);B(q,.008,h,d,w/2-.004,h/2,0,P.cream);B(q,w-.01,h,.007,0,h/2,-d/2+.004,P.sand)
  slab(q,w-.018,d-.015,.003,0,.001,0,P.sand,.004);trim(q,0,0,d/2+.002,doorW,doorH);for(let side of [-1,1]){
   B(q,.009,h+.006,.010,side*(w/2-.004),h/2,d/2+.004,P.ivory)
   E(q,arch(.017,.024),lamp,side*w*.375,h*.60,d/2+.004,.001,.001)
  }
  roof(q,w+.025,d+.024,h,h*.42,color);garden(q,-w*.35,.003,d/2+.012,.015,37);garden(q,w*.36,.003,d/2+.012,.015,91);return batch(q)
 }
 function canopy(g,r,y,rise,c1,c2,n=12){
  let q=G('swept striped scalloped canopy',g);q.position.y=y
  for(let i=0;i<n;i++){let verts=[],idx=[],seam=[],val=[],vi=[];let A=i*2*Math.PI/n,Ba=(i+1)*2*Math.PI/n
   for(let k=0;k<=7;k++)for(let j=0;j<=10;j++){const u=k/7,a=A+(Ba-A)*j/10;verts.push(r*u*Math.cos(a),rise*(1-u)**1.4+.004*Math.sin(Math.PI*u),r*u*Math.sin(a));if(k<7&&j<10){let t=k*11+j;idx.push(t,t+1,t+11,t+1,t+12,t+11)}}
   for(let j=0;j<=10;j++){let a=A+(Ba-A)*j/10;val.push(r*Math.cos(a),0,r*Math.sin(a),r*Math.cos(a),-.008-.005*Math.sin(Math.PI*j/10),r*Math.sin(a));if(j<10){let t=j*2;vi.push(t,t+1,t+2,t+1,t+3,t+2)}}
   for(const [p,index] of [[verts,idx],[val,vi]]){let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(index);geo.computeVertexNormals();M(q,geo,mat(i%2?c1:c2,{side:T.DoubleSide}))}
   for(let k=0;k<=10;k++){let u=k/10;seam.push([r*u*Math.cos(A),rise*(1-u)**1.4+.004*Math.sin(Math.PI*u)+.001,r*u*Math.sin(A)])}line(q,seam,.0013,gold);jewel(q,.0025,r*Math.cos(A),-.010,r*Math.sin(A),lamp)
  }
  ring(q,r,.0025,0,0,0,gold,'y');lathe(q,[[0,rise],[.008,rise],[.007,rise+.005],[.002,rise+.012],[0,rise+.017]],gold,0,0,0);return q
 }
 function bridge(g,a,b,width,archHeight){
  let q=G('walkway with curved masonry rails',g),dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len,v=[],idx=[],N=24
  const f=t=>[a[0]+dx*t,a[1]+(b[1]-a[1])*t+archHeight*Math.sin(Math.PI*t),a[2]+dz*t]
  for(let i=0;i<=N;i++){let p=f(i/N);for(let k of [-1,1])v.push(p[0]+nx*width/2*k,p[1],p[2]+nz*width/2*k);if(i<N){let t=i*2;idx.push(t,t+1,t+2,t+1,t+3,t+2)}}let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();M(q,geo,mat(P.ivory,{side:T.DoubleSide}))
  for(let k=0;k<12;k++){let p=f((k+.5)/12);B(q,width,.006,len/12-.001,p[0],p[1]-.002,p[2],k%2?P.sand:P.ivory).rotation.y=Math.atan2(dx,dz)}
  for(let side of [-1,1]){let pts=[],base=[];for(let i=0;i<=12;i++){let p=f(i/12),x=p[0]+side*nx*width/2,z=p[2]+side*nz*width/2;base.push([x,p[1]-.004,z]);pts.push([x,p[1]+.024,z]);if(i%2===0){rod(q,[x,p[1],z],[x,p[1]+.024,z],.0025,P.cream);jewel(q,.0036,x,p[1]+.024,z,gold)}}line(q,pts,.003,P.ivory);line(q,base,.0035,P.sand)}return batch(q)
 }
 const root=G('Fictional Carnival Village');slab(root,1.25,.84,.072,0,0,0,P.cream,.055,'rounded tray base');slab(root,1.20,.79,.055,0,.072,0,P.sand,.048,'bedding floor')
 let shell=G('transparent rounded enclosure',root),glass=mat('#f0e9e2',{transparent:true,opacity:.045,depthWrite:false,side:T.DoubleSide,roughness:.17})
 for(const x of [-.621,.621])B(shell,.008,.59,.81,x,.37,0,glass,'clear side')
 for(const z of [-.416,.416])B(shell,1.235,.59,.008,0,.37,z,glass,z>0?'clear front':'clear back')
 for(const y of [.064,.667]){let s=rr(1.25,.84,.045);s.holes.push(rr(1.216,.806,.030));let o=E(shell,s,P.cream,0,y,0,.023,.003,'rounded perimeter frame');o.rotation.x=-Math.PI/2}
 // Independent synthetic textured ground, not a photographed surface.
 const chips=new T.InstancedMesh(new T.BoxGeometry(.017,.005,.010),mat('#fff'),1050);let seed=72811,rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},d=new T.Object3D()
 for(let k=0;k<chips.count;k++){let x,z;do{x=(rand()-.5)*1.18;z=(rand()-.5)*.78}while(Math.hypot(x*.85,z-.11)<.19);d.position.set(x,.131+rand()*.002,z);d.rotation.set(rand()*.25,rand()*6.28,rand()*.25);d.scale.set(.8+rand()*.7,.5+rand()*.6,.7+rand()*.55);d.updateMatrix();chips.setMatrixAt(k,d.matrix);chips.setColorAt(k,new T.Color(x>.24&&z>.11?['#d9bfdf','#e2d1e8','#f1dab9'][k%3]:['#f0d5a9','#d8ba8c','#e9cda3','#e9d8b5'][k%4]))}root.add(chips)
 const pv=[],pi=[],pc=[];for(let z=-.13;z<.34;z+=.035)for(let x=-.51;x<.54;x+=.037){if(Math.hypot(x*.78,z-.10)>.26&&Math.abs(z-.18)>.028)continue;const i=pv.length/3,c=new T.Color(['#e2c3a1','#eee0c9','#e0cfc6'][Math.floor(rand()*3)]);pv.push(x,.134,z);pc.push(c.r,c.g,c.b);for(let k=0;k<6;k++){let a=k*Math.PI/3;pv.push(x+.020*Math.cos(a),.134,z+.017*Math.sin(a));pc.push(c.r,c.g,c.b);pi.push(i,i+1+k,i+1+(k+1)%6)}}let pavement=new T.BufferGeometry();pavement.setAttribute('position',new T.Float32BufferAttribute(pv,3));pavement.setAttribute('color',new T.Float32BufferAttribute(pc,3));pavement.setIndex(pi);pavement.computeVertexNormals();M(root,pavement,mat('#ffffff',{vertexColors:true,side:T.DoubleSide}),0,0,0,'individual plaza paving')
 // Functional wheel location and full solid tread, not decorative spokes only.
 const station=G('wheel station',root);slab(station,.34,.20,.026,-.42,.13,-.27,P.cream,.012)
 B(station,.04,.24,.045,-.42,.25,-.35,P.sand);const wheel=G('wheel',station);wheel.position.set(-.42,.30,-.27)
 const tread=M(wheel,new T.CylinderGeometry(.18,.18,.11,64,1,true),mat(P.lav,{side:T.DoubleSide}),0,0,0,'solid running tread');tread.rotation.x=Math.PI/2
 const back=circle(wheel,.176,.008,0,0,-.054,P.lav);back.rotation.x=Math.PI/2
 for(let k=0;k<12;k++){let a=k*Math.PI/6,s=new T.Shape();s.moveTo(0,0);s.lineTo(.167*Math.cos(a+.02),.167*Math.sin(a+.02));s.absarc(0,0,.167,a+.02,a+Math.PI/6-.02,false);s.closePath();E(wheel,s,k%2?P.ivory:P.lav,0,0,-.048,.002,0,'lavender spoke segment')}
 for(const z of [-.055,.056])ring(wheel,.179,.004,0,0,z,gold)
 ring(wheel,.168,.003,0,0,.052,P.ivory)
 let medallion=new T.Shape();medallion.absarc(0,0,.032,0,2*Math.PI,false);E(wheel,medallion,gold,0,0,-.044,.006,.001,'ornamental hub')
 for(let k=0;k<30;k++){let a=k*2*Math.PI/30;jewel(wheel,.003,.179*Math.cos(a),.179*Math.sin(a),.059,lamp)}batch(wheel)
 // Raised rear promenade and town. The lower open lane retains the original
 // fictional care/spawn coordinates; new elevated play sets are ornamental.
 const town=G('raised carnival promenade',root)
 slab(town,.67,.28,.022,.17,.30,-.25,P.ivory,.022)
 for(let x of [-.12,.04,.20,.36,.48]){B(town,.025,.16,.025,x,.215,-.368,P.sand);slab(town,.036,.035,.008,x,.13,-.368,P.cream,.005)}
 for(let x of [-.08,.10,.28,.44]){E(town,archWall(.17,.055,.12,.047),P.cream,x,.245,-.12,.012,.003);trim(town,x,.245,-.106,.12,.047)}
 batch(town)
 cottage(root,-.10,.322,-.28,.14,.13,.125,P.rose,'rose-roof cottage')
 cottage(root,.25,.322,-.28,.145,.135,.14,P.blue,'blue-roof cottage')
 cottage(root,.42,.13,-.225,.23,.19,.165,P.lav,'hollow nursery') // actual hollow den
 const clock=G('ornate clocktower',root);clock.position.set(.065,.323,-.18);E(clock,archWall(.146,.176,.082,.073),P.cream,0,0,.045,.008,.002,'arched tower facade');B(clock,.012,.176,.10,-.067,.088,0,P.cream);B(clock,.012,.176,.10,.067,.088,0,P.cream);B(clock,.146,.176,.008,0,.088,-.048,P.sand);trim(clock,0,0,.055,.082,.073)
 for(let y of [.084,.157,.174])B(clock,.157,.009,.014,0,y,.057,P.ivory)
 let circ=new T.Shape();circ.absarc(0,0,.042,0,2*Math.PI,false);E(clock,circ,P.ivory,0,.120,.062,.004,.002);ring(clock,.043,.003,0,.120,.068,gold)
 for(let k=0;k<12;k++){let a=k*Math.PI/6,o=B(clock,.0027,.007,.002,.033*Math.sin(a),.120+.033*Math.cos(a),.07,gold);o.rotation.z=-a}
 rod(clock,[0,.120,.073],[-.016,.14,.073],.0023,P.dark);rod(clock,[0,.120,.073],[.027,.128,.073],.002,P.dark);roof(clock,.173,.135,.176,.053,P.blue);batch(clock)
 const pavilion=G('striped sleeping pavilion',root);pavilion.position.set(-.23,.26,-.235);circle(pavilion,.078,.017,0,0,0,P.sand);canopy(pavilion,.09,.155,.06,P.rose,P.ivory)
 for(let j=0;j<6;j++){let a=j*Math.PI/3;rod(pavilion,[.072*Math.cos(a),.010,.072*Math.sin(a)],[.072*Math.cos(a),.155,.072*Math.sin(a)],.0025,gold)}
 let cushion=slab(pavilion,.095,.075,.014,0,.012,0,P.rose,.03,'soft pavilion cushion');batch(pavilion)
 // Round fairground tower with a genuinely curved 3D spiral walkway.
 const tower=G('spiral lookout tower',root);tower.position.set(.485,.285,-.285)
 circle(tower,.055,.012,0,0,0,P.sand)
 for(let k=0;k<6;k++){let q=G('open arched tower wall',tower);q.rotation.y=k*Math.PI/3;E(q,archWall(.057,.145,.030,.067),P.cream,0,.012,.052,.006,.0015);trim(q,0,.012,.06,.030,.067)}
 const sleeveRadius=.073,W=.027,N=54,xyz=[],ind=[];function pose(t,o=0){let a=-Math.PI*.6+Math.PI*2.13*t,r=sleeveRadius+o;return[r*Math.cos(a),.008+.149*t,r*Math.sin(a)]}
 for(let i=0;i<=N;i++){for(const s of [-1,1])xyz.push(...pose(i/N,s*W/2));if(i<N){let a=i*2;ind.push(a,a+1,a+2,a+1,a+3,a+2)}}let sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(xyz,3));sg.setIndex(ind);sg.computeVertexNormals();M(tower,sg,mat(P.ivory,{side:T.DoubleSide}),0,0,0,'swept spiral ramp')
 for(let side of [-1,1]){let rail=[];for(let k=0;k<=26;k++){let p=pose(k/26,side*W/2);rail.push([p[0],p[1]+.019,p[2]]);if(k%2===0)rod(tower,p,rail.at(-1),.002,P.cream)}line(tower,rail,.0028,P.ivory)}
 canopy(tower,.067,.16,.054,P.blue,'#b7c6d3',10);batch(tower)
 bridge(root,[.13,.322,-.11],[.34,.285,.013],.085,.025)
 // Carousel is built with hollow lathed cups, swept fabric, engraved faces,
 // and real moving rotor. Decorative new attractions do not modify pet AI.
 const carousel=G('teacup carousel',root);carousel.position.set(.015,.26,.13);circle(carousel,.157,.018,0,-.010,0,P.cream)
 for(let x of [-.125,.125]){B(carousel,.022,.126,.027,x,-.066,.113,P.sand);slab(carousel,.035,.044,.007,x,-.128,.113,P.cream,.008)}
 const rotor=G('carousel rotor',carousel);circle(rotor,.148,.014,0,.006,0,P.ivory);ring(rotor,.145,.003,0,.013,0,gold,'y')
 rod(rotor,[0,.012,0],[0,.16,0],.008,gold);canopy(rotor,.15,.16,.066,P.rose,P.ivory,12)
 for(let k=0;k<3;k++){let a=k*Math.PI*2/3,cup=G('hollow carved porcelain tea cup',rotor);cup.position.set(.087*Math.sin(a),.014,.087*Math.cos(a));cup.rotation.y=a
  lathe(cup,[[0,0],[.023,0],[.028,.006],[.037,.020],[.039,.031],[.036,.034],[.031,.031],[.030,.018],[.023,.005],[0,.005]],[P.rose,P.mint,P.lav][k],0,0,0,'true double-wall cup');ring(cup,.036,.002,0,.032,0,gold,'y');line(cup,[[.034,.028,0],[.048,.029,0],[.052,.014,0],[.039,.008,0]],.0035,gold,'carved handle')
  rod(rotor,[.087*Math.sin(a),.050,.087*Math.cos(a)],[.087*Math.sin(a),.16,.087*Math.cos(a)],.002,gold)
 }
 for(let k=0;k<26;k++){let a=k*2*Math.PI/26;jewel(rotor,.003,.15*Math.cos(a),.147,.15*Math.sin(a),lamp)}batch(rotor)
 const maze=G('pastel arch labyrinth',root);maze.position.set(.33,.26,.075);slab(maze,.26,.20,.016,0,-.006,0,P.cream,.015);E(maze,archWall(.25,.047,.06,.036),P.rose,0,0,.092,.009,.002);trim(maze,0,0,.102,.06,.036)
 for(const [x,z,w,d,c] of [[-.12,0,.012,.18,P.blue],[.12,0,.012,.18,P.peach],[-.04,-.04,.14,.013,P.lav],[.055,.035,.13,.012,P.mint],[-.034,.032,.012,.105,P.mint],[.064,-.043,.012,.072,P.lav]])B(maze,w,.045,d,x,.0225,z,c)
 batch(maze)
 const kiosk=G('mini snack pavilion',root);kiosk.position.set(-.29,.133,.367);slab(kiosk,.104,.065,.011,0,0,0,P.cream,.009);B(kiosk,.093,.046,.04,0,.03,0,P.rose);B(kiosk,.105,.01,.06,0,.058,0,P.ivory);let kRoof=canopy(kiosk,.058,.124,.032,P.rose,P.ivory,10);kRoof.scale.z=.57
 for(let x of [-.044,.044])rod(kiosk,[x,.057,-.022],[x,.124,-.022],.003,gold)
 batch(kiosk)
 const sandbox=G('scalloped sand play garden',root);sandbox.position.set(.30,.132,.361);circle(sandbox,.063,.011,0,.006,0,P.sand)
 for(let k=0;k<11;k++){let a=k*Math.PI*2/11,q=G('rounded fence segment',sandbox);q.position.set(.064*Math.sin(a),.013,.064*Math.cos(a));q.rotation.y=a;E(q,rr(.034,.024,.010),[P.rose,P.mint,P.lav,P.ivory][k%4],0,.010,0,.006,.001)}
 batch(sandbox)
 const foliage=G('flower gardens',root)
 for(const [x,y,z,r,k] of [[-.57,.14,-.34,.032,17],[-.24,.28,-.33,.028,131],[-.15,.325,-.36,.027,110],[.18,.325,-.36,.028,211],[.37,.325,-.34,.029,19],[.53,.31,-.34,.022,101],[-.56,.133,.36,.028,43],[.54,.133,.36,.028,98],[-.10,.32,-.10,.021,93],[.42,.26,.15,.021,31]])garden(foliage,x,y,z,r,k)
 for(const [x,y,z] of [[-.18,.32,-.13],[.18,.32,-.13],[.45,.32,-.13],[-.35,.13,.34]])lantern(foliage,x,y,z,.65)
 batch(foliage)
 // One open, continuous, independent route: front portals, around the sides,
 // through the rear viewing capsule. Geometry and movement share this curve.
 const path=new T.CatmullRomCurve3([V(-.50,.185,.24),V(-.50,.185,.30),V(-.53,.29,.29),V(-.53,.48,.14),V(-.51,.58,-.13),V(-.37,.61,-.305),V(0,.61,-.305),V(.37,.61,-.305),V(.51,.58,-.13),V(.53,.48,.14),V(.53,.29,.29),V(.50,.185,.30),V(.50,.185,.24)],false,'centripetal')
 path.arcLengthDivisions=250;const pipe=G('open linked transparent tube',root),R=.083
 M(pipe,new T.TubeGeometry(path,140,R,28,false),mat('#dce9e4',{transparent:true,opacity:.105,depthWrite:false,roughness:.13,side:T.DoubleSide}),0,0,0,'open bore')
 const collars=[0,.115,.24,.36,.45,.55,.64,.76,.885,1]
 for(let t of collars){let pos=path.getPointAt(t),d=path.getTangentAt(t),q=G('open circular brass collar',pipe);q.position.copy(pos);q.quaternion.setFromUnitVectors(V(0,0,1),d)
  let sleeve=M(q,new T.CylinderGeometry(R+.002,R+.002,.012,40,1,true),P.cream);sleeve.rotation.x=Math.PI/2;for(let z of [-.006,.006])ring(q,R+.002,.0025,0,0,z,gold)}
 // Rear observation capsule is a hollow expanded sleeve, not a closed globe.
 const cap=G('rear viewing capsule',pipe);let points=[];for(let i=0;i<=18;i++){let a=i/18;points.push([R+.012*Math.sin(a*Math.PI),(.5-a)*.20])}
 let dome=lathe(cap,points,mat('#eee7f5',{transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide,roughness:.15}),0,.61,-.305,'open expanded glazing');dome.rotation.z=Math.PI/2
 for(let x of [-.10,.10])ring(cap,R+.003,.0035,x,.61,-.305,gold,'x')
 return {root,station,wheel,rotor,path,pipe,carousel}
}
