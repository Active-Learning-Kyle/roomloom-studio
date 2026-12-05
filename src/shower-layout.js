// Numeric revision of the existing L-shaped enclosure in metres. The tray,
// room and window stay exactly where they were. The two door leaves meet at
// the corner; each runs along a separate interior track to its fixed pane.
export const SHOWER_LEFT='slide-shower-left'
export const SHOWER_RIGHT='slide-shower-right'
export const SHOWER_KEYS=[SHOWER_LEFT,SHOWER_RIGHT]
export const SHOWER_ORIGIN=[2.35725,.158,3.52025]
export const SHOWER_SIZE=[.9145,1.0155,1.81]
export const SHOWER_TRAVEL={
  [SHOWER_LEFT]:[0,0,-.472],
  [SHOWER_RIGHT]:[.393,0,0],
}
const block=(material,x,y,z,X,Y,Z)=>({material,min:[x,y,z],max:[X,Y,Z]})
const aluminium=(...args)=>block('aluminium',...args)
const glass=(...args)=>block('glass',...args)
const seal=(...args)=>block('seal',...args)
// At each non-corner end retain the jamb; on the window side the existing
// projecting sill needs the same interruption in the jamb as before.
const fixed=[
  aluminium(1.9025,.158,3.0125,1.9275,1.953,3.0435),
  aluminium(2.742,.158,3.9895,2.814,1.096,4.0205),
  aluminium(2.742,1.124,3.9895,2.814,1.953,4.0205),
  aluminium(2.742,.158,3.99,2.746,1.952,4.02),
  // L-shaped head and low sill rails with a second, recessed channel on both sides.
  aluminium(1.9,1.914,3.023,1.958,1.968,4.005),
  aluminium(1.915,1.914,3.967,2.81,1.968,4.020),
  aluminium(1.9,.158,3.023,1.958,.177,4.005),
  aluminium(1.91,.158,3.967,2.805,.177,4.024),
  seal(1.931,.176,3.043,1.934,.181,3.987),
  seal(1.951,.176,3.043,1.954,.181,3.987),
  seal(1.952,.176,3.971,2.742,.181,3.974),
  seal(1.952,.176,3.990,2.742,.181,3.993),
  // Fixed panes sit behind the leaves when they slide away from the corner.
  glass(1.9115,.1785,3.0435,1.9185,1.9325,3.513),
  aluminium(1.906,.177,3.503,1.924,1.934,3.519),
  glass(2.330,.1785,4.012,2.742,1.9325,4.018),
  aluminium(2.322,.177,4.006,2.334,1.934,4.024),
]
function leafX(x0,x1,z,y0=.177,y1=1.934){
  return [
    glass(x0+.012,y0+.014,z-.003,x1-.012,y1-.014,z+.003),
    aluminium(x0,y0,z-.007,x0+.012,y1,z+.007),
    aluminium(x1-.012,y0,z-.007,x1,y1,z+.007),
    aluminium(x0,y0,z-.007,x1,y0+.014,z+.007),
    aluminium(x0,y1-.014,z-.007,x1,y1,z+.007),
  ]
}
function leafZ(z0,z1,x,y0=.177,y1=1.934){
  return [
    glass(x-.003,y0+.014,z0+.012,x+.003,y1-.014,z1-.012),
    aluminium(x-.007,y0,z0,x+.007,y1,z0+.012),
    aluminium(x-.007,y0,z1-.012,x+.007,y1,z1),
    aluminium(x-.007,y0,z0,x+.007,y0+.014,z1),
    aluminium(x-.007,y1-.014,z0,x+.007,y1,z1),
  ]
}
// Two round grips, one on either face of each moving door.
const knob=(axis,center,depth,radius)=>({material:'steel',shape:'cylinder',axis,center,radius,depth,
  min:center.map((v,k)=>v-(k===axis?depth/2:radius)),
  max:center.map((v,k)=>v+(k===axis?depth/2:radius))})
const parts={
  [SHOWER_LEFT]:[
    ...leafZ(3.517,3.990,1.943),
    knob(0,[1.934,1.016,3.934],.018,.016),
    knob(0,[1.959,1.016,3.934],.027,.016),
  ],
  [SHOWER_RIGHT]:[
    ...leafX(1.950,2.343,3.981),
    knob(2,[2.008,1.016,3.965],.027,.016),
    knob(2,[2.008,1.016,3.994],.018,.016),
  ],
}
export const SHOWER_FIXED=fixed
export const SHOWER_PANELS=parts
// All geometry and collision rectangles come from the same source, retaining
// the surveyed fixture's existing outer dimensions and local coordinate frame.
export const isShower=i=>i?.asset==='fixed-6'
export function showerSlideOpen(i,key){
  return i.doorStates?.[key] ?? false
}
export function showerPanelMotion(key,fraction=0){
  const move=SHOWER_TRAVEL[key]
  return move?move.map(v=>fraction?v*fraction:0):null
}
function normalized(part,move=[0,0,0]){
  const lo=part.min,hi=part.max,m=lo.map((x,k)=>(x+hi[k])/2+move[k]-SHOWER_ORIGIN[k])
  const s=hi.map((v,k)=>v-lo[k]),[w,d,h]=SHOWER_SIZE
  return [m[0]/w,m[2]/d,m[1]/h,s[0]/w,s[2]/d,s[1]/h]
}
export function showerPanelSolids(key,fraction=0){
  return (parts[key]||[]).map(p=>normalized(p,showerPanelMotion(key,fraction)))
}
export function showerSolids(item,closed=false){
  return [...fixed.map(p=>normalized(p)),...SHOWER_KEYS.flatMap(key=>showerPanelSolids(key,closed?0:Number(showerSlideOpen(item,key))))]
}
