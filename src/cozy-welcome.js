import {t,language} from './i18n.js'
import {clearCoverDissolve} from './cover-dissolve.js'
import {ARRIVAL_APPEAR_MS,ARRIVAL_HOLD_MS,ARRIVAL_FADE_MS} from './cozy-showcase.js'
const $=id=>document.getElementById(id)
const phase=v=>document.body.dataset.phase=v
export async function runCozyWelcome(scene,doc,signal){
 const body=document.body,boot=window.cozyOpeningBoot,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let cover,choice='film'
 if(language()==='en'){const h=document.querySelector('.cozyLaunchCopy h2'),p=document.querySelector('.cozyLaunchCopy p');if(h)h.innerHTML='Make home feel<br>like you.';if(p)p.textContent='Every arrangement opens a new possibility.'}
 const controller=new AbortController(),abort=()=>controller.abort()
 signal?.addEventListener('abort',abort,{once:true})
 for(const [id,label] of [['cozyStartHeading','正在準備你的小窩'],['tipTitle',''],['tipCopy','']])if(label)$(id).textContent=t(label)
 $('enterHome').querySelector('span').textContent=t('進入小窩')
 const lesson=$('cozyTutorialEntry').querySelector('span')||$('cozyTutorialEntry');lesson.textContent=t('新手教學')
 $('cozyArrival').querySelector('b').textContent=t('歡迎到家');$('cozyArrival').querySelector('span').textContent=t('今天想怎麼布置？')
 $('cozyRetry').onclick=()=>location.reload()
 try{
  await scene.prepareAssemblyEntry()
  boot?.ready()
  const initial=boot?.coverState?.()||{}
  body.dataset.coverPreparing='true'
  body.dataset.showcaseProcessingAt=String(performance.now());phase('processing');$('cozyStartHeading').textContent=t('正在布置你的小窩')
  cover=await scene.startAssemblyCover({initialPose:initial.pose,initialRoom:initial.room,reduced})
  body.dataset.coverNative='true';delete body.dataset.coverPreparing
  boot?.stop(true);boot?.takeSkip()
  // Real downloading has finished. This is the actual room construction
  // sequence, not an invented loading percentage; no entry before it ends.
  await cover.ready
  body.dataset.showcaseReadyAt=String(performance.now());phase('entry');cover.unlock();$('cozyStartHeading').textContent=t('今天想怎麼布置？')
  for(const id of ['enterHome','cozyTutorialEntry'])$(id).disabled=false
  choice=await new Promise(resolve=>{
   const buttons={enterHome:'film',cozyTutorialEntry:'tutorial'}
   const finish=value=>{for(const id of Object.keys(buttons))$(id).onclick=null;controller.signal.removeEventListener('abort',cancel);resolve(value)}
   const cancel=()=>finish('film')
   if(controller.signal.aborted){cancel();return}
   for(const [id,value] of Object.entries(buttons))$(id).onclick=()=>finish(value)
   controller.signal.addEventListener('abort',cancel,{once:true})
  })
  phase('starting')
  const startPose=await cover.expand({signal:controller.signal});cover=null
  if(!controller.signal.aborted){
   phase('flight');$('liveHeadline').textContent=t('正在走進你的小窩')
   await scene.playCozyEntrance({signal:controller.signal,startPose,reduced,onProgress(v){
    body.dataset.buildPhase=v.phase;body.dataset.entryGate=String(v.gate);body.dataset.entryWood=String(v.wood);body.dataset.entryElapsed=String(v.elapsed)
   }})
  }
  phase('done');return choice
 }catch(error){
  cover?.stop();boot?.stop();body.dataset.error='true';$('cozyFail').hidden=false
  for(const id of ['enterHome','cozyTutorialEntry'])$(id).disabled=true
  throw error
 }finally{
  signal?.removeEventListener('abort',abort);clearCoverDissolve()
  delete body.dataset.coverActive;delete body.dataset.coverNative;delete body.dataset.coverPreparing;delete body.dataset.coverInteractive
  $('skip').hidden=true
 }
}

// Retain the original text, styling and position. Begin the readable
// three-second hold after a real painted frame, not while the indoor
// renderer is still busy. Fade fully before the guide can appear.
export async function playCozyArrival(){
 const body=document.body,toast=$('cozyArrival')
 const paint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
 const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 await paint()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const animate=(phase,name,ms)=>new Promise(resolve=>{
  let timer
  const finish=reason=>{
   clearTimeout(timer);toast.removeEventListener('animationend',ended);resolve(reason)
  }
  const ended=e=>{if(e.target===toast&&e.animationName===name)finish('animationend')}
  toast.addEventListener('animationend',ended)
  body.dataset.arrivalPhase=phase
  timer=setTimeout(()=>finish('fallback'),ms+6000)
 })
 body.dataset.arrival='true'
 if(!reduced)await animate('appear','cozyArriveIn',ARRIVAL_APPEAR_MS)
 body.dataset.arrivalPhase='hold'
 await paint()
 body.dataset.arrivalHoldAt=String(performance.now())
 await sleep(ARRIVAL_HOLD_MS)
 body.dataset.arrivalFadeAt=String(performance.now())
 if(reduced){await sleep(ARRIVAL_FADE_MS);body.dataset.arrivalEndReason='reduced'}
 else body.dataset.arrivalEndReason=await animate('fade','cozyArriveOut',ARRIVAL_FADE_MS)
 delete body.dataset.arrival;delete body.dataset.arrivalPhase
 await new Promise(resolve=>requestAnimationFrame(resolve))
}
