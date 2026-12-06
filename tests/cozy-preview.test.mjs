import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {LESSON_STEPS,PRACTICE_ID,SECOND_ID,acceptedLessonAction,editFacts,shouldStartTutorial,PHOTO_PHASES,advancePhotoPhase} from '../src/cozy-tutorial.js'
import {previewStorage,PREVIEW_TUTORIAL_KEY,PREVIEW_PLAN_PREFIX,returningUser} from '../src/cozy-storage.js'

test('the independent lesson requires each actual skill rather than a generic Next action',()=>{
 assert.equal(LESSON_STEPS.length,17)
 const items=[
  {id:PRACTICE_ID,x:1,y:0,z:1,size:[.35,.35,.45],angle:0},
  {id:SECOND_ID,x:2,y:0,z:1,size:[.27,.27,.34],angle:0},
  {id:'light',type:'floorLamp',size:[.2,.2,1.2],x:0,y:0,z:0,on:false}
 ]
 const before={items},after=structuredClone(before)
 after.items[0].x+=.12;after.items[0].angle=45;after.items[0].size[0]+=.05;after.items[2].on=true
 after.items.push({id:'plant',type:'plant',size:[.2,.2,.2],x:2,y:0,z:2})
 const facts=editFacts(before,after)
 assert.deepEqual(facts.moved,[PRACTICE_ID]);assert.deepEqual(facts.rotated,[PRACTICE_ID]);assert.deepEqual(facts.scaled,[PRACTICE_ID]);assert.deepEqual(facts.lamps,['light'])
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

test('the preview guide recovers from accidentally deselecting a practice chair and repositions photo instructions on rotation',()=>{
 const source=readFileSync(new URL('../tools/build-cozy-preview.mjs',import.meta.url),'utf8')
 assert.ok(source.includes('guidePoint(selectionIds().has(PRACTICE_ID)?SECOND_ID:PRACTICE_ID)'))
 assert.ok(source.includes('viewport!==lastPhotoViewport'))
})
