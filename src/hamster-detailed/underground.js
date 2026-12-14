import {downstairs} from './estates.js'
import {soilMesh} from './soil-cache.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export const LIFT=.108
const W=.263,D=.157,B=.035-LIFT
const RX=.041,RY=.030
const V=(x,y,z)=>new T.Vector3(x,y,z)
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const s=(x)=>clamp(x,0,1)**2*(3-2*clamp(x,0,1))
const lerp=T.MathUtils.lerp
function path(points){return new T.CatmullRomCurve3(points,false,'centripetal')}
function descent(points,from,to,flatEnd=.19){
 let c=path(points.map(p=>V(p.x,0,p.z)));
 return path(Array.from({length:41},(_,i)=>{let u=i/40,p=c.getPointAt(u);let t=clamp((u-.018)/(1-flatEnd-.018),0,1);p.y=lerp(from,to,t);return p}))
}
function sample(c,n){return Array.from({length:n+1},(_,i)=>c.getPointAt(i/n))}
function mat(color,o={}){return new T.MeshStandardMaterial({color,roughness:.92,...o})}
function mesh(g,m,root,p=V(0,0,0)){let o=new T.Mesh(g,m);o.position.copy(p);o.receiveShadow=true;root.add(o);return o}
const colors={
desert:['#aa7657','#d29f72','#edc188','#c59a6c','#efd5a9'],
snow:['#7b8d98','#9badae','#bacbd2','#dae5ea','#f3f4f1'],
forest:['#76624e','#927864','#ab9271','#bead85','#919268'],
rainforest:['#675141','#856c50','#a28e69','#b8a374','#87966a'],
cream:['#a68e72','#baa587','#d7bea0','#e1ceb1','#f3e3c7'],
circus:['#9f8063','#b6916b','#c9a679','#e0ba89','#e8ccaa'],
lake:['#9b8972','#b3a089','#c7b293','#dec7a2','#e5d5b6']
};
// Shared exact cavity field for physical supply/furniture placement.
export function burrowField(world){const H=world.height,h0=-.045;
 const lakeEntry=world.cfg.water?[-.102,.066]:[-.121,.091],a=V(lakeEntry[0],H(...lakeEntry)+.004,lakeEntry[1]),b=V(.141,H(.141,.129)+.004,.129)
 // Long sloped entries start outside the central door ramp and meet the outer loop.
 const entry=descent([a,world.cfg.water?V(-.143,0,.028):V(-.164,0,.065),V(-.183,0,-.005),V(-.152,0,-.061),V(-.190,0,-.082),V(-.226,0,-.102)],a.y,h0+.003,.22)
 const exitPts=world.cfg.water?[b,V(.172,0,.145),V(.180,0,.126),V(.169,0,.092),V(.144,0,.051),V(.183,0,-.039),V(.226,0,-.102)]:[b,V(.183,0,.076),V(.180,0,-.002),V(.152,0,-.061),V(.190,0,-.082),V(.226,0,-.102)]
 const exit=path(sample(descent(exitPts,b.y,h0+.003,.22),70).reverse())
 // The compact section uses a shallow, gently undulating single-layer
 // ring rather than stacking two tall galleries. Preserve hamster scale.
 const main=path([V(-.226,h0+.003,-.102),V(-.243,h0+.003,-.045),V(-.244,h0+.004,.067),V(-.187,h0+.002,.084),V(-.176,h0+.001,.139),V(-.112,h0-.003,.139),V(-.038,h0-.002,.139),V(.040,h0,.139),V(.115,h0+.005,.140),V(.177,h0+.004,.139),V(.184,h0+.004,.081),V(.243,h0+.005,.066),V(.244,h0+.003,-.012),V(.226,h0+.003,-.102)])
 const rear=path([main.getPoint(1),V(.181,h0+.003,-.086),V(.17,h0+.005,-.139),V(.092,h0+.007,-.139),V(-.026,h0+.004,-.140),V(-.132,h0-.001,-.139),V(-.18,h0+.002,-.139),V(-.190,h0+.003,-.082),main.getPoint(0)])
 // The branch runs horizontally behind the foreground cave. It connects
 // left, front and rear rooms without requiring another vertical layer.
 const upper=path([V(-.176,h0+.001,.139),V(-.147,h0+.001,.090),V(-.100,h0+.001,.080),V(-.062,h0+.001,.083),V(.012,h0+.001,.078),V(.075,h0+.002,.102),V(.115,h0+.005,.140)])
 const inner=path([V(-.244,h0+.004,.067),V(-.163,h0+.001,.040),V(-.070,h0-.003,-.022),V(.055,h0-.002,-.061),V(.17,h0+.005,-.139)])
 const curves=[entry,main,rear,exit,inner,upper],segments=[];
 // Sweep a vertical vaulted cross-section along each x/z centerline.
 // Unlike a spherical capsule, the floor stays on the actual sloped route.
 for(let c of curves){let pts=sample(c,Math.ceil(c.getLength()/.009)),list=[];for(let i=1;i<pts.length;i++){
  let p=pts[i-1],q=pts[i],dx=q.x-p.x,dz=q.z-p.z,dy=q.y-p.y;
  list.push({x:p.x,y:p.y,z:p.z,dx,dy,dz,den:dx*dx+dz*dz});
 }segments.push(list)}
 const rooms=[
 {x:.040,y:h0+.032,z:.133,rx:.075,ry:.032,rz:.083},
 {x:-.118,y:h0+.033,z:.091,rx:.056,ry:.032,rz:.051},
 {x:-.244,y:h0+.003+.032,z:-.037,rx:.046,ry:.032,rz:.050},
 {x:.244,y:h0+.003+.032,z:.007,rx:.047,ry:.032,rz:.048},
 {x:-.026,y:h0+.004+.032,z:-.140,rx:.063,ry:.033,rz:.050}
 ];
 // Profile min of capsules and chambers. Returned signed distance is negative
 // in the free space, positive in soil. Small noise on the wall only.
 const voidField=(x,y,z)=>{
  if(world.id==='lake')return Math.max(x+.099,-.206-x,.008-z,z-.082);
  let low=Infinity;
  for(let list of segments){let best=Infinity,floor=0;for(let p of list){let ax=x-p.x,az=z-p.z;if(Math.abs(ax)>.085||Math.abs(az)>.085)continue;
    let t=clamp((ax*p.dx+az*p.dz)/p.den,0,1),u=ax-p.dx*t,w=az-p.dz*t,d=u*u+w*w;
    if(d<best){best=d;floor=p.y+p.dy*t}
   }
   if(best<.0073){let q=(y-floor-RY)/RY;low=Math.min(low,best/(RX*RX)+q*q)}
  }
  for(let r of rooms){let d=((x-r.x)/r.rx)**2+((y-r.y)/r.ry)**2+((z-r.z)/r.rz)**2;low=Math.min(low,d)}
  return (Math.sqrt(low)-1)*RY;
 }
 return {a,b,entry,main,rear,exit,inner,upper,rooms,voidField};
}
export function buildUnderground(world,assets){
 if(world.id==="lake"){const result=downstairs(world),root=result.root;
 const shell=world.shell;for(let o of [...shell.children]){
  if(o.name.includes('stand')||o.name.includes('base')||o.name.includes('tray lip')||o.name.includes('inlay')){o.position.y-=LIFT}
 }
 let glass=new T.MeshPhysicalMaterial({color:'#d8e9e6',transparent:true,opacity:.065,roughness:.22,clearcoat:1,side:T.DoubleSide,depthWrite:false});
 let edge=mat('#a0b7ae',{transparent:true,opacity:.75,depthWrite:false,metalness:.15,roughness:.3});
 function box(w,h,d,ma,p,r=.001){return mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/3,h/3,d/3)),ma,root,p)}
 for(let z of [-.165,.165]){box(.544,LIFT+.003,.0028,glass,V(0,.034-LIFT/2,z)).renderOrder=2;box(.543,.0016,.0038,edge,V(0,.034-LIFT,z)).renderOrder=4}
 for(let x of [-.272,.272]){box(.0028,LIFT+.003,.326,glass,V(x,.034-LIFT/2,0)).renderOrder=2;box(.0038,.0016,.327,edge,V(x,.034-LIFT,0)).renderOrder=4}
 for(let x of [-.271,.271])for(let z of [-.164,.164])box(.0023,LIFT+.002,.0023,edge,V(x,.034-LIFT/2,z)).renderOrder=4;
