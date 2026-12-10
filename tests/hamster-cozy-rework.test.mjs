import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {hamsterCageModel} from '../src/home-detail-models.js'
import {syncCatalogVisuals,buildCatalogSample,FOOD_PIECE_COUNT} from '../src/hamster-catalog-models.js'
import {defaultCare,emptyHabitatLayout,copyLayout,previewCatalog,validHabitatLayout,giveHeldSnack,createCareStore,requestSnack,CARE_KEY,heldSnackReason} from '../src/hamster-care.js'
import {virtualPalm,virtualGestureHand,cupPalm} from '../src/hamster-hand-stage.js'
import {SNACKS,snackModel} from '../src/hamster-snacks.js'
import {enqueueRefill,refillingIds,tickRefillEffects} from '../src/hamster-care-effects.js'
import {createSocialHabitat} from '../src/hamster-social-motion.js'
import {habitatObstacles} from '../src/hamster-care.js'
import {safeHamsterPoint} from '../src/hamster-motion.js'
test('every enamel, wood and sage enclosure is a genuine swappable model and retains layout coordinates and door pivot',()=>{
 const g=hamsterCageModel(),l=emptyHabitatLayout(),old=copyLayout(l);let previous=null
 for(let i=0;i<3;i++){const r=previewCatalog(l,'cage',i);assert.ok(r.ok);assert.deepEqual(r.layout.catalog,old.catalog);assert.deepEqual(r.layout.z,old.z);assert.ok(validHabitatLayout(r.layout));syncCatalogVisuals(g,r.layout);const shell=g.getObjectByName('Carnival Village enclosure'),door=g.getObjectByName('habitat-drop-door');assert.equal(shell.userData.acrylicStyle,i);assert.ok(shell!==previous);previous=shell;assert.equal(door.position.z,.165);assert.equal(door.position.y,.036);const sz=new T.Box3().setFromObject(shell).getSize(new T.Vector3());assert.ok(sz.x<.556&&sz.z<.342&&sz.y<.325)}
 const legacy=defaultCare().layout;assert.ok(previewCatalog(legacy,'cage',2).ok);assert.deepEqual(copyLayout(previewCatalog(legacy,'cage',2).layout).z,legacy.z)
 for(let i=0;i<3;i++)assert.ok(buildCatalogSample('house',i).children.length)
})
test('volumetric hand is a continuous many-vertex mesh, cup morph curves it without slicing, and a smaller gesture hand is separately sculpted',()=>{
 const hand=virtualPalm(),body=hand.getObjectByName('continuous-sculpted-palm'),geom=body.geometry
 assert.ok(geom.index.count>20000&&geom.attributes.position.count>10000);assert.equal(geom.morphAttributes.position.length,1);assert.equal(geom.morphAttributes.normal.length,1)
 const sz=new T.Box3().setFromObject(body).getSize(new T.Vector3());assert.ok(sz.y>.025);assert.ok(sz.z>.12);cupPalm(hand,1);assert.equal(body.morphTargetInfluences[0],1);cupPalm(hand,0);assert.equal(body.morphTargetInfluences[0],0);const gesture=virtualGestureHand('point');assert.ok(gesture.getObjectByName('continuous-sculpted-palm'))
})
test('three distinct virtual hand treats never debit the shared food bowl; old individually queued snack is cancelled for free on opening',()=>{
 for(const treat of SNACKS){let s=defaultCare(),id=s.residents[0].id,before=s.food;assert.ok(snackModel(treat.id).children.length);assert.ok(giveHeldSnack(s,id,treat.id).ok);assert.equal(s.food,before);assert.equal(s.lastSnackOutcome.style,treat.id);assert.equal(heldSnackReason(s,id),'snack-cooldown');assert.equal(giveHeldSnack(s,id,treat.id).ok,false)}
 let s=defaultCare();requestSnack(s,s.residents[0].id);const raw=JSON.stringify(s),mem=new Map([[CARE_KEY,raw]]),store=createCareStore({getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)});assert.equal(store.state.pendingSnack,null);assert.equal(store.state.food,s.food);store.save();assert.equal(mem.get(CARE_KEY+'.pre26.8'),raw)
})
test('actual mixed food and hollow bottle animate in order with visual landings and water rising only after cap opens',()=>{
 const g=hamsterCageModel(),s=defaultCare();syncCatalogVisuals(g,s.layout);assert.ok(g.getObjectByName('care-pellet-'+(FOOD_PIECE_COUNT-1)));assert.ok(g.getObjectByName('clear bottle with open neck and solid bottom'));s.food=20;s.water=10
 assert.ok(enqueueRefill(g,'food',20));assert.ok(enqueueRefill(g,'water',10));assert.equal(enqueueRefill(g,'food',20),false);assert.deepEqual(refillingIds(g),['food','water']);let landed=0,capOpened=false
 for(let i=0;i<90;i++){const ids=Object.keys(g.userData.careRefills);assert.ok(ids.length<=1);const e=g.userData.careRefills.food;if(e){assert.ok(e.pitcher.getObjectByName('hollow kraft mixed-food pouch'));if(e.landed>0)landed=e.landed;assert.ok(e.grains.every(p=>!p.mesh.visible||p.mesh.position.y>=.040-1e-6))}const w=g.userData.careRefills.water;if(w&&w.cap?.position.y>w.capY+.020){capOpened=true;if(w.stream.visible)assert.ok(w.cap.position.x<w.capX-.020)}tickRefillEffects(g,s,.1)}
 assert.ok(landed>0);assert.ok(capOpened);assert.equal(s.food,100);assert.equal(s.water,100);assert.deepEqual(refillingIds(g),[])
})
test('shared refill invites multiple independent residents to the same bowl without special individual snack requests or teleporting',()=>{
 const s=defaultCare();s.layout=emptyHabitatLayout();const meals=new Set(),m=createSocialHabitat(880,{managed:true,residents:s.residents,layout:s.layout,consume:(id,n,snack,resident)=>{if(id==='food'&&!snack)meals.add(resident);return true}})
 m.announceRefill('food');let prior=m.advance(0).agents
 for(let i=0;i<1200&&meals.size<2;i++){const now=m.advance(.07).agents;for(let j=0;j<now.length;j++){assert.ok(Math.hypot(now[j].x-prior[j].x,now[j].z-prior[j].z)<.013);assert.ok(!now[j].snack);assert.ok(safeHamsterPoint(now[j].x,now[j].z,now[j].radius,habitatObstacles(s.layout)))}prior=now}
 assert.equal(meals.size,2,'both residents use shared bowl at independent times')
})
test('pickup requested during a wheel run remains cancellable and walks to the palm only after a continuous safe wheel exit',()=>{
 const s=defaultCare();s.layout=previewCatalog(emptyHabitatLayout(),'wheel',0).layout
 const m=createSocialHabitat(601,{managed:true,residents:s.residents,layout:s.layout,consume:()=>true})
 let target
 for(let i=0;i<2500&&!target;i++){const a=m.advance(.07).agents.find(a=>a.wheelPhase==='running');if(a)target=a.id}
 assert.ok(target);assert.ok(m.requestHold(target));assert.equal(m.held.status,'waiting')
 let prior=m.advance(0).agents.find(a=>a.id===target),ready=false
 for(let i=0;i<1400;i++){const state=m.advance(.07),a=state.agents.find(a=>a.id===target);assert.ok(Math.hypot(a.x-prior.x,a.z-prior.z)<.020);prior=a;if(state.held?.status==='ready'){ready=true;assert.ok(!a.wheelPhase);break}}
 assert.ok(ready);assert.ok(m.releaseHold())
})
