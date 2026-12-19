import {buildAnatomicalLOD,chooseAnatomicalLOD,chooseFarLOD} from './anatomical-lod.js'
import {preparePairSupport} from './hamster-pair-contact.js'
import {ageShape,bindFlanks} from './hamster-age-shape.js'
import {gesture,groomContact,fitFeedingPose} from './hamster-gestures.js'
// Local experimental avatar. No change to persisted care state or navigation.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {attachAnatomicalCoat} from './anatomical-coat.js';
import {makeAnatomicalLongGroom} from './anatomical-long-groom.js';
import {applyAnatomicalProfile,supportsAnatomical} from './anatomical-appearance.js';
import {sleepTraits,sleepBubbleState} from './hamster-sleep-traits.js';
const renderActors=new WeakMap();let template=null,pending=null,loadError=null;const V=()=>new T.Vector3(),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function bodyOf(g){let r;g.traverse(o=>{if(o.isMesh&&o.name.startsWith('New_awake'))r=o});return r}
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
// Lossless byte-lane decoding. Fetch once, share the loaded rig across residents.
async function readAvatar(){
 const result=new Uint8Array(32743432)
 // On first visit the new worker is not controlling this tab yet. Put the
 // verified body streams in the release cache rather than requesting twice.
 let cache
 try{if('serviceWorker' in navigator&&'caches' in window)cache=await caches.open('cozy-model-preview-18.5-detail26-r23')}catch{}
 await Promise.all([0,1,2,3].map(async lane=>{
  const url=new URL('./coat24-'+lane+'.bin',document.baseURI).href
  const cached=await cache?.match(url).catch(()=>null)
  const response=cached||await fetch(url)
  const backup=cache&&!cached&&response.ok?response.clone():null
  if(!response.ok)throw Error('Avatar download '+response.status)
  const bytes=typeof DecompressionStream!=='undefined'&&response.body?
    new Uint8Array(await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()):
    gunzipSync(new Uint8Array(await response.arrayBuffer()))
  if(bytes.length!==result.length/4)throw Error('Incomplete avatar')
  if(backup)cache.put(url,backup).catch(()=>{})
  for(let i=0,v=0;i<bytes.length;i++)result[4*i+lane]=v=(v+bytes[i])&255
 }))
 return result.buffer
}
export function preloadAnatomicalAvatar(){if(pending)return pending;pending=(async()=>{const gltf=await new GLTFLoader().parseAsync(await readAvatar(),'./');const scene=gltf.scene;scene.userData.standingFace4=gltf.asset?.extras?.standingFace4===true;if(!gltf.asset?.extras?.poseFit31)fitFeedingPose(scene);preparePairSupport(scene);const coat=await attachAnatomicalCoat(scene,null,4),body=bodyOf(scene);if(!body||!coat.sharedMorph||body.morphTargetInfluences.length!==64)throw Error('Incomplete local anatomical avatar');
 makeAnatomicalLongGroom(body);
 // Shared conservative bounds include ALL authored morph targets. A 0.35
 // margin exceeds the longest shader-combed strand and undercoat; age only
 // narrows flanks. Use these same bounds for camera and shadow frusta.
 const checked=new Set();scene.traverse(o=>{if(!o.isMesh||checked.has(o.geometry))return;const g=o.geometry;checked.add(g);g.computeBoundingSphere();if(g.boundingSphere&&Number.isFinite(g.boundingSphere.radius)){if(g.morphAttributes.position?.length)g.boundingSphere.radius+=.35;g.userData.cozyCullSafe=true}});
 const g=body.geometry,base=g.attributes.position,targets=g.morphAttributes.position||[],n=base.count,support=new Set(),bounds=new T.Box3().setFromBufferAttribute(base);
 // Cache a small conservative union of support/extreme vertices for every
 // actual authored key. This keeps the cage actor update allocation bounded.
 for(const target of [null,...targets])for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){const best=[];for(let i=0;i<n;i++){const p=axis===0?base.getX(i):axis===1?base.getY(i):base.getZ(i),q=target?(axis===0?target.getX(i):axis===1?target.getY(i):target.getZ(i)):0,v=sign*(target?(g.morphTargetsRelative?p+q:q):p);if(best.length<12||v<best.at(-1)[0]){best.push([v,i]);best.sort((a,b)=>a[0]-b[0]);if(best.length>12)best.pop()}}for(const [,i] of best)support.add(i)}
 // In a roll the lowest point can be a different vertex between two keys.
 // Each vertex height varies linearly. If the two supporting lines cross,
 // include the winner at their intersection and recurse on each side.
 // This costs nothing per vertex during playback.
 const lower=new Float64Array(n),upper=new Float64Array(n)
 function bottom(t){
  let at=0,y=Infinity
  for(let i=0;i<n;i++){
   const h=lower[i]*(1-t)+upper[i]*t
   if(h<y){y=h;at=i}
  }
  support.add(at);return at
 }
 function crossings(a,b){
  if(a===b)return
  const left=lower[b]-lower[a],right=upper[a]-upper[b]
  if(left<=0||right<=0)return
  const k=bottom(left/(left+right))
  if(k!==a&&k!==b){crossings(a,k);crossings(k,b)}
 }
 for(const family of ['Prone sleep C ','Supine sleep D ']){
  for(let i=0;i<n;i++)upper[i]=base.getY(i)
  for(let k=1;k<=8;k++){
   const target=targets[body.morphTargetDictionary[family+(k/8).toFixed(3)]]
   if(!target)continue
   lower.set(upper)
   for(let i=0;i<n;i++)upper[i]=target.getY(i)+(g.morphTargetsRelative?base.getY(i):0)
   crossings(bottom(0),bottom(1))
  }
 }
 let lod=null;try{lod=await buildAnatomicalLOD(body,scene.getObjectByName('Anatomical_long_fur_guides'),scene)}catch(e){console.warn('Optional render LOD unavailable',e)}
 template={lod,supportZ:gltf.asset?.extras?.supportZ,scene,body,coated:coat,indices:[...support],length:bounds.getSize(V()).z,clips:gltf.animations.map(a=>a.name)};return template})().catch(e=>{loadError=String(e);console.error('[local anatomical avatar]',e);return null});return pending}
