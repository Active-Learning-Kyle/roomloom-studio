import {waterTanks,setTankWater,supplyTanks,setTankSupply} from './hamster-supply.js'
import {mixedFeedModel} from './hamster-snacks.js'
import * as T from 'three'
import {smoothStep} from './hamster-hand-stage.js'
import {snackModel} from './hamster-snacks.js'
import {SUPPLIES} from './hamster-care.js'
const refs=new WeakMap(),V=(x,y,z)=>new T.Vector3(x,y,z),mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.72,...o})
export function applySupplyPose(root,id,p){let m=refs.get(root);if(!m){m=new Map();refs.set(root,m)}if(!m.has(id))m.set(id,root.getObjectByName('care-'+id));const o=m.get(id);if(!o)return;o.visible=!p.stored;o.position.x=p.x-SUPPLIES[id].x;o.position.z=p.z-SUPPLIES[id].z}
const kraft=mat('#cda36c'),inside=mat('#98734e'),cream=mat('#f8eed8'),sage=mat('#a2b69b'),water=mat('#b5dbdd',{transparent:true,opacity:.77,depthWrite:false,roughness:.16})
function mesh(g,geo,m,x=0,y=0,z=0,name=''){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.name=name;g.add(o);return o}
function bagShell(){
 // A continuous folded paper pouch with an actual hollow mouth. Outer and
 // inner rings, and a sealed base; no opaque fake opening.
 const rings=[[-.028,.014,.008],[-.024,.020,.011],[.005,.021,.012],[.027,.018,.009],[.027,.0165,.0075],[.005,.0185,.010],[-.022,.017,.008],[-.024,.001,.001]],pos=[],idx=[],n=32
 for(const [y,w,d] of rings)for(let i=0;i<n;i++){const a=i*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a);pos.push(Math.sign(c)*Math.abs(c)**.55*w,y,Math.sign(s)*Math.abs(s)**.55*d)}
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=b+n,d=a+n;idx.push(a,d,b,b,d,c)}
 idx.push(...Array.from({length:n-2},(_,i)=>[0,i+1,i+2]).flat(),...Array.from({length:n-2},(_,i)=>[(rings.length-1)*n,(rings.length-1)*n+i+2,(rings.length-1)*n+i+1]).flat())
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g
}
function makeBag(){const g=new T.Group();mesh(g,bagShell(),kraft,0,0,0,'hollow kraft mixed-food pouch');const label=mesh(g,new T.CircleGeometry(.013,32),cream,0,-.004,.0124,'printed circular label');for(const [x,y,r] of [[0,-.004,.0042],[-.004,.002,.0024],[0,.004,.0024],[.004,.002,.0024]])mesh(g,new T.CircleGeometry(r,14),sage,x,y,.0126,'paw-print label')
 const flap=new T.Group();flap.name='pouch-opening-flap';flap.position.set(0,.027,-.008);const crease=mesh(flap,new T.BoxGeometry(.035,.0012,.017),kraft,0,0,.0085);g.add(flap)
 for(let k=0;k<8;k++){const piece=snackModel(['seed','oat','cookie'][k%3]);piece.position.set((k%4-1.5)*.005,.019,Math.floor(k/4)*.005-.002);g.add(piece)}
 return {g,flap,mouth:V(0,.028,0)}
}
function makeJug(){const g=new T.Group(),p=[[0,-.027],[.017,-.027],[.022,-.020],[.023,.010],[.020,.023],[.018,.025],[.015,.025],[.016,.019],[.018,.012],[.017,-.019],[0,-.020]].map(a=>new T.Vector2(...a))
 mesh(g,new T.LatheGeometry(p,44),cream,0,0,0,'rounded ceramic jug with hollow interior');const h=mesh(g,new T.TorusGeometry(.017,.0032,10,32),cream,-.024,0,0,'rounded jug handle')
 const sp=mesh(g,new T.CylinderGeometry(.007,.010,.021,28,1,true),cream,.023,.018,0,'open formed pouring spout');sp.rotation.z=-1.0;return {g,mouth:V(.033,.024,0)}
}
export function refillingIds(root){return [...Object.keys(root.userData.careRefills||{}),...(root.userData.careRefillQueue||[]).map(q=>typeof q==='string'?q:q.id)]}
export function enqueueRefill(root,id,before,kind='refill'){if(refillingIds(root).includes(id))return false
 if(Object.keys(root.userData.careRefills||{}).length)(root.userData.careRefillQueue||(root.userData.careRefillQueue=[])).push({id,kind});else beginRefillEffect(root,id,before,kind)
 return true
}
export function beginRefillEffect(root,id,before,kind='refill',stationIndex=0){
 const effects=root.userData.careRefills||(root.userData.careRefills={});if(effects[id])return;const host=root.userData.detailedWorld?.[id+'Stations']?.[stationIndex]?.model||root.userData.detailedWorld?.[id]||root.getObjectByName('care-'+id);if(!host)return
 const group=new T.Group();group.name='care-refill-'+id;host.add(group);const food=id==='food',asset=food?makeBag():makeJug(),vessel=asset.g;vessel.name='care-pouring-vessel';group.add(vessel)
 const target=kind==='snack'?Math.min(100,before+10):100,count=food?(kind==='snack'?9:Math.max(14,Math.ceil((target-before)*.34))):12,grains=[]
 for(let i=0;i<count;i++){const o=food?mixedFeedModel(i):new T.Mesh(new T.SphereGeometry(.0018,10,8),water);group.add(o);o.name='refill-particle-'+i;o.visible=false;o.rotation.y=i*2.4;grains.push({mesh:o,i,start:null,landed:false})}
 let stream=null;const cap=host.getObjectByName('care-water-cap')
 if(!food){stream=mesh(group,new T.CylinderGeometry(.0017,.0013,1,12),water,0,0,0,'water stream from spout into bottle');stream.visible=false}
 group.traverse(o=>{o.layers.mask=host.layers.mask;o.raycast=()=>{}});effects[id]={group,time:0,before,target,kind,stationIndex,pitcher:vessel,mouth:asset.mouth,flap:asset.flap,grains,stream,cap,capY:cap?.position.y??0,capX:cap?.position.x??0,capZ:cap?.position.z??0,landed:0}
}
const clamp=t=>Math.max(0,Math.min(1,t)),E=t=>smoothStep(clamp(t))
function clearEffect(e){if(e.cap){e.cap.position.set(e.capX,e.capY,e.capZ)}e.group.removeFromParent();e.group.traverse(o=>{if(o.geometry)o.geometry.dispose();/* Shared skin/palette materials are retained. */})}
export function cancelRefillEffects(root){for(const e of Object.values(root.userData.careRefills||{}))clearEffect(e);root.userData.careRefills={};root.userData.careRefillQueue=[]}
export function tickRefillEffects(root,state,dt){
 const completed=[]
 for(const [id,e] of Object.entries(root.userData.careRefills||{})){
 const food=id==='food',world=root.userData.detailedWorld,count=world?.[id+'Stations']?.length||1,site=world?.[id+'Stations']?.[e.stationIndex]?.site||world?.[id+'Site']||SUPPLIES[id],station=site.modelX!==undefined?{...site,x:site.modelX,z:site.modelZ}:site,duration=food?3.6:3.8;e.time+=Math.max(0,Math.min(.1,dt||0));const t=e.time,v=e.pitcher
 const incoming=E(t/.45),tilt=E((t-.82)/.43),out=E((t-2.83)/.55),angle=-1.98*tilt*(1-out)
 if(food){
  v.visible=true;v.rotation.z=angle;const source=V(station.x-.035*(1-tilt),.146+.075*(1-incoming)+.07*out,station.z);v.position.copy(source.sub(e.mouth.clone().applyEuler(v.rotation)))
  e.flap.rotation.x=-Math.PI*.85*E((t-.40)/.40)
 }else{
  const open=E((t-.1)/.57),close=E((t-3.02)/.60),capPhase=open*(1-close)
  if(e.cap){e.cap.position.set(e.capX-.035*capPhase,e.capY+.04*capPhase,e.capZ)}
  const enter=E(t/.98),pour=E((t-1.0)/.45),leave=E((t-2.67)/.40);v.visible=t<3.15;v.rotation.z=-1.15*pour*(1-leave);const src=V(station.x-.050*(1-pour),.222+.045*(1-enter)+.045*leave,station.z);v.position.copy(src.sub(e.mouth.clone().applyEuler(v.rotation)))
 }
 const source=e.mouth.clone().applyEuler(v.rotation).add(v.position),end=V(station.x,food?.043:.154,station.z)
 if(food){
  for(const particle of e.grains){
   const start=.98+particle.i*(1.48/Math.max(1,e.grains.length-1)),elapsed=t-start,o=particle.mesh
   if(elapsed<0){o.visible=false;continue}
   if(!particle.start){particle.start=source.clone();const a=particle.i*2.39996,r=.023*Math.sqrt((particle.i+.5)/e.grains.length);particle.end=V(end.x+Math.cos(a)*r,.041+.005*(particle.i/e.grains.length),end.z+Math.sin(a)*r);particle.flight=Math.sqrt(Math.max(.013,particle.start.y-particle.end.y)*2/.95)}
   const u=clamp(elapsed/particle.flight);o.visible=u<1;o.position.copy(particle.start).lerp(particle.end,u);o.position.y=particle.start.y+(particle.end.y-particle.start.y)*u*u;o.rotation.x=particle.i*.7+u*4
   if(u>=1&&!particle.landed){particle.landed=true;e.landed++}
  }
  if(e.beforeTank===undefined)e.beforeTank=supplyTanks(state,'food',count)[e.stationIndex];const target=Math.min(100/count,e.kind==='snack'?e.beforeTank+10/count:100/count);setTankSupply(state,'food',count,e.stationIndex,e.beforeTank+(target-e.beforeTank)*e.landed/e.grains.length)
 }else{
  const pouring=t>1.27&&t<2.70;const d=end.clone().sub(source);e.stream.visible=pouring;e.stream.position.copy(source).lerp(end,.5);e.stream.scale.y=d.length();e.stream.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())
  for(const p of e.grains){const u=clamp((t-1.28-(p.i*.10))/.25);p.mesh.visible=pouring&&u>0&&u<1;p.mesh.position.copy(source).lerp(end,u)}
  if(e.beforeTank===undefined)e.beforeTank=waterTanks(state,count)[e.stationIndex];setTankWater(state,count,e.stationIndex,e.beforeTank+(100/count-e.beforeTank)*clamp((t-1.27)/1.43))
 }
 if(t>=duration||state.layout.stored?.includes(id)){
  const stored=state.layout.stored?.includes(id);if(!stored){if(food)setTankSupply(state,'food',count,e.stationIndex,Math.min(100/count,e.kind==='snack'?(e.beforeTank??0)+10/count:100/count));else setTankWater(state,count,e.stationIndex,100/count)}
  clearEffect(e);delete root.userData.careRefills[id];
  if(!stored&&e.stationIndex+1<count){beginRefillEffect(root,id,state[id],e.kind,e.stationIndex+1)}
  else if(!stored)completed.push(id)
 }
 }
 if(!Object.keys(root.userData.careRefills||{}).length&&root.userData.careRefillQueue?.length){const q=root.userData.careRefillQueue.shift(),id=typeof q==='string'?q:q.id;if(!state.layout.stored?.includes(id)&&state[id]<99.5)beginRefillEffect(root,id,state[id],q.kind||'refill')}
 return completed
}
