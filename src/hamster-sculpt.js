import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {palettes,smoothstep,sculptSpec} from './hamster-sculpt-spec.js'
import {sculptData} from './hamster-sculpt-data.js'
const mat=(c,roughness=.87)=>new T.MeshStandardMaterial({color:c,roughness})
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const decode=(s,Type)=>{const chars=atob(s),bytes=Uint8Array.from(chars,c=>c.charCodeAt(0));return new Type(bytes.buffer)}
const geoCache=new Map(),geometryCache=new Map()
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
 const poseTargets=pose==='quad'?['stride-a','stride-b']:['nibble']
 for(const key of poseTargets){
  const values=p.slice()
  for(let i=0;i<p.length;i+=3){const [x,y,z]=p.subarray(i,i+3)
   if(pose==='quad'){
    const weight=(1-smoothstep(.30,1.46,y))*smoothstep(.28,1.3,Math.abs(z))*smoothstep(.40,.94,Math.abs(x))
    const phase=Math.sign(x*z)*(key==='stride-a'?1:-1)
    values[i+1]+=weight*(phase>0?.31:.05);values[i+2]+=weight*phase*.47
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
function anatomy(style,color,pose){
 const spec=sculptSpec(style,pose),root=new T.Group(),body=coloredBody(spec,color);root.add(body);root.updateMatrixWorld(true)
 const eyeMat=new T.MeshStandardMaterial({color:'#180f12',roughness:.17,metalness:.02}),noseMat=mat('#d59a98',.62),fur=mat(palettes[color][0])
 const ell=(name,p,r,m)=>{const o=new T.Mesh(new T.SphereGeometry(1,16,12),m);o.name=name;o.position.set(...p);o.scale.set(...r);o.castShadow=true;o.receiveShadow=true;root.add(o);return o}
 for(let j=0;j<2;j++){
  const side=j?1:-1,e=new T.Mesh(earGeometry(color),new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide}))
  e.name='sculpted-ear';e.position.set(...spec.ears[j]);e.rotation.set(-.10,side*.24,-side*.30);e.castShadow=true;root.add(e)
  const p=spec.eyes[j],r=style==='B'?.40:.365,dir=new T.Vector3(side*.65,.02,1).normalize(),ray=new T.Raycaster(new T.Vector3(...p).addScaledVector(dir,6),dir.clone().negate())
  const hit=ray.intersectObject(body,false)[0],center=(hit?.point||new T.Vector3(...p)).clone().addScaledVector(dir,-.055)
  const o=ell('glossy-eye',center.toArray(),[r,r*1.03,r*.65],eyeMat);o.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),dir)
  const shineCenter=center.clone().addScaledVector(dir,.205).add(new T.Vector3(-.075,.092,0))
  ell('eye-catchlight',shineCenter.toArray(),[.061,.061,.027],mat('#fff9ed',.28))
 }
 const [nx,ny,nz]=spec.nose,nose=new T.Mesh(new T.SphereGeometry(1,16,12),noseMat)
 const np=nose.geometry.attributes.position
 for(let i=0;i<np.count;i++){const y=np.getY(i);np.setX(i,np.getX(i)*(.76+.24*y));np.setY(i,y)}
 nose.geometry.computeVertexNormals();nose.position.set(nx,ny,nz);nose.scale.set(.29,.22,.16);nose.name='soft-triangular-nose';root.add(nose)
 // The short philtrum and mouth corners remain understated.
 const lineGroups=new Map()
 const line=(points,r,c)=>{const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));if(!lineGroups.has(c))lineGroups.set(c,[]);lineGroups.get(c).push(new T.TubeGeometry(path,6,r,4,false))}
 for(const s of [-1,1]){
  line([[0,ny-.16,nz+.012],[s*.22,ny-.27,nz-.02],[s*.42,ny-.21,nz-.12]],.022,'#9f7773')
  const [x,y,z]=spec.whiskers
  for(let k=0;k<5;k++)line([[s*x,y+(k-2)*.12,z],[s*(x+.85),y+(k-2)*.26+.10,z+.23],[s*(x+1.7+k*.08),y+(k-2)*.40+.18,z+.30-.09*k]],.017,color==='gray'?'#d7c8b9':'#c9b6a2')
 }
 // Small sculpted toe score lines on the real, continuous paws.
 const paws=spec.shapes.filter(l=>l.kind==='pink')
 for(const l of paws){const [x,y,z]=l.p,[rx,ry,rz]=l.r;for(let v of [-.19,.04,.26])line([[x+rx*v,y+ry*.85,z+rz*.24],[x+rx*v,y+ry*.70,z+rz*.67]],.012,'#c48e8a')}
 for(const [color,lines] of lineGroups){const merged=mergeGeometries(lines);const o=new T.Mesh(merged,mat(color));o.name='fine-anatomy-lines';root.add(o);for(const g of lines)g.dispose()}
 const bounds=new T.Box3().setFromObject(root);root.userData.bounds=[bounds.min.toArray(),bounds.max.toArray()]
 root.userData.support=footHull(body.geometry.attributes.position)
 return root
}

