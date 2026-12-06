// Build a completely separate editor and welcome. The existing official
// application, V17 opening, model assets and service worker remain unchanged.
import {build} from 'esbuild'
import {buildPreviewShell} from './preview-shell.mjs'
import {adapter} from './cozy-showcase-adapter.mjs'
import {readFile,writeFile,mkdir,copyFile,readdir} from 'node:fs/promises'
const output='docs/cozy-preview'
await mkdir(output,{recursive:true})
let html=await readFile('src/index.html','utf8')
const welcome=await readFile('src/cozy-welcome-markup.html','utf8')
const change=(s,a,b)=>{if(!s.includes(a))throw Error('Preview build anchor missing: '+a.slice(0,110));return s.replace(a,()=>b)}
html=html.replaceAll('{{build}}','cozy18').replaceAll('{{version}}','1.21.0-preview')
html=change(html,'<html lang="zh-Hans">','<html lang="zh-Hant" data-opening-mode="B">')
html=change(html,'<body class="booting">','<body class="cozyWelcome" data-phase="loading">')
html=change(html,'<section id="stage">','<section id="stage">'+welcome)
html=html.replace(/<link rel="manifest"[^>]*>/g,'').replace(/<link rel="apple-touch-icon"[^>]*>/g,'').replace(/<title>[^<]*<\/title>/,'<title>窩居 · Cozy Room — 互動預覽</title>').replaceAll('style.css?v=cozy18','../style.css?v=cozy18').replaceAll('icon.svg?v=cozy18','brand-a2.png').replace('type="image/svg+xml"','type="image/png"').replace('name="theme-color" content="#203a32"','name="theme-color" content="#eee9e2"').replace('<span class="brand"><img src="brand-a2.png" alt="">Roomloom</span>','<span class="brand"><img src="brand-a2.png" alt="">窩居</span>')
html=change(html,'</head>','<link rel="stylesheet" href="welcome.css?v=18.3"></head>')
html=change(html,'<script src="studio.js?v=cozy18" defer></script>','<script src="tips.js?v=18.3" defer></script><script src="boot.js?v=18.3" defer></script><script src="editor.js?v=18.3" defer></script>')
await writeFile(output+'/index.html',html)
await copyFile('src/cozy-preview.css',output+'/welcome.css')
await copyFile('src/preview-brand-a2.png',output+'/brand-a2.png')
await mkdir(output+'/tips',{recursive:true})
for(const name of await readdir('src/cozy-tip-assets'))await copyFile('src/cozy-tip-assets/'+name,output+'/tips/'+name)
function previewApp(s){
 s="import {previewStorage as localStorage,returningUser} from './cozy-storage.js'\nimport {runCozyWelcome} from './cozy-welcome.js'\n"+s
 s=change(s,"TUTORIAL_KEY,PRACTICE_ID } from './tutorial.js'","TUTORIAL_KEY,PRACTICE_ID,SECOND_ID } from './cozy-tutorial.js'")
 s=change(s,"from './photo-dialog.js'","from './cozy-photo-dialog.js'")
 s=change(s,"photoDialog({ roomId, rooms: doc.rooms, add, preview: scene.photoPreview, dialog: D,","photoDialog({ roomId, rooms: doc.rooms, add, preview: scene.photoPreview, dialog: D, lesson:!!lessonSnapshot&&tutorial?.current()==='photo',lessonPhase:()=>tutorial?.photoPhase(),onLesson:event=>tutorial?.event('photo',event),")
 s=change(s,"say('已加入' + getRoom(roomId).name)\n  } else {\n    i.stored = true","say('已加入' + getRoom(roomId).name)\n    return true\n  } else {\n    if(lessonSnapshot&&tutorial?.current()==='photo'){say('目前空間不足，請調小尺寸後重試',false,true);return false}\n    i.stored = true")
 s=change(s,"say('房间没有足够空间，物品已放入收纳箱，可调小后加入')\n  }","say('房间没有足够空间，物品已放入收纳箱，可调小后加入')\n    return false\n  }")
 s=change(s,"button('重新播放新手教学',()=>{close();startLesson()}),","button('重新播放新手教学',()=>{close();startLesson()}),\n    button('返回開始頁',()=>{close();if(lessonSnapshot)tutorial.end(true);leaveDraft(()=>location.reload())}),")
 s=change(s,"const assetUrl = (name) => new URL(name + '?v=' + buildId, document.baseURI)","const assetUrl = (name) => new URL('../'+name + '?v=' + buildId, document.baseURI)")
 s=change(s,"async function asset(name) {","async function asset(name) {\n  if(window.cozyOpeningBoot&&['home.json','home.glb','walls.glb'].includes(name))return window.cozyOpeningBoot.asset(name)")
 s=change(s,"window.addEventListener('keydown', (e) => {","window.addEventListener('keydown', (e) => {\n  if(booting)return")
 s=change(s,"if(!pendingSave&&next)window.addEventListener('beforeunload',warnUncommitted)","if(!pendingSave&&next&&!lessonSnapshot)window.addEventListener('beforeunload',warnUncommitted)")
 s=change(s,"if(lessonSnapshot&&list===past)tutorial?.event('undo',true)","if(lessonSnapshot)tutorial?.event(list===past?'undo':'redo',true)")
 s=change(s,"if(lessonSnapshot&&selected===id)tutorial?.event('select',id)","if(lessonSnapshot)tutorial?.event('selection',[...selectionIds()])")
 // Real confirmation in the existing add-item dialog. Cancel returns to catalog.
 const a=s.indexOf("      const b = button('', () =>\n        add("),b=s.indexOf("      const s = el('i')",a)
 if(a<0||b<0)throw Error('catalog anchor not found')
 s=s.slice(0,a)+`      const b = button('', () => {
        const create=()=>add(type,r.value,asset ? { name, asset, size: [...size], faces, foot, color: undefined } : {})
        if(lessonSnapshot&&tutorial?.current()==='add'){
          const confirm=button('確認加入',create,'primary');confirm.id='confirmTutorialAdd'
          const cancel=button('取消',library);cancel.id='cancelTutorialAdd'
          modal('確認添加物品',hint('將「'+t(name)+'」加入 '+t(getRoom(r.value).name)+'？'),div('row',cancel,confirm))
        }else create()
      })
`+s.slice(b)
 const first=s.indexOf('function guideTarget(step)'),last=s.indexOf('function startLesson()',first)
 s=s.slice(0,first)+`let lastPhotoTarget=null,lastPhotoViewport=''
function photoGuideTarget(selector){
 const el=$(selector);if(!el||el.closest('[hidden]'))return null
 const viewport=innerWidth+'x'+innerHeight
 if(el!==lastPhotoTarget||viewport!==lastPhotoViewport){lastPhotoTarget=el;lastPhotoViewport=viewport;el.scrollIntoView({block:'center',inline:'nearest'})}
 return visibleGuideTarget(selector)
}
function guideTarget(step,photoPhase){
 const mobile=compactLayout.matches
 if(step==='walk')return visibleGuideTarget('#moveHint')
 if(step==='look'){
  const b=$('#stage').getBoundingClientRect(),x=b.left+b.width*.74,y=b.top+b.height*.46
  return {left:x-28,right:x+28,top:y-24,bottom:y+24}
 }
 if(['door','cabinet','light'].includes(step)){
  const ids=step==='door'?['fixed-14','fixed-17','fixed-15']:step==='cabinet'?['living-bench','bed-cab']:['living-lamp','bed-lamp']
  if(ids.includes(interactionId))return visibleGuideTarget(mobile?'#quickAction,.sceneAction':'.sceneAction,#quickAction')||guidePoint(interactionId)
  for(const id of ids){const p=guidePoint(id);if(p)return p}
  return null
 }
 if(step==='orbit')return visibleGuideTarget(mobile?'#roomOverview':'#modes [data-mode=orbit]')
 if(step==='select'||step==='move')return guidePoint(PRACTICE_ID)
 if(step==='multi')return guidePoint(selectionIds().has(PRACTICE_ID)?SECOND_ID:PRACTICE_ID)
 if(step==='rotate'||step==='scale')return visibleGuideTarget('.sceneHandles [data-action='+step+']')||guidePoint(PRACTICE_ID)
 if(step==='add'){
  if(D.open){
   const confirm=visibleGuideTarget('#confirmTutorialAdd')
   if(confirm)return confirm
   const plant=$('#dialog [data-catalog-type=plant]')
   if(plant&&!plant.dataset.guideScrolled){plant.dataset.guideScrolled='1';plant.scrollIntoView({block:'nearest',inline:'nearest'})}
   return visibleGuideTarget('#dialog [data-catalog-type=plant]')||visibleGuideTarget('#dialog .catalog button')
  }
  return visibleGuideTarget(mobile?'#trayAdd,#mobileAdd,#itemsHandle':'#library')
 }
 if(step==='photo'){
  if(photoPhase==='open'){
   if(D.open)return visibleGuideTarget('#dialog .photoEntry button')
   return visibleGuideTarget(mobile?'#trayAdd,#mobileAdd,#itemsHandle':'#newHome,#library')
  }
  if(photoPhase==='image')return photoGuideTarget(visibleGuideTarget('#cozyPhotoSnap')?'#cozyPhotoSnap':'#cozyPhotoChoose')
  if(photoPhase==='configure')return photoGuideTarget($('#cozyPhotoSource')?.classList.contains('cropping')?'#cozyPhotoSource canvas':'#cozyPhotoSize0')
  if(photoPhase==='preview')return photoGuideTarget('#cozyPhotoViewer canvas')
  if(photoPhase==='place')return photoGuideTarget($('#cozyPhotoConfirm')&&!$('#cozyPhotoConfirm').closest('[hidden]')?'#cozyPhotoConfirm':'#cozyPhotoPlace')
 }
 if(step==='undo')return visibleGuideTarget(mobile?'#draftUndo,#editUndo':'#historyBack')
 if(step==='redo')return visibleGuideTarget(mobile?'#draftRedo,#editRedo':'#historyNext')
 if(step==='save')return visibleGuideTarget(mobile?'#draftSave,#confirmEdit':'#headerSave')
 return null
}
`+s.slice(last)
 s=change(s,"training=clone(base)","training=upgradeGeometry(upgradeLights(clone(base)),base)")
 s=change(s,"training.items.push(place)","training.items.push(place)\n const second=createItem('seat','living',{name:'第二把練習椅',size:[.27,.27,.34],color:'#d9b58f'})\n second.id=SECOND_ID\n const choices=[[.58,0],[-.58,0],[0,.62],[0,-.62]].map(([x,z])=>({...second,x:place.x+x,z:place.z+z,y:place.y}))\n const secondPlace=choices.find(i=>!fits(training,i))||findSpace(training,second,'living')\n if(!secondPlace){say('无法创建练习空间');return}\n training.items.push(secondPlace)")
 const c=s.indexOf(' onStep(step){',s.indexOf('tutorial=createTutorial')),d=s.indexOf(' onFinish:finishLesson',c)
 s=s.slice(0,c)+` onStep(step){
  guideCache={id:'',time:0,point:null}
  if(D.open)close()
  if(step==='welcome'||step==='walk'||step==='look'&&(room!=='living'||mode!=='inside')){chooseRoom('living');setMode('inside')}
  if(step==='walk'&&!compactLayout.matches)$('#stage>canvas:not([id])')?.focus({preventScroll:true})
  if(step==='door'){chooseRoom('bed');setMode('orbit')}
  if(step==='cabinet'){chooseRoom('living');setMode('orbit')}
  if(step==='light'){chooseRoom('living');setMode('inside')}
  if(step==='orbit'&&mode!=='inside'){chooseRoom('living');setMode('inside')}
  if(step==='select'){chooseRoom('living');setMode('orbit')}
  if(['move','rotate','scale','multi'].includes(step)){
   if(room!=='living'||mode!=='orbit'){chooseRoom('living');setMode('orbit')}
   if(selectionIds().size!==1||!selectionIds().has(PRACTICE_ID)){setChecked(new Set([PRACTICE_ID]));refresh()}
  }
  if(step==='redo'&&!future.length&&past.length)swap(past,future)
  if(step==='photo'){lastPhotoTarget=null;chooseRoom('living');setMode('orbit')}
  if(step==='save'&&!pendingSave)change(()=>{const i=doc.items.find(o=>o.id===PRACTICE_ID);if(i)i.color=i.color==='#c79579'?'#bd8d73':'#c79579'})
 },
`+s.slice(d)
 const start=s.indexOf('  const entry = new URLSearchParams(location.search)',s.indexOf('async function start()')),end=s.indexOf('\n}\nstart().catch',start)
 if(start<0||end<0)throw Error('entry anchors missing')
 s=s.slice(0,start)+`  // Same renderer, same model, no page or storage handoff.
  const choice=await runCozyWelcome(scene,doc,opening.signal)
  $('#loading').hidden=true;$('#introHud').hidden=true
  document.body.classList.remove('booting','cozyWelcome','intro-playing')
  booting=false
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
  chooseRoom('living');setMode('inside')
  localizeChrome();updateTimeButton(night)
  document.body.dataset.editorReady='true'
  document.body.dataset.arrival='true'
  await new Promise(r=>setTimeout(r,1250))
  delete document.body.dataset.arrival
  let tutorialState=''
  try{tutorialState=localStorage.getItem(TUTORIAL_KEY)||''}catch{}
  const force=choice==='tutorial'||new URLSearchParams(location.search).get('tutorial')==='1'
  if(shouldStartTutorial({force}))startLesson()
  // The independent preview intentionally never registers a service worker.
`+s.slice(end)
 return s
}
const plugin={name:'cozy-isolated-preview',setup(b){
 b.onLoad({filter:/[/\\]src[/\\](app|view|i18n|ui-layout|opening-tips)\.js$/},async args=>{
  let s=await readFile(args.path,'utf8')
  if(args.path.endsWith('/app.js'))s=previewApp(s)
  else if(args.path.endsWith('/view.js')){
   s="import { assemblyPoses,assemblyCamera,assemblyPhase,ASSEMBLY_TIMING,entranceProgress } from './assembly-preview.js'\nimport {showcaseOrder,showcaseRoomPose,showcaseRoomWide,showcaseWholePose,showcaseWideTurnPose,poseAngles,mixOrbitPose,furnitureOrder,furniturePop,ROOM_PUSH_SECONDS,ROOM_PULL_SECONDS,roomRevealSeconds,wideTurnSeconds,ease,entranceLead,entranceTime} from './cozy-showcase.js'\nimport {doorPose} from './room-doors.js'\nimport { clearCoverDissolve } from './cover-dissolve.js'\n"+change(change(s,'  const sliding=new Map()',adapter+'\n  const sliding=new Map()'),'    prepareInterior,playIntro,','    prepareInterior,playIntro,prepareAssemblyEntry,startAssemblyCover,playCozyEntrance,')
   s=change(s,'  let pendingFrame = false','  let previewOwnsFrame=false\n  let pendingFrame = false')
   s=change(s,'    if (pendingFrame) return','    if (pendingFrame||previewOwnsFrame) return')
   s=change(s,'      pendingFrame = false','      pendingFrame = false\n      if(previewOwnsFrame)return')
   for(const name of ['down(e)','move(e)','up(e)','hoverAt(e)'])s=change(s,'  function '+name+' {','  function '+name+" {\n    if(document.body.classList.contains('cozyWelcome'))return")
  }else if(args.path.endsWith('/opening-tips.js'))s=s.replace("if(typeof document!=='undefined')mountOpeningTips()","")
  else {
   if(args.path.endsWith('/i18n.js'))s=change(s,'const english = {',`const english = {
    '返回開始頁':'Return to welcome','使用示範圖':'Use example image','確認放入':'Confirm placement',
    '確認將物品放入目前房間？':'Place the item in the current room?',
    '照片只在本機處理，不會上傳。相機未授權時可直接選取本機圖片。':'Photos stay on this device. If camera access is denied, choose a local image instead.',
    '單張照片只能估算外形、顏色和尺寸，不是精準的 3D 掃描；側面和背面照片為可選補充。':'One image estimates shape, colour and dimensions; it is not an exact 3D scan. Side and rear views are optional.',
    '目前空間不足，請調整尺寸後重試。':'Not enough room. Adjust the dimensions and try again.',
    '目前空間不足，請調小尺寸後重試':'Not enough room. Try smaller dimensions.',
    '第二把練習椅':'Second practice chair','確認加入':'Confirm addition','確認添加物品':'Confirm item addition',
`)
   s="import {previewStorage as localStorage} from './cozy-storage.js'\n"+s
  }
  return {contents:s,loader:'js'}
 })
}}
const shell=buildPreviewShell('docs',{includeFurniture:false})
// Preview-only first paint also keeps the whole architectural model visible.
// The real renderer inherits the identical camera pose at handoff.
function continuousBoot(s){
 s=change(s,'let mainReady=false','let coverPose=null,coverRoom=null\n let mainReady=false')
 s=change(s,"}else if(!reduce&&!frozen&&body.dataset.coverActive!=='true')angle=advanceOpeningOrbit(angle,dt)",'}')
 s=change(s,'coverState(){return motion.state()}','coverState(){return {pose:coverPose,room:coverRoom}}')
 s=change(s,'cover:motion.state().room','cover:coverRoom')
 s=change(s,"   if(gallery&&lastRoom&&room!==lastRoom&&!reduce&&body.dataset.coverNative!=='true'&&body.dataset.coverPreparing!=='true')dissolveCoverFrame(canvas)\n   lastRoom=room;gl.uniform1f(u.clipEnabled,gallery?1:0);gl.uniform4fv(u.clipArea,coverRoomBounds(data.rooms,room))","   lastRoom=room;gl.uniform1f(u.clipEnabled,0);body.dataset.bootScene='continuous';body.dataset.bootClipPlanes='0'")
 s=change(s,'const pose=gallery?motion.update(room,now,Math.max(.25,w/h)):openingWidePose(data.rooms,Math.max(.25,w/h),angle)','const pose=openingWidePose(data.rooms,Math.max(.25,w/h),angle+(w/h<.94?-2.27:0))')
 s=change(s,'   gl.uniform3fv(u.eye,pose.position);','   coverPose=pose;coverRoom=room;gl.uniform3fv(u.eye,pose.position);')
 return s
}
await build({entryPoints:['src/opening-boot.js'],bundle:true,minify:true,format:'iife',outfile:output+'/boot.js',target:'es2020',plugins:[{name:'cozy-empty-shell',setup(b){
 b.onResolve({filter:/^virtual:opening-shell$/},()=>({path:'shell',namespace:'cozy-shell'}))
 b.onLoad({filter:/.*/,namespace:'cozy-shell'},()=>({contents:'export default '+JSON.stringify(shell),loader:'js'}))
 b.onLoad({filter:/[/\\]src[/\\]opening-boot\.js$/},async a=>({contents:continuousBoot(await readFile(a.path,'utf8')),loader:'js'}))
}}]})
await build({entryPoints:['src/cozy-tips.js'],bundle:true,minify:true,format:'iife',outfile:output+'/tips.js',target:'es2020',plugins:[plugin]})
await build({entryPoints:['src/app.js'],bundle:true,minify:true,format:'iife',outfile:output+'/editor.js',target:'es2020',legalComments:'inline',plugins:[plugin]})
