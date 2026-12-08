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
 let ears,eyes,nose,muzzle,whiskers,headFrame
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
  // Sculpt the side-lying curl itself, not a rigid rotation of the awake
  // silhouette. Hip, convex outer spine, shoulder and turned-in head
  // follow a C in the bedding plane; short paws fold into its inner arc.
  shapes.push(L(.04,1.27,-1.49,1.58,1.27,1.30,.78),
    L(-.83,1.40,-.96,1.49,1.40,1.39,.83),
    L(-1.24,1.43,.08,1.35,1.40,1.46,.85),
    L(-.82,1.38,1.10,1.32,1.30,1.22,.81),
    L(.24,1.57,1.33,1.35,1.24,1.20,.79),
    L(.88,1.33,.89,1.00,1.02,.99,.72),
    L(1.40,1.10,.52,.67,.58,.70,.55))
  // Inner belly-side (upper and lower) fore- and hindpaws. Each paw
  // remains part of the welded SDF, rather than being a detached prop.
  shapes.push(L(.65,.65,.11,.64,.58,.64,.49),L(1.05,.49,.13,.49,.33,.55,.26,'pink'),
    L(.95,.96,.23,.66,.49,.50,.43),L(1.50,.87,.04,.40,.29,.43,.21,'pink'),
    L(.79,.63,-1.57,.76,.59,.79,.49),L(1.24,.48,-1.30,.59,.31,.55,.25,'pink'),
    L(.96,.93,-1.49,.75,.52,.65,.43),L(1.59,.88,-1.14,.43,.31,.48,.21,'pink'),
    L(.05,.75,-2.63,.31,.26,.32,.26))
  const norm=v=>{const n=Math.hypot(...v);return v.map(x=>x/n)}
  const cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
  const forward=norm([.78,-.22,-.585]),r0=norm(cruz([0,1,0],forward)),u0=norm(cruz(forward,r0)),roll=-Math.PI*62/180
  const right=r0.map((x,i)=>x*Math.cos(roll)+u0[i]*Math.sin(roll)),up=u0.map((x,i)=>x*Math.cos(roll)-r0[i]*Math.sin(roll))
  headFrame={right,up,forward}
  const center=[.42,1.56,1.24],local=(r,u,f)=>center.map((x,i)=>x+r*right[i]+u*up[i]+f*forward[i])
  ears=[local(-.82,.99,-.31),local(.82,.99,-.31)]
  eyes=[local(-.78,.19,.64),local(.78,.19,.64)]
  nose=local(0,0,1.40);muzzle=local(0,-.15,1.34);whiskers=local(.48,-.14,1.20)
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
 return {shapes,ears,eyes,nose,muzzle,whiskers,pose,style,headFrame}
}