const S=.009 // sub-8 cm quadruped; conservative .047 m navigation radius
export function hamsterSculpt(color,id='hamster-'+color,ageScale=1){
 const pet=new T.Group();pet.name=id;pet.userData.coat=color;pet.userData.ageScale=ageScale;pet.scale.setScalar(ageScale)
 for(const pose of ['quad','upright']){
  const model=anatomy('A',color,pose);model.name='hamster-pose-'+pose;model.scale.setScalar(S);model.visible=pose==='quad'
  const [lo,hi]=model.userData.bounds;model.position.set(0,-lo[1]*S,-(lo[2]+hi[2])*S*.5)
  // Fixed-size virtual sunflower seed held close to the forepaws only while eating.
  if(pose==='upright'){
   const seed=new T.Mesh(new T.SphereGeometry(1,12,8),mat('#b98c59'));seed.name='hamster-seed';seed.position.set(0,3.68,2.18);seed.scale.set(.23,.36,.18);seed.visible=false;model.add(seed)
  }
  model.traverse(o=>{if(o.isMesh){o.userData.shared=true;o.userData.hamsterAnatomy=true}});pet.add(model)
 }
 pet.userData.rear=0;pet.userData.squash=1;return pet
}
const poseBox=new T.Box3(),rotation=new T.Matrix4(),orientation=new T.Euler()
export function animateHamsterSculpt(pet,s,dt){
 const t=s.clock,perform=s.phase==='perform'&&!s.wheelPhase
 const eating=perform&&s.behavior==='eat',drinking=perform&&s.behavior==='drink',resting=!s.walking&&s.behavior==='rest'
 const curious=perform&&(s.behavior==='explore'||s.behavior==='play'||s.behavior==='terrace')&&Math.sin(t*2.0+(s.color==='gold'?0:s.color==='white'?1.7:3.4))>.47
 const desired=(!s.tube&&(eating||curious))?1:0,old=s.tube?0:pet.userData.rear||0
 const rear=pet.userData.rear=clamp(old+clamp(desired-old,-dt*2.8,dt*2.8),0,1)
 // Both endpoints use the approved actual A skins. A brief weight shift and
 // eased torso lift align the two anatomies during the rearing transition.
 const upright=rear>=.5,model=pet.getObjectByName('hamster-pose-'+(upright?'upright':'quad'))
 for(const o of pet.children)if(o.name.startsWith('hamster-pose-'))o.visible=o===model
 let tilt=upright?.63*(1-rear)*2:-.63*rear*2
 if(drinking)tilt+=.16+.025*Math.sin(t*12)
 if(eating&&upright)tilt+=.035*Math.sin(t*12)
 const squish=resting?.81:1,oldScale=pet.userData.squash||1
 const h=pet.userData.squash=oldScale+clamp(squish-oldScale,-dt*1.6,dt*1.6)
 const breath=1+.012*Math.sin(t*4.2)
 model.scale.set(S*breath,S*h/breath,S)
 model.rotation.set(tilt,0,0)
 const [lo,hi]=model.userData.bounds;poseBox.min.fromArray(lo);poseBox.max.fromArray(hi)
 // Maintain a floor contact point through rearing, breathing and drinking;
 // rotate a cached local bound instead of traversing all vertices each tick.
 rotation.makeRotationFromEuler(orientation.set(tilt,0,0));rotation.scale(model.scale);poseBox.applyMatrix4(rotation)
 const c=Math.cos(tilt),sn=Math.sin(tilt),lowest=Math.min(...model.userData.support.map(([z,y])=>y*model.scale.y*c-z*model.scale.z*sn));model.position.set(0,-lowest,-(poseBox.min.z+poseBox.max.z)*.5)
 const body=model.getObjectByName('continuous-sculpted-fur-body')
 if(body?.morphTargetInfluences){
  if(!upright){const gait=s.walking?Math.sin(s.stride*2):0;body.morphTargetInfluences[0]=Math.max(0,gait);body.morphTargetInfluences[1]=Math.max(0,-gait)}
  else body.morphTargetInfluences[0]=eating?.45+.45*Math.sin(t*11):0
 }
 const seed=model.getObjectByName('hamster-seed');if(seed){seed.visible=eating&&rear>.86;seed.position.y=3.68+.10*Math.sin(t*11)}
 const blink=resting?.07:Math.sin(t*1.21+(s.color==='gold'?0:1.8))>.995?.12:1
 for(const e of model.children.filter(o=>o.name==='glossy-eye'))e.scale.y=.365*1.03*blink
 for(const e of model.children.filter(o=>o.name==='eye-catchlight'))e.visible=blink>.4
 pet.scale.setScalar(s.scale||pet.userData.ageScale||1)
 pet.position.set(s.x,s.y+(s.tube?0:Math.max(0,s.bob)),s.z)
 if(s.tube||s.terrain){const f=s.tube||s.terrain,m=new T.Matrix4().makeBasis(new T.Vector3(...f.right),new T.Vector3(...f.up),new T.Vector3(...f.tangent));pet.quaternion.setFromRotationMatrix(m)}else pet.rotation.set(0,s.heading,0)
 // Read-only renderer QA checks the active pose, coat and walking keyframe.
 pet.userData.motion={behavior:s.behavior,phase:s.phase,walking:s.walking,wheelPhase:s.wheelPhase,tubePhase:s.tubePhase,tubeSegment:s.tube?.segment,tubeProgress:s.tube?.progress,hidePhase:s.hidePhase,terraceTier:s.terrain?.tier,role:s.role,scale:s.scale||1,rear,clock:t,pose:upright?'upright':'quad'}
 return pet.userData.motion
}
export const HAMSTER_SCULPT_SCALE=S
