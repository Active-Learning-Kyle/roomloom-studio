import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {bathShowerFixtureModel,removeLegacyShowerFitting,trimBathWallACBack,BATH_FIXTURE_ANCHOR,BATH_OLD_SHOWER_BOUNDS} from '../src/bath-shower-fixtures.js'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
const sceneBounds=g=>{g.position.set(...BATH_FIXTURE_ANCHOR);g.rotation.y=Math.PI/2;g.updateMatrixWorld(true);return new T.Box3().setFromObject(g)}
test('photo fixture includes real round shower, rail, U hose, valve, tray, pump and display within the existing enclosure',()=>{
 const g=bathShowerFixtureModel(),b=sceneBounds(g),names=g.userData.partNames
 for(const n of ['heater white rounded front','black recessed control window','round shower back','vertical adjustable shower rail','hand shower U-shaped flexible hose','white inlet pipe','blue shutoff lever','shower shelf translucent rounded tray','dark shampoo pump bottle'])assert.ok(names.includes(n),n)
 assert.ok(b.min.x>1.91&&b.max.x<2.79&&b.min.z>=3.0-.001&&b.max.z<3.20&&b.min.y>.16&&b.max.y<2.28)
 let meshes=0;g.traverse(o=>{if(o.isMesh)meshes++});assert.ok(meshes<=25,'static fixture materials merged to control draw calls')
 const stock=JSON.parse(read('docs/home.json')).items.find(i=>i.id==='bath-heater');assert.deepEqual([stock.x,stock.y,stock.z],BATH_FIXTURE_ANCHOR);assert.equal(stock.angle,90)
})
test('only the exact legacy shower fitting primitive is removed from both shell variants, wall meshes remain',()=>{
 for(const file of ['docs/home.glb','docs/walls.glb']){const raw=readFileSync(new URL('../'+file,import.meta.url)),n=raw.readUInt32LE(12),gltf=JSON.parse(raw.subarray(20,20+n)),shell=gltf.nodes.find(n=>n.name==='shell');const root=new T.Group();for(const p of gltf.meshes[shell.mesh].primitives){const a=gltf.accessors[p.attributes.POSITION],coords=new Float32Array(a.count*3);coords.set(a.min,0);coords.set(a.max,3);for(let i=6;i<coords.length;i+=3)coords.set(a.min,i);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(coords,3));root.add(new T.Mesh(g))}const n0=root.children.length;assert.equal(removeLegacyShowerFitting(root),1);assert.equal(root.children.length,n0-1);assert.equal(removeLegacyShowerFitting(root),0)}
})
test('full-height shell replaces rather than overlaps cutaway walls in 3D, while roof, plan and walls toggle are independent',()=>{
 const s=read('src/view.js');assert.match(s,/mode==='inside'\|\|\(mode==='orbit'&&layers.walls\)/);assert.match(s,/cutShell.visible = doc.kind === 'sample' && !fullVisible/);assert.match(s,/fullShell.traverse\(o => o.layers.set\(fullVisible \? 0 : 2\)\)/);assert.match(s,/const roof = mode === 'inside' \|\| \(mode === 'orbit' && layers.ceiling\)/);const a=read('tools/cozy-showcase-adapter.mjs');assert.match(a,/showcaseFullWalls/);assert.match(a,/walls:true,ceiling:false,lights:false/)
})

test('the measured living AC backside is trimmed behind its bathroom wall, not the living-facing shell',()=>{
 const b=new T.Group(),p=new Float32Array(216*3);for(let i=0;i<216;i++)p.set(i%2?[2.7635,2.151,3.014]:[2.2265,1.719,2.774],i*3);const g=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(p,3)),mesh=new T.Mesh(g);b.add(mesh);assert.equal(trimBathWallACBack(b),1);const box=new T.Box3().setFromObject(mesh);assert.ok(Math.abs(box.max.z-2.994)<1e-5&&Math.abs(box.min.z-2.774)<1e-5);assert.equal(trimBathWallACBack(b),0)
})
