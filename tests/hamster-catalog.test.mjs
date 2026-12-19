import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {CATALOG,hasTerrace,hasTube} from '../src/hamster-catalog.js'
import {emptyHabitatLayout,createCareStore,defaultCare,validHabitatLayout,previewCatalog,catalogSlots,previewSupply,copyLayout,habitatObstacles,giveHeldSnack} from '../src/hamster-care.js'
import {createSocialHabitat} from '../src/hamster-social-motion.js'
import {hamsterCageModel} from '../src/home-detail-models.js'
import {syncCatalogVisuals,setDropDoor,deformBedding,bowlModel} from '../src/hamster-catalog-models.js'
function add(l,id,style=0){const slot=catalogSlots(l,id,style)[0];assert.ok(slot,id+' legal position');const p=previewCatalog(l,id,style,...slot);assert.ok(p.ok);return p.layout}
test('first visit starts with Spring Rainforest, essential supplies and empty independent custom layout; old saves retain the park',()=>{
 const m=new Map(),storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)},fresh=createCareStore(storage);assert.equal(fresh.state.layout.theme,'rainforest');assert.deepEqual(fresh.state.customLayoutBackup.catalog.items,{});assert.ok(validHabitatLayout(fresh.state.layout));assert.equal(Object.keys(CATALOG).length,8);assert.ok(Object.values(CATALOG).every(a=>a.styles.length===3));assert.equal(previewSupply(fresh.state.layout,'food',0,0,true).ok,false);assert.equal(previewSupply(fresh.state.layout,'water',0,0,true).ok,false)
 const legacy=defaultCare();m.set('prior',JSON.stringify(legacy));assert.equal(createCareStore(storage,'prior').state.layout.catalog,undefined)
})
test('castle and wheel fit together; styles save independently; illegal overlap and front blockage fail',()=>{
 let l=emptyHabitatLayout();l=add(l,'house',2);l=add(l,'wheel',1);assert.ok(validHabitatLayout(l));const old=copyLayout(l);assert.equal(previewCatalog(l,'house',2,l.catalog.items.wheel.x,l.catalog.items.wheel.z).ok,false);assert.equal(previewCatalog(l,'house',2,0,.09).ok,false);const p=previewCatalog(l,'food',2);assert.ok(p.ok);assert.equal(p.layout.catalog.food,2);assert.equal(p.layout.catalog.water,0);assert.deepEqual(l,old)
 const remove=previewCatalog(p.layout,'house',2,0,0,true);assert.ok(remove.ok);assert.equal(remove.layout.catalog.items.house,undefined)
})
test('custom layout uses only installed facilities; no phantom wheel, tunnel or platform and finite movement',()=>{
 const care=defaultCare(),l=emptyHabitatLayout(),m=createSocialHabitat(41,{managed:true,residents:care.residents,layout:l,consume:()=>true});
 for(let i=0;i<2000;i++){const s=m.advance(.1);for(const a of s.agents){assert.ok(Number.isFinite(a.x+a.y+a.z));assert.equal(!!a.tubePhase,false);assert.equal(!!a.wheelPhase,false);assert.equal(a.terrain.tier,0)}}
 let next=add(l,'house',2);next=add(next,'wheel',0);assert.equal(m.beginArrange(),true);assert.ok(m.applyLayout(next));m.endArrange();for(let i=0;i<1200;i++)for(const a of m.advance(.1).agents)assert.ok(Number.isFinite(a.x+a.y+a.z))
})
test('model mirrors installed features and has a solid bowl and downward hinged real door',()=>{
 const root=hamsterCageModel(),l=emptyHabitatLayout();syncCatalogVisuals(root,l);assert.equal(root.getObjectByName('Dream Carnival Village — approved B').visible,false);assert.equal(root.getObjectByName('complete-hollow-tunnel').visible,false);assert.ok(root.getObjectByName('solid ceramic bowl and interior'));assert.ok(root.getObjectByName('catalog loose bedding particles'));let d=setDropDoor(root,1);assert.ok(Math.abs(d.rotation.x-Math.PI/2)<1e-8);assert.equal(setDropDoor(root,0).rotation.x,0);let next=add(l,'house',2);next=add(next,'wheel',0);syncCatalogVisuals(root,next);assert.ok(root.getObjectByName('catalog-house'));assert.ok(root.getObjectByName('catalog-wheel-rotor'));deformBedding(root,[{x:0,z:0,dig:1}]);deformBedding(root,[])
})
test('hand snack applies one real separate treat transaction with cooldown',()=>{const s=defaultCare(),id=s.residents[0].id,food=s.food;assert.ok(giveHeldSnack(s,id).ok);assert.equal(s.food,food);assert.equal(giveHeldSnack(s,id).ok,false);assert.equal(s.food,food)})
test('local exploratory tunnel has two usable openings and is available with fixed care supplies',()=>{
 let l=emptyHabitatLayout(),r=previewCatalog(l,'facility',1);assert.ok(r.ok);l=r.layout;const state=defaultCare(),m=createSocialHabitat(44,{managed:true,residents:state.residents,layout:l,consume:()=>true});let visited=false;for(let i=0;i<10000;i++){for(const a of m.advance(.1).agents)if(a.behavior==='tunnel'&&a.phase==='perform')visited=true}assert.ok(visited)
})
test('new users have natural pairing enabled after guidance and both saved layouts survive sanitization',()=>{
 const m=new Map(),storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)},c=createCareStore(storage);assert.equal(c.state.autoPair,true);c.state.legacyLayout=defaultCare().layout;c.state.customLayoutBackup=add(emptyHabitatLayout(),'house',2);c.changed();const back=createCareStore(storage).state;assert.deepEqual(back.legacyLayout,c.state.legacyLayout);assert.deepEqual(back.customLayoutBackup,c.state.customLayoutBackup)
})
