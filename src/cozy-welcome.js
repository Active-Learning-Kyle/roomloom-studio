import {reducedMotion} from './cozy-motion.js'
import {t,language} from './i18n.js'
import {clearCoverDissolve} from './cover-dissolve.js'
import {ARRIVAL_HOLD_MS} from './cozy-showcase.js'
import {showCozyNotice} from './cozy-notice.js'
const $=id=>document.getElementById(id)
const phase=v=>document.body.dataset.phase=v
export async function runCozyWelcome(scene,doc,signal,{entrance=true}={}){
 const body=document.body,boot=window.cozyOpeningBoot,reduced=reducedMotion()
 let cover,choice='film'
 if(language()==='en'){const h=document.querySelector('.cozyLaunchCopy h2'),p=document.querySelector('.cozyLaunchCopy p');if(h)h.innerHTML='Make home feel<br>like you.';if(p)p.textContent='Every arrangement opens a new possibility.'}
 const hig=(id,zh,en)=>{const n=$(id);if(n)n.textContent=language()==='en'?en:zh}
 const syncHig=ready=>{
  hig('higEntryEyebrow','我的溫馨小家','My cozy home')
  hig('higEntryLead',ready?'今天想怎麼布置？':'正在把每個空間布置妥當。',ready?'How will you make it yours?':'Getting each room ready.')
  hig('higEntryStatus','全屋已準備就緒','Your home is ready')
 }
 syncHig(false);hig('coverRoomLabel','準備模型','Preparing model')
 const controller=new AbortController(),abort=()=>controller.abort()
 signal?.addEventListener('abort',abort,{once:true})
 for(const [id,label] of [['cozyStartHeading','正在準備你的小窩'],['tipTitle',''],['tipCopy','']])if(label)$(id).textContent=t(label)
 $('enterHome').querySelector('span').textContent=t('進入小窩')
 const lesson=$('cozyTutorialEntry').querySelector('span')||$('cozyTutorialEntry');lesson.textContent=t('新手教學')
 $('cozyRetry').onclick=()=>location.reload()
 try{
  await scene.prepareAssemblyEntry()
  boot?.ready()
  const initial=boot?.coverState?.()||{}
  body.dataset.coverPreparing='true'
  body.dataset.showcaseProcessingAt=String(performance.now());phase('processing');$('cozyStartHeading').textContent=language()==='en'?'Getting home ready':'準備回家'
  cover=await scene.startAssemblyCover({initialPose:initial.pose,initialRoom:initial.room,reduced})
  body.dataset.coverNative='true';delete body.dataset.coverPreparing
  boot?.stop(true);boot?.takeSkip()
  // Real downloading has finished. This is the actual room construction
  // sequence, not an invented loading percentage; no entry before it ends.
  await cover.ready
  body.dataset.showcaseReadyAt=String(performance.now());phase('entry');cover.unlock();$('cozyStartHeading').textContent=language()==='en'?'Welcome home':'歡迎回家';syncHig(true)
  for(const id of ['enterHome','cozyTutorialEntry'])$(id).disabled=false
  choice=await new Promise(resolve=>{
   const buttons={enterHome:'film',cozyTutorialEntry:'tutorial'}
   const finish=value=>{for(const id of Object.keys(buttons))$(id).onclick=null;controller.signal.removeEventListener('abort',cancel);resolve(value)}
   const cancel=()=>finish('film')
   if(controller.signal.aborted){cancel();return}
   for(const [id,value] of Object.entries(buttons))$(id).onclick=()=>{
    // Synchronous in the user's entry gesture; do not wait until the
    // cinematic has completed, and do not restart on room changes.
    window.cozyMusicRuntime?.restartForEntry?.()
    finish(value)
   }
   controller.signal.addEventListener('abort',cancel,{once:true})
  })
  phase('starting')
  const startPose=await cover.expand({signal:controller.signal});cover=null
  if(!controller.signal.aborted){
   phase('flight');$('liveHeadline').textContent=t('正在走進你的小窩')
   await scene.playCozyEntrance({signal:controller.signal,startPose,reduced,instant:!entrance||reduced,onProgress(v){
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

// Arrival uses precisely the same scene notice surface as an editor message.
// Wait for its fade before starting the guided lesson, without a second box.
export async function playCozyArrival(){
 const body=document.body
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
 body.dataset.arrival='true'
 body.dataset.arrivalEndReason=await showCozyNotice(t('歡迎到家'),{
  detail:t('今天想怎麼布置？'),holdMs:ARRIVAL_HOLD_MS,
  onPhase(phase){
   body.dataset.arrivalPhase=phase
   if(phase==='hold')body.dataset.arrivalHoldAt=String(performance.now())
   if(phase==='fade')body.dataset.arrivalFadeAt=String(performance.now())
  }
 })
 delete body.dataset.arrival;delete body.dataset.arrivalPhase
 await new Promise(resolve=>requestAnimationFrame(resolve))
}
