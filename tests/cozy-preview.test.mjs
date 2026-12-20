import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {LESSON_STEPS,PRACTICE_ID,SECOND_ID,PLANT_ID,acceptedLessonAction,editFacts,shouldStartTutorial,PHOTO_PHASES,advancePhotoPhase} from '../src/cozy-tutorial.js'
import {previewStorage,PREVIEW_TUTORIAL_KEY,PREVIEW_PLAN_PREFIX,returningUser} from '../src/cozy-storage.js'

test('the independent lesson requires each actual skill rather than a generic Next action',()=>{
 assert.equal(LESSON_STEPS.length,22)
 const items=[
  {id:PRACTICE_ID,x:1,y:0,z:1,size:[.35,.35,.45],angle:0},
  {id:SECOND_ID,x:2,y:0,z:1,size:[.27,.27,.34],angle:0},
  {id:'living-lamp',type:'floorLamp',size:[.2,.2,1.2],x:0,y:0,z:0,on:false}
 ]
 const before={items},after=structuredClone(before)
 after.items[0].x+=.12;after.items[0].angle=45;after.items[0].size[0]+=.05;after.items[2].on=true;after.night=true
 after.items.push({id:PLANT_ID,type:'plant',parent:PRACTICE_ID,mount:'top',surfaceId:'top',size:[.2,.2,.2],x:2,y:.43,z:2})
 const facts=editFacts(before,after)
 assert.deepEqual(facts.moved,[PRACTICE_ID]);assert.deepEqual(facts.rotated,[PRACTICE_ID]);assert.deepEqual(facts.scaled,[PRACTICE_ID]);assert.deepEqual(facts.lamps,['living-lamp'])
 for(const step of LESSON_STEPS.slice(1))assert.equal(acceptedLessonAction(step,'ack',true),false,step)
 for(const step of ['move','rotate','scale','light','add'])assert.equal(acceptedLessonAction(step,'edit',facts),true,step)
 assert.equal(acceptedLessonAction('door','edit',facts),false)
 assert.equal(acceptedLessonAction('cabinet','edit',facts),false)
 assert.equal(acceptedLessonAction('select','selection',[PRACTICE_ID]),true)
 assert.equal(acceptedLessonAction('multi','selection',[PRACTICE_ID]),false)
 assert.equal(acceptedLessonAction('multi','selection',[PRACTICE_ID,SECOND_ID]),true)
 assert.equal(acceptedLessonAction('redo','undo',true),false)
})
test('real official storage is never updated by preview editing; preview plans and completion persist in a separate namespace',()=>{
 const native=new Map([['roomloom.v1.active','real'],['roomloom.v1.real','actual-layout'],['roomloom.tutorial.v1','done']])
 globalThis.window={localStorage:{getItem:k=>native.get(k)??null,setItem:(k,v)=>native.set(k,v),removeItem:k=>native.delete(k)}}
 try{
  assert.equal(returningUser(),false)
  assert.equal(previewStorage.getItem('roomloom.v1.real'),null)
  previewStorage.setItem('roomloom.v1.active','preview');previewStorage.setItem('roomloom.v1.preview','practice-only')
  previewStorage.setItem('roomloom.tutorial.v1','done')
  assert.equal(native.get('roomloom.v1.active'),'real')
  assert.equal(native.get('roomloom.v1.real'),'actual-layout')
  assert.equal(native.get(PREVIEW_TUTORIAL_KEY),'done')
  assert.equal(previewStorage.getItem('roomloom.v1.preview'),'practice-only')
  assert.equal(native.get(PREVIEW_PLAN_PREFIX+'roomloom.v1.preview'),'practice-only')
  assert.equal(returningUser(),true)
  assert.equal(shouldStartTutorial({complete:'done',hasPlan:true}),false)
  assert.equal(shouldStartTutorial({force:true,complete:'done',hasPlan:true}),true)
  assert.equal(shouldStartTutorial({complete:'',hasPlan:false}),false)
 }finally{previewStorage.clear();delete globalThis.window}
})
test('welcome uses the real model, an isolated editor and compact operation tips with disabled readiness buttons',()=>{
 const html=readFileSync(new URL('../docs/cozy-preview/index.html',import.meta.url),'utf8'),markup=readFileSync(new URL('../src/cozy-welcome-markup.html',import.meta.url),'utf8')
 assert.match(html,/data-opening-mode="B"/);assert.match(html,/editor\.js\?v=18/);assert.doesNotMatch(html,/studio\.js\?v=/);assert.doesNotMatch(html,/rel="manifest"/)
 assert.match(markup,/id="enterHome"[^>]*disabled/);assert.match(markup,/id="cozyTutorialEntry"[^>]*disabled/);assert.doesNotMatch(markup,/id="directHome"/)
 assert.ok(markup.indexOf('id="enterHome"')<markup.indexOf('id="cozyTutorialEntry"')&&markup.indexOf('id="cozyTutorialEntry"')<markup.indexOf('id="loadingTips"'))
 assert.equal(new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1])).size,[...html.matchAll(/\sid="([^"]+)"/g)].length)
 for(const n of ['interact','group','precision','save','lighting','views','walk-mobile'])assert.ok(readFileSync(new URL('../docs/cozy-preview/tips/'+n+'.webp',import.meta.url)).length<20_000)
})

