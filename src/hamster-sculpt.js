// Unified continuous hamster production candidate. A single skin topology
// per detail level is used for every stance, action and coat.
import * as T from 'three'
import {appearanceOf,breedSpec} from './hamster-appearance.js'
import {sleepTraits,sleepBubbleState} from './hamster-sleep-traits.js'
import {hamsterExpression} from './hamster-expression.js'
import {BODY_SCALE,createUnifiedGeometry,actionWeights,support,unifiedGeometryStats} from './hamster-unified-geometry.js'
import {createFaceRig,applyFace} from './hamster-unified-face.js'
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),TAU=Math.PI*2
const smooth=(a,b,v)=>{let t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
const approach=(a,b,step)=>a+clamp(b-a,-step,step)
const rigs=new WeakMap(),materials=new Map()
let furMap
function grain(){if(furMap)return furMap;const n=128,a=new Uint8Array(n*n*4);let r=2854;for(let y=0;y<n;y++)for(let x=0;x<n;x++){r=(Math.imul(r,1664525)+1013904223)>>>0;const k=y*n+x,v=244+5*Math.sin(x*2.6+y*.14)*Math.sin(y*.24+x*.09)+5*(r/4294967296-.5);a.set([v,v,v,255],k*4)}furMap=new T.DataTexture(a,n,n,T.RGBAFormat);furMap.wrapS=furMap.wrapT=T.RepeatWrapping;furMap.repeat.set(2,2);furMap.colorSpace=T.SRGBColorSpace;furMap.magFilter=T.LinearFilter;furMap.minFilter=T.LinearMipmapLinearFilter;furMap.generateMipmaps=true;furMap.needsUpdate=true;return furMap}
function coatMaterial(profile){const k=profile.fur+':'+!!breedSpec(profile.breed).sheen;if(!materials.has(k)){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:breedSpec(profile.breed).sheen?.61:.83,map:grain(),bumpMap:grain(),bumpScale:profile.fur==='long'?.00075:.00040});
 m.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <color_pars_vertex>','#include <color_pars_vertex>\nattribute vec2 footPaint;').replace('#include <morphcolor_vertex>',`#include <morphcolor_vertex>
  #if defined(USE_COLOR) && defined(USE_MORPHTARGETS)
  float standing=0.0;
  for(int i=0;i<8;i++){standing+=morphTargetInfluences[i]*float(i+1)/8.0;}
  float paw=mix(footPaint.x,footPaint.y,clamp(standing,0.0,1.0));
  vColor.rgb=mix(vColor.rgb,vec3(0.69,0.37,0.34),paw*0.80);
  #endif`);
 };
 m.customProgramCacheKey=()=> 'cozy-hamster-paw-tint-v1';materials.set(k,m)
 }return materials.get(k)}
