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
    renderer.setPixelRatio(Math.min(ratio,.82))
    const states=doc.items.filter(i=>nodes.get(i.id)?.visible).map(i=>{const o=nodes.get(i.id);return {i,o,position:o.position.clone(),scale:o.scale.clone(),visible:o.visible}})
    const sequence=showcaseOrder(doc.rooms,initialRoom),completed=[]
    const ordered=Object.fromEntries(doc.rooms.map(({id})=>[id,furnitureOrder(doc,states.filter(s=>s.i.room===id&&!isRoomDoor(s.i)&&!s.i.curtain).map(s=>s.i),id).map(i=>states.find(s=>s.i.id===i.id))]))
    const passive=Object.keys(ordered).filter(id=>!sequence.includes(id))
    body.dataset.showcasePassiveRooms=passive.join(',')
    // Every architectural mesh and finished item stays in this one world.
    // Hide unrevealed furniture once; never isolate, reset or clip a room.
    // The hallway door and mirror remain in their real places throughout.
    const revealStates=sequence.flatMap(id=>ordered[id])
    for(const s of revealStates){s.o.visible=false;s.lastPop=-1}
    let stopped=false,raf=0,lastRender=-Infinity,kind='sequence',currentPose,timeline,startedAt=null
    let labelledRoom=sequence[0]||'whole',lastMotion='',scaleMin=1,scaleMax=1
    const counts=Object.fromEntries(sequence.map(id=>[id,ordered[id].length]))
    const settled=new Set(),seenHolds=new Set()
    body.dataset.showcaseState='transition';body.dataset.showcaseMotion='turn';body.dataset.showcaseRoom=labelledRoom
    window.cozyOpeningTips?.setSceneRoom(labelledRoom)
    renderer.shadowMap.needsUpdate=true
    let lastW=0,lastH=0,resolveReady,wholeDrawn=false,readyPublished=false,frameCount=0,lowQuality=false
    const ready=new Promise(resolve=>{resolveReady=resolve})
    function restoreItems(){
      for(const s of states){s.o.position.copy(s.position);s.o.scale.copy(s.scale);s.o.visible=s.visible}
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
        const q=furniturePop(p,k,ordered[id].length)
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
      body.dataset.showcaseArchitecture=String(!!cutShell?.visible&&!!cutWalls?.visible)
      body.dataset.showcaseSpringMin=String(scaleMin);body.dataset.showcaseSpringMax=String(scaleMax)
      body.dataset.showcaseSeenRooms=[...seenHolds].join(',')
    }
    function activateWhole(w,h){
      restoreItems();renderer.clippingPlanes=[];cv.style.opacity=''
      renderer.setPixelRatio(Math.min(ratio,1.0));renderer.setSize(w,h,false)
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
      kind='whole'
    }
    function readPose(){
      if(kind==='whole')return {position:eye.position.toArray(),target:control.target.toArray(),fov:eye.fov}
      return currentPose
    }
    function draw(now){
      if(stopped)return
      const w=Math.max(1,cv.clientWidth),h=Math.max(1,cv.clientHeight),resized=w!==lastW||h!==lastH
      if(now-lastRender>=24||resized){
        const gap=now-lastRender;lastRender=now
        if(kind==='sequence'&&!lowQuality&&frameCount>2&&gap>300){
          lowQuality=true;renderer.setPixelRatio(Math.min(ratio,.54));renderer.setSize(w,h,false)
        }
        const actual=renderer.getSize(new T.Vector2())
        if(renderSize||actual.x!==w||actual.y!==h){renderer.setSize(w,h,false);renderSize=null}
        lastW=w;lastH=h
        const aspect=Math.max(.25,w/h)
        if(kind==='sequence'){
          if(!timeline||resized){timeline=buildShowcaseTimeline(doc.rooms,aspect,sequence,counts,initialPose);body.dataset.showcaseDurationMs=String(Math.round(timeline.duration*1000))}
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
              body.dataset.showcaseTotal=String(counts[id]);body.dataset.showcaseRevealed=String(settled.has(id)?counts[id]:0)
            }
            body.dataset.showcaseProgress=String(Math.round(f.p*100))
            setPose(f.pose,w,h)
            if(f.motion==='hold'){roomFrame(id,f.p);seenHolds.add(id)}
          }
        }else{
          eye.aspect=w/h;eye.updateProjectionMatrix();control.update()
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
      raf=requestAnimationFrame(draw)
    }
    body.dataset.showcaseCompleted='';body.dataset.showcaseProgress='0';body.dataset.showcaseRevealed='0';body.dataset.showcaseTotal=String(ordered[sequence[0]]?.length||0)
    draw(performance.now())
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
