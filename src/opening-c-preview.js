// Isolated, read-only preview using the production model and 3D renderer.
// No saved layout, settings, history or service-worker updates.
import { view } from './view.js'
import { sample,upgradeLights } from './layout.js'
import { upgradeGeometry } from './sample-update.js'
const $=id=>document.getElementById(id)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const body=document.body
let renderer,working=false,controller=null,welcomeTimer,doorTimer
const setPhase=phase=>body.dataset.phase=phase
const status=text=>$('loadStatus').textContent=text
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const asset=async name=>{
 const response=await fetch(new URL('../'+name,location.href))
 if(!response.ok)throw Error('無法載入 '+name)
 return response.arrayBuffer()
}
function prepareFlight(){
 $('flightCaption').style.setProperty('--progress','0')
 $('flightLabel').textContent='這是你的家'
 $('flightCaption').querySelector('h2').textContent='從小小的空間開始。'
 $('headline').textContent='回家吧。'
 $('subline').textContent='正在把小小的家準備好…'
 body.classList.remove('show-welcome')
 clearTimeout(welcomeTimer);clearTimeout(doorTimer)
 $('skip').hidden=false;$('after').hidden=true;$('retry').hidden=true
 setPhase('loading')
}
async function complete(){
 await renderer.setMode('inside')
 renderer.fit('living')
 setPhase('done');$('skip').hidden=true;$('after').hidden=false
 body.classList.add('show-welcome')
 welcomeTimer=setTimeout(()=>body.classList.remove('show-welcome'),2100)
 working=false
}
function skip(){
 if(!controller)return
 controller.abort()
 $('skip').hidden=true
 clearTimeout(doorTimer)
 if(!renderer)status('載入完成後將直接進入客廳')
}
$('skip').onclick=skip
$('retry').onclick=()=>location.reload()
$('replay').onclick=()=>play()
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&working)skip()})
async function play({first=false}={}){
 if(working)return
 working=true;controller=new AbortController()
 const signal=controller.signal
 prepareFlight()
 try{
  const startAt=performance.now()
  if(!renderer){
   status('正在載入房屋模型')
   const raw=JSON.parse(new TextDecoder().decode(await asset('home.json')))
   const base=sample(raw),doc=upgradeGeometry(upgradeLights(structuredClone(base)),base)
   if(!signal.aborted)status('正在準備家具與光影')
   renderer=await view($('stage'),()=>{},()=>{},()=>{},asset,()=>{},()=>false,()=>{},null,()=>false)
   renderer.sync(doc,base.items)
   await renderer.prepareInterior()
  }
  if(signal.aborted||reduced.matches){await complete();return}
  // Short intentional hold when models are cached; no false loading percentage.
  await delay(Math.max(0,(first?720:550)-(performance.now()-startAt)))
  if(signal.aborted){await complete();return}
  let currentPhase=''
  await renderer.playIntro('living','',{
   signal,
   onReady(){
    if(signal.aborted)return
    status('門開了，回家吧！')
    $('headline').textContent='門開啦。'
    $('subline').textContent='今天也是好好生活的一天。'
    setPhase('opening')
    doorTimer=setTimeout(()=>{if(!signal.aborted)setPhase('flight')},610)
   },
   onProgress(progress,inside){
    $('flightCaption').style.setProperty('--progress',String(progress))
    const phase=inside?'inside':progress>.65?'down':'overview'
    if(phase===currentPhase)return
    currentPhase=phase
    $('flightLabel').textContent=phase==='inside'?'快到客廳了':phase==='down'?'走進家裡':'這是你的家'
    $('flightCaption').querySelector('h2').textContent=phase==='inside'?'歡迎回家。':phase==='down'?'把鏡頭慢慢降下來。':'六個空間，一個小家。'
   }
  })
  clearTimeout(doorTimer)
  await complete()
 }catch(error){
  console.error(error);working=false;setPhase('loading');$('skip').hidden=true
  $('headline').textContent='家門還沒打開'
  $('subline').textContent='載入沒有完成，請重新試試。'
  status('需要支援 WebGL 2 的瀏覽器');$('retry').hidden=false
 }
}
play({first:true})
