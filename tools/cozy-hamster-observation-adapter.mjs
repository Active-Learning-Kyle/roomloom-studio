// Uses the same scene, live mounted cage, and renderer. A separate camera
// layer removes room occluders only in the read-only observation view.
export const hamsterObservationCode=`
  const observationLayer=28,observationCamera=new T.PerspectiveCamera(46,1,.009,80)
  let observationControls=null,observationFrame=0,observationFit=1,observationDecor=null
  const observationPanel=document.createElement('section');observationPanel.id='hamsterObservation';observationPanel.hidden=true;observationPanel.setAttribute('role','dialog');observationPanel.setAttribute('aria-modal','true');observationPanel.setAttribute('aria-label','倉鼠觀察')
  observationPanel.innerHTML='<div class="habitatTop"><button type="button" id="leaveHabitat"><span aria-hidden="true">←</span><b></b></button><div class="habitatTitle"><small>COZY ROOM</small><strong></strong></div><div id="habitatResidents"><span class="residentDot"></span><b></b></div></div><div class="habitatBottom"><span id="habitatGesture"></span><div class="habitatZoom"><button id="habitatZoomOut" type="button" aria-label="縮小">−</button><button id="habitatRecenter" type="button" aria-label="回到正面">↺</button><button id="habitatZoomIn" type="button" aria-label="放大">＋</button></div></div><div id="habitatTransition" aria-hidden="true"></div>'
  host.append(observationPanel)
  const obGet=id=>observationPanel.querySelector('#'+id)
  function observationLabel(){
   if(!observation)return
   observationPanel.querySelector('#leaveHabitat b').textContent=t('返回小窩')
   observationPanel.querySelector('.habitatTitle strong').textContent=t('倉鼠觀察')
   const active=observation.phase==='active',count=observation.root.children.filter(o=>o.userData.coat).length
   obGet('habitatResidents').querySelector('b').textContent=count+' '+t('位小住客')
   obGet('habitatGesture').textContent=active?t('拖動旋轉 · 雙指或滾輪縮放'):t(observation.phase==='returning'?'回到小窩中…':'正在靠近小小世界…')
   observationPanel.dataset.phase=observation.phase
  }
  function makeObservationDecor(){
   if(observationDecor)return observationDecor
   const g=new T.Group();g.name='habitat observation presentation';g.layers.set(observationLayer)
   const hemi=new T.HemisphereLight('#fff9eb','#b8a28c',.95),key=new T.DirectionalLight('#fff0dc',1.36),fill=new T.DirectionalLight('#e3edff',.42)
   for(const o of [hemi,key,fill,key.target,fill.target]){o.layers.set(observationLayer);g.add(o)}
   const floor=new T.Mesh(new T.PlaneGeometry(32,32),new T.MeshBasicMaterial({color:'#e8e0d4',toneMapped:false}));floor.layers.set(observationLayer);floor.rotation.x=-Math.PI/2;g.add(floor)
   const n=64,data=new Uint8Array(n*n*4);for(let j=0;j<n;j++)for(let i=0;i<n;i++){let r=Math.hypot((i-(n-1)/2)/(n/2),(j-(n-1)/2)/(n/2)),k=(j*n+i)*4;data[k]=84;data[k+1]=63;data[k+2]=45;data[k+3]=Math.round(76*Math.max(0,1-r)**1.4)}
   const tex=new T.DataTexture(data,n,n,T.RGBAFormat);tex.needsUpdate=true;const contact=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));contact.layers.set(observationLayer);contact.rotation.x=-Math.PI/2;g.add(contact);scene.add(g);observationDecor={g,hemi,key,fill,floor,contact};return observationDecor
  }
  function placeObservationDecor(){const o=makeObservationDecor(),b=observation.plan.box,c=observation.plan.center,s=observation.plan.size
   o.floor.position.set(c.x,b.min.y-.006,c.z);o.contact.position.set(c.x,b.min.y-.002,c.z);o.contact.scale.set(s.x*1.8,s.z*2.25,1)
   o.key.position.copy(c).add(V(-.8,1.6,1.2));o.key.target.position.copy(c);o.fill.position.copy(c).add(V(1.3,.7,-.5));o.fill.target.position.copy(c);o.g.updateMatrixWorld(true)
  }
  function observationResize(reset=false){
   if(observation?.phase!=='active')return
   const old=observationFit,a=Math.max(.32,host.clientWidth/Math.max(1,host.clientHeight)),c=observation.plan.center
   observationCamera.aspect=a;observationCamera.updateProjectionMatrix();observationFit=habitatViewRadius(observation.plan.size,a,observationCamera.fov)
   const direction=reset?observation.plan.front.clone().addScaledVector(observation.plan.right,.20).add(V(0,.28,0)).normalize():observationCamera.position.clone().sub(c).normalize()
   const distance=reset?observationFit:clamp(observationCamera.position.distanceTo(c)/Math.max(.01,old),.56,2.25)*observationFit
   observationCamera.position.copy(c).addScaledVector(direction,distance);observationCamera.lookAt(c)
   if(observationControls){observationControls.minDistance=observationFit*.56;observationControls.maxDistance=observationFit*2.25;observationControls.target.copy(c);observationControls.update()}
  }
  function renderHabitatObservation(){
   if(!observation||observation.phase!=='active')return false
   if(nodes.get(observation.id)!==observation.root){finishObservation(true);return false}
   observation.root.traverse(o=>o.layers.enable(observationLayer));observationLabel()
   const background=scene.background,environment=scene.environmentIntensity,clipping=renderer.clippingPlanes,exposure=renderer.toneMappingExposure
   scene.background=new T.Color('#e8e0d4');scene.environmentIntensity=.42;renderer.toneMappingExposure=.88;renderer.clippingPlanes=[]
   try{renderer.render(scene,observationCamera)}finally{scene.background=background;scene.environmentIntensity=environment;renderer.clippingPlanes=clipping;renderer.toneMappingExposure=exposure}
   return true
  }
  function observationAnimation(duration,draw,done){
   cancelAnimationFrame(observationFrame);observationFrame=0;const start=performance.now(),ms=matchMedia('(prefers-reduced-motion: reduce)').matches?0:duration
   const tick=now=>{if(!observation)return;const p=ms?Math.min(1,(now-start)/ms):1,k=p*p*(3-2*p);draw(k);paint();if(p<1)observationFrame=requestAnimationFrame(tick);else{observationFrame=0;done()}}
   observationFrame=requestAnimationFrame(tick)
  }
  function activateObservation(){
   if(observation?.phase!=='approaching')return
   observation.phase='active';document.body.classList.add('cozyHamsterObservation');document.body.classList.remove('cozyHabitatTransition');cam=observationCamera;observationCamera.layers.set(observationLayer);placeObservationDecor()
   observationControls=new OrbitControls(observationCamera,cv);observationControls.enablePan=false;observationControls.enableZoom=true;observationControls.enableRotate=true;observationControls.minPolarAngle=.20;observationControls.maxPolarAngle=Math.PI/2+.05;observationControls.rotateSpeed=.78;observationControls.zoomSpeed=.85;observationControls.touches.ONE=T.TOUCH.ROTATE;observationControls.touches.TWO=T.TOUCH.DOLLY_PAN;observationControls.mouseButtons.RIGHT=null;observationControls.addEventListener('change',paint)
   observationResize(true);size();observationLabel();obGet('leaveHabitat').focus({preventScroll:true});renderer.shadowMap.needsUpdate=true;paint()
  }
  function beginHamsterObservation(item){
   if(observation||mode!=='inside'||seated||jumpStart!==null||!item)return false
   const root=nodes.get(item.id),room=doc.rooms.find(r=>r.id===item.room);if(!root?.visible||!room)return false
   stopTutorialCamera();stopHover();cancel(false);active.clear();if(document.pointerLockElement===cv)document.exitPointerLock()
   document.dispatchEvent(new Event('cozy:observation'))
   cancelAnimationFrame(stanceFrame);stanceFrame=0
   const opaque=[...nodes.values()].filter(o=>o!==root&&o.visible&&o.userData.item!==item.id&&!doc.items.find(i=>i.id===o.userData.item)?.immersiveDevice)
   const plan=observationApproach(root,room,eye.position,opaque),old={pos:eye.position.clone(),quaternion:eye.quaternion.clone(),yaw,pitch,standingEye,crouched,eyeOffset,walkingWidth,up:eye.up.clone(),focus,mode,controller:control.enabled}
   observation={id:item.id,root,plan,old,phase:'approaching'};nearAction.hidden=true;nearTarget=null;activeInteraction='';interactionAnchor=null;nearSignature='';control.enabled=false
   document.body.classList.add('cozyHabitatFocus','cozyHabitatTransition');observationPanel.hidden=false;observationLabel();obGet('leaveHabitat').focus({preventScroll:true})
   const end=plan.points.at(-1),aim=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(end,plan.center,V(0,1,0)))
   observationAnimation(820,k=>{eye.position.copy(approachPoint(plan.points,k));eye.quaternion.copy(old.quaternion).slerp(aim,k)},activateObservation);return true
  }
  function finishObservation(immediate=false){
   if(!observation)return false
   const o=observation;if(o.phase==='returning'&&!immediate)return false
   cancelAnimationFrame(observationFrame);observationFrame=0;observationControls?.dispose();observationControls=null
   const restore=()=>{cam=eye;eye.position.copy(o.old.pos);eye.quaternion.copy(o.old.quaternion);eye.up.copy(o.old.up);yaw=o.old.yaw;pitch=o.old.pitch;standingEye=o.old.standingEye;crouched=o.old.crouched;eyeOffset=o.old.eyeOffset;walkingWidth=o.old.walkingWidth;focus=o.old.focus;mode=o.old.mode;updateCrouch();control.enabled=o.old.controller;observation=null;observationPanel.hidden=true;document.body.classList.remove('cozyHabitatFocus','cozyHamsterObservation','cozyHabitatTransition');nearSignature='';nearTarget=null;document.dispatchEvent(new Event('cozy:observation'));renderer.shadowMap.needsUpdate=true;size();cv.focus({preventScroll:true});paint()}
   if(immediate){restore();return true}
   const wasActive=o.phase==='active';o.phase='returning';document.body.classList.remove('cozyHamsterObservation');document.body.classList.add('cozyHabitatTransition');cam=eye;observationLabel();size()
   const from=eye.position.clone(),q=eye.quaternion.clone()
   observationAnimation(680,k=>{eye.position.copy(wasActive?approachPoint(o.plan.points,1-k):from.clone().lerp(o.old.pos,k));eye.quaternion.copy(q).slerp(o.old.quaternion,k)},restore);return true
  }
  function observationZoom(f){if(observation?.phase!=='active')return;const c=observationControls.target,d=observationCamera.position.clone().sub(c),length=clamp(d.length()*f,observationControls.minDistance,observationControls.maxDistance);observationCamera.position.copy(c).addScaledVector(d.normalize(),length);observationControls.update();paint()}
  obGet('leaveHabitat').onclick=()=>finishObservation()
  obGet('habitatZoomOut').onclick=()=>observationZoom(1.19);obGet('habitatZoomIn').onclick=()=>observationZoom(.84);obGet('habitatRecenter').onclick=()=>{observationResize(true);paint()}
  document.addEventListener('keydown',e=>{if(!observation)return;if(e.key==='Tab')return;if(e.key==='Enter'||e.key===' '){if(observationPanel.contains(document.activeElement))return}e.preventDefault();e.stopImmediatePropagation();if(e.key==='Escape'){finishObservation();return}if(e.key==='+'||e.key==='=')observationZoom(.84);if(e.key==='-')observationZoom(1.19)},true)
  if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa'))window.__cozyHabitatObservationQA=()=>({phase:observation?.phase||'idle',camera:cam.position.toArray(),target:observationControls?.target.toArray(),distance:observationControls?cam.position.distanceTo(observationControls.target):null,eye:eye.position.toArray(),quaternion:eye.quaternion.toArray(),yaw,pitch,crouched,focus,mode,old:observation?{eye:observation.old.pos.toArray(),quaternion:observation.old.quaternion.toArray(),yaw:observation.old.yaw,pitch:observation.old.pitch}:null,fit:observationFit,controlEnabled:control?.enabled})
`
