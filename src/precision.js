export const DEFAULT_PRECISION=Object.freeze({step:.02,axis:'auto',haptic:true})
export const PRECISION_STEPS=[0,.01,.02,.05,.10]
export const PRECISION_AXES=['auto','x','z','off']
export function normalizePrecision(value){
  return {step:PRECISION_STEPS.includes(value?.step)?value.step:DEFAULT_PRECISION.step,
    axis:PRECISION_AXES.includes(value?.axis)?value.axis:DEFAULT_PRECISION.axis,
    haptic:typeof value?.haptic==='boolean'?value.haptic:DEFAULT_PRECISION.haptic}
}
const rounded=(v,step)=>step?Math.round(v/step)*step:v
// The starting position is the grid origin; tiny motions do not jump stock
// furniture to an unrelated global grid. Axis assistance has hysteresis.
export function precisionMotion(dx,dz,settings,prior=null){
  const {step,axis}=normalizePrecision(settings)
  if(!Number.isFinite(dx)||!Number.isFinite(dz))return {dx,dz,axis:null,step}
  const a=Math.abs(dx),b=Math.abs(dz),major=Math.max(a,b),minor=Math.min(a,b)
  let locked=null
  if(axis==='x'||axis==='z')locked=axis
  else if(axis==='auto'&&major>=Math.max(.025,step)){
    if(prior==='x'&&b<=a*.25)locked='x'
    else if(prior==='z'&&a<=b*.25)locked='z'
    else if(minor<=major*.16)locked=a>=b?'x':'z'
  }
  return {dx:locked==='z'?0:rounded(dx,step),dz:locked==='x'?0:rounded(dz,step),axis:locked,step}
}
