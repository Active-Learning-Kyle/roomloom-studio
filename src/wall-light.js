import * as T from 'three'

// The first lights use cube shadow maps of the actual meshes. If there are more
// lights than shadow samplers, test the remaining direct rays against wall spans.
const gaps = {
  living: [[0,.89,1.55],[0,1.81,2.49],[2,.15,.96],[3,1.88,2.74]],
  bed: [[2,.89,1.55]], closet: [[2,1.81,2.49]],
  hall: [[0,.15,.96],[2,.16,.98],[1,4.06,4.69]],
  bath: [[3,4.06,4.69]], kitchen: [[0,.16,.98]],
}
function wallSpans(doc) {
  const spans = []
  for (const r of doc.rooms) {
    const [x,z,X,Z] = r.bounds
    for (let side=0; side<4; side++) {
      const horizontal = side % 2 === 0
      const start = horizontal ? x : z, end = horizontal ? X : Z
      const plane = [z,X,Z,x][side]
      function wall(a,b,base,top) {
        if (b-a<=.001 || top-base<=.001) return
        spans.push(horizontal ? [a,plane,b,plane] : [plane,a,plane,b], [base,top,0,0])
      }
      let openings
      if (doc.kind === 'sample' && gaps[r.id])
        openings = gaps[r.id].filter(g=>g[0]===side).map(([,a,b])=>({a,b,kind:'door'}))
      else openings = (r.openings ?? [{side:2,t:.5,width:.78,kind:'door'}]).filter(o=>o.side===side).map(o=>{
        const half = Math.min(end-start,o.width)/2
        const center = Math.min(end-half,Math.max(start+half,start+o.t*(end-start)))
        return {a:center-half,b:center+half,kind:o.kind}
      })
      let last=start
      for (const {a,b,kind} of openings.sort((a,b)=>a.a-b.a)) {
        wall(last, Math.min(a,end), 0, r.height)
        wall(Math.max(a,start), Math.min(b,end), kind==='door'?2.03:2.1, r.height)
        if (kind==='window') wall(a,b,0,Math.min(.84,r.height*.4))
        last=Math.max(last,Math.min(end,b))
      }
      wall(last,end,0,r.height)
    }
  }
  return spans
}
const wallShader = `
uniform highp sampler2D roomloomWalls;
uniform int roomloomWallCount;
float wedge(vec2 a, vec2 b) { return a.x*b.y-a.y*b.x; }
bool roomloomBlocked(vec3 lightView, vec3 surfaceView) {
  vec3 a = (lightView-viewMatrix[3].xyz)*mat3(viewMatrix);
  vec3 b = (surfaceView-viewMatrix[3].xyz)*mat3(viewMatrix);
  vec2 ray = b.xz-a.xz;
  for(int k=0; k<roomloomWallCount; k++) {
    ivec2 index=ivec2((k%128)*2,k/128);
    vec4 line=texelFetch(roomloomWalls,index,0);
    vec2 edge=line.zw-line.xy;
    float det=wedge(ray,edge);
    if(abs(det)<.000001) continue;
    vec2 offset=line.xy-a.xz;
    float t=wedge(offset,edge)/det, u=wedge(offset,ray)/det;
    if(t<=.0001 || t>=.9999 || u<0. || u>1.) continue;
    vec2 h=texelFetch(roomloomWalls,index+ivec2(1,0),0).xy;
    float y=mix(a.y,b.y,t);
    if(y>=h.x && y<=h.y) return true;
  }
  return false;
}
`
const getLight = 'getPointLightInfo( pointLight, geometryPosition, directLight );'
const direct = T.ShaderChunk.lights_fragment_begin.replace(getLight,getLight + `
#if UNROLLED_LOOP_INDEX >= NUM_POINT_LIGHT_SHADOWS
if(directLight.visible && roomloomBlocked(pointLight.position,geometryPosition)) directLight.color=vec3(0.);
#endif`)
export function wallLightFallback() {
  const map={value:null}, count={value:0}, wired=new WeakSet()
  return {
    install(material) {
      if (!material.isMeshStandardMaterial || wired.has(material)) return
      wired.add(material)
      // The home and closeup share one renderer. Preserve the resident's
      // coat pipeline, and never reuse the wall variant in the standalone cage.
      const coat = material.userData?.ownedProfile === true
      const prepareCoat = coat ? material.onBeforeCompile : null
      if (coat) {
        const key = material.customProgramCacheKey()
        material.customProgramCacheKey = () => key + '|home-wall-light'
      }
      material.onBeforeCompile = (shader, renderer) => {
        if (prepareCoat) prepareCoat.call(material, shader, renderer)
        shader.uniforms.roomloomWalls=map
        shader.uniforms.roomloomWallCount=count
        shader.fragmentShader=shader.fragmentShader
          .replace('void main() {', '#if NUM_POINT_LIGHTS > NUM_POINT_LIGHT_SHADOWS\n'+wallShader+'\n#endif\nvoid main() {')
          .replace('#include <lights_fragment_begin>', direct)
      }
    },
    update(doc) {
      const spans=wallSpans(doc)
      const height=Math.max(1,Math.ceil(spans.length/256))
      const data=new Float32Array(256*height*4)
      spans.forEach((v,k)=>data.set(v,k*4))
      map.value?.dispose()
      map.value=new T.DataTexture(data,256,height,T.RGBAFormat,T.FloatType)
      map.value.needsUpdate=true
      count.value=spans.length/2
    },
  }
}
