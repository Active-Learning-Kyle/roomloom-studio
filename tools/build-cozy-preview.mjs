// Build a completely separate editor and welcome. The existing official
// application, V17 opening, model assets and service worker remain unchanged.
import {build} from 'esbuild'
import {buildPreviewShell} from './preview-shell.mjs'
import {adapter} from './cozy-showcase-adapter.mjs'
import {detailEffectCode} from './cozy-detail-adapter.mjs'
import {immersiveViewCode} from './cozy-immersive-adapter.mjs'
import {hamsterObservationCode} from './cozy-hamster-observation-adapter.mjs'
import {privateOfflineWorker} from './cozy-detail-offline.mjs'
import {BED_MEASURED,CLOSET_MEASURED} from '../src/home-detail-layout.js'
import {readFile,writeFile,mkdir,copyFile,readdir,cp} from 'node:fs/promises'
const detail=process.env.COZY_MODEL_PREVIEW==='1'
const natural=detail&&process.env.COZY_NATURAL_PREVIEW==='1';
const editorOnly=process.env.COZY_EDITOR_ONLY==='1';
const output=natural?'docs/cozy-natural-preview':detail?'docs/cozy-model-preview':'docs/cozy-preview'
const version=natural?'18.5-detail26-r19-apple-home-candidate-age-uniform-local':detail?'18.5-detail26-r18-unified':'18.5'
await mkdir(output,{recursive:true})
if(natural&&!editorOnly){
 await mkdir(output+'/hand-source',{recursive:true});await cp('docs/cozy-model-preview/habitat-assets',output+'/habitat-assets',{recursive:true,force:false});
 for(const file of ['hand_l.gltf','hand_r.gltf','Godot-CC0.txt','LICENSE-source.txt'])await copyFile('qa-unified/natural-shape/hand-source/'+file,output+'/hand-source/'+file)
 for(const file of ['catalog.glb','catalog-thumbs.webp','welcome-model-wide.webp','welcome-model-tall.webp'])await copyFile('docs/cozy-model-preview/'+file,output+'/'+file)
 const thumbDir='src/hamster-storybook-thumbs';
 for(const file of await readdir(thumbDir).catch(()=>[]))if(/^(?:theme-[a-z]+\.webp|card-[a-z]+-[a-z0-9]+\.png|cave-[a-z]+\.gz)$/.test(file))await copyFile(thumbDir+'/'+file,output+'/habitat-assets/'+file)
}
let html=(await readFile('src/index.html','utf8')).replace('蹲下/坐下','蹲下')
let welcome=await readFile('src/cozy-welcome-markup.html','utf8')
if(detail){
 welcome=welcome.replace('真實模型載入進度','小窩準備進度').replace('<div class="download-track"><i></i></div>','<div class="download-track"><i></i><span class="download-marker" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 9-7 9 7v9h-6v-6H9v6H3z"/></svg></span></div>')
 // Before the first native frame, a lightweight rendering of the same
 // public sample home and the real progress bar form one hero composition.
 // The season wallpaper is the only pending visual; do not insert a still model.
 welcome=welcome.replace('    <p class="cozy-overline">WELCOME HOME</p>\n','').replace('aria-label="小窩小貼士"','aria-label="操作提示"').replace('<i></i> 小窩小貼士','操作提示').replace('<span id="coverRoomLabel">客廳</span><i></i><span id="coverHint">你的 3D 小窩</span>','<svg class="cover-orbit-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10c1.4-2.7 5-4 9-4s7.6 1.3 9 4M3 10l1-5m-1 5 5 1m13 3c-1.4 2.7-5 4-9 4s-7.6-1.3-9-4m18 0-1 5m1-5-5-1"/></svg><span id="coverRoomLabel">客廳</span><span id="coverHint"></span>').replace('disabled>新手教學</button>','disabled><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h4a4 4 0 0 1 4 4v11a4 4 0 0 0-4-4H4zM20 5h-4a4 4 0 0 0-4 4v11a4 4 0 0 1 4-4h4z"/></svg><span>新手教學</span></button>')
}
const change=(s,a,b)=>{if(!s.includes(a))throw Error('Preview build anchor missing: '+a.slice(0,110));return s.replace(a,()=>b)}
html=html.replaceAll('{{build}}','cozy18').replaceAll('{{version}}',version)
html=change(html,'<html lang="zh-Hans">','<html lang="zh-Hant" data-opening-mode="B">')
if(detail)html=change(html,'data-opening-mode="B"','data-opening-mode="B" data-welcome-layout="refined" data-design="hig"')
html=change(html,'<body class="booting">','<body class="cozyWelcome" data-phase="loading">')
html=change(html,'<section id="stage">','<section id="stage">'+welcome)
html=html.replace(/<link rel="manifest"[^>]*>/g,'').replaceAll('style.css?v=cozy18','../style.css?v='+(detail?version:'cozy18')).replaceAll('icon.svg?v=cozy18','brand-a2.png').replace('type="image/svg+xml"','type="image/png"').replace('name="theme-color" content="#203a32"','name="theme-color" content="#eee9e2"')
html=change(html,'</head>','<link rel="stylesheet" href="welcome.css?v='+version+'"></head>')
html=change(html,'<script src="studio.js?v=cozy18" defer></script>','<script src="tips.js?v='+version+'" defer></script><script src="boot.js?v='+version+'" defer></script><script src="editor.js?v='+version+'" defer></script>')
if(detail){
 const music=await build({entryPoints:['src/cozy-music-bootstrap.js'],bundle:true,minify:true,format:'iife',write:false,target:'es2020'})
 const source=music.outputFiles[0].text.replaceAll('</script','<\\/script')
 const tipsTag='<script src="tips.js?v='+version+'" defer></script>'
 html=change(html,tipsTag,'<script data-cozy-music-bootstrap>'+source+'</script>'+tipsTag)
}
if(!editorOnly){
await writeFile(output+'/index.html',html)
if(detail)await writeFile(output+'/welcome.css',(await readFile('src/cozy-preview.css','utf8'))+'\n'+(await readFile('src/cozy-detail-progress.css','utf8'))+'\n'+(await readFile('src/cozy-hig.css','utf8'))+'\n'+(await readFile('src/cozy-homepage.css','utf8'))+'\n'+(await readFile('src/cozy-season-progress.css','utf8'))+'\n'+(await readFile('src/cozy-home-edit.css','utf8')))
else await copyFile('src/cozy-preview.css',output+'/welcome.css')
await copyFile('src/preview-brand-a2.png',output+'/brand-a2.png')
if(detail)await copyFile('src/cozy-welcome-diorama.webp',output+'/welcome-diorama.webp')
await mkdir(output+'/tips',{recursive:true})
for(const name of await readdir('src/cozy-tip-assets'))await copyFile('src/cozy-tip-assets/'+name,output+'/tips/'+name)
}
function previewApp(s){
 if(detail){
  s="import {detailedSample,isProjector,projectorSolids,prepareProjectionScreen} from './home-detail-layout.js'\n"+s
  s=change(s,'base = sample(data)','base = detailedSample(sample(data))')
  s=change(s,'  upgradeGeometry(upgradeLights(doc), base)\n  loadingPhase', '  upgradeGeometry(upgradeLights(doc), base)\n  prepareProjectionScreen(doc)\n  loadingPhase')
  s=change(s,'doc = upgradeGeometry(upgradeLights(saved), base)','doc = prepareProjectionScreen(upgradeGeometry(upgradeLights(saved), base))')
  for(const key of ['key','selectedDoor']){
   const a="action==='doorStates'?showerPanelBlocked(doc,i,"+key+"):' '"
   const anchor=a.replace(":' '",":''")
   s=change(s,anchor,"action==='doorStates'?showerPanelBlocked(doc,i,"+key+"):isProjector(i)&&!i.open?fits(doc,{...i,open:true,solids:projectorSolids({...i,open:true})}):''")
  }
 }
 s="import {previewStorage as localStorage,returningUser} from './cozy-storage.js'\nimport {runCozyWelcome,playCozyArrival} from './cozy-welcome.js'\nimport {showCozyNotice,clearCozyNotice} from './cozy-notice.js'\nimport {installCompactDraftHud} from './cozy-hud-layout.js'\nimport {addImmersiveFixtures} from './cozy-immersive.js'\n"+s
 // Form validation stays in its own dialog; spontaneous scene notices use
 // the same surface as the arrival message, including the user's panel anchor.
 s=change(s,"  const d = D.open ? $('#dialogStatus') || el('p') : $('#toast')",
 `  if(!D.open){
   // The tutorial's own completion panel already explains a successful step.
   if(lessonSnapshot&&!error&&!persistent&&$('#tutorialGuide')?.dataset.success==='true'){clearCozyNotice();return}
   if(lessonSnapshot&&tutorial?.current()==='add'&&!error){clearCozyNotice();return}
   if(lessonSnapshot&&tutorial?.current()==='groupMove'&&drag&&error){clearCozyNotice();return}
   showCozyNotice(t(s),{persistent,error});return
  }
  const d = $('#dialogStatus') || el('p')`)
 s=change(s,"TUTORIAL_KEY,PRACTICE_ID } from './tutorial.js'","TUTORIAL_KEY,PRACTICE_ID,SECOND_ID,PLANT_ID,practiceTable,placePracticeTable,practicePlant,createLessonLayout,practiceGroupMove,ensurePracticeGroupMove } from './cozy-tutorial.js'")
 s=change(s,"from './photo-dialog.js'","from './cozy-photo-dialog.js'")
 s=change(s,"photoDialog({ roomId, rooms: doc.rooms, add: addPhoto, preview: scene.photoPreview, dialog: D,","photoDialog({ roomId, rooms: doc.rooms, add: addPhoto, preview: scene.photoPreview, dialog: D, lesson:!!lessonSnapshot&&tutorial?.current()==='photo',lessonPhase:()=>tutorial?.photoPhase(),onLesson:event=>tutorial?.event('photo',event),")
 s=change(s,"button('重新播放新手教学',()=>{close();startLesson()}),","button('重新播放新手教学',()=>{close();startLesson()}),\n    button('返回開始頁',()=>{close();if(lessonSnapshot)tutorial.end(true);leaveDraft(()=>location.reload())}),")
 s=change(s,"const assetUrl = (name) => new URL(name + '?v=' + buildId, document.baseURI)","const assetUrl = (name) => new URL('../'+name + '?v=' + buildId, document.baseURI)")
 s=change(s,"async function asset(name) {","async function asset(name) {\n  if(window.cozyOpeningBoot&&['home.json','home.glb','walls.glb'].includes(name))return window.cozyOpeningBoot.asset(name)")
 s=change(s,"window.addEventListener('keydown', (e) => {","window.addEventListener('keydown', (e) => {\n  if(booting)return")
 s=change(s,"if(!pendingSave&&next)window.addEventListener('beforeunload',warnUncommitted)","if(!pendingSave&&next&&!lessonSnapshot)window.addEventListener('beforeunload',warnUncommitted)")
 s=change(s,"if(lessonSnapshot&&list===past)tutorial?.event('undo',true)","if(lessonSnapshot)tutorial?.event(list===past?'undo':'redo',editFacts(before,doc))")
 s=change(s,"if(lessonSnapshot&&selected===id)tutorial?.event('select',id)","if(lessonSnapshot)tutorial?.event('selection',[...selectionIds()])")
 const first=s.indexOf('function visibleGuideTarget(selector)'),last=s.indexOf('function startLesson()',first)
 s=s.slice(0,first)+`let lastPhotoTarget=null,lastPhotoViewport=''
let practiceRouteCache={doc:null,move:null,time:0}
function suggestedPracticeMove(){const now=performance.now();if(practiceRouteCache.doc!==doc&&now-practiceRouteCache.time>200&&!drag)practiceRouteCache={doc,move:practiceGroupMove(doc),time:now};return practiceRouteCache.move}
let guideCache={id:'',time:0,point:null},missingGuide={id:'',since:0,recovered:false}
function visibleGuideTarget(selector){
 for(const part of selector.split(','))for(const node of document.querySelectorAll(part)){
  if(node.closest('[hidden]')||node.disabled)continue
  const b=node.getBoundingClientRect(),style=getComputedStyle(node)
  if(style.visibility!=='visible'||style.display==='none')continue
  const l=Math.max(0,b.left),r=Math.min(innerWidth,b.right),t=Math.max(0,b.top),d=Math.min(innerHeight,b.bottom)
  if(r-l<5||d-t<5)continue
  for(const fx of [.5,.25,.75])for(const fy of [.5,.25,.75]){
   const x=l+(r-l)*fx,y=t+(d-t)*fy,hit=document.elementFromPoint(x,y)
   if(hit!==node&&!node.contains(hit)&&!(hit?.closest('#tutorialGuide')&&document.elementsFromPoint(x,y).some(o=>o===node||node.contains(o))))continue
   return fx===.5&&fy===.5?{left:l,right:r,top:t,bottom:d}:{left:x-12,right:x+12,top:y-12,bottom:y+12}
  }
 }
 return null
}
function guideCanvas(xFraction=.72,yFraction=.45){
 const cv=$('#stage>canvas:not([id])'),b=cv?.getBoundingClientRect();if(!b)return null
 for(const x of [xFraction,.63,.54,.83])for(const y of [yFraction,.56,.34,.66]){
  const X=b.left+b.width*x,Y=b.top+b.height*y
  if(document.elementFromPoint(X,Y)===cv||document.elementFromPoint(X,Y)?.closest('#tutorialGuide')&&document.elementsFromPoint(X,Y).includes(cv))return {left:X-24,right:X+24,top:Y-24,bottom:Y+24}
 }
 return null
}
function guidePoint(id,kind='practice'){
 const now=performance.now(),key=id+'@'+innerWidth+'x'+innerHeight
 if(guideCache.id!==key||now-guideCache.time>120){guideCache={id:key,time:now,point:scene?.guideScreen(id)}}
 const point=guideCache.point,b=$('#stage').getBoundingClientRect()
 if(!point||point[0]<b.left+8||point[0]>b.right-8||point[1]<b.top+8||point[1]>b.bottom-8){
  if(missingGuide.id!==key)missingGuide={id:key,since:now,recovered:false}
  if(!missingGuide.recovered&&now-missingGuide.since>950){
   missingGuide.recovered=true
   scene?.tutorialFocus(kind==='practice'?(id===PLANT_ID?[PRACTICE_ID,PLANT_ID]:id===SECOND_ID?[PRACTICE_ID,SECOND_ID]:[id]):id,kind)
  }
  return null
 }
 missingGuide={id:'',since:0,recovered:false}
 const [x,y]=point;return {left:x-24,right:x+24,top:y-24,bottom:y+24}
}
function deletionHint(){
 const ids=selectionIds()
 if(ids.size!==1||!ids.has(PLANT_ID))return [...ids].some(id=>id!==PLANT_ID)?'deleteClear':'delete'
 if(compactLayout.matches&&!document.body.classList.contains('detailsOpen'))return 'deleteDetails'
 return 'deleteButton'
}
function lessonSelectionTarget(step){
 const ids=selectionIds()
 if(step==='select')return PRACTICE_ID
 if(step==='groupMove'&&ids.size===2&&ids.has(PRACTICE_ID)&&ids.has(SECOND_ID))return null
 if(step==='multi'||step==='groupMove')return [...ids].find(id=>id!==PRACTICE_ID&&id!==SECOND_ID)||(ids.has(PRACTICE_ID)?SECOND_ID:PRACTICE_ID)
 if(step==='delete'&&(ids.size!==1||!ids.has(PLANT_ID)))return [...ids].find(id=>id!==PLANT_ID)||PLANT_ID
 if(['move','rotate','scale'].includes(step)&&!(ids.size===1&&ids.has(PRACTICE_ID)))return [...ids].find(id=>id!==PRACTICE_ID)||PRACTICE_ID
 return null
}
function lessonHint(step){
 const expected=lessonSelectionTarget(step)
 if(compactLayout.matches&&expected&&interactionId===expected&&visibleGuideTarget('#showDetails'))return 'selectionEdit'
 if(step==='delete')return deletionHint()
 if(step==='add'){
  if(placementPicking)return 'addSurface'
  if(D.open){
   if($('#confirmTutorialAdd'))return 'addConfirm'
   return $('#catalogSurface')?.value==='top:'+PRACTICE_ID+':top'?'addPlant':'addChooseSurface'
  }
 }
 if(['move','rotate','scale'].includes(step)&&!(selectionIds().size===1&&selectionIds().has(PRACTICE_ID)))return 'practiceReselect'
 return ''
}

function photoGuideTarget(selector){
 const el=$(selector);if(!el||el.closest('[hidden]'))return null
 const viewport=innerWidth+'x'+innerHeight
 if(el!==lastPhotoTarget||viewport!==lastPhotoViewport){lastPhotoTarget=el;lastPhotoViewport=viewport;el.scrollIntoView({block:'center',inline:'nearest'})}
 return visibleGuideTarget(selector)
}
function guideTarget(step,photoPhase){
 const mobile=compactLayout.matches
 if(lessonHint(step)==='selectionEdit')return visibleGuideTarget('#showDetails')
 if(step==='walk')return visibleGuideTarget('#moveHint')
 if(step==='look')return guideCanvas()
 if(step==='night'||step==='day')return visibleGuideTarget('#time')
 if(['door','cabinet','light'].includes(step)){
  const id=step==='door'?'fixed-14':step==='cabinet'?'living-bench':'living-lamp'
  if(interactionId===id){
   const action=visibleGuideTarget(mobile?'#quickAction,.sceneAction':'.sceneAction,#quickAction')
   if(action)return action
  }
  return guidePoint(id,step)
 }
 if(step==='orbit')return visibleGuideTarget('#modes [data-mode=orbit]')
 if(step==='stance')return mobile?visibleGuideTarget('#crouch'):guideCanvas(.68,.50)
 if(step==='select')return guidePoint(PRACTICE_ID)
 if(['move','rotate','scale'].includes(step)&&lessonHint(step)==='practiceReselect'){const other=[...selectionIds()].find(id=>id!==PRACTICE_ID);return guidePoint(other||PRACTICE_ID)}
 if(step==='move')return guidePoint(PRACTICE_ID)
 if(step==='groupMove'){
  const ids=selectionIds()
  if(!ids.has(PRACTICE_ID))return guidePoint(PRACTICE_ID)
  if(!ids.has(SECOND_ID))return guidePoint(SECOND_ID)
  return guidePoint(PRACTICE_ID)||guidePoint(SECOND_ID)
 }
 if(step==='delete'){
  const state=deletionHint()
  if(state==='deleteClear')return guidePoint([...selectionIds()].find(id=>id!==PLANT_ID)||PLANT_ID)
  if(state==='delete')return guidePoint(PLANT_ID)
  if(state==='deleteDetails')return visibleGuideTarget('#showDetails')
  return photoGuideTarget('#deleteItemButton')
 }
 if(step==='multi')return guidePoint([...selectionIds()].find(id=>id!==PRACTICE_ID&&id!==SECOND_ID)||(selectionIds().has(PRACTICE_ID)?SECOND_ID:PRACTICE_ID))
 if(step==='rotate'||step==='scale')return visibleGuideTarget('.sceneHandles [data-action='+step+']')
 if(step==='add'){
  if(placementPicking){
   const p=scene?.guideSupport(PRACTICE_ID,'top')
   if(!p)return null
   return {left:p[0]-24,right:p[0]+24,top:p[1]-24,bottom:p[1]+24}
  }
  if(D.open){
   const confirm=visibleGuideTarget('#confirmTutorialAdd')
   if(confirm)return confirm
   if($('#catalogSurface')?.value!=='top:'+PRACTICE_ID+':top')return photoGuideTarget('#pickPlacement')
   const plant=$('#dialog [data-catalog-type=plant]')
   if(plant&&!plant.dataset.guideScrolled){plant.dataset.guideScrolled='1';plant.scrollIntoView({block:'nearest',inline:'nearest'})}
   return photoGuideTarget('#dialog [data-catalog-type=plant]')
  }
  return visibleGuideTarget(mobile?'#trayAdd,#mobileAdd,#itemsHandle':'#library')
 }
 if(step==='photo'){
  if(photoPhase==='open'){
   if(D.open)return visibleGuideTarget('#dialog .photoEntry button')
   return visibleGuideTarget(mobile?'#trayAdd,#mobileAdd,#itemsHandle':'#library')
  }
  if(photoPhase==='image'){
   if(visibleGuideTarget('#cozyPhotoSnap'))return photoGuideTarget('#cozyPhotoSnap')
   if($('#cozyPhotoExample')&&!$('#cozyPhotoExample').hidden&&$('#cozyPhotoBuilder')?.dataset.views==='0')return photoGuideTarget('#cozyPhotoExample')
   const current=$('#cozyPhotoBuilder')?.dataset.angle
   const active=$('#cozyPhotoBuilder [data-angle="'+current+'"]')
   const next=$('#cozyPhotoBuilder .photoAngle:not(.loaded)')
   if(active?.classList.contains('loaded')&&next)return photoGuideTarget('[data-angle="'+next.dataset.angle+'"]')
   return photoGuideTarget('#cozyPhotoChoose')
  }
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
 s=change(s,"function startLesson(){\n if(lessonSnapshot||!scene)return","function startLesson(){\n if(lessonSnapshot||!scene)return\n clearCozyNotice()")
 s=change(s,"training=clone(base)","training=createLessonLayout(doc,base)||upgradeGeometry(upgradeLights(clone(base)),base)\n if(!doc.rooms.some(r=>r.id==='living')||!doc.rooms.some(r=>r.id==='bed'))say('当前方案缺少教学所需房间，将使用示例方案练习')")
 s=change(s,"const practice=createItem('seat','living',{name:'练习小椅子',size:[.35,.35,.45],color:'#b69a75'})","const practice=practiceTable()")
 s=change(s,"const place=findSpace(training,practice,'living')","const place=placePracticeTable(training,practice)")
 s=change(s,"function add(type, roomId, props = {}, placement=null) {\n  const i = createItem(type, roomId, props)",`function add(type, roomId, props = {}, placement=null) {
  if(lessonSnapshot&&tutorial?.current()==='add'){
   if(type!=='plant'||placement?.mount!=='top'||placement?.target!==PRACTICE_ID||doc.items.some(i=>i.id===PLANT_ID)){say('请选择练习小圆桌的桌面，再添加植物。',false,true);return false}
   props={...props,id:PLANT_ID,name:'練習小綠植',size:[.19,.19,.24],color:'#6c8557'}
  }
  const i = createItem(type, roomId, props)`)
 s=change(s,"  scene.revealItem(i.id)\n  refresh()\n  say('已加入'+getRoom(roomId).name)",`  scene.revealItem(i.id)
  refresh()
  if(lessonSnapshot&&tutorial?.current()==='add'&&i.id===PLANT_ID)scene.tutorialFocus([PRACTICE_ID,PLANT_ID],'practice')
  say('已加入'+getRoom(roomId).name)`)
 s=change(s,"  $('#draftBar').hidden=!(selected||bulk||dirty||past.length||future.length)","  $('#draftBar').hidden=compactLayout.matches?!(dirty||past.length||future.length):!(selected||bulk||dirty||past.length||future.length)")
 s=change(s,"  markDraft(before,context)\n  refresh()","  markDraft(before,context)\n  compactDraftHud.noteEdit()\n  refresh()")
 // The history path shares the same last-interaction anchor, with no new
 // mutations or storage rules.
 s=change(s,"  markDraft(before,context)\n  refresh()\n  if(lessonSnapshot)","  markDraft(before,context)\n  compactDraftHud.noteEdit()\n  refresh()\n  if(lessonSnapshot)")
 s=change(s,"const layoutSettings=uiLayout(compactLayout,{open:modal,close,stop:stopWalking})",`const layoutSettings=uiLayout(compactLayout,{open:modal,close,stop:stopWalking})
 const compactDraftHud=installCompactDraftHud({compact:compactLayout,state:()=>({booting,dragging:!!drag,dialog:D.open,details:document.body.classList.contains('detailsOpen'),pending:!!pendingSave,history:!!(past.length||future.length),lesson:!!lessonSnapshot,step:tutorial?.current()}),selectionRegion:()=>scene?.guideRegion([...selectionIds()])})`)
 s=change(s,"() => !booting && scene && mode === 'inside' && !D.open", "() => !document.body.classList.contains('cozyHabitatFocus') && !booting && scene && mode === 'inside' && !D.open")
 s=change(s,'// Keep a guaranteed walking target outside the property sheet','document.addEventListener(\'cozy:observation\',stopWalking)\n// Keep a guaranteed walking target outside the property sheet')
 s=change(s,"  upgradeGeometry(upgradeLights(doc), base)","  upgradeGeometry(upgradeLights(doc), base)\n  addImmersiveFixtures(doc)")
 s=change(s,"  doc = upgradeGeometry(upgradeLights(clone(d)), base)","  doc = prepareProjectionScreen(addImmersiveFixtures(upgradeGeometry(upgradeLights(clone(d)), base)))")
 s=s.replace('右键蹲下/坐下','右键蹲下')
 s=change(s,"(i) => (!i.fixed || interaction(i)) && !i.stored && (!room || i.room === room)","(i) => !i.immersiveDevice && (!i.fixed || interaction(i)) && !i.stored && (!room || i.room === room)")
 s=change(s,"  if(intent==='interact'){","  if(intent==='interact'){\n    if(scene.showManualComfort?.(id))return")
 s=change(s,"  if(phase==='wall'&&!o)return",`  if(phase==='wall'&&!o)return
  // A floor rug retains its surveyed elevation; a zero-step drag must not
  // create a different history entry merely by reattaching to the floor.
  if(o&&phase==='move'&&src.type==='rug'&&src.mount==='floor'&&o.mount==='floor'){
   o.y=src.y
   if(Math.abs(o.x-src.x)<1e-7)o.x=src.x
   if(Math.abs(o.z-src.z)<1e-7)o.z=src.z
  }`)
 s=change(s,"let x=18,y=Math.max(62,b.height-h-38)","let x=18,y=Math.max(100,b.height-h-98)")
 s=change(s," if(!skipped)say('欢迎开始布置自己的家！')",` if(!skipped&&scene.openHabitatTutorial){
  const en=language()==='en'
  const go=button(en?'Continue to the hamster tutorial':'繼續倉鼠教學',()=>{close();chooseRoom('living');setMode('inside');if(!scene.openHabitatTutorial())say(en?'Open the hamster cage in the living room to start.':'可從客廳的倉鼠小屋開始教學。')},'primary')
  modal(en?'Home tutorial complete':'小窩教學完成',hint(en?'Would you like to learn to guide, hold and care for the hamster residents?':'要繼續學習引導、捧起及照料倉鼠嗎？'),div('actions',button(en?'Not now':'先不用',close),go))
 }else if(!skipped)say('欢迎开始布置自己的家！')`)
 s=change(s,'mobile:()=>compactLayout.matches,language,target:guideTarget,','mobile:()=>compactLayout.matches,language,target:guideTarget,groupReady:()=>selectionIds().size===2&&selectionIds().has(PRACTICE_ID)&&selectionIds().has(SECOND_ID),hintState:lessonHint,groupDirection:()=>{const move=suggestedPracticeMove();return move&&scene?.projectPracticeDelta(PRACTICE_ID,move.dx,move.dz)},region:step=>scene?.guideRegion(step==="door"?["fixed-14"]:step==="cabinet"?["living-bench"]:step==="light"?["living-lamp"]: (step==="delete"||step==="add"&&!D.open)?[PRACTICE_ID,PLANT_ID]:["groupMove","multi"].includes(step)?[PRACTICE_ID,SECOND_ID,PLANT_ID]:["select","move","rotate","scale"].includes(step)||step==="add"&&!D.open?[PRACTICE_ID]:[]),')
 const c=s.indexOf(' onStep(step){',s.indexOf('tutorial=createTutorial')),d=s.indexOf(' onFinish:finishLesson',c)
 s=s.slice(0,c)+` onStep(step){
  practiceRouteCache={doc:null,move:null,time:0}
  guideCache={id:'',time:0,point:null};missingGuide={id:'',since:0,recovered:false};lastPhotoTarget=null
  if(D.open)close()
  if(step==='welcome'||step==='walk'||step==='look'&&(room!=='living'||mode!=='inside')){chooseRoom('living');setMode('inside')}
  if(step==='walk'&&!compactLayout.matches)$('#stage>canvas:not([id])')?.focus({preventScroll:true})
  if(step==='door'){const door=doc.items.find(i=>i.id==='fixed-14');if(door)door.open=false;chooseRoom('bed');setMode('orbit');scene.tutorialFocus('fixed-14','door')}
  if(step==='cabinet'){chooseRoom('living');setMode('orbit');scene.tutorialFocus('living-bench','cabinet')}
  if(step==='night'){
   setTimeOfDay(doc,false);chooseRoom('living');setMode('inside');scene.tutorialFocus('living-lamp','light')
  }
  if(step==='light'){
   if(!doc.night)setTimeOfDay(doc,true)
   const lamp=doc.items.find(i=>i.id==='living-lamp');if(lamp)lamp.on=false
   clearInteraction();refresh()
   if(room!=='living'||mode!=='inside'){chooseRoom('living');setMode('inside')}
   scene.tutorialFocus('living-lamp','light')
  }
  if(step==='day'){if(!doc.night)setTimeOfDay(doc,true);clearInteraction();refresh()}

  if(step==='orbit'&&mode!=='inside'){chooseRoom('living');setMode('inside')}
  if(['select','move','rotate','scale','add','multi','groupMove','delete'].includes(step)){
   if(room!=='living'||mode!=='orbit'){chooseRoom('living');setMode('orbit')}
   if(!doc.items.some(i=>i.id===PRACTICE_ID)){
    const spot=placePracticeTable(doc);if(spot)change(()=>doc.items.push(spot))
   }
   if(!doc.items.some(i=>i.id===SECOND_ID)){
    const rug=base.items.find(i=>i.id===SECOND_ID);if(rug)change(()=>doc.items.push(clone(rug)))
   }
   if(step==='add'&&doc.items.some(i=>i.id===PLANT_ID))remove(doc.items.find(i=>i.id===PLANT_ID))
   if(['multi','groupMove','delete'].includes(step)&&!doc.items.some(i=>i.id===PLANT_ID)){
    const spot=findPlacement(doc,practicePlant(),{room:'living',mount:'top',target:PRACTICE_ID,face:'top'})
    if(spot)change(()=>doc.items.push(spot))
   }
   if(['move','rotate','scale'].includes(step))setChecked(new Set([PRACTICE_ID]))
   else if(step==='groupMove'){
    const safe=ensurePracticeGroupMove(doc);if(safe)change(()=>{for(const part of safe)Object.assign(doc.items.find(i=>i.id===part.id),part)})
    setChecked(new Set([PRACTICE_ID,SECOND_ID]))
   }
   else setChecked(new Set())
   refresh()
   if(!['move','rotate','scale'].includes(step)){
    document.body.classList.remove('detailsOpen','sheetTall')
    scene.tutorialFocus(step==='delete'?[PRACTICE_ID,PLANT_ID]:['multi','groupMove'].includes(step)?[PRACTICE_ID,SECOND_ID]:[PRACTICE_ID],'practice')
   }
  }
  // Back/replay repairs disposable training history only.
  if(step==='undo'&&doc.items.some(i=>i.id===PLANT_ID))remove(doc.items.find(i=>i.id===PLANT_ID))
  if(step==='redo'&&!doc.items.some(i=>i.id===PLANT_ID)&&past.at(-1)?.items.some(i=>i.id===PLANT_ID))swap(past,future)
  if(step==='photo'){lastPhotoTarget=null;chooseRoom('living');setMode('orbit')}
  if(step==='save'&&!pendingSave)change(()=>{const i=doc.items.find(o=>o.id===PRACTICE_ID);if(i)i.color=i.color==='#e8ddc9'?'#d6c3a8':'#e8ddc9'})
 },
`+s.slice(d)
 const start=s.indexOf('  const entry = new URLSearchParams(location.search)',s.indexOf('async function start()')),end=s.indexOf('\n}\nstart().catch',start)
 if(start<0||end<0)throw Error('entry anchors missing')
 s=s.slice(0,start)+`  // Same renderer, same model, no page or storage handoff.
  const choice=await runCozyWelcome(scene,doc,opening.signal,{entrance:introPreference()})
  $('#loading').hidden=true;$('#introHud').hidden=true
  document.body.classList.remove('booting','cozyWelcome','intro-playing')
  booting=false
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
  chooseRoom('living');setMode('inside')
  localizeChrome();updateTimeButton(night)
  document.body.dataset.editorReady='true'
  await playCozyArrival()
  if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa')){
    window.__cozyInteractionQA={
      inventory:()=>doc.items.flatMap(i=>cabinetPanels(i).length?cabinetPanels(i).map(p=>({id:i.id,panel:p.key,key:interaction(i,p.key)?.key})):interaction(i)?[{id:i.id,panel:'',key:interaction(i).key}]:[]),
      state:(id,panel)=>{const i=doc.items.find(x=>x.id===id),key=interaction(i,panel)?.key;return key==='doorStates'?doorOpen(i,panel):!!i?.[key]},
      activate:(id,panel)=>activateInteraction(id,panel),
      room:id=>{chooseRoom(id);setMode('inside')}
    }
    window.__cozyEditTargetQA=id=>scene.guideScreen(id)
    window.__cozyGroupRouteQA=()=>{const move=practiceGroupMove(doc);return move&&scene.projectPracticeDelta(PRACTICE_ID,move.dx,move.dz)}
    window.__cozyLessonQA=()=>({layout:JSON.parse(JSON.stringify(doc)),editing:!!drag,pending:!!pendingSave,step:tutorial.current(),selection:[...selectionIds()],practice:doc.items.filter(i=>[PRACTICE_ID,SECOND_ID,PLANT_ID].includes(i.id)).map(i=>({id:i.id,x:i.x,y:i.y,z:i.z,size:i.size,parent:i.parent,mount:i.mount,surfaceId:i.surfaceId,name:i.name})),lamps:doc.items.filter(i=>isLamp(i)).map(i=>({id:i.id,on:i.on})),night:!!doc.night,door:doc.items.find(i=>i.id==='fixed-14')?.open,mode,room})
  }
  let tutorialState=''
  try{tutorialState=localStorage.getItem(TUTORIAL_KEY)||''}catch{}
  const force=choice==='tutorial'||new URLSearchParams(location.search).get('tutorial')==='1'
  if(shouldStartTutorial({force}))startLesson()
  // The independent preview intentionally never registers a service worker.
`+s.slice(end)
 if(detail){
  s="import {installCozyMusic} from './cozy-music.js'\nimport {motionPreference,setMotionPreference,systemReduced} from './cozy-motion.js'\nimport {makeFullBackup,parseFullBackup,summarizeFullBackup,restoreFullBackup,restorePreviousBackup,rollbackAvailable,MAX_BACKUP_BYTES} from './cozy-backup.js'\nimport {habitatCareSnapshot,flushHabitatCare,suspendHabitatPersistence} from './home-detail-models.js'\n"+s
  s=change(s,"function plans() {",`const cozyMusic=installCozyMusic(t)
const backupText=(zh,en)=>language()==='en'?en:zh
function backupError(error){
 const code=error?.message||''
 const text={
  'too-large':['備份檔案過大（上限 8 MB）','Backup exceeds 8 MB'],
  'unknown-version':['不支援此備份版本，原有存檔未更改。','Unsupported backup version. Existing data was not changed.'],
  'invalid-format':['這不是完整遊戲備份。房屋 JSON 請使用房屋備份入口。','Not a full game backup. Use the room backup option for room JSON.'],
  'storage-failed':['瀏覽器儲存空間不足或無法寫入，原有存檔已保留。','Storage write failed. Your existing data has been preserved.'],
  'rollback-failed':['儲存裝置發生錯誤，請保留備份檔案。','Storage error. Keep your backup file.'],
  'invalid-current':['目前存檔無法驗證，請先保留房屋備份。','Current save could not be verified. Keep a room backup first.'],
  'no-rollback':['找不到可恢復的上一份存檔。','No previous save is available.'],
  'too-many-plans':['完整備份最多包含 50 個方案。','A complete backup supports up to 50 plans.']
 }[code]||['備份資料不完整或損壞，原有存檔未更改。','Backup is incomplete or damaged. Existing data was not changed.']
 say(backupText(...text),true,true)
}
function completeBackupDownload(){
 if(lessonSnapshot){say(backupText('請先離開新手教學。','Leave the tutorial first.'));return}
 try{
  flushHabitatCare() // A download remains possible even if local storage is full.
  const b=makeFullBackup(window.localStorage,{current,plan:doc,care:habitatCareSnapshot().state})
  const url=URL.createObjectURL(new Blob([JSON.stringify(b)],{type:'application/json'})),a=el('a')
  a.href=url;a.download='Cozy-Room-full-'+new Date().toISOString().slice(0,10)+'.json';a.click()
  setTimeout(()=>URL.revokeObjectURL(url),1800)
  say(backupText('已匯出完整遊戲備份。','Full game backup exported.'))
 }catch(error){backupError(error)}
}
function finishBackupRestore(action){
 leaveDraft(()=>{
  try{
   if(!flushHabitatCare())throw Error('storage-failed')
   action(window.localStorage)
   suspendHabitatPersistence()
   location.reload()
  }catch(error){backupError(error)}
 })
}
function fullBackupPreview(b){
 const s=summarizeFullBackup(b),title=el('strong');title.textContent=s.name
 const count=hint(backupText(s.plans+' 個方案 · '+s.rooms+' 個房間 · '+s.items+' 件物品',s.plans+' plans · '+s.rooms+' rooms · '+s.items+' items'))
 const status=hint(backupText(s.residents+' 位倉鼠 · 遊戲第 '+s.day.toFixed(1)+' 日 · 糧食 '+Math.round(s.food)+'% · 水 '+Math.round(s.water)+'%',s.residents+' hamsters · day '+s.day.toFixed(1)+' · food '+Math.round(s.food)+'% · water '+Math.round(s.water)+'%'))
 const theme=b.care.layout.theme||'custom',themeNames={cream:['奶油小屋','Cream Cottage'],circus:['馬戲團','Circus Village'],forest:['森林草原','Forest Meadow'],snow:['冬雪村落','Winter Village'],desert:['秋色綠洲','Autumn Oasis'],rainforest:['春霧雨林','Spring Rainforest'],lake:['夏日別墅','Summer Villa'],custom:['自定義','Custom']}
 const residents=el('ul');residents.className='backupResidentPreview'
 for(const p of b.care.residents){const li=el('li');li.textContent=p.name+' · '+p.age.toFixed(1)+backupText(' 日',' days');residents.append(li)}
 const yes=button(backupText('確認恢復完整存檔','Confirm restore'),()=>finishBackupRestore(storage=>restoreFullBackup(storage,b)),'primary');yes.id='fullBackupConfirm'
 modal(backupText('預覽完整遊戲備份','Preview full game backup'),div('backupPreview',title,count,status,hint(backupText('主題：','Theme: ')+backupText(...(themeNames[theme]||themeNames.custom))),hint(backupText('檔案日期：','Saved: ')+new Date(b.createdAt).toLocaleString()),residents,hint(backupText('恢復將載入備份的倉鼠、進度及遊戲設定；原有房屋方案不會刪除，並會保留可一鍵恢復的上一份存檔。','Restoring loads the saved hamsters, progress and preferences. Existing room plans remain, and the previous save is kept for rollback.'))),div('row',button(backupText('取消','Cancel'),plans),yes))
}
function fullBackupControls(){
 const f=input('file');f.hidden=true;f.id='fullBackupFile';f.accept='.json,application/json'
 let fileGeneration=0
 f.onchange=async()=>{const token=++fileGeneration;try{const file=f.files[0];if(!file)return;if(file.size>MAX_BACKUP_BYTES)throw Error('too-large');const b=parseFullBackup(await file.text());if(token===fileGeneration&&f.isConnected&&D.open)fullBackupPreview(b)}catch(error){if(token===fileGeneration&&f.isConnected&&D.open)backupError(error)}finally{if(token===fileGeneration)f.value=''}}
 const exportButton=button(backupText('匯出完整遊戲備份','Export full game backup'),completeBackupDownload);exportButton.id='fullBackupExport'
 const importButton=button(backupText('匯入完整遊戲備份','Import full game backup'),()=>{if(lessonSnapshot){say(backupText('請先離開新手教學。','Leave the tutorial first.'));return}f.click()});importButton.id='fullBackupImport'
 const rollback=button(backupText('恢復上一份存檔','Restore previous save'),()=>{
  const yes=button(backupText('確認恢復上一份','Confirm previous save'),()=>finishBackupRestore(restorePreviousBackup),'primary');yes.id='fullBackupRollbackConfirm'
  modal(backupText('恢復上一份存檔？','Restore previous save?'),hint(backupText('將切回匯入前的倉鼠、進度、設定及房屋方案。現在的房屋方案仍會保留，這次恢復也可以再次撤回。','Switch back to your previous hamsters, progress, preferences and active plan. Current room plans are retained; this can be reversed again.')),div('row',button(backupText('取消','Cancel'),plans),yes))
 });rollback.id='fullBackupRollback'
 try{rollback.disabled=!rollbackAvailable(window.localStorage)}catch{rollback.disabled=true}
 return [hint(backupText('保存所有房屋方案、倉鼠、遊戲進度及個人設定。文件只留在你的裝置；本機自選音樂檔不包含在內。','Save all room plans, hamsters, progress and preferences. The file stays on your device; locally selected music files are not included.')),exportButton,importButton,rollback,f]
}
function plans() {`)
  s=change(s,"modal('设置', actions, introSetting, f, more, hint(",`const hi = (zh,en)=>language()==='en'?en:zh
  const list=[...actions.children]
  const take=(...labels)=>list.filter(b=>labels.some(label=>b.textContent===t(label)))
  const languageRow=take('English','中文'),personal=take('界面布局','重新播放新手教学'),data=take('导入备份','导出备份'),returnRow=take('返回開始頁')
  if(languageRow[0])languageRow[0].textContent=hi('語言 · English','Language · 中文')
  for(const b of data)b.textContent=b.textContent===t('导入备份')?hi('匯入房屋備份','Import room backup'):hi('匯出房屋備份','Export room backup')
  const reserved=new Set([...languageRow,...personal,...data,...returnRow])
  const settingGroup=(title,...children)=>div('higSettingsGroup',el('h3',title),div('higSettingsRows',...children))
  const music=cozyMusic.settingsPanel()
  const motion=input('checkbox');motion.id='cozyMotionPreference';motion.checked=motionPreference();motion.onchange=()=>setMotionPreference(motion.checked)
  const motionText=hi('減少動態效果','Reduce motion')
  const motionRow=div('introSetting higMotionRow',label(motionText,motion),hint(hi('保留完整布置流程，簡化移動鏡頭與動畫。','Keep the full preparation; simplify camera motion and animation.')))
  if(systemReduced())motionRow.append(hint(hi('已遵循裝置減少動態效果設定。','Your device requests reduced motion.')))
  const quick=el('details');quick.className='higQuickSettings';quick.append(el('summary',hi('快速操作','Quick actions')),div('settingsGrid',...list.filter(b=>!reserved.has(b))))
  const settings=div('higSettings',
   settingGroup(hi('遊戲體驗','Game experience'),music,introSetting,motionRow,...languageRow),
   settingGroup(hi('操作與個人化','Controls and personalization'),...personal),
   settingGroup(hi('完整遊戲備份','Full game backup'),...fullBackupControls()),
   settingGroup(hi('房屋方案與資料','Room plans and data'),...data,more,quick,...returnRow)
  )
  modal('设置', settings, f, hint(`)
  s=change(s,"  switchLanguage()\n  localizeChrome()","  switchLanguage()\n  cozyMusic.refresh()\n  localizeChrome()")
 }
 return s
}
const plugin={name:'cozy-isolated-preview',setup(b){
 b.onLoad({filter:/[/\\]src[/\\](app|view|i18n|ui-layout|opening-tips|cozy-tips|cozy-welcome|layout|interactions|cabinet-doors|sample-walls|cozy-storage)\.js$/},async args=>{
  let s=await readFile(args.path,'utf8')
  if(args.path.endsWith('/cozy-tips.js')){if(detail)s="import {mountDetailProgress} from './cozy-preparation-progress.js'\nmountDetailProgress()\n"+s}
  else if(args.path.endsWith('/cozy-welcome.js')){if(detail){
   s=change(s,'await cover.ready','await Promise.all([cover.ready,scene.prepareAssemblyEntry(true).then(()=>window.cozyPreparation?.interior())])\n  window.cozyPreparation?.finish()')
  }}
  else if(args.path.endsWith('/cozy-storage.js')){if(detail)s=s.replaceAll('cozy.preview.','cozy.detailPreview5.')}
  else if(args.path.endsWith('/cabinet-doors.js')){if(detail)s=change(s,"'fixed-0': numbered('fixed-0',[['neg',0],['pos',1],['neg',2]]),","'fixed-0': [panel('hinge-neg-fixed-0-left','左侧下柜门'),panel('hinge-pos-fixed-0-right','右侧下柜门')],")}
  else if(args.path.endsWith('/layout.js')){if(detail){s="import {sinkDoorBlocked,SINK_DOOR_KEYS} from './detail-kitchen-hinges.js'\nimport {isProjector,projectorSolids,quarterRugOverlap} from './home-detail-layout.js'\n"+s;s=change(s,"if(!isShower(item)||!SHOWER_KEYS.includes(key))return ''","if(SINK_DOOR_KEYS.includes(key))return sinkDoorBlocked(doc,item,key)\n  if(!isShower(item)||!SHOWER_KEYS.includes(key))return ''");s=change(s,'pieces=isShower(i)?showerSolids(i):i.solids','pieces=isShower(i)?showerSolids(i):isProjector(i)?projectorSolids(i):i.solids');s=change(s,'rug.room === i.room && overlap(i, rug)','rug.room === i.room && (rug.quarterRug?quarterRugOverlap(i,rug):overlap(i, rug))')}}
  else if(args.path.endsWith('/interactions.js')){if(detail){s="import {deviceInteraction} from './cozy-immersive.js'\nimport {isProjector,projectorAction} from './home-detail-layout.js'\n"+s;s=change(s,'  if (!i) return null','  if (!i) return null\n  const device=deviceInteraction(i);if(device)return device');s=change(s,'  if (isLamp(i))','  if(isProjector(i))return {key:\'open\',label:projectorAction(i)}\n  if (isLamp(i))')}}
  else if(args.path.endsWith('/sample-walls.js')){if(detail){s="import {detailWallObstacles,measuredBedroomFrames} from './home-detail-layout.js'\n"+s;s=change(s,'return frames[room].map','return measuredBedroomFrames(doc,room,frames[room]).map');s=change(s,"size:[X-x,Z-z,Y-y],angle:0,name:'墙体或门框'}))","size:[X-x,Z-z,Y-y],angle:0,name:'墙体或门框'})).concat(detailWallObstacles(doc,room))")}}
  else if(args.path.endsWith('/app.js'))s=previewApp(s)
  else if(args.path.endsWith('/view.js')){
   if(detail)s=change(s,"new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })","new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' })\n  renderer.setClearAlpha(1)")
   s="import {reducedMotion as cozyReducedMotion} from './cozy-motion.js'\nimport { assemblyPoses,assemblyCamera,assemblyPhase,ASSEMBLY_TIMING,entranceProgress } from './assembly-preview.js'\nimport {showcaseOrder,showcaseRoomPose,showcaseRoomWide,showcaseWholePose,entryOverview,showcaseWideTurnPose,poseAngles,mixOrbitPose,furnitureOrder,furniturePop,furnitureScale,furnitureLift,buildShowcaseTimeline,showcasePlaybackTime,showcaseTimelineFrame,ease,readyOrbitSpeed,readyOrbitFitRadius,READY_ORBIT_PAUSE_MS,FRONT_COVER_FADE_MS,FRONT_HOLD_SECONDS,frontEntryFrame,buildEntranceApproach,entranceApproachFrame} from './cozy-showcase.js'\nimport {doorPose} from './room-doors.js'\nimport { clearCoverDissolve } from './cover-dissolve.js'\nimport {BELL_SHOT,bellShotFrame,ensureEntranceBell,applyBellShot} from './cozy-entrance-bell.js'\n"+change(change(s,'  const sliding=new Map()',adapter+'\n  const sliding=new Map()'),'    prepareInterior,playIntro,','    prepareInterior,playIntro,prepareAssemblyEntry,startAssemblyCover,playCozyEntrance,')
   if(detail)s=s.replaceAll("matchMedia('(prefers-reduced-motion: reduce)').matches","cozyReducedMotion()")
   s=change(s,'  let pendingFrame = false','  let previewOwnsFrame=false\n  let pendingFrame = false')
   s=change(s,'    if (pendingFrame) return','    if (pendingFrame||previewOwnsFrame) return')
   s=change(s,'      pendingFrame = false','      pendingFrame = false\n      if(previewOwnsFrame)return')
   s=change(s,'new ResizeObserver(size).observe(host)','new ResizeObserver(()=>{if(!previewOwnsFrame)size()}).observe(host)')
   if(detail){
    s=change(s,"async function prepareAssemblyEntry(){\n    await prepareInterior()\n    if(!cutShell||!cutWalls||!fullShell)throw Error('完整的小窩模型未能載入')","async function prepareAssemblyEntry(complete=false){\n    ensureFullShell()\n    if(complete){await prepareInterior();if(!fullShell)throw Error('完整的小窩模型未能載入')}\n    if(!cutShell||!cutWalls)throw Error('小窩核心模型未能載入')")
    s=change(s,"let lastW=0,lastH=0,resolveReady,","let paintedProgress=0,paintedRoom='';let lastW=0,lastH=0,resolveReady,")
    s=change(s,"const f=showcaseTimelineFrame(timeline,doc.rooms,aspect,frameTime,reduced)","const f=showcaseTimelineFrame(timeline,doc.rooms,aspect,frameTime,reduced)\n          paintedProgress=f.done?1:Math.max(paintedProgress,Math.min(1,frameTime/Math.max(.001,timeline.duration)));paintedRoom=f.done?'whole':f.id")
    s=change(s,"auditScene();renderer.render(scene,eye);frameCount++","auditScene();renderer.render(scene,eye);frameCount++\n        window.cozyPreparation?.frame(paintedProgress,paintedRoom)")
    s="import {SCREEN_ID,CAGE_ID} from './home-detail-layout.js'\nimport {fits as detailFits,doorBlocked as detailDoorBlocked} from './layout.js'\nimport {isCorrectedKitchenHinge,detailKitchenHingeYaw,DETAIL_KITCHEN_HINGES} from './detail-kitchen-hinges.js'\nimport {installDetailTemplates,installDetailArchitecture,expandBedroomArchitecture,setProjectorFraction,updateHamster,habitatCareSnapshot,habitatCareCommand,flushHabitatCare} from './home-detail-models.js'\n"+s
    s=change(s,'  splitInputTemplates(templates)','  splitInputTemplates(templates)\n  installDetailTemplates(templates)')
    s=change(s,'cutShell = prep(o)','expandBedroomArchitecture(o,\'cutFloor\');cutShell = prep(o)')
    s=change(s,'cutWalls = prep(o)','expandBedroomArchitecture(o,\'cutWalls\');cutWalls = prep(o)')
    s=change(s,'reviseWindowUnits(shell);trimBathWallACBack(shell);removeLegacyShowerFitting(shell);fullShell=prep(shell)','reviseWindowUnits(shell);installDetailArchitecture(shell);trimBathWallACBack(shell);removeLegacyShowerFitting(shell);fullShell=prep(shell)')
    s=change(s,'  function refreshItem(i) {',detailEffectCode+'\n  function refreshItem(i) {')
    s=change(s,'} else part.rotation.y=panelYaw(part.name,open)','} else if(isCorrectedKitchenHinge(part.name))refreshDetailKitchenHinge(part,open)\n        else part.rotation.y=panelYaw(part.name,open)')
    s=change(s,"    if (i.cabinetDoors ||", "    if(i.asset===SCREEN_ID)refreshDetailScreen(o,i)\n    if (i.cabinetDoors ||")
   }
   if(detail){
    s="import {fitSceneHandles,fitSceneAction} from './cozy-hud-layout.js'\n"+s
    s="import {comfortActions,comfortPose,proximityTarget} from './cozy-immersive.js'\nimport {deviceProxyModel,installToiletLid,updateDeviceState,animateDevice} from './cozy-device-effects.js'\nimport {overlayPosition,hudObstacles} from './cozy-hud-layout.js'\n"+s
    s="import {randomSnackStyle} from './hamster-snacks.js'\nimport {supportedPalm,interactionHand,seatHamsterOnPalm,createAnatomicalFeeder,petHamsterGently} from './hamster-detailed/interaction.js'\nimport {prepareDetailedAssets,mountDetailedTheme,unmountDetailedTheme,detailedBounds} from './hamster-detailed/integration.js'\nimport {habitatViewRadius,observationApproach,approachPoint} from './hamster-observation.js'\nimport {STUDIO_BACKGROUND,studioTableTexture,studioShadowTexture,createStudioShadows,trackPoint,followAmount} from './hamster-studio.js'\nimport {makeHabitatCarePanel} from './hamster-care-panel.js'\nimport {dualPalms,virtualPalm,virtualGestureHand,cupPalm,holdGeometry,blendPoint,smoothStep} from './hamster-hand-stage.js'\nimport {animateHamsterSculpt} from './hamster-sculpt.js'\nimport {habitatObstacles,supplyPosition,heldSnackReason} from './hamster-care.js'\nimport {applySupplyPose,refillingIds,cancelRefillEffects} from './hamster-care-effects.js'\nimport {snackModel,snackStyle} from './hamster-snacks.js'\nimport {setDropDoor} from './hamster-catalog-models.js'\nimport {hasTerrace} from './hamster-catalog.js'\nimport {habitatHeight} from './hamster-habitat-terrain.js'\nimport {language as habitatLanguage} from './i18n.js'\n"+s
    s=change(s,"  let cam = ortho,","  let observation=null\n  let cam = ortho,")
    s=change(s,"  function look() {",immersiveViewCode+"\n"+hamsterObservationCode+"\n  function look() {")
    if(natural){
     s="import {setAnatomicalRenderSize} from './hamster-anatomical-avatar.js'\n"+s;
     s=s.replace("from './hamster-detailed/interaction.js'","from './hamster-detailed/natural-interaction.js'").replace("import {supportedPalm,interactionHand,seatHamsterOnPalm,createAnatomicalFeeder,petHamsterGently}","import {supportedPalm,interactionHand,seatHamsterOnPalm,createAnatomicalFeeder,petHamsterGently,cupPalm,handStageScale,syncR3Candidate,r3Diagnostics}").replace("virtualGestureHand,cupPalm,holdGeometry","virtualGestureHand,holdGeometry");
     s="import {enableNaturalVisual} from './hamster-natural-visual.js'\nenableNaturalVisual();\n"+s;
     s=s.replaceAll("petPosition.y+.027","petPosition.y+.027*handStageScale").replaceAll("const radius=Math.max(.225,habitatViewRadius","const radius=handStageScale*Math.max(.225,habitatViewRadius").replaceAll("rad=clamp(h.orbit.rad,.20,.66)","rad=clamp(h.orbit.rad,.20*handStageScale,.66*handStageScale)").replaceAll("Math.max(.135,rad*.49)","Math.max(.135*handStageScale,rad*.49)").replaceAll("observationControls.minDistance+.075,Math.min(.88,rad*1.65)","observationControls.minDistance+.075*handStageScale,Math.min(.88*handStageScale,rad*1.65)").replaceAll("V(.003,.010,.014).multiplyScalar(.84)","V(.003,.010,.014).multiplyScalar(.84*handStageScale)").replaceAll("p.position.clone().add(V(.018,.035,.006))","p.position.clone().add(V(.018,.035,.006).multiplyScalar(handStageScale))").replaceAll("host.clientWidth<host.clientHeight?.24:.185","handStageScale*(host.clientWidth<host.clientHeight?.24:.185)");
     s=s.replace("updateHandPresentation();updateRefillCamera();updateFollowCamera();","for(const resident of observation.root.children.filter(o=>o.userData.coat)){const close=holdVisual?.id===resident.name||followState?.id===resident.name;syncR3Candidate(resident,close?'close':'normal')}updateHandPresentation();updateRefillCamera();updateFollowCamera();");
     // Diagnostic access only in the explicit local QA entry; the
     // actual runtime still uses the same model and actions.
     s=s.replace("function updateHandPresentation(manualDt=null){","function updateHandPresentation(manualDt=null){if(location.hostname==='127.0.0.1'&&window.__cozyR3Freeze&&manualDt==null)return;");
     s=s.replace("  function renderHabitatObservation(){",`  if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa'))window.__cozyMochiQA=()=>{const root=observation?.root,pet=root?.children.find(o=>o.name===(holdVisual?.id||'hamster-gray')&&o.userData.coat);return pet?{...r3Diagnostics(root,pet,holdVisual?.left,holdVisual?.right,anatomicalFeeder),phase:holdVisual?.phase||null,elapsed:holdVisual?.elapsed||0,productionNatural:true}:null};
     if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa'))window.__cozyAnatomicalResidentsQA=()=>observation?.root?.children.filter(o=>o.userData.coat).map(o=>({id:o.name,avatar:o.userData.anatomicalAvatar||null,scale:o.scale.toArray(),motion:o.userData.motion}))||[];
     if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa'))window.__cozyZoomDiagnostics=()=>({phase:holdVisual?.phase,orbit:holdVisual?.orbit,manual:holdVisual?.manualCamera,min:observationControls?.minDistance,max:observationControls?.maxDistance,distance:observationCamera?.position.distanceTo(observationControls.target),refill:!!refillShot,edit:carePanel.editSupply,enabled:observationControls?.enabled});
     function renderHabitatObservation(){`);

    }
    s=change(s,"      let maps = 0","      if(observation){if(renderSize){renderer.setSize(...renderSize,false);renderSize=null}cam.updateMatrixWorld();if(observation.phase==='active')renderHabitatObservation();else renderer.render(scene,cam);return}\n      let maps = 0")
    s=change(s,"    eye.updateProjectionMatrix()\n    const current = renderer.getSize","    eye.updateProjectionMatrix()\n    if(observation?.phase==='active')observationResize()\n    const current = renderer.getSize")
    s=change(s,"  function walk(side, forward, turn = 0) {\n    if (mode !== 'inside') return","  function walk(side, forward, turn = 0) {\n    if(observation||mode !== 'inside')return")
    s=change(s,"  function stance(action) {\n    if (mode !== 'inside') return","  function stance(action) {\n    if(observation||mode !== 'inside')return")
    s=change(s,"  function turnBy(dx, dy) {","  function turnBy(dx, dy) {\n    if(observation)return\n    if(!seated&&Math.hypot(dx,dy)>.25)closeProximityDuringMove()")
    s=change(s,"    if (mode !== 'inside' || e.ctrlKey || document.pointerLockElement === cv) return","    if(observation||mode !== 'inside' || e.ctrlKey || document.pointerLockElement === cv)return")
    for(const k of ['down(e)','move(e)','up(e)','hoverAt(e)'])s=change(s,'  function '+k+' {','  function '+k+' {\n    if(observation)return')
    s=change(s,"  cv.addEventListener('pointercancel', (e) => {","  cv.addEventListener('pointercancel', (e) => {\n    if(observation)return")
    s=change(s,"  cv.addEventListener('lostpointercapture', e => {","  cv.addEventListener('lostpointercapture', e => {\n    if(observation)return")
    s=change(s,"[...nodes.values()].filter((o) => o.visible)","[...nodes.values()].filter(o=>o.visible&&!(document.body.classList.contains('tutorialActive')&&doc?.items.find(i=>i.id===o.userData.item)?.immersiveDevice))")
    s=change(s,"      prep(o)\n      o.userData.item = i.id","      prep(o)\n      if(i.immersiveDevice)o.traverse(m=>{m.castShadow=false})\n      o.userData.item = i.id")
    s=change(s,'    obj.traverse((o) => {\n      if (o.isMesh) {','    obj.traverse((o) => {\n      if(o.name===\'subtle terrace plank seams\')o.raycast=()=>{}\n      if (o.isMesh) {')
    s=s.replaceAll('else if(i.color)m.material.color.set(i.color)','else if(i.color&&!m.userData.hamsterAnatomy)m.material.color.set(i.color)')
    s=change(s,"    b.textContent = t(crouched ? '站起' : '蹲下/坐下')","    b.textContent = t(seated||crouched ? '站起' : '蹲下')")
    s=change(s,"    crouched = false\n    jumpStart = null","    seated=null;nearTarget=null;manualComfortId='';nearSignature='';nearAction.hidden=true\n    crouched = false\n    jumpStart = null")
    s=change(s,"    if (action === 'crouch') { crouched = !crouched; updateCrouch() }\n    else if (jumpStart === null) jumpStart = now",`    if(seated){standFromFurniture();if(action==='crouch')return}
    if (action === 'crouch') { crouched = !crouched; updateCrouch() }
    else {crouched=false;eyeOffset=0;updateCrouch();if(jumpStart===null)jumpStart=now}`)
    s=change(s,"    stopTutorialCamera()\n    // Translate along the heading",`    stopTutorialCamera()
    if(seated){yaw+=turn;look();return}
    if(Math.hypot(side,forward)>.001||Math.abs(turn)>.001)closeProximityDuringMove()
    // Translate along the heading`)
    s=change(s,"      placeRoomLabels()","      placeRoomLabels()\n      refreshProximity()")
    s=change(s,"    guideSupport(id,face='top'){","    showManualComfort,openHabitatTutorial,\n    guideSupport(id,face='top'){")
    s=change(s,"  installDetailTemplates(templates)","  installDetailTemplates(templates)\n  installToiletLid(templates.get('fixed-5'))")
    s=change(s,"      if(i.curtain&&['bed-curtain','closet-curtain'].includes(i.asset)){o=roomCurtainModel(i)}","      if(i.immersiveDevice)o=deviceProxyModel(i)\n      else if(i.curtain&&['bed-curtain','closet-curtain'].includes(i.asset)){o=roomCurtainModel(i)}")
    s=change(s,"    if(i.asset===SCREEN_ID)refreshDetailScreen(o,i)","    if(i.immersiveDevice&&mode!=='inside')o.visible=false\n    updateDeviceState(o,i,true)\n    if(i.asset===SCREEN_ID)refreshDetailScreen(o,i)")
    s=change(s,"m.userData.screen = i.asset==='living-tv-screen' ?","m.userData.screen = i.asset==='closet-monitor' ? m.name==='mesh_36_1' : i.asset==='living-tv-screen' ?")
    s=change(s,"          m.material.emissive.set(i.powered ? '#6794b5' : '#000000')\n          m.material.emissiveIntensity = i.powered ? 1.2 : 0",`          m.userData.screenOffColor ??= m.material.color.getHex()
          m.material.color.set(i.powered?'#ffffff':m.userData.screenOffColor)
          m.material.emissive.set(i.powered ? '#ffffff' : '#000000')
          m.material.emissiveIntensity = i.powered ? .5 : 0`)
    s=change(s,"    guideSupport(id,face='top'){",`    projectPracticeDelta(id,dx,dz){
      const i=doc?.items.find(o=>o.id===id);if(!i)return null
      cam.updateMatrixWorld(true)
      const a=V(i.x,i.y,i.z).project(cam),b=V(i.x+dx,i.y,i.z+dz).project(cam),r=cv.getBoundingClientRect()
      return [(b.x-a.x)*r.width/2,(a.y-b.y)*r.height/2]
    },
    guideSupport(id,face='top'){`)
    s=change(s,"    let minY=60,maxEnd=h-85","    if(compact&&fitSceneHandles(host,visible,bounds,step))return\n    let minY=60,maxEnd=h-85")
    s=change(s,"      placeAction()\n      placeRoomLabels()","      placeAction()\n      if(!actionButton.hidden)fitSceneAction(host,actionButton)\n      placeRoomLabels()")
   }
   for(const name of ['down(e)','move(e)','up(e)','hoverAt(e)'])s=change(s,'  function '+name+' {','  function '+name+" {\n    if(document.body.classList.contains('cozyWelcome'))return")
  }else if(args.path.endsWith('/opening-tips.js'))s=s.replace("if(typeof document!=='undefined')mountOpeningTips()","")
  else {
   if(args.path.endsWith('/i18n.js'))s=change(s,'const english = {',`const english = {
    '加入选取':'Add to selection','取消选取':'Remove from selection','音樂':'Music','音樂選項':'Music options','背景音樂':'Background music','音量':'Volume','關閉背景音樂':'Turn music off','開啟背景音樂':'Turn music on','點一下播放音樂':'Tap to play music','音樂已關閉':'Music off','播放中':'Playing','等待點擊播放':'Tap to play','準備播放':'Preparing music','音量為零':'Volume is zero','音樂載入失敗':'Music could not load','音樂載入中':'Loading music','音樂暫停':'Music paused','重新播放音樂':'Restart music','iPhone／iPad 音量分段調整，也可使用實體音量鍵。':'iPhone/iPad uses volume steps; device volume buttons also work.','若無聲，請確認裝置媒體音量及音訊輸出。':'If silent, check device media volume and audio output.','觀察倉鼠':'Observe hamsters','倉鼠觀察':'Hamster habitat','返回小窩':'Return home','位小住客':'little residents','拖動旋轉 · 雙指或滾輪縮放':'Drag to orbit · pinch or scroll to zoom','正在靠近小小世界…':'Moving closer…','回到小窩中…':'Returning home…','返回開始頁':'Return to welcome','躺下':'Lie down','坐下':'Sit','空调':'Air conditioner','打开空调':'Turn on AC','关闭空调':'Turn off AC','打开水龙头':'Turn on tap','关闭水龙头':'Turn off tap','排气扇':'Exhaust fan','打开排气扇':'Turn on exhaust fan','关闭排气扇':'Turn off exhaust fan','打开马桶盖':'Open toilet lid','关上马桶盖':'Close toilet lid','厨房水龙头':'Kitchen tap','洗手盆水龙头':'Bathroom tap','WASD 移动 · 鼠标环视 · 右键蹲下':'WASD move · mouse look · right-click crouch',
    ${detail?"'卷轴式投影幕':'Roll-down projector screen','放下投影幕':'Lower screen','收起投影幕':'Retract screen','透明仓鼠笼与小仓鼠':'Hamster habitat','白色层架与蓝色收纳盒':'White shelf and blue boxes','墙边化妆收纳盒':'Cosmetics organiser','梳妆台化妆用品':'Vanity cosmetics','装饰相框':'Decorative frame','四分之一圆花砖纹地垫':'Quarter-circle patterned mat',":''}'使用示範圖':'Use example image','確認放入':'Confirm placement',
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
if(!editorOnly){
const shell=buildPreviewShell('docs',{includeFurniture:false})
const bootShell=detail?{rooms:shell.rooms.map(r=>r.id==='bed'?{...r,bounds:BED_MEASURED.bounds}:r.id==='closet'?{...r,bounds:CLOSET_MEASURED.bounds}:r),sizes:shell.sizes}:shell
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
 if(detail){
  s=change(s,"$('liveProgress').style.setProperty('--actual-progress',percent/100)\n  $('livePercent').textContent=percent+'%'\n  $('liveProgress').setAttribute('aria-valuenow',String(percent))","window.cozyPreparation?.resources(percent)")
  s=change(s,"$('liveStage').textContent=finished?(mainReady?'資源下載完成':'正在準備 3D 模型'):'正在載入模型'","// Combined preparation text is owned by cozyPreparation.")
  s=change(s,'coverState(){return {pose:coverPose,room:coverRoom}}','coverState(){const native=document.querySelector("#stage>canvas:not(#bootModel):not(#coverDissolve)")||canvas,a=Math.max(.25,native.clientWidth/Math.max(1,native.clientHeight));return {pose:openingWidePose(data.rooms,a,angle+(a<.94?-2.27:0)),room:window.cozyOpeningTips?.room()||"living"}}')
  s=change(s," try{\n  gl=canvas.getContext"," return // Core downloads continue; no empty-shell hold.\n try{\n  gl=canvas.getContext")
 }
 return s
}
await build({entryPoints:['src/opening-boot.js'],bundle:true,minify:true,format:'iife',outfile:output+'/boot.js',target:'es2020',plugins:[{name:'cozy-empty-shell',setup(b){
 b.onResolve({filter:/^virtual:opening-shell$/},()=>({path:'shell',namespace:'cozy-shell'}))
 b.onLoad({filter:/.*/,namespace:'cozy-shell'},()=>({contents:'export default '+JSON.stringify(bootShell),loader:'js'}))
 b.onLoad({filter:/[/\\]src[/\\]opening-boot\.js$/},async a=>({contents:continuousBoot(await readFile(a.path,'utf8')),loader:'js'}))
}}]})
await build({entryPoints:['src/cozy-tips.js'],bundle:true,minify:true,format:'iife',outfile:output+'/tips.js',target:'es2020',plugins:[plugin]})
}
await build({entryPoints:['src/app.js'],bundle:true,minify:true,format:'iife',outfile:output+'/editor.js',target:'es2020',legalComments:'inline',plugins:[plugin]})
if(!editorOnly){

if(detail){for(const f of await readdir('src/season-art').catch(()=>[]))if(/\.(svg|webp)$/.test(f))await copyFile('src/season-art/'+f,output+'/'+f);const audio=(await readdir('src/audio')).filter(n=>/^cozy-(?:room-piano-slow-loop|amberlight|echoes-of-home)(?:-\d+)?\.mp3$/.test(n));for(const file of audio)await copyFile('src/audio/'+file,output+'/'+file);const tips=(await readdir(output+'/tips')).map(n=>'tips/'+n);const habitatDir=output+'/habitat-assets',habitatAssets=await readdir(habitatDir,{recursive:true,withFileTypes:true}).catch(()=>[]),habitatPaths=habitatAssets.filter(e=>e.isFile()&&/\.(jpg|webp|gltf|bin|glb)$/.test(e.name)&&(!e.name.endsWith('.jpg')||(e.parentPath||e.path).includes('/fern/'))).map(e=>(e.parentPath||e.path).replace(output+'/','')+'/'+e.name);const assets=['index.html','editor.js','boot.js','tips.js','welcome.css','brand-a2.png','welcome-diorama.webp','welcome-model-wide.webp','welcome-model-tall.webp','catalog.glb','catalog-thumbs.webp',...audio,'../home.json','../home.glb','../walls.glb','../style.css','../icon.svg','../open-mobile.png',...tips,...habitatPaths,...(natural?['hand-source/hand_l.gltf','hand-source/hand_r.gltf']:[])];await writeFile(output+'/sw.js',privateOfflineWorker(version,assets))}
// The original home's approved runtime has distinct filenames so its old
// service-worker cache can never send the previous editor to the new shell.
// Retain the legacy base stylesheet unchanged; the detail release stylesheet
// is an explicit versioned asset in docs/cozy-model-preview.
if(detail){
 const aliases={'editor.js':'editor-detail26-r18-unified.js','boot.js':'boot-detail26-r18-unified.js','tips.js':'tips-detail26-r18-unified.js','welcome.css':'welcome-detail26-r18-unified.css'}
 for(const [a,b] of Object.entries(aliases))await copyFile(output+'/'+a,output+'/'+b)
 await copyFile('docs/style.css',output+'/style-detail26-r18-unified.css')
 let revised=await readFile(output+'/index.html','utf8')
 for(const [a,b] of Object.entries({...aliases,'../style.css':'style-detail26-r18-unified.css'}))revised=revised.replace(a+'?v='+version,b+'?v='+version)
 await writeFile(output+'/index.html',revised)
 let worker=await readFile(output+'/sw.js','utf8')
 for(const [a,b] of Object.entries({...aliases,'../style.css':'style-detail26-r18-unified.css'}))worker=worker.replaceAll('"'+a+'"','"'+b+'"')
 worker=worker.replaceAll("includes('editor.js?v='+VERSION)","includes('editor-detail26-r18-unified.js?v='+VERSION)")
 await writeFile(output+'/sw.js',worker)
}

}
