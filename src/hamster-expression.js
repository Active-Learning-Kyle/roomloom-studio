// Small quiet expressions, independent per virtual resident. Pure functions
// keep frame timing independent and do not affect navigation or life state.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const smooth=x=>{const t=clamp(x,0,1);return t*t*(3-2*t)}
export function residentPhase(id=''){let h=0;for(const c of String(id))h=(Math.imul(h,31)+c.charCodeAt(0))>>>0;return (h%997)/997}
export function hamsterExpression(id,t,{resting=false,curious=false,eating=false}={}){
 const phase=residentPhase(id),period=4.6+phase*2.7,pos=((Math.max(0,t)+period*phase)%period),blink=pos<.18?1-.91*Math.sin(Math.PI*pos/.18)**2:1
 const time=4.0+phase*2.2,p=((Math.max(0,t)+time*(1-phase))%time),wiggle=p<.44?Math.sin(p/.44*Math.PI*2)*Math.sin(p/.44*Math.PI):0
 return {blink:(resting?.48:1)*blink,leftEar:.034*Math.sin(t*2.6+phase*6.28)+.12*wiggle,rightEar:.028*Math.sin(t*2.15+phase*5)+.065*wiggle,earTilt:(curious?.08:0)+(eating?.025:0)}
}
