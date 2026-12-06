// Lightweight, preview-only guides. Each figure is a cropped image of the
// existing Roomloom application, not an invented future feature.
export const TIP_INTERVAL_MS=6500
export const OPENING_TIPS=[
 {id:'lighting',title:'讓小窩亮起來',copy:'切換日間或夜間，點一下燈具即可獨立開關，也能調整白光和暖光。',image:'lighting',alt:'實際客廳在日間與夜間主燈開啟時的畫面'},
 {id:'group',title:'家具可以一起搬',copy:'雙擊家具進入編輯，再雙擊其他物件加入選擇，拖動其中一件即可整組移動。',image:'group',alt:'2D 平面上同時選中三件電腦設備的實際畫面'},
 {id:'walk',title:'在家裡自在走動',copy:'使用 WASD 前後左右移動，拖動滑鼠環視。',touchCopy:'左側按住並拖動搖桿控制行走，右側滑動就能環視房間。',image:'walk-desktop',touchImage:'walk-mobile',alt:'客廳室內體驗的實際畫面',touchAlt:'手機室內體驗中顯示浮動移動搖桿'},
 {id:'precision',title:'每一格都剛剛好',copy:'選中家具後可設定 1、2、5 或 10 cm 吸附步長，讓移動更精準。',image:'precision',alt:'家具移動時顯示網格、軸線和實際位移讀數'},
 {id:'interact',title:'打開家裡的小細節',copy:'單擊可互動的櫃門、房門或窗簾，就能選擇打開或關閉。',image:'interact',alt:'廚房上櫃的一扇門打開並顯示實際關門操作'},
 {id:'views',title:'換個角度看自己的家',copy:'在 3D 鳥瞰、2D 平面和室內體驗之間切換，從不同角度規劃布置。',image:'views',alt:'同一間小屋的實際 3D 鳥瞰和 2D 平面畫面'},
 {id:'save',title:'放心嘗試，再慢慢決定',copy:'編輯中可以撤銷或重做，滿意後點擊保存，方案會保留在目前的瀏覽器。',image:'save',alt:'實際房間編輯畫面與未保存及撤銷重做保存控制'}
]
export function shuffledTips(tips=OPENING_TIPS,random=Math.random){
 const order=[...tips]
 for(let i=order.length-1;i>0;i--){
  const j=Math.max(0,Math.min(i,Math.floor(random()*(i+1))))
  ;[order[i],order[j]]=[order[j],order[i]]
 }
 return order
}
export function tipForDevice(tip,touch){
 return {...tip,copy:touch&&tip.touchCopy?tip.touchCopy:tip.copy,image:touch&&tip.touchImage?tip.touchImage:tip.image,alt:touch&&tip.touchAlt?tip.touchAlt:tip.alt}
}
export function mountOpeningTips(){
 const $=id=>document.getElementById(id)
 const panel=$('loadingTips'),image=$('tipImage'),title=$('tipTitle'),copy=$('tipCopy'),counter=$('tipCounter'),previous=$('tipPrev'),next=$('tipNext'),body=document.body
 if(!panel||document.documentElement.dataset.openingMode!=='B'||body.dataset.phase!=='loading')return
 const touch=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0
 const order=shuffledTips(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let index=0,timer=0,active=true,version=0
 const schedule=()=>{clearTimeout(timer);if(active&&!reduced)timer=setTimeout(()=>show(1),TIP_INTERVAL_MS)}
 function show(delta=0){
  if(!active||body.dataset.phase!=='loading')return
  index=(index+delta+order.length)%order.length
  const tip=tipForDevice(order[index],touch),generation=++version
  // Only request the current figure; avoid competing with the 3D downloads.
  title.textContent=tip.title;copy.textContent=tip.copy;counter.textContent=String(index+1).padStart(2,'0')+' / '+String(order.length).padStart(2,'0')
  panel.dataset.tip=tip.id;panel.dataset.imageReady='false'
  image.alt=tip.alt;image.fetchPriority='low'
  const placeholder=panel.querySelector('.tip-image-placeholder');placeholder.textContent='正在準備操作示範'
  image.onload=()=>{if(active&&generation===version)panel.dataset.imageReady='true'}
  image.onerror=()=>{if(active&&generation===version){panel.dataset.imageReady='error';placeholder.textContent='示範圖暫未載入'}}
  image.src='tips/'+tip.image+'.webp'
  schedule()
 }
 function stop(){
  if(!active)return
  active=false;clearTimeout(timer);version++;observer.disconnect()
  panel.dataset.active='false'
  previous.disabled=true;next.disabled=true
  setTimeout(()=>{panel.hidden=true},reduced?0:360)
 }
 const observer=new MutationObserver(()=>{if(body.dataset.phase!=='loading'||body.dataset.error==='true')stop()})
 observer.observe(body,{attributes:true,attributeFilter:['data-phase','data-error']})
 previous.addEventListener('click',()=>show(-1));next.addEventListener('click',()=>show(1))
 panel.hidden=false;panel.dataset.active='true';show()
}
if(typeof document!=='undefined')mountOpeningTips()
