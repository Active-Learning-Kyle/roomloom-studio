import { installedPose } from './room-doors.js'
import { wallDragFrame } from './wall-move.js'

// Exact accepted displacement, in metres. Wall/door mounts are measured on
// their mounting plane even when the host door is currently rotated.
export function measureDrag(doc,start,accepted,wall,step){
  let dx=accepted.x-start.x,dz=accepted.z-start.z
  if(wall){
    const f=wallDragFrame(doc,start),a=installedPose(doc,start),b=installedPose(doc,accepted)
    dx=f?(b.x-a.x)*f.tx+(b.z-a.z)*f.tz:dx
    dz=accepted.y-start.y
  }
  return stepReading(dx,dz,step)
}
export function stepReading(dx,dz,step){
  const axes=[dx,dz].map(d=>{
    const value=Math.abs(d)<1e-8?0:d
    const grids=step?value/step:null
    const cell=step?Math.sign(grids)*Math.floor(Math.abs(grids)+1e-7):0
    return {cm:value*100,grids,cell:cell||0}
  })
  return {step,axes}
}
export function signedNumber(n){
  const v=Math.round(n*10)/10
  return (v>0?'+':'')+String(v||0)
}
export const PULSE_MS=18
export const MIN_PULSE_INTERVAL=60

// Only call accept after collision validation. Never queue haptics: if a
// pointer event skips multiple cells or events arrive rapidly, coalesce them.
export function stepTracker(vibrate,interval=MIN_PULSE_INTERVAL){
  let cells=[0,0],lastPulse=-Infinity
  return {
    accept(reading,now,enabled=true){
      if(!reading.step)return {changed:false,requested:false}
      const next=reading.axes.map(a=>a.cell)
      const changed=next.some((cell,i)=>cell!==cells[i])
      cells=next
      let requested=false
      if(changed&&enabled&&typeof vibrate==='function'&&now-lastPulse>=interval){
        lastPulse=now
        try{requested=vibrate(PULSE_MS)!==false}catch{}
      }
      return {changed,requested}
    },
  }
}
export const ROTATION_PULSE_MS=22
export function rotationPulse(vibrate,entered,enabled){
  if(!entered||!enabled||typeof vibrate!=='function')return false
  try{return vibrate(ROTATION_PULSE_MS)!==false}catch{return false}
}
export function canRequestHaptic(nav,coarse,pointerType){
  return pointerType==='touch'&&typeof nav?.vibrate==='function'
}
