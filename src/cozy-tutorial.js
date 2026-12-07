import {previewStorage} from './cozy-storage.js'
import {isRoomDoor} from './room-doors.js'
import {isLamp} from './layout.js'
export const TUTORIAL_KEY='roomloom.tutorial.v1'
export const PRACTICE_ID='tutorial-practice-seat'
export const SECOND_ID='tutorial-practice-seat-2'
export const LESSON_STEPS=['welcome','walk','look','stance','door','cabinet','light','orbit','select','move','rotate','scale','multi','groupMove','delete','undo','redo','add','save','photo']
export function shouldStartTutorial({force=false}={}){return force}
export const PHOTO_PHASES=['open','image','configure','preview','place']
const photoEvents={open:'opened',image:'image',configure:'configured',preview:'previewed',place:'placed'}
export function advancePhotoPhase(index,event){
 if(event==='closed')return 0
 return photoEvents[PHOTO_PHASES[index]]===event?index+1:index
}
export function editFacts(before,after){
 const old=new Map(before.items.map(i=>[i.id,i])),moved=[],rotated=[],scaled=[],added=[],doors=[],cabinets=[],lamps=[],deleted=before.items.filter(i=>!after.items.some(o=>o.id===i.id)).map(i=>i.id)
 for(const i of after.items){
  const p=old.get(i.id)
  if(!p){if(!i.stored)added.push(i.id);continue}
  if(!i.stored&&Math.hypot(i.x-p.x,i.y-p.y,i.z-p.z)>.019)moved.push(i.id)
  if(!i.stored&&Math.abs((i.angle||0)-(p.angle||0))>2)rotated.push(i.id)
  if(!i.stored&&i.size.some((v,k)=>Math.abs(v-p.size[k])>.012))scaled.push(i.id)
  if(isRoomDoor(i)&&i.open!==p.open)doors.push(i.id)
  if(JSON.stringify(i.doorStates)!==JSON.stringify(p.doorStates))cabinets.push(i.id)
  if(isLamp(i)&&i.on!==p.on)lamps.push(i.id)
 }
 return {moved,rotated,scaled,added,doors,cabinets,lamps,deleted}
}
export function acceptedLessonAction(step,event,value){
 if(step==='walk'||step==='look')return event===step&&Number(value)>0
 if(step==='stance')return event==='stance'&&value==='crouch'
 if(step==='groupMove')return event==='edit'&&value.moved.includes(PRACTICE_ID)&&value.moved.includes(SECOND_ID)
 if(step==='delete')return event==='edit'&&value.deleted?.includes(SECOND_ID)
 if(step==='undo')return event==='undo'&&value?.added?.includes(SECOND_ID)
 if(step==='redo')return event==='redo'&&value?.deleted?.includes(SECOND_ID)
 if(step==='orbit')return event==='mode'&&value==='orbit'
 if(step==='select')return event==='selection'&&value.includes(PRACTICE_ID)
 if(step==='multi')return event==='selection'&&value.includes(PRACTICE_ID)&&value.includes(SECOND_ID)
 if(step==='move')return event==='edit'&&value.moved.includes(PRACTICE_ID)
 if(step==='rotate')return event==='edit'&&value.rotated.includes(PRACTICE_ID)
 if(step==='scale')return event==='edit'&&value.scaled.includes(PRACTICE_ID)
 if(step==='door')return event==='edit'&&value.doors.length>0
 if(step==='cabinet')return event==='edit'&&value.cabinets.length>0
 if(step==='light')return event==='edit'&&value.lamps.length>0
 if(step==='add')return event==='edit'&&value.added.length>0
 if(step==='photo')return event==='photo'&&value==='placed'
 if(step==='welcome')return event==='ack'
 return step===event&&step==='save'
}
const copy={
 welcome:{zh:['歡迎來到你的小窩','跟著小手完成幾個操作。這裡是練習空間，所有改動都不會影響你的正式方案。'],en:['Welcome to your little home','Follow the little hand and try each action. This practice never edits your real plan.']},
 walk:{zh:['先走兩步吧！','按住 W / A / S / D 或方向鍵，走一小段。','按住左側移動區，拖動搖桿走一小段。'],en:['Take a few steps','Hold W / A / S / D or an arrow key.','Hold the left movement area and drag the joystick.']},
 look:{zh:['看看四周','拖動畫面空白處，轉動視角。','在右側空白畫面滑動手指。'],en:['Look around','Drag an empty part of the scene to look around.','Swipe the empty area on the right.']},
 stance:{zh:['蹲下或坐下','按鼠標右鍵降低視角，再按一次站起。','點「蹲下/坐下」降低視角。'],en:['Crouch or sit','Right-click to lower your view. Right-click again to stand.','Tap Crouch / sit to lower your view.']},
 door:{zh:['開門或關門','單擊小手指向的門，再點出現的開關按鈕。'],en:['Open or close a door','Click the highlighted door, then its open/close action.']},
 cabinet:{zh:['試試櫃門','單擊收納凳的櫃門，再點開關提示。每扇櫃門都有自己的狀態。'],en:['Try a cabinet door','Click the highlighted storage bench, then its door action.']},
 light:{zh:['把小窩點亮','單擊白色燈罩（不是燈杆），再點「開燈」或「關燈」。'],en:['Light up your nook','Click the white lamp shade (not the pole), then its light switch.']},
 orbit:{zh:['換個角度','點擊 3D 鳥瞰，從上方看整個房間。','點擊頂部「3D 鳥瞰」，從上方看房間。'],en:['Change your perspective','Click 3D overview.','Tap 3D overview at the top.']},
 select:{zh:['選中練習椅','快速雙擊小手指向的暖木色椅子。','快速輕點暖木色椅子兩次。'],en:['Select the practice chair','Double-click the highlighted warm-wood stool.','Double-tap the highlighted warm-wood stool.']},
 move:{zh:['給椅子換個位置','按住已選中的椅子，拖到旁邊一點空地。'],en:['Move the chair','Drag the selected chair a little toward an empty spot.']},
 rotate:{zh:['換個朝向','拖動小椅子旁的圓形旋轉把手。'],en:['Rotate the chair','Drag the circular rotate handle beside the chair.']},
 scale:{zh:['試試大小','拖動斜向箭頭縮放把手，讓椅子稍微變大或變小。'],en:['Resize the chair','Drag the diagonal scale handle to make the chair a bit larger or smaller.']},
 multi:{zh:['兩件家具一起選','依照提示雙擊尚未選中的練習椅，直到兩把椅子都選中。','依照提示雙擊尚未選中的練習椅，直到兩把椅子都選中。'],en:['Select two pieces at once','Double-click the highlighted unselected practice chair until both are selected.','Double-tap the highlighted unselected practice chair until both are selected.']},
 groupMove:{zh:['一起移動兩張凳子','按住小手指向的任意一張凳子並拖動，看到兩張一起移動才算完成。'],en:['Move both stools together','Drag either highlighted stool. Both must actually move together to complete this step.']},
 groupReselect:{zh:['重新選中兩張凳子','雙擊小手指向的未選中凳子，恢復多選後，再一起拖動。'],en:['Select both stools again','Double-click the unselected stool, then drag them together.']},
 delete:{zh:['刪除一張練習凳子','選中淺色的練習凳，跟著小手在屬性中點「刪除物品」。只會刪除練習物品。','點下方「屬性」，再跟著小手點「刪除物品」。只會刪除練習凳。'],en:['Delete one practice stool','Select the lighter practice stool, then choose Delete item in its properties.','Open Properties, then tap Delete item. Only the practice stool is removed.']},
 add:{zh:['添一盆小綠植','打開「添加物品」，選擇地面和植物，再確認加入。','打開物品欄，點「添加物品」，選擇地面、植物並確認加入。'],en:['Add a little plant','Open Add items, choose a floor surface and plant, then confirm.','Open the items tray, choose Add items, select a plant and confirm.']},
 undo:{zh:['不滿意？撤銷就好','點擊撤銷（或 Ctrl+Z），把剛才刪除的凳子復原。','點擊撤銷，讓剛才刪除的凳子回來。'],en:['Undo an edit','Click Undo or press Ctrl+Z to restore the deleted stool.','Tap Undo to restore the deleted stool.']},
 redo:{zh:['想改回來？','點擊重做（或 Ctrl+Y），再次刪除剛才復原的凳子。','點擊重做，再次刪除剛才復原的凳子。'],en:['Redo the edit','Click Redo or press Ctrl+Y to delete it again.','Tap Redo to delete the restored stool again.']},
 save:{zh:['記得保存','點擊保存這次練習，接着試試照片添加。'],en:['Save your work','Save the practice edits, then try adding from a photo.']}
}
const photoCopy={
 open:{zh:['拍照也能添加物品','打開「添加物品」，再選「從照片添加物品」，試試把一件新物品放進小窩。'],en:['Add from a photo','Open Add items, then Take or upload photos.']},
 image:{zh:['選擇物品照片','拍照或上傳正面、右側、背面和頂面。練習可用示範圖，相機非必須。'],en:['Choose an object picture','Upload front, right, back and top views, or use the practice example. Camera permission is optional.']},
 configure:{zh:['調整外形與尺寸','修改類型、長寬高，或裁切照片。至少試一次調整。'],en:['Adjust shape and dimensions','Change the category or dimensions, or crop the image. Try one real adjustment.']},
 preview:{zh:['看看近似 3D 模型','拖動模型查看側面。單張照片只提供近似外形，不是精準掃描。'],en:['Inspect the approximate 3D model','Drag the preview to inspect all sides. The silhouette reconstruction is approximate, not an exact scan.']},
 place:{zh:['將模型放進小窩','點「放進房間」，確認加入。取消可以回去調整。'],en:['Place it in your room','Choose Place in room, then confirm. Cancel to make more adjustments.']}
}
const gestures={walk:'drag',look:'drag',select:'double',multi:'double',move:'drag',groupMove:'drag',rotate:'drag',scale:'drag'}
const handSvg='<svg viewBox="0 0 70 76" aria-hidden="true"><path d="M24 43V12c0-9 12-9 12 0v24-9c0-8 10-8 10 0v11-7c0-7 10-7 10 0v13-7c0-7 9-6 9 1v17c0 13-7 18-13 20H32L11 50c-6-7 1-15 8-9l5 4Z" fill="#fffdf6" stroke="#825d45" stroke-width="2.5" stroke-linejoin="round"/><path d="M30 16V8M15 10l-6-5M45 9l6-5" stroke="#d09d76" stroke-width="2.7" stroke-linecap="round"/></svg>'
export function createTutorial({mobile,language,target,onStep,onFinish,groupReady=()=>true,region=()=>null}){
 const root=document.createElement('div');root.id='tutorialGuide';root.className='cozy-guided';root.hidden=true
 root.innerHTML='<div class="tutorialSpotlight" hidden aria-hidden="true"></div><div class="tutorialRing" hidden></div><div class="tutorialHand" aria-hidden="true" hidden>'+handSvg+'<span></span></div><section class="tutorialCard" role="region" aria-label="新手教學"><div class="tutorialHead"><span class="tutorialBadge">✦</span><span id="tutorialProgress"></span><button id="tutorialSkip" type="button">跳過</button></div><div class="tutorialDots"></div><div class="tutorialMessage" aria-live="polite"><h2></h2><p></p></div><div id="tutorialKeys" hidden aria-hidden="true"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><span>↑ ↓ ← →</span></div><footer class="tutorialNav"><button id="tutorialPrev" type="button">上一步</button><button id="tutorialNext" type="button">下一步</button></footer><button id="tutorialDone" type="button" hidden>開始布置</button></section>'
 document.body.append(root)
 const $=s=>root.querySelector(s),card=$('.tutorialCard'),spotlight=$('.tutorialSpotlight'),ring=$('.tutorialRing'),hand=$('.tutorialHand'),keys=$('#tutorialKeys'),skip=$('#tutorialSkip'),prev=$('#tutorialPrev'),next=$('#tutorialNext'),done=$('#tutorialDone')
 const dots=$('.tutorialDots');for(const _ of LESSON_STEPS)dots.append(document.createElement('i'))
 let index=-1,amount=0,success=false,completed=false,frame=0,timer=0,lastLang='',lastMobile='',lastGroupReady=true,transitioning=false,photoIndex=0
 const lang=()=>language()==='en'?'en':'zh',words=(zh,en)=>lang()==='zh'?zh:en,step=()=>LESSON_STEPS[index]
 function show(){
  lastLang=lang();lastMobile=mobile();lastGroupReady=groupReady()
  const welcome=step()==='welcome',photo=step()==='photo',gesture=photo&&PHOTO_PHASES[photoIndex]==='preview'?'drag':step()==='walk'&&!mobile()?'hold':step()==='groupMove'&&!lastGroupReady?'double':gestures[step()]||'tap'
  root.dataset.step=completed?'complete':step()||'';root.dataset.gesture=completed||success||welcome?'none':gesture;root.dataset.success=String(success);if(photo&&!completed)root.dataset.photoPhase=PHOTO_PHASES[Math.min(photoIndex,4)];else delete root.dataset.photoPhase
  $('#tutorialProgress').textContent=completed?words('練習完成','Practice complete'):words('新手教學 ','Lesson ')+Math.max(1,index+1)+' / '+LESSON_STEPS.length+(photo?' · '+Math.min(photoIndex+1,5)+'/5':'')
  skip.textContent=words('跳過教學','Skip');skip.hidden=completed
  prev.textContent=words('‹ 上一步','‹ Back');prev.disabled=index<=0;prev.hidden=completed
  next.textContent=welcome?words('開始教學','Start lesson'):success?words('下一步 ›','Next ›'):words('完成動作後繼續','Try the action')
  next.disabled=!welcome&&!success;next.hidden=completed
  done.textContent=words('開始布置','Start arranging');done.hidden=!completed
  keys.hidden=completed||success||step()!=='walk'||mobile()
  card.classList.toggle('tutorialSuccess',success||completed);card.classList.toggle('welcomeCard',welcome||completed)
  let h,p
  if(completed){h=words('你已經會布置小窩啦！','You’re ready to arrange!');p=words('練習已完成，正式方案不受影響。想再練習，可以在設定中重新播放。','Practice complete. Your real plan stays unchanged. Replay the lesson anytime in Settings.')}
  else if(success){h=words('做得好！','Nicely done!');p=words('又掌握了一個小技能。','You’ve learned another skill.')}
  else{const c=(photo?photoCopy[PHOTO_PHASES[Math.min(photoIndex,4)]]:copy[step()==='groupMove'&&!lastGroupReady?'groupReselect':step()])[lang()];h=c[0];p=mobile()?(c[2]||c[1]):c[1]}
  $('.tutorialMessage h2').textContent=h;$('.tutorialMessage p').textContent=p
  for(let k=0;k<dots.children.length;k++)dots.children[k].className=completed||k<index||k===index&&success?'done':k===index?'current':''
  hand.querySelector('span').textContent=gesture==='hold'?words('按住','Hold'):gesture==='double'?words('連點兩次','Double tap'):gesture==='drag'?words('拖動','Drag'):words('點這裡','Tap here')
 }
 function position(){
  if(index<0)return
  if(lastLang!==lang()||lastMobile!==mobile()||lastGroupReady!==groupReady())show()
  const dialog=document.querySelector('#dialog[open]'),host=dialog||document.body
  if(root.parentElement!==host)host.append(root)
  root.classList.toggle('inDialog',!!dialog)
  const W=innerWidth,H=innerHeight,m=12,w=card.offsetWidth,h=card.offsetHeight
  let a=!completed&&!success&&step()!=='welcome'&&!(step()==='walk'&&!mobile())?target(step(),PHOTO_PHASES[photoIndex]):null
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
  ]:[[(W-w)/2,Math.max(12,document.querySelector('#stageModes')?.getBoundingClientRect().bottom+8||12)],[W-w-m,70],[m,70],[W-w-m,H-h-m],[m,H-h-m]]
  const options=[...nearby,...fallback].map(([x,y])=>({x:clamp(x,W-w),y:clamp(y,H-h)}))
  const overlap=(p,r)=>p.x<r.right+15&&p.x+w>r.left-15&&p.y<r.bottom+15&&p.y+h>r.top-15
  const distance=p=>Math.hypot(p.x+w/2-cx,p.y+h/2-cy)
  const expanded=step()==='groupMove'||step()==='multi'||['move','rotate','scale'].includes(step())?region(step()):null
  const avoidCost=p=>expanded&&overlap(p,expanded)?Math.min(
   Math.max(0,Math.min(p.x+w,expanded.right)-Math.max(p.x,expanded.left))*
   Math.max(0,Math.min(p.y+h,expanded.bottom)-Math.max(p.y,expanded.top))/Math.max(1,w*h),1)*180:0
  const clear=options.filter(p=>!a||!overlap(p,a)).sort((p,q)=>distance(p)+avoidCost(p)-distance(q)-avoidCost(q))
  let spot=step()==='welcome'||completed?{x:clamp((W-w)/2,W-w),y:clamp((H-h)/2,H-h)}:clear[0]||options[0]
  card.style.left=spot.x+'px';card.style.top=spot.y+'px'
  if(step()==='walk'&&!mobile()&&!completed&&!success)a=keys.querySelector('kbd')?.getBoundingClientRect()
  if(!a||completed||success){spotlight.hidden=ring.hidden=hand.hidden=true;delete root.dataset.targetX;delete root.dataset.targetY}
  else{
   const x=(a.left+a.right)/2,y=(a.top+a.bottom)/2
   spotlight.hidden=ring.hidden=hand.hidden=false
   // Spotlight is informational only. Include the real furniture footprint for
   // group/movement steps so users can see the effect of their own drag.
   const wide=root.dataset.gesture==='drag'&&['look','walk'].includes(step())?55:8
   const bright={left:Math.max(0,Math.min(a.left,expanded?.left??a.left)-wide),top:Math.max(0,Math.min(a.top,expanded?.top??a.top)-wide),right:Math.min(W,Math.max(a.right,expanded?.right??a.right)+wide),bottom:Math.min(H,Math.max(a.bottom,expanded?.bottom??a.bottom)+wide)}
   spotlight.style.cssText='left:'+bright.left+'px;top:'+bright.top+'px;width:'+Math.max(1,bright.right-bright.left)+'px;height:'+Math.max(1,bright.bottom-bright.top)+'px'
   // Keyboard movement should leave the scene visible while it is being driven.
   if(step()==='walk'&&!mobile())spotlight.hidden=true
   ring.style.cssText='left:'+(a.left-5)+'px;top:'+(a.top-5)+'px;width:'+(a.right-a.left+10)+'px;height:'+(a.bottom-a.top+10)+'px'
   const icon=hand.querySelector('svg'),iw=icon.clientWidth||56,ih=icon.clientHeight||61
   // The SVG's extended fingertip is at (30, 5) in its 70×76 viewBox.
   // Keep it directly on the ring centre, including buttons near screen edges.
   const above=y>H-90
   hand.classList.toggle('fromAbove',above)
   hand.style.left=(x-iw*(above?1-30/70:30/70))+'px';hand.style.top=(y-ih*(above?1-5/76:5/76))+'px'
   hand.classList.toggle('gestureDrag',(root.dataset.gesture==='drag')||(step()==='photo'&&PHOTO_PHASES[photoIndex]==='preview'))
   root.dataset.targetX=String(Math.round(x));root.dataset.targetY=String(Math.round(y))
  }
  frame=requestAnimationFrame(position)
 }
 function go(to){
  clearTimeout(timer);amount=0;success=false;photoIndex=0;index=Math.max(0,Math.min(LESSON_STEPS.length,to))
  // Never leave the prior step's hotspot visible or actionable while
  // the camera or a real dialog is changing on a slower phone.
  spotlight.hidden=ring.hidden=hand.hidden=true;delete root.dataset.targetX;delete root.dataset.targetY
  if(index>=LESSON_STEPS.length){completed=true;show();return}
  completed=false;transitioning=true;try{onStep(step())}finally{transitioning=false}show()
 }
 function event(type,value){
  if(index<0||completed||success||transitioning)return false
  if(step()==='photo'){
   if(type!=='photo')return false
   const nextPhase=advancePhotoPhase(photoIndex,value)
   if(nextPhase===photoIndex)return false
   photoIndex=nextPhase;spotlight.hidden=ring.hidden=hand.hidden=true;delete root.dataset.targetX;delete root.dataset.targetY
   if(photoIndex<PHOTO_PHASES.length){show();return true}
  }else if(!acceptedLessonAction(step(),type,value))return false
  if(step()==='walk'||step()==='look'){amount+=Number(value);if(amount<(step()==='walk'?.22:.12))return false}
  success=true;show();timer=setTimeout(()=>go(index+1),900);return true
 }
 function end(skipped){
  if(index<0)return
  clearTimeout(timer);cancelAnimationFrame(frame);index=-1;completed=false;root.hidden=true;document.body.append(root);document.body.classList.remove('tutorialActive')
  try{previewStorage.setItem(TUTORIAL_KEY,'done')}catch{};onFinish(skipped)
 }
 skip.onclick=()=>end(true);done.onclick=()=>end(false);prev.onclick=()=>go(index-1);next.onclick=()=>{if(step()==='welcome'||success)go(index+1)}
 return {start(){if(index>=0)return;try{previewStorage.setItem(TUTORIAL_KEY,'pending')}catch{};root.hidden=false;document.body.classList.add('tutorialActive');go(0);position()},event,active:()=>index>=0,current:()=>step(),photoPhase:()=>PHOTO_PHASES[photoIndex],end}
}
