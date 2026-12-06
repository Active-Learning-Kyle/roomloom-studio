// Isolated, read-only preview using the production model and 3D renderer.
// No saved layout, settings, history or service-worker updates.
import { view } from './view.js'
import { sample,upgradeLights } from './layout.js'
import { upgradeGeometry } from './sample-update.js'
const $=id=>document.getElementById(id)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const body=document.body
let renderer,working=false,controller=null,welcomeTimer,doorTimer,rooms
const setPhase=phase=>body.dataset.phase=phase
const status=text=>$('loadStatus').textContent=text
const delay=(ms,signal)=>new Promise(resolve=>{
 if(ms<=0||signal?.aborted||reduced.matches){resolve();return}
 const done=()=>{clearTimeout(timer);signal?.removeEventListener('abort',done);resolve()}
 const timer=setTimeout(done,ms)
 signal?.addEventListener('abort',done,{once:true})
})
const stage=(value,label)=>{
 body.dataset.loadStage=value
 status(label)
 return performance.now()
}
const hold=(since,ms,signal)=>delay(Math.max(0,ms-(performance.now()-since)),signal)
const svgNS='http://www.w3.org/2000/svg'
function vector(tag,attrs){
 const el=document.createElementNS(svgNS,tag)
 for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value)
 return el
}
// Draw the actual sample room footprints, not a generic stock house.
// The sequential reveal is presentation only; each milestone advances after its resource is available.
function drawRoomPlan(list){
 const g=$('roomPlan');g.replaceChildren()
 if(!list?.length)return
 const minX=Math.min(...list.map(r=>r.bounds[0])),maxX=Math.max(...list.map(r=>r.bounds[2]))
 const minZ=Math.min(...list.map(r=>r.bounds[1])),maxZ=Math.max(...list.map(r=>r.bounds[3]))
 const scale=Math.min(322/(maxZ-minZ),143/(maxX-minX))
 const ox=(420-(maxZ-minZ)*scale)/2,oy=(290-(maxX-minX)*scale)/2
 const names={living:'客廳',bed:'臥室',closet:'衣帽間',hall:'走廊',kitchen:'廚房',bath:'衛浴'}
 const colors={living:'#eee2cf',bed:'#f0e5d6',closet:'#e1d2bf',hall:'#e6d8c4',kitchen:'#e9e0d0',bath:'#dfd9cf'}
 list.forEach((room,i)=>{
  const [left,near,right,far]=room.bounds
  const x=ox+(near-minZ)*scale,y=oy+(left-minX)*scale,w=(far-near)*scale,h=(right-left)*scale
  const tile=vector('g',{class:'room-plan-tile','data-room':room.id,style:'--room-delay:'+(i*75)+'ms'})
  tile.append(vector('rect',{x:x+2,y:y+3,width:w,height:h,rx:1,fill:'#a78c6b',opacity:'.14'}))
  tile.append(vector('rect',{x,y,width:w,height:h,rx:1,fill:colors[room.id]||'#eadbc6',stroke:'#aa8767','stroke-width':'1.8'}))
  const label=vector('text',{x:x+w/2,y:y+h/2+3.5,fill:'#75583e','font-size':Math.min(11,h*.24,w/(room.id==='closet'?3.4:2.6)),'text-anchor':'middle','font-weight':'550'})
  label.textContent=names[room.id]||room.name
  tile.append(label);g.append(tile)
 })
 $('roomArt').classList.add('has-plan')
}

const asset=async name=>{
 const response=await fetch(new URL('../'+name,location.href))
 if(!response.ok)throw Error('無法載入 '+name)
 return response.arrayBuffer()
}
function prepareFlight(){
 $('headline').textContent='準備進入你的溫馨小窩'
 $('subline').hidden=true;$('subline').textContent=''
 body.classList.remove('show-welcome')
 clearTimeout(welcomeTimer);clearTimeout(doorTimer)
 $('skip').hidden=false;$('after').hidden=true;$('retry').hidden=true
 setPhase('loading')
 stage('rooms','正在準備房間布局')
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
 if(body.dataset.phase==='loading')status('載入完成後將直接進入客廳')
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
  stage('rooms','正在準備房間布局')
  let base,doc
  if(!renderer){
   const raw=JSON.parse(new TextDecoder().decode(await asset('home.json')))
   rooms=raw.rooms
   drawRoomPlan(rooms)
   base=sample(raw);doc=upgradeGeometry(upgradeLights(structuredClone(base)),base)
  }else drawRoomPlan(rooms)
  await delay(880,signal)
  const furnitureStart=stage('furniture','正在載入家具')
  // Give the browser a chance to display the new artwork before constructing WebGL.
  await delay(90,signal)
  if(!renderer)renderer=await view($('stage'),()=>{},()=>{},()=>{},asset,()=>{},()=>false,()=>{},null,()=>false)
  await hold(furnitureStart,960,signal)
  const lightingStart=stage('lighting','正在準備室內光影')
  await delay(80,signal)
  if(doc)renderer.sync(doc,base.items)
  await renderer.prepareInterior()
  await hold(lightingStart,480,signal)
  stage('ready','載入完成')
  if(signal.aborted||reduced.matches){await complete();return}
  await delay(320,signal)
  if(signal.aborted){await complete();return}
  await renderer.playIntro('living','',{
   signal,
   onReady(){
    if(signal.aborted)return
    setPhase('opening')
    doorTimer=setTimeout(()=>{if(!signal.aborted)setPhase('flight')},610)
   }
  })
  clearTimeout(doorTimer)
  await complete()
 }catch(error){
  console.error(error);working=false;setPhase('loading');body.dataset.loadStage='lighting';$('skip').hidden=true
  $('headline').textContent='載入未完成'
  $('subline').hidden=false;$('subline').textContent='請重新試試。'
  status('需要支援 WebGL 2 的瀏覽器');$('retry').hidden=false
 }
}
play({first:true})
