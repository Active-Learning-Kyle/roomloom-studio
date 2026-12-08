import {t} from './i18n.js'
// Shared rectangle placement for the compact edit float and tutorial card.
// Prefer a completely clear slot; if a crowded small viewport leaves none,
// protect the interactive controls before the furniture footprint.
const clamp=(v,a,b)=>Math.max(a,Math.min(Math.max(a,b),v))
export const overlapArea=(a,b,gap=0)=>Math.max(0,Math.min(a.right,b.right+gap)-Math.max(a.left,b.left-gap))*Math.max(0,Math.min(a.bottom,b.bottom+gap)-Math.max(a.top,b.top-gap))
export function overlayPosition(bounds,size,anchor,hard=[],soft=[],gap=8){
 const w=Math.min(size.width,bounds.right-bounds.left),h=Math.min(size.height,bounds.bottom-bounds.top)
 const x0=bounds.left,x1=bounds.right-w,y0=bounds.top,y1=bounds.bottom-h
 const xs=[x0,x1,(x0+x1)/2,anchor.x-w/2,anchor.x-w-gap,anchor.x+gap]
 const ys=[y0,y1,(y0+y1)/2,anchor.y-h/2,anchor.y-h-gap,anchor.y+gap]
 for(const b of [...hard,...soft]){
  xs.push(b.left-w-gap,b.right+gap,(b.left+b.right-w)/2)
  ys.push(b.top-h-gap,b.bottom+gap,(b.top+b.bottom-h)/2)
 }
 const unique=(values,min,max)=>[...new Set(values.map(v=>Math.round(clamp(v,min,max))))]
 let best=null
 for(const x of unique(xs,x0,x1))for(const y of unique(ys,y0,y1)){
  const box={left:x,top:y,right:x+w,bottom:y+h}
  const penalty=(list)=>list.reduce((sum,b)=>sum+overlapArea(box,b,gap),0)
  const blocked=penalty(hard),covered=penalty(soft)
  const distance=Math.hypot(x+w/2-anchor.x,y+h/2-anchor.y)
  const score=(blocked?1e6+blocked*100:0)+covered*.06+distance
  if(!best||score<best.score)best={x,y,score,blocked,covered}
 }
 return best||{x:x0,y:y0,blocked:0,covered:0}
}
const selectors=['#walkNav','#operationHint','#stageModes','#toolbar','#selectionBar','#stancePad','#moveHint','#joystick.held','#precisionControl','#precisionFeedback','#browser.open','#itemTray.open','#walkMenu','#placementCancel','#inspector','#draftBar','#nearAction','#toast.cozyNotice','.sceneHandles button','.sceneAction','.stretchStatus']
export function visibleRect(el){
 if(!el||el.closest('[hidden]'))return null
 const s=getComputedStyle(el)
 if(s.display==='none'||s.visibility!=='visible'||Number(s.opacity)===0)return null
 const r=el.getBoundingClientRect()
 return r.width>2&&r.height>2&&r.right>0&&r.bottom>0&&r.left<innerWidth&&r.top<innerHeight?r:null
}
export function hudObstacles({exclude=[],desktop=false}={}){
 const result=[]
 for(const s of [...selectors,...(desktop?['header','#browser']:[])]){
  if(exclude.includes(s))continue
  for(const el of document.querySelectorAll(s)){
   const r=visibleRect(el);if(r)result.push(r)
  }
 }
 return result
}
function usableBounds(stage,safe){
 const r=safe.getBoundingClientRect()
 const vv=window.visualViewport
 const l=vv?.offsetLeft||0,t=vv?.offsetTop||0
 return {left:Math.max(r.left,l+8),right:Math.min(r.right,l+(vv?.width||innerWidth)-8),top:Math.max(r.top,t+8),bottom:Math.min(r.bottom,t+(vv?.height||innerHeight)-8)}
}
// Exactly one surface owns Save, Discard and history at a time. Desktop
// always uses its stable top toolbar; compact uses the property footer or
// the edit-history popover, never both. Fullscreen gets the floating fallback.
export function draftActionSurface({compact,fullscreen,details,booting,dragging,press,dialog,lesson,step,pending,history,requested}){
 const hasHistory=!!(pending||history),blocked=!!(booting||dragging||press||dialog)
 if(!compact&&!fullscreen)return {owner:'header',toggle:false,float:false}
 if(compact&&details&&!fullscreen)return {owner:'inspector',toggle:false,float:false}
 if(blocked||!hasHistory)return {owner:'none',toggle:false,float:false}
 const lessonHistory=!!(lesson&&['undo','redo','save'].includes(step))
 if(fullscreen)return {owner:'floating',toggle:false,float:!!(pending||lessonHistory)}
 return {owner:'floating',toggle:!lesson,float:!!(lessonHistory||requested)}
}
export function installCompactDraftHud({compact,state,selectionRegion}){
 const stage=document.getElementById('stage'),bar=document.getElementById('draftBar'),toggle=document.getElementById('draftToggle')
 const orientation=()=>matchMedia('(orientation:landscape)').matches?'landscape':'portrait'
 document.body.dataset.cozyHudOrientation=orientation()
 const safe=document.createElement('div');safe.className='cozySafeBounds';safe.setAttribute('aria-hidden','true');stage.append(safe)
 let lastPoint=null,anchor=null,pointerId=null,press=false,lastTime=0,lastKey='',frame=0,hiddenState=null,resizeFrame=0,resizeGeneration=0,requested=false,lastPending=false
 toggle.onclick=()=>{requested=!requested;lastKey='';pulse()}
 const setHidden=hidden=>{if(hiddenState===hidden)return;hiddenState=hidden;bar.classList.toggle('cozyFloatHidden',hidden);if(hidden)bar.setAttribute('aria-hidden','true');else bar.removeAttribute('aria-hidden')}
 const onPointer=e=>{
  if(!compact.matches||!stage.contains(e.target)||e.target.closest('#draftBar'))return
  const r=stage.getBoundingClientRect()
  lastPoint={x:clamp((e.clientX-r.left)/r.width,0,1),y:clamp((e.clientY-r.top)/r.height,0,1),time:performance.now()}
 }
 document.addEventListener('pointerdown',e=>{
  onPointer(e)
  if(!e.target.closest('#draftBar,#draftToggle')){requested=false;lastKey='';pulse()}
  if(e.target.closest('#stage>canvas,.sceneHandles,.faceArrow,#inspector input,#inspector select')){
   pointerId=e.pointerId;press=true;pulse()
  }
 },true)
 document.addEventListener('pointermove',e=>{if(e.pointerId===pointerId)onPointer(e)},true)
 const release=e=>{
  if(e.pointerId===pointerId){onPointer(e);pointerId=null;press=false;lastKey='';pulse()}
  else onPointer(e)
 }
 document.addEventListener('pointerup',release,true)
 document.addEventListener('pointercancel',release,true)
 window.addEventListener('blur',()=>{press=false;pointerId=null;pulse()})
 function noteEdit(){
  requested=false
  if(lastPoint&&performance.now()-lastPoint.time<2500)anchor={x:lastPoint.x,y:lastPoint.y}
  lastKey='';pulse()
 }
 function pulse(){
  if(!frame)frame=requestAnimationFrame(tick)
 }
 function tick(now){
  frame=0
  const isCompact=compact.matches
  document.body.classList.toggle('cozyCompactHud',isCompact)
  if(isCompact&&document.body.dataset.cozyHudOrientation!==orientation()&&!document.body.classList.contains('cozyHudRelayout'))relayout()
  const s=state()
  const fullscreen=document.body.classList.contains('walkFullscreen')
  const hasHistory=!!(s.pending||s.history)
  if(lastPending&&!s.pending)requested=false
  lastPending=!!s.pending
  if(!hasHistory||s.booting||s.dialog||s.dragging||press||s.details||!isCompact)requested=false
  const surface=draftActionSurface({...s,compact:isCompact,fullscreen,press,requested})
  document.body.dataset.draftActionSurface=surface.owner
  const toggleHidden=!surface.toggle
  if(toggle.hidden!==toggleHidden)toggle.hidden=toggleHidden
  const dirtyValue=String(!!s.pending);if(toggle.dataset.dirty!==dirtyValue)toggle.dataset.dirty=dirtyValue
  const label=t(s.pending?'未保存的修改':'编辑记录')
  const historyLabel=t('编辑记录')+(s.pending?' · '+t('未保存的修改'):'')
  if(toggle.title!==historyLabel){toggle.title=historyLabel;toggle.setAttribute('aria-label',historyLabel)}
  if(toggle.dataset.status!==label)toggle.dataset.status=label
  const hide=!surface.float
  const expanded=String(!hide&&!s.lesson&&isCompact);if(toggle.getAttribute('aria-expanded')!==expanded)toggle.setAttribute('aria-expanded',expanded)
  setHidden(hide)
  if(!isCompact){bar.style.removeProperty('--cozy-float-x');bar.style.removeProperty('--cozy-float-y');lastKey='';frame=requestAnimationFrame(tick);return}
  if(!hide&&!bar.hidden&&now-lastTime>90){
   lastTime=now
   const r=stage.getBoundingClientRect(),bounds=usableBounds(stage,safe),w=bar.offsetWidth,h=bar.offsetHeight
   if(w&&h&&bounds.right>bounds.left+w-1&&bounds.bottom>bounds.top+h-1){
    const selected=selectionRegion?.(),hard=hudObstacles({exclude:['#draftBar']})
    const soft=selected?[selected]:[]
    // A tutorial history action always lives away from the active card; the
    // card itself avoids the bar. No mutually chasing overlays.
    const a=anchor?{x:r.left+anchor.x*r.width,y:r.top+anchor.y*r.height}:selected?{x:(selected.left+selected.right)/2,y:(selected.top+selected.bottom)/2}:{x:r.left+r.width/2,y:r.top+r.height*.57}
    const key=JSON.stringify([bounds,w,h,Math.round(a.x),Math.round(a.y),hard.map(o=>[o.left,o.top,o.right,o.bottom].map(Math.round)),soft.map(o=>[o.left,o.top,o.right,o.bottom].map(Math.round))])
    if(key!==lastKey){
     const p=overlayPosition(bounds,{width:w,height:h},a,hard,soft,8)
     bar.style.setProperty('--cozy-float-x',Math.round(p.x-r.left)+'px')
     bar.style.setProperty('--cozy-float-y',Math.round(p.y-r.top)+'px')
     bar.style.setProperty('--cozy-float-w',w+'px');bar.style.setProperty('--cozy-float-h',h+'px')
     bar.dataset.clear=String(!p.blocked);lastKey=key
    }
   }
  }
  frame=requestAnimationFrame(tick)
 }
 // Responsive CSS changes before WebGL projects the next handle positions.
 // Never expose stale floating coordinates while the viewport is rotating.
 function relayout(){
  if(!compact.matches){document.body.classList.remove('cozyHudRelayout');return}
  const generation=++resizeGeneration;lastKey='';lastTime=0
  document.body.classList.add('cozyHudRelayout')
  cancelAnimationFrame(resizeFrame)
  resizeFrame=requestAnimationFrame(()=>{resizeFrame=requestAnimationFrame(()=>{resizeFrame=requestAnimationFrame(()=>{
   if(generation!==resizeGeneration)return
   document.body.dataset.cozyHudOrientation=orientation();document.body.classList.remove('cozyHudRelayout');lastKey='';lastTime=0;pulse()
  })})})
  pulse()
 }
 window.addEventListener('resize',relayout,{passive:true})
 window.visualViewport?.addEventListener('resize',relayout,{passive:true})
 new ResizeObserver(relayout).observe(stage)
 compact.addEventListener('change',()=>{lastKey='';relayout();pulse()})
 pulse()
 return {noteEdit,pulse}
}

