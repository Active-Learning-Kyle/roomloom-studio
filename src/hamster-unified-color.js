import * as T from 'three'
import {breedSpec} from './hamster-appearance.js'
import {palettes,smoothstep} from './hamster-sculpt-spec.js'
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export function appearanceColors(spec,color,positions,profile){
 const look=breedSpec(profile.breed),pattern=look.pattern||'plain'
 const [coat,dorsal,bellyColor,cheek]=palettes[color].map(x=>new T.Color(x)),pink=new T.Color('#d9a49d'),out=new Uint8Array(positions.count*3)
 for(let i=0;i<positions.count;i++){
  const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i),abs=Math.abs(x),upright=spec.pose==='upright'
  const front=upright?smoothstep(-.12,1.34,z):1-smoothstep(1.28,2.7,y),belly=upright?front*(1-smoothstep(3.7,5.45,y)):front*(1-smoothstep(1.4,2.75,y))
  // Paint organic three-dimensional markings, not vertical stripes
  // accidentally extruded through the entire head and torso.
  const patch=(cx,cy,cz,rx,ry,rz)=>Math.exp(-((x-cx)**2/rx**2+(y-cy)**2/ry**2+(z-cz)**2/rz**2))
  const noise=.045*Math.sin(x*8+y*6+z*9)*Math.sin(y*9-z*7)
  const face= Math.exp(-(((abs-.9)*.8)**2+((y-(upright?4.85:2.26))*1.28)**2+((z-(upright?2.12:2.89))*.85)**2))*.90
  const back=upright?(1-smoothstep(-1.2,.2,z))*.62:smoothstep(2.72,3.9,y)*(1-smoothstep(1.1,2.8,z))*.65
  let c=coat.clone().lerp(dorsal,back).lerp(bellyColor,Math.max(belly,face)).lerp(cheek,face*.10)
  if(color==='piebald'){
   const spot=Math.max(patch(-1.55,2.35,-1.8,2.15,1.8,1.65),patch(2.0,3.5,.95,1.45,1.45,1.75),patch(-1.35,5.9,.92,1.38,1.32,1.55))
   const patches=smoothstep(.46,.68,spot+.06*Math.sin(x*6.2+z*4.3+y*2.1));c=bellyColor.clone().lerp(coat.clone().lerp(dorsal,back*.4),patches*(1-.6*belly))
  }
  // Surface colours follow the actual sculpt's local coordinates; face,
  // paws, belly and body stripes remain attached through animated poses.
  const dorsalMask=upright?(1-smoothstep(-.38,.25,z))*smoothstep(1.2,2.5,y):smoothstep(2.45,3.35,y)*(1-smoothstep(1.8,3.0,z))
  const stripe=(1-smoothstep(.17,.53,abs))*dorsalMask
  const flank=Math.exp(-((abs-1.46)**2*4.8))*dorsalMask*.9
  const faceFront=upright?smoothstep(.8,1.9,z)*smoothstep(4.1,5.4,y):smoothstep(1.2,2.5,z)
  const brows=Math.exp(-((abs-1.05)**2*3.7+(y-(upright?6.03:3.48))**2*5.2+(z-(upright?1.77:2.59))**2*2.4))
  const white=new T.Color('#faf1e3'),dark=new T.Color('#463831'),ink=new T.Color('#2f2a28')
  if(pattern==='dorsal'||pattern==='triple')c.lerp(dorsal.clone().lerp(dark,.44),Math.min(1,stripe*.95+(pattern==='triple'?flank*.86:0)))
  if(pattern==='pudding')c.lerp(new T.Color('#dfb86a'),Math.min(.72,dorsalMask*.65+smoothstep(5.6,7.0,y)*.35)).lerp(white,belly*.25+face*.09)
  if(pattern==='tea')c.lerp(new T.Color('#a68a70'),Math.min(.65,dorsalMask*.62+smoothstep(5.0,6.5,y)*.43)).lerp(white,face*.16)
  if(pattern==='silvercrest')c.lerp(new T.Color('#7d8587'),Math.min(.62,dorsalMask*.60+smoothstep(5.8,7.0,y)*.18)).lerp(white,faceFront*.55)
  if(pattern==='snow')c.lerp(white,.50).lerp(new T.Color('#e6d8ca'),dorsalMask*.11)
  if(pattern==='golden')c.lerp(new T.Color('#be7938'),dorsalMask*.24).lerp(white,belly*.36)
  if(pattern==='shadow'||pattern==='darksolid')c=coat.clone().lerp(dorsal,dorsalMask*.70).lerp(bellyColor,belly*(pattern==='darksolid'?.12:.27)).lerp(cheek,face*.13)
  if(pattern==='amber')c.lerp(new T.Color('#865326'),dorsalMask*.49).lerp(new T.Color('#e6ae65'),faceFront*.20)
  if(pattern==='chocolate')c.lerp(new T.Color('#684334'),dorsalMask*.30).lerp(new T.Color('#c29479'),belly*.17)
  if(pattern==='cow'){
   const mask=Math.max(patch(-1.28,5.65,1.8,1.45,1.5,1.8),patch(2.18,2.7,-.65,1.55,1.65,1.55),patch(-1.83,1.75,-1.25,1.4,1.3,1.7),patch(1.45,6.20,-.3,1.45,1.35,1.5))
   const blaze=(1-smoothstep(.32,.68,abs))*faceFront
   c=white.clone().lerp(coat.clone().lerp(ink,.55),smoothstep(.41,.60,mask+noise)*(1-.89*blaze))
  }
  if(pattern==='spots'){
   const mask=Math.max(patch(-1.65,5.6,1.05,1.0,.88,1.05),patch(1.52,6.18,.0,.98,.78,1.15),patch(-2.35,2.1,-.4,1.25,.98,1.2),patch(2.16,3.0,.98,1.0,.93,1.1),patch(.65,1.55,-2.05,1.0,.78,1.0))
   c=white.clone().lerp(dorsal,smoothstep(.40,.60,mask+noise))
  }
  if(pattern==='brow'||pattern==='pale-brow'||pattern==='robo'||pattern==='creamface'||pattern==='dwarf'){
   const strength=pattern==='pale-brow'?.45:pattern==='robo'?1:pattern==='brow'?.90:.68
   c.lerp(white,Math.min(.96,brows*strength+faceFront*belly*.42+(pattern==='creamface'?faceFront*.22:0)))
   if(pattern==='robo')c.lerp(new T.Color('#b8884f'),dorsalMask*.20)
  }
  if(pattern==='violet')c.lerp(new T.Color('#6e657b'),dorsalMask*.32).lerp(white,face*.13)
  if(pattern==='satin')c.lerp(new T.Color('#c69655'),dorsalMask*.42).lerp(white,belly*.15)
  if(pattern==='tricolor'){
   const blaze=(1-smoothstep(.31,.70,abs))*faceFront,amberMask=Math.max(patch(-1.4,6.0,.75,1.6,1.4,1.8),patch(2.2,2.2,-.2,1.9,1.7,1.9)),darkMask=Math.max(patch(1.4,5.7,1.7,1.25,1.65,1.25),patch(-2.1,2.7,-.8,1.75,1.6,1.7))
   c=white.clone().lerp(coat,smoothstep(.36,.61,amberMask+noise)*(1-.85*blaze))
   c.lerp(ink,smoothstep(.38,.60,darkMask+noise)*(1-.94*blaze))
  }
  if(pattern==='blackbelly')c.lerp(ink,belly*.82)
  if(pattern==='longcrest')c.lerp(new T.Color('#77706a'),dorsalMask*.48).lerp(white,faceFront*.28+belly*.24)
  
  c.multiplyScalar(1+.025*Math.sin(x*28+y*32+z*13)*Math.sin(z*41-y*17));out.set(c.toArray().map(v=>Math.round(clamp(v,0,1)*255)),i*3)
 }
 return out
}
