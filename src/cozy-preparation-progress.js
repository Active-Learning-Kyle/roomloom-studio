// This is a blended *preparation* indicator, not a network percentage.
// Download bytes, the first real model frame, rendered showcase progress
// and decoded interior resources contribute separately.
export function preparationValue({resources=0,core=false,scene=0,interior=false,complete=false}){
 const r=Math.max(0,Math.min(100,resources)),s=Math.max(0,Math.min(1,scene))
 if(complete&&r===100&&core&&s===1&&interior)return 100
 return Math.min(99,Math.floor(r*.35+Number(core)*10+s*50+Number(interior)*5))
}
export const SEASONS=['spring','summer','autumn','winter']
export function seasonIndex(percent){return Math.max(0,Math.min(3,Math.floor(Math.max(0,Math.min(100,percent))/25)))}
export const SEASON_TRANSITION_MS=1800
export function seasonStory(element,{now=()=>performance.now(),delay=(f,ms)=>setTimeout(f,ms),holdMs=SEASON_TRANSITION_MS,onChange=()=>{}}={}){
 let current=0,target=0,last=now(),pending=false
 function select(index){current=index;last=now();if(element)element.dataset.current=SEASONS[current];onChange(SEASONS[current])}
 const update=()=>{pending=false;if(current>=target||!element?.isConnected)return;const wait=holdMs-(now()-last);if(wait>0){pending=true;delay(update,wait);return}select(current+1);if(current<target){pending=true;delay(update,holdMs)}}
 onChange(SEASONS[0])
 return {progress(percent){target=Math.max(target,seasonIndex(percent));if(percent>=100||holdMs===0){if(target!==current)select(target);return}if(target>current&&!pending)update()},get current(){return SEASONS[current]}}
}

const names={living:'客廳',bed:'臥室',closet:'衣帽間',bath:'衛生間',kitchen:'廚房'}
export function mountDetailProgress(){
 const body=document.body,bar=document.getElementById('liveProgress'),percent=document.getElementById('livePercent'),stage=document.getElementById('liveStage')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.cozyMotion==='reduced';
 const story=seasonStory(document.getElementById('cozySeasonStory'),{holdMs:reduce?0:SEASON_TRANSITION_MS,onChange:s=>{bar.dataset.current=s;body.dataset.loadingSeason=s}});let state={resources:0,core:false,scene:0,interior:false,complete:false},room='',last=0
 function render(){
  last=Math.max(last,preparationValue(state))
  body.dataset.preparationPercent=String(last)
  body.dataset.preparationCore=String(state.core)
  body.dataset.preparationScene=String(state.scene)
  body.dataset.preparationInterior=String(state.interior)
  bar.style.setProperty('--actual-progress',last/100);bar.style.setProperty('--progress-offset',last+'%')
  bar.setAttribute('aria-valuenow',String(last));percent.textContent=last+'%';story.progress(last)
  stage.textContent=state.complete?'準備完成':!state.core?(state.resources===100?'準備 3D 模型':'載入房屋資源'):state.scene===1?'準備室內體驗':room&&names[room]?'布置'+names[room]:'布置房屋'
 }
 const api={
  resources(value){state.resources=Math.max(state.resources,Math.max(0,Math.min(100,value)));render()},
  frame(fraction,id){state.core=true;state.scene=Math.max(state.scene,Math.max(0,Math.min(1,fraction)));room=id;render()},
  interior(){state.interior=true;state.resources=100;render()},
  finish(){state.complete=true;render()},
  state(){return {...state,percent:last}}
 }
 window.cozyPreparation=api;render();return api
}
