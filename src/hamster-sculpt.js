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
function coloredBody(spec,color){
 const key=spec.pose+color
 if(!geometryCache.has(key)){
  const g=skinGeometry(spec.pose).clone();g.setAttribute('color',new T.BufferAttribute(decode(sculptData[spec.pose].colors[color],Uint8Array),3,true));geometryCache.set(key,g)
 }
 const mesh=new T.Mesh(geometryCache.get(key),new T.MeshStandardMaterial({vertexColors:true,roughness:.94,bumpMap:grainTexture(),bumpScale:.0003}))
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
 mesh.name=name;mesh.userData.hamsterAnatomy=true;mesh.userData.skinSamples=cached.samples;return mesh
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
function anatomy(style,color,pose){
 const spec=sculptSpec(style,pose),root=new T.Group(),body=coloredBody(spec,color);root.add(body);root.updateMatrixWorld(true)
 const frame=spec.headFrame,HF=frame?new T.Vector3(...frame.forward):null,HR=frame?new T.Vector3(...frame.right):null,HU=frame?new T.Vector3(...frame.up):null
 const localOrientation=(dir)=>{if(!frame)return new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),dir);const right=HU.clone().cross(dir).normalize(),up=dir.clone().cross(right).normalize();return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,dir))}
 const eyeMat=new T.MeshStandardMaterial({color:'#180f12',roughness:.17,metalness:.02}),noseMat=mat('#d59a98',.62),fur=mat(palettes[color][0])
 const ell=(name,p,r,m)=>{const o=new T.Mesh(new T.SphereGeometry(1,16,12),m);o.name=name;o.position.set(...p);o.scale.set(...r);o.castShadow=true;o.receiveShadow=true;root.add(o);return o}
 for(let j=0;j<2;j++){
  const side=j?1:-1,e=new T.Mesh(earGeometry(color),new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide}))
  e.name='sculpted-ear';e.position.set(...spec.ears[j]);if(frame){e.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(HR,HU,HF));e.rotateX(-.10);e.rotateY(side*.24);e.rotateZ(-side*.30)}else e.rotation.set(-.10,side*.24,-side*.30);e.userData.earRest={position:e.position.toArray(),rotation:[e.rotation.x,e.rotation.y,e.rotation.z]};e.castShadow=true;root.add(e)
  const p=spec.eyes[j],r=style==='B'?.40:.365,dir=frame?HF.clone().addScaledVector(HR,side*.68).addScaledVector(HU,.025).normalize():new T.Vector3(side*.65,.02,1).normalize()
  const anchor=facialSurface(body,new T.Vector3(...p),dir)||new T.Vector3(...p)
  const center=anchor.clone().addScaledVector(dir,-.055)
  const o=ell('glossy-eye',center.toArray(),[r,r*1.03,r*.65],eyeMat);o.quaternion.copy(localOrientation(dir))
  o.userData.eyeSurface=anchor.toArray();o.userData.eyeDirection=dir.toArray()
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
 if(!supportCache.has(pose))supportCache.set(pose,{foot:footHull(body.geometry.attributes.position),roll:rollSupport(root,body)});const support=supportCache.get(pose);root.userData.support=support.foot;root.userData.rollSupport=support.roll
 return root
}

const S=.009 // sub-8 cm quadruped; conservative .047 m navigation radius
export function hamsterSculpt(color,id='hamster-'+color,ageScale=1){
 const pet=new T.Group();pet.name=id;pet.userData.coat=color;pet.userData.ageScale=ageScale;pet.scale.setScalar(ageScale)
 for(const pose of ['quad','upright','sleep']){
  const model=anatomy('A',color,pose==='sleep'?'quad':pose);if(pose==='sleep')prepareSleepRig(model,color);model.name='hamster-pose-'+pose;model.scale.setScalar(S);model.visible=pose==='quad'
  const [lo,hi]=model.userData.bounds;model.position.set(0,-lo[1]*S,-(lo[2]+hi[2])*S*.5)
  // Fixed-size virtual sunflower seed held close to the forepaws only while eating.
  if(pose==='upright'){
   const seed=new T.Mesh(new T.SphereGeometry(1,12,8),mat('#b98c59'));seed.name='hamster-seed';seed.position.set(0,3.68,2.18);seed.scale.set(.23,.36,.18);seed.visible=false;model.add(seed)
  }
  model.traverse(o=>{if(o.isMesh){o.userData.shared=true;o.userData.hamsterAnatomy=true}});pet.add(model)
 }
 pet.userData.rear=0;pet.userData.squash=1;pet.userData.curl=0;pet.userData.sleepWas=false;pet.userData.popAge=1;return pet
}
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
 model.scale.set(S*breath,S*h/breath,S*zBlend)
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
 for(const e of model.children.filter(o=>o.name==='glossy-eye')){e.visible=!closed;e.scale.y=.365*1.03*(curled?1:blink)}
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
 quad.rotation.set(0,0,0);quad.scale.setScalar(S);quad.position.set(0,-lo[1]*S,-(lo[2]+hi[2])*S*.5);quad.updateMatrix()
 pet.scale.setScalar(scale);pet.rotation.set(0,heading,roll,'YXZ');const m=new T.Matrix4().compose(new T.Vector3(),pet.quaternion,pet.scale).multiply(quad.matrix)
 const skin=quad.getObjectByName('continuous-sculpted-fur-body');if(skin?.morphTargetInfluences)skin.morphTargetInfluences.fill(0)
 const e=m.elements;let lowest=Math.min(...quad.userData.rollSupport.map(([x,y])=>e[1]*x+e[5]*y+e[13]))
 // The ears are flexible cartilage, not hard stilts. As the back rolls
 // onto the bedding, fold the real ear meshes flat against the head.
 const folded=Math.sin(roll*.5)**2,v=new T.Vector3()
 for(const ear of quad.children.filter(o=>o.name==='sculpted-ear')){const base=ear.userData.earRest;ear.position.fromArray(base.position);ear.position.y-=.58*folded;ear.position.z-=.14*folded;ear.rotation.set(base.rotation[0]+1.18*folded,base.rotation[1],base.rotation[2]);ear.scale.set(1,1-.24*folded,1);ear.updateMatrix();let q=m.clone().multiply(ear.matrix),p=ear.geometry.attributes.position
  for(let k=0;k<p.count;k++){v.fromBufferAttribute(p,k).applyMatrix4(q);lowest=Math.min(lowest,v.y)}
 }
 pet.position.y=floorY-lowest
 setHamsterFarewellFace(pet);return lowest
}
