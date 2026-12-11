import * as T from 'three'
import {radialData as D} from './hamster-unified-data.js'
import {sleepWarp} from './hamster-sleep-rig.js'
import {appearanceOf,appearanceKey,breedSpec} from './hamster-appearance.js'
import {sculptSpec} from './hamster-sculpt-spec.js'
import {appearanceColors} from './hamster-unified-color.js'
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),s=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
export const REAR_STEPS=8,CURL_STEPS=4
export const BODY_SCALE=.009
const cache=new Map(),coats=new Map()
const C_U=D.C_u,C_Q=D.C_q,TAU=Math.PI*2
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
// One fixed vertex ordering per detail level, never a posture-dependent
// mesh. Medium is a 48×32 subsampling of the identical 96×64 sculpt.
function topology(detail){
 const step=detail==='high'?1:2,n=96/step,l=64/step,ids=[0],idx=[]
 for(let j=1;j<l;j++)for(let i=0;i<n;i++)ids.push(1+(j*step-1)*96+i*step)
 ids.push(D.u.length-1)
 const ring=(j,i)=>1+(j-1)*n+(i+n)%n
 for(let i=0;i<n;i++)idx.push(0,ring(1,i+1),ring(1,i))
 for(let j=1;j<l-1;j++)for(let i=0;i<n;i++){const a=ring(j,i),b=ring(j,i+1),c=ring(j+1,i),e=ring(j+1,i+1);idx.push(a,b,c,b,e,c)}
 for(let i=0;i<n;i++)idx.push(ids.length-1,ring(l-1,i),ring(l-1,i+1))
 // Enforce outward winding against the unit-sphere directions.
 for(let k=0;k<idx.length;k+=3){const a=V(...D.dirs.slice(ids[idx[k]]*3,ids[idx[k]]*3+3)),b=V(...D.dirs.slice(ids[idx[k+1]]*3,ids[idx[k+1]]*3+3)),c=V(...D.dirs.slice(ids[idx[k+2]]*3,ids[idx[k+2]]*3+3));if(b.clone().sub(a).cross(c.clone().sub(a)).dot(a)<0){let q=idx[k+1];idx[k+1]=idx[k+2];idx[k+2]=q}}
 return {ids,index:new Uint16Array(idx),N:ids.length}
}
// Preserve full axial body length in the crawling stance. Only extend the
// trunk between the head and rump: the facial proportions and round belly
// remain intact. The same monotone map is applied to every facial anchor.
export function lengthPoint(x,y,z,rear=0){
 const quad=1-clamp(rear),theta=quad*Math.PI/2,c=Math.cos(theta),sn=Math.sin(theta),
 cy=mix(C_U[1],C_Q[1],quad),cz=mix(C_U[2],C_Q[2],quad),a=(y-cy)*c+(z-cz)*sn;
 const d=.57*quad*Math.tanh(a/1.38);
 return [x,y+d*c,z+d*sn]
}
function rawPoint(id,rear,fill,fur){
 const quad=1-rear,theta=quad*Math.PI/2,d=D.dirs.slice(id*3,id*3+3),[x,y,z]=d,pu=[C_U[0]+x*D.u[id],C_U[1]+y*D.u[id],C_U[2]+z*D.u[id]],pq=[C_Q[0]+x*D.q[id],C_Q[1]-z*D.q[id],C_Q[2]+y*D.q[id]]
 const paw=Math.exp(-((Math.abs(pu[0])-.68)**2*4.5+(pu[1]-3.37)**2*7.0+(pu[2]-2.48)**2*2.7))*s(.28,.51,Math.abs(pu[0]))
 const fluffU=s(.75,1.55,pu[1])*(1-s(3.65,4.7,pu[1]))*(1-s(1.40,2.65,pu[2])),
 fluffQ=s(.72,1.5,pq[1])*(1-s(3.35,4.35,pq[2]))
 const tufts=.23+.12*Math.pow(.5+.5*Math.sin(x*24+z*18+y*6),2)+.045*Math.sin(z*29-x*11)
 // A continuous lower-body volume field. The hindquarters stay softly
 // rounded from the back and side, not a notch between the rear legs.
 const rumpU=Math.exp(-((pu[1]-1.65)**2*.67+(pu[2]+1.86)**2*.32))*s(.3,.85,Math.abs(pu[0]))*s(.55,1.02,pu[1]),
 bellyU=Math.exp(-((pu[1]-1.74)**2*.8+(pu[2]-1.83)**2*.48))*.16,
 rumpQ=Math.exp(-((pq[1]-1.75)**2*.62+(pq[2]-.25)**2*.72))*s(.55,1.02,pq[1]),
 roundVolume=mix(.22*rumpU+bellyU,.15*rumpQ,quad)
 let r=roundVolume+mix(D.u[id],D.q[id],quad)+(fill-.72)*.47*mix(D.cheek_u[id],D.cheek_q[id],quad)+.27*rear*paw+(fur==='long'?mix(fluffU,fluffQ,quad)*tufts:0)
 const cy=mix(C_U[1],C_Q[1],quad),cz=mix(C_U[2],C_Q[2],quad),c=Math.cos(theta),sn=Math.sin(theta)
 return lengthPoint(x*r,cy+(y*c-z*sn)*r,cz+(y*sn+z*c)*r,rear)
}
export function curledPoint(x,y,z,curl){const p=sleepWarp(x,y,z-2.21,curl);return [p[0],p[1],p[2]+2.21]}
function makePoints(t,rear,curl,fill,fur){
 const a=new Float32Array(t.N*3)
 for(let k=0;k<t.N;k++){let p=rawPoint(t.ids[k],rear,fill,fur);if(curl>0)p=curledPoint(...p,curl);a.set(p,k*3)}
 return a
}
function normals(t,p){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(new T.BufferAttribute(t.index,1));g.computeVertexNormals();const out=Float32Array.from(g.attributes.normal.array);g.dispose();return out}
function delta(a,b,div=1){const v=new Float32Array(a.length);for(let i=0;i<a.length;i++)v[i]=(a[i]-b[i])/div;return v}
function buildTemplate(fur,detail){
 const t=topology(detail),base=makePoints(t,0,0,.72,fur),n0=normals(t,base),u=makePoints(t,1,0,.72,fur),un=normals(t,u),sleep=makePoints(t,0,1,.72,fur),sn=normals(t,sleep),morphs=[],byName={}
 function add(name,p,ref=base,rn=n0,div=1){const n=normals(t,p),d=delta(p,ref,div),nd=delta(n,rn,div);byName[name]=morphs.length;morphs.push({name,d,nd});return d}
 for(let i=1;i<=REAR_STEPS;i++)add('rear'+i,makePoints(t,i/REAR_STEPS,0,.72,fur))
 for(let i=1;i<=CURL_STEPS;i++)add('curl'+i,makePoints(t,0,i/CURL_STEPS,.72,fur))
 add('cheekQ',makePoints(t,0,0,1,fur),base,n0,.28);add('cheekU',makePoints(t,1,0,1,fur),u,un,.28);add('cheekS',makePoints(t,0,1,1,fur),sleep,sn,.28)
 const footMeta=[],upperMeta=[]
 for(let i=0;i<t.N;i++){
  const id=t.ids[i],p=rawPoint(id,0,.72,'short'),rz=p[2]-2.21,side=Math.sign(p[0])||1,front=rz>0?1:-1,w=(1-s(.38,1.38,p[1]))*s(.48,.95,Math.abs(p[0]))*s(.68,1.36,Math.abs(rz)),zone=p[1]<.73&&Math.abs(p[0])>.47&&Math.abs(rz)>.94?(side<0?(front>0?'LF':'LH'):(front>0?'RF':'RH')):null
  footMeta.push({w,side,front,group:side*front>0?0:1,zone})
  const q=[u[i*3],u[i*3+1],u[i*3+2]],sg=Math.sign(q[0])||1,wp=Math.exp(-((Math.abs(q[0])-.70)**2*3.8+(q[1]-3.43)**2*2.8+(q[2]-2.96)**2*3.2))*s(.30,.55,Math.abs(q[0]));upperMeta.push({side:sg,w:wp})
 }
 // Additive joint/soft-tissue deltas from the identical skin. They are
 // active only in the corresponding posture and fade continuously.
 for(const group of [0,1])for(const axis of [1,2]){
  const p=base.slice();for(let i=0;i<t.N;i++){const f=footMeta[i];if(f.group===group)p[i*3+axis]+=f.w*(axis===1?.25:.225)}
  add('gait'+group+(axis===1?'Y':'Z'),p)
 }
 for(const side of [-1,1]){
  for(const [name,dy,dz,dx] of [['wash',.78,.14,.08],['groom',.50,.10,.18],['nibble',.40,.12,.10],['reach',.25,.88,.06]]){
   const p=u.slice();for(let i=0;i<t.N;i++){const m=upperMeta[i];if(m.side===side){const w=m.w;p[i*3]-=side*dx*w;p[i*3+1]+=dy*w;p[i*3+2]+=dz*w}}
   add(name+(side<0?'L':'R'),p,u,un)
  }
  const p=base.slice();for(let i=0;i<t.N;i++){const f=footMeta[i];if(f.side===side&&f.front>0){p[i*3+1]+=.10*f.w;p[i*3+2]+=.32*f.w}}
  add('dig'+(side<0?'L':'R'),p)
 }
 const stretch=base.slice();for(let i=0;i<t.N;i++){let y=base[i*3+1],z=base[i*3+2];stretch[i*3]*=.97;stretch[i*3+1]=y*(.90+.06*(1-s(.4,1.3,y)));stretch[i*3+2]=C_Q[2]+(z-C_Q[2])*1.085}add('stretch',stretch)
 const rest=base.slice();for(let i=0;i<t.N;i++){let y=base[i*3+1];rest[i*3+1]=y*(1-.09*s(.28,1.3,y));rest[i*3]*=1+.028*s(.6,1.7,y)}add('crouch',rest)
 const uv=new Float32Array(t.N*2);for(let i=0;i<t.N;i++){const d=D.dirs.slice(t.ids[i]*3,t.ids[i]*3+3);uv.set([Math.atan2(d[2],d[0])/TAU+.5,Math.acos(clamp(d[1],-1,1))/Math.PI],i*2)}
 // Pose-aware pigmentation is limited to the real paw tips; it cannot
 // appear as pink patches on the round hindquarters in a different stance.
 const paint=new Float32Array(t.N*2)
 for(let i=0;i<t.N;i++){
   const x=base[i*3],y=base[i*3+1],z=base[i*3+2],a=u[i*3],b=u[i*3+1],c=u[i*3+2]
   const pawQ=(1-s(.28,.72,y))*s(.45,.85,Math.abs(x))*s(.75,1.4,Math.abs(z-C_Q[2]))
   const hindU=(1-s(.24,.64,b))*s(.37,.85,Math.abs(a))*s(.08,.72,c)
   const foreU=Math.exp(-((Math.abs(a)-.68)**2*6+(b-3.45)**2*11+(c-2.97)**2*7))*.75
   paint.set([pawQ,Math.max(hindU,foreU)],i*2)
 }
 const attrs={footPaint:new T.BufferAttribute(paint,2),position:new T.BufferAttribute(base,3),normal:new T.BufferAttribute(n0,3),uv:new T.BufferAttribute(uv,2)},mp=morphs.map(m=>{const a=new T.BufferAttribute(m.d,3);a.name=m.name;return a}),mn=morphs.map(m=>new T.BufferAttribute(m.nd,3))
 return {...t,fur,detail,base,n0,u,sleep,footMeta,upperMeta,morphs,byName,attrs,indexAttr:new T.BufferAttribute(t.index,1),mp,mn}
}
export function template(fur='short',detail='medium'){const key=fur+':'+detail;if(!cache.has(key))cache.set(key,buildTemplate(fur,detail));return cache.get(key)}
export function createUnifiedGeometry(profile,detail='medium'){
 profile=appearanceOf(profile);const t=template(profile.fur,detail),key=appearanceKey(profile)+':'+detail
 if(coats.has(key))return{geometry:coats.get(key),template:t}
 const g=new T.BufferGeometry();for(const [k,a] of Object.entries(t.attrs))g.setAttribute(k,a);g.setIndex(t.indexAttr)
 // Color stays attached to the common template (including the facial
 // pattern and short paws) through every posture, not a new texture swap.
 const colorPos=new T.BufferAttribute(makePoints(t,1,0,.72,'short'),3)
 const col=appearanceColors(sculptSpec('A','upright'),profile.color,colorPos,profile)
 g.setAttribute('color',new T.BufferAttribute(col,3,true));g.morphTargetsRelative=true;g.morphAttributes.position=t.mp;g.morphAttributes.normal=t.mn
 // Three's default relative morph bounding box assumes all twenty-nine
 // deltas can peak simultaneously; that impossible sum distorted framing
 // and cage checks. Bound only legal blended poses instead.
 if(!t.bounds){
  const box=new T.Box3(),v=new T.Vector3(),sample=(p)=>{let a=deformedPositions(t,actionWeights(t,p));for(let i=0;i<a.length;i+=3)box.expandByPoint(v.set(a[i],a[i+1],a[i+2]))}
  for(let i=0;i<=16;i++){sample({rear:i/16,cheek:1});sample({curl:i/16,cheek:1});sample({gait:1,stride:i/16*TAU,cheek:1});sample({rear:1,washL:i/16,washR:1-i/16,cheek:1});sample({rear:1,reachL:i/16,reachR:i/16,cheek:1});sample({digL:i/16,digR:1-i/16,crouch:.5,stretch:1,cheek:1});}
  box.expandByScalar(.12);t.bounds=box;t.sphere=box.getBoundingSphere(new T.Sphere())
 }
 g.boundingBox=t.bounds.clone();g.boundingSphere=t.sphere.clone();g.userData.shared=true;g.userData.unifiedTemplate=detail;coats.set(key,g)
 return {geometry:g,template:t}
}
function pair(out,t,value,prefix,steps){const a=clamp(value)*steps,k=Math.floor(a),f=a-k;if(k>0)put(out,t,prefix+k,1-f);if(k<steps)put(out,t,prefix+(k+1),f)}
function put(out,t,name,value){if(Math.abs(value)>1e-7){const index=t.byName[name];if(index!==undefined)out.set(index,(out.get(index)||0)+value)}}
export function actionWeights(t,p){
 const out=new Map(),rear=clamp(p.rear||0),curl=clamp(p.curl||0),walk=clamp(p.gait||0)*(1-rear)**2*(1-curl),phase=p.stride||0
 if(curl>0)pair(out,t,curl,'curl',CURL_STEPS);else pair(out,t,rear,'rear',REAR_STEPS)
 const cheek=clamp(p.cheek??.72)-.72
 if(curl>0){put(out,t,'cheekQ',cheek*(1-curl));put(out,t,'cheekS',cheek*curl)}else{put(out,t,'cheekQ',cheek*(1-rear));put(out,t,'cheekU',cheek*rear)}
 for(let k=0;k<2;k++){let q=((phase/TAU+k*.5)%1+1)%1,z=q<.5?mix(-1,1,s(0,.5,q)):mix(1,-1,(q-.5)*2),y=q<.5?Math.sin(q*TAU):0;put(out,t,'gait'+k+'Z',z*walk);put(out,t,'gait'+k+'Y',y*walk)}
 const high=s(.65,.95,rear)*(1-curl),low=(1-rear)*(1-curl)
 for(const suffix of ['L','R']){
  for(const kind of ['wash','groom','nibble','reach'])put(out,t,kind+suffix,high*clamp(p[kind+suffix]||0))
  put(out,t,'dig'+suffix,low*clamp(p['dig'+suffix]||0))
 }
 put(out,t,'stretch',low*clamp(p.stretch||0));put(out,t,'crouch',low*clamp(p.crouch||0))
 return [...out].filter(([,v])=>Math.abs(v)>1e-7)
}
export function deformedPositions(t,active,out=new Float32Array(t.base.length)){
 out.set(t.base);for(const [i,w] of active){const d=t.morphs[i].d;for(let k=0;k<out.length;k++)out[k]+=d[k]*w}return out
}
export function support(t,active,scale,rotation,buffer){
 const a=deformedPositions(t,active,buffer),q=rotation||new T.Quaternion(),m=new T.Matrix4().compose(new T.Vector3(),q,scale).elements
 let bottom=Infinity,loZ=Infinity,hiZ=-Infinity,loX=Infinity,hiX=-Infinity,hiY=-Infinity
 for(let i=0;i<a.length;i+=3){const x=a[i],y=a[i+1],z=a[i+2],Y=m[1]*x+m[5]*y+m[9]*z,Z=m[2]*x+m[6]*y+m[10]*z,X=m[0]*x+m[4]*y+m[8]*z;bottom=Math.min(bottom,Y);hiY=Math.max(hiY,Y);loZ=Math.min(loZ,Z);hiZ=Math.max(hiZ,Z);loX=Math.min(loX,X);hiX=Math.max(hiX,X)}
 return{bottom,top:hiY,centerZ:(loZ+hiZ)*.5,centerX:(loX+hiX)*.5,bounds:[loX,bottom,loZ,hiX,hiY,hiZ],positions:a}
}
export function unifiedGeometryStats(){return{templates:cache.size,coatVariants:coats.size}}
