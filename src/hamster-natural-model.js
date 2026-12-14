import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {sleepTraits,sleepBubbleState} from './hamster-sleep-traits.js'
import {snackModel} from './hamster-snacks.js'
import {appearanceOf,breedSpec} from './hamster-appearance.js'
import {appearanceColors} from './hamster-unified-color.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const rand=seed=>{let n=seed>>>0;return()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
const rgb=x=>new T.Color(x),tau=Math.PI*2
// Anatomy authored from side and three-quarter reference photographs.
// One surface: smooth implicit union, radially sampled on one fixed indexed
// topology, then continuously bent along the body axis between the two poses.
let furMap=null;
function fineFurMap(){if(furMap)return furMap;const w=256,h=256,data=new Uint8Array(w*h*4),r=rand(19318),n=Array.from({length:w*32},()=>r());for(let y=0;y<h;y++)for(let x=0;x<w;x++){const fy=y/8,i=Math.floor(fy)%32,j=(i+1)%32,t=fy-i,a=n[i*w+x],b=n[j*w+x],v=Math.round(128+(lerp(a,b,t)-.5)*22),k=(y*w+x)*4;data.set([v,v,v,255],k)}furMap=new T.DataTexture(data,w,h);furMap.wrapS=furMap.wrapT=T.RepeatWrapping;furMap.minFilter=T.LinearMipmapLinearFilter;furMap.magFilter=T.LinearFilter;furMap.generateMipmaps=true;furMap.needsUpdate=true;return furMap}
function ell(x,y,z,e){const [cx,cy,cz,rx,ry,rz,angle=0]=e,vy=y-cy,vz=z-cz,c=Math.cos(angle),sn=Math.sin(angle),dx=(x-cx)/rx,dy=(vy*c+vz*sn)/ry,dz=(-vy*sn+vz*c)/rz,k=Math.hypot(dx,dy,dz);return (k-1)*Math.min(rx,ry,rz)}
function smin(a,b,k){const h=clamp(.5+.5*(b-a)/k);return lerp(b,a,h)-k*h*(1-h)}
function specs(kind){
 const recommended=kind==='R',round=kind==='B+'||recommended,cute=kind!=='A',b=round?1.30:cute?1.20:1.095,head=round?1.14:cute?1.06:1
 const q=[
 [0,1.43,-1.24,1.25*b,1.34*b,1.48],[0,1.46,-.20,1.19*b,1.30*b,1.54],
 [0,1.59,1.06,1.00*b,1.02,1.14],[0,1.78,1.97,1.03*head,.99*head,1.08],
 [0,1.42,2.78,.60*head,.56,.65],[-.48,1.44,2.28,.58*head,.62,.68],[.48,1.44,2.28,.58*head,.62,.68],
 // Short, anatomically attached lower limbs, not stacked primitives.
 [-.65,.43,1.35,.30,.39,.40],[.65,.43,1.35,.30,.39,.40],[-.67,.46,-1.24,.36,.43,.58],[.67,.46,-1.24,.36,.43,.58],
 [0,.58,-2.57,.29,.35,.31]]
 const u=[
 [0,1.10,-.39,1.28*b,1.04,1.10*b],[0,1.91,-.04,1.22*b,1.34,1.09*b],
 [0,3.08,.06,1.02*b,1.17,.85],[0,4.29,.43,1.03*head,.99*head,.99],
 [0,4.22,1.28,.59*head,.56,.62],[-.48,4.04,.84,.58*head,.63,.68],[.48,4.04,.84,.58*head,.63,.68],
 [-.58,2.77,.79,.30,.51,.37],[.58,2.77,.79,.30,.51,.37],[-.67,.25,.12,.37,.24,.54],[.67,.25,.12,.37,.24,.54],
 [0,.47,-1.38,.25,.26,.25]]
 if(round){
 // More compact and rounded throughout, including the natural lower jaw.
 for(const i of [3,4,5,6]){q[i][3]*=1.045;q[i][4]*=1.07;u[i][3]*=1.045;u[i][4]*=1.07}
 for(const i of [5,6]){q[i][0]*=1.10;q[i][3]*=1.10;q[i][4]*=1.12;u[i][0]*=1.10;u[i][3]*=1.10;u[i][4]*=1.12}
 for(const i of [0,1]){q[i][4]*=1.015;u[i][4]*=1.075;u[i][5]*=1.05}
 // Lower body axis rather than widening only the hips.
 for(const e of u){e[1]*=.945;e[4]*=.945}
 q[0][1]=1.69;q[0][4]=1.55;q[1][1]=1.67;q[1][4]=1.54;
 q[9][0]=-.84;q[10][0]=.84;
 if(recommended){
  // A naturally round, seated shape: shoulder merges into a full face,
  // short neck, compact torso and visible hind-foot grounding.
  q[0][1]=1.50;q[0][3]*=.96;q[0][4]=1.30;q[0][5]*=1.05;q[1][1]=1.57;q[1][3]*=1.035;q[1][4]=1.37;q[2][1]=1.65;q[2][3]*=1.14;q[2][4]*=1.13;q[2][5]*=1.12;q[3][1]=1.78; q[11][2]=-2.42;q[11][3]=.18;q[11][4]=.19;q[11][5]=.16;
  q[4][1]=1.33;q[4][2]=2.84;q[4][5]=.65;q[5][4]*=1.03;q[6][4]*=1.03;
  for(const e of u){e[1]*=.88;e[4]*=.91}
  u[2][3]*=1.08;u[2][5]*=1.12;u[2][4]*=1.16;
  u[3][1]-=.06;u[3][5]*=1.08;u[4][1]-=.06;u[4][5]*=.92;
  for(const i of [5,6]){u[i][1]-=.035;u[i][4]*=1.07;u[i][3]*=1.045}
  for(const i of [7,8]){u[i][1]=2.18;u[i][2]=1.32;u[i][3]=.34;u[i][4]=.49;u[i][5]=.48}
 }
 
 }
 if(recommended){
  // Re-sculpted pear-shaped adult with a low, full skull and a short,
  // connected forearm/hindleg silhouette. Dimensions are authored in the
  // same raw unit scale; the four sleeping sculpts share the exact topology.
  const make=(cx,cy,cz,rx,ry,rz,a=0)=>[cx,cy,cz,rx,ry,rz,a];
  q.splice(0,q.length,
    make(0,1.30,-1.00,1.43,1.21,1.46),make(0,1.42,-.20,1.37,1.29,1.38),make(0,1.47,.77,1.14,1.05,1.02),
    make(0,1.57,1.49,1.23,1.10,.98,-.05),make(0,1.12,2.18,.71,.58,.49,-.07),
    ...[-1,1].map(k=>make(k*.48,1.20,1.75,.74,.70,.66)),
    ...[-1,1].map(k=>make(k*.68,.44,1.20,.35,.36,.49,.17)),
    ...[-1,1].map(k=>make(k*.88,.39,-1.15,.42,.37,.55)),
    make(0,.41,-2.24,.21,.20,.24));
  u.splice(0,u.length,
    make(0,1.03,-.25,1.42,.99,1.13),make(0,1.65,.02,1.38,1.13,1.07),make(0,2.37,.13,1.15,1.00,.90),
    make(0,3.24,.42,1.21,1.02,.96),make(0,3.06,1.19,.69,.54,.55),
    ...[-1,1].map(k=>make(k*.49,3.05,.81,.72,.65,.66)),
    ...[-1,1].map(k=>make(k*.62,2.19,.91,.36,.49,.46,.30)),
    ...[-1,1].map(k=>make(k*.80,.25,.09,.42,.25,.58)),
    make(0,.47,-1.20,.21,.23,.23));
  // Authored sleep A-D are surface sculptures, not transforms of the
  // old quadruped. Every endpoint uses the same spherical index template.
  const S=(center,ells,face,ear,eye,fore,hind,tilt=0)=>({center:V(...center),ells,face:V(...face),ear,eye,fore,hind,tilt,blend:.29});
  const E=make;
  const sleep={
   curl:S([0,1.61,-.25],[
    E(0,.94,-.46,1.49,.97,1.19),E(0,1.75,-.94,1.30,1.27,1.00),E(0,2.49,-.40,1.13,.94,.90,-.30),
    E(0,2.28,.15,.94,.91,.79,.28),E(0,2.19,.70,.91,.88,.78,.48),
    E(-.43,1.66,.84,.59,.56,.53,.57),E(.43,1.66,.84,.59,.56,.53,.57),
    E(-.20,1.47,1.15,.32,.31,.35,.74),E(.20,1.47,1.15,.32,.31,.35,.74),E(0,1.34,1.21,.39,.32,.33,.76),
    E(0,1.27,.92,.39,.27,.39,.64),E(0,.46,-1.62,.16,.14,.18)
   ],[0,1.30,1.49],[.61,2.87,.54],[.77,2.04,1.20],[.31,1.24,1.15],[.53,.85,.87],.80),
   side:S([0,1.01,-.13],[
    E(0,1.00,-.67,1.47,1.05,1.29),E(0,.93,-.08,1.32,.99,1.13),E(0,.53,-.14,1.19,.56,1.35),
    E(.63,.49,-.18,.78,.51,1.03),E(-.63,.49,-.18,.78,.51,1.03),
    // Narrower shoulder/neck; the cephalic sculpture has independent
    // round cranium, masseter pads, protruding whisker pads and short jaw.
    E(0,.90,.56,.96,.82,.84,-.06),E(.04,1.03,1.29,.96,.85,.83,.10),
    E(-.46,.65,1.50,.59,.54,.58,.14),E(.49,.64,1.47,.59,.54,.60,.15),
    E(-.22,.44,1.88,.34,.34,.42,.18),E(.22,.44,1.88,.34,.34,.42,.18),
    E(0,.38,1.98,.41,.31,.36,.14),E(0,.22,1.77,.44,.24,.38,.13),
    E(-.56,.37,.98,.35,.34,.51,.25),E(.70,.45,.71,.40,.39,.53,.32),
    E(-.89,.34,-.88,.39,.35,.40),E(.90,.36,-.91,.43,.39,.44),E(0,.47,-1.87,.15,.16,.19)
   ],[0,.25,2.42],[.62,1.91,1.51],[.76,1.27,1.72],[.91,.16,1.17],[1.02,.17,-1.28],.24),
   prone:S([0,1.10,-.17],[
    E(0,1.10,-.46,1.59,1.06,1.18),E(0,1.05,-.03,1.45,1.02,1.07),E(0,.58,-.10,1.25,.58,1.30),E(.72,.40,-.31,.83,.46,1.02),E(-.72,.40,-.31,.83,.46,1.02),
    E(0,.96,.61,.98,.86,.79),E(0,.91,1.14,.99,.87,.78,.12),
    ...[-1,1].map(k=>E(k*.46,.65,1.46,.60,.54,.60,.14)),
    ...[-1,1].map(k=>E(k*.21,.43,1.86,.34,.34,.36,.10)),
    E(0,.38,1.96,.40,.32,.35,.11),E(0,.23,1.77,.40,.25,.35),
    E(0,.35,-1.58,.15,.16,.18)
   ],[0,.29,2.29],[.60,1.78,1.22],[.78,1.16,1.65],[.48,.15,1.27],[.76,.25,-.97],.13),
   belly:S([0,1.29,-.13],[
    E(0,1.28,-.64,1.55,1.22,1.20),E(0,1.22,-.06,1.54,1.19,1.18),E(0,.64,-.23,1.36,.68,1.10),
    E(0,1.23,.58,.98,.87,.79),E(0,1.20,1.25,.97,.94,.82,-.38),
    ...[-1,1].map(k=>E(k*.45,.79,1.43,.60,.56,.58,-.31)),
    ...[-1,1].map(k=>E(k*.21,.33,1.59,.33,.34,.33,-.55)),
    E(0,.25,1.65,.40,.31,.33,-.57),E(0,.42,1.51,.41,.31,.35,-.51),
    E(0,.86,-1.78,.13,.11,.13)
   ],[0,.17,1.94],[.65,1.86,1.38],[.72,.44,1.55],[.57,-.02,.70],[.71,-.04,-.91],.54)

  };
  return {cute,round,recommended,q,u,qStretch:1,qZ:z=>z,headStretch:1,centerQ:V(0,1.42,.02),centerU:V(0,2.03,.02),blend:.32,sleep};
 }
 const qStretch=round?.79:cute?.82:.875,headStretch=recommended?.96:qStretch;
 // Compress only the compact torso; preserve the skull's own fore-aft depth.
 const qZ=z=>z<=.9?z*qStretch:.9*qStretch+(z-.9)*headStretch;
 for(let i=0;i<q.length;i++){const e=q[i];e[2]=[3,4,5,6].includes(i)?qZ(e[2]):e[2]*qStretch;e[5]*=[3,4,5,6].includes(i)?headStretch:qStretch}
 return {cute,round,recommended,q,u,qStretch,qZ,headStretch,centerQ:V(0,1.58,.25*qStretch),centerU:V(0,2.70*(recommended?.8316:round?.945:1),.01),blend:recommended?.49:round?.27:cute?.22:.16}
}
function field(p,s,k){let x=1e3;for(const e of s)x=smin(x,ell(p.x,p.y,p.z,e),k);return x}
function radiusAt(c,d,s,k){let last=0;for(let j=1;j<=54;j++){const r=j*.086;if(field(c.clone().addScaledVector(d,r),s,k)<0)last=r}
 let a=last,b=last+.09;for(let j=0;j<11;j++){const m=(a+b)/2;if(field(c.clone().addScaledVector(d,m),s,k)<0)a=m;else b=m}return (a+b)/2
}
function dirsFor(n=112,m=70){const dirs=[V(0,1,0)],idx=[];for(let j=1;j<m;j++){const t=j*Math.PI/m;for(let i=0;i<n;i++){const a=i*tau/n;dirs.push(V(Math.sin(t)*Math.cos(a),Math.cos(t),Math.sin(t)*Math.sin(a)))}}dirs.push(V(0,-1,0));const ring=(j,i)=>1+(j-1)*n+(i+n)%n;for(let i=0;i<n;i++)idx.push(0,ring(1,i),ring(1,i+1));for(let j=1;j<m-1;j++)for(let i=0;i<n;i++){const a=ring(j,i),b=ring(j,i+1),c=ring(j+1,i),d=ring(j+1,i+1);idx.push(a,c,b,b,c,d)}for(let i=0;i<n;i++)idx.push(dirs.length-1,ring(m-1,i+1),ring(m-1,i));for(let i=0;i<idx.length;i+=3){const a=dirs[idx[i]],b=dirs[idx[i+1]],c=dirs[idx[i+2]];if(b.clone().sub(a).cross(c.clone().sub(a)).dot(a)<0){const v=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=v}}return {dirs,idx}}
const template=dirsFor(),mediumTemplate=dirsFor(64,40),lowTemplate=dirsFor(40,26),radialCache=new Map()
const sculptedPawCache=new Map();
function sculptPaw(refined,low){
 const key=String(refined)+':'+low;if(sculptedPawCache.has(key))return sculptedPawCache.get(key).clone();
 const E=(cx,cy,cz,rx,ry,rz)=>[cx,cy,cz,rx,ry,rz],r=refined?.86:1,ells=[
  E(0,0,-.095,.110*r,.105*r,.115),E(0,0,.005,.142*r,.103*r,.138),
  ...[0,1,2,3].map(i=>E((i-1.5)*.077*r,-.021,.16+.022*(1-Math.abs(i-1.5)/1.5),.039*r,.054*r,.101))];
 const center=V(0,0,.025),{dirs,idx}=dirsFor(low?22:40,low?15:26),positions=dirs.flatMap(d=>center.clone().addScaledVector(d,radiusAt(center,d,ells,.011)).toArray()),geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(idx);geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:'#d28c7e',roughness:.70})),g=new T.Group();mesh.userData.shared=true;g.add(mesh);sculptedPawCache.set(key,g);return g.clone()
}
const pawSupportCache=new Map()
function pawMesh(cute,color,refined=false,low=false,v4=false){
 if(v4){const g=sculptPaw(refined,low),key='v4:'+refined+':'+low;let contact=pawSupportCache.get(key);if(!contact){contact=[];const a=g.children[0].geometry.attributes.position,v=V();for(let ax=-1;ax<=1;ax++)for(let ay=-1;ay<=1;ay++)for(let az=-1;az<=1;az++){if(!ax&&!ay&&!az)continue;let best=Infinity,point=null;const d=V(ax,ay,az);for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);const n=v.dot(d);if(n<best){best=n;point=v.clone()}}contact.push(point.toArray())}pawSupportCache.set(key,contact)}g.userData.contactHull=contact;return g}
 const g=new T.Group(),mat=new T.MeshStandardMaterial({color,roughness:.68});const palm=new T.Mesh(new T.SphereGeometry(1,low?10:20,low?7:14),mat);palm.scale.set(refined?.17:.23,refined?.110:.13,refined?.235:.30);g.add(palm);
 for(let j=0;j<4;j++){const t=new T.Mesh(new T.SphereGeometry(1,low?8:14,low?6:10),mat);t.scale.set(refined?.043:.057,refined?.043:.056,(refined?.116:.15)-.018*Math.abs(j-1.5));t.position.set((j-1.5)*(refined?.074:.104),refined?-.040:-.027,refined?.175:.22);t.rotation.y=(j-1.5)*.09;if(refined)t.rotation.x=-.32;g.add(t);const tip=new T.Mesh(new T.SphereGeometry(1,low?6:10,low?5:8),new T.MeshStandardMaterial({color:'#eaddcc',roughness:.75}));tip.scale.set(refined?.018:.025,refined?.019:.025,refined?.032:.047);tip.position.set(t.position.x,refined?-.061:-.016,(refined?.253:.32)-.018*Math.abs(j-1.5));g.add(tip)}
 // Merge each rigid paw's pink skin/claws into two meshes; their parent
 // still moves independently with the same continuously animated body.
 for(const key of [mat,'claw']){const parts=g.children.filter(o=>key===mat?o.material===mat:o.material!==mat);if(!parts.length)continue;const gs=parts.map(o=>{o.updateMatrix();const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(o.matrix);return q});const merged=mergeGeometries(gs,false);gs.forEach(o=>o.dispose());if(merged){const combined=new T.Mesh(merged,parts[0].material);parts.forEach(o=>{g.remove(o);o.geometry.dispose()});g.add(combined)}}
 const key=String(refined)+':'+String(low);let contact=pawSupportCache.get(key);if(!contact){contact=[];for(let ax=-1;ax<=1;ax++)for(let ay=-1;ay<=1;ay++)for(let az=-1;az<=1;az++){if(!ax&&!ay&&!az)continue;let best=Infinity,point=null;const d=V(ax,ay,az);for(const ch of g.children){const a=ch.geometry.attributes.position,v=V();for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);const n=v.dot(d);if(n<best){best=n;point=v.clone()}}}if(point)contact.push(point.toArray())}pawSupportCache.set(key,contact)}g.userData.contactHull=contact;
 return g
}
function createFurredLimb(low=false){
 const rings=low?8:14,sides=low?10:16,positions=new Float32Array((rings+1)*(sides+1)*3),colors=new Float32Array(positions.length),indices=[];
 for(let i=0;i<rings;i++)for(let j=0;j<sides;j++){const k=i*(sides+1)+j;indices.push(k,k+1,k+sides+1,k+1,k+sides+2,k+sides+1)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(positions,3));geo.setAttribute('color',new T.BufferAttribute(colors,3));geo.setIndex(indices);
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.94,metalness:0,bumpMap:fineFurMap(),bumpScale:.012}));mesh.castShadow=true;mesh.receiveShadow=true;mesh.visible=false;mesh.name='attached fur-covered articulated limb';
 const uv=new Float32Array((rings+1)*(sides+1)*2);for(let i=0;i<=rings;i++)for(let j=0;j<=sides;j++){const k=(i*(sides+1)+j)*2;uv[k]=j/sides;uv[k+1]=i/rings}geo.setAttribute('uv',new T.BufferAttribute(uv,2));
 const hairCount=low?45:180,hairPos=new Float32Array(hairCount*6),hairCol=new Float32Array(hairCount*6),hairGeo=new T.BufferGeometry();hairGeo.setAttribute('position',new T.BufferAttribute(hairPos,3));hairGeo.setAttribute('color',new T.BufferAttribute(hairCol,3));const hair=new T.LineSegments(hairGeo,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.21,depthWrite:false}));hair.name='fine fur on limb';mesh.add(hair);return {mesh,rings,sides,positions,colors,hair,hairPos,hairCol,hairCount}
}
function shapeFurredLimb(limb,root,elbow,wrist,upLocal,floor,color,radii,amount){
 const {mesh,rings,sides,positions,colors}=limb;mesh.visible=amount>.015;if(!mesh.visible)return;
 const path=new T.CatmullRomCurve3([root,elbow,wrist],false,'centripetal'),ref=V(0,0,1),point=V(),tangent=V(),u=V(),v=V(),p=V(),cream=color.clone().lerp(rgb('#c9ae9b'),color.r>.30?.26:.04);
 for(let i=0;i<=rings;i++){const t=i/rings;path.getPoint(t,point);path.getTangent(t,tangent);if(Math.abs(tangent.dot(ref))>.94)u.set(1,0,0);else u.copy(ref);u.addScaledVector(tangent,-u.dot(tangent)).normalize();v.crossVectors(tangent,u).normalize();
  const r=t<.5?lerp(radii[0],radii[1],t*2):lerp(radii[1],radii[2],(t-.5)*2),cc=color.clone().lerp(cream,smooth(.18,.90,t));
  for(let j=0;j<=sides;j++){const a=j/sides*tau,k=(i*(sides+1)+j)*3; p.copy(point).addScaledVector(u,Math.cos(a)*r*amount*.91).addScaledVector(v,Math.sin(a)*r*(.86+.14*t)*amount*.91);if(Number.isFinite(floor)){const h=p.dot(upLocal);if(h<floor+.018)p.addScaledVector(upLocal,floor+.018-h)}p.toArray(positions,k);cc.toArray(colors,k)}
 }
 mesh.geometry.attributes.position.needsUpdate=true;mesh.geometry.attributes.color.needsUpdate=true;mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingSphere()
 const n=mesh.geometry.attributes.normal,nn=V(),dir=V(),hp=limb.hairPos,hc=limb.hairCol;
 for(let i=0;i<limb.hairCount;i++){const r=2+(i*7)%(rings-2),j=(i*11)%sides,k=r*(sides+1)+j,next=Math.min(r+1,rings)*(sides+1)+j;p.fromArray(positions,k*3);nn.fromBufferAttribute(n,k);dir.fromArray(positions,next*3).sub(p).normalize();p.addScaledVector(nn,.003).toArray(hp,i*6);p.clone().addScaledVector(dir,.023*amount).addScaledVector(nn,.007*amount).toArray(hp,i*6+3);for(let v=0;v<3;v++){hc[i*6+v]=colors[k*3+v];hc[i*6+3+v]=colors[k*3+v]*1.035}}
 limb.hair.geometry.attributes.position.needsUpdate=true;limb.hair.geometry.attributes.color.needsUpdate=true;limb.hair.geometry.computeBoundingSphere()
}
function anatomicalSleepLimb(name,s,h){
 if(name==='side'){
  if(h)return {root:V(s*.64,.74,-.77),elbow:V(s*.94,.34,-1.01),paw:V(s*(s>0?1.26:.98),.15,-1.18),toe:V(s*.20,-.05,-.69),radii:[.35,.25,.115],floor:true};
  return s>0?{root:V(.42,.86,.48),elbow:V(.89,.43,1.12),paw:V(1.00,.15,1.58),toe:V(.10,-.08,.99),radii:[.34,.25,.105],floor:true}:{root:V(-.40,.77,.63),elbow:V(-.54,.28,1.30),paw:V(-.12,.12,1.98),toe:V(.15,-.04,.98),radii:[.29,.19,.105],floor:true};
 }
 if(name==='curl'){
  return h?{root:V(s*.48,1.04,-.18),elbow:V(s*.58,.81,.52),paw:V(s*.41,.85,s<0?.81:.68),toe:V(s*.08,.85,.29),radii:[.34,.24,.105],top:V(s*.20,.25,.95)}:{root:V(s*.32,1.91,.35),elbow:V(s*.42,1.44,.80),paw:V(s*.22,1.27,s<0?1.11:1.00),toe:V(s*.08,.30,.94),radii:[.28,.20,.10],top:V(s*.12,-.5,.86)};
 }
 if(name==='prone'){
  return h?{root:V(s*.55,.71,-.73),elbow:V(s*.75,.36,-.88),paw:V(s*.76,.14,-.99),toe:V(s*.09,-.04,-.98),radii:[.32,.22,.095],floor:true}:{root:V(s*.46,.67,.72),elbow:V(s*.53,.28,1.08),paw:V(s*.45,.14,1.42),toe:V(s*.09,-.04,.98),radii:[.29,.19,.088],floor:true};
 }
 if(name==='belly'){
  return h?{root:V(s*.60,.78,-.61),elbow:V(s*.81,.38,-.89),paw:V(s*.73,.16,-.85),toe:V(s*.13,-.68,.72),radii:[.33,.21,.10],top:V(0,-1,0)}:{root:V(s*.43,.70,.49),elbow:V(s*.61,.35,.66),paw:V(s*.57,.15,.74),toe:V(s*.12,-.59,.80),radii:[.26,.16,.085],top:V(0,-1,0)};
 }
 return null
}
function earMesh(cute,low=false,organic=false){const g=new T.Group(),r=cute?.355:.325,N=low?20:48,J=low?6:12,pos=[],col=[],idx=[];
 if(organic){
  const outer=rgb('#886c58'),inner=rgb('#b5786e'),rim=rgb('#a98268');
  for(const back of [false,true])for(let j=0;j<=J;j++)for(let k=0;k<=N;k++){const t=j/J,a=k*tau/N,yy=Math.sin(a),xx=Math.cos(a),x=r*t*xx*(.91+.06*yy),y=r*t*yy,z=(back?-.065*(1-t*t):.015+.090*t*t)-.033*(1-yy)*t;pos.push(x,y,z);let cc=back?outer.clone():inner.clone().lerp(rim,smooth(.63,.90,t)).lerp(outer,smooth(.88,1,t));cc.lerp(outer,smooth(-.28,-.98,yy)*t*.85);col.push(cc.r,cc.g,cc.b)}
  const K=(J+1)*(N+1);for(let b=0;b<2;b++)for(let j=0;j<J;j++)for(let k=0;k<N;k++){const l=b*K+j*(N+1)+k;if(b)idx.push(l,l+N+1,l+1,l+1,l+N+1,l+N+2);else idx.push(l,l+1,l+N+1,l+1,l+N+2,l+N+1)}for(let k=0;k<N;k++){const a=J*(N+1)+k,b=K+a;idx.push(a,b,a+1,a+1,b,b+1)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(idx);geo.computeVertexNormals();g.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.92})));return g
 }
