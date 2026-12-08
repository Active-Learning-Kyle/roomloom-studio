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
 const plump=style==='B'?1.12:1.075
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
 }else if(pose==='sleep'){
  // Whole-body curled sleeping form. Rounded back and hip, head tucked
  // toward the front paws and into the chest. All lobes weld in the SDF.
  shapes.push(L(-.12,2.30,-.36,2.38,2.16,2.20,.84),
    L(-.37,1.65,-.99,2.06,1.48,1.80,.90),
    L(.15,2.45,.82,1.89,1.78,1.67,.94),
    L(.33,2.00,1.76,1.46,1.30,1.23,.83),
    L(.32,1.65,2.28,.82,.65,.62,.66))
  for(const side of [-1,1]){
   shapes.push(L(.26+side*.68,1.72,1.98,.97,.86,.91,.61),
     L(.23+side*.76,.73,1.49,.50,.53,.61,.48),
     L(.25+side*.64,.32,1.78,.45,.29,.64,.24,'pink'),
     L(side*1.28,.86,-1.22,.74,.71,.92,.45),
     L(side*.99,.27,-1.02,.58,.27,.72,.21,'pink'))
  }
  shapes.push(L(-.54,1.12,-2.38,.29,.27,.35,.26))
  ears=[[-1.02,3.82,.94],[1.42,3.82,.99]]
  eyes=[[-.76,2.38,2.22],[1.30,2.38,2.20]]
  nose=[.32,1.71,2.91];muzzle=[.32,1.55,2.85];whiskers=[.68,1.63,2.67]
 }else{
  shapes.push(L(0,2.30,-.48,2.17*plump,1.99,2.27,.86),L(0,2.49,.58,2.01*plump,1.93,1.72,.87),L(0,2.92,1.53,1.69*plump,1.56,1.44,.81),L(0,2.30,2.73,.87,.70,.71,.61))
  for(const s of [-1,1]){
   shapes.push(L(s*.91*plump,2.49,2.25,1.07*plump,1.10,1.04,.62),L(s*1.24,.88,1.70,.49,.77,.54,.46),L(s*1.07,.30,1.87,.46,.27,.65,.20,'pink'),L(s*1.31,.95,-1.81,.80,.77,.83,.50),L(s*1.10,.33,-1.57,.62,.30,.70,.20,'pink'))
  }
  shapes.push(L(0,1.13,-2.71,.27,.31,.30,.31))
  ears=[[-1.30*plump,4.14,1.13],[1.30*plump,4.14,1.13]]
  eyes=[[-1.13*plump,3.18,2.66],[1.13*plump,3.18,2.66]]
  nose=[0,2.47,3.43];muzzle=[0,2.30,3.36];whiskers=[.68,2.30,3.19]
 }
 return {shapes,ears,eyes,nose,muzzle,whiskers,pose,style}
}
