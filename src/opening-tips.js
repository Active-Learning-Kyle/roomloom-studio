// A persistent welcome gallery: tips accompany the living 3D room scene.
// No screenshots or extra asset downloads are needed.
export const TIP_INTERVAL_MS=4600
export const COVER_ROOM_NAMES={living:'客廳',bed:'臥室',closet:'衣帽間',kitchen:'廚房',bath:'衛浴',hall:'走廊'}
export const OPENING_TIPS=[
 {id:'lighting',room:'bed',title:'讓小窩亮起來',copy:'點選燈具，就能獨立開關燈光、切換白光或暖光。'},
 {id:'group',room:'closet',title:'家具可以一起搬',copy:'雙擊選中多件家具，就能一起拖動。'},
 {id:'walk',room:'living',title:'在家裡自在走動',copy:'使用 WASD 前後左右移動，拖動滑鼠環視。',touchCopy:'左側拖動搖桿走路，右側滑動環視。'},
 {id:'precision',room:'living',title:'每一格都剛剛好',copy:'選中家具可設定 1、2、5 或 10 cm 的移動步長。'},
 {id:'interact',room:'kitchen',title:'打開家裡的小細節',copy:'單擊櫃門、房門或窗簾，就能打開或關上。'},
 {id:'views',room:'bath',title:'換個角度看自己的家',copy:'在 3D 鳥瞰、2D 平面和室內體驗之間自由切換。'},
 {id:'save',room:'living',title:'放心嘗試，再慢慢決定',copy:'隨時撤銷、重做；滿意後保存到目前的瀏覽器。'}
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
 // Build a circular sequence so even the last-to-first transition visits a
 // different room. Keep the randomly selected first tip whenever possible.
 const arrange=(path,rest)=>{
  if(!rest.length)return path.length<2||path[0].room!==path.at(-1).room?path:null
  for(let k=0;k<rest.length;k++){
   const t=rest[k]
   if(t.room===path.at(-1)?.room)continue
   const next=arrange([...path,t],rest.filter((_,i)=>i!==k))
   if(next)return next
  }
  return null
 }
 return arrange([],order)||order
}
export function tipForDevice(tip,touch){return {...tip,copy:touch&&tip.touchCopy?tip.touchCopy:tip.copy}}
export function mountOpeningTips(){
 const $=id=>document.getElementById(id),body=document.body
 const panel=$('loadingTips'),title=$('tipTitle'),copy=$('tipCopy'),roomLabel=$('coverRoomLabel')
 if(!panel||document.documentElement.dataset.openingMode!=='B'||body.dataset.phase!=='loading')return
 const touch=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0,order=coverTipOrder(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let index=0,timer=0,active=true
 const inCover=()=>['loading','entry'].includes(body.dataset.phase)&&body.dataset.error!=='true'
 const schedule=()=>{clearTimeout(timer);if(active&&!reduced)timer=setTimeout(()=>show(1),TIP_INTERVAL_MS)}
 function show(delta=0){
  if(!active||!inCover())return
  index=(index+delta+order.length)%order.length
  const tip=tipForDevice(order[index],touch)
  title.textContent=tip.title;copy.textContent=tip.copy
  if(delta&&!reduced){panel.querySelector('.tip-description').animate([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:420,easing:'ease-out'})}
  panel.dataset.tip=tip.id;panel.dataset.room=tip.room;roomLabel.textContent=COVER_ROOM_NAMES[tip.room]
  schedule()
 }
 function stop(){
  if(!active)return
  active=false;clearTimeout(timer);observer.disconnect()
  panel.dataset.active='false'
  setTimeout(()=>{panel.hidden=true},reduced?0:320)
 }
 const observer=new MutationObserver(()=>{if(!inCover())stop()})
 observer.observe(body,{attributes:true,attributeFilter:['data-phase','data-error']})
 panel.hidden=false;panel.dataset.active='true';body.dataset.coverActive='true';show()
 window.cozyOpeningTips={room:()=>order[index].room,tip:()=>order[index].id,active:()=>active}
}
if(typeof document!=='undefined')mountOpeningTips()
