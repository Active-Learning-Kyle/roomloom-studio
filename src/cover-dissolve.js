import {reducedMotion} from './cozy-motion.js'
// A transient, in-memory compositing layer for a live 3D camera cut. It is
// never saved, downloaded or presented as an illustration.
let timer=0
export function dissolveCoverFrame(source){
 const overlay=document.getElementById('coverDissolve')
 if(!overlay||!source?.width||!source?.height||reducedMotion())return
 const scratch=document.createElement('canvas');scratch.width=source.width;scratch.height=source.height
 const ctx=scratch.getContext('2d')
 if(!ctx)return
 try{
  ctx.drawImage(source,0,0)
  if(!overlay.hidden){
   const opacity=Number(getComputedStyle(overlay).opacity)
   if(opacity>0){ctx.globalAlpha=opacity;ctx.drawImage(overlay,0,0,scratch.width,scratch.height)}
  }
  overlay.width=scratch.width;overlay.height=scratch.height
  overlay.getContext('2d').drawImage(scratch,0,0)
 }catch{return}
 clearTimeout(timer);overlay.hidden=false;overlay.style.transition='none';overlay.style.opacity='1'
 void overlay.offsetWidth
 overlay.style.transition='opacity 1.02s ease-in-out';overlay.style.opacity='0'
 timer=setTimeout(()=>{overlay.hidden=true},1080)
}
export function clearCoverDissolve(){
 clearTimeout(timer);const o=document.getElementById('coverDissolve');if(o){o.hidden=true;o.style.opacity='0'}
}
