// One scene notification surface for arrival, ordinary feedback and errors.
// Repeated errors during a drag refresh the hold, not the entrance animation.
import {ARRIVAL_APPEAR_MS,ARRIVAL_HOLD_MS,ARRIVAL_FADE_MS} from './cozy-showcase.js'

export const noticeLength=text=>[...String(text)].length>23?'long':'short'
export const noticeHold=text=>Math.min(4800,ARRIVAL_HOLD_MS+Math.max(0,[...String(text)].length-27)*65)
let active=null
const reducedMotion=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
function setPhase(state,phase){
 if(active!==state)return
 state.phase=phase;state.node.dataset.noticePhase=phase
 state.onPhase?.(phase)
}
function finish(state,reason){
 if(active!==state)return
 clearTimeout(state.timer);cancelAnimationFrame(state.frame||0)
 active=null
 state.node.replaceChildren()
 delete state.node.dataset.noticePhase;delete state.node.dataset.noticeLength
 state.node.classList.remove('cozyNotice','placementError')
 state.node.setAttribute('role','status');state.node.setAttribute('aria-live','polite')
 state.resolve(reason)
}
export function clearCozyNotice(){if(active)finish(active,'cleared')}
function hold(state){
 if(active!==state)return
 clearTimeout(state.timer);setPhase(state,'hold')
 if(state.persistent)return
 state.timer=setTimeout(()=>{
  if(active!==state)return
  setPhase(state,'fade')
  state.timer=setTimeout(()=>finish(state,reducedMotion()?'reduced':'faded'),reducedMotion()?0:ARRIVAL_FADE_MS)
 },state.holdMs)
}
export function showCozyNotice(title,{detail='',error=false,persistent=false,holdMs=noticeHold(title),onPhase}={}){
 const node=document.getElementById('toast')
 if(!node)return Promise.resolve('unavailable')
 const key=JSON.stringify([String(title),String(detail),!!error,!!persistent])
 if(active?.node===node&&active.key===key){
  // A collision can be reported on many consecutive pointer movements.
  // Keep the same DOM and avoid flashing as the message is repeated.
  if(active.phase!=='appear')hold(active)
  return active.promise
 }
 if(active)finish(active,'replaced')
 const heading=document.createElement('b');heading.className='cozyNoticeTitle';heading.textContent=title
 const parts=[heading]
 if(detail){const sub=document.createElement('span');sub.className='cozyNoticeDetail';sub.textContent=detail;parts.push(sub)}
 let resolve;const promise=new Promise(r=>resolve=r)
 const state={node,key,persistent,holdMs,onPhase,resolve,promise,timer:0,frame:0,phase:''}
 active=state
 node.classList.add('cozyNotice');node.classList.toggle('placementError',!!error)
 node.dataset.noticeLength=noticeLength(title)
 node.setAttribute('role',error?'alert':'status');node.setAttribute('aria-live',error?'assertive':'polite')
 node.replaceChildren(...parts)
 setPhase(state,'appear')
 // Start the readable hold after a real rendered frame.
 state.frame=requestAnimationFrame(()=>{if(active!==state)return;state.timer=setTimeout(()=>hold(state),reducedMotion()?0:ARRIVAL_APPEAR_MS)})
 return promise
}
