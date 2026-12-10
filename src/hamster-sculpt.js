import {appearanceOf,appearanceKey,breedSpec} from './hamster-appearance.js'
import {hamsterExpression} from './hamster-expression.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {prepareSleepRig,applySleepRig} from './hamster-sleep-rig.js'
import {palettes,smoothstep,sculptSpec} from './hamster-sculpt-spec.js'
import {sculptData} from './hamster-sculpt-data.js'
const mat=(c,roughness=.87)=>new T.MeshStandardMaterial({color:c,roughness})
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const decode=(s,Type)=>{const chars=atob(s),bytes=Uint8Array.from(chars,c=>c.charCodeAt(0));return new Type(bytes.buffer)}
const geoCache=new Map(),geometryCache=new Map(),faceRibbonCache=new Map(),supportCache=new Map()
let furBump
function grainTexture(){
 if(furBump)return furBump
 // Tiny repeatable neutral synthetic fur grain, no private photo textures.
 const n=128,data=new Uint8Array(n*n*4);let seed=521
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const v=Math.round(130+14*Math.sin(x*2.4+y*.3)+10*((seed>>>16)/65535-.5)),idx=(y*n+x)*4
  data.set([v,v,v,255],idx)
 }
 furBump=new T.DataTexture(data,n,n,T.RGBAFormat);furBump.wrapS=furBump.wrapT=T.RepeatWrapping;furBump.repeat.set(2,2);furBump.magFilter=T.LinearFilter;furBump.minFilter=T.LinearFilter;furBump.needsUpdate=true;return furBump
}
function skinGeometry(pose){
 if(geoCache.has(pose))return geoCache.get(pose)
 const d=sculptData[pose],p=Float32Array.from(decode(d.p,Int16Array),x=>x/4096),g=new T.BufferGeometry(),uv=new Float32Array(p.length/3*2)
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(new T.BufferAttribute(decode(d.i,Uint16Array),1))
 for(let k=0;k<p.length/3;k++){const [x,y,z]=p.subarray(k*3,k*3+3);uv.set([Math.atan2(x,z)/(2*Math.PI)+.5,y/7.7],k*2)}
 g.setAttribute('uv',new T.BufferAttribute(uv,2));g.computeVertexNormals();g.computeBoundingBox()
 // Integral paws deform the continuously welded skin. No detached limb
 // primitives, no CPU geometry rewrites during animation.
 const morphs=[],normals=[]
 const poseTargets=pose==='quad'?['stride-a','stride-b']:pose==='sleep'?['sleep-breath']:['nibble']
 for(const key of poseTargets){
  const values=p.slice()
  for(let i=0;i<p.length;i+=3){const [x,y,z]=p.subarray(i,i+3)
   if(pose==='quad'){
    const weight=(1-smoothstep(.30,1.46,y))*smoothstep(.28,1.3,Math.abs(z))*smoothstep(.40,.94,Math.abs(x))
    const phase=Math.sign(x*z)*(key==='stride-a'?1:-1)
    values[i+1]+=weight*(phase>0?.31:.05);values[i+2]+=weight*phase*.47
   }else if(pose==='sleep'){
    const w=smoothstep(.6,2.0,y)*(1-smoothstep(.3,2.0,z));values[i]+=x*.018*w;values[i+1]+=.06*w;values[i+2]+=z*.014*w
   }else{
    const w=Math.exp(-((Math.abs(x)-.73)**2*1.6+(y-3.35)**2*2.5+(z-2.08)**2*1.9))
    values[i+1]+=w*.36;values[i+2]+=w*.06
   }
  }
  const target=new T.BufferAttribute(values,3);target.name=key;morphs.push(target)
  const copy=g.clone();copy.setAttribute('position',target);copy.computeVertexNormals();normals.push(copy.attributes.normal);copy.dispose()
 }
 g.morphAttributes.position=morphs;g.morphAttributes.normal=normals;g.computeBoundingSphere();geoCache.set(pose,g);return g
}
function appearanceColors(spec,color,positions,profile){
 const look=breedSpec(profile.breed),pattern=look.pattern||'plain',original=sculptData[spec.pose].colors[color];if(original&&pattern==='plain')return decode(original,Uint8Array)
 const [coat,dorsal,bellyColor,cheek]=palettes[color].map(x=>new T.Color(x)),pink=new T.Color('#d9a49d'),out=new Uint8Array(positions.count*3)
 for(let i=0;i<positions.count;i++){
  const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i),abs=Math.abs(x),upright=spec.pose==='upright'
  const front=upright?smoothstep(-.12,1.34,z):1-smoothstep(1.28,2.7,y),belly=upright?front*(1-smoothstep(3.7,5.45,y)):front*(1-smoothstep(1.4,2.75,y))
  const face= Math.exp(-(((abs-.9)*.8)**2+((y-(upright?4.85:2.26))*1.28)**2+((z-(upright?2.12:2.89))*.85)**2))*.90
  const back=upright?(1-smoothstep(-1.2,.2,z))*.62:smoothstep(2.72,3.9,y)*(1-smoothstep(1.1,2.8,z))*.65
  let c=coat.clone().lerp(dorsal,back).lerp(bellyColor,Math.max(belly,face)).lerp(cheek,face*.10)
  if(color==='piebald'){
   const spot=Math.max(Math.exp(-((x+.9)**2*.50+(z+1.5)**2*.40)),Math.exp(-((x-1.3)**2*.65+(z-1.3)**2*.62)),Math.exp(-((x+.85)**2*1.2+(z-2.9)**2*.9)))
   const patches=smoothstep(.46,.68,spot+.06*Math.sin(x*6.2+z*4.3+y*2.1));c=bellyColor.clone().lerp(coat.clone().lerp(dorsal,back*.4),patches*(1-.6*belly))
  }
  // Surface colours follow the actual sculpt's local coordinates; face,
  // paws, belly and body stripes remain attached through animated poses.
  const dorsalMask=upright?(1-smoothstep(-.38,.25,z))*smoothstep(1.2,2.5,y):smoothstep(2.45,3.35,y)*(1-smoothstep(1.8,3.0,z))
  const stripe=(1-smoothstep(.17,.53,abs))*dorsalMask
  const flank=Math.exp(-((abs-1.46)**2*4.8))*dorsalMask*.9
  const faceFront=upright?smoothstep(.8,1.9,z)*smoothstep(4.1,5.4,y):smoothstep(1.2,2.5,z)
  const brows=Math.exp(-((abs-1.05)**2*3.7+(y-(upright?6.03:3.48))**2*5.2+(z-(upright?1.77:2.59))**2*2.4))
  const white=new T.Color('#faf1e3'),dark=new T.Color('#463831'),ink=new T.Color('#2f2a28')
  if(pattern==='dorsal'||pattern==='triple')c.lerp(dorsal.clone().lerp(dark,.44),Math.min(1,stripe*.95+(pattern==='triple'?flank*.86:0)))
  if(pattern==='pudding')c.lerp(new T.Color('#d1aa70'),dorsalMask*.48).lerp(white,belly*.25+face*.09)
  if(pattern==='tea')c.lerp(dorsal,dorsalMask*.43).lerp(white,face*.20)
  if(pattern==='silvercrest')c.lerp(new T.Color('#7d8587'),dorsalMask*.44).lerp(white,faceFront*.55)
  if(pattern==='snow')c.lerp(white,.50).lerp(new T.Color('#e6d8ca'),dorsalMask*.11)
  if(pattern==='golden')c.lerp(new T.Color('#be7938'),dorsalMask*.24).lerp(white,belly*.36)
  if(pattern==='shadow'||pattern==='darksolid')c=coat.clone().lerp(dorsal,dorsalMask*.70).lerp(bellyColor,belly*(pattern==='darksolid'?.12:.27)).lerp(cheek,face*.13)
  if(pattern==='amber')c.lerp(new T.Color('#865326'),dorsalMask*.49).lerp(new T.Color('#e6ae65'),faceFront*.20)
  if(pattern==='chocolate')c.lerp(new T.Color('#684334'),dorsalMask*.30).lerp(new T.Color('#c29479'),belly*.17)
  if(pattern==='cow'){
   const patch=Math.max(Math.exp(-((x+1.4)**2*.44+(z+.9)**2*.31)),Math.exp(-((x-1.3)**2*.47+(z-1.6)**2*.49)),Math.exp(-((abs-1.5)**2*1.9+(z-2.7)**2*1.2)))
   const blaze=(1-smoothstep(.32,.68,abs))*faceFront
   c=white.clone().lerp(coat.clone().lerp(ink,.45),smoothstep(.42,.62,patch+.06*Math.sin(z*5+x*7))*(1-.92*blaze))
  }
  if(pattern==='spots'){
   const centers=[[-1.4,-2.0],[1.5,-.9],[-1.1,.5],[1.1,2.3],[-.8,2.8]],mask=Math.max(...centers.map(([a,b])=>Math.exp(-((x-a)**2*2.5+(z-b)**2*2.2))))
   c=white.clone().lerp(dorsal,smoothstep(.53,.75,mask+.05*Math.sin(x*12+z*8)))
  }
  if(pattern==='brow'||pattern==='pale-brow'||pattern==='robo'||pattern==='creamface'||pattern==='dwarf'){
   const strength=pattern==='pale-brow'?.45:pattern==='robo'?1:pattern==='brow'?.90:.68
   c.lerp(white,Math.min(.96,brows*strength+faceFront*belly*.42+(pattern==='creamface'?faceFront*.22:0)))
   if(pattern==='robo')c.lerp(new T.Color('#b8884f'),dorsalMask*.20)
  }
  if(pattern==='violet')c.lerp(new T.Color('#6e657b'),dorsalMask*.32).lerp(white,face*.13)
  if(pattern==='satin'||pattern==='tricolor'){
   const blaze=(1-smoothstep(.31,.70,abs))*faceFront,patch=Math.max(Math.exp(-((x+1.3)**2*.47+(z+.7)**2*.3)),Math.exp(-((x-1.4)**2*.50+(z-1.7)**2*.4)))
   c=white.clone().lerp(coat,smoothstep(.36,.64,patch+.07*Math.sin(z*5+x*6))*(1-.85*blaze))
   if(pattern==='tricolor')c.lerp(ink,smoothstep(.50,.72,Math.exp(-((x-1.4)**2*.65+(z-2.1)**2*.6)))*(1-.95*blaze))
  }
  if(pattern==='blackbelly')c.lerp(ink,belly*.82)
  if(pattern==='longcrest')c.lerp(new T.Color('#77706a'),dorsalMask*.48).lerp(white,faceFront*.28+belly*.24)
  let paw=0;for(const l of spec.shapes.filter(o=>o.kind==='pink')){const v=Math.hypot((x-l.p[0])/l.r[0],(y-l.p[1])/l.r[1],(z-l.p[2])/l.r[2]);paw=Math.max(paw,(1-smoothstep(.96,1.52,v))*.91)}
  c.lerp(pink,paw).multiplyScalar(1+.025*Math.sin(x*28+y*32+z*13)*Math.sin(z*41-y*17));out.set(c.toArray().map(v=>Math.round(clamp(v,0,1)*255)),i*3)
 }
 return out
}
function loftLongFur(g,pose){
 const p=g.attributes.position,n=g.attributes.normal,offs=new Float32Array(p.count*3)
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),w=pose==='upright'?smoothstep(.8,1.6,y)*(1-smoothstep(3.3,4.3,y)):smoothstep(.65,1.5,y)*(1-smoothstep(.35,1.9,z)),f=.30+.32*(.5+.5*Math.sin(z*8.6+x*7.7+y*2.4))+.08*Math.sin(z*17.2-x*9.1),d=w*f
  offs[3*i]=n.getX(i)*d;offs[3*i+1]=n.getY(i)*d;offs[3*i+2]=n.getZ(i)*d*.62
 }
 for(const at of [p,...(g.morphAttributes.position||[])])for(let i=0;i<at.array.length;i++)at.array[i]+=offs[i]
 g.computeVertexNormals();g.morphAttributes.normal=(g.morphAttributes.position||[]).map(at=>{const copy=g.clone();copy.morphAttributes={};copy.setAttribute('position',at);copy.computeVertexNormals();const n=copy.attributes.normal;copy.dispose();return n});g.computeBoundingBox();g.computeBoundingSphere()
}
function coloredBody(spec,color,profile){
 const look=breedSpec(profile.breed),key=spec.pose+':'+color+':'+profile.fur+':'+look.pattern+':'+!!look.shortTail
 if(!geometryCache.has(key)){
  const g=skinGeometry(spec.pose).clone(),colors=appearanceColors(spec,color,g.attributes.position,profile);g.setAttribute('color',new T.BufferAttribute(colors,3,true));if(look.shortTail&&spec.pose==='quad'){for(const pos of [g.attributes.position,...(g.morphAttributes.position||[])])for(let i=0;i<pos.count;i++){const z=pos.getZ(i);pos.setZ(i,z+.20*(1-smoothstep(-3.15,-2.50,z)))}g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()}if(profile.fur==='long')loftLongFur(g,spec.pose);geometryCache.set(key,g)
 }
 const mesh=new T.Mesh(geometryCache.get(key),new T.MeshStandardMaterial({vertexColors:true,roughness:look.sheen?.59:.94,bumpMap:grainTexture(),bumpScale:profile.fur==='long'?.0006:.0003}))
 mesh.name='continuous-sculpted-fur-body';mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData.shared=true;return mesh
}
function earGeometry(color){
 const [fur,back]=palettes[color],outside=new T.Color(fur),edge=new T.Color('#b39985'),pink=new T.Color('#d6a8a3')
 const pos=[],col=[],idx=[],segments=24,steps=5
 // A smooth, rounded cartilage cup with a recessed pink interior and
 // fur-colored convex back. Both surfaces meet at the rounded rim.
 for(let side=0;side<2;side++)for(let k=0;k<=steps;k++){
  const r=k/steps
  for(let j=0;j<segments;j++){
   const a=j/segments*Math.PI*2,x=Math.cos(a)*r*.76,y=Math.sin(a)*r*.83
   const z=side===0?-.21*Math.sqrt(Math.max(0,1-r*r))+.10*r*r:-.035+.135*r*r
   pos.push(x,y,z)
   const c=side===0?outside.clone():pink.clone().lerp(edge,smoothstep(.63,.84,r)).lerp(outside,smoothstep(.81,.98,r));col.push(c.r,c.g,c.b)
  }
 }
 const stride=(steps+1)*segments
 for(let s=0;s<2;s++)for(let k=0;k<steps;k++)for(let j=0;j<segments;j++){
  const a=s*stride+k*segments+j,b=s*stride+k*segments+(j+1)%segments,c=a+segments,d=b+segments
  if(s===0)idx.push(a,c,b,b,c,d);else idx.push(a,b,c,b,d,c)
 }
 for(let j=0;j<segments;j++){
  const a=steps*segments+j,b=steps*segments+(j+1)%segments;idx.push(a,b,a+stride,b,b+stride,a+stride)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals()
 return g
}
// Convex silhouette in the Y/Z plane provides exact floor contact while
// tilting. Cached support vertices avoid airborne AABB corners when rearing.
function footHull(p){
 const points=[];for(let i=0;i<p.count;i++)points.push([p.getZ(i),p.getY(i)])
 points.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const half=pts=>{const hull=[];for(const v of pts){while(hull.length>1){const a=hull.at(-2),b=hull.at(-1);if((b[0]-a[0])*(v[1]-a[1])-(b[1]-a[1])*(v[0]-a[0])>0)break;hull.pop()}hull.push(v)}return hull};const low=half(points),hi=half(points.slice().reverse());return low.slice(0,-1).concat(hi.slice(0,-1))
}
// Sample the actual welded facial skin. Ribbons are rendered as real
// curved mesh surfaces with a tiny, constant outward offset; never billboards.
function facialSurface(body,p,dir){
 const ray=new T.Raycaster(p.clone().addScaledVector(dir,6),dir.clone().negate())
 return ray.intersectObject(body,false)[0]?.point.clone()||null
}
function surfaceRibbon(body,anchor,dir,right,up,curve,width,ink,name,key){
 let cached=faceRibbonCache.get(key)
 if(!cached){
  const pos=[],uv=[],idx=[],samples=[],count=18
  for(let k=0;k<=count;k++){
   const t=k/count,c=curve(t),a=curve(Math.max(0,t-.001)),b=curve(Math.min(1,t+.001)),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1
   for(const side of [-1,1]){
    const u=c[0]+side*(-dy/l)*width*.5,v=c[1]+side*(dx/l)*width*.5,probe=anchor.clone().addScaledVector(right,u).addScaledVector(up,v),hit=facialSurface(body,probe,dir)
    const point=(hit||anchor).clone().addScaledVector(dir,.019)
    pos.push(...point.toArray());samples.push(hit?.toArray()||null);uv.push(t,(side+1)/2)
   }
   if(k<count){const j=k*2;idx.push(j,j+1,j+2,j+1,j+3,j+2)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();cached={geometry:g,samples};faceRibbonCache.set(key,cached)
 }
 const mesh=new T.Mesh(cached.geometry,new T.MeshStandardMaterial({color:ink,roughness:.83,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 mesh.name=name;mesh.userData.hamsterAnatomy=true;mesh.userData.sharedGeometry=true;mesh.userData.skinSamples=cached.samples;return mesh
}
function rollSupport(root,body){
 root.updateMatrixWorld(true);const inverse=root.matrixWorld.clone().invert(),pts=[]
 for(const o of [body,...root.children.filter(x=>x.name==='soft-triangular-nose')]){
  const q=inverse.clone().multiply(o.matrixWorld),p=o.geometry.attributes.position,v=new T.Vector3()
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(q);pts.push([v.x,v.y])}
 }
 pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const half=a=>{let h=[];for(const v of a){while(h.length>1){const p=h.at(-2),q=h.at(-1);if((q[0]-p[0])*(v[1]-p[1])-(q[1]-p[1])*(v[0]-p[0])>0)break;h.pop()}h.push(v)}return h}
 return half(pts).slice(0,-1).concat(half(pts.slice().reverse()).slice(0,-1))
}
function anatomy(style,color,pose,profile=appearanceOf({color})){
 const spec=sculptSpec(style,pose),root=new T.Group(),body=coloredBody(spec,color,profile);root.userData.appearance=profile;root.add(body);root.updateMatrixWorld(true)
 const frame=spec.headFrame,HF=frame?new T.Vector3(...frame.forward):null,HR=frame?new T.Vector3(...frame.right):null,HU=frame?new T.Vector3(...frame.up):null
 const localOrientation=(dir)=>{if(!frame)return new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),dir);const right=HU.clone().cross(dir).normalize(),up=dir.clone().cross(right).normalize();return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,dir))}
 const eyeMat=new T.MeshStandardMaterial({color:'#180f12',roughness:.17,metalness:.02}),noseMat=mat('#d59a98',.62),fur=mat(palettes[color][0])
 const ell=(name,p,r,m)=>{const o=new T.Mesh(new T.SphereGeometry(1,16,12),m);o.name=name;o.position.set(...p);o.scale.set(...r);o.castShadow=true;o.receiveShadow=true;root.add(o);return o}
 for(let j=0;j<2;j++){
  const side=j?1:-1,e=new T.Mesh(earGeometry(color),new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide}))
  e.name='sculpted-ear';e.position.set(...spec.ears[j]);if(frame){e.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(HR,HU,HF));e.rotateX(-.10);e.rotateY(side*.24);e.rotateZ(-side*.30)}else e.rotation.set(-.10,side*.24,-side*.30);e.scale.setScalar(breedSpec(profile.breed).ear);e.userData.earRest={position:e.position.toArray(),rotation:[e.rotation.x,e.rotation.y,e.rotation.z],scale:e.scale.x};e.castShadow=true;root.add(e)
  const p=spec.eyes[j],r=(style==='B'?.40:.365)*(breedSpec(profile.breed).eye||1),dir=frame?HF.clone().addScaledVector(HR,side*.68).addScaledVector(HU,.025).normalize():new T.Vector3(side*.65,.02,1).normalize()
  const anchor=facialSurface(body,new T.Vector3(...p),dir)||new T.Vector3(...p)
  const center=anchor.clone().addScaledVector(dir,-.055)
  const o=ell('glossy-eye',center.toArray(),[r,r*1.03,r*.65],eyeMat);o.quaternion.copy(localOrientation(dir))
  o.userData.eyeSurface=anchor.toArray();o.userData.eyeDirection=dir.toArray();o.userData.eyeRadius=r
  const right=new T.Vector3(1,0,0).applyQuaternion(o.quaternion),up=new T.Vector3(0,1,0).applyQuaternion(o.quaternion)
  const cross=new T.Group();cross.name='farewell-eye-cross';cross.visible=false;cross.userData.eyeSurface=anchor.toArray();cross.userData.eyeDirection=dir.toArray()
  for(const sign of [-1,1])cross.add(surfaceRibbon(body,anchor,dir,right,up,t=>[(t-.5)*.63,sign*(t-.5)*.63],.109,'#5b493d','surface-fitted-eye-x-stroke',pose+':'+j+':x:'+sign))
  body.add(cross)
  const lid=surfaceRibbon(body,anchor,dir,right,up,t=>[(t-.5)*.69,-.075+.12*Math.sin(t*Math.PI)],.050,'#5b493f','sleep-eyelid',pose+':'+j+':lid')
  lid.visible=false;body.add(lid)
  const shineCenter=center.clone().addScaledVector(dir,.205).add(new T.Vector3(-.075,.092,0))
  ell('eye-catchlight',shineCenter.toArray(),[.061,.061,.027],mat('#fff9ed',.28))
 }
 // Project the nose onto the same real facial surface. The bubble's
 // contact point is the actual nose tip and remains fixed under breathing.
 const noseDir=frame?HF.clone():new T.Vector3(0,-.035,1).normalize(),ns=facialSurface(body,new T.Vector3(...spec.nose),noseDir)||new T.Vector3(...spec.nose)
 const nosePos=ns.clone().addScaledVector(noseDir,.075),[nx,ny,nz]=nosePos.toArray(),nose=new T.Mesh(new T.SphereGeometry(1,16,12),noseMat)
 const np=nose.geometry.attributes.position
 for(let i=0;i<np.count;i++){const y=np.getY(i);np.setX(i,np.getX(i)*(.76+.24*y));np.setY(i,y)}
 nose.geometry.computeVertexNormals();nose.position.copy(nosePos);nose.scale.set(.29,.22,.16);nose.quaternion.copy(localOrientation(noseDir));nose.name='soft-triangular-nose';root.add(nose)
 const tip=nosePos.clone().addScaledVector(noseDir,.157)
 const sleepingBubble=new T.Group();sleepingBubble.name='sleep-nose-bubble';sleepingBubble.position.copy(tip);sleepingBubble.quaternion.copy(nose.quaternion);sleepingBubble.visible=false;sleepingBubble.userData.noseTip=tip.toArray()
 const bubble=new T.Mesh(new T.SphereGeometry(1,22,16),new T.MeshPhysicalMaterial({color:'#c8e6e5',transparent:true,opacity:.60,roughness:.12,metalness:0,clearcoat:1,depthWrite:false}))
 bubble.position.set(0,.08,.59);bubble.scale.set(.60,.62,.60);sleepingBubble.add(bubble)
 const gleam=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshBasicMaterial({color:'#fffdfa',transparent:true,opacity:.72,depthWrite:false}))
 gleam.position.set(-.20,.32,1.07);gleam.scale.set(.115,.145,.035);sleepingBubble.add(gleam);body.add(sleepingBubble)
 // Short, nose-anchored burst. Each droplet is transparent and disappears
 // with a thin ripple within one third of a second. No detached persistent
 // particles and no audio when an effect preference is not present.
 const pop=new T.Group();pop.name='sleep-nose-pop';pop.position.copy(tip);pop.quaternion.copy(nose.quaternion);pop.visible=false;pop.userData.noseTip=tip.toArray()
 for(let k=0;k<8;k++){const d=new T.Mesh(new T.SphereGeometry(1,10,8),new T.MeshStandardMaterial({color:'#b9dfdf',transparent:true,opacity:.75,depthWrite:false,roughness:.22}));d.name='sleep-pop-drop';d.userData.angle=k*Math.PI/4;d.scale.setScalar(.10);pop.add(d)}
 const ripple=new T.Mesh(new T.RingGeometry(.80,1,32),new T.MeshBasicMaterial({color:'#d8eeee',transparent:true,opacity:.67,depthWrite:false,side:T.DoubleSide}));ripple.name='sleep-pop-ripple';ripple.position.z=.29;pop.add(ripple);body.add(pop)
 // The short philtrum and mouth corners remain understated.
 const lineGroups=new Map()
 const line=(points,r,c)=>{const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));if(!lineGroups.has(c))lineGroups.set(c,[]);lineGroups.get(c).push(new T.TubeGeometry(path,6,r,4,false))}
 if(frame){
  const loc=(r,u,f)=>{const v=nosePos.clone().addScaledVector(HR,r).addScaledVector(HU,u).addScaledVector(HF,f);v.y=Math.max(.12,v.y);return v.toArray()}
  for(const side of [-1,1]){
   line([loc(0,-.16,.012),loc(side*.19,-.24,-.04),loc(side*.36,-.20,-.10)],.022,'#9f7773')
   for(let k=0;k<4;k++)line([loc(side*.40,(k-1.5)*.10-.13,-.18),loc(side*1.05,(k-1.5)*.19-.11,-.04),loc(side*(1.63+k*.08),(k-1.5)*.30-.07,-.12-k*.06)],.017,color==='gray'?'#d7c8b9':'#c9b6a2')
  }
 }else for(const s of [-1,1]){
  line([[nx,ny-.16,nz+.012],[nx+s*.22,ny-.27,nz-.02],[nx+s*.42,ny-.21,nz-.12]],.022,'#9f7773')
  const [x,y,z]=spec.whiskers
  for(let k=0;k<5;k++)line([[nx+s*x,y+(k-2)*.12,z],[nx+s*(x+.85),y+(k-2)*.26+.10,z+.23],[nx+s*(x+1.7+k*.08),y+(k-2)*.40+.18,z+.30-.09*k]],.017,color==='gray'?'#d7c8b9':'#c9b6a2')
 }
 // Small sculpted toe score lines on the real, continuous paws.
 const paws=spec.shapes.filter(l=>l.kind==='pink')
 for(const l of paws){const [x,y,z]=l.p,[rx,ry,rz]=l.r
  if(frame){if(y<.7)continue;const dir=new T.Vector3(1,0,0)
   for(const d of [-.23,.03,.27]){const points=[];for(let k=0;k<4;k++){const target=new T.Vector3(x+rx,y+ry*(.42-k*.22),z+rz*d),hit=facialSurface(body,target,dir);if(hit&&Math.abs(hit.x-x)<rx*1.4&&Math.abs(hit.z-z)<rz)points.push(hit.addScaledVector(dir,.017).toArray())}if(points.length>=2)line(points,.014,'#bc837f')}
  }else for(let v of [-.19,.04,.26])line([[x+rx*v,y+ry*.85,z+rz*.24],[x+rx*v,y+ry*.70,z+rz*.67]],.012,'#c48e8a')
 }
 for(const [color,lines] of lineGroups){const merged=mergeGeometries(lines);const o=new T.Mesh(merged,mat(color));o.name='fine-anatomy-lines';root.add(o);for(const g of lines)g.dispose()}
 const decorative=[...body.children].filter(o=>['farewell-eye-cross','sleep-nose-bubble','sleep-eyelid','sleep-nose-pop'].includes(o.name));body.remove(...decorative)
 const bounds=new T.Box3().setFromObject(root);body.add(...decorative);root.userData.bounds=[bounds.min.toArray(),bounds.max.toArray()]
 const sk=pose+':'+profile.breed+':'+profile.fur;if(!supportCache.has(sk))supportCache.set(sk,{foot:footHull(body.geometry.attributes.position),roll:rollSupport(root,body)});const support=supportCache.get(sk);root.userData.support=support.foot;root.userData.rollSupport=support.roll
 return root
}

