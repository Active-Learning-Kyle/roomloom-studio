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
const body=document.body,touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
const order=coverTipOrder(OPENING_TIPS)
let index=0,timer,active=true,sceneRoom=order[0].room
function setSceneRoom(room){sceneRoom=room; $('coverRoomLabel').textContent=room==='whole'?'全屋':COVER_ROOM_NAMES[room]||'小窩';$('coverHint').textContent=room==='whole'?(touch?'拖動旋轉 · 雙指縮放':'拖動旋轉 · 滾輪縮放'):'你的 3D 小窩'}
function show(){
 const tip=tipForDevice(order[index],touch)
 $('tipTitle').textContent=tip.title;$('tipCopy').textContent=tip.copy;setSceneRoom(sceneRoom)
 $('cozyTipVisual').innerHTML=visual(tip.id,touch)
 $('loadingTips').dataset.tip=tip.id;$('loadingTips').dataset.room=tip.room
 if(!reduced)$('loadingTips').animate([{opacity:.35,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:430,easing:'ease-out'})
 timer=setTimeout(()=>{if(!active)return;index=(index+1)%order.length;show()},4600)
}
const observer=new MutationObserver(()=>{
 if(!['loading','processing','entry'].includes(body.dataset.phase)||body.dataset.error==='true'){active=false;clearTimeout(timer);observer.disconnect()}
})
body.dataset.coverActive='true';observer.observe(body,{attributes:true,attributeFilter:['data-phase','data-error']})
window.cozyOpeningTips={room:()=>sceneRoom,tip:()=>order[index].id,active:()=>active,setSceneRoom}
show()
