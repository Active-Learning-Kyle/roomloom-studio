// A shared horizontal frame for the draft and the real, runtime-rendered model.
export const PLAN_WIDTH=1000,PLAN_HEIGHT=460
export function horizontalPlanFrame(rooms,width=PLAN_WIDTH,height=PLAN_HEIGHT){
 const minX=Math.min(...rooms.map(r=>r.bounds[0]))-(rooms.some(r=>r.id==='living')?.63:0)
 const maxX=Math.max(...rooms.map(r=>r.bounds[2]))
 const minZ=Math.min(...rooms.map(r=>r.bounds[1])),maxZ=Math.max(...rooms.map(r=>r.bounds[3]))
 const centerX=(minX+maxX)/2,centerZ=(minZ+maxZ)/2
 const scale=Math.min((width-80)/(maxZ-minZ),(height-68)/(maxX-minX))
 return {width,height,centerX,centerZ,scale,worldWidth:width/scale,worldHeight:height/scale}
}
export function planPoint(frame,x,z){
 return [frame.width/2+(z-frame.centerZ)*frame.scale,frame.height/2-(x-frame.centerX)*frame.scale]
}
const smooth=p=>{const u=Math.max(0,Math.min(1,p));return u*u*(3-2*u)}
export const PLAN_MORPH_SECONDS=2.24
export function planMorphAt(t){
 // A → B → A → B. Short held beats let both visual treatments register.
 if(t<.54)return {mix:smooth(t/.54),stage:'to-model-1'}
 if(t<.74)return {mix:1,stage:'model-1'}
 if(t<1.28)return {mix:1-smooth((t-.74)/.54),stage:'to-draft'}
 if(t<1.48)return {mix:0,stage:'draft-2'}
 if(t<2.02)return {mix:smooth((t-1.48)/.54),stage:'to-model-2'}
 return {mix:1,stage:'model-2'}
}