const S=.009 // sub-8 cm quadruped; conservative .047 m navigation radius
export function hamsterSculpt(color,id='hamster-'+color,ageScale=1,options={}){
 const profile=appearanceOf({color,...options});color=profile.color;const shape=breedSpec(profile.breed);const pet=new T.Group();pet.name=id;pet.userData.coat=color;pet.userData.appearance=profile;pet.userData.ageScale=ageScale;pet.scale.setScalar(ageScale)
 for(const pose of ['quad','upright','sleep']){
  const model=anatomy('A',color,pose==='sleep'?'quad':pose,profile);if(pose==='sleep')prepareSleepRig(model,appearanceKey(profile),profile.breed+':'+profile.fur);model.name='hamster-pose-'+pose;model.scale.set(S*shape.width,S,S*shape.length);model.visible=pose==='quad'
  const [lo,hi]=model.userData.bounds;model.position.set(0,-lo[1]*S,-(lo[2]+hi[2])*S*.5*shape.length)
  // Fixed-size virtual sunflower seed held close to the forepaws only while eating.
  if(pose==='upright'){
   const seed=new T.Mesh(new T.SphereGeometry(1,12,8),mat('#b98c59'));seed.name='hamster-seed';seed.position.set(0,3.68,2.18);seed.scale.set(.23,.36,.18);seed.visible=false;model.add(seed)
  }
  model.traverse(o=>{if(o.isMesh){o.userData.shared=true;o.userData.hamsterAnatomy=true}});pet.add(model)
 }
 pet.userData.rear=0;pet.userData.squash=1;pet.userData.curl=0;pet.userData.sleepWas=false;pet.userData.popAge=1;return pet
}
export function hamsterPortraitModel(profile){const a=appearanceOf(profile),shape=breedSpec(a.breed),g=anatomy('A',a.color,'quad',a);g.scale.set(shape.width,1,shape.length);return g}
const poseBox=new T.Box3(),rotation=new T.Matrix4(),orientation=new T.Euler()
export function animateHamsterSculpt(pet,s,dt){
 const t=s.clock,perform=s.phase==='perform'&&!s.wheelPhase
 const eating=perform&&s.behavior==='eat',drinking=perform&&s.behavior==='drink',resting=!s.walking&&['rest','sleep','nesting'].includes(s.behavior)
 const curious=perform&&(['explore','play','terrace','bridge','curious','alert','courtship','dispute'].includes(s.behavior))&&Math.sin(t*2.0+(s.color==='gold'?0:s.color==='white'?1.7:3.4))>.47
 const sleeping=s.behavior==='sleep'&&s.phase==='perform'&&!s.walking&&!s.tube&&!s.wheelPhase
 const gait=pet.userData.gait=clamp((pet.userData.gait||0)+(s.walking?dt*6:-dt*5),0,1);if(s.walking)pet.userData.gaitPhase=s.stride*2
 const ready=sleeping&&gait<.035
 const curl=pet.userData.curl=s.tube||s.wheelPhase?0:clamp((pet.userData.curl||0)+clamp((ready?1:0)-(pet.userData.curl||0),-dt*1.65,dt*.76),0,1)
 const fullyAsleep=sleeping&&curl>.985
 if(pet.userData.sleepWas&&!sleeping)pet.userData.popAge=0
 if(!sleeping)pet.userData.popAge=Math.min(1,(pet.userData.popAge??1)+Math.max(0,dt))
 pet.userData.sleepWas=fullyAsleep

 const desired=(!s.tube&&!sleeping&&curl<.0001&&(eating||curious))?1:0,old=s.tube?0:pet.userData.rear||0
 const rear=pet.userData.rear=clamp(old+clamp(desired-old,-dt*2.8,dt*2.8),0,1)
 const curled=curl>.0001,upright=!curled&&rear>=.5,pose=curled?'sleep':upright?'upright':'quad',model=pet.getObjectByName('hamster-pose-'+pose)
 for(const o of pet.children)if(o.name.startsWith('hamster-pose-')){o.visible=o===model;if(o!==model){const b=o.getObjectByName('sleep-nose-bubble'),p=o.getObjectByName('sleep-nose-pop');if(b)b.visible=false;if(p)p.visible=false}}
 // Tuck the legs and head into a genuinely different continuous curled
 // sculpt; a short silhouette blend makes the transition gentle.
 let tilt=curled?0:upright?.63*(1-rear)*2:-.63*rear*2
 if(drinking)tilt+=.16+.025*Math.sin(t*12)
 if(eating&&upright)tilt+=.035*Math.sin(t*12)
 if(perform&&s.behavior==='sandpit'&&!s.walking&&!curled)tilt+=.065+.045*Math.sin(t*11)
 const squish=curled?1:resting&&!sleeping?.90:1,oldScale=pet.userData.squash||1
 const h=pet.userData.squash=oldScale+clamp(squish-oldScale,-dt*1.8,dt*1.8)
 const breath=1+(sleeping?.018:.012)*Math.sin(t*(sleeping?2.1:4.2))
 const zBlend=1
 const shape=breedSpec(pet.userData.appearance?.breed);model.scale.set(S*breath*shape.width,S*h/breath,S*zBlend*shape.length)
 model.rotation.set(tilt,0,0)
 const [lo,hi]=model.userData.bounds;poseBox.min.fromArray(lo);poseBox.max.fromArray(hi)
 // Maintain a floor contact point through rearing, breathing and drinking;
 // rotate a cached local bound instead of traversing all vertices each tick.
 rotation.makeRotationFromEuler(orientation.set(tilt,0,0));rotation.scale(model.scale);poseBox.applyMatrix4(rotation)
 const c=Math.cos(tilt),sn=Math.sin(tilt),lowest=Math.min(...model.userData.support.map(([z,y])=>y*model.scale.y*c-z*model.scale.z*sn));model.position.set(0,-lowest,-(poseBox.min.z+poseBox.max.z)*.5);if(curled)applySleepRig(model,curl)
 const body=model.getObjectByName('continuous-sculpted-fur-body')
 if(body?.morphTargetInfluences){
  if(!curled&&!upright){const phase=perform&&s.behavior==='sandpit'&&!s.walking?.32*Math.sin(t*11):Math.sin(pet.userData.gaitPhase||0)*gait;body.morphTargetInfluences[0]=Math.max(0,phase);body.morphTargetInfluences[1]=Math.max(0,-phase)}
  else if(curled){}
  else body.morphTargetInfluences[0]=eating?.45+.45*Math.sin(t*11):0
 }
 const seed=model.getObjectByName('hamster-seed');if(seed){seed.visible=eating&&rear>.86;seed.position.y=3.68+.10*Math.sin(t*11)}
 model.traverse(child=>{if(child.name==='farewell-eye-cross')child.visible=false;else if(child.name==='sleep-eyelid')child.visible=curled&&curl>.42})
 const bubble=model.getObjectByName('sleep-nose-bubble');if(bubble){bubble.visible=fullyAsleep;const pulse=.57+.76*(.5+.5*Math.sin(t*2.1+(s.color==='gray'?.8:1.7)));bubble.scale.setScalar(pulse)}
 const pop=model.getObjectByName('sleep-nose-pop');if(pop){let age=pet.userData.popAge??1;pop.visible=!sleeping&&age<.36;const q=clamp(age/.36,0,1),ease=1-(1-q)**2
  for(const d of pop.children){if(d.name==='sleep-pop-drop'){let a=d.userData.angle,r=.35+.86*ease;d.position.set(Math.cos(a)*r,Math.sin(a)*r+.10,.34+.26*ease);d.scale.setScalar((.055+.055*(1-q))*(1-.55*q));d.material.opacity=.72*(1-q)}else{d.scale.setScalar(.30+.86*ease);d.material.opacity=.52*(1-q)}}
 }
 const closed=curled&&curl>.42,expression=hamsterExpression(pet.name,t,{resting:resting&&!sleeping,curious,eating}),blink=closed?0:expression.blink
 if(!curled){const ears=model.children.filter(o=>o.name==='sculpted-ear');for(let i=0;i<ears.length;i++){const e=ears[i],base=e.userData.earRest;e.rotation.set(base.rotation[0]+expression.earTilt,base.rotation[1]+(i?expression.rightEar:expression.leftEar),base.rotation[2]+(i?-expression.rightEar:expression.leftEar)*.5)}}
 for(const e of model.children.filter(o=>o.name==='glossy-eye')){e.visible=!closed;e.scale.y=(e.userData.eyeRadius||.365)*1.03*(curled?1:blink)}
 for(const e of model.children.filter(o=>o.name==='eye-catchlight'))e.visible=!closed&&blink>.4
 pet.scale.setScalar(s.scale||pet.userData.ageScale||1)
 pet.position.set(s.x,s.y+(s.tube?0:Math.max(0,s.bob)),s.z)
 if(s.tube||s.terrain){const f=s.tube||s.terrain,m=new T.Matrix4().makeBasis(new T.Vector3(...f.right),new T.Vector3(...f.up),new T.Vector3(...f.tangent));pet.quaternion.setFromRotationMatrix(m)}else pet.rotation.set(0,s.heading,0)
 // Read-only renderer QA checks the active pose, coat and walking keyframe.
 pet.userData.motion={behavior:s.behavior,phase:s.phase,walking:s.walking,wheelPhase:s.wheelPhase,tubePhase:s.tubePhase,tubeSegment:s.tube?.segment,tubeProgress:s.tube?.progress,hidePhase:s.hidePhase,terraceTier:s.terrain?.tier,role:s.role,scale:s.scale||1,rear,clock:t,pose,curl,sleepPop:!!(pop?.visible)}
 return pet.userData.motion
}
export const HAMSTER_SCULPT_SCALE=S

