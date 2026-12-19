import {indexedBatchClone} from './indexed-batch.js'
import {forestSteam,upper,seasonDetails} from './estates.js'
import {burrowField} from './underground.js'
import {waterOutlet} from '../hamster-supply.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { premiumAcrylicEnclosure } from '../hamster-acrylic-enclosure.js'
import { bowlModel,bottleModel } from '../hamster-catalog-models.js'
export const V=(x,y,z)=>new T.Vector3(x,y,z), clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
export const THEMES={
 desert:{name:'秋色綠洲',en:'Autumn Oasis',floor:'sand_01',color:'#dbac72',base:.078,door:.117,accent:'#bd8056',seed:31,deep:true},
 rainforest:{name:'春霧雨林',en:'Spring Rainforest',floor:'ground',color:'#94cf6e',base:.052,door:.090,accent:'#507a3c',seed:41},
 snow:{name:'冬雪村落',en:'Winter Village',floor:'snow_02',color:'#edeff1',base:.080,door:.120,accent:'#a26154',seed:61,deep:true},
 lake:{name:'夏日別墅',en:'Summer Villa',floor:'sand_01',color:'#e0c9a3',base:.068,door:.106,accent:'#80a9b5',seed:71,water:true}
}
const W=.263,D=.157,B=.035,FRONT=.165
const m=(c,opts={})=>new T.MeshStandardMaterial({color:c,roughness:.85,...opts})
function seeded(n){return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)}
export async function makeAssets(renderer,base='./habitat-assets/'){
 const l=new T.TextureLoader(),map={},names=['ground','bark','wood','moss','path','snow_02','snow_03','sand_01','sand_02','rock_face_03'];
 const load=async(n,s,srgb)=>{try{const x=await l.loadAsync(base+n+'-'+s+'.webp');x.wrapS=x.wrapT=T.RepeatWrapping;x.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());if(srgb)x.colorSpace=T.SRGBColorSpace;return x}catch(e){console.warn('Missing map',n,s);return null}};
 await Promise.all(names.map(async n=>map[n]={d:await load(n,'diff',true),n:await load(n,'norm',false)}));map['path-warm']={d:await load('path-warm','diff',true),n:map.path.n};
 let fern;try{fern=(await new GLTFLoader().loadAsync(base+'fern/fern.gltf')).scene;fern.updateMatrixWorld(true)}catch(e){console.warn('fern unavailable',e)}
 return {map,fern};
}
function tex(src,repeat){if(!src)return null;let x=src.clone();x.repeat.set(...repeat);x.needsUpdate=true;return x}
function pbr(a,key,c,rep=[1,1],strength=.55){let p=a.map[key]||a.map.ground;return m(c,{map:tex(p.d,rep),normalMap:tex(p.n,rep),normalScale:new T.Vector2(strength,strength),roughness:.95})}
function noiseMap(type,seed=3){let rnd=seeded(seed),c=document.createElement('canvas');c.width=c.height=256;let q=c.getContext('2d'),im=q.createImageData(256,256);for(let y=0;y<256;y++)for(let x=0;x<256;x++){let f=(x+y*256)*4,v=type==='plaster'?215+18*Math.sin(x*.11+y*.16)*Math.sin(y*.18)+18*(rnd()-.5):type==='cloth'?202+13*Math.sin(x*1.9)+9*Math.cos(y*1.5)+13*(rnd()-.5):type==='rings'?155+28*Math.sin(Math.hypot(x-126,y-126)*.39+1.2*Math.sin(Math.atan2(y-126,x-126)*4))+9*(rnd()-.5):166+45*Math.sin(y*.33+.7*Math.sin(x*.065))+12*(rnd()-.5);im.data[f]=clamp(v+12,0,255);im.data[f+1]=clamp(v+4,0,255);im.data[f+2]=clamp(v-7,0,255);im.data[f+3]=255}q.putImageData(im,0,0);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t}
function leafGeometry(){const p=[],u=[],idx=[],N=8;for(let i=0;i<=N;i++){const t=i/N,w=Math.pow(Math.sin(Math.PI*t),.8)*.50;for(let j=0;j<=2;j++){const v=j-1;p.push(w*v,.21*(1-v*v)*Math.sin(t*Math.PI)-.17*t*t,t);u.push(j/2,t)}}for(let i=0;i<N;i++)for(let j=0;j<2;j++){let k=i*3+j;idx.push(k,k+3,k+1,k+1,k+3,k+4)}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(idx);g.computeVertexNormals();return g}
function leafTexture(){const c=document.createElement('canvas');c.width=96;c.height=192;const ctx=c.getContext('2d'),gr=ctx.createLinearGradient(0,0,96,0);gr.addColorStop(0,'#71885e');gr.addColorStop(.48,'#e3e6b2');gr.addColorStop(.52,'#bcc999');gr.addColorStop(1,'#7b8e63');ctx.fillStyle=gr;ctx.fillRect(0,0,96,192);ctx.strokeStyle='#dddcb0';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(48,0);ctx.lineTo(48,192);ctx.stroke();for(let y=9;y<177;y+=13)for(let s of [-1,1]){ctx.beginPath();ctx.moveTo(48,y);ctx.quadraticCurveTo(48+s*19,y+7,48+s*38,y+18);ctx.stroke()}let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
function rockGeo(){const g=new T.SphereGeometry(1,16,10),a=g.attributes.position;for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i),f=1+.17*Math.sin(x*7+z*12)*Math.cos(y*8+x*4)+.07*Math.sin(z*18);a.setXYZ(i,x*f,y*f,z*f)}g.computeVertexNormals();return g}
function seedGeo(){let g=new T.SphereGeometry(1,10,7),a=g.attributes.position;for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i);a.setXYZ(i,x*(1+.12*Math.sin(z*9)),y,z)}g.computeVertexNormals();return g}
export function buildWorld(id,assets,profile={}){
 const cfg=THEMES[id]||THEMES.rainforest,rand=seeded(cfg.seed),r=(a,b)=>a+(b-a)*rand(),root=new T.Group();root.name='fixed-theme-'+id;const dynamic=new Set(),leaves=[],rocks=[],flowers=[],grain=[],snowCaps=[],lightList=[];const physical={doorY:cfg.door,doorHeight:.154,doorWidth:.194,frontZ:FRONT,terrainDepth:cfg.base-B};let digAmount=0;let propSerial=0;const propTag=(o,kind)=>{o.userData.propGroup=kind+'-'+(++propSerial);return o},tagChildren=(start,kind)=>{const tag=kind+'-'+(++propSerial);for(const o of root.children.slice(start))o.userData.propGroup=tag};
 const matte={wood:pbr(assets,'wood','#d5b184',[1,1],.45),darkWood:pbr(assets,'wood','#a9784b',[1,1],.45),bark:pbr(assets,'bark','#c7b290',[1,1],.9),rock:pbr(assets,'rock_face_03','#b6aca0',[1,1],.72),sandRock:pbr(assets,'rock_face_03','#d19a67',[1,1],.55),snow:pbr(assets,'snow_03','#f8f9fa',[1,1],.35),moss:pbr(assets,'moss','#a9b26e',[2,2],.68),floor:pbr(assets,cfg.floor,cfg.color,[3.0,1.9],.73),path:pbr(assets,'path-warm','#f2d6a6',[1.8,2.3],.35),ivory:m('#eee1c7',{roughness:.64}),gold:m('#b99458',{metalness:.55,roughness:.29}),creamPlaster:m('#e9d5b5',{map:noiseMap('plaster',cfg.seed),roughness:.93}),clothRed:m('#ae635b',{map:noiseMap('cloth',cfg.seed),roughness:1}),clothCream:m('#e7d6ab',{map:noiseMap('cloth',cfg.seed+1),roughness:.97}),clothGreen:m('#759380',{map:noiseMap('cloth',cfg.seed+3),roughness:.93}),barkEnd:m('#d7b284',{map:noiseMap('rings',cfg.seed),roughness:.88}),brown:m('#715a43'),glow:m('#ffe2ad',{emissive:'#e8a24d',emissiveIntensity:.5})};
 const mesh=(g,ma,x=0,y=0,z=0,parent=root,cast=true)=>{let q=new T.Mesh(g,ma);q.position.set(x,y,z);q.castShadow=cast&&!ma.transparent;q.receiveShadow=true;parent.add(q);return q};
 const box=(w,h,d,ma,x,y,z,parent=root,b=.0015)=>mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(b,w/3,h/3,d/3)),ma,x,y,z,parent);
 const beam=(a,b,r1,r2,ma,parent=root,seg=10)=>{let d=b.clone().sub(a),q=mesh(new T.CylinderGeometry(r2,r1,d.length(),seg),ma,...a.clone().add(b).multiplyScalar(.5).toArray(),parent);q.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return q};
 const sphere=(rx,ry,rz,ma,x,y,z,parent=root)=>{let o=mesh(new T.SphereGeometry(1,16,10),ma,x,y,z,parent);o.scale.set(rx,ry,rz);if(ma===matte.snow&&y-height(x,z)<.030&&rx<.04&&rz<.05)o.userData.supplyDecor=true;return o};
 const ring=(r,t,ma,x,y,z,parent=root,axis='z')=>{let o=mesh(new T.TorusGeometry(r,t,9,64),ma,x,y,z,parent);if(axis==='y')o.rotation.x=-Math.PI/2;return o}
 function inst(g,ma,list,name,parent=root){if(!list.length)return null;const o=new T.InstancedMesh(g,ma,list.length),d=new T.Object3D();for(let i=0;i<list.length;i++){let a=list[i];d.position.set(...a[0]);d.rotation.set(...a[1]);d.scale.set(...a[2]);d.updateMatrix();
  if(name.includes('leaves')||name.includes('flower')){
   if(!g.boundingBox)g.computeBoundingBox()
   const b=g.boundingBox.clone().applyMatrix4(d.matrix),pad=Math.max(Math.abs(b.min.x),Math.abs(b.max.x))>.246?.146:.157
   d.position.x+=Math.max(0,-.265-b.min.x)-Math.max(0,b.max.x-.265)
   d.position.z+=Math.max(0,-pad-b.min.z)-Math.max(0,b.max.z-pad)
   d.position.y-=Math.max(0,b.max.y-.311);d.updateMatrix()
   if(id==='rainforest'&&name.includes('leaves')){
    const c=g.boundingBox.clone().applyMatrix4(d.matrix)
    // Curl the lower canopy up above the brass stacks, leaving a clear air gap.
    if(c.min.x<.168&&c.max.x>.004&&c.min.z<-.065&&c.max.z>-.144&&c.max.y>.155&&c.min.y<.251){
     d.position.y+=.252-c.min.y;d.updateMatrix()
    }
   }
  }
  o.setMatrixAt(i,d.matrix);if(a[3])o.setColorAt(i,new T.Color(a[3]))}o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;o.castShadow=true;o.receiveShadow=true;o.name=name;parent.add(o);return o}
 const hill=(x,z)=>{let a=0;if(['forest','rainforest','desert','snow'].includes(id))a+=(id==='rainforest'?.055:.036)*Math.exp(-(((x-.178)/.080)**2+((z+.099)/.069)**2)*1.6);if(['forest','rainforest'].includes(id))a+=.022*Math.exp(-(((x+.224)/.045)**2+((z+.108)/.054)**2));if(cfg.deep)a+=.020*Math.exp(-(((x+.17)/.082)**2+((z+.12)/.061)**2));return a};
 // A genuine wraparound dry resort shore gives two routes around the basin.
 const lakeCenter=[.147,-.009],lakeRx=.076,lakeRz=.082,waterY=.063;const lakeD=(x,z)=>Math.hypot((x-lakeCenter[0])/lakeRx,(z-lakeCenter[1])/lakeRz)
 function undug(x,z){let y=cfg.base+hill(x,z)+.0015*Math.sin(x*71)*Math.cos(z*56);if(cfg.water){let d=lakeD(x,z);y=cfg.base-.034*(1-smooth((d-.65)/.35))}if(cfg.deep){const f=smooth((z-.080)/.07);y-=.009*f}return y}
 const digSpot={x:-.119,z:.024,r:.039,max:.006};
 function height(x,z){let y=undug(x,z);if(cfg.deep&&digAmount){const d=Math.hypot(x-digSpot.x,z-digSpot.z)/digSpot.r;y-=digSpot.max*digAmount*Math.exp(-d*d*4);y+=.002*digAmount*Math.exp(-(((d-.79)*8)**2))}return y}
 const gg=new T.PlaneGeometry(W*2,D*2,90,54);gg.rotateX(-Math.PI/2);const pa=gg.attributes.position,colors=[],gColor=new T.Color();for(let i=0;i<pa.count;i++){let x=pa.getX(i),z=pa.getZ(i);pa.setY(i,height(x,z));gColor.set(cfg.deep?'#ffffff':id==='rainforest'?'#83bd59':'#dbd3b5').lerp(new T.Color('#b4b5a6'),r(0,.10));colors.push(gColor.r,gColor.g,gColor.b)}gg.setAttribute('color',new T.Float32BufferAttribute(colors,3));gg.computeVertexNormals();matte.floor.vertexColors=true;const terrain=mesh(gg,matte.floor,0,0,0,root,false);terrain.name='continuous deformable physical substrate surface';dynamic.add(terrain)
 // Original approved acrylic side panels and rounded feet. New real raised
 // one-piece surround has a glass retaining wall below the door opening.
 const shell=premiumAcrylicEnclosure(id==='forest'||id==='desert'?1:0);root.add(shell);const old=shell.getObjectByName('transparent front');if(old)old.visible=false;
 const acrylic=new T.MeshPhysicalMaterial({color:'#e1eee8',opacity:.075,transparent:true,roughness:.18,clearcoat:1,side:T.DoubleSide,depthWrite:false}),edgeMat=new T.MeshPhysicalMaterial({color:'#9cb3aa',opacity:.78,transparent:true,roughness:.28,clearcoat:.6,depthWrite:false,side:T.DoubleSide});
 const doorY=cfg.door,h=.154,w=.194,outer=.269,top=.316;const shape=new T.Shape();shape.moveTo(-outer,.034);shape.lineTo(outer,.034);shape.lineTo(outer,top);shape.lineTo(-outer,top);shape.closePath();let hole=new T.Path();hole.moveTo(-w/2,doorY);hole.lineTo(-w/2,doorY+h);hole.lineTo(w/2,doorY+h);hole.lineTo(w/2,doorY);hole.closePath();shape.holes=[hole];const surround=mesh(new T.ExtrudeGeometry(shape,{depth:.0018,bevelEnabled:false}),acrylic,0,0,FRONT-.0009);surround.renderOrder=2;surround.name='continuous retaining acrylic front above deep substrate';
 const door=new T.Group();door.position.set(0,doorY,FRONT);root.add(door);door.name='raised actual drop door';box(w-.003,h-.003,.0032,acrylic,0,h/2,0,door,.001).renderOrder=3;
 // The door measurements describe the aperture, not the centres of the
 // two polished rims. Keep every rim inside the jamb as the panel swings.
 const trim=.0021,inset=trim/2+.0015;
 for(const x of [-w/2+inset,w/2-inset])box(trim,h-.003,.0038,edgeMat,x,h/2,.001,door,.0006).renderOrder=4;
 for(const y of [inset,h-inset])box(w-2*inset-trim,trim,.0038,edgeMat,0,y,.001,door,.0006).renderOrder=4;
 box(.029,.006,.006,matte.gold,0,h-.010,.004,door,.0015);for(const x of [-.07,.07]){let b=mesh(new T.CylinderGeometry(.0035,.0035,.019,24),matte.gold,x,doorY,FRONT);b.rotation.z=Math.PI/2;box(.019,.006,.006,matte.gold,x,.0048,.002,door)}
 dynamic.add(door);dynamic.add(shell);
 // Always reserve the central door approach. The high physical landing is
 // reachable by a gentle wooden/stone ramp with genuine support posts.
 const accessCurve=new T.CatmullRomCurve3([V(0,height(0,.012)-.0006,.012),V(0,Math.max(height(0,.044)+.006,doorY-.033),.044),V(0,doorY-.013,.088),V(0,doorY+.001,.118),V(0,doorY+.001,.158)]);
 function deck(curve,width=.060,ma=matte.wood,rail=true,group=root,railGap=null){
  const len=curve.getLength(),n=Math.max(6,Math.ceil(len/.010)),pieceMat=ma;for(let i=0;i<n;i++){const t=(i+.5)/n,p=curve.getPointAt(t),d=curve.getTangentAt(t),o=box(width,.0055,len/n+.0004,pieceMat,0,0,0,group,.0008);o.userData.walkSurface=true;o.position.copy(p);o.quaternion.setFromUnitVectors(V(0,0,1),d.normalize());if(i%3===0){const junction=railGap!==null&&Math.abs(t-railGap)<.20;if(junction&&p.y-height(p.x,p.z)>.012)beam(V(p.x,height(p.x,p.z),p.z),V(p.x,p.y-.004,p.z),.0038,.0038,matte.darkWood,group,8);const a=V(d.z,0,-d.x).normalize();for(let sign of [-1,1]){let b=p.clone().addScaledVector(a,sign*(width/2-.006)),y=height(b.x,b.z);if(!junction&&b.y-y>.006){beam(V(b.x,y,b.z),V(b.x,b.y-.002,b.z),.0038,.0038,matte.darkWood,group,8);beam(V(b.x,b.y-.012,b.z),V(p.x,p.y-.003,p.z),.0022,.0024,matte.darkWood,group,8)}if(rail&&t>.07&&t<.93&&(railGap===null||Math.abs(t-railGap)>.20)){let c=V(b.x,b.y+.019,b.z);beam(b,c,.0025,.0028,matte.darkWood,group,9);sphere(.0029,.0029,.0029,matte.gold,...c.toArray(),group)}}}}
  if(rail)for(const sign of [-1,1]){
   const tracks=[[]];for(let i=1;i<36;i++){const t=i/36;if(railGap!==null&&Math.abs(t-railGap)<.20){if(tracks.at(-1).length)tracks.push([]);continue}const p=curve.getPointAt(t),d=curve.getTangentAt(t),q=V(d.z,0,-d.x).normalize();p.addScaledVector(q,sign*(width/2-.006));p.y+=.017;tracks.at(-1).push(p)}
   for(const pts of tracks)if(pts.length>1)mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),Math.max(16,pts.length*2),.0018,8,false),matte.darkWood,0,0,0,group)
  }
 }
 deck(accessCurve,.073,id==='snow'?matte.darkWood:matte.wood,false);box(.177,.006,.045,matte.wood,0,doorY-.001,.136,root,.0018).userData.walkSurface=true;for(let sx of [-1,1]){beam(V(sx*.079,height(sx*.079,.132),.132),V(sx*.079,doorY-.003,.132),.0045,.0045,matte.darkWood);box(.010,.010,.045,matte.darkWood,sx*.085,doorY+.006,.136,root,.001)}
 // physical entrance-route width and floor height metadata for animation and tests
 const accessPath=[...Array.from({length:30},(_,i)=>accessCurve.getPointAt(i/29).add(V(0,.0034,0))),V(0,doorY+.004,.165),V(0,doorY+.004,FRONT+h-.006)];
 // One continuous real walking path in the central aisle; supplies stay at front corners.
 const groundPath=new T.CatmullRomCurve3([cfg.water?V(-.060,0,.031):V(-.081,0,.005),V(-.074,0,-.051),V(-.026,0,-.076),V(cfg.water?.010:.044,0,-.063),V(cfg.water?.019:.055,0,-.007),V(cfg.water?.014:.034,0,.012),V(-.035,0,.013)],true);
 function groundP(t){let p=groundPath.getPointAt((t%1+1)%1);p.y=height(p.x,p.z)+.004;return p}
 function ribbon(curve,width,ma){let p=[],uv=[],ix=[];for(let i=0;i<=90;i++){const t=i/90,o=curve.getPointAt(t),d=curve.getTangentAt(t),q=V(d.z,0,-d.x).normalize();for(let k=0;k<2;k++){const v=o.clone().addScaledVector(q,(k-.5)*width);p.push(v.x,height(v.x,v.z)+.0034,v.z);uv.push(k,t*3)}if(i<90){let j=i*2;ix.push(j,j+1,j+2,j+1,j+3,j+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();ma.side=T.DoubleSide;const o=mesh(g,ma,0,0,0,root,false);o.userData.walkSurface=true}
 if(!cfg.deep&&!cfg.water&&id!=='rainforest')ribbon(groundPath,.053,matte.path);
 if(!cfg.deep&&!cfg.water){for(let i=0;i<33;i++){let tt=i/33,p=groundPath.getPointAt(tt),d=groundPath.getTangentAt(tt),a=V(d.z,0,-d.x).normalize();for(let sign of [-1,1]){let q=p.clone().addScaledVector(a,sign*.027);if(Math.abs(q.x)<.045&&q.z>.005||cfg.water&&lakeD(q.x,q.z)<1.02||r(0,1)<.25)continue;rocks.push([[q.x,height(q.x,q.z)+.0018,q.z],[r(-.2,.2),r(0,6.28),r(-.2,.2)],[r(.003,.0064),r(.0018,.0035),r(.003,.0064)],id==='circus'?'#c6a982':'#afa48e'])}}}
 // Common real bowl and drinking bottle, each resting on the physical ground.
 const food=new T.Group(),water=new T.Group();food.name="detailed-food";water.name="detailed-water";root.add(food,water);dynamic.add(food);dynamic.add(water);const fx=cfg.water?-.143:id==='snow'?-.228:-.179,fz=cfg.water?.118:.121,wx=cfg.water?-.242:.221,wz=cfg.water?.044:.125;food.position.y=height(fx,fz)-.035+.001;bowlModel(food,fx,fz,id==='circus'?2:1);water.position.y=height(wx,wz)-.035+.001;const direction=cfg.water?{x:1,z:-.35}:{x:-.82,z:-.57};bottleModel(water,wx,wz,id==='lake'?1:0,direction);const outlet=waterOutlet(wx,wz,direction);outlet.y+=water.position.y;
 // The bottle's own solid base supports it. Its complete assembly can be
 // repositioned together if the underground surface has no safe drinking approach.
 // Grounded decorations, real irregular branch profiles and leaves.
 function trunk(points,radii,ma=matte.bark,parent=root,radial=16,N=20){
  const c=new T.CatmullRomCurve3(points),f=c.computeFrenetFrames(N,false),p=[],u=[],ix=[];for(let j=0;j<=N;j++){let t=j/N,pt=c.getPointAt(t),ri=t*(radii.length-1),k=Math.min(radii.length-2,Math.floor(ri)),rr=T.MathUtils.lerp(radii[k],radii[k+1],ri-k);for(let i=0;i<=radial;i++){const a=i/radial*Math.PI*2,rv=rr*(1+.11*Math.sin(a*7+t*5)+.05*Math.cos(a*13));let q=pt.clone().addScaledVector(f.normals[j],Math.cos(a)*rv).addScaledVector(f.binormals[j],Math.sin(a)*rv);p.push(...q.toArray());u.push(i/radial,t*1.6);if(j<N&&i<radial){let k=j*(radial+1)+i;ix.push(k,k+radial+1,k+1,k+1,k+radial+1,k+radial+2)}}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();const out=mesh(g,ma,0,0,0,parent);out.userData.trunkSections=[];for(let j=0;j<N;j++){const b=new T.Box3();for(let i=j*(radial+1);i<(j+2)*(radial+1);i++)b.expandByPoint(V(p[i*3],p[i*3+1],p[i*3+2]));out.userData.trunkSections.push(b)}return out;
 }
 const leafCs=id==='rainforest'?['#376e3b','#517d36','#638f41','#447a44','#789d52']:['#5d783b','#7a9845','#91a95c','#4c7938','#65854a'];
 function leaf(x,y,z,len,width,theta,tilt=0,col=leafCs[0]){const pad=width*.55+.002;x=clamp(x,-.264+pad,.264-pad);z=clamp(z,-.157+pad,.157-pad);let dir=V(0,0,1).applyEuler(new T.Euler(tilt,theta,0));if(Math.abs(x+dir.x*len)>.263-pad||Math.abs(z+dir.z*len)>.157-pad){theta=Math.atan2(-x,-z);dir=V(0,0,1).applyEuler(new T.Euler(tilt,theta,0))}y=Math.min(y,.310-Math.max(0,dir.y*len)-.09*len);leaves.push([[x,y,z],[tilt,theta,r(-.20,.20)],[width,len*.55,len],col])}
 function cluster(x,y,z,rx,ry,rz,n=120,size=.026){for(let i=0;i<n;i++){let a=r(0,6.283),rr=Math.sqrt(rand()),xx=clamp(x+Math.cos(a)*rx*rr,-.258,.258),zz=clamp(z+Math.sin(a)*rz*rr,-.153,.153);leaf(xx,y+r(-ry,ry)*(1-rr*.25),zz,r(size*.65,size*1.35),r(size*.48,size*.88),a,r(-.6,.7),leafCs[i%leafCs.length])}}
 function shrub(x,z,h=.04,radius=.019){const y=height(x,z);for(let i=0;i<7;i++){let a=i*.897,dx=Math.cos(a)*radius,dz=Math.sin(a)*radius,ex=clamp(x+dx,-.259,.259),ez=clamp(z+dz,-.153,.153),ey=y+h*r(.4,1);beam(V(x,y,z),V(ex,ey,ez),.0008,.0004,matte.brown,root,5);for(let j=1;j<=5;j++){let t=j/5;leaf(T.MathUtils.lerp(x,ex,t),T.MathUtils.lerp(y,ey,t),T.MathUtils.lerp(z,ez,t),r(.009,.019),r(.006,.013),a+(j%2?1.1:-1.1),r(-.8,.8),leafCs[(i+j)%leafCs.length])}}}
 function blossom(x,z,y=height(x,z),size=.009,col='#f0e4c8'){let h=r(.010,.022),angle=r(0,6.28);beam(V(x,y,z),V(x+.001,y+h,z-.001),.00065,.00045,matte.brown,root,5);for(let j=0;j<5;j++){let a=j*6.283/5;flowers.push([[x+.001+Math.cos(a)*size*.42,y+h,z-.001+Math.sin(a)*size*.42],[0,-a,0],[size*.43,.0012,size*.28],col])}flowers.push([[x+.001,y+h+.001,z-.001],[0,angle,0],[size*.26,.0015,size*.26],'#d5a34b'])}
 function boulder(x,z,sx,sy,sz,ma=matte.rock){let o=mesh(rockGeo(),ma,x,height(x,z)+sy*.28,z);o.scale.set(sx,sy,sz);o.rotation.y=r(0,6.28);o.userData.supplyDecor=true;return o}
 // Use the rotated union of every frond, including the imported root scale.
 // 5 mm inside the side panels, and a separate inset near rounded corners.
 function fern(x,z,s=.046){
  if(!assets.fern){shrub(x,z,s,.019);return}
  const g=assets.fern.clone(true);g.name='rooted fern'
  g.rotation.y=r(0,6.28);g.updateMatrixWorld(true)
  const b=new T.Box3().setFromObject(g,true),sz=b.getSize(V()),c=b.getCenter(V()),factor=s/Math.max(sz.x,sz.y,sz.z)
  g.scale.multiplyScalar(factor)
  const dx=sz.x*.5*factor,dz=sz.z*.5*factor
  x=clamp(x,-.265+dx,.265-dx)
  const end=Math.abs(x)+dx>.244?.146:.157
  z=clamp(z,-end+dz,end-dz)
  g.position.set(x-c.x*factor,height(x,z)-b.min.y*factor-.0008,z-c.z*factor)
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material.alphaTest<.15)o.material.alphaTest=.25}})
  root.add(g)
 }

 function tree(x,z,H=.25,tropical=false){const propStart=root.children.length;const rx=tropical?.027:.025;x=clamp(x,-.264+rx+.003,.264-rx-.003);z=clamp(z,-.157+rx+.004,.157-rx-.004);const y=height(x,z);let top=V(x+.014,y+H,z-.005);trunk([V(x,y,z),V(x-.006,y+H*.35,z-.005),V(x+.004,y+H*.75,z),top],[rx,rx*.75,rx*.43,rx*.18]);for(let i=0;i<5;i++){let a=i*1.256+.3,xx=clamp(x+Math.cos(a)*rx*1.8,-.257,.257),zz=clamp(z+Math.sin(a)*rx*1.7,-.15,.15);trunk([V(x,y+.041,z),V((x+xx)/2,y+.017,(z+zz)/2),V(xx,height(xx,zz)+.002,zz)],[rx*.55,rx*.25,.0017],matte.bark,root,10,12)}
  for(let i=0;i<4;i++){let a=i*1.57+.4,xx=clamp(x+Math.cos(a)*.065,-.25,.25),zz=clamp(z+Math.sin(a)*.04,-.15,.14),yy=clamp(y+H*(.78+r(0,.16)),0,.299);trunk([V(x,y+H*.66,z),V((x+xx)/2,yy-.01,(z+zz)/2),V(xx,yy,zz)],[rx*.5,rx*.25,.001]);cluster(xx,yy+.003,zz,tropical?.048:.042,.020,tropical?.03:.027,tropical?128:115,tropical?.035:.026)}tagChildren(propStart,'tree')}
 function lantern(x,y,z,ma=matte.darkWood){beam(V(x,y,z),V(x,y+.041,z),.0028,.0028,ma);beam(V(x,y+.041,z),V(x-.013,y+.041,z),.002,.002,ma);box(.011,.018,.011,matte.glow,x-.013,y+.029,z,root,.0011);for(const a of [-1,1])for(const b of [-1,1])box(.0015,.020,.0015,matte.gold,x-.013+a*.0055,y+.029,z+b*.0055,root,.0004);box(.014,.003,.014,matte.gold,x-.013,y+.039,z);box(.014,.003,.014,matte.gold,x-.013,y+.018,z)}
 function logShelter(x,z,R=.043,L=.080,rotate=0,stump=false){
  let g=propTag(new T.Group(),'log-shelter');root.add(g);g.rotation.y=rotate;let y=height(x,z);g.position.set(x,y+(stump?0:R*.83),z);
  if(!stump){let p=[],u=[],ix=[],N=40,J=14;for(let side=0;side<2;side++){let st=p.length/3;for(let j=0;j<=J;j++)for(let i=0;i<=N;i++){let a=i/N*6.283,rr=R*(side?.75:1)*(1+.05*Math.sin(a*9+j*.13)+.04*Math.sin(a*5));p.push(rr*Math.cos(a),rr*Math.sin(a),L*(j/J-.5));u.push(i/N,j/J);if(i<N&&j<J){let k=st+j*(N+1)+i;ix.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1)}}}let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(u,2));geo.setIndex(ix);geo.computeVertexNormals();let mat=matte.bark.clone();mat.side=T.DoubleSide;mesh(geo,mat,0,0,0,g);mesh(new T.RingGeometry(R*.75,R,48),matte.barkEnd,0,0,L*.5+.0001,g);let back=mesh(new T.RingGeometry(R*.75,R,48),matte.barkEnd,0,0,-L*.5,g);back.rotation.y=Math.PI;
  for(let k=0;k<3;k++){const a=-.27+k*.29,xx=Math.sin(a)*R,yy=Math.cos(a)*R*.99,zz=-L*.26+k*L*.19,H=.007+(k%2)*.004,cap=m(id==='rainforest'?'#cf9868':'#bd776a');beam(V(xx,yy,zz),V(xx,yy+H,zz),.002,.0015,matte.ivory,g,8);sphere(.005,.003,.005,cap,xx,yy+H,zz,g);sphere(.0011,.0007,.0011,matte.ivory,xx+.001,yy+H+.0025,zz,g)}
  return}
  let p=[],u=[],ix=[],N=48,J=25,h=.087;for(let side=0;side<2;side++){let st=p.length/3;for(let j=0;j<=J;j++)for(let i=0;i<=N;i++){let a=i/N*6.283-Math.PI,t=j/J,rr=R*(1-.16*t+.075*Math.sin(a*5)+.04*Math.cos(a*11+t*4))*(side?.77:1);p.push(rr*Math.sin(a),h*t,rr*Math.cos(a));u.push(i/N,t);if(i<N&&j<J){let da=a+Math.PI/N,k=st+j*(N+1)+i;if(Math.abs(da)<.85&&h*(j+.5)/J<.018+.043*Math.sqrt(Math.max(0,1-(da/.85)**2)))continue;ix.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}}}let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(u,2));geo.setIndex(ix);geo.computeVertexNormals();let mb=matte.bark.clone();mb.side=T.DoubleSide;mesh(geo,mb,0,0,0,g);mesh(new T.CylinderGeometry(R*.81,R*.83,.0045,48),matte.barkEnd,0,h,0,g);for(let i=0;i<5;i++){let a=i*1.256+.8;trunk([V(Math.sin(a)*R*.67,.02,Math.cos(a)*R*.67),V(Math.sin(a)*R,.009,Math.cos(a)*R),V(Math.sin(a)*R*1.16,0,Math.cos(a)*R*1.16)],[.010,.006,.001],matte.bark,g,10,12)}return g
 }
 function planter(x,y,z,w=.039,col='#dca783'){const ma=m(col,{roughness:.85});box(w,.010,.018,ma,x,y+.005,z,root,.002);for(let i=0;i<6;i++){let xx=x+r(-w*.42,w*.42),zz=z+r(-.005,.005);leaf(xx,y+.011,zz,r(.013,.021),r(.007,.012),r(0,6.28),r(-.8,.1));blossom(xx,zz,y+.008,r(.005,.008),i%2?'#e6c7cf':'#f3e4c7')}}
 function awning(x,y,z,w,d,H,color1,color2){const group=propTag(new T.Group(),'awning');root.add(group);group.position.set(x,y,z);let ma1=m(color1,{map:noiseMap('cloth',cfg.seed),roughness:.87}),ma2=m(color2,{map:noiseMap('cloth',cfg.seed+1),roughness:.88});for(let sx of [-1,1])for(let sz of [-1,1])beam(V(sx*(w/2-.003),0,sz*(d/2-.003)),V(sx*(w/2-.003),H,sz*(d/2-.003)),.003,.0025,matte.darkWood,group,8);
  for(let i=0;i<9;i++){let gg=new T.PlaneGeometry(w/9+.0004,d,2,8);gg.rotateX(-Math.PI/2);let p=gg.attributes.position;for(let k=0;k<p.count;k++)p.setY(k,.006*Math.cos(p.getZ(k)/d*Math.PI));gg.computeVertexNormals();let mm=(i%2?ma1:ma2).clone();mm.side=T.DoubleSide;mesh(gg,mm,-w/2+(i+.5)*w/9,H,0,group);sphere(w/18,.004,.003,mm,-w/2+(i+.5)*w/9,H-.002,d/2,group)}
  return group}
 function carvedStone(x,z,rx,ry,rz,c='#c3aa84'){let mat=pbr(assets,'rock_face_03',c,[1,1],.58),o=mesh(rockGeo(),mat,x,height(x,z)+ry*.40,z);o.scale.set(rx,ry,rz);o.rotation.y=r(0,6.28);return o}
