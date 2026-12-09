// A small virtual terraced deck, not real pet-keeping dimensions. Both
// raised levels have continuous ramps; the pipe gate lane is unchanged.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
const norm=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n)}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export function habitatTerraces(x,z){
 const a=(1-smooth(.085,.122,Math.abs(x)))*smooth(.002,.043,z)*(1-smooth(.103,.132,z))*.018
 const b=(1-smooth(.080,.121,Math.abs(x)))*smooth(.026,.078,z)*(1-smooth(.103,.132,z))*.026
 return [a,b]
}
export function habitatHeight(x,z){const [a,b]=habitatTerraces(x,z);return .035+a+b}
export function habitatTier(x,z){const [a,b]=habitatTerraces(x,z);return b>.012?2:a>.009?1:0}
export function habitatFootPose(x,z,heading,scale=1){
 const dx=Math.sin(heading),dz=Math.cos(heading),rx=dz,rz=-dx,f=.028*scale,l=.014*scale
 const h=habitatHeight(x,z),front=habitatHeight(x+dx*f,z+dz*f),back=habitatHeight(x-dx*f,z-dz*f),left=habitatHeight(x-rx*l,z-rz*l),right=habitatHeight(x+rx*l,z+rz*l),slope=(front-back)/(2*f),crossSlope=(right-left)/(2*l)
 const up=norm([-slope*dx-crossSlope*rx,1,-slope*dz-crossSlope*rz]),tangent=norm([dx,slope,dz]),side=cross(up,tangent)
 // Center plus support under both fore and rear paw pairs, keeping the
 // sloped plank under the actual virtual feet rather than inside the mesh.
 let y=h
 for(const a of [-f,0,f])for(const b of [-l,l])y=Math.max(y,habitatHeight(x+dx*a+rx*b,z+dz*a+rz*b)-slope*a-crossSlope*b)
 return {y,tangent,up,right:side,tier:habitatTier(x,z)}
}

// Connected raised play areas and a front interaction pad. There is no
// secondary invisible height system: each destination uses habitatHeight.
export const PARK_STATIONS=Object.freeze({
 carousel:Object.freeze({x:-.058,z:.080,label:'旋轉花園'}),
 bridge:Object.freeze({x:0,z:.088,label:'高架觀景台'}),
 sandpit:Object.freeze({x:.058,z:.078,label:'沙地遊樂區'})
})
export const PICKUP_PAD=Object.freeze({x:0,z:.094})
