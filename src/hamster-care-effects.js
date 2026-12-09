import * as T from 'three'
import {virtualPalm} from './hamster-hand-stage.js'
import {SUPPLIES} from './hamster-care.js'
const refs=new WeakMap(),V=(x,y,z)=>new T.Vector3(x,y,z),mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.72,...o})
export function applySupplyPose(root,id,p){let m=refs.get(root);if(!m){m=new Map();refs.set(root,m)}if(!m.has(id))m.set(id,root.getObjectByName('care-'+id));const o=m.get(id);if(!o)return;o.visible=!p.stored;o.position.x=p.x-SUPPLIES[id].x;o.position.z=p.z-SUPPLIES[id].z}
const grainMats=['#aa8150','#d8b37a','#ded0a8','#8d9974','#795940'].map(c=>mat(c)),cream=mat('#f8eed8'),sage=mat('#a2b69b'),water=mat('#b5d5dd',{transparent:true,opacity:.73,depthWrite:false,roughness:.24})
const pelletGeo=new T.IcosahedronGeometry(.003,1),wormGeo=new T.CapsuleGeometry(.0014,.004,3,8),dropGeo=new T.SphereGeometry(.002,10,6)
function mesh(g,geo,m,x,y,z){const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o}
function makeBag(){const g=new T.Group(),s=new T.Shape();s.moveTo(-.018,-.026);s.lineTo(.018,-.026);s.lineTo(.020,.022);s.lineTo(-.020,.022);s.closePath();const bag=mesh(g,new T.ExtrudeGeometry(s,{depth:.016,bevelEnabled:true,bevelSize:.002,bevelThickness:.002,bevelSegments:2,curveSegments:5}),cream,0,0,-.008);mesh(g,new T.BoxGeometry(.036,.020,.0008),sage,0,-.004,.009);for(let i=0;i<3;i++)mesh(g,new T.SphereGeometry(.003,8,6),grainMats[i],(i-1)*.008,-.004,.010);const opening=mesh(g,new T.BoxGeometry(.033,.003,.013),grainMats[4],0,.024,0);opening.name='open package mouth';return g}
function makeJug(){const g=new T.Group();mesh(g,new T.LatheGeometry([[0,0],[.019,0],[.022,.005],[.022,.045],[.019,.05],[.017,.05],[.017,.006],[0,.006]].map(p=>new T.Vector2(...p)),40),sage,0,-.025,0);const h=mesh(g,new T.TorusGeometry(.016,.003,8,28),sage,-.023,.001,0);const sp=mesh(g,new T.CylinderGeometry(.008,.011,.021,24,1,true),sage,.024,.019,0);sp.rotation.z=-1.0;return g}
export function beginRefillEffect(root,id,before){
 const effects=root.userData.careRefills||(root.userData.careRefills={});if(effects[id])return;const host=root.getObjectByName('care-'+id);if(!host)return
 const group=new T.Group();group.name='care-refill-'+id;host.add(group);const food=id==='food',vessel=food?makeBag():makeJug();vessel.name='care-pouring-vessel';const hand=virtualPalm();hand.position.set(-.026,-.012,.014);hand.scale.multiplyScalar(.45);hand.rotation.set(-.3,Math.PI/2,-.2);vessel.add(hand);group.add(vessel);const count=food?Math.max(8,Math.ceil((100-before)*.34)):14,grains=[]
 for(let i=0;i<count;i++){const o=mesh(group,food?(i%5===0?wormGeo:pelletGeo):dropGeo,food?grainMats[i%5]:water,0,0,0);o.userData.i=i;o.visible=false;o.rotation.y=i*2.4;if(food)o.scale.set(1,.6,i%5===0?1:1.4);grains.push(o)}
 let stream=null;if(!food)stream=mesh(group,new T.CylinderGeometry(.0018,.0015,1,10),water,0,0,0);const cap=host.getObjectByName('care-water-cap');
 group.traverse(o=>{o.layers.mask=host.layers.mask;o.raycast=()=>{}});effects[id]={group,time:0,before,pitcher:vessel,grains,stream,cap,capY:cap?.position.y??0,capX:cap?.position.x??0}
}
const ease=t=>Math.max(0,Math.min(1,t))
export function tickRefillEffects(root,state,dt){for(const [id,e] of Object.entries(root.userData.careRefills||{})){
 const food=id==='food',station=SUPPLIES[id],duration=food?2.4:2.25;e.time+=Math.max(0,Math.min(.1,dt||0));const t=e.time,p=ease(t/.34),q=ease((t-.35)/.36),out=ease((t-(duration-.38))/.38),v=e.pitcher
 v.position.set(station.x-(food?.016:.027), (food?.151:.236)+.045*(1-p)+.045*out,station.z+.006);v.rotation.z=food?(-.45-2.0*q)*(1-out):(-.20-1.1*q)*(1-out)
 if(e.cap){e.cap.position.y=e.capY+.022*p*(1-out);e.cap.position.x=e.capX+.030*p*(1-out)}
 const local=food?V(0,.024,0):V(.033,.021,0);local.applyEuler(v.rotation).add(v.position);const end=V(station.x,food?.046:.158,station.z)
 // Every grain starts at the transformed package mouth and follows one
 // ballistic path. It ends inside the solid bowl, never under its bottom.
 for(const o of e.grains){const i=o.userData.i,u=(t-.55-i*.036)/.57;o.visible=u>=0&&u<1;if(o.visible){const a=i*2.399,r=food?.023*Math.sqrt((i+.5)/e.grains.length):.002;o.position.copy(local).lerp(V(end.x+Math.cos(a)*r,end.y,end.z+Math.sin(a)*r),u);o.position.y+=.012*Math.sin(Math.PI*u);o.rotation.x=i*.7+u*2}}
 if(e.stream){e.stream.visible=t>.57&&t<duration-.42;const d=end.clone().sub(local);e.stream.position.copy(local).lerp(end,.5);e.stream.scale.y=d.length();e.stream.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}
 if(!state.layout.stored?.includes(id)){const portion=ease((t-.70)/(duration-1.08));state[id]=Math.max(state[id],e.before+(100-e.before)*portion)}
 if(t>=duration||state.layout.stored?.includes(id)){if(e.cap){e.cap.position.y=e.capY;e.cap.position.x=e.capX;}e.group.removeFromParent();delete root.userData.careRefills[id]}
}}
