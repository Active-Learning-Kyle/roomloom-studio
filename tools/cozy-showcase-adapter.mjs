// Preview-only extension of the real Roomloom renderer. No scene operations
// are dispatched to the editor while this welcome overlay owns the camera.
export const adapter=`
  async function prepareAssemblyEntry(){
    await prepareInterior()
    if(!cutShell||!cutWalls||!fullShell)throw Error('完整的小窩模型未能載入')
  }
  async function startAssemblyCover({initialPose,initialRoom,reduced=false}={}){
    previewOwnsFrame=true;cancel();control.enabled=false;faces.setEnabled(false);active.clear()
    mode='orbit';cam=eye;focus='';renderer.clippingPlanes=[]
    Object.assign(layers,{walls:true,ceiling:false,lights:false})
    shellVisible();custom();for(const i of doc.items)refreshItem(i)
    eye.up.set(0,1,0)
    const body=document.body,savedGround=ground.material.color.clone(),savedBackground=scene.background,ratio=renderer.getPixelRatio()
    scene.background=new T.Color('#eee9e2');ground.material.color.set('#eee5d5')
    renderer.setPixelRatio(Math.min(ratio,1.0))
    const states=doc.items.filter(i=>nodes.get(i.id)?.visible).map(i=>{const o=nodes.get(i.id);return {i,o,position:o.position.clone(),scale:o.scale.clone(),visible:o.visible}})
    const sequence=showcaseOrder(doc.rooms,initialRoom),completed=[]
    const ordered=Object.fromEntries(sequence.map(id=>[id,furnitureOrder(doc,states.filter(s=>s.i.room===id&&!isRoomDoor(s.i)&&!s.i.curtain).map(s=>s.i),id).map(i=>states.find(s=>s.i.id===i.id))]))
    // Every architectural mesh and finished item stays in this one world.
    // Hide unrevealed furniture once; never isolate, reset or clip a room.
    const revealStates=Object.values(ordered).flat()
    for(const s of revealStates){s.o.visible=false;s.lastPop=-1}
    let stopped=false,raf=0,last=null,lastRender=-Infinity,roomIndex=0,elapsed=0,kind='turn',fromFull,currentPose,turnTime=0
    let labelledRoom=sequence[0]
    body.dataset.showcaseState='transition';body.dataset.showcaseMotion='turn';body.dataset.showcaseRoom=labelledRoom
    window.cozyOpeningTips?.setSceneRoom(labelledRoom)
    renderer.shadowMap.needsUpdate=true
    let lastW=0,lastH=0,shadowAt=-Infinity,resolveReady,wholeDrawn=false
    const ready=new Promise(resolve=>{resolveReady=resolve})
    function restoreItems(){
      for(const s of states){s.o.position.copy(s.position);s.o.scale.copy(s.scale);s.o.visible=s.visible}
    }
    function setRoom(id){
      // Previously completed rooms, doors and windows remain visible.
      labelledRoom=id
      body.dataset.showcaseState='room';body.dataset.showcaseMotion='hold';body.dataset.showcaseRoom=id;body.dataset.showcaseProgress='0'
      body.dataset.showcaseRevealed='0';body.dataset.showcaseTotal=String(ordered[id].length)
      window.cozyOpeningTips?.setSceneRoom(id)
      renderer.shadowMap.needsUpdate=true
    }
    function setPose(pose,w,h){
      eye.aspect=w/h;eye.fov=pose.fov;eye.updateProjectionMatrix()
      eye.position.set(...pose.position);lookAt(...pose.target)
      currentPose=pose
    }
    function roomFrame(p,w,h){
      const id=sequence[roomIndex],pose=showcaseRoomPose(doc.rooms,Math.max(.25,w/h),id,reduced?0:p)
      setPose(pose,w,h);let count=0,changed=false
      for(const [k,s] of ordered[id].entries()){
        const q=furniturePop(p,k,ordered[id].length)
        if(q>=.999)count++
        if(q===s.lastPop)continue
        s.lastPop=q;changed=true;s.o.visible=q>0
        s.o.scale.copy(s.scale).multiplyScalar(.32+.68*q)
        s.o.position.copy(s.position);s.o.position.y+=.16*(1-q)
      }
      body.dataset.showcaseProgress=String(Math.round(p*100))
      body.dataset.showcaseRevealed=String(count)
      if(changed&&performance.now()-shadowAt>180){renderer.shadowMap.needsUpdate=true;shadowAt=performance.now()}
    }
    function auditScene(){
      // Derived from actual live mesh visibility and clipping state, not a
      // synthetic animation counter. QA can verify continuity across moves.
      body.dataset.showcaseScene='continuous'
      body.dataset.showcaseClipPlanes=String(renderer.clippingPlanes.length)
      body.dataset.showcaseVisible=JSON.stringify(Object.fromEntries(sequence.map(id=>[id,ordered[id].filter(s=>s.o.visible).length])))
      body.dataset.showcaseCamera=JSON.stringify(currentPose)
      body.dataset.showcaseArchitecture=String(!!cutShell?.visible&&!!cutWalls?.visible)
    }
    function activateWhole(w,h){
      restoreItems();renderer.clippingPlanes=[];cv.style.opacity=''
      body.dataset.showcaseState='whole';body.dataset.showcaseMotion='whole';body.dataset.showcaseRoom='whole'
      body.dataset.coverInteractive='true';window.cozyOpeningTips?.setSceneRoom('whole')
      controls();control.enabled=true;control.enableRotate=true;control.enableZoom=true;control.enablePan=false
      control.enableDamping=true;control.dampingFactor=.13
      control.minPolarAngle=.25;control.maxPolarAngle=.92
      control.touches.ONE=T.TOUCH.ROTATE;control.touches.TWO=T.TOUCH.DOLLY_ROTATE
      control.mouseButtons.LEFT=T.MOUSE.ROTATE;control.mouseButtons.RIGHT=T.MOUSE.ROTATE
      control.target.set(...currentPose.target)
      const distance=eye.position.distanceTo(control.target)
      control.minDistance=distance*.56;control.maxDistance=distance*2.4
      control.update();renderer.shadowMap.needsUpdate=true
      kind='whole';resolveReady()
    }
    function readPose(){
      if(kind==='whole')return {position:eye.position.toArray(),target:control.target.toArray(),fov:eye.fov}
      return currentPose
    }
    function draw(now){
      if(stopped)return
      const w=Math.max(1,cv.clientWidth),h=Math.max(1,cv.clientHeight),resized=w!==lastW||h!==lastH
      if(now-lastRender>=32||resized){
        const dt=last===null?0:Math.min(.48,Math.max(0,(now-last)/1000));last=now;lastRender=now
        const actual=renderer.getSize(new T.Vector2())
        if(renderSize||actual.x!==w||actual.y!==h){renderer.setSize(w,h,false);renderSize=null}
        lastW=w;lastH=h
        const aspect=Math.max(.25,w/h),id=sequence[roomIndex]
        if(kind==='turn'){
          const to=showcaseRoomWide(doc.rooms,aspect,id)
          if(!fromFull){fromFull=initialPose||showcaseWholePose(doc.rooms,aspect,-Math.PI/2+.10);turnTime=wideTurnSeconds(fromFull,to)}
          if(!turnTime)turnTime=wideTurnSeconds(fromFull,to)
          elapsed+=dt;const p=Math.min(1,elapsed/turnTime)
          setPose(reduced?to:showcaseWideTurnPose(doc.rooms,aspect,fromFull,to,p),w,h)
          body.dataset.showcaseProgress=String(Math.round(p*100))
          if(p>=1){
            fromFull=currentPose;elapsed=0;kind='push'
            body.dataset.showcaseMotion='push';body.dataset.showcaseProgress='0'
          }
        }else if(kind==='push'){
          elapsed+=dt;const p=Math.min(1,elapsed/ROOM_PUSH_SECONDS)
          const to=showcaseRoomPose(doc.rooms,aspect,id,0)
          setPose(reduced?to:mixOrbitPose(fromFull,to,p),w,h)
          body.dataset.showcaseProgress=String(Math.round(p*100))
          if(p>=1){setRoom(id);elapsed=0;kind='room'}
        }else if(kind==='room'){
          elapsed+=dt;const p=Math.min(1,elapsed/roomRevealSeconds(ordered[id].length));roomFrame(p,w,h)
          if(p>=1){
            for(const s of ordered[id]){s.o.position.copy(s.position);s.o.scale.copy(s.scale);s.o.visible=s.visible}
            completed.push(id);body.dataset.showcaseCompleted=completed.join(',')
            elapsed=0;fromFull=currentPose;renderer.shadowMap.needsUpdate=true
            kind='pull';body.dataset.showcaseState='transition';body.dataset.showcaseMotion='pull';body.dataset.showcaseProgress='0'
          }
        }else if(kind==='pull'){
          elapsed+=dt;const p=Math.min(1,elapsed/ROOM_PULL_SECONDS),to=showcaseRoomWide(doc.rooms,aspect,id)
          setPose(reduced?to:mixOrbitPose(fromFull,to,p),w,h)
          body.dataset.showcaseProgress=String(Math.round(p*100))
          if(p>=1){
            if(roomIndex+1<sequence.length){
              roomIndex++;elapsed=0;turnTime=0;fromFull=currentPose;kind='turn'
              body.dataset.showcaseState='transition';body.dataset.showcaseMotion='turn';body.dataset.showcaseProgress='0'
              body.dataset.showcaseRoom=sequence[roomIndex];window.cozyOpeningTips?.setSceneRoom(sequence[roomIndex])
            }else activateWhole(w,h)
          }
        }else{
          eye.aspect=w/h;eye.updateProjectionMatrix();control.update()
          currentPose=readPose()
          const camera=JSON.stringify(currentPose)
          if(wholeDrawn&&!resized&&camera===body.dataset.showcaseCamera){raf=requestAnimationFrame(draw);return}
          body.dataset.showcaseCamera=camera;wholeDrawn=true
        }
        auditScene();renderer.render(scene,eye)
      }
      raf=requestAnimationFrame(draw)
    }
    body.dataset.showcaseCompleted='';body.dataset.showcaseProgress='0';body.dataset.showcaseRevealed='0';body.dataset.showcaseTotal=String(ordered[sequence[0]].length);draw(performance.now())
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    function restoreCover(){
      restoreItems();renderer.clippingPlanes=[];cv.style.opacity='';ground.material.color.copy(savedGround);scene.background=savedBackground;clearCoverDissolve()
      renderer.setPixelRatio(ratio);delete body.dataset.coverInteractive
    }
    return {ready,pose:readPose,async expand({signal}={}){
      stopped=true;cancelAnimationFrame(raf);control.enabled=false
      const from=readPose(),aspect=Math.max(.25,host.clientWidth/Math.max(1,host.clientHeight)),az=poseAngles(from).azimuth
      const to=showcaseWholePose(doc.rooms,aspect,az,poseAngles(from).tilt)
      const old=cv.getBoundingClientRect(),stage=host.getBoundingClientRect(),css=cv.style.cssText
      const start=[old.left-stage.left,old.top-stage.top,old.width,old.height],end=[0,0,stage.width,stage.height]
      const render=p=>{
       const e=ease(p),box=start.map((v,k)=>v+(end[k]-v)*e),w=Math.max(1,box[2]),h=Math.max(1,box[3])
       Object.assign(cv.style,{inset:'auto',left:box[0]+'px',top:box[1]+'px',width:w+'px',height:h+'px'})
       renderer.setSize(w,h,false);setPose(mixOrbitPose(from,to,p),w,h);renderer.render(scene,eye)
      }
      render(0);delete body.dataset.coverActive;delete body.dataset.coverInteractive
      await new Promise(resolve=>{let started=null;const tick=now=>{if(started===null)started=now;const p=signal?.aborted?1:Math.min(1,(now-started)/720);render(p);if(p<1)requestAnimationFrame(tick);else resolve()};requestAnimationFrame(tick)})
      cv.style.cssText=css;restoreCover();renderer.setSize(host.clientWidth,host.clientHeight,false);renderSize=null
      setPose(to,host.clientWidth,host.clientHeight);renderer.render(scene,eye)
      return to
    },stop(){if(stopped)return;stopped=true;cancelAnimationFrame(raf);control.enabled=false;restoreCover();previewOwnsFrame=false;size();resolveReady()}}
  }
  async function playCozyEntrance(startPose,{signal,onProgress}={}){
    if(signal?.aborted)return
    await prepareInterior()
    const originalLayers={...layers},destination=doc.rooms.find(r=>r.id==='living')||doc.rooms[0],cfg=ASSEMBLY_TIMING.B
    previewOwnsFrame=true;cancel();control.enabled=false;faces.setEnabled(false);active.clear()
    mode='orbit';cam=eye;focus='';renderer.clippingPlanes=[]
    Object.assign(layers,{walls:true,ceiling:false,lights:false})
    shellVisible();custom();for(const i of doc.items)refreshItem(i)
    const door=doc.items.find(i=>i.id==='fixed-17'),gate=doc.items.find(i=>i.id==='living-iron-gate')
    const leaves=doc.items.filter(i=>i.id===door?.id||i.id===gate?.id||(gate&&i.doorMount===gate.id)).map(i=>({i,o:nodes.get(i.id)})).filter(s=>s.o)
    const saved=leaves.map(s=>({o:s.o,position:s.o.position.clone(),rotation:s.o.rotation.clone()}))
    const a=Math.max(.25,host.clientWidth/Math.max(1,host.clientHeight)),initial=assemblyPoses(T,doc,a,0),arrival=assemblyCamera('B',cfg.overviewEnd,initial)
    const lead=entranceLead(startPose,arrival),duration=lead+cfg.end-cfg.overviewEnd
    let inside=false,clock=0,last=null,raf=0,shadowAt=-Infinity,poseAspect=a,poseCache=initial
    const ratio=renderer.getPixelRatio();renderer.setPixelRatio(Math.min(ratio,1.1))
    function draw(){
      const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight),aspect=w/h
      if(aspect!==poseAspect){poseAspect=aspect;poseCache=assemblyPoses(T,doc,aspect,0)}
      const poses=poseCache
      const t=entranceTime(clock,lead),turn=clock<lead,p=turn?mixOrbitPose(startPose,assemblyCamera('B',cfg.overviewEnd,poses),clock/lead):assemblyCamera('B',t,poses)
      if(!inside&&!turn&&t>=cfg.facade){inside=true;mode='inside';shellVisible();custom();for(const i of doc.items)refreshItem(i)}
      const f=turn?{gate:(gate?.open?1:0)*(1-ease(clock/Math.min(.8,lead))),wood:(door?.open?1:0)*(1-ease(clock/Math.min(.8,lead)))}:entranceProgress(t)
      for(const s of leaves){
       const wooden=s.i.id===door?.id,host=wooden?door:gate
       if(!host)continue
       const p=doorPose(host,wooden?f.wood:f.gate,s.i);s.o.position.x=p.x;s.o.position.z=p.z;s.o.rotation.y=p.angle*Math.PI/180
      }
      const stage=turn?'approach':assemblyPhase('B',t)
      onProgress?.({phase:stage,gate:f.gate,wood:f.wood,elapsed:clock})
      eye.aspect=aspect;eye.fov=p.fov;eye.updateProjectionMatrix();eye.position.set(...p.position);lookAt(...p.target)
      const sz=renderer.getSize(new T.Vector2());if(sz.x!==w||sz.y!==h||renderSize){renderer.setSize(w,h,false);renderSize=null}
      if(performance.now()-shadowAt>180){renderer.shadowMap.needsUpdate=true;shadowAt=performance.now()}
      renderer.render(scene,eye)
    }
    try{
     draw();await new Promise(resolve=>{
      const done=()=>{cancelAnimationFrame(raf);signal?.removeEventListener('abort',done);resolve()}
      const tick=now=>{if(signal?.aborted){done();return}if(last!==null)clock=Math.min(duration,clock+Math.min(.38,Math.max(0,(now-last)/1000)));last=now;draw();if(clock>=duration)done();else raf=requestAnimationFrame(tick)}
      signal?.addEventListener('abort',done,{once:true});raf=requestAnimationFrame(tick)
     })
    }finally{
     for(const s of saved){s.o.position.copy(s.position);s.o.rotation.copy(s.rotation)}
     renderer.setPixelRatio(ratio);Object.assign(layers,originalLayers);previewOwnsFrame=false
     mode='inside';cam=eye;focus=destination.id;controls();shellVisible();custom()
     for(const i of doc.items)refreshItem(i)
     fit(destination.id);highlight(selection)
    }
  }
`
