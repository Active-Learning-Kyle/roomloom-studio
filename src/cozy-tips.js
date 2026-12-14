import {reducedMotion} from './cozy-motion.js'
import {language} from './i18n.js'
import {OPENING_TIPS,coverTipOrder,COVER_ROOM_NAMES,tipForDevice} from './opening-tips.js'
const $=id=>document.getElementById(id)
// These compact control diagrams use the real editor's labels, controls and
// gestures. No full-room screenshots or competing hero images.
const pointer='<svg class="tip-pointer" viewBox="0 0 36 42" aria-hidden="true"><path d="M13 22V6c0-4 6-4 6 0v15-5c0-4 5-4 5 0v6-4c0-4 5-3 5 0v6-3c0-3 5-3 5 1v8c0 6-4 10-9 11H17L6 28c-3-4 2-8 6-4l2 2Z" fill="#fffdf8" stroke="#916545" stroke-width="1.4"/></svg>'
// The small close-ups are cropped from actual Roomloom controls, rather
// than full room screens. Keyboard movement is a readable input diagram.
function visual(id,touch){
 if(id==='walk'&&!touch)return '<div class="tip-keys"><kbd>W</kbd><br><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></div>'
 const name=id==='walk'?'walk-mobile':id
 return '<div class="tip-shot"><img src="tips/'+name+'.webp" alt="" decoding="async">'+(id==='walk'?'':pointer)+'</div>'
}
// The first paint module and real renderer both consult this exact live room.
const body=document.body,touch=matchMedia('(pointer:coarse)').matches||(!matchMedia('(pointer:fine)').matches&&navigator.maxTouchPoints>0)
const refined=document.documentElement.dataset.welcomeLayout==='refined'
// Short, functional text for the refined start screen. Keep the earlier
// preview's wording intact when building that independent edition.
const enCopy={
 lighting:['Light switches','Click near the bulb or shade to switch it on or off.'],
 group:['Move items together','Double-click several objects, then drag any selected object.'],
 walk:['Walk around','Move with WASD, drag to look, right-click to crouch.','Left joystick moves; swipe on the right to look.'],
 precision:['Precise movement','Choose 1, 2, 5 or 10 cm grid steps.'],
 interact:['Open and close','Click doors, cabinet fronts or curtains to interact.'],
 views:['Switch views','3D overview, 2D plan or walk inside.'],
 save:['Save and undo','Undo, redo, and save your layout to this browser.']
}
const refinedCopy={
 lighting:['開關燈光','點選燈罩或燈泡附近，即可開關。'],
 group:['一起移動家具','雙擊選中多件家具，拖曳任意一件一起移動。'],
 walk:['在室內走動','WASD 移動，拖曳滑鼠環視；右鍵蹲下。','左側搖桿移動，右側滑動環視。'],
 precision:['精準移動','家具可按 1、2、5 或 10 cm 步長移動。'],
 interact:['開關門窗','點選門、櫃門或窗簾，即可開關。'],
 views:['切換視角','可切換 3D 鳥瞰、2D 平面或室內體驗。'],
 save:['儲存與復原','可撤銷、重做，也可將方案儲存到瀏覽器。']
}
const reduced=reducedMotion()
const order=coverTipOrder(OPENING_TIPS)
let index=0,timer,active=true,sceneRoom=order[0].room
function setSceneRoom(room){
 sceneRoom=room
 $('coverRoomLabel').textContent=body.dataset.phase==='loading'?(language()==='en'?'Preparing model':'準備模型'):room==='whole'?(language()==='en'?'Full home':'全屋預覽'):COVER_ROOM_NAMES[room]||'小窩'
 $('coverHint').textContent=refined?(room==='whole'?(language()==='en'?(touch?'Swipe to rotate · Pinch to zoom':'Drag to rotate · Scroll to zoom'):(touch?'滑動旋轉・雙指縮放':'拖曳旋轉・滾輪縮放')):''):(room==='whole'?(touch?'拖動旋轉 · 雙指縮放':'拖動旋轉 · 滾輪縮放'):'你的 3D 小窩')
}
function show(){
 clearTimeout(timer)
 const entry=body.dataset.phase==='entry'
 if(entry)index=order.findIndex(x=>x.id==='lighting')
 const tip=tipForDevice(order[index],touch)
 const copy=refined&&(language()==='en'?enCopy:refinedCopy)[tip.id]
 if(copy){tip.title=copy[0];tip.copy=touch&&copy[2]?copy[2]:copy[1]}
 $('tipTitle').textContent=tip.title;$('tipCopy').textContent=tip.copy;setSceneRoom(sceneRoom)
 $('cozyTipVisual').innerHTML=tip.id==='lighting'?'<svg class="homeTipBulb" viewBox="0 0 32 36" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 26v-4c0-2-2-3-4-5a12 12 0 1 1 18 0c-2 2-4 3-4 5v4H11Zm0 4h10m-8 4h6"/></svg>':visual(tip.id,touch)
 $('loadingTips').dataset.tip=tip.id;$('loadingTips').dataset.room=tip.room
 if(!reduced)$('loadingTips')?.animate(refined?[{opacity:.55},{opacity:1}]:[{opacity:.35,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:430,easing:'ease-out'})
 if(!entry)timer=setTimeout(()=>{if(!active)return;index=(index+1)%order.length;show()},4600)
}
const observer=new MutationObserver(()=>{
 if(!['loading','processing','entry'].includes(body.dataset.phase)||body.dataset.error==='true'){active=false;clearTimeout(timer);observer.disconnect()}else if(body.dataset.phase==='entry')show()
})
body.dataset.coverActive='true';observer.observe(body,{attributes:true,attributeFilter:['data-phase','data-error']})
window.cozyOpeningTips={room:()=>sceneRoom,tip:()=>order[index].id,active:()=>active,setSceneRoom}
show()
