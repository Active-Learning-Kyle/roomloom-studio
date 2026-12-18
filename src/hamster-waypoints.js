// Transient player commands belong to the simulation, never to the save file.
export function waypoints({find,plan,walk,begin,cancel,nearDoor,random}) {
 let session=null,elapsed=0
 const cooldown=new WeakMap()
 const close=(a,b,d=.009)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<d
 function clear(id){
  if(session?.id===id)session=null
  return cancel(id)
 }
 function beginMode(id,call=false){
  if(session)clear(session.id)
  if(!begin(id))return false
  session={id,call,points:[],delay:0,first:true,index:0}
  return true
 }
 function add(id,p){
  const s=session
  if(s?.id!==id||s.call)return walk(id,p)
  if(!p||![p.x,p.y,p.z].every(Number.isFinite))return {ok:false,reason:'unreachable'}
  const prev=s.points.at(-1)
  if(prev&&close(prev,p,.006))return {ok:true,point:prev,repeat:true}
  if(s.points.length>=24)return {ok:false,reason:'full'}
  let r
  if(prev){
   const path=plan(id,p,prev)
   if(!path)return {ok:false,reason:'unreachable'}
   const [x,y,z]=path.target;r={ok:true,point:{x,y,z},queued:true}
  }else r=walk(id,p)
  if(r.ok){r.point={...r.point};s.points.push(r.point);if(!prev)s.delay=0}
  return r
 }
 function tick(dt){
  if(dt>0)elapsed+=dt
  const s=session
  if(!s||!(dt>0))return
  s.glance=Math.max(0,(s.glance||0)-dt)
  const a=find(s.id)
  if(!a){session=null;return}
  if(!a.guideAwaiting&&!begin(s.id))return
  if(a.guidePending||a.behavior==='guide'&&a.phase==='travel'||a.behavior==='wake')return
  if(!s.call&&!s.points.length){clear(s.id);return}
  if(s.call&&!s.checked&&['guide','sniff','rest'].includes(a.behavior)&&nearDoor(a,true).some(p=>close(a,p,.008))){
   s.checked=true
   if((cooldown.get(a)??-Infinity)+45<=elapsed&&random(a)<.12){
    cooldown.set(a,elapsed);s.glance=1.14;s.delay=Math.max(s.delay,1.96)
   }
  }
  if((s.delay-=dt)>0)return
  if(s.call){
   const options=nearDoor(a,s.first)
   for(const p of options)if(!close(a,p,.014)&&walk(s.id,p).ok){
    s.first=false;s.index++;s.delay=1.3+random(a)*1.6;return
   }
   s.delay=.65;return
  }
  if(close(a,s.points[0],.0015)){s.points.shift();s.index++;s.misses=0}
  const target=s.points[0]
  if(!target){clear(s.id);return}
  let next=walk(s.id,target)
  // Retry the actual queued position. Never walk to an unrelated nearby
  // spot or count an interrupted command as an arrival.
  if(next.ok){Object.assign(target,next.point);s.misses=0}
  else{s.misses=(s.misses||0)+1;s.delay=.15}
 }
 return {glance:a=>session?.id===a.id&&session.glance>0&&a.guideAwaiting&&a.thirst<86&&a.hunger<86,tick,clear,beginMode,add,get state(){return session}}
}
// Ease into a change of heading, brake as the muzzle approaches the tangent.
// Do not cut across the checked collision path when rounding a corner.
export function steer(a,angle,dt,limit){
 const delta=Math.atan2(Math.sin(angle-a.heading),Math.cos(angle-a.heading))
 if(dt<=0)return 0
 // Turn on the first frame of a direct command. The position stays on
 // the collision-tested segment even through a tight turnaround.
 if(a.behavior==='guide'||a.behavior==='pickup'){
  const turn=Math.sign(delta)*Math.min(Math.abs(delta),dt*12)
  a.heading+=turn;a.turnVelocity=0
  return .26+.74*Math.max(0,Math.cos(delta-turn))
 }
 const last=a.turnVelocity||0,desired=Math.sign(delta)*Math.min(limit,Math.sqrt(86*Math.abs(delta)),Math.abs(delta)*12)
 const velocity=last+Math.max(-dt*52,Math.min(dt*52,desired-last))
 const move=Math.sign(delta)*Math.min(Math.abs(delta),Math.max(0,Math.sign(delta)*velocity)*dt)
 a.heading+=move;a.turnVelocity=Math.abs(move-delta)<1e-6?0:velocity
 const remaining=Math.abs(delta-move)
 return remaining>=1.24?0:remaining<.14?1:Math.cos((remaining-.14)*Math.PI/2.2)**2
}
