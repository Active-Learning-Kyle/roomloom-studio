import {supportOnBoards} from './hamster-detailed/support.js'
import { OVERVIEW_WALL_OPACITY } from './overview-walls.js'
import {mountContact} from './hamster-pair-contact.js'
import {appearanceOf,appearanceKey} from './hamster-appearance.js'
import {updateDetailedSleepShadow} from './hamster-detailed/sleep-ground-shadow.js'
import {tankWaterAvailable,consumeTankWater,tankSupplyAvailable,consumeTankSupply} from './hamster-supply.js'
import {createDetailedMotion} from './hamster-detailed/motion.js'
import {mountDetailedTheme,syncDetailedCare,dropPreview} from './hamster-detailed/integration.js'
import {customLayout,hasFeature} from './hamster-catalog.js'
import {syncCatalogVisuals,deformBedding,ensureDropDoor,FOOD_PIECE_COUNT} from './hamster-catalog-models.js'
import * as T from 'three'
import {BED_MEASURED,closetWallX,bedWallX,bedWallZ,measuredDetailBeams,DETAIL_BEAMS,SCREEN_METRICS,SCREEN_ID,CAGE_ID,RACK_SIZE,CAGE_SIZE,VANITY_SIZE,BOX_SIZE,VANITY_PARTS,VANITY_MIRROR_SIZE,BED_OVERHEAD_SIZE} from './home-detail-layout.js'
import {createSocialHabitat} from './hamster-social-motion.js'
import {HABITAT_STATIONS} from './hamster-motion.js'
import {createCareStore,previewCatalog,emptyHabitatLayout,giveHeldSnack,defaultCare,addResident,adoptResident,moveSupply,previewSupply,replaceSupplyLayout,supplyPosition,copyLayout,fillSupply,consumeSupply,requestSnack,cancelSnack,completeSnack,CARE_KEY,DEFAULT_LAYOUT,lifeStage,SPEEDS} from './hamster-care.js'
import {virtualTubeModel} from './hamster-tube-model.js'
import {speedMultiplier,supplyAccessible} from './hamster-clock.js'
import {sendToNewHome,selectHabitatTheme,fixedTheme} from './hamster-care.js'
import {beginPairing,advancePairing,inviteCouple,cancelPairing} from './hamster-life.js'
import {reducedMotion} from './cozy-motion.js'
import {beddingAndTerraces} from './hamster-habitat-scenery.js'
import {parkEnclosure,carnivalPark,carnivalWheel,carnivalCareDecor} from './hamster-park-model.js'
import {habitatHeight} from './hamster-habitat-terrain.js'
import {beginRefillEffect,tickRefillEffects,applySupplyPose,enqueueRefill,refillingIds} from './hamster-care-effects.js'
import {hamsterSculpt,animateHamsterSculpt,setHamsterFarewellFace,poseHamsterFarewell} from './hamster-sculpt.js'
import {DETAIL_KITCHEN_HINGES,SINK_DOOR_KEYS,SINK_BAY,sinkLeafBounds,KITCHEN_WINDOW,kitchenWindowZ} from './detail-kitchen-hinges.js'
import {roomDoor,rotateXZ} from './room-doors.js'
const V=(...a)=>new T.Vector3(...a)
const mat=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.7,...extra})
const white=()=>mat('#e9e6df'),wood=()=>mat('#bd9b75'),metal=()=>mat('#aeb2b3',{metalness:.66,roughness:.28})
const clear=opacity=>mat('#e5e9e9',{transparent:true,opacity,roughness:.16,metalness:.02,depthWrite:false,side:T.DoubleSide})
function group(name){const g=new T.Group();g.name=name;return g}
function mesh(parent,geometry,material,pos,name){const o=new T.Mesh(geometry,material);o.position.set(...pos);if(name)o.name=name;parent.add(o);return o}
function block(g,m,x,y,z,w,h,d,name){return mesh(g,new T.BoxGeometry(w,h,d),m,[x,y,z],name)}
function sphere(g,m,x,y,z,rx,ry,rz,name){const o=mesh(g,new T.SphereGeometry(1,20,14),m,[x,y,z],name);o.scale.set(rx,ry,rz);return o}
function cylinder(g,m,a,b,r,r2=r,segs=24,name){const A=V(...a),B=V(...b),d=B.clone().sub(A),o=mesh(g,new T.CylinderGeometry(r2,r,d.length(),segs),m,A.clone().add(B).multiplyScalar(.5).toArray(),name);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
function ring(g,m,pos,r,tube,axis='z',name){const o=mesh(g,new T.TorusGeometry(r,tube,8,32),m,pos,name);if(axis==='x')o.rotation.y=Math.PI/2;else if(axis==='y')o.rotation.x=Math.PI/2;return o}
const randomSeed=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}

