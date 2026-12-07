// Only the private Cozy preview uses this renderer extension.
export const immersiveViewCode=`
  const nearAction=document.createElement('section')
  nearAction.id='nearAction';nearAction.hidden=true;nearAction.setAttribute('aria-label','附近互动')
  nearAction.innerHTML='<small></small><div></div>';host.append(nearAction)
  let seated=null,nearTarget=null,manualComfortId='',nearSignature='',lastNearMotion=0,nearTimer=0
  function standFromFurniture(){
    if(!seated)return false
    const old=seated;seated=null;standingEye=old.stand[1];crouched=false;eyeOffset=0;jumpStart=null
    eye.position.set(...old.stand);updateCrouch();nearSignature='';nearTarget=null;manualComfortId=''
    closeProximityDuringMove();paint();return true
  }
  function useComfort(i,action){
    const r=doc.rooms.find(r=>r.id===i.room),pose=comfortPose(i,action,r)
    if(!pose)return
    if(i.asset==='fixed-5'&&!i.lidOpen)activate(i.id,'')
    onPick('','dismiss')
    resetStance()
    // Return to actual approach position rather than stepping through a wall.
    const original=[eye.position.x,Math.min(1.58,r.height-.12),eye.position.z]
    if(original[0]>=r.bounds[0]&&original[0]<=r.bounds[2]&&original[2]>=r.bounds[1]&&original[2]<=r.bounds[3])pose.stand=original
    seated=pose;standingEye=pose.position[1];eye.position.set(...pose.position);yaw=pose.yaw;pitch=pose.pitch
    activeInteraction='';interactionAnchor=null;manualComfortId='';nearSignature='';updateCrouch();look()
  }
  if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa')){
   window.__cozyImmersiveQA=()=>({near:nearAction.hidden?null:nearTarget,seated:seated&&{...seated},crouched,eye:eye.position.toArray(),yaw,pitch,jumping:jumpStart!==null,focus,mode,
    effects:doc?.items.filter(i=>i.immersiveDevice).map(i=>({id:i.id,powered:i.powered,visible:nodes.get(i.id)?.getObjectByName('cozy-device-effect')?.visible,rotation:nodes.get(i.id)?.getObjectByName('vent-rotor')?.rotation.z,droplet:nodes.get(i.id)?.getObjectByName('droplet-0')?.position.y})),
    lid:nodes.get('fixed-5')?.getObjectByName('cozy-toilet-lid')?.rotation.z,
    fridge:nodes.get('kitchen-fridge')?.getObjectByName('cozy-fridge-lamp')?.intensity,
    screens:doc?.items.filter(i=>['living-tv-screen','living-monitor','closet-monitor'].includes(i.asset)).map(i=>{const colors=[];nodes.get(i.id)?.traverse(m=>{if(m.userData.screen)colors.push([m.material.color.getHexString(),m.material.emissive.getHexString()])});return {id:i.id,powered:i.powered,colors}})})
  }
  function positionNearAction(){
    if(nearAction.hidden)return
    const r=host.getBoundingClientRect(),safe=host.querySelector('.cozySafeBounds')?.getBoundingClientRect(),b=safe?.width?safe:r
    const bounds={left:b.left+8,top:b.top+8,right:b.right-8,bottom:b.bottom-8}
    const hard=hudObstacles({exclude:['#nearAction','#draftBar','#toast.cozyNotice']})
    const position=overlayPosition(bounds,{width:nearAction.offsetWidth,height:nearAction.offsetHeight},{x:r.left+r.width/2,y:r.top+r.height*.67},hard,[],8)
    nearAction.style.left=(position.x-r.left)+'px';nearAction.style.top=(position.y-r.top)+'px'
  }
  function refreshProximity(){
    if(observation||!doc||mode!=='inside'||document.body.classList.contains('cozyWelcome')||document.body.classList.contains('tutorialActive')||document.querySelector('#dialog[open]')||document.body.classList.contains('detailsOpen')||selection||isBatch?.()||press?.drag||placementCallback){
      nearAction.hidden=true;nearSignature='';return
    }
    if(!seated&&(document.querySelector('#joystick.held')||performance.now()-lastNearMotion<220||activeInteraction&&!manualComfortId)){
      nearAction.hidden=true;nearSignature='';return
    }
    const item=manualComfortId&&doc.items.find(i=>i.id===manualComfortId&&!i.stored&&!i.hidden)
    if(seated)nearTarget={id:seated.itemId,name:doc.items.find(i=>i.id===seated.itemId)?.name||'',actions:[{key:'stand',label:'站起'}]}
    else if(item&&comfortActions(item).length&&item.room===focus&&Math.hypot(eye.position.x-item.x,eye.position.z-item.z)<1.5)
      nearTarget={id:item.id,name:item.name,actions:comfortActions(item)}
    else {manualComfortId='';nearTarget=proximityTarget(doc.items,focus,eye.position.toArray(),yaw,nearTarget,pitch)}
    if(!nearTarget){nearAction.hidden=true;nearSignature='';return}
    const signature=JSON.stringify([nearTarget.id,nearTarget.actions,document.querySelector('#language')?.textContent])
    nearAction.hidden=false
    if(nearSignature!==signature){
      nearSignature=signature
      nearAction.querySelector('small').textContent=t(nearTarget.name)
      const buttons=nearAction.querySelector('div');buttons.replaceChildren()
      for(const a of nearTarget.actions){
        const b=document.createElement('button');b.type='button';b.textContent=t(a.label);b.dataset.nearAction=a.key
        if(a.panel)b.dataset.panel=a.panel
        b.onclick=()=>{const i=doc.items.find(o=>o.id===nearTarget?.id);if(a.key==='stand'){standFromFurniture();cv.focus({preventScroll:true});return}if(!i)return
          if(a.key==='observe-hamster'){beginHamsterObservation(i);return}
          if(a.key==='sit'||a.key==='lie'){useComfort(i,a.key);cv.focus({preventScroll:true});return}
          activate(i.id,a.panel||'');nearSignature='';refreshProximity();cv.focus({preventScroll:true})}
        buttons.append(b)
      }
    }
    positionNearAction()
  }
  function closeProximityDuringMove(){
    if(activeInteraction){activeInteraction='';interactionAnchor=null;onPick('','dismiss')}
    lastNearMotion=performance.now();nearTarget=null;manualComfortId='';nearSignature='';nearAction.hidden=true
    clearTimeout(nearTimer);nearTimer=setTimeout(()=>{refreshProximity();paint()},235)
  }
  // Touching the floating movement target hides proximity actions in the
  // input event itself, not only on the next rendered walking frame.
  document.addEventListener('pointerdown',e=>{
    if(mode==='inside'&&!observation&&e.target?.closest?.('#moveHint,#joystick'))closeProximityDuringMove()
  },true)
  document.addEventListener('pointermove',()=>{
    if(mode==='inside'&&!observation&&document.querySelector('#joystick.held')&&!nearAction.hidden)closeProximityDuringMove()
  },true)
  function showManualComfort(id){
    const i=doc?.items.find(o=>o.id===id)
    if(mode!=='inside'||!comfortActions(i).length)return false
    manualComfortId=id;activeInteraction='';interactionAnchor=null;lastNearMotion=0;nearSignature='';refreshProximity();return true
  }
`