export function anatomicalStatus(){return {ready:!!template,error:loadError,morphs:template?.body.morphTargetInfluences.length,clips:template?.clips,vertices:template?.body.geometry.attributes.position.count,lod:template?.lod?.stats}}
// Only the selected reference appearance is enabled in this visual trial.
// Other variety/gesture assets remain intact until the model is approved.
export function canUseAnatomical(profile){return !!template&&supportsAnatomical(profile)}
function weights(body,p){const w=body.morphTargetInfluences;w.fill(0);const dict=body.morphTargetDictionary;const family=p.visualSleepPose||p.sleepPose||'curl';const prefixes={curl:'Curled sleep A ',side:'Side sleep B ',prone:'Prone sleep C ',belly:'Supine sleep D ',lean:'Side sleep B '};let sleep=family==='curl'?p.curl||0:family==='belly'?Math.abs(p.roll||0)/(Math.PI*.94):family==='side'||family==='lean'?Math.max(p.proneSettle||0,Math.abs(p.roll||0)/(Math.PI*.40)):p.proneSettle||0;sleep=clamp(sleep);const rear=clamp(p.rear||0),gait=clamp(p.gait||0);
 function apply(prefix,u,amount=1){u=clamp(u)*8;const i=Math.min(7,Math.floor(u)),q=u-i;const i0=i>0?dict[prefix+(i/8).toFixed(3)]:null,i1=dict[prefix+((i+1)/8).toFixed(3)];if(i0!=null)w[i0]=(1-q)*amount;if(i1!=null)w[i1]=q*amount}
 if(p.pairPose>0&&rear>=.625){const t=clamp(rear*8-5);w[4]=1-t;w[63]=t}else if(sleep>.001)apply(prefixes[family]||prefixes.prone,sleep);else if(rear>0)apply('Anatomical motion ',rear);else if(gait>.001){const t=(((p.stride||0)/(2*Math.PI))%1+1)%1*12,i=Math.floor(t),f=t-i;const a=dict['Gait phase '+String(i).padStart(2,'0')],b=dict['Gait phase '+String((i+1)%12).padStart(2,'0')];if(a!=null)w[a]=(1-f)*gait;if(b!=null)w[b]=f*gait}
 return {sleep,family,rear,gait};
}
function centerMesh(mesh){const p=mesh.geometry.attributes.position,v=V(),sum=V(),n=p.count;for(let i=0;i<n;i+=Math.max(1,Math.floor(n/50))){mesh.getVertexPosition(i,v);sum.add(v);};sum.divideScalar(Math.ceil(n/Math.max(1,Math.floor(n/50))));return sum.add(mesh.position)}
export function makeAnatomicalAvatar(pet,rig,worldScale){if(!template)return null;const group=template.scene.clone(true),body=bodyOf(group),root=group.getObjectByName('Single_character_support_root'),nose=group.getObjectByName('Small_pink_triangular_nose'),bubble=group.getObjectByName('Side_sleep_breath_bubble');if(!body||!nose||!bubble||!root)throw Error('Local GLB nodes missing');
 body.userData.supportSamples=template.indices
 group.name='cozy-natural-resident';group.rotation.y=Math.PI;root.position.set(0,0,0);const scale=.105*worldScale/(template.length*.58);group.scale.setScalar(scale);
 const linked=[];group.traverse(o=>{o.layers.mask=pet.layers.mask;if(o.isMesh){o.frustumCulled=o.geometry.userData.cozyCullSafe===true;o.userData.sharedGeometry=true;if(o!==body&&o.morphTargetInfluences?.length===body.morphTargetInfluences.length){o.morphTargetInfluences=body.morphTargetInfluences;linked.push(o)}}});
 const shells=linked.filter(o=>o.name.startsWith('Anatomical_fur_shell'));const guides=linked.filter(o=>o.name==='Anatomical_long_fur_guides');const profile=applyAnatomicalProfile(group,body,shells,pet.userData.appearance,guides);for(const [i,o] of shells.entries())o.visible=i===3;for(const o of guides)o.visible=profile.fur==='long';
 bubble.name='candidate-nose-bubble';bubble.visible=false;
 bubble.material=new T.ShaderMaterial({transparent:true,depthWrite:false,
 vertexShader:`varying vec3 N;void main(){N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 N;void main(){vec3 n=normalize(N); float rim=pow(1.-abs(n.z),1.8);
 float spark=smoothstep(.966,.998,dot(n,normalize(vec3(-.35,.55,.76))));
 float bounce=smoothstep(.92,1.,dot(n,normalize(vec3(.35,-.74,.55))));
 gl_FragColor=vec4(mix(vec3(.91,.83,.76),vec3(1.),spark+bounce*.78),min(1.,.14+.8*rim+.85*spark+.55*bounce));}`});
 const pop=new T.Group();pop.name='candidate-nose-pop';const mat=new T.MeshBasicMaterial({color:'#f1e9d8',transparent:true,opacity:.65,depthWrite:false});for(let i=0;i<6;i++){const d=new T.Mesh(new T.SphereGeometry(.021,8,6),mat);pop.add(d)}root.add(pop);pop.visible=false;
 const lip=group.getObjectByName('Lip_crease_1')||nose;
 const ageLean={value:0}
 for(const o of [body,...shells,...guides])bindFlanks(o,ageLean)
 const lod=template.lod,low=[],partSources=[];
 function addLow(src,geom,tier){if(!geom)return;const o=new T.Mesh(geom,src.material);o.name=(tier===2?'cozy-far-':'cozy-distant-')+src.name;o.position.copy(src.position);o.quaternion.copy(src.quaternion);o.scale.copy(src.scale);o.layers.mask=pet.layers.mask;o.morphTargetInfluences=body.morphTargetInfluences;o.morphTargetDictionary=body.morphTargetDictionary;o.userData.sharedGeometry=true;o.frustumCulled=true;o.visible=false;o.castShadow=src===body;o.receiveShadow=src.receiveShadow;src.parent.add(o);low.push({src,o,tier})}
 if(lod){
  for(const src of [body,shells.at(-1),...guides].filter(Boolean)){
   const hair=guides.includes(src);addLow(src,hair?lod.hair:lod.skin,1);addLow(src,hair?lod.farHair:lod.far,2)
  }
  const parts=[];group.traverse(o=>{if(o.isMesh&&lod.parts?.has(o.geometry.uuid))parts.push(o)})
  for(const src of parts){partSources.push(src);addLow(src,lod.parts.get(src.geometry.uuid),2)}
 }
 const actor={ageLean,model:group,body,face:{nose},candidate:{group,body,mouth:lip,lastState:null},anatomical:true,root,nose,bubble,pop,linked,shells,guides,profile,baseScale:scale*profile.size,lastTick:-1,lastState:null,phase:[...String(pet.name)].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,17)%100/100,low,partSources};
 renderActors.set(pet,actor);return actor;
}
export function updateAnatomicalAvatar(pet,r,p,rig,close){
 r.ageLean.value=ageShape(pet.userData.virtualAge).lean
 const contact=p.pairPose>0||['drink','held','hand-feed','hand-pet','eat','dig','sandpit','sandbath'].includes(p.behavior);const tick=Math.floor((p.clock||0)/(close||contact?.032:.10)+r.phase);const changed=r.lastState?.behavior!==p.behavior||r.lastState?.sleeping!==p.sleeping||r.lastState?.visualSleepPose!==p.visualSleepPose;for(const [i,sh] of r.shells.entries())sh.visible=i===3||(i===1&&close);for(const hair of r.guides)hair.visible=close||r.profile.fur==='long';const rising = p.rear!==r.lastState?.rear || (p.gait!==r.lastState?.gait && (p.rear || r.lastState?.rear));
 if(!changed&&!rising&&r.lastTick===tick&&!close&&!contact)return r;
 // Every resident has independent weights, but exactly the same body
 // geometry and materials at all ages and poses.
 const state=weights(r.body,p);if(!p.pairPose)gesture(r.body,p,state);r.root.position.set(0,0,0);r.model.scale.set(r.baseScale*r.profile.width,r.baseScale,r.baseScale*r.profile.depth);const v=V();let lo=Infinity,x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
 for(const i of template.indices){r.body.getVertexPosition(i,v);v.add(r.body.position);lo=Math.min(lo,v.y);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);z0=Math.min(z0,v.z);z1=Math.max(z1,v.z)}
 for(const sh of [...r.shells,...r.guides])sh.material.userData.furGround.value=lo-r.body.position.y;
 r.model.position.set((x0+x1)*.5*r.baseScale*r.profile.width,-lo*r.baseScale,(z0+z1)*.5*r.baseScale*r.profile.depth);// Use the same interpolation weights as the mesh. The end of the
 // gathering step fixes the rear pads in actor space through the whole lift.
 if(template.supportZ && state.rear>0 && state.sleep<=.001){
  const u=state.rear*8, i=Math.min(7, Math.floor(u)), z=template.supportZ;
  r.model.position.z=-T.MathUtils.lerp(z[i],z[i+1],u-i)*r.baseScale*r.profile.depth;
 }
 // Use the animated footprint, in the enclosure's coordinate system.
 if(state.sleep>.001){
  const half=r.baseScale*pet.scale.x*.5
  pet.userData.sleepStamp={rx:(x1-x0)*half*r.profile.width,rz:(z1-z0)*half*r.profile.depth,k:state.sleep}
 }else pet.userData.sleepStamp=null
 const n=centerMesh(r.nose),lip=centerMesh(r.candidate.mouth),dir=n.clone().sub(lip).normalize();if(dir.lengthSq()<.1)dir.set(0,.2,-1).normalize();if(state.family==='prone')dir.set(.03,.19,-1).normalize();
 if(state.family==='belly')dir.set(0,1,.14).normalize();
 r.bubble.position.copy(n).addScaledVector(dir,.14);const b=p.sleeping&&state.sleep>.86?sleepBubbleState(rig.sleepTraits,p.clock||0,p.sleepElapsed||0):null;
 r.bubble.visible=!!b?.visible;r.bubble.scale.setScalar(b?b.size*.98:.0001);r.pop.visible=!!b?.pop||!!p.pop;if(r.pop.visible){r.pop.position.copy(r.bubble.position);const t=b?.progress??p.popProgress??0;r.pop.children.forEach((o,i)=>{const a=i*Math.PI/3;o.position.set(Math.cos(a)*t*.16,Math.sin(a)*t*.16,Math.sin(a*2)*t*.07);o.scale.setScalar(Math.max(.02,1-t))})}
 groomContact(r,p,lip,n);r.lastState=p;r.lastTick=tick;r.candidate.lastState=p;pet.userData.anatomicalAvatar={geometry:r.body.geometry.uuid,morphs:r.body.morphTargetInfluences.length,family:state.family,sleep:state.sleep,scale:r.baseScale*pet.scale.x,source:'local-anatomical-gait',vertices:r.body.geometry.attributes.position.count,sameGeometry:true,profile:r.profile,visibleFurLayers:r.shells.filter(o=>o.visible).length+r.guides.filter(o=>o.visible).length,furGuideRoots:r.guides[0]?.userData.guideRoots||0,furWeightsLinked:[...r.shells,...r.guides].every(o=>o.morphTargetInfluences===r.body.morphTargetInfluences),furGuideVisible:r.guides[0]?.visible||false};if(close||contact)pet.updateMatrixWorld(true);return r;
}
export function anatomicalMouthPoint(pet,r){const lip=r?.candidate?.mouth;if(!lip)return null;pet.updateMatrixWorld(true);const v=V(),sum=V(),n=lip.geometry.attributes.position.count;for(let i=0;i<n;i++){lip.getVertexPosition(i,v);sum.add(v)}sum.multiplyScalar(1/n);lip.localToWorld(sum);return pet.parent?pet.parent.worldToLocal(sum):sum}

