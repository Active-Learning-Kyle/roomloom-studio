// Scene clicks are commands, not implicit mutations. The second tap must be
// on the same object/door leaf and close in time and screen position.
export function tapIntent(prev,id,panel,x,y,now,windowMs=440){
  const match=prev&&prev.id===id&&prev.panel===(panel||'')&&now-prev.time<=windowMs&&now>=prev.time&&Math.hypot(x-prev.x,y-prev.y)<=28
  return {intent:match?'edit':'interact',next:match?null:{id,panel:panel||'',x,y,time:now}}
}
export function toggleEditSelection(ids,id){
  const next=new Set(ids)
  if(next.has(id))next.delete(id);else next.add(id)
  return next
}
export const QUARTER_ENTRY=5
export const QUARTER_EXIT=12
// screen angles cross the +/- pi branch; accumulate short per-event deltas.
export function angularDelta(from,to){
  return -Math.atan2(Math.sin(to-from),Math.cos(to-from))*180/Math.PI
}
export function initialRotation(angle){
  const nearest=Math.round(angle/90)*90
  return {lock:Math.abs(angle-nearest)<1e-6?nearest:null,angle,raw:angle}
}
// Hold an accepted right-angle detent until the gesture travels a little
// further. Unwrapped angles keep 360, 450 etc. distinct in a single gesture.
export function rotationDetent(raw,previous){
  const old=previous?.lock??null,nearest=Math.round(raw/90)*90
  if(old!==null&&Math.abs(raw-old)<=QUARTER_EXIT)return {lock:old,angle:old,entered:false,raw}
  if(Math.abs(raw-nearest)<=QUARTER_ENTRY)return {lock:nearest,angle:nearest,entered:nearest!==old,raw}
  const before=previous?.raw??raw
  const crossed=raw>before?Math.ceil(before/90)*90:Math.floor(before/90)*90
  if(crossed!==old&&crossed!==before&&((before<crossed&&raw>=crossed)||(before>crossed&&raw<=crossed)))
    return {lock:crossed,angle:crossed,entered:true,raw}
  return {lock:null,angle:Math.round(raw),entered:false,raw}
}