for(let j=0;j<=J;j++)for(let k=0;k<=N;k++){const t=j/J,a=k*tau/N,x=r*t*Math.cos(a),y=r*.94*t*Math.sin(a),z=.12*t*t+.022*Math.cos(a)*t;pos.push(x,y,z);const c=rgb('#6f5143').lerp(rgb('#d79e9b'),smooth(.89,.36,t));col.push(c.r,c.g,c.b);if(j<J&&k<N){const l=j*(N+1)+k;idx.push(l,l+1,l+N+1,l+1,l+N+2,l+N+1)}}const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(pos,3));ge.setAttribute('color',new T.Float32BufferAttribute(col,3));ge.setIndex(idx);ge.computeVertexNormals();const m=new T.Mesh(ge,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.91}));g.add(m);
 const rim=[];for(let i=0;i<=N;i++){let a=i*tau/N;rim.push(V(r*Math.cos(a),r*.94*Math.sin(a),.12+.022*Math.cos(a)))}g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(rim),low?20:48,.014,low?5:8,false),new T.MeshStandardMaterial({color:'#a87c63',roughness:.91})));return g}
export function naturalHamster(kind='A',options={}){
 const cfg=specs(kind),detail=options.detail||'high',low=detail==='low',profile=options.appearance?appearanceOf(options.appearance):null,look=profile?breedSpec(profile.breed):null,{dirs,idx}=detail==='low'?lowTemplate:detail==='medium'?mediumTemplate:template,color=[],colorU=[],rng=rand(kind==='A'?10:20),group=new T.Group();group.name='Natural anatomy candidate '+kind;
 const key=kind+':'+detail;let radial=radialCache.get(key);if(!radial){const qR=[],uR=[],qPos=[],uPos=[];for(const d of dirs){const qd=V(d.x,-d.z,d.y),qr=radiusAt(cfg.centerQ,qd,cfg.q,cfg.blend),ur=radiusAt(cfg.centerU,d,cfg.u,cfg.blend);qR.push(qr);uR.push(ur);qPos.push(cfg.centerQ.clone().addScaledVector(qd,qr));uPos.push(cfg.centerU.clone().addScaledVector(d,ur))}radial={qR,uR,qPos,uPos};radialCache.set(key,radial)}
 const {qR,uR,qPos,uPos}=radial;
 if(cfg.sleep&&!radial.sleep){
  radial.sleep={};for(const [name,sc] of Object.entries(cfg.sleep)){
   sc.blend=name==='curl'?.19:.16;
   for(const sign of [-1,1])for(const hind of [false,true]){
    const spec=anatomicalSleepLimb(name,sign,hind);if(!spec)continue;
    const toe=spec.toe.clone().normalize(),wrist=spec.paw.clone().addScaledVector(toe,-.12),curve=new T.CatmullRomCurve3([spec.root,spec.elbow,wrist],false,'centripetal');
    for(const t of [.22,.49,.73]){const q=curve.getPoint(t),r=t<.5?lerp(spec.radii[0],spec.radii[1],t*2):lerp(spec.radii[1],spec.radii[2],(t-.5)*2);sc.ells.push([q.x,q.y,q.z,r*1.07,r*1.07,r*1.07,0])}
   }
   const sculptSurface=p=>{
    const x=p.x,y=p.y,z=p.z,side=x<0?-1:1;
    const cheekY=name==='curl'?1.80:name==='prone'?.90:1.02,cheekZ=name==='curl'?.84:name==='prone'?1.49:1.70;
    const cheek=Math.exp(-(((Math.abs(x)-.95)/.50)**2+((y-cheekY)/.65)**2+((z-cheekZ)/.60)**2));
    p.x+=side*.045*cheek;
    if(name==='curl'){const recess=Math.exp(-(((y-1.36)/.31)**2+((z-.96)/.45)**2))*smooth(.30,.85,z);
     const crease=Math.exp(-(((Math.abs(x)-1.10)/.58)**2+((y-1.75)/.65)**2+((z-.22)/.48)**2));
     // Keep each vertex on its original outward ray: the crease is a
     // radial indentation, not a lateral fold that can cross itself.
     p.sub(sc.center).multiplyScalar(1-.15*recess-.065*crease).add(sc.center);}
    if(name==='curl'){const a=.13*smooth(.48,1.10,z)*smooth(1.12,1.75,y),c=Math.cos(a),sn=Math.sin(a),yy=p.y-2.0,zz=p.z-.70;p.y=2+yy*c-zz*sn;p.z=.70+yy*sn+zz*c;}

    if(name==='belly'){const angle=.42*smooth(.45,1.43,z),c=Math.cos(angle),sn=Math.sin(angle),xx=p.x,yy=p.y-1.22;p.x=xx*c-yy*sn;p.y=1.22+xx*sn+yy*c;}


    return p
   };
   const points=dirs.map(d=>{const dir=V(d.x,-d.z,d.y);return sculptSurface(sc.center.clone().addScaledVector(dir,radiusAt(sc.center,dir,sc.ells,sc.blend)))});
   const feature=(p)=>{const dir=p.clone().sub(sc.center).normalize();return sculptSurface(sc.center.clone().addScaledVector(dir,radiusAt(sc.center,dir,sc.ells,sc.blend)))};
   const anchors={nose:feature(sc.face),headQ:new T.Quaternion().setFromEuler(new T.Euler(sc.tilt+(name==='curl'?.12:0),0,name==='belly'?.42:0,'XYZ'))};
   for(const sign of [-1,1]){
    const mirrored=a=>V(sign*a[0],a[1],a[2]);anchors['eye'+sign]=feature(mirrored(sc.eye));anchors['ear'+sign]=name==='side'?V(sign*.58,sign>0?1.94:1.61,sign>0?1.62:1.31):feature(mirrored(sc.ear));
    const targets=name==='side'?(sign===1?{fore:V(1.13,.19,1.23),hind:V(1.05,.25,-1.21)}:{fore:V(-.45,.24,1.68),hind:V(-.90,.23,-1.12)}):name==='curl'?{fore:V(sign*(sign<0?.25:.36),1.30,sign<0?1.16:1.03),hind:V(sign*(sign<0?.38:.52),.82,sign<0?.94:.79)}:null;
    anchors['fore'+sign]=feature(targets?.fore||mirrored(sc.fore));anchors['hind'+sign]=feature(targets?.hind||mirrored(sc.hind));
   }
   radial.sleep[name]={points,anchors,sc};
  }
 }
 for(let i=0;i<dirs.length;i++){const d=dirs[i],qr=qR[i],ur=uR[i],p=qPos[i];
  // Real golden coat: grizzled copper-brown back, cream underside,
  // softly lighter muzzle, dark cheek markings near the ear.
  const belly=smooth(1.26,.56,p.y)*(1-smooth(.34,.73,d.y)),muzzle=smooth(.72,.99,d.y)*smooth(1.71,1.06,p.y),hump=smooth(.2,2.78,p.y)*(1-smooth(1,3.2,p.z));
  const darkCheek=Math.exp(-((Math.abs(p.x)-.94)**2*7+(p.y-1.89)**2*8+(p.z-1.85)**2*6));
  const c=rgb(cfg.cute?'#b88754':'#925628').lerp(rgb(cfg.cute?'#e5b77d':'#ce9456'),.4+.19*Math.sin(p.z*1.5+p.y)).lerp(rgb('#795132'),hump*.62+darkCheek*.30).lerp(rgb('#f1e0c6'),clamp(belly*.92+muzzle*.55));const speckle=.92+rng()*.17;c.multiplyScalar(speckle);color.push(c.r,c.g,c.b);
  // The same two-tone markings remain stable by anatomical region at
  // both endpoints: gold forehead and cheeks, pale jaw, white belly.
  const up=cfg.centerU.clone().addScaledVector(d,ur),chest=smooth(.20,.88,up.z)*(1-smooth(3.45,3.96,up.y)),chin=smooth(3.99,3.65,up.y)*smooth(.78,1.56,up.z)*smooth(2.95,3.55,up.y),back=smooth(.25,-.80,up.z)*smooth(1.0,2.9,up.y);
  const cu=rgb(cfg.cute?'#b88754':'#925628').lerp(rgb(cfg.cute?'#e5b77d':'#ce9456'),.52+.08*Math.sin(up.y*1.4)).lerp(rgb('#795132'),back*.55).lerp(rgb('#f1e0c6'),clamp(chest*.97+chin*.47));cu.multiplyScalar(speckle);colorU.push(cu.r,cu.g,cu.b)
 }
 // The existing twenty-seven appearance presets use stable surface
 // markings. The approved body stays unchanged; only its anatomical
 // coordinate range is mapped to the colour painter for both poses.
 if(profile){function paint(points,pose){const a=new T.Box3().setFromPoints(points),size=a.getSize(V()),out=points.flatMap(p=>[p.x*2.77/(size.x*.5),(p.y-a.min.y)/size.y*(pose==='upright'?7.05:4.58),(p.z-a.min.z)/size.z*(pose==='upright'?5.32:6.08)+(pose==='upright'?-2.48:-.61)]),b=appearanceColors({pose},profile.color,new T.Float32BufferAttribute(out,3),profile);return Array.from(b,v=>v/255)}color.splice(0,color.length,...paint(qPos,'quadruped'));colorU.splice(0,colorU.length,...paint(uPos,'upright'))}
 // Paint the reference's warm gray-taupe coat and creamy cheeks from
 // anatomical coordinates. Other existing coats retain their catalogue painter.
 const coatPaint=(points,name)=>{
  const out=[];for(const p of points){
   const v=p.y,zz=p.z,ab=Math.abs(p.x),cheek=name==='curl'?Math.exp(-((v-1.68)**2*1.7+(zz-.97)**2*1.4))*smooth(.18,.75,ab):Math.exp(-((v-(name==='prone'?.84:1.04))**2*1.5+(zz-1.72)**2*1.55))*smooth(.20,.78,ab);
   const belly=name==='upright'?smooth(.05,.84,zz)*smooth(3.38,2.32,v):name==='curl'?smooth(.45,.99,zz)*smooth(1.72,.60,v):smooth(1.16,.27,v)*(name==='belly'?1-.79*smooth(.55,1.60,zz):1);
   const faceCenter=name==='curl'?[1.65,.93]:name==='belly'?[.78,1.44]:name==='prone'?[.65,1.47]:[.62,1.47];const sideFace=['curl','side','prone','belly'].includes(name)?Math.exp(-(((ab-.56)/.57)**2+((v-faceCenter[0])/.62)**2+((zz-faceCenter[1])/.66)**2)):cheek;
   const under=name==='side'?belly*(1-.55*smooth(.80,1.80,zz)):belly;
   const tip=name==='side'?Math.exp(-(((v-.38)/.34)**2+((zz-2.0)/.45)**2))*.78:0;
   const c=rgb('#725a47').lerp(rgb('#59483d'),smooth(1.55,2.85,v)*.36).lerp(rgb('#d4b79d'),clamp(Math.max(under*.99,sideFace*(name==='belly'?.63:.88),tip)));
   const grain=1+.014*Math.sin(p.x*31+p.z*21)*Math.sin(p.y*37-p.z*29);c.multiplyScalar(grain);out.push(c.r,c.g,c.b)
  }return out
 };
 const useGray=cfg.recommended&&profile?.color==='gray'&&profile?.breed==='classic';
 if(useGray){color.splice(0,color.length,...coatPaint(qPos,'quad'));colorU.splice(0,colorU.length,...coatPaint(uPos,'upright'))}
 const sleepColors={};if(radial.sleep)for(const [name,d] of Object.entries(radial.sleep))sleepColors[name]=useGray?coatPaint(d.points,name):color;
 const geometry=new T.BufferGeometry(),positions=new Float32Array(dirs.length*3);
 const adj=Array.from({length:dirs.length},()=>[]);for(let j=0;j<idx.length;j+=3)for(let k=0;k<3;k++)adj[idx[j+k]].push(j);
 function closestSkin(p){
  let nearest=0,dist=Infinity;const v=V();for(let i=0;i<dirs.length;i++){v.fromArray(positions,i*3);const d=v.distanceToSquared(p);if(d<dist){nearest=i;dist=d}}
  let result=V().fromArray(positions,nearest*3),normal=V().fromBufferAttribute(geometry.attributes.normal,nearest),best=dist;const tri=new T.Triangle(),q=V(),n=V();
  for(const j of adj[nearest]){tri.a.fromArray(positions,idx[j]*3);tri.b.fromArray(positions,idx[j+1]*3);tri.c.fromArray(positions,idx[j+2]*3);tri.closestPointToPoint(p,q);const d=q.distanceToSquared(p);if(d<best){best=d;result.copy(q);tri.getNormal(n);normal.copy(n)}}
  return {p:result,n:normal.normalize(),index:nearest}
 }
geometry.setAttribute('position',new T.BufferAttribute(positions,3));geometry.setAttribute('color',new T.Float32BufferAttribute(color,3));geometry.setIndex(idx);
 const uv=dirs.flatMap(d=>[Math.atan2(d.z,d.x)/(Math.PI*2)+.5,Math.acos(clamp(d.y,-1,1))/Math.PI]);geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const body=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.94,metalness:0,bumpMap:cfg.recommended?fineFurMap():null,bumpScale:cfg.recommended?.016:0}));body.name='one continuous anatomically blended skin';body.castShadow=true;body.receiveShadow=true;group.add(body);
 const eyes=[],ears=[],paws=[],whiskers=[],black=new T.MeshPhysicalMaterial({color:'#15100d',roughness:.16,clearcoat:1,clearcoatRoughness:.12}),pink=new T.MeshStandardMaterial({color:'#bd7c78',roughness:.53}),mouthmat=new T.MeshStandardMaterial({color:'#704b42',roughness:.8});
 for(const sign of [-1,1]){
  const eye=new T.Group(),iris=new T.Mesh(new T.SphereGeometry(1,low?14:28,low?10:20),black);iris.scale.set(cfg.recommended?.213:cfg.cute?.244:.200,cfg.recommended?.231:cfg.cute?.266:.230,cfg.recommended?.074:.102);eye.add(iris);const lidPath=new T.CatmullRomCurve3([V(-.165,.018,.057),V(-.083,-.026,.074),V(0,-.041,.083),V(.083,-.026,.074),V(.165,.018,.057)]),lidSegments=low?10:18,lidGeo=new T.TubeGeometry(lidPath,lidSegments,cfg.recommended?.012:.012,5,false);if(cfg.recommended){const a=lidGeo.attributes.position,p=V();for(let i=0;i<=lidSegments;i++){const t=i/lidSegments,c=lidPath.getPointAt(t),w=.12+.88*Math.sin(Math.PI*t)**.65;for(let j=0;j<=5;j++){const k=i*6+j;p.fromBufferAttribute(a,k).sub(c).multiplyScalar(w).add(c);a.setXYZ(k,p.x,p.y,p.z)}}lidGeo.computeVertexNormals()}const lid=new T.Mesh(lidGeo,new T.MeshStandardMaterial({color:'#49372e',roughness:.9}));lid.visible=false;eye.add(lid);const irisY=iris.scale.y;const cross=new T.Group();cross.name='face-attached farewell eye';const crossMat=new T.MeshStandardMaterial({color:'#412d28',roughness:.9});for(const slope of [-1,1]){const a=new T.Mesh(new T.CylinderGeometry(.017,.017,.25,10),crossMat);a.rotation.z=slope*Math.PI/4;a.position.z=.055;cross.add(a)}cross.visible=false;eye.add(cross);group.add(eye);eyes.push({o:eye,sign,iris,cross,lid,irisY});
  const ear=earMesh(cfg.cute,low,cfg.recommended);group.add(ear);ears.push({o:ear,sign});
  for(const hind of [false,true]){const paw=pawMesh(cfg.cute,'#d69e92',cfg.recommended&&!hind,low,cfg.recommended);paw.name='anatomical-paw-'+(hind?'hind':'front')+'-'+sign;group.add(paw);const limb=cfg.recommended?createFurredLimb(low):null;if(limb)group.add(limb.mesh);paws.push({o:paw,sign,hind,limb})}
 }
 const nose=new T.Mesh(new T.SphereGeometry(1,low?12:24,low?8:16),pink);nose.scale.set(cfg.recommended?.139:.194,cfg.recommended?.094:.135,cfg.recommended?.098:.113);if(cfg.recommended){const a=nose.geometry.attributes.position,v=V();for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);v.x*=.83+.20*(v.y+1);v.y*=.93;a.setXYZ(i,v.x,v.y,v.z)}nose.geometry.computeVertexNormals()}group.add(nose);const nostrils=[];for(const sign of [-1,1]){const m=new T.Mesh(new T.SphereGeometry(1,12,8),mouthmat);m.scale.set(cfg.recommended?.024:.039,cfg.recommended?.016:.026,cfg.recommended?.014:.023);group.add(m);nostrils.push({m,sign})}
 const mouthPositions=new Float32Array(25*3),mouthGeo=new T.BufferGeometry();mouthGeo.setAttribute('position',new T.BufferAttribute(mouthPositions,3));const mouth=new T.Line(mouthGeo,new T.LineBasicMaterial({color:'#805e4b',transparent:true,opacity:.38}));group.add(mouth);
 // Fine short strand geometry follows the same live surface, with fixed
 // barycentric strand roots instead of a fur photograph or billboard.
 let hairCount=options.hairCount??(detail==='low'?1400:detail==='medium'?6500:cfg.recommended?42000:cfg.cute?23000:37000),hairPos=new Float32Array(hairCount*6),hairCol=new Float32Array(hairCount*6);const roots=[],hairR=rand(765+kind.charCodeAt(0));
 const area=[],cum=[];let total=0;for(let i=0;i<idx.length;i+=3){const a=qPos[idx[i]],b=qPos[idx[i+1]],c=qPos[idx[i+2]],w=b.clone().sub(a).cross(c.clone().sub(a)).length()*.5;total+=w;cum.push(total)}
 function appendHair(first,count){for(let i=first;i<count;i++){let a=hairR()*total,l=0,h=cum.length-1;while(l<h){let m=(l+h)>>1;if(cum[m]<a)l=m+1;else h=m}const tri=idx.slice(l*3,l*3+3),r1=Math.sqrt(hairR()),r2=hairR(),w=[1-r1,r1*(1-r2),r1*r2],len=(cfg.recommended?.024:cfg.cute?.044:.055)*(profile?.fur==='long'?2.65:1)*(0.65+hairR()*(cfg.recommended?.85:1.25)),tint=cfg.recommended?.995+hairR()*.035:.76+hairR()*.55;roots.push({tri,w,len,tint,drift:(hairR()-.5)*.35});for(let j=0;j<3;j++){let c=0;for(let k=0;k<3;k++)c+=color[tri[k]*3+j]*w[k];hairCol[i*6+j]=c*(cfg.recommended?.98:.72);hairCol[i*6+3+j]=Math.min(1,c*tint)}}}
 appendHair(0,hairCount);
 const hairGeo=new T.BufferGeometry();hairGeo.setAttribute('position',new T.BufferAttribute(hairPos,3));hairGeo.setAttribute('color',new T.BufferAttribute(hairCol,3));const hair=new T.LineSegments(hairGeo,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:cfg.recommended?.16:cfg.cute?.46:.51,depthWrite:false}));hair.name='surface-attached individual short fur strands';group.add(hair);hairGeo.setDrawRange(0,hairCount*2);
 function setHairCount(count){count=Math.max(0,Math.min(42000,Math.floor(count)));if(count===hairCount)return false;
 if(count>roots.length){const old=roots.length,a=new Float32Array(count*6),b=new Float32Array(count*6);a.set(hairPos);b.set(hairCol);hairPos=a;hairCol=b;appendHair(old,count);hairGeo.setAttribute('position',new T.BufferAttribute(hairPos,3));hairGeo.setAttribute('color',new T.BufferAttribute(hairCol,3))}
 hairCount=count;hairGeo.setDrawRange(0,count*2);return true}
 const whiskMat=new T.LineBasicMaterial({color:'#e8dac6',transparent:true,opacity:cfg.recommended?.32:.70}),whiskCount=low?4:7,whiskSegments=low?6:12,whiskPositions=new Float32Array(2*whiskCount*whiskSegments*2*3),whiskGeo=new T.BufferGeometry();whiskGeo.setAttribute('position',new T.BufferAttribute(whiskPositions,3));const whiskMesh=new T.LineSegments(whiskGeo,whiskMat);group.add(whiskMesh);
 for(let s of [-1,1])for(let i=0;i<whiskCount;i++)whiskers.push({s,i})
 function sampleSurface(target,pose){const upright=pose>.5,c=upright?cfg.centerU:cfg.centerQ,sp=upright?cfg.u:cfg.q,dir=target.clone().sub(c).normalize();return c.clone().addScaledVector(dir,radiusAt(c,dir,sp,cfg.blend))}
 const anchors={};
 for(const sign of [-1,1]){anchors['eye'+sign]={q:sampleSurface(V(sign*(cfg.round?1.00:.91),2.08,cfg.qZ(2.45)),0),u:sampleSurface(V(sign*(cfg.round?1.00:.91),4.55*(cfg.recommended?.8316:cfg.round?.945:1),1.03),1)};anchors['ear'+sign]={q:V(sign*(cfg.round?.79:.72),cfg.round?2.73:2.57,cfg.qZ(1.42)),u:V(sign*(cfg.round?.81:.74),4.99*(cfg.recommended?.855:cfg.round?.965:1),.20)}}
 if(cfg.recommended){for(const sign of [-1,1]){anchors['eye'+sign]={q:sampleSurface(V(sign*.98,1.83,1.99),0),u:sampleSurface(V(sign*.98,3.47,1.01),1)};anchors['ear'+sign]={q:V(sign*.77,2.37,1.28),u:V(sign*.75,3.99,.20)}}}
 anchors.nose={q:sampleSurface(V(0,1.49,cfg.qZ(3.5)),0),u:sampleSurface(V(0,4.25*(cfg.recommended?.8316:cfg.round?.945:1),2),1)};
 if(cfg.recommended)anchors.nose={q:sampleSurface(V(0,1.12,2.69),0),u:sampleSurface(V(0,3.09,1.86),1)};
 const normal=V(),point=V(),a=V(),n=V(),t=V();
 const bubble=new T.Mesh(new T.SphereGeometry(.34,24,18),new T.MeshPhysicalMaterial({color:'#e1f3fb',transparent:true,opacity:.40,roughness:.055,clearcoat:1,envMapIntensity:1.25,depthWrite:false}));bubble.name='candidate-nose-bubble';bubble.visible=false;group.add(bubble);const pop=new T.Group();pop.name='candidate-nose-pop';for(let i=0;i<6;i++){const q=new T.Mesh(new T.SphereGeometry(.055,10,8),bubble.material);pop.add(q)}pop.visible=false;group.add(pop);
 const food=snackModel('seed');food.visible=false;group.add(food);
 function applyPose(rear,action=null){
  group.position.set(0,0,0);group.rotation.set(0,0,0);bubble.visible=false;pop.visible=false;food.visible=false;
  const pose=action||{},clock=pose.clock||0,quad=1-rear,sideSign=x=>x<0?-1:1;
  const sleepKind=pose.visualSleepPose||pose.sleepPose||'curl',curl=clamp(pose.curl||0),rest=clamp(pose.proneSettle||0),sleepAmount=Math.max(curl,rest),breathing=pose.sleepTraits||sleepTraits('preview');
  const tuck=sleepKind==='curl'?curl:sleepKind==='lean'?rest*.45:rest;
  const sculpture=radial.sleep?.[sleepKind==='lean'?'side':sleepKind],sculptBlend=sculpture?Math.max(curl,rest):0;
  const blendFeature=(p,name)=>sculpture&&sculptBlend?p.lerp(sculpture.anchors[name],sculptBlend):p;
  const headQ=sculpture?new T.Quaternion().slerp(sculpture.anchors.headQ,sculptBlend):new T.Quaternion();
  const sleepRoll=sculpture?(sleepKind==='curl'?-curl*.15:sleepKind==='side'?-(pose.roll||0)*.19:(pose.roll||0)):(pose.roll||0)+curl*1.08,
   sleepTilt=(pose.tilt||0)+(sculpture?(sleepKind==='belly'?.09*rest:sleepKind==='prone'?-.10*rest:sleepKind==='side'?-.04*rest:0):0);
  const rotationQ=new T.Quaternion().setFromEuler(new T.Euler(sleepTilt,0,sleepRoll,'XYZ'));
  let skinSupportFloor=null;

  // Pose-specific skin deformation. A is sagittal spinal flexion
  // (the nose and pelvis curl toward the belly), not a lateral head kink.
  // All other stances share the same anatomical coordinates and topology.
  const sleepDeform=p=>{
   if(!sleepAmount)return p;
   const x=p.x,y=p.y,z=p.z,torso=1-smooth(.65,1.50,z),hip=1-smooth(-1.4,-.25,z);
   const front=sleepKind==='belly'?rest:0;
   // Full cheeks and rump stay round. Shorten the trunk, not the cranium.
   const compact=sleepKind==='prone'?.21*rest:sleepKind==='side'?.065*rest:sleepKind==='belly'?.075*rest:0;
   if(compact){const neck=.85;p.z=z-compact*Math.min(z-neck,0);p.x*=1+compact*.40*torso;p.y+=compact*.21*hip*smooth(.7,1.7,y)}
   const headTuck=(sleepKind==='curl'?0:sleepKind==='prone'?.22:sleepKind==='side'?.16:sleepKind==='belly'?.37:0)*tuck*smooth(.55,1.25,z);
   const dy=p.y-1.62,dz=p.z-.76;
   p.y=1.62+dy*Math.cos(headTuck)-dz*Math.sin(headTuck);p.z=.76+dy*Math.sin(headTuck)+dz*Math.cos(headTuck);
   if(sleepKind==='side'){const twist=-.22*rest*smooth(.74,1.65,z),cx=p.x,cy=p.y-1.55;p.x=cx*Math.cos(twist)-cy*Math.sin(twist);p.y=1.55+cx*Math.sin(twist)+cy*Math.cos(twist)}
   p.y-=rest*.095*torso*smooth(.3,1.25,y);
   const leg=(1-smooth(.25,1.12,y))*smooth(.28,.70,Math.abs(x));
   const amount=(sleepKind==='prone'?.19:sleepKind==='belly'?.10:sleepKind==='side'?.08:.08)*tuck*leg;
   p.x*=1-amount;p.y+=amount*.55;p.z+=amount*(z>.2?-.24:.28);
   // Extend short, fur-covered arm and thigh lobes on the inverted belly.
   // These are part of the continuous skin, not separate floating limbs.
   if(front){const limb=(cx,cz,rx,rz)=>Math.exp(-(((Math.abs(x)-cx)/rx)**2+((z-cz)/rz)**2+((y-.43)/.66)**2));
    const f=limb(.65,1.12,.46,.60),h=limb(.84,-1.06,.46,.68);
    p.y-=front*(.34*f+.19*h);p.z+=front*(.18*f-.07*h);p.x+=(x<0?-1:1)*front*(.030*f+.05*h);
   }
   if(curl>1e-6){
    const k=.775*curl,cy=1.56,axis=.20;
    // A smoothly contracted ventral radius retains a positive local
    // Jacobian; the dorsal curve and the head stay full.
    const az=Math.min(p.z,1.38),theta=k*(az-axis),tail=p.z-az,dy=p.y-cy;
    const radial=dy*(dy<0?1-.38*curl:1);
    p.y=cy-(1-Math.cos(theta))/k+Math.cos(theta)*radial-Math.sin(theta)*tail;
    p.z=axis+Math.sin(theta)/k+Math.sin(theta)*radial+Math.cos(theta)*tail;
    p.x*=1+.035*curl*hip;p.y+=.13*curl*smooth(1.0,2.1,z);
    // Chest anchored forearms reach inward toward the curled muzzle.
    const reach=Math.exp(-(((Math.abs(x)-.56)/.47)**2+((z-1.43)/.70)**2+((y-.45)/.66)**2));
    p.z+=.88*curl*reach;p.y-=.40*curl*reach;
   }
   return p
  };
  const deform=(p,index=null)=>{
   if(!action)return p;
   const x=p.x,y=p.y,z=p.z,face=quad*smooth(.85,1.9,z)*smooth(.3,1.25,y)*(1-smooth(2.0,2.78,y))+rear*smooth(2.4,3.2,y)*(1-smooth(3.55,4.1,y))*smooth(.18,.75,z);
   const cheek=clamp(pose.cheek??.45)-.45;p.x+=sideSign(x)*face*cheek*.25*smooth(.06,.55,Math.abs(x));p.z+=face*cheek*.11;
   const gait=clamp(pose.gait||0)*quad,leg=(1-smooth(.25,1.08,y))*smooth(.36,.78,Math.abs(x))*smooth(.45,.85,Math.abs(z-.15)),phase=(pose.stride||clock*8.4)+(sideSign(x)*sideSign(z-.15)<0?Math.PI:0);
   p.y+=leg*gait*.18*Math.max(0,Math.sin(phase));p.z+=leg*gait*.20*Math.cos(phase);
   p.y*=1-clamp(pose.crouch||0)*quad*.075*(smooth(.35,1.1,y));p.z+=clamp(pose.stretch||0)*quad*.19*Math.min(z,1.02);
   const sniff=pose.behavior==='sniff'?(.75+.25*Math.sin(clock*9)):0;
   // The nose lowers through neck rotation. Skull and facial landmarks
   // retain their shared rigid head transform beyond the shoulder blend.
   const rot=-quad*sniff*.24*smooth(.65,1.40,z),dy=p.y-1.62,dz=p.z-.83;
   p.y=1.62+dy*Math.cos(rot)+dz*Math.sin(rot);p.z=.83-dy*Math.sin(rot)+dz*Math.cos(rot);
   if(pose.behavior==='scurry'&&gait){p.y+=.075*gait*Math.sin(clock*17)*smooth(.7,1.7,y);p.z*=1+.032*gait*Math.sin(clock*15)}
   // Belly-up rest tucks the paws and gently bends the spinal axis while
   // rotating progressively, instead of merely inverting the walk silhouette.
   if(sleepKind==='belly'&&rest>0){p.x*=1+.035*rest;p.y+=.16*leg*rest}
   const upper=rear*smooth(.25,.52,Math.abs(x))*Math.exp(-((Math.abs(x)-.57)**2*7+(y-2.0)**2*4+(z-1.2)**2*3));
   const suffix=x<0?'L':'R',gesture=(pose['wash'+suffix]||0)*.52+(pose['groom'+suffix]||0)*.36+(pose['nibble'+suffix]||0)*.27+(pose['reach'+suffix]||0)*.25;
   p.y+=upper*gesture;p.z+=upper*gesture*.13;
   p.y+=leg*quad*(pose['dig'+suffix]||0)*.09;p.z+=leg*quad*(pose['dig'+suffix]||0)*.30;
   if(sculpture&&sculptBlend){if(index!==null)p.lerp(sculpture.points[index],sculptBlend)}else sleepDeform(p);
   const breathe=1+(pose.sleeping?.012:.005)*Math.sin(clock*(pose.sleeping?breathing.rate:3.5)+(pose.sleeping?breathing.phase:0));p.x*=breathe;
   return p
  };

  rear=clamp(rear);const theta=(1-rear)*Math.PI/2,co=Math.cos(theta),si=Math.sin(theta),center=cfg.centerQ.clone().lerp(cfg.centerU,rear);let min=Infinity;
  for(let i=0;i<dirs.length;i++){const d=dirs[i],r=lerp(qR[i],uR[i],rear),y=center.y+(d.y*co-d.z*si)*r,z=center.z+(d.y*si+d.z*co)*r;positions[i*3]=d.x*r;positions[i*3+1]=y;positions[i*3+2]=z;min=Math.min(min,y)}
  const lift=.027-min,work=V();for(let i=0;i<dirs.length;i++){positions[i*3+1]+=lift;if(action)deform(work.fromArray(positions,i*3),i).toArray(positions,i*3)}
  // Shape the resting side against its support plane by spreading weight
  // across shoulder, abdomen and rump. Use actual vertices, not a shadow
  // or a camera offset. The correction fades in and out with the sleep pose.
  if(sculpture&&sculptBlend>0&&sleepKind!=='curl'){
   const v=V(),upLocal=V(0,1,0).applyQuaternion(rotationQ.clone().invert()),floorBins=[Infinity,Infinity,Infinity],bins=z=>z<-.35?0:z>.80?2:1;
   for(let i=0;i<positions.length;i+=3){v.fromArray(positions,i);const bin=bins(v.z),h=v.dot(upLocal);floorBins[bin]=Math.min(floorBins[bin],h)}
   const floor=Math.min(...floorBins),mid=Number.isFinite(floorBins[1])?floorBins[1]:floor;
   const at=z=>z<0?lerp(mid,Number.isFinite(floorBins[0])?floorBins[0]:floor,smooth(-.12,-.92,z)):lerp(mid,Number.isFinite(floorBins[2])?floorBins[2]:floor,smooth(.45,1.30,z));
   for(let i=0;i<positions.length;i+=3){v.fromArray(positions,i);const localFloor=at(v.z),h=v.dot(upLocal),w=1-smooth(.06,.78,h-localFloor),shift=clamp(localFloor-floor,0,.45)*w*sculptBlend;v.addScaledVector(upLocal,-shift).toArray(positions,i)}
  }
  if(sculpture&&sculptBlend){const u=V(0,1,0).applyQuaternion(rotationQ.clone().invert()),p=V();skinSupportFloor=Infinity;for(let j=0;j<positions.length;j+=3){p.fromArray(positions,j);skinSupportFloor=Math.min(skinSupportFloor,p.dot(u))}}
  geometry.attributes.position.needsUpdate=true;const ca=geometry.attributes.color.array;for(let i=0;i<ca.length;i++)ca[i]=lerp(lerp(color[i],colorU[i],rear),sculpture&&sleepColors[sleepKind==='lean'?'side':sleepKind]?sleepColors[sleepKind==='lean'?'side':sleepKind][i]:color[i],sculptBlend);geometry.attributes.color.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingSphere();
  const up=V(0,1,0),faceZ=V(0,0,1);
  const sleepOrientation=(base)=>{
   if(!sleepAmount)return new T.Quaternion();
   const origin=sleepDeform(base.clone()),z=sleepDeform(base.clone().add(V(0,0,.04))).sub(origin).normalize(),y0=sleepDeform(base.clone().add(V(0,.04,0))).sub(origin).normalize(),x=y0.clone().cross(z).normalize(),y=z.clone().cross(x).normalize();
   return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
  };
  const getAnchor=k=>{
   if(k.startsWith('ear'))return deform(anchors[k].q.clone().lerp(anchors[k].u,rear).add(V(0,lift,0)));
   const q=anchors[k].q.clone().sub(cfg.centerQ).normalize(),u=anchors[k].u.clone().sub(cfg.centerU).normalize(),d=V(q.x,q.z,-q.y).lerp(u,rear).normalize(),qd=V(d.x,-d.z,d.y),r=lerp(radiusAt(cfg.centerQ,qd,cfg.q,cfg.blend),radiusAt(cfg.centerU,d,cfg.u,cfg.blend),rear);
   return center.clone().add(V(d.x*r,(d.y*co-d.z*si)*r+lift,(d.y*si+d.z*co)*r))
  };
  for(const {o,sign,iris,cross,lid,irisY} of eyes){const shut=clamp(pose.sleepEye??(pose.sleeping?1:0)),closed=shut>.89&&!pose.dead;lid.visible=closed;iris.visible=!pose.dead&&!closed;cross.visible=!!pose.dead;const base=getAnchor('eye'+sign),rawP=blendFeature(deform(base.clone()),'eye'+sign),surface=cfg.recommended?closestSkin(rawP):null,p=surface?surface.p:rawP,rawDir=V(sign*(cfg.recommended?.64:.72),.05,cfg.recommended?.77:.69).normalize(),dir=surface?rawDir.clone().applyQuaternion(headQ).lerp(surface.n,.85).normalize():deform(base.clone().addScaledVector(rawDir,.08)).sub(p).normalize();o.position.copy(p).addScaledVector(dir,cfg.recommended?-.006:-.029);o.quaternion.setFromUnitVectors(faceZ,dir);if(closed&&cfg.recommended)o.position.addScaledVector(dir,-.026);if(sculpture&&sculptBlend)o.rotateZ(sign*(sleepKind==='curl'?.60:sleepKind==='side'?.90:sleepKind==='belly'?.22:0)*sculptBlend);o.scale.setScalar(look?.eye??1);iris.scale.y=irisY*(pose.dead?1:Math.max(.075,(Number.isFinite(pose.blink)?pose.blink:1)*(1-.925*shut)));}
  for(const {o,sign} of ears){o.position.copy(blendFeature(getAnchor('ear'+sign),'ear'+sign));o.rotation.set(-.22,sign*.43,sign*-.20);if(sleepAmount){o.quaternion.premultiply(sculpture?headQ:sleepOrientation(anchors['ear'+sign].q));if(sculpture&&sculptBlend){const contact=closestSkin(o.position),out=V(sign*.70,.25,.67).normalize().applyQuaternion(headQ).lerp(contact.n,.35).normalize();o.position.lerp(contact.p.clone().addScaledVector(contact.n,sleepKind==='side'&&sign<0?-.13:.012).add(V(0,sleepKind==='side'&&sign<0?-.035:.082,0)),sculptBlend);o.quaternion.slerp(new T.Quaternion().setFromUnitVectors(faceZ,out),sculptBlend)}if(sleepKind==='belly'){o.rotateX(.25*rest);o.position.y-=.07*rest}}o.scale.setScalar((look?.ear??1)*(cfg.recommended?lerp(.83,.65,sleepAmount):1))}
  const noseBase=getAnchor('nose'),rawNs=blendFeature(deform(noseBase.clone()),'nose'),ns=cfg.recommended?closestSkin(rawNs).p:rawNs.clone(),faceOffset=ns.clone().sub(rawNs),localFace=(x,y,z)=>sculpture&&sculptBlend?deform(noseBase.clone().add(V(x,y,z))).lerp(sculpture.anchors.nose.clone().add(V(x,y,z).applyQuaternion(sculpture.anchors.headQ)),sculptBlend).add(faceOffset):deform(noseBase.clone().add(V(x,y,z))).add(faceOffset);nose.quaternion.copy(headQ);nose.position.copy(localFace(0,0,.028));for(const {m,sign}of nostrils)m.position.copy(localFace(sign*(cfg.recommended?.047:.080),cfg.recommended?-.014:-.021,cfg.recommended?.099:.126));
  const pts=[localFace(-.13,-.145,.008),localFace(-.065,-.16,.026),localFace(0,-.12,.033),localFace(.065,-.16,.026),localFace(.13,-.145,.008)];const lipPts=new T.CatmullRomCurve3(pts).getPoints(24);for(let i=0;i<lipPts.length;i++)lipPts[i].toArray(mouthPositions,i*3);mouthGeo.attributes.position.needsUpdate=true;mouthGeo.computeBoundingSphere();mouth.visible=!(cfg.recommended&&sleepAmount>.5)
  for(const {o,sign,hind,limb}of paws){const p=hind?V(sign*(cfg.round?.84:.67),.16,-1.30*cfg.qStretch).lerp(V(sign*(cfg.round?.82:.67),.14,cfg.round?.44:.34),rear):V(sign*.65,.14,1.54*cfg.qStretch).lerp(cfg.round?sampleSurface(V(sign*.66,cfg.recommended?2.15:2.63*.945,cfg.recommended?1.29:2.2),1).add(V(0,-.04,cfg.recommended?.044:.12)):V(sign*.51,2.55,1.04),rear);p.y+=lift;if(cfg.round){if(hind)p.y=.13;else p.y-=lift*(1-rear)}if(cfg.recommended&&rear<.01){p.set(sign*(hind?.87:.67),hind?.14:.18,hind?-1.20:1.37)}if(curl&&!sculpture){p.z+=curl*(hind?.22:.39);p.y+=curl*(hind?.08:.19);p.x*=1-.12*curl}if(sleepKind==='side'&&!sculpture){p.z+=rest*(hind?-.08:.65);p.y+=rest*(hind?.06:.13)}if(sleepKind==='prone'&&!sculpture){p.y+=rest*(hind?.19:.26);p.z+=rest*(hind?.08:.29)}const pawBase=p.clone();let contactPoint=null,contactNormal=null;if(action){deform(p);const suffix=sign<0?'L':'R';if(!hind&&rear>.55){const gesture=(pose['wash'+suffix]||0)*.72+(pose['groom'+suffix]||0)*.48+(pose['nibble'+suffix]||0)*.32+(pose['reach'+suffix]||0)*.40;p.y+=gesture;p.z+=gesture*.25;if(pose.eating&&rear>.70)p.lerp(ns.clone().add(V(sign*.22,-.40,.10)),.75*rear)}else if(!hind){p.z+=(pose['dig'+suffix]||0)*.23;p.y+=(pose['dig'+suffix]||0)*.09}}if(action&&rear<.45&&pose.walking){const ph=(pose.stride||clock*8.4)+(sign*(hind?-1:1)<0?Math.PI:0),k=clamp(pose.gait||0);p.y+=k*.24*Math.max(0,Math.sin(ph));p.z+=k*.24*Math.cos(ph)}if(sculpture&&sculptBlend)p.lerp(sculpture.anchors[(hind?'hind':'fore')+sign],sculptBlend);if(cfg.recommended||sleepAmount>0){
 // Anchor the small pink wrist to its actual deformed fur surface. The
 // forelimb skin and toes share the same motion, rather than drifting apart.
 let nearest=V(),d2=Infinity,index=0;const vv=V();for(let j=0;j<positions.length;j+=3){vv.fromArray(positions,j);const dd=vv.distanceToSquared(p);if(dd<d2){d2=dd;nearest.copy(vv);index=j/3}}
 if(nearest&&d2>.085*.085)p.lerp(nearest,Math.max(0,1-.083/Math.sqrt(d2)));
 if(sleepAmount>0||cfg.recommended&&hind){contactPoint=nearest.clone();contactNormal=V().fromBufferAttribute(geometry.attributes.normal,index).normalize()}
 }o.position.copy(p);if(cfg.recommended){const goal=sleepKind==='belly'?(hind?[1.06,1.08,1.70]:[.98,1.0,1.16]):sleepKind==='curl'?[.88,.90,hind?1.15:.91]:sleepKind==='prone'?[.82,.85,.87]:[1,1,hind?1.35:1.51];o.scale.set(lerp(1,goal[0],sleepAmount),lerp(1,goal[1],sleepAmount),lerp(1,goal[2],sleepAmount));}o.rotation.set(hind?0:rear*(cfg.recommended?1.04:.68),-sign*(.08+.30*rear),sign*(cfg.recommended?.20:.06));if(sleepAmount){o.quaternion.premultiply(sculpture?new T.Quaternion().setFromAxisAngle(V(1,0,0),sleepKind==='curl'?.52*sculptBlend:sleepKind==='belly'?-.65*sculptBlend:0):sleepOrientation(pawBase));o.rotateX((sleepKind==='belly'?-.16:sleepKind==='prone'?.21:.16)*tuck);o.rotateY(sign*(sleepKind==='curl'?.42:.18)*tuck)}
   if(contactPoint&&contactNormal){
    if(sculpture&&sculptBlend){
     let toe=sleepKind==='curl'?ns.clone().sub(contactPoint):sleepKind==='belly'?V(sign*.22,-.20,hind?.90:.48):sleepKind==='side'?V(sign*.12,-.48,hind?-.55:1):V(sign*.05,-.10,1);
     toe.addScaledVector(contactNormal,-toe.dot(contactNormal));if(toe.lengthSq()<.001)toe=V(0,0,1);toe.normalize();
     const z=toe.addScaledVector(contactNormal,.10).normalize(),x=contactNormal.clone().cross(z).normalize(),y=z.clone().cross(x).normalize(),rot=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));o.quaternion.slerp(rot,sculptBlend);
    }
    const v=V();let min=Infinity;for(const pt of o.userData.contactHull){v.fromArray(pt).multiply(o.scale).applyQuaternion(o.quaternion);min=Math.min(min,v.dot(contactNormal))}
    // The actual pink pad overlaps the fur at its inner support by .055;
    // no guessed separation distance, even when the foot has rotated.
    const attached=contactPoint.addScaledVector(contactNormal,-min-(sculpture?(.10+(sleepKind==='prone'?.045:0)):.055));o.position.lerp(attached,sculpture&&sculptBlend?smooth(.12,.78,sleepAmount):cfg.recommended&&hind?1:smooth(.12,.78,sleepAmount));
   }
   const target=limb?anatomicalSleepLimb(sleepKind,sign,hind):null;
   if(limb){limb.mesh.visible=false;if(target&&sculptBlend){
    const mix=smooth(.10,.87,sculptBlend),upLocal=V(0,1,0).applyQuaternion(rotationQ.clone().invert()),toe=target.toe.clone();
    let top=target.floor?upLocal.clone():(target.top||V(0,-1,0)).clone().normalize();if(target.floor)toe.addScaledVector(top,-toe.dot(top));else top.addScaledVector(toe,-top.dot(toe)/toe.lengthSq());toe.normalize();top.normalize();const xx=top.clone().cross(toe).normalize(),yy=toe.clone().cross(xx).normalize(),wantQ=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(xx,yy,toe));
    o.quaternion.slerp(wantQ,mix);o.scale.lerp(sleepKind==='belly'?(hind?V(1.03,1.10,1.48):V(.95,1.02,1.05)):sleepKind==='curl'?V(.86,.95,.91):sleepKind==='prone'?V(.79,.90,.82):V(.90,.93,1.03),mix);const candidate=target.paw.clone();
    if(target.floor&&skinSupportFloor!==null){let bottom=Infinity,pt=V();for(const a of o.userData.contactHull){pt.fromArray(a).multiply(o.scale).applyQuaternion(o.quaternion).add(candidate);bottom=Math.min(bottom,pt.dot(upLocal))}candidate.addScaledVector(upLocal,skinSupportFloor+.028-bottom)}
    o.position.lerp(candidate,mix);
    const end=V(0,0,-.13).multiply(o.scale).applyQuaternion(o.quaternion).add(o.position),root=target.root.clone(),mid=target.elbow.clone();
    const surface=closestSkin(root),col=rgb('#b99d88');col.fromBufferAttribute(geometry.attributes.color,surface.index);
    shapeFurredLimb(limb,root,mid,end,upLocal,skinSupportFloor,col,target.radii,mix);
   }}
  }
  let wOffset=0;for(const {s,i}of whiskers){const start=localFace(s*(.24+i*.018),-.07+i*.028,-.19-i*.031),end=localFace(s*(.94+i*.118),.13-i*.034,-.39+i*.007),mid=start.clone().lerp(end,.53).add(V(0,.06,.08)),ps=new T.QuadraticBezierCurve3(start,mid,end).getPoints(whiskSegments);for(let j=0;j<whiskSegments;j++){ps[j].toArray(whiskPositions,wOffset);ps[j+1].toArray(whiskPositions,wOffset+3);wOffset+=6}}whiskGeo.attributes.position.needsUpdate=true;whiskGeo.computeBoundingSphere()
  const normals=geometry.attributes.normal;
  for(let i=0;i<hairCount;i++){const h=roots[i];point.set(0,0,0);normal.set(0,0,0);for(let j=0;j<3;j++){a.fromArray(positions,h.tri[j]*3);point.addScaledVector(a,h.w[j]);n.fromBufferAttribute(normals,h.tri[j]);normal.addScaledVector(n,h.w[j])}normal.normalize();t.set(h.drift*.55, -rear-.20*sleepAmount, -(1-rear));t.addScaledVector(normal,-t.dot(normal)).normalize();const root=point.clone().addScaledVector(normal,.004),tip=root.clone().addScaledVector(normal,h.len*(cfg.recommended?.29:.62)).addScaledVector(t,h.len*(cfg.recommended?1.12:.75));root.toArray(hairPos,i*6);tip.toArray(hairPos,i*6+3);for(let k=0;k<3;k++){let c=0;for(let j=0;j<3;j++)c+=ca[h.tri[j]*3+k]*h.w[j];hairCol[i*6+k]=c*(cfg.recommended?.98:.72);hairCol[i*6+3+k]=Math.min(1,c*h.tint)}}hairGeo.attributes.position.needsUpdate=true;hairGeo.attributes.color.needsUpdate=true;hairGeo.computeBoundingSphere();
  if(action){
   const sleeping=pose.sleeping&&pose.sleepSettled;group.quaternion.copy(rotationQ);
   if(sculpture&&sculptBlend&&skinSupportFloor!==null){
    const upLocal=V(0,1,0).applyQuaternion(rotationQ.clone().invert()),v=V(),minOf=o=>{let f=Infinity;o.updateMatrixWorld(true);for(const ch of o.children){if(!ch.isMesh)continue;ch.updateMatrix();const a=ch.geometry.attributes.position;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(ch.matrix).multiply(o.scale).applyQuaternion(o.quaternion).add(o.position);f=Math.min(f,v.dot(upLocal))}}return f};
    for(const {o} of [...paws,...ears]){const min=minOf(o);if(Number.isFinite(min)&&min<skinSupportFloor-.07)o.position.addScaledVector(upLocal,(skinSupportFloor-.07-min)*sculptBlend)}
   }
   const yAxis=V(0,1,0),v=V(),q=group.quaternion,shape=V(look?.width??1,look?.length<.89?.97:look?.length>1.06?1.025:1,look?.length??1);let bottom=Infinity;for(let i=0;i<dirs.length;i++){v.fromArray(positions,i*3).multiply(shape).applyQuaternion(q);bottom=Math.min(bottom,v.y)}
   group.updateWorldMatrix(true,true);const inverse=group.matrixWorld.clone().invert(),m=new T.Matrix4();for(const {o}of [...ears,...paws,{o:nose}])o.traverse(ch=>{if(!ch.isMesh)return;const a=ch.geometry.attributes.position;m.multiplyMatrices(inverse,ch.matrixWorld);for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m).multiply(shape).applyQuaternion(q);bottom=Math.min(bottom,v.y)}});group.position.y=.012-bottom;
   const bubbleState=sleeping?sleepBubbleState(breathing,clock,pose.sleepElapsed??clock):null;
   if(bubbleState?.visible){
    bubble.visible=true;bubble.scale.setScalar(.47*bubbleState.size);bubble.position.copy(localFace(.025,.02,.245));
    // A nose facing the bedding should not inflate the bubble through
    // the floor. Slide it to the upper edge of that same nostril, inside
    // touching range, using the actual rotated model support plane.
    const radius=.34*bubble.scale.x*Math.max(shape.x,shape.y,shape.z),c=bubble.position.clone().multiply(shape).applyQuaternion(q),n=nose.position.clone().multiply(shape).applyQuaternion(q),floor=.025-group.position.y;
    if(c.y-radius<floor){c.y=floor+radius;const horizontal=V(c.x-n.x,0,c.z-n.z),maxGap=Math.sqrt(Math.max(0,(radius+.13)**2-(c.y-n.y)**2));if(horizontal.length()>maxGap)horizontal.setLength(maxGap);c.x=n.x+horizontal.x;c.z=n.z+horizontal.z;bubble.position.copy(c.applyQuaternion(q.clone().invert()).divide(shape))}
   }
   if(pose.pop||bubbleState?.pop){pop.visible=true;pop.position.copy(localFace(0,0,.20));const t=clamp(bubbleState?.pop?bubbleState.progress:pose.popProgress||0);pop.children.forEach((o,i)=>{const a=i*Math.PI/3;o.position.set(.42*t*Math.cos(a),.42*t*Math.sin(a),.12*t);o.scale.setScalar(1-t)})}
   if(pose.eating&&Number.isFinite(pose.foodRemaining)&&pose.foodRemaining>.02){food.visible=true;food.scale.setScalar(82*Math.max(.2,pose.foodRemaining));food.position.copy(ns).add(V(0,-.34,.13));food.rotation.set(.6,.25,clock*.2)}
  }
  group.userData.pose=rear;return {vertices:dirs.length,triangles:idx.length/3,mesh:geometry.uuid}
 }
 group.userData.pose=0;group.userData.appearance=profile;group.userData.detail=detail;if(look){group.scale.set(look.width,look.length<.89?.97:look.length>1.06?1.025:1,look.length);group.userData.breedScale=group.scale.toArray()}applyPose(0);return {group,applyPose,setHairCount,body,nose,mouth,paws:paws.filter(p=>!p.hind).map(p=>p.o)}
}
