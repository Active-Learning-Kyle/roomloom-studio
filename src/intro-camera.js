import { verticalFov } from './room-view.js'

export const INTRO_DURATION = 3200
export const INTRO_KEY = 'roomloom.intro.v1'
export function entryMode(view) {
  return view === 'plan' ? 'plan' : view === 'orbit' ? 'orbit' : 'inside'
}
export function shouldPlayIntro(view, query, preference = true, reducedMotion = false) {
  return entryMode(view) === 'inside' && query !== '0' && preference && !reducedMotion
}
const mix = (a,b,t) => a + (b-a)*t
const blend = (a,b,t) => a.map((v,i) => mix(v,b[i],t))
const smooth = t => { t=Math.max(0,Math.min(1,t)); return t*t*(3-2*t) }

// Actual perspective camera poses in model metres. No pre-rendered screenshots.
export function introPose(rooms, destination, station, aspect, progress) {
  const a=Math.max(.25,aspect), p=Math.max(0,Math.min(1,progress))
  if(p===1)return {position:[...station.eye],target:[...station.target],fov:verticalFov(station.width,a),inside:true}
  const x=Math.min(...rooms.map(r=>r.bounds[0])), X=Math.max(...rooms.map(r=>r.bounds[2]))
  const z=Math.min(...rooms.map(r=>r.bounds[1])), Z=Math.max(...rooms.map(r=>r.bounds[3]))
  const cx=(x+X)/2, cz=(z+Z)/2, spanX=X-x, spanZ=Z-z
  const fov=a<.8?57:48
  // Align the home's long axis to the available screen, then fit the rotated bounds.
  const portrait=a<1
  const ox=-spanX*(portrait?.10:.65), oz=spanZ*(portrait?.18:.05)
  const length=Math.max(.01,Math.hypot(ox,oz))
  const across=(Math.abs(oz)*spanX+Math.abs(ox)*spanZ)/length
  const along=(Math.abs(ox)*spanX+Math.abs(oz)*spanZ)/length
  const height=Math.max(across*.69/a,along*.69)/Math.tan(fov*Math.PI/360)+Math.max(...rooms.map(r=>r.height))*.65
  const start=[cx+ox,height,cz+oz]
  const startTarget=[cx,.35,cz]
  const [left,near,right,far]=destination.bounds
  const above=[station.eye[0], Math.max(destination.height+1.55,4.3), station.eye[2]+.13]
  const middleTarget=[(left+right)/2,.60,(near+far)/2]
  const endFov=verticalFov(station.width,a)
  let position,target,lens
  if (p <= .58) {
    const s=smooth((p-.20)/.38)
    position=blend(start,above,s);target=blend(startTarget,middleTarget,s);lens=mix(fov,Math.max(fov,65),s)
  } else {
    const s=smooth((p-.58)/.42)
    position=blend(above,station.eye,s);target=blend(middleTarget,station.target,s);lens=mix(Math.max(fov,65),endFov,s)
  }
  return {position,target,fov:lens,inside:position[1] < destination.height-.13 || p===1}
}
