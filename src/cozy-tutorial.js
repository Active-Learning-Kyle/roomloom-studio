import {previewStorage} from './cozy-storage.js'
import {overlayPosition,hudObstacles} from './cozy-hud-layout.js'
import {isRoomDoor} from './room-doors.js'
import {isLamp,createItem,attach,fits,findSpace,transform} from './layout.js'
import {shiftGroup} from './organize.js'
export const TUTORIAL_KEY='roomloom.tutorial.v1'
export const PRACTICE_ID='tutorial-practice-table'
export const SECOND_ID='living-rug'
export const PLANT_ID='tutorial-practice-plant'
export const practiceTable=()=>createItem('table','living',{id:PRACTICE_ID,name:'練習小圓桌',size:[.66,.66,.32],color:'#e8ddc9',fixtureStyle:'practice-round-table',faces:[{id:'top',label:'桌面',x:0,z:0,w:.70,d:.70,h:1}]})
// The practice table belongs on the woven rug in front of the sofa.
export function placePracticeTable(doc,item=practiceTable()){
 const rug=doc.items.find(i=>i.id===SECOND_ID),room=doc.rooms.find(r=>r.id==='living')
 if(rug&&room){
  const spot=attach({...item},room,rug.x-.28,rug.z+.36,'floor')
  if(!fits(doc,spot))return spot
 }
 return findSpace(doc,item,'living')
}
// Clone the live plan, including all positions, materials and measured rug
// dimensions. Only restore an essential practice target when it is absent.
export function createLessonLayout(current,base){
 const training=structuredClone(current)
 if(!training.rooms.some(r=>r.id==='living')||!training.rooms.some(r=>r.id==='bed'))return null
 for(const id of ['fixed-14','living-bench','living-lamp',SECOND_ID]){
  const existing=training.items.find(i=>i.id===id),original=base.items.find(i=>i.id===id)
  if(existing&&!existing.hidden&&!existing.stored)continue
  if(!original)continue
  const item={...(existing?structuredClone(existing):structuredClone(original)),hidden:false,stored:false}
  let candidate=item
  if(!item.fixed&&fits(training,item,new Set([id])))candidate=findSpace({...training,items:training.items.filter(i=>i.id!==id)},item,item.room)
  if(!candidate)continue
  if(existing)Object.assign(existing,candidate)
  else training.items.push(candidate)
 }
 return training
}
// A real legal group step gives the learner a useful direction rather
// than asking for a drag into the piano, appliance or room boundary.
export function practiceGroupMove(doc){
 const ids=new Set([PRACTICE_ID,SECOND_ID])
 for(const d of [.16,.12,.08,.06,.04]){
  for(const [x,z] of [[-1,0],[0,-1],[0,1],[1,0],[-1,-1],[-1,1],[1,-1],[1,1]]){
   const dx=x*d,dz=z*d
   if(Array.isArray(shiftGroup(doc,ids,dx,dz)))return {dx,dz}
  }
 }
 return null
}
export function ensurePracticeGroupMove(doc){
 if(practiceGroupMove(doc))return null
 const table=doc.items.find(i=>i.id===PRACTICE_ID)
 if(!table)return null
 // Only reposition the disposable practice coffee table, never the rug.
 const candidate=placePracticeTable({...doc,items:doc.items.filter(i=>i.id!==PRACTICE_ID&&i.id!==PLANT_ID)})
 if(!candidate)return null
 const parts=transform(doc,table.id,candidate)
 if(!Array.isArray(parts))return null
 const next={...doc,items:doc.items.map(i=>parts.find(p=>p.id===i.id)||i)}
 return practiceGroupMove(next)?parts:null
}
export const practicePlant=()=>createItem('plant','living',{id:PLANT_ID,name:'練習小綠植',size:[.19,.19,.24],color:'#6c8557'})
export const LESSON_STEPS=['welcome','walk','look','stance','door','cabinet','night','light','day','orbit','select','move','rotate','scale','add','multi','groupMove','delete','undo','redo','save','photo']
export function shouldStartTutorial({force=false}={}){return force}
export const PHOTO_PHASES=['open','image','configure','preview','place']
const photoEvents={open:'opened',image:'image',configure:'configured',preview:'previewed',place:'placed'}
export function advancePhotoPhase(index,event){
 if(event==='closed')return 0
 return photoEvents[PHOTO_PHASES[index]]===event?index+1:index
}
export function editFacts(before,after){
 const old=new Map(before.items.map(i=>[i.id,i])),moved=[],rotated=[],scaled=[],added=[],addedItems=[],doors=[],cabinets=[],lamps=[],deleted=before.items.filter(i=>!after.items.some(o=>o.id===i.id)).map(i=>i.id)
 for(const i of after.items){
  const p=old.get(i.id)
  if(!p){if(!i.stored){added.push(i.id);addedItems.push({id:i.id,type:i.type,parent:i.parent,mount:i.mount,surfaceId:i.surfaceId})}continue}
  if(!i.stored&&Math.hypot(i.x-p.x,i.y-p.y,i.z-p.z)>.019)moved.push(i.id)
  if(!i.stored&&Math.abs((i.angle||0)-(p.angle||0))>2)rotated.push(i.id)
  if(!i.stored&&i.size.some((v,k)=>Math.abs(v-p.size[k])>.012))scaled.push(i.id)
  if(isRoomDoor(i)&&i.open!==p.open)doors.push(i.id)
  if(JSON.stringify(i.doorStates)!==JSON.stringify(p.doorStates))cabinets.push(i.id)
  if(isLamp(i)&&i.on!==p.on)lamps.push(i.id)
 }
 return {moved,rotated,scaled,added,addedItems,doors,cabinets,lamps,deleted,dayChanged:!!before.night!==!!after.night,night:!!after.night,lit:after.items.filter(i=>isLamp(i)&&i.on).map(i=>i.id)}
}
export function acceptedLessonAction(step,event,value){
 if(step==='walk'||step==='look')return event===step&&Number(value)>0
 if(step==='stance')return event==='stance'&&value==='crouch'
 if(step==='groupMove')return event==='edit'&&value.moved.includes(PRACTICE_ID)&&value.moved.includes(SECOND_ID)&&value.moved.includes(PLANT_ID)
 if(step==='delete')return event==='edit'&&value.deleted?.length===1&&value.deleted[0]===PLANT_ID
 if(step==='undo')return event==='undo'&&value?.addedItems?.some(i=>i.id===PLANT_ID&&i.parent===PRACTICE_ID&&i.mount==='top')
 if(step==='redo')return event==='redo'&&value?.deleted?.length===1&&value.deleted[0]===PLANT_ID
 if(step==='orbit')return event==='mode'&&value==='orbit'
 if(step==='select')return event==='selection'&&value.includes(PRACTICE_ID)
 if(step==='multi')return event==='selection'&&value.length===2&&value.includes(PRACTICE_ID)&&value.includes(SECOND_ID)
 if(step==='move')return event==='edit'&&value.moved.includes(PRACTICE_ID)
 if(step==='rotate')return event==='edit'&&value.rotated.includes(PRACTICE_ID)
 if(step==='scale')return event==='edit'&&value.scaled.includes(PRACTICE_ID)
 if(step==='door')return event==='edit'&&value.doors.includes('fixed-14')
 if(step==='cabinet')return event==='edit'&&value.cabinets.includes('living-bench')
 if(step==='night'||step==='day')return event==='edit'&&value.dayChanged&&value.night===(step==='night')
 if(step==='light')return event==='edit'&&value.night&&value.lamps.includes('living-lamp')&&value.lit.includes('living-lamp')
 if(step==='add')return event==='edit'&&value.addedItems?.some(i=>i.id===PLANT_ID&&i.type==='plant'&&i.parent===PRACTICE_ID&&i.mount==='top')
 if(step==='photo')return event==='photo'&&value==='placed'
 if(step==='welcome')return event==='ack'
 return step===event&&step==='save'
}
const copy={
 welcome:{zh:['歡迎來到你的小窩','跟著小手完成幾個操作。這裡是練習空間，所有改動都不會影響你的正式方案。'],en:['Welcome to your little home','Follow the little hand and try each action. This practice never edits your real plan.']},
 walk:{zh:['先走兩步吧！','按住 W / A / S / D 或方向鍵，走一小段。','按住左側移動區，拖動搖桿走一小段。'],en:['Take a few steps','Hold W / A / S / D or an arrow key.','Hold the left movement area and drag the joystick.']},
 look:{zh:['看看四周','按住鼠標左鍵，拖動畫面空白處轉動視角。','在右側空白畫面滑動手指。'],en:['Look around','Hold the left mouse button and drag an empty part of the scene to look around.','Swipe the empty area on the right.']},
 stance:{zh:['蹲下','按鼠標右鍵降低視角，再按一次站起。','點「蹲下」降低視角。'],en:['Crouch','Right-click to lower your view. Right-click again to stand.','Tap Crouch to lower your view.']},
 door:{zh:['開門或關門','單擊小手指向的門，再點出現的開關按鈕。'],en:['Open or close a door','Click the highlighted door, then its open/close action.']},
 cabinet:{zh:['試試櫃門','單擊收納凳的櫃門，再點開關提示。每扇櫃門都有自己的狀態。'],en:['Try a cabinet door','Click the highlighted storage bench, then its door action.']},
 night:{zh:['看看夜晚的小窩','點小手指向的日夜切換按鈕，切換到夜間。'],en:['Try night mode','Tap the highlighted day/night button to switch to night.']},
 light:{zh:['把小窩點亮','單擊亮起提示的白色燈罩（不是燈杆），再點「開燈」，看看夜晚的光線變化。'],en:['Light up your nook','Click the highlighted white lamp shade, then Turn on. See the light at night.']},
 day:{zh:['回到日間','點小手指向的日夜切換按鈕，回到日間模式。'],en:['Back to daylight','Tap the highlighted day/night button to return to daylight.']},

 orbit:{zh:['換個角度','點擊 3D 鳥瞰，從上方看整個房間。','點擊頂部「3D 鳥瞰」，從上方看房間。'],en:['Change your perspective','Click 3D overview.','Tap 3D overview at the top.']},
 select:{zh:['選中小圓桌','快速雙擊小手指向的小圓桌。','快速輕點小圓桌兩次。'],en:['Select the round table','Double-click the highlighted table.','Double-tap the highlighted table.']},
 move:{zh:['給圓桌換個位置','按住已選中的圓桌，拖到旁邊一點空地。'],en:['Move the round table','Drag the selected table a little toward an empty spot.']},
 rotate:{zh:['換個朝向','按住圓形旋轉把手，沿桌面外側拖一小段弧線，越過直角卡點。'],en:['Rotate the table','Hold the rotate handle and drag in an arc around the table, past the right-angle detent.']},
 scale:{zh:['試試大小','拖動斜向箭頭縮放把手，讓圓桌稍微變大或變小。'],en:['Resize the table','Drag the diagonal handle to make the table a bit larger or smaller.']},
 add:{zh:['在圓桌上放植物','打開「添加物品」，跟著小手選小圓桌的桌面，再加入一盆植物。'],en:['Put a plant on the table','Open Add items, then select the round tabletop and add a plant.']},
 addChooseSurface:{zh:['選擇放置面','點「在場景中選擇放置面」，再點小圓桌的桌面。'],en:['Choose a surface','Tap Select surface in scene, then choose the round tabletop.']},
 addSurface:{zh:['點小圓桌的桌面','點小手指向的圓形桌面，讓植物附著在桌上。'],en:['Choose the tabletop','Tap the indicated tabletop to attach the plant.']},
 addPlant:{zh:['加入一盆小綠植','桌面已選定，點小手指向的植物款式。'],en:['Add a little plant','The tabletop is selected. Tap the highlighted plant.']},
 addConfirm:{zh:['把植物放在桌上','點「確認加入」，看看植物如何自然地放到桌上。'],en:['Place it on the table','Tap Confirm to place the plant on the tabletop.']},
 multi:{zh:['圓桌和地毯一起選','跟著小手依次雙擊小圓桌和編織地毯，不必另外選植物。'],en:['Select the table and rug','Double-click the table and woven rug. The plant stays attached.']},
 groupMove:{zh:['一起移動圓桌和地毯','拖動小手指向的圓桌，往有空間的地板移一小段。地毯和桌上植物會一起移動。'],en:['Move the table and rug together','Drag the highlighted table a little toward the open floor. The rug and plant follow.']},
 selectionEdit:{zh:['點選編輯或選取','物品已被點中。現在點小手指向的按鈕完成選取。'],en:['Edit or select','The item is highlighted. Tap the indicated button to complete the selection.']},
 practiceReselect:{zh:['重新選中小圓桌','雙擊小手指向的物品以調整選擇，直到只選中小圓桌。'],en:['Select the table again','Double-click the highlighted item until only the table is selected.']},
 groupReselect:{zh:['重新選中圓桌和地毯','雙擊小手指向的物品以恢復多選，再一起拖動。'],en:['Select the table and rug again','Double-click the highlighted item to restore the group.']},
 delete:{zh:['刪除桌上的植物','雙擊小手指向的桌上小綠植，選中它。'],en:['Delete the tabletop plant','Double-click the highlighted plant on the round table.']},
 deleteClear:{zh:['只選中桌上的植物','雙擊小手指向的物品取消其他選擇，再選植物。'],en:['Select only the plant','Double-click the other selected item, then select the plant.']},
 deleteDetails:{zh:['打開物品屬性','已選中植物。點小手指向的「屬性」。'],en:['Open plant properties','The plant is selected. Tap Properties.']},
 deleteButton:{zh:['刪除練習植物','點「刪除物品」，只移除植物，保留圓桌和地毯。'],en:['Delete the practice plant','Tap Delete item. The table and rug stay in place.']},
 undo:{zh:['不滿意？撤銷就好','點擊撤銷（或 Ctrl+Z），把剛才刪除的植物放回桌上。','點擊撤銷，讓剛才刪除的植物回到桌上。'],en:['Undo an edit','Click Undo or press Ctrl+Z to restore the plant.','Tap Undo to restore the plant on the table.']},
 redo:{zh:['想改回來？','點擊重做（或 Ctrl+Y），再次刪除剛才復原的植物。','點擊重做，再次刪除植物。'],en:['Redo the edit','Click Redo or press Ctrl+Y to delete the plant again.','Tap Redo to delete the plant again.']},
 save:{zh:['記得保存','點擊保存這次練習，接着試試照片添加。'],en:['Save your work','Save the practice edits, then try adding from a photo.']}
}
const photoCopy={
 open:{zh:['拍照也能添加物品','打開「添加物品」，再選「從照片添加物品」，試試把一件新物品放進小窩。'],en:['Add from a photo','Open Add items, then Take or upload photos.']},
 image:{zh:['選擇物品照片','拍照或上傳正面、右側、背面和頂面。練習可用示範圖，相機非必須。'],en:['Choose an object picture','Upload front, right, back and top views, or use the practice example. Camera permission is optional.']},
 configure:{zh:['調整外形與尺寸','修改類型、長寬高，或裁切照片。至少試一次調整。'],en:['Adjust shape and dimensions','Change the category or dimensions, or crop the image. Try one real adjustment.']},
 preview:{zh:['看看近似 3D 模型','拖動模型查看側面。單張照片只提供近似外形，不是精準掃描。'],en:['Inspect the approximate 3D model','Drag the preview to inspect all sides. The silhouette reconstruction is approximate, not an exact scan.']},
 place:{zh:['將模型放進小窩','點「放進房間」，確認加入。取消可以回去調整。'],en:['Place it in your room','Choose Place in room, then confirm. Cancel to make more adjustments.']}
}
const gestures={delete:'double',walk:'drag',look:'drag',select:'double',multi:'double',move:'drag',groupMove:'drag',rotate:'drag',scale:'drag'}
const handSvg='<svg viewBox="0 0 70 76" aria-hidden="true"><path d="M24 43V12c0-9 12-9 12 0v24-9c0-8 10-8 10 0v11-7c0-7 10-7 10 0v13-7c0-7 9-6 9 1v17c0 13-7 18-13 20H32L11 50c-6-7 1-15 8-9l5 4Z" fill="#fffdf6" stroke="#825d45" stroke-width="2.5" stroke-linejoin="round"/><path d="M30 16V8M15 10l-6-5M45 9l6-5" stroke="#d09d76" stroke-width="2.7" stroke-linecap="round"/></svg>'
export function tutorialInputIcon(step,mobile,confirming=false){return !mobile&&!confirming&&step==='look'?'mouse-left':!mobile&&!confirming&&step==='stance'?'mouse-right':'hand'}
const mouseSvg=side=>'<svg viewBox="0 0 70 76" aria-hidden="true"><rect x="12" y="5" width="46" height="64" rx="22" fill="#fffdf6" stroke="#825d45" stroke-width="2.6"/><path d="M12.5 27V26A22 22 0 0 1 34 5.5V30H13Z" fill="'+(side==='left'?'#c89769':'#fffdf6')+'"/><path d="M35.5 5.5A22 22 0 0 1 57.5 26V30H35.5Z" fill="'+(side==='right'?'#c89769':'#fffdf6')+'"/><path d="M35 5V30M12 30H58" fill="none" stroke="#825d45" stroke-width="2.2"/><rect x="31.6" y="13" width="6.8" height="13" rx="3.4" fill="#fff9ed" stroke="#825d45" stroke-width="1.6"/><path d="'+(side==='left'?'M8 7L3 2M5 18H0':'M62 7l5-5M65 18h5')+'" stroke="#d09d76" stroke-width="2.7" stroke-linecap="round" fill="none"/></svg>'
export function createTutorial({mobile,language,target,onStep,onFinish,groupReady=()=>true,region=()=>null,hintState=()=>'',groupDirection=()=>null}){
 const root=document.createElement('div');root.id='tutorialGuide';root.className='cozy-guided';root.hidden=true
 root.innerHTML='<div class="tutorialSpotlight" hidden aria-hidden="true"></div><div class="tutorialRing" hidden></div><div class="tutorialHand" aria-hidden="true" hidden>'+handSvg+'<span></span></div><section class="tutorialCard" role="region" aria-label="新手教學"><div class="tutorialHead"><span class="tutorialBadge">✦</span><span id="tutorialProgress"></span><button id="tutorialSkip" type="button">跳過</button></div><div class="tutorialDots"></div><div class="tutorialMessage" aria-live="polite"><h2></h2><p></p></div><div id="tutorialKeys" hidden aria-hidden="true"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><span>↑ ↓ ← →</span></div><footer class="tutorialNav"><button id="tutorialPrev" type="button">上一步</button><button id="tutorialNext" type="button">下一步</button></footer><button id="tutorialDone" type="button" hidden>開始布置</button></section>'
 document.body.append(root)
 const $=s=>root.querySelector(s),card=$('.tutorialCard'),spotlight=$('.tutorialSpotlight'),ring=$('.tutorialRing'),hand=$('.tutorialHand'),keys=$('#tutorialKeys'),skip=$('#tutorialSkip'),prev=$('#tutorialPrev'),next=$('#tutorialNext'),done=$('#tutorialDone')
 const dots=$('.tutorialDots');for(const _ of LESSON_STEPS)dots.append(document.createElement('i'))
 let index=-1,amount=0,success=false,completed=false,frame=0,lastLang='',lastMobile='',lastGroupReady=true,lastHint='',transitioning=false,photoIndex=0,pendingPhotoIndex=null
 const lang=()=>language()==='en'?'en':'zh',words=(zh,en)=>lang()==='zh'?zh:en,step=()=>LESSON_STEPS[index]
 function show(){
  spotlight.hidden=ring.hidden=hand.hidden=true;delete root.dataset.targetX;delete root.dataset.targetY
  lastLang=lang();lastMobile=mobile();lastGroupReady=groupReady();lastHint=hintState(step())
  const welcome=step()==='welcome',photo=step()==='photo',gesture=photo&&PHOTO_PHASES[photoIndex]==='preview'?'drag':step()==='walk'&&!mobile()?'hold':step()==='stance'&&!mobile()?'right':lastHint==='selectionEdit'?'tap':lastHint==='practiceReselect'?'double':step()==='delete'&&lastHint&&lastHint!=='delete'?(lastHint==='deleteClear'?'double':'tap'):step()==='groupMove'&&!lastGroupReady?'double':gestures[step()]||'tap'
  root.dataset.step=completed?'complete':step()||'';root.dataset.gesture=completed||success||welcome?'tap':gesture;root.dataset.success=String(success);if(photo&&!completed)root.dataset.photoPhase=PHOTO_PHASES[Math.min(photoIndex,4)];else delete root.dataset.photoPhase
  $('#tutorialProgress').textContent=completed?words('練習完成','Practice complete'):words('新手教學 ','Lesson ')+Math.max(1,index+1)+' / '+LESSON_STEPS.length+(photo?' · '+Math.min(photoIndex+1,5)+'/5':'')
  skip.textContent=words('跳過教學','Skip');skip.hidden=completed
  prev.textContent=words('‹ 上一步','‹ Back');prev.disabled=index<=0;prev.hidden=completed
  next.textContent=welcome?words('開始教學','Start lesson'):success?words('完成動作 · 繼續 ›','Done · Continue ›'):words('完成動作後繼續','Try the action')
  next.disabled=!welcome&&!success;next.hidden=completed
  done.textContent=words('開始布置','Start arranging');done.hidden=!completed
  keys.hidden=completed||success||step()!=='walk'||mobile()
  card.classList.toggle('tutorialSuccess',success||completed);card.classList.toggle('welcomeCard',welcome||completed)
  let h,p
  if(completed){h=words('你已經會布置小窩啦！','You’re ready to arrange!');p=words('練習已完成，正式方案不受影響。想再練習，可以在設定中重新播放。','Practice complete. Your real plan stays unchanged. Replay the lesson anytime in Settings.')}
  else if(success){h=words('動作完成！','Action complete!');p=words('可以看看剛才的效果，準備好後點「繼續」。','Take a moment to see the result. Tap Continue when you’re ready.')}
  else{const c=(photo?photoCopy[PHOTO_PHASES[Math.min(photoIndex,4)]]:copy[step()==='groupMove'&&!lastGroupReady?'groupReselect':lastHint&&copy[lastHint]?lastHint:step()])[lang()];h=c[0];p=mobile()?(c[2]||c[1]):c[1]}
  $('.tutorialMessage h2').textContent=h;$('.tutorialMessage p').textContent=p
  for(let k=0;k<dots.children.length;k++)dots.children[k].className=completed||k<index||k===index&&success?'done':k===index?'current':''
  const inputIcon=tutorialInputIcon(step(),mobile(),completed||success||welcome)
  if(hand.dataset.inputIcon!==inputIcon){
   hand.dataset.inputIcon=inputIcon
   hand.querySelector('svg').outerHTML=inputIcon==='hand'?handSvg:mouseSvg(inputIcon==='mouse-left'?'left':'right')
  }
  hand.querySelector('span').textContent=inputIcon==='mouse-left'?words('按住左鍵拖動','Hold left button & drag'):inputIcon==='mouse-right'?words('按右鍵','Right-click'):completed||success||welcome?words('點這裡繼續','Continue here'):gesture==='right'?words('按右鍵','Right-click'):gesture==='hold'?words('按住','Hold'):gesture==='double'?words('連點兩次','Double tap'):gesture==='drag'?words('拖動','Drag'):words('點這裡','Tap here')
 }
 function position(){
  if(index<0)return
  if(lastLang!==lang()||lastMobile!==mobile()||lastGroupReady!==groupReady()||lastHint!==hintState(step()))show()
  const dialog=document.querySelector('#dialog[open]'),host=dialog||document.body
  if(root.parentElement!==host)host.append(root)
  root.classList.toggle('inDialog',!!dialog)
  const W=innerWidth,H=innerHeight,m=12,w=card.offsetWidth,h=card.offsetHeight
  const confirming=completed||success||step()==='welcome'
  let a=!confirming&&!(step()==='walk'&&!mobile())?target(step(),PHOTO_PHASES[photoIndex]):null
  const clamp=(v,max)=>Math.max(m,Math.min(Math.max(m,max-m),v))
  // Prefer the nearest available space next to the exact hit point.
  // The card can never cover the ring or the real button being taught.
  const gap=22,cx=a?(a.left+a.right)/2:W/2,cy=a?(a.top+a.bottom)/2:H/2
  const nearby=a?[
   [cx-w/2,a.top-h-gap],[a.right+gap,cy-h/2],[a.left-w-gap,cy-h/2],[cx-w/2,a.bottom+gap+65]
  ]:[]
  const fallback=dialog?[
   [(W-w)/2,dialog.getBoundingClientRect().top-h-10],[(W-w)/2,dialog.getBoundingClientRect().bottom+10],
   [W-w-m,10],[m,10],[W-w-m,H-h-m],[m,H-h-m]
  ]:[[(W-w)/2,Math.max(12,document.querySelector('#walkNav')?.getBoundingClientRect().bottom+8||12)],[W-w-m,70],[m,70],[W-w-m,H-h-m],[m,H-h-m]]
  const options=[...nearby,...fallback].map(([x,y])=>({x:clamp(x,W-w),y:clamp(y,H-h)}))
  const overlap=(p,r)=>p.x<r.right+15&&p.x+w>r.left-15&&p.y<r.bottom+15&&p.y+h>r.top-15
  const distance=p=>Math.hypot(p.x+w/2-cx,p.y+h/2-cy)
  const showPlacementResult=success&&step()==='add'&&!dialog
  const expanded=!confirming||showPlacementResult?region(step()):null
  const avoidCost=p=>expanded&&overlap(p,expanded)?Math.min(
   Math.max(0,Math.min(p.x+w,expanded.right)-Math.max(p.x,expanded.left))*
   Math.max(0,Math.min(p.y+h,expanded.bottom)-Math.max(p.y,expanded.top))/Math.max(1,w*h),1)*1300:0
  const clear=options.filter(p=>!a||!overlap(p,a)).sort((p,q)=>distance(p)+avoidCost(p)-distance(q)-avoidCost(q))
  // A small shade can be entirely covered by the card even if its area
  // is only a small fraction of the card. Prefer a genuinely clear side.
  const unoccluded=expanded?clear.filter(p=>!overlap(p,expanded)):clear
  const best=unoccluded[0]||clear[0]||options[0]
  let spot=step()==='welcome'||completed?{x:clamp((W-w)/2,W-w),y:clamp((H-h)/2,H-h)}:success&&!showPlacementResult?{x:clamp(parseFloat(card.style.left)||m,W-w),y:clamp(parseFloat(card.style.top)||m,H-h)}:best
  if(!dialog){
   const hard=hudObstacles({desktop:!mobile()})
   if(a){
    hard.unshift(a)
    // Reserve the animated finger and its caption as well as the hit area.
    // The pointer is visually attached to the target, not to the card.
    if(!confirming){
     const above=cy>H-90,mouse=hand.dataset.inputIcon!=='hand'
     hard.unshift({left:cx-35,right:cx+(mouse?100:53),top:above?cy-92:cy-10,bottom:above?cy+10:cy+90})
    }
   }
   const bounds={left:12,top:12,right:W-12,bottom:H-12}
   const suggested=overlayPosition(bounds,{width:w,height:h},{x:cx,y:cy},hard,expanded?[expanded]:[],8)
   // Keep completion cards stable while avoiding the actual controls.
   const prior={left:spot.x,top:spot.y,right:spot.x+w,bottom:spot.y+h}
   const blocked=hard.some(r=>prior.left<r.right+8&&prior.right>r.left-8&&prior.top<r.bottom+8&&prior.bottom>r.top-8)
   if(!confirming||blocked||showPlacementResult)spot=suggested
  }
  card.style.left=spot.x+'px';card.style.top=spot.y+'px'
  if(step()==='walk'&&!mobile()&&!completed&&!success)a=keys.querySelector('kbd')?.getBoundingClientRect()
  if(confirming)a=(completed?done:next).getBoundingClientRect()
  if(!a){spotlight.hidden=ring.hidden=hand.hidden=true;delete root.dataset.targetX;delete root.dataset.targetY}
  else{
   const x=(a.left+a.right)/2,y=(a.top+a.bottom)/2
   spotlight.hidden=ring.hidden=hand.hidden=false
   // Spotlight is informational only. Include the real furniture footprint for
   // group/movement steps so users can see the effect of their own drag.
   const wide=root.dataset.gesture==='drag'&&['look','walk'].includes(step())?55:8
   const bright={left:Math.max(0,Math.min(a.left,expanded?.left??a.left)-wide),top:Math.max(0,Math.min(a.top,expanded?.top??a.top)-wide),right:Math.min(W,Math.max(a.right,expanded?.right??a.right)+wide),bottom:Math.min(H,Math.max(a.bottom,expanded?.bottom??a.bottom)+wide)}
   spotlight.style.cssText='left:'+bright.left+'px;top:'+bright.top+'px;width:'+Math.max(1,bright.right-bright.left)+'px;height:'+Math.max(1,bright.bottom-bright.top)+'px'
   // Keyboard movement should leave the scene visible while it is being driven.
   if(confirming||step()==='walk'&&!mobile())spotlight.hidden=true
   ring.style.cssText='left:'+(a.left-5)+'px;top:'+(a.top-5)+'px;width:'+(a.right-a.left+10)+'px;height:'+(a.bottom-a.top+10)+'px'
   const icon=hand.querySelector('svg'),iw=icon.clientWidth||56,ih=icon.clientHeight||61
   // The SVG's extended fingertip is at (30, 5) in its 70×76 viewBox.
   // Keep it directly on the ring centre, including buttons near screen edges.
   const mouse=hand.dataset.inputIcon!=='hand',above=!mouse&&(y>H-90||confirming)
   hand.classList.toggle('fromAbove',above)
   const anchorX=mouse?(hand.dataset.inputIcon==='mouse-left'?24/70:46/70):above?1-30/70:30/70
   const anchorY=mouse?17/76:above?1-5/76:5/76
   hand.style.left=(x-iw*anchorX)+'px';hand.style.top=(y-ih*anchorY)+'px'
   hand.classList.toggle('gestureDrag',!confirming&&root.dataset.gesture==='drag')
   if(step()==='groupMove'&&!confirming&&lastGroupReady){
    const d=groupDirection()
    if(d){
     const horizontal=Math.abs(d[0])>=Math.abs(d[1])*.5,vertical=Math.abs(d[1])>=Math.abs(d[0])*.5
     const text=(horizontal?(d[0]<0?'左':'右'):'')+(vertical?(d[1]<0?'上':'下'):'')
     hand.querySelector('span').textContent=words('向'+text+'拖動','Drag '+(vertical?(d[1]<0?'up':'down'):'')+(horizontal?' '+(d[0]<0?'left':'right'):''))
    }
   }
   root.dataset.targetX=String(Math.round(x));root.dataset.targetY=String(Math.round(y))
  }
  frame=requestAnimationFrame(position)
 }
 function go(to){
  amount=0;success=false;photoIndex=0;pendingPhotoIndex=null;index=Math.max(0,Math.min(LESSON_STEPS.length,to))
  // Never leave the prior step's hotspot visible or actionable while
  // the camera or a real dialog is changing on a slower phone.
  spotlight.hidden=ring.hidden=hand.hidden=true;delete root.dataset.targetX;delete root.dataset.targetY
  if(index>=LESSON_STEPS.length){completed=true;show();return}
  completed=false;transitioning=true;try{onStep(step())}finally{transitioning=false}show()
 }
 function event(type,value){
  if(index<0||completed||transitioning)return false
  if(step()==='photo'&&type==='photo'&&value==='closed'){photoIndex=0;pendingPhotoIndex=null;success=false;show();return true}
  if(success)return false
  if(step()==='photo'){
   if(type!=='photo')return false
   const nextPhase=advancePhotoPhase(photoIndex,value)
   if(nextPhase===photoIndex)return false
   pendingPhotoIndex=nextPhase
  }else if(!acceptedLessonAction(step(),type,value))return false
  if(step()==='walk'||step()==='look'){amount+=Number(value);if(amount<(step()==='walk'?.22:.12))return false}
  success=true;show();return true
 }
 function end(skipped){
  if(index<0)return
  cancelAnimationFrame(frame);index=-1;completed=false;root.hidden=true;document.body.append(root);document.body.classList.remove('tutorialActive')
  try{previewStorage.setItem(TUTORIAL_KEY,'done')}catch{};onFinish(skipped)
 }
 skip.onclick=()=>end(true);done.onclick=()=>end(false);prev.onclick=()=>go(index-1);next.onclick=()=>{
  if(step()!=='welcome'&&!success)return
  if(step()==='photo'&&pendingPhotoIndex!==null&&pendingPhotoIndex<PHOTO_PHASES.length){
   photoIndex=pendingPhotoIndex;pendingPhotoIndex=null;success=false;show()
   document.querySelector('#cozyPhotoBuilder')?.dispatchEvent(new Event('cozyLessonPhase'))
   return
  }
  go(index+1)
 }
 return {start(){if(index>=0)return;try{previewStorage.setItem(TUTORIAL_KEY,'pending')}catch{};root.hidden=false;document.body.classList.add('tutorialActive');go(0);position()},event,active:()=>index>=0,current:()=>step(),photoPhase:()=>PHOTO_PHASES[photoIndex],end}
}
