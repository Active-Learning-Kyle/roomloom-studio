// Isolated comparison: no plan storage, save, tutorial, or service worker.
import {view} from './view.js'
import {sample,upgradeLights} from './layout.js'
import {upgradeGeometry} from './sample-update.js'
import {horizontalPlanFrame,planPoint,planMorphAt,PLAN_MORPH_SECONDS} from './cinematic-plan.js'
const $=id=>document.getElementById(id),body=document.body
const variant=new URLSearchParams(location.search).get('mode')?.toUpperCase()==='B'?'B':'A'
body.dataset.variant=variant
if(variant==='B'){
 document.title='窩居 · Cozy Nook — 開場預覽'
 document.querySelector('.wordmark b').textContent='窩居'
 document.querySelector('.wordmark span').textContent='Cozy Nook'
 document.querySelector('.flight-brand b').textContent='窩居'
 document.querySelector('.end-brand b').textContent='窩居'
}
const label=variant==='A'?'A · 逐件搭建':'B · 電影分鏡'
$('edition').textContent=label;$('variantBadge').textContent=label;$('endVariant').textContent=label
$('otherStyle').href='?mode='+(variant==='A'?'B':'A');$('otherStyle').textContent='比較方案 '+(variant==='A'?'B':'A')+' →'
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let renderer,doc,base,controller,working=false,welcomeTimer,planFrame,planImage
const resources=new Map()
const phase=value=>body.dataset.phase=value
const status=(copy,completed)=>{$('loadStatus').textContent=copy;if(completed!==undefined)$('loadTrack').style.setProperty('--checkpoint',completed)}
const asset=name=>{
 if(!resources.has(name))resources.set(name,fetch(new URL('../'+name,location.href)).then(r=>{if(!r.ok)throw Error('無法載入 '+name);return r.arrayBuffer()}).catch(e=>{resources.delete(name);throw e}))
 return resources.get(name)
}
const svg=(tag,attrs)=>{
 const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n
}
function drawCinematicPlan(rooms){
 planFrame=horizontalPlanFrame(rooms)
 const {width:W,height:H}=planFrame,sheet=$('assemblyPlan')
 sheet.setAttribute('viewBox','0 0 '+W+' '+H)
 for(const [id,margin] of [['paper',0],['gridPaper',16]]){
  const p=$(id);p.setAttribute('x',margin);p.setAttribute('y',margin)
  p.setAttribute('width',W-margin*2);p.setAttribute('height',H-margin*2)
 }
 $('paper').setAttribute('fill','#fff9ee');$('paper').setAttribute('stroke','none')
 $('planGrid').setAttribute('width','24');$('planGrid').setAttribute('height','24')
 $('planGrid').firstElementChild.setAttribute('d','M24 0H0V24')
 const names={living:'客廳',bed:'臥室',closet:'衣帽間',hall:'走廊',kitchen:'廚房',bath:'衛浴'}
 const colors={living:'#efe3c9',bed:'#f2ddd7',closet:'#e4e7dd',hall:'#eadbc6',kitchen:'#eedac8',bath:'#dce4e9'}
 const g=$('floorOutlines');g.replaceChildren()
 for(const [k,r] of rooms.entries()){
  const [x,z,X,Z]=r.bounds,[a,b]=planPoint(planFrame,X,z),[c,d]=planPoint(planFrame,x,Z)
  const w=c-a,h=d-b,label=names[r.id]||r.name,font=Math.max(18,Math.min(29,w/(label.length*.8),h*.43))
  const item=svg('g',{style:'--delay:'+k*47+'ms','data-room':r.id})
  const rect=svg('rect',{class:'draft-room',x:a,y:b,width:w,height:h,rx:4,fill:colors[r.id]||'#efe1cc',stroke:'#b79778','stroke-width':2.2,pathLength:1})
  const pillW=font*(label.length+1.05)
  const pill=svg('rect',{class:'plan-label-pill',x:a+w/2-pillW/2,y:b+h/2-font*.79,width:pillW,height:font*1.55,rx:10,fill:'#fffaf3',stroke:'#e5d6c7','stroke-width':1.1})
  const title=svg('text',{class:'plan-room-label',x:a+w/2,y:b+h/2+font*.32,'font-size':font,'text-anchor':'middle',fill:'#704f3b'})
  title.textContent=label;item.append(rect,pill,title);g.append(item)
 }
}
function drawPlan(rooms){
 if(variant==='B'){drawCinematicPlan(rooms);return}

 const portrait=innerWidth<innerHeight,W=portrait?300:420,H=portrait?390:310
 const sheet=$('assemblyPlan');sheet.setAttribute('viewBox','0 0 '+W+' '+H)
 for(const [id,margin] of [['paper',12],['gridPaper',22]]){$(id).setAttribute('width',W-margin*2);$(id).setAttribute('height',H-margin*2)}
 const g=$('floorOutlines');g.replaceChildren()
 const minX=Math.min(...rooms.map(r=>r.bounds[0])),maxX=Math.max(...rooms.map(r=>r.bounds[2])),minZ=Math.min(...rooms.map(r=>r.bounds[1])),maxZ=Math.max(...rooms.map(r=>r.bounds[3]))
 const dx=maxX-minX,dz=maxZ-minZ,w=portrait?dx:dz,h=portrait?dz:dx
 const scale=Math.min((W-65)/w,(H-65)/h),ox=(W-w*scale)/2,oy=(H-h*scale)/2
 const names={living:'客廳',bed:'臥室',closet:'衣帽間',hall:'走廊',kitchen:'廚房',bath:'衛浴'},colors={living:'#efe1cc',bed:'#f3e7d8',closet:'#e7d6bf',hall:'#eadac2',kitchen:'#e6ddd0',bath:'#d9d6d0'}
 for(const [k,r] of rooms.entries()){
  const [x,z,X,Z]=r.bounds,a=ox+(portrait?x-minX:z-minZ)*scale,b=oy+(portrait?z-minZ:maxX-X)*scale,rw=(portrait?X-x:Z-z)*scale,rh=(portrait?Z-z:X-x)*scale
  const item=svg('g',{style:'--delay:'+k*55+'ms','data-room':r.id})
  item.append(svg('rect',{x:a,y:b,width:rw,height:rh,rx:1.5,fill:colors[r.id]||'#eedec7',stroke:'#b69573','stroke-width':1.6,pathLength:1}))
  const title=svg('text',{x:a+rw/2,y:b+rh/2+4,'font-size':Math.max(7,Math.min(13,rw/(String(names[r.id]||r.name).length+.5),rh*.38)),'text-anchor':'middle',fill:'#745a43'})
  title.textContent=names[r.id]||r.name;item.append(title);g.append(item)
 }
}
function setPlanMix(mix,stage){
 $('planPreview').style.setProperty('--plan-mix',String(mix));body.dataset.planMorph=stage
}
async function morphPlan(signal){
 if(variant!=='B'||signal.aborted||reduced.matches)return
 if(!planImage){
  planImage=renderer.previewPlanImage(planFrame)
  const img=$('planRender');img.src=planImage;img.hidden=false
  if(img.decode)await img.decode()
 }
 if(signal.aborted)return
 $('planRender').hidden=false
 status('正在準備室內光影',.72)
 setPlanMix(0,'draft-1')
 await new Promise(resolve=>{
  let last=null,t=0,raf
  const finish=()=>{cancelAnimationFrame(raf);signal.removeEventListener('abort',finish);resolve()}
  const step=now=>{
   if(signal.aborted){finish();return}
   if(last!==null)t=Math.min(PLAN_MORPH_SECONDS,t+Math.min(.15,(now-last)/1000))
   last=now;const p=planMorphAt(t);setPlanMix(p.mix,p.stage)
   if(t===PLAN_MORPH_SECONDS)finish();else raf=requestAnimationFrame(step)
  }
  signal.addEventListener('abort',finish,{once:true});raf=requestAnimationFrame(step)
 })
}
async function complete(){
 await renderer.prepareInterior()
 await renderer.setMode('inside');renderer.fit('living')
 phase('done');$('skip').hidden=true;$('after').hidden=false;body.classList.add('show-welcome')
 clearTimeout(welcomeTimer);welcomeTimer=setTimeout(()=>body.classList.remove('show-welcome'),2100)
 working=false
}
function skip(){
 controller?.abort();$('skip').hidden=true
 if(body.dataset.phase==='loading')status('載入完成後直接進入客廳')
}
$('skip').onclick=skip;$('retry').onclick=()=>location.reload();$('replay').onclick=()=>play()
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&working)skip()})
window.addEventListener('resize',()=>{if(doc&&body.dataset.phase==='loading')drawPlan(doc.rooms)})
async function play(){
 if(working)return
 working=true;controller=new AbortController();const signal=controller.signal
 body.classList.remove('show-welcome');clearTimeout(welcomeTimer);$('after').hidden=true;$('retry').hidden=true;$('skip').hidden=false;$('headline').textContent='準備進入你的溫馨小窩';$('subline').hidden=true
 delete body.dataset.shot;delete body.dataset.shotMotion;setPlanMix(0,'draft-1');body.dataset.buildPhase='loading';phase('loading')
 try{
  if(!renderer){
   status('正在載入房間布局',0)
   const raw=JSON.parse(new TextDecoder().decode(await asset('home.json')))
   base=sample(raw);doc=upgradeGeometry(upgradeLights(structuredClone(base)),base);drawPlan(doc.rooms)
   status('正在載入真實模型',.32)
   // Start full-height geometry in parallel, but don't wait for it before
   // the cutaway geometry begins its actual visual construction.
   const fullDownload=asset('walls.glb');fullDownload.catch(()=>{})
   renderer=await view($('stage'),()=>{},()=>{},()=>{},asset,()=>{},()=>false,()=>{},null,()=>false)
   status('正在準備室內光影',.72)
   renderer.sync(doc,base.items)
  }else{drawPlan(doc.rooms);status('載入完成',1)}
  if(signal.aborted||reduced.matches){await complete();status('載入完成',1);return}
  await morphPlan(signal)
  if(signal.aborted){await complete();status('載入完成',1);return}
  await renderer.playAssemblyPreview(variant,{
   signal,onReady(){phase('building')},
   onProgress(info){body.dataset.buildPhase=info.phase;body.dataset.visibleItems=String(info.visible);body.dataset.totalItems=String(info.total);if(info.shot){body.dataset.shot=String(info.shot.index);body.dataset.shotMotion=info.shot.motion}else{delete body.dataset.shot;delete body.dataset.shotMotion}if(info.phase==='approach'||info.phase==='descent'){status('載入完成',1);phase('flight')}}
  })
  await complete()
 }catch(e){
  console.error(e);working=false;phase('loading');$('skip').hidden=true;$('retry').hidden=false;$('headline').textContent='載入未完成';$('subline').hidden=false;$('subline').textContent='請重新試試。';status('需要支援 WebGL 2 的瀏覽器')
 }
}
play()