// A handle stack is one rectangle for collision avoidance. The draft float
// yields to these controls rather than the two overlays repositioning each other.
export function fitSceneHandles(host,buttons,projected,step){
 if(!buttons.length)return false
 const r=host.getBoundingClientRect(),safe=host.querySelector('.cozySafeBounds')?.getBoundingClientRect()
 const b=safe?.width&&safe?.height?safe:r
 const bounds={left:b.left+5,top:b.top+5,right:b.right-5,bottom:b.bottom-5}
 const w=Math.max(...buttons.map(x=>x.offsetWidth||40)),h=Math.max(...buttons.map(x=>x.offsetHeight||40)),n=buttons.length
 const object={left:r.left+(1+projected.minX)*r.width/2,right:r.left+(1+projected.maxX)*r.width/2,top:r.top+(1-projected.maxY)*r.height/2,bottom:r.top+(1-projected.minY)*r.height/2}
 const hard=hudObstacles({exclude:['#draftBar','.sceneHandles button','.sceneAction','#toast.cozyNotice','#precisionFeedback']})
 const a={x:object.right+20,y:object.top+Math.min(80,(object.bottom-object.top)/2)}
 const v=overlayPosition(bounds,{width:w,height:h+step*(n-1)},a,hard,[object],4)
 const horizontal=overlayPosition(bounds,{width:w+step*(n-1),height:h},a,hard,[object],4)
 const row=horizontal.score+18<v.score
 const p=row?horizontal:v
 buttons.forEach((button,k)=>{
  button.style.left=(p.x-r.left+w/2+(row?k*step:0))+'px'
  button.style.top=(p.y-r.top+h/2+(row?0:k*step))+'px'
 })
 return true
}
export function fitSceneAction(host,button){
 const r=host.getBoundingClientRect(),b=button.getBoundingClientRect()
 if(!b.width||!b.height)return
 const safe=host.querySelector('.cozySafeBounds')?.getBoundingClientRect()
 const usable=safe?.width&&safe?.height?safe:r
 const bounds={left:usable.left+5,right:usable.right-5,top:usable.top+5,bottom:usable.bottom-5}
 const hard=hudObstacles({exclude:['#draftBar','.sceneAction','#toast.cozyNotice']})
 if(!hard.some(o=>overlapArea(b,o,4)))return
 const p=overlayPosition(bounds,{width:b.width,height:b.height},{x:(b.left+b.right)/2,y:(b.top+b.bottom)/2},hard,[],4)
 button.style.left=(p.x-r.left+b.width/2)+'px'
 button.style.top=(p.y-r.top)+'px'
}
