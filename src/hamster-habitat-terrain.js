// A small virtual terraced deck, not real pet-keeping dimensions. Both
// raised levels have continuous ramps; the pipe gate lane is unchanged.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
const norm=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n)}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export function habitatTerraces(x,z){
 const a=(1-smooth(.048,.093,Math.abs(x)))*smooth(.008,.043,z)*(1-smooth(.101,.126,z))*.014
 const b=(1-smooth(.028,.067,Math.abs(x)))*smooth(.048,.079,z)*(1-smooth(.096,.126,z))*.017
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
