// Clockwise continuous loading orbit and a short, velocity-matched brake.
// No completed revolution is required before entering the house.
export const OPENING_ORBIT_MS=9600
export const OPENING_BRAKE_MS=300
const rate=2*Math.PI/OPENING_ORBIT_MS
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export function advanceOpeningOrbit(angle,ms){return angle-rate*clamp(ms,0,100)}
// Integral of the easing velocity (1-u)^2: continuous direction and zero
// velocity at the endpoint, rather than a spring back to a canonical angle.
export function brakeOpeningOrbit(angle,ms){
 const u=clamp(ms/OPENING_BRAKE_MS,0,1)
 return angle-rate*OPENING_BRAKE_MS*(u-u*u+u*u*u/3)
}
