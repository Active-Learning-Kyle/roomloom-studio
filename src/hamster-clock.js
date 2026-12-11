// Invented calendar for the virtual Cozy Room game, NOT animal-care data.
export const CLOCK_SCHEMA=2,DAY_SECONDS=20,ADULT_DAY=30,SENIOR_DAY=120,MONTH_DAYS=30,MAX_RESIDENTS=30,MAX_BREEDING_RESIDENTS=20,MAX_LITTER=2,HAPPINESS_READY=70
export const SPEEDS=Object.freeze({'0.5x':40,'1x':20,'2x':10,'5x':4,'10x':2})
export const normalizeSpeed=s=>Object.hasOwn(SPEEDS,s)?s:({gentle:'0.5x',normal:'1x',fast:'2x'})[s]||'1x'
export const speedMultiplier=s=>DAY_SECONDS/SPEEDS[normalizeSpeed(s)]
export const virtualDays=(seconds,s)=>Math.max(0,Math.min(2,Number.isFinite(seconds)?seconds:0))/SPEEDS[normalizeSpeed(s)]
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
export const finite=(n,fallback=0)=>Number.isFinite(n)?n:fallback
export const stableNumber=id=>{let h=2166136261;for(const c of String(id))h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)/4294967296}
export const ageFromLegacy=n=>n<4?n*7.5:n<24?30+(n-4)*4.5:120+(n-24)*6
export const remainingFor=(p,day)=>{const left=finite(p?.cooldownUntil)-day;return left>1e-8?left:0}
export const supplyAccessible=(s,id)=>!s.layout?.stored?.includes(id)
export const pairCareReady=s=>supplyAccessible(s,'food')&&supplyAccessible(s,'water')&&s.food>=15&&s.water>=15
export const healthy=p=>(p.health??100)>=70
export const happy=p=>(p.happiness??82)>=HAPPINESS_READY
export const lifeStage=p=>p.age<ADULT_DAY?'young':p.age<SENIOR_DAY?'adult':'senior'
export const RESCUE_DAYS=12,LOSS_GAP_DAYS=3
export function newVirtualVitals(id,random=Math.random){
 const frail=random()<.08
 return {health:frail?72+Math.floor(random()*13):100,happiness:82,shortageDays:0,cooldownUntil:0,frail,life:155+Math.floor(random()*36)}
}
