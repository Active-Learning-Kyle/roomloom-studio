// Isolated comparison: no plan storage, save, tutorial, or service worker.
import {view} from './view.js'
import {clearCoverDissolve} from './cover-dissolve.js'
import {coverOpeningOffset} from './assembly-preview.js'
import {sample,upgradeLights} from './layout.js'
import {upgradeGeometry} from './sample-update.js'
const $=id=>document.getElementById(id),body=document.body
const variant=new URLSearchParams(location.search).get('mode')?.toUpperCase()==='B'?'B':'A'
body.dataset.variant=variant
if(variant==='B'){
 document.title='窩居 · Cozy Room — 開場預覽'
 document.querySelector('.wordmark b').textContent='窩居'
 document.querySelector('.wordmark span').textContent='Cozy Room'
 document.querySelector('.flight-brand b').textContent='窩居'
 document.querySelector('.end-brand b').textContent='窩居'
 const brandIcon=()=>{const img=document.createElement('img');img.src='brand-a2.png';img.className='brand-a2';img.alt='';img.width=40;img.height=40;return img}
 document.querySelector('.wordmark svg').replaceWith(brandIcon())
 document.querySelector('.end-brand').prepend(brandIcon())
 const favicon=document.createElement('link');favicon.rel='icon';favicon.href='brand-a2.png';document.head.append(favicon)
}else{document.querySelector('.flight-brand b').textContent='Roomloom';document.querySelector('.flight-brand .brand-a2')?.remove()}
const label=variant==='A'?'A · 逐件搭建':'B · 3D 開場'
$('edition').textContent=label;$('variantBadge').textContent=variant==='B'?'Cozy Room':label;$('endVariant').textContent=variant==='B'?'Cozy Room':label
$('otherStyle').href='?mode='+(variant==='A'?'B':'A');$('otherStyle').textContent='比較方案 '+(variant==='A'?'B':'A')+' →'
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let renderer,doc,base,controller,coverHandle,working=false,welcomeTimer
const resources=new Map(),boot=variant==='B'?window.cozyOpeningBoot:null
let earlySkip=boot?.takeSkip()||false
const phase=value=>body.dataset.phase=value
const status=(copy,completed)=>{$('loadStatus').textContent=copy;if(completed!==undefined)$('loadTrack').style.setProperty('--checkpoint',completed)}
const asset=name=>{
 if(boot)return boot.asset(name)
 if(!resources.has(name))resources.set(name,fetch(new URL('../'+name,location.href)).then(r=>{if(!r.ok)throw Error('無法載入 '+name);return r.arrayBuffer()}).catch(e=>{resources.delete(name);throw e}))
 return resources.get(name)
}
const svg=(tag,attrs)=>{
 const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n
}
function drawPlan(rooms){
 if(variant==='B')return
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
function resetCover(){
 const pose=coverHandle?.pose();delete body.dataset.coverActive;delete body.dataset.coverNative;delete body.dataset.coverPreparing;clearCoverDissolve()
 coverHandle?.stop();coverHandle=null;return pose
}
function clearVeil(){delete body.dataset.coverTransition}
async function exitCover(){
 if(!coverHandle){resetCover();return 0}
 body.dataset.coverTransition='true'
 if(!reduced.matches)await new Promise(resolve=>setTimeout(resolve,230))
 const pose=resetCover()
 return coverOpeningOffset(pose,Math.max(.25,innerWidth/Math.max(1,innerHeight)))
}
async function complete(){
 resetCover()
 await renderer.prepareInterior()
 await renderer.setMode('inside');renderer.fit('living')
 $('entryScreen').hidden=true;boot?.stop();phase('done');clearVeil();$('skip').hidden=true;$('after').hidden=false;body.classList.add('show-welcome')
 clearTimeout(welcomeTimer);welcomeTimer=setTimeout(()=>body.classList.remove('show-welcome'),2100)
 working=false
}
function waitForEntry(signal){
 const panel=$('entryScreen'),button=$('enterHome')
 if(!window.cozyOpeningTips?.active()){const wrap=$('loadingTips');wrap.hidden=false;wrap.dataset.active='true';wrap.classList.add('entry-only')}
 return new Promise(resolve=>{
  const finish=()=>{button.removeEventListener('click',finish);signal.removeEventListener('abort',finish);panel.hidden=true;phase('starting');resolve()}
  if(signal.aborted){finish();return}
  panel.hidden=false;phase('entry');button.addEventListener('click',finish,{once:true});signal.addEventListener('abort',finish,{once:true})
 })
}
function skip(){
 controller?.abort();$('skip').hidden=true
 if(body.dataset.phase==='loading')status('載入完成後直接進入客廳')
}
$('skip').onclick=skip;$('directHome').onclick=skip;$('retry').onclick=()=>location.reload();$('replay').onclick=()=>play()
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&working)skip()})
window.addEventListener('resize',()=>{if(doc&&body.dataset.phase==='loading')drawPlan(doc.rooms)})
async function play(){
 if(working)return
 const firstVisit=!renderer
 working=true;controller=new AbortController();const signal=controller.signal
 delete body.dataset.error
 if(earlySkip){earlySkip=false;controller.abort()}
 body.classList.remove('show-welcome');clearTimeout(welcomeTimer);$('after').hidden=true;$('retry').hidden=true;$('skip').hidden=signal.aborted;$('headline').textContent='準備進入你的溫馨小窩';$('subline').hidden=true
 delete body.dataset.shot;delete body.dataset.shotMotion;body.dataset.buildPhase='loading';phase('loading')
 try{
  if(!renderer){
   status('正在載入房間布局',0)
   if(variant==='B')asset('home.glb').catch(()=>{})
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
  let openingOffset=0
  if(variant==='B'&&firstVisit){
   // Readiness replaces the progress indicator with buttons, while the
   // current tip and room remain on exactly the same title page.
   await renderer.prepareAssemblyEntry()
   boot?.ready()
   if(!signal.aborted&&body.dataset.coverActive==='true'){
    body.dataset.coverPreparing='true'
    const initial=boot?.coverState?.()||{}
    coverHandle=await renderer.startAssemblyCover({initialPose:initial.pose,initialRoom:initial.room,getRoom:()=>window.cozyOpeningTips?.room()||'living',reduced:reduced.matches})
    body.dataset.coverNative='true';delete body.dataset.coverPreparing;boot?.stop(true)
   }
   if(!signal.aborted)await waitForEntry(signal)
   if(coverHandle)openingOffset=await exitCover()
  }else boot?.ready()
  if(signal.aborted||reduced.matches){await complete();status('載入完成',1);return}
  if(variant==='B'&&firstVisit&&!body.dataset.coverTransition&&boot)openingOffset=await boot.handoff()
  if(signal.aborted){await complete();return}
  body.dataset.openingOffset=String(openingOffset)
  await renderer.playAssemblyPreview(variant,{
   signal,openingOffset,onReady(){phase('building');clearVeil();boot?.stop(true)},
   onProgress(info){body.dataset.buildPhase=info.phase;body.dataset.visibleItems=String(info.visible);body.dataset.totalItems=String(info.total);if(info.shot){body.dataset.shot=String(info.shot.index);body.dataset.shotMotion=info.shot.motion}else{delete body.dataset.shot;delete body.dataset.shotMotion}if(info.phase==='approach'||info.phase==='descent'){status('載入完成',1);phase('flight')}}
  })
  await complete()
 }catch(e){
  console.error(e);resetCover();clearVeil();$('entryScreen').hidden=true;boot?.stop();working=false;body.dataset.error='true';phase('loading');$('skip').hidden=true;$('retry').hidden=false;$('headline').textContent='載入未完成';$('subline').hidden=false;$('subline').textContent='請重新試試。';status('需要支援 WebGL 2 的瀏覽器')
 }
}
play()