// Catalog uses the same model when loaded. The thumbnail renderer disposes
// only owned materials; all morph geometries are deliberately shared.
export function anatomicalPortrait(profile){
 if(!canUseAnatomical(profile))return null;
 const host=new T.Group();host.name='catalogue-'+profile.breed;host.userData.appearance=profile;const rig={sleepTraits:sleepTraits(host.name)},r=makeAnatomicalAvatar(host,rig,1);host.add(r.model);updateAnatomicalAvatar(host,r,{behavior:'idle',clock:0,rear:0,gait:0},rig,false);
 r.model.traverse(o=>{if(o.isMesh){o.userData.sharedGeometry=true;if(!o.material?.userData?.coatSpec&&!o.material?.userData?.ownedProfile){o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone()}}});r.model.removeFromParent();r.model.name='hamster-portrait-anatomical';return r.model;
}

export function setAnatomicalRenderSize(root,camera,height,forceIds=[]){
 if(!root||!camera||height<1)return
 const cam=camera.getWorldPosition(V()),point=V(),size=V(),ratio=Math.abs(camera.projectionMatrix.elements[5])*height*.5
 for(const pet of root.children){const r=renderActors.get(pet);if(!r||!pet.visible)continue
  const force=forceIds.includes(pet.name)||r.lastState?.behavior==='held'||r.lastState?.behavior==='hand-feed'
  const g=r.body.geometry.boundingSphere;r.body.getWorldPosition(point);r.body.getWorldScale(size)
  const px=g?2*g.radius*Math.max(Math.abs(size.x),Math.abs(size.y),Math.abs(size.z))*ratio/Math.max(.01,cam.distanceTo(point)):Infinity
  const yes=!!r.low.length&&chooseAnatomicalLOD(px,r.lowActive,force),far=yes&&chooseFarLOD(px,r.farActive);r.lowActive=yes;r.farActive=far;const tier=far?2:yes?1:0
  r.body.visible=!yes;r.body.castShadow=true
  for(const [i,o] of r.shells.entries()){o.visible=!yes&&(i===3||(i===1&&!!pet.userData.naturalClose));o.castShadow=false}
  for(const o of r.guides){o.visible=!yes&&(pet.userData.naturalClose||r.profile.fur==='long');o.castShadow=false}
  for(const src of r.partSources)src.visible=!far
  for(const {src,o,tier:k} of r.low){o.visible=k===tier&&(src===r.body||r.shells.includes(src)||r.partSources.includes(src)||r.profile.fur==='long');o.castShadow=src===r.body}
  pet.userData.renderLOD=far?'tiny':yes?'distant':'full'
 }
}
