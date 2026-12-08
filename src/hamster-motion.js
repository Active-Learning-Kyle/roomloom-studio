// A conservative, local floor-navigation envelope. The hamster (including
// ears, paws and its turning circle) never enters obstacles or the wall.
export const HAMSTER_RADIUS=.045
export const BEDDING_Y=.035
export const HABITAT={x:[-.226,.226],z:[-.129,.129]}
export const HABITAT_STATIONS={wheel:{x:-.159,z:-.101,y:.055},food:{x:.075,z:-.111},drink:{x:-.045,z:-.077},bottle:{x:-.055,z:-.108}}
import {TUBE_OBSTACLES} from './hamster-tube-route.js'
export const HABITAT_OBSTACLES=[
 {name:'wheel stand',x:[-.240,-.078],z:[-.137,-.0675]},
 {name:'food bowl',x:[.038,.112],z:[-.145,-.074]},
 {name:'wood hide',x:[.133,.222],z:[-.129,-.070]},
 {name:'water bottle base',x:[-.075,-.025],z:[-.127,-.075]},
 {name:'carousel west pier',x:[-.066,-.0525],z:[.138,.153]},
 {name:'carousel east pier',x:[.0525,.066],z:[.138,.153]},
 {name:'decorative sweet shop',x:[-.122,-.070],z:[.111,.151]},
 {name:'sandbox rim',x:[.068,.126],z:[.104,.151]},...TUBE_OBSTACLES
]
export function safeHamsterPoint(x,z,radius=HAMSTER_RADIUS,obstacles=HABITAT_OBSTACLES){
 const margin=radius+.003
 return x>=HABITAT.x[0]+margin&&x<=HABITAT.x[1]-margin&&z>=HABITAT.z[0]+margin&&z<=HABITAT.z[1]-margin&&
  obstacles.every(o=>x<=o.x[0]-margin||x>=o.x[1]+margin||z<=o.z[0]-margin||z>=o.z[1]+margin)
}
// Exact segment/expanded-rectangle intersection, rather than sampling,
// so a grazing trajectory cannot slip through an obstacle corner.
export function safeHamsterPath(a,b,radius=HAMSTER_RADIUS,obstacles=HABITAT_OBSTACLES){
 const margin=radius+.003
 if(!safeHamsterPoint(...a,radius,obstacles)||!safeHamsterPoint(...b,radius,obstacles))return false
 for(const o of obstacles){
  let enter=0,leave=1
  for(const [k,key] of [[0,'x'],[1,'z']]){
   const lo=o[key][0]-margin-.0001,hi=o[key][1]+margin+.0001,d=b[k]-a[k]
   if(Math.abs(d)<1e-12){if(a[k]<lo||a[k]>hi){enter=2;break}}
   else{const t1=(lo-a[k])/d,t2=(hi-a[k])/d;enter=Math.max(enter,Math.min(t1,t2));leave=Math.min(leave,Math.max(t1,t2));if(enter>leave)break}
  }
  if(enter<=leave)return false
 }
 return true
}
const spots=[]
for(let x=-.17;x<=.17+.001;x+=.034)for(let z=-.075;z<=.075+.001;z+=.025)if(safeHamsterPoint(x,z))spots.push([x,z])
export function createHamsterMotion(seed=601){
 let s=seed>>>0
 const random=()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}
 let x=0,z=0,heading=0,target=null,pause=.8,clock=0,steps=0,speed=.073
 return {advance(dt){
  dt=Math.max(0,Math.min(.1,dt||0));clock+=dt
  let walking=false
  if(pause>0)pause=Math.max(0,pause-dt)
  else{
   if(!target){
    const candidates=spots.filter(p=>Math.hypot(p[0]-x,p[1]-z)>.043&&safeHamsterPath([x,z],p))
    if(candidates.length){target=candidates[Math.floor(random()*candidates.length)];speed=.062+.036*random()}
    else pause=.5
   }
   if(target){
    const dx=target[0]-x,dz=target[1]-z,dist=Math.hypot(dx,dz),angle=Math.atan2(dx,dz)
    const delta=Math.atan2(Math.sin(angle-heading),Math.cos(angle-heading)),turn=Math.sign(delta)*Math.min(Math.abs(delta),dt*5.6)
    heading+=turn
    if(Math.abs(delta)<.27){
     const step=Math.min(dist,speed*dt)
     if(dist>.0001){const nx=x+dx/dist*step,nz=z+dz/dist*step;if(safeHamsterPoint(nx,nz)){x=nx;z=nz;walking=true;steps+=step*130}else{target=null;pause=.4}}
     if(dist<.002||step>=dist){target=null;pause=.35+random()*1.45}
    }
   }
  }
  return {x,z,heading,walking,bob:walking?.0015*Math.sin(steps):.0007*Math.sin(clock*3),stride:steps,clock}
 }}
}
