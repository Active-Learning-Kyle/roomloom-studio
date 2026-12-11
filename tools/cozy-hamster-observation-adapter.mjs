// Uses the same scene, live mounted cage, and renderer. A separate camera
// layer removes room occluders only in the read-only observation view.
export const hamsterObservationCode=`
  const observationLayer=28,observationCamera=new T.PerspectiveCamera(46,1,.009,80),observationScene=new T.Scene()
  observationScene.environment=scene.environment;observationScene.environmentIntensity=.36;observationScene.background=new T.Color(STUDIO_BACKGROUND)
  let anatomicalFeeder=null,observationControls=null,observationFrame=0,observationFit=1,observationDecor=null,careOutline=null,careDrag=null,lastObservationHudAt=0,lastObservationRendered=0,observationPrepareTimer=0,arrangeCamera=null,arrangeShells=[],arrangeGrid=null,arrangeKey='',arrangeRoot=null,arrangePerspective=null,refillShot=null,selectedResidentId='',residentHalo=null,holdVisual=null,studioShadows=null,followState=null
  const observationPanel=document.createElement('section');observationPanel.id='hamsterObservation';observationPanel.hidden=true;observationPanel.setAttribute('role','dialog');observationPanel.setAttribute('aria-modal','true');observationPanel.setAttribute('aria-label','倉鼠觀察')
  observationPanel.innerHTML='<div class="habitatTop"><button type="button" id="leaveHabitat"><span aria-hidden="true">←</span><b></b></button><div class="habitatTitle"><small>COZY ROOM</small><strong></strong></div><button type="button" id="habitatResidents"><span class="residentDot"></span><b></b><span aria-hidden="true">›</span></button></div><div class="habitatBottom"><span id="habitatGesture"></span><button id="habitatStopFollow" type="button" hidden></button><div class="habitatZoom"><button id="habitatZoomOut" type="button" aria-label="縮小">−</button><button id="habitatRecenter" type="button" aria-label="回到正面">↺</button><button id="habitatZoomIn" type="button" aria-label="放大">＋</button></div></div><div id="habitatTransition" aria-hidden="true"></div>'
  host.append(observationPanel)
  const obGet=id=>observationPanel.querySelector('#'+id)
  const carePanel=makeHabitatCarePanel(observationPanel,{language:habitatLanguage,read:()=>({...habitatCareSnapshot(),held:currentHeld(),refilling:observation?.root?refillingIds(observation.root):[]}),command:(action,value)=>{
   if(observation?.phase!=='active')return {ok:false,reason:'blocked'}
   if(action==='follow'){return {ok:startResidentFollow(value)}}
   if(['fill','hold'].includes(action)&&followState)stopResidentFollow(true)
   if(['pet-held','hand-snack'].includes(action)&&holdVisual?.phase==='held'&&holdVisual.id===(typeof value==='string'?value:value?.id)){
    const h=holdVisual;if(h.touch)return {ok:false,reason:'gentle-wait'}
    if(action==='pet-held'){h.touch={kind:'pet',t:0,committed:false};paint();return {ok:true}}
    const reason=heldSnackReason(habitatCareSnapshot().state,h.id);if(reason)return {ok:false,reason}
    const style=snackStyle(value?.style);if(!anatomicalFeeder)return {ok:false,reason:'gentle-wait'}
    try{anatomicalFeeder.prepare(style);const {hand,treat}=anatomicalFeeder.attach(observation.root);for(const o of [hand,treat])o.traverse(x=>x.layers.enable(observationLayer));
     h.touch={hand,treat,kind:'snack',style,t:0,committed:false};h.feedCamera={p:observationCamera.position.clone(),target:observationControls.target.clone()};h.phase='snack-eat';h.elapsed=0;observationControls.enabled=false;refreshObservationHud(true);paint();return {ok:true}
    }catch(e){console.error('Anatomical snack setup',e);anatomicalFeeder.detach();return {ok:false,reason:'gentle-wait'}}
   }
   if(action==='release'&&holdVisual){if(holdVisual.phase==='held')startHandReturn();else holdVisual.returnWhenReady=true;return {ok:true}}
   const result=habitatCareCommand(observation.root,action,value)
   if(result.ok&&action==='theme'){refreshDetailedBounds();observationResize(true)}
   if(['preview','catalog-preview','catalog-draft'].includes(action))return result
   for(const pet of observation.root.children.filter(o=>o.userData.newborn)){prep(pet);delete pet.userData.newborn}
   if(result.ok&&action!=='preview'){renderer.shadowMap.needsUpdate=true;paint()}return result
  },onLayout:(id,draft)=>applyArrangeMode(id,draft),onSelect:id=>{selectedResidentId=id;paint()}})
  function currentHeld(){
   if(holdVisual)return {id:holdVisual.id,busy:!!holdVisual.touch,status:holdVisual.phase==='held'?'held':['return','handover','disembark','withdraw','closing','unfocus'].includes(holdVisual.phase)?'returning':'lifting'}
   return observation?.root?.userData.hamsterMotion?.held||null
  }
  function cleanHandObject(o){if(!o)return;o.removeFromParent();o.traverse(o=>{o.geometry?.dispose();if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose()})}
  function removeHandVisual(){
   if(!holdVisual)return
   const h=holdVisual,root=observation?.root;holdVisual=null
   if(root)setDropDoor(root,0);anatomicalFeeder?.detach();for(const o of [h.left,h.right,h.latchHand])cleanHandObject(o)
   if(root){habitatCareCommand(root,'release',h.id);updateHamster(root,0,false)}
   if(observationControls){observationFit=h.camera.fit||observationFit;Object.assign(observationControls,h.camera.limits);observationCamera.position.copy(h.camera.position);observationCamera.up.copy(h.camera.up);observationControls.target.copy(h.camera.target);observationControls.enabled=true;observationControls.minDistance=observationFit*.56;observationControls.maxDistance=observationFit*2.25;observationCamera.lookAt(h.camera.target);observationControls.update()}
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
  function lockHandOrbit(h,pet){
   // Restrict zoom/rotation to a first-person cone; no viewing behind sleeves.
   Object.assign(observationControls,h.camera.limits);observationControls.minDistance=.04;observationControls.maxDistance=2;setHoldCamera(h,pet,1);observationControls.update()
   const az=observationControls.getAzimuthalAngle(),pol=observationControls.getPolarAngle(),rad=observationCamera.position.distanceTo(observationControls.target)
   observationControls.minAzimuthAngle=az-.12;observationControls.maxAzimuthAngle=az+.12;observationControls.minPolarAngle=Math.max(.48,pol-.11);observationControls.maxPolarAngle=Math.min(1.45,pol+.11);observationControls.minDistance=rad*.88;observationControls.maxDistance=rad*1.12;observationControls.enablePan=false;observationControls.enabled=true;observationControls.update()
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
    case 'approach':palm=blendPoint(retreat,board,q);cameraTarget=blendPoint(doorFocus,platform,q);break
    case 'board':palm=board;pet=q<.52?boardPath(pad,platform,q/.52):boardPath(platform,palmPet(board),(q-.52)/.48);heading=turn(h.agent.heading,0,Math.min(1,q/.22));walking=true;cameraTarget=platform;break
    case 'lift':case 'snack-lift':palm=blendPoint(board,outer,q);pet=palmPet(palm);heading=Math.PI*.34*k;cup=k;cameraTarget=phase==='lift'?blendPoint(platform,pet,q):pet;break
    case 'held':palm=outer;pet=palmPet(outer);heading=Math.PI*.34;cup=.91;break
    case 'snack-lower':palm=blendPoint(outer,board,q);pet=palmPet(palm);heading=0;cup=1-k;cameraTarget=pet;break
    case 'snack-step':palm=board;pet=blendPoint(palmPet(board),platform,q);heading=turn(0,Math.PI,Math.min(1,q/.3));walking=true;rightRetreat=.15*smoothStep((q-.5)/.5);leftOffset=-.034-.013*k;leftRetreat=.025*k;cameraTarget=pet;break
    case 'snack-eat':palm=outer;pet=palmPet(outer);heading=Math.PI*.34;showRight=false;cup=.91;cameraTarget=pet;break
    case 'snack-reboard':palm=board;pet=blendPoint(platform,palmPet(board),Math.max(0,(q-.22)/.78));rightRetreat=.15*(1-smoothStep(q/.23));leftOffset=-.034-.013*(1-k);leftRetreat=.025*(1-k);heading=turn(.95,0,Math.min(1,q/.4));walking=q>.22;cameraTarget=pet;break
    case 'return':palm=blendPoint(outer,board,q);pet=palmPet(palm);heading=Math.PI*.34*(1-k);cup=1-k;cameraTarget=pet;break
    case 'handover':palm=board;pet=palmPet(board);heading=0;leftOffset=-spread*(1-k);rightRetreat=.15*k;cameraTarget=palmPet(board);break
    case 'disembark':palm=board;leftOffset=0;showRight=false;pet=q<.45?boardPath(palmPet(board),platform,q/.45):boardPath(platform,pad,(q-.45)/.55);heading=turn(0,Math.PI,Math.min(1,q/.22));walking=true;cameraTarget=blendPoint(palmPet(board),platform,q);break
    case 'withdraw':palm=blendPoint(board,retreat,q);leftOffset=0;showRight=false;heading=turn(Math.PI,h.agent.heading,q);cameraTarget=blendPoint(platform,doorFocus,q);break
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
   animateHamsterSculpt(p,{...h.agent,...pet,terrain:null,tube:null,wheelPhase:null,hidePhase:null,phase:'perform',behavior:eating?'eat':'rest',heading,walking,stride:h.elapsed*8,clock:(motion?.clock||0)+h.elapsed,bob:0},dt)
   if(phase!=='held'){setHoldCamera(h,cameraTarget,cameraMix);if(phase==='return'&&h.returnFrom){observationCamera.position.copy(h.returnFrom.clone().lerp(observationCamera.position,k));observationControls.target.copy(h.returnTarget.clone().lerp(observationControls.target,k));observationCamera.lookAt(observationControls.target)}}
   if(showLeft&&['lift','held','return','handover'].includes(phase))seatHamsterOnPalm(root,p,h.left)
   const touch=h.touch
   if(touch?.kind==='pet'&&phase==='held'){
    touch.t+=dt;petHamsterGently(root,p,h.right,touch.t);if(touch.t>1.2&&!touch.committed)touch.committed=habitatCareCommand(root,'affection',h.id).ok;
    if(touch.t>=2.5){h.right.visible=false;h.touch=null;refreshObservationHud(true)}
   }
   if(touch?.kind==='snack'&&phase==='snack-eat'){
    const feed=anatomicalFeeder.pose(root,p,h.left,h.elapsed);
    const target=root.localToWorld(p.position.clone().add(V(.018,.035,.006))),offset=root.localToWorld(V(-.123,.090,.166)).sub(root.localToWorld(V(0,0,0))).normalize(),close=target.clone().addScaledVector(offset,host.clientWidth<host.clientHeight?.24:.185);
    observationCamera.position.copy(h.feedCamera.p.clone().lerp(close,feed.zoom));observationControls.target.copy(h.feedCamera.target.clone().lerp(target,feed.zoom));observationCamera.lookAt(observationControls.target);
    if(h.elapsed>=6.84&&!touch.committed)touch.committed=habitatCareCommand(root,'hand-snack',{id:h.id,style:touch.style}).ok;
   }
   if(q>=1&&phase!=='held'){
    const next={focus:'opening',opening:'approach',approach:'board',board:'lift',lift:'held','snack-lower':'snack-step','snack-step':'snack-eat','snack-eat':'held','snack-reboard':'snack-lift','snack-lift':'held',return:'handover',handover:'disembark',disembark:'withdraw',withdraw:'closing',closing:'unfocus'}[phase]
    if(!next){const exit=h.exitAfter;removeHandVisual();if(exit)finishObservation();return}
    h.phase=next;h.elapsed=0;if(next==='held'){if(h.touch?.kind==='snack'){anatomicalFeeder?.detach();h.touch=null}observationPanel.dataset.handReady='true';observationResize(false);lockHandOrbit(h,palmPet(outer));refreshObservationHud(true);if(h.returnWhenReady)startHandReturn()}else refreshObservationHud(true)
   }
  }
  function updateResidentHalo(){
   const root=observation?.root;if(!root)return
   const a=root.userData.socialState?.agents.find(a=>a.id===selectedResidentId),p=a&&root.children.find(o=>o.name===a.id&&o.userData.coat)
   if(!p||!p.visible||arrangeRoot||holdVisual){if(residentHalo)residentHalo.visible=false;return}
   if(!residentHalo){residentHalo=new T.Mesh(new T.RingGeometry(.91,1,56),new T.MeshBasicMaterial({color:'#dcaa59',transparent:true,opacity:.92,side:T.DoubleSide,depthTest:false,depthWrite:false}));residentHalo.name='selected-resident-gold-halo';residentHalo.renderOrder=24;residentHalo.raycast=()=>{};residentHalo.layers.enable(observationLayer)}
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
   const perspective=id==='cage';if(perspective!==arrangePerspective){arrangePerspective=perspective;observationResize(true)}if(perspective){if(arrangeGrid)arrangeGrid.visible=false;if(careOutline)careOutline.visible=false}else{drawArrangeGrid(id);if(arrangeGrid)arrangeGrid.visible=true;updateCareOutline()}observationLabel();paint()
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
  function observationLabel(){
   if(!observation)return
   observationPanel.querySelector('#leaveHabitat b').textContent=t('返回小窩')
   observationPanel.querySelector('.habitatTitle strong').textContent=holdVisual?(habitatLanguage()==='en'?'Palm observation':'手上觀察'):(habitatLanguage()==='en'?'Hamster house':'倉鼠小屋');observationPanel.querySelector('.habitatTitle strong').dataset.arrange=habitatLanguage()==='en'?'Residents resting':'住客休息中'
   const active=observation.phase==='active',count=active?habitatCareSnapshot().state.residents.length:observation.root.children.filter(o=>o.userData.coat).length
   obGet('habitatResidents').querySelector('b').textContent=count+'/30 '+t('位小住客')
   obGet('habitatGesture').textContent=active?(holdVisual?(habitatLanguage()==='en'?'Close-up · return safely when ready':'手上觀察 · 完成後放回小屋'):carePanel.editSupply?(carePanel.editSupply==='cage'?(habitatLanguage()==='en'?'Choose a shell · preview and confirm':'選擇籠子 · 預覽並確認'):(habitatLanguage()==='en'?'Floor grid · tap green spots · confirm or cancel':'地面格點 · 點綠色位置 · 確認或取消')):(habitatLanguage()==='en'?'Tap a hamster · drag to orbit · pinch to zoom':'輕點倉鼠互動 · 拖動旋轉 · 雙指縮放')):t(observation.phase==='returning'?'回到小窩中…':'正在靠近小小世界…')
   const status=observationPanel.querySelector('.habitatTitle small'),clock=active?habitatCareSnapshot().state:null,showClock=!!clock&&!holdVisual&&carePanel.view==='care'&&(clock.paused||clock.speed!=='1x');status.textContent=showClock?(clock.paused?(habitatLanguage()==='en'?'Time paused':'時間已暫停'):(habitatLanguage()==='en'?'Game time ':'遊戲時間 ')+clock.speed):'COZY ROOM';observationPanel.dataset.clockStatus=String(showClock)
   const stop=obGet('habitatStopFollow');stop.hidden=!followState
   if(followState){const person=habitatCareSnapshot().state.residents.find(p=>p.id===followState.id),raw=person?.name||'',n=habitatLanguage()==='en'?({'灰灰':'Gray','雪球':'Snowball','金豆':'Goldie','奶糖':'Cream','芝麻':'Sesame','灰豆':'Graybean'}[raw]||raw):raw;observationPanel.querySelector('.habitatTitle strong').textContent=(habitatLanguage()==='en'?'Following · ':'跟隨 · ')+n;stop.textContent=habitatLanguage()==='en'?'← Wide view':'← 返回全景';stop.setAttribute('aria-label',stop.textContent)}
   observationPanel.dataset.following=String(!!followState)
   observationPanel.dataset.phase=observation.phase;observationPanel.dataset.handPhase=holdVisual?.phase||''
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
   o.floor.position.set(c.x,b.min.y-.006,c.z);o.contact.position.set(c.x+.035,b.min.y-.002,c.z-.015);o.contact.scale.set(s.x*1.35,s.z*1.55,1)
   o.key.castShadow=!!observation.root.userData.detailedWorld;if(o.key.castShadow){o.key.shadow.mapSize.set(1024,1024);Object.assign(o.key.shadow.camera,{left:-.65,right:.65,top:.65,bottom:-.65,near:.05,far:4});o.key.shadow.camera.updateProjectionMatrix();o.key.shadow.normalBias=.001;o.key.shadow.bias=-.0002;o.key.shadow.autoUpdate=false;o.key.shadow.needsUpdate=true}o.key.position.copy(c).add(V(-.8,1.6,1.2));o.key.target.position.copy(c);o.fill.position.copy(c).add(V(1.3,.7,-.5));o.fill.target.position.copy(c);o.rim.position.copy(c).add(V(-.25,.62,-.65));o.rim.target.position.copy(c);o.g.updateMatrixWorld(true)
  }
  function observationResize(reset=false){
   if(observation?.phase!=='active')return
   const old=observationFit,w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight),a=Math.max(.32,w/h),c=observation.plan.center
   const panel=carePanel.element.getBoundingClientRect(),portrait=w<h,bottomCard=observationPanel.dataset.handReady==='true',rail=portrait||bottomCard||!panel.width?0:panel.width+28,compact=!portrait&&h<530&&!bottomCard&&!panel.width,top=portrait?113:compact?58:104,bottom=portrait||bottomCard?(panel.height||0)+114:compact?68:112
   const availW=Math.max(150,w-rail),availH=Math.max(130,h-top-bottom)
   observationCamera.aspect=a;observationCamera.setViewOffset(w,h,rail/2,(bottom-top)/2,w,h);observationCamera.updateProjectionMatrix();observationFit=habitatViewRadius(observation.plan.size,availW/availH,observationCamera.fov)*h/availH*.84
   if(followState&&!holdVisual){observationControls.minDistance=.12;observationControls.maxDistance=.68;return}
   if(holdVisual){if(holdVisual.phase==='held')lockHandOrbit(holdVisual,{...holdVisual.geometry.outer,y:holdVisual.geometry.outer.y+.014,z:holdVisual.geometry.outer.z+.023});return}
   const arranging=!!arrangeRoot&&carePanel.editSupply!=='cage';const direction=arranging?V(0,1,0):reset?observation.plan.front.clone().addScaledVector(observation.plan.right,.20).add(V(0,.28,0)).normalize():observationCamera.position.clone().sub(c).normalize()
   const distance=reset?observationFit:clamp(observationCamera.position.distanceTo(c)/Math.max(.01,old),.56,2.25)*observationFit
   observationCamera.up.copy(arranging?observation.plan.front.clone().negate():V(0,1,0));observationCamera.position.copy(c).addScaledVector(direction,distance);observationCamera.lookAt(c)
   if(observationControls){observationControls.minDistance=observationFit*.56;observationControls.maxDistance=observationFit*2.25;observationControls.target.copy(c);if(!arranging)observationControls.update()}
  }
  function refreshObservationHud(force=false){
   if(observation?.phase!=='active')return
   const now=performance.now();if(force||now-lastObservationHudAt>=200){lastObservationHudAt=now;observationLabel();updateCareOutline()}
  }
  function updateRefillCamera(){
   if(!observation||!observationControls||holdVisual||arrangeRoot)return
   const root=observation.root,id=Object.keys(root.userData.careRefills||{})[0],effect=id&&root.userData.careRefills[id],now=performance.now()
   if(effect){
    if(!refillShot)refillShot={saved:{p:observationCamera.position.clone(),target:observationControls.target.clone(),up:observationCamera.up.clone()},id:null}
    if(refillShot.id!==id){refillShot.id=id;refillShot.from=observationCamera.position.clone();refillShot.fromTarget=observationControls.target.clone();refillShot.returnAt=null}
    const world=root.userData.detailedWorld,station=world?.[id+'Site']||supplyPosition(habitatCareSnapshot().state.layout,id),target=root.localToWorld(V(station.x,(id==='food'?.110:.177)+(world?world[id].position.y+.108:0),station.z)),dir=observation.plan.front.clone().addScaledVector(observation.plan.right,.16).add(V(0,id==='water'?1.12:.70,0)).normalize(),rad=Math.max(.23,observationFit*.48),to=target.clone().addScaledVector(dir,rad),mix=smoothStep(effect.time/.55)
    observationControls.enabled=false;observationCamera.position.copy(refillShot.from.clone().lerp(to,mix));observationControls.target.copy(refillShot.fromTarget.clone().lerp(target,mix));observationCamera.up.set(0,1,0);observationCamera.lookAt(observationControls.target);observationPanel.dataset.refilling='true'
   }else if(refillShot){
    if(!refillShot.returnAt){refillShot.returnAt=now;refillShot.from=observationCamera.position.clone();refillShot.fromTarget=observationControls.target.clone()}
    const k=smoothStep((now-refillShot.returnAt)/520),s=refillShot.saved;observationCamera.position.copy(refillShot.from.clone().lerp(s.p,k));observationControls.target.copy(refillShot.fromTarget.clone().lerp(s.target,k));observationCamera.up.copy(s.up);observationCamera.lookAt(observationControls.target)
    if(k>=1){refillShot=null;observationControls.enabled=true;observationControls.update();delete observationPanel.dataset.refilling}
   }
  }
  function startResidentFollow(id){
   if(!observationControls||currentHeld()||arrangeRoot||refillShot)return false
   const p=observation.root.children.find(o=>o.name===id&&o.userData.coat);if(!p)return false
   followState={id,last:performance.now(),elapsed:0};observationControls.minDistance=.12;observationControls.maxDistance=.68;observationPanel.dataset.following='true'
   if(cozyReducedMotion()&&p.visible){const target=observation.root.localToWorld(p.position.clone().add(V(0,.022*p.scale.x/.58,0))),dir=observation.plan.front.clone().addScaledVector(observation.plan.right,.34).add(V(0,.58,0)).normalize();observationControls.target.copy(target);observationCamera.position.copy(target).addScaledVector(dir,host.clientWidth<host.clientHeight?.235:.29);observationCamera.lookAt(target);followState.elapsed=2}
   refreshObservationHud(true);paint();return true
  }
  function stopResidentFollow(recenter=false){
   if(!followState)return;followState=null;delete observationPanel.dataset.following;obGet('habitatStopFollow').hidden=true
   if(observationControls){observationControls.minDistance=observationFit*.56;observationControls.maxDistance=observationFit*2.25;if(recenter&&observation?.phase==='active')observationResize(true)}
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
   if(f.elapsed<1.6){const portrait=host.clientWidth<host.clientHeight,r=portrait?.235:.29,d=offset.length(),desired=observation.plan.front.clone().addScaledVector(observation.plan.right,.34).add(V(0,.58,0)).normalize();offset.normalize().lerp(desired,followAmount(dt,.42)).normalize().multiplyScalar(d+(r-d)*followAmount(dt,.32))}
   observationControls.target.copy(next);observationCamera.position.copy(next).add(offset);observationCamera.lookAt(next);observationCamera.updateMatrixWorld(true)
  }
  function renderHabitatObservation(){
   if(!observation||observation.phase!=='active')return false
   if(nodes.get(observation.id)!==observation.root){finishObservation(true);return false}
   // Static lagoon is already on the observation layer. Only newly inserted
   // residents/heart/farewell nodes require enabling, and HUD updates are
   // independent of animated frames.
   for(const o of observation.root.children)if(!o.layers.isEnabled(observationLayer))o.traverse(m=>m.layers.enable(observationLayer))
   updateHandPresentation();updateRefillCamera();updateFollowCamera();updateResidentHalo();refreshObservationHud()
   if(!observation.root.userData.detailedWorld)studioShadows?.sync(habitatCareSnapshot().state.layout,observation.root.userData.socialState?.agents,holdVisual?.id,!!arrangeRoot)
   if(carePanel.editSupply)updateCareOutline()
   const clipping=renderer.clippingPlanes,exposure=renderer.toneMappingExposure,shadows=renderer.shadowMap.enabled,dirty=renderer.shadowMap.needsUpdate
   const detail=!!observation.root.userData.detailedWorld;renderer.toneMappingExposure=detail?1.0:.82;renderer.clippingPlanes=[];renderer.shadowMap.enabled=detail&&detailFrameSpan<110;if(renderer.shadowMap.enabled&&performance.now()-(observation.lastShadow||0)>170){observationDecor.key.shadow.needsUpdate=true;renderer.shadowMap.needsUpdate=true;observation.lastShadow=performance.now()}
   try{renderer.render(observationScene,observationCamera)}finally{renderer.shadowMap.enabled=shadows;renderer.shadowMap.needsUpdate=dirty;renderer.clippingPlanes=clipping;renderer.toneMappingExposure=exposure;lastObservationRendered=performance.now()}
   return true
  }
  function observationAnimation(duration,draw,done){
   cancelAnimationFrame(observationFrame);observationFrame=0;const start=performance.now(),ms=cozyReducedMotion()?0:duration
   const tick=now=>{if(!observation)return;const p=ms?Math.min(1,(now-start)/ms):1,k=p*p*(3-2*p);draw(k);paint();if(p<1)observationFrame=requestAnimationFrame(tick);else{observationFrame=0;done()}}
   observationFrame=requestAnimationFrame(tick)
  }
  function refreshDetailedBounds(){
   if(!observation)return
   if(!observation.baseBox)observation.baseBox=observation.plan.box.clone();let b=observation.root.userData.detailedWorld?detailedBounds(observation.root):observation.baseBox.clone();observation.plan.box=b;observation.plan.center=b.getCenter(V());observation.plan.size=b.getSize(V());placeObservationDecor();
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
   root.traverse(o=>o.layers.enable(observationLayer));lastObservationHudAt=0;observation.phase='active';document.body.classList.add('cozyHamsterObservation');document.body.classList.remove('cozyHabitatTransition');cam=observationCamera;observationCamera.layers.set(observationLayer);refreshDetailedBounds();updateHamster(observation.root,0,false);for(const pet of observation.root.children.filter(o=>o.userData.newborn)){prep(pet);delete pet.userData.newborn}carePanel.show()
   observationControls=new OrbitControls(observationCamera,cv);observationControls.enablePan=false;observationControls.enableZoom=true;observationControls.enableRotate=true;observationControls.minPolarAngle=.20;observationControls.maxPolarAngle=Math.PI/2+.05;observationControls.rotateSpeed=.78;observationControls.zoomSpeed=.85;observationControls.touches.ONE=T.TOUCH.ROTATE;observationControls.touches.TWO=T.TOUCH.DOLLY_PAN;observationControls.mouseButtons.RIGHT=null;observationControls.addEventListener('change',paint);observationControls.addEventListener('start',()=>{if(followState)followState.elapsed=2})
   observationResize(true);size();observationLabel();obGet('leaveHabitat').focus({preventScroll:true});carePanel.focusStart();renderer.shadowMap.needsUpdate=true;paint()
  }
  function beginHamsterObservation(item){
   if(observation||mode!=='inside'||seated||jumpStart!==null||!item)return false
   const root=nodes.get(item.id),room=doc.rooms.find(r=>r.id===item.room);if(!root?.visible||!room)return false
   stopTutorialCamera();stopHover();cancel(false);active.clear();if(document.pointerLockElement===cv)document.exitPointerLock()
   document.dispatchEvent(new Event('cozy:observation'))
   cancelAnimationFrame(stanceFrame);stanceFrame=0
   const old={pos:eye.position.clone(),quaternion:eye.quaternion.clone(),yaw,pitch,standingEye,crouched,eyeOffset,walkingWidth,up:eye.up.clone(),focus,mode,controller:control.enabled,ratio:renderer.getPixelRatio()}
   observation={id:item.id,root,plan:null,old,phase:'approaching'};nearAction.hidden=true;nearTarget=null;activeInteraction='';interactionAnchor=null;nearSignature='';control.enabled=false
   document.body.classList.add('cozyHabitatFocus','cozyHabitatTransition');observationPanel.hidden=false;observationLabel();obGet('leaveHabitat').focus({preventScroll:true})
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
   stopResidentFollow(false);studioShadows?.dispose();studioShadows=null;selectedResidentId=''
   const o=observation;if(o.phase==='returning'&&!immediate)return false
   cancelAnimationFrame(observationFrame);clearTimeout(observationPrepareTimer);observationPrepareTimer=0;observationFrame=0
   restoreArrangement();cancelRefillEffects(o.root);anatomicalFeeder?.dispose();anatomicalFeeder=null;unmountDetailedTheme(o.root);if(o.mount){const m=o.mount;m.parent.add(o.root);o.root.position.copy(m.position);o.root.quaternion.copy(m.quaternion);o.root.scale.copy(m.scale);o.root.updateMatrixWorld(true);o.mount=null}
   refillShot=null;delete observationPanel.dataset.refilling;observationControls?.dispose();observationControls=null;carePanel.hide();flushHabitatCare();careDrag=null
   const restore=()=>{cam=eye;eye.position.copy(o.old.pos);eye.quaternion.copy(o.old.quaternion);eye.up.copy(o.old.up);yaw=o.old.yaw;pitch=o.old.pitch;standingEye=o.old.standingEye;crouched=o.old.crouched;eyeOffset=o.old.eyeOffset;walkingWidth=o.old.walkingWidth;focus=o.old.focus;mode=o.old.mode;updateCrouch();control.enabled=o.old.controller;observation=null;observationPanel.hidden=true;document.body.classList.remove('cozyHabitatFocus','cozyHamsterObservation','cozyHabitatTransition');nearSignature='';nearTarget=null;document.dispatchEvent(new Event('cozy:observation'));renderer.shadowMap.needsUpdate=true;size();cv.focus({preventScroll:true});paint()}
   if(immediate){restore();return true}
   const wasActive=o.phase==='active';o.phase='returning';document.body.classList.remove('cozyHamsterObservation');document.body.classList.add('cozyHabitatTransition');cam=eye;observationLabel();size()
   const from=eye.position.clone(),q=eye.quaternion.clone()
   observationAnimation(680,k=>{eye.position.copy(wasActive?approachPoint(o.plan.points,1-k):from.clone().lerp(o.old.pos,k));eye.quaternion.copy(q).slerp(o.old.quaternion,k)},restore);return true
  }
  function observationZoom(f){if(followState)followState.elapsed=2;if(observation?.phase!=='active'||carePanel.editSupply||refillShot||holdVisual&&holdVisual.phase!=='held')return;const c=observationControls.target,d=observationCamera.position.clone().sub(c),length=clamp(d.length()*f,observationControls.minDistance,observationControls.maxDistance);observationCamera.position.copy(c).addScaledVector(d.normalize(),length);observationControls.update();paint()}
  window.addEventListener('pagehide',flushHabitatCare)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flushHabitatCare()})
  const careRay=new T.Raycaster(),careNDC=new T.Vector2(),carePlane=new T.Plane(),carePoint=new T.Vector3()
  function careRayAt(e){const r=cv.getBoundingClientRect();careNDC.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);careRay.setFromCamera(careNDC,observationCamera)}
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
   const pose=p.children.find(x=>x.visible&&x.name.startsWith('hamster-pose-')),skin=pose?.getObjectByName('continuous-sculpted-fur-body')
   if(!skin)return null
   const world=new T.Box3().setFromObject(skin,true).getCenter(V()),pt=world.project(view),r=cv.getBoundingClientRect()
   if(pt.z< -1||pt.z>1)return null
   return {x:r.left+(pt.x+1)*r.width/2,y:r.top+(1-pt.y)*r.height/2}
  }
  let residentTap=null
  cv.addEventListener('pointerdown',e=>{if(!e.isPrimary){residentTap=null;return}if(observation?.phase==='active'&&!carePanel.editSupply&&!currentHeld()&&e.button===0)residentTap={id:e.pointerId,x:e.clientX,y:e.clientY}},true)
  cv.addEventListener('pointercancel',()=>residentTap=null,true)
  cv.addEventListener('pointerup',e=>{
   const start=residentTap;residentTap=null
   if(!start||start.id!==e.pointerId||Math.hypot(e.clientX-start.x,e.clientY-start.y)>9||observation?.phase!=='active'||carePanel.editSupply||currentHeld())return
   careRayAt(e);const pets=observation.root.children.filter(o=>o.userData.coat),hit=careRay.intersectObjects(pets,true).find(h=>{for(let o=h.object;o&&o!==observation.root;o=o.parent)if(!o.visible)return false;return true})
   let pet=hit?.object;while(pet&&!pet.userData.coat)pet=pet.parent
   if(!pet&&e.pointerType==='touch'){
    let nearest=15
    for(const p of pets){if(!p.visible)continue;const screen=residentBodyPoint(p,observationCamera);if(!screen)continue;const d=Math.hypot(screen.x-e.clientX,screen.y-e.clientY);if(d<nearest){nearest=d;pet=p}}
   }
   if(!pet||!pets.includes(pet))return
   carePanel.selectResident(pet.name,true);const r=habitatCareCommand(observation.root,'pet',pet.name)
   if(r.ok){const resident=habitatCareSnapshot().state.residents.find(p=>p.id===pet.name);carePanel.reacted(resident?.name||'小住客');paint()}
  },true)

  observationPanel.addEventListener('care-view-change',()=>{if(observation?.phase==='active'){if(followState&&carePanel.view!=='care')stopResidentFollow(true);observationResize(false);paint()}})
  obGet('habitatStopFollow').onclick=()=>stopResidentFollow(true)
  obGet('leaveHabitat').onclick=()=>finishObservation()
  obGet('habitatZoomOut').onclick=()=>observationZoom(1.19);obGet('habitatZoomIn').onclick=()=>observationZoom(.84);obGet('habitatRecenter').onclick=()=>{if(holdVisual?.phase==='held'){lockHandOrbit(holdVisual,{...holdVisual.geometry.outer,y:holdVisual.geometry.outer.y+.014,z:holdVisual.geometry.outer.z+.023});paint()}else if(!holdVisual){if(followState)stopResidentFollow(true);else observationResize(true);paint()}}
  document.addEventListener('keydown',e=>{if(!observation)return;if(e.key==='Tab'){
   const controls=[...observationPanel.querySelectorAll('button,select,summary,[tabindex]')].filter(o=>!o.disabled&&o.tabIndex>=0&&o.getClientRects().length)
   if(!controls.length)return
   const at=controls.indexOf(document.activeElement),next=e.shiftKey?(at<=0?controls.length-1:at-1):(at<0||at===controls.length-1?0:at+1)
   e.preventDefault();e.stopImmediatePropagation();controls[next].focus({preventScroll:false});return
  }if(observationPanel.contains(document.activeElement)&&e.key!=='Escape')return;e.preventDefault();e.stopImmediatePropagation();if(e.key==='Escape'){if(carePanel.inviting)carePanel.cancelInvite();else if(carePanel.editSupply&&carePanel.draft)carePanel.cancelPreview();else finishObservation();return}if(carePanel.editSupply&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){carePanel.nudge(e.key==='ArrowLeft'?-.01:e.key==='ArrowRight'?.01:0,e.key==='ArrowUp'?-.01:e.key==='ArrowDown'?.01:0);return}if(e.key==='+'||e.key==='=')observationZoom(.84);if(e.key==='-')observationZoom(1.19)},true)
  if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa'))window.__cozyHabitatHandAdvance=(steps=1)=>{for(let i=0;i<Math.min(300,steps);i++)updateHandPresentation(.06);paint();return holdVisual?.phase||null}
  if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa'))window.__cozyHabitatObservationQA=()=>({phase:observation?.phase||'idle',detailed:observation?.root?.userData?.detailedWorld?{theme:observation.root.userData.detailedWorld.id,diagnostics:observation.root.userData.hamsterMotion?.diagnostics?.(),agents:observation.root.userData.socialState?.agents,underground:true}:null,camera:cam.position.toArray(),target:observationControls?.target.toArray(),distance:observationControls?cam.position.distanceTo(observationControls.target):null,eye:eye.position.toArray(),quaternion:eye.quaternion.toArray(),yaw,pitch,crouched,focus,mode,old:observation?{eye:observation.old.pos.toArray(),quaternion:observation.old.quaternion.toArray(),yaw:observation.old.yaw,pitch:observation.old.pitch}:null,fit:observationFit,controlEnabled:control?.enabled,care:structuredClone(habitatCareSnapshot().state),arranging:!!arrangeRoot,selected:selectedResidentId,following:followState?.id||null,studioShadows:studioShadows?.count||0,halo:!!residentHalo?.visible,held:currentHeld(),handPhase:holdVisual?.phase||null,handPose:holdVisual?{door:(observation.root.userData.detailedWorld?.door||observation.root.getObjectByName('acrylic front drop-down door'))?.rotation.x??null,visible:[holdVisual.left,holdVisual.right,holdVisual.latchHand,holdVisual.touch?.hand].filter(o=>o?.visible).map(o=>({name:o.name,position:o.position.toArray(),sleeve:!!o.getObjectByName('solid continuous knit forearm')}))}:null,guide:carePanel.guideOpen,clockAllowed:carePanel.clockAllowed,refillFocus:observationPanel.dataset.refilling==='true',cageStyle:observation?.root?.getObjectByName('Carnival Village enclosure')?.userData.acrylicStyle??0,refillQueue:[...(observation?.root?.userData.careRefillQueue||[])],handContact:holdVisual?.touch?{kind:holdVisual.touch.kind,style:holdVisual.touch.style,t:holdVisual.touch.t,committed:!!holdVisual.touch.committed}:null,refills:Object.fromEntries(Object.entries(observation?.root?.userData.careRefills||{}).map(([id,e])=>[id,{time:e.time,visible:e.group.children.filter(o=>o.visible).length,hands:!!e.group.getObjectByName('solid continuous knit forearm'),kind:e.kind}])),draft:carePanel.draft,slotPoints:arrangeRoot?carePanel.slots().map(p=>{const w=arrangeRoot.localToWorld(V(p.x,.04,p.z)).project(cam),r=cv.getBoundingClientRect();return {...p,screen:[r.left+(w.x+1)*r.width/2,r.top+(1-w.y)*r.height/2]}}):null,observationBox:observation?.plan?{size:observation.plan.size.toArray(),center:observation.plan.center.toArray()}:null,accessoryPoint:observation?Object.fromEntries(['food','water','toy'].map(id=>{const o=observation.root.userData.detailedWorld?.[id]||observation.root.getObjectByName('care-'+id);if(!o)return [id,null];const p=new T.Box3().setFromObject(o).getCenter(V());const d=observation.root.localToWorld(V(.02,0,0)).sub(observation.root.localToWorld(V(0,0,0)));const r=cv.getBoundingClientRect(),convert=v=>{v.project(cam);return [r.left+(1+v.x)*r.width/2,r.top+(1-v.y)*r.height/2]};return [id,{from:convert(p.clone()),to:convert(p.add(d))}]})):null,accessories:observation?Object.fromEntries(['food','water','toy'].map(id=>[id,observation.root.getObjectByName('care-'+id)?.position.toArray()])):null})
`
