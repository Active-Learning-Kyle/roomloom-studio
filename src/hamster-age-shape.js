import {ADULT_DAY,SENIOR_DAY,MONTH_DAYS} from './hamster-clock.js'
function ease(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
// Pure virtual-day evaluation. No age state, timers or changes to metabolism.
export function ageShape(days){
 const age=Number.isFinite(days)?days:ADULT_DAY
 const growth=ease(age/ADULT_DAY),senior=ease((age-SENIOR_DAY)/(2*MONTH_DAYS))
 return {scale:.33+(.58-.33)*growth,lean:.185*(1-growth)+.145*senior}
}
// Mask in the unchanged bind mesh. The same value follows each strand root
// across gait, roll, standing and contact targets. Don't move toes or face.
export function massMask(y,z){
 return ease((z+.98)/1.08)*ease((y-.22)/.52)
}
export function bindFlanks(mesh,lean){
 const mat=mesh.material,compile=mat.onBeforeCompile,key=mat.customProgramCacheKey()
 mat.customProgramCacheKey=()=>key+'-age-flanks-1'
 mat.onBeforeCompile=function(shader,r){
  compile.call(this,shader,r)
  shader.uniforms.uAgeLean=lean
  const token='#include <morphtarget_vertex>'
  if(!shader.vertexShader.includes(token))throw Error('Missing morphtarget hook')
  shader.vertexShader='uniform float uAgeLean;\n'+shader.vertexShader.replace(token,token+`
   float flank=1.-uAgeLean*smoothstep(-.98,.10,position.z)*smoothstep(.22,.74,position.y);
   transformed.x*=flank;
   #ifndef FLAT_SHADED
    if(uAgeLean>0.) vNormal=normalize(normalMatrix*vec3(objectNormal.x/flank,objectNormal.yz));
   #endif
  `)
 }
 const vertex=mesh.getVertexPosition
 const base=mesh.geometry.attributes.position
 mesh.getVertexPosition=function(i,v){
  vertex.call(this,i,v)
  if(lean.value)v.x*=1-lean.value*massMask(base.getY(i),base.getZ(i))
  return v
 }
}
