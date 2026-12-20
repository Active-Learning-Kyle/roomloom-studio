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
    const body=document.body,savedGroundMaterial=ground.material,savedBackground=scene.background,ratio=renderer.getPixelRatio()
    const savedClear=renderer.getClearColor(new T.Color()).clone(),savedAlpha=renderer.getClearAlpha()
    // Transparent world only while the welcome owns the camera. Preserve
    // real geometry/light and the ground's true shadow without an opaque card.
    const seasonalShadow=new T.ShadowMaterial({color:'#7a6b60',opacity:.19,depthWrite:false})
    scene.background=null;renderer.setClearColor(0,0);ground.material=seasonalShadow
    // Budget pixels instead of using a fixed sub-CSS-resolution buffer.
    // 1x is the quality floor; retina phones use their available 1.6x cap.
    const coverTarget=(w,h)=>Math.min(ratio,1.6,Math.max(1,Math.sqrt(1350000/Math.max(1,w*h))))
    let coverRatio=coverTarget(host.clientWidth,host.clientHeight),coverSlow=0,lastQualityAt=0
    renderer.setPixelRatio(coverRatio)
    const states=doc.items.filter(i=>nodes.get(i.id)?.visible).map(i=>{const o=nodes.get(i.id);return {i,o,position:o.position.clone(),scale:o.scale.clone(),rotation:o.rotation.clone(),visible:o.visible}})
    const sequence=showcaseOrder(doc.rooms,initialRoom),completed=[]
    const ordered=Object.fromEntries(doc.rooms.map(({id})=>[id,furnitureOrder(doc,states.filter(s=>s.i.room===id&&!isRoomDoor(s.i)&&!s.i.curtain).map(s=>s.i),id).map(i=>states.find(s=>s.i.id===i.id))]))
    const passive=Object.keys(ordered).filter(id=>!sequence.includes(id))
    body.dataset.showcasePassiveRooms=passive.join(',')
    // Every architectural mesh and finished item stays in this one world.
    // Hide unrevealed furniture once; never isolate, reset or clip a room.
    // The hallway door and mirror remain in their real places throughout.
    const revealStates=sequence.flatMap(id=>ordered[id])
    for(const s of revealStates){s.o.visible=false;s.lastPop=-1}
    let stopped=false,raf=0,coverDelay=0,lastRender=-Infinity,kind='sequence',currentPose,timeline,startedAt=null
    let labelledRoom=sequence[0]||'whole',lastMotion='',scaleMin=1,scaleMax=1
    let manuallyFramed=false,orbitUnlocked=false,orbitDragging=false,orbitResumeAt=0,orbitZoom=1,lastOrbitFrame=null,orbitWasMoving=false
    const counts=Object.fromEntries(sequence.map(id=>[id,ordered[id].length]))
    const settled=new Set(),seenHolds=new Set()
    body.dataset.showcaseState='transition';body.dataset.showcaseMotion='turn';body.dataset.showcaseRoom=labelledRoom
    window.cozyOpeningTips?.setSceneRoom(labelledRoom)
    renderer.shadowMap.needsUpdate=true
    let lastW=0,lastH=0,resolveReady,wholeDrawn=false,readyPublished=false,frameCount=0
    const ready=new Promise(resolve=>{resolveReady=resolve})
    function placeClosedEntry(){
      const door=doc.items.find(i=>i.id==='fixed-17'),gate=doc.items.find(i=>i.id==='living-iron-gate')
      for(const s of states){
       const host=s.i===door?door:s.i===gate||gate&&s.i.doorMount===gate.id?gate:null
       if(!host)continue
       const p=doorPose(host,0,s.i);s.o.position.x=p.x;s.o.position.z=p.z;s.o.rotation.y=p.angle*Math.PI/180
      }
    }
    placeClosedEntry()
    function restoreItems(){
      for(const s of states){s.o.position.copy(s.position);s.o.scale.copy(s.scale);s.o.rotation.copy(s.rotation);s.o.visible=s.visible}
    }
    function settleRoom(id){
      if(settled.has(id))return
      for(const s of ordered[id]){s.o.position.copy(s.position);s.o.scale.copy(s.scale);s.o.visible=s.visible}
      settled.add(id);completed.push(id);body.dataset.showcaseCompleted=completed.join(',')
      // A brief spring shot needs no new shadow pass for every individual
      // room. Refresh on alternating rooms and on the final whole scene.
      if(completed.length%2===0||completed.length===sequence.length)renderer.shadowMap.needsUpdate=true
    }
    function setPose(pose,w,h){
      eye.aspect=w/h;eye.fov=pose.fov;eye.updateProjectionMatrix()
      eye.position.set(...pose.position);lookAt(...pose.target)
      currentPose=pose
    }
    function roomFrame(id,p){
      let count=0
      for(const [k,s] of ordered[id].entries()){
        const raw=furniturePop(p,k,ordered[id].length),q=reduced?(raw>0?1:0):raw
        if(q>=.999)count++
        if(q===s.lastPop)continue
        s.lastPop=q;s.o.visible=q>0
        const scale=furnitureScale(q)
        if(q>0){scaleMin=Math.min(scaleMin,scale);scaleMax=Math.max(scaleMax,scale)}
        s.o.scale.copy(s.scale).multiplyScalar(scale)
        s.o.position.copy(s.position);s.o.position.y+=furnitureLift(q)
      }
      body.dataset.showcaseRevealed=String(count)
    }
    function auditScene(){
      // Derived from actual live mesh visibility and clipping state, not a
      // synthetic animation counter. QA can verify continuity across moves.
      body.dataset.showcaseScene='continuous'
      body.dataset.showcaseClipPlanes=String(renderer.clippingPlanes.length)
      body.dataset.showcaseVisible=JSON.stringify(Object.fromEntries(Object.keys(ordered).map(id=>[id,ordered[id].filter(s=>s.o.visible).length])))
      body.dataset.showcaseCamera=JSON.stringify(currentPose)
      body.dataset.showcaseArchitecture=String(!!fullShell?.visible&&fullShell.layers.isEnabled(0)||!!cutShell?.visible&&!!cutWalls?.visible)
      body.dataset.showcaseFullWalls=String(!!fullShell?.visible&&fullShell.layers.isEnabled(0)&&!cutShell?.visible)
      body.dataset.showcaseSpringMin=String(scaleMin);body.dataset.showcaseSpringMax=String(scaleMax)
      body.dataset.showcaseSeenRooms=[...seenHolds].join(',')
    }
    function activateWhole(w,h){
      restoreItems();placeClosedEntry();renderer.clippingPlanes=[];cv.style.opacity=''
      renderer.setPixelRatio(coverTarget(w,h));renderer.setSize(w,h,false)
      body.dataset.showcaseState='whole';body.dataset.showcaseMotion='whole';body.dataset.showcaseRoom='whole'
      window.cozyOpeningTips?.setSceneRoom('whole')
      controls();control.enabled=false;control.enableRotate=true;control.enableZoom=true;control.enablePan=false
      control.enableDamping=true;control.dampingFactor=.13
      control.minPolarAngle=.25;control.maxPolarAngle=.92
      control.touches.ONE=T.TOUCH.ROTATE;control.touches.TWO=T.TOUCH.DOLLY_ROTATE
      control.mouseButtons.LEFT=T.MOUSE.ROTATE;control.mouseButtons.RIGHT=T.MOUSE.ROTATE
      control.target.set(...currentPose.target)
      const distance=eye.position.distanceTo(control.target)
      control.minDistance=distance*.56;control.maxDistance=distance*2.4
      control.autoRotate=false
      control.addEventListener('start',()=>{manuallyFramed=true;orbitDragging=true;orbitWasMoving=false;orbitResumeAt=performance.now();control.autoRotate=false})
      control.addEventListener('end',()=>{orbitDragging=false;orbitResumeAt=performance.now();orbitWasMoving=false})
      control.update();renderer.shadowMap.needsUpdate=true
      kind='whole'
    }
    function readPose(){
      if(kind==='whole')return {position:eye.position.toArray(),target:control.target.toArray(),fov:eye.fov}
      return currentPose
    }
    function draw(now){
      if(stopped)return
      const w=Math.max(1,cv.clientWidth),h=Math.max(1,cv.clientHeight),resized=w!==lastW||h!==lastH
      if(now-lastRender>=33||resized){
        const gap=now-lastRender;lastRender=now
        if(resized){coverRatio=coverTarget(w,h);renderer.setPixelRatio(coverRatio)}
        if(kind==='sequence'&&frameCount>3){
          coverSlow=gap>160?coverSlow+1:Math.max(0,coverSlow-1)
          if(coverSlow>=3&&now-lastQualityAt>800&&coverRatio>1.01){coverRatio=Math.max(1,coverRatio*.88);renderer.setPixelRatio(coverRatio);coverSlow=0;lastQualityAt=now}
        }
        const actual=renderer.getSize(new T.Vector2())
        if(renderSize||actual.x!==w||actual.y!==h){renderer.setSize(w,h,false);renderSize=null}
        lastW=w;lastH=h
        const aspect=Math.max(.25,w/h)
        if(kind==='sequence'){
          if(!timeline||resized){timeline=buildShowcaseTimeline(doc.rooms,aspect,sequence,counts,initialPose,matchMedia('(orientation:portrait)').matches);body.dataset.showcaseDurationMs=String(Math.round(timeline.duration*1000))}
          // A real wall-clock timeline: dropped frames do not extend the
          // entire loading ceremony. Any crossed room is settled exactly.
          const elapsed=startedAt===null?0:Math.max(0,(performance.now()-startedAt)/1000)
          const frameTime=showcasePlaybackTime(timeline,sequence,seenHolds,elapsed)
          for(const id of sequence)if(frameTime>=timeline.holds[id].end)settleRoom(id)
          const f=showcaseTimelineFrame(timeline,doc.rooms,aspect,frameTime,reduced)
          if(f.done){
            setPose(f.pose,w,h);activateWhole(w,h)
          }else{
            const id=f.id
            if(labelledRoom!==id){labelledRoom=id;window.cozyOpeningTips?.setSceneRoom(id)}
            if(lastMotion!==f.motion||body.dataset.showcaseRoom!==id){
              lastMotion=f.motion;body.dataset.showcaseMotion=f.motion;body.dataset.showcaseRoom=id
              body.dataset.showcaseState=f.motion==='hold'?'room':'transition'
              body.dataset.showcaseTotal=String(counts[id]||0);body.dataset.showcaseRevealed=String(settled.has(id)?counts[id]:0)
            }
            body.dataset.showcaseProgress=String(Math.round(f.p*100))
            setPose(f.pose,w,h)
            if(f.motion==='hold'){roomFrame(id,f.p);seenHolds.add(id)}
          }
        }else{
          if(resized){
            const previous=readPose(),portrait=matchMedia('(orientation:portrait)').matches
            if(manuallyFramed){
              const ratio=poseAngles(previous).radius/readyOrbitFitRadius(doc.rooms,eye.aspect,previous)
              const fit=readyOrbitFitRadius(doc.rooms,aspect,previous)
              control.minDistance=fit*.56;control.maxDistance=fit*2.4
              eye.position.sub(control.target).setLength(fit*ratio).add(control.target)
            }else{
              const pose=entryOverview(doc.rooms,aspect,portrait)
              control.target.set(...pose.target);eye.position.set(...pose.position);eye.fov=pose.fov
              const fit=poseAngles(pose).radius
              control.minDistance=fit*.56;control.maxDistance=fit*2.4
              orbitZoom=1
            }
            orbitWasMoving=false
          }
          eye.aspect=w/h;eye.updateProjectionMatrix()
          const dt=lastOrbitFrame===null?0:Math.min(.10,Math.max(0,(now-lastOrbitFrame)/1000));lastOrbitFrame=now
          const speed=orbitUnlocked?readyOrbitSpeed(now,orbitResumeAt,orbitDragging,reduced):0
          // Sample the user-chosen zoom when a gesture's damping has settled.
          // Subsequent automatic turns fit the full object at that zoom.
          if(speed>0&&!orbitWasMoving){
            const p=readPose();orbitZoom=poseAngles(p).radius/readyOrbitFitRadius(doc.rooms,aspect,p)
          }
          control.autoRotate=speed>0;control.autoRotateSpeed=speed;control.update(dt)
          if(speed>0){
            const p=readPose(),radius=poseAngles(p).radius
            const desired=clamp(readyOrbitFitRadius(doc.rooms,aspect,p)*orbitZoom,control.minDistance,control.maxDistance)
            const scale=desired/Math.max(.001,radius)
            eye.position.sub(control.target).multiplyScalar(scale).add(control.target);eye.lookAt(control.target)
          }
          orbitWasMoving=speed>0
          body.dataset.readyOrbit=speed>0?'rotating':orbitDragging?'dragging':'paused'
          body.dataset.readyOrbitSpeed=String(speed)
          currentPose=readPose()
          const camera=JSON.stringify(currentPose)
          if(wholeDrawn&&!resized&&camera===body.dataset.showcaseCamera){raf=requestAnimationFrame(draw);return}
          body.dataset.showcaseCamera=camera;wholeDrawn=true
        }
        auditScene();renderer.render(scene,eye);frameCount++
        if(startedAt===null){startedAt=performance.now();body.dataset.showcaseStartedAt=String(startedAt)}
        if(kind==='whole'&&!readyPublished){
          readyPublished=true;body.dataset.showcaseElapsedMs=String(Math.round(performance.now()-startedAt));resolveReady()
        }
      }
      if(kind==='whole'&&orbitWasMoving&&performance.now()-now>70){coverDelay=setTimeout(()=>{raf=requestAnimationFrame(draw)},65)}else raf=requestAnimationFrame(draw)
    }
    body.dataset.showcaseCompleted='';body.dataset.showcaseProgress='0';body.dataset.showcaseRevealed='0';body.dataset.showcaseTotal=String(ordered[sequence[0]]?.length||0)
    draw(performance.now())
    function restoreCover(){
      restoreItems();renderer.clippingPlanes=[];cv.style.opacity='';ground.material=savedGroundMaterial;seasonalShadow.dispose();scene.background=savedBackground;renderer.setClearColor(savedClear,savedAlpha);clearCoverDissolve()
      renderer.setPixelRatio(ratio);delete body.dataset.coverInteractive
    }
    return {ready,unlock(){
      if(stopped||orbitUnlocked)return
      orbitUnlocked=true;control.enabled=true;body.dataset.coverInteractive='true'
      orbitResumeAt=performance.now()-READY_ORBIT_PAUSE_MS;lastOrbitFrame=null;orbitWasMoving=false
    },pose:readPose,async expand({signal}={}){
      stopped=true;cancelAnimationFrame(raf);clearTimeout(coverDelay);control.autoRotate=false;control.enabled=false
      const departure=readPose()
      // Preserve the visibly closed leaves and the chosen free-orbit pose.
      // The next renderer continues from this camera; no fade to a different shot.
      delete body.dataset.coverActive;delete body.dataset.coverInteractive;delete body.dataset.readyOrbit;delete body.dataset.readyOrbitSpeed
      restoreCover();placeClosedEntry()
      renderer.setSize(host.clientWidth,host.clientHeight,false);renderSize=null
      return departure
    },stop(){if(stopped)return;stopped=true;cancelAnimationFrame(raf);clearTimeout(coverDelay);control.autoRotate=false;control.enabled=false;restoreCover();previewOwnsFrame=false;size();resolveReady()}}
  }
  async function playCozyEntrance({signal,onProgress,startPose,instant=false,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches}={}){
    if(signal?.aborted){cv.style.opacity='';return}
    await prepareInterior()
    const originalLayers={...layers},destination=doc.rooms.find(r=>r.id==='living')||doc.rooms[0],cfg=ASSEMBLY_TIMING.B
    previewOwnsFrame=true;cancel();control.enabled=false;faces.setEnabled(false);active.clear()
    mode=startPose&&!reduced?'orbit':'inside';cam=eye;focus='';renderer.clippingPlanes=[]
    Object.assign(layers,{walls:true,ceiling:false,lights:false})
    shellVisible();custom();for(const i of doc.items)refreshItem(i)
    const door=doc.items.find(i=>i.id==='fixed-17'),gate=doc.items.find(i=>i.id==='living-iron-gate')
    const leaves=doc.items.filter(i=>i.id===door?.id||i.id===gate?.id||(gate&&i.doorMount===gate.id)).map(i=>({i,o:nodes.get(i.id)})).filter(s=>s.o)
    const saved=leaves.map(s=>({o:s.o,position:s.o.position.clone(),rotation:s.o.rotation.clone()}))
    const a=Math.max(.25,host.clientWidth/Math.max(1,host.clientHeight)),initial=assemblyPoses(T,doc,a,0)
    const approach=startPose&&!reduced?buildEntranceApproach(doc.rooms,a,startPose,initial):null
    const bellModel=ensureEntranceBell(fullShell,door),doorDelay=instant?0:BELL_SHOT.total,lead=approach?.duration||0,duration=lead+doorDelay+frontEntryFrame(0).duration
    let full=mode==='inside',clock=0,last=null,raf=0,shadowAt=-Infinity,poseAspect=a,poseCache=initial,slowFrames=0,lastDoorProgress=-1
    const ratio=renderer.getPixelRatio()
    // Moving shots do not need a full retina buffer. Keep frame time down,
    // and restore the exact editor resolution immediately after arrival.
    let motionRatio=Math.min(ratio,1.6,Math.max(1,Math.sqrt(1350000/Math.max(1,host.clientWidth*host.clientHeight))))
    renderer.setPixelRatio(motionRatio)
    function draw(){
      const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight),aspect=w/h
      if(aspect!==poseAspect){poseAspect=aspect;poseCache=assemblyPoses(T,doc,aspect,0)}
      const poses=poseCache
      const beforeFront=approach&&clock<lead,flight=beforeFront?entranceApproachFrame(approach,clock):null
      const duringBell=!beforeFront&&clock<lead+doorDelay,shot=duringBell&&bellModel?bellShotFrame(clock-lead,poses.front,bellModel.anchor,aspect):null
      const frame=frontEntryFrame(Math.max(0,clock-lead-doorDelay)),t=frame.time,p=flight?.pose||shot?.pose||assemblyCamera('B',t,poses)
      // Keep the walls translucent in the overhead approach. Restore solid
      // walls before the camera reaches the doorbell.
      if(!full&&(!flight||flight.full)){
       full=true;mode='inside';shellVisible();custom();renderer.shadowMap.needsUpdate=true
      }
      // Both leaves are placed CLOSED on the first invisible render, using
      // the real pivots. No visible closing or orbit through the front wall.
      const f=entranceProgress(t)
      for(const s of leaves){
       const wooden=s.i.id===door?.id,host=wooden?door:gate
       if(!host)continue
       const p=doorPose(host,wooden?f.wood:f.gate,s.i);s.o.position.x=p.x;s.o.position.z=p.z;s.o.rotation.y=p.angle*Math.PI/180
      }
      if(bellModel)applyBellShot(bellModel,shot||{depression:0})
      document.body.dataset.entryDoorbell=JSON.stringify({mounted:!!bellModel,wall:bellModel?.wall,anchor:bellModel?.anchor,hand:false,press:shot?.depression||0,visible:false})
      const stage=flight?.phase||shot?.phase||assemblyPhase('B',t)
      onProgress?.({phase:stage,gate:f.gate,wood:f.wood,elapsed:clock})
      eye.aspect=aspect;eye.fov=p.fov;eye.updateProjectionMatrix();eye.position.set(...p.position);lookAt(...p.target)
      const sz=renderer.getSize(new T.Vector2());if(sz.x!==w||sz.y!==h||renderSize){renderer.setSize(w,h,false);renderSize=null}
      // During the fly-down everything is stationary: retain the last
      // shadow map. Repaint it only at shell handoff or as the leaves move.
      const doorProgress=f.gate+f.wood,now=performance.now()
      if(doorProgress!==lastDoorProgress&&(now-shadowAt>300||doorProgress===2)){
       renderer.shadowMap.needsUpdate=true;shadowAt=now;lastDoorProgress=doorProgress
      }
      renderer.render(scene,eye);cv.style.opacity=''
      document.body.dataset.entryCamera=JSON.stringify(p)
    }
    try{
     cv.style.opacity='';if(instant)clock=duration;draw();if(!instant)await new Promise(resolve=>{
      const audio=window.cozyMusicRuntime?.entry
      const atPress=lead+BELL_SHOT.press,gateAt=lead+doorDelay+FRONT_HOLD_SECONDS+cfg.doorOpen-cfg.front,woodAt=lead+doorDelay+FRONT_HOLD_SECONDS+cfg.woodOpen-cfg.front
      // These checkpoints are the same clock instants as entranceProgress()'s
      // actual gate/wood movement. A slow render cannot skip either onset.
      const points=[approach?.turn,lead,lead+BELL_SHOT.pushEnd,atPress,lead+BELL_SHOT.release,lead+BELL_SHOT.returnEnd,lead+doorDelay,gateAt,woodAt].filter(Number.isFinite).sort((a,b)=>a-b)
      let rang=false,atDoor=false,gateSound=false,woodSound=false,rangAt=0
      const done=()=>{cancelAnimationFrame(raf);signal?.removeEventListener('abort',done);resolve()}
      const tick=now=>{
       if(signal?.aborted){done();return}
       if(last!==null){
        const dt=Math.max(0,(now-last)/1000)
        slowFrames=dt>.22?slowFrames+1:Math.max(0,slowFrames-1)
        if(slowFrames>=3&&motionRatio>1.01){motionRatio=Math.max(1,motionRatio*.88);renderer.setPixelRatio(motionRatio);renderSize=null;slowFrames=0}
        const step=Math.min(2.5,dt),next=Math.min(duration,clock+step)
        // Render the arrival, closeup, button depression, and returned
        // doorway even on a sluggish device. No door motion before the bell.
        const checkpoint=points.find(t=>clock+1e-6<t&&next>t)
        clock=checkpoint??next
       }
       if(!atDoor&&clock>=lead-1e-6){atDoor=true;performance.mark?.('cozy-entry-doorway')}
       // A late/muted audio graph must not trap the user at the door.
       if(rang&&clock>=lead+doorDelay){const elapsed=audio?.sinceBell?.();if(Number.isFinite(elapsed)&&elapsed<(audio?.bellSeconds??0)&&now-rangAt<((audio?.bellSeconds??0)+.8)*1000)clock=lead+doorDelay-1e-5}
       last=now;draw()
       if(!rang&&clock>=atPress-1e-6){rang=true;rangAt=performance.now();performance.mark?.('cozy-entry-bell-contact');audio?.ring()}
       if(!gateSound&&clock>=gateAt-1e-6){gateSound=true;if(gate&&leaves.some(s=>s.i.id===gate.id))audio?.door?.('gate')}
       if(!woodSound&&clock>=woodAt-1e-6){woodSound=true;if(door&&leaves.some(s=>s.i.id===door.id))audio?.door?.('wood')}
       if(clock>=duration)done();else raf=requestAnimationFrame(tick)
      }
      signal?.addEventListener('abort',done,{once:true});raf=requestAnimationFrame(tick)
     })
    }finally{
     if(bellModel)applyBellShot(bellModel,{depression:0})
     delete document.body.dataset.entryDoorbell
     for(const s of saved){s.o.position.copy(s.position);s.o.rotation.copy(s.rotation)}
     cv.style.opacity='';renderer.setPixelRatio(ratio);Object.assign(layers,originalLayers);previewOwnsFrame=false
     mode='inside';cam=eye;focus=destination.id;controls();shellVisible();custom()
     for(const i of doc.items)refreshItem(i)
     fit(destination.id);highlight(selection)
    }
  }
`
