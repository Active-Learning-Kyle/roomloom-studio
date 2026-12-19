import {waypoints,steer} from './hamster-waypoints.js'
import {chooseSleepPose} from './hamster-sleep-traits.js'
import {waterOutlet,drinkPoint,selectRefillResidents} from './hamster-supply.js'
import {customLayout,hasFeature,hasTube,hasTerrace,modulePoint,customTunnel,moduleYaw,rotatedPoint} from './hamster-catalog.js'
// Virtual movement and collision planner. Managed life events are owned by
// the separate fictional calendar, not by movement or rendering.
import {HAMSTER_RADIUS,BEDDING_Y,HABITAT_STATIONS,safeHamsterPoint,safeHamsterPath} from './hamster-motion.js'
import {TUBE_GATES,TUBE_TRAVEL_LENGTH,tubeTravelPose} from './hamster-tube-route.js'
import {habitatFootPose,habitatTier,PARK_STATIONS,PICKUP_PAD} from './hamster-habitat-terrain.js'
import {habitatObstacles,displayScale,lifeStage,DEFAULT_LAYOUT,SUPPLIES,supplyPosition,copyLayout,waterLayoutOutlet} from './hamster-care.js'
const GAP=.007,BABY_SCALE=.57,MAX_BABIES=2
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),wrap=x=>Math.atan2(Math.sin(x),Math.cos(x))
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),distance3=(a,b)=>Math.hypot(a.x-b.x,(a.y??BEDDING_Y)-(b.y??BEDDING_Y),a.z-b.z)
const sep=(a,b)=>a.radius+(b.radius??HAMSTER_RADIUS)+GAP
const turnTo=(a,angle,step)=>{a.heading+=clamp(wrap(angle-a.heading),-step,step)}
const cache=new Map()
function spots(radius,obstacles,localCache=cache){
 // Quantize only the candidate-node cache; exact collision and path tests
 // still use each animal's actual radius (conservative final checks).
 radius=Math.floor(radius*2000+1e-8)/2000
 if(localCache.has(radius))return localCache.get(radius)
 const list=[]
 for(let x=-.194;x<=.195;x+=.019)for(let z=-.094;z<=.095;z+=.019)if(safeHamsterPoint(x,z,radius,obstacles))list.push({x:+x.toFixed(5),z:+z.toFixed(5)})
 // A deliberate unobstructed cross-cage lane joins both ramps. It is
 // narrower than a coarse grid cell in places, so include it exactly.
 for(let x=-.172;x<=.173;x+=.018)for(const z of [-.012,-.019,-.024,.079])if(safeHamsterPoint(x,z,radius,obstacles))list.push({x:+x.toFixed(5),z})
 for(const p of [...TUBE_GATES,{x:-.159,z:-.012},{x:-.14,z:-.012},{x:.14,z:-.012},{x:0,z:-.012}])if(safeHamsterPoint(p.x,p.z,radius,obstacles))list.push({...p})
 const wall=obstacles?.find(o=>o.name==='custom tunnel north');if(wall){const cx=(wall.x[0]+wall.x[1])/2,z=(wall.z[0]+wall.z[1])/2+.035;for(let x=cx-.080;x<=cx+.081;x+=.020)if(safeHamsterPoint(x,z,radius,obstacles))list.push({x,z})}
 if(localCache.size>100)localCache.clear();localCache.set(radius,list);return list
}
const phaseWeights=['explore','rest','eat','explore','drink','wheel','play','rest','tube','tube','terrace','terrace']
function pathTo(agent,goal,peers,obstacles,localCache){
 const allowed=p=>peers.every(q=>dist(p,q)>=sep(agent,q))
 const clear=(a,b)=>safeHamsterPath([a.x,a.z],[b.x,b.z],agent.radius,obstacles)&&peers.every(q=>{
  const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((q.x-a.x)*dx+(q.z-a.z)*dz)/(dx*dx+dz*dz||1),0,1)
  return Math.hypot(a.x+t*dx-q.x,a.z+t*dz-q.z)>=sep(agent,q)
 })
 if(!allowed(goal)||!safeHamsterPoint(goal.x,goal.z,agent.radius,obstacles))return null
 if(clear(agent,goal))return [goal]
 const nodes=spots(agent.radius,obstacles,localCache).filter(allowed),queue=[agent],seen=new Set([agent]),parent=new Map()
 while(queue.length){
  const p=queue.shift();if(clear(p,goal)){let a=p,route=[goal];while(a!==agent){route.unshift(a);a=parent.get(a)}return route}
  for(const n of nodes){if(seen.has(n)||dist(p,n)>.058||!clear(p,n))continue;seen.add(n);parent.set(n,p);queue.push(n)}
 }
 return null
}
export function createSocialHabitat(seed=601,options={}){
 const managed=!!options.managed,physical=managed&&!!options.physicalSupply,localCache=new Map();let layout=copyLayout({...DEFAULT_LAYOUT,...options.layout}),obstacles=managed?habitatObstacles(layout):undefined
 const targets={food:{...supplyPosition(layout,'food')},drink:physical?(waterLayoutOutlet(layout)||waterOutlet(layout.water,supplyPosition(layout,'water').z)):{...supplyPosition(layout,'water'),x:layout.water+.01,z:supplyPosition(layout,'water').z+.031},wheel:{x:-.159,z:-.012}}
 let housePoint={x:.177,z:-.100,turn:0};let wheelYaw=0,hideYaw=0,wheel={...HABITAT_STATIONS.wheel},hideGate={x:.177,z:-.018},hideBed={x:.177,z:-.100,y:BEDDING_Y},gates=TUBE_GATES,parks=PARK_STATIONS;
 function config(){if(!customLayout(layout)){housePoint={x:.177,z:-.100,turn:0};return}gates=hasTube(layout)?TUBE_GATES:[];const w=modulePoint(layout,'wheel'),h=modulePoint(layout,'house');wheelYaw=moduleYaw(w);hideYaw=moduleYaw(h);housePoint=h;wheel={x:w.x,z:w.z,y:.055};targets.wheel=rotatedPoint(w,0,.084);hideGate=hasFeature(layout,'house')?rotatedPoint(h,0,.08):{x:0,z:-.025};hideBed={x:h.x,z:h.z,y:BEDDING_Y};parks={...(hasTerrace(layout)?{bridge:PARK_STATIONS.bridge}:{}),...(hasFeature(layout,'sand')?{sandpit:modulePoint(layout,'sand')}:{}),...(customTunnel(layout)?{tunnel:customTunnel(layout)}:{})}}
 config();
 const pose=(x,z,heading,scale)=>hasTerrace(layout)?habitatFootPose(x,z,heading,scale):{y:BEDDING_Y,tier:0,up:[0,1,0],tangent:[Math.sin(heading),0,Math.cos(heading)],right:[Math.cos(heading),0,-Math.sin(heading)]};
 const tier=(x,z)=>hasTerrace(layout)?habitatTier(x,z):0;
 const pointsFor=r=>spots(r,obstacles,localCache),routeTo=(a,b,c)=>pathTo(a,b,c,obstacles,localCache),isSafe=(x,z,r)=>safeHamsterPoint(x,z,r,obstacles)
 let drinkReservation=null;let pairing=null,pairSignature='',pairStartedAt=0,lastSocial=0,arranging=false,held=null;let rng=seed>>>0,clock=0,wheelOwner=null,wheelAngle=0,carouselAngle=0,tubeOwner=null,hideOwner=null,unlocks=0,loopCount=0,fullLoopCount=0,nextBaby=null,turnDirection=0
 const random=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296}
 const babyTimes=options.babyTimes??[70+random()*22,190+random()*35]
 nextBaby=babyTimes[0]
 function animal(id,color,role,scale,x,z,heading){return {id,color,role,scale,radius:HAMSTER_RADIUS*scale,x,z,y:pose(x,z,heading,scale).y,heading,rng:(random()*4294967296)>>>0,pace:.88+random()*.24,restScale:.8+random()*.55,behavior:'rest',phase:'idle',remain:.6+random()*.45,route:[],hunger:10+random()*6,thirst:8+random()*6,stride:0,blocked:0,wheelPhase:null,hidePhase:null,tubePhase:null,tube:null,tubeDistance:0,tubeLoops:0,fullLoops:0,nextTube:4+random()*5,nextWheel:9+random()*12,nextSocial:12+random()*32,nextPark:28+(id.length%13),parkIndex:id.length%3,lastTouch:-99,visits:{},goal:null,partnerId:null,playTrips:0,face:null,partnerLast:null,returnWait:0}}
 const pendingPlacement=new Map()
 const agents=managed?[]:[animal('hamster-gray','gray','father',1,-.140,-.012,.28),animal('hamster-white','white','mother',1,.140,-.012,-.4)]
 const alive=()=>agents,available=a=>agents.filter(p=>p!==a)
 const rand=a=>{a.rng=(Math.imul(a.rng,1664525)+1013904223)>>>0;return a.rng/4294967296}
 const ghost=(p,a)=>({x:p.x,z:p.z,y:BEDDING_Y,radius:a.radius,reserve:true})
 function navigationPeers(agent,allowTube=false){
  // High parts of the tube are above the free floor. Keep both portals
  // reserved throughout entry, traversal and return; floor pets cannot jam them.
  const peers=available(agent).filter(p=>!(p.tubePhase==='traversing'&&p.y>.145))
  const w=agents.find(p=>p.id===wheelOwner),t=agents.find(p=>p.id===tubeOwner)
  if(managed)for(const p of available(agent))if((agent.refillInterest||p.refillInterest)&&['eat','drink'].includes(p.behavior)&&['travel','align'].includes(p.phase)&&p.goal&&dist(agent,p.goal)>=sep(agent,p))peers.push(ghost(p.goal,p))
  if(w&&w!==agent&&w.goal)peers.push(ghost(w.goal,w))
  if(t&&t!==agent)for(const p of gates)peers.push(ghost(p,t))
  if(managed&&!t&&!allowTube)for(const p of gates)if(dist(agent,p)>=agent.radius+.027+GAP)peers.push(ghost(p,{radius:.027}))
  const h=agents.find(p=>p.id===hideOwner);if(h&&h!==agent&&!agent.nurseryYield)peers.push(ghost(hideGate,h))
  const holding=held&&agents.find(p=>p.id===held.id);if(holding&&holding!==agent&&held.pad&&dist(agent,held.pad)>=sep(agent,holding))peers.push(ghost(held.pad,holding))
  return peers
 }
 function canOccupy(a,p,peers=navigationPeers(a)){return isSafe(p.x,p.z,a.radius)&&peers.every(q=>dist(p,q)>=sep(a,q))}
 function spawnIfReady(){
  if(managed||unlocks>=MAX_BABIES||clock<nextBaby||tubeOwner||wheelOwner||hideOwner)return
  // One bounded, game-time cosmetic arrival; no model is made until it has
  // a safe position on the bedding. No birth/biological simulation occurs.
  const dummy={radius:HAMSTER_RADIUS*BABY_SCALE},points=pointsFor(dummy.radius).filter(p=>agents.every(a=>dist(p,a)>=sep(dummy,a)+.006))
  if(!points.length){nextBaby=clock+5;return}
  const p=points[Math.floor(random()*points.length)],r=random(),color=r<.17?'gold':r<.59?'white':'gray'
  unlocks++;const baby=animal('hamster-baby-'+unlocks,color,'baby',BABY_SCALE,p.x,p.z,random()*Math.PI*2);baby.nextTube=clock+8+random()*10;agents.push(baby)
  nextBaby=unlocks<MAX_BABIES?Math.max(clock+25,babyTimes[unlocks]):Infinity
 }
 function waking(a){
  a.behavior='wake';a.phase='idle';a.remain=a.sleepPose==='belly'?1.14:.75;a.route=[];a.face=null
 }
 function supplyContact(a,kind,point){
  const id=kind==='eat'?'food':'water',p=supplyPosition(layout,id),d=SUPPLIES[id]
  if(!managed)return dist(point,targets[kind==='eat'?'food':'drink'])<.11
  if(p.stored)return false
  if(physical&&kind==='drink'){const exact=drinkPoint(targets.drink,a.scale);return dist(point,exact)<=.006&&isSafe(point.x,point.z,a.radius)}
  // Approach the physical rim/nozzle from a legal floor position.
  const edge=Math.hypot(Math.max(0,Math.abs(point.x-p.x)-d.half),Math.max(0,Math.abs(point.z-p.z)-d.depth))
  return edge<=a.radius+(a.snack&&kind==='eat'?.008:.020)
 }
 function startRoute(agent,target,behavior){
  if(!floorFree(agent))return false
  const peers=navigationPeers(agent),route=routeTo(agent,target,peers)
  if(!route||!route.length)return false
  if(['travel','align'].includes(agent.phase))cancelTravel(agent)
  agent.goal={...target};agent.route=route;agent.behavior=behavior;agent.phase='travel';agent.blocked=0;agent.face=null;agent.partnerId=null
  return true
 }
 function parkRoute(a,which){
  const p=parks[which];if(!p)return false
  if(startRoute(a,p,which)){a.requestedPark=null;a.nextPark=clock+85+rand(a)*65;return true}
  a.nextPark=clock+6;return false
 }
 function scurry(a){
  const peers=navigationPeers(a),from={x:a.x,z:a.z},places=pointsFor(a.radius).filter(p=>dist(p,from)>.052&&dist(p,from)<.16&&canOccupy(a,p,peers))
  places.sort((p,q)=>dist(q,from)-dist(p,from))
  for(const p of places.slice(0,22))if(startRoute(a,p,'scurry')){a.scurryPending=false;return true}
  a.scurryPending=false;return false
 }
 function holdRoute(a){
  const h=held;if(!h||h.id!==a.id)return false
  for(const p of [{...PICKUP_PAD},{x:-.035,z:.088},{x:.035,z:.088},{x:0,z:.078}]){
   if(startRoute(a,p,'pickup')){h.pad={...p};h.status='approach';return true}
  }
  h.status='waiting';h.pad=null;h.retryAt=clock+.65;return false
 }
 function choose(agent){if(drinkReservation===agent.id)drinkReservation=null;
  if(agent.behavior==='sleep'&&agent.phase==='perform'){waking(agent);return}
  if(held?.id===agent.id&&['waiting','waking'].includes(held.status)){if(clock>=(held.retryAt||0)&&holdRoute(agent))return;agent.phase='idle';agent.behavior='rest';agent.remain=.65;return}
  if(agent.scurryPending&&!agent.snack){if(scurry(agent))return}
  if(agent.requestedPark&&!agent.snack){const which=agent.requestedPark;agent.requestedPark=null;if(parkRoute(agent,which))return}
  if(agent.guideAwaiting&&floorFree(agent)&&!agent.snack&&agent.hunger<86&&agent.thirst<86&&!(pairing&&[pairing.father,pairing.mother].includes(agent.id))){agent.behavior='sniff';agent.phase='perform';agent.remain=.85;agent.face=null;agent.route=[];return}
  const r=()=>rand(agent),peers=navigationPeers(agent),safePoints=pointsFor(agent.radius).filter(p=>canOccupy(agent,p,peers))
  if(!safePoints.length){agent.phase='idle';agent.remain=.5;return}
  const bonded=managed&&pairing?.phase==='courtship'&&[pairing.father,pairing.mother].includes(agent.id)
  const nesting=managed&&pairing?.phase==='nesting'&&pairing.mother===agent.id
  let behavior=agent.hunger>22?'eat':agent.thirst>25?'drink':phaseWeights[Math.floor(r()*phaseWeights.length)]
  if(!tubeOwner&&!wheelOwner&&!hideOwner&&agent.hunger<25&&agent.thirst<27){const tubeDue=clock>=agent.nextTube,wheelDue=clock>=agent.nextWheel;if(tubeDue&&wheelDue)behavior=managed?'tube':r()<.50?'tube':'wheel';else if(tubeDue)behavior='tube';else if(wheelDue)behavior='wheel'}
  if(customLayout(layout)){if(behavior==='tube'&&!hasTube(layout))behavior=hasFeature(layout,'wheel')?'wheel':'explore';if(behavior==='wheel'&&!hasFeature(layout,'wheel'))behavior='explore';if(behavior==='terrace'&&!hasTerrace(layout))behavior='explore';}
  if(managed&&!agent.refillInterest&&!bonded&&!nesting&&!agent.snack&&agent.hunger<21&&agent.thirst<24&&!['tube','wheel'].includes(behavior)&&clock>=agent.nextPark&&Object.keys(parks).length){
   const order=Object.keys(parks),which=order[agent.parkIndex++%order.length];if(parkRoute(agent,which))return
  }
  if(managed&&!agent.refillInterest&&agent.hunger<21&&agent.thirst<24&&behavior!=='tube'&&behavior!=='wheel'&&!bonded&&!nesting&&!agent.snack&&(clock<agent.nextSocial||!available(agent).some(p=>floorFree(p)&&p.behavior!=='sleep'))&&r()<.91){agent.behavior='sleep';agent.face=null;agent.route=[];agent.remain=(34+r()*30)*agent.restScale;
   agent.sleepPose=chooseSleepPose(r);agent.sleepBuddy=null;
   // Prefer an existing settled sleeper when there is a legal, reachable
   // adjacent location. Everyone remains independent and may wake alone.
   const buddies=available(agent).filter(p=>floorFree(p)&&p.behavior==='sleep'&&p.phase==='perform'&&p.remain>8&&tier(p.x,p.z)===tier(agent.x,agent.z)).sort((a,b)=>dist(agent,a)-dist(agent,b));
   for(const buddy of buddies){const nearby=safePoints.filter(p=>dist(p,buddy)<sep(agent,buddy)+.025&&dist(p,agent)>.012&&tier(p.x,p.z)===tier(buddy.x,buddy.z)&&gates.every(g=>dist(p,g)>agent.radius+.031)).sort((a,b)=>dist(a,buddy)-dist(b,buddy));for(const p of nearby){const route=routeTo(agent,p,peers);if(route){agent.sleepBuddy=buddy.id;agent.goal={...p};agent.route=route;agent.phase='travel';agent.blocked=0;return}}}
   const restSpots=safePoints.filter(p=>dist(p,agent)>.024&&dist(p,agent)<.069&&tier(p.x,p.z)===tier(agent.x,agent.z)&&gates.every(g=>dist(p,g)>agent.radius+.031)).sort((a,b)=>dist(a,agent)-dist(b,agent))
   for(const p of restSpots){const route=routeTo(agent,p,peers);if(route){agent.goal={...p};agent.route=route;agent.phase='travel';agent.blocked=0;return}}
   agent.phase='perform';return}
  if(managed&&!bonded&&!nesting&&agent.hunger<21&&agent.thirst<24&&clock>=agent.nextSocial&&!['tube','wheel'].includes(behavior)&&available(agent).some(p=>floorFree(p)&&p.behavior!=='sleep')){behavior='play';agent.nextSocial=clock+26+r()*35}
  if(bonded)behavior='courtship'
  if(nesting)behavior='nesting'
  if(managed&&agent.snack&&!bonded&&!nesting)behavior='eat'
  if(managed&&agent.refillInterest&&clock>=agent.refillInterest.due&&clock<agent.refillInterest.expires&&!bonded&&!nesting)behavior=agent.refillInterest.kind
  if(customLayout(layout)&&!agent.snack&&!bonded&&!nesting&&behavior==='explore'&&tier(agent.x,agent.z)===0&&r()<.18){agent.phase='perform';agent.behavior='burrow';agent.remain=3.4;agent.digStart=clock;return}
  if(physical&&behavior==='drink'&&drinkReservation&&drinkReservation!==agent.id)behavior='explore';
  if(managed&&((behavior==='eat'&&supplyPosition(layout,'food').stored)||(behavior==='drink'&&supplyPosition(layout,'water').stored)))behavior='explore'
  if(!agent.snack&&!agent.refillInterest&&(agent.role==='baby'||customLayout(layout))&&hasFeature(layout,'house')&&!hideOwner&&!tubeOwner&&!wheelOwner&&(!managed||behavior!=='tube')&&r()<.18)behavior='hide'
  agent.partnerId=null;agent.playTrips=0;agent.face=null;agent.partnerLast=null
  let goal=null,route=null,next=behavior
  const reach=points=>{for(const p of points){const r=routeTo(agent,p,peers);if(r)return [p,r]}return [null,null]}
  if(behavior==='courtship'){
   const id=pairing.father===agent.id?pairing.mother:pairing.father,p=agents.find(q=>q.id===id)
   if(p&&!p.tubePhase&&!p.wheelPhase&&!p.hidePhase){
    agent.partnerId=p.id
    if(dist(agent,p)<.155&&dist(agent,p)>=sep(agent,p)){agent.behavior='courtship';agent.phase='perform';agent.face=Math.atan2(p.x-agent.x,p.z-agent.z);agent.remain=2.0+r()*1.4;return}
    ;[goal,route]=reach(safePoints.filter(q=>dist(q,p)>sep(agent,p)+.008&&dist(q,p)<.16).sort((a,b)=>dist(a,p)-dist(b,p)))
   }
   if(!goal){agent.phase='perform';agent.behavior='curious';agent.face=p?Math.atan2(p.x-agent.x,p.z-agent.z):agent.heading;agent.remain=.8;return}
  }else if(behavior==='nesting'){
   if(!customLayout(layout)){
   if(dist(agent,hideGate)<.095){agent.behavior='nesting';agent.phase='perform';agent.face=Math.atan2(hideGate.x-agent.x,hideGate.z-agent.z);agent.remain=3+r()*4;return}
   ;[goal,route]=reach(safePoints.filter(p=>dist(p,hideGate)<.125).sort((a,b)=>dist(a,hideGate)-dist(b,hideGate)))
   if(!goal){agent.behavior='nesting';agent.phase='perform';agent.remain=1.2;agent.face=Math.atan2(hideGate.x-agent.x,hideGate.z-agent.z);return}
   }else{
   // A mother must enter the actual shelter. No nearby-floor fallback.
   if(hasFeature(layout,'house')&&(!hideOwner||hideOwner===agent.id)&&!tubeOwner&&!wheelOwner){
    const path=routeTo(agent,hideGate,peers);if(path){goal=hideGate;route=path;hideOwner=agent.id}
   }
   if(!goal){agent.behavior='rest';agent.phase='perform';agent.remain=.65;return}
   }
  }else if(behavior==='tube'&&!tubeOwner&&!wheelOwner&&!hideOwner){
   // Either direction is allowed. Both gates need clearance before a pet
   // reserves the route; other pets see the reservations immediately.
   const allClear=gates.every(p=>available(agent).every(q=>dist(p,q)>=sep(agent,q)))
   const tubePeers=managed?navigationPeers(agent,true):peers
   if(allClear){for(const reverse of [!!turnDirection,!turnDirection]){const gate=TUBE_GATES[reverse?1:0],r=routeTo(agent,gate,tubePeers);if(r){goal=gate;route=r;agent.reverseTube=reverse;tubeOwner=agent.id;turnDirection=reverse?0:1;break}}}
   if(!goal)agent.nextTube=clock+2+r()*3
  }else if(behavior==='hide'&&!hideOwner&&!tubeOwner&&!wheelOwner&&(agent.role==='baby'||nesting||customLayout(layout))){
   const hideRoute=routeTo(agent,hideGate,peers);if(hideRoute){goal=hideGate;route=hideRoute;hideOwner=agent.id}
  }else if(behavior==='terrace'){[goal,route]=reach(safePoints.filter(p=>tier(p.x,p.z)>0).map(p=>({p,k:r()})).sort((a,b)=>a.k-b.k).map(a=>a.p))
  }else if(behavior==='wheel'&&!wheelOwner&&!tubeOwner&&!hideOwner){
   [goal,route]=reach(safePoints.filter(p=>dist(p,targets.wheel)<=(customLayout(layout)?.035:.021)).sort((a,b)=>dist(a,targets.wheel)-dist(b,targets.wheel)));if(!goal)agent.nextWheel=clock+3+r()*6
  }else if(behavior==='eat'||behavior==='drink'){
   const target=targets[behavior==='eat'?'food':'drink'],points=[...safePoints];if(physical&&behavior==='drink')points.unshift(drinkPoint(target,agent.scale))
   if(managed&&(agent.snack||agent.refillInterest)){
    const id=behavior==='eat'?'food':'water',p=supplyPosition(layout,id),d=SUPPLIES[id],m=agent.radius+.004
    // Exact reachable rim positions supplement the coarse navigation grid.
    // Stay outside the object's collision envelope, including corner turns.
    for(const side of [-1,1])for(const f of [-.75,-.35,0,.35,.75]){
     points.push({x:p.x+d.half*f,z:p.z+side*(d.depth+m)},{x:p.x+side*(d.half+m),z:p.z+d.depth*f})
    }
   }
   ;[goal,route]=reach(points.filter(p=>supplyContact(agent,behavior,p)&&canOccupy(agent,p,peers)).sort((a,b)=>dist(a,target)-dist(b,target)))
  }else if(behavior==='play'){
   const all=available(agent).filter(p=>!p.tubePhase&&!p.wheelPhase),moving=all.filter(p=>p.phase==='travel'),partners=moving.length?moving:all
   if(partners.length){const p=partners[Math.floor(r()*partners.length)];agent.partnerId=p.id;agent.partnerLast={x:p.x,z:p.z};[goal,route]=reach(safePoints.filter(q=>dist(q,p)>sep(agent,p)+.008&&dist(q,p)<.18).map(p=>({p,k:r()})).sort((a,b)=>a.k-b.k).map(a=>a.p))}
  }
  if(!goal){next=['rest','explore'].includes(behavior)?behavior:'explore';[goal,route]=reach(safePoints.filter(p=>dist(p,agent)>.027).map(p=>({p,k:r()})).sort((a,b)=>a.k-b.k).map(p=>p.p))}
  if(!goal||!route){agent.phase='idle';agent.behavior='rest';agent.remain=.45+r()*.5;return}
  if(physical&&next==='drink'){drinkReservation=agent.id;agent.drinkReservedAt=clock}
  if(next==='wheel')wheelOwner=agent.id
  if(next!=='play'&&next!=='courtship')agent.partnerId=null
  agent.goal={...goal};agent.route=route;agent.behavior=next;agent.phase='travel';agent.blocked=0
 }
 function finishReturn(a,full){if(full){a.fullLoops++;fullLoopCount++}if(tubeOwner===a.id)tubeOwner=null;a.tubePhase=null;a.tube=null;a.phase='idle';a.behavior='rest';a.remain=.5+rand(a)*.6;a.route=[];a.nextTube=clock+(managed?25:10)+rand(a)*(managed?40:20)}
 function arrival(a){
  a.nurseryYield=false;a.route=[]
  if(a.tubePhase==='returning'){finishReturn(a,true);return}
  a.phase='perform'
  if(a.behavior==='pickup'&&held?.id===a.id){held.status='ready';a.remain=Infinity;a.behavior='held';return}
  if(Object.hasOwn(parks,a.behavior)){a.visits[a.behavior]=(a.visits[a.behavior]||0)+1;a.remain=2.5+rand(a)*3;if(a.behavior==='bridge')a.face=0;return}
  if(a.behavior==='tube'&&tubeOwner===a.id){a.tubePhase='aligning';a.tubeDistance=0;a.tube=null;return}
  if(['hide','nesting'].includes(a.behavior)&&hideOwner===a.id){a.nestingInside=a.behavior==='nesting';a.hidePhase='aligning';a.hideProgress=0;return}
  if(a.behavior==='wheel'&&wheelOwner===a.id){a.wheelPhase='boarding';a.start={x:a.x,z:a.z,y:a.y};a.remain=.7;return}
  if(a.behavior==='eat'||a.behavior==='drink'){
   if(!supplyContact(a,a.behavior,a)){cancelTravel(a);return}
   const t=targets[a.behavior==='eat'?'food':'drink'];a.face=Math.atan2(t.x-a.x,t.z-a.z);a.phase='align';a.remain=.12;return
  }
  resumeActivity(a)
 }
 function resumeActivity(a){
  a.phase='perform';a.supplyElapsed=0;a.supplyUnits=0;a.supplySnack=!!a.snack
  if(a.behavior==='eat'){a.face=Math.atan2(targets.food.x-a.x,targets.food.z-a.z);if(!managed||options.consume?.('food',a.snack?5:physical?0:3,!!a.snack,a.id)){a.hunger=0;a.snack=false;if(a.refillInterest?.kind==='eat')a.refillInterest=a.refillQueue?.shift()||null;a.remain=1.8+rand(a)*2.4}else{a.snack=false;a.behavior='rest';a.remain=2;a.hunger=17}}
  else if(a.behavior==='drink'){a.face=Math.atan2(targets.drink.x-a.x,targets.drink.z-a.z);if(!managed||options.consume?.('water',physical?0:2,false,a.id)){a.thirst=0;if(a.refillInterest?.kind==='drink')a.refillInterest=a.refillQueue?.shift()||null;a.remain=1.3+rand(a)*1.5}else{a.behavior='rest';a.remain=2;a.thirst=20}}
  else if(a.behavior==='nesting'){a.face=Math.atan2(hideGate.x-a.x,hideGate.z-a.z);a.remain=4+rand(a)*3}
  else if(a.behavior==='courtship'){const p=agents.find(q=>q.id===a.partnerId);a.face=p?Math.atan2(p.x-a.x,p.z-a.z):a.heading;a.remain=2.4+rand(a)*1.6}
  else if(a.behavior==='sleep')a.remain=(34+rand(a)*30)*a.restScale
  else if(a.behavior==='rest')a.remain=(2+rand(a)*4)*a.restScale
  else if(a.behavior==='terrace')a.remain=1.2+rand(a)*3.8
  else if(a.behavior==='play')a.remain=.65+rand(a)*.5
  else a.remain=.4+rand(a)*1.2
 }
 function cancelTravel(a){a.nurseryYield=false;if(drinkReservation===a.id)drinkReservation=null;if(wheelOwner===a.id)wheelOwner=null;if(tubeOwner===a.id)tubeOwner=null;if(hideOwner===a.id)hideOwner=null;a.route=[];a.tubePhase=null;a.tube=null;a.phase='idle';a.behavior='rest';a.remain=.5+rand(a)*.6;a.nextTube=Math.max(a.nextTube,clock+3)}
 function walk(a,dt){
  if(a.behavior==='guide'&&orders.state?.call&&(a.hunger>88||a.thirst>88)){cancelGuide(a.id);return false}
  const friend=a.behavior==='play'&&a.partnerId&&agents.find(p=>p.id===a.partnerId)
  if(friend&&a.playTrips<2&&!friend.wheelPhase&&!friend.tubePhase&&a.partnerLast&&dist(friend,a.partnerLast)>.04&&dist(friend,a)>.14){
   a.partnerLast={x:friend.x,z:friend.z};const peers=navigationPeers(a)
   for(const p of pointsFor(a.radius).filter(p=>dist(p,friend)>sep(a,friend)+.008&&dist(p,friend)<.17&&dist(p,a)>.025).sort((p,q)=>dist(p,friend)-dist(q,friend))){const r=routeTo(a,p,peers);if(r){a.goal={...p};a.route=r;a.playTrips++;a.blocked=0;break}}
  }
  const t=a.route[0];if(!t){arrival(a);return false}
  const dx=t.x-a.x,dz=t.z-a.z,d=Math.hypot(dx,dz)
  if(d<1e-8){a.route.shift();if(!a.route.length)arrival(a);return false}
  const angle=Math.atan2(dx,dz),turn=wrap(angle-a.heading);const bend=steer(a,angle,dt,6.5)
  if(!bend)return false
  const speed=bend*(['play','scurry'].includes(a.behavior)||a.behavior==='guide'?.092:.064)*(a.role==='baby'?.78:1)*a.pace*(a.route.length===1&&a.behavior!=='guide'?clamp(d/.024,.30,1):1),step=Math.min(d,dt*speed),p={x:a.x+dx/d*step,z:a.z+dz/d*step}
  if(!canOccupy(a,p)){
   a.blocked+=dt
   if(a.behavior==='guide'&&a.goal){
    if(a.blocked>10){guideFailure=a.id;orders.clear(a.id);return false}
    if(clock>=(a.nextDetour||0)){
     a.nextDetour=clock+.36
     const route=routeTo(a,a.goal,navigationPeers(a))
     if(route?.length)a.route=route
     else {clearCustomPath(a,p);clearCustomPath(a,a.goal)}
    }
    return false
   }
   if(a.blocked>.75){
    if(a.tubePhase==='returning'){a.returnWait+=a.blocked;a.blocked=0;const r=routeTo(a,a.goal,navigationPeers(a));if(r)a.route=r;else if(a.returnWait>14)finishReturn(a,false);else{a.tubePhase='return-wait';a.remain=.35}}

    else if((a.behavior==='eat'||a.behavior==='drink')&&a.goal){
     const r=routeTo(a,a.goal,navigationPeers(a));if(r){a.route=r;a.blocked=0}else cancelTravel(a)
    }else {if(held?.id===a.id&&a.behavior==='pickup'){held.status='waiting';held.pad=null;held.retryAt=clock+.65}cancelTravel(a)}
   }
   return false
  }
  a.x=p.x;a.z=p.z;a.y=pose(a.x,a.z,a.heading,a.scale).y;a.blocked=0;a.stride+=step*135/a.scale
  if(step>=d-1e-8){a.route.shift();if(!a.route.length)arrival(a)}return true
 }
 function updateTube(a,dt){
  if(a.tubePhase==='aligning'){turnTo(a,0,dt*5.5);if(Math.abs(wrap(a.heading))<.09){a.tubePhase='traversing';a.tubeDistance=0}return false}
  if(a.tubePhase==='returning')return walk(a,dt)
  if(a.tubePhase==='return-wait'){
   a.returnWait+=dt;a.remain-=dt
   if(a.remain<=0){a.remain=.35;const r=routeTo(a,a.goal,navigationPeers(a));if(r){a.tubePhase='returning';a.route=r;a.blocked=0}else if(a.returnWait>14)finishReturn(a,false)}return false
  }
  const next=Math.min(TUBE_TRAVEL_LENGTH,a.tubeDistance+dt*(a.role==='baby'?.125:.148)),f=tubeTravelPose(next,a.reverseTube),p={x:f.foot[0],y:f.foot[1],z:f.foot[2]}
  if(available(a).some(q=>distance3(p,q)<sep(a,q)))return false
  a.tubeDistance=next;a.tube=f;Object.assign(a,p);const horizontal=Math.hypot(f.tangent[0],f.tangent[2]);if(horizontal>.08)a.heading=Math.atan2(f.tangent[0],f.tangent[2]);a.stride+=dt*13/a.scale
  if(next>=TUBE_TRAVEL_LENGTH-1e-9){
   a.tubeLoops++;loopCount++;a.tube=null;a.y=BEDDING_Y;a.heading=Math.PI;a.tubePhase='returning';a.phase='travel';a.returnWait=0;a.blocked=0
   const source=TUBE_GATES[a.reverseTube?1:0],r=routeTo(a,source,navigationPeers(a));a.goal={...source};if(r){a.route=r}else{a.tubePhase='return-wait';a.remain=.35}
  }
  return true
 }
 function updateWheel(a,dt){
  if(a.wheelPhase==='boarding'||a.wheelPhase==='leaving'){
   const enter=a.wheelPhase==='boarding',end=enter?wheel:a.goal,t=clamp(1-(a.remain-dt)/.7,0,1),u=t*t*(3-2*t),from=a.start
   const d=enter?u:1-u
   const rise=clamp((d-.05)/.50,0,1)
   const p={x:from.x+(end.x-from.x)*u,z:from.z+(end.z-from.z)*u,y:BEDDING_Y+(wheel.y-BEDDING_Y)*rise*rise*(3-2*rise)+.002*Math.sin(d*Math.PI)}
   if(available(a).some(q=>distance3(p,q)<sep(a,q)))return false
   Object.assign(a,p);turnTo(a,wheelYaw+(enter?(t<.4?Math.PI:Math.PI/2):0),dt*7);a.remain-=dt;a.stride+=dt*7
   if(a.remain<=0){if(enter){Object.assign(a,wheel);a.heading=wheelYaw+Math.PI/2;a.wheelPhase='running';a.remain=4+rand(a)*5}else{a.x=a.goal.x;a.z=a.goal.z;a.y=BEDDING_Y;a.wheelPhase=null;wheelOwner=null;a.nextWheel=clock+(managed?30:18)+rand(a)*(managed?40:30);a.phase='idle';a.remain=.8;a.behavior='rest'}}return true
  }
  if(a.wheelPhase==='running'){turnTo(a,wheelYaw+Math.PI/2,dt*7);a.remain-=dt;a.stride+=dt*9/a.scale;wheelAngle+=dt*2.4;if(a.remain<=0)a.wheelPhase='waiting-exit';return true}
  if(a.wheelPhase==='waiting-exit'&&available(a).every(q=>dist(q,a.goal)>=sep(a,q))){a.wheelPhase='leaving';a.start={...wheel};a.goal={...a.goal,y:BEDDING_Y};a.remain=.7}return false
 }
 function clearNurseryGate(a){
   a.nurseryYield=true;const peers=navigationPeers(a),choices=pointsFor(a.radius).filter(q=>dist(q,hideGate)>.075&&dist(q,a)<.2).sort((q,r)=>dist(q,a)-dist(r,a));
   for(const goal of choices){const path=routeTo(a,goal,peers);if(!path)continue;a.goal=goal;a.route=path;a.phase='travel';a.behavior='explore';a.blocked=0;return true}
   a.nurseryYield=false;a.remain=.4;return false
 }
 function updateHide(a,dt){
  if(a.hidePhase==='nursery-pup'){
   if(hideOwner&&hideOwner!==a.id||pairing?.phase==='nesting')return false;
   hideOwner=a.id;
   const stages=a.nurseryRoute,goal=stages[0];if(!goal){a.hidePhase=null;a.phase='idle';a.behavior='rest';a.remain=.35;if(hideOwner===a.id)hideOwner=null;clearNurseryGate(a);return false}
   const d=dist(a,goal),step=Math.min(d,dt*.035),angle=Math.atan2(goal.x-a.x,goal.z-a.z);turnTo(a,angle,dt*5.2);
   if(Math.abs(wrap(angle-a.heading))>.6&&d>.001)return false;
   const next=d>1e-8?{x:a.x+(goal.x-a.x)*step/d,z:a.z+(goal.z-a.z)*step/d,y:BEDDING_Y}:goal;
   if(available(a).some(q=>distance3(next,q)<sep(a,q))){for(const b of available(a))if(floorFree(b)&&dist(b,hideGate)<.09&&b.phase!=='travel')clearNurseryGate(b);return false;}
   Object.assign(a,next);a.behavior='hide';a.stride+=step*130/a.scale;if(d<=step+1e-8)stages.shift();return step>0
  }
  if(a.hidePhase==='aligning'){turnTo(a,hideYaw+Math.PI,dt*5.2);if(Math.abs(wrap(hideYaw+Math.PI-a.heading))<.10){a.hidePhase='entering';a.hideProgress=0}return false}
  if(a.hidePhase==='inside'){if(a.nestingInside&&pairing?.phase==='nesting'&&pairing.mother===a.id){a.behavior='nesting';return false}a.remain-=dt;if(a.remain<=0){a.hidePhase='turning';a.behavior='hide'}return false}
  if(a.hidePhase==='turning'){turnTo(a,hideYaw,dt*5.2);if(Math.abs(wrap(hideYaw-a.heading))<.10){a.hidePhase='leaving';a.hideProgress=0}return false}
  const bed=a.nestingInside&&housePoint?rotatedPoint(housePoint,0,-.012):hideBed;const enter=a.hidePhase==='entering',from=enter?hideGate:bed,to=enter?bed:hideGate,progress=Math.min(1,a.hideProgress+dt/.99),p={x:from.x+(to.x-from.x)*progress,z:from.z+(to.z-from.z)*progress,y:BEDDING_Y}
  if(available(a).some(q=>distance3(p,q)<(a.nestingInside&&q.hidePhase==='nursery-pup'?a.radius+q.radius+.0002:sep(a,q))))return false
  Object.assign(a,p);a.hideProgress=progress;a.stride+=dt*11/a.scale
  if(progress===1){if(enter){a.hidePhase='inside';a.behavior=a.nestingInside?'nesting':'rest';a.remain=2.5+rand(a)*5*a.restScale}else{const wasNesting=a.nestingInside;a.hidePhase=null;a.nestingInside=false;if(hideOwner===a.id)hideOwner=null;a.phase='idle';a.behavior='rest';a.remain=.45+rand(a)*.8;if(wasNesting)clearNurseryGate(a)}}return true
 }
 function update(a,dt,metabolicDt=dt){
  const metabolism=managed&&a.behavior==='sleep'?.48:1;a.hunger=Math.min(100,a.hunger+metabolicDt*.32*metabolism);a.thirst=Math.min(100,a.thirst+metabolicDt*.38*metabolism)
  if(a.hidePhase)return updateHide(a,dt)
  if(a.tubePhase)return updateTube(a,dt)
  if(a.wheelPhase)return updateWheel(a,dt)
  if(held?.id===a.id&&held.status==='waiting'&&clock>=(held.retryAt||0)){if(a.behavior==='sleep'&&a.phase==='perform'){held.status='waking';waking(a);return false}if(holdRoute(a))return false;a.phase='idle';a.behavior='rest';a.remain=.65;return false}
  if(a.refillInterest){
   const r=a.refillInterest;if(clock>=r.expires)a.refillInterest=a.refillQueue?.shift()||null
   else if(clock>=r.due&&!held&&!a.snack&&!(pairing&&[pairing.father,pairing.mother].includes(a.id))){
    if(a.behavior==='sleep'&&a.phase==='perform'){if((r.kind==='eat'?a.hunger:a.thirst)>21)waking(a)}
    else if(a.phase!=='travel'&&a.phase!=='align'&&!['wake','eat','drink','nesting','courtship'].includes(a.behavior)){a.phase='idle';a.remain=0}
   }
  }
  if(a.touchQueued){a.touchQueued=false;a.scurryPending=true;wake(a,'curious',true)}
  if(physical&&a.behavior==='drink'&&a.phase==='travel'&&clock-(a.drinkReservedAt??clock)>20){cancelTravel(a);return false}
  if(a.phase==='travel')return walk(a,dt)
  if(a.phase==='align'){
   if(!supplyContact(a,a.behavior,a)){cancelTravel(a);return false}
   turnTo(a,a.face,dt*5);if(Math.abs(wrap(a.face-a.heading))<.12){a.remain-=dt;if(a.remain<=0)resumeActivity(a)}
   return false
  }
  if(a.phase==='perform'&&a.face!=null)turnTo(a,a.face,dt*5)
  if(physical&&metabolicDt>0&&a.phase==='perform'&&['eat','drink'].includes(a.behavior)&&!a.supplySnack){
   const id=a.behavior==='eat'?'food':'water';a.supplyElapsed=(a.supplyElapsed||0)+dt;const n=Math.max(0,Math.floor((a.supplyElapsed-(id==='water'?.55:.28))/(id==='food'?.65:.45)));
   while((a.supplyUnits||0)<n){a.supplyUnits=(a.supplyUnits||0)+1;if(!options.consume?.(id,id==='food'?.72:.58,false,a.id)){if(drinkReservation===a.id)drinkReservation=null;a.behavior='rest';a.remain=.7;break}}
  }
  if(a.behavior==='carousel'&&a.phase==='perform'&&a.remain>0){
   const center=PARK_STATIONS.carousel,theta=(a.rideAngle||0)+dt*.62,r=.012
   const p={x:center.x+Math.sin(theta)*r,z:center.z+Math.cos(theta)*r}
   // Move only as far as a regular walking step; the floor is the very
   // same surface used by the model. No ride-controlled teleport.
   const gap=dist(a,p),step=Math.min(gap,dt*.034),next=gap>1e-8?{x:a.x+(p.x-a.x)*step/gap,z:a.z+(p.z-a.z)*step/gap}:p
   if(canOccupy(a,next)&&safeHamsterPath([a.x,a.z],[next.x,next.z],a.radius,obstacles)){const angle=Math.atan2(next.x-a.x,next.z-a.z);turnTo(a,angle,dt*6);a.x=next.x;a.z=next.z;a.stride+=step*135/a.scale;if(gap<.004)a.rideAngle=theta;carouselAngle+=dt*.31;a.remain-=dt;return step>1e-8}
  }
  const p=['play','courtship'].includes(a.behavior)&&a.partnerId&&agents.find(p=>p.id===a.partnerId)
  if(p&&a.phase==='perform')turnTo(a,Math.atan2(p.x-a.x,p.z-a.z),dt*4)
  a.remain-=dt;if(a.remain<=0)choose(a);return false
 }
 function placement(radius,others=agents,avoidGates=true,nearNest=false){
  let best=null,score=-Infinity
  for(let ix=-198;ix<=198;ix+=6)for(let iz=-98;iz<=98;iz+=6){
   const p={x:ix/1000,z:iz/1000};if(!isSafe(p.x,p.z,radius))continue
   if(others.some(q=>dist(p,q)<radius+q.radius+GAP+.001))continue
   if(avoidGates&&gates.some(g=>dist(p,g)<radius+.027+GAP+.002))continue
   const v=Math.min(.2,...others.map(q=>dist(p,q)-q.radius-radius),...gates.map(g=>dist(p,g)*.85))+.005*random()-(nearNest?dist(p,hideGate)*1.8:0)
   if(v>score){best=p;score=v}
  }
  return best
 }
 function makeResidentAgent(p,scale,spot){
  const role=lifeStage(p)==='young'?'baby':p.role==='resident'?'adult':p.role
  const a=animal(p.id,p.color,role,scale,spot.x,spot.z,random()*Math.PI*2);a.lifeStage=lifeStage(p);a.sex=p.sex;a.bond=p.bond;a.breed=p.breed||'classic';a.fur=p.fur||'short';return a
 }
 function insert(p,initial=false,nearNest=false,population=agents.length+1){
  let scale=displayScale(p,population),radius=HAMSTER_RADIUS*scale,spot=placement(radius,agents,true,nearNest)||placement(radius,agents,false,nearNest)
  if(!spot&&initial){scale=Math.min(.47,scale*.85);radius=HAMSTER_RADIUS*scale;spot=placement(radius,agents,true)||placement(radius,agents,false)}
  if(!spot)return false
  agents.push(makeResidentAgent(p,scale,spot));return true
 }
 // Plan an entire invitation against the actual scene. Nothing is inserted
 // until both candidate positions are legal, separated and available.
 function insertResidents(pets){
  if(!managed||!Array.isArray(pets)||pets.length!==2||agents.length+pets.length>30||pets.some(p=>agents.some(a=>a.id===p.id)))return false
  const staged=[],population=agents.length+pets.length
  for(const p of pets){const scale=displayScale(p,population),radius=HAMSTER_RADIUS*scale,others=[...agents,...staged],spot=placement(radius,others,true)||placement(radius,others,false);if(!spot)return false;staged.push(makeResidentAgent(p,scale,spot))}
  agents.push(...staged);return true
 }
 function syncResidents(residents){
  if(!managed)return
  const ids=new Set(residents.map(p=>p.id))
  for(let k=agents.length-1;k>=0;k--)if(!ids.has(agents[k].id)){const a=agents[k];if(held?.id===a.id)held=null;if(wheelOwner===a.id)wheelOwner=null;if(tubeOwner===a.id)tubeOwner=null;if(hideOwner===a.id)hideOwner=null;agents.splice(k,1)}
  for(const p of residents){
   let a=agents.find(q=>q.id===p.id);if(!a){if((pendingPlacement.get(p.id)||0)<=clock){if(insert(p,true,false,residents.length))pendingPlacement.delete(p.id);else pendingPlacement.set(p.id,clock+.8)}continue}
   a.sex=p.sex;a.bond=p.bond;a.breed=p.breed||'classic';a.fur=p.fur||'short';a.lifeStage=lifeStage(p);a.role=a.lifeStage==='young'?'baby':p.role==='resident'?'adult':p.role
   const target=displayScale(p,residents.length),scale=Math.abs(target-a.scale)<.012?target:a.scale+Math.sign(target-a.scale)*.008
   if(!arranging&&!held&&Math.abs(target-a.scale)>.0001&&!a.tubePhase&&!a.hidePhase&&!a.wheelPhase){
    const r=HAMSTER_RADIUS*scale,probe={...a,radius:r}
    if(scale<a.scale||isSafe(a.x,a.z,r)&&navigationPeers(a).every(q=>dist(a,q)>=sep(probe,q))){a.scale=scale;a.radius=r}
   }
  }
 }
 function relocationPlan(next){
  const obs=habitatObstacles(next),plan=new Map(),fixed=agents.filter(a=>!floorFree(a)),free=agents.filter(floorFree),settled=[...fixed.filter(a=>a.y<.145)]
  for(const a of free)if(safeHamsterPoint(a.x,a.z,a.radius,obs)){settled.push(a);plan.set(a.id,{x:a.x,z:a.z})}
  for(const a of free.filter(p=>!plan.has(p.id))){
   let best=null,cost=Infinity
   for(let x=-.198;x<=.199;x+=.006)for(let z=-.098;z<=.099;z+=.006){
    const p={x,z};if(!safeHamsterPoint(x,z,a.radius,obs)||settled.some(q=>dist(p,q)<sep(a,q)+.001)||gates.some(g=>dist(p,g)<a.radius+.027+GAP))continue
    const d=dist(p,a);if(d<cost){cost=d;best=p}
   }
   if(!best)return null
   plan.set(a.id,best);settled.push({...a,...best})
  }
  return plan
 }
 function canLayout(next){if(customLayout(layout)&&JSON.stringify(next.catalog?.items)!==JSON.stringify(layout.catalog?.items)&&agents.some(a=>!floorFree(a)))return false;if(arranging)return !!relocationPlan(next);const obs=habitatObstacles(next);return !agents.some(a=>floorFree(a)&&!safeHamsterPoint(a.x,a.z,a.radius,obs))}
 function applyLayout(next){
  if(!managed||!canLayout(next))return false
  const obs=habitatObstacles(next),plan=arranging?relocationPlan(next):null
  layout=copyLayout(next);obstacles=obs;config();localCache.clear();Object.assign(targets.food,supplyPosition(layout,'food'));Object.assign(targets.drink,physical?(waterLayoutOutlet(layout)||waterOutlet(layout.water,supplyPosition(layout,'water').z)):{x:layout.water+.01,z:supplyPosition(layout,'water').z+.031})
  for(const a of agents)if(floorFree(a)){
   const p=plan?.get(a.id),moved=p&&dist(a,p)>1e-7
   if(moved){Object.assign(a,p);a.y=pose(a.x,a.z,a.heading,a.scale).y}
   if(customLayout(layout)&&['travel','align'].includes(a.phase)&&!['eat','drink'].includes(a.behavior)){cancelTravel(a);continue}
   if(['travel','align'].includes(a.phase)){
    const route=a.phase==='travel'&&a.goal&&routeTo(a,a.goal,navigationPeers(a))
    if(route?.length&&a.behavior!=='eat'&&a.behavior!=='drink'){a.route=route;a.blocked=0}
    else cancelTravel(a)
   }
  }
  return true
 }
 function floorFree(a){return a&&!a.tubePhase&&!a.wheelPhase&&!a.hidePhase}
 function wake(a,behavior='curious',turn=false){if(!floorFree(a)){a.touchQueued=true;return true}
  if(a.behavior==='sleep'&&a.phase==='perform'){waking(a);return true}
  if(a.phase==='travel')cancelTravel(a)
  a.phase='perform';a.behavior=behavior;a.remain=1.5+rand(a)*1.2;a.route=[];a.partnerId=null
  a.face=turn?a.heading+(rand(a)<.5?-1:1)*(.65+rand(a)*1.3):a.heading
  return true
 }
 function ripple(a){for(const peer of available(a))if(floorFree(peer)&&dist(a,peer)<.14&&['sleep','rest'].includes(peer.behavior))wake(peer,'alert',true)}
 function interact(id){
  const a=agents.find(p=>p.id===id);if(!a||arranging||held||clock-a.lastTouch<3)return false
  a.lastTouch=clock;a.scurryPending=true
  if(a.behavior==='sleep'&&a.phase==='perform'){waking(a)}else {wake(a,'curious',true);a.remain=.55+rand(a)*.35}
  ripple(a);return true
 }
 function beginGuideMode(id){const a=agents.find(p=>p.id===id);if(!managed||!a||arranging||held)return false;a.guideAwaiting=true;if(floorFree(a)&&!a.snack&&!['eat','drink','nesting','courtship','pickup'].includes(a.behavior)&&a.hunger<=86&&a.thirst<=86){if(a.behavior==='sleep'&&a.phase==='perform')waking(a);else{cancelTravel(a);a.behavior='sniff';a.phase='perform';a.remain=.8}}return true}
 function cancelGuide(id){const a=agents.find(p=>p.id===id);if(!a)return false;const had=!!a.guideAwaiting||a.behavior==='guide';a.guideAwaiting=false;if(a.behavior==='guide')cancelTravel(a);return had}
 function clearCustomPath(a,p){
  for(const b of available(a)){
   if(!floorFree(b)||b.snack||b.guideAwaiting||['pickup','held','nesting','wake'].includes(b.behavior)||dist(p,b)>sep(a,b)+.009)continue
   if(b.behavior==='sleep'){waking(b);continue}
   if(b.behavior==='scurry'&&b.phase==='travel'&&b.blocked<.3)continue
   const escape=pointsFor(b.radius).filter(q=>dist(q,b)<.14&&dist(q,p)>sep(a,b)+.012&&a.route.every(t=>dist(q,t)>sep(a,b)+.008))
   escape.sort((q,r)=>dist(q,b)-dist(r,b))
   for(const q of escape.slice(0,16))if(startRoute(b,q,'scurry'))break
  }
 }
 function guidePlan(id,point,previous=null){
  const a=agents.find(p=>p.id===id);if(!managed||!a||arranging||held||!point||![point.x,point.y,point.z].every(Number.isFinite)||!floorFree(a)||a.snack||['nesting','pickup'].includes(a.behavior))return {ok:false,reason:'busy'};
  const peers=navigationPeers(a),goal={x:point.x,z:point.z},y=pose(goal.x,goal.z,a.heading,a.scale).y;
  const fixed=peers.filter(q=>!agents.includes(q)||!floorFree(q)||['nesting','held','pickup'].includes(q.behavior))
  if(Math.abs(point.y-y)>.016||!canOccupy(a,goal,fixed))return {ok:false,reason:'unreachable'};
  const start=previous?{...a,x:previous.x,z:previous.z}:a,route=routeTo(start,goal,peers)||routeTo(start,goal,fixed);if(!route)return {ok:false,reason:'unreachable'};
  return {ok:true,a,goal,route,point:{...goal,y}}
 }
 function guidePathPreview(id,point,previous=null){const r=guidePlan(id,point,previous);if(!r.ok)return null;let prev=previous||r.a,length=0;for(const q of r.route){length+=dist(prev,q);prev=q}return {target:[r.point.x,r.point.y,r.point.z],distance:dist(r.a,r.goal),pathLength:length,queued:false,directBlocked:!safeHamsterPath([r.a.x,r.a.z],[r.goal.x,r.goal.z],r.a.radius,obstacles)}}
 function requestGuide(id,point){const r=guidePlan(id,point);if(!r.ok)return r;const {a,goal,route}=r;cancelTravel(a);a.goal=goal;a.route=route;a.behavior='guide';a.phase='travel';a.blocked=0;a.nextDetour=0;clearCustomPath(a,goal);return {ok:true,point:r.point}}

 function requestPark(id,which){
  const a=agents.find(p=>p.id===id);if(!managed||!a||arranging||held||!parks[which]||!floorFree(a)||a.snack||pairing&&[pairing.father,pairing.mother].includes(id))return false
  if(a.behavior==='sleep'&&a.phase==='perform'){a.requestedPark=which;waking(a);return true}
  return parkRoute(a,which)
 }
 function requestHold(id){
  const a=agents.find(p=>p.id===id);if(!managed||!a||held||arranging||a.snack||pairing&&[pairing.father,pairing.mother].includes(id))return false
  orders.clear(id);a.requestedPark=null;a.scurryPending=false
  held={id,status:'waiting',pad:null,requestedAt:clock,retryAt:clock}
  // Let an occupied wheel, shelter or tube finish its actual exit first.
  // The intent is cancellable, and the pet never jumps out of an activity.
  if(!floorFree(a)){if(a.wheelPhase==='running'||a.hidePhase==='inside')a.remain=Math.min(a.remain,1.0);return true}
  if(a.behavior==='sleep'&&a.phase==='perform'){held.status='waking';waking(a);return true}
  holdRoute(a);return true
 }
 function releaseHold(){
  if(!held)return false
  const a=agents.find(p=>p.id===held.id),landed=held.status==='ready';held=null
  if(floorFree(a)){
   if(a.phase==='travel'||a.behavior==='pickup')cancelTravel(a)
   a.behavior='rest';a.phase='perform';a.remain=1.2;a.face=null
   if(landed){
    // Pick a clear point inside, respecting the player's layout and the other residents.
    a.heading=Math.PI
    const peers=navigationPeers(a),inside={x:a.x,z:a.z-.125}
    const goals=pointsFor(a.radius).filter(p=>p.z<a.z-.045&&dist(p,a)<.16&&canOccupy(a,p,peers))
    goals.sort((p,q)=>dist(p,inside)-dist(q,inside))
    if(!goals.slice(0,24).some(p=>startRoute(a,p,'scurry'))&&!scurry(a))a.remain=0
   }
  }
  return true
 }
 function setPairing(next){
  const signature=next?next.father+':'+next.mother+':'+next.phase:''
  pairing=next
  if(signature!==pairSignature){pairStartedAt=clock;pairSignature=signature;for(const a of agents.filter(q=>next&&[next.father,next.mother].includes(q.id)&&floorFree(q))){if(a.behavior==='sleep'&&a.phase==='perform'){waking(a)}else if(a.behavior!=='wake'){if(['travel','align'].includes(a.phase))cancelTravel(a);a.phase='idle';a.remain=0}}}
 }
 function pairReady(){
  if(pairing?.phase!=='courtship')return false
  const a=agents.find(p=>p.id===pairing.father),b=agents.find(p=>p.id===pairing.mother)
  if(!floorFree(a)||!floorFree(b)||dist(a,b)>.163||dist(a,b)<sep(a,b))return false
  if(a.behavior!=='courtship'&&b.behavior!=='courtship')return false
  for(const [p,q] of [[a,b],[b,a]]){if(p.phase==='travel')cancelTravel(p);p.phase='perform';p.behavior='courtship';p.partnerId=q.id;p.face=Math.atan2(q.x-p.x,q.z-p.z);p.remain=Math.max(p.remain,1.8)}
  return Math.abs(wrap(a.face-a.heading))<.42&&Math.abs(wrap(b.face-b.heading))<.42
 }
 function nestReady(){const a=pairing?.phase==='nesting'&&agents.find(p=>p.id===pairing.mother);if(!customLayout(layout))return !!(floorFree(a)&&a.behavior==='nesting'&&a.phase==='perform'&&dist(a,hideGate)<.135);const bed=housePoint?rotatedPoint(housePoint,0,-.012):hideBed;return !!(a?.nestingInside&&a.hidePhase==='inside'&&hideOwner===a.id&&dist(a,bed)<.002)}
 function placeBorn(p){
  if(!managed||!nestReady()||!housePoint)return false;if(!customLayout(layout))return insert(p,false,true);
  const scale=displayScale(p,agents.length+1),rad=HAMSTER_RADIUS*scale;
  for(const x of [-.0435,.0435]){const pos=rotatedPoint(housePoint,x,.018);
   if(agents.some(a=>dist(a,pos)<a.radius+rad+GAP))continue;
   const a=makeResidentAgent(p,scale,pos);a.y=BEDDING_Y;a.hidePhase='nursery-pup';a.behavior='rest';a.nurseryRoute=[rotatedPoint(housePoint,0,.018),{...hideGate}];a.heading=hideYaw;agents.push(a);return true
  }return false
 }
 function socialMoment(){if(!managed||clock-lastSocial<8)return;lastSocial=clock
  const a=agents.find(p=>floorFree(p)&&p.behavior==='play'&&p.partnerId)
  const b=a&&agents.find(p=>p.id===a.partnerId)
  if(!a||!floorFree(b)||dist(a,b)>.17||rand(a)>.23)return
  // A short territorial squeak/stand-off, not injury: each animal reacts
  // independently and adjacent sleepers briefly wake.
  wake(a,'dispute',true);wake(b,'alert',true);ripple(a);ripple(b)
 }
 function announceRefill(id){if(!managed||!['food','water'].includes(id))return;let n=0;for(const a of physical&&id==='food'?selectRefillResidents(agents,random):agents){if(physical&&id==='food')a.hunger=Math.max(a.hunger,25);const delay=.25+(n++)*.42+rand(a)*1.0;const interest={kind:id==='food'?'eat':'drink',due:clock+delay,expires:clock+110+rand(a)*20};if(a.refillInterest&&a.refillInterest.kind!==interest.kind){a.refillQueue=[interest]}else a.refillInterest=interest;if(a.phase==='idle'&&a.behavior!=='sleep')a.remain=Math.min(a.remain,delay)}}
 function clearSnackExcept(id){for(const a of agents)if(a.snack&&a.id!==id){a.snack=false;if(floorFree(a)&&a.behavior==='eat'&&['travel','align'].includes(a.phase))cancelTravel(a)}}
 function feed(id){const a=agents.find(p=>p.id===id);if(!a||a.snack)return false;a.snack=true;a.hunger=Math.max(a.hunger,25);if(floorFree(a)){if(a.behavior==='sleep'&&a.phase==='perform'){waking(a)}else if(a.behavior!=='wake'){if(['travel','align'].includes(a.phase))cancelTravel(a);a.phase='idle';a.remain=0}}return true}
 if(managed)syncResidents(options.residents||[])
 const orders=waypoints({find:id=>agents.find(a=>a.id===id),plan:guidePathPreview,walk:requestGuide,begin:beginGuideMode,cancel:cancelGuide,random:rand,nearDoor(a,first){
   const near=[[0,.094],[-.034,.088],[.034,.088],[-.046,.080],[.046,.080],[0,.076]]
   const k=first?0:Math.floor(rand(a)*near.length)
   return near.map((_,i)=>{const [x,z]=near[(i+k)%near.length];return {x,z,y:pose(x,z,a.heading,a.scale).y}})
 }})
 let guideFailure=null
 return {takeGuideFailure(){const id=guideFailure;guideFailure=null;return id},syncResidents,applyLayout,canLayout,beginArrange(){if(held)return false;arranging=true;return true},endArrange(){arranging=false;return true},requestPark,beginGuideMode:orders.beginMode,requestGuide:orders.add,cancelGuide:orders.clear,get orders(){return orders.state},guidePathPreview,requestHold,releaseHold,get held(){return held&&{...held}},insertResidents,insertResident:p=>managed&&insert(p),insertResidentNearNest:placeBorn,feed,clearSnackExcept,announceRefill,interact,setPairing,pairReady,nestReady,pairingProgressing:()=>!!pairing&&clock-pairStartedAt<90&&agents.some(a=>a.id===pairing.mother&&(a.behavior==='nesting'&&a.phase==='travel'||a.nestingInside&&['aligning','entering'].includes(a.hidePhase))),canDepart(id){const a=agents.find(p=>p.id===id);return !a||floorFree(a)},advance(dt,metabolicDt=dt){
  metabolicDt=clamp(metabolicDt||0,0,.8);dt=clamp(dt||0,0,.08);if(arranging||held?.status==='ready'){dt=0;metabolicDt=0};clock+=dt;orders.tick(dt);if(held&&held.status!=='ready'&&clock-held.requestedAt>55)releaseHold();spawnIfReady();if(dt>0){socialMoment();pairReady()}
  const active=[]
  for(const a of alive()){
   const walking=dt>0?update(a,dt,metabolicDt):false,terrain=!a.tube&&!a.wheelPhase&&!a.hidePhase?pose(a.x,a.z,a.heading,a.scale):null;if(terrain)a.y=terrain.y;active.push({id:a.id,callGlance:orders.glance(a),color:a.color,breed:a.breed||'classic',fur:a.fur||'short',role:a.role,sex:a.sex,bond:a.bond,dig:a.behavior==='burrow'?Math.max(0,Math.sin(Math.PI*Math.min(1,(clock-a.digStart)/3.4))):0,snack:!!a.snack,lifeStage:a.lifeStage,sleepPose:a.behavior==='sleep'?a.sleepPose:null,sleepBuddy:a.behavior==='sleep'?a.sleepBuddy:null,scale:a.scale,radius:a.radius,x:a.x,y:a.y,z:a.z,heading:a.heading,behavior:a.behavior,phase:a.phase,drinkContact:physical&&a.behavior==='drink'&&a.phase==='perform'?{x:targets.drink.x,y:targets.drink.y,z:targets.drink.z}:null,wheelPhase:a.wheelPhase,hidePhase:a.hidePhase,terrain,tubePhase:a.tubePhase,tube:a.tube,tubeDistance:a.tubeDistance,tubeLoops:a.tubeLoops,fullLoops:a.fullLoops,partnerId:a.partnerId,playTrips:a.playTrips,visits:{...a.visits},walking,stride:a.stride,bob:a.tube?0:walking?.0012*a.scale*Math.sin(a.stride*2):.0006*a.scale*Math.sin(clock*3),clock})
  }
  return {agents:active,held:held&&{...held},arranging,carouselAngle,wheelAngle,wheelOwner,tubeOwner,hideOwner,loopCount,fullLoopCount,unlocks,clock}
 }}
}
