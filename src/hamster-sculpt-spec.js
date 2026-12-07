// Approved A pose/coat design, procedurally authored; no reference pixels.
export const palettes={
 gold:['#c99354','#a97538','#f1dfca','#e0ad72'],
 white:['#eee9e1','#ddd7ce','#fff9ee','#f2e7dc'],
 gray:['#766c68','#4d4947','#e7dcd1','#a2958c']
}
export const smoothstep=(a,b,x)=>{let t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25}
const sd=(x,y,z,l)=>Math.min(...l.r)*(Math.hypot((x-l.p[0])/l.r[0],(y-l.p[1])/l.r[1],(z-l.p[2])/l.r[2])-1)
const blob=(p,r,k=.52,kind='coat')=>({p,r,k,kind})
export function sculptSpec(style,pose){
 const plump=style==='B'?1.09:1
 const L=(x,y,z,rx,ry,rz,k,kind)=>blob([x,y,z],[rx,ry,rz],k,kind)
 const shapes=[]
 let ears,eyes,nose,muzzle,whiskers
 if(pose==='upright'){
  shapes.push(L(0,2.66,-.15,2.18*plump,2.52,1.94*plump,.78),L(0,2.0,.2,2.28*plump,1.88,1.9,.78),L(0,4.78,.35,1.86*plump,1.98,1.7,.95),L(0,5.48,.62,1.73*plump,1.59,1.51,.70),L(0,4.83,1.94,.84,.72,.79,.50))
  for(const s of [-1,1]){
   shapes.push(L(s*.91*plump,4.91,1.31,1.17*plump,1.16,1.27,.60),L(s*1.38,3.93,1.26,.58,.83,.64,.44),L(s*1.08,3.69,1.72,.49,.59,.56,.40),L(s*.71,3.32,2.02,.39,.47,.43,.22,'pink'),L(s*1.15,.38,.75,.62,.34,.88,.20,'pink'))
  }
  shapes.push(L(0,.52,-1.74,.27,.25,.32,.22))
  ears=[[-1.37*plump,6.65,.18],[1.37*plump,6.65,.18]]
  eyes=[[-1.12*plump,5.70,1.81],[1.12*plump,5.70,1.81]]
  nose=[0,4.98,2.70];muzzle=[0,4.80,2.63];whiskers=[.71,4.76,2.55]
 }else{
  shapes.push(L(0,2.21,-.60,2.17*plump,1.82,2.58,.75),L(0,2.44,.77,1.98*plump,1.87,1.89,.80),L(0,2.90,1.76,1.68*plump,1.57,1.59,.70),L(0,2.30,3.00,.84,.65,.75,.48))
  for(const s of [-1,1]){
   shapes.push(L(s*.92*plump,2.46,2.49,1.06*plump,1.07,1.13,.52),L(s*1.24,.88,1.88,.47,.77,.51,.38),L(s*1.07,.30,2.05,.46,.27,.67,.20,'pink'),L(s*1.31,.95,-2.04,.79,.75,.88,.42),L(s*1.10,.33,-1.79,.62,.30,.76,.20,'pink'))
  }
  shapes.push(L(0,1.11,-3.03,.27,.31,.31,.31))
  ears=[[-1.31*plump,4.06,1.33],[1.31*plump,4.06,1.33]]
  eyes=[[-1.13*plump,3.17,2.91],[1.13*plump,3.17,2.91]]
  nose=[0,2.51,3.72];muzzle=[0,2.30,3.63];whiskers=[.68,2.31,3.48]
 }
 return {shapes,ears,eyes,nose,muzzle,whiskers,pose,style}
}
