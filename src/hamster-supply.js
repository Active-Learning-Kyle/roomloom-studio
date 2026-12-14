// Virtual-game feeding geometry; coordinates are metres in the miniature cage.
export const NOZZLE_REACH=.043,NOZZLE_Y=.046;
export function waterOutlet(x,z,dir){
 const dx=dir?.x??(-x),dz=dir?.z??(-z),length=Math.hypot(dx,dz)||1;
 const ux=length===1&&dx===0&&dz===0?0:dx/length,uz=dx===0&&dz===0?1:dz/length;
 return {x:x+ux*NOZZLE_REACH,z:z+uz*NOZZLE_REACH,dx:ux,dz:uz,y:NOZZLE_Y};
}
export const drinkDistance=scale=>Math.max(.005,.032*scale);
export function drinkPoint(t,scale){const d=drinkDistance(scale);return {x:t.x+t.dx*d,z:t.z+t.dz*d}}
export function selectRefillResidents(agents,random=Math.random){
 const choices=agents.slice();for(let i=choices.length-1;i>0;i--){const j=Math.floor(Math.max(0,Math.min(.999999,random()))*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]];}
 return choices.slice(0,Math.ceil(choices.length/2));
}

// Absolute virtual water units, summed to the existing 0–100 HUD value.
// A change of theme / bottle count redistributes only the existing volume.
const limitSupply=n=>Math.max(0,Math.min(100,Number.isFinite(n)?n:0));
export function supplyTanks(state,kind,count=1){
 const key=kind+'Tanks';count=Math.max(1,Math.min(3,Math.trunc(count)||1));const total=limitSupply(state[kind]),cap=100/count;
 if(count===1){if(state[key])delete state[key];return [total]}
 let tanks=state[key];
 if(!Array.isArray(tanks)||tanks.length!==count||tanks.some(x=>!Number.isFinite(x)||x<0||x>cap+1e-6))tanks=Array(count).fill(total/count);
 else {tanks=tanks.slice();const sum=tanks.reduce((a,b)=>a+b,0),delta=total-sum;if(Math.abs(delta)>1e-7){if(delta>0)tanks=tanks.map(x=>x+delta*(cap-x)/Math.max(100-sum,1e-9));else tanks=tanks.map(x=>x*total/Math.max(sum,1e-9))}}
 state[key]=tanks.map(x=>Math.max(0,Math.min(cap,x)));return state[key]
}
export function tankSupplyAvailable(state,kind,count,index){return supplyTanks(state,kind,count)[index??0]>.00001}
export function consumeTankSupply(state,kind,count,index,amount){
 const t=supplyTanks(state,kind,count),i=index??0;if(!Number.isInteger(i)||i<0||i>=t.length||t[i]<=.00001||!Number.isFinite(amount)||amount<=0)return false;
 t[i]=Math.max(0,t[i]-amount);state[kind]=t.reduce((a,b)=>a+b,0);if(count>1)state[kind+'Tanks']=t;return true
}
export function setTankSupply(state,kind,count,index,amount){
 const t=supplyTanks(state,kind,count);if(!Number.isInteger(index)||index<0||index>=t.length||!Number.isFinite(amount))return;
 t[index]=Math.max(0,Math.min(100/count,amount));state[kind]=t.reduce((a,b)=>a+b,0);if(count>1)state[kind+'Tanks']=t
}
export function savedSupplyTanks(raw,kind){
 const t=raw?.[kind+'Tanks'];if(!Array.isArray(t)||t.length<2||t.length>3||t.some(x=>!Number.isFinite(x)||x<0||x>100/t.length+1e-6)||Math.abs(t.reduce((a,b)=>a+b,0)-limitSupply(raw[kind]))>1e-5)return null;return [...t]
}
export const waterTanks=(s,n=1)=>supplyTanks(s,'water',n);
export const tankWaterAvailable=(s,n,i)=>tankSupplyAvailable(s,'water',n,i);
export const consumeTankWater=(s,n,i,a)=>consumeTankSupply(s,'water',n,i,a);
export const setTankWater=(s,n,i,a)=>setTankSupply(s,'water',n,i,a);
export const savedWaterTanks=s=>savedSupplyTanks(s,'water');
