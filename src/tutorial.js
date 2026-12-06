// First-use guidance: progression depends on accepted scene actions, never a Next button.
export const TUTORIAL_KEY='roomloom.tutorial.v1'
export const LESSON_STEPS=['walk','look','interact','orbit','select','move','shape','add','undo','save']
export const PRACTICE_ID='tutorial-practice-seat'
export function shouldStartTutorial({force=false,complete='',hasPlan=false,explicit=false,shared=false}={}){
 return force||(!explicit&&!shared&&(complete==='pending'||(!complete&&!hasPlan)))
}
export function editFacts(before,after){
 const old=new Map(before.items.map(i=>[i.id,i])),moved=[],shaped=[],added=[],interacted=[]
 for(const i of after.items){
  const p=old.get(i.id)
  if(!p){if(!i.stored)added.push(i.id);continue}
  if(!i.stored&&Math.hypot(i.x-p.x,i.y-p.y,i.z-p.z)>.019)moved.push(i.id)
  if(!i.stored&&(Math.abs((i.angle||0)-(p.angle||0))>2||i.size.some((v,k)=>Math.abs(v-p.size[k])>.012)))shaped.push(i.id)
  if(['powered','on','open','doorStates'].some(k=>JSON.stringify(i[k])!==JSON.stringify(p[k])))interacted.push(i.id)
 }
 return {moved,shaped,added,interacted}
}
export function acceptedLessonAction(step,event,value,practiceId=PRACTICE_ID){
 if(step==='walk'||step==='look')return event===step&&Number(value)>0
 if(step==='interact')return event==='edit'&&value.interacted.length>0
 if(step==='orbit')return event==='mode'&&value==='orbit'
 if(step==='select')return event==='select'&&value===practiceId
 if(step==='move')return event==='edit'&&value.moved.includes(practiceId)
 if(step==='shape')return event==='edit'&&value.shaped.includes(practiceId)
 if(step==='add')return event==='edit'&&value.added.length>0
 return step===event&&(step==='undo'||step==='save')
}
const copy={
 walk:{zh:['先走两步吧！','按住 W / A / S / D 或方向键，走一小段。','按住左边移动区，向任意方向滑动。'],en:['Let’s take a few steps!','Hold W / A / S / D or the arrow keys to move.','Hold the left movement area and slide in any direction.']},
 look:{zh:['看看你的家','在空白画面按住鼠标拖动，看看四周。','用手指在右边的画面滑动，看看四周。'],en:['Look around your home','Drag an empty part of the view with your mouse.','Swipe the right side of the view to look around.']},
 interact:{zh:['和小家互动','单击显示器，再点击「打开」或「关闭」。','轻点显示器，再点出现的操作按钮。'],en:['Interact with your home','Click the monitor once, then use its open/close action.','Tap the monitor, then tap its action button.']},
 orbit:{zh:['从上面看看','点击「3D 鸟瞰」，看看房间的全貌。','点击顶部的立方体，看看房间全貌。'],en:['See the whole room','Click 3D overview to look at the room from above.','Tap the cube at the top to see the room overview.']},
 select:{zh:['选中练习小椅子','双击小椅子，出现选框就对啦。','快速轻点小椅子两次，进入编辑。'],en:['Select the practice chair','Double-click the little chair to select it.','Double-tap the little chair to select it.']},
 move:{zh:['给椅子换个位置','拖动已选的小椅子到旁边空地。','按住已选的小椅子，拖到旁边空地。'],en:['Move the chair','Drag the selected chair a little into free space.','Hold the selected chair and drag it into free space.']},
 shape:{zh:['试试旋转或缩放','拖动旋转或缩放按钮，改变小椅子的朝向或大小。','拖动小椅子旁的旋转或缩放按钮。'],en:['Rotate or resize','Drag the rotate or scale handle to change the chair.','Drag the rotate or scale handle beside the chair.']},
 add:{zh:['添一件喜欢的物品','点「添加物品」，选一盆小绿植。','打开物品栏，点「添加物品」，选一盆小绿植。'],en:['Add something you like','Open Add items and choose a small plant.','Open the item tray, choose Add items, and pick a small plant.']},
 undo:{zh:['不满意？可以撤销','点击撤销，或按 Ctrl+Z，回到上一步。','点击撤销按钮，回到上一步。'],en:['Changed your mind? Undo','Click Undo or press Ctrl+Z.','Tap Undo to return to the previous edit.']},
 save:{zh:['记得保存你的布置','点击保存，把练习收尾。练习不会改变正式方案。','点保存，把练习收尾。练习不会改变正式方案。'],en:['Remember to save','Click Save to finish the practice. Your real plan stays unchanged.','Tap Save to finish the practice. Your real plan stays unchanged.']}
}
const tips={walk:'drag',look:'swipe',interact:'tap',orbit:'tap',select:'double',move:'drag',shape:'drag',add:'tap',undo:'tap',save:'tap'}
export function createTutorial({mobile,language,target,onStep,onFinish}){
 const root=document.createElement('div')
 root.id='tutorialGuide';root.hidden=true
 root.innerHTML='<div class="tutorialRing" hidden></div><div class="tutorialHand" aria-hidden="true" hidden><svg viewBox="0 0 70 76"><path d="M24 43V12c0-9 12-9 12 0v24-9c0-8 10-8 10 0v11-7c0-7 10-7 10 0v13-7c0-7 9-6 9 1v17c0 13-7 18-13 20H32L11 50c-6-7 1-15 8-9l5 4Z" fill="#fffdf6" stroke="#825d45" stroke-width="2.5" stroke-linejoin="round"/><path d="M30 16V8M15 10l-6-5M45 9l6-5" stroke="#d09d76" stroke-width="2.7" stroke-linecap="round"/></svg><span></span></div><section class="tutorialCard" role="status" aria-live="polite"><div class="tutorialHead"><span class="tutorialBadge">🌱</span><span id="tutorialProgress"></span><button id="tutorialSkip" type="button"></button></div><div class="tutorialDots"></div><h2></h2><p></p><div id="tutorialKeys" hidden aria-hidden="true"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><span>↑ ↓ ← →</span></div><button id="tutorialDone" type="button" hidden></button></section>'
 document.body.append(root)
 const card=root.querySelector('.tutorialCard'),ring=root.querySelector('.tutorialRing'),hand=root.querySelector('.tutorialHand'),keycaps=root.querySelector('#tutorialKeys'),skip=root.querySelector('#tutorialSkip'),finish=root.querySelector('#tutorialDone')
 const dots=root.querySelector('.tutorialDots')
 for(const _ of LESSON_STEPS)dots.append(document.createElement('i'))
 let index=-1,amount=0,success=false,completed=false,frame=0,advanceTimer=0,lastLang='',lastCompact=''
 const lang=()=>language()==='en'?'en':'zh'
 const words=(zh,en)=>lang()==='zh'?zh:en
 const step=()=>LESSON_STEPS[index]
 function showText(){
  const isMobile=mobile(),l=lang()
  lastLang=l;lastCompact=isMobile
  skip.textContent=words('跳过教学','Skip tutorial')
  root.querySelector('#tutorialProgress').textContent=completed?words('练习完成','Practice complete'):words('新手练习 ','Practice ')+(index+1)+' / '+LESSON_STEPS.length
  skip.hidden=completed
  finish.hidden=!completed
  finish.textContent=words('开始布置','Start arranging')
  keycaps.hidden=completed||success||step()!=='walk'||isMobile
  card.classList.toggle('tutorialSuccess',success||completed)
  if(completed){card.querySelector('h2').textContent=words('太棒啦！','You did it!');card.querySelector('p').textContent=words('你已掌握基本操作，练习改动不会保留。现在自由布置你的小家吧！','You know the basics. Practice edits won’t be kept. Make your home your own!')}
  else if(success){card.querySelector('h2').textContent=words('做得好！','Nicely done!');card.querySelector('p').textContent=words('又掌握了一个小技能！','You learned another skill!')}
  else{const entry=copy[step()][l];card.querySelector('h2').textContent=entry[0];card.querySelector('p').textContent=entry[isMobile?2:1]}
  for(let i=0;i<dots.children.length;i++)dots.children[i].className=i<index||completed||i===index&&success?'done':i===index?'current':''
  root.dataset.step=completed?'complete':step()||''
  root.dataset.gesture=completed||success?'none':tips[step()]||'tap'
  hand.querySelector('span').textContent=step()==='walk'&&!isMobile?words('按住','Hold'):words(step()==='select'?'双击':step()==='move'||step()==='shape'||step()==='look'||step()==='walk'?'拖动':'点这里',step()==='select'?'Double tap':step()==='move'||step()==='shape'||step()==='look'||step()==='walk'?'Drag':'Tap here')
 }
 function position(){
  if(index<0)return
  if(lastLang!==lang()||lastCompact!==mobile())showText()
  const dialog=document.querySelector('#dialog[open]')
  const host=dialog||document.body
  if(root.parentElement!==host)host.append(root)
  root.classList.toggle('inDialog',!!dialog)
  const W=window.innerWidth,H=window.innerHeight,margin=12
  let a=null
  if(!success&&!completed)a=step()==='walk'&&!mobile()?null:target(step())
  const w=card.offsetWidth,h=card.offsetHeight
  // Put the card away from the indicated control, leaving the scene touchable.
  const options=mobile()&&W<H?[[Math.max(margin,(W-w)/2),75],[Math.max(margin,(W-w)/2),H-h-124],[margin,H-h-margin]]:[[Math.max(margin,W-w-18),76],[18,76],[Math.max(margin,W-w-18),H-h-18],[18,H-h-18],[Math.max(margin,(W-w)/2),H-h-30]]
  const candidates=options.map(([x,y])=>({x:Math.min(Math.max(margin,x),Math.max(margin,W-w-margin)),y:Math.min(Math.max(margin,y),Math.max(margin,H-h-margin))}))
  const overlaps=(p,r)=>p.x<r.right+18&&p.x+w>r.left-18&&p.y<r.bottom+18&&p.y+h>r.top-18
  let spot=candidates.find(p=>!a||!overlaps(p,a))||candidates[0]
  if(dialog){
   const d=dialog.getBoundingClientRect()
   const extra=[{x:Math.max(margin,(W-w)/2),y:d.top-h-10},{x:Math.max(margin,(W-w)/2),y:d.bottom+10}]
   spot=extra.find(p=>p.y>=margin&&p.y+h<H-margin&&(!a||!overlaps(p,a)))||spot
  }
  card.style.left=spot.x+'px';card.style.top=spot.y+'px'
  if(step()==='walk'&&!mobile()&&!success&&!completed){
   const k=keycaps.querySelector('kbd');a=k?.getBoundingClientRect()
  }
  if(!a||completed||success){hand.hidden=ring.hidden=true;delete root.dataset.targetX;delete root.dataset.targetY}
  else{
   const x=(a.left+a.right)/2,y=(a.top+a.bottom)/2
   ring.hidden=hand.hidden=false
   ring.style.cssText='left:'+(a.left-5)+'px;top:'+(a.top-5)+'px;width:'+(a.right-a.left+10)+'px;height:'+(a.bottom-a.top+10)+'px'
   hand.style.left=Math.max(0,Math.min(W-66,x+9))+'px';hand.style.top=Math.max(1,Math.min(H-85,y+11))+'px'
   hand.classList.toggle('gestureDrag',['look','move','shape'].includes(step())||step()==='walk'&&mobile())
   root.dataset.targetX=String(Math.round(x));root.dataset.targetY=String(Math.round(y))
  }
  frame=requestAnimationFrame(position)
 }
 function next(){
  index++;amount=0;success=false
  if(index>=LESSON_STEPS.length){completed=true;showText();return}
  onStep(step())
  showText()
 }
 function event(type,value){
  if(index<0||completed||success||!acceptedLessonAction(step(),type,value))return false
  if(step()==='walk'||step()==='look'){
   amount+=value
   if(amount<(step()==='walk'?.22:.12))return false
  }
  success=true;showText()
  clearTimeout(advanceTimer);advanceTimer=setTimeout(next,760)
  return true
 }
 function end(skipped){
  if(index<0)return
  clearTimeout(advanceTimer);cancelAnimationFrame(frame)
  index=-1;completed=false;root.hidden=true;document.body.append(root);document.body.classList.remove('tutorialActive')
  try{localStorage.setItem(TUTORIAL_KEY,'done')}catch{}
  onFinish(skipped)
 }
 skip.onclick=()=>end(true);finish.onclick=()=>end(false)
 return {
  start(){
   if(index>=0)return
   try{localStorage.setItem(TUTORIAL_KEY,'pending')}catch{}
   index=-1;completed=false;success=false;root.hidden=false;document.body.classList.add('tutorialActive')
   next();position()
  },event,active:()=>index>=0,end
 }
}
