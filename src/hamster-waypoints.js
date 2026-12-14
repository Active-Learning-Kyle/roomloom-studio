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
  if(a.thirst>85||a.hunger>85){if(a.guideAwaiting)cancel(s.id);return}
  if(!a.guideAwaiting&&!begin(s.id))return
  if(a.guidePending||a.behavior==='guide'&&a.phase==='travel'||a.behavior==='wake')return
  if(!s.call&&!s.points.length)return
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
  if(close(a,s.points[0],.006)){s.points.shift();s.index++;s.misses=0}
  const target=s.points[0]
  if(!target)return
  let next=walk(s.id,target)
  // Give passing residents time to clear a queued stop. Approach a free edge
  // if occupied longer, never displace another resident or cross a barrier.
  if(!next.ok&&next.reason==='unreachable'&&s.misses>=3){
   for(const d of [.012,.023,.034]){
    const angle=Math.atan2(a.z-target.z,a.x-target.x)
    for(const offset of [0,1,-1,2,-2,Math.PI]){
     const p={x:target.x+d*Math.cos(angle+offset),y:target.y,z:target.z+d*Math.sin(angle+offset)}
     const planB=plan(s.id,p)
     if(!planB||planB.queued||!close(target,{x:planB.target[0],y:planB.target[1],z:planB.target[2]},.036))continue
     next=walk(s.id,p)
     if(next.ok)break
    }
    if(next.ok)break
   }
  }
  if(next.ok){Object.assign(target,next.point);s.misses=0}
  else{s.misses=(s.misses||0)+1;s.delay=.55}
 }
 return {glance:a=>session?.id===a.id&&session.glance>0&&a.guideAwaiting&&a.thirst<86&&a.hunger<86,tick,clear,beginMode,add,get state(){return session}}
}
// Ease into a change of heading, brake as the muzzle approaches the tangent.
// Do not cut across the checked collision path when rounding a corner.
export function steer(a,angle,dt,limit){
 const delta=Math.atan2(Math.sin(angle-a.heading),Math.cos(angle-a.heading))
 if(dt<=0)return 0
 const last=a.turnVelocity||0,desired=Math.sign(delta)*Math.min(limit,Math.sqrt(86*Math.abs(delta)),Math.abs(delta)*12)
 const velocity=last+Math.max(-dt*52,Math.min(dt*52,desired-last))
 const move=Math.sign(delta)*Math.min(Math.abs(delta),Math.max(0,Math.sign(delta)*velocity)*dt)
 a.heading+=move;a.turnVelocity=Math.abs(move-delta)<1e-6?0:velocity
 const remaining=Math.abs(delta-move)
 return remaining>=1.24?0:remaining<.14?1:Math.cos((remaining-.14)*Math.PI/2.2)**2
}
