// A virtual family and habitat planner. No real animal breeding mechanism:
// two adults, at most two cosmetic young unlocks, never another generation.
import {HAMSTER_RADIUS,BEDDING_Y,HABITAT_STATIONS,safeHamsterPoint,safeHamsterPath} from './hamster-motion.js'
import {TUBE_GATES,TUBE_TRAVEL_LENGTH,tubeTravelPose} from './hamster-tube-route.js'
import {habitatFootPose,habitatTier} from './hamster-habitat-terrain.js'
const GAP=.007,BABY_SCALE=.57,MAX_BABIES=2
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),wrap=x=>Math.atan2(Math.sin(x),Math.cos(x))
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),distance3=(a,b)=>Math.hypot(a.x-b.x,(a.y??BEDDING_Y)-(b.y??BEDDING_Y),a.z-b.z)
const sep=(a,b)=>a.radius+(b.radius??HAMSTER_RADIUS)+GAP
const turnTo=(a,angle,step)=>{a.heading+=clamp(wrap(angle-a.heading),-step,step)}
const cache=new Map()
function spots(radius){
 if(cache.has(radius))return cache.get(radius)
 const list=[]
 for(let x=-.194;x<=.195;x+=.019)for(let z=-.094;z<=.095;z+=.019)if(safeHamsterPoint(x,z,radius))list.push({x:+x.toFixed(5),z:+z.toFixed(5)})
 // A deliberate unobstructed cross-cage lane joins both ramps. It is
 // narrower than a coarse grid cell in places, so include it exactly.
 for(let x=-.172;x<=.173;x+=.018)for(const z of [-.012,-.019,-.024,.079])if(safeHamsterPoint(x,z,radius))list.push({x:+x.toFixed(5),z})
 for(const p of [...TUBE_GATES,{x:-.159,z:-.012},{x:-.14,z:-.012},{x:.14,z:-.012},{x:0,z:-.012}])if(safeHamsterPoint(p.x,p.z,radius))list.push({...p})
 cache.set(radius,list);return list
}
const wheel={...HABITAT_STATIONS.wheel},targets={food:HABITAT_STATIONS.food,drink:HABITAT_STATIONS.drink,wheel:{x:-.159,z:-.012}}
const phaseWeights=['explore','rest','eat','explore','drink','wheel','play','rest','tube','tube','terrace','terrace']
function pathTo(agent,goal,peers){
 const allowed=p=>peers.every(q=>dist(p,q)>=sep(agent,q))
 const clear=(a,b)=>safeHamsterPath([a.x,a.z],[b.x,b.z],agent.radius)&&peers.every(q=>{
  const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((q.x-a.x)*dx+(q.z-a.z)*dz)/(dx*dx+dz*dz||1),0,1)
  return Math.hypot(a.x+t*dx-q.x,a.z+t*dz-q.z)>=sep(agent,q)
 })
 if(!allowed(goal)||!safeHamsterPoint(goal.x,goal.z,agent.radius))return null
 if(clear(agent,goal))return [goal]
 const nodes=spots(agent.radius).filter(allowed),queue=[agent],seen=new Set([agent]),parent=new Map()
 while(queue.length){
  const p=queue.shift();if(clear(p,goal)){let a=p,route=[goal];while(a!==agent){route.unshift(a);a=parent.get(a)}return route}
  for(const n of nodes){if(seen.has(n)||dist(p,n)>.058||!clear(p,n))continue;seen.add(n);parent.set(n,p);queue.push(n)}
 }
 return null
}
export function createSocialHabitat(seed=601,options={}){
 let rng=seed>>>0,clock=0,wheelOwner=null,wheelAngle=0,tubeOwner=null,hideOwner=null,unlocks=0,loopCount=0,fullLoopCount=0,nextBaby=null,turnDirection=0
 const random=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296}
 const babyTimes=options.babyTimes??[70+random()*22,190+random()*35]
 nextBaby=babyTimes[0]
 function animal(id,color,role,scale,x,z,heading){return {id,color,role,scale,radius:HAMSTER_RADIUS*scale,x,z,y:habitatFootPose(x,z,heading,scale).y,heading,rng:(random()*4294967296)>>>0,pace:.88+random()*.24,restScale:.8+random()*.55,behavior:'rest',phase:'idle',remain:.6+random()*.45,route:[],hunger:10+random()*6,thirst:8+random()*6,stride:0,blocked:0,wheelPhase:null,hidePhase:null,tubePhase:null,tube:null,tubeDistance:0,tubeLoops:0,fullLoops:0,nextTube:4+random()*5,nextWheel:9+random()*12,goal:null,partnerId:null,playTrips:0,face:null,partnerLast:null,returnWait:0}}
 const agents=[animal('hamster-gray','gray','father',1,-.140,-.012,.28),animal('hamster-white','white','mother',1,.140,-.012,-.4)]
 const alive=()=>agents,available=a=>agents.filter(p=>p!==a)
 const rand=a=>{a.rng=(Math.imul(a.rng,1664525)+1013904223)>>>0;return a.rng/4294967296}
 const hideGate={x:.177,z:-.018},hideBed={x:.177,z:-.100,y:BEDDING_Y}
 const ghost=(p,a)=>({x:p.x,z:p.z,y:BEDDING_Y,radius:a.radius,reserve:true})
 function navigationPeers(agent){
  // High parts of the tube are above the free floor. Keep both portals
  // reserved throughout entry, traversal and return; floor pets cannot jam them.
  const peers=available(agent).filter(p=>!(p.tubePhase==='traversing'&&p.y>.145))
  const w=agents.find(p=>p.id===wheelOwner),t=agents.find(p=>p.id===tubeOwner)
  if(w&&w!==agent&&w.goal)peers.push(ghost(w.goal,w))
  if(t&&t!==agent)for(const p of TUBE_GATES)peers.push(ghost(p,t))
  const h=agents.find(p=>p.id===hideOwner);if(h&&h!==agent)peers.push(ghost(hideGate,h))
  return peers
 }
 function canOccupy(a,p,peers=navigationPeers(a)){return safeHamsterPoint(p.x,p.z,a.radius)&&peers.every(q=>dist(p,q)>=sep(a,q))}
 function spawnIfReady(){
  if(unlocks>=MAX_BABIES||clock<nextBaby||tubeOwner||wheelOwner||hideOwner)return
  // One bounded, game-time cosmetic arrival; no model is made until it has
  // a safe position on the bedding. No birth/biological simulation occurs.
  const dummy={radius:HAMSTER_RADIUS*BABY_SCALE},points=spots(dummy.radius).filter(p=>agents.every(a=>dist(p,a)>=sep(dummy,a)+.006))
  if(!points.length){nextBaby=clock+5;return}
  const p=points[Math.floor(random()*points.length)],r=random(),color=r<.17?'gold':r<.59?'white':'gray'
  unlocks++;const baby=animal('hamster-baby-'+unlocks,color,'baby',BABY_SCALE,p.x,p.z,random()*Math.PI*2);baby.nextTube=clock+8+random()*10;agents.push(baby)
  nextBaby=unlocks<MAX_BABIES?Math.max(clock+25,babyTimes[unlocks]):Infinity
 }
 function choose(agent){
  const r=()=>rand(agent),peers=navigationPeers(agent),safePoints=spots(agent.radius).filter(p=>canOccupy(agent,p,peers))
  if(!safePoints.length){agent.phase='idle';agent.remain=.5;return}
  let behavior=agent.hunger>22?'eat':agent.thirst>25?'drink':phaseWeights[Math.floor(r()*phaseWeights.length)]
  if(!tubeOwner&&!wheelOwner&&!hideOwner&&agent.hunger<25&&agent.thirst<27){const tubeDue=clock>=agent.nextTube,wheelDue=clock>=agent.nextWheel;if(tubeDue&&wheelDue)behavior=r()<.50?'tube':'wheel';else if(tubeDue)behavior='tube';else if(wheelDue)behavior='wheel'}
  if(agent.role==='baby'&&!hideOwner&&!tubeOwner&&!wheelOwner&&r()<.18)behavior='hide'
  agent.partnerId=null;agent.playTrips=0;agent.face=null;agent.partnerLast=null
  let goal=null,route=null,next=behavior
  const reach=points=>{for(const p of points){const r=pathTo(agent,p,peers);if(r)return [p,r]}return [null,null]}
  if(behavior==='tube'&&!tubeOwner&&!wheelOwner&&!hideOwner){
   // Either direction is allowed. Both gates need clearance before a pet
   // reserves the route; other pets see the reservations immediately.
   const allClear=TUBE_GATES.every(p=>available(agent).every(q=>dist(p,q)>=sep(agent,q)))
   if(allClear){for(const reverse of [!!turnDirection,!turnDirection]){const gate=TUBE_GATES[reverse?1:0],r=pathTo(agent,gate,peers);if(r){goal=gate;route=r;agent.reverseTube=reverse;tubeOwner=agent.id;turnDirection=reverse?0:1;break}}}
   if(!goal)agent.nextTube=clock+2+r()*3
  }else if(behavior==='hide'&&!hideOwner&&!tubeOwner&&!wheelOwner&&agent.role==='baby'){
   const routeTo=pathTo(agent,hideGate,peers);if(routeTo){goal=hideGate;route=routeTo;hideOwner=agent.id}
  }else if(behavior==='terrace'){[goal,route]=reach(safePoints.filter(p=>habitatTier(p.x,p.z)>0).map(p=>({p,k:r()})).sort((a,b)=>a.k-b.k).map(a=>a.p))
  }else if(behavior==='wheel'&&!wheelOwner&&!tubeOwner&&!hideOwner){
   [goal,route]=reach(safePoints.filter(p=>dist(p,targets.wheel)<=.021).sort((a,b)=>dist(a,targets.wheel)-dist(b,targets.wheel)));if(!goal)agent.nextWheel=clock+3+r()*6
  }else if(behavior==='eat'||behavior==='drink'){
   const target=targets[behavior==='eat'?'food':'drink'];[goal,route]=reach(safePoints.filter(p=>dist(p,target)<.11).sort((a,b)=>dist(a,target)-dist(b,target)))
  }else if(behavior==='play'){
   const all=available(agent).filter(p=>!p.tubePhase&&!p.wheelPhase),moving=all.filter(p=>p.phase==='travel'),partners=moving.length?moving:all
   if(partners.length){const p=partners[Math.floor(r()*partners.length)];agent.partnerId=p.id;agent.partnerLast={x:p.x,z:p.z};[goal,route]=reach(safePoints.filter(q=>dist(q,p)>sep(agent,p)+.008&&dist(q,p)<.18).map(p=>({p,k:r()})).sort((a,b)=>a.k-b.k).map(a=>a.p))}
  }
  if(!goal){next=['rest','explore'].includes(behavior)?behavior:'explore';[goal,route]=reach(safePoints.filter(p=>dist(p,agent)>.027).map(p=>({p,k:r()})).sort((a,b)=>a.k-b.k).map(p=>p.p))}
  if(!goal||!route){agent.phase='idle';agent.behavior='rest';agent.remain=.45+r()*.5;return}
  if(next==='wheel')wheelOwner=agent.id
  if(next!=='play')agent.partnerId=null
  agent.goal={...goal};agent.route=route;agent.behavior=next;agent.phase='travel';agent.blocked=0
 }
 function finishReturn(a,full){if(full){a.fullLoops++;fullLoopCount++}if(tubeOwner===a.id)tubeOwner=null;a.tubePhase=null;a.tube=null;a.phase='idle';a.behavior='rest';a.remain=.5+rand(a)*.6;a.route=[];a.nextTube=clock+10+rand(a)*20}
 function arrival(a){
  a.route=[]
  if(a.tubePhase==='returning'){finishReturn(a,true);return}
  a.phase='perform'
  if(a.behavior==='tube'&&tubeOwner===a.id){a.tubePhase='aligning';a.tubeDistance=0;a.tube=null;return}
  if(a.behavior==='hide'&&hideOwner===a.id){a.hidePhase='aligning';a.hideProgress=0;return}
  if(a.behavior==='wheel'&&wheelOwner===a.id){a.wheelPhase='boarding';a.start={x:a.x,z:a.z,y:a.y};a.remain=.7;return}
  if(a.behavior==='eat'){a.face=Math.atan2(targets.food.x-a.x,targets.food.z-a.z);a.hunger=0;a.remain=1.8+rand(a)*2.4}
  else if(a.behavior==='drink'){a.face=Math.atan2(targets.drink.x-a.x,targets.drink.z-a.z);a.thirst=0;a.remain=1.3+rand(a)*1.5}
  else if(a.behavior==='rest')a.remain=(2+rand(a)*4)*a.restScale
  else if(a.behavior==='terrace')a.remain=1.2+rand(a)*3.8
  else if(a.behavior==='play')a.remain=.65+rand(a)*.5
  else a.remain=.4+rand(a)*1.2
 }
 function cancelTravel(a){if(wheelOwner===a.id)wheelOwner=null;if(tubeOwner===a.id)tubeOwner=null;if(hideOwner===a.id)hideOwner=null;a.route=[];a.tubePhase=null;a.tube=null;a.phase='idle';a.behavior='rest';a.remain=.5+rand(a)*.6;a.nextTube=Math.max(a.nextTube,clock+3)}
 function walk(a,dt){
  const friend=a.behavior==='play'&&a.partnerId&&agents.find(p=>p.id===a.partnerId)
  if(friend&&a.playTrips<2&&!friend.wheelPhase&&!friend.tubePhase&&a.partnerLast&&dist(friend,a.partnerLast)>.04&&dist(friend,a)>.14){
   a.partnerLast={x:friend.x,z:friend.z};const peers=navigationPeers(a)
   for(const p of spots(a.radius).filter(p=>dist(p,friend)>sep(a,friend)+.008&&dist(p,friend)<.17&&dist(p,a)>.025).sort((p,q)=>dist(p,friend)-dist(q,friend))){const r=pathTo(a,p,peers);if(r){a.goal={...p};a.route=r;a.playTrips++;a.blocked=0;break}}
  }
  const t=a.route[0];if(!t){arrival(a);return false}
  const dx=t.x-a.x,dz=t.z-a.z,d=Math.hypot(dx,dz)
  if(d<.001){a.route.shift();if(!a.route.length)arrival(a);return false}
  const angle=Math.atan2(dx,dz),turn=wrap(angle-a.heading);turnTo(a,angle,dt*6)
  if(Math.abs(turn)>.34)return false
  const speed=(a.behavior==='play'?.092:.064)*(a.role==='baby'?.78:1)*a.pace,step=Math.min(d,dt*speed),p={x:a.x+dx/d*step,z:a.z+dz/d*step}
  if(!canOccupy(a,p)){
   a.blocked+=dt
   if(a.blocked>.75){
    if(a.tubePhase==='returning'){a.returnWait+=a.blocked;a.blocked=0;const r=pathTo(a,a.goal,navigationPeers(a));if(r)a.route=r;else if(a.returnWait>8)finishReturn(a,false);else{a.tubePhase='return-wait';a.remain=.35}}
    else cancelTravel(a)
   }
   return false
  }
  a.x=p.x;a.z=p.z;a.y=habitatFootPose(a.x,a.z,a.heading,a.scale).y;a.blocked=0;a.stride+=step*135/a.scale
  if(step>=d-.001){a.route.shift();if(!a.route.length)arrival(a)}return true
 }
 function updateTube(a,dt){
  if(a.tubePhase==='aligning'){turnTo(a,0,dt*5.5);if(Math.abs(wrap(a.heading))<.09){a.tubePhase='traversing';a.tubeDistance=0}return false}
  if(a.tubePhase==='returning')return walk(a,dt)
  if(a.tubePhase==='return-wait'){
   a.returnWait+=dt;a.remain-=dt
   if(a.remain<=0){a.remain=.35;const r=pathTo(a,a.goal,navigationPeers(a));if(r){a.tubePhase='returning';a.route=r;a.blocked=0}else if(a.returnWait>8)finishReturn(a,false)}return false
  }
  const next=Math.min(TUBE_TRAVEL_LENGTH,a.tubeDistance+dt*(a.role==='baby'?.082:.095)),f=tubeTravelPose(next,a.reverseTube),p={x:f.foot[0],y:f.foot[1],z:f.foot[2]}
  if(available(a).some(q=>distance3(p,q)<sep(a,q)))return false
  a.tubeDistance=next;a.tube=f;Object.assign(a,p);const horizontal=Math.hypot(f.tangent[0],f.tangent[2]);if(horizontal>.08)a.heading=Math.atan2(f.tangent[0],f.tangent[2]);a.stride+=dt*13/a.scale
  if(next>=TUBE_TRAVEL_LENGTH-1e-9){
   a.tubeLoops++;loopCount++;a.tube=null;a.y=BEDDING_Y;a.heading=Math.PI;a.tubePhase='returning';a.phase='travel';a.returnWait=0;a.blocked=0
   const source=TUBE_GATES[a.reverseTube?1:0],r=pathTo(a,source,navigationPeers(a));a.goal={...source};if(r){a.route=r}else{a.tubePhase='return-wait';a.remain=.35}
  }
  return true
 }
 function updateWheel(a,dt){
  if(a.wheelPhase==='boarding'||a.wheelPhase==='leaving'){
   const enter=a.wheelPhase==='boarding',end=enter?wheel:a.goal,t=clamp(1-(a.remain-dt)/.7,0,1),u=t*t*(3-2*t),from=a.start
   const p={x:from.x+(end.x-from.x)*u,z:from.z+(end.z-from.z)*u,y:from.y+(end.y-from.y)*u}
   if(available(a).some(q=>distance3(p,q)<sep(a,q)))return false
   Object.assign(a,p);turnTo(a,enter?(t<.4?Math.PI:Math.PI/2):0,dt*7);a.remain-=dt;a.stride+=dt*7
   if(a.remain<=0){if(enter){Object.assign(a,wheel);a.heading=Math.PI/2;a.wheelPhase='running';a.remain=4+rand(a)*5}else{a.x=a.goal.x;a.z=a.goal.z;a.y=BEDDING_Y;a.wheelPhase=null;wheelOwner=null;a.nextWheel=clock+18+rand(a)*30;a.phase='idle';a.remain=.8;a.behavior='rest'}}return true
  }
  if(a.wheelPhase==='running'){turnTo(a,Math.PI/2,dt*7);a.remain-=dt;a.stride+=dt*9/a.scale;wheelAngle+=dt*2.4;if(a.remain<=0)a.wheelPhase='waiting-exit';return true}
  if(a.wheelPhase==='waiting-exit'&&available(a).every(q=>dist(q,a.goal)>=sep(a,q))){a.wheelPhase='leaving';a.start={...wheel};a.goal={...a.goal,y:BEDDING_Y};a.remain=.7}return false
 }
 function updateHide(a,dt){
  if(a.hidePhase==='aligning'){turnTo(a,Math.PI,dt*5.2);if(Math.abs(wrap(Math.PI-a.heading))<.10){a.hidePhase='entering';a.hideProgress=0}return false}
  if(a.hidePhase==='inside'){a.remain-=dt;if(a.remain<=0){a.hidePhase='turning';a.behavior='hide'}return false}
  if(a.hidePhase==='turning'){turnTo(a,0,dt*5.2);if(Math.abs(wrap(a.heading))<.10){a.hidePhase='leaving';a.hideProgress=0}return false}
  const enter=a.hidePhase==='entering',from=enter?hideGate:hideBed,to=enter?hideBed:hideGate,progress=Math.min(1,a.hideProgress+dt/.99),p={x:from.x+(to.x-from.x)*progress,z:from.z+(to.z-from.z)*progress,y:BEDDING_Y}
  if(available(a).some(q=>distance3(p,q)<sep(a,q)))return false
  Object.assign(a,p);a.hideProgress=progress;a.stride+=dt*11/a.scale
  if(progress===1){if(enter){a.hidePhase='inside';a.behavior='rest';a.remain=2.5+rand(a)*5*a.restScale}else{a.hidePhase=null;hideOwner=null;a.phase='idle';a.behavior='rest';a.remain=.45+rand(a)*.8}}return true
 }
 function update(a,dt){
  a.hunger+=dt*.32;a.thirst+=dt*.38
  if(a.hidePhase)return updateHide(a,dt)
  if(a.tubePhase)return updateTube(a,dt)
  if(a.wheelPhase)return updateWheel(a,dt)
  if(a.phase==='travel')return walk(a,dt)
  if(a.phase==='perform'&&a.face!=null)turnTo(a,a.face,dt*5)
  const p=a.behavior==='play'&&a.partnerId&&agents.find(p=>p.id===a.partnerId)
  if(p&&a.phase==='perform')turnTo(a,Math.atan2(p.x-a.x,p.z-a.z),dt*4)
  a.remain-=dt;if(a.remain<=0)choose(a);return false
 }
 return {advance(dt){
  dt=clamp(dt||0,0,.08);clock+=dt;spawnIfReady()
  const active=[]
  for(const a of alive()){
   const walking=update(a,dt),terrain=!a.tube&&!a.wheelPhase&&!a.hidePhase?habitatFootPose(a.x,a.z,a.heading,a.scale):null;if(terrain)a.y=terrain.y;active.push({id:a.id,color:a.color,role:a.role,scale:a.scale,radius:a.radius,x:a.x,y:a.y,z:a.z,heading:a.heading,behavior:a.behavior,phase:a.phase,wheelPhase:a.wheelPhase,hidePhase:a.hidePhase,terrain,tubePhase:a.tubePhase,tube:a.tube,tubeDistance:a.tubeDistance,tubeLoops:a.tubeLoops,fullLoops:a.fullLoops,partnerId:a.partnerId,playTrips:a.playTrips,walking,stride:a.stride,bob:a.tube?0:walking?.0012*a.scale*Math.sin(a.stride*2):.0006*a.scale*Math.sin(clock*3),clock})
  }
  return {agents:active,wheelAngle,wheelOwner,tubeOwner,hideOwner,loopCount,fullLoopCount,unlocks,clock}
 }}
}
