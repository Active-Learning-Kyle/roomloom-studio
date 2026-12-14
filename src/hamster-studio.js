// Observation-only diorama lighting. Lightweight projected soft occlusion
// avoids enabling the expensive whole-room shadow map in the isolated scene.
import * as T from 'three'
import {CATALOG,hasTerrace} from './hamster-catalog.js'
import {SUPPLIES,supplyPosition} from './hamster-care.js'
import {habitatHeight} from './hamster-habitat-terrain.js'
export const STUDIO_BACKGROUND='#e8e1d5'
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
export function studioTableTexture(n=512){
 const data=new Uint8Array(n*n*4),center=[218,199,173],edge=[232,225,213]
 for(let z=0;z<n;z++)for(let x=0;x<n;x++){
  const nx=(x+.5)/n-.5,nz=(z+.5)/n-.5,r=Math.hypot(nx,nz),fade=smooth(.11,.43,r),i=(z*n+x)*4
  const grain=(Math.sin(z*.42+.6*Math.sin(x*.052))*.9+Math.sin(z*1.37+.35*Math.sin(x*.027))*.35)*(1-fade)
  for(let k=0;k<3;k++)data[i+k]=Math.round(center[k]*(1-fade)+edge[k]*fade+grain)
  data[i+3]=255
 }
 const tex=new T.DataTexture(data,n,n,T.RGBAFormat);tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;tex.needsUpdate=true
 return tex
}
export function studioShadowTexture(n=64){
 const data=new Uint8Array(n*n*4)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const r=Math.hypot((x-(n-1)/2)/(n/2),(y-(n-1)/2)/(n/2)),i=(y*n+x)*4
  // zero alpha at edges; a dark warm center, broader gentle penumbra
  data[i]=72;data[i+1]=49;data[i+2]=31;data[i+3]=Math.round(255*Math.exp(-4*r*r)*(1-smooth(.64,1,r)))
 }
 const tex=new T.DataTexture(data,n,n,T.RGBAFormat);tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;tex.needsUpdate=true;return tex
}
export function studioFootprints(layout){
 const out=[]
 for(const [id,s] of Object.entries(SUPPLIES)){const p=supplyPosition(layout,id);if(!p.stored)out.push({id,x:p.x,z:p.z,width:s.half*2.65,depth:s.depth*2.75,opacity:.35})}
 if(layout.catalog)for(const [id,p] of Object.entries(layout.catalog.items)){const dims=CATALOG[id];if(!dims?.half)continue;out.push({id,x:p.x,z:p.z,width:dims.half*2.6,depth:dims.depth*3,opacity:id==='house'?.42:.30})}
 else{out.push({id:'house',x:.055,z:-.090,width:.165,depth:.104,opacity:.32},{id:'wheel',x:-.14,z:-.10,width:.19,depth:.09,opacity:.31})}
 return out
}
export function createStudioShadows(root,layer){
 const group=new T.Group();group.name='observation-only soft grounding';group.layers.set(layer);root.add(group)
 const tex=studioShadowTexture(),geo=new T.PlaneGeometry(1,1),staticShadows=[],pets=new Map();let signature=''
 function plane(opacity){const m=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,transparent:true,opacity,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1}));m.layers.set(layer);m.rotation.x=-Math.PI/2;m.renderOrder=2;m.raycast=()=>{};group.add(m);return m}
 function remove(o){o.removeFromParent();o.material.dispose()}
 function sync(layout,agents,holding,arranging){
  const key=JSON.stringify(layout),ground=(x,z)=>(hasTerrace(layout)?habitatHeight(x,z):.035)+.0048
  if(key!==signature){for(const o of staticShadows)remove(o);staticShadows.length=0;signature=key;for(const s of studioFootprints(layout)){const m=plane(s.opacity);m.position.set(s.x,ground(s.x,s.z),s.z);m.scale.set(s.width,s.depth,1);staticShadows.push(m)}}
  group.visible=!arranging
  const present=new Set()
  for(const a of agents||[]){present.add(a.id);const p=root.children.find(o=>o.name===a.id&&o.userData.coat);if(!p)continue
   let m=pets.get(a.id);if(!m){m=plane(.52);pets.set(a.id,m)}
   const y=ground(p.position.x,p.position.z),distance=p.position.y-y
   m.visible=!(a.behavior==="sleep"&&p.userData.sleepStamp)&&p.visible&&a.id!==holding&&!a.tube&&a.wheelPhase==null&&distance<.035
   if(m.visible){m.position.set(p.position.x,y,p.position.z);const age=p.scale.x||.58;m.scale.set(.095*age,.124*age,1);m.rotation.set(-Math.PI/2,0,-(a.heading||0));m.material.opacity=.54*(1-clamp(distance/.035,0,1))}
  }
  for(const [id,m] of pets)if(!present.has(id)){remove(m);pets.delete(id)}
 }
 return {group,sync,dispose(){group.removeFromParent();for(const m of group.children)m.material.dispose();geo.dispose();tex.dispose()},get count(){return group.children.length}}
}
// Frame-rate-independent exponential tracking, with a maximum distance
// per update and no snapping on long frames. A hidden target stays put.
export function followAmount(dt,seconds=.24){return 1-Math.exp(-clamp(dt,0,.10)/seconds)}
export function trackPoint(current,target,dt,maxSpeed=1.1){
 const delta=target.clone().sub(current),distance=delta.length();if(distance<1e-8)return current.clone()
 return current.clone().addScaledVector(delta,Math.min(followAmount(dt),maxSpeed*clamp(dt,0,.10)/distance))
}
