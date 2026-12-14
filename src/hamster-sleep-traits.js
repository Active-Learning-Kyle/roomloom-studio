// Fictional individual sleep timing. Stable per resident, not synchronized
// to the simulation's shared clock or another hamster.
export function sleepTraits(id='hamster'){
 let n=2166136261;for(const c of String(id))n=Math.imul(n^c.codePointAt(0),16777619)>>>0
 const u=(shift)=>((n>>>shift)&255)/255
 return {rate:1.82+.66*u(0),phase:6.2831853*u(8),size:.84+.28*u(16),burstEvery:5.6+3.8*u(24),burstOffset:1.4+2.8*u(8)}
}
export function sleepBubbleState(traits,clock,elapsed){
 const cycle=((Math.max(0,elapsed)+traits.burstOffset)%traits.burstEvery+traits.burstEvery)%traits.burstEvery
 const pop=cycle>=traits.burstEvery-.30
 const progress=pop?(cycle-(traits.burstEvery-.30))/.30:0
 const reappear=Math.min(1,cycle/.30)
 return {size:traits.size*(.72+.56*(.5+.5*Math.sin(clock*traits.rate+traits.phase)))*(.32+.68*reappear),visible:!pop,pop,progress}
}

// One weighted draw per sleep episode, not per render or breath.
export const SLEEP_POSES=Object.freeze(['prone','belly'])
export function chooseSleepPose(rng=Math.random){
 const n=rng();return n<.58?'prone':'belly'
}
