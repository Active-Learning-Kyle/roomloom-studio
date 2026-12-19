// Uses the same scene, live mounted cage, and renderer. A separate camera
// layer removes room occluders only in the read-only observation view.
export const hamsterObservationCode=`
  const observationLayer=28,observationCamera=new T.PerspectiveCamera(46,1,.009,80),observationScene=new T.Scene()
  observationScene.environment=scene.environment;observationScene.environmentIntensity=.36;observationScene.background=new T.Color(STUDIO_BACKGROUND)
  let lastHandSnack='',anatomicalFeeder=null,observationControls=null,observationFrame=0,observationFit=1,observationDecor=null,careOutline=null,careDrag=null,lastObservationHudAt=0,lastObservationRendered=0,observationPrepareTimer=0,arrangeCamera=null,arrangeShells=[],arrangeGrid=null,arrangeKey='',arrangeRoot=null,arrangePerspective=null,refillShot=null,selectedResidentId='',residentHalo=null,holdVisual=null,studioShadows=null,followState=null,guideState=null,guideMarker=null
  const observationPanel=document.createElement('section');observationPanel.id='hamsterObservation';observationPanel.hidden=true;observationPanel.setAttribute('role','dialog');observationPanel.setAttribute('aria-modal','true');observationPanel.setAttribute('aria-label','倉鼠觀察')
  observationPanel.innerHTML='<div class="habitatTop"><button type="button" id="leaveHabitat"><span aria-hidden="true">←</span><b></b></button><div class="habitatTitle"><small>COZY ROOM</small><strong></strong></div><button type="button" id="habitatResidents"><span class="residentDot"></span><b></b><span aria-hidden="true">›</span></button></div><div class="habitatBottom"><button id="habitatPhoto" type="button" hidden></button><span id="habitatGesture"></span><button id="habitatStopFollow" type="button" hidden></button><button id="habitatStopGuide" type="button" hidden style="background:#f9f5eb;color:#395f49;border:1px solid #97ad91;border-radius:12px;padding:10px 14px;min-height:44px;font-weight:650;white-space:nowrap;font-size:13px;flex-shrink:0"></button><div class="habitatZoom"><button id="habitatZoomOut" type="button" aria-label="縮小">−</button><button id="habitatRecenter" type="button" aria-label="回到正面">↺</button><button id="habitatZoomIn" type="button" aria-label="放大">＋</button></div></div><div id="habitatTransition" aria-hidden="true"></div>'
  host.append(observationPanel)
  const obGet=id=>observationPanel.querySelector('#'+id)
  const carePanel=makeHabitatCarePanel(observationPanel,{language:habitatLanguage,read:()=>({...habitatCareSnapshot(),held:currentHeld(),refilling:observation?.root?refillingIds(observation.root):[]}),command:(action,value)=>{
   if(observation?.phase!=='active')return {ok:false,reason:'blocked'}
   if(action==='call')return {ok:false,reason:'blocked'}
   if(action==='stop-follow'){stopResidentFollow(true);return {ok:true}}
   if(action==='guide'){if(guideState)stopPointGuide();const m=observation.root.userData.hamsterMotion;if(m?.beginGuideMode&&!m.beginGuideMode(value,false))return {ok:false,reason:'blocked'};guideState={id:value};refreshObservationHud(true);paint();return {ok:true}}
   if(guideState&&['theme','arrange-start'].includes(action))stopPointGuide();
   if(action==='follow'){return {ok:startResidentFollow(value)}}
   if(action==='fill'&&followState)stopResidentFollow(true)
   if(['pet-held','hand-snack'].includes(action)&&holdVisual?.phase==='held'&&holdVisual.id===(typeof value==='string'?value:value?.id)){
    const h=holdVisual;if(h.touch)return {ok:false,reason:'gentle-wait'}
    if(action==='pet-held'){h.touch={kind:'pet',t:0,committed:false};paint();return {ok:true}}
    const reason=heldSnackReason(habitatCareSnapshot().state,h.id);if(reason)return {ok:false,reason}
    const style=randomSnackStyle(lastHandSnack);if(!anatomicalFeeder)return {ok:false,reason:'gentle-wait'}
    try{anatomicalFeeder.prepare(style);const {hand,treat}=anatomicalFeeder.attach(observation.root);lastHandSnack=style;for(const o of [hand,treat])o.traverse(x=>x.layers.enable(observationLayer));
     h.touch={hand,treat,kind:'snack',style,t:0,committed:false};h.feedCamera={p:observationCamera.position.clone(),target:observationControls.target.clone()};h.phase='snack-eat';h.elapsed=0;observationControls.enabled=true;refreshObservationHud(true);paint();return {ok:true}
    }catch(e){console.error('Anatomical snack setup',e);anatomicalFeeder.detach();return {ok:false,reason:'gentle-wait'}}
   }
   if(action==='release'&&holdVisual){if(holdVisual.phase==='held')startHandReturn();else holdVisual.returnWhenReady=true;return {ok:true}}
   const result=habitatCareCommand(observation.root,action,value)
   if(result.ok&&action==='hold'){dismissRefillCamera();stopPointGuide();stopResidentFollow(true)}
   if(result.ok&&action==='theme'){refreshDetailedBounds();observationResize(true);warmObservationPrograms()}
   if(['preview','catalog-preview','catalog-draft'].includes(action))return result
   for(const pet of observation.root.children.filter(o=>o.userData.newborn)){prep(pet);delete pet.userData.newborn}
   if(result.ok&&action!=='preview'){renderer.shadowMap.needsUpdate=true;paint()}return result
  },waitThemeFrame,onLayout:(id,draft)=>applyArrangeMode(id,draft),onSelect:id=>{if(guideState&&guideState.id!==id)stopPointGuide();if(followState&&followState.id!==id)stopResidentFollow(false);selectedResidentId=id;paint()}})
  function currentHeld(){
   if(holdVisual)return {id:holdVisual.id,busy:!!holdVisual.touch,activity:holdVisual.touch?.kind==='snack'?'吃零食':holdVisual.touch?.kind==='pet'?'被撫摸':null,status:holdVisual.phase==='held'?'held':['return','handover','disembark','withdraw','closing','unfocus'].includes(holdVisual.phase)?'returning':'lifting'}
   return observation?.root?.userData.hamsterMotion?.held||null
  }
  function cleanHandObject(o){if(!o)return;o.removeFromParent();o.traverse(o=>{if(!o.userData.sharedHandGeometry)o.geometry?.dispose();if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose()})}
  function removeHandVisual(){
   if(!holdVisual)return
   const h=holdVisual,root=observation?.root;holdVisual=null
   if(root)setDropDoor(root,0);anatomicalFeeder?.detach();for(const o of [h.left,h.right,h.latchHand])cleanHandObject(o)
   if(root&&!h.released)habitatCareCommand(root,'release',h.id)
   if(observationControls){observationFit=h.camera.fit||observationFit;Object.assign(observationControls,h.camera.limits);observationCamera.position.copy(h.camera.position);observationCamera.up.copy(h.camera.up);observationControls.target.copy(h.camera.target);observationControls.enabled=true;observationControls.minDistance=observationFit*.41;observationControls.maxDistance=observationFit*2.25;observationCamera.lookAt(h.camera.target);observationControls.update()}
   observationPanel.dataset.holding='false';observationPanel.dataset.handReady='false';observationResize(false);refreshObservationHud(true)
  }
  function startHandReturn(){
   if(!holdVisual)return;const h=holdVisual;if(h.phase!=='held'){h.returnWhenReady=true;return}
   if(h.touch?.kind==='pet'){h.touch=null;h.right.visible=false}
   observationControls.enabled=false;h.phase='return';h.elapsed=0;h.returnFrom=observationCamera.position.clone();h.returnTarget=observationControls.target.clone();refreshObservationHud(true);paint()
  }
  function setHoldCamera(h,petPosition,k){
   const w=Math.max(1,host.clientWidth),height=Math.max(1,host.clientHeight),portrait=w<height,panel=carePanel.element.getBoundingClientRect(),bottomCard=observationPanel.dataset.handReady==='true',rail=portrait||bottomCard?0:panel.width+28,availW=Math.max(150,w-rail),availH=Math.max(130,height-((portrait||bottomCard)?panel.height+106:86))
   const center=observation.root.localToWorld(V(petPosition.x,petPosition.y+.027,petPosition.z))
   const radius=Math.max(.225,habitatViewRadius({x:.188,y:.103,z:.13},availW/availH,observationCamera.fov)*height/availH*.56)
   const dir=observation.plan.front.clone().addScaledVector(observation.plan.right,.02).add(V(0,.77,0)).normalize()
   const target=h.camera.target.clone().lerp(center,k),close=center.clone().addScaledVector(dir,radius)
   observationCamera.position.copy(h.camera.position.clone().lerp(close,k));observationControls.target.copy(target);observationCamera.up.set(0,1,0);observationCamera.lookAt(target);observationCamera.updateMatrixWorld(true)
  }
  function lockHandOrbit(h,pet,reset=false){
   // One initial fit. Subsequent resizes, feeding and returns preserve the
   // chosen orbit and zoom rather than resetting the camera on every frame.
   if(reset||!h.orbit){Object.assign(observationControls,h.camera.limits);observationControls.minDistance=.04;observationControls.maxDistance=2;setHoldCamera(h,pet,1);observationControls.update();h.orbit={az:observationControls.getAzimuthalAngle(),pol:observationControls.getPolarAngle(),rad:observationCamera.position.distanceTo(observationControls.target)};if(reset)h.manualCamera=true}
   const {az,pol}=h.orbit,rad=clamp(h.orbit.rad,.20,.66);
   observationControls.minAzimuthAngle=az-.61;observationControls.maxAzimuthAngle=az+.61;observationControls.minPolarAngle=Math.max(.42,pol-.28);observationControls.maxPolarAngle=Math.min(1.37,pol+.27);
   observationControls.minDistance=Math.max(.135,rad*.49);observationControls.maxDistance=Math.max(observationControls.minDistance+.075,Math.min(.88,rad*1.65));observationControls.enablePan=false;observationControls.enabled=true;observationControls.update();
  }
  // Fit the moving animal in the area between the HUD and the care card.
  // Keep hands out of the measured bounds so the approaching arm cannot drive zoom.
  function frameSnack(h,p,root,feed,dt){
   const cam=observationCamera,controls=observationControls,start=h.feedCamera
   const w=Math.max(1,host.clientWidth),height=Math.max(1,host.clientHeight)
   if(!start.body)p.traverse(m=>{if(m.isMesh&&m.name.startsWith('New_awake'))start.body=m})
   const body=start.body,origin=p.getWorldPosition(V(0,0,0))
   const ease=u=>{u=clamp(u,0,1);return u*u*(3-2*u)}
   const t=feed.t,front=ease(t/.55)*(1-ease((t-6.98)/.94))
   const facing=V(0,0,1).transformDirection(p.matrixWorld)
   const back=root.localToWorld(V(-.64,.98,1)).sub(root.localToWorld(V(0,0,0))).normalize().lerp(facing,front).normalize()
   const right=V(0,1,0).cross(back).normalize(),up=back.clone().cross(right)
   const a=V(0,0,0),reuseFraming=!!start.fixed&&t>=1.65&&t<6.98
   let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity,z0=Infinity,z1=-Infinity
   if(body&&!reuseFraming){
    body.updateWorldMatrix(true,false)
    for(let i=0;i<body.geometry.attributes.position.count;i+=19){
     body.getVertexPosition(i,a);a.applyMatrix4(body.matrixWorld).sub(origin)
     const x=a.dot(right),y=a.dot(up),z=a.dot(back)
     x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);z0=Math.min(z,z0);z1=Math.max(z,z1)
    }
   }
   const zoom=feed.zoom
   const focus=reuseFraming?start.fixed.center.clone():origin.clone()
   let radius=reuseFraming?start.fixed.radius:start.p.distanceTo(start.target)
   if(body&&!reuseFraming){
    const halfY=(y1-y0)*.5,halfX=(x1-x0)*.5,depth=(z1-z0)*.5
    focus.addScaledVector(right,(x0+x1)*.5+.24*(1-front)*halfX).addScaledVector(up,(y0+y1)*.5).addScaledVector(back,(z0+z1)*.5)
    const view=cam.view,cy=height*.5-(view?.enabled?view.offsetY:0)
    const card=carePanel.element.getBoundingClientRect(),top=w<height?114:62
    const bottom=card.height?card.top-host.getBoundingClientRect().top:height-88
    const safeHalf=Math.max(56,Math.min(cy-top,bottom-cy)-9)
    const focal=height/(2*Math.tan(cam.fov*Math.PI/360))
    const fit=focal*Math.max(halfY*1.16/safeHalf,halfX*1.48/(w*.5))
    radius=clamp(fit+depth*.42,controls.minDistance,controls.maxDistance)
   }
   const target=start.target.clone().lerp(focus,zoom)
   if(front>0){
    if(!start.orbit){start.orbit=cam.position.clone().sub(controls.target);start.focus=controls.target.clone();start.rotate=controls.enableRotate}
    controls.enableRotate=false
    controls.minAzimuthAngle=-Infinity;controls.maxAzimuthAngle=Infinity;controls.minPolarAngle=0;controls.maxPolarAngle=Math.PI
    const fixed=start.fixed||(front>=1?start.fixed={center:focus.clone(),radius}:null);if(fixed&&t<1.65){fixed.center.lerp(focus,1-Math.exp(-15*dt));fixed.radius=Math.max(fixed.radius,radius)}
    const distance=start.manualRange??fixed?.radius??radius
    const offset=start.orbit.clone().lerp(back.clone().multiplyScalar(distance),front)
    controls.target.copy(start.focus).lerp(fixed?.center??focus,front)
    cam.position.copy(controls.target).add(offset);cam.lookAt(controls.target);cam.updateMatrixWorld(true)
    feed.alignment=cam.position.clone().sub(controls.target).normalize().dot(facing);feed.turnLocked=!controls.enableRotate
    return
   }
   if(start.orbit){controls.enableRotate=start.rotate;delete start.orbit;lockHandOrbit(h,p.position)}
   if(h.manualCamera){
    // Follow only changes of the point of interest, never the user's orbit or distance.
    const offset=cam.position.clone().sub(controls.target)
    controls.target.lerp(target,1-Math.exp(-16*dt));cam.position.copy(controls.target).add(offset)
   }else{
    const close=focus.clone().addScaledVector(back,radius)
    cam.position.copy(start.p).lerp(close,zoom);controls.target.copy(target)
   }
   cam.lookAt(controls.target);cam.updateMatrixWorld(true)
  }
  function updateHandPresentation(manualDt=null){
   const root=observation?.root;if(!root)return
   const motion=root.userData.socialState,held=root.userData.hamsterMotion?.held
   if(!holdVisual&&held?.status==='ready'){
    const agent=motion?.agents.find(a=>a.id===held.id),pet=root.children.find(o=>o.name===held.id&&o.userData.coat);if(!agent||!pet)return
    const left=supportedPalm(),right=interactionHand(),geometry=holdGeometry({x:agent.x,y:agent.y,z:agent.z}),detail=root.userData.detailedWorld,doorY=detail?detail.physical.doorY+.108:.036;
    geometry.board={x:-.026,y:doorY+.004,z:.346};geometry.platform={x:0,y:doorY+.004,z:.265};geometry.outer={x:-.026,y:doorY+.093,z:.346}
    const latchHand=null;for(const o of [left,right]){o.traverse(m=>m.layers.enable(observationLayer));root.add(o);o.visible=false}setDropDoor(root,0)
    const limits={minAzimuthAngle:observationControls.minAzimuthAngle,maxAzimuthAngle:observationControls.maxAzimuthAngle,minPolarAngle:observationControls.minPolarAngle,maxPolarAngle:observationControls.maxPolarAngle,enablePan:observationControls.enablePan}
    holdVisual={id:held.id,left,right,latchHand,geometry,phase:'focus',elapsed:0,last:performance.now(),camera:{position:observationCamera.position.clone(),target:observationControls.target.clone(),up:observationCamera.up.clone(),fit:observationFit,limits},agent:{...agent},exitAfter:false,returnWhenReady:false}
    observationControls.enabled=false;observationPanel.dataset.holding='true';observationPanel.dataset.handReady='true';observationResize(false);refreshObservationHud(true)
   }
   const h=holdVisual;if(!h)return
   const p=root.children.find(o=>o.name===h.id&&o.userData.coat);if(!p){removeHandVisual();return}
   const now=performance.now(),dt=manualDt==null?Math.max(0,Math.min(.15,(now-h.last)/1000)):Math.max(0,Math.min(.075,manualDt));h.last=now;h.elapsed+=dt
   const {pad,board,platform,outer}=h.geometry,phase=h.phase,durations={focus:.65,opening:1.05,approach:.85,board:1.35,lift:1.0,held:Infinity,'snack-lower':1.05,'snack-step':.95,'snack-eat':8.9,'snack-reboard':1.05,'snack-lift':1.0,return:1.0,handover:.72,disembark:1.40,withdraw:.70,closing:1.05,unfocus:.65},q=Math.min(1,h.elapsed/durations[phase]),k=smoothStep(q)
   const withOffset=(a,x=0,y=0,z=0)=>({x:a.x+x,y:a.y+y,z:a.z+z}),palmPet=a=>{const off=V(.003,.010,.014).multiplyScalar(.84).applyEuler(new T.Euler(-.06,-Math.PI/4,0,'YXZ'));return withOffset(a,off.x,off.y,off.z)},turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*smoothStep(t)
   let palm=board,pet=pad,walking=false,heading=h.agent.heading,showLeft=true,showRight=true,showLatch=false,spread=.034,cup=0,leftOffset=-spread,rightOffset=spread,rightRetreat=0,leftRetreat=0,cameraTarget=platform,cameraMix=1,eating=false;const doorFocus={x:pad.x,y:board.y+.060,z:.204},doorFraction=smoothStep((q-.18)/.64),latchReach=smoothStep(q/.18)*(1-smoothStep((q-.82)/.18))
   const retreat=withOffset(board,0,.035,.135),latch=f=>{const a=f*Math.PI*.5;return V(.018,.036+.157*Math.cos(a)-.003*Math.sin(a),.165+.157*Math.sin(a)+.003*Math.cos(a))}
   const boardPath=(a,b,t)=>blendPoint(a,b,t)
   switch(phase){
    case 'focus':showLeft=showRight=false;cameraTarget=doorFocus;cameraMix=k;break
    case 'opening':showLeft=showRight=false;showLatch=false;cameraTarget=doorFocus;setDropDoor(root,doorFraction);break
    case 'approach':palm=blendPoint(retreat,board,q);cameraTarget=blendPoint(doorFocus,pad,q);break
    case 'board':palm=board;pet=q<.52?boardPath(pad,platform,q/.52):boardPath(platform,palmPet(board),(q-.52)/.48);heading=turn(h.agent.heading,0,Math.min(1,q/.22));walking=true;cameraTarget=pet;break
    case 'lift':case 'snack-lift':palm=blendPoint(board,outer,q);pet=palmPet(palm);heading=Math.PI*.34*k;cup=k;cameraTarget=pet;break
    case 'held':palm=outer;pet=palmPet(outer);heading=Math.PI*.34;cup=.91;break
    case 'snack-lower':palm=blendPoint(outer,board,q);pet=palmPet(palm);heading=0;cup=1-k;cameraTarget=pet;break
    case 'snack-step':palm=board;pet=blendPoint(palmPet(board),platform,q);heading=turn(0,Math.PI,Math.min(1,q/.3));walking=true;rightRetreat=.15*smoothStep((q-.5)/.5);leftOffset=-.034-.013*k;leftRetreat=.025*k;cameraTarget=pet;break
    case 'snack-eat':palm=outer;pet=palmPet(outer);heading=Math.PI*.34;showRight=false;cup=.91;cameraTarget=pet;break
    case 'snack-reboard':palm=board;pet=blendPoint(platform,palmPet(board),Math.max(0,(q-.22)/.78));rightRetreat=.15*(1-smoothStep(q/.23));leftOffset=-.034-.013*(1-k);leftRetreat=.025*(1-k);heading=turn(.95,0,Math.min(1,q/.4));walking=q>.22;cameraTarget=pet;break
    case 'return':palm=blendPoint(outer,board,q);pet=palmPet(palm);heading=turn(Math.PI*.34,Math.PI*.62,q);cup=1-k;cameraTarget=pet;break
    case 'handover':palm=board;pet=palmPet(board);heading=turn(Math.PI*.62,Math.PI-.28,q);leftOffset=-spread*(1-k);rightRetreat=.15*k;cameraTarget=palmPet(board);break
    case 'disembark':{
     palm=board;leftOffset=0;showRight=false
     // A single stride through the threshold, without easing to rest at either waypoint.
     const start=palmPet(board),t=q*(1+.48*q*(1-q)),cross=(start.z-platform.z)/(start.z-pad.z)
     const f=t<cross?smoothStep(t/cross):1,g=smoothStep((t-cross)/(1-cross))
     pet={x:start.x*(1-f)+pad.x*g,y:start.y*(1-f)+platform.y*(f-g)+pad.y*g,z:start.z+(pad.z-start.z)*t}
     heading=turn(Math.PI-.28,Math.PI,t/cross);walking=true;cameraTarget=pet;break
    }
    case 'withdraw':palm=blendPoint(board,retreat,q);leftOffset=0;showRight=false;heading=turn(Math.PI,h.agent.heading,q);cameraTarget=blendPoint(pad,doorFocus,q);break
    case 'closing':showLeft=showRight=false;showLatch=false;cameraTarget=doorFocus;setDropDoor(root,1-doorFraction);break
    case 'unfocus':showLeft=showRight=false;cameraTarget=doorFocus;cameraMix=1-k;break
   }
   if(!['focus','opening','closing','unfocus'].includes(phase))setDropDoor(root,1)
   function placeHand(o,dx,retreat,side,visible){
    o.visible=visible;o.position.set(palm.x+dx,palm.y,palm.z+retreat);o.rotation.set(-.11+cup*.035,side*.045,-side*.18*cup);cupPalm(o,cup*.70)
   }
   h.left.visible=showLeft;h.left.position.set(palm.x,palm.y,palm.z);h.left.rotation.set(-.06,-Math.PI/4,0,'YXZ');cupPalm(h.left,cup*.70);h.right.visible=false;
   if(h.latchHand)h.latchHand.visible=showLatch;
   if(showLatch&&h.latchHand){const tip=latch(phase==='opening'?doorFraction:1-doorFraction),dir=V(.27,-.24,1).normalize();h.latchHand.position.copy(tip).addScaledVector(dir,.003+.10*(1-latchReach));h.latchHand.quaternion.setFromUnitVectors(V(0,0,1),dir)}
   // The main simulation pauses while hands own the camera. Hand movement ends
   // at touchdown, not at camera reset. Resume navigation but keep care time paused.
   if(h.released)updateHamster(root,dt,false,0)
   else if(phase!=='snack-eat')animateHamsterSculpt(p,{...h.agent,...pet,terrain:null,tube:null,wheelPhase:null,hidePhase:null,phase:'perform',behavior:eating?'eat':'rest',heading,walking,stride:h.elapsed*8,clock:(motion?.clock||0)+h.elapsed,bob:0},dt)
   if(phase!=='held'&&phase!=='snack-eat'){setHoldCamera(h,cameraTarget,cameraMix);if(phase==='return'&&h.returnFrom){observationCamera.position.copy(h.returnFrom.clone().lerp(observationCamera.position,k));observationControls.target.copy(h.returnTarget.clone().lerp(observationControls.target,k));observationCamera.lookAt(observationControls.target)}}
   if(showLeft&&['lift','held','return','handover'].includes(phase))seatHamsterOnPalm(root,p,h.left)
   const touch=h.touch
   if(touch?.kind==='pet'&&phase==='held'){
    touch.t+=dt;petHamsterGently(root,p,h.right,touch.t);if(touch.t>1.2&&!touch.committed)touch.committed=habitatCareCommand(root,'affection',h.id).ok;
    if(touch.t>=4.72){h.right.visible=false;h.touch=null;refreshObservationHud(true)}
   }
   if(touch?.kind==='snack'&&phase==='snack-eat'){
    const feed=anatomicalFeeder.pose(root,p,h.left,h.elapsed);
    frameSnack(h,p,root,feed,dt)
    if(h.elapsed>=6.84&&!touch.committed)touch.committed=habitatCareCommand(root,'hand-snack',{id:h.id,style:touch.style}).ok;
   }
   if(q>=1&&phase!=='held'){
    const next={focus:'opening',opening:'approach',approach:'board',board:'lift',lift:'held','snack-lower':'snack-step','snack-step':'snack-eat','snack-eat':'held','snack-reboard':'snack-lift','snack-lift':'held',return:'handover',handover:'disembark',disembark:'withdraw',withdraw:'closing',closing:'unfocus'}[phase]
    if(!next){const exit=h.exitAfter;removeHandVisual();if(exit)finishObservation();return}
    if(phase==='disembark')h.released=habitatCareCommand(root,'release',h.id).ok
    h.phase=next;h.elapsed=0;if(next==='held'){if(h.touch?.kind==='snack'){observationControls.enableRotate=true;anatomicalFeeder?.detach();h.touch=null}observationPanel.dataset.handReady='true';observationResize(false);lockHandOrbit(h,palmPet(outer));refreshObservationHud(true);if(h.returnWhenReady)startHandReturn()}else refreshObservationHud(true)
   }
  }
  function stopPointGuide(){
   if(guideState)observation?.root?.userData.hamsterMotion?.cancelGuide?.(guideState.id);guideState=null;
   if(guideMarker){guideMarker.removeFromParent();guideMarker.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});guideMarker=null}
   obGet('habitatStopGuide').hidden=true;delete observationPanel.dataset.guiding
  }
  function disposeDrop(drop){
   drop.removeFromParent();for(const o of drop.children){o.material.dispose();o.geometry.dispose()}
  }
  function markGuide(point,repeat){
   if(!guideMarker){guideMarker=new T.Group();guideMarker.name='Path ripples';observation.root.add(guideMarker)}
   if(repeat&&guideMarker.children.length){guideMarker.children.at(-1).userData.born=performance.now();return}
   while(guideMarker.children.length>=2)disposeDrop(guideMarker.children[0])
   for(const old of guideMarker.children){old.userData.latest=false;old.userData.born=performance.now()}
   const drop=new T.Group();drop.userData.born=performance.now();drop.userData.point=point;drop.userData.latest=true;
   const root=observation.root,world=root.userData.detailedWorld;
   const ray=new T.Raycaster(),origin=root.localToWorld(V(point.x,point.y+.012,point.z)),down=V(0,-1,0),surfaces=[];
   root.updateWorldMatrix(true,true);root.traverseVisible(o=>{if(o.isMesh&&(world?(o===world.terrain||o.userData.walkSurface||o.name==='actual animated water surface'):['deformable bedding surface','bedding surface'].includes(o.name)))surfaces.push(o)});
   ray.set(origin,down);const h=ray.intersectObjects(surfaces,false).find(h=>h.face&&(!h.object.material?.transparent||h.object.userData.walkSurface)&&root.worldToLocal(h.point.clone()).distanceTo(V(point.x,point.y,point.z))<.014);
   if(h){const q=root.worldToLocal(h.point.clone()),n=h.face.normal.clone().transformDirection(h.object.matrixWorld).transformDirection(root.matrixWorld.clone().invert());drop.userData.surface={x:q.x,y:q.y,z:q.z,normal:n.toArray()}}
   for(let i=0;i<4;i++){
    const ring=new T.Mesh(new T.RingGeometry(i===3?0:.86,1,44),new T.MeshBasicMaterial({color:[0x246f72,0xfff9db,0x63e1db,0xfff9db][i],transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false,depthTest:true,toneMapped:false}))
    ring.quaternion.setFromUnitVectors(V(0,0,1),drop.userData.surface?V(...drop.userData.surface.normal):V(0,1,0));ring.layers.enable(observationLayer);ring.raycast=()=>{};ring.renderOrder=101+i;drop.add(ring)
   }
   const path=new T.Shape()
   path.moveTo(0,0);path.bezierCurveTo(-.22,.32,-.53,.62,-.53,1);path.absarc(0,1,.53,Math.PI,0,true);path.bezierCurveTo(.53,.62,.22,.32,0,0)
   const hole=new T.Path();hole.absarc(0,1,.215,0,Math.PI*2,false);path.holes.push(hole)
   const pin=new T.Mesh(new T.ShapeGeometry(path,20),new T.MeshBasicMaterial({color:0xe4373c,transparent:true,side:T.DoubleSide,depthWrite:false,depthTest:true,toneMapped:false}))
   pin.layers.enable(observationLayer);pin.raycast=()=>{};pin.renderOrder=108;drop.add(pin);guideMarker.add(drop)
  }
  function animateDrops(root){
   if(!guideMarker)return
   const list=root.userData.hamsterMotion?.orders?.points||[],now=performance.now()
   for(const drop of [...guideMarker.children]){
    const pt=drop.userData.point,s0=drop.userData.surface,s=s0&&Math.hypot(s0.x-pt.x,s0.y-pt.y,s0.z-pt.z)<.018?s0:pt,age=(now-drop.userData.born)/1000
    drop.position.set(s.x,s.y+.001,s.z)
    const i=list.indexOf(pt),latest=drop.userData.latest&&i>=0;
    if(i<0||i<list.length-2){disposeDrop(drop);continue}
    const reduced=cozyReducedMotion(),r=latest?.016:.013
    drop.children.forEach((o,k)=>{
      if(k===4){
       o.visible=latest;if(!latest)return
       const size=clamp(observationCamera.position.distanceTo(drop.getWorldPosition(V()))*.018,.0045,.017)
       o.quaternion.copy(drop.getWorldQuaternion(new T.Quaternion()).invert()).multiply(observationCamera.quaternion)
       o.scale.setScalar(size);o.material.opacity=.9;return
      }
      const t=clamp((age-(k-1)*.12)/.8,0,1),fade=latest?1:.64
      o.scale.setScalar(k===0?r:k===3?.0025:reduced?r*.9:.007+.026*t)
      o.material.opacity=(k===0?.7:k===3?.85:reduced?.5:.75*(1-t))*fade
    })
   }
  }
  function guideSurface(e){
   const root=observation.root,world=root.userData.detailedWorld;careRayAt(e);
   const qa=location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa'),rect=cv.getBoundingClientRect();
   if(qa)window.__cozyGuideRayTrace={x:e.clientX,y:e.clientY,ndc:careNDC.toArray(),rect:[rect.x,rect.y,rect.width,rect.height],camera:observationCamera.position.toArray(),projection:observationCamera.projectionMatrix.elements.slice(),hit:null};
   // Pick walkable surfaces only. Decorative chips, coats, glass, and merged
   // scenery must never swallow a tap. The planner rejects solid footprints.
   let first=null;const surfaces=[]
   root.traverseVisible(o=>{
    if(o.isMesh&&(world?(o===world.terrain||o.userData.walkSurface):['deformable bedding surface','bedding surface'].includes(o.name)))surfaces.push(o)
   })
   for(const h of careRay.intersectObjects(surfaces,false)){
    const o=h.object;if(!o.isMesh||!h.face)continue;
    let hidden=false;for(let q=o;q&&q!==root;q=q.parent)if(!q.visible||q.userData.coat||q===guideMarker){hidden=true;break}if(hidden)continue;
    if(o.name==='actual animated water surface')return first;
    if(o.material?.transparent&&!o.userData.walkSurface)continue;
    if(o.isInstancedMesh&&['individual substrate chips','physical smooth path stones','catalog loose bedding particles','flower petals with separate centers','instanced curved textured leaves','individual sculpted snow drifts on pine branches'].includes(o.name))continue;
    if(qa)window.__cozyGuideRayTrace.hit={name:o.name,point:h.point.toArray(),normal:h.face.normal.clone().transformDirection(o.matrixWorld).y};
    const allowed=world?(o===world.terrain||o.userData.walkSurface):['deformable bedding surface','bedding surface'].includes(o.name);
    const slope=h.face.normal.clone().transformDirection(o.matrixWorld).y
     if(!allowed||!(slope>.20||o.userData.walkSurface&&o.material?.side===T.DoubleSide&&slope<-.20&&careRay.ray.direction.y<0))continue;
    const local=root.worldToLocal(h.point.clone());if(world?.lake&&Math.hypot((local.x-world.lake.center[0])/world.lake.rx,(local.z-world.lake.center[1])/world.lake.rz)<1&&o===world.terrain)return first;
    if(!first){first=local;if(!world)break;continue}
    // Ignore repeated triangles and the underside of the same plank.
    if(first.y-local.y>.016){first.below=local;break}
   }
   return first
  }
  function guideAt(e,captured=undefined){
   const root=observation.root,motion=root.userData.hamsterMotion,local=captured===undefined?guideSurface(e):captured,en=habitatLanguage()==='en';if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa'))window.__cozyLastGuideTap={x:e.clientX,y:e.clientY,local:local?.toArray()||null,id:guideState?.id};
   if(!local){carePanel.guideNotice(en?'Tap an open walking surface.':'請點選開放可行走的地面。',false);return}
   const result=motion?.requestGuide?.(guideState.id,local);if(window.__cozyLastGuideTap)window.__cozyLastGuideTap.result=result;
   if(!result?.ok){carePanel.guideNotice(result?.reason==='full'?(en?'Route full. Wait for the next stop.':'路線已滿，走完下一點再加。'):result?.reason==='busy'?(en?'Let this resident finish its current care or activity.':'讓牠先完成飲食或目前的活動。'):(en?'That spot cannot be reached. Try open ground.':'無法到達這個位置，請點選開放地面。'),false);return}
   dismissRefillCamera();markGuide(result.point,result.repeat);carePanel.guideNotice(local.below?(en?'Upper path · hold to target below':'已選上層 · 長按可選下方'):en?(result.queued?'Stop added to route':'Guiding to the marked spot'):(result.queued?'已加入路線':'正在前往標記'));paint()
  }
  function updateResidentHalo(){
   const root=observation?.root;if(!root)return
   if(guideState&&!habitatCareSnapshot().state.residents.some(p=>p.id===guideState.id))stopPointGuide();animateDrops(root)
   const a=root.userData.socialState?.agents.find(a=>a.id===selectedResidentId),p=a&&root.children.find(o=>o.name===a.id&&o.userData.coat)
   if(!p||!p.visible||arrangeRoot||holdVisual){if(residentHalo)residentHalo.visible=false;return}
   if(!residentHalo){residentHalo=new T.Mesh(new T.RingGeometry(.91,1,56),new T.MeshBasicMaterial({color:'#dcaa59',transparent:true,opacity:.92,side:T.DoubleSide,depthTest:true,depthWrite:false}));residentHalo.name='selected-resident-gold-halo';residentHalo.renderOrder=24;residentHalo.raycast=()=>{};residentHalo.layers.enable(observationLayer)}
   if(residentHalo.parent!==root)root.add(residentHalo)
   const up=new T.Vector3(...(holdVisual?.id===a.id?[0,1,0]:a.tube?.up||a.terrain?.up||[0,1,0])).normalize(),radius=a.radius+.010
   residentHalo.scale.set(radius,radius,1);residentHalo.position.copy(p.position).addScaledVector(up,.003);residentHalo.quaternion.setFromUnitVectors(V(0,0,1),up);residentHalo.visible=true
  }
  function restoreArrangement(){
   if(!arrangeRoot)return
   habitatCareCommand(arrangeRoot,'arrange-end');
   for(const [o,visible] of arrangeShells)o.visible=!habitatCareSnapshot().state.layout.catalog&&visible;arrangeShells=[]
   if(arrangeGrid){arrangeGrid.parent?.remove(arrangeGrid);arrangeGrid.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});arrangeGrid=null}
   for(const id of ['food','water','toy'])applySupplyPose(arrangeRoot,id,supplyPosition(habitatCareSnapshot().state.layout,id))
   arrangeRoot=null;arrangePerspective=null;arrangeKey='';if(careOutline)careOutline.visible=false
   observationPanel.dataset.arranging='false'
   if(arrangeCamera&&observation?.phase==='active'&&observationControls){observationFit=arrangeCamera.fit;observationCamera.up.copy(arrangeCamera.up);observationCamera.position.copy(arrangeCamera.position);observationControls.target.copy(arrangeCamera.target);observationControls.enabled=true;observationCamera.lookAt(observationControls.target);observationResize(false)}
   arrangeCamera=null;careDrag=null
  }
  function drawArrangeGrid(id){
   if(!observation||!arrangeRoot)return
   const key=id+JSON.stringify(habitatCareSnapshot().state.layout);if(key===arrangeKey)return;arrangeKey=key
   if(arrangeGrid){arrangeGrid.parent?.remove(arrangeGrid);arrangeGrid.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}
   const g=new T.Group();g.name='care-arrange-grid';arrangeRoot.add(g);arrangeGrid=g
   const lines=[];for(let i=-22;i<=22;i++)lines.push(i*.01,.04,-.129,i*.01,.04,.129);for(let i=-12;i<=12;i++)lines.push(-.226,.04,i*.01,.226,.04,i*.01)
   const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(lines,3))
   g.add(new T.LineSegments(geom,new T.LineBasicMaterial({color:0x8d826e,transparent:true,opacity:.30,depthWrite:false})))
   const walls=[];for(const o of habitatObstacles(habitatCareSnapshot().state.layout)){if(o.name===({food:'food bowl',water:'water bottle base',toy:'wood chew toy'})[id])continue;const [a,b]=o.x,[c,d]=o.z;for(const [x,z,u,v] of [[a,c,b,c],[b,c,b,d],[b,d,a,d],[a,d,a,c]])walls.push(x,.043,z,u,.043,v)}
   const border=new T.BufferGeometry();border.setAttribute('position',new T.Float32BufferAttribute(walls,3));g.add(new T.LineSegments(border,new T.LineBasicMaterial({color:0xb07a66,transparent:true,opacity:.70,depthTest:false,depthWrite:false})))
   const slots=carePanel.slots(),dots=[];for(const p of slots)dots.push(p.x,.045,p.z)
   const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(dots,3));g.add(new T.Points(pg,new T.PointsMaterial({color:0x467957,size:.009,sizeAttenuation:true,transparent:true,opacity:.85,depthTest:false,depthWrite:false})))
   g.traverse(o=>{o.layers.enable(observationLayer);o.raycast=()=>{};o.renderOrder=15})
  }
  function applyArrangeMode(id,draft){
   if(id&&followState)stopResidentFollow(true)
   if(!id||observation?.phase!=='active'){restoreArrangement();if(observation?.phase==='active')paint();return}
   if(!arrangeRoot){
    if(refillShot){const saved=refillShot.saved;observationCamera.position.copy(saved.p);observationControls.target.copy(saved.target);observationCamera.up.copy(saved.up);refillShot=null;delete observationPanel.dataset.refilling}
    if(!habitatCareCommand(observation.root,'arrange-start').ok)return;
    arrangeRoot=observation.root;arrangeCamera={position:observationCamera.position.clone(),target:observationControls.target.clone(),up:observationCamera.up.clone(),fit:observationFit}
    for(const o of arrangeRoot.children.filter(o=>!habitatCareSnapshot().state.layout.catalog&&(o.name==='complete-hollow-tunnel'||o.name==='Dream Carnival Village — approved B'))){arrangeShells.push([o,o.visible]);o.visible=false}
    observationControls.enabled=false;observationPanel.dataset.arranging='true';observationResize(true)
   }
   const perspective=id==='cage';observationControls.enabled=perspective;if(perspective!==arrangePerspective){arrangePerspective=perspective;observationResize(true)}if(perspective){if(arrangeGrid)arrangeGrid.visible=false;if(careOutline)careOutline.visible=false}else{drawArrangeGrid(id);if(arrangeGrid)arrangeGrid.visible=true;updateCareOutline()}observationLabel();paint()
  }
  function updateCareOutline(){
   const supply=carePanel.editSupply
   if(!supply||supply==='cage'||!observation){if(careOutline)careOutline.visible=false;return}
   const custom=!!habitatCareSnapshot().state.layout.catalog,o=observation.root.getObjectByName((custom?'catalog-':'care-')+supply);if(!o){if(careOutline)careOutline.visible=false;return}
   if(!custom)for(const id of ['food','water','toy'])applySupplyPose(observation.root,id,supplyPosition(habitatCareSnapshot().state.layout,id))
   const draft=carePanel.draft;if(!custom&&draft?.position)applySupplyPose(observation.root,supply,draft.position)
   if(!o.visible){if(careOutline)careOutline.visible=false;return}
   if(!careOutline){careOutline=new T.BoxHelper(o,0xb88c62);careOutline.material.depthTest=false;careOutline.material.transparent=true;careOutline.material.opacity=.78;careOutline.layers.set(observationLayer);observationScene.add(careOutline)}
   careOutline.setFromObject(o);careOutline.material.color.set(carePanel.draft?(carePanel.draft.ok?0x4f805f:0xb45045):0xb88c62);careOutline.visible=true
  }
  obGet('habitatPhoto').onclick=()=>{
   if(observation?.phase!=='active')return
   observation.snapshot=true;paint()
  }
  function saveHabitatFrame(){
   const en=habitatLanguage()==='en'
   renderer.domElement.toBlob(blob=>{
    if(!blob){carePanel.guideNotice(en?'Photo unavailable':'暫時無法拍照',false);return}
    const link=document.createElement('a'),url=URL.createObjectURL(blob)
    link.href=url;link.download='Cozy-'+Date.now()+'.jpg';link.click()
    setTimeout(()=>URL.revokeObjectURL(url),30000)
   },'image/jpeg',.94)
  }
  function observationLabel(){
   if(!observation)return
   observationPanel.querySelector('#leaveHabitat b').textContent=t('返回小窩')
   observationPanel.querySelector('.habitatTitle strong').textContent=holdVisual?(habitatLanguage()==='en'?'Palm observation':'手上觀察'):(habitatLanguage()==='en'?'Hamster house':'倉鼠小屋');observationPanel.querySelector('.habitatTitle strong').dataset.arrange=habitatLanguage()==='en'?'Residents resting':'住客休息中'
   const active=observation.phase==='active',count=active?habitatCareSnapshot().state.residents.length:observation.root.children.filter(o=>o.userData.coat).length
   obGet('habitatResidents').querySelector('b').textContent=count+'/30 '+t('位小住客')
   const photo=obGet('habitatPhoto')
   photo.hidden=!active||!!holdVisual||carePanel.view!=='care'||observationPanel.dataset.tutorial==='true'||!!followState||!!guideState
   photo.textContent=habitatLanguage()==='en'?'Photo':'拍照'
   obGet('habitatGesture').textContent=active?(holdVisual?(habitatLanguage()==='en'?'Drag to orbit · pinch to zoom · return when ready':'拖動環視 · 雙指縮放 · 完成後放回小屋'):carePanel.editSupply?(carePanel.editSupply==='cage'?(habitatLanguage()==='en'?'Habitat preview':'場景預覽'):(habitatLanguage()==='en'?'Floor grid · tap green spots · confirm or cancel':'地面格點 · 點綠色位置 · 確認或取消')):(habitatLanguage()==='en'?'Tap a hamster · drag to orbit · pinch to zoom':'輕點倉鼠互動 · 拖動旋轉 · 雙指縮放')):t(observation.phase==='returning'?'回到小窩中…':'正在靠近小小世界…')
   const status=observationPanel.querySelector('.habitatTitle small'),clock=active?habitatCareSnapshot().state:null,showClock=!!clock&&!holdVisual&&carePanel.view==='care'&&(clock.paused||clock.speed!=='1x');status.textContent=showClock?(clock.paused?(habitatLanguage()==='en'?'Time paused':'時間已暫停'):(habitatLanguage()==='en'?'Game time ':'遊戲時間 ')+clock.speed):'COZY ROOM';observationPanel.dataset.clockStatus=String(showClock)
   if(selectedResidentId&&!guideState&&!followState&&!currentHeld()&&carePanel.view!=='layout')obGet('habitatGesture').textContent=habitatLanguage()==='en'?'Tap the ground to move':'點地面就能走過去'
   const stop=obGet('habitatStopFollow');stop.hidden=!followState;const gs=obGet('habitatStopGuide');gs.hidden=!guideState;if(guideState){const en=habitatLanguage()==='en',n=observation.root.userData.hamsterMotion?.orders?.points.length||0;
    gs.textContent=(en?'Cancel guide':'取消引導')+(n?' · '+n:'')
    obGet('habitatGesture').textContent=en?'Tap to add stops':'連點地面排路線';observationPanel.dataset.guiding='true'}
   if(followState){observationPanel.querySelector('.habitatTitle strong').textContent=habitatLanguage()==='en'?'Following':'跟隨觀察';stop.textContent=habitatLanguage()==='en'?'← Wide view':'← 返回全景';stop.setAttribute('aria-label',stop.textContent)}
   observationPanel.dataset.following=String(!!followState)
   observationPanel.dataset.phase=observation.phase;observationPanel.dataset.handPhase=holdVisual?.phase||''
   if(observation.warming)obGet('habitatGesture').textContent=habitatLanguage()==='en'?'Preparing 3D materials…':'正在準備場景材質…';
   if(active)carePanel.render()
  }
  function makeObservationDecor(){
   if(observationDecor)return observationDecor
   const g=new T.Group();g.name='habitat observation presentation';g.layers.set(observationLayer)
   const hemi=new T.HemisphereLight('#fff8eb','#937e68',.83),key=new T.DirectionalLight('#fff0db',1.94),fill=new T.DirectionalLight('#dceaf7',.48),rim=new T.DirectionalLight('#f8eacb',.58)
   for(const o of [hemi,key,fill,rim,key.target,fill.target,rim.target]){o.layers.set(observationLayer);g.add(o)}
   // The table fades into the matching background at its distant edges,
   // eliminating the distracting hard horizon while retaining wood grain.
   const floor=new T.Mesh(new T.PlaneGeometry(4.6,4.6),new T.MeshBasicMaterial({map:studioTableTexture(),toneMapped:false}));floor.layers.set(observationLayer);floor.rotation.x=-Math.PI/2;g.add(floor)
   const contact=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:studioShadowTexture(),transparent:true,opacity:.77,depthWrite:false,toneMapped:false}));contact.layers.set(observationLayer);contact.rotation.x=-Math.PI/2;g.add(contact);observationScene.add(g);observationDecor={g,hemi,key,fill,rim,floor,contact};return observationDecor
  }
  function placeObservationDecor(){const o=makeObservationDecor(),b=observation.plan.box,c=observation.plan.center,s=observation.plan.size
   // Art-directed but physically consistent studio lighting per storybook:
   // one soft daylight key, a reflected fill and gentle silhouette rim.
   const theme=observation.root.userData.detailedWorld?.id,styles={cream:['#fff3de','#a39177','#fff0d0','#dce8ed','#ffe5bd',1.62,.60,.49,.70,.94],forest:['#f6f3d8','#73836c','#fff0c8','#c3dbcb','#e9e3bb',1.65,.56,.44,.70,.92],desert:['#fff1d4','#a57c60','#ffd7a1','#c4d3de','#f8c88d',1.78,.58,.42,.69,.93],rainforest:['#e2ebca','#667f66','#f4e7b6','#c1dccf','#c7df9a',1.60,.58,.49,.68,.92],circus:['#fff0d8','#997b70','#ffe6bf','#d9ddef','#f8d0a5',1.70,.62,.45,.72,.94],snow:['#e7efff','#8b9caf','#fff3dc','#c5dcf6','#dce9ff',1.62,.59,.50,.73,.98],lake:['#e7f4f1','#7b9a9d','#fff1d7','#bddfe6','#a9dbe2',1.66,.59,.52,.72,.95]};const a=styles[theme]||styles.cream;
   o.hemi.color.set(a[0]);o.hemi.groundColor.set(a[1]);o.key.color.set(a[2]);o.fill.color.set(a[3]);o.rim.color.set(a[4]);o.key.intensity=a[5];o.hemi.intensity=a[6];o.fill.intensity=a[7];o.rim.intensity=a[8];o.exposure=a[9];
   o.floor.position.set(c.x,b.min.y-.006,c.z);o.contact.position.set(c.x+.035,b.min.y-.002,c.z-.015);o.contact.scale.set(s.x*1.35,s.z*1.55,1)
   o.key.castShadow=!!observation.root.userData.detailedWorld;if(o.key.castShadow){o.key.shadow.mapSize.set(1024,1024);Object.assign(o.key.shadow.camera,{left:-.65,right:.65,top:.65,bottom:-.65,near:.05,far:4});o.key.shadow.camera.updateProjectionMatrix();o.key.shadow.normalBias=.001;o.key.shadow.bias=-.0002;o.key.shadow.autoUpdate=false;o.key.shadow.needsUpdate=true}o.key.position.copy(c).add(V(-.8,1.6,1.2));o.key.target.position.copy(c);o.fill.position.copy(c).add(V(1.3,.7,-.5));o.fill.target.position.copy(c);o.rim.position.copy(c).add(V(-.25,.62,-.65));o.rim.target.position.copy(c);o.g.updateMatrixWorld(true)
  }
  function observationResize(reset=false){
   if(observation?.phase!=='active')return
   const old=observationFit,w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight),a=Math.max(.32,w/h),c=observation.plan.center
   const panel=carePanel.element.getBoundingClientRect(),portrait=w<h,bottomCard=observationPanel.dataset.handReady==='true',rail=portrait||bottomCard||!panel.width?0:panel.width+28
   const area=host.getBoundingClientRect(),hud=observationPanel.querySelector('.careQuickHud'),quick=hud&&!hud.hidden&&hud.offsetWidth
   const arrange=!!arrangeRoot&&carePanel.editSupply!=='cage'
   const left=!portrait&&quick&&w>690?hud.getBoundingClientRect().right-area.left+10:0
   const suppliesBelow=portrait&&quick&&hud.getBoundingClientRect().top>area.top+h*.4
   const top=portrait&&quick&&!suppliesBelow?Math.max(110,hud.getBoundingClientRect().bottom-area.top+4):portrait?122:68
   const bottom=suppliesBelow?area.bottom-hud.getBoundingClientRect().top+50:portrait&&panel.height?Math.max(90,area.bottom-panel.top+(arrange?9:43)):portrait?119:h<530?68:95
   const availW=Math.max(120,w-rail-left-16),availH=Math.max(92,h-top-bottom)
   observationCamera.aspect=a;const handOffset=bottomCard&&holdVisual?(h-(panel.height?panel.top-area.top:h-88)-(portrait?114:62))/2:null
   observationCamera.setViewOffset(w,h,(rail-left)/2,handOffset??(bottom-top)/2,w,h);observationCamera.updateProjectionMatrix()
   const tan=Math.tan(observationCamera.fov*Math.PI/360)
   const dw=observation.root.userData.detailedWorld
   const scale=observation.root.getWorldScale(V())
   const ew=.558*scale.x,ed=.344*scale.z,eh=(dw?.45:.317)*scale.y
   // Solve the perspective fit in screen space. Top-down editing only
   // needs the footprint; reserve front clearance for orbiting viewpoints.
   const breadth=arrange?ew:Math.hypot(ew,ed)
   const rise=arrange?ed:eh*.94+ed*.46
   observationFit=(arrange?eh*.34:ed*.55)+Math.max(breadth*h/(availW*2*tan),rise*h/(availH*2*tan))*1.04
   if(followState&&!holdVisual){observationControls.minDistance=.083;observationControls.maxDistance=.80;return}
   if(holdVisual){if(['held','snack-eat'].includes(holdVisual.phase))lockHandOrbit(holdVisual,{...holdVisual.geometry.outer,y:holdVisual.geometry.outer.y+.014,z:holdVisual.geometry.outer.z+.023});return}
   const arranging=!!arrangeRoot&&carePanel.editSupply!=='cage';const direction=arranging?V(0,1,0):reset?observation.plan.front.clone().addScaledVector(observation.plan.right,.58).add(V(0,.47,0)).normalize():observationCamera.position.clone().sub(c).normalize()
   const distance=reset||arranging?observationFit:clamp(observationCamera.position.distanceTo(c)/Math.max(.01,old),.41,2.25)*observationFit
   observationCamera.up.copy(arranging?observation.plan.front.clone().negate():V(0,1,0));observationCamera.position.copy(c).addScaledVector(direction,distance);observationCamera.lookAt(c)
   if(observationControls){observationControls.minDistance=observationFit*.41;observationControls.maxDistance=observationFit*2.25;observationControls.target.copy(c);if(!arranging)observationControls.update()}
  }
  function refreshObservationHud(force=false){
   if(observation?.root?.userData.hamsterMotion?.takeGuideFailure?.())carePanel.guideNotice(habitatLanguage()==='en'?'Path blocked. Pick another spot.':'通道仍被佔用，請改選其他落點。',false)
   const failed=observation?.root?.userData.hamsterMotion?.takeHoldFailure?.();if(failed)carePanel.guideNotice(habitatLanguage()==='en'?'The way to the door is blocked. Try picking up again shortly.':'通往門口的路被擋住了，請稍候再捧起。',false);
   if(observation?.phase!=='active')return
   if(guideState&&!observation.root.userData.hamsterMotion?.orders)stopPointGuide()
   const now=performance.now();if(force||now-lastObservationHudAt>=200){lastObservationHudAt=now;observationLabel();updateCareOutline()}
  }
  function dismissRefillCamera(){
   if(!refillShot)return
   const {p,target,up}=refillShot.saved
   observationCamera.position.copy(p);observationCamera.up.copy(up)
   observationControls.target.copy(target);observationControls.enabled=true
   refillShot=null;delete observationPanel.dataset.refilling
   observationControls.update()
  }
  function updateRefillCamera(){
   if(!observation||!observationControls||currentHeld()||guideState||arrangeRoot)return
   const root=observation.root,id=Object.keys(root.userData.careRefills||{})[0],effect=id&&root.userData.careRefills[id],now=performance.now()
   if(effect){
    if(!refillShot)refillShot={saved:{p:observationCamera.position.clone(),target:observationControls.target.clone(),up:observationCamera.up.clone()},id:null}
    const shotKey=id+':'+(effect.stationIndex||0);if(refillShot.id!==shotKey){refillShot.id=shotKey;refillShot.from=observationCamera.position.clone();refillShot.fromTarget=observationControls.target.clone();refillShot.returnAt=null}
    const world=root.userData.detailedWorld,entry=world?.[id+'Stations']?.[effect.stationIndex||0]||null,station=entry?.site||world?.[id+'Site']||supplyPosition(habitatCareSnapshot().state.layout,id),target=root.localToWorld(V(station.x,(id==='food'?.110:.177)+(world?(entry?.model||world[id]).position.y+.108:0),station.z)),dir=observation.plan.front.clone().addScaledVector(observation.plan.right,.16).add(V(0,id==='water'?1.12:.70,0)).normalize(),rad=Math.max(.23,observationFit*.48),to=target.clone().addScaledVector(dir,rad),mix=smoothStep(effect.time/.55)
    observationControls.enabled=false;observationCamera.position.copy(refillShot.from.clone().lerp(to,mix));observationControls.target.copy(refillShot.fromTarget.clone().lerp(target,mix));observationCamera.up.set(0,1,0);observationCamera.lookAt(observationControls.target);observationPanel.dataset.refilling='true'
   }else if(refillShot){
    if(!refillShot.returnAt){refillShot.returnAt=now;refillShot.from=observationCamera.position.clone();refillShot.fromTarget=observationControls.target.clone()}
    const k=smoothStep((now-refillShot.returnAt)/520),s=refillShot.saved;observationCamera.position.copy(refillShot.from.clone().lerp(s.p,k));observationControls.target.copy(refillShot.fromTarget.clone().lerp(s.target,k));observationCamera.up.copy(s.up);observationCamera.lookAt(observationControls.target)
    if(k>=1){refillShot=null;observationControls.enabled=true;observationControls.update();delete observationPanel.dataset.refilling;if(selectedResidentId&&!followState)startResidentFollow(selectedResidentId)}
   }
  }
  const framingWorlds=new WeakMap()
  function followFraming(p){
   const root=observation.root,world=root.userData.detailedWorld
   const target=root.localToWorld(p.position.clone().add(V(0,.022*p.scale.x/.58,0)))
   p.updateWorldMatrix(true,false)
   const facing=V(0,0,1).transformDirection(p.matrixWorld);facing.y=0;facing.normalize()
   const front=observation.plan.front.clone();front.y=0;front.normalize()
   const lower=world?.id==='lake'&&p.position.y<.09, portrait=host.clientWidth<host.clientHeight
   const radius=portrait?.213:.265
   const left=facing.clone().applyAxisAngle(V(0,1,0),.76),right=facing.clone().applyAxisAngle(V(0,1,0),-.76)
   const dirs=(left.dot(front)>=right.dot(front)?[left,right]:[right,left]).concat([front,facing,left.clone().negate(),right.clone().negate()])
   if(!world){const dir=dirs[0];dir.y=.30;return {target,dir:dir.normalize(),radius}}
   let blockers=framingWorlds.get(world)
   if(!blockers){
    const boxes=world.sightObstacles||world.walkObstacles.map(([x,y,z,u,v,w])=>new T.Box3(V(x,y,z),V(u,v,w)))
    const surfaces=[];world.root.traverse(o=>{if(o.isMesh&&(o===world.terrain||o.userData.walkSurface))surfaces.push(o)})
    blockers={boxes,surfaces};framingWorlds.set(world,blockers)
   }
   const ray=new T.Raycaster(),center=world.root.worldToLocal(target.clone()),hit=V()
   // Check the face and both sides of the silhouette before settling on a view.
   ray.layers.enableAll()
   for(const height of lower?[.09,.19,.29]:[.32,.46,.15,.73,1.08]){
    for(const candidate of dirs){
     const dir=candidate.clone();dir.y=height;dir.normalize()
     const eye=target.clone().addScaledVector(dir,radius),from=world.root.worldToLocal(eye.clone()),toward=center.clone().sub(from),distance=toward.length()
     const local=new T.Ray(from,toward.normalize())
     const edge=V(-local.direction.z,0,local.direction.x).normalize().multiplyScalar(.012*p.scale.x/.58)
     const blocked=offset=>{
      local.origin.copy(from).addScaledVector(edge,offset)
      return blockers.boxes.some(box=>local.intersectBox(box,hit)&&hit.distanceTo(local.origin)<distance-.010)
     }
     if(blocked(0)||blocked(1)||blocked(-1))continue
     ray.set(eye,target.clone().sub(eye).normalize());ray.far=radius*.91
     if(!ray.intersectObjects(blockers.surfaces,false).length)return {target,dir,radius}
    }
   }
   const dir=dirs[0];dir.y=lower?.09:.46;return {target,dir:dir.normalize(),radius}
  }
  function startResidentFollow(id){
   if(!observationControls||currentHeld()||arrangeRoot||refillShot)return false
   const p=observation.root.children.find(o=>o.name===id&&o.userData.coat);if(!p)return false
   const framing=followFraming(p);followState={id,last:performance.now(),elapsed:0,framing,nextSurvey:performance.now()+850,anchor:framing.target.clone(),layer:framing.target.y};observationControls.minAzimuthAngle=-Infinity;observationControls.maxAzimuthAngle=Infinity;observationControls.minDistance=.083;observationControls.maxDistance=.80;observationPanel.dataset.following='true'
   if(cozyReducedMotion()&&p.visible){observationControls.target.copy(framing.target);observationCamera.position.copy(framing.target).addScaledVector(framing.dir,framing.radius);observationCamera.lookAt(framing.target);followState.elapsed=2}
   refreshObservationHud(true);paint();return true
  }
  function stopResidentFollow(recenter=false){
   if(!followState)return;followState=null;delete observationPanel.dataset.following;obGet('habitatStopFollow').hidden=true
   if(observationControls){observationControls.minDistance=observationFit*.41;observationControls.maxDistance=observationFit*2.25;if(recenter&&observation?.phase==='active')observationResize(true)}
   refreshObservationHud(true);paint()
  }
  function updateFollowCamera(){
   const f=followState;if(!f||!observationControls||arrangeRoot||holdVisual||refillShot)return
   const person=habitatCareSnapshot().state.residents.find(p=>p.id===f.id);if(!person){stopResidentFollow(true);return}
   const pet=observation.root.children.find(o=>o.name===f.id&&o.userData.coat),now=performance.now(),dt=Math.max(0,Math.min(.1,(now-f.last)/1000));f.last=now;f.elapsed+=dt
   if(!pet?.visible)return
   const target=observation.root.localToWorld(pet.position.clone().add(V(0,.022*pet.scale.x/.58,0))),prior=observationControls.target.clone(),next=trackPoint(prior,target,dt),offset=observationCamera.position.clone().sub(prior)
   // Smoothly approach the chosen individual; after the initial approach
   // the player can orbit or zoom while the tracking anchor follows them.
   if(!f.manual&&now>=f.nextSurvey&&(Math.abs(target.y-f.layer)>.025||target.distanceTo(f.anchor)>.08)){
    const view=followFraming(pet)
    f.anchor.copy(target);f.layer=target.y;f.nextSurvey=now+1100
    if(view.dir.dot(f.framing.dir)<.85){f.framing=view;f.elapsed=0}
   }
   if(f.elapsed<1.6&&!f.manual){
    const {radius,dir}=f.framing,d=offset.length()
    offset.normalize().lerp(dir,followAmount(dt,.42)).normalize().multiplyScalar(d+(radius-d)*followAmount(dt,.32))
   }
   observationControls.target.copy(next);observationCamera.position.copy(next).add(offset);observationCamera.lookAt(next);observationCamera.updateMatrixWorld(true)
  }
  // Never queue another expensive cage draw behind an unfinished one.
  // Poll the WebGL2 fence with a zero timeout. Input and DOM keep running,
  // camera changes coalesce, and the visible motion advances only when a
  // frame can be submitted. No geometry, color, or device data is altered.
  function configureObservationGPU(job){
   const gl=renderer.getContext();let software=false;
   try{const ext=gl.getExtension('WEBGL_debug_renderer_info'),name=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'';software=/swiftshader|llvmpipe|software|softpipe/i.test(String(name))}catch{}
   job.softwareGPU=software;job.baseRatio=renderer.getPixelRatio();job.gpuFenceDisabled=software;job.renderInterval=software?100:0;
   job.shadowMode=!software&&detailFrameSpan<110;
   // Slow/CPU-only WebGL gets a bounded dynamic pixel budget. Geometry,
   // texture maps and close-up skin remain unchanged. Home restores DPR.
   if(software&&job.baseRatio>.8){job.reducedPixelRatio=true;renderer.setPixelRatio(Math.max(.8,job.baseRatio*.80))}
  }
  function reduceObservationGPU(job){
   if(!job||job.reducedGPU)return;job.reducedGPU=true;job.shadowMode=false;job.shadowWarmNeeded=true;job.renderInterval=Math.max(job.renderInterval||0,75);
   if(!job.reducedPixelRatio&&job.baseRatio>.9){job.reducedPixelRatio=true;renderer.setPixelRatio(Math.max(.85,job.baseRatio*.80))}
  }
  function observationGPUReady(job=observation){
   if(!job?.gpuFence)return true
   const gl=renderer.getContext()
   try{const value=gl.clientWaitSync(job.gpuFence,gl.SYNC_FLUSH_COMMANDS_BIT,0);if(value===gl.TIMEOUT_EXPIRED){
     // Never let one tardy or unreliable sync permanently freeze the
     // visible canvas. Drop back to coalesced bounded rendering.
     if(performance.now()-job.gpuStarted>850){gl.deleteSync(job.gpuFence);job.gpuFence=null;job.gpuFenceDisabled=true;reduceObservationGPU(job);return true}
     return false;
    }gl.deleteSync(job.gpuFence);job.gpuFence=null;if(value===gl.WAIT_FAILED){job.gpuFenceDisabled=true;return true}
    const elapsed=performance.now()-(job.gpuStarted||performance.now());job.completedFrames=(job.completedFrames||0)+1;job.gpuFrameMs=elapsed;
    job.slowGPU=elapsed>110?(job.slowGPU||0)+1:0;
    // Browser rAF can remain fast while the GPU is late. Apply the prior
    // low-performance shadow policy using real completed draw times, once.
    if(elapsed>450||job.slowGPU>=2)reduceObservationGPU(job)
    return true}catch{job.gpuFence=null;job.gpuFenceDisabled=true;return true}
  }
  function sealObservationFrame(job){
   if(!job||job.gpuFenceDisabled)return
   const gl=renderer.getContext()
   if(typeof gl.fenceSync!=='function'||typeof gl.clientWaitSync!=='function'){job.gpuFenceDisabled=true;return}
   try{job.gpuStarted=performance.now();job.gpuFence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()}catch{job.gpuFence=null;job.gpuFenceDisabled=true}
  }
  function warmObservationPrograms(){
   const job=observation;if(!job||job.phase!=='active'||typeof renderer.compileAsync!=='function')return
   const token=(job.warmToken||0)+1;job.warmToken=token;job.warmStart=performance.now();job.warming=true;observationPanel.setAttribute('aria-busy','true');observationLabel()
   // Show the existing feedback first. compileAsync waits for the browser's
   // shader compiler without making every rotate/zoom handler perform it.
   function prepare(){
    if(observation!==job||job.warmToken!==token||job.phase!=='active')return
    if(!observationGPUReady(job)){
     // A blocked graphics driver must not hold the UI in a permanent
     // preparing state. Keep its existing nonblocking frame gate.
     if(performance.now()-job.warmStart<4000){setTimeout(prepare,25);return}
     job.warming=false;observationPanel.removeAttribute('aria-busy');observationLabel();paint();return
    }
    job.shadowWarmNeeded=false;
    const clip=renderer.clippingPlanes,shadow=renderer.shadowMap.enabled,exposure=renderer.toneMappingExposure;
    let task;try{renderer.clippingPlanes=[];renderer.shadowMap.enabled=!!job.root.userData.detailedWorld&&job.shadowMode!==false;renderer.toneMappingExposure=job.root.userData.detailedWorld?(observationDecor?.exposure??.95):.82;task=renderer.compileAsync(observationScene,observationCamera)}catch(e){console.warn('Observation warmup',e)}finally{renderer.clippingPlanes=clip;renderer.shadowMap.enabled=shadow;renderer.toneMappingExposure=exposure}
    // Release promptly even if a browser cannot report parallel compilation.
    const timeout=new Promise(resolve=>setTimeout(resolve,3500));
    Promise.race([Promise.resolve(task).catch(e=>console.warn('Observation warmup',e)),timeout]).then(()=>{
     if(observation!==job||job.warmToken!==token||job.phase!=='active')return
     job.warming=false;observationPanel.removeAttribute('aria-busy');observationLabel();paint()
    })
   }
   setTimeout(prepare,0)
  }
  function waitThemeFrame(signal){
   const job=observation
   return new Promise((resolve,reject)=>{
    const fail=()=>finish(false)
    const deadline=setTimeout(fail,12000)
    function finish(ok){
     clearTimeout(deadline)
     signal.removeEventListener('abort',fail)
     if(job?.themeFrameDone===finish)delete job.themeFrameDone
     if(ok)resolve();else reject(Error('Habitat frame unavailable'))
    }
    if(!job||signal.aborted){fail();return}
    signal.addEventListener('abort',fail,{once:true})
    job.themeFrameDone=finish;paint()
   })
  }
  function renderHabitatObservation(){
   if(!observation||observation.phase!=='active')return false
   if(observation.warming)return true
   if(observation.renderInterval&&performance.now()-(observation.lastDrawStart||0)<observation.renderInterval){if(!observation.throttleTimer){const job=observation;job.throttleTimer=setTimeout(()=>{job.throttleTimer=0;if(observation===job&&job.phase==='active')paint()},Math.max(1,job.renderInterval-(performance.now()-(job.lastDrawStart||0))))}return true}
   if(!observationGPUReady()){paint();return true}
   if(observation.shadowWarmNeeded){observation.shadowWarmNeeded=false;warmObservationPrograms();return true}
   if(nodes.get(observation.id)!==observation.root){finishObservation(true);return false}
   // Static lagoon is already on the observation layer. Only newly inserted
   // residents/heart/farewell nodes require enabling, and HUD updates are
   // independent of animated frames.
   for(const o of observation.root.children)if(!o.layers.isEnabled(observationLayer))o.traverse(m=>m.layers.enable(observationLayer))
   if(observation.shadowMode&&detailFrameSpan>110){
    if(!observation.slowSince)observation.slowSince=performance.now()
    else if(!holdVisual&&performance.now()-observation.slowSince>1800){observation.shadowMode=false;observation.slowSince=0;warmObservationPrograms();return true}
   }else observation.slowSince=0
   observation.root.userData.choosingPair=carePanel.choosingPair;updateHandPresentation();updateRefillCamera();updateFollowCamera();updateResidentHalo();refreshObservationHud()
   if(observation.warming)return true
   if(typeof setAnatomicalRenderSize==='function')setAnatomicalRenderSize(observation.root,observationCamera,host.clientHeight,[selectedResidentId,followState?.id,holdVisual?.id])
   if(!observation.root.userData.detailedWorld)studioShadows?.sync(habitatCareSnapshot().state.layout,observation.root.userData.socialState?.agents,holdVisual?.released?null:holdVisual?.id,!!arrangeRoot)
   if(carePanel.editSupply)updateCareOutline()
   const clipping=renderer.clippingPlanes,exposure=renderer.toneMappingExposure,shadows=renderer.shadowMap.enabled,dirty=renderer.shadowMap.needsUpdate
   const detail=!!observation.root.userData.detailedWorld;renderer.toneMappingExposure=detail?(observationDecor?.exposure??.95):.82;renderer.clippingPlanes=[];renderer.shadowMap.enabled=detail&&observation.shadowMode!==false;if(renderer.shadowMap.enabled&&performance.now()-(observation.lastShadow||0)>170){observationDecor.key.shadow.needsUpdate=true;renderer.shadowMap.needsUpdate=true;observation.lastShadow=performance.now()}
   observation.lastDrawStart=performance.now();
   try{renderer.render(observationScene,observationCamera);if(observation.snapshot){observation.snapshot=false;saveHabitatFrame()}observation.submittedFrames=(observation.submittedFrames||0)+1;sealObservationFrame(observation)}finally{renderer.shadowMap.enabled=shadows;renderer.shadowMap.needsUpdate=dirty;renderer.clippingPlanes=clipping;renderer.toneMappingExposure=exposure;lastObservationRendered=performance.now()}
   if(observation.themeFrameDone){const finish=observation.themeFrameDone;delete observation.themeFrameDone;requestAnimationFrame(()=>finish(true))}
   return true
  }
  function observationAnimation(duration,draw,done){
   cancelAnimationFrame(observationFrame);observationFrame=0;const start=performance.now(),ms=cozyReducedMotion()?0:duration
   const tick=now=>{if(!observation)return;const p=ms?Math.min(1,(now-start)/ms):1,k=p*p*(3-2*p);draw(k);paint();if(p<1)observationFrame=requestAnimationFrame(tick);else{observationFrame=0;done()}}
   observationFrame=requestAnimationFrame(tick)
  }
  function refreshDetailedBounds(){
   if(!observation)return
   // Fit the acrylic enclosure only. Morph bounds, hidden scenery and
   // sleeves parked below the cage must not influence the orbit centre.
   observation.root.updateWorldMatrix(true,false)
   observation.baseBox=new T.Box3(V(-.279,0,-.17),V(.279,.317,.17)).applyMatrix4(observation.root.matrixWorld);let b=observation.root.userData.detailedWorld?detailedBounds(observation.root):observation.baseBox.clone();observation.plan.box=b;observation.plan.center=b.getCenter(V());observation.plan.size=b.getSize(V());placeObservationDecor();
   if(studioShadows){studioShadows.dispose();studioShadows=null}
   if(!observation.root.userData.detailedWorld)studioShadows=createStudioShadows(observation.root,observationLayer);
 }
 async function activateObservation(){
   if(observation?.phase!=='approaching')return
   // Reuse exactly the original live cage, with its world transform, in a
   // small isolated render scene. This removes traversal of every home mesh.
   // Restore the exact original local transform before the return flight.
   const job=observation,root=job.root;root.updateWorldMatrix(true,false);
   try{const [assets,feeder]=await Promise.all([prepareDetailedAssets(renderer),createAnatomicalFeeder()]);if(observation!==job||job.phase!=='approaching')return;anatomicalFeeder=feeder;root.userData.detailedAssets=assets;mountDetailedTheme(root,habitatCareSnapshot().state.layout.theme,assets,habitatCareSnapshot().state)}catch(e){console.error('Detailed habitat load failed',e);if(observation===job)finishObservation(true);return}
   observation.mount={parent:root.parent,position:root.position.clone(),quaternion:root.quaternion.clone(),scale:root.scale.clone()}
   observationScene.attach(root)
   root.traverse(o=>o.layers.enable(observationLayer));lastObservationHudAt=0;observation.phase='active';configureObservationGPU(observation);document.body.classList.add('cozyHamsterObservation');document.body.classList.remove('cozyHabitatTransition');cam=observationCamera;observationCamera.layers.set(observationLayer);refreshDetailedBounds();updateHamster(observation.root,0,false);for(const pet of observation.root.children.filter(o=>o.userData.newborn)){prep(pet);delete pet.userData.newborn}carePanel.show(observation.tutorial)
   observationControls=new OrbitControls(observationCamera,cv);observationControls.enablePan=false;observationControls.enableZoom=true;observationControls.enableRotate=true;observationControls.minPolarAngle=.20;observationControls.maxPolarAngle=Math.PI/2+.05;observationControls.rotateSpeed=.78;observationControls.zoomSpeed=.85;observationControls.touches.ONE=T.TOUCH.ROTATE;observationControls.touches.TWO=T.TOUCH.DOLLY_PAN;observationControls.mouseButtons.RIGHT=null;observationControls.addEventListener('change',paint);observationControls.addEventListener('start',()=>{observationPanel.dispatchEvent(new Event('care-guide-camera'));if(holdVisual&&['held','snack-eat'].includes(holdVisual.phase))holdVisual.manualCamera=true})
   observationResize(true);size();observationLabel();obGet('leaveHabitat').focus({preventScroll:true});carePanel.focusStart();renderer.shadowMap.needsUpdate=true;warmObservationPrograms();paint()
  }
  function openHabitatTutorial(){return beginHamsterObservation(doc.items.find(item=>item.id===CAGE_ID),true)}
  function beginHamsterObservation(item,tutorial=false){
   if(observation||mode!=='inside'||seated||jumpStart!==null||!item)return false
   const root=nodes.get(item.id),room=doc.rooms.find(r=>r.id===item.room);if(!root?.visible||!room)return false
   stopTutorialCamera();stopHover();cancel(false);active.clear();if(document.pointerLockElement===cv)document.exitPointerLock()
   document.dispatchEvent(new Event('cozy:observation'))
   cancelAnimationFrame(stanceFrame);stanceFrame=0
   const old={pos:eye.position.clone(),quaternion:eye.quaternion.clone(),yaw,pitch,standingEye,crouched,eyeOffset,walkingWidth,up:eye.up.clone(),focus,mode,controller:control.enabled,ratio:renderer.getPixelRatio()}
   observation={id:item.id,root,plan:null,old,tutorial,phase:'approaching'};nearAction.hidden=true;nearTarget=null;activeInteraction='';interactionAnchor=null;nearSignature='';control.enabled=false
   document.body.classList.add('cozyHabitatFocus','cozyHabitatTransition');document.dispatchEvent(new CustomEvent('cozy:music-scene',{detail:{scene:'habitat',gesture:true}}));observationPanel.hidden=false;observationLabel();obGet('leaveHabitat').focus({preventScroll:true})
   // Let the browser paint the feedback before computing the camera route.
   // Only same-room obstructions can intersect this in-room camera path.
   const job=observation;observationPrepareTimer=setTimeout(()=>{
    observationPrepareTimer=0;if(observation!==job||job.phase!=='approaching')return
    const opaque=doc.items.filter(i=>i.room===item.room&&i.id!==item.id&&!i.immersiveDevice).map(i=>nodes.get(i.id)).filter(o=>o?.visible)
    const plan=observationApproach(root,room,eye.position,opaque);job.plan=plan
    const end=plan.points.at(-1),aim=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(end,plan.center,V(0,1,0)))
    // Preserve the gentle camera move on responsive devices. On a stalled
    // renderer, avoid queuing multiple expensive whole-home frames merely
    // to complete the transition; the next view is the same live cage.
    if(cozyReducedMotion()||detailFrameSpan>95){eye.position.copy(end);eye.quaternion.copy(aim);activateObservation();return}
    observationAnimation(620,k=>{eye.position.copy(approachPoint(plan.points,k));eye.quaternion.copy(old.quaternion).slerp(aim,k)},activateObservation)
   },0);return true
  }
  function finishObservation(immediate=false){
   if(!observation)return false
   if(holdVisual&&!immediate){holdVisual.exitAfter=true;holdVisual.returnWhenReady=true;if(holdVisual.phase==='held')startHandReturn();return true}
   if(holdVisual)removeHandVisual();else if(currentHeld())habitatCareCommand(observation.root,'release',currentHeld().id)
   if(residentHalo){residentHalo.parent?.remove(residentHalo);residentHalo.geometry.dispose();residentHalo.material.dispose();residentHalo=null}
   stopPointGuide();stopResidentFollow(false);studioShadows?.dispose();studioShadows=null;selectedResidentId=''
   const o=observation;if(o.phase==='returning'&&!immediate)return false
   o.warmToken=(o.warmToken||0)+1;observationPanel.removeAttribute('aria-busy');clearTimeout(o.throttleTimer);if(o.old.ratio&&renderer.getPixelRatio()!==o.old.ratio)renderer.setPixelRatio(o.old.ratio);if(o.gpuFence){try{renderer.getContext().deleteSync(o.gpuFence)}catch{}o.gpuFence=null;}if(typeof setAnatomicalRenderSize==='function')setAnatomicalRenderSize(o.root,observationCamera,host.clientHeight,o.root.children.map(c=>c.name));cancelAnimationFrame(observationFrame);clearTimeout(observationPrepareTimer);observationPrepareTimer=0;observationFrame=0
   restoreArrangement();cancelRefillEffects(o.root);anatomicalFeeder?.dispose();anatomicalFeeder=null;unmountDetailedTheme(o.root);if(o.mount){const m=o.mount;m.parent.add(o.root);o.root.position.copy(m.position);o.root.quaternion.copy(m.quaternion);o.root.scale.copy(m.scale);o.root.updateMatrixWorld(true);o.mount=null}
   refillShot=null;delete observationPanel.dataset.refilling;observationControls?.dispose();observationControls=null;carePanel.hide();flushHabitatCare();careDrag=null
   const restore=()=>{cam=eye;eye.position.copy(o.old.pos);eye.quaternion.copy(o.old.quaternion);eye.up.copy(o.old.up);yaw=o.old.yaw;pitch=o.old.pitch;standingEye=o.old.standingEye;crouched=o.old.crouched;eyeOffset=o.old.eyeOffset;walkingWidth=o.old.walkingWidth;focus=o.old.focus;mode=o.old.mode;updateCrouch();control.enabled=o.old.controller;observation=null;observationPanel.hidden=true;document.body.classList.remove('cozyHabitatFocus','cozyHamsterObservation','cozyHabitatTransition');document.dispatchEvent(new CustomEvent('cozy:music-scene',{detail:{scene:'home'}}));nearSignature='';nearTarget=null;document.dispatchEvent(new Event('cozy:observation'));renderer.shadowMap.needsUpdate=true;size();cv.focus({preventScroll:true});paint()}
   if(immediate){restore();return true}
   const wasActive=o.phase==='active';o.phase='returning';document.body.classList.remove('cozyHamsterObservation');document.body.classList.add('cozyHabitatTransition');cam=eye;observationLabel();size()
   const from=eye.position.clone(),q=eye.quaternion.clone()
   observationAnimation(680,k=>{eye.position.copy(wasActive?approachPoint(o.plan.points,1-k):from.clone().lerp(o.old.pos,k));eye.quaternion.copy(q).slerp(o.old.quaternion,k)},restore);return true
  }
  function observationZoom(f){observationPanel.dispatchEvent(new Event('care-guide-camera'));if(followState){followState.elapsed=2;followState.manual=true}if(observation?.phase!=='active'||carePanel.editSupply&&carePanel.editSupply!=='cage'||refillShot||holdVisual&&!['held','snack-eat'].includes(holdVisual.phase))return;if(holdVisual?.feedCamera?.fixed&&holdVisual.phase==='snack-eat'&&holdVisual.elapsed<6.98){const a=holdVisual.feedCamera;a.manualRange=clamp((a.manualRange??a.fixed.radius)*f,observationControls.minDistance,observationControls.maxDistance);return}
   if(holdVisual)holdVisual.manualCamera=true;const c=observationControls.target,d=observationCamera.position.clone().sub(c),length=clamp(d.length()*f,observationControls.minDistance,observationControls.maxDistance);observationCamera.position.copy(c).addScaledVector(d.normalize(),length);observationControls.update();paint()}
  window.addEventListener('pagehide',flushHabitatCare)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flushHabitatCare()})
  const careRay=new T.Raycaster(),careNDC=new T.Vector2(),carePlane=new T.Plane(),carePoint=new T.Vector3()
  function careRayAt(e){observationCamera.updateMatrixWorld(true);observation?.root?.updateWorldMatrix(true,true);const r=cv.getBoundingClientRect();careNDC.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);careRay.setFromCamera(careNDC,observationCamera)}
  function careLocalAt(e){
   careRayAt(e);const p=observation.root.localToWorld(V(0,.039,0));carePlane.setFromNormalAndCoplanarPoint(V(0,1,0),p)
   return careRay.ray.intersectPlane(carePlane,carePoint)?observation.root.worldToLocal(carePoint.clone()):null
  }
  cv.addEventListener('pointerdown',e=>{
   const id=carePanel.editSupply;if(!id||id==='cage'||observation?.phase!=='active'||careDrag||!e.isPrimary||e.button!==0)return
   const local=careLocalAt(e);if(!local)return
   const custom=!!habitatCareSnapshot().state.layout.catalog,target=observation.root.getObjectByName((custom?'catalog-':'care-')+id),pos=carePanel.draft?.position||carePanel.position,hit=target?.visible&&careRay.intersectObject(target,true).length
   careDrag={pointer:e.pointerId,dx:hit?pos.x-local.x:0,dz:hit?pos.z-local.z:0,moved:false,x:e.clientX,y:e.clientY}
   e.preventDefault();e.stopImmediatePropagation();cv.setPointerCapture(e.pointerId)
  },true)
  function moveCarePreview(e,force=false){
   if(!careDrag||careDrag.pointer!==e.pointerId||!observation)return
   if(!force&&Math.hypot(e.clientX-careDrag.x,e.clientY-careDrag.y)<3)return
   const local=careLocalAt(e);if(!local)return
   carePanel.propose(local.x+careDrag.dx,local.z+careDrag.dz);careDrag.moved=true
  }
  cv.addEventListener('pointermove',e=>{if(!careDrag||careDrag.pointer!==e.pointerId)return;e.preventDefault();e.stopImmediatePropagation();moveCarePreview(e)},true)
  cv.addEventListener('pointerup',e=>{if(!careDrag||careDrag.pointer!==e.pointerId)return;e.preventDefault();e.stopImmediatePropagation();moveCarePreview(e,true);careDrag=null},true)
  cv.addEventListener('pointercancel',e=>{if(!careDrag||careDrag.pointer!==e.pointerId)return;e.preventDefault();e.stopImmediatePropagation();careDrag=null;carePanel.cancelPreview()},true)
  // A tap is not a drag: the orbit remains enabled and touch on a resident
  // triggers an individual reaction only after a small movement threshold.
  // Use only the visible deforming body, not the hidden standing/sleep rigs,
  // for a forgiving touch hit area on small displays.
  function residentBodyPoint(p,view){
   // Game units: adult length approx .105; the live root includes age scaling.
   // The visible pose's central mass is a reliable fallback even for the anatomical GLB.
   const r=cv.getBoundingClientRect(),center=p.localToWorld(V(0,.030,0)),pt=center.clone().project(view)
   if(pt.z< -1||pt.z>1)return null
   const edge=center.clone().addScaledVector(V(1,0,0).transformDirection(view.matrixWorld),.052*Math.max(.36,p.scale.x/.58)).project(view)
   return {x:r.left+(pt.x+1)*r.width/2,y:r.top+(1-pt.y)*r.height/2,r:Math.max(13,Math.abs(edge.x-pt.x)*r.width/2),depth:pt.z}
  }
  function pickResident(e,groundHit){
   careRayAt(e);
   const pets=observation.root.children.filter(o=>o.visible&&o.userData.coat),touch=e.pointerType==='touch'
   const candidates=pets.map(p=>({p,screen:residentBodyPoint(p,observationCamera)})).filter(x=>x.screen).map(x=>({...x,d:Math.hypot(x.screen.x-e.clientX,x.screen.y-e.clientY)})).filter(x=>x.d<x.screen.r*(touch?1.6:1.35)+8)
   const bodyMeshes=[],floorDistance=groundHit?careRay.ray.origin.distanceTo(observation.root.localToWorld(groundHit.clone())):Infinity
   for(const {p} of candidates){
    const skin=p.getObjectByName('New_awake_anatomical_continuous_target')||p.children.find(x=>x.visible&&x.name.startsWith('hamster-pose-'))?.getObjectByName('continuous-sculpted-fur-body')
    if(skin?.visible)bodyMeshes.push(skin)
   }
   for(const h of careRay.intersectObjects(bodyMeshes,false)){
    let o=h.object,visible=true;while(o&&o!==observation.root&&!o.userData.coat){if(!o.visible){visible=false;break}o=o.parent}
    if(visible&&pets.includes(o)&&h.distance<floorDistance+.0002)return o
   }
   if(touch&&!groundHit){const near=candidates.filter(x=>x.d<=Math.max(12,x.screen.r*.82)).sort((a,b)=>a.d/a.screen.r-b.d/b.screen.r||a.screen.depth-b.screen.depth);return near[0]?.p||null}
   return null
  }
  let residentTap=null,followDrag=null
  cv.addEventListener('pointerdown',e=>{
   if(!e.isPrimary){residentTap=null;if(followState){followState.elapsed=2;followState.manual=true}return}
   followDrag={x:e.clientX,y:e.clientY};
   if(observation?.phase!=='active'||carePanel.editSupply||currentHeld()||e.button!==0)return;
   const groundHit=selectedResidentId&&carePanel.view!=='layout'?guideSurface(e):null
   // A selected resident owns terrain taps. Only the portrait strip or roster
   // can change that target, including while the sheet is folded.
   const pet=selectedResidentId?null:pickResident(e,groundHit)
   residentTap={id:e.pointerId,x:e.clientX,y:e.clientY,petId:pet?.name,guideId:selectedResidentId,guideHit:groundHit,started:e.timeStamp};
  },true)
  cv.addEventListener('pointercancel',()=>{residentTap=null;followDrag=null},true)
  cv.addEventListener('wheel',()=>{if(followState){followState.elapsed=2;followState.manual=true}},{passive:true})
  cv.addEventListener('pointermove',e=>{if(followDrag&&Math.hypot(e.clientX-followDrag.x,e.clientY-followDrag.y)>6&&followState){followState.elapsed=2;followState.manual=true}if(residentTap&&Math.hypot(e.clientX-residentTap.x,e.clientY-residentTap.y)>9)residentTap=null},true)
  cv.addEventListener('pointerup',e=>{
   const start=residentTap;residentTap=null;followDrag=null
   if(!start||start.id!==e.pointerId||Math.hypot(e.clientX-start.x,e.clientY-start.y)>9||observation?.phase!=='active'||carePanel.editSupply||currentHeld())return
   if(carePanel.view==='layout')return
   const pets=observation.root.children.filter(o=>o.visible&&o.userData.coat),pet=pets.find(p=>p.name===start.petId)
   if(!pet||!pets.includes(pet)){
    if(!selectedResidentId||selectedResidentId!==start.guideId)return
    const en=habitatLanguage()==='en'
    if(!start.guideHit){carePanel.guideNotice(en?'Tap open ground.':'請點選空地。',false);return}
    const m=observation.root.userData.hamsterMotion
    const first=!guideState
    if(first){
     if(!m?.beginGuideMode?.(selectedResidentId,false)){carePanel.guideNotice(en?'Wait until the current action ends.':'請等目前動作結束。',false);return}
     guideState={id:selectedResidentId}
    }
    const lower=start.guideHit.below&&e.timeStamp-start.started>=420
    guideAt(e,lower?start.guideHit.below:start.guideHit)
    if(first&&!m.orders?.points.length)stopPointGuide()
    refreshObservationHud(true);paint();return
   }
   carePanel.selectResident(pet.name,true);paint()
  },true)

  observationPanel.addEventListener('care-view-change',()=>{if(observation?.phase==='active'){if(guideState&&carePanel.view==='layout')stopPointGuide();if(followState&&carePanel.view==='layout')stopResidentFollow(true);observationResize(false);paint()}})
  obGet('habitatStopGuide').onclick=()=>{stopPointGuide();refreshObservationHud(true);paint()}
  obGet('habitatStopFollow').onclick=()=>stopResidentFollow(true)
  obGet('leaveHabitat').onclick=()=>finishObservation()
  obGet('habitatZoomOut').onclick=()=>observationZoom(1.19);obGet('habitatZoomIn').onclick=()=>observationZoom(.84);obGet('habitatRecenter').onclick=()=>{if(holdVisual&&['held','snack-eat'].includes(holdVisual.phase)){lockHandOrbit(holdVisual,{...holdVisual.geometry.outer,y:holdVisual.geometry.outer.y+.014,z:holdVisual.geometry.outer.z+.023},true);paint()}else if(!holdVisual){if(followState)stopResidentFollow(true);else observationResize(true);paint()}}
  document.addEventListener('keydown',e=>{if(!observation)return;if(e.key==='Tab'){
   const controls=[...observationPanel.querySelectorAll('button,select,summary,[tabindex]')].filter(o=>!o.disabled&&o.tabIndex>=0&&o.getClientRects().length)
   if(!controls.length)return
   const at=controls.indexOf(document.activeElement),next=e.shiftKey?(at<=0?controls.length-1:at-1):(at<0||at===controls.length-1?0:at+1)
   e.preventDefault();e.stopImmediatePropagation();controls[next].focus({preventScroll:false});return
  }if(observationPanel.contains(document.activeElement)&&e.key!=='Escape')return;e.preventDefault();e.stopImmediatePropagation();if(e.key==='Escape'){if(guideState){stopPointGuide();refreshObservationHud(true);paint();return}if(carePanel.inviting)carePanel.cancelInvite();else if(carePanel.editSupply&&carePanel.draft)carePanel.cancelPreview();else finishObservation();return}if(carePanel.editSupply&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){carePanel.nudge(e.key==='ArrowLeft'?-.01:e.key==='ArrowRight'?.01:0,e.key==='ArrowUp'?-.01:e.key==='ArrowDown'?.01:0);return}if(e.key==='+'||e.key==='=')observationZoom(.84);if(e.key==='-')observationZoom(1.19)},true)
  if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa'))window.__cozyHabitatHandAdvance=(steps=1)=>{for(let i=0;i<Math.min(300,steps);i++)updateHandPresentation(.06);paint();return holdVisual?.phase||null}
  if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa'))window.__cozyProjectPoint=(x,y,z)=>{
   const root=observation.root,r=cv.getBoundingClientRect(),p=root.localToWorld(V(x,y,z)).project(observationCamera)
   const sx=r.left+(p.x+1)*r.width/2,sy=r.top+(1-p.y)*r.height/2
   const hit=guideSurface({clientX:sx,clientY:sy})
   return [sx,sy,hit?.toArray(),hit?.below?.toArray(),document.elementFromPoint(sx,sy)===cv]
  }
  if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa'))window.__cozyGuideProbe=()=>{
   const root=observation?.root;if(!root||!observationCamera)return [];observationCamera.updateMatrixWorld(true);root.updateWorldMatrix(true,true);const world=root.userData.detailedWorld,r=cv.getBoundingClientRect(),out=[];
   for(let x=-.215;x<=.215;x+=.025)for(let z=-.125;z<=.125;z+=.025){const y=world?world.height(x,z)+world.root.position.y:.036,point=root.localToWorld(V(x,y,z)).project(observationCamera);if(point.z>-1&&point.z<1){let sx=r.left+(point.x+1)*r.width/2,sy=r.top+(1-point.y)*r.height/2;out.push({x,z,y,sx,sy})}}
   return out.filter(p=>p.sx>0&&p.sx<innerWidth&&p.sy>55&&p.sy<innerHeight-100&&document.elementFromPoint(p.sx,p.sy)===cv).map(p=>{
    if(!guideState&&!selectedResidentId)return p;const point=guideSurface({clientX:p.sx,clientY:p.sy}),m=root.userData.hamsterMotion,path=point&&m?.guidePathPreview?.(guideState?.id||selectedResidentId,point);return {...p,reachable:!!path,path,trace:window.__cozyGuideRayTrace}
   })
  }
  if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa'))window.__cozyGuideTrack=(id,target,steps=400,live=false)=>{
   const motion=observation?.root?.userData?.hamsterMotion;if(!motion)return null;let s=motion.advance(0,0),a=s.agents.find(p=>p.id===id);if(!a)return null;let previous={...a},length=0,maxStep=0,overlap=0,arrived=false,closest=Infinity,stepsUsed=0,walkFrames=0;
   const point=new T.Vector3(target[0],target[1]-.007,target[2]);for(let i=0;i<Math.min(600,steps);i++){s=motion.advance(.065,live?.065:0);a=s.agents.find(p=>p.id===id);if(!a)break;const d=Math.hypot(a.x-previous.x,a.y-previous.y,a.z-previous.z);length+=d;maxStep=Math.max(maxStep,d);previous={...a};if(a.walking&&a.behavior==='guide')walkFrames++;const remaining=Math.hypot(a.x-point.x,a.y-point.y,a.z-point.z);closest=Math.min(closest,remaining);for(const b of s.agents)if(b.id!==id&&a.contactBuddy!==b.id&&b.contactBuddy!==id&&Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<a.radius+b.radius+.00249)overlap++;stepsUsed=i+1;if(a.behavior==='guide'&&a.phase==='perform'&&remaining<.002){arrived=true;break}}
   observation.root.userData.socialState=s;paint();return {arrived,length,maxStep,overlap,closest,walkFrames,stepsUsed,last:[a.x,a.y,a.z],behavior:a.behavior,phase:a.phase,diagnostics:arrived?undefined:motion.diagnostics?.().agentDetails}
  }
  if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa'))window.__cozyHabitatObservationQA=()=>({performance:{warming:!!observation?.warming,gpuPending:!!observation?.gpuFence,submitted:observation?.submittedFrames||0,completed:observation?.completedFrames||0,gpuFrameMs:observation?.gpuFrameMs||0,fenceDisabled:!!observation?.gpuFenceDisabled,software:!!observation?.softwareGPU,pixelRatio:renderer.getPixelRatio(),shadow:observation?.shadowMode,triangles:renderer.info.render.triangles,calls:renderer.info.render.calls,lod:(observation?.root?.children||[]).filter(p=>p.userData.coat).map(p=>[p.name,p.userData.renderLOD])},phase:observation?.phase||'idle',orders:observation?.root?.userData.hamsterMotion?.orders,agentPositions:observation?.root?.userData.socialState?.agents?.map(a=>[a.id,a.x,a.y,a.z,a.heading,a.behavior]),detailed:observation?.root?.userData?.detailedWorld?{theme:observation.root.userData.detailedWorld.id,diagnostics:observation.root.userData.hamsterMotion?.diagnostics?.(),agents:observation.root.userData.socialState?.agents,underground:true}:null,camera:cam.position.toArray(),target:observationControls?.target.toArray(),distance:observationControls?cam.position.distanceTo(observationControls.target):null,eye:eye.position.toArray(),quaternion:eye.quaternion.toArray(),yaw,pitch,crouched,focus,mode,old:observation?{eye:observation.old.pos.toArray(),quaternion:observation.old.quaternion.toArray(),yaw:observation.old.yaw,pitch:observation.old.pitch}:null,fit:observationFit,controlEnabled:control?.enabled,care:structuredClone(habitatCareSnapshot().state),arranging:!!arrangeRoot,selected:selectedResidentId,guiding:guideState?.id||null,guideTarget:guideMarker?.position.toArray()||null,following:followState?.id||null,studioShadows:studioShadows?.count||0,halo:!!residentHalo?.visible,held:currentHeld(),handPhase:holdVisual?.phase||null,handPose:holdVisual?{door:(observation.root.userData.detailedWorld?.door||observation.root.getObjectByName('acrylic front drop-down door'))?.rotation.x??null,visible:[holdVisual.left,holdVisual.right,holdVisual.latchHand,holdVisual.touch?.hand].filter(o=>o?.visible).map(o=>({name:o.name,position:o.position.toArray(),sleeve:!!o.getObjectByName('solid continuous knit forearm')}))}:null,guide:carePanel.guideOpen,clockAllowed:carePanel.clockAllowed,refillFocus:observationPanel.dataset.refilling==='true',cageStyle:observation?.root?.getObjectByName('Carnival Village enclosure')?.userData.acrylicStyle??0,refillQueue:[...(observation?.root?.userData.careRefillQueue||[])],handContact:holdVisual?.touch?{kind:holdVisual.touch.kind,style:holdVisual.touch.style,t:holdVisual.touch.t,committed:!!holdVisual.touch.committed}:null,refills:Object.fromEntries(Object.entries(observation?.root?.userData.careRefills||{}).map(([id,e])=>[id,{time:e.time,visible:e.group.children.filter(o=>o.visible).length,hands:!!e.group.getObjectByName('solid continuous knit forearm'),kind:e.kind}])),draft:carePanel.draft,slotPoints:arrangeRoot?carePanel.slots().map(p=>{const w=arrangeRoot.localToWorld(V(p.x,.04,p.z)).project(cam),r=cv.getBoundingClientRect();return {...p,screen:[r.left+(w.x+1)*r.width/2,r.top+(1-w.y)*r.height/2]}}):null,observationBox:observation?.plan?{size:observation.plan.size.toArray(),center:observation.plan.center.toArray()}:null,accessoryPoint:observation?Object.fromEntries(['food','water','toy'].map(id=>{const o=observation.root.userData.detailedWorld?.[id]||observation.root.getObjectByName('care-'+id);if(!o)return [id,null];const p=new T.Box3().setFromObject(o).getCenter(V());const d=observation.root.localToWorld(V(.02,0,0)).sub(observation.root.localToWorld(V(0,0,0)));const r=cv.getBoundingClientRect(),convert=v=>{v.project(cam);return [r.left+(1+v.x)*r.width/2,r.top+(1-v.y)*r.height/2]};return [id,{from:convert(p.clone()),to:convert(p.add(d))}]})):null,accessories:observation?Object.fromEntries(['food','water','toy'].map(id=>[id,observation.root.getObjectByName('care-'+id)?.position.toArray()])):null})
`