test('photo lesson requires the real opened, decoded, adjusted, rotated and placed actions in order',()=>{
 assert.deepEqual(PHOTO_PHASES,['open','image','configure','preview','place'])
 let phase=0
 assert.equal(advancePhotoPhase(phase,'placed'),0)
 for(const [k,event] of ['opened','image','configured','previewed','placed'].entries()){
  assert.equal(advancePhotoPhase(k,'review'),k)
  phase=advancePhotoPhase(phase,event);assert.equal(phase,k+1)
 }
 assert.equal(advancePhotoPhase(3,'closed'),0)
 const photo=readFileSync(new URL('../src/cozy-photo-dialog.js',import.meta.url),'utf8')
 assert.match(photo,/readPicture\(chosen,560\)/)
 assert.match(photo,/camera.setAttribute\('capture','environment'\)/)
 assert.match(photo,/model\(draft\)/)
 assert.match(photo,/if\(didPlace\)\{placed=true;notify\('placed'\)\}/)
 assert.match(photo,/lessonPhase\(\)!=='place'/)
})

test('the preview guide recovers from accidentally deselecting a practice table and repositions photo instructions on rotation',()=>{
 const source=readFileSync(new URL('../tools/build-cozy-preview.mjs',import.meta.url),'utf8')
 assert.ok(source.includes('selectionIds().has(PRACTICE_ID)?SECOND_ID:PRACTICE_ID'))
 assert.ok(source.includes('viewport!==lastPhotoViewport'))
})