export function hamsterSculpt(color,id='hamster-'+color,ageScale=1,options={}){
 const profile=appearanceOf({color,...options}),look=breedSpec(profile.breed),detail=options.detail==='high'?'high':'medium',pet=new T.Group();pet.name=typeof id==='string'?id:'hamster-'+profile.color;pet.userData.coat=profile.color;pet.userData.appearance=profile;pet.userData.unifiedDetail=detail;pet.userData.ageScale=Number.isFinite(ageScale)?ageScale:1;pet.scale.setScalar(pet.userData.ageScale)
 const model=new T.Group();model.name='hamster-pose-unified';pet.add(model);
 const {geometry,template}=createUnifiedGeometry(profile,detail),body=new T.Mesh(geometry,coatMaterial(profile));body.name='continuous-sculpted-fur-body';body.castShadow=true;body.receiveShadow=true;body.userData.shared=true;body.userData.hamsterAnatomy=true;body.frustumCulled=false;model.add(body)
 const face=createFaceRig(model,body,profile),rig={pet,model,body,template,face,profile,look,buffer:new Float32Array(template.base.length),active:[],state:{rear:0,curl:0,gait:0,cheek:.45,roll:0,tilt:0,fidget:0,popAge:1,food:0,wasEating:false,asleep:false,gestures:{wash:0,groom:0,dig:0,nibble:0,stretch:0,crouch:0}},phase:0,detail,sleepTraits:sleepTraits(pet.name)};
 rigs.set(pet,rig);applyUnifiedPose(pet,{rear:0,curl:0,cheek:.45,gait:0,clock:0})
 return pet
}
// The home's template is cloned by Three.js. WeakMap state does not
// survive Object3D.clone(), so bind the clone once before its first action.
// This is construction only: all subsequent actions retain that same mesh.
function ensureRig(pet){
 let r=rigs.get(pet);if(r)return r;
 if(!pet?.userData?.appearance||!pet.getObjectByName('hamster-pose-unified'))return null;
 const old=pet.getObjectByName('hamster-pose-unified'),layers=old.getObjectByName('continuous-sculpted-fur-body')?.layers.mask??pet.layers.mask,
 fresh=hamsterSculpt(pet.userData.coat||pet.userData.appearance.color,pet.name,pet.scale.x||1,{...pet.userData.appearance,detail:pet.userData.unifiedDetail});
 r=rigs.get(fresh);pet.remove(old);fresh.remove(r.model);pet.add(r.model);r.model.traverse(o=>o.layers.mask=layers);
 r.pet=pet;rigs.set(pet,r);return r
}
export function getUnifiedRig(pet){return ensureRig(pet)}
export function applyUnifiedPose(pet,p={}){
 const r=rigs.get(pet);if(!r)return null;const {model,body,template,look,face}=r;
 const rear=clamp(p.curl>0?0:p.rear||0),curl=clamp(p.curl||0),cheek=clamp(p.cheek??.45),clock=p.clock||0,scale=BODY_SCALE,breath=1+(p.sleeping?.014:.007)*Math.sin(clock*(p.sleeping?r.sleepTraits.rate:3.5)+r.sleepTraits.phase)
 const pose={...p,rear,curl,cheek};const active=actionWeights(template,pose);body.morphTargetInfluences.fill(0);for(const [i,w] of active)body.morphTargetInfluences[i]=w;r.active=active
 const detailHeight=look.length<.89?.97:look.length>1.06?1.025:1;
 model.scale.set(scale*look.width*breath,scale*detailHeight*(1-.12*clamp(p.proneSettle||0)),scale*look.length)
 model.rotation.set(p.tilt||0,0,p.roll||0,'XYZ')
 const floor=support(template,active,model.scale,model.quaternion,r.buffer);
 // Center the actual skin horizontally inside the navigation footprint.
 // Ground support comes from the deformed mesh, never an old pose AABB.
 model.position.set(-floor.centerX,-floor.bottom,-floor.centerZ);model.updateMatrix()
 const settled=p.sleepSettled??(curl>.985),bubble=p.sleeping&&settled?sleepBubbleState(r.sleepTraits,clock,p.sleepElapsed??clock):null;
 const f=applyFace(face,{...pose,clock,sleepSettled:settled,bubble,positions:r.buffer})
 // The face follows the same rounded pose; short ears that touch the
 // bedding are included by a small correction when sideways.
 if(p.sleepPose==='belly'&&Math.abs(p.roll||0)>1.4){const fold=smooth(1.4,2.8,Math.abs(p.roll));for(const ear of face.items.filter(x=>x.name==='sculpted-ear')){ear.position.y-=.44*fold;ear.rotateX(1.04*fold);ear.scale.y*=1-.25*fold}}
 if(Math.abs(p.roll||0)>.1||curl>.01){let min=floor.bottom;const q=model.quaternion,sc=model.scale;for(let o of face.items.filter(x=>x.name==='sculpted-ear'||x.name==='soft-triangular-nose')){o.updateMatrix();const a=o.geometry.attributes.position,v=V();for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(o.matrix).multiply(sc).applyQuaternion(q);min=Math.min(min,v.y)}}if(min<floor.bottom)model.position.y=-min}
 model.updateMatrix();r.last={...pose,clock,bounds:floor.bounds,active,face:f}
 pet.userData.rear=rear;pet.userData.curl=curl;pet.userData.gait=p.gait||0;pet.userData.sleepWas=!!p.sleeping&&curl>.985
 pet.userData.motion={behavior:p.behavior||'rest',phase:p.phase||'perform',pose:p.sleeping&&settled?'sleep':curl>.63?'sleep':rear>.5?'upright':'quad',sleepPose:p.sleepPose||'curl',bubbleVisible:!!face.bubble.visible,bubbleSize:face.bubble.scale.x,bubblePop:!!face.pop.visible,rear,curl,cheek,clock,walking:!!p.walking,sleepPop:!!p.pop,meshIdentity:body.geometry.uuid,detail:r.detail,scale:pet.scale.x}
 return pet.userData.motion
}
export function hamsterPortraitModel(profile){
 const a=appearanceOf(profile),p=hamsterSculpt(a.color,'catalogue-preview',1,{...a,detail:'medium'}),r=rigs.get(p)
 p.remove(r.model);const b=r.model.scale.clone().divideScalar(BODY_SCALE);r.model.scale.copy(b);r.model.position.divideScalar(BODY_SCALE);r.model.name='hamster-portrait-unified';return r.model
}
const knownRear=new Set(['eat','collect','forage-eat','steal','wash','groom','curious','alert','courtship','dispute','play','terrace','bridge','held','hand-feed','hand-pet','snack','unload'])
const walkingKinds=new Set(['explore','walk','forage','scurry','pickup','tube','wheel','walkbath','walkstash','return','carry'])
function pulse(t,phase=0){return .5+.5*Math.sin(t*13+phase)}
export function animateHamsterSculpt(pet,s,dt){
 const r=ensureRig(pet);if(!r)return null;const q=r.state,t=Number.isFinite(s.clock)?s.clock:0,step=clamp(Number.isFinite(dt)?dt:0,0,.12),perform=s.phase==='perform'&&!s.wheelPhase,behavior=s.behavior||'rest',sleeping=perform&&behavior==='sleep'&&!s.walking&&!s.tube&&!s.wheelPhase
 const eating=perform&&['eat','collect','steal','snack','hand-feed','forage-eat'].includes(behavior),washing=perform&&behavior==='wash',grooming=perform&&behavior==='groom',unloading=perform&&behavior==='unload',digging=perform&&['burrow','sandpit','nest','nesting','dig'].includes(behavior),bath=perform&&['sandbath','bath','dry-bath'].includes(behavior),drinking=perform&&behavior==='drink',stretch=perform&&behavior==='stretch'
 const swimming=behavior==='swim',climbing=behavior==='climb',moving=!!s.walking||swimming||climbing||!!s.wheelPhase&&s.wheelPhase==='running'||!!s.tube&&s.tubePhase==='traversing'
 const isCurious=perform&&knownRear.has(behavior)&&Math.sin(t*2+(pet.userData.coat==='gold'?0:1.7))>.40
 // A posture cannot be interrupted by a second body swap. Finish the
 // descent/uncurl before rising, walking or reaching with the paws.
 const desiredRear=sleeping||moving||s.tube||bath?0:eating||washing||grooming||unloading||behavior==='held'||behavior==='hand-pet'?1:isCurious?.85:0
 q.rear=approach(q.rear,q.curl>.005?0:desiredRear,step*2.10)
 const sleepPose=s.sleepPose||'curl',desiredCurl=sleeping&&sleepPose==='curl'&&q.rear<.008&&q.gait<.015?1:0
 q.curl=approach(q.curl,desiredCurl,step*(desiredCurl?.80:1.65))
 q.gait=approach(q.gait,moving&&q.curl<.02&&q.rear<.12&&Math.abs(q.roll)<.07?1:0,step*6)
 if(q.asleep&&!sleeping)q.popAge=0;else if(!sleeping)q.popAge=Math.min(1,q.popAge+step)
 q.sleepElapsed=sleeping?(q.sleepElapsed||0)+step:0
 if(moving){r.phase=Number.isFinite(s.stride)?s.stride*2:t*(swimming?14:8.4)}
 const requestedCheek=Number.isFinite(s.cheekAmount)?clamp(s.cheekAmount):Number.isFinite(s.carriedPortions)?clamp(.24+.26*s.carriedPortions):eating?.90:behavior==='carry'||behavior==='collect'?.96:behavior==='unload'?.15:.45
 q.cheek=approach(q.cheek,requestedCheek,step*.28)
 if(eating&&!q.wasEating)q.food=1;if(eating)q.food=Number.isFinite(s.foodRemaining)?clamp(s.foodRemaining):Math.max(0,q.food-step*.28);else q.food=0;q.wasEating=eating
 const env=Number.isFinite(s.gestureEnvelope)?clamp(s.gestureEnvelope):1;
 const desiredRoll=sleeping&&sleepPose==='belly'&&q.rear<.01&&q.curl<.02&&q.gait<.02?Math.PI*.94:bath?2.08*Math.sin(t*3.1)*env:behavior==='shake'?.13*Math.sin(t*29)*env:swimming?.075*Math.sin(t*8.4):0;q.roll=approach(q.roll,desiredRoll,step*4)
 const settled=sleeping&&q.rear<.015&&q.gait<.02&&(sleepPose==='curl'?q.curl>.985:sleepPose==='belly'?Math.abs(q.roll-desiredRoll)<.035:q.curl<.015&&Math.abs(q.roll)<.03&&q.sleepElapsed>.65);q.asleep=settled;
 q.proneSettle=approach(q.proneSettle||0,sleeping&&sleepPose==='lean'?.65:sleeping&&sleepPose==='prone'?1:0,step*1.7);
 const desiredTilt=sleeping&&sleepPose==='lean'?-.42:sleeping&&sleepPose==='prone'?.135:drinking?.105+.025*Math.sin(t*11):digging?.08+.035*Math.sin(t*13):behavior==='sniff'?.045*Math.sin(t*10):eating?.025*Math.sin(t*11):behavior==='shake'?.08*Math.sin(t*24):swimming?.06*Math.sin(t*8.4):0;q.tilt=approach(q.tilt,desiredTilt,step*3.8)
 const e=hamsterExpression(pet.name,t,{resting:sleeping||behavior==='rest',curious:isCurious,eating})
 pet.scale.setScalar(Number.isFinite(s.scale)?s.scale:pet.userData.ageScale||1)
 pet.position.set(s.x||0,(s.y||0)+(s.tube?0:Math.max(0,s.bob||0)),s.z||0)
 if(s.tube||s.terrain){const b=s.tube||s.terrain;if(b.right&&b.up&&b.tangent)pet.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(...b.right),V(...b.up),V(...b.tangent)));else pet.rotation.set(0,s.heading||0,0)}else pet.rotation.set(0,s.heading||0,0)
 const goals={wash:washing?env:unloading?env*.70:0,groom:grooming?env:0,dig:digging?env:swimming?.30:0,nibble:eating||unloading?env:0,stretch:stretch?env:0,crouch:sleeping&&['prone','lean'].includes(sleepPose)?.85:sleeping&&sleepPose==='belly'?.20:drinking?.38:digging?.28:behavior==='rest'?.4:swimming?.42:climbing?.12:0};
 // Crossfade gestures rather than abruptly replacing individual limb shapes.
 // Normalize mutually exclusive upper-paw gestures during transition.
 for(const [k,v] of Object.entries(goals))q.gestures[k]=approach(q.gestures[k],v,step*4);
 const g=q.gestures,upperSum=Math.max(1,g.wash+g.groom+g.nibble)
 const state={rear:q.rear,curl:q.curl,gait:q.gait,stride:r.phase,cheek:q.cheek,roll:q.roll,tilt:q.tilt,clock:t,behavior,phase:s.phase,walking:moving,sleeping,sleepPose,proneSettle:q.proneSettle,sleepSettled:settled,sleepElapsed:q.sleepElapsed,pop:!sleeping&&q.popAge<.36,popProgress:q.popAge/.36,blink:e.blink,expression:e,eating,foodRemaining:q.food,
  washL:g.wash*pulse(t)/upperSum,washR:g.wash*pulse(t,.9)/upperSum,groomL:g.groom*pulse(t)/upperSum,groomR:g.groom*pulse(t,Math.PI)/upperSum,nibbleL:g.nibble*pulse(t)/upperSum,nibbleR:g.nibble*pulse(t,.3)/upperSum,reachL:clamp(s.reachAmount||0),reachR:clamp(s.reachAmount||0)*.96,
  digL:g.dig*pulse(t),digR:g.dig*pulse(t,Math.PI),stretch:g.stretch*Math.sin(t*2.0)**2,crouch:g.crouch}
 const motion=applyUnifiedPose(pet,state);Object.assign(motion,{wheelPhase:s.wheelPhase,tubePhase:s.tubePhase,tubeSegment:s.tube?.segment,tubeProgress:s.tube?.progress,hidePhase:s.hidePhase,terraceTier:s.terrain?.tier,role:s.role,scale:pet.scale.x,locomotion:swimming?'swim':climbing?'climb':s.tube?'tube':moving?'walk':'stationary'})
 return motion
}
export function setHamsterFarewellFace(pet){const r=ensureRig(pet);if(r)applyFace(r.face,{rear:0,curl:0,cheek:r.state.cheek,clock:0,dead:true,blink:0,positions:r.buffer});else pet.traverse(o=>{if(o.name==='farewell-eye-cross')o.visible=true;else if(['glossy-eye','eye-catchlight','sleep-nose-bubble','sleep-nose-pop','sleep-eyelid','hamster-seed'].includes(o.name))o.visible=false})}
export function poseHamsterFarewell(pet,{heading=0,roll=Math.PI,floorY=0,scale=pet.scale.x||1}={}){
 const r=ensureRig(pet);if(!r)return 0
 pet.scale.setScalar(scale);pet.rotation.set(0,heading,roll,'YXZ');
 applyUnifiedPose(pet,{rear:0,curl:0,cheek:r.state.cheek,gait:0,clock:0,dead:true,blink:0})
 const folded=Math.sin(roll*.5)**2;for(let ear of r.face.items.filter(x=>x.name==='sculpted-ear')){ear.position.y-=.32*folded;ear.rotateX(1.04*folded);ear.scale.y*=1-.20*folded}
 r.model.updateMatrix();const M=new T.Matrix4().compose(V(),pet.quaternion,pet.scale).multiply(r.model.matrix),v=V(),pos=r.buffer;let low=Infinity
 for(let i=0;i<pos.length;i+=3){v.set(pos[i],pos[i+1],pos[i+2]).applyMatrix4(M);low=Math.min(low,v.y)}
 for(let o of r.face.items.filter(x=>x.name==='sculpted-ear'||x.name==='soft-triangular-nose')){o.updateMatrix();const m=M.clone().multiply(o.matrix),a=o.geometry.attributes.position;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m);low=Math.min(low,v.y)}}
 pet.position.y=floorY-low;return low
}
export const HAMSTER_SCULPT_SCALE=BODY_SCALE
export {unifiedGeometryStats}