export function vanityModel(){
 const g=group('bed-desk'),m=white()
 for(const {name,p:[x,z,y,w,d,h]} of VANITY_PARTS)block(g,m,x,y,z,w,h,d,name)
 // Unobtrusive feet and a small shallow under-top tray, rather than a
 // whole-length low shelf or a solid pedestal at the open aisle end.
 for(const z of [-.180,.180])block(g,mat('#a5a49c'),.312,.004,z,.028,.008,.034,'foot')
 return g
}
export function makeupBoxModel(){
 const g=group('bed-makeup-box'),[w,d,h]=BOX_SIZE,m=mat('#e8decb'),ac=clear(.30),drawer=mat('#d4c6af')
 block(g,m,0,.009,0,w,.018,d,'cream box base')
 block(g,m,0,h-.008,0,w,.016,d,'top supporting lamp')
 for(const s of [-1,1])block(g,m,0,h/2,s*(d/2-.007),w,.114,.014,'box sides')
 block(g,m,-w/2+.007,h/2,0,.014,.114,d-.028,'back')
 // Two small drawer fronts face the short open end (+X) toward the aisle.
 for(let k=0;k<2;k++){
  const y=.043+k*.057
  block(g,drawer,-.006,y,0,w-.032,.050,d-.035,'shallow drawer')
  block(g,k?ac:m,w/2-.010,y,0,.018,.050,d-.026,'drawer face')
  block(g,mat('#b9a58d'),w/2-.001,y,0,.002,.008,.046,'small pull')
 }
 return g
}
export function vanityMirrorModel(){
 const g=group('bed-vanity-mirror'),[w,d,h]=VANITY_MIRROR_SIZE,frame=mat('#e8e3d9'),reflect=mat('#494d4c',{roughness:.24,metalness:.48})
 // The photo shows a landscape-shaped personal mirror in an ivory frame,
 // facing the user along the table, not an upright desktop monitor.
 block(g,frame,0,.008,0,w,.016,d*.72,'small mirror stand')
 block(g,frame,-.012,.039,0,.018,.062,.034,'stand stem')
 block(g,frame,.002,.101,0,.025,.128,d,'horizontal mirror frame')
 block(g,reflect,.016,.101,0,.003,.108,d-.020,'reflective mirror')
 return g
}
export function cosmeticsModel(){
 const g=group('bed-cosmetics'),base=mat('#ebdfd0')
 block(g,base,0,.009,0,.21,.018,.19,'low tray')
 for(const [x,z,r,h,c] of [[-.067,-.041,.024,.119,'#c5a17d'],[-.015,-.049,.019,.138,'#f2e6d5'],[.044,-.037,.022,.105,'#aebcaa'],[.071,.045,.016,.066,'#c2b0be'],[-.05,.039,.015,.071,'#8a9eaf']]){
  cylinder(g,mat(c),[x,.018,z],[x,h,z],r,r*.96,20)
  cylinder(g,mat('#e9e6dd'),[x,h,z],[x,h+.019,z],r*.65,r*.65,20)
 }
 cylinder(g,mat('#dfc9b6'),[.004,.018,.046],[.004,.074,.046],.027,.027,20)
 for(let k=0;k<4;k++){const x=(k-1.5)*.011,z=.045+.006*(k%2);cylinder(g,mat('#ad8d72'),[x,.055,z],[x,.142+k*.007,z],.003);sphere(g,mat('#574a3d'),x,.15+k*.006,z,.007,.016,.007)}
 return g
}
export function photoFrameModel(w,h,d,variant=0){
 const g=group('generic decorative print'),rail=wood(),paper=mat('#f4f0e5'),edge=.009
 block(g,rail,0,h/2,0,w,h,.014)
 block(g,paper,0,h/2,.008,w-edge*2,h-edge*2,.002)
 const palette=variant?['#d6b6a3','#808f86']:['#c8d2c0','#b8a088']
 block(g,mat(palette[0]),0,h*.54,.010,w-edge*3,h*.63,.001)
 sphere(g,mat('#f4e2b2'),w*.19,h*.68,.012,w*.11,w*.11,.001)
 const sh=new T.Shape();sh.moveTo(-w*.36,-h*.16);sh.lineTo(-w*.09,h*.09);sh.lineTo(w*.12,-h*.04);sh.lineTo(w*.26,h*.08);sh.lineTo(w*.36,-h*.16);sh.closePath()
 mesh(g,new T.ShapeGeometry(sh),mat(palette[1],{side:T.DoubleSide}),[0,h*.42,.013])
 const leg=block(g,rail,0,h*.22,-d*.22,w*.42,h*.48,.008);leg.rotation.x=.21
 return g
}
export function rackModel(){
 const g=group('living-rack'),[w,d,h]=RACK_SIZE,m=white(),blue=mat('#8bb2c4'),lid=mat('#e2e4de')
 for(const x of [-w/2+.011,w/2-.011])for(const z of [-d/2+.011,d/2-.011])block(g,m,x,h/2,z,.017,h,.017,'white steel upright')
 for(const y of [.129,.563,.824,h]){
  block(g,m,0,y-.009,0,w,.018,d,'shelf')
  for(const z of [-d*.44,d*.44])block(g,m,0,y-.021,z,w-.02,.014,.014)
 }
 for(const y of [.563,.824])for(const s of [-1,1]){
  const x=s*.143,hi=y===.563?.22:.175
  block(g,y===.563?blue:mat('#d9c6ac'),x,y+hi/2,-.008,.267,hi-.012,.33,'storage box')
  block(g,lid,x,y+hi-.006,-.008,.276,.016,.344,'box lid')
  block(g,mat('#dce4e7'),x,y+hi*.72,.160,.074,.018,.005,'front handle')
 }
 return g
}
function wheelModel(g){
 const purple=mat('#b7a3d7',{roughness:.40}),base=mat('#d9d7db')
 // Vertical running wheel, open toward the glass front; solid running tread.
 const {x,z}=HABITAT_STATIONS.wheel,y=.127,r=.080
 block(g,base,x,.043,z,.108,.016,.067,'wheel stand')
 block(g,base,x,.089,z-.023,.016,.092,.015)
 cylinder(g,base,[x,y,z-.042],[x,y,z+.003],.012)
 const w=group('lavender-wheel');w.position.set(x,y,z);g.add(w)
 const drum=mesh(w,new T.CylinderGeometry(r,r,.055,48,1,true),purple,[0,0,0]);drum.rotation.x=Math.PI/2;drum.material.side=T.DoubleSide
 const back=mesh(w,new T.CylinderGeometry(r-.003,r-.003,.006,48),mat('#c2b2dc',{roughness:.50}),[0,0,-.030]);back.rotation.x=Math.PI/2
 ring(w,purple,[0,0,.028],r-.003,.004,'z')
 for(let k=0;k<10;k++){const a=k*Math.PI/5,rr=r-.003;cylinder(w,mat('#afa0cc'),[rr*Math.cos(a),rr*Math.sin(a),-.025],[rr*Math.cos(a),rr*Math.sin(a),.026],.0016,.0016,8)}
 sphere(w,base,0,0,-.025,.012,.012,.007)
}
export function hamsterCageModel(){
 const g=group(CAGE_ID),[w,d,h]=CAGE_SIZE,m=white(),frame=mat('#d3d6d2'),glass=clear(.15),tube=clear(.24),bedding=mat('#d8b98d')
 g.add(parkEnclosure());ensureDropDoor(g)
 block(g,bedding,0,.027,0,.526,.016,.310,'bedding surface')
 beddingAndTerraces(g)
 const rand=randomSeed(706),dummy=new T.Object3D(),shavings=new T.InstancedMesh(new T.BoxGeometry(.0065,.0018,.0035),mat('#ffffff'),2200)
 shavings.name='wood-shavings';const palettes=[['#ead5ad','#e8d0aa','#f4e2c0','#e9c99b'],['#cdb6db','#e1c4df','#bda8d4','#ead7e9'],['#e5d3b5','#d7bd96','#eee0c7','#e5c7a5']].map(p=>p.map(c=>new T.Color(c)))
 for(let k=0;k<shavings.count;k++){let x,z;do{x=(rand()-.5)*.516;z=(rand()-.5)*.305}while(habitatHeight(x,z)>.0368||(Math.hypot(x*.76,z-.043)<.092)||(Math.abs(z+.011)<.012&&Math.abs(x)<.176));dummy.position.set(x,.0355+rand()*.0013,z);dummy.rotation.set(0,rand()*Math.PI,rand()*.3);dummy.scale.set(.48+rand()*.9,.45+rand()*.6,.65+rand()*.6);dummy.updateMatrix();shavings.setMatrixAt(k,dummy.matrix);const palette=x>.10&&z<-.03?palettes[1]:x<-.08?palettes[2]:palettes[0];shavings.setColorAt(k,palette[k%4])}g.add(shavings)
 // Approved carnival miniature. Keep the original measured enclosure,
 // terrain, real tube route and accessory positions. The authored park
 // architecture has its own curved meshes and small details.
 g.add(carnivalPark())
 g.add(virtualTubeModel())
 carnivalWheel(g)
 // Bowl with actual hollow rim and food, wooden hide, and drinking bottle.
 const bowl=mat('#eee4d0'),food=HABITAT_STATIONS.food,water=HABITAT_STATIONS.bottle,tip=HABITAT_STATIONS.drink
 const foodGroup=group('care-food'),waterGroup=group('care-water'),toyGroup=group('care-toy');g.add(foodGroup,waterGroup,toyGroup)
 cylinder(foodGroup,bowl,[food.x,.038,food.z],[food.x,.048,food.z],.033,.034)
 ring(foodGroup,bowl,[food.x,.052,food.z],.032,.004,'y')
 const foods=mat('#926b40');for(let k=0;k<14;k++){const pellet=sphere(foodGroup,foods,food.x+(rand()-.5)*.045,.051,food.z+(rand()-.5)*.045,.0035,.0024,.0035);pellet.name='care-pellet-'+k}
 cylinder(waterGroup,clear(.4),[water.x,.060,water.z],[water.x,.153,water.z],.015,.015,20,'water bottle')
 const waterFill=cylinder(waterGroup,mat('#b9d8d2',{transparent:true,opacity:.66}),[water.x,.065,water.z],[water.x,.146,water.z],.012,.012,20,'care-water-fill');waterFill.userData.fillBase=.065;waterFill.userData.fillHeight=.081
 cylinder(waterGroup,mat('#9bbd94'),[water.x,.153,water.z],[water.x,.165,water.z],.015,.018)
 cylinder(waterGroup,metal(),[water.x,.060,water.z],[tip.x,.044,tip.z],.003)
 const xx=DEFAULT_LAYOUT.toy,wood=mat('#d0aa7a')
 cylinder(toyGroup,wood,[xx-.009,.047,-.116],[xx+.009,.047,-.116],.011,.011,16,'small wooden chew')
 for(const x of [xx-.009,xx+.009])ring(toyGroup,mat('#b68f61'),[x,.047,-.116],.009,.0016,'x')
 carnivalCareDecor(foodGroup,waterGroup,toyGroup,HABITAT_STATIONS,DEFAULT_LAYOUT)
 for(const state of createSocialHabitat(601).advance(0).agents){const pet=hamsterSculpt(state.color,state.id,state.scale,{breed:state.breed,fur:state.fur});animateHamsterSculpt(pet,state,0);g.add(pet)}
 return g
}
let liveCare,lifeActivity={},carePersistenceSuspended=false
const accessoryCache=new WeakMap()
function accessoryRefs(root){let refs=accessoryCache.get(root);if(!refs){refs={pellets:Array.from({length:FOOD_PIECE_COUNT},(_,i)=>root.getObjectByName('care-pellet-'+i)),water:root.getObjectByName('care-water-fill'),ride:root.getObjectByName('park-carousel-rotor'),wheel:root.getObjectByName('custom habitat catalogue')?.visible?root.getObjectByName('catalog-wheel-rotor'):root.getObjectByName('lavender-wheel')};accessoryCache.set(root,refs)}return refs}
function careStore(){
 if(!liveCare){let storage;try{storage=typeof window!=='undefined'?window.localStorage:null}catch{}liveCare=createCareStore(storage)}
 return liveCare
}
function managedMotion(root,store){
 if(!root.userData.hamsterMotion?.advance||!root.userData.managedCare){
  const seed=Number.isInteger(root.userData.hamsterSeed)?root.userData.hamsterSeed:Math.floor(Math.random()*4294967296)
  const construct=root.userData.detailedWorld?(seed,opts)=>createDetailedMotion(root.userData.detailedWorld,opts):createSocialHabitat;
  root.userData.hamsterMotion=construct(seed,{managed:true,physicalSupply:true,residents:store.state.residents,layout:store.state.layout,transferFood:(count,station)=>{const amount=count*.65;if(!root.userData.careActive||store.state.food<amount||refillingIds(root).includes('food'))return false;const bowls=root.userData.detailedWorld?.foodStations?.length||1;if(station!=null&&bowls>1){if(!consumeTankSupply(store.state,'food',bowls,station,amount))return false}else store.state.food=Math.max(0,store.state.food-amount);store.changed(false);return true},consume:(id,n,snack=false,residentId,stationIndex=undefined)=>{if(!snack){const state=store.state;if(!supplyAccessible(state,id)||state[id]<=.00001||refillingIds(root).includes(id))return false;const count=root.userData.detailedWorld?.[id+'Stations']?.length||1;if(stationIndex!=null){if(!tankSupplyAvailable(state,id,count,stationIndex))return false;if(n<=0)return true;if(!root.userData.careActive)return false;if(!consumeTankSupply(state,id,count,stationIndex,n))return false;store.changed(false);return true}if(n<=0)return true;if(!root.userData.careActive)return false;state[id]=Math.max(0,state[id]-Math.min(state[id],n));store.changed(false);return true;}if(!root.userData.careActive)return false;const result=completeSnack(store.state,residentId);store.changed();return result.ok}})
  root.userData.managedCare=true
 }
 return root.userData.hamsterMotion
}
function applyCareAccessories(root,state){
 if(root.userData.detailedWorld){syncDetailedCare(root.userData.detailedWorld,state);return}
 syncCatalogVisuals(root,root.userData.catalogPreview||state.layout);if(root.userData.catalogGraphChanged){accessoryCache.delete(root);delete root.userData.catalogGraphChanged;root.traverse(o=>o.layers.mask|=root.layers.mask)}
 for(const id of ['food','water','toy']){applySupplyPose(root,id,supplyPosition(state.layout,id))}
 const amount=id=>state[id]
 const refs=accessoryRefs(root),pelletCount=Math.ceil(amount('food')/100*FOOD_PIECE_COUNT);for(let k=0;k<FOOD_PIECE_COUNT;k++){const o=refs.pellets[k];if(o)o.visible=k<pelletCount}
 const w=refs.water;if(w){const f=Math.max(.001,amount('water')/100);w.visible=amount('water')>0;w.scale.y=f;w.position.y=.065+(w.userData.fillHeight??.11)*.5*f;const m=root.getObjectByName('care-water-meniscus');if(m){m.visible=w.visible;m.position.y=.065+(w.userData.fillHeight??.081)*f}}
}
export function habitatCareSnapshot(){const s=careStore();return {state:s.state,saved:s.saved,activity:lifeActivity}}
export function flushHabitatCare(){return carePersistenceSuspended||careStore().save()}
// A successful complete restore immediately reloads; old pagehide must not overwrite imported care.
export function suspendHabitatPersistence(){carePersistenceSuspended=true}
export function habitatCareCommand(root,action,value){
 if(!root)return {ok:false,reason:'space'}
 const store=careStore(),s=store.state,m=managedMotion(root,store);let result
 if(action==='birth'){if(!hasFeature(s.layout,'house'))return {ok:false,reason:'shelter'};if(m.held)return {ok:false,reason:'holding'};result=beginPairing(s,Math.random,value??null);if(result.ok)m.setPairing(s.pairing)}
 else if(action==='cancel-pair'){result=cancelPairing(s);m.setPairing(s.pairing)}
 else if(action==='guide-seen'){s.guideSeen=true;s.layoutRepaired=false;result={ok:true}}
 else if(action==='ack-layout-repair'){s.layoutRepaired=false;result={ok:true}}
 else if(action==='pause-clock'){s.paused=!!value;result={ok:true}}
 else if(action==='adopt'){if(m.held||root.userData.arrangingPets)return {ok:false,reason:'holding'};result=inviteCouple(s,value,Math.random,pets=>m.insertResidents(pets));if(result.ok)root.userData.newlyInvited=new Set(result.residents.map(p=>p.id))}
 else if(action==='send-home'){
  if(m.held||root.userData.arrangingPets||refillingIds(root).length)return {ok:false,reason:'send-busy'}
  result=sendToNewHome(s,value,id=>m.canDepart(id));if(result.ok){root.userData.newlyRehomed=new Set(result.residents.map(p=>p.id));m.syncResidents(s.residents);m.setPairing(s.pairing)}
 }
 else if(action==='theme'){
  if(m.held||!root.userData.arrangingPets||refillingIds(root).length)return {ok:false,reason:'holding'}
  const previous=Object.fromEntries(['layout','legacyLayout','customLayoutBackup','themeSchema'].map(k=>[k,s[k]]));
  result=selectHabitatTheme(s,value);if(result.ok){try{root.userData.catalogPreview=null;if(root.userData.detailedAssets)mountDetailedTheme(root,s.layout.theme,root.userData.detailedAssets,s);else delete root.userData.hamsterMotion;const motion=managedMotion(root,store);motion.beginArrange()}catch(e){for(const [k,v] of Object.entries(previous)){if(v===undefined)delete s[k];else s[k]=v}console.warn('Theme switch did not commit',e);return {ok:false,reason:'space'}}}
 }
 else if(action==='auto-pair'){s.autoPair=!!value;result={ok:true}}
 else if(action==='pet'){result={ok:m.interact(value),reason:'gentle-wait'};if(result.ok){const pet=s.residents.find(p=>p.id===value);if(pet&&s.day-(pet.lastAffectionDay??-1)>=.25){pet.happiness=Math.min(100,(pet.happiness??82)+2);pet.lastAffectionDay=s.day}}}
 else if(action==='affection'){const pet=s.residents.find(p=>p.id===value);if(!pet||m.held?.id!==value)return {ok:false,reason:'holding'};if(s.day-(pet.lastAffectionDay??-1)>=.25){pet.happiness=Math.min(100,(pet.happiness??82)+3);pet.lastAffectionDay=s.day}result={ok:true}}
 else if(action==='park')result={ok:m.requestPark(value.id,value.station),reason:'space'}
 else if(action==='hold'){result={ok:m.requestHold(value),reason:'space'}}
 else if(action==='release')result={ok:m.releaseHold(),reason:'holding'}
 else if(action==='arrange-start'){result={ok:m.beginArrange(),reason:'holding'};if(result.ok)root.userData.arrangingPets=true}
 else if(action==='arrange-end'){dropPreview(root);m.endArrange();root.userData.catalogPreview=null;root.userData.arrangingPets=false;result={ok:true}}
 else if(action==='switch-layout'){
  if(m.held||!root.userData.arrangingPets||refillingIds(root).length||fixedTheme(s.layout.theme))return {ok:false,reason:'holding'}
  const cageStyle=s.layout.cageStyle||0;if(customLayout(s.layout)){if(!s.legacyLayout)return {ok:false,reason:'blocked'};s.customLayoutBackup=copyLayout(s.layout);s.layout=copyLayout(s.legacyLayout)}
  else{s.legacyLayout=copyLayout(s.layout);s.layout=s.customLayoutBackup?copyLayout(s.customLayoutBackup):emptyHabitatLayout()}
  if(cageStyle)s.layout.cageStyle=cageStyle;else delete s.layout.cageStyle;root.userData.catalogPreview=null;delete root.userData.hamsterMotion;const motion=managedMotion(root,store);motion.beginArrange();result={ok:true}
 }
 else if(action==='catalog-preview'){result=previewCatalog(s.layout,value.id,value.style,value.x,value.z,value.remove,value.turn);if(result.ok&&!m.canLayout(result.layout))result={...result,ok:false,reason:'occupied'};return result}
 else if(action==='catalog-draft'){root.userData.catalogPreview=value||null;applyCareAccessories(root,s);return {ok:true}}
 else if(action==='hand-snack'){const id=typeof value==='string'?value:value?.id;if(!m.held||m.held.id!==id||m.held.status!=='ready')return {ok:false,reason:'holding'};result=giveHeldSnack(s,id,value?.style)}
 else if(action==='fill'||action==='fill-snack'){const before=s[value];if(refillingIds(root).includes(value)||before>=99.5)return {ok:false,reason:'filled'};result={ok:['food','water'].includes(value)&&!s.layout.stored?.includes(value),reason:'stored'};if(result.ok)enqueueRefill(root,value,before,action==='fill-snack'?'snack':'refill')}
 else if(action==='feed')return {ok:false,reason:'blocked'} // Only the shared bowl in the habitat; individual treats are held-only.
 else if(action==='cancel-feed'){result=cancelSnack(s);if(result.ok)m.clearSnackExcept(null)}
 else if(action==='preview'){
  result=previewSupply(s.layout,value.id,value.x,value.z,value.stored)
  if(result.ok&&!m.canLayout(result.layout))result={...result,ok:false,reason:'occupied'}
  return result
 }else if(action==='layout-replace'){
  const old=s.layout;result=replaceSupplyLayout(s,value)
  if(result.ok&&!m.applyLayout(s.layout)){s.layout=old;result={ok:false,reason:'occupied'}}
  if(result.ok)root.userData.catalogPreview=null
 }else if(action==='move'){
  const old=s.layout;result=moveSupply(s,value.id,value.x,value.z,value.stored)
  if(result.ok&&!m.applyLayout(s.layout)){s.layout=old;result={ok:false,reason:'occupied'}}
 }else if(action==='speed'&&Object.hasOwn(SPEEDS,value)){s.speed=value;result={ok:true}}
 else result={ok:false,reason:'blocked'}
 if(result.ok){if(s.layout.stored?.includes('food')&&s.pendingSnack){cancelSnack(s);m.clearSnackExcept(null)}store.changed();if(action==='hand-snack'||action==='affection')applyCareAccessories(root,s);else updateHamster(root,0,false)}
 return result
}
// A soft, non-graphic farewell. The translucent miniature rises and the
// original body gently fades; departed residents never block navigation.
function fadePet(pet,ghost=false){
 pet.traverse(o=>{if(!o.isMesh)return;const old=o.material
  const clone=m=>{const n=m.clone();n.onBeforeCompile=m.onBeforeCompile;n.customProgramCacheKey=m.customProgramCacheKey;return n};o.material=Array.isArray(old)?old.map(clone):clone(old)
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   m.transparent=true;m.depthWrite=false;if(ghost){m.vertexColors=false;m.color?.set('#fff5d8');m.emissive?.set('#f1dcb0');m.emissiveIntensity=.24}
  }o.userData.departureMaterial=true
 })
}
function opacityPet(pet,amount){pet.traverse(o=>{if(o.userData.departureMaterial)for(const m of Array.isArray(o.material)?o.material:[o.material])m.opacity=amount})}
function finishPet(root,pet){root.remove(pet);pet.traverse(o=>{if(o.userData.departureMaterial){for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose()}else if(o.isMesh){if(!o.userData.shared&&!o.userData.sharedGeometry)o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])if(m?.userData?.ownedProfile||(!o.userData.shared&&!o.userData.sharedGeometry))m?.dispose()}})}
export function beginFarewell(root,pet){
 const ghost=pet.clone(true);ghost.name='spirit-'+pet.name;delete ghost.userData.coat;delete ghost.userData.newborn;ghost.userData.farewell=true;fadePet(ghost,true)
 delete pet.userData.coat;pet.userData.farewell=true
 const forward=new T.Vector3(0,0,1).applyQuaternion(pet.quaternion),heading=Math.atan2(forward.x,forward.z),from=pet.position.clone(),scale=pet.scale.x
 poseHamsterFarewell(pet,{heading,roll:0,floorY:from.y,scale})
 ghost.traverse(o=>{if(o.name==='sleep-nose-bubble'||o.name==='sleep-nose-pop')o.visible=false})
 fadePet(pet);root.add(ghost)
 const list=root.userData.farewells||(root.userData.farewells=[])
 list.push({pet,ghost,from,scale,heading,time:0,roll:0})
}
function beginRehoming(root,pet){
 // A gentle coloured fade marks voluntary adoption, never an X-eyed death
 // pose or ghost. The save/list update commits once before this presentation.
 delete pet.userData.coat;pet.userData.rehomed=true;fadePet(pet);
 (root.userData.rehomings||(root.userData.rehomings=[])).push({pet,time:0})
}
function tickRehomings(root,dt){const list=root.userData.rehomings||[];for(let i=list.length-1;i>=0;i--){const a=list[i];a.time+=Math.max(0,dt);const q=Math.min(1,a.time/(reducedMotion()?.4:1.05));opacityPet(a.pet,1-q*q*(3-2*q));if(q===1){finishPet(root,a.pet);list.splice(i,1)}}}
export function tickFarewells(root,dt){
 const list=root.userData.farewells||[],duration=reducedMotion()?1.9:4.35,hold=reducedMotion()?.42:1.1
 for(let k=list.length-1;k>=0;k--){const f=list[k];f.time+=Math.max(0,dt);const q=Math.min(1,Math.max(0,(f.time-hold)/(duration-hold))),u=q*q*(3-2*q)
  const r=reducedMotion()?1:Math.min(1,f.time/.44);f.roll=Math.PI*r*r*(3-2*r);poseHamsterFarewell(f.pet,{heading:f.heading,roll:f.roll,floorY:f.from.y,scale:f.scale*(1-.12*u)});opacityPet(f.pet,1-u)
  f.ghost.visible=f.time>=hold;opacityPet(f.ghost,.72*Math.sin(Math.PI*Math.min(.97,.15+.82*q)));f.ghost.position.copy(f.from);if(!reducedMotion())f.ghost.position.y+=.14*u;f.ghost.scale.setScalar(f.scale*(.88-.20*u))
  if(q===1){finishPet(root,f.pet);finishPet(root,f.ghost);list.splice(k,1)}
 }
}
// A short shared animation only after both residents have met. The care
// clock, eligibility and litter rules remain authoritative across reloads.
function stepResidentSkin(pet,agent,dt){
  animateHamsterSculpt(pet,agent.dig?{...agent,y:agent.y-.001*agent.dig,behavior:'sandpit'}:agent,dt);if(agent.mountPitch){pet.rotateX(agent.mountPitch);pet.position.y+=agent.mountHeight}
}
function pairPerformance(root,state,pair,ready,dt){
 const a=state.agents.find(v=>v.id===pair?.father),b=state.agents.find(v=>v.id===pair?.mother)
 if(!pair||pair.phase!=='courtship'||!a||!b){delete root.userData.pairShow;return ready}
 const sig=a.id+'/'+b.id
 if(root.userData.pairShow?.sig!==sig)root.userData.pairShow={sig,t:0,contact:0}
 const show=root.userData.pairShow
 if(!ready||a.walking||b.walking)return false
 const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz)

 const m=root.userData.hamsterMotion
 if(d<.001||Math.abs(a.y-b.y)>.012)return false
 if(!show.t){
  // Only perform on a clear, level section, never move through a third resident.
  for(let i=1;i<9;i++){
   const t=i/9,x=a.x+t*dx,z=a.z+t*dz
   if(state.agents.some(p=>p!==a&&p!==b&&Math.hypot(x-p.x,z-p.z)<.037*(p.scale+a.scale)))return false
  }
  if(m.pairLane&&!m.pairLane(a,b))return false
 }
 const t=show.t=Math.min(5.2,show.t+Math.min(.09,Math.max(0,dt)))
 const ease=(lo,hi)=>{let k=T.MathUtils.clamp((t-lo)/(hi-lo),0,1);return k*k*(3-2*k)}
 const turn=ease(0,.86)*(1-ease(4.38,5.2)),walk=ease(.42,1.10)*(1-ease(4.35,5.03))
 // Allow the last step and the distant avatar update interval to finish before lifting.
 const lift=ease(1.22,1.90)*(1-ease(3.76,4.37))
 const near=ease(1.50,2.13)*(1-ease(3.54,4.08))
 const mix=(u,v,k)=>u+Math.atan2(Math.sin(v-u),Math.cos(v-u))*k
 b.heading=mix(b.heading,yaw,turn);a.heading=mix(a.heading,yaw,turn);b.terrain=a.terrain=null
 // Finish settling into contact before starting the shared motion.
 // Use one displacement for both residents, never animated limb lengths.
 const locked=near===1&&lift===1
 const pulse=locked?Math.sin(Math.PI*3*T.MathUtils.clamp((t-2.24)/1.18,0,1))**2:0
 const pose=mountContact(a,b,lift,pulse)
 if(!pose.ready){show.t=0;return false}
 const bias=ease(1.90,2.08)*(1-ease(3.56,3.76))
 const gap=T.MathUtils.lerp(T.MathUtils.lerp(d,pose.wait,walk),pose.gap,near)
 const vx=dx/d,vz=dz/d
 a.x+=vx*(d-gap);a.z+=vz*(d-gap);a.y+=(b.y-a.y)*walk
 a.bob=b.bob=0
 if(lift>0)a.pairPose=lift
 if(bias>0&&pose.pitch){
  a.mountPitch=pose.pitch*bias;a.mountHeight=pose.height*bias
 }
 if(locked){
  a.x+=vx*pose.shift;a.z+=vz*pose.shift
  b.x+=vx*pose.shift;b.z+=vz*pose.shift
 }
 a.walking=walk>.01&&walk<.8;b.walking=turn>.02&&turn<.98
 a.stride=walk*12;b.stride=turn*6
 return t>=5.2
}
let pairHeartTexture
function pairHeart(root,agents,pair){
 let sprite=root.children.find(o=>o.name==='care-courtship-heart')
 const a=pair&&agents.find(p=>p.id===pair.father),b=pair&&agents.find(p=>p.id===pair.mother)
 const visible=pair?.phase==='courtship'&&a&&b&&a.behavior==='courtship'&&b.behavior==='courtship'&&Math.hypot(a.x-b.x,a.z-b.z)<.17
 if(!visible){if(sprite)sprite.visible=false;return}
 if(!sprite){if(!pairHeartTexture){const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.fillStyle='#ed3047';x.beginPath();x.moveTo(48,89);x.bezierCurveTo(-36,32,23,-17,48,22);x.bezierCurveTo(73,-17,132,32,48,89);x.fill();pairHeartTexture=new T.CanvasTexture(c);pairHeartTexture.colorSpace=T.SRGBColorSpace}
  sprite=new T.Sprite(new T.SpriteMaterial({map:pairHeartTexture,toneMapped:false,transparent:true,depthWrite:false}));sprite.name='care-courtship-heart';sprite.raycast=()=>{};sprite.scale.setScalar(.022);root.add(sprite)}
 sprite.visible=true;sprite.scale.setScalar(.022+.0015*Math.sin((a.clock||0)*4));sprite.position.set((a.x+b.x)/2,Math.max(a.y,b.y)+.054,(a.z+b.z)/2)
}
export function updateHamster(root,dt,activeCare=false,calendarDt=dt){
 if(!root)return null
 const managed=typeof window!=='undefined',store=managed?careStore():null
 let departed=[],newBaby=null,motion
 if(managed){motion=managedMotion(root,store);activeCare=!!activeCare&&!store.state.paused&&!motion.held&&!root.userData.arrangingPets;root.userData.careActive=activeCare;departed=store.tick(calendarDt,activeCare,id=>motion.canDepart(id),true);motion.syncResidents(store.state.residents);motion.setPairing(store.state.pairing);motion.clearSnackExcept(null);applyCareAccessories(root,store.state)}
 else if(!root.userData.hamsterMotion?.advance){const seed=Number.isInteger(root.userData.hamsterSeed)?root.userData.hamsterSeed:601;root.userData.hamsterMotion=createSocialHabitat(seed)}
 let state=root.userData.hamsterMotion.advance(dt,managed?(activeCare?calendarDt*speedMultiplier(store.state.speed):0):dt)
 if(managed){const s=store.state,event=(!root.userData.choosingPair||s.pairing)&&advancePairing(s,calendarDt,activeCare&&(hasFeature(s.layout,'house')||!!s.pairing),s.pairing?.phase==='nesting'?motion.nestReady():pairPerformance(root,state,s.pairing,motion.pairReady(),activeCare?dt:0),p=>motion.insertResidentNearNest(p),Math.random,motion.pairingProgressing?.()===true)
  if(event){store.changed();motion.setPairing(s.pairing);if(event.stage==='birth'){newBaby=event.resident.id;state=motion.advance(0)}}
  else if(s.pairing&&activeCare)store.changed(false)
  pairHeart(root,state.agents,root.userData.arrangingPets?null:s.pairing)
 }
 const ids=new Set(state.agents.map(p=>p.id))
 for(const pet of [...root.children].filter(o=>o.userData.coat&&!ids.has(o.name))){if(managed&&departed.includes(pet.name))beginFarewell(root,pet);else if(root.userData.newlyRehomed?.has(pet.name)){root.userData.newlyRehomed.delete(pet.name);beginRehoming(root,pet)}else finishPet(root,pet)}
 for(const agent of state.agents){let pet=root.children.find(o=>o.name===agent.id&&o.userData.coat)
  const exact=appearanceOf(agent);
  if(pet&&appearanceKey(pet.userData.appearance)!==appearanceKey(exact)){finishPet(root,pet);pet=null}
  if(!pet){pet=hamsterSculpt(agent.color,agent.id,agent.scale,{breed:agent.breed,fur:agent.fur});pet.userData.newborn=true;if(agent.id!==newBaby&&root.userData.newlyInvited?.has(agent.id)){pet.userData.arrivalAnimation=0;root.userData.newlyInvited.delete(agent.id)}root.add(pet)}
  if(managed)pet.userData.virtualAge=store.state.residents.find(p=>p.id===agent.id)?.age
  stepResidentSkin(pet,agent,dt)
  supportOnBoards(root,pet,agent,root.userData.detailedWorld)
  updateDetailedSleepShadow(pet,agent,root.userData.detailedWorld);pet.visible=!root.userData.arrangingPets
  if(pet.userData.arrivalAnimation!==undefined){const q=Math.min(1,pet.userData.arrivalAnimation+Math.max(0,dt)/1.05);pet.userData.arrivalAnimation=q;pet.scale.multiplyScalar(.84+.16*q*q*(3-2*q));if(q===1)delete pet.userData.arrivalAnimation}
  if(pet.userData.birthAnimation!==undefined){const q=Math.min(1,pet.userData.birthAnimation+Math.max(0,dt)/1.6);pet.userData.birthAnimation=q;pet.scale.multiplyScalar(.28+.72*q*q*(3-2*q));if(q===1)delete pet.userData.birthAnimation}
 }
 tickFarewells(root,dt);tickRehomings(root,dt)
 if(managed){const old=[store.state.food,store.state.water],had=refillingIds(root).length;const completed=tickRefillEffects(root,store.state,dt);for(const id of completed)motion.announceRefill(id);if(old[0]!==store.state.food||old[1]!==store.state.water)store.changed(had>refillingIds(root).length);applyCareAccessories(root,store.state);if(customLayout(store.state.layout)&&!root.userData.detailedWorld)deformBedding(root,state.agents)}
 if(managed)lifeActivity=Object.fromEntries(state.agents.map(p=>[p.id,p.snack?'snack':p.behavior==='sleep'&&p.phase==='travel'?'toSleep':p.behavior]))
 const refs=accessoryRefs(root),ride=refs.ride;if(ride&&!reducedMotion())ride.rotation.y=state.carouselAngle||0
 const wheel=refs.wheel;if(wheel)wheel.rotation.z=-state.wheelAngle
 root.userData.socialState=state
 return state
}
export function cornerCabinetModel(){
 const g=group('kitchen-fan-cabinet'),body=mat('#dbd8d3'),door=mat('#e0ded9'),inside=mat('#bab7c6')
 const org=[2.2625,1.74,5.219]
 const B=(m,x,y,z,w,h,d,n,parent=g)=>block(parent,m,x-org[0],y-org[1],z-org[2],w,h,d,n)
 // Blind corner return: an uninterrupted fascia at the seam. The perpendicular
 // bay next to the exhaust window has an open carcass, not a solid cube.
 B(body,2.262,2.015,4.988,.498,.55,.31,'blind corner')
 B(door,2.255,2.015,5.154,.482,.542,.018,'fixed corner infill')
 B(inside,2.500,2.015,5.374,.024,.55,.462,'back panel')
 for(const z of [5.154,5.594])B(body,2.275,2.015,z,.45,.55,.021,'cabinet side')
 for(const y of [1.752,2.015,2.278])B(inside,2.269,y,5.374,.439,.021,.421,'interior shelf')
 const pivot=group('hinge-neg-kitchen-fan-cabinet-1');pivot.position.set(2.038-org[0],2.015-org[1],5.166-org[2]);g.add(pivot)
 block(pivot,door,0,0,.2185,.020,.542,.437,'right-to-left cabinet door')
 // Fine vertical wood grain with the original palette, no photograph texture.
 const lines=mat('#d3d1cb')
 for(let i=0;i<26;i++)block(pivot,lines,-.0103,0,.008+i*.0166,.0004,.532,.0005)
 block(pivot,metal(),-.010,-.256,.2185,.009,.009,.406,'finger pull')
 // Generic kitchen goods on the upper and lower shelves.
 for(const [z,y,r,h,c] of [[5.231,2.031,.029,.115,'#d4b54b'],[5.309,2.031,.019,.138,'#c6b45b'],[5.250,1.764,.028,.092,'#e6dfbf']]){
  const x=2.35; cylinder(g,mat(c),[x-org[0],y-org[1],z-org[2]],[x-org[0],y-org[1]+h,z-org[2]],r,r*.90)
  cylinder(g,mat('#e6dfd2'),[x-org[0],y-org[1]+h,z-org[2]],[x-org[0],y-org[1]+h+.012,z-org[2]],r*.55)
 }
 sphere(g,mat('#373b3e'),2.320-org[0],1.85-org[1],5.469-org[2],.064,.076,.061,'small kettle')
 return g
}
function paleWoodGrain(){
 if(typeof document==='undefined')return null
 const cv=document.createElement('canvas');cv.width=256;cv.height=512;const c=cv.getContext('2d'),rnd=randomSeed(731)
 c.fillStyle='#d8d6ca';c.fillRect(0,0,256,512)
 for(let n=0;n<360;n++){
  const x=rnd()*256,y=rnd()*512,len=50+rnd()*460
  c.strokeStyle=n%3===0?'rgba(123,119,108,.12)':'rgba(245,241,222,.19)';c.lineWidth=.25+rnd()*1.0
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+1.5,y+len*.3,x-1.4,y+len*.7,x+.5,y+len);c.stroke()
 }
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
export function installSinkDoubleDoors(root){
 if(!root)return
 root.updateMatrixWorld(true);const org=root.getWorldPosition(V()),old=root.getObjectByName('hinge-pos-fixed-0-1')
 const neutral=old?.material?.clone()||white(),front=mat('#ffffff',{map:paleWoodGrain(),roughness:.85}),interior=mat('#d5d2c8'),dark=mat('#b7b5ad')
 for(const name of ['hinge-neg-fixed-0-0','hinge-pos-fixed-0-1','hinge-neg-fixed-0-2','mesh_2_4'])root.getObjectByName(name)?.removeFromParent()
 const B=(m,x,y,z,w,h,d,name)=>block(root,m,x-org.x,y-org.y,z-org.z,w,h,d,name)
 // Preserve the original 1.8 m worktop and plumbing. Only the exposed bay
 // between the cooking-counter return and the washer is the two-door cabinet.
 // Concealed volumes remain closed, non-operable return panels.
 for(const [lo,hi] of [[4.842,SINK_BAY.z0-.004],[SINK_BAY.z1+.004,6.618]]){
  B(neutral,2.285,.350,(lo+hi)/2,.458,.630,hi-lo,'concealed side return')
  B(front,2.066,.431,(lo+hi)/2,.022,.704,hi-lo,'recessed fixed corner return')
 }
 const zc=(SINK_BAY.z0+SINK_BAY.z1)/2,zw=SINK_BAY.z1-SINK_BAY.z0
 B(interior,2.501,.445,zc,.026,.675,zw,'sink cabinet back')
 B(interior,2.281,.116,zc,.416,.022,zw,'sink cabinet bottom')
 // Narrow recessed dark plinth and shadow behind the meeting edges distinguish
 // the two actual doors from the fixed corner returns without adding false doors.
 B(mat('#55534d'),2.082,.044,zc,.026,.073,zw,'recessed sink toe kick')
 B(mat('#69665e'),2.082,.431,SINK_BAY.mid,.012,.704,.016,'door meeting shadow')
 for(const z of [SINK_BAY.z0-.010,SINK_BAY.z1+.010])B(interior,2.282,.447,z,.419,.676,.020,'sink cabinet side')
 B(interior,2.281,.797,zc,.416,.022,zw,'top frame under worktop')
 // A neutral pipe beneath the existing sink, rather than a solid cupboard.
 cylinder(root,dark,[2.285-org.x,.730-org.y,5.87-org.z],[2.285-org.x,.38-org.y,5.87-org.z],.021,.021,20,'under-sink waste pipe')
 cylinder(root,dark,[2.285-org.x,.38-org.y,5.87-org.z],[2.488-org.x,.38-org.y,5.87-org.z],.021,.021,20,'under-sink return pipe')
 for(const key of SINK_DOOR_KEYS){
  const [x,z,X,Z]=sinkLeafBounds(key),left=key===SINK_DOOR_KEYS[0],pz=left?z:Z
  const pivot=group(key);pivot.position.set(x-org.x,(SINK_BAY.y0+SINK_BAY.y1)/2-org.y,pz-org.z);root.add(pivot)
  block(pivot,front,(X-x)/2,0,(z+Z)/2-pz,X-x,SINK_BAY.y1-SINK_BAY.y0,Z-z,left?'left equal door':'right equal door')
 }
 root.updateMatrixWorld(true)
}
// Original procedural motifs inspired by the owner's colour/shape description;
// no source photograph pixels or external texture are used.
export function matPattern(){
 if(typeof document==='undefined')return null
 const cv=document.createElement('canvas');cv.width=cv.height=1024;const c=cv.getContext('2d'),rnd=randomSeed(18825)
 const cream='#d7bf98',pale='#e4d1ab',clay='#a96842',ochre='#cda25a',blue='#596e73',dark='#4b5f63',sand='#aa916d'
 const N=256
 c.fillStyle='#c4ad8b';c.fillRect(0,0,1024,1024)
 const ellipse=(x,y,rx,ry,angle,fill,stroke=dark,lw=2.4)=>{c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}}
 const poly=(p,fill,stroke=dark,lw=2.4)=>{c.beginPath();p.forEach(([x,y],k)=>k?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}}
 function leaf(x,y,len,w,angle,fill){
  c.save();c.translate(x,y);c.rotate(angle);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-w,-len*.5,0,-len);c.quadraticCurveTo(w,-len*.5,0,0);c.fillStyle=fill;c.fill();c.strokeStyle=dark;c.lineWidth=2.1;c.stroke();c.beginPath();c.moveTo(0,-4);c.lineTo(0,-len*.8);c.strokeStyle=cream;c.lineWidth=1.15;c.stroke();c.restore()
 }
 function rosette(colors,n=8){
  for(let k=0;k<n;k++){const a=k*2*Math.PI/n;c.save();c.rotate(a)
   ellipse(0,-56,27,45,0,colors[k%colors.length],dark,3.7)
   ellipse(0,-59,10,27,0,colors[k%colors.length]===blue?'#849294':pale,colors[k%colors.length],2.0)
   c.strokeStyle=pale;c.lineWidth=1.8;c.beginPath();c.moveTo(0,-31);c.quadraticCurveTo(8,-61,0,-89);c.stroke();c.restore()}
  ellipse(0,0,33,33,0,clay,dark,3);ellipse(0,0,17,17,0,ochre,dark,2)
  for(let k=0;k<8;k++){const a=k*Math.PI/4;ellipse(Math.cos(a)*10,Math.sin(a)*10,2.5,2.5,0,dark,null)}
 }
 function sunflower(){
  for(let k=0;k<20;k++){c.save();c.rotate(k*Math.PI/10);ellipse(0,-68,13,37,0,ochre,'#ab8556',2.4);c.restore()}
  ellipse(0,0,43,43,0,'#c79e53','#967245',3);for(let k=0;k<88;k++){const a=k*2.39996,r=Math.sqrt(k/88)*36;ellipse(r*Math.cos(a),r*Math.sin(a),2,2,0,'#a5804f',null)}
 }
 function checker(){const size=31;for(let y=0;y<6;y++)for(let x=0;x<6;x++){c.fillStyle=[clay,pale,blue,cream][(x+y*3)%4];c.fillRect(-93+x*size,-93+y*size,size,size)}}
 function diamond(){
  for(const [r,col] of [[99,blue],[84,clay],[68,pale],[42,ochre],[24,cream],[11,clay]])poly([[0,-r],[r,0],[0,r],[-r,0]],col,dark,2.2)
  for(const sx of [-1,1])for(const sy of [-1,1]){c.save();c.translate(sx*83,sy*83);c.rotate((sx*sy)*Math.PI/4);leaf(0,11,29,17,0,sand);c.restore()}
 }
 function palm(){
  c.save();c.rotate(-Math.PI/4)
  for(const s of [-1,1]){c.save();c.translate(s*39,s*32);c.rotate(s===1?0:Math.PI)
   for(let k=0;k<9;k++)leaf(0,15,88-Math.abs(k-4)*6,10,(k-4)*.245,blue)
   c.strokeStyle=clay;c.lineWidth=5;c.beginPath();c.moveTo(0,20);c.quadraticCurveTo(-7,40,-14,61);c.stroke();c.restore()}
  c.restore()
  for(const s of [-1,1]){ellipse(s*76,-s*67,10,7,.7,clay,null);ellipse(s*91,-s*45,6,5,0,ochre,null)}
 }
 // A deliberately mixed tile atlas; the quarter-circle clips complete grid
 // cells naturally. Its straight edges and real placement are unchanged.
 const motifs=[['diamond','palm','rosette','sun'],['palm','blueflower','checker','sun'],['sun','checker','rosette','palm'],['blueflower','diamond','palm','rosette']]
 for(let y=0;y<4;y++)for(let x=0;x<4;x++){
  const a=x*N,b=y*N,type=motifs[y][x];c.save();c.translate(a+128,b+128)
  c.fillStyle=type==='sun'?blue:cream;c.fillRect(-124,-124,248,248)
  c.strokeStyle=sand;c.lineWidth=7;c.strokeRect(-119,-119,238,238)
  c.strokeStyle=pale;c.lineWidth=5;c.strokeRect(-108,-108,216,216)
  c.strokeStyle=type==='sun'?dark:clay;c.lineWidth=2.5;c.strokeRect(-101,-101,202,202)
  for(const sx of [-1,1])for(const sy of [-1,1]){c.save();c.translate(sx*106,sy*106);c.rotate(Math.atan2(sy,sx)+Math.PI/2);poly([[0,-8],[6,0],[0,8],[-6,0]],type==='sun'?ochre:blue,null);c.restore()}
  c.beginPath();c.rect(-99,-99,198,198);c.clip()
  if(type==='checker')checker();else if(type==='diamond')diamond();else if(type==='palm')palm();else if(type==='sun')sunflower();else rosette(type==='blueflower'?[blue,blue]:[clay,ochre],type==='blueflower'?6:10)
  c.restore()
 }
 // Subtle worn ink and fabric flecks (seeded); the pattern remains legible.
 for(let i=0;i<18000;i++){const x=rnd()*1024,y=rnd()*1024,r=.4+rnd()*1.6;c.fillStyle=i%3?'rgba(235,220,187,.16)':'rgba(66,66,59,.08)';c.fillRect(x,y,r,r)}
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
export function quarterMatModel(){
 const g=group('kitchen-rug'),r=.80,shape=new T.Shape()
 shape.moveTo(r/2,-r/2);shape.lineTo(-r/2,-r/2)
 for(let k=1;k<=64;k++){const a=Math.PI+k*Math.PI/128;shape.lineTo(r/2+r*Math.cos(a),-r/2-r*Math.sin(a))}
 shape.lineTo(r/2,-r/2);shape.closePath()
 // In local XZ: the mathematical right angle is (+w/2,+d/2),
 // the arc points out into the aisle. The UVs follow the whole substrate.
 const geo=new T.ExtrudeGeometry(shape,{depth:.01573,bevelEnabled:false,curveSegments:64})
 geo.rotateX(-Math.PI/2)
 const uv=geo.attributes.uv,p=geo.attributes.position
 for(let k=0;k<uv.count;k++)uv.setXY(k,p.getX(k)/r+.5,.5-p.getZ(k)/r)
 geo.computeVertexNormals()
 mesh(g,geo,mat('#ffffff',{map:matPattern(),roughness:.97}),[0,0,0],'quarter circle patterned mat')
 return g
}
export function projectorModel(){
 const g=group(SCREEN_ID),m=SCREEN_METRICS,silver=mat('#d4d6d3',{metalness:.32,roughness:.45}),cloth=mat('#a9aaa7',{roughness:.95,side:T.DoubleSide})
 cylinder(g,silver,[-m.width/2+.018,1.304,0],[m.width/2-.018,1.304,0],.031,.031,32,'roller housing')
 for(const s of [-1,1]){block(g,silver,s*(m.width/2-.012),1.304,0,.024,.072,.072,'end cap');block(g,metal(),s*(m.width/2-.052),1.304,-.027,.035,.072,.016,'wall bracket')}
 block(g,cloth,0,m.top,.013,m.clothWidth,m.clothHeight,.0025,'screen-fabric')
 cylinder(g,silver,[-m.clothWidth/2,m.top,.013],[m.clothWidth/2,m.top,.013],.009,.009,20,'screen-weight')
 setProjectorFraction(g,0)
 return g
}
export function setProjectorFraction(root,fraction){
 const m=SCREEN_METRICS,f=Math.max(0,Math.min(1,fraction)),cloth=root?.getObjectByName('screen-fabric'),bar=root?.getObjectByName('screen-weight')
 if(!cloth||!bar)return
 cloth.visible=f>.005;cloth.scale.y=Math.max(.001,f);cloth.position.y=m.top-m.clothHeight*f/2
 bar.position.y=m.top-m.clothHeight*f-.009
 root.userData.screenFraction=f
}
function replaceDoorKnobs(source,item){
 if(!source||!item)return
 source.updateMatrixWorld(true)
 const old=[];let rose
 source.traverse(o=>{if(o.isMesh&&[.78,.83].some(v=>Math.abs(o.material.metalness-v)<.003)){old.push(o);if(Math.abs(o.material.metalness-.83)<.003)rose=o}})
 if(!rose)return
 const point=source.worldToLocal(new T.Box3().setFromObject(rose).getCenter(V()))
 const d=roomDoor(item),len=Math.hypot(...d.vector),[tx,tz]=rotateXZ(d.vector[0]/len,d.vector[1]/len,-item.angle),n=V(-tz,0,tx)
 for(const o of old)o.removeFromParent()
 const mm=metal(),dark=mat('#555657',{metalness:.55,roughness:.28})
 const p=point.toArray(),axis=n.toArray()
 for(const sign of [-1,1]){
  const v=axis.map(q=>q*sign),P=t=>p.map((q,k)=>q+v[k]*t),t=d.thick/2
  cylinder(source,mm,P(t-.001),P(t+.006),.034,.033,40,'spherical-knob rose')
  cylinder(source,mm,P(t+.006),P(t+.027),.014,.012,32,'spherical-knob neck')
  const center=P(t+.040),knob=sphere(source,mm,...center,.027,.028,.027,'round silver door knob')
  knob.quaternion.setFromUnitVectors(V(0,0,1),V(...v))
  if(sign>0)cylinder(source,dark,P(t+.066),P(t+.068),.006,.006,24,'keyhole face')
 }
}
function scaleExisting(source,scale){
 const g=group(source.name);source.position.set(0,0,0);source.scale.set(...scale);g.add(source);return g
}
// Translate the closed leaf geometry relative to a new physical hinge axis,
// keeping every closed vertex at its original location.
export function rehingeDetailLeaf(template,key,spec=DETAIL_KITCHEN_HINGES[key]){
 const leaf=template?.getObjectByName(key)
 if(!leaf||!spec)return null
 leaf.rotation.y=0;template.updateMatrixWorld(true)
 const bounds=new T.Box3().setFromObject(leaf),world=leaf.getWorldPosition(V())
 const next=leaf.parent.worldToLocal(V(bounds[spec.x].x,world.y,bounds[spec.z].z))
 const delta=leaf.position.clone().sub(next)
 if(leaf.isMesh){leaf.geometry=leaf.geometry.clone();leaf.geometry.translate(delta.x,delta.y,delta.z)}
 for(const child of leaf.children)child.position.add(delta)
 leaf.position.copy(next);template.updateMatrixWorld(true)
 return leaf
}
export function installDetailTemplates(templates,base){
 templates.set('bed-desk',vanityModel());templates.set('bed-makeup-box',makeupBoxModel());templates.set('bed-vanity-mirror',vanityMirrorModel());templates.set('bed-cosmetics',cosmeticsModel())
 templates.set('living-rack',rackModel());templates.set(CAGE_ID,hamsterCageModel())
 templates.set('kitchen-rug',quarterMatModel());templates.set('kitchen-fan-cabinet',cornerCabinetModel());templates.set(SCREEN_ID,projectorModel())
 installSinkDoubleDoors(templates.get('fixed-0'))
 for(const [key,spec] of Object.entries(DETAIL_KITCHEN_HINGES))rehingeDetailLeaf(templates.get(spec.asset),key,spec)
 templates.set('bed-frame-a',photoFrameModel(.155,.18,.058,0));templates.set('bed-frame-b',photoFrameModel(.135,.145,.058,1))
 const overhead=templates.get('fixed-7');if(overhead)templates.set('fixed-7',scaleExisting(overhead,[1,BED_OVERHEAD_SIZE[2]/.3605,1]))
 for(const id of ['fixed-13','fixed-14','fixed-15','fixed-16','fixed-17'])replaceDoorKnobs(templates.get(id),base?.items?.find(i=>i.asset===id)||{asset:id,angle:id==='fixed-13'?4.3:0})
}
// Replace only the identified old upper components. Keep the surveyed shell,
// transom, other fixtures and the already correct 1.75m stainless rod.
function eraseBeam(root,region){
 root.updateMatrixWorld(true);const [lo,hi]=region,eps=.0006
 root.traverse(m=>{
  if(!m.isMesh)return
  const b=new T.Box3().setFromObject(m),box3=new T.Box3(V(...lo.map(x=>x-eps)),V(...hi.map(x=>x+eps)))
  if(!b.intersectsBox(box3))return
  const g=m.geometry,idx=g.index,p=g.attributes.position
  if(!idx||!p)return
  const ins=new Uint8Array(p.count),v=V()
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);if(box3.containsPoint(v))ins[i]=1}
  const keep=[];for(let i=0;i<idx.count;i+=3){const a=idx.getX(i),b=idx.getX(i+1),c=idx.getX(i+2);if(!(ins[a]&&ins[b]&&ins[c]))keep.push(a,b,c)}
  if(keep.length!==idx.count){m.geometry=g.clone();m.geometry.setIndex(keep);m.geometry.computeBoundingBox();m.geometry.computeBoundingSphere()}
 })
}
// The numeric GLBs have separately named bedroom components. Extend only
// those components; the shared right wall remains on its original X plane,
// and adjacent rooms retain their entire geometry. No global scale of the home.
const bedFloorX=x=>-.165+x*(1.8/1.635)
const closetFloorX=x=>1.735+(x-1.735)*(1.90/1.91)
const bedFloorZ=z=>-.1+(z+.1)*(3.35/3.02)
function transformMesh(mesh,map){
 const geom=mesh.geometry.clone(),p=geom.attributes.position,inv=mesh.matrixWorld.clone().invert(),v=V()
 for(let k=0;k<p.count;k++){
  v.fromBufferAttribute(p,k).applyMatrix4(mesh.matrixWorld)
  v.set(...map(v.x,v.y,v.z)).applyMatrix4(inv);p.setXYZ(k,v.x,v.y,v.z)
 }
 p.needsUpdate=true;geom.computeVertexNormals();geom.computeBoundingBox();geom.computeBoundingSphere();mesh.geometry=geom
}
// The original aperture was 650 mm wide with one unsplit dark pane. Widen
// just the wall opening and its existing aluminum frame; keep the fan at
// its original world position and diameter. The upper exhaust section stays
// over the right leaf. Both lower leaves have real meeting rails and handles.
export function replaceKitchenWindow(root,kind){
 if(root.getObjectByName('kitchen-double-window'))return
 root.updateMatrixWorld(true)
 const full=kind==='full',prefix=full?'mesh_0_':'mesh_1_',ids=full?[4,5,7]:[0,1,2]
 const originalGlass=root.getObjectByName(prefix+(full?11:3))
 const frame=root.getObjectByName(prefix+(full?7:2))
 const glassMaterial=originalGlass?.material?.clone()||mat('#3f4e58',{metalness:.21,roughness:.22})
 const frameMaterial=frame?.material?.clone()||metal()
 // The selected mesh primitives also contain adjoining wall tiles. Only
 // vertices on the back-wall strip are eligible; all side walls and other
 // rooms retain their positions. The opening is widened in the opaque shell,
 // not merely covered by an overlaid glass rectangle.
 root.traverse(m=>{
  if(m.isMesh&&ids.some(i=>m.name===(i===0?prefix.slice(0,-1):prefix+i)))transformMesh(m,(x,y,z)=>[x,y,x>=2.487&&z>=4.83-1e-5&&z<=6.63+1e-5?kitchenWindowZ(z):z])
 })
 eraseBeam(root,[[2.512,.986,5.636],[2.528,2.154,6.234]])
 const {z0,z1,mid,y0,y1,railY}=KITCHEN_WINDOW,g=group('kitchen-double-window')
 const jamb=.0205,split=.016,lowerY=y0+.028,upperY=y1-.028
 // Use the original horizontal rail / outer jambs. Two staggered sash
 // frames read as adjacent aluminum sliding panes, not three windows.
 for(const [label,lo,hi,x] of [['left',z0+jamb,mid,2.515],['right',mid,z1-jamb,2.527]]){
  const w=hi-lo,cz=(lo+hi)/2
  block(g,glassMaterial,x,(lowerY+railY-.0135)/2,cz,.012,railY-.0135-lowerY,w,'kitchen-window-'+label+'-glass')
  block(g,glassMaterial,x,(railY+.0135+upperY)/2,cz,.012,upperY-railY-.0135,w,'kitchen-window-'+label+'-upper')
  const z=label==='left'?hi-split/2:lo+split/2
  block(g,frameMaterial,x-.005,(y0+y1)/2,z,.037,y1-y0-.04,split,'kitchen-window-'+label+'-meeting-rail')
  const hz=label==='left'?hi-.038:lo+.038,hx=2.466
  cylinder(g,metal(),[hx,1.21,hz],[hx,1.33,hz],.0055,.0055,12,'kitchen-window-'+label+'-handle')
  for(const y of [1.21,1.33])cylinder(g,metal(),[hx,y,hz],[x-.017,y,hz],.0055,.0055,12,'window handle return')
 }
 g.applyMatrix4(root.matrixWorld.clone().invert());root.add(g);root.updateMatrixWorld(true)
}
export function expandBedroomArchitecture(root,kind){
 root.updateMatrixWorld(true)
 const names=kind==='cutFloor'?{floor:[6,7,8,9,10,11,12],closetFloor:[4,5]}:kind==='cutWalls'?{wall:[8,17],window:[18,19,20,21,22],frame:[16],closetWall:[9,10],closetWindow:[11,12,13,14,15],closetFrame:[6]}:{floor:[28,29,30,31,32,33],wall:[14,27],window:[34,35,36,37,38],frame:[16],closetFloor:[20,21],closetWall:[18,19],closetWindow:[22,23,24,25,26],closetFrame:[13]}
 const prefix=kind==='cutWalls'?'mesh_1_':'mesh_0_'
 const get=(list,m)=>list?.some(n=>m.name===prefix+n)
 root.traverse(m=>{
  if(!m.isMesh)return
  if(get(names.floor,m))transformMesh(m,(x,y,z)=>[bedFloorX(x),y,bedFloorZ(z)])
  else if(get(names.closetFloor,m))transformMesh(m,(x,y,z)=>[closetFloorX(x),y,bedFloorZ(z)])
  else if(get(names.closetWall,m))transformMesh(m,(x,y,z)=>[closetWallX(x),y,bedWallZ(z)])
  else if(get(names.wall,m))transformMesh(m,(x,y,z)=>[closetWallX(bedWallX(x)),y,bedWallZ(z)])
  else if(get(names.window,m)||get(names.closetWindow,m))transformMesh(m,(x,y,z)=>[x,y,z-.33])
  else if(get(names.frame,m))transformMesh(m,(x,y,z)=>x>=.837-1e-5&&x<=1.583+1e-5&&y<=2.030?[x,y,-.10+(z+.118)*(.15/.1255)]:[x,y,z])
  else if(get(names.closetFrame,m))transformMesh(m,(x,y,z)=>x>=1.788&&x<=2.535&&z>=-.076&&z<=.040&&y<=2.026?[x,y,-.1+(z+.075)*(.15/.114)]:[x,y,z])
  // reviseWindowUnits emits unnamed mesh primitives for the copied AC.
  else if(kind!=='cutFloor'&&!m.name){
   const b=new T.Box3().setFromObject(m)
   if((b.min.x>.8&&b.max.x<1.64||b.min.x>2.25&&b.max.x<3.15)&&b.min.z> -3.35&&b.max.z< -2.85&&b.min.y>1.45&&b.max.y<2.25)transformMesh(m,(x,y,z)=>[x,y,z-.33])
  }
 })
 // Close the newly extended bed-side wall at the front transom. The original
 // shared glass, door opening and closet side are not widened or relocated.
 if(kind==='full'){
  root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),g=group('measured bedroom front return')
  const extension = block(g,mat('#e7e3da'),-.0665,2.167,-.05,.197,.306,.09,'bedroom transom extension')
  extension.userData.overviewWallOpacity = OVERVIEW_WALL_OPACITY
  extension.position.applyMatrix4(inv)
  root.add(g)
 }
 if(kind==='cutWalls')replaceKitchenWindow(root,kind)
 root.updateMatrixWorld(true)
}
// The hall/living-room transom above the hall's longitudinal drying rod
// is one continuous frosted pane. Exact old component bounds were measured
// from walls.glb. Only the two internal mullions and small old pane are removed.
export const HALL_TRANSOM={min:[.164,2.027,2.9185],max:[.973,2.305,2.9375],mullions:[
 [[.423,2.018,2.8995],[.441,2.312,2.9545]],
 [[.700,2.018,2.8995],[.718,2.312,2.9545]]
],oldPane:[[.7155,2.027,2.9185],[.9725,2.305,2.9375]]}
export function replaceHallTransom(root){
 if(root.getObjectByName('hall-transom-frosted-pane'))return
 for(const region of [...HALL_TRANSOM.mullions,HALL_TRANSOM.oldPane])eraseBeam(root,region)
 root.updateMatrixWorld(true)
 const inv=root.matrixWorld.clone().invert(),g=group('single hall transom')
 const [lo,hi]=[HALL_TRANSOM.min,HALL_TRANSOM.max],center=lo.map((v,k)=>(v+hi[k])/2),dim=hi.map((v,k)=>v-lo[k])
 const frosted=new T.MeshStandardMaterial({color:'#d9d7ce',roughness:.88,metalness:0,transparent:true,opacity:.79,depthWrite:false,side:T.DoubleSide})
 const pane=block(g,frosted,...center,...dim,'hall-transom-frosted-pane')
 pane.position.applyMatrix4(inv)
 root.add(g);root.updateMatrixWorld(true)
}
export function installDetailArchitecture(root){
 for(const beam of DETAIL_BEAMS)if(beam.replace)eraseBeam(root,beam.replace)
 expandBedroomArchitecture(root,'full')
 const g=group('revised ceiling beams'),mm=mat('#e7e3da')
 const inv=root.matrixWorld.clone().invert()
 for(const beam of measuredDetailBeams(DETAIL_BEAMS)){const center=beam.min.map((v,k)=>(v+beam.max[k])/2),s=beam.max.map((v,k)=>v-beam.min[k]);const o=block(g,mm,...center,...s,beam.id);o.userData.overviewWallOpacity=OVERVIEW_WALL_OPACITY;o.position.applyMatrix4(inv)}
 root.add(g)
 replaceHallTransom(root)
 replaceKitchenWindow(root,'full')
}