test('refined public welcome keeps the two entry routes, versioned assets and isolated responsive styling',()=>{
 const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
 const html=read('docs/cozy-model-preview/index.html'),old=read('docs/cozy-preview/index.html')
 const css=read('src/cozy-detail-progress.css'),tip=read('src/cozy-tips.js')
 const cover=html.slice(html.indexOf('id="cozyWelcome"'),html.indexOf('id="cozyFilm"'))
 assert.match(html,/data-welcome-layout="refined"/)
 assert.doesNotMatch(old,/data-welcome-layout="refined"/)
 assert.doesNotMatch(cover,/WELCOME HOME|小窩小貼士/)
 assert.match(cover,/aria-label="操作提示"/)
 assert.match(cover,/class="cover-orbit-icon"/)
 assert.match(cover,/id="enterHome"[^>]*disabled/)
 assert.match(cover,/id="cozyTutorialEntry"[^>]*disabled/)
 assert.match(tip,/滑動旋轉・雙指縮放/)
 assert.match(tip,/拖曳旋轉・滾輪縮放/)
 assert.match(css,/\.cozy-tips\{\s*top:var\(--safe-top\);bottom:auto/)
 assert.match(css,/@media\(orientation:portrait\)/)
 assert.match(css,/@media\(orientation:landscape\) and \(max-height:530px\)/)
 const liveCss=read('docs/cozy-model-preview/welcome-detail26-r38.css')
 assert.ok(liveCss.includes(css))
 for(const rule of ['#careBirthHint','.careThemeGrid','#hamsterObservation','#tutorialNext'])assert.ok(liveCss.includes(rule),rule)
 const versions=['welcome-detail26-r38.css','tips-detail26-r26.js','boot-detail26-r18-unified.js','editor-detail26-r38.js'].map(name=>html.match(new RegExp(name.replace('.','\\.')+'\\?v=([^"]+)'))?.[1])
 assert.ok(versions[0]&&versions.every(v=>v===versions[0]))
})

test('seasonal startup keeps one real measured progress and no static house cover',()=>{
 const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
 const html=read('docs/cozy-model-preview/index.html'),css=read('docs/cozy-model-preview/welcome-detail26-r26.css'),adapter=read('tools/cozy-showcase-adapter.mjs')
 const start=html.indexOf('id="entryScreen"'),paper=html.indexOf('id="cozySeasonStory"'),heading=html.indexOf('id="cozyStartHeading"'),progress=html.indexOf('id="liveProgress"')
 assert.ok(paper>=0&&paper<start&&start<heading&&heading<progress)
 assert.doesNotMatch(html,/id="cozyPendingHero"|class="cozyLaunchArt"/)
 assert.match(html,/id="cozyStartHeading">準備回家/)
 assert.equal([...html.matchAll(/id="liveProgress"/g)].length,1)
 for(const season of ['spring','summer','autumn','winter']){
  for(const orientation of ['portrait','wide']){
   const asset='season-'+season+'-paper-'+orientation+'.webp'
   assert.ok(html.includes(asset))
   assert.ok(readFileSync(new URL('../docs/cozy-model-preview/'+asset,import.meta.url)).length<100_000)
  }
 }
 assert.match(css,/cozySeasonStory\{position:absolute;inset:0;display:block!important/)
 assert.match(css,/transition:opacity 1\.8s ease-in-out/)
 assert.match(css,/download-track i\.season-fill\{[^}]*overflow:hidden!important/)
 assert.match(adapter,/scene\.background=null;renderer\.setClearColor\(0,0\);ground\.material=seasonalShadow/)
 assert.match(adapter,/ground\.material=savedGroundMaterial;seasonalShadow\.dispose\(\);scene\.background=savedBackground/)
 assert.match(css,/@keyframes cozyNativeReveal\{from\{opacity:0\}to\{opacity:1\}\}/)
})

test('night, lamp and return to daylight require changes to the actual guided controls',()=>{
 const lamp={id:'living-lamp',type:'floorLamp',size:[.3,.3,1.4],x:1,y:0,z:1,on:false}
 const other={...lamp,id:'bed-lamp'}
 const day={night:false,items:[lamp,other]},night={...day,night:true}
 const lit={...night,items:[{...lamp,on:true},other]}
 assert.deepEqual(LESSON_STEPS.slice(6,9),['night','light','day'])
 assert.equal(acceptedLessonAction('night','edit',editFacts(day,night)),true)
 assert.equal(acceptedLessonAction('night','edit',editFacts(day,day)),false)
 assert.equal(acceptedLessonAction('light','edit',editFacts(night,lit)),true)
 assert.equal(acceptedLessonAction('light','edit',editFacts(night,{...night,items:[lamp,{...other,on:true}]})),false)
 assert.equal(acceptedLessonAction('light','edit',editFacts(day,{...day,items:[{...lamp,on:true},other]})),false)
 assert.equal(acceptedLessonAction('day','edit',editFacts(lit,day)),true)
})
test('tutorial completion has no timed transition and photo substeps wait for Continue',()=>{
 const guide=readFileSync(new URL('../src/cozy-tutorial.js',import.meta.url),'utf8')
 assert.doesNotMatch(guide,/setTimeout\(\(\)=>go\(index\+1\)/)
 assert.match(guide,/success=true;show\(\);return true/)
 assert.match(guide,/if\(confirming\)a=\(completed\?done:next\).getBoundingClientRect\(\)/)
 assert.match(guide,/pendingPhotoIndex=nextPhase/)
 assert.match(guide,/photoIndex=pendingPhotoIndex;pendingPhotoIndex=null;success=false;show\(\)/)
})
