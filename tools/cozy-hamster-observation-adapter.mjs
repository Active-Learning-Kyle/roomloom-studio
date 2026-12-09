// Uses the same scene, live mounted cage, and renderer. A separate camera
// layer removes room occluders only in the read-only observation view.
export const hamsterObservationCode=`
  const observationLayer=28,observationCamera=new T.PerspectiveCamera(46,1,.009,80),observationScene=new T.Scene()
  observationScene.environment=scene.environment;observationScene.environmentIntensity=.36;observationScene.background=new T.Color('#e8e0d4')
  let observationControls=null,observationFrame=0,observationFit=1,observationDecor=null,careOutline=null,careDrag=null,lastObservationHudAt=0,lastObservationRendered=0,observationPrepareTimer=0,arrangeCamera=null,arrangeShells=[],arrangeGrid=null,arrangeKey='',arrangeRoot=null,selectedResidentId='',residentHalo=null,holdVisual=null
  const observationPanel=document.createElement('section');observationPanel.id='hamsterObservation';observationPanel.hidden=true;observationPanel.setAttribute('role','dialog');observationPanel.setAttribute('aria-modal','true');observationPanel.setAttribute('aria-label','倉鼠觀察')
  observationPanel.innerHTML='<div class="habitatTop"><button type="button" id="leaveHabitat"><span aria-hidden="true">←</span><b></b></button><div class="habitatTitle"><small>COZY ROOM</small><strong></strong></div><button type="button" id="habitatResidents"><span class="residentDot"></span><b></b><span aria-hidden="true">›</span></button></div><div class="habitatBottom"><span id="habitatGesture"></span><div class="habitatZoom"><button id="habitatZoomOut" type="button" aria-label="縮小">−</button><button id="habitatRecenter" type="button" aria-label="回到正面">↺</button><button id="habitatZoomIn" type="button" aria-label="放大">＋</button></div></div><div id="habitatTransition" aria-hidden="true"></div>'
  host.append(observationPanel)
  const obGet=id=>observationPanel.querySelector('#'+id)
  const carePanel=makeHabitatCarePanel(observationPanel,{language:habitatLanguage,read:()=>({...habitatCareSnapshot(),held:currentHeld(),refilling:Object.keys(observation?.root?.userData.careRefills||{})}),command:(action,value)=>{
   if(observation?.phase!=='active')return {ok:false,reason:'blocked'}
   if(['pet-held','hand-snack'].includes(action)&&holdVisual?.phase==='held'&&holdVisual.id===value){if(holdVisual.touch)return {ok:false,reason:'gentle-wait'};if(action==='hand-snack'){const reason=snackReason(habitatCareSnapshot().state,value);if(reason)return {ok:false,reason}}const h=holdVisual,hand=virtualPalm();hand.name='habitat-interaction-hand';hand.scale.multiplyScalar(.63);hand.traverse(o=>o.layers.enable(observationLayer));observation.root.add(hand);let treat=null;if(action==='hand-snack'){treat=new T.Mesh(new T.CapsuleGeometry(.0025,.005,4,12),new T.MeshStandardMaterial({color:'#ac8755'}));observation.root.add(treat);treat.layers.enable(observationLayer)}h.touch={hand,treat,t:0,kind:action};h.reactAt=h.elapsed;paint();return {ok:true}}
   if(action==='release'&&holdVisual){if(holdVisual.phase==='held')startHandReturn();return {ok:true}}
   const result=habitatCareCommand(observation.root,action,value)
   if(['preview','catalog-preview','catalog-draft'].includes(action))return result
   for(const pet of observation.root.children.filter(o=>o.userData.newborn)){prep(pet);delete pet.userData.newborn}
   if(result.ok&&action!=='preview'){renderer.shadowMap.needsUpdate=true;paint()}return result
  },onLayout:(id,draft)=>applyArrangeMode(id,draft),onSelect:id=>{selectedResidentId=id;paint()}})
  function currentHeld(){
   if(holdVisual)return {id:holdVisual.id,status:holdVisual.phase==='held'?'held':['return','disembark','withdraw','closing'].includes(holdVisual.phase)?'returning':'lifting'}
   return observation?.root?.userData.hamsterMotion?.held||null
  }
  function removeHandVisual(){
   if(!holdVisual)return
   const h=holdVisual,root=observation?.root;holdVisual=null
   if(root)setDropDoor(root,0);if(h.touch){h.touch.hand.removeFromParent();h.touch.treat?.removeFromParent()}
   h.hand.parent?.remove(h.hand);h.hand.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
   if(root){habitatCareCommand(root,'release',h.id);updateHamster(root,0,false)}
   if(observationControls){observationCamera.position.copy(h.camera.position);observationCamera.up.copy(h.camera.up);observationControls.target.copy(h.camera.target);observationControls.enabled=true;observationControls.minDistance=observationFit*.56;observationControls.maxDistance=observationFit*2.25;observationCamera.lookAt(h.camera.target);observationControls.update()}
   observationPanel.dataset.holding='false';observationPanel.dataset.handReady='false';observationResize(false);refreshObservationHud(true)
  }
  function startHandReturn(){if(!holdVisual)return;const h=holdVisual;if(h.touch){h.touch.hand.removeFromParent();h.touch.treat?.removeFromParent();h.touch=null}observationControls.enabled=false;holdVisual.phase='return';holdVisual.elapsed=0;holdVisual.returnFrom=observationCamera.position.clone();holdVisual.returnTarget=observationControls.target.clone();refreshObservationHud(true);paint()}
  function setHoldCamera(h,petPosition,k){
   const w=Math.max(1,host.clientWidth),height=Math.max(1,host.clientHeight),portrait=w<height,panel=carePanel.element.getBoundingClientRect(),bottomCard=observationPanel.dataset.handReady==='true',rail=portrait||bottomCard?0:panel.width+28,availW=Math.max(150,w-rail),availH=Math.max(130,height-((portrait||bottomCard)?panel.height+106:86))
   const center=observation.root.localToWorld(V(petPosition.x,petPosition.y+.022,petPosition.z))
   const radius=Math.max(.208,habitatViewRadius({x:.145,y:.105,z:.13},availW/availH,observationCamera.fov)*height/availH*.54)
   const dir=observation.plan.front.clone().addScaledVector(observation.plan.right,.16).add(V(0,.53,0)).normalize()
   const target=h.camera.target.clone().lerp(center,k),close=center.clone().addScaledVector(dir,radius)
   observationCamera.position.copy(h.camera.position.clone().lerp(close,k));observationControls.target.copy(target);observationCamera.up.set(0,1,0);observationCamera.lookAt(target);observationCamera.updateMatrixWorld(true)
  }
  function updateHandPresentation(){
   const root=observation?.root;if(!root)return
   const motion=root.userData.socialState,held=root.userData.hamsterMotion?.held
   if(!holdVisual&&held?.status==='ready'){
    const agent=motion?.agents.find(a=>a.id===held.id),pet=root.children.find(o=>o.name===held.id&&o.userData.coat);if(!agent||!pet)return
    const hand=virtualPalm(),geometry=holdGeometry({x:agent.x,y:agent.y,z:agent.z})
    geometry.board={x:agent.x,y:.045,z:.209};geometry.outer={x:agent.x,y:.106,z:.305};hand.traverse(o=>o.layers.enable(observationLayer));root.add(hand);setDropDoor(root,0)
    holdVisual={id:held.id,hand,geometry,phase:'opening',elapsed:0,last:performance.now(),camera:{position:observationCamera.position.clone(),target:observationControls.target.clone(),up:observationCamera.up.clone()},agent:{...agent},exitAfter:false,returnWhenReady:false}
    observationControls.enabled=false;observationPanel.dataset.holding='true';refreshObservationHud(true)
   }
   const h=holdVisual;if(!h)return
   const p=root.children.find(o=>o.name===h.id&&o.userData.coat);if(!p){removeHandVisual();return}
   const now=performance.now(),dt=Math.max(0,Math.min(.066,(now-h.last)/1000));h.last=now;h.elapsed+=dt
   const {pad,board,outer}=h.geometry,duration={opening:.75,approach:.80,board:1.35,lift:.92,held:Infinity,return:.92,disembark:1.35,withdraw:.70,closing:.75}[h.phase],q=Math.min(1,h.elapsed/duration)
   let palm=board,pet=pad,walking=false,heading=h.agent.heading,cameraMix=0;h.hand.rotation.set(0,0,0);const latch=t=>{const a=t*Math.PI*.5,tilt=-Math.PI*.5*(1-t),tip=V(0,0,-.059).applyAxisAngle(V(1,0,0),tilt);return {x:0,y:.036+.157*Math.cos(a)-.003*Math.sin(a)-tip.y,z:.165+.157*Math.sin(a)+.003*Math.cos(a)-tip.z}};const turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*smoothStep(t)
   switch(h.phase){
    case 'opening':setDropDoor(root,smoothStep(q));palm=latch(smoothStep(q));h.hand.rotation.x=-Math.PI*.5*(1-q);break
    case 'approach':palm=blendPoint(latch(1),board,q);break
    case 'board':pet=blendPoint(pad,board,Math.max(0,(q-.16)/.84));if(pet.z<.165)pet.y=hasTerrace(habitatCareSnapshot().state.layout)?habitatHeight(pet.x,pet.z):.035;else pet.y=.035+.010*Math.min(1,(pet.z-.165)/.044);heading=turn(h.agent.heading,0,Math.min(1,q/.22));walking=q>.16&&q<1;cameraMix=.18*smoothStep(q);break
    case 'lift':palm=blendPoint(board,outer,q);pet=palm;heading=0;cameraMix=.18+.82*smoothStep(q);break
    case 'held':palm=outer;pet=outer;heading=h.reactAt!==undefined&&h.elapsed-h.reactAt<1.4?.20*Math.sin(Math.PI*(h.elapsed-h.reactAt)/1.4):0;cameraMix=0;break
    case 'return':palm=blendPoint(outer,board,q);pet=palm;heading=0;cameraMix=1-.82*smoothStep(q);break
    case 'disembark':pet=blendPoint(board,pad,Math.max(0,(q-.22)/.78));if(pet.z<.165)pet.y=hasTerrace(habitatCareSnapshot().state.layout)?habitatHeight(pet.x,pet.z):.035;else pet.y=.035+.010*Math.min(1,(pet.z-.165)/.044);heading=turn(0,Math.PI,Math.min(1,q/.23));walking=q>.22&&q<1;cameraMix=.18*(1-smoothStep(q));break
    case 'withdraw':palm=blendPoint(board,latch(1),q);heading=turn(Math.PI,h.agent.heading,q);break
    case 'closing':setDropDoor(root,1-smoothStep(q));palm=latch(1-smoothStep(q));h.hand.rotation.x=-Math.PI*.5*q;break
   }
   h.hand.position.set(palm.x,palm.y,palm.z)
   animateHamsterSculpt(p,{...h.agent,...pet,terrain:null,tube:null,wheelPhase:null,hidePhase:null,phase:'perform',behavior:h.phase==='held'?(h.touch?.kind==='hand-snack'&&h.touch.t>.65&&h.touch.t<1.5?'eat':h.touch?.kind==='pet-held'?'rest':'curious'):'rest',heading,walking,stride:h.elapsed*8,clock:(motion?.clock||0)+h.elapsed,bob:0},dt)
   if(h.phase==='return'&&h.returnFrom){const k=smoothStep(q);setHoldCamera(h,pet,cameraMix);const pos=h.returnFrom.clone().lerp(observationCamera.position,k),target=h.returnTarget.clone().lerp(observationControls.target,k);observationCamera.position.copy(pos);observationControls.target.copy(target);observationCamera.lookAt(target)}
   else if(cameraMix>0||['withdraw','disembark','closing'].includes(h.phase))setHoldCamera(h,pet,cameraMix)
   if(h.touch){const u=h.touch;u.t+=dt;const k=smoothStep(Math.min(1,u.t/.55))*(1-smoothStep(Math.max(0,(u.t-1.15)/.6))),side=u.kind==='hand-snack'?1:-1;u.hand.position.set(outer.x+side*(.12-.074*k),outer.y+(u.kind==='hand-snack'?.039:.115-.055*k),outer.z+(u.kind==='hand-snack'?.025:-.015));u.hand.rotation.set(u.kind==='hand-snack'?0:.36,side*Math.PI*.5,0);if(u.treat){if(u.t>.80&&!u.committed){u.committed=true;habitatCareCommand(root,'hand-snack',h.id)}u.treat.position.set(outer.x+.045-.032*k,outer.y+.032,outer.z+.019);u.treat.visible=u.t<1.05}
    if(u.t>=1.8){u.hand.removeFromParent();u.treat?.removeFromParent();h.touch=null}}
   
   if(q>=1&&h.phase!=='held'){
    const next={opening:'approach',approach:'board',board:'lift',lift:'held',return:'disembark',disembark:'withdraw',withdraw:'closing'}[h.phase]
    if(!next){const exit=h.exitAfter;removeHandVisual();if(exit)finishObservation();return}
    h.phase=next;h.elapsed=0;if(next==='held'){observationPanel.dataset.handReady='true';observationResize(false);setHoldCamera(h,outer,1);observationControls.minDistance=.065;observationControls.maxDistance=.55;observationControls.enabled=true;observationControls.update()}refreshObservationHud(true);if(next==='held'&&h.returnWhenReady)startHandReturn()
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
   for(const [o,visible] of arrangeShells)o.visible=visible;arrangeShells=[]
   if(arrangeGrid){arrangeGrid.parent?.remove(arrangeGrid);arrangeGrid.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});arrangeGrid=null}
   for(const id of ['food','water','toy'])applySupplyPose(arrangeRoot,id,supplyPosition(habitatCareSnapshot().state.layout,id))
   arrangeRoot=null;arrangeKey='';if(careOutline)careOutline.visible=false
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
   if(!id||observation?.phase!=='active'){restoreArrangement();if(observation?.phase==='active')paint();return}
   if(!arrangeRoot){
    if(!habitatCareCommand(observation.root,'arrange-start').ok)return;
    arrangeRoot=observation.root;arrangeCamera={position:observationCamera.position.clone(),target:observationControls.target.clone(),up:observationCamera.up.clone(),fit:observationFit}
    for(const o of arrangeRoot.children.filter(o=>!habitatCareSnapshot().state.layout.catalog&&(o.name==='complete-hollow-tunnel'||o.name==='Dream Carnival Village — approved B'))){arrangeShells.push([o,o.visible]);o.visible=false}
    observationControls.enabled=false;observationPanel.dataset.arranging='true';observationResize(true)
   }
   drawArrangeGrid(id);updateCareOutline();observationLabel();paint()
  }
  function updateCareOutline(){
   const supply=carePanel.editSupply
   if(!supply||!observation){if(careOutline)careOutline.visible=false;return}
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
   observationPanel.querySelector('.habitatTitle strong').textContent=habitatLanguage()==='en'?'Hamster house':'倉鼠小屋';observationPanel.querySelector('.habitatTitle strong').dataset.arrange=habitatLanguage()==='en'?'Residents resting':'住客休息中'
   const active=observation.phase==='active',count=active?habitatCareSnapshot().state.residents.length:observation.root.children.filter(o=>o.userData.coat).length
   obGet('habitatResidents').querySelector('b').textContent=count+'/10 '+t('位小住客')
   obGet('habitatGesture').textContent=active?(holdVisual?(habitatLanguage()==='en'?'Close-up · return safely when ready':'手上觀察 · 完成後放回小屋'):carePanel.editSupply?(habitatLanguage()==='en'?'Floor grid · tap green spots · confirm or cancel':'地面格點 · 點綠色位置 · 確認或取消'):(habitatLanguage()==='en'?'Tap a hamster · drag to orbit · pinch to zoom':'輕點倉鼠互動 · 拖動旋轉 · 雙指縮放')):t(observation.phase==='returning'?'回到小窩中…':'正在靠近小小世界…')
   observationPanel.dataset.phase=observation.phase;observationPanel.dataset.handPhase=holdVisual?.phase||''
   if(active)carePanel.render()
  }
  function makeObservationDecor(){
   if(observationDecor)return observationDecor
   const g=new T.Group();g.name='habitat observation presentation';g.layers.set(observationLayer)
   const hemi=new T.HemisphereLight('#fff9eb','#b8a28c',.95),key=new T.DirectionalLight('#fff0dc',1.36),fill=new T.DirectionalLight('#e3edff',.42)
   for(const o of [hemi,key,fill,key.target,fill.target]){o.layers.set(observationLayer);g.add(o)}
   const floor=new T.Mesh(new T.PlaneGeometry(32,32),new T.MeshBasicMaterial({color:'#e8e0d4',toneMapped:false}));floor.layers.set(observationLayer);floor.rotation.x=-Math.PI/2;g.add(floor)
   const n=64,data=new Uint8Array(n*n*4);for(let j=0;j<n;j++)for(let i=0;i<n;i++){let r=Math.hypot((i-(n-1)/2)/(n/2),(j-(n-1)/2)/(n/2)),k=(j*n+i)*4;data[k]=84;data[k+1]=63;data[k+2]=45;data[k+3]=Math.round(76*Math.max(0,1-r)**1.4)}
   const tex=new T.DataTexture(data,n,n,T.RGBAFormat);tex.needsUpdate=true;const contact=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));contact.layers.set(observationLayer);contact.rotation.x=-Math.PI/2;g.add(contact);observationScene.add(g);observationDecor={g,hemi,key,fill,floor,contact};return observationDecor
  }
  function placeObservationDecor(){const o=makeObservationDecor(),b=observation.plan.box,c=observation.plan.center,s=observation.plan.size
   o.floor.position.set(c.x,b.min.y-.006,c.z);o.contact.position.set(c.x,b.min.y-.002,c.z);o.contact.scale.set(s.x*1.8,s.z*2.25,1)
   o.key.position.copy(c).add(V(-.8,1.6,1.2));o.key.target.position.copy(c);o.fill.position.copy(c).add(V(1.3,.7,-.5));o.fill.target.position.copy(c);o.g.updateMatrixWorld(true)
  }
  function observationResize(reset=false){
   if(observation?.phase!=='active')return
   const old=observationFit,w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight),a=Math.max(.32,w/h),c=observation.plan.center
   const panel=carePanel.element.getBoundingClientRect(),portrait=w<h,bottomCard=observationPanel.dataset.handReady==='true',rail=portrait||bottomCard||!panel.width?0:panel.width+28,top=portrait?113:104,bottom=portrait||bottomCard?(panel.height||0)+114:112
   const availW=Math.max(150,w-rail),availH=Math.max(130,h-top-bottom)
   observationCamera.aspect=a;observationCamera.setViewOffset(w,h,rail/2,(bottom-top)/2,w,h);observationCamera.updateProjectionMatrix();observationFit=habitatViewRadius(observation.plan.size,availW/availH,observationCamera.fov)*h/availH*.84
   if(holdVisual){if(holdVisual.phase!=='held')setHoldCamera(holdVisual,holdVisual.geometry.outer,0);return}
   const arranging=!!arrangeRoot;const direction=arranging?V(0,1,0):reset?observation.plan.front.clone().addScaledVector(observation.plan.right,.20).add(V(0,.28,0)).normalize():observationCamera.position.clone().sub(c).normalize()
   const distance=reset?observationFit:clamp(observationCamera.position.distanceTo(c)/Math.max(.01,old),.56,2.25)*observationFit
   observationCamera.up.copy(arranging?observation.plan.front.clone().negate():V(0,1,0));observationCamera.position.copy(c).addScaledVector(direction,distance);observationCamera.lookAt(c)
   if(observationControls){observationControls.minDistance=observationFit*.56;observationControls.maxDistance=observationFit*2.25;observationControls.target.copy(c);if(!arranging)observationControls.update()}
  }
  function refreshObservationHud(force=false){
   if(observation?.phase!=='active')return
   const now=performance.now();if(force||now-lastObservationHudAt>=200){lastObservationHudAt=now;observationLabel();updateCareOutline()}
  }
  function renderHabitatObservation(){
   if(!observation||observation.phase!=='active')return false
   if(nodes.get(observation.id)!==observation.root){finishObservation(true);return false}
   // Static lagoon is already on the observation layer. Only newly inserted
   // residents/heart/farewell nodes require enabling, and HUD updates are
   // independent of animated frames.
   for(const o of observation.root.children)if(!o.layers.isEnabled(observationLayer))o.traverse(m=>m.layers.enable(observationLayer))
   updateHandPresentation();updateResidentHalo();refreshObservationHud()
   if(carePanel.editSupply)updateCareOutline()
   const clipping=renderer.clippingPlanes,exposure=renderer.toneMappingExposure,shadows=renderer.shadowMap.enabled,dirty=renderer.shadowMap.needsUpdate
   renderer.toneMappingExposure=.74;renderer.clippingPlanes=[];renderer.shadowMap.enabled=false
   try{renderer.render(observationScene,observationCamera)}finally{renderer.shadowMap.enabled=shadows;renderer.shadowMap.needsUpdate=dirty;renderer.clippingPlanes=clipping;renderer.toneMappingExposure=exposure;lastObservationRendered=performance.now()}
   return true
  }
  function observationAnimation(duration,draw,done){
   cancelAnimationFrame(observationFrame);observationFrame=0;const start=performance.now(),ms=cozyReducedMotion()?0:duration
   const tick=now=>{if(!observation)return;const p=ms?Math.min(1,(now-start)/ms):1,k=p*p*(3-2*p);draw(k);paint();if(p<1)observationFrame=requestAnimationFrame(tick);else{observationFrame=0;done()}}
   observationFrame=requestAnimationFrame(tick)
  }
  function activateObservation(){
   if(observation?.phase!=='approaching')return
   // Reuse exactly the original live cage, with its world transform, in a
   // small isolated render scene. This removes traversal of every home mesh.
   // Restore the exact original local transform before the return flight.
   const root=observation.root;root.updateWorldMatrix(true,false)
   observation.mount={parent:root.parent,position:root.position.clone(),quaternion:root.quaternion.clone(),scale:root.scale.clone()}
   observationScene.attach(root)
   root.traverse(o=>o.layers.enable(observationLayer));lastObservationHudAt=0;observation.phase='active';document.body.classList.add('cozyHamsterObservation');document.body.classList.remove('cozyHabitatTransition');cam=observationCamera;observationCamera.layers.set(observationLayer);placeObservationDecor();updateHamster(observation.root,0,false);for(const pet of observation.root.children.filter(o=>o.userData.newborn)){prep(pet);delete pet.userData.newborn}carePanel.show()
   observationControls=new OrbitControls(observationCamera,cv);observationControls.enablePan=false;observationControls.enableZoom=true;observationControls.enableRotate=true;observationControls.minPolarAngle=.20;observationControls.maxPolarAngle=Math.PI/2+.05;observationControls.rotateSpeed=.78;observationControls.zoomSpeed=.85;observationControls.touches.ONE=T.TOUCH.ROTATE;observationControls.touches.TWO=T.TOUCH.DOLLY_PAN;observationControls.mouseButtons.RIGHT=null;observationControls.addEventListener('change',paint)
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
   selectedResidentId=''
   const o=observation;if(o.phase==='returning'&&!immediate)return false
   cancelAnimationFrame(observationFrame);clearTimeout(observationPrepareTimer);observationPrepareTimer=0;observationFrame=0
   restoreArrangement();if(o.mount){const m=o.mount;m.parent.add(o.root);o.root.position.copy(m.position);o.root.quaternion.copy(m.quaternion);o.root.scale.copy(m.scale);o.root.updateMatrixWorld(true);o.mount=null}
   observationControls?.dispose();observationControls=null;carePanel.hide();flushHabitatCare();careDrag=null
   const restore=()=>{cam=eye;eye.position.copy(o.old.pos);eye.quaternion.copy(o.old.quaternion);eye.up.copy(o.old.up);yaw=o.old.yaw;pitch=o.old.pitch;standingEye=o.old.standingEye;crouched=o.old.crouched;eyeOffset=o.old.eyeOffset;walkingWidth=o.old.walkingWidth;focus=o.old.focus;mode=o.old.mode;updateCrouch();control.enabled=o.old.controller;observation=null;observationPanel.hidden=true;document.body.classList.remove('cozyHabitatFocus','cozyHamsterObservation','cozyHabitatTransition');nearSignature='';nearTarget=null;document.dispatchEvent(new Event('cozy:observation'));renderer.shadowMap.needsUpdate=true;size();cv.focus({preventScroll:true});paint()}
   if(immediate){restore();return true}
   const wasActive=o.phase==='active';o.phase='returning';document.body.classList.remove('cozyHamsterObservation');document.body.classList.add('cozyHabitatTransition');cam=eye;observationLabel();size()
   const from=eye.position.clone(),q=eye.quaternion.clone()
   observationAnimation(680,k=>{eye.position.copy(wasActive?approachPoint(o.plan.points,1-k):from.clone().lerp(o.old.pos,k));eye.quaternion.copy(q).slerp(o.old.quaternion,k)},restore);return true
  }
  function observationZoom(f){if(observation?.phase!=='active'||carePanel.editSupply||holdVisual&&holdVisual.phase!=='held')return;const c=observationControls.target,d=observationCamera.position.clone().sub(c),length=clamp(d.length()*f,observationControls.minDistance,observationControls.maxDistance);observationCamera.position.copy(c).addScaledVector(d.normalize(),length);observationControls.update();paint()}
  window.addEventListener('pagehide',flushHabitatCare)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flushHabitatCare()})
  const careRay=new T.Raycaster(),careNDC=new T.Vector2(),carePlane=new T.Plane(),carePoint=new T.Vector3()
  function careRayAt(e){const r=cv.getBoundingClientRect();careNDC.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);careRay.setFromCamera(careNDC,observationCamera)}
  function careLocalAt(e){
   careRayAt(e);const p=observation.root.localToWorld(V(0,.039,0));carePlane.setFromNormalAndCoplanarPoint(V(0,1,0),p)
   return careRay.ray.intersectPlane(carePlane,carePoint)?observation.root.worldToLocal(carePoint.clone()):null
  }
  cv.addEventListener('pointerdown',e=>{
   const id=carePanel.editSupply;if(!id||observation?.phase!=='active'||careDrag||!e.isPrimary||e.button!==0)return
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

  observationPanel.addEventListener('care-view-change',()=>{if(observation?.phase==='active'){observationResize(false);paint()}})
  obGet('leaveHabitat').onclick=()=>finishObservation()
  obGet('habitatZoomOut').onclick=()=>observationZoom(1.19);obGet('habitatZoomIn').onclick=()=>observationZoom(.84);obGet('habitatRecenter').onclick=()=>{if(holdVisual?.phase==='held'){setHoldCamera(holdVisual,holdVisual.geometry.outer,1);paint()}else if(!holdVisual){observationResize(true);paint()}}
  document.addEventListener('keydown',e=>{if(!observation)return;if(e.key==='Tab'){
   const controls=[...observationPanel.querySelectorAll('button,select,summary,[tabindex]')].filter(o=>!o.disabled&&o.tabIndex>=0&&o.getClientRects().length)
   if(!controls.length)return
   const at=controls.indexOf(document.activeElement),next=e.shiftKey?(at<=0?controls.length-1:at-1):(at<0||at===controls.length-1?0:at+1)
   e.preventDefault();e.stopImmediatePropagation();controls[next].focus({preventScroll:false});return
  }if(observationPanel.contains(document.activeElement)&&e.key!=='Escape')return;e.preventDefault();e.stopImmediatePropagation();if(e.key==='Escape'){if(carePanel.editSupply&&carePanel.draft)carePanel.cancelPreview();else finishObservation();return}if(carePanel.editSupply&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){carePanel.nudge(e.key==='ArrowLeft'?-.01:e.key==='ArrowRight'?.01:0,e.key==='ArrowUp'?-.01:e.key==='ArrowDown'?.01:0);return}if(e.key==='+'||e.key==='=')observationZoom(.84);if(e.key==='-')observationZoom(1.19)},true)
  if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa'))window.__cozyHabitatObservationQA=()=>({phase:observation?.phase||'idle',camera:cam.position.toArray(),target:observationControls?.target.toArray(),distance:observationControls?cam.position.distanceTo(observationControls.target):null,eye:eye.position.toArray(),quaternion:eye.quaternion.toArray(),yaw,pitch,crouched,focus,mode,old:observation?{eye:observation.old.pos.toArray(),quaternion:observation.old.quaternion.toArray(),yaw:observation.old.yaw,pitch:observation.old.pitch}:null,fit:observationFit,controlEnabled:control?.enabled,care:structuredClone(habitatCareSnapshot().state),arranging:!!arrangeRoot,selected:selectedResidentId,halo:!!residentHalo?.visible,held:currentHeld(),handPhase:holdVisual?.phase||null,guide:carePanel.guideOpen,clockAllowed:carePanel.clockAllowed,refills:Object.fromEntries(Object.entries(observation?.root?.userData.careRefills||{}).map(([id,e])=>[id,{time:e.time,visible:e.group.children.filter(o=>o.visible).length}])),draft:carePanel.draft,slotPoints:arrangeRoot?carePanel.slots().map(p=>{const w=arrangeRoot.localToWorld(V(p.x,.04,p.z)).project(cam),r=cv.getBoundingClientRect();return {...p,screen:[r.left+(w.x+1)*r.width/2,r.top+(1-w.y)*r.height/2]}}):null,accessoryPoint:observation?Object.fromEntries(['food','water','toy'].map(id=>{const o=observation.root.getObjectByName('care-'+id),p=new T.Box3().setFromObject(o).getCenter(V());const d=observation.root.localToWorld(V(.02,0,0)).sub(observation.root.localToWorld(V(0,0,0)));const r=cv.getBoundingClientRect(),convert=v=>{v.project(cam);return [r.left+(1+v.x)*r.width/2,r.top+(1-v.y)*r.height/2]};return [id,{from:convert(p.clone()),to:convert(p.add(d))}]})):null,accessories:observation?Object.fromEntries(['food','water','toy'].map(id=>[id,observation.root.getObjectByName('care-'+id)?.position.toArray()])):null})
`
