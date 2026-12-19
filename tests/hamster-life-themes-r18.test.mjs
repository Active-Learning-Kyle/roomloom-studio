import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {defaultCare,emptyHabitatLayout,previewCatalog,copyLayout,themeLayout,HABITAT_THEMES,validHabitatLayout,selectHabitatTheme,habitatObstacles,sendToNewHome,advanceCare,sanitizeCare,createCareStore,CARE_KEY,MAX_RESIDENTS,MAX_BREEDING_RESIDENTS} from '../src/hamster-care.js'
import {beginPairing,advancePairing,inviteCouple,inviteCoupleReason,enrichResident,lifePairReason,reservedPups} from '../src/hamster-life.js'
import {createSocialHabitat} from '../src/hamster-social-motion.js'
import {safeHamsterPoint} from '../src/hamster-motion.js'
import {buildThemeSample,syncCatalogVisuals} from '../src/hamster-catalog-models.js'
import {hamsterCageModel} from '../src/home-detail-models.js'
import {dualPalms} from '../src/hamster-hand-stage.js'
import {enqueueRefill,tickRefillEffects,refillingIds} from '../src/hamster-care-effects.js'
const appearance=[{color:'black',breed:'black-bear',fur:'long'},{color:'white',breed:'snowball',fur:'short'}]
function population(n){let s=defaultCare();while(s.residents.length<n){let i=s.residents.length;s.residents.push(enrichResident({...s.residents[i%2],id:'extra-'+i,age:35,life:160,parents:[],grandparents:[],...appearance[i%2]}))}return s}
test('exact dual capacity: invite up to thirty, breed only below twenty, one pup at nineteen',()=>{
 const s=population(19);assert.equal(MAX_RESIDENTS,30);assert.equal(MAX_BREEDING_RESIDENTS,20);assert.equal(beginPairing(s,()=>.99).pairing.planned,1);assert.equal(reservedPups(s),1);assert.equal(inviteCoupleReason(s),'invite-pending')
 const high=population(28);assert.equal(lifePairReason(high),'breeding-full');assert.ok(inviteCouple(high,appearance).ok);assert.equal(high.residents.length,30);assert.equal(inviteCoupleReason(high),'invite-capacity');assert.equal(beginPairing(high).reason,'breeding-full')
 const mid=population(29),raw=JSON.stringify(mid);assert.equal(inviteCouple(mid,appearance).reason,'invite-capacity');assert.equal(JSON.stringify(mid),raw)
})
test('rehome any age atomically, cancel parent reservation, preserve adoption record and lineage',()=>{
 const s=population(20),kid=s.residents.at(-1);kid.age=2;kid.parents=[s.residents[0].id,s.residents[1].id]
 const old=s.residents[2];old.age=200;old.life=160;let before=JSON.stringify(s);assert.equal(sendToNewHome(s,[kid.id,old.id],id=>id!==old.id).reason,'send-busy');assert.equal(JSON.stringify(s),before)
 assert.ok(sendToNewHome(s,[kid.id,old.id]).ok);assert.equal(s.residents.length,18);assert.deepEqual(s.records.map(r=>[r.stage,r.cause]),[['young','adopted'],['senior','adopted']]);assert.deepEqual(s.records[0].parents,kid.parents)
 assert.equal(lifePairReason(s),null);const pair=beginPairing(s,()=>.99).pairing;assert.ok(pair);assert.ok(sendToNewHome(s,[pair.father]).ok);assert.equal(s.pairing,null)
 assert.deepEqual(sanitizeCare(JSON.parse(JSON.stringify(s))),s)
})
test('long-lived well-cared seniors persist across reload; only sustained resource deficit can end virtual life',()=>{
 const s=defaultCare(),p=s.residents[0];p.age=300;p.life=150;s.speed='10x'
 for(let i=0;i<200;i++){s.food=s.water=100;advanceCare(s,2,true)}
 assert.equal(s.residents.length,2);assert.ok(p.age>490);assert.equal(p.health,100);assert.equal(sanitizeCare(JSON.parse(JSON.stringify(s))).residents.length,2)
 s.food=s.water=0;for(let i=0;i<5;i++)advanceCare(s,2,true);assert.equal(s.residents.length,2)
 for(let i=0;i<160&&s.residents.length;i++)advanceCare(s,2,true)
 assert.equal(s.residents.length,0);assert.ok(s.records.every(r=>r.cause==='shortage'))
})
test('each theme is an original supported model and validated dry navigation layout',()=>{
 const seen=new Set();for(const t of HABITAT_THEMES){const l=themeLayout(t.id);assert.ok(validHabitatLayout(l),t.id);assert.ok(l.catalog.items.house&&l.catalog.items.wheel);assert.equal(previewCatalog(l,'house',0).ok,false);const g=buildThemeSample(t.id),box=new T.Box3().setFromObject(g);assert.ok(box.max.y>.2&&box.min.y>=-.02);let house=g.getObjectByName('catalog-house');assert.ok(house);let n=0;house.traverse(o=>{if(o.isMesh)n++});assert.ok(n>8);seen.add(n+':'+t.id)}
 assert.deepEqual(HABITAT_THEMES.map(t=>t.id),['rainforest','lake','desert','snow']);assert.equal(seen.size,4)
})
test('fixed theme switching preserves custom positions, rotation, food, water, age and identity; old save is backed up',()=>{
 const s=defaultCare();let l=emptyHabitatLayout(),placed;for(let x=-.12;x<.13&&!placed;x+=.04){for(let z=-.07;z<.08&&!placed;z+=.038){const p=previewCatalog(l,'house',1,x,z,false,1);if(p.ok)placed=p.layout}}assert.ok(placed);s.layout=placed;s.food=31;s.water=49;let residents=JSON.stringify(s.residents),before=copyLayout(s.layout)
 for(const t of HABITAT_THEMES){assert.ok(selectHabitatTheme(s,t.id).ok);assert.deepEqual(s.customLayoutBackup,before);assert.equal(s.food,31);assert.equal(s.water,49);assert.equal(JSON.stringify(s.residents),residents)}
 assert.ok(selectHabitatTheme(s,'custom').ok);assert.deepEqual(s.layout,before);assert.deepEqual(sanitizeCare(JSON.parse(JSON.stringify(s))).layout,before)
 const raw=JSON.parse(JSON.stringify(s));delete raw.themeSchema;const previous=JSON.stringify(raw),m=new Map([[CARE_KEY,previous]]),store=createCareStore({getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)});store.save();assert.equal(m.get(CARE_KEY+'.pre26.18'),previous);assert.deepEqual(store.state.layout,before)
})
test('30 actual motion agents fit all four preset layouts over multiple seeded simulations',()=>{
 const s=population(30);for(const t of HABITAT_THEMES)for(const seed of [601,27,911]){const l=themeLayout(t.id),obs=habitatObstacles(l),m=createSocialHabitat(seed,{managed:true,residents:s.residents,layout:l,consume:()=>true});for(let j=0;j<150;j++){const a=m.advance(.06).agents;assert.equal(a.length,30,t.id);for(let k=0;k<a.length;k++){const p=a[k];if(!p.tube&&!p.wheelPhase&&!p.hidePhase)assert.ok(safeHamsterPoint(p.x,p.z,p.radius,obs),t.id);for(let n=k+1;n<a.length;n++){const q=a[n];assert.ok(Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)>=p.radius+q.radius+.0069,t.id)}}}}
})
test('all three normal supplies use only vessels and real material arrivals; shared treat adds exactly ten',()=>{
 const root=hamsterCageModel(),s=defaultCare();s.food=20;s.water=25;syncCatalogVisuals(root,s.layout)
 assert.ok(enqueueRefill(root,'food',s.food,'snack'));assert.ok(enqueueRefill(root,'water',s.water));let snackComplete=false;for(let i=0;i<180;i++){for(const e of Object.values(root.userData.careRefills||{})){assert.equal(e.group.getObjectByName('solid continuous knit forearm'),undefined);assert.ok(e.group.getObjectByName('care-pouring-vessel'))}const done=tickRefillEffects(root,s,.06);if(done.includes('food')){assert.equal(s.food,30);snackComplete=true}assert.ok(s.food<=30&&s.water<=100)}assert.ok(snackComplete);assert.equal(s.water,100);assert.deepEqual(refillingIds(root),[])
})
test('two actual mirrored sculpted palms have closed continuous full-length sleeves, no hollow cuff ends',()=>{
 const {left,right}=dualPalms();assert.ok(left.scale.x<0&&right.scale.x>0);for(const h of [left,right]){const body=h.getObjectByName('continuous-sculpted-palm'),sleeve=h.getObjectByName('solid continuous knit forearm');assert.ok(body.geometry.index.count>10000);assert.ok(sleeve);const b=new T.Box3().setFromObject(sleeve).getSize(new T.Vector3());assert.ok(b.z>.45);assert.ok(b.y>.025)}
})
test('every preset with a walkable terrace has an actual continuous reachable bridge route',()=>{
 for(const t of HABITAT_THEMES){const l=themeLayout(t.id);if(!l.catalog.items.facility)continue;const s=defaultCare(),m=createSocialHabitat(991,{managed:true,residents:[s.residents[0]],layout:l,consume:()=>true}),id=s.residents[0].id;
 assert.ok(m.requestPark(id,'bridge'),t.id);let seen=false,previous=null;for(let i=0;i<1200;i++){let a=m.advance(.06).agents[0];if(previous)assert.ok(Math.hypot(a.x-previous.x,a.z-previous.z)<.012,t.id);previous=a;if(a.behavior==='bridge'&&a.phase==='perform'&&a.y>.047){seen=true;break}}assert.ok(seen,t.id)
 }
})
