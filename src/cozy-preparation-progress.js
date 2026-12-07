// This is a blended *preparation* indicator, not a network percentage.
// Download bytes, the first real model frame, rendered showcase progress
// and decoded interior resources contribute separately.
export function preparationValue({resources=0,core=false,scene=0,interior=false,complete=false}){
 const r=Math.max(0,Math.min(100,resources)),s=Math.max(0,Math.min(1,scene))
 if(complete&&r===100&&core&&s===1&&interior)return 100
 return Math.min(99,Math.floor(r*.35+Number(core)*10+s*50+Number(interior)*5))
}
const names={living:'客廳',bed:'臥室',closet:'衣帽間',bath:'衛生間',kitchen:'廚房'}
export function mountDetailProgress(){
 const body=document.body,bar=document.getElementById('liveProgress'),percent=document.getElementById('livePercent'),stage=document.getElementById('liveStage')
 let state={resources:0,core:false,scene:0,interior:false,complete:false},room='',last=0
 function render(){
  last=Math.max(last,preparationValue(state))
  body.dataset.preparationPercent=String(last)
  body.dataset.preparationCore=String(state.core)
  body.dataset.preparationScene=String(state.scene)
  body.dataset.preparationInterior=String(state.interior)
  bar.style.setProperty('--actual-progress',last/100);bar.style.setProperty('--progress-offset',last+'%')
  bar.setAttribute('aria-valuenow',String(last));percent.textContent=last+'%'
  stage.textContent=state.complete?'小窩準備完成':!state.core?(state.resources===100?'正在準備 3D 模型':'正在載入房屋資源'):state.scene===1?'已布置完成 · 正在準備室內':room&&names[room]?'正在布置 · '+names[room]:'正在布置房屋'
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
