// Preview-only real-renderer extension. The original studio and preview
// use their original model sources, including their saved state keys.
export const detailEffectCode=`
  const detailScreenAnimations=new Map(),detailKitchenAnimations=new Map()
  let detailAnimationFrame=0,detailLast=null,detailPetLast=0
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
    if(!previewOwnsFrame&&doc&&cage?.visible&&!document.hidden&&mode!=='plan'){
      const center=cage.getWorldPosition(new T.Vector3());center.y+=.175*cage.scale.y;const cameraPos=cam.getWorldPosition(new T.Vector3());cam.updateMatrixWorld(true)
      const p=center.clone().project(cam),distance=center.distanceTo(cameraPos)
      // In full-house views the pet is too small to see. Do not require
      // continuous full-scene rendering for an off-screen or distant pet.
      if(distance<3.6&&p.z<1&&p.z>-1&&Math.abs(p.x)<1.13&&Math.abs(p.y)<1.13&&now-detailPetLast>=65){
        const dt=detailLast==null?.065:Math.min(.5,(now-detailLast)/1000),steps=Math.max(1,Math.ceil(dt/.085))
        let motion;for(let k=0;k<steps;k++)motion=updateHamster(cage,dt/steps)
        cage.userData.petClock=motion?.clock;needsFrame=true;detailLast=now;detailPetLast=now
      }else if(now-detailLast>500)detailLast=null
    }else detailLast=null
    if(needsFrame&&!previewOwnsFrame)paint()
    detailAnimationFrame=requestAnimationFrame(detailTick)
  }
  detailAnimationFrame=requestAnimationFrame(detailTick)
  // Local test-only inspection of the actual renderer, never loaded or
  // enabled in the public preview. Allows reproducible detail-camera shots.
  if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa')){
    window.__cozyDetailQA={
      view(pos,target){eye.position.set(...pos);lookAt(...target);cam=eye;paint()},
      screenPoint(id,part){const root=nodes.get(id),o=part?root?.getObjectByName(part):root;if(!o)return null;const point=new T.Box3().setFromObject(o).getCenter(new T.Vector3()).project(cam),r=cv.getBoundingClientRect();return [r.left+(point.x+1)*r.width/2,r.top+(1-point.y)*r.height/2]},
      lampHit(x,y){const h=hitAt({clientX:x,clientY:y});return {id:h.id,panel:h.panel}},
      lampShadeRect(id){const item=doc?.items.find(i=>i.id===id),b=item&&projectLampShade(item),r=cv.getBoundingClientRect();return b?{left:r.left+(1+b.minX)*r.width/2,right:r.left+(1+b.maxX)*r.width/2,top:r.top+(1-b.maxY)*r.height/2,bottom:r.top+(1-b.minY)*r.height/2}:null},
      audit(){
        const screen=nodes.get(SCREEN_ID),cupboard=nodes.get('kitchen-fan-cabinet'),pet=nodes.get(CAGE_ID)?.getObjectByName('hamster')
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
        return {sinkPanels:cabinetPanels(doc?.items.find(i=>i.id==='fixed-0')).map(p=>p.key),sinkPanelStates:doc?.items.find(i=>i.id==='fixed-0')?.doorStates,closetDoorBlocked:detailDoorBlocked(doc,doc.items.find(i=>i.id==='fixed-15')),rooms:doc?.rooms,measuredShell:{bedFloor:meshBounds(cutShell,'mesh_0_7'),closetFloor:meshBounds(cutShell,'mesh_0_5'),bedFrame:meshBounds(cutWalls,'mesh_1_16'),bedBeam:meshBounds(fullShell,'bed-long-beam'),doorBlocked:detailDoorBlocked(doc,doc.items.find(i=>i.id==='fixed-14'))},kitchenHinges,mode,focus,items:bag,beams,knobs,pet:pet?.position.toArray(),heading:pet?.rotation.y,petClock:nodes.get(CAGE_ID)?.userData.petClock,previewOwnsFrame,camera:cam.position.toArray(),screenFraction:screen?.userData.screenFraction,screenState:doc?.items.find(i=>i.id===SCREEN_ID)?.open,screenVisible:screen?.getObjectByName('screen-fabric')?.visible,cabinetYaw:cupboard?.getObjectByName('hinge-neg-kitchen-fan-cabinet-1')?.rotation.y,screenOpen:doc?.items.find(i=>i.id==='kitchen-fan-cabinet')?.doorStates}
      }
    }
  }
`
