import {waypoints,steer} from '../hamster-waypoints.js'
import {chooseSleepPose} from '../hamster-sleep-traits.js'
import {drinkPoint,drinkDistance,selectRefillResidents,waterOutlet} from '../hamster-supply.js'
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
// Preserve actual mesh separation; reserve extra space for supply circulation
// only in dense rosters, where the existing game already scales residents.
const supplyScale=(p,pop)=>{
 const original=displayScale(p,pop)*(1-.16*clamp((pop-10)/10));
 // Keep comparable actual occupied floor area at 16–30 residents.
 // This changes the real rendered skin scale as well as its collision
 // radius, rather than allowing invisible body clipping.
 const dense=Math.min(original,displayScale(p,2)*Math.sqrt(5.8/Math.max(1,pop)));
 const t=clamp((pop-12)/7);return original+(dense-original)*t
};
export function createDetailedMotion(world,options={}){
 const agents=[],nodes=[],edges=[],groundNodes=[],u=world.underground,worldClock=()=>clock;
 const foodReservations=new Set(),drinkReservations=new Map();const population=options.residents?.length||0,placementScale=Math.max(.18,...(options.residents||[]).map(p=>supplyScale(p,population)));const denseCircusTraffic=world.id==='circus'&&population>=20;let nextDrinkDispatch=0,nextCrowdRelief=0,lastServiceKind='water';let clock=0,arranging=false,held=null,holdFailure=null,pairing=null,pairSignature='',pairStartedAt=0,owner=null,waterOwner=null,wheelOwner=null,floatPositions=[],activeLife=false;
 // The sand, its oval lip and the timber landing sit above the substrate.
 // Use the same support for grid points, the authored road and foot contact.
 const bath=world.ecology?.bathSite
 function ground(x,z){
  let y=world.height(x,z)+.0035
  if(bath){
   const d=Math.hypot(x-bath.x,(z-bath.z)/.84)
   const sand=bath.y+.0017+.0015*Math.exp(-(((d-.033)/.007)**2))
   y+=Math.max(0,sand-y)*clamp((.047-d)/.011)
  }
  return V(x,y+LIFT,z)
 }
 let lastDig=-1;const groundCache=new Map();const obstacles=world.walkObstacles||[],memory=world.ecology?.memory||{stash:0,dig:0,carried:{}};
 function computeGround(x,z,r=.012,ignoreWater=false,ignoreFood=false){
  if(Math.abs(x)+r>.255||Math.abs(z)+r>.151)return false;
  // The rotating meshes are excluded from the static draw batches. Keep the
  // stand and the complete swept rim solid, except on the boarding trajectory.
  if(!wheelFootprintClear({x,z},r))return false;
  if(!ignoreFood&&(world.foodStations?.map(v=>v.site)??[world.foodSite]).some(v=>Math.hypot(x-v.x,z-v.z)<r+(v.radius??.035))||!ignoreWater&&(world.waterStations?.map(v=>v.site)??[world.waterSite]).some(v=>Math.hypot(x-v.x,z-v.z)<r+.021))return false;
  if(Math.abs(x)<.0885+r&&z>.1135-r)return false
  if(Math.abs(x)<.0365+r&&z>.046-r*.55)return false; // reserved actual ramp
  if(world.lake&&Math.hypot((x-world.lake.center[0])/(world.lake.rx+r),(z-world.lake.center[1])/(world.lake.rz+r))<1.03)return false;
  const y=world.height(x,z);
  // The true ramp lip is walkable: a whole-ramp AABB blocked its own entry.
  // Reserve only raised sections that physically occupy a hamster's height.
  if(world.route?.length>1){let nearest=Infinity,lift=0;for(let i=1;i<world.route.length;i++){const a=world.route[i-1],b=world.route[i],dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/Math.max(1e-8,dx*dx+dz*dz)),px=a.x+dx*t,pz=a.z+dz*t,d=(x-px)**2+(z-pz)**2;if(d<nearest){nearest=d;lift=a.y+(b.y-a.y)*t-y}}if(nearest<(.031+r)**2&&lift>.012&&lift<.041)return false}
  if(![[0,0],[r,0],[-r,0],[0,r],[0,-r]].every(([a,b])=>u.voidField(x+a,world.height(x+a,z+b)-.005,z+b)>.001))return false;
  return !obstacles.some(b=>x+r>b[0]&&x-r<b[3]&&z+r>b[2]&&z-r<b[5]&&y+.003<b[4]&&y+.035>b[1]);
 }
 // Resolve the complete bottle assembly against the actual underground
 // cutaway, scenery and dry floor, before constructing the navigation grid.
 const reservedRoad=Array.from({length:48},(_,i)=>world.groundP(i/48));
 const reservedAccess=world.accessPath.slice(0,30);
 const wheelBase=world.wheelSpin?.parent?.position,wheelFrontSign=world.wheelFront||1,reservedWheel=wheelBase?[.029,.041,.053,.065,.075].map(d=>({x:wheelBase.x,z:wheelBase.z+d*wheelFrontSign})):[];
 // Reserve the actual rotating rim and grounded stand, not merely a
 // centerline arrival gate. A bottle's nozzle is checked independently.
 const wheelFootprintClear=(p,r=0)=>{
  if(!wheelBase)return true;const x=p.x-wheelBase.x,z=(p.z-wheelBase.z)*wheelFrontSign;
  const outside=(rx,back,front)=>Math.hypot(Math.max(0,Math.abs(x)-rx),Math.max(0,back-z,z-front))>=r+.002;
  return outside((world.wheelSpin?.userData.radius||.056)+.005,-.026,.026)&&outside(.046,-.042,.025);
 };
 const poolFixture=(p,r)=>!world.lake||(Math.hypot(Math.max(0,Math.abs(p.x)-.089),Math.max(0,.113-p.z))>r+.003&&
  Math.hypot(Math.max(-.206-p.x,0,p.x+.099),Math.max(.008-p.z,0,p.z-.082))>r+.003 &&
  Math.hypot(p.x+.052,p.z+.022)>r+.036 &&
  Math.hypot(p.x+.060,p.z-.031)>r+.023 &&
  Math.hypot(p.x+.090,p.z-.045)>r+.021)
 const clearFixtures=(p,r)=>poolFixture(p,r)&&wheelFootprintClear(p,r)&&reservedRoad.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>r+.014)&&reservedAccess.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>r+.030)&&reservedWheel.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>r+.017);
 function probeReachability(){
  const r=Math.max(.009,radius(placementScale)*.8),step=.024,list=[],grid=new Map(),key=(i,j)=>i+','+j,pass=(x,z)=>computeGround(x,z,r);
  const segment=(a,b)=>[0,.25,.5,.75,1].every(t=>pass(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t));
  for(let i=-10;i<=10;i++)for(let j=-6;j<=6;j++){const p={x:i*step,z:j*step};if(pass(p.x,p.z)){grid.set(key(i,j),list.length);list.push({...p,i,j})}}
  const starts=list.map((p,i)=>({p,i})).filter(({p})=>reservedRoad.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<.032&&segment(p,q))).map(({i})=>i),seen=new Set(starts),q=[...starts];
  while(q.length){const i=q.shift(),p=list[i];for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]]){const j=grid.get(key(p.i+dx,p.j+dz));if(j===undefined||seen.has(j)||!segment(p,list[j]))continue;seen.add(j);q.push(j)}}
  const reachable=p=>pass(p.x,p.z)&&[...seen].some(i=>Math.hypot(p.x-list[i].x,p.z-list[i].z)<.035&&segment(p,list[i]));
  return {reachable,foodCount:()=>Math.min(...(world.foodStations?.length?world.foodStations.map(v=>v.site):[world.foodSite]).map(site=>Array.from({length:16},(_,i)=>{const a=i*Math.PI/8;return {x:site.x+((site.radius??.035)+.028)*Math.sin(a),z:site.z+((site.radius??.035)+.028)*Math.cos(a)}}).filter(reachable).length))}
 }
 function resolveWaterSites(){
  const initial=world.waterSite,old=world.water.userData.outlet;if(!initial.outlet||!old)return;
  const modelX=initial.modelX??initial.x,modelZ=initial.modelZ??initial.z;
  // A normal single-mouth bottle at each genuinely separate open site.
  // The two extra bottles are deterministic for larger rosters; they use
  // the same model, never floating or colocated on an invisible route.
  for(const previous of world.waterStations||[])if(previous.model!==world.water)previous.model.removeFromParent();
  world.waterStations=[];const template=world.water.clone(true),targetCount=population>=20?3:population>=6?2:1;
  const candidates=[{x:initial.x,z:initial.z}];
  for(let x=-.228;x<=.229;x+=.012)for(let z=-.126;z<=.126;z+=.012)candidates.push({x,z});
  for(let index=0;index<targetCount;index++){
   const sites=world.waterStations.map(v=>v.site),positions=[...candidates].sort((a,b)=>{
    const score=p=>index?Math.min(...sites.map(q=>Math.hypot(p.x-q.x,p.z-q.z)))-.14*Math.hypot(p.x-modelX,p.z-modelZ): -Math.hypot(p.x-modelX,p.z-modelZ);
    return score(b)-score(a)
   });
   let chosen=null;
   for(const p of positions){
    if(!computeGround(p.x,p.z,.021,false)||!clearFixtures(p,.021)||world.lake&&reservedWheel.some(w=>Math.hypot(p.x-w.x,p.z-w.z)<.081)||sites.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<.075))continue;
    const turn=Math.atan2(-p.x,-p.z),r=Math.max(.009,radius(placementScale)*.85),scale=placementScale;
    for(const delta of [0,.36,-.36,.72,-.72,1.08,-1.08,1.42,-1.42]){
     const t=waterOutlet(p.x,p.z,{x:Math.sin(turn+delta),z:Math.cos(turn+delta)}),large=drinkPoint(t,scale),little=drinkPoint(t,.18);
     if(![.25,.50,.75,1].every(u=>wheelFootprintClear({x:p.x+(t.x-p.x)*u,z:p.z+(t.z-p.z)*u},.008)))continue;
     if(!computeGround(large.x,large.z,r)||!computeGround(little.x,little.z,.010))continue;
     if(![.012,.024,.036].every(d=>computeGround(large.x+t.dx*d,large.z+t.dz*d,r)))continue;
     if(Math.abs(world.height(p.x,p.z)-world.height(large.x,large.z))>.004)continue;
     if(sites.some(q=>Math.hypot(large.x-q.outlet.x,large.z-q.outlet.z)<.060))continue;
     const temporary={site:{...p,outlet:t}};world.waterStations.push(temporary);const graph=probeReachability(),ok=graph.reachable(large)&&graph.foodCount()>=2&&sites.every(q=>graph.reachable(drinkPoint(q.outlet,scale)));world.waterStations.pop();
     if(!ok)continue;chosen={p,t};break
    }
    if(chosen)break;
   }
   if(!chosen)break;const {p,t}=chosen,model=index===0?world.water:template.clone(true);
   if(index){model.name='detailed-water-'+index;world.root.add(model)}
   const yaw=Math.atan2(t.dx,t.dz)-Math.atan2(old.dx,old.dz),basis=V(modelX,0,modelZ).applyAxisAngle(V(0,1,0),yaw),wy=world.height(p.x,p.z)-.035+.001;
   model.rotation.y=yaw;model.position.set(p.x-basis.x,wy,p.z-basis.z);model.updateMatrixWorld(true);t.y+=wy;
   const site={x:p.x,z:p.z,outlet:t,modelX,modelZ,index};world.waterStations.push({site,model});if(index===0)world.waterSite=site;
  }
  if(!world.waterStations.length)world.waterStations=[{site:initial,model:world.water}];
 }
 function resolveFoodSite(maxBowls,compact=false){
  const initial=world.foodSite,modelX=initial.modelX??initial.x,modelZ=initial.modelZ??initial.z,positions=[{x:initial.x,z:initial.z}];
  for(const old of world.foodStations||[])if(old.model!==world.food)old.model.removeFromParent();
  const template=world.food.clone(true);world.foodStations=[];
  for(let x=-.205;x<=.205;x+=.012)for(let z=-.115;z<=.118;z+=.012)positions.push({x,z});
  const targetCount=maxBowls??(population>=12?2:1),bowlScale=population>=12||compact?.83:1,bowlRadius=.035*bowlScale;
  for(let index=0;index<targetCount;index++){
   const previous=world.foodStations.map(v=>v.site),ordered=[...positions].sort((a,b)=>{
    const score=p=>index?Math.min(...previous.map(q=>Math.hypot(p.x-q.x,p.z-q.z)))-.12*Math.hypot(p.x-modelX,p.z-modelZ):-Math.hypot(p.x-modelX,p.z-modelZ);
    return score(b)-score(a)
   });let chosen;
   for(const p of ordered){
    if(!computeGround(p.x,p.z,bowlRadius,true,false)||!clearFixtures(p,bowlRadius)||previous.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<.122))continue;
    let approaches=0;
    for(let k=0;k<12;k++){const a=k*Math.PI/6,dx=Math.sin(a),dz=Math.cos(a),q={x:p.x+(bowlRadius+.027)*dx,z:p.z+(bowlRadius+.027)*dz};if(computeGround(q.x,q.z,.018,true,false)&&computeGround(q.x+.021*dx,q.z+.021*dz,.015,true,false)&&Math.abs(world.height(q.x,q.z)-world.height(p.x,p.z))<.007)approaches++}
    if(approaches<2)continue;
    const priorWater=world.waterSite;world.waterSite={x:99,z:99};world.foodStations.push({site:{...p,radius:bowlRadius}});const graph=probeReachability(),count=graph.foodCount();world.foodStations.pop();world.waterSite=priorWater;
    if(count<2)continue;chosen=p;break;
   }
   if(!chosen)break;
   const model=index?template.clone(true):world.food;if(index){model.name='detailed-food-'+index;world.root.add(model)}
   model.scale.set(bowlScale,1,bowlScale);model.position.set(chosen.x-modelX*bowlScale,world.height(chosen.x,chosen.z)-.035+.001,chosen.z-modelZ*bowlScale);model.updateMatrixWorld(true);
   const site={...chosen,modelX,modelZ,index,radius:bowlRadius};world.foodStations.push({site,model});if(!index)world.foodSite=site
  }
  if(!world.foodStations.length&&!compact&&population<12){resolveFoodSite(maxBowls,true);return}
  if(!world.foodStations.length)world.foodStations=[{site:initial,model:world.food}]
 }
 resolveFoodSite();
 resolveWaterSites();
 // Protect the three drinking approaches if an optional second dish
 // would prevent a physically accessible bottle in a crowded scene.
 if(population>=20&&world.waterStations.length<3&&world.foodStations.length>1){for(const old of world.waterStations)if(old.model!==world.water)old.model.removeFromParent();world.waterStations=[];resolveFoodSite(1);resolveWaterSites()}
 // Clear only individual surface decoration pieces within the actual
 // supply footprints. No stone, leaf or snow ornament should appear in
 // the ceramic interior or obstruct the valve.
 function clearSupplyDecor(){
  world.root.updateMatrixWorld(true);const m=new T.Matrix4(),v=V(),sc=V(),q=new T.Quaternion(),rot=new T.Matrix4(),worldPos=V();
  world.root.traverse(o=>{if(o.userData.supplyDecor&&!o.isInstancedMesh){const box=new T.Box3().setFromObject(o);const center=box.getCenter(V()),size=box.getSize(V());world.root.worldToLocal(center);const food=world.foodSite,water=world.waterSite;if(!wheelFootprintClear(center,Math.max(size.x,size.z)*.56)||world.foodStations.some(st=>Math.hypot(center.x-st.site.x,center.z-st.site.z)<(st.site.radius??.035)+Math.max(size.x,size.z)*.55)||world.waterStations.some(st=>Math.hypot(center.x-st.site.x,center.z-st.site.z)<.025+Math.max(size.x,size.z)*.55))o.visible=false;return}if(!o.isInstancedMesh||!['physical smooth path stones','individual sculpted snow drifts on pine branches','individual substrate chips','flower petals with separate centers','instanced curved textured leaves'].includes(o.name))return;
   for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);m.decompose(v,q,sc);worldPos.copy(v).applyMatrix4(o.matrixWorld);world.root.worldToLocal(worldPos);
    const radius=Math.max(sc.x,sc.z)*.5,food=world.foodSite,water=world.waterSite,nearFood=world.foodStations.some(st=>Math.hypot(worldPos.x-st.site.x,worldPos.z-st.site.z)<(st.site.radius??.035)+radius&&worldPos.y<world.height(st.site.x,st.site.z)+.026),nearWater=world.waterStations.some(st=>Math.hypot(worldPos.x-st.site.x,worldPos.z-st.site.z)<.024+radius&&worldPos.y<world.height(st.site.x,st.site.z)+.135);
    if(nearFood||nearWater){sc.setScalar(.000001);m.compose(v,q,sc);o.setMatrixAt(i,m);o.instanceMatrix.needsUpdate=true}
   }
  })
 }
 clearSupplyDecor();
 function safeGround(x,z,r=.012){if(Math.abs(world.digAmount-lastDig)>.02){groundCache.clear();lastDig=world.digAmount}const rad=Math.ceil(r*1000)/1000,k=Math.round(x*10000)+','+Math.round(z*10000)+','+rad;if(groundCache.has(k))return groundCache.get(k);const ok=computeGround(x,z,rad);groundCache.set(k,ok);return ok}
 function add(p,kind='floor'){const n=nodes.length;nodes.push({p,kind});edges.push([]);return n}
 function connect(i,j){if(i===j)return;const d=nodes[i].p.distanceTo(nodes[j].p);edges[i].push([j,d]);edges[j].push([i,d])}
 const step=(options.residents?.length||0)>10?.010:.014,grid=new Map(),key=(i,j)=>i+','+j;
 for(let i=-Math.floor(.238/step);i<=Math.floor(.238/step);i++)for(let j=-Math.floor(.140/step);j<=Math.floor(.140/step);j++){let x=i*step,z=j*step;if(!safeGround(x,z,.010))continue;let k=add(ground(x,z));groundNodes.push(k);grid.set(key(i,j),k)}
 function validSegment(a,b,r=.010){const d=a.distanceTo(b),n=Math.max(2,Math.ceil(d/.006));for(let j=0;j<=n;j++){const p=a.clone().lerp(b,j/n);if(!safeGround(p.x,p.z,r)||Math.abs(p.y-ground(p.x,p.z).y)>.009)return false}return true}
 for(let [k,i] of grid){const [x,z]=k.split(',').map(Number);for(const [dx,dz] of [[1,0],[0,1],[1,1],[1,-1]]){const j=grid.get(key(x+dx,z+dz));if(j!==undefined&&validSegment(nodes[i].p,nodes[j].p))connect(i,j)}}
 // Exact authored routes, not straight shortcuts through rock or acrylic.
 function nearest(p,list=groundNodes){return [...list].sort((a,b)=>nodes[a].p.distanceTo(p)-nodes[b].p.distanceTo(p))[0]}
 function addPath(path,kind,connectEnds=true){const ids=path.map(p=>add(p.clone().add(V(0,LIFT,0)),kind));for(let i=1;i<ids.length;i++)connect(ids[i-1],ids[i]);if(connectEnds)for(const i of [ids[0],ids.at(-1)]){const p=nodes[i].p;for(const j of [...groundNodes].sort((a,b)=>nodes[a].p.distanceTo(p)-nodes[b].p.distanceTo(p)).slice(0,8)){if(nodes[j].p.distanceTo(p)<.035&&validSegment(p,nodes[j].p)){connect(i,j);break}}}return ids}
 const road=addPath(Array.from({length:48},(_,i)=>world.groundP(i/48)).map(p=>{p.y=Math.max(p.y,ground(p.x,p.z).y-LIFT);return p}),'road',true);connect(road[0],road.at(-1));
 // The whole authored path is a navigable spine. Join adjacent safe mesh
 // cells along its length, rather than leaving distant portions as islands.
 for(const i of road){const p=nodes[i].p;for(const j of groundNodes.filter(j=>nodes[j].p.distanceTo(p)<.032).sort((a,b)=>nodes[a].p.distanceTo(p)-nodes[b].p.distanceTo(p)).slice(0,5))if(validSegment(p,nodes[j].p,.010))connect(i,j)}
 groundNodes.push(...road);
 // Stop well inside the inner face of the closed door, even when the
 // longest adult looks up. Only the open-door animation crosses the sill.
 const access=addPath(world.accessPath.slice(0,30).filter(p=>p.z<=.132),'access',false),doorPad=access.at(-1);
 const base=nodes[access[0]].p;
 const joins=groundNodes.filter(i=>dist(nodes[i].p,base)<.046&&validSegment(nodes[i].p,base,.010)).sort((i,j)=>dist(nodes[i].p,base)-dist(nodes[j].p,base));
 const roadAccess=joins[0];for(const i of joins.slice(0,12))connect(i,access[0])
 const landing=[doorPad]
 for(const side of [-1,1]){
  let last=doorPad
  for(const x of [.016,.032,.046,.056]){
   const p=nodes[doorPad].p.clone();p.x=side*x;p.y=LIFT+world.cfg.door+.002+Math.max(0,1-x/.042)*.003
   const i=add(p,'access');connect(last,i);last=i;landing.push(i)
  }
 }
 const authoredDeck=Number.isInteger(world.deckRoadIndex);
 const deck=world.route.length?addPath(world.route,'deck',!authoredDeck):[];
 if(authoredDeck&&deck.length){
  connect(road[world.deckRoadIndex],deck[0]);const p=nodes[deck[0]].p;
  // A raised walkway's base is a real open floor junction, not just one
  // fragile edge to the original courtyard spline.
  const approach=groundNodes.filter(i=>nodes[i].p.distanceTo(p)<.038&&validSegment(p,nodes[i].p,.012)).sort((a,b)=>nodes[a].p.distanceTo(p)-nodes[b].p.distanceTo(p));
  for(const i of approach.slice(0,8))connect(i,deck[0]);
 }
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
 const villa=world.id==='lake',lower=[],lowerGrid=new Map();
 const lowerSafe=(p,rad)=>u.lowerClear?.(p.x,p.z,rad*.8)??false;
 function lowerSegment(a,b,rad){const n=Math.max(2,Math.ceil(a.distanceTo(b)/.004));return Array.from({length:n+1},(_,i)=>a.clone().lerp(b,i/n)).every(q=>lowerSafe(q,rad))}
 // Real floor cells have their own height. Never project a downstairs click
 // onto the roof. Stairs are one continuous supported centreline.
 if(villa){
  for(let ix=0;ix<=33;ix++)for(let iz=0;iz<=18;iz++){let x=-.238+ix*.014,z=-.126+iz*.014,p=V(x,LIFT-.041,z);if(!lowerSafe(p,.022))continue;let i=add(p,'villa-floor');lower.push(i);lowerGrid.set(key(ix,iz),i)}
  for(const [k,i] of lowerGrid){const [x,z]=k.split(',').map(Number);for(const [dx,dz] of [[1,0],[0,1],[1,1],[1,-1]]){let j=lowerGrid.get(key(x+dx,z+dz));if(j!==undefined&&lowerSegment(nodes[i].p,nodes[j].p,.022))connect(i,j)}}
 }
 const entry=addPath(villa?u.route.entry.filter(p=>p.x>=-.234&&p.z>.04&&p.z<.05):u.route.entry,villa?'villa-stair':'burrow',false),front=villa?lower:addPath(u.route.front,'burrow',false),rear=villa?[]:addPath(u.route.rear,'burrow',false),exit=villa?[]:addPath(u.route.exit,'burrow',false);
 if(villa){const i=entry.at(-1),p=nodes[i].p;for(const j of lower.filter(j=>dist(nodes[j].p,p)<.028&&lowerSegment(p,nodes[j].p,.022)))connect(i,j)}
 else{connect(entry.at(-1),front[0]);connect(front.at(-1),rear[0]);connect(rear.at(-1),front[0]);connect(front.at(-1),exit[0]);}
 const gLocal=(x,z)=>V(x,world.height(x,z)+.004,z),entryApproach=addPath([world.groundP(0),villa?gLocal(-.079,.039):gLocal(-.095,.045),u.route.entry[0]],villa?'villa-stair':'portal-link',false);
 connect(road[0],entryApproach[0]);connect(entryApproach.at(-1),entry[0]);
 const portalSurface=[entryApproach[0]];let exitApproach=[];
 if(!villa){exitApproach=addPath([u.route.exit.at(-1),gLocal(.107,.068),gLocal(.058,.028),world.groundP(0)],'portal-link',false);connect(exit.at(-1),exitApproach[0]);connect(exitApproach.at(-1),road[0]);portalSurface.unshift(exitApproach.at(-1))}
 const nearestFront=(x,z)=>front.reduce((a,b)=>Math.hypot(nodes[b].p.x-x,nodes[b].p.z-z)<Math.hypot(nodes[a].p.x-x,nodes[a].p.z-z)?b:a,front[0]);
 const cacheNode=nearestFront(world.ecology?.cache.x??-.034,world.ecology?.cache.z??.147);
 let nestNode=nearestFront(.040,.139),villaNestGate=null;const nursery=[];
 if(villa){
  const ns=u.nursery,base=ns.gate.clone().add(V(0,LIFT,0)),gate=add(base,'villa-floor');
  for(const j of lower.filter(j=>dist(base,nodes[j].p)<.037&&lowerSegment(base,nodes[j].p,.022)))connect(gate,j);
  villaNestGate=gate;const door=add(ns.door.clone().add(V(0,LIFT,0)),'nest'),interior=add(ns.bed.clone().add(V(0,LIFT,0)),'nest');connect(gate,door);connect(door,interior);nestNode=interior;
  for(const q of ns.pups){let i=add(q.clone().add(V(0,LIFT,0)),'nest');connect(i,interior);nursery.push(i)}
 }else{
  const nestY=nodes[nestNode].p.y;
  for(const [x,z] of [[.006,.083],[.050,.083],[.075,.090],[.026,.088]]){
   const p=V(x,nestY,z),inside=(q)=>[[0,0],[-.009,0],[.009,0],[0,-.009],[0,.009]].every(([dx,dz])=>u.voidField(q.x+dx,q.y-LIFT+.014,q.z+dz)<-.001);
   if(!inside(p)||Math.min(...front.map(i=>nodes[i].p.distanceTo(p)))<.040)continue;
   const connected=[...front].sort((a,b)=>nodes[a].p.distanceTo(p)-nodes[b].p.distanceTo(p)).find(i=>nodes[i].p.distanceTo(p)<.079&&Array.from({length:9},(_,j)=>inside(p.clone().lerp(nodes[i].p,j/8))).every(Boolean));
   if(connected!==undefined){const n=add(p,'nest');connect(n,connected);nursery.push(n)}
  }
 }
 const undergroundKind=k=>k==='burrow'||k==='nest';
 const shore=world.lake?groundNodes.filter(i=>{const p=nodes[i].p;return Math.abs(p.x-(world.lake.center[0]-world.lake.rx-.012))<.035&&Math.abs(p.z-.03)<.055}).sort((i,j)=>nodes[i].p.distanceTo(ground(world.lake.center[0]-world.lake.rx-.012,.029))-nodes[j].p.distanceTo(ground(world.lake.center[0]-world.lake.rx-.012,.029))):[];
 const wheel=world.wheelSpin?.parent,wheelCenter=wheel?wheel.position.clone().add(V(0,LIFT,0)):null,wheelR=world.wheelSpin?.userData.radius||.056,wheelSites=[];
 // Board from the open front axis, never diagonally through the spinning rim.
 if(wheelCenter){for(const xoff of [0,-.007,.007])for(const zoff of [.038,.045,.052,.060,.067]){const p=ground(wheelCenter.x+xoff,wheelCenter.z+zoff*(world.wheelFront||1));const rad=Math.max(.012,radius(placementScale)*.8);if(!safeGround(p.x,p.z,rad))continue;const near=groundNodes.filter(i=>nodes[i].p.distanceTo(p)<.034&&validSegment(p,nodes[i].p,rad)).sort((i,j)=>nodes[i].p.distanceTo(p)-nodes[j].p.distanceTo(p));if(!near.length)continue;const k=add(p,'floor');for(const i of near.slice(0,5))connect(k,i);wheelSites.push(k)}}

 
 if(wheelBranch.length)wheelSites.unshift(wheelBranch.at(-1));
 const foodSites=[],foodStations=world.foodStations.map(({site,model},index)=>({site,model,index,positions:[]}));
 for(const st of foodStations)for(let j=0;j<16;j++)for(const extra of [.011,.018,.025,.032]){
  const a=j*Math.PI/8,d=(st.site.radius??.035)+extra,p=ground(st.site.x+Math.sin(a)*d,st.site.z+Math.cos(a)*d);
  if(!safeGround(p.x,p.z,.010))continue;const near=groundNodes.filter(i=>nodes[i].p.distanceTo(p)<.035&&validSegment(p,nodes[i].p,.010)).sort((a,b)=>nodes[a].p.distanceTo(p)-nodes[b].p.distanceTo(p));if(!near.length)continue;
  const k=add(p,'food');nodes[k].foodStation=st.index;for(const i of near.slice(0,4))connect(k,i);foodSites.push(k);st.positions.push(k)
 }
 // Authored exact access nodes on the open side of the metal ball valve.
 // Add only nodes whose entire approach is a legal physical floor segment.
 const waterSites=[],drinkStations=world.waterStations.map(({site,model},index)=>({site,model,index,positions:[]}));
 for(const st of drinkStations){const o=st.site.outlet;if(!o)continue;
  for(let d=.006;d<=.025;d+=.002){const p=ground(o.x+o.dx*d,o.z+o.dz*d);
   if(!safeGround(p.x,p.z,.010))continue;
   const near=groundNodes.filter(i=>nodes[i].p.distanceTo(p)<.045&&validSegment(p,nodes[i].p,.010)).sort((a,b)=>nodes[a].p.distanceTo(p)-nodes[b].p.distanceTo(p));
   if(!near.length)continue;const k=add(p,'drink');nodes[k].station=st.index;for(const i of near.slice(0,5))connect(k,i);waterSites.push(k);st.positions.push(k)
  }
 }
 const queueManaged=()=>agents.length>=4;
 const foodOf=a=>foodStations[a.foodStation??0]?.site||world.foodSite;
 const serviceCount=()=>foodReservations.size+drinkReservations.size;
 const busySupply=()=>serviceCount()>0;
 const serviceFull=()=>serviceCount()>=(agents.length>=12?3:1);
 const serving=a=>foodReservations.has(a.id)||[...drinkReservations.values()].includes(a.id);
 let planningTraffic=false,trafficCache=null;
 function activeLanes(){if(trafficCache)return trafficCache;return trafficCache=agents.filter(serving).map(b=>({id:b.id,r:b.radius,points:[V(b.x,b.y,b.z),...(b.route||[]).map(i=>nodes[i].p)]}))}
 function laneDistance(p,line){let d=Infinity;for(let i=0;i<line.length;i++){const a=line[i];d=Math.min(d,dist(p,a));if(i){const z=line[i-1],dx=a.x-z.x,dy=a.y-z.y,dz=a.z-z.z,den=dx*dx+dy*dy+dz*dz,t=den?clamp(((p.x-z.x)*dx+(p.y-z.y)*dy+(p.z-z.z)*dz)/den):0;d=Math.min(d,Math.hypot(p.x-z.x-t*dx,p.y-z.y-t*dy,p.z-z.z-t*dz))}}return d}
 function laneConflict(p,a){return activeLanes().some(b=>b.id!==a.id&&laneDistance(p,b.points)<a.radius+b.r+GAP+.002)}
 function planService(fn){planningTraffic=true;trafficCache=null;try{return fn()}finally{planningTraffic=false;trafficCache=null}}
 // A repeatedly blocked resident walks to a genuinely reachable open
 // staging area before requesting a new supply lane; never teleport.
 function relieveCrowd(){
  const needs=a=>a.hunger>75||a.thirst>75||a.refillFoodDue!=null&&clock-a.refillFoodDue>12;
  const stalled=[];
  for(const a of agents){if(protectedMove(a)||!needs(a)||undergroundKind(nodes[a.node].kind)||a.waterPhase||a.wheelPhase||a.contact||a.contactAnchor){a.crowdAnchor=null;continue}if(!a.crowdAnchor||dist(a,a.crowdAnchor)>.018){a.crowdAnchor={x:a.x,y:a.y,z:a.z,since:clock};continue}if(clock-a.crowdAnchor.since>14&&floorFree(a)&&!serving(a)&&!a.yieldUntil&&!['courtship','nesting','pickup','held','guide','sleep','wake','eat','drink','collect','supply-exit'].includes(a.behavior))stalled.push(a)}
  if(clock<nextCrowdRelief||!stalled.length)return;nextCrowdRelief=clock+2.5;
  const a=stalled.sort((x,y)=>x.crowdAnchor.since-y.crowdAnchor.since)[0],at=V(a.x,a.y,a.z);
  const targets=sleepSites.filter(i=>{const p=nodes[i].p,d=dist(at,p);return d>.045&&d<.16&&edges[i].length>=3&&!nearSupply(p)&&clear(p,a)}).sort((i,j)=>{const score=k=>{const p=nodes[k].p;return Math.min(.065,...agents.filter(b=>b!==a).map(b=>dist(b,p)))-.14*dist(at,p)};return score(j)-score(i)});
  if(aim(a,targets.slice(0,9),'supply-exit',{remain:.7})||aim(a,targets.slice(0,5),'supply-exit',{remain:.7,ignoreAgents:true})){a.supplyExitKind='relief';a.yieldUntil=clock+9;a.crowdAnchor=null}else a.crowdAnchor.since=clock-9;
 }
 const outletOf=a=>drinkStations[a.drinkStation??0]?.site.outlet||world.waterSite.outlet;
 const positionedDrinkSites=(st,a)=>{const target=drinkPoint(st.site.outlet,a.scale),point=ground(target.x,target.z),d=i=>Math.hypot(nodes[i].p.x-target.x,nodes[i].p.z-target.z);const candidates=st.positions.filter(i=>safeGround(nodes[i].p.x,nodes[i].p.z,a.radius*.8)).sort((i,j)=>d(i)-d(j)),exact=candidates.filter(i=>d(i)<=.005);if(exact.length)return exact;return candidates.filter(i=>d(i)<=.009&&safeGround(point.x,point.z,a.radius*.8)&&validSegment(nodes[i].p,point,a.radius*.8))};
 const freeDrink=()=>drinkStations.some(st=>!drinkReservations.has(st.index)&&st.positions.length&&options.consume?.('water',0,false,null,st.index)!==false);
 const releaseDrink=a=>{for(const [i,id]of drinkReservations)if(id===a.id)drinkReservations.delete(i);a.drinkStation=null};
 function aimDrink(a,allowBlocked=true){
  if(queueManaged()&&serviceFull())return false;
  if(clock<(a.nextDrinkAttempt||0))return false;
  const available=drinkStations.filter(st=>!drinkReservations.has(st.index)&&st.positions.length&&options.consume?.('water',0,false,a.id,st.index)!==false).sort((x,y)=>Math.hypot(x.site.outlet.x-a.x,x.site.outlet.z-a.z)-Math.hypot(y.site.outlet.x-a.x,y.site.outlet.z-a.z));
  for(const st of available){const sites=positionedDrinkSites(st,a);if(!sites.length)continue;
   a.drinkStation=st.index;if(aim(a,sites,'drink')&&a.behavior==='drink'){drinkReservations.set(st.index,a.id);a.drinkStart=clock;a.serviceProgress=clock;return true}
  }
  if(!allowBlocked||serviceFull()){a.drinkStation=null;return false}
  // One blocked approach may ask its actual nearby residents to yield,
  // but no overlap or teleport is ever permitted by the motion step.
  for(const st of available){const sites=positionedDrinkSites(st,a);if(!sites.length)continue;
   a.drinkStation=st.index;if(aim(a,sites.slice(0,3),'drink',{ignoreAgents:true})&&a.behavior==='drink'){drinkReservations.set(st.index,a.id);a.drinkStart=clock;a.serviceProgress=clock;return true}
  }
  a.drinkStation=null;a.nextDrinkAttempt=clock+5+random(a)*5;return false
 }
 function aimFood(a,kind='eat',allowBlocked=true){
  if(queueManaged()&&serviceFull())return false;if(!foodReservations.has(a.id)&&foodReservations.size>=Math.min(3,Math.max(1,Math.ceil(agents.length/5))))return false;
  const sites=foodSites.filter(i=>{const st=foodStations[nodes[i].foodStation],distance=(st.site.radius??.035)+drinkDistance(a.scale)+.003;return !agents.some(b=>b!==a&&foodReservations.has(b.id)&&b.foodStation===st.index)&&options.consume?.('food',0,false,a.id,st.index)!==false&&safeGround(nodes[i].p.x,nodes[i].p.z,a.radius*.8)&&Math.abs(Math.hypot(nodes[i].p.x-st.site.x,nodes[i].p.z-st.site.z)-distance)<.012});
  sites.sort((i,j)=>dist(nodes[i].p,a)-dist(nodes[j].p,a));if(aimFoodReachable(a,sites,kind))return true;
  if(allowBlocked&&!serviceFull()&&(a.refillFoodDue!=null||a.hunger>85))for(const i of sites.slice(0,18)){if(!clear(nodes[i].p,a))continue;a.foodStation=nodes[i].foodStation;if(aim(a,[i],kind,{ignoreAgents:true})){foodReservations.add(a.id);a.foodStart=clock;a.serviceProgress=clock;return true}}
  return false
 }
 function aimFoodReachable(a,sites,kind){
  const anchor=currentAnchor(a);if(!anchor)return false;const targets=new Set(sites.filter(i=>i===anchor.index||permit(i,a,false))),queue=[anchor.index],prev=new Map(),seen=new Set(queue);let goal;
  while(queue.length){const i=queue.shift();if(targets.has(i)){goal=i;break}
   for(const [j] of edges[i]){if(seen.has(j)||undergroundKind(nodes[j].kind)||!permit(j,a,false)||!clear(nodes[i].p.clone().lerp(nodes[j].p,.5),a)||planningTraffic&&laneConflict(nodes[i].p.clone().lerp(nodes[j].p,.5),a))continue;seen.add(j);prev.set(j,i);queue.push(j)}
  }
  if(goal===undefined)return false;const path=[];for(let i=goal;i!==anchor.index;i=prev.get(i))path.unshift(i);path.unshift(...anchor.prefix);a.foodStation=nodes[goal].foodStation;foodReservations.add(a.id);a.foodStart=clock;a.serviceProgress=clock;a.route=path;a.goal=goal;a.behavior=kind;a.phase=path.length?'travel':'perform';a.remain=3.7;a.blocked=0;a.after=null;if(!path.length)arrive(a);return true
 }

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
 // Sleep and casual exploration should not permanently occupy a
 // working feeding or valve approach. Spawn capacity still uses all legal
 // ground; leisure preferences only alter where a resident chooses to rest.
 const nearWheelGate=p=>wheelSites.some(i=>dist(nodes[i].p,p)<.034);
 const nearSupply=p=>nearWheelGate(p)||foodStations.some(st=>Math.hypot(p.x-st.site.x,p.z-st.site.z)<.072)||drinkStations.some(st=>Math.hypot(p.x-st.site.outlet.x,p.z-st.site.outlet.z)<.043);
 const relaxSites=sleepSites.filter(i=>!nearSupply(nodes[i].p));
 const overflowDeck=deck.slice(4,-4).filter(i=>component.has(i)&&portalDistance(nodes[i].p)>.041);
 const radiusComponents=new Map();
 function connectedFor(rad){const key=Math.ceil(rad*1000);if(radiusComponents.has(key))return radiusComponents.get(key);const flat=k=>['floor','road','drink','food'].includes(k),ok=i=>{const n=nodes[i];return !undergroundKind(n.kind)&&n.kind!=='access'&&(n.kind!=='villa-floor'||lowerSafe(n.p,rad))&&(!flat(n.kind)||safeGround(n.p.x,n.p.z,rad*.8))},visited=new Set();let best=new Set(),score=-1;for(const seed of [...foodSites,...waterSites,...road]){if(visited.has(seed)||!ok(seed))continue;const seen=new Set([seed]),q=[seed];visited.add(seed);while(q.length){const i=q.shift();for(const [j]of edges[i]){if(visited.has(j)||!ok(j))continue;visited.add(j);seen.add(j);q.push(j)}}const value=(foodSites.some(i=>seen.has(i))?100000:0)+(waterSites.some(i=>seen.has(i))?100000:0)+seen.size;if(value>score){score=value;best=seen}}radiusComponents.set(key,best);return best}


 function clear(p,a){return !agents.some(b=>b!==a&&dist(p,b)<a.radius+b.radius+GAP)}
 function permit(n,a,ignoreAgents=false,yielding=false){const item=nodes[n];const wheelLead=wheelOwner&&agents.find(b=>b.id===wheelOwner);if(wheelLead&&wheelLead!==a&&['boarding','exiting','aligning'].includes(wheelLead.wheelPhase)&&nearWheelGate(item.p)&&!nearWheelGate(a))return false;if(['floor','road','drink','food'].includes(item.kind)&&!safeGround(item.p.x,item.p.z,a.radius*.8))return false;if(item.kind==='villa-floor'&&!lowerSafe(item.p,a.radius))return false;if(undergroundKind(item.kind)&&owner&&owner!==a.id)return false;if(item.kind==='access'&&!yielding&&held?.id!==a.id&&!a.guideAwaiting&&nodes[a.node].kind!=='access')return false;if(planningTraffic&&laneConflict(item.p,a))return false;return ignoreAgents||clear(item.p,a)}
 // A blocked resident can be between two nodes. Replan from a real
 // nearby reachable anchor and include that physical step in the path.
 function currentAnchor(a,ignoreAgents=false){
  const at=V(a.x,a.y,a.z),n=nodes[a.node];if(at.distanceTo(n.p)<.0002)return {index:a.node,prefix:[]};
  if(undergroundKind(n.kind)||['deck','deck-link','access','portal-link','burrow','villa-stair','villa-floor'].includes(n.kind))return {index:a.node,prefix:[a.node]};
  const local=[a.node,...edges[a.node].map(e=>e[0]),...groundNodes.filter(i=>nodes[i].p.distanceTo(at)<.021)].filter((i,k,l)=>l.indexOf(i)===k).sort((i,j)=>nodes[i].p.distanceTo(at)-nodes[j].p.distanceTo(at));
  for(const i of local){const p=nodes[i].p;if(undergroundKind(nodes[i].kind)||!permit(i,a,ignoreAgents)||!validSegment(at,p,a.radius*.8))continue;if(!ignoreAgents&&[.25,.5,.75].some(t=>!clear(at.clone().lerp(p,t),a)))continue;return {index:i,prefix:[i]}}
  // A legal interrupted edge can be retraced with collision tests during every movement frame.
  if(['floor','road','drink','food'].includes(n.kind)&&validSegment(at,n.p,a.radius*.8))return {index:a.node,prefix:[a.node]};
  return null
 }
 const guideFlat=k=>['floor','road','food','drink'].includes(k);
 const onRamp=k=>['deck','deck-link','villa-stair','access'].includes(k)
 function raisedClear(p,r){
  const y=p.y-LIFT,body=.76*r
  return !(world.waterStations||[]).some(({site})=>{
   const nozzle=site.outlet
   if(!nozzle||y>nozzle.y+.004||y+.038<nozzle.y)return false
   const dx=nozzle.x-site.x,dz=nozzle.z-site.z,t=clamp(((p.x-site.x)*dx+(p.z-site.z)*dz)/Math.max(1e-7,dx*dx+dz*dz))
   return Math.hypot(p.x-site.x-t*dx,p.z-site.z-t*dz)<body+.004
  })
 }
 const edgeSafety=new Map()
 function guideEdgeSafe(i,j,a){
  if(edgeSafety.dig!==lastDig){edgeSafety.clear();edgeSafety.dig=lastDig}
  const key=a.radius+":"+Math.min(i,j)+":"+Math.max(i,j)
  if(!edgeSafety.has(key))edgeSafety.set(key,checkGuideEdge(i,j,a))
  return edgeSafety.get(key)
 }
 function checkGuideEdge(i,j,a){const p=nodes[i],q=nodes[j];if(guideFlat(p.kind)&&guideFlat(q.kind))return validSegment(p.p,q.p,a.radius*.8);if(p.kind==='villa-floor'&&q.kind==='villa-floor')return lowerSegment(p.p,q.p,a.radius);if(onRamp(p.kind)||onRamp(q.kind))return [0,.25,.5,.75,1].every(t=>raisedClear(p.p.clone().lerp(q.p,t),a.radius));return true}
 // Project each body onto the entire edge. Endpoints and midpoints alone
 // miss glancing hits on a curved bridge and during a change of direction.
 function sweptClear(p,q,a,except){
  const x=q.x-p.x,y=q.y-p.y,z=q.z-p.z,l=x*x+y*y+z*z
  return agents.every(b=>{
   if(a===b||b===except)return true
   const t=l?clamp(((b.x-p.x)*x+(b.y-p.y)*y+(b.z-p.z)*z)/l):0
   return Math.hypot(p.x+x*t-b.x,p.y+y*t-b.y,p.z+z*t-b.z)>=a.radius+b.radius+GAP
  })
 }
 let guideFailure=null,watch=null
 // Track the actual waypoint across behaviour changes. Moving back and
 // forth between adjacent cells must not renew the deadline.
 function watchProgress(){
  const order=orders.state,goal=order?.points[0],a=goal&&agents.find(p=>p.id===order.id)
  if(!a){watch=null;return}
  const distance=dist(a,goal)
  const left=a.behavior==='guide'&&a.route.length?a.route.reduce((d,j,k,path)=>d+dist(k?nodes[path[k-1]].p:a,nodes[j].p),0)+dist(nodes[a.route.at(-1)].p,goal):Infinity
  if(watch?.goal!==goal)watch={goal,best:distance,left,since:clock}
  if(distance<watch.best-.005||left<watch.left-.005){
   watch.best=Math.min(watch.best,distance);watch.left=Math.min(watch.left,left);watch.since=clock
  }
  const exit=agents.find(b=>b.clearingFor===a.id&&b.phase==='travel')
  if(exit){
   watch.exits??=new Map()
   if(exit.route.length<(watch.exits.get(exit.id)??Infinity)){watch.exits.set(exit.id,exit.route.length);watch.since=clock}
  }
  if(clock-watch.since>=10){guideFailure=a.id;orders.clear(a.id);watch=null}
 }
 function protectedMove(a){
  return hasPlayerOrder(a)||a.parkedUntil>clock||a.clearingFor&&a.yieldUntil>clock
 }
 // Find a reachable bay off the reserved route. Check all edges, including
 // the retrace from an interrupted step. Never move a resident by snapping.
 function bayPath(b,lane,radius,except,plan=false,accept=null){
  const anchor=currentAnchor(b)
  if(!anchor||!plan&&!sweptClear(b,nodes[anchor.index].p,b,except))return null
  const gap=b.radius+radius+GAP+.002
  const queue=[anchor.index],seen=new Map([[anchor.index,null]])
  for(let k=0;k<queue.length&&k<240;k++){
   const i=queue[k],n=nodes[i]
   if(k>0&&dist(b,n.p)>.012&&lane.every(q=>dist(n.p,q)>gap)){
    const path=[]
    for(let j=i;j!==anchor.index;j=seen.get(j))path.unshift(j)
    const whole=anchor.prefix.concat(path)
    if(!accept||accept(whole))return whole
   }
   for(const [j] of edges[i]){
    const q=nodes[j]
    if(seen.has(j)||undergroundKind(q.kind)||['portal-link','nest'].includes(q.kind)||!permit(j,b,true,true)||!plan&&!sweptClear(n.p,q.p,b,except)||!guideEdgeSafe(i,j,b))continue
    seen.set(j,i);queue.push(j)
   }
  }
  return null
 }
 function openLane(a,b,chain=new Set(),side=[]){
  if(chain.has(b)||chain.size>=5)return false
  chain.add(b)
  if(b===a||b.waterPhase||b.wheelPhase||protectedNest(b)||hasPlayerOrder(b)||undergroundKind(nodes[b.node].kind)||['pickup','held','nesting'].includes(b.behavior))return false
  if(b.clearingFor===a.id&&b.yieldUntil>clock&&b.phase==='travel'&&b.blocked<.6)return true
  if(b.contact||b.contactAnchor||b.behavior==='sleep'){rest(b,'wake',.28);return true}
  if(b.behavior==='wake')return true
  const lane=[...a.route.map(i=>nodes[i].p),...side]
  let path=bayPath(b,lane,a.radius)
  if(!path){
   // Compute both halves of a narrow passing manoeuvre together.
   if(clock<a.tryBay)return false
   let retreat=null,n=0
   const escape=bayPath(b,lane,a.radius,a,false,exit=>{
    if(n++>24)return false
    const out=bayPath(a,[b,...exit.map(i=>nodes[i].p)],b.radius)
    if(!out)return false
    const bay=out.at(-1),onward=route(a,a.goal,{startIndex:bay,ignoreAgents:true,strictGuide:true,parked:nodes[exit.at(-1)].p})
    if(!onward?.length)return false
    retreat={route:out.concat(onward),backtrack:bay,blocked:0,tryBay:clock+2}
    return true
   })
   if(!escape){
    // A second body may be plugging the escape bay. Move the outermost
    // obstruction first, then re-plan from live positions on the next tick.
    const corridor=bayPath(b,lane,a.radius,a,true)
    if(!corridor)return false
    const reserve=[...side,b,...corridor.map(i=>nodes[i].p)]
    for(const i of corridor)for(const c of agents){
     if(c===a||chain.has(c)||dist(c,nodes[i].p)>b.radius+c.radius+GAP+.004)continue
     if(openLane(a,c,chain,reserve))return true
    }
    return false
   }
   Object.assign(a,retreat)
   path=escape
  }
  rest(b,'return',3.2)
  Object.assign(b,{clearingFor:a.id,route:path,phase:'travel',goal:path.at(-1),blocked:0,yieldUntil:clock+12,supplyYield:null,portalYield:false,face:null})
  return true
 }
 function handleGuideTraffic(a){
  if(a.backtrack!=null||agents.some(b=>b.clearingFor===a.id&&b.phase==='travel'&&b.blocked<.55))return
  const obstacles=[]
  for(const i of a.route){
   for(const b of agents)if(b!==a&&dist(b,nodes[i].p)<a.radius+b.radius+GAP+.001&&!obstacles.includes(b))obstacles.push(b)
  }
  if(!obstacles.length&&!a.blocked)return
  // A margin warning alone is not a collision. Retracing the nearest
  // graph anchor on every check would reverse a clear, unfinished step.
  if(!a.blocked&&a.route.every((j,k,path)=>sweptClear(k?nodes[path[k-1]].p:a,nodes[j].p,a)))return
  if(!obstacles.some(b=>dist(b,nodes[a.goal].p)<a.radius+b.radius+GAP)){
   const path=route(a,a.goal,{strictGuide:true})
   if(path?.length&&sweptClear(a,nodes[path[0]].p,a)){a.route=path;a.blocked=0;return}
  }
  for(const b of obstacles)if(openLane(a,b))return
  if(!obstacles.length||a.blocked<.2||clock<(a.reliefAt||0))return
  a.reliefAt=clock+.7
  // If the first bay itself is full, free the mouth of the corridor.
  // Use deeper bays first so that other residents can file in behind.
  const lead=obstacles[0],lane=a.route.map(i=>nodes[i].p)
  let best=null,score=0
  for(const b of agents){
   if(a===b||protectedNest(b)||hasPlayerOrder(b)||b.wheelPhase||b.waterPhase||b.contact||b.contactAnchor||b.clearingFor||b.parkedUntil>clock||undergroundKind(nodes[b.node].kind)||Math.min(dist(b,a),dist(b,lead))>.13)continue
   const prior=Math.min(...lane.map(p=>dist(p,b)),dist(lead,b),dist(a,b))
   bayPath(b,lane,a.radius,null,false,path=>{
    const p=nodes[path.at(-1)].p
    const gain=Math.min(.158,...lane.map(q=>dist(q,p)),dist(lead,p),dist(a,p))-prior
    const value=gain-.0015*path.length
    if(gain>.024&&value>score){score=value;best={b,path}}
    // A neighbour may only have a lateral step available. Clear a
    // bottleneck if that step frees a previously blocked outgoing edge.
    if(a.leftStart||score>=.01||dist(b,p)<.012||dist(b,p)>.086)return false
    for(const c of agents){
     if(c===b||dist(b,c)>.079||dist(p,c)<dist(c,b)+.009)continue
     for(const [j] of edges[c.node]){
      const q=nodes[j].p
      if(dist(q,b)>=c.radius+b.radius+GAP||dist(q,p)<c.radius+b.radius+GAP||!permit(j,c,true,true)||!guideEdgeSafe(c.node,j,c)||!sweptClear(c,q,c,b))continue
      const benefit=.008-.0003*path.length-.02*dist(c,a)
      if(benefit>score){score=benefit;best={b,path}}
      break
     }
    }
    return false
   })
  }
  if(best){
   const {b,path}=best
   if(b.behavior==='sleep'){rest(b,'wake',.28);return}
   rest(b,'return',2)
   Object.assign(b,{clearingFor:a.id,route:path,phase:'travel',goal:path.at(-1),blocked:0,yieldUntil:clock+12,supplyYield:null,portalYield:false,face:null})
  }
 }
 function route(a,target,{tunnel=false,ignoreAgents=false,strictGuide=false,startIndex=null,routeMemo=null,parked=null}={}){
  const anchor=startIndex===null?currentAnchor(a,ignoreAgents):{index:startIndex,prefix:[]};if(!anchor)return null;const start=anchor.index;if(start===target)return anchor.prefix;
  const heap=[],cost=new Map([[start,0]]),prev=new Map(),done=new Set(),goal=nodes[target].p,heuristic=new Map();let serial=0;
  const permits=routeMemo?.permits||new Map(),midpoints=routeMemo?.midpoints||new Map(),segments=routeMemo?.segments||new Map();
  const allowed=j=>{if(!permits.has(j))permits.set(j,(!parked||dist(nodes[j].p,parked)>2*a.radius+GAP+.001)&&permit(j,a,ignoreAgents));return permits.get(j)};
  const edgeKey=(i,j)=>i<j?i+':'+j:j+':'+i;
  const segmentOK=(i,j)=>{const key=edgeKey(i,j);if(!segments.has(key))segments.set(key,guideEdgeSafe(i,j,a));return segments.get(key)};
  const midOK=(i,j)=>{if(ignoreAgents&&!planningTraffic)return true;const key=edgeKey(i,j);if(!midpoints.has(key)){const point=nodes[i].p.clone().lerp(nodes[j].p,.5);midpoints.set(key,(ignoreAgents||clear(point,a))&&(!planningTraffic||!laneConflict(point,a)))}return midpoints.get(key)};
  const less=(u,v)=>u.f<v.f||u.f===v.f&&u.serial<v.serial;
  function push(i,g){if(!heuristic.has(i))heuristic.set(i,nodes[i].p.distanceTo(goal));const item={i,g,f:g+heuristic.get(i),serial:serial++};heap.push(item);for(let k=heap.length-1;k>0;){const parent=(k-1)>>1;if(!less(heap[k],heap[parent]))break;[heap[k],heap[parent]]=[heap[parent],heap[k]];k=parent}}
  function pop(){const item=heap[0],last=heap.pop();if(heap.length){heap[0]=last;for(let k=0;;){let child=k*2+1;if(child>=heap.length)break;if(child+1<heap.length&&less(heap[child+1],heap[child]))child++;if(!less(heap[child],heap[k]))break;[heap[k],heap[child]]=[heap[child],heap[k]];k=child}}return item}
  push(start,0);
  while(heap.length){const item=pop();let i=item.i;if(done.has(i)||item.g!==cost.get(i))continue;if(i===target){let path=[];while(i!==start){path.unshift(i);i=prev.get(i)}return [...anchor.prefix,...path]}done.add(i);
   for(const [j,d] of edges[i]){const k=nodes[j].kind;if(done.has(j)||(!tunnel&&undergroundKind(k))||!allowed(j)||strictGuide&&(k==='portal-link'||!segmentOK(i,j))||!midOK(i,j)||strictGuide&&!ignoreAgents&&!sweptClear(nodes[i].p,nodes[j].p,a))continue;
    const c=item.g+d+(strictGuide&&ignoreAgents&&!clear(nodes[j].p,a)?d*1.7:0);if(c<(cost.get(j)??Infinity)){cost.set(j,c);prev.set(j,i);push(j,c)}
   }
  }return null
 }
 function aim(a,list,behavior,extra={}){const routeMemo={permits:new Map(),midpoints:new Map(),segments:new Map()};for(let i of list){if(i!==a.node&&!permit(i,a,!!extra.ignoreAgents))continue;let p=route(a,i,{...extra,routeMemo});if(p!==null){a.route=p;a.goal=i;a.behavior=behavior;a.phase=p.length?'travel':'perform';a.remain=extra.remain??2+random(a)*2;a.blocked=0;a.after=extra.after||null;if(!p.length)arrive(a);return true}}return false}
 const rest=(a,kind='rest',d=1+random(a)*2,selectedSleep=null)=>{if(!['eat','collect','supply-exit'].includes(kind))foodReservations.delete(a.id);if(kind!=='drink'&&kind!=='supply-exit')releaseDrink(a);if(a.contact||a.contactAnchor){const follower=a.contact?a:agents.find(x=>x.id===a.contactAnchor);if(follower?.contact){follower.contact.retreat=true;a.contactPending={kind,d};return}}if(kind==='sleep'&&a.behavior!=='sleep'){a.sleepPose=selectedSleep||chooseSleepPose(()=>random(a));a.sleepBuddy=null;a.contactAttempted=false}a.behavior=kind;a.phase='perform';a.remain=d;a.actionTime=0;a.inventoryTime=0;a.actionUnits=0;a.route=[];a.after=null};
 function spawn(p,existing=agents,near=false,pop=existing.length+1,places=sleepSites){
  const scale=supplyScale(p,pop),rad=radius(scale),eligible=i=>(places!==sleepSites||connectedFor(rad).has(i))&&(nodes[i].kind!=='floor'||safeGround(nodes[i].p.x,nodes[i].p.z,rad*.8))&&existing.every(a=>dist(nodes[i].p,a)>=rad+a.radius+GAP);
  let sites=places.filter(eligible);
  // The villa has two habitable floors. On a crowded initial load use
  // both, keeping new arrivals, births and existing residents in place.
  if(villa&&!near&&places===sleepSites&&pop>=7&&existing.length>=Math.max(6,Math.ceil(pop/2))){
   const downstairs=lower.filter(i=>eligible(i)&&lowerSafe(nodes[i].p,rad)&&dist(nodes[i].p,nodes[entry.at(-1)].p)>.075)
   if(downstairs.length)sites=downstairs
  }
  if(!sites.length&&places===sleepSites)sites=overflowDeck.filter(eligible);
  if(!sites.length)return null;const rng={rng:hash(p.id)},r=random(rng);sites.sort((i,j)=>near?nodes[i].p.distanceTo(nodes[entry[0]].p)-nodes[j].p.distanceTo(nodes[entry[0]].p):0);
  const farthest=existing.length&&places===sleepSites?sites.map(i=>({i,score:Math.min(...existing.map(a=>dist(nodes[i].p,a)-a.radius))+.0003*random(rng)})).sort((a,b)=>b.score-a.score)[0]?.i:null;const i=near?sites[0]:farthest??sites[Math.floor(r*sites.length)],q=nodes[i].p;return {id:p.id,color:p.color,breed:p.breed,fur:p.fur,role:lifeStage(p)==='young'?'baby':p.role,lifeStage:lifeStage(p),scale,radius:rad,x:q.x,y:q.y,z:q.z,node:i,heading:r*Math.PI*2,rng:hash(p.id),pace:.85+r*.3,behavior:'rest',phase:'perform',remain:.6+r,route:[],hunger:13+r*5,thirst:10+r*7,stride:0,visits:{},lastTouch:-10,cheek:0,carried:memory.carried[p.id]||0};
 }
 function syncResidents(residents){const ids=new Set(residents.map(p=>p.id));for(let i=agents.length-1;i>=0;i--)if(!ids.has(agents[i].id)){if(owner===agents[i].id)owner=null;if(waterOwner===agents[i].id)waterOwner=null;releaseDrink(agents[i]);foodReservations.delete(agents[i].id);if(wheelOwner===agents[i].id)wheelOwner=null;if(held?.id===agents[i].id)held=null;agents.splice(i,1)}
  for(const p of residents){let a=agents.find(q=>q.id===p.id);if(!a){a=spawn(p,agents,false,residents.length);if(a)agents.push(a);continue}a.lifeStage=lifeStage(p);a.role=a.lifeStage==='young'?'baby':p.role;const scale=supplyScale(p,residents.length),next=a.scale+clamp(scale-a.scale,-.004,.004),rad=radius(next);if(held?.id!==a.id&&!a.contact&&!a.contactAnchor&&agents.every(b=>b===a||dist(a,b)>=rad+b.radius+GAP)){a.scale=next;a.radius=rad}}
 }
 function insertResidents(ps){const staged=[];for(const p of ps){let a=spawn(p,[...agents,...staged],false,agents.length+ps.length);if(!a)return false;staged.push(a)}agents.push(...staged);return true}
 function insertResidentNearNest(p){
  if(pairing?.phase==='nesting'){
   if(!nestReady())return false;const a=spawn(p,agents,false,agents.length+1,nursery);if(!a)return false;
   a.bornInNest=true;a.behavior='sleep';a.sleepPose=chooseSleepPose(()=>random(a));a.remain=3;agents.push(a);return true
  }
  const a=spawn(p,agents,true,agents.length+1);if(!a)return false;agents.push(a);return true
 }
 const floorFree=a=>a&&!a.contact&&!a.contactAnchor&&!a.waterPhase&&!a.wheelPhase&&!undergroundKind(nodes[a.node].kind)&&nodes[a.node].kind!=='access'&&a.phase!=='travel';
 function chooseSleep(a){const selected=chooseSleepPose(()=>random(a));a.sleepPose=selected;a.sleepBuddy=null;a.contactAttempted=false;const friends=agents.filter(b=>b!==a&&b.behavior==='sleep'&&b.phase==='perform'&&floorFree(b)).sort((b,c)=>dist(a,b)-dist(a,c));
  for(const b of friends){const nearby=relaxSites.filter(i=>dist(nodes[i].p,b)<a.radius+b.radius+.026).sort((i,j)=>dist(nodes[i].p,b)-dist(nodes[j].p,b));if(aim(a,nearby,'sleep',{remain:30+random(a)*30})){a.sleepBuddy=b.id;return}}
  if(portalDistance(a)<.05||nearSupply(a)){const sites=[...relaxSites].sort((i,j)=>dist(a,nodes[i].p)-dist(a,nodes[j].p));if(aim(a,sites,'sleep',{remain:30+random(a)*30}))return;rest(a,'alert',.8);return}
  rest(a,'sleep',30+random(a)*30,selected);
 }
 function yieldBlocking(a,target){
  const path=route(a,target,{tunnel:true,ignoreAgents:true});if(!path)return false;
  for(const b of agents){if(b===a||b.portalYield||undergroundKind(nodes[b.node].kind)||b.waterPhase||b.wheelPhase||held?.id===b.id)continue;
   if(path.some(i=>dist(nodes[i].p,b)<a.radius+b.radius+GAP+.009)){
    b.portalYield=true;if(b.behavior==='sleep')rest(b,'wake',1.2);else if(b.phase!=='travel')b.remain=0
   }
  }return true
 }
 function seekBurrow(a,kind='burrow'){if(villa&&kind==='burrow')return aim(a,[cacheNode],'explore',{remain:3});if(pairing?.phase==='nesting'&&pairing.mother!==a.id)return false;if(owner&&owner!==a.id)return false;owner=a.id;const target=kind==='nesting'?nestNode:cacheNode;if(aim(a,[target],kind,{tunnel:true,remain:7+random(a)*9})){return true}yieldBlocking(a,target);owner=null;return false}
 function leaveBurrow(a){
  if(owner&&owner!==a.id){rest(a,'rest',.8);return}if(!owner||owner===a.id)owner=a.id;
  if(villa){const p=nodes[villaNestGate].p,targets=lower.filter(i=>dist(nodes[i].p,p)>.043&&dist(nodes[i].p,p)<.09).sort((i,j)=>dist(nodes[i].p,p)-dist(nodes[j].p,p));if(aim(a,[...targets,villaNestGate],'return',{tunnel:true,after:'surface'}))return;rest(a,'rest',.7);return}
  if(!villa&&(a.node===cacheNode||a.node===nestNode)){const at=front.indexOf(a.node);let path=world.lake?[...front.slice(at+1),...rear.slice(1),...entry.slice(0,-1).reverse(),...entryApproach.slice(0,-1).reverse(),road[0]]:[...front.slice(at+1),...exit.slice(1),...exitApproach.slice(1),road[0]];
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
 // Cooperative floor traffic: blockers may walk to a nearby empty cell
 // before the service leader passes. Every point on the side step is
 // checked against physical terrain and the other agents; never snap.
 function requestSupplyYield(b,lead,obstacle,depth=0,visited=new Set([lead.id])){
  if(protectedMove(b)||orders.state?.points?.length&&agents.some(c=>c.behavior==='guide'&&c.route.some(i=>dist(nodes[i].p,b)<.08))||visited.has(b.id))return false;visited.add(b.id);
  if(b.yieldUntil>clock&&b.phase==='travel')return true;
  if(b.contact||b.contactAnchor||b.waterPhase||b.wheelPhase||!['floor','road','drink','food'].includes(nodes[b.node].kind)||['courtship','nesting','pickup','held','supply-exit'].includes(b.behavior))return false;
  const at=V(b.x,b.y,b.z),path=(lead.route||[]).slice(0,5).map(i=>nodes[i].p);
  const ahead=path.length?path:[obstacle],distanceToRoute=p=>Math.min(...ahead.map(q=>dist(p,q)));
  const prior=distanceToRoute(at),rad=b.radius*.8;
  const candidates=sleepSites.filter(i=>{const p=nodes[i].p,d=dist(at,p);return d>.008&&d<.058&&clear(p,b)&&distanceToRoute(p)>prior+.004})
   .sort((i,j)=>{const score=n=>{const p=nodes[n].p;return Math.min(.07,distanceToRoute(p))-.42*dist(at,p)};return score(j)-score(i)});
  for(const i of candidates.slice(0,45)){
   const p=nodes[i].p;
   if(!validSegment(at,p,rad)||![.20,.40,.60,.80,1].every(t=>clear(at.clone().lerp(p,t),b)))continue;
   if(b.behavior==='sleep'){rest(b,'wake',.6);b.supplyYield={x:obstacle.x,y:obstacle.y,z:obstacle.z};return true}
   foodReservations.delete(b.id);releaseDrink(b);b.supplyYield=null;b.behavior='return';b.phase='travel';b.route=[i];b.goal=i;b.remain=.6;b.after=null;b.blocked=0;b.yieldUntil=clock+4;return true
  }
  // A narrow aisle can require a multi-step escape rather than a straight
  // side step. Search the real walk graph, never teleport through occupants.
  if(clock<(b.nextYieldSearch||0))return false;b.nextYieldSearch=clock+.35;
  const anchor=currentAnchor(b),queue=anchor?[anchor.index]:[],seen=new Set(queue),previous=new Map();let escape=null,best=-Infinity;
  while(queue.length&&seen.size<220){const i=queue.shift(),p=nodes[i].p,d=dist(at,p),away=distanceToRoute(p);
   if(d>.013&&d<.12&&away>prior+.006&&!nearSupply(p)){const score=away-.28*d;if(score>best){best=score;escape=i}}
   for(const [j]of edges[i]){const q=nodes[j];if(seen.has(j)||!['floor','road','drink','food'].includes(q.kind)||dist(at,q.p)>.14||!permit(j,b)||!validSegment(p,q.p,rad)||![.25,.5,.75].every(t=>clear(p.clone().lerp(q.p,t),b)))continue;seen.add(j);previous.set(j,i);queue.push(j)}
  }
  if(escape!==null&&anchor){
   if(b.behavior==='sleep'){rest(b,'wake',.6);b.supplyYield={x:obstacle.x,y:obstacle.y,z:obstacle.z};return true}
   const path=[];for(let i=escape;i!==anchor.index;i=previous.get(i))path.unshift(i);path.unshift(...anchor.prefix);
   foodReservations.delete(b.id);releaseDrink(b);b.supplyYield=null;b.behavior='return';b.phase='travel';b.route=path;b.goal=escape;b.remain=.8;b.after=null;b.blocked=0;b.yieldUntil=clock+8;return true
  }
  if(depth<(denseCircusTraffic?3:2)){
   const neighbours=agents.filter(c=>c!==b&&c!==lead&&!visited.has(c.id)&&!serving(c)&&dist(b,c)<b.radius+c.radius+.021).sort((a,c)=>distanceToRoute(c)-distanceToRoute(a));
   for(const c of neighbours){if(requestSupplyYield(c,b,obstacle,depth+1,visited))return true}
  }
  return false
 }
 function leaveSupply(a){
  const center=a.behavior==='drink'||a.supplyExitKind==='drink'?(drinkStations[a.drinkStation??0]?.site||world.waterSite):foodOf(a);
  a.supplyExitKind=a.supplyExitKind||a.behavior;const targets=(relaxSites.length?relaxSites:sleepSites).filter(i=>Math.hypot(nodes[i].p.x-center.x,nodes[i].p.z-center.z)>.058&&dist(nodes[i].p,a)>.015).sort((i,j)=>dist(nodes[i].p,a)-dist(nodes[j].p,a));
  if(aim(a,targets.slice(0,25),'supply-exit',{remain:.8})){return}
  if(aim(a,targets.slice(0,4),'supply-exit',{remain:.8,ignoreAgents:true})){return}
  a.behavior='supply-exit';a.phase='perform';a.remain=.65;a.route=[]
 }
 function choose(a){
  if(held?.id===a.id&&held.status==='approach'&&a.behavior!=='pickup')held.status='waiting';
  if(['drink','eat','collect','supply-exit'].includes(a.behavior)&&a.phase!=='travel'){leaveSupply(a);return}
  releaseDrink(a);
  if(held?.id===a.id){if(undergroundKind(nodes[a.node].kind)&&held.status!=='ready'){leaveBurrow(a);return}if(held.status==='ready'){rest(a,'held',Infinity);return}if(held.status==='waiting'){if(aim(a,[doorPad],'pickup'))held.status='approach';else if(aim(a,[doorPad],'pickup',{ignoreAgents:true}))held.status='approach';else{yieldBlocking(a,doorPad);rest(a,'rest',.6)}return}}
  if(pairing?.phase==='nesting'&&a.id===pairing.mother){
   if(a.node===nestNode){rest(a,'nesting',2.5);return}
   if(undergroundKind(nodes[a.node].kind)){if(!owner||owner===a.id){owner=a.id;if(aim(a,[nestNode],'nesting',{tunnel:true,remain:3}))return}rest(a,'rest',.8);return}
   if(seekBurrow(a,'nesting'))return;rest(a,'rest',.8);return
  }
  if(undergroundKind(nodes[a.node].kind)){
   if(a.bornInNest&&pairing?.phase==='nesting'){rest(a,'sleep',3);return}
   if(a.refillFoodDue!=null&&clock>=a.refillFoodDue){leaveBurrow(a);return}
   if(activeLife&&a.carried>0){rest(a,'unload',Math.max(1.5,a.carried*.6+.5));return}
   if(!a.bornInNest&&random(a)<.30&&a.energyDone!==true){a.energyDone=true;rest(a,'sleep',5+random(a)*8);return}
   leaveBurrow(a);return
  }
  if(nodes[a.node].kind==='portal-link'){
   const nearby=groundNodes.filter(i=>dist(nodes[i].p,a)<.11&&permit(i,a)).sort((i,j)=>dist(nodes[i].p,a)-dist(nodes[j].p,a));
   if(aim(a,[road[0],...nearby.slice(0,14)],'return',{tunnel:true,after:'surface'}))return;
   if(aim(a,[road[0]],'return',{tunnel:true,after:'surface',ignoreAgents:true}))return;
   if(aim(a,nearby.slice(0,12),'return',{tunnel:true,after:'surface',ignoreAgents:true}))return;
   for(const target of portalSurface)yieldBlocking(a,target);rest(a,'alert',.55);return;
  }
  if(a.behavior==='wake'){rest(a,hasPlayerOrder(a)?'sniff':'stretch',hasPlayerOrder(a)?.12:1.2);return}
  if(a.supplyYield){const from=a.supplyYield;a.supplyYield=null;const sites=sleepSites.filter(i=>dist(nodes[i].p,from)>dist(a,from)+.012&&dist(nodes[i].p,a)>.012&&dist(nodes[i].p,a)<.11).sort((i,j)=>dist(nodes[i].p,a)-dist(nodes[j].p,a));if(aim(a,sites,'return',{remain:.8}))return;rest(a,'rest',.8);return}
  if(a.portalYield){const sites=sleepSites.filter(i=>portalDistance(nodes[i].p)>.075&&dist(nodes[i].p,a)>.04).sort((i,j)=>dist(a,nodes[i].p)-dist(a,nodes[j].p));if(aim(a,sites,'return',{remain:1})){a.portalYield=false;return}rest(a,'alert',1.2);return}
  if(a.scurryPending){a.scurryPending=false;const from=a.reactionFrom||a;a.reactionFrom=null;if(runAway(a,from))return;rest(a,'sniff',1.2);return}

  if(nodes[a.node].kind==='access'){
   if(hasPlayerOrder(a)){rest(a,'sniff',.7);return}
   if(aim(a,joins,'return',{after:'surface'}))return
   rest(a,'alert',.6);return
  }
  if(a.queuedPark){const k=a.queuedPark;a.queuedPark=null;if(park(a,k))return}
  if(pairing&&[pairing.father,pairing.mother].includes(a.id)&&!agents.some(p=>hasPlayerOrder(p)&&[pairing.father,pairing.mother].includes(p.id))){
   if(pairing.phase==='courtship'){
    const b=agents.find(b=>b.id===(a.id===pairing.father?pairing.mother:pairing.father))
    if(b){
     if(dist(a,b)<.13&&pairLane(a,b)){a.face=angle(a,b);rest(a,'courtship',3);return}
     const near=sleepSites.filter(i=>{
      const p=nodes[i].p,d=dist(p,b)
      return i!==a.node&&d<.128&&d>Math.max(.056,a.radius+b.radius+GAP)&&pairLane(a,b,p)
     }).sort((i,j)=>dist(nodes[i].p,a)-dist(nodes[j].p,a))
     if(b.phase==='travel'&&b.behavior==='courtship'&&near.length){rest(a,'sniff',.45);return}
     if(aim(a,near,'courtship'))return
    }
   }
  }
  if(hasPlayerOrder(a)&&!guideBusy(a)){rest(a,'sniff',.85);return}
  if(activeLife&&a.refillFoodDue==null&&a.carried>0&&seekBurrow(a,'carry'))return;
  if(activeLife&&a.refillFoodDue==null&&a.hunger>24&&memory.stash>0&&random(a)<.3&&seekBurrow(a,'steal'))return;
  if(!queueManaged()&&a.refillFoodDue!=null&&clock>=a.refillFoodDue&&options.consume?.('food',0,false,a.id)!==false&&foodReservations.size<Math.min(3,Math.max(1,Math.ceil(agents.length/5)))){if(aimFood(a))return;rest(a,'rest',.8+random(a));return}
  if(!queueManaged()&&a.thirst>28&&clock>=(a.nextDrinkAttempt||0)&&freeDrink()&&options.consume?.('water',0,false,a.id)!==false){rest(a,'rest',.8);return}
  if(!queueManaged()&&a.hunger>24&&(a.hunger>80||!agents.some(b=>b.refillFoodDue!=null))&&options.consume?.('food',0,false,a.id)!==false&&aimFood(a))return;
  const r=random(a);if(r<.51){chooseSleep(a);return}if(r<.58){rest(a,'wash',2.7);return}if(r<.63){rest(a,'groom',3.2);return}if(r<.67){rest(a,'sniff',1.5);return}
  if(r<.71&&bathNode!==null&&aim(a,[bathNode],'sandbath',{remain:4.5}))return;
  if(r<.76&&(!queueManaged()||!busySupply()&&agents.every(b=>b.thirst<30&&b.hunger<35&&b.refillFoodDue==null))&&activeLife&&memory.stash<30&&!agents.some(b=>b.refillFoodDue!=null)&&aimFood(a,'collect'))return;
  if(r<.80&&activeLife&&world.cfg.deep&&aim(a,digSites(a),'dig',{remain:4}))return;
  if(r<.83&&seekBurrow(a))return;if(r<.89&&choosePlay(a))return;
  if(r<.89&&world.lake&&park(a,'lake'))return;if(r<.93&&(!activeLife||a.hunger<80&&a.thirst<80)&&!a.yieldUntil&&park(a,'wheel'))return;if(r<.96&&deck.length&&aim(a,[deck[(deck.length*.65)|0]],'terrace'))return;
  const list=(relaxSites.length?relaxSites:sleepSites).map(i=>[i,random(a)]).sort((x,y)=>x[1]-y[1]).slice(0,20).map(x=>x[0]);if(!aim(a,list,'explore'))rest(a)
 }
 function digSites(a){
  const reach=.029*a.scale
  const distance=i=>Math.hypot(nodes[i].p.x-world.digSpot.x,nodes[i].p.z-world.digSpot.z)
  return groundNodes.filter(i=>distance(i)<reach+.012&&distance(i)>reach*.55&&permit(i,a))
    .sort((i,j)=>Math.abs(distance(i)-reach)-Math.abs(distance(j)-reach))
 }
 function arrive(a){
  if(a.behavior==='dig')a.face=angle(a,world.digSpot)
  a.phase='perform';a.actionTime=0;a.inventoryTime=0;a.actionUnits=0;a.visits[a.behavior]=(a.visits[a.behavior]||0)+1;
  if(a.clearingFor){a.parkedUntil=clock+5;a.clearingFor=null;a.yieldUntil=0;a.nextDrinkAttempt=Math.max(a.nextDrinkAttempt||0,clock+1.2)}
  if(a.behavior==='supply-exit'){foodReservations.delete(a.id);a.supplyExitKind=null;releaseDrink(a);rest(a,'rest',.7);return}
  if(a.behavior==='pickup'&&held?.id===a.id){held.status='ready';a.behavior='held';a.remain=Infinity;return}
  if(a.behavior==='eat'||a.behavior==='collect'){if(options.consume?.('food',0,false,a.id,a.foodStation)!==false){a.remain=2.45;a.face=angle(a,{...foodOf(a),y:a.y});a.phase='align';a.surfaceFrame=null}else rest(a)}
  if(a.behavior==='drink'){const o=outletOf(a);if(o&&options.consume?.('water',0,false,a.id,a.drinkStation)!==false){a.remain=1.85;a.face=angle(a,{x:o.x,z:o.z});a.phase='align';a.alignElapsed=0;a.surfaceFrame=null}else rest(a)}
  if(a.behavior==='lake'){a.waterPhase='wait';a.waterTime=0;a.shorePoint=V(a.x,a.y,a.z);return}
  if(a.behavior==='wheel'){a.wheelPhase='boarding';a.wheelTime=0;a.wheelStart=V(a.x,a.y,a.z);return}
  if(a.behavior==='burrow'||a.behavior==='carry'){a.energyDone=false;if(a.carried)rest(a,'unload',a.carried*.6+.5);else{rest(a,'sleep',6+random(a)*10)}}
  if(a.behavior==='nesting'){rest(a,'nesting',2.5)}
  if(a.behavior==='steal'){if(activeLife&&memory.stash>0)rest(a,'steal',2.8);else rest(a)}
  if(a.behavior==='return'&&a.after==='surface'){if(owner===a.id)owner=null;a.energyDone=false;a.bornInNest=false;rest(a)}
 }
 function swim(a,dt){
  const phase=a.waterPhase,lake=world.lake
  const dock=V(.081,.0738+LIFT,-.009)
  if(phase==='wait'||phase==='dock'){
   if(phase==='wait')turn(a,angle(a,dock),dt)
   if(phase==='dock'){
    const target=floatPositions[a.raft];a.x=target.x;a.y=target.y+LIFT+.007;a.z=target.z
    turn(a,angle(a,dock),dt)
   }
   if(lake.orbit!==a.dockAngle)return false
   if(phase==='wait')a.raft=floatPositions[0].x<floatPositions[1].x?0:1
   a.waterPhase=phase==='wait'?'board':'return';a.waterTime=0;a.dockAngle=null
   return false
  }
  const ring=floatPositions[a.raft].clone().add(V(0,LIFT+.007,0))
  if(phase==='float'){
   a.x=ring.x;a.y=ring.y;a.z=ring.z;a.behavior='rest';a.phase='perform'
   if(hasPlayerOrder(a)||(a.waterTime-=dt)<=0)a.waterPhase='dock'
   return false
  }
  const start=a.shorePoint,boarding=phase==='board'
  const u=Math.min(1,(a.waterTime+dt)/1.52),v=boarding?u:1-u
  const p=v<.6?start.clone().lerp(dock,v/.6):dock.clone().lerp(ring,(v-.6)/.4)
  p.y+=.003*Math.sin(v*Math.PI)
  if(!clear(p,a))return false
  if(turn(a,angle(a,p),dt)>.55)return false
  a.stride+=dist(a,p)*100;a.waterTime+=dt
  a.x=p.x;a.y=p.y;a.z=p.z;a.behavior='climb';a.phase='perform'
  if(u===1){
   if(boarding){a.waterPhase='float';a.waterTime=6+random(a)*4}
   else{a.waterPhase=null;waterOwner=null;rest(a,'rest',1)}
  }
  return true
 }
 function runWheel(a,dt){
  const sign=world.wheelFront||1, bottom=wheelCenter.clone().add(V(0,-wheelR+.006,.004*sign)),phase=a.wheelPhase;
  const target=phase==='boarding'||phase==='running'||phase==='aligning'?bottom:a.wheelStart;
  if(phase==='aligning'){if(hasPlayerOrder(a)){a.wheelPhase='exiting';return false}if(turn(a,(world.wheelFront||1)*Math.PI/2,dt)<.08){a.wheelPhase='running';a.wheelTime=4+random(a)*5}return false}
  const entering=phase==='boarding'
  if(entering||phase==='exiting'){
   const face=sign*(entering?-1:1)<0?Math.PI:0
   if(turn(a,face,dt)>.20)return false
  }
  const dx=target.x-a.x,dz=target.z-a.z,d=Math.hypot(dx,dz),step=Math.min(d,.043*dt)
  const p=d>1e-8?V(a.x,a.y,a.z).lerp(target,step/d):target.clone()
  // Climb onto the lip before crossing it. Follow the same crest on exit.
  const z=(p.z-wheelCenter.z)*sign,foot=(a.wheelStart.z-wheelCenter.z)*sign
  const ease=v=>{v=clamp(v);return v*v*(3-2*v)}
  p.y=T.MathUtils.lerp(a.wheelStart.y,bottom.y,ease((foot-z)/Math.max(.008,foot-.033)))+.003*ease((z-.004)/.013)*ease((foot-z)/.018)
  if(!clear(p,a)){
   if(phase==='exiting'&&clock>=(a.nextWheelExitCheck||0)){
    a.nextWheelExitCheck=clock+.9;const alternatives=wheelSites.map(i=>nodes[i].p).filter(q=>clear(q,a)).sort((b,c)=>dist(a,b)-dist(a,c));
    for(const q of alternatives){if(Math.abs(q.x-wheelCenter.x)>.009||![.25,.5,.75].every(t=>clear(V(a.x,a.y,a.z).lerp(q,t),a)))continue;a.wheelStart=q.clone();break}
   }
   if(phase==='boarding'||phase==='exiting')for(const b of agents){if(b===a||b.waterPhase||b.wheelPhase||undergroundKind(nodes[b.node].kind))continue;const gap=a.radius+b.radius+GAP;const blocking=dist(b,p)<gap||phase==='exiting'&&[.25,.5,.75,1].some(t=>dist(b,V(a.x,a.y,a.z).lerp(target,t))<gap);if(!blocking)continue;requestSupplyYield(b,a,target)}
   return false;
  }
  if(phase==='running'){a.heading=(world.wheelFront||1)*Math.PI/2;a.stride+=dt*13;a.wheelTime-=dt;world.wheelSpin.rotation.z-=dt*3.1;if(hasPlayerOrder(a)||a.wheelTime<=0)a.wheelPhase='exiting';a.behavior='wheel';return true}
  a.x=p.x;a.y=p.y;a.z=p.z;if(d<=step+1e-7){if(phase==='boarding'){a.wheelPhase='aligning'}else{a.wheelPhase=null;wheelOwner=null;rest(a,'rest',1)}}return step>0
 }
 function tryContact(a){
  if(a.contactAttempted||a.sleepPose!=='prone'||!a.sleepBuddy||a.actionTime<2||a.remain<8)return;
  a.contactAttempted=true;const b=agents.find(q=>q.id===a.sleepBuddy);if(!b||b.behavior!=='sleep'||b.sleepPose!=='prone'||b.phase!=='perform'||b.remain<8||b.contactAnchor||b.contact)return;
  const target=solveSleepContact(a,b,(x,z)=>ground(x,z).y);if(!target||!safeGround(target.x,target.z,a.radius*.8))return;
  const start=V(a.x,a.y,a.z),end=V(target.x,target.y,target.z);
  for(let i=0;i<=12;i++){const q=start.clone().lerp(end,i/12);if(!safeGround(q.x,q.z,a.radius*.8)||agents.some(c=>c!==a&&c!==b&&dist(q,c)<a.radius+c.radius+GAP))return}
  a.contact={buddy:b.id,origin:start,target:end,yaw:target.yaw,oldPose:a.sleepPose,oldHeading:a.heading,phase:'turn',time:0,retreat:false,plane:target.axis};b.contactAnchor=a.id;
 }
 function contactTick(a,dt){
  const c=a.contact,b=agents.find(q=>q.id===c.buddy);a.remain-=dt;if(!b||a.remain<=0||b.remain<=0||b.behavior!=='sleep'||a.contactPending)c.retreat=true;
  const target=c.retreat?c.origin:c.target;
  if(c.retreat)c.phase='retreat';
  if(c.phase==='turn'){c.time+=dt;turn(a,c.yaw,dt);if(c.time>1.3){c.phase='approach';}return false}
  if(c.phase==='approach'||c.phase==='retreat'){let d=dist(a,target),step=Math.min(d,dt*.016),q=d?V(a.x,a.y,a.z).lerp(target,step/d):target;
   if(agents.some(p=>p!==a&&p!==b&&dist(q,p)<a.radius+p.radius+GAP)){c.retreat=true;return false}
   a.x=q.x;a.y=q.y;a.z=q.z;if(d<.00015){if(c.retreat){a.contact=null;if(b)b.contactAnchor=null;const p=a.contactPending;a.contactPending=null;rest(a,p?.kind||'wake',p?.d||1.2);if(b?.contactPending){const q=b.contactPending;b.contactPending=null;rest(b,q.kind,q.d)}}else c.phase='resting'}return false
  }return false
 }
 function update(a,dt,met){
  if(a.yieldUntil&&a.yieldUntil<clock){a.yieldUntil=0;a.clearingFor=null}
  a.hunger=Math.min(100,a.hunger+met*.32*(a.behavior==='sleep'?.48:1));a.thirst=Math.min(100,a.thirst+met*.38*(a.behavior==='sleep'?.48:1));
  // Give a crossing group right of way. Bystanders continue animating,
  // but do not start walking into the active passing manoeuvre.
  if(orders.state?.points.length&&!hasPlayerOrder(a)&&!a.clearingFor&&a.phase==='travel'&&!a.waterPhase&&!a.wheelPhase&&!a.contact&&!a.contactAnchor&&!protectedNest(a)&&!undergroundKind(nodes[a.node].kind)&&
    agents.some(c=>c.behavior==='guide'&&(dist(c,a)<.096||c.route.some(i=>dist(nodes[i].p,a)<.078))))return false
  if(a.parkedUntil>clock&&a.phase==='perform'&&a.behavior==='return'&&orders.state?.points.length)return false
  if(a.clearingFor&&a.phase==='travel'&&agents.some(c=>c.id===a.clearingFor&&c.behavior==='guide'&&c.backtrack!=null)&&a.yieldUntil>clock)return false
  if(a.thirst>20&&a.drinkWaitSince==null)a.drinkWaitSince=clock;if(a.thirst<=12)a.drinkWaitSince=null;
  if(activeLife&&a.thirst>30&&a.behavior==='sleep'&&floorFree(a))rest(a,'wake',.9);
  if(a.refillFoodDue!=null&&clock>=a.refillFoodDue&&a.behavior==='sleep'&&floorFree(a))rest(a,'wake',1.2);
  if(a.refillFoodDue!=null&&clock>=a.refillFoodDue&&a.contact){a.contact.retreat=true;a.contactPending={kind:'wake',d:1.2}}
  if(a.contact)return contactTick(a,dt);if(a.contactAnchor){const follower=agents.find(q=>q.id===a.contactAnchor);if(follower?.contact){a.remain-=dt;if(a.remain<=0||a.contactPending)follower.contact.retreat=true;return false}a.contactAnchor=null}
  if(a.waterPhase)return swim(a,dt);if(a.wheelPhase)return runWheel(a,dt);
  if(a.guidePending&&held?.id!==a.id&&!guideBusy(a)&&clock>=(a.nextGuideAttempt||0)){a.nextGuideAttempt=clock+.18;const r=requestGuide(a.id,a.guidePending,true);if(r.ok)a.guidePending=null}
  if(queueManaged()&&a.phase==='travel'&&!serving(a)&&['explore','play','scurry','return'].includes(a.behavior)&&!a.yieldUntil&&!undergroundKind(nodes[a.node].kind)&&['floor','road','food','drink'].includes(nodes[a.node].kind)&&(a.refillFoodDue!=null&&clock>=a.refillFoodDue||a.lastDrink==null&&a.thirst>35)){rest(a,'sniff',.6)}
  if(!protectedMove(a)&&a.supplyYield&&floorFree(a)&&!['eat','drink','collect','courtship','nesting','pickup','wake'].includes(a.behavior)){if(a.behavior==='sleep')rest(a,'wake',.9);else choose(a)}
  if(!protectedMove(a)&&!queueManaged()&&a.refillFoodDue!=null&&clock>=a.refillFoodDue&&floorFree(a)&&foodReservations.size<Math.min(3,Math.max(1,Math.ceil(agents.length/5)))&&!['eat','drink','collect','supply-exit','wake','courtship','nesting','pickup'].includes(a.behavior)){a.hunger=Math.max(a.hunger,25);if(a.behavior==='sleep')rest(a,'wake',1.2);else if(!aimFood(a)){a.refillFoodDue=clock+.8+random(a)*2;}}
  if(a.phase==='align'){
   if(a.behavior==='drink'){const o=outletOf(a),target=drinkPoint(o,a.scale),p=ground(target.x,target.z),d=Math.hypot(a.x-p.x,a.z-p.z);a.alignElapsed=(a.alignElapsed||0)+dt;
    if(d>.0015&&d<=.009&&a.alignElapsed<1.5){const step=Math.min(d,dt*.016),v=V(a.x,a.y,a.z).lerp(p,step/d);if(safeGround(v.x,v.z,a.radius*.8)&&clear(v,a)){a.x=v.x;a.y=v.y;a.z=v.z;a.stride+=step*120/a.scale;a.face=angle(a,{x:o.x,z:o.z});turn(a,a.face,dt);return true}}
    // A blocked approach is not a drinking action. Wait briefly for
    // clearance, then give the station to another resident and retry.
    if(d>.0025){if(a.alignElapsed>=1.5){releaseDrink(a);a.nextDrinkAttempt=clock+3+random(a)*3;rest(a,'rest',.6)}return false}
   }
   if(turn(a,a.face,dt)<.08){a.phase='perform';a.inventoryTime=0;a.actionUnits=0;a.actionTime=0}return false
  }
  if(['eat','collect'].includes(a.behavior)&&a.phase==='travel'&&clock-(a.serviceProgress??a.foodStart??clock)>16||a.phase==='travel'&&['eat','collect'].includes(a.behavior)&&clock-(a.foodStart??clock)>65){a.refillFoodDue=a.refillFoodDue!=null?clock+2:null;a.nextFoodAttempt=clock+6+random(a)*5;rest(a,'rest',1);return false}
  if(a.behavior==='drink'&&a.phase==='travel'&&clock-(a.serviceProgress??a.drinkStart??clock)>16||a.phase==='travel'&&a.behavior==='drink'&&clock-(a.drinkStart??clock)>65){a.nextDrinkAttempt=clock+12+random(a)*10;rest(a,'rest',1);return false}
  if(a.phase==='travel'){
   if(['drink','eat','supply-exit'].includes(a.behavior)&&a.route.length>2&&clock>=(a.nextSmooth||0)&&['floor','road','food','drink'].includes(nodes[a.node].kind)){
    a.nextSmooth=clock+.24;const at=V(a.x,a.y,a.z),flat=k=>['floor','road','food','drink'].includes(nodes[k].kind);
    for(let j=Math.min(a.route.length-1,7);j>0;j--){const i=a.route[j],p=nodes[i].p;if(!a.route.slice(0,j+1).every(flat)||dist(at,p)>.078||!validSegment(at,p,a.radius*.8))continue;if(![.2,.4,.6,.8,1].every(t=>clear(at.clone().lerp(p,t),a)))continue;a.route.splice(0,j);break}
   }
   const i=a.route[0];if(i===undefined){arrive(a);return false}const p=nodes[i].p;const t=angle(a,p);const bend=steer(a,t,dt,a.clearingFor?12:7);if(!bend)return false;const d=dist(a,p),step=Math.min(d,.052*a.pace*dt*bend*(a.behavior==='guide'||a.clearingFor?1.56:1)*(['drink','eat','supply-exit'].includes(a.behavior)?1.40:['scurry','play'].includes(a.behavior)?1.32:1)),v=d>1e-8?V(a.x,a.y,a.z).lerp(p,step/d):p;
   // A shortcut may cross the rim even if both ends are on the floor.
   if(bath&&d>step&&guideFlat(nodes[a.node].kind)&&guideFlat(nodes[i].kind)&&Math.hypot(v.x-bath.x,v.z-bath.z)<.047)
    v.y=Math.max(v.y,ground(v.x,v.z).y)
   trafficCache=null;
   // A resident returning through the one-person burrow mouth must
   // complete its physical exit before competing for floor service lanes.
   // No new body may enter its short reserved route; occupants still leave
   // using the ordinary checked steps.
   const portalLeader=owner&&agents.find(b=>b.id===owner&&b.behavior==='return'&&b.phase==='travel'&&['burrow','nest','portal-link'].includes(nodes[b.node].kind)),isPortalExit=portalLeader===a;
   const portalLane=portalLeader?[V(portalLeader.x,portalLeader.y,portalLeader.z),...portalLeader.route.slice(0,6).map(i=>nodes[i].p)]:[],portalGap=portalLeader?a.radius+portalLeader.radius+GAP+.002:0;
   const enteringPortal=portalLeader!==a&&portalLeader&&!a.yieldUntil&&!portalLane.some(p=>dist(p,a)<portalGap)&&portalLane.some(p=>dist(p,v)<portalGap);
   const enteringLane=!protectedMove(a)&&!isPortalExit&&queueManaged()&&!serving(a)&&!a.yieldUntil&&busySupply()&&!laneConflict(a,a)&&laneConflict(v,a)&&agents.some(b=>b!==a&&serving(b)&&dist(b,v)<.074);
   const guideLeader=agents.find(b=>b!==a&&b.behavior==='guide'&&b.phase==='travel'),guideLane=guideLeader?[V(guideLeader.x,guideLeader.y,guideLeader.z),...guideLeader.route.map(i=>nodes[i].p),...agents.filter(c=>c!==a&&c.clearingFor===guideLeader.id).flatMap(c=>c.route.map(i=>nodes[i].p))]:[];
   const guideGap=guideLeader?a.radius+guideLeader.radius+GAP+.002:0,enteringGuide=!isPortalExit&&guideLeader&&!a.clearingFor&&a.behavior!=='guide'&&!undergroundKind(nodes[a.node].kind)&&!guideLane.some(p=>dist(p,a)<guideGap)&&guideLane.some(p=>dist(p,v)<guideGap);
   const wBusy=wheelOwner&&wheelOwner!==a.id&&agents.some(b=>b.id===wheelOwner&&['boarding','exiting','aligning'].includes(b.wheelPhase)),enteringWheel=wBusy&&nearWheelGate(v)&&!nearWheelGate(a);
   // Keep an escape route available while the occupant wakes up.
   if(a.behavior==='guide'&&a.backtrack==null){
    if(clock>=a.nextDetour){handleGuideTraffic(a);a.nextDetour=clock+.34}
    if(a.route[0]!==i)return false
    if(agents.some(b=>b.clearingFor===a.id&&b.phase==='travel'&&b.yieldUntil>clock&&b.blocked<.5&&b.route.some(j=>dist(nodes[j].p,v)<a.radius+b.radius+GAP+.008)))return false
   }
   const crossingRamp=onRamp(nodes[a.node].kind)||onRamp(nodes[i].kind)
   if(!clear(v,a)||crossingRamp&&!raisedClear(v,a.radius)||enteringLane||enteringWheel||enteringGuide||enteringPortal){
    if(a.behavior==='guide'){
     a.blocked=(a.blocked||0)+dt
     if(a.backtrack!=null&&a.blocked>.5)a.backtrack=null;
     if(a.backtrack==null&&clock>=a.nextDetour){handleGuideTraffic(a);a.nextDetour=clock+.36}
     
     return false
    }
    if(a.behavior==='drink'||a.behavior==='supply-exit'||a.behavior==='eat'&&(a.refillFoodDue!=null||denseCircusTraffic&&a.hunger>75)||a.behavior==='return'&&owner===a.id||denseCircusTraffic&&a.yieldUntil>clock||a.behavior==='pickup'){for(const b of agents){if(b===a||protectedMove(b)||guideLeader&&guideLane.some(p=>dist(p,b)<.08)||dist(b,v)>a.radius+b.radius+GAP+.002||b.contact||b.contactAnchor||b.waterPhase||b.wheelPhase||undergroundKind(nodes[b.node].kind)||['courtship','nesting','pickup','held','supply-exit'].includes(b.behavior))continue;
     const reserved=['drink','eat','collect'].includes(b.behavior);if(reserved){if(b.phase!=='travel'||!isPortalExit&&(b.drinkStart??b.foodStart??clock)<=(a.drinkStart??a.foodStart??clock))continue;}
     if(!requestSupplyYield(b,a,v)){b.supplyYield={x:v.x,y:v.y,z:v.z};if(b.behavior==='sleep')rest(b,'wake',.9);else if(b.phase==='travel'&&!(b.yieldUntil>clock))rest(b,'alert',.18);else if(b.phase!=='travel')b.remain=0;}
    }}
    a.blocked=(a.blocked||0)+dt;if(a.blocked>(['drink','eat','supply-exit'].includes(a.behavior)?5:3)){const path=route(a,a.goal,{tunnel:owner===a.id,ignoreAgents:false,strictGuide:false});if(path?.length){a.route=path;a.blocked=0}else{foodReservations.delete(a.id);if(waterOwner===a.id&&!a.waterPhase)waterOwner=null;if(wheelOwner===a.id&&!a.wheelPhase)wheelOwner=null;releaseDrink(a);a.remain=.8;a.phase='perform';if(a.behavior==='drink')a.nextDrinkAttempt=clock+7+random(a)*8;a.behavior='rest';a.route=[]}}return false}
   const oldNode=nodes[a.node],nextNode=nodes[i],sloped=['deck','deck-link','villa-stair','access'].includes(oldNode.kind)||['deck','deck-link','villa-stair','access'].includes(nextNode.kind);
   if(sloped){
    // The segment supplies the slope, not the body yaw. A reversal on
    // the same ramp keeps its normal while the animal turns in steps.
    const along=p.clone().sub(V(a.x,a.y,a.z)).normalize()
    const across=V(0,1,0).cross(along)
    if(across.lengthSq()>.01){
     const up=along.cross(across).normalize()
     const right=up.clone().cross(V(Math.sin(a.heading),0,Math.cos(a.heading))).normalize()
     const tangent=right.clone().cross(up)
     a.surfaceFrame={right:right.toArray(),up:up.toArray(),tangent:tangent.toArray(),tier:'terrace'}
    }
   }else a.surfaceFrame=null;
   if(a.behavior==='guide'&&step>.00001)a.leftStart=true
   a.x=v.x;a.y=v.y;a.z=v.z;if(step>0&&serving(a))a.serviceProgress=clock;a.stride+=step*120/a.scale;a.blocked=0;if(d<=step+1e-8){a.node=i;a.route.shift();if(a.backtrack===i){a.backtrack=null;a.nextDetour=clock}if(villa&&oldNode.kind==='nest'&&nextNode.kind==='villa-floor'){if(owner===a.id)owner=null;a.bornInNest=false}if(!a.route.length)arrive(a)}return step>0;
  }
  if(a.face!=null&&a.behavior!=='sleep')turn(a,a.face,dt);
  a.actionTime=(a.actionTime||0)+dt;if(activeLife)a.inventoryTime=(a.inventoryTime||0)+dt;if(a.behavior==='sleep')tryContact(a);
  if(activeLife&&a.behavior==='dig'){
   const reach=.029*a.scale
   world.updateDig(Math.min(1,world.digAmount+dt*.18),a.actionTime,true,{x:a.x+Math.sin(a.heading)*reach,z:a.z+Math.cos(a.heading)*reach});memory.dig=world.digAmount;for(const i of groundNodes){const p=nodes[i].p;if(Math.hypot(p.x-world.digSpot.x,p.z-world.digSpot.z)<.09)p.y=ground(p.x,p.z).y}a.y=Math.max(ground(a.x,a.z).y,world.undug(a.x,a.z)+LIFT+.0008)}
  if(activeLife&&['eat','drink'].includes(a.behavior)&&a.phase==='perform'){
   if(a.behavior==='drink'&&(!Number.isInteger(a.drinkStation)||drinkReservations.get(a.drinkStation)!==a.id)){rest(a,'rest',.6);return false}
   const id=a.behavior==='eat'?'food':'water',n=Math.max(0,Math.floor(((a.inventoryTime||0)-(id==='water'?.55:.28))/(id==='food'?.70:.48)));
   while((a.actionUnits||0)<n){a.actionUnits=(a.actionUnits||0)+1;if(options.consume?.(id,id==='food'?.72:.72,false,a.id,id==='food'?a.foodStation:a.drinkStation)!==false){if(id==='food'){a.hunger=Math.max(0,a.hunger-20);a.refillFoodDue=null;a.lastAte=clock;a.nextFoodAttempt=clock+55}else{a.thirst=Math.max(0,a.thirst-35);a.lastDrink=clock;if(a.thirst<=12){a.drinkWaitSince=null;a.nextDrinkAttempt=clock+65}}}else{rest(a,'rest',.8);break}}
  }
  if(activeLife&&a.behavior==='collect'&&a.phase==='perform'&&a.carried<6&&memory.stash+a.carried<36){let n=Math.floor(a.inventoryTime/.6);while((a.actionUnits||0)<n&&a.carried<6){a.actionUnits=(a.actionUnits||0)+1;if(options.transferFood?.(1,a.foodStation)!==false){a.carried++;memory.carried[a.id]=a.carried}}}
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
 function requestHold(id){const a=agents.find(p=>p.id===id);if(!a||held||arranging||pairing?.phase==='nesting'&&pairing.mother===id)return false;orders.clear(id);holdFailure=null;held={id,status:'waiting',requestedAt:clock,progressAt:clock,lastPos:V(a.x,a.y,a.z)};a.guidePending=null;a.guideAwaiting=false;a.scurryPending=false;a.queuedPark=null;prepareForPlayer(a);if(!['wake','sleep'].includes(a.behavior)&&!guideBusy(a))choose(a);return true}
 function releaseHold(){
  if(!held)return false
  const a=agents.find(p=>p.id===held.id),landed=held.status==='ready'&&a?.node===doorPad
  held=null
  if(!a)return true
  rest(a,'rest',.2)
  if(landed){
   // Retrace the actual connected entry ramp. Access nodes are private to pickup.
   a.route=access.slice(0,-1).reverse()
   if(roadAccess!==undefined)a.route.push(roadAccess)
   a.goal=a.route.at(-1);a.phase='travel';a.behavior='scurry';a.heading=Math.PI;a.blocked=0
  }
  return true
 }
 function setPairing(p){const old=pairing;pairing=p;const sig=p?JSON.stringify([p.father,p.mother,p.phase]):'';if(sig!==pairSignature){pairSignature=sig;pairStartedAt=clock;if(old?.phase==='nesting'&&!p){const mother=agents.find(a=>a.id===old.mother);if(mother)mother.remain=0}for(const a of agents)if(p&&[p.father,p.mother].includes(a.id)){if(a.behavior==='sleep')rest(a,'wake',1.2);else if(floorFree(a))a.remain=0}}}
 function pairLane(a,b,p=a){
  if(Math.abs(p.y-b.y)>.012)return false
  if(!validSegment(V(p.x,p.y,p.z),V(b.x,b.y,b.z),.65*Math.min(a.radius,b.radius)))return false
  for(let j=1;j<9;j++){
   const t=j/9,x=p.x+t*(b.x-p.x),z=p.z+t*(b.z-p.z)
   if(agents.some(q=>q.id!==a.id&&q.id!==b.id&&Math.hypot(x-q.x,z-q.z)<.037*(q.scale+a.scale)))return false
  }
  return true
 }
 const pairReady=()=>{const a=agents.find(a=>a.id===pairing?.father),b=agents.find(a=>a.id===pairing?.mother);return !!(a&&b&&a.behavior==='courtship'&&b.behavior==='courtship'&&a.phase==='perform'&&b.phase==='perform'&&dist(a,b)<.14&&pairLane(a,b))};
 const pairingProgressing=()=>!!pairing&&clock-pairStartedAt<90&&agents.some(a=>[pairing.father,pairing.mother].includes(a.id)&&a.phase==='travel'&&['courtship','nesting'].includes(a.behavior)&&a.blocked<2.5);
 const nestReady=()=>agents.some(a=>a.id===pairing?.mother&&a.behavior==='nesting'&&a.node===nestNode&&a.phase==='perform')&&nursery.length>0;
 const hasPlayerOrder=a=>held?.id===a.id||!!a.guidePending||a.guideAwaiting&&orders.state?.id===a.id&&orders.state.points.length>0
 const protectedNest=a=>pairing?.phase==='nesting'&&pairing.mother===a.id
 function prepareForPlayer(a){
  a.supplyYield=null;a.portalYield=false;a.yieldUntil=0;a.clearingFor=null;a.parkedUntil=0
  a.scurryPending=false;a.queuedPark=null
  if(a.waterPhase==='wait'){a.waterPhase=null;if(waterOwner===a.id)waterOwner=null}
  if(a.waterPhase||a.wheelPhase||nodes[a.node].kind==='portal-link')return
  if(undergroundKind(nodes[a.node].kind)){if(a.phase==='perform')a.remain=0;return}
  if(a.contact||a.contactAnchor||a.behavior==='sleep'){rest(a,'wake',.26);return}
  if(a.behavior==='wake')return
  if(a.id===wheelOwner)wheelOwner=null
  if(a.id===waterOwner)waterOwner=null
  if(a.behavior!=='guide')rest(a,'sniff',.10)
 }
 function beginGuideMode(id){
  const a=agents.find(b=>b.id===id);if(!a||arranging||held||protectedNest(a))return false
  a.guideAwaiting=true;return true
 }
 function cancelGuide(id){const a=agents.find(b=>b.id===id);if(!a)return false;const had=!!a.guidePending||a.guideAwaiting||a.behavior==='guide';a.guidePending=null;a.guideAwaiting=false;if(a.behavior==='guide')rest(a,'sniff',.8);return had}
 const guideBusy=a=>a.contact||a.contactAnchor||a.waterPhase||a.wheelPhase||nodes[a.node].kind==='portal-link'||undergroundKind(nodes[a.node].kind)||['wake','nesting','pickup'].includes(a.behavior);
 function guideCandidates(a,point){
  const target=V(point.x,point.y,point.z),region=connectedFor(a.radius)
  return [...groundNodes,...deck,...deckBranch,...wheelBranch,...access,...landing.slice(1),...(villa?[...lower,...entry,...entryApproach]:[])].filter(i=>{
   const {p,kind}=nodes[i],flat=guideFlat(kind)||kind==='villa-floor'
   return Math.abs(p.y-target.y)<(flat?.012:.018)&&dist(p,target)<(flat?.020:.031)&&(kind==='access'||region.has(i))&&permit(i,a,true)&&(!onRamp(kind)||raisedClear(p,a.radius))
  }).sort((i,j)=>dist(nodes[i].p,target)-dist(nodes[j].p,target))
 }
 function guidePathPreview(id,point,previous=null){
  const a=agents.find(b=>b.id===id);if(!a||!point||protectedNest(a))return null;
  const possible=guideCandidates(a,point);if(!possible.length)return null;
  const start=previous?V(previous.x,previous.y,previous.z):V(a.x,a.y,a.z);const startIndex=previous?nodes.findIndex(q=>dist(q.p,start)<.001):null;if(previous&&startIndex<0)return null;
  if(!previous&&guideBusy(a))return {queued:true,target:nodes[possible[0]].p.toArray(),distance:dist(start,nodes[possible[0]].p)};
  for(const i of possible.slice(0,8)){const path=route(a,i,{ignoreAgents:true,strictGuide:true,startIndex});if(path===null)continue;const target=nodes[i].p,points=[start,...path.map(j=>nodes[j].p)];let length=0;for(let j=1;j<points.length;j++)length+=dist(points[j],points[j-1]);return {target:target.toArray(),distance:dist(start,target),pathLength:length,directBlocked:!validSegment(start,target,a.radius*.8),queued:false}}
  return null
 }
 function guidePreview(id,point){return !!guidePathPreview(id,point)}
 function requestGuide(id,point,internal=false){
  const a=agents.find(b=>b.id===id);if(!a||arranging||held||!point||![point.x,point.y,point.z].every(Number.isFinite))return {ok:false,reason:'blocked'};
   if(protectedNest(a))return {ok:false,reason:'busy'};
  const possible=guideCandidates(a,point).filter(i=>!orders.state?.call||dist(nodes[i].p,point)<.002);
   if(!possible.length)return {ok:false,reason:'unreachable'};
   if(!internal)prepareForPlayer(a)
   if(guideBusy(a)){if(internal)return {ok:false,reason:'busy'};const p=nodes[possible[0]].p;a.nextGuideAttempt=clock;a.guidePending={x:p.x,y:p.y,z:p.z};return {ok:true,queued:true,point:a.guidePending}}
  for(const i of possible.slice(0,12))if(aim(a,[i],'guide',{remain:1.1,ignoreAgents:true,strictGuide:true})){const p=nodes[i].p;a.guidePending=null;a.face=null
    a.backtrack=null;a.tryBay=0;a.reliefAt=0;a.leftStart=false;a.nextDetour=clock+.18
    if(a.route.length&&a.route.some((j,k)=>!sweptClear(k?nodes[a.route[k-1]].p:a,nodes[j].p,a)))handleGuideTraffic(a)
    return {ok:true,point:{x:p.x,y:p.y,z:p.z}}}
  return {ok:false,reason:'unreachable'}
 }
 function requestPark(id,station){const a=agents.find(p=>p.id===id);if(!a||held||!floorFree(a))return false;if(a.behavior==='sleep'){a.queuedPark=station;rest(a,'wake',1.2);return true}return park(a,station)}
 function park(a,station){if(station==='tunnel')return seekBurrow(a);if(station==='bridge'&&deck.length)return aim(a,[deck[Math.floor(deck.length*.55)]],'terrace');if(station==='sandpit'&&bathNode!==null)return aim(a,[bathNode],'sandbath',{remain:4.5});if((station==='lake'||station==='swim')&&shore.length&&!waterOwner){if(aim(a,shore.filter(i=>Math.hypot(nodes[i].p.x-.042,nodes[i].p.z-.028)<.023),'lake')){waterOwner=a.id;return true}}if(station==='wheel'&&wheelSites.length&&!wheelOwner){if(aim(a,wheelSites,'wheel')){wheelOwner=a.id;return true}}return false}
 function announceRefill(id){if(id==='food'){let i=0;for(const a of selectRefillResidents(agents)){a.refillFoodDue=clock+.2+i++*(agents.length>10?.50:.35)+random(a)*1.0;a.nextFoodAttempt=Math.min(a.nextFoodAttempt??clock,a.refillFoodDue);a.hunger=Math.max(a.hunger,25)}}else for(const a of agents)a.thirst=Math.max(a.thirst,20+random(a)*5)}
 syncResidents(options.residents||[]);
 const orders=waypoints({find:id=>agents.find(a=>a.id===id),plan:guidePathPreview,walk:requestGuide,begin:beginGuideMode,cancel:cancelGuide,random:random,nearDoor(a,first){
   const spots=landing.filter(i=>clear(nodes[i].p,a)).map(i=>nodes[i].p)
   if(first||nodes[a.node].kind!=='access')return spots
   const start=Math.floor(random(a)*spots.length)
   return spots.slice(start).concat(spots.slice(0,start)).filter(p=>dist(p,a)>.02)
 }})
 return {world,pairLane, syncResidents,insertResidents,insertResidentNearNest,insertResident:insertResidentNearNest,requestHold,releaseHold,guidePreview,guidePathPreview,get held(){return held&&{id:held.id,status:held.status}},takeGuideFailure(){const id=guideFailure;guideFailure=null;return id},takeHoldFailure(){const f=holdFailure;holdFailure=null;return f},interact,requestPark,beginGuideMode:orders.beginMode,requestGuide:orders.add,cancelGuide:orders.clear,get orders(){return orders.state},setPairing,pairReady,nestReady,pairingProgressing,canDepart:id=>!agents.some(a=>a.id===id&&!floorFree(a)),beginArrange(){if(held)return false;arranging=true;return true},endArrange(){arranging=false;return true},applyLayout(){return false},canLayout(){return false},feed(){return false},clearSnackExcept(){},announceRefill,
  advance(dt,met=dt){activeLife=Number.isFinite(met)&&met>0;dt=arranging||held?.status==='ready'?0:clamp(dt||0,0,.08);clock+=dt;orders.tick(dt);if(dt>0)watchProgress();
   if(held&&held.status!=='ready'){const a=agents.find(p=>p.id===held.id);if(a){const p=V(a.x,a.y,a.z);if(p.distanceTo(held.lastPos)>.002){held.progressAt=clock;held.lastPos=p}if(clock-held.progressAt>15||clock-held.requestedAt>95){holdFailure=held.id;releaseHold()}}}
   if(world.lake){
    const rider=agents.find(a=>a.id===waterOwner&&a.waterPhase)
    const lake=world.lake
    lake.orbit??=0
    const t=(lake.orbit+Math.PI*.5)/Math.PI
    const approaching=['wait','dock'].includes(rider?.waterPhase)
    const free=!['board','return'].includes(rider?.waterPhase)
    if(approaching&&rider.dockAngle==null)rider.dockAngle=Math.ceil(t)*Math.PI-Math.PI*.5
    if(free)lake.orbit=approaching?Math.min(lake.orbit+dt*.38,rider.dockAngle):lake.orbit+dt*.38
    floatPositions=world.waterState(clock)
   }
   if(dt>0&&activeLife&&queueManaged())relieveCrowd();
   if(dt>0&&activeLife&&queueManaged()&&!serviceFull()&&clock>=nextDrinkDispatch){
    nextDrinkDispatch=clock+.45;
    const exitWheel=agents.find(a=>a.wheelPhase==='exiting');const eligible=a=>floorFree(a)&&!(a.yieldUntil>clock)&&!a.supplyYield&&!(exitWheel&&nearWheelGate(a))&&!protectedMove(a)&&!['sleep','eat','drink','collect','supply-exit','wake','courtship','nesting','pickup'].includes(a.behavior);
    const hasFood=options.consume?.('food',0,false)!==false;
    const pending=agents.some(a=>a.refillFoodDue!=null);
    const food=hasFood?agents.filter(a=>eligible(a)&&(a.refillFoodDue!=null&&clock>=a.refillFoodDue||a.hunger>28)&&clock>=(a.nextFoodAttempt||0)).sort((a,b)=>(a.refillFoodDue==null)-(b.refillFoodDue==null)||(a.lastAte??-1e9)-(b.lastAte??-1e9)||Math.min(...foodStations.map(st=>Math.hypot(a.x-st.site.x,a.z-st.site.z)))-Math.min(...foodStations.map(st=>Math.hypot(b.x-st.site.x,b.z-st.site.z)))):[];
    const water=freeDrink()?agents.filter(a=>eligible(a)&&a.thirst>20&&clock>=(a.nextDrinkAttempt||0)).sort((a,b)=>(a.lastDrink??-1e9)-(b.lastDrink??-1e9)||Math.min(...drinkStations.map(st=>dist(a,{...st.site.outlet,y:a.y})))-Math.min(...drinkStations.map(st=>dist(b,{...st.site.outlet,y:b.y})))):[];
    const order=water.some(a=>a.lastDrink==null)?['water','food']:food.some(a=>a.refillFoodDue!=null)?['food','water']:lastServiceKind==='water'?['food','water']:['water','food'];
    // First use agents with a genuinely clear route, not a distant leader
    // who would occupy the entire queue while unable to move.
    for(const kind of order){if(serviceFull())break;const candidates=kind==='food'?food:water;
     const never=candidates.filter(a=>kind==='food'?a.refillFoodDue!=null:a.lastDrink==null);
     const waiting=kind==='food'?agents.some(a=>a.refillFoodDue!=null):agents.some(a=>a.lastDrink==null);
     const priority=never.length?never:waiting?candidates.filter(a=>kind==='food'?a.hunger>85:a.thirst>85):candidates;
     // A blocked priority guest must not starve every other hungry guest.
     const urgent=candidates.filter(a=>!priority.includes(a)&&(kind==='food'?a.hunger>85:a.thirst>85));
     const pool=[...priority,...urgent].filter(a=>!serving(a));
     for(const a of pool.slice(0,14)){if(planService(()=>kind==='food'?aimFood(a,'eat',false):aimDrink(a,false))){lastServiceKind=kind;break}}
     if(!serviceFull())for(const a of pool.filter(a=>!busySupply()||kind==='water'&&(a.lastDrink==null&&a.thirst>55||a.thirst>85)||kind==='food'&&(a.refillFoodDue!=null&&clock-a.refillFoodDue>12||a.hunger>85)).slice(0,4)){if(planService(()=>kind==='food'?aimFood(a):aimDrink(a))){lastServiceKind=kind;break}if(kind==='food')a.nextFoodAttempt=clock+4+random(a)*4;}
    }
   }
   if(dt>0&&activeLife&&!queueManaged()&&freeDrink()&&clock>=nextDrinkDispatch){
    nextDrinkDispatch=clock+.5;
    const candidates=agents.filter(a=>a.thirst>20&&!protectedMove(a)&&clock>=(a.nextDrinkAttempt||0)&&floorFree(a)&&(a.refillFoodDue==null||!foodReservations.has(a.id)&&a.thirst>30)&&!['sleep','eat','drink','collect','supply-exit','wake','courtship','nesting','pickup'].includes(a.behavior)).sort((a,b)=>(a.lastDrink??-1e9)-(b.lastDrink??-1e9)||b.thirst-a.thirst);
    for(const a of candidates){if(!freeDrink())break;aimDrink(a)}
   }
   trafficCache=null;let walking=new Map();if(dt>0)for(const a of agents)walking.set(a.id,update(a,dt,met));if(world.cfg.deep&&!agents.some(a=>a.behavior==='dig'&&a.phase==='perform'))world.updateDig(world.digAmount,clock,false);world.ecology?.update(agents,clock);
   return {agents:agents.map(a=>({id:a.id,callGlance:orders.glance(a),color:a.color,breed:a.breed,fur:a.fur,role:a.role,lifeStage:a.lifeStage,scale:a.scale,radius:a.radius,x:a.x,y:a.y,z:a.z,heading:a.heading,terrain:a.surfaceFrame||null,behavior:villa&&a.behavior==='burrow'?'explore':a.behavior,phase:a.phase,drinkStation:a.drinkStation??null,drinkContact:a.behavior==='drink'&&a.phase==='perform'?{x:outletOf(a).x,y:outletOf(a).y+LIFT,z:outletOf(a).z}:null,refillInterested:a.refillFoodDue!=null,sleepPose:a.sleepPose,sleepContact:a.contact!=null,sleepBuddy:a.sleepBuddy,walking:!!walking.get(a.id),wheelPhase:a.wheelPhase,waterPhase:a.waterPhase,stride:a.stride,clock,cheekAmount:Math.max(.24+.76*a.carried/6,['eat','steal'].includes(a.behavior)&&a.phase==='perform'?.24+.60*clamp((a.actionTime||0)/2.8):.24),foodRemaining:['eat','steal','collect'].includes(a.behavior)&&a.phase==='perform'?clamp(1-(a.actionTime||0)/Math.max(1,(a.actionTime||0)+a.remain)):undefined,contactBuddy:a.contact?.buddy||a.contactAnchor||null,contactStage:a.contact?.phase||null,visits:{...a.visits},detailedNode:nodes[a.node].kind})),held:held&&{...held},arranging,clock,wheelAngle:clock*.5,carouselAngle:0};
  },diagnostics(){return{nodes:nodes.length,ground:groundNodes.length,food:foodSites.length,foodConnected:foodSites.filter(i=>component.has(i)).length,waterConnected:waterSites.filter(i=>component.has(i)).length,foodSite:world.foodSite,foodStations:foodStations.map(st=>({site:st.site,connected:st.positions.filter(i=>component.has(i)).length})),waterSite:world.waterSite,water:waterSites.length,foodReservations:[...foodReservations],drinkOwner:[...drinkReservations.entries()],waterOutlet:world.waterSite.outlet,waterStations:drinkStations.map(st=>({site:st.site,connected:st.positions.filter(i=>component.has(i)).length})),waterNodes:waterSites.map(i=>nodes[i].p.toArray()),wheelSites:wheelSites.length,wheelApproachDebug:wheelCenter?[.038,.045,.052,.060,.067].map(d=>{const p=ground(wheelCenter.x,wheelCenter.z+d*(world.wheelFront||1)),r=Math.max(.012,radius(placementScale)*.8),y=world.height(p.x,p.z);return{p:p.toArray(),safe:safeGround(p.x,p.z,r),wall:Math.abs(p.z)+r>.151,voids:[[0,0],[r,0],[-r,0],[0,r],[0,-r]].map(([x,z])=>u.voidField(p.x+x,world.height(p.x+x,p.z+z)-.005,p.z+z)),obstacles:obstacles.filter(b=>p.x+r>b[0]&&p.x-r<b[3]&&p.z+r>b[2]&&p.z-r<b[5]&&y+.003<b[4]&&y+.035>b[1]),food:world.foodStations.map(st=>Math.hypot(st.site.x-p.x,st.site.z-p.z)),water:world.waterStations.map(st=>Math.hypot(st.site.x-p.x,st.site.z-p.z))}}):[],access:access.length,deck:deck.length,agents:agents.length,owner,component:component.size,wheelClearance:world.wheelClearance,deckBranchHits:world.deckAccess?.hits??null,wheelBranchHits:world.wheelAccess?.hits??null,deckConnected:deck.filter(i=>component.has(i)).length,deckEndpoints:deck.length?[deck[0],deck.at(-1)].map(i=>({p:nodes[i].p.toArray(),edges:edges[i].length,near:Math.min(...groundNodes.map(j=>nodes[i].p.distanceTo(nodes[j].p)))})):[],nursery:nursery.length,nurseryPoints:nursery.map(i=>nodes[i].p.toArray()),careComponent:connectedFor(radius(placementScale)).size,careFloor:sleepSites.filter(i=>connectedFor(radius(placementScale)).has(i)).length,deckBaseAudit:deck.length?{base:nodes[deck[0]].p.toArray(),baseConnected:connectedFor(radius(placementScale)).has(deck[0]),neighbours:edges[deck[0]].map(([i])=>({p:nodes[i].p.toArray(),kind:nodes[i].kind,ok:connectedFor(radius(placementScale)).has(i)})),near:groundNodes.filter(i=>dist(nodes[i].p,nodes[deck[0]].p)<.064).slice(0,20).map(i=>({p:nodes[i].p.toArray(),kind:nodes[i].kind,ok:connectedFor(radius(placementScale)).has(i),safe:safeGround(nodes[i].p.x,nodes[i].p.z,radius(placementScale)*.8)}))}:null,agentDetails:agents.map(a=>({id:a.id,node:nodes[a.node].kind,goal:a.goal===undefined?null:nodes[a.goal].kind,route:a.route.length,blocked:a.blocked||0,behavior:a.behavior,remaining:a.remain,hunger:a.hunger,thirst:a.thirst,lastDrink:a.lastDrink??null,lastAte:a.lastAte??null,x:a.x,y:a.y,z:a.z}))}}
 }
}
