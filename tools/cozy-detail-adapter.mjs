// Preview-only real-renderer extension. The original studio and preview
// use their original model sources, including their saved state keys.
export const detailEffectCode=`
  const detailScreenAnimations=new Map(),detailKitchenAnimations=new Map()
  let detailAnimationFrame=0,detailLast=null,detailPetLast=0,detailDeviceLast=0,detailTickLast=0,detailFrameSpan=16,detailCareWasActive=false
  document.addEventListener('visibilitychange',()=>{detailLast=null;detailPetLast=0;detailCareWasActive=false})
  function refreshDetailScreen(root,item){
    const target=Number(!!item.open)
    if(root.userData.detailScreenTarget===undefined){root.userData.detailScreenTarget=target;setProjectorFraction(root,target);return}
    if(root.userData.detailScreenTarget===target)return
    root.userData.detailScreenTarget=target
    detailScreenAnimations.set(root,{from:root.userData.screenFraction||0,to:target,start:performance.now()})
    if(!detailAnimationFrame)detailAnimationFrame=requestAnimationFrame(detailTick)
  }
  function refreshDetailKitchenHinge(part,open){
    const target=detailKitchenHingeYaw(part.name,open)
    if(part.userData.detailKitchenTarget===undefined){part.userData.detailKitchenTarget=target;part.rotation.y=target;return}
    if(part.userData.detailKitchenTarget===target)return
    part.userData.detailKitchenTarget=target
    detailKitchenAnimations.set(part,{from:part.rotation.y,to:target,start:performance.now()})
  }
  function detailTick(now){
    detailAnimationFrame=0
    if(detailTickLast)detailFrameSpan=detailFrameSpan*.75+Math.min(300,now-detailTickLast)*.25;detailTickLast=now
    let needsFrame=false
    for(const [root,a] of detailScreenAnimations){
      if(!root.parent){detailScreenAnimations.delete(root);continue}
      const q=Math.min(1,Math.max(0,(now-a.start)/560)),p=q*q*(3-2*q)
      setProjectorFraction(root,a.from+(a.to-a.from)*p);renderer.shadowMap.needsUpdate=true;needsFrame=true
      if(q===1)detailScreenAnimations.delete(root)
    }
    for(const [part,a] of detailKitchenAnimations){
      const root=part.parent;let mounted=root
      while(mounted&&!mounted.userData.item)mounted=mounted.parent
      if(!mounted?.parent){detailKitchenAnimations.delete(part);continue}
      const q=Math.min(1,Math.max(0,(now-a.start)/440)),p=q*q*(3-2*q)
      part.rotation.y=a.from+(a.to-a.from)*p;renderer.shadowMap.needsUpdate=true;needsFrame=true
      if(q===1)detailKitchenAnimations.delete(part)
    }
    const cage=nodes.get(CAGE_ID)
    if(!previewOwnsFrame&&(!observation||observation.phase==='active'&&!observation.warming&&!carePanel.editSupply&&observationGPUReady())&&doc&&cage?.visible&&!cage.userData.qaPetPaused&&!document.hidden&&mode!=='plan'){
      const center=cage.getWorldPosition(new T.Vector3());center.y+=.175*cage.scale.y;const cameraPos=cam.getWorldPosition(new T.Vector3());cam.updateMatrixWorld(true)
      const p=center.clone().project(cam),distance=center.distanceTo(cameraPos)
      // In full-house views the pet is too small to see. Do not require
      // continuous full-scene rendering for an off-screen or distant pet.
      if((observation?.phase==='active'||distance<3.6&&p.z<1&&p.z>-1&&Math.abs(p.x)<1.13&&Math.abs(p.y)<1.13)&&(!observation||now-lastObservationRendered>=Math.min(160,Math.max(0,detailFrameSpan-35)))&&now-detailPetLast>=Math.max(observation?.phase==='active'?32:distance<1.35?48:92,Math.min(240,detailFrameSpan*1.35))){
        // The calendar uses elapsed active time, but the visible animal must
        // never traverse several unseen simulation steps between drawn poses.
        // On a slow device let motion temporarily slow rather than jump ahead.
        const activeCalendar=observation?.phase==='active'&&carePanel.clockAllowed&&!document.hidden
        const elapsed=detailLast==null||activeCalendar!==detailCareWasActive?.033:Math.min(.5,(now-detailLast)/1000)
        detailCareWasActive=activeCalendar
        const editing=observation?.phase==='active'&&carePanel.editSupply
        const dt=editing?0:Math.min(.075,elapsed)
        const motion=observation?.phase==='active'&&holdVisual?cage.userData.socialState:updateHamster(cage,dt,activeCalendar,editing?0:elapsed)
        for(const pet of cage.children.filter(o=>o.userData.newborn)){prep(pet);delete pet.userData.newborn;renderer.shadowMap.needsUpdate=true}
        cage.userData.petClock=motion?.clock;if(observation?.phase==='active')refreshObservationHud();needsFrame=true;detailLast=now;detailPetLast=now
      }else if(now-detailLast>500)detailLast=null
    }else detailLast=null
    if(!previewOwnsFrame&&!observation&&doc&&mode==='inside'&&!document.hidden&&now-detailDeviceLast>48){
      detailDeviceLast=now
      for(const i of doc.items.filter(o=>o.immersiveDevice&&o.powered||o.asset==='fixed-5')){
       const root=nodes.get(i.id);if(root&&animateDevice(root,i,now))needsFrame=true
      }
    }
    if(needsFrame&&!previewOwnsFrame)paint()
    detailAnimationFrame=requestAnimationFrame(detailTick)
  }
  detailAnimationFrame=requestAnimationFrame(detailTick)
  // Local test-only inspection of the actual renderer, never loaded or
  // enabled in the public preview. Allows reproducible detail-camera shots.
  if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa')){
    window.__cozyDetailQA={
      view(pos,target){eye.position.set(...pos);lookAt(...target);cam=eye;paint()},
      placementSurfaceAt(x,y){return placementAt({clientX:x,clientY:y})},
      placementRing(){return placementMarker?{visible:placementMarker.visible,position:placementMarker.position.toArray(),normal:V(0,0,1).applyQuaternion(placementMarker.quaternion).toArray(),surface:placementMarker.userData.surface}:null},
      habitat(){const root=nodes.get(CAGE_ID),state=root?.userData.socialState;return {state,visible:root?.visible,world:root?.getWorldPosition(new T.Vector3()).toArray(),pets:(root?.children||[]).filter(p=>p.userData.coat).map(p=>{const m=p.children.find(c=>c.visible),skin=m?.getObjectByName('continuous-sculpted-fur-body');return {id:p.name,visible:p.visible,coat:p.userData.coat,scale:p.scale.x,position:p.position.toArray(),quaternion:p.quaternion.toArray(),heading:p.rotation.y,motion:p.userData.motion,triangles:skin?.geometry.index?.count/3,morphs:skin?.morphTargetInfluences?.slice()}}),wheel:root?.getObjectByName('lavender-wheel')?.rotation.z}},
      lifeFX(){const root=nodes.get(CAGE_ID);return {care:structuredClone(habitatCareSnapshot().state),heart:!!root?.getObjectByName('care-courtship-heart')?.visible,ghosts:(root?.userData.farewells||[]).map(f=>({name:f.ghost.name,y:f.ghost.position.y,fromY:f.from.y,time:f.time,roll:f.roll,feetUp:new T.Vector3(0,1,0).applyQuaternion(f.pet.quaternion).y<-.95,xEyes:(()=>{let c=0;f.pet.traverse(o=>{if(o.name==='farewell-eye-cross'){let visible=true;for(let v=o;v&&v!==f.pet;v=v.parent)if(!v.visible)visible=false;if(visible)c++}});return c})()})),sleepBubbles:(root?.children||[]).filter(o=>o.userData.coat).flatMap(p=>{let out=[];p.traverse(o=>{if(o.name==='sleep-nose-bubble'){let visible=true;for(let v=o;v&&v!==p;v=v.parent)if(!v.visible)visible=false;if(visible)out.push({id:p.name,scale:o.scale.x})}});return out}),sleepPops:(root?.children||[]).filter(o=>o.userData.coat&&o.userData.motion?.sleepPop).map(o=>({id:o.name,pose:o.userData.motion.pose})),poses:(root?.children||[]).filter(o=>o.userData.coat).map(o=>({id:o.name,pose:o.userData.motion?.pose,curl:o.userData.motion?.curl})),babies:(root?.children||[]).filter(o=>o.userData.birthAnimation!==undefined).map(o=>({id:o.name,progress:o.userData.birthAnimation,scale:o.scale.x})),agents:root?.userData.socialState?.agents?.map(p=>({id:p.id,behavior:p.behavior,heading:p.heading,scale:p.scale})),petPoints:(root?.children||[]).filter(o=>o.userData.coat).map(o=>{const pt=residentBodyPoint(o,cam);return {id:o.name,x:pt?.x??-100,y:pt?.y??-100}})}} ,
      habitatPause(v){const root=nodes.get(CAGE_ID);if(root)root.userData.qaPetPaused=!!v;detailLast=null;paint()},
      habitatReset(seed=701){const root=nodes.get(CAGE_ID);if(!root)return;delete root.userData.hamsterMotion;root.userData.hamsterSeed=seed;for(const p of [...root.children].filter(o=>o.userData.coat)){if(p.name.startsWith('hamster-baby-'))root.remove(p);else{p.userData.rear=0;p.userData.squash=1}}const state=updateHamster(root,0);root.userData.petClock=state?.clock;paint();return state},
      habitatAdvance(dt,steps=1,active=false){const root=nodes.get(CAGE_ID);let state;for(let i=0;i<Math.min(400,steps);i++)state=updateHamster(root,Math.min(.075,dt),active&&observation?.phase==='active'&&carePanel.clockAllowed&&!document.hidden);if(root){root.userData.petClock=state?.clock;for(const pet of root.children.filter(o=>o.userData.newborn)){prep(pet);delete pet.userData.newborn;renderer.shadowMap.needsUpdate=true}}refreshObservationHud(true);paint();return state},
      interactionPose(id,part){const root=nodes.get(id),o=part?root?.getObjectByName(part):root;if(!o)return null;o.updateWorldMatrix(true,true);return {position:o.position.toArray(),rotation:o.rotation.toArray().slice(0,3),visible:o.visible,world:o.matrixWorld.toArray()}},
      toiletLidPose(fraction){const root=nodes.get('fixed-5'),lid=root?.getObjectByName('cozy-toilet-lid');if(!lid)return null;lid.userData.lidMotion=null;lid.rotation.z=lid.userData.openAngle*Math.max(0,Math.min(1,fraction));for(const name of ['cozy-toilet-seat','cozy-toilet-inner']){const part=root.getObjectByName(name);if(part)part.visible=name==='cozy-toilet-seat'||fraction>0}paint();return lid.rotation.z},
      screenPoint(id,part){const root=nodes.get(id),o=part?root?.getObjectByName(part):root;if(!o)return null;const point=new T.Box3().setFromObject(o).getCenter(new T.Vector3()).project(cam),r=cv.getBoundingClientRect();return [r.left+(point.x+1)*r.width/2,r.top+(1-point.y)*r.height/2]},
      lampHit(x,y){const h=hitAt({clientX:x,clientY:y});return {id:h.id,panel:h.panel}},
      lampShadeRect(id){const item=doc?.items.find(i=>i.id===id),b=item&&projectLampShade(item),r=cv.getBoundingClientRect();return b?{left:r.left+(1+b.minX)*r.width/2,right:r.left+(1+b.maxX)*r.width/2,top:r.top+(1-b.maxY)*r.height/2,bottom:r.top+(1-b.minY)*r.height/2}:null},
      audit(){
        const screen=nodes.get(SCREEN_ID),cupboard=nodes.get('kitchen-fan-cabinet'),pet=nodes.get(CAGE_ID)?.getObjectByName('hamster-gray')
        const bag={}
        for(const key of [CAGE_ID,'living-rack','bed-desk','bed-bed','bed-cab','bed-curtain','bed-vanity-chair','bed-vanity-mirror','bed-fan','bed-cosmetics','fixed-0','closet-seat','closet-cart','closet-rail','closet-mirror','closet-curtain','closet-ward','closet-desk','closet-chair','closet-monitor','bed-makeup-box','bed-lamp','fixed-5','bath-stool','fixed-6',SCREEN_ID,'fixed-7','bed-frame-a','kitchen-rug']){
          const i=doc?.items.find(o=>o.id===key),o=nodes.get(key)
          if(i&&o){const box=new T.Box3().setFromObject(o);bag[key]={x:i.x,y:i.y,z:i.z,size:i.size,angle:i.angle,fit:detailFits(doc,i),visible:o.visible,parent:i.parent,bounds:[box.min.toArray(),box.max.toArray()]}}
        }
        const knobs={}
        for(const id of ['fixed-13','fixed-14','fixed-15','fixed-16','fixed-17']){
          const arr=[];nodes.get(id)?.traverse(o=>{if(o.name==='round silver door knob')arr.push(o.position.toArray())});knobs[id]=arr
        }
        const beams=[];fullShell?.traverse(o=>{if(o.parent?.name==='revised ceiling beams')beams.push(o.name)})
        const kitchenHinges={}
        for(const [key,spec] of Object.entries(DETAIL_KITCHEN_HINGES)){
          const o=nodes.get(spec.asset)?.getObjectByName(key)
          if(o){o.updateWorldMatrix(true,true);const bounds=new T.Box3().setFromObject(o);kitchenHinges[key]={pivot:o.getWorldPosition(new T.Vector3()).toArray(),yaw:o.rotation.y,target:o.userData.detailKitchenTarget,bounds:[bounds.min.toArray(),bounds.max.toArray()]}}
        }
        const meshBounds=(root,key)=>{const o=root?.getObjectByName(key);if(!o)return null;const b=new T.Box3().setFromObject(o);return [b.min.toArray(),b.max.toArray()]}
        return {sinkPanels:cabinetPanels(doc?.items.find(i=>i.id==='fixed-0')).map(p=>p.key),sinkPanelStates:doc?.items.find(i=>i.id==='fixed-0')?.doorStates,closetDoorBlocked:detailDoorBlocked(doc,doc.items.find(i=>i.id==='fixed-15')),rooms:doc?.rooms,measuredShell:{bedFloor:meshBounds(cutShell,'mesh_0_7'),closetFloor:meshBounds(cutShell,'mesh_0_5'),bedFrame:meshBounds(cutWalls,'mesh_1_16'),bedBeam:meshBounds(fullShell,'bed-long-beam'),doorBlocked:detailDoorBlocked(doc,doc.items.find(i=>i.id==='fixed-14'))},kitchenHinges,mode,focus,items:bag,beams,knobs,pets:(nodes.get(CAGE_ID)?.children||[]).filter(p=>p.userData.coat).map(p=>({id:p.name,coat:p.userData.coat,position:p.position.toArray(),heading:p.rotation.y,...p.userData.motion})),wheel:nodes.get(CAGE_ID)?.getObjectByName('lavender-wheel')?.rotation.z,pet:pet?.position.toArray(),heading:pet?.rotation.y,petClock:nodes.get(CAGE_ID)?.userData.petClock,previewOwnsFrame,camera:cam.position.toArray(),screenFraction:screen?.userData.screenFraction,screenState:doc?.items.find(i=>i.id===SCREEN_ID)?.open,screenVisible:screen?.getObjectByName('screen-fabric')?.visible,cabinetYaw:cupboard?.getObjectByName('hinge-neg-kitchen-fan-cabinet-1')?.rotation.y,screenOpen:doc?.items.find(i=>i.id==='kitchen-fan-cabinet')?.doorStates}
      }
    }
  }
`
