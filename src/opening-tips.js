// A persistent welcome gallery: tips accompany the living 3D room scene.
// No screenshots or extra asset downloads are needed.
export const TIP_INTERVAL_MS=9800
export const COVER_ROOM_NAMES={living:'客廳',bed:'臥室',closet:'衣帽間',kitchen:'廚房',bath:'衛浴',hall:'走廊'}
export const OPENING_TIPS=[
 {id:'lighting',room:'bed',title:'讓小窩亮起來',copy:'試試日間與夜間模式。點選燈具的開關提示，就能獨立控制光源，選擇白光或暖光。'},
 {id:'group',room:'closet',title:'家具可以一起搬',copy:'雙擊不同物件加入選擇，拖動其中一件即可整組移動。'},
 {id:'walk',room:'living',title:'在家裡自在走動',copy:'使用 WASD 前後左右移動，拖動滑鼠環視。',touchCopy:'左側按住並拖動搖桿控制行走，右側滑動就能環視房間。'},
 {id:'precision',room:'living',title:'每一格都剛剛好',copy:'選中家具後可設定 1、2、5 或 10 cm 吸附步長，讓移動更精準。'},
 {id:'interact',room:'kitchen',title:'打開家裡的小細節',copy:'單擊可互動的櫃門、房門或窗簾，就能選擇打開或關閉。'},
 {id:'views',room:'bath',title:'換個角度看自己的家',copy:'在 3D 鳥瞰、2D 平面和室內體驗之間切換，從不同角度規劃布置。'},
 {id:'save',room:'living',title:'放心嘗試，再慢慢決定',copy:'編輯中可以撤銷或重做，滿意後點擊保存，方案會保留在目前的瀏覽器。'}
]
export function shuffledTips(tips=OPENING_TIPS,random=Math.random){
 const order=[...tips]
 for(let i=order.length-1;i>0;i--){
  const j=Math.max(0,Math.min(i,Math.floor(random()*(i+1))))
  ;[order[i],order[j]]=[order[j],order[i]]
 }
 return order
}
// Avoid showing the same furnished region twice in succession if another
// room is available in the shuffled deck.
export function coverTipOrder(tips=OPENING_TIPS,random=Math.random){
 const order=shuffledTips(tips,random)
 for(let i=1;i<order.length;i++)if(order[i].room===order[i-1].room){
  const j=order.findIndex((t,k)=>k>i&&t.room!==order[i-1].room)
  if(j>=0)[order[i],order[j]]=[order[j],order[i]]
 }
 return order
}
export function tipForDevice(tip,touch){return {...tip,copy:touch&&tip.touchCopy?tip.touchCopy:tip.copy}}
export function mountOpeningTips(){
 const $=id=>document.getElementById(id),body=document.body
 const panel=$('loadingTips'),title=$('tipTitle'),copy=$('tipCopy'),counter=$('tipCounter'),previous=$('tipPrev'),next=$('tipNext'),roomLabel=$('coverRoomLabel')
 if(!panel||document.documentElement.dataset.openingMode!=='B'||body.dataset.phase!=='loading')return
 const touch=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0,order=coverTipOrder(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let index=0,timer=0,active=true
 const inCover=()=>['loading','entry'].includes(body.dataset.phase)&&body.dataset.error!=='true'
 const schedule=()=>{clearTimeout(timer);if(active&&!reduced)timer=setTimeout(()=>show(1),TIP_INTERVAL_MS)}
 function show(delta=0){
  if(!active||!inCover())return
  index=(index+delta+order.length)%order.length
  const tip=tipForDevice(order[index],touch)
  title.textContent=tip.title;copy.textContent=tip.copy;counter.textContent=String(index+1).padStart(2,'0')+' / '+String(order.length).padStart(2,'0')
  panel.dataset.tip=tip.id;panel.dataset.room=tip.room;roomLabel.textContent=COVER_ROOM_NAMES[tip.room]
  schedule()
 }
 function stop(){
  if(!active)return
  active=false;clearTimeout(timer);observer.disconnect()
  panel.dataset.active='false';previous.disabled=true;next.disabled=true
  setTimeout(()=>{panel.hidden=true},reduced?0:320)
 }
 const observer=new MutationObserver(()=>{if(!inCover())stop()})
 observer.observe(body,{attributes:true,attributeFilter:['data-phase','data-error']})
 previous.addEventListener('click',()=>show(-1));next.addEventListener('click',()=>show(1))
 panel.hidden=false;panel.dataset.active='true';body.dataset.coverActive='true';show()
 window.cozyOpeningTips={room:()=>order[index].room,tip:()=>order[index].id,active:()=>active}
}
if(typeof document!=='undefined')mountOpeningTips()