// Shared by the real farewell animation and its visual regression.
export function setHamsterFarewellFace(pet){
 pet.traverse(o=>{if(o.name==='farewell-eye-cross')o.visible=true;else if(['glossy-eye','eye-catchlight','sleep-nose-bubble','sleep-nose-pop','sleep-eyelid','hamster-seed'].includes(o.name))o.visible=false})
}

// Roll the actual quadruped onto its back without pushing it below the
// bedding. The original model has real paws, so the four feet point up.
export function poseHamsterFarewell(pet,{heading=0,roll=Math.PI,floorY=0,scale=pet.scale.x||1}={}){
 const quad=pet.getObjectByName('hamster-pose-quad'),[lo,hi]=quad.userData.bounds
 for(const o of pet.children)if(o.name.startsWith('hamster-pose-'))o.visible=o===quad
 const shape=breedSpec(pet.userData.appearance?.breed);quad.rotation.set(0,0,0);quad.scale.set(S*shape.width,S,S*shape.length);quad.position.set(0,-lo[1]*S,-(lo[2]+hi[2])*S*.5*shape.length);quad.updateMatrix()
 pet.scale.setScalar(scale);pet.rotation.set(0,heading,roll,'YXZ');const m=new T.Matrix4().compose(new T.Vector3(),pet.quaternion,pet.scale).multiply(quad.matrix)
 const skin=quad.getObjectByName('continuous-sculpted-fur-body');if(skin?.morphTargetInfluences)skin.morphTargetInfluences.fill(0)
 const e=m.elements;let lowest=Math.min(...quad.userData.rollSupport.map(([x,y])=>e[1]*x+e[5]*y+e[13]))
 // The ears are flexible cartilage, not hard stilts. As the back rolls
 // onto the bedding, fold the real ear meshes flat against the head.
 const folded=Math.sin(roll*.5)**2,v=new T.Vector3()
 for(const ear of quad.children.filter(o=>o.name==='sculpted-ear')){const base=ear.userData.earRest;ear.position.fromArray(base.position);ear.position.y-=.58*folded;ear.position.z-=.14*folded;ear.rotation.set(base.rotation[0]+1.18*folded,base.rotation[1],base.rotation[2]);const k=base.scale||1;ear.scale.set(k,k*(1-.24*folded),k);ear.updateMatrix();let q=m.clone().multiply(ear.matrix),p=ear.geometry.attributes.position
  for(let k=0;k<p.count;k++){v.fromBufferAttribute(p,k).applyMatrix4(q);lowest=Math.min(lowest,v.y)}
 }
 pet.position.y=floorY-lowest
 setHamsterFarewellFace(pet);return lowest
}