return result}

 const root=new T.Group();root.name='deep transparent four-side burrow';world.root.add(root)
 const id=world.id,H=world.height, palette=colors[id].map(c=>new T.Color(c)),h0=-.045;
 const {a,b,entry,main,rear,exit,inner,upper,rooms,voidField}=burrowField(world);
 let geo=soilMesh(T,id)
 if(!geo){
 const field=(x,y,z)=>{
  const v=voidField(x,y,z);
  const rough=.00115*Math.sin(x*173+z*84)*Math.sin(y*195-z*93);
  return Math.max(Math.abs(x)-W,Math.abs(z)-D,B-y,y-H(x,z)+.001,-v+rough);
 }
 // For all four sides, march a scalar volume, including physically excavated
 // cavity walls and all clipping planes. Normals are gradients of the sampled
 // field, so the texture flows over the irregular surface instead of looking
 // like a pile of primitives.
 const step=.0048,x0=-W-.009,y0=B-.009,z0=-D-.009,
 nx=Math.ceil((W*2+.018)/step)+1,ny=Math.ceil((.15-y0)/step)+1,nz=Math.ceil((D*2+.018)/step)+1;
 const index=(i,j,k)=>(k*ny+j)*nx+i,values=new Float32Array(nx*ny*nz);
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)values[index(i,j,k)]=field(x0+i*step,y0+j*step,z0+k*step)
 const pos=[],nor=[],uv=[],cols=[];
 const grad=(i,j,k)=>V(values[index(Math.min(nx-1,i+1),j,k)]-values[index(Math.max(0,i-1),j,k)],values[index(i,Math.min(ny-1,j+1),k)]-values[index(i,Math.max(0,j-1),k)],values[index(i,j,Math.min(nz-1,k+1))]-values[index(i,j,Math.max(0,k-1))]);
 const offsets=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]],tets=[[0,5,1,6],[0,1,2,6],[0,2,3,6],[0,3,7,6],[0,7,4,6],[0,4,5,6]];
 function vertex(a,b){let t=a.v/(a.v-b.v),p=a.p.clone().lerp(b.p,t),n=a.n.clone().lerp(b.n,t).normalize();return {p,n}}
 function tri(a,b,c){
  let face=b.p.clone().sub(a.p).cross(c.p.clone().sub(a.p));if(face.dot(a.n.clone().add(b.n).add(c.n))<0)[b,c]=[c,b];
  // Top soil is rendered by the preserved terrain, except the openings.
  if([a,b,c].every(q=>q.p.y>H(q.p.x,q.p.z)-.006&&q.n.y>.65&&voidField(q.p.x,q.p.y,q.p.z)>.003))return
  for(let q of [a,b,c]){
   let {x,y,z}=q.p,{x:gx,y:gy,z:gz}=q.n;
   pos.push(x,y,z);nor.push(gx,gy,gz);
   let band=clamp((y-B)/(Math.max(.10,H(x,z)-B))*4+.17*Math.sin(x*31+z*44)+.12*Math.sin(x*96-z*75),0,3.999),j=Math.floor(band);
   let color=palette[j].clone().lerp(palette[j+1],s((band-j)*5-3.9));if(band-j>.90&&band-j<.97)color.multiplyScalar(.83);
   const rr=voidField(x,y,z);if(Math.abs(rr)<.009)color.multiplyScalar(.97);
   if(id==='snow'&&y<-.027)color.lerp(new T.Color('#949184'),.20);
   color.multiplyScalar(1.07+.055*Math.sin(x*185+y*147+z*139)*Math.cos(z*153-y*93));
   cols.push(color.r,color.g,color.b);
   let xx=Math.abs(gx)>Math.abs(gz)?z:x,yy=Math.abs(gy)>.77?z:y;uv.push(xx*13,yy*13)
  }
 }
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
  const vs=offsets.map(([x,y,z])=>values[index(i+x,j+y,k+z)]);if(vs.every(v=>v>=0)||vs.every(v=>v<0))continue;
  const v=offsets.map(([x,y,z],n)=>({v:vs[n],p:V(x0+(i+x)*step,y0+(j+y)*step,z0+(k+z)*step),n:grad(i+x,j+y,k+z)}));
  for(let tet of tets){let ins=tet.filter(a=>vs[a]<0),outs=tet.filter(a=>vs[a]>=0);
   if(!ins.length||!outs.length)continue;
   if(ins.length===1){let a=ins[0];tri(...outs.map(b=>vertex(v[a],v[b])))}else if(outs.length===1){let a=outs[0];tri(...ins.map(b=>vertex(v[b],v[a])))}else{let [a,b]=ins,[c,d]=outs,u=vertex(v[a],v[c]),w=vertex(v[a],v[d]),x=vertex(v[b],v[c]),y=vertex(v[b],v[d]);tri(u,w,x);tri(w,y,x)}
  }
 }
 geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
 }
 const rockMap=assets.map[id==='snow'?'snow_03':id==='desert'?'sand_02':'ground'];
 let soilMat=mat('#ffffff',{vertexColors:true,map:rockMap.d,normalMap:rockMap.n,normalScale:new T.Vector2(.52,.52),side:T.DoubleSide});
 const earth=mesh(geo,soilMat,root);earth.name='actual excavated volumetric solid; interconnected cavities';earth.castShadow=false;
 // Remove the true mouth of the tunnels from the original detailed terrain
 // without alterating the existing props, colorway, surface undulations or paths.
 let tg=world.terrain.geometry,pa=tg.attributes.position,ix=tg.index.array,newix=[];
 for(let j=0;j<ix.length;j+=3){let p=V(0,0,0);for(let k=0;k<3;k++)p.add(V(pa.getX(ix[j+k]),pa.getY(ix[j+k]),pa.getZ(ix[j+k])));p.multiplyScalar(1/3);if(voidField(p.x,p.y,p.z)>.002)newix.push(ix[j],ix[j+1],ix[j+2]);}
 tg.setIndex(newix);
 // Actual new extended glazing is seamless with the original approved upper
 // acrylic. The original pedestal remains grounded rather than floating.
 const shell=world.shell;for(let o of [...shell.children]){
  if(o.name.includes('stand')||o.name.includes('base')||o.name.includes('tray lip')||o.name.includes('inlay')){o.position.y-=LIFT}
 }
 let glass=new T.MeshPhysicalMaterial({color:'#d8e9e6',transparent:true,opacity:.065,roughness:.22,clearcoat:1,side:T.DoubleSide,depthWrite:false});
 let edge=mat('#a0b7ae',{transparent:true,opacity:.75,depthWrite:false,metalness:.15,roughness:.3});
 function box(w,h,d,ma,p,r=.001){return mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/3,h/3,d/3)),ma,root,p)}
 for(let z of [-.165,.165]){box(.544,LIFT+.003,.0028,glass,V(0,.034-LIFT/2,z)).renderOrder=2;box(.543,.0016,.0038,edge,V(0,.034-LIFT,z)).renderOrder=4}
 for(let x of [-.272,.272]){box(.0028,LIFT+.003,.326,glass,V(x,.034-LIFT/2,0)).renderOrder=2;box(.0038,.0016,.327,edge,V(x,.034-LIFT,0)).renderOrder=4}
 for(let x of [-.271,.271])for(let z of [-.164,.164])box(.0023,LIFT+.002,.0023,edge,V(x,.034-LIFT/2,z)).renderOrder=4;
 // Beveled mouth surrounds make the two sloping holes visually legible.
 const rimMat=mat(id==='snow'?'#dde7ea':id==='desert'?'#b58b62':'#a49072',{map:rockMap.d,normalMap:rockMap.n});
 for(let p of [a,b]){for(let i=0;i<13;i++){let th=i/13*Math.PI*2,xx=p.x+.039*Math.cos(th),zz=p.z+.039*Math.sin(th);if(Math.abs(zz)>D-.003||voidField(xx,H(xx,zz),zz)<.000)continue;let o=mesh(new T.IcosahedronGeometry(.008,1),rimMat,root,V(xx,H(xx,zz)+.001,zz));o.scale.set(1.3,.65,1);o.rotation.set(i*.71,i*.5,i*.33);o.userData.supplyDecor=true}}
 // Chamber dressing: a tiny warm fantasy lantern, shallow nesting pad and
 // separate grains at the back side of the chamber, out of the walking path.
 const room=rooms[0],cy=h0-.001,cz=.112,cx=.082;
 const brass=mat('#9a6637',{metalness:.6,roughness:.42}),glow=mat('#ffdfa1',{emissive:'#ffaa50',emissiveIntensity:1.8});
 const base=box(.019,.004,.017,brass,V(cx,cy+.002,cz),.002);
 box(.012,.018,.012,glow,V(cx,cy+.013,cz),.0015);
 for(let sx of [-1,1])for(let sz of [-1,1])box(.0015,.020,.0015,brass,V(cx+sx*.0065,cy+.013,cz+sz*.0065),.0003);
 box(.017,.003,.016,brass,V(cx,cy+.024,cz),.001);mesh(new T.TorusGeometry(.004,.0009,8,18),brass,root,V(cx,cy+.029,cz));
 const light=new T.PointLight('#ffb96f',.055,.15,2);light.position.set(cx,cy+.021,cz);root.add(light);
 const sleepingMat=mat(id==='snow'?'#e5d8c3':'#e2c28f',{map:assets.map['sand_01'].d,normalMap:assets.map['sand_01'].n});
 const nest=mesh(new T.SphereGeometry(1,24,12),sleepingMat,root,V(.040,cy+.001,.139));nest.scale.set(.029,.004,.024);
 // A few physically textured root fragments on ceilings of woodland caves.
 
 // Derive the walking floor from the actual excavated geometry at each
 // centerline point. This avoids floating in slope-expanded capsule unions.
 function floorAt(p){return p.y+.0035}
 // Keep the real rounded hamster's swept envelope inside the acrylic.
 // Compress the final few millimetres progressively (C1 at the threshold)
 // instead of clamping or resizing the pet. The excavated art is unchanged.
 const wallEase=(v,start,limit)=>{const a=Math.abs(v);return Math.sign(v)*(a<=start?a:start+(limit-start)*(1-Math.exp(-(a-start)/(limit-start))))}
 const adjust=p=>V(wallEase(p.x,.220,.237),floorAt(p)+.0008,wallEase(p.z,.112,.132))
 const route={entry:sample(entry,85).map(adjust),front:sample(main,160).map(adjust),rear:sample(rear,100).map(adjust),exit:sample(exit,85).map(adjust),inner:sample(inner,80).map(adjust),upper:sample(upper,100).map(adjust)};
 // Each surface start / end is a common physical ground point.
 route.entry[0]=a.clone();route.exit[route.exit.length-1]=b.clone();
 // Exact common junctions (same sampled x/z/y) for continuous actions.
 route.front[0]=route.entry.at(-1).clone();route.rear[0]=route.front.at(-1).clone();route.rear[route.rear.length-1]=route.front[0].clone();route.exit[0]=route.front.at(-1).clone();
 return {root,earth,rooms,route,portals:[a,b],voidField,floorAt,base:B,triangles:(geo.index?.count??geo.attributes.position.count)/3,lift:LIFT,light,entry,main,rear,exit};
}