function wheel(x,z,style='wood',R=.061){let y=height(x,z)+R+.009,base=propTag(new T.Group(),'wheel'),wheel=new T.Group();root.add(base);base.position.set(x,y,z);base.userData.wheelFront=['snow','circus','lake'].includes(id)?-1:1;if(base.userData.wheelFront<0)base.rotation.y=Math.PI;base.add(wheel);dynamic.add(wheel);let ma=style==='circus'?matte.clothRed:matte.wood,trim=style==='lake'?m('#86a8b2'):style==='circus'?matte.clothGreen:matte.darkWood,D=.043;for(let i=0;i<52;i++){let a=i*Math.PI*2/52;let o=box(2*Math.PI*R/52+.001,.005,D,matte.wood,R*Math.cos(a),R*Math.sin(a),0,wheel,.0007);o.rotation.z=a-Math.PI/2}for(const zz of [-D/2,D/2])ring(R+.0009,.0031,trim,0,0,zz,wheel);for(let k=0;k<8;k++){let a=k*Math.PI/4;beam(V(0,0,-D/2),V((R-.005)*Math.cos(a),(R-.005)*Math.sin(a),-D/2),.003,.005,ma,wheel,8)}let hub=mesh(new T.CylinderGeometry(.010,.010,.008,30),matte.gold,0,0,-D/2+.005,wheel);hub.rotation.x=Math.PI/2;for(let s of [-1,1])beam(V(s*.032,-R-.006,-.029),V(0,0,-.029),.005,.006,matte.wood,base);box(.084,.007,.060,matte.wood,0,-R-.006,-.008,base,.002);wheel.userData.radius=R;return wheel}
 // Real arched opening, separately built walls, arch trim and detailed roof tiles.
 function cottage(x,z,w=.120,d=.082,style='cream',baseY=null){let q=propTag(new T.Group(),'cottage');root.add(q);const yy=baseY??height(x,z);q.position.set(x,yy,z);const h=.079,roofH=.035,r=.028,wall=style==='snow'?matte.wood:style==='lake'?matte.creamPlaster:matte.creamPlaster,trim=style==='lake'?m('#8ca4ab'):style==='snow'?matte.darkWood:m('#93a27f'),tile=style==='snow'?matte.darkWood:style==='lake'?m('#7996a6',{map:noiseMap('plaster',4),roughness:.86}):m('#c58e6e',{map:noiseMap('plaster',8),roughness:.88}),s=new T.Shape();
  s.moveTo(-w/2,0);s.lineTo(-r,0);s.lineTo(-r,.025);s.absarc(0,.025,r,Math.PI,0,true);s.lineTo(r,0);s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(-w/2,h);s.closePath();mesh(new T.ExtrudeGeometry(s,{depth:.005,bevelEnabled:true,bevelSize:.0008,bevelThickness:.0008,bevelSegments:2,curveSegments:20}),wall,0,0,d/2-.005,q);
  for(let sign of [-1,1])box(.006,h,d,wall,sign*(w/2-.003),h/2,0,q);box(w,h,.006,wall,0,h/2,-d/2+.003,q);box(w,.005,d,matte.wood,0,.002,0,q);
  const archPts=[];for(let i=0;i<=16;i++){let a=Math.PI-i/16*Math.PI;archPts.push(V(r*Math.cos(a),.025+r*Math.sin(a),d/2+.0025))}mesh(new T.TubeGeometry(new T.CatmullRomCurve3(archPts),40,.0032,9,false),style==='snow'?matte.darkWood:matte.ivory,0,0,0,q);for(let sx of [-1,1]){box(.006,.025,.004,trim,sx*r,.012,d/2+.003,q);box(.019,.026,.003,trim,sx*(w/2-.018),.049,d/2+.004,q,.002);box(.013,.019,.002,matte.glow,sx*(w/2-.018),.049,d/2+.006,q,.001);for(let z of [-.006,.006])box(.003,.022,.002,matte.darkWood,sx*(w/2-.018)+z,.049,d/2+.008,q)}
  // Individual curved/banded overlapping tile meshes, supported by roof panels.
  for(let side of [-1,1]){let alpha=Math.atan2(roofH,w/2+.010),len=Math.hypot(w/2+.010,roofH),roof=box(len,.007,d+.022,tile,side*(w/4+.005),h+roofH*.50,0,q,.001);roof.rotation.z=-side*alpha;for(let i=0;i<5;i++)for(let j=0;j<8;j++){const u=(i+.5)/5,x=side*u*(w/2+.010),y=h+roofH*(1-u)+.005,z=-(d+.013)/2+(j+.5)*(d+.013)/8;let t=box(len/5+.003,.004,(d+.018)/8+.001,tile,x,y,z,q,.0015);t.rotation.z=-side*alpha;if(style==='snow'&&(i+j)%5!==0){let sn=box(len/5+.003,.0065,(d+.018)/8+.002,matte.snow,x,y+.004,z,q,.002);sn.rotation.z=-side*alpha}}}
  // Handcrafted fascia, ridge cap and miniature shutter trim. Everything
  // is attached to the existing building rather than occupying the courtyard.
  const ridge=box(.013,.006,d+.024,style==='snow'?matte.snow:matte.darkWood,0,h+roofH+.002,0,q,.0018);
  for(const zz of [-d/2-.010,d/2+.010]){sphere(.0055,.0055,.004,matte.gold,0,h+roofH+.004,zz,q)}
  const lintelY=h*.84;
  box(w*.76,.005,.003,trim,0,lintelY,d/2+.009,q,.0008);
  for(const sx of [-1,1]){const xx=sx*(w/2-.018);box(.026,.0035,.006,matte.darkWood,xx,.035,d/2+.008,q,.0008);for(const sign of [-1,1]){const x0=xx+sign*.0095;box(.004,.021,.0025,trim,x0,.049,d/2+.009,q,.0005);for(let j=0;j<4;j++)box(.0045,.0012,.0015,matte.ivory,x0,.042+j*.0045,d/2+.0105,q,.0002)}}
  for(let k=0;k<5;k++){const xx=(k-2)*w*.105;sphere(.003,.002,.0015,matte.gold,xx,lintelY,d/2+.012,q)}
  box(.018,.030,.017,style==='snow'?matte.rock:matte.creamPlaster,w*.26,h+roofH*.77,-d*.20,q,.0015);box(.023,.005,.021,style==='snow'?matte.snow:tile,w*.26,h+roofH*.77+.017,-d*.20,q,.0012);if(style==='snow')for(let i=0;i<9;i++){let xx=-.028+i*.007;sphere(.005,.004,.004,m('#587940'),xx,.055,d/2+.005,q);if(i%3===0)sphere(.0018,.0018,.0018,m('#b7534a'),xx,.057,d/2+.008,q)}return q
 }
 function pine(x,z,H=.19){const propStart=root.children.length;x=clamp(x,-.249,.249);z=clamp(z,-.139,.139);const y=height(x,z);trunk([V(x,y,z),V(x+.003,y+H*.52,z),V(x,y+H,z)],[.011,.007,.001],matte.bark);for(let l=0;l<8;l++){let t=l/8,yy=y+.026+H*.77*t,RR=.049*(1-t)+.005;for(let i=0;i<10;i++){let a=i*6.283/10+l*.4,xx=clamp(x+RR*Math.cos(a),-.26,.26),zz=clamp(z+RR*Math.sin(a),-.153,.153),ey=yy+.008;beam(V(x,yy,z),V(xx,ey,zz),.0023,.0006,matte.bark,root,6);for(let j=1;j<=5;j++){const p=j/5,px=T.MathUtils.lerp(x,xx,p),pz=T.MathUtils.lerp(z,zz,p),py=T.MathUtils.lerp(yy,ey,p);for(const side of [-1,1])leaf(px,py,pz,.014*(1-p*.4),.004,a+side*.8,-.15,'#38634a');if(j%2===0)snowCaps.push([[px,py+.003,pz],[0,a,0],[.007*(1-p*.4),.0035,.0048],'#e6ecee'])}}}tagChildren(propStart,'pine')}
 function archTunnel(x,z,L=.106,R=.040,style='sand',angle=0){let g=propTag(new T.Group(),'arch-tunnel');root.add(g);g.position.set(x,height(x,z),z);g.rotation.y=angle;const p=[],u=[],ix=[],n=40,jj=24;
  for(let side=0;side<2;side++){let st=p.length/3;for(let j=0;j<=jj;j++)for(let i=0;i<=n;i++){let a=i/n*Math.PI,jt=j/jj,rr=R*(side?.72:1)*(1+.08*Math.sin(a*5+jt*4)+.04*Math.cos(a*11));let localZ=L*(jt-.5),dy=height(x+Math.sin(angle)*localZ,z+Math.cos(angle)*localZ)-height(x,z);p.push(rr*Math.cos(a),dy+rr*Math.sin(a)+(side?0:.005),localZ);u.push(i/n,jt*1.4);if(i<n&&j<jj){let k=st+j*(n+1)+i;ix.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)}}}
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(u,2));geo.setIndex(ix);geo.computeVertexNormals();let ma=(style==='snow'?matte.snow:matte.sandRock).clone();ma.side=T.DoubleSide;mesh(geo,ma,0,0,0,g);for(let zz of [-L/2,L/2]){const s=new T.Shape();s.absarc(0,0,R,0,Math.PI,false);s.lineTo(-R*.72,0);s.absarc(0,0,R*.72,Math.PI,0,true);s.closePath();let o=mesh(new T.ShapeGeometry(s,40),style==='snow'?matte.snow:matte.sandRock,0,height(x+Math.sin(angle)*zz,z+Math.cos(angle)*zz)-height(x,z)+.001,zz,g);o.material.side=T.DoubleSide
   for(let k=0;k<7;k++){let a=.22+k*(Math.PI-.44)/6,rr=R*.91,xx=rr*Math.cos(a),yy=rr*Math.sin(a)+height(x+Math.sin(angle)*zz,z+Math.cos(angle)*zz)-height(x,z);const p=box(.008,.003,.003,style==='snow'?matte.darkWood:matte.gold,xx,yy+.002,zz+(zz<0?-.0013:.0013),g,.0007);p.rotation.z=a-Math.PI/2}}
  return {g,entry:V(x+Math.sin(angle)*(L/2+.019),0,z+Math.cos(angle)*(L/2+.019)),exit:V(x-Math.sin(angle)*(L/2+.019),0,z-Math.cos(angle)*(L/2+.019)),length:L,r:R};
 }
 let wheelSpin,walkDeck=null,tunnel=null,lake=null,digParticles=null,lakeMill=null,features=[];
 // In compact scenery, use a single continuous approach in the open front
 // courtyard instead of crossing a second path through the rear decoration.
 // The path center and actual supported surface share the same spline.
 const singleTerrace=['circus','desert','rainforest','snow','forest','cream','lake'].includes(id);
 let deckRoadIndex=null;
 function terrace(points,ma=matte.wood,width=.058){const propStart=root.children.length;
  if(singleTerrace){
   const roadSites=Array.from({length:48},(_,i)=>groundP(i/48));
   const target=id==='lake'?V(.010,0,-.064):V(.049,0,.002);
   deckRoadIndex=roadSites.reduce((best,p,i)=>Math.hypot(p.x-target.x,p.z-target.z)<Math.hypot(roadSites[best].x-target.x,roadSites[best].z-target.z)?i:best,0);
   const start=roadSites[deckRoadIndex].clone();start.y-=.002;
   const top=id==='circus'?height(.143,-.035)+.036:id==='lake'?Math.max(height(.175,-.089)+.018,start.y+.021):Math.max(height(.175,.047)+.020,start.y+.021);
   const layout=id==='circus'?[[.055,.040,.18],[.088,.081,.68],[.126,.084,1],[.146,.069,1],[.146,.035,1],[.146,-.005,1]]:
    id==='snow'?[[.085,.020,.24],[.119,.037,.72],[.148,.051,1],[.175,.055,1]]:id==='lake'?[[.020,-.075,.20],[.060,-.078,.55],[.102,-.089,.85],[.148,-.089,1]]:[[.085,.020,.24],[.122,.035,.71],[.168,.046,1],[.205,.046,1]];
   const pts=[start,...layout.map(([x,z,h])=>V(x,Math.max(height(x,z)+.004,T.MathUtils.lerp(start.y,top,h)),z))];
   walkDeck=new T.CatmullRomCurve3(pts);
   const group=new T.Group();group.name='continuous supported courtyard terrace';root.add(group);
   supportedRamp(walkDeck,group,.065,ma);
  }else{walkDeck=new T.CatmullRomCurve3(points.map(p=>V(...p)));deck(walkDeck,width,ma,true,root,cfg.water?null:25/45)}
  tagChildren(propStart,'terrace');return walkDeck
 }
 // Unique 3D environments. Each config owns a distinct layout, shape and material palette.
 if(id==='rainforest'){
  const tropical=id==='rainforest';tree(-.235,-.126,.244,tropical);tree(.237,-.119,.220,tropical);trunk([V(-.225,.195,-.13),V(-.115,.252,-.142),V(.01,.255,-.147),V(.13,.244,-.14),V(.23,.25,-.13)],[.015,.012,.009,.008,.003],matte.bark);for(let j=0;j<2;j++)cluster(-.185+j*.085,.246,-.138,.045,.023,.018,tropical?105:90,tropical?.036:.025);wheelSpin=wheel(-.130,-.070);
  logShelter(-.197,.063,.042,.081,-.18);forestSteam(root,height);
  const P=height(.175,-.073)+.017;terrace([[.219,height(.219,.073)+.005,.073],[.224,P-.021,.019],[.177,P,-.035],[.105,P-.009,-.051],[.071,height(.071,-.13)+.006,-.13]],matte.wood,tropical?.064:.058);if(tropical){for(const [x,z,h] of [[-.243,-.02,.071],[-.24,.09,.056],[.232,.014,.064],[.112,-.135,.067],[-.232,.106,.055]]){shrub(x,z,h,.025);for(let k=0;k<7;k++){let a=k*.9,yy=height(x,z)+h*.70;beam(V(x,height(x,z),z),V(x+Math.cos(a)*.015,yy,z+Math.sin(a)*.014),.0012,.0007,matte.brown);leaf(x+Math.cos(a)*.015,yy,z+Math.sin(a)*.014,.040,.025,a,r(-.5,.4),'#4e823d')}}}
  for(const [x,z,h] of [[-.247,-.045,.057],[-.230,.125,.056],[-.21,-.132,.059],[.25,.063,.050],[.224,-.132,.049],[.094,-.143,.055],[-.039,-.144,.049]])fern(x,z,tropical?h*1.2:h);
  for(const [x,z] of [[-.25,.08],[-.23,-.014],[-.08,-.147],[.25,-.035],[.233,.099],[.115,-.131]])shrub(x,z,tropical?.052:.036,tropical?.031:.022);
  for(let i=0;i<22;i++){let x=r(.10,.25),z=r(-.145,.018);if(Math.hypot(x-.177,z+.089)<.063||z>-.045&&x<.226)continue;boulder(x,z,r(.007,.020),r(.006,.019),r(.007,.016),matte.moss)}
  lantern(.216,height(.216,-.067)+.030,-.067);features=tropical?['熱帶闊葉與真實蕨類','低樹根拱洞','樹幹支撐連續棧道','潮濕岩層']:['木材與森林地面 PBR','連續木棧道','真實樹洞與空心倒木','林下植被'];
 }
 if(id==='desert'){
  wheelSpin=wheel(-.158,-.084,'wood',.058);tunnel=archTunnel(.181,-.067,.097,.060,'sand',0);
  // Eroded layered sandstone plateau with physically shaped arch tunnel.
  for(const [x,z,sx,sy,sz] of [[.226,-.126,.033,.049,.029],[.218,-.084,.025,.021,.027],[.108,-.131,.044,.041,.024],[-.233,-.126,.027,.040,.030],[-.239,-.072,.018,.027,.025]]){
    for(let k=0;k<4;k++){let a=(k+1)/4,o=mesh(rockGeo(),matte.sandRock,x+Math.sin(k*1.7)*.003,height(x,z)+sy*a*.75,z);o.scale.set(sx*(1-a*.35),sy*.20,sz*(1-a*.30));o.rotation.y=k*.3}
  }
  const yy=height(.103,-.091)+.017;const h=cottage(.071,-.124,.076,.046,'cream',yy);h.scale.set(.88,.65,.86);h.traverse(o=>{if(o.isMesh&&o.material===matte.creamPlaster)o.material=matte.sandRock});
 for(const [xx,zz,rx,ry,rz] of [[-.240,-.128,.021,.092,.023],[-.074,-.130,.036,.058,.024],[.235,-.131,.021,.083,.025]]){for(let k=0;k<7;k++){const a=(k+1)/7,o=mesh(rockGeo(),matte.sandRock,xx+Math.sin(k*1.8)*.003,height(xx,zz)+ry*a,zz);o.scale.set(rx*(1-a*.45),ry*.13,rz*(1-a*.34));o.rotation.y=k*.42}}
 const archPts=[V(.040,height(.040,-.133),-.133),V(.050,.189,-.133),V(.087,.222,-.133),V(.153,.232,-.133),V(.217,.200,-.133),V(.244,height(.244,-.133),-.133)];trunk(archPts,[.018,.022,.023,.021,.020,.019],matte.sandRock,root,20,35,.22);for(let k=0;k<5;k++){let xx=.082+k*.027,o=mesh(rockGeo(),matte.sandRock,xx,.228+Math.sin(k*.9)*.006,-.145);o.scale.set(.021,.009,.013)}
  awning(.059,yy+.005,-.050,.066,.037,.047,'#be966c','#ead6a4');for(let k=0;k<7;k++){let x=.06+k*.009;box(.009,.003,.043,matte.sandRock,x,yy-.004,-.09)}terrace([[.225,height(.225,.06)+.004,.06],[.217,yy-.008,.012],[.174,yy,-.024],[.087,yy-.002,-.052],[.057,height(.057,-.115)+.006,-.115]],matte.wood,.055);
  for(const [x,z,H] of [[-.247,.047,.036],[-.239,-.13,.042],[.249,-.031,.032],[.238,.091,.031]]){const y=height(x,z);for(let k=0;k<7;k++){let a=k*Math.PI*2/7;leaf(x,y+.004,z,H*.67,H*.33,a,-.7,'#84976a');leaf(x,y+.012,z,H*.56,H*.26,a+.2,-.9,'#708a5b')}for(let i=0;i<3;i++)boulder(x+r(-.011,.011),z+r(-.012,.012),.008,.006,.008,matte.sandRock)}
  lantern(.191,height(.191,-.12)+.028,-.12);features=['真實砂層截面','可挖掘沙坑與飛沙','砂岩通道兩端可進出','木質遮蔭平台'];
 }
 if(id==='snow'){
  cottage(.174,-.110,.105,.065,'snow',height(.174,-.110));wheelSpin=wheel(-.144,.070,'wood',.052);tunnel=archTunnel(-.185,-.060,.092,.060,'snow',0);
  for(const [x,z,H] of [[-.246,-.136,.194],[.237,.123,.172],[-.062,-.131,.153],[.242,.013,.119]])pine(x,z,H);
  const y=height(.165,-.09)+.033;terrace([[.207,height(.207,.062)+.004,.062],[.220,y-.024,.008],[.171,y,-.028],[.089,y-.009,-.058],[.061,height(.061,-.125)+.005,-.125]],matte.darkWood,.060);
  for(let i=0;i<12;i++){let x=r(.092,.229),z=r(-.145,.03);if(z>-.06&&x<.20||Math.hypot(x-.164,z+.096)<.068)continue;boulder(x,z,r(.009,.018),r(.006,.015),r(.008,.016));sphere(.018,.006,.014,matte.snow,x,height(x,z)+.010,z)}
  // Layered thick snow caps form real powder drifts around the buried shelter.
  for(const [x,z,rx,rz,ry] of [[-.23,.031,.024,.041,.013],[-.207,-.051,.026,.045,.018],[.235,-.078,.021,.031,.018],[.241,.09,.018,.031,.012]])sphere(rx,ry,rz,matte.snow,x,height(x,z)+ry*.3,z)
  cottage(.027,-.130,.060,.040,'snow').scale.set(.78,.72,.78);for(let j=0;j<6;j++){let x=.090+j*.023,z=-.142,y=height(x,z);beam(V(x,y,z),V(x,y+.021,z),.003,.0028,matte.darkWood);sphere(.004,.0025,.004,matte.snow,x,y+.023,z);if(j<5)beam(V(x,y+.013,z),V(x+.023,height(x+.023,z)+.013,z),.002,.002,matte.darkWood)}lantern(.108,height(.108,-.079),-.079);lantern(-.244,height(-.244,.074),.074);features=['可挖掘積雪及飛散雪粒','真正通透雪洞','松枝與厚雪層','暖光雪地木屋'];
 }
 if(id==='lake'){
  upper(root);wheelSpin=wheel(-.160,-.040,'lake',.049);const dY=.105;
  terrace([[.020,height(.020,-.075)+.004,-.075],[.060,dY-.012,-.078],[.135,dY,-.089],[.191,dY-.008,-.108],[.223,height(.223,-.135)+.005,-.135]],matte.wood,.046);
  // Real shallow basin, animated wave mesh, deck, water-side foliage and floating rafts.
  const ps=[],uv=[],ix=[],N=64,J=16;for(let j=0;j<=J;j++)for(let i=0;i<=N;i++){let a=i/N*6.283,rr=j/J*.965;ps.push(lakeCenter[0]+Math.cos(a)*lakeRx*rr,waterY,lakeCenter[1]+Math.sin(a)*lakeRz*rr);uv.push(i/N,j/J);if(i<N&&j<J){let k=j*(N+1)+i;ix.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const waterMat=new T.MeshPhysicalMaterial({color:'#299ca7',metalness:.17,roughness:.105,transparent:true,opacity:.89,clearcoat:1,clearcoatRoughness:.11,side:T.DoubleSide,depthWrite:false,envMapIntensity:1.0});let wm=mesh(g,waterMat,0,0,0,root,false);wm.renderOrder=2;dynamic.add(wm);wm.name='actual animated water surface';
  const ripples=[];for(let k=0;k<6;k++){let rr=.014+k*.008,o=ring(rr,.00085,new T.MeshBasicMaterial({color:'#daffff',transparent:true,opacity:.18,depthWrite:false}),lakeCenter[0],waterY+.002,lakeCenter[1],root,'y');dynamic.add(o);ripples.push(o)}
  const floats=[];for(let i=0;i<2;i++){const rr=.024,gr=new T.Group();root.add(gr);dynamic.add(gr);const colors=i?['#e6d7a4','#83b4ba']:['#e7d2b1','#d18d78'];for(let k=0;k<12;k++)mesh(new T.TorusGeometry(rr,.008,12,9,.545),m(colors[k%2],{roughness:.40}),0,0,0,gr).rotation.set(-Math.PI/2,0,k*6.283/12);let bed=mesh(new T.CylinderGeometry(rr-.006,rr-.006,.003,40),matte.clothCream,0,.002,0,gr);box(.025,.005,.009,m(colors[1]),0,.007,-.013,gr,.002);floats.push(gr)}
  // Short landing. The low rail-free end meets the outer edge of a docked float.
  for(let j=0;j<7;j++){
   const u=j/6
   const board=box(.037,.0038,.0075,matte.wood,.044+.038*u,.070+.002*u,.028-.037*u,root,.001)
   board.rotation.y=-Math.PI/4;board.userData.walkSurface=true
  }
  lake={wm,ripples,floats,waterY,center:lakeCenter,rx:lakeRx,rz:lakeRz,mill:lakeMill};features=['夏日別墅','波浪及反光的實際動態水體','漂浮游泳圈與休息小墊','棧道與渡假屋','靠岸登圈／漂浮休息'];
 }
 // believable decorative organic variation at boundaries; preserve access/running corridor.
 const flora=cfg.water||id==='snow'?0:id==='desert'?12:id==='rainforest'?95:64;
 for(let i=0;i<flora;i++){let side=i%4,x=side===0?r(-.25,-.229):side===1?r(.237,.255):r(-.25,.25),z=side<2?r(-.145,.145):side===2?r(-.151,-.139):r(.139,.15);if(Math.abs(x)<.099&&z>.084||cfg.water&&lakeD(x,z)<1.03)continue;for(let k=0;k<3;k++)leaf(x+r(-.004,.004),height(x,z)+.001,z+r(-.004,.004),r(.009,.017),r(.003,.007),r(0,6.283),r(-1.3,-.4),leafCs[(i+k)%leafCs.length]);if(id!=='desert'&&i%3===0)blossom(x,z,height(x,z),r(.005,.009),['#f1e5c9','#d7c2e3','#e6bf7f'][i%3])}
 if(id==='cream'||id==='forest'||id==='rainforest'||id==='circus')for(let i=0;i<(id==='cream'?520:250);i++){let x=r(-.252,.252),z=r(-.15,.148);if(Math.abs(x)<.09&&z>.008||Math.abs(x)<.08&&z<-.01&&z>-.084)continue;grain.push([[x,height(x,z)+.0016,z],[r(-.3,.3),r(0,6.28),r(-.2,.2)],[r(.001,.0036),r(.0005,.0012),r(.002,.007)],(id==='cream'?['#ebd8b0','#dfc7a0','#e5d2ae','#c8a883']:['#b7a47c','#d9c7a0','#9d8a69','#e4d6b3'])[i%4]])}
 inst(leafGeometry(),m('#ffffff',{map:leafTexture(),side:T.DoubleSide,roughness:.81}),leaves,'instanced curved textured leaves');inst(seedGeo(),m('#ffffff'),flowers,'flower petals with separate centers');inst(seedGeo(),m('#ffffff'),grain,'individual substrate chips');inst(rockGeo(),m('#ffffff',{roughness:.96}),rocks,'physical smooth path stones');inst(new T.SphereGeometry(1,10,6),matte.snow,snowCaps,'individual sculpted snow drifts on pine branches');
 // A visible excavation: deform the exact heightfield and animate individual
 // restrained virtual substrate grains within the sealed enclosure.
 if(cfg.deep){const gp=new T.InstancedMesh(seedGeo(),m(id==='snow'?'#f1f3f5':'#cbad76',{roughness:.90}),90);gp.count=30;root.add(gp);dynamic.add(gp);gp.visible=false;digParticles=gp;let memo=[];for(let i=0;i<90;i++)memo.push({a:r(0,6.28),v:r(.007,.023),h:r(.002,.009),s:r(.00027,.00083),phase:r(0,1)});digParticles.userData.memo=memo}
 let lastDig=-1;function updateDig(a,clock,active,paws=digSpot){if(!cfg.deep)return;digAmount=clamp(a,0,1);if(Math.abs(digAmount-lastDig)>.003){for(let i=0;i<pa.count;i++)pa.setY(i,height(pa.getX(i),pa.getZ(i)));pa.needsUpdate=true;gg.computeVertexNormals();lastDig=digAmount}digParticles.visible=active;const d=new T.Object3D();if(active){for(let i=0;i<digParticles.count;i++){const o=digParticles.userData.memo[i],t=(clock*3.44+o.phase*.43)%1,rr=o.v*t;d.position.set(paws.x+Math.cos(o.a)*rr,height(paws.x,paws.z)+.002+4*o.h*t*(1-t),paws.z+Math.sin(o.a)*rr);d.scale.set(o.s,o.s*.56,o.s*.8);d.rotation.set(t*3,o.a,t*2);d.updateMatrix();digParticles.setMatrixAt(i,d.matrix)}digParticles.instanceMatrix.needsUpdate=true}}
 function waterState(t){if(!lake)return [];if(lake.mill)lake.mill.rotation.z=-t*.48;const a=lake.wm.geometry.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i);a.setY(i,waterY+.0010*Math.sin(x*83+z*48+t*3.4)+.00065*Math.sin(z*113-x*36-t*2.8))}a.needsUpdate=true;lake.wm.geometry.computeVertexNormals();for(let i=0;i<lake.ripples.length;i++){let o=lake.ripples[i],v=(t*.45+i/lake.ripples.length)%1;o.scale.setScalar(.45+v*.80);o.material.opacity=.19*(1-v);o.position.y=waterY+.002+Math.sin(t+i)*.0007}
 const pts=[];for(let i=0;i<lake.floats.length;i++){const a=(lake.orbit??t*.38)+i*Math.PI,rx=.033,rz=.033,x=lakeCenter[0]+Math.sin(a)*rx,z=lakeCenter[1]+Math.cos(a)*rz,y=waterY+.006+Math.sin(t*2+i)*.0018;const o=lake.floats[i];o.position.set(x,y,z);o.rotation.y=a*.22;o.rotation.z=Math.sin(t*1.9+i)*.038;pts.push(o.position.clone())}return pts}
 function nearestGround(t){return groundP(t)}
 // Reserve the complete moving wheel envelope, not just its axle.
 // Narrow-phase tests are performed against actual world-space triangles
 // of cabinetry, trunks, roofs and supported paths before static batching.
 function fitWheel(){
  if(!wheelSpin)return null;
  const base=wheelSpin.parent,R=wheelSpin.userData.radius||.056,initial=base.position.clone();let front=base.userData.wheelFront||1;const preferredFront=front,surfaceVoid=burrowField({cfg,id,height}).voidField;
  root.updateMatrixWorld(true);
  const objects=[];root.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh||o===terrain||o.material.transparent||!o.visible||o.userData.supplyDecor||o.userData.walkSurface)return;
   for(let n=o;n&&n!==root;n=n.parent)if(n===base||n===shell||n===door||n===food||n===water)return;
   const b=new T.Box3().setFromObject(o);if(b.isEmpty()||b.max.y<height((b.min.x+b.max.x)/2,(b.min.z+b.max.z)/2)+.006)return;
   objects.push({o,b,tri:null})
  });
  function triangles(record){
   if(record.tri)return record.tri;
   const g=record.o.geometry,p=g.attributes.position,idx=g.index,arr=[];
   for(let j=0;j+2<(idx?idx.count:p.count);j+=3){const v=[j,j+1,j+2].map(i=>V(0,0,0).fromBufferAttribute(p,idx?idx.getX(i):i).applyMatrix4(record.o.matrixWorld));arr.push(new T.Triangle(...v))}
   return record.tri=arr
  }
  function collision(x,z){
   const y=height(x,z)+R+.009,r=R+.006,zlo=(a,b)=>Math.min(z+front*a,z+front*b),zhi=(a,b)=>Math.max(z+front*a,z+front*b),all=new T.Box3(V(x-r,y-r,zlo(-.045,.067)),V(x+r,y+r,zhi(-.045,.067))),hits=[];
   // Thin overlapping radial slabs conservatively cover the entire circle.
   const slabs=[];for(let i=0;i<16;i++){const l=-r+2*r*i/16,h=-r+2*r*(i+1)/16,dy=Math.sqrt(Math.max(0,r*r-Math.min(Math.abs(l),Math.abs(h))**2));slabs.push(new T.Box3(V(x+l,y-dy,z-.026),V(x+h,y+dy,z+.026)))}
   slabs.push(new T.Box3(V(x-.046,height(x,z)+.001,zlo(-.043,.010)),V(x+.046,y+.006,zhi(-.043,.010))));
   slabs.push(new T.Box3(V(x-.018,height(x,z)+.004,zlo(.025,.067)),V(x+.018,height(x,z)+.040,zhi(.025,.067))));
   for(const rec of objects){if(!rec.b.intersectsBox(all))continue;const relevant=slabs.filter(b=>b.intersectsBox(rec.b));if(!relevant.length)continue;if(triangles(rec).some(t=>relevant.some(b=>b.intersectsTriangle(t)))){hits.push({name:rec.o.name||rec.o.parent?.name||rec.o.geometry.type,geometry:rec.o.geometry.type,center:rec.b.getCenter(V(0,0,0)).toArray()});if(hits.length>=3)break}}
   return hits
  }
  const sites=[initial];for(let x=-.20;x<=.201;x+=.014)for(let z=-.112;z<=.113;z+=.014)sites.push(V(x,0,z));sites.sort((a,b)=>Math.hypot(a.x-initial.x,a.z-initial.z)-Math.hypot(b.x-initial.x,b.z-initial.z));
  const roadSamples=Array.from({length:56},(_,i)=>groundP(i/56));const approachSamples=Array.from({length:24},(_,i)=>accessCurve.getPointAt(i/23));
  const roadHits=(x,z)=>[...roadSamples,...approachSamples].filter(p=>Math.abs(p.x-x)<.049&&(p.z-z)*front>-.045&&(p.z-z)*front<.032).length;
  const initialHits=collision(initial.x,initial.z);let chosen=null,chosenFront=front,failedCandidates=[];
  const solid=(x,z)=>surfaceVoid(x,height(x,z)-.005,z)>.0015;
  const gateFloor=(x,z)=>[-.014,0,.014].every(dx=>[.040,.052,.064].every(d=>solid(x+dx,z+front*d)))&&[-.027,.027].every(dx=>[-.020,.018].every(d=>solid(x+dx,z+front*d)));
  for(const p of sites){if(Math.abs(p.x)+R+.006>.255||cfg.water&&lakeD(p.x,p.z)<1.35)continue;for(const direction of [preferredFront,-preferredFront]){front=direction;if(Math.abs(p.z+front*.079)>.148||Math.abs(p.z-front*.045)>.151)continue;
   if(Math.abs(p.x)<.045+R&&p.z>.005||roadHits(p.x,p.z)||!gateFloor(p.x,p.z))continue;
   const obstruction=collision(p.x,p.z);if(obstruction.length){if(failedCandidates.length<20)failedCandidates.push({x:p.x,z:p.z,front,obstruction});continue}chosen=p;chosenFront=front;break}if(chosen)break
  }
  front=chosen?chosenFront:preferredFront;
  if(chosen){base.position.set(chosen.x,height(chosen.x,chosen.z)+R+.009,chosen.z);base.rotation.y=front<0?Math.PI:0;base.userData.wheelFront=front;root.updateMatrixWorld(true)}
  let removedDecor=0;const insideWheel=p=>Math.abs(p.z-base.position.z)<.031&&Math.hypot(p.x-base.position.x,p.y-base.position.y)<R+.010;
  root.traverse(o=>{if(o.userData.supplyDecor&&!o.isInstancedMesh){const b=new T.Box3().setFromObject(o),c=b.getCenter(V(0,0,0));if(insideWheel(c)){o.visible=false;removedDecor++}}else if(o.isInstancedMesh&&['physical smooth path stones','individual sculpted snow drifts on pine branches','individual substrate chips','flower petals with separate centers','instanced curved textured leaves'].includes(o.name)){const matrix=new T.Matrix4(),p=V(0,0,0),q=new T.Quaternion(),scale=V(0,0,0);for(let i=0;i<o.count;i++){o.getMatrixAt(i,matrix);matrix.decompose(p,q,scale);const c=p.clone().applyMatrix4(o.matrixWorld);if(insideWheel(c)){scale.setScalar(.000001);matrix.compose(p,q,scale);o.setMatrixAt(i,matrix);removedDecor++}}o.instanceMatrix.needsUpdate=true}});
  return {before:initial.toArray(),after:base.position.toArray(),initialHits,remaining:collision(base.position.x,base.position.z),candidates:sites.length,removedDecor,roadHits:roadHits(base.position.x,base.position.z),gateSolid:gateFloor(base.position.x,base.position.z),front,failedCandidates:chosen?undefined:failedCandidates}
 }
 // A genuinely usable storybook pavilion over a clear segment of the
 // existing connected terrace. High roofs and perimeter posts preserve
 // the complete walking envelope; do not place one where clearance fails.
 function storyPavilion(){
  if(!walkDeck)return {placed:false,reason:'no elevated route'};
  root.updateMatrixWorld(true);const solids=[];
  root.traverse(o=>{if(!o.isMesh||!o.visible||o.isInstancedMesh||o===terrain||o.material.transparent||o.userData.walkSurface)return;
   for(let p=o;p&&p!==root;p=p.parent)if(p===shell||p===door||p.userData.propGroup?.startsWith('terrace-'))return;
   const b=new T.Box3().setFromObject(o);if(!b.isEmpty())solids.push(b)
  });
  let chosen=null;
  for(const t of [.78,.66,.88,.55,.44]){const p=walkDeck.getPointAt(t),d=walkDeck.getTangentAt(t),f=V(d.x,0,d.z).normalize(),side=V(f.z,0,-f.x),top=p.y+.061,posts=[];
   if(top+.018>.307)continue;for(const sx of [-1,1])for(const sz of [-1,1])posts.push(p.clone().addScaledVector(side,sx*.039).addScaledVector(f,sz*.023));
   if(posts.some(q=>Math.abs(q.x)>.254||Math.abs(q.z)>.148||cfg.water&&lakeD(q.x,q.z)<1.03))continue;
   // A bend can run near a post designed for a different section.
   // Sample the full connected deck, not just the local tangent.
   const entire=Array.from({length:129},(_,i)=>walkDeck.getPointAt(i/128));
   if(posts.some(q=>entire.some(p0=>Math.hypot(q.x-p0.x,q.z-p0.z)<.0375)))continue;
   const bounds=posts.map(q=>new T.Box3(V(q.x-.003,height(q.x,q.z)+.004,q.z-.003),V(q.x+.003,top+.003,q.z+.003)));
   const rb=new T.Box3().setFromPoints(posts.map(q=>V(q.x,top,q.z)));rb.expandByScalar(.004);rb.min.y=top-.004;rb.max.y=top+.018;
   if([...bounds,rb].some(q=>solids.some(o=>o.intersectsBox(q))))continue;
   chosen={p,f,side,top,posts,bounds,rb,t};break;
  }
  if(!chosen)return {placed:false,reason:'all candidate sites obstruct existing geometry'};
  const {p,f,side,top,posts,t}=chosen,start=root.children.length,g=new T.Group();g.name='walk-through storybook pavilion';root.add(g);
  const wood=id==='desert'?matte.sandRock:matte.darkWood,roofMat=id==='snow'?matte.snow:id==='forest'||id==='rainforest'?matte.moss:id==='circus'?matte.clothRed:id==='lake'?matte.clothGreen:matte.wood;
  for(const q of posts){const floor=height(q.x,q.z);beam(V(q.x,floor,q.z),V(q.x,top,q.z),.003,.0025,wood,g,9);box(.008,.006,.008,wood,q.x,floor+.003,q.z,g,.001);box(.009,.004,.009,matte.gold,q.x,top-.004,q.z,g,.0008)}
  const center=V(p.x,top,p.z),makeAt=(x,y,z)=>center.clone().addScaledVector(side,x).addScaledVector(f,z).add(V(0,y,0));
  for(const sx of [-1,1])beam(makeAt(sx*.039,0,-.027),makeAt(sx*.039,0,.027),.003,.003,wood,g,8);
  for(const sz of [-1,1])beam(makeAt(-.042,0,sz*.023),makeAt(.042,0,sz*.023),.003,.003,wood,g,8);
  for(let j=0;j<7;j++){const z=-.026+j*.0087,mid=makeAt(0,.009,z);beam(makeAt(-.041,0,z),mid,.0025,.0025,wood,g,8);beam(mid,makeAt(.041,0,z),.0025,.0025,wood,g,8);
   for(const sx of [-1,1]){const q=makeAt(sx*.021,.0045,z),a=box(.045,.003,.0088,roofMat,q.x,q.y,q.z,g,.001);a.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(side,V(0,1,0),f));a.rotateZ(sx*.20)}}
  for(const sx of [-1,1]){const q=makeAt(sx*.040,-.008,-.023);sphere(.0035,.005,.0035,matte.glow,q.x,q.y,q.z,g);beam(makeAt(sx*.040,0,-.023),makeAt(sx*.040,-.004,-.023),.0008,.0008,matte.gold,g,6)}
  tagChildren(start,'storybook-pavilion');return {placed:true,routeT:t,roofClearance:.057,posts:posts.map(q=>[q.x,height(q.x,q.z),q.z])};
 }
 const pavilion=cfg.water?null:storyPavilion();
 // Storybook rear-frame jewellery: small sculpted motifs have visible
 // mounting brackets and are accepted only in a clear upper volume. No
 // new obstruction is placed in a hamster's walking/feeding envelope.
 function storybookReliefs(){
  root.updateMatrixWorld(true);const occupied=[];
  root.traverse(o=>{if(!o.isMesh||!o.visible||o.isInstancedMesh||o.material.transparent||o===terrain)return;for(let p=o;p&&p!==root;p=p.parent)if(p===shell||p===door)return;const b=new T.Box3().setFromObject(o);if(!b.isEmpty())occupied.push(b)});
  const palette={cream:['#c5ac83','#ede0b9','#81916e'],forest:['#a77b55','#d9bc77','#7c9368'],desert:['#ba8553','#edcb7c','#8b9d92'],rainforest:['#628360','#e1ad76','#b67389'],circus:['#b96c59','#e6c778','#747e9f'],snow:['#91a6b0','#f1e3bb','#8d5954'],lake:['#729da5','#e2d7b2','#b9a07c']}[id],base=m(palette[0]),highlight=m(palette[1]),other=m(palette[2]),warm=m('#f6dfb0',{emissive:'#dda456',emissiveIntensity:.35});
  const group=new T.Group();group.name='storybook hanging themed garland';root.add(group);let count=0,rejected=0;
  const cord=matte.darkWood,cordZ=-.1555,cordY=.310;
  const garlandCurve=new T.CatmullRomCurve3([V(-.252,.315,cordZ),V(-.126,cordY,cordZ),V(0,cordY-.002,cordZ),V(.126,cordY,cordZ),V(.252,.315,cordZ)]);
  mesh(new T.TubeGeometry(garlandCurve,40,.0011,5,false),cord,0,0,0,group);
  for(const xx of [-.252,.252])box(.010,.008,.007,matte.gold,xx,.311,-.1555,group,.0013);
  const star=(n,R,r)=>{const s=new T.Shape();for(let i=0;i<n*2;i++){const a=Math.PI/2+i*Math.PI/n,k=i%2?r:R,x=k*Math.cos(a),y=k*Math.sin(a);i?s.lineTo(x,y):s.moveTo(x,y)}s.closePath();return s};
  const flower=(q,x,y,z,R,petals,ma)=>{for(let j=0;j<petals;j++){const a=j*2*Math.PI/petals,o=sphere(R*.47,R*.75,.0014,ma,x+Math.cos(a)*R*.63,y+Math.sin(a)*R*.63,z,q);o.rotation.z=a-Math.PI/2}sphere(R*.32,R*.32,.0016,warm,x,y,z+.001,q)};
  const leaf=(q,x,y,z,R,a,ma)=>{let o=sphere(R*.40,R,.0012,ma,x,y,z,q);o.rotation.z=a;return o};
  for(const x0 of [-.221,-.147,-.073,0,.073,.147,.221]){let place=null;for(const yy of [.281,.292,.270]){const b=new T.Box3(V(x0-.015,yy-.014,-.164),V(x0+.015,.308,-.147));if(!occupied.some(o=>o.intersectsBox(b))){place={yy,b};break}}
   if(!place){rejected++;continue}const {yy,b}=place;occupied.push(b);const q=new T.Group();q.position.set(x0,yy,-.155);group.add(q);q.name='mounted storybook '+id;count++;
   // The actual hanging cord joins the top rim garland, rather than
   // leaving a floating plaque. Sculpted ornaments are small and airy.
   beam(V(0,.012,-.005),V(0,.310-yy,-.0065),.00075,.00075,cord,q,6);
   const hoop=ring(.012,.0012,base,0,0,.002,q);sphere(.0018,.002,.0018,matte.gold,0,.013,-.003,q);
   if(id==='desert'){box(.019,.016,.009,highlight,0,0,.001,q,.002);for(const sx of [-1,1])box(.002,.019,.002,base,sx*.009,0,.006,q,.0004)}
   if(id==='cream'){flower(q,0,.001,.0045,.006,6,other);for(const sign of [-1,1])leaf(q,sign*.007,-.007,.0045,.005,sign*.65,base)}
   else if(id==='forest'){const cap=sphere(.007,.004,.0022,other,0,.004,.004,q);box(.003,.010,.002,matte.ivory,0,-.003,.005,q,.001);for(const xx of [-.004,0,.004])sphere(.0011,.0011,.001,warm,xx,.005,.006,q)}
   else if(id==='rainforest'){flower(q,0,.002,.004,.007,5,other);leaf(q,-.007,-.005,.004,.006,.7,base);leaf(q,.007,-.005,.004,.006,-.7,base)}
   else if(id==='desert'){const shape=star(4,.010,.0045);mesh(new T.ExtrudeGeometry(shape,{depth:.001,bevelEnabled:true,bevelSize:.0004,bevelThickness:.0004,steps:1}),other,0,0,.004,q);sphere(.0025,.0025,.0012,warm,0,0,.006,q)}
   else if(id==='circus'){mesh(new T.ExtrudeGeometry(star(5,.011,.0048),{depth:.001,bevelEnabled:true,bevelSize:.0004,bevelThickness:.0004,steps:1}),matte.gold,0,0,.004,q);sphere(.002,.002,.0012,warm,0,0,.006,q)}
   else if(id==='snow'){for(let i=0;i<6;i++){let a=i*Math.PI/3;beam(V(0,0,.005),V(.010*Math.cos(a),.010*Math.sin(a),.005),.0009,.00065,other,q,6);for(const sign of [-1,1])beam(V(.0065*Math.cos(a),.0065*Math.sin(a),.005),V(.0085*Math.cos(a+sign*.55),.0085*Math.sin(a+sign*.55),.005),.00065,.0004,other,q,6)}sphere(.002,.002,.0015,warm,0,0,.006,q)}
   else{for(let j=0;j<7;j++){const a=Math.PI*.13+j*Math.PI*.74/6;beam(V(0,-.006,.005),V(.010*Math.cos(a),-.006+.016*Math.sin(a),.005),.0011,.0006,other,q,6)}sphere(.0025,.0025,.001,warm,0,-.006,.006,q)}
  }
  return {count,rejected,placement:'rear rim supported garland; no floor occupancy',minY:.247,maxY:.318};
 }
 const storybook={...(cfg.water||id==='rainforest'?{}:storybookReliefs()),pavilion};
 seasonDetails(id,root,height)
 const wheelClearance=fitWheel();
 // Batch only static opaque objects with compatible attributes, retaining
 // individual actions, door, wheel, deformable ground and live water/rings.
 if(tunnel)dynamic.add(tunnel.g);root.updateMatrixWorld(true);const walkObstacles=[],sightObstacles=[];root.traverse(o=>{if(!o.isMesh||!o.visible||o.isInstancedMesh||o===terrain||o.material.transparent||o.userData.walkSurface)return;for(let n=o;n&&n!==root;n=n.parent)if(dynamic.has(n))return;const boxes=o.userData.trunkSections?o.userData.trunkSections.map(b=>b.clone().applyMatrix4(o.matrixWorld)):[new T.Box3().setFromObject(o)];for(const b of boxes){const s=b.getSize(V(0,0,0)),c=b.getCenter(V(0,0,0));if(s.y>.009&&s.x>.002&&s.z>.002&&s.x<.25&&s.z<.25)sightObstacles.push(b);if(s.y>.012&&s.x>.003&&s.z>.003&&b.max.y>height(c.x,c.z)+.011&&b.min.y<height(c.x,c.z)+.04&&s.x<.24&&s.z<.24)walkObstacles.push([...b.min.toArray(),...b.max.toArray()])}});const bins=new Map();root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.userData.supplyDecor||o.userData.walkSurface||Array.isArray(o.material)||o.material.transparent||o.material.alphaTest>.01||o.geometry.morphAttributes.position)return;for(let q=o;q&&q!==root;q=q.parent)if(dynamic.has(q))return;const key=[o.material.uuid,Object.keys(o.geometry.attributes).sort().join(','),o.castShadow,o.receiveShadow].join('/');if(!bins.has(key))bins.set(key,[]);bins.get(key).push(o)});
 for(let list of bins.values()){if(profile.qaUnbatched||list.length<3)continue;let gs=list.map(o=>{const g=indexedBatchClone(o.geometry);g.applyMatrix4(o.matrixWorld);return g});let g=mergeGeometries(gs,false);gs.forEach(x=>x.dispose());if(!g)continue;let b=new T.Mesh(g,list[0].material);b.castShadow=list[0].castShadow;b.receiveShadow=list[0].receiveShadow;list.forEach(o=>o.removeFromParent());root.add(b)}
 const route=walkDeck?Array.from({length:46},(_,i)=>walkDeck.getPointAt(i/45).add(V(0,.004,0))):[];
 // A supported, visible branch joins the central path to the elevated deck
 // through its rail opening. This is additional actual geometry, not an
 // invisible navigation edge or a teleport over scenery.
 function supportedRamp(curve,group,width=.048,material=matte.wood){
  const vertices=[],uv=[],indices=[],n=64,length=curve.getLength();
  for(let i=0;i<=n;i++){const t=i/n,p=curve.getPointAt(t),d=curve.getTangentAt(t),side=V(d.z,0,-d.x).normalize();
   for(const sign of [-1,1]){const v=p.clone().addScaledVector(side,sign*width/2);vertices.push(v.x,v.y+.002,v.z);uv.push((sign+1)/2,t*length/.06)}
   if(i<n){const k=i*2;indices.push(k,k+2,k+1,k+1,k+2,k+3)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
  const top=mesh(g,material,0,0,0,group);top.material.side=T.DoubleSide;top.name='continuous supported timber ramp surface';top.userData.walkSurface=true;
  for(let i=2;i<12;i+=2){const p=curve.getPointAt(i/12),y=height(p.x,p.z);if(p.y-y>.010&&!(id==='circus'&&Math.hypot(p.x-.146,p.z+.035)<.075))beam(V(p.x,y,p.z),V(p.x,p.y-.004,p.z),.004,.004,matte.darkWood,group,8)}
 }
 let deckAccess=null,wheelAccess=null;
 if(walkDeck&&!cfg.water&&!singleTerrace){
  // Join the flat central landing, never the descending rear stairs. The
  // final third is already level with the platform before the animal enters
  // its footprint; this prevents its belly intersecting an adjacent plank.
  const deckIndex=25,end=walkDeck.getPointAt(deckIndex/45),roadSites=Array.from({length:48},(_,i)=>groundP(i/48)),
   roadIndex=roadSites.reduce((best,p,i)=>p.distanceTo(end)<roadSites[best].distanceTo(end)?i:best,0),start=roadSites[roadIndex];
  const points=Array.from({length:13},(_,i)=>{const t=i/12,p=start.clone().lerp(end,t),h=smooth(Math.min(1,t/.64));p.y=i===0?start.y:i===12?end.y:Math.max(T.MathUtils.lerp(start.y,end.y,h),height(p.x,p.z)+.004);return p});
  const c=new T.CatmullRomCurve3(points),group=new T.Group();group.name='supported path from courtyard to terrace';root.add(group);supportedRamp(c,group);deckAccess={roadIndex,deckIndex,path:Array.from({length:25},(_,i)=>c.getPointAt(i/24).add(V(0,.004,0)))}
 }

 return {id,cfg,root,shell,door,physical,features,storybook,food,water,walkObstacles,sightObstacles,wheelClearance,foodSite:{x:fx,z:fz},waterSite:{x:wx,z:wz,outlet},height,undug,terrain,groundPath,groundP,accessCurve,accessPath,walkDeck,route,deckRoadIndex,deckAccess,wheelAccess,deck,tunnel,digSpot,updateDig,waterState,lake,wheelSpin,wheelFront:wheelSpin?.parent?.userData.wheelFront||1,leafCount:leaves.length,fernCount:root.children.filter(o=>o.type==='Group').length,get digAmount(){return digAmount},dispose(){const sharedM=new Set(),sharedG=new Set(),maps=new Set(Object.values(assets.map).flatMap(x=>[x.d,x.n]));for(let q of [shell,assets.fern])q?.traverse(o=>{if(o.isMesh){sharedM.add(o.material);sharedG.add(o.geometry);for(let k of ['map','normalMap','roughnessMap','aoMap','metalnessMap'])if(o.material[k])maps.add(o.material[k])}});const geos=new Set(),mats=new Set();root.traverse(o=>{if(o.isMesh){if(!sharedG.has(o.geometry))geos.add(o.geometry);if(!sharedM.has(o.material)&&!Array.isArray(o.material))mats.add(o.material)}});for(let g of geos)g.dispose();for(let m of mats){for(let k of ['map','normalMap','roughnessMap','aoMap','metalnessMap'])if(m[k]&&!maps.has(m[k]))m[k].dispose();m.dispose()}root.clear()}};
}
