import {solveSleepContact} from './sleep-contact.js'
// Managed navigation for the approved detailed dioramas. No independent
// save/clock or invented resident roster: all life events use the main store.
import * as T from 'three'
import {displayScale,lifeStage} from '../hamster-care.js'
import {LIFT} from './underground.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
const GAP=.0025
const SEED=2166136261
function hash(s){let n=SEED;for(const c of String(s))n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return n}
function random(a){a.rng=(Math.imul(a.rng,1664525)+1013904223)>>>0;return a.rng/4294967296}
const angle=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
function turn(a,heading,dt){let d=Math.atan2(Math.sin(heading-a.heading),Math.cos(heading-a.heading));a.heading+=clamp(d,-dt*7,dt*7);return Math.abs(d)}
const radius=scale=>.038*scale
export function createDetailedMotion(world,options={}){
 const agents=[],nodes=[],edges=[],groundNodes=[],u=world.underground,worldClock=()=>clock;
 let clock=0,arranging=false,held=null,pairing=null,pairSignature='',pairStartedAt=0,owner=null,waterOwner=null,wheelOwner=null,floatPositions=[],activeLife=false;
 const ground=(x,z)=>V(x,world.height(x,z)+.0035+LIFT,z);
 let lastDig=-1;const groundCache=new Map();const obstacles=world.walkObstacles||[],memory=world.ecology?.memory||{stash:0,dig:0,carried:{}};
 function computeGround(x,z,r=.012){
  if(Math.abs(x)+r>.255||Math.abs(z)+r>.151)return false;
  if(Math.hypot(x-world.foodSite.x,z-world.foodSite.z)<r+.035||Math.hypot(x-world.waterSite.x,z-world.waterSite.z)<r+.021)return false;
  if(Math.abs(x)<.04+r&&z>.065)return false; // reserved actual ramp
  if(world.lake&&Math.hypot((x-world.lake.center[0])/(world.lake.rx+r),(z-world.lake.center[1])/(world.lake.rz+r))<1.03)return false;
  const y=world.height(x,z);
  if(![[0,0],[r,0],[-r,0],[0,r],[0,-r]].every(([a,b])=>u.voidField(x+a,world.height(x+a,z+b)-.005,z+b)>.001))return false;
  return !obstacles.some(b=>x+r>b[0]&&x-r<b[3]&&z+r>b[2]&&z-r<b[5]&&y+.003<b[4]&&y+.035>b[1]);
 }
 function safeGround(x,z,r=.012){if(Math.abs(world.digAmount-lastDig)>.02){groundCache.clear();lastDig=world.digAmount}const rad=Math.ceil(r*1000)/1000,k=Math.round(x*10000)+','+Math.round(z*10000)+','+rad;if(groundCache.has(k))return groundCache.get(k);const ok=computeGround(x,z,rad);groundCache.set(k,ok);return ok}
 function add(p,kind='floor'){const n=nodes.length;nodes.push({p,kind});edges.push([]);return n}
 function connect(i,j){if(i===j)return;const d=nodes[i].p.distanceTo(nodes[j].p);edges[i].push([j,d]);edges[j].push([i,d])}
 const step=.014,grid=new Map(),key=(i,j)=>i+','+j;
 for(let i=-17;i<=17;i++)for(let j=-10;j<=10;j++){let x=i*step,z=j*step;if(!safeGround(x,z,.010))continue;let k=add(ground(x,z));groundNodes.push(k);grid.set(key(i,j),k)}
 function validSegment(a,b,r=.010){const d=a.distanceTo(b),n=Math.max(2,Math.ceil(d/.006));for(let j=0;j<=n;j++){const p=a.clone().lerp(b,j/n);if(!safeGround(p.x,p.z,r)||Math.abs(p.y-ground(p.x,p.z).y)>.009)return false}return true}
 for(let [k,i] of grid){const [x,z]=k.split(',').map(Number);for(const [dx,dz] of [[1,0],[0,1],[1,1],[1,-1]]){const j=grid.get(key(x+dx,z+dz));if(j!==undefined&&validSegment(nodes[i].p,nodes[j].p))connect(i,j)}}
 // Exact authored routes, not straight shortcuts through rock or acrylic.
 function nearest(p,list=groundNodes){return [...list].sort((a,b)=>nodes[a].p.distanceTo(p)-nodes[b].p.distanceTo(p))[0]}
 function addPath(path,kind,connectEnds=true){const ids=path.map(p=>add(p.clone().add(V(0,LIFT,0)),kind));for(let i=1;i<ids.length;i++)connect(ids[i-1],ids[i]);if(connectEnds)for(const i of [ids[0],ids.at(-1)]){const p=nodes[i].p;for(const j of [...groundNodes].sort((a,b)=>nodes[a].p.distanceTo(p)-nodes[b].p.distanceTo(p)).slice(0,8)){if(nodes[j].p.distanceTo(p)<.035){connect(i,j);break}}}return ids}
 const road=addPath(Array.from({length:48},(_,i)=>world.groundP(i/48)),'road',true);connect(road[0],road.at(-1));
 // The whole authored path is a navigable spine. Join adjacent safe mesh
 // cells along its length, rather than leaving distant portions as islands.
 for(const i of road){const p=nodes[i].p;for(const j of groundNodes.filter(j=>nodes[j].p.distanceTo(p)<.032).sort((a,b)=>nodes[a].p.distanceTo(p)-nodes[b].p.distanceTo(p)).slice(0,5))if(validSegment(p,nodes[j].p,.010))connect(i,j)}
 groundNodes.push(...road);
 const access=addPath(world.accessPath.slice(0,30),'access',false),doorPad=access.at(-1);const roadAccess=nearest(nodes[access[0]].p,road);if(roadAccess!==undefined)connect(roadAccess,access[0]);
 const authoredDeck=Number.isInteger(world.deckRoadIndex);
 const deck=world.route.length?addPath(world.route,'deck',!authoredDeck):[];
 if(authoredDeck&&deck.length)connect(road[world.deckRoadIndex],deck[0]);
 for(const i of deck.length&&!authoredDeck?[deck[0],deck.at(-1)]:[]){
  const p=nodes[i].p,near=groundNodes.filter(j=>nodes[j].p.distanceTo(p)<.055).sort((a,b)=>nodes[a].p.distanceTo(p)-nodes[b].p.distanceTo(p));
  for(const j of near.slice(0,8))if(validSegment(p,nodes[j].p,.010)){connect(i,j);break}
  // Access begins at the genuine ramp end. Extend its tangent over the
  // physical terrain only until it reaches an unobstructed ground cell.
  const adj=nodes[i===deck[0]?deck[1]:deck.at(-2)].p,dir=V(p.x-adj.x,0,p.z-adj.z).normalize();
  for(const turn of [0,.35,-.35,.70,-.70]){const dx=dir.x*Math.cos(turn)-dir.z*Math.sin(turn),dz=dir.x*Math.sin(turn)+dir.z*Math.cos(turn);let linked=false;
   for(const distance of [.035,.045,.055,.065]){
    const q=ground(p.x+dx*distance,p.z+dz*distance);
    if(!safeGround(q.x,q.z,.017))continue;
    const dest=groundNodes.filter(j=>nodes[j].p.distanceTo(q)<.032&&validSegment(q,nodes[j].p,.012)).sort((a,b)=>nodes[a].p.distanceTo(q)-nodes[b].p.distanceTo(q))[0];if(dest===undefined)continue;
    const samples=Array.from({length:5},(_,k)=>{const t=(k+1)/5,v=p.clone().lerp(q,t);v.y=ground(v.x,v.z).y;return v});
    if(samples.slice(1).some(v=>!safeGround(v.x,v.z,.011)))continue;
    let prev=i;for(const v of samples){const j=add(v,'deck-link');connect(prev,j);prev=j}connect(prev,dest);linked=true;break
   }if(linked)break
  }
 }

 const deckBranch=world.deckAccess?addPath(world.deckAccess.path,'deck-link',false):[];
 if(deckBranch.length){connect(road[world.deckAccess.roadIndex],deckBranch[0]);connect(deckBranch.at(-1),deck[world.deckAccess.deckIndex])}
 const wheelBranch=world.wheelAccess?addPath(world.wheelAccess.path,'deck-link',false):[];
 if(wheelBranch.length){const start=world.wheelAccess.deck?deckBranch[world.wheelAccess.index]:road[world.wheelAccess.index];if(start!==undefined)connect(start,wheelBranch[0])}
 const entry=addPath(u.route.entry,'burrow',false),front=addPath(u.route.front,'burrow',false),rear=addPath(u.route.rear,'burrow',false),exit=addPath(u.route.exit,'burrow',false);
 connect(entry.at(-1),front[0]);connect(front.at(-1),rear[0]);connect(rear.at(-1),front[0]);connect(front.at(-1),exit[0]);
 // Connect actual authored portal lips through the same clear approach
 // used in the approved diorama footage. Generic grid nodes deliberately
 // reject the hole itself, so joining to the nearest grid cell failed.
 const gLocal=(x,z)=>V(x,world.height(x,z)+.004,z),entryApproach=addPath([world.groundP(0),gLocal(-.095,.045),u.route.entry[0]],'portal-link',false);
 connect(road[0],entryApproach[0]);connect(entryApproach.at(-1),entry[0]);
 const portalSurface=[entryApproach[0]];let exitApproach=[];
 if(!world.lake){exitApproach=addPath([u.route.exit.at(-1),gLocal(.107,.068),gLocal(.058,.028),world.groundP(0)],'portal-link',false);connect(exit.at(-1),exitApproach[0]);connect(exitApproach.at(-1),road[0]);portalSurface.unshift(exitApproach.at(-1))}

 const nearestFront=(x,z)=>front.reduce((a,b)=>Math.hypot(nodes[b].p.x-x,nodes[b].p.z-z)<Math.hypot(nodes[a].p.x-x,nodes[a].p.z-z)?b:a,front[0]);
 const cacheNode=nearestFront(world.ecology?.cache.x??-.034,world.ecology?.cache.z??.147),nestNode=nearestFront(.040,.139);
 // The warm visible underground bedroom doubles as a nursery. Small side
 // alcoves leave the mother and the traversable main corridor unobstructed.
 const nursery=[],nestY=nodes[nestNode].p.y;
 for(const [x,z] of [[.006,.083],[.050,.083],[.075,.090],[.026,.088]]){
  const p=V(x,nestY,z),inside=(q)=>[[0,0],[-.009,0],[.009,0],[0,-.009],[0,.009]].every(([dx,dz])=>u.voidField(q.x+dx,q.y-LIFT+.014,q.z+dz)<-.001);
  if(!inside(p)||Math.min(...front.map(i=>nodes[i].p.distanceTo(p)))<.040)continue;
  const connected=[...front].sort((a,b)=>nodes[a].p.distanceTo(p)-nodes[b].p.distanceTo(p)).find(i=>nodes[i].p.distanceTo(p)<.079&&Array.from({length:9},(_,j)=>inside(p.clone().lerp(nodes[i].p,j/8))).every(Boolean));
  if(connected!==undefined){const n=add(p,'nest');connect(n,connected);nursery.push(n)}
 }
 const undergroundKind=k=>k==='burrow'||k==='nest';
 const shore=world.lake?groundNodes.filter(i=>{const p=nodes[i].p;return Math.abs(p.x-.043)<.035&&Math.abs(p.z-.03)<.055}).sort((i,j)=>nodes[i].p.distanceTo(ground(.043,.029))-nodes[j].p.distanceTo(ground(.043,.029))):[];
 const wheel=world.wheelSpin?.parent,wheelCenter=wheel?wheel.position.clone().add(V(0,LIFT,0)):null,wheelR=world.wheelSpin?.userData.radius||.056,wheelSites=wheelCenter?groundNodes.filter(i=>{const p=nodes[i].p;return Math.hypot(p.x-wheelCenter.x,p.z-wheelCenter.z)<.1&&p.z>wheelCenter.z+.028}).sort((i,j)=>nodes[i].p.distanceTo(wheelCenter)-nodes[j].p.distanceTo(wheelCenter)):[];
 
 if(wheelBranch.length)wheelSites.unshift(wheelBranch.at(-1));
 const foodSites=groundNodes.filter(i=>{let p=nodes[i].p,d=Math.hypot(p.x-world.foodSite.x,p.z-world.foodSite.z);return d>.039&&d<.086});
 const waterSites=groundNodes.filter(i=>{let p=nodes[i].p,d=Math.hypot(p.x-world.waterSite.x,p.z-world.waterSite.z);return d>.020&&d<.070});
 const portalPoints=[...entryApproach,...exitApproach,...portalSurface].map(i=>nodes[i].p);
 const portalDistance=p=>Math.min(...portalPoints.map(q=>dist(p,q)));
 // Keep entrances clear of long sleep / play / spawn reservations. Moving
 // hamsters can still cross the approaches; a tunnel owner gets right of way.
 const component=new Set([road[0]]),queue=[road[0]];while(queue.length){const i=queue.shift();for(const [j] of edges[i])if(!component.has(j)&&!undergroundKind(nodes[j].kind)&&nodes[j].kind!=='access'){component.add(j);queue.push(j)}}
 const bathNode=world.ecology?nearest(ground(world.ecology.bathSite.x,world.ecology.bathSite.z),groundNodes.filter(i=>component.has(i))):null;
 const sleepSites=groundNodes.filter(i=>component.has(i)&&(nodes[i].kind==='floor'||nodes[i].kind==='road')&&portalDistance(nodes[i].p)>.041);
 // The lake has less dry land. Existing adult residents can start on its
 // connected physical boardwalk if every dry resting spot is occupied.
 // This preserves their identity and avoids silently omitting residents.
 const overflowDeck=world.lake?deck.slice(4,-4).filter(i=>component.has(i)&&portalDistance(nodes[i].p)>.041):[];
 const radiusComponents=new Map();
 function connectedFor(rad){const key=Math.ceil(rad*1000);if(radiusComponents.has(key))return radiusComponents.get(key);const seen=new Set([road[0]]),q=[road[0]];while(q.length){const i=q.shift();for(const [j] of edges[i]){const n=nodes[j];if(seen.has(j)||undergroundKind(n.kind)||n.kind==='access'||n.kind==='floor'&&!safeGround(n.p.x,n.p.z,rad*.8))continue;seen.add(j);q.push(j)}}radiusComponents.set(key,seen);return seen}


 function clear(p,a){return !agents.some(b=>b!==a&&dist(p,b)<a.radius+b.radius+GAP)}
 function permit(n,a,ignoreAgents=false){const item=nodes[n];if(item.kind==='floor'&&!safeGround(item.p.x,item.p.z,a.radius*.8))return false;if(undergroundKind(item.kind)&&owner&&owner!==a.id)return false;if(item.kind==='access'&&held?.id!==a.id)return false;return ignoreAgents||clear(item.p,a)}
 function route(a,target,{tunnel=false,ignoreAgents=false}={}){
  const start=a.node;if(start===target)return [];const open=[start],cost=new Map([[start,0]]),prev=new Map(),done=new Set(),goal=nodes[target].p;
  while(open.length){open.sort((i,j)=>cost.get(i)+nodes[i].p.distanceTo(goal)-cost.get(j)-nodes[j].p.distanceTo(goal));let i=open.shift();if(i===target){let path=[];while(i!==start){path.unshift(i);i=prev.get(i)}return path}if(done.has(i))continue;done.add(i);
   for(const [j,d] of edges[i]){const k=nodes[j].kind;if(done.has(j)||(!tunnel&&undergroundKind(k))||!permit(j,a,ignoreAgents))continue;const p=nodes[i].p,q=nodes[j].p;if(!ignoreAgents&&!clear(p.clone().lerp(q,.5),a))continue;
    const c=cost.get(i)+d;if(c<(cost.get(j)??Infinity)){cost.set(j,c);prev.set(j,i);open.push(j)}
   }
  }return null
 }
 function aim(a,list,behavior,extra={}){for(let i of list){let p=route(a,i,extra);if(p!==null){a.route=p;a.goal=i;a.behavior=behavior;a.phase=p.length?'travel':'perform';a.remain=extra.remain??2+random(a)*2;a.blocked=0;a.after=extra.after||null;if(!p.length)arrive(a);return true}}return false}
 const rest=(a,kind='rest',d=1+random(a)*2)=>{if(a.contact||a.contactAnchor){const follower=a.contact?a:agents.find(x=>x.id===a.contactAnchor);if(follower?.contact){follower.contact.retreat=true;a.contactPending={kind,d};return}}a.behavior=kind;a.phase='perform';a.remain=d;a.actionTime=0;a.inventoryTime=0;a.actionUnits=0;a.route=[];a.after=null};
 function spawn(p,existing=agents,near=false,pop=existing.length+1,places=sleepSites){
  const scale=displayScale(p,pop),rad=radius(scale),eligible=i=>(places!==sleepSites||connectedFor(rad).has(i))&&(nodes[i].kind!=='floor'||safeGround(nodes[i].p.x,nodes[i].p.z,rad*.8))&&existing.every(a=>dist(nodes[i].p,a)>=rad+a.radius+GAP);
  let sites=places.filter(eligible);if(!sites.length&&places===sleepSites)sites=overflowDeck.filter(eligible);
  if(!sites.length)return null;const rng={rng:hash(p.id)},r=random(rng);sites.sort((i,j)=>near?nodes[i].p.distanceTo(nodes[entry[0]].p)-nodes[j].p.distanceTo(nodes[entry[0]].p):0);
  const i=near?sites[0]:sites[Math.floor(r*sites.length)],q=nodes[i].p;return {id:p.id,color:p.color,breed:p.breed,fur:p.fur,role:lifeStage(p)==='young'?'baby':p.role,lifeStage:lifeStage(p),scale,radius:rad,x:q.x,y:q.y,z:q.z,node:i,heading:r*Math.PI*2,rng:hash(p.id),pace:.85+r*.3,behavior:'rest',phase:'perform',remain:.6+r,route:[],hunger:13+r*5,thirst:10+r*7,stride:0,visits:{},lastTouch:-10,cheek:0,carried:memory.carried[p.id]||0};
 }
 function syncResidents(residents){const ids=new Set(residents.map(p=>p.id));for(let i=agents.length-1;i>=0;i--)if(!ids.has(agents[i].id)){if(owner===agents[i].id)owner=null;if(waterOwner===agents[i].id)waterOwner=null;if(wheelOwner===agents[i].id)wheelOwner=null;if(held?.id===agents[i].id)held=null;agents.splice(i,1)}
  for(const p of residents){let a=agents.find(q=>q.id===p.id);if(!a){a=spawn(p,agents,false,residents.length);if(a)agents.push(a);continue}a.lifeStage=lifeStage(p);a.role=a.lifeStage==='young'?'baby':p.role;const scale=displayScale(p,residents.length),next=a.scale+clamp(scale-a.scale,-.004,.004),rad=radius(next);if(!a.contact&&!a.contactAnchor&&agents.every(b=>b===a||dist(a,b)>=rad+b.radius+GAP)){a.scale=next;a.radius=rad}}
 }
 function insertResidents(ps){const staged=[];for(const p of ps){let a=spawn(p,[...agents,...staged],false,agents.length+ps.length);if(!a)return false;staged.push(a)}agents.push(...staged);return true}
 function insertResidentNearNest(p){
  if(pairing?.phase==='nesting'){
   if(!nestReady())return false;const a=spawn(p,agents,false,agents.length+1,nursery);if(!a)return false;
   a.bornInNest=true;a.behavior='sleep';a.sleepPose='curl';a.remain=3;agents.push(a);return true
  }
  const a=spawn(p,agents,true,agents.length+1);if(!a)return false;agents.push(a);return true
 }
 const floorFree=a=>a&&!a.contact&&!a.contactAnchor&&!a.waterPhase&&!a.wheelPhase&&!undergroundKind(nodes[a.node].kind)&&nodes[a.node].kind!=='access'&&a.phase!=='travel';
 function chooseSleep(a){a.sleepPose=['curl','curl','curl','prone','prone','belly'][Math.floor(random(a)*6)];a.sleepBuddy=null;a.contactAttempted=false;const friends=agents.filter(b=>b!==a&&b.behavior==='sleep'&&b.phase==='perform'&&floorFree(b)).sort((b,c)=>dist(a,b)-dist(a,c));
  for(const b of friends){const nearby=sleepSites.filter(i=>dist(nodes[i].p,b)<a.radius+b.radius+.026).sort((i,j)=>dist(nodes[i].p,b)-dist(nodes[j].p,b));if(aim(a,nearby,'sleep',{remain:30+random(a)*30})){a.sleepBuddy=b.id;return}}
  if(portalDistance(a)<.05){const sites=[...sleepSites].sort((i,j)=>dist(a,nodes[i].p)-dist(a,nodes[j].p));if(aim(a,sites,'sleep',{remain:30+random(a)*30}))return;rest(a,'alert',.8);return}
  rest(a,'sleep',30+random(a)*30);
 }
 function yieldBlocking(a,target){
  const path=route(a,target,{tunnel:true,ignoreAgents:true});if(!path)return false;
  for(const b of agents){if(b===a||b.portalYield||undergroundKind(nodes[b.node].kind)||b.waterPhase||b.wheelPhase||held?.id===b.id)continue;
   if(path.some(i=>dist(nodes[i].p,b)<a.radius+b.radius+GAP+.009)){
    b.portalYield=true;if(b.behavior==='sleep')rest(b,'wake',1.2);else if(b.phase!=='travel')b.remain=0
   }
  }return true
 }
 function seekBurrow(a,kind='burrow'){if(pairing?.phase==='nesting'&&pairing.mother!==a.id)return false;if(owner&&owner!==a.id)return false;owner=a.id;const target=kind==='nesting'?nestNode:cacheNode;if(aim(a,[target],kind,{tunnel:true,remain:7+random(a)*9})){return true}yieldBlocking(a,target);owner=null;return false}
 function leaveBurrow(a){
  if(owner&&owner!==a.id){rest(a,'rest',.8);return}owner=a.id;
  if(a.node===cacheNode||a.node===nestNode){const at=front.indexOf(a.node);let path=world.lake?[...front.slice(at+1),...rear.slice(1),...entry.slice(0,-1).reverse(),...entryApproach.slice(0,-1).reverse(),road[0]]:[...front.slice(at+1),...exit.slice(1),...exitApproach.slice(1),road[0]];
   if(path.every(n=>permit(n,a))){a.route=path;a.goal=path.at(-1);a.behavior='return';a.phase='travel';a.after='surface';a.blocked=0;return}
  }
  if(!aim(a,portalSurface,'return',{tunnel:true,after:'surface'})){for(const target of portalSurface)yieldBlocking(a,target);
   for(const b of agents)if(b!==a&&floorFree(b)&&portalDistance(b)<.063&&!b.portalYield){b.portalYield=true;if(b.behavior==='sleep')rest(b,'wake',1.2);else b.remain=0}
   rest(a,'rest',.8)
  }
 }
 function runAway(a,from=a){
  const sites=sleepSites.filter(i=>dist(nodes[i].p,a)>.026&&dist(nodes[i].p,a)<.19).sort((i,j)=>dist(nodes[j].p,from)-dist(nodes[i].p,from));
  return aim(a,sites.slice(0,80),'scurry',{remain:.65})||aim(a,sites.slice(80),'scurry',{remain:.65})
 }
 function choosePlay(a){
  if(!floorFree(a)||clock-(a.lastPlay??-40)<24)return false;
  const b=agents.filter(b=>b!==a&&floorFree(b)&&!['sleep','wake','courtship','nesting','play','scurry'].includes(b.behavior)&&clock-(b.lastPlay??-40)>24&&dist(a,b)<.16).sort((b,c)=>dist(a,b)-dist(a,c))[0];if(!b)return false;
  const sites=sleepSites.filter(i=>{const d=dist(nodes[i].p,b);return d>a.radius+b.radius+GAP&&d<.095&&dist(nodes[i].p,a)>.018}).sort((i,j)=>dist(nodes[i].p,b)-dist(nodes[j].p,b))
  if(!aim(a,sites,'play',{remain:1.4}))return false;
  a.lastPlay=b.lastPlay=clock;b.reactionFrom={x:a.x,y:a.y,z:a.z};b.scurryPending=true;rest(b,'alert',.45);return true
 }
 function choose(a){
  if(held?.id===a.id){if(undergroundKind(nodes[a.node].kind)&&held.status!=='ready'){leaveBurrow(a);return}if(held.status==='ready'){rest(a,'held',Infinity);return}if(held.status==='waiting'){if(aim(a,[doorPad],'pickup'))held.status='approach';else rest(a,'rest',.6);return}}
  if(pairing?.phase==='nesting'&&a.id===pairing.mother){
   if(a.node===nestNode){rest(a,'nesting',2.5);return}
   if(undergroundKind(nodes[a.node].kind)){if(!owner||owner===a.id){owner=a.id;if(aim(a,[nestNode],'nesting',{tunnel:true,remain:3}))return}rest(a,'rest',.8);return}
   if(seekBurrow(a,'nesting'))return;rest(a,'rest',.8);return
  }
  if(undergroundKind(nodes[a.node].kind)){
   if(a.bornInNest&&pairing?.phase==='nesting'){rest(a,'sleep',3);a.sleepPose='curl';return}
   if(activeLife&&a.carried>0){rest(a,'unload',Math.max(1.5,a.carried*.6+.5));return}
   if(!a.bornInNest&&random(a)<.30&&a.energyDone!==true){a.energyDone=true;rest(a,'sleep',5+random(a)*8);a.sleepPose='curl';return}
   leaveBurrow(a);return
  }
  if(a.behavior==='wake'){rest(a,'stretch',1.2);return}
  if(a.portalYield){const sites=sleepSites.filter(i=>portalDistance(nodes[i].p)>.075&&dist(nodes[i].p,a)>.04).sort((i,j)=>dist(a,nodes[i].p)-dist(a,nodes[j].p));if(aim(a,sites,'return',{remain:1})){a.portalYield=false;return}rest(a,'alert',1.2);return}
  if(a.scurryPending){a.scurryPending=false;const from=a.reactionFrom||a;a.reactionFrom=null;if(runAway(a,from))return;rest(a,'sniff',1.2);return}

  if(nodes[a.node].kind==='access'){if(aim(a,[access[0]],'return',{after:'surface'}))return}
  if(a.queuedPark){const k=a.queuedPark;a.queuedPark=null;if(park(a,k))return}
  if(pairing&&[pairing.father,pairing.mother].includes(a.id)){
   if(pairing.phase==='courtship'){const b=agents.find(b=>b.id===(a.id===pairing.father?pairing.mother:pairing.father));if(b){if(dist(a,b)<.13){a.face=angle(a,b);rest(a,'courtship',3);return}const near=sleepSites.filter(i=>dist(nodes[i].p,b)<.13).sort((i,j)=>dist(nodes[i].p,b)-dist(nodes[j].p,b));if(aim(a,near,'courtship'))return}}
  }
  if(activeLife&&a.carried>0&&seekBurrow(a,'carry'))return;
  if(activeLife&&a.hunger>24&&memory.stash>0&&random(a)<.3&&seekBurrow(a,'steal'))return;
  if(a.hunger>24&&options.consume?.('food',0,false,a.id)!==false&&aim(a,foodSites,'eat'))return;
  if(a.thirst>24&&options.consume?.('water',0,false,a.id)!==false&&aim(a,waterSites,'drink'))return;
  const r=random(a);if(r<.51){chooseSleep(a);return}if(r<.58){rest(a,'wash',2.7);return}if(r<.63){rest(a,'groom',3.2);return}if(r<.67){rest(a,'sniff',1.5);return}
  if(r<.71&&bathNode!==null&&aim(a,[bathNode],'sandbath',{remain:4.5}))return;
  if(r<.76&&activeLife&&memory.stash<30&&aim(a,foodSites,'collect',{remain:3.7}))return;
  if(r<.80&&activeLife&&world.cfg.deep&&aim(a,[nearest(ground(world.digSpot.x,world.digSpot.z))].filter(i=>i!==undefined),'dig',{remain:4}))return;
  if(r<.83&&seekBurrow(a))return;if(r<.89&&choosePlay(a))return;
  if(r<.89&&world.lake&&park(a,'lake'))return;if(r<.93&&park(a,'wheel'))return;if(r<.96&&deck.length&&aim(a,[deck[(deck.length*.65)|0]],'terrace'))return;
  const list=sleepSites.map(i=>[i,random(a)]).sort((x,y)=>x[1]-y[1]).slice(0,20).map(x=>x[0]);if(!aim(a,list,'explore'))rest(a)
 }
 function arrive(a){
  a.phase='perform';a.actionTime=0;a.inventoryTime=0;a.actionUnits=0;a.visits[a.behavior]=(a.visits[a.behavior]||0)+1;
  if(a.behavior==='pickup'){held.status='ready';a.behavior='held';a.remain=Infinity;return}
  if(a.behavior==='eat'){if(options.consume?.('food',3,false,a.id)!==false){a.hunger=0;a.remain=3.2;a.face=angle(a,{...world.foodSite,y:a.y})}else rest(a)}
  if(a.behavior==='drink'){if(options.consume?.('water',2,false,a.id)!==false){a.thirst=0;a.remain=2;a.face=angle(a,{...world.waterSite,y:a.y})}else rest(a)}
  if(a.behavior==='lake'){a.waterPhase='swim';a.waterTime=0;a.shorePoint=V(a.x,a.y,a.z);return}
  if(a.behavior==='wheel'){a.wheelPhase='boarding';a.wheelTime=0;a.wheelStart=V(a.x,a.y,a.z);return}
  if(a.behavior==='burrow'||a.behavior==='carry'){a.energyDone=false;if(a.carried)rest(a,'unload',a.carried*.6+.5);else{rest(a,'sleep',6+random(a)*10);a.sleepPose='curl'}}
  if(a.behavior==='nesting'){rest(a,'nesting',2.5)}
  if(a.behavior==='steal'){if(activeLife&&memory.stash>0)rest(a,'steal',2.8);else rest(a)}
  if(a.behavior==='return'&&a.after==='surface'){if(owner===a.id)owner=null;a.energyDone=false;a.bornInNest=false;rest(a)}
 }
 function swim(a,dt){
  const ring=(floatPositions[0]||V(world.lake.center[0],world.lake.waterY,world.lake.center[1])).clone().add(V(0,LIFT,0)),phase=a.waterPhase;
  let target=phase==='swim'?V(ring.x,world.lake.waterY+LIFT-.006,ring.z):phase==='climb'?ring.clone().add(V(0,.005,0)):phase==='float'?ring.clone().add(V(0,.005,0)):a.shorePoint.clone();
  const d=dist(a,target),step=Math.min(d,dt*(phase==='float'?.065:phase==='climb'?.028:.043)),p=d>1e-8?V(a.x,a.y,a.z).lerp(target,step/d):target;
  if(!clear(p,a))return false;let moving=d>.0004; if(moving)turn(a,angle(a,p),dt);a.x=p.x;a.y=p.y;a.z=p.z;a.stride+=step*100;
  a.behavior=phase==='swim'||phase==='return'?'swim':phase==='climb'?'climb':'rest';a.phase='perform';
  if(phase==='swim'&&d<.009)a.waterPhase='climb';
  if(phase==='climb'&&d<.002){a.waterPhase='float';a.waterTime=8+random(a)*7}
  if(phase==='float'){a.waterTime-=dt;if(a.waterTime<=0)a.waterPhase='return'}
  if(phase==='return'&&d<.001){a.waterPhase=null;waterOwner=null;rest(a,'rest',1)}
  return moving&&phase!=='float';
 }
 function runWheel(a,dt){
  const bottom=wheelCenter.clone().add(V(0,-wheelR+.005,0)),phase=a.wheelPhase;
  const target=phase==='boarding'?bottom:phase==='running'?bottom:a.wheelStart;
  const d=dist(a,target),step=Math.min(d,.036*dt),p=d>1e-8?V(a.x,a.y,a.z).lerp(target,step/d):target;if(!clear(p,a))return false;
  if(phase==='running'){a.heading=Math.PI/2;a.stride+=dt*13;a.wheelTime-=dt;world.wheelSpin.rotation.z-=dt*3.1;if(a.wheelTime<=0)a.wheelPhase='exiting';a.behavior='wheel';return true}
  a.x=p.x;a.y=p.y;a.z=p.z;turn(a,angle(a,p),dt);if(d<.001){if(phase==='boarding'){a.wheelPhase='running';a.wheelTime=4+random(a)*5}else{a.wheelPhase=null;wheelOwner=null;rest(a,'rest',1)}}return step>0
 }
 function tryContact(a){
  if(a.contactAttempted||a.sleepPose!=='prone'||!a.sleepBuddy||a.actionTime<2||a.remain<8)return;
  a.contactAttempted=true;const b=agents.find(q=>q.id===a.sleepBuddy);if(!b||b.behavior!=='sleep'||b.sleepPose!=='curl'||b.phase!=='perform'||b.remain<8||b.contactAnchor||b.contact)return;
  const target=solveSleepContact(a,b,(x,z)=>ground(x,z).y);if(!target||!safeGround(target.x,target.z,a.radius*.8))return;
  const start=V(a.x,a.y,a.z),end=V(target.x,target.y,target.z);
  for(let i=0;i<=12;i++){const q=start.clone().lerp(end,i/12);if(!safeGround(q.x,q.z,a.radius*.8)||agents.some(c=>c!==a&&c!==b&&dist(q,c)<a.radius+c.radius+GAP))return}
  a.contact={buddy:b.id,origin:start,target:end,yaw:target.yaw,oldPose:a.sleepPose,oldHeading:a.heading,phase:'turn',time:0,retreat:false,plane:target.axis};a.sleepPose='lean';b.contactAnchor=a.id;
 }
 function contactTick(a,dt){
  const c=a.contact,b=agents.find(q=>q.id===c.buddy);a.remain-=dt;if(!b||a.remain<=0||b.remain<=0||b.behavior!=='sleep'||a.contactPending)c.retreat=true;
  const target=c.retreat?c.origin:c.target;
  if(c.retreat)c.phase='retreat';
  if(c.phase==='turn'){c.time+=dt;turn(a,c.yaw,dt);if(c.time>1.3){c.phase='approach';}return false}
  if(c.phase==='approach'||c.phase==='retreat'){let d=dist(a,target),step=Math.min(d,dt*.016),q=d?V(a.x,a.y,a.z).lerp(target,step/d):target;
   if(agents.some(p=>p!==a&&p!==b&&dist(q,p)<a.radius+p.radius+GAP)){c.retreat=true;return false}
   a.x=q.x;a.y=q.y;a.z=q.z;if(d<.00015){if(c.retreat){a.contact=null;a.sleepPose=c.oldPose;if(b)b.contactAnchor=null;const p=a.contactPending;a.contactPending=null;rest(a,p?.kind||'wake',p?.d||1.2);if(b?.contactPending){const q=b.contactPending;b.contactPending=null;rest(b,q.kind,q.d)}}else c.phase='resting'}return false
  }return false
 }
 function update(a,dt,met){
  a.hunger=Math.min(100,a.hunger+met*.32*(a.behavior==='sleep'?.48:1));a.thirst=Math.min(100,a.thirst+met*.38*(a.behavior==='sleep'?.48:1));
  if(a.contact)return contactTick(a,dt);if(a.contactAnchor){const follower=agents.find(q=>q.id===a.contactAnchor);if(follower?.contact){a.remain-=dt;if(a.remain<=0||a.contactPending)follower.contact.retreat=true;return false}a.contactAnchor=null}
  if(a.waterPhase)return swim(a,dt);if(a.wheelPhase)return runWheel(a,dt);
  if(a.phase==='travel'){const i=a.route[0];if(i===undefined){arrive(a);return false}const p=nodes[i].p;const t=angle(a,p);if(turn(a,t,dt)>.34)return false;const d=dist(a,p),step=Math.min(d,.052*a.pace*dt*(['scurry','play'].includes(a.behavior)?1.32:1)),v=d>1e-8?V(a.x,a.y,a.z).lerp(p,step/d):p;
   if(!clear(v,a)){a.blocked=(a.blocked||0)+dt;if(a.blocked>3){const path=route(a,a.goal,{tunnel:owner===a.id});if(path?.length){a.route=path;a.blocked=0}else{if(waterOwner===a.id&&!a.waterPhase)waterOwner=null;if(wheelOwner===a.id&&!a.wheelPhase)wheelOwner=null;a.remain=.8;a.phase='perform';a.behavior='rest';a.route=[]}}return false}
   const oldNode=nodes[a.node],nextNode=nodes[i],sloped=['deck','deck-link'].includes(oldNode.kind)||['deck','deck-link'].includes(nextNode.kind);
   if(sloped){const tangent=p.clone().sub(V(a.x,a.y,a.z)).normalize();if(tangent.lengthSq()>.2){const right=V(0,1,0).cross(tangent).normalize(),up=tangent.clone().cross(right).normalize();if(right.lengthSq()>.1)a.surfaceFrame={right:right.toArray(),up:up.toArray(),tangent:tangent.toArray(),tier:'terrace'}}}else a.surfaceFrame=null;
   a.x=v.x;a.y=v.y;a.z=v.z;a.stride+=step*120/a.scale;a.blocked=0;if(d<=step+1e-8){a.node=i;a.route.shift();if(!a.route.length)arrive(a)}return step>0;
  }
  if(a.face!=null&&a.behavior!=='sleep')turn(a,a.face,dt);
  a.actionTime=(a.actionTime||0)+dt;if(activeLife)a.inventoryTime=(a.inventoryTime||0)+dt;if(a.behavior==='sleep')tryContact(a);
  if(activeLife&&a.behavior==='dig'){world.updateDig(Math.min(1,world.digAmount+dt*.18),clock,true);memory.dig=world.digAmount;for(const i of groundNodes){const p=nodes[i].p;if(Math.hypot(p.x-world.digSpot.x,p.z-world.digSpot.z)<.09)p.y=ground(p.x,p.z).y}a.y=ground(a.x,a.z).y}
  if(activeLife&&a.behavior==='collect'&&a.phase==='perform'&&a.carried<6&&memory.stash+a.carried<36){let n=Math.floor(a.inventoryTime/.6);while((a.actionUnits||0)<n&&a.carried<6){a.actionUnits=(a.actionUnits||0)+1;if(options.transferFood?.(1)!==false){a.carried++;memory.carried[a.id]=a.carried}}}
  if(activeLife&&a.behavior==='unload'&&a.phase==='perform'){let n=Math.floor(a.inventoryTime/.6);while((a.actionUnits||0)<n&&a.carried>0&&memory.stash<36){a.actionUnits=(a.actionUnits||0)+1;memory.stash++;a.carried--;memory.carried[a.id]=a.carried}}
  if(activeLife&&a.behavior==='steal'&&a.inventoryTime>=.6&&!a.actionUnits&&memory.stash>0){memory.stash--;a.actionUnits=1;a.hunger=Math.max(0,a.hunger-15)}
  if(a.behavior==='sleep'&&a.remain<=dt){rest(a,'wake',1.2);return false}
  if(a.behavior==='unload'&&a.remain<=dt){rest(a,'sleep',5);return false}
  a.remain-=dt;if(a.remain<=0)choose(a);return false
 }
 function interact(id){
  const a=agents.find(p=>p.id===id);if(!a||arranging||held||clock-a.lastTouch<3||pairing?.phase==='nesting'&&pairing.mother===id)return false;
  a.lastTouch=clock;a.scurryPending=true;a.reactionFrom={x:a.x,y:a.y,z:a.z};
  if(a.behavior==='sleep')rest(a,'wake',1.2);else if(floorFree(a))rest(a,'curious',.65);
  for(const b of agents)if(b!==a&&floorFree(b)&&dist(a,b)<.07&&!['sleep','nesting','courtship'].includes(b.behavior)&&clock-(b.lastAlert??-10)>8){b.lastAlert=clock;b.face=angle(b,a);rest(b,'alert',.7)}
  return true
 }
 function requestHold(id){const a=agents.find(p=>p.id===id);if(!a||held||arranging)return false;held={id,status:'waiting'};if(a.behavior==='sleep')rest(a,'wake',1.2);else if(a.phase!=='travel')choose(a);return true}
 function releaseHold(){if(!held)return false;const a=agents.find(p=>p.id===held.id);held=null;if(a)rest(a,'rest',.2);return true}
 function setPairing(p){const old=pairing;pairing=p;const sig=p?JSON.stringify([p.father,p.mother,p.phase]):'';if(sig!==pairSignature){pairSignature=sig;pairStartedAt=clock;if(old?.phase==='nesting'&&!p){const mother=agents.find(a=>a.id===old.mother);if(mother)mother.remain=0}for(const a of agents)if(p&&[p.father,p.mother].includes(a.id)){if(a.behavior==='sleep')rest(a,'wake',1.2);else if(floorFree(a))a.remain=0}}}
 const pairReady=()=>{const a=agents.find(a=>a.id===pairing?.father),b=agents.find(a=>a.id===pairing?.mother);return !!(a&&b&&a.behavior==='courtship'&&b.behavior==='courtship'&&dist(a,b)<.14)};
 const pairingProgressing=()=>!!pairing&&clock-pairStartedAt<90&&agents.some(a=>[pairing.father,pairing.mother].includes(a.id)&&a.phase==='travel'&&['courtship','nesting'].includes(a.behavior)&&a.blocked<2.5);
 const nestReady=()=>agents.some(a=>a.id===pairing?.mother&&a.behavior==='nesting'&&a.node===nestNode&&a.phase==='perform')&&nursery.length>0;
 function requestPark(id,station){const a=agents.find(p=>p.id===id);if(!a||held||!floorFree(a))return false;if(a.behavior==='sleep'){a.queuedPark=station;rest(a,'wake',1.2);return true}return park(a,station)}
 function park(a,station){if(station==='tunnel')return seekBurrow(a);if(station==='bridge'&&deck.length)return aim(a,[deck[Math.floor(deck.length*.55)]],'terrace');if(station==='sandpit'&&bathNode!==null)return aim(a,[bathNode],'sandbath',{remain:4.5});if((station==='lake'||station==='swim')&&shore.length&&!waterOwner){if(aim(a,shore,'lake')){waterOwner=a.id;return true}}if(station==='wheel'&&wheelSites.length&&!wheelOwner){if(aim(a,wheelSites,'wheel')){wheelOwner=a.id;return true}}return false}
 function announceRefill(id){for(const a of agents)if(id==='food')a.hunger=Math.max(a.hunger,25);else a.thirst=Math.max(a.thirst,25)}
 syncResidents(options.residents||[]);
 return {world, syncResidents,insertResidents,insertResidentNearNest,insertResident:insertResidentNearNest,requestHold,releaseHold,get held(){return held&&{...held}},interact,requestPark,setPairing,pairReady,nestReady,pairingProgressing,canDepart:id=>!agents.some(a=>a.id===id&&!floorFree(a)),beginArrange(){if(held)return false;arranging=true;return true},endArrange(){arranging=false;return true},applyLayout(){return false},canLayout(){return false},feed(){return false},clearSnackExcept(){},announceRefill,
  advance(dt,met=dt){activeLife=Number.isFinite(met)&&met>0;dt=arranging||held?.status==='ready'?0:clamp(dt||0,0,.08);clock+=dt;let walking=new Map();if(dt>0)for(const a of agents)walking.set(a.id,update(a,dt,met));if(world.cfg.deep&&!agents.some(a=>a.behavior==='dig'&&a.phase==='perform'))world.updateDig(world.digAmount,clock,false);if(world.lake)floatPositions=world.waterState(clock);world.ecology?.update(agents,clock);
   return {agents:agents.map(a=>({id:a.id,color:a.color,breed:a.breed,fur:a.fur,role:a.role,lifeStage:a.lifeStage,scale:a.scale,radius:a.radius,x:a.x,y:a.y,z:a.z,heading:a.heading,terrain:a.surfaceFrame||null,behavior:a.behavior,phase:a.phase,sleepPose:a.sleepPose,sleepBuddy:a.sleepBuddy,walking:!!walking.get(a.id),wheelPhase:a.wheelPhase,waterPhase:a.waterPhase,stride:a.stride,clock,cheekAmount:Math.max(.24+.76*a.carried/6,['eat','steal'].includes(a.behavior)&&a.phase==='perform'?.24+.60*clamp((a.actionTime||0)/2.8):.24),foodRemaining:['eat','steal','collect'].includes(a.behavior)&&a.phase==='perform'?clamp(1-(a.actionTime||0)/Math.max(1,(a.actionTime||0)+a.remain)):undefined,contactBuddy:a.contact?.buddy||a.contactAnchor||null,contactStage:a.contact?.phase||null,visits:{...a.visits},detailedNode:nodes[a.node].kind})),held:held&&{...held},arranging,clock,wheelAngle:clock*.5,carouselAngle:0};
  },diagnostics(){return{nodes:nodes.length,ground:groundNodes.length,food:foodSites.length,water:waterSites.length,access:access.length,deck:deck.length,agents:agents.length,owner,component:component.size,deckBranchHits:world.deckAccess?.hits??null,wheelBranchHits:world.wheelAccess?.hits??null,deckConnected:deck.filter(i=>component.has(i)).length,deckEndpoints:deck.length?[deck[0],deck.at(-1)].map(i=>({p:nodes[i].p.toArray(),edges:edges[i].length,near:Math.min(...groundNodes.map(j=>nodes[i].p.distanceTo(nodes[j].p)))})):[],nursery:nursery.length,nurseryPoints:nursery.map(i=>nodes[i].p.toArray()),agentDetails:agents.map(a=>({id:a.id,node:nodes[a.node].kind,goal:a.goal===undefined?null:nodes[a.goal].kind,route:a.route.length,blocked:a.blocked||0,behavior:a.behavior,remaining:a.remain,x:a.x,y:a.y,z:a.z}))}}
 }
}
