import test from 'node:test'
import assert from 'node:assert/strict'
import {defaultCare,sanitizeCare,selectHabitatTheme,createCareStore} from '../src/hamster-care.js'
import {solveSleepContact} from '../src/hamster-detailed/sleep-contact.js'
import {readFileSync,existsSync} from 'node:fs'
test('detailed-world memory preserves four-season dig and grain state independently of custom layout and resident data',()=>{
 const s=defaultCare();s.detailedMemory={desert:{stash:15,dig:.43,carried:{[s.residents[0].id]:4}}};const ids=s.residents.map(p=>p.id);let r=selectHabitatTheme(s,'desert');assert.ok(r.ok);r=selectHabitatTheme(s,'forest');assert.equal(r.ok,false);for(const theme of ['rainforest','lake','snow'])assert.ok(selectHabitatTheme(s,theme).ok);r=selectHabitatTheme(s,'custom');assert.ok(r.ok);const next=sanitizeCare(JSON.parse(JSON.stringify(s)));assert.deepEqual(next.residents.map(p=>p.id),ids);assert.deepEqual(next.detailedMemory.desert,s.detailedMemory.desert);assert.equal(next.detailedMemory.forest,undefined)
})
test('contact solver provides a finite conservative sleeping pair placement with no teleporting fallback',()=>{
 const a={id:'a',breed:'golden',color:'gold',fur:'short',scale:.58,x:.045,y:.2,z:0,heading:0},b={id:'b',breed:'golden',color:'gray',fur:'short',scale:.58,x:0,y:.2,z:0,heading:0},plan=solveSleepContact(a,b,()=>.2);assert.ok(plan);assert.ok(plan.distance>0&&plan.distance<.045);assert.ok(plan.axis.every(Number.isFinite));assert.equal(solveSleepContact({...a,x:.25},b,()=>.2),null)
})
test('approved detailed runtime models and anatomy are integrated into the real observation entry, not a second app',()=>{
 const adapter=readFileSync(new URL('../tools/cozy-hamster-observation-adapter.mjs',import.meta.url),'utf8');assert.match(adapter,/mountDetailedTheme\(root,habitatCareSnapshot/);assert.match(adapter,/anatomicalFeeder\.pose\(root,p,h\.left/);assert.match(adapter,/unmountDetailedTheme\(o\.root\)/);const host=readFileSync(new URL('../src/home-detail-models.js',import.meta.url),'utf8');assert.match(host,/createDetailedMotion\(root\.userData\.detailedWorld/);
 for(const name of ['right-xr.glb','fern/fern.gltf','snow_02-diff.webp','sand_01-norm.webp','theme-lake.webp'])assert.ok(existsSync(new URL('../docs/cozy-model-preview/habitat-assets/'+name,import.meta.url)))
})
