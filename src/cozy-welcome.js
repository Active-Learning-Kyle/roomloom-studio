import {clearCoverDissolve} from './cover-dissolve.js'
const $=id=>document.getElementById(id)
const phase=v=>document.body.dataset.phase=v
export async function runCozyWelcome(scene,doc,signal){
 const body=document.body,boot=window.cozyOpeningBoot,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let cover,choice='film'
 const controller=new AbortController(),abort=()=>controller.abort()
 signal?.addEventListener('abort',abort,{once:true})
 $('cozyRetry').onclick=()=>location.reload()
 try{
  await scene.prepareAssemblyEntry()
  boot?.ready()
  const initial=boot?.coverState?.()||{}
  body.dataset.coverPreparing='true'
  phase('processing');$('cozyStartHeading').textContent='正在布置你的小窩'
  cover=await scene.startAssemblyCover({initialPose:initial.pose,initialRoom:initial.room,reduced})
  body.dataset.coverNative='true';delete body.dataset.coverPreparing
  boot?.stop(true);boot?.takeSkip()
  // Real downloading has finished. This is the actual room construction
  // sequence, not an invented loading percentage; no entry before it ends.
  await cover.ready
  phase('entry');$('cozyStartHeading').textContent='今天想怎麼布置？'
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
   phase('flight');$('liveHeadline').textContent='正在走進你的小窩'
   await scene.playCozyEntrance(startPose,{signal:controller.signal,onProgress(v){
    body.dataset.buildPhase=v.phase;body.dataset.entryGate=String(v.gate);body.dataset.entryWood=String(v.wood)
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
