import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {hamsterCageModel} from '../src/home-detail-models.js'
import {setDropDoor,syncCatalogVisuals} from '../src/hamster-catalog-models.js'
import {emptyHabitatLayout} from '../src/hamster-care.js'
import {ACRYLIC} from '../src/hamster-acrylic-enclosure.js'
import {CAGE_SIZE} from '../src/home-detail-layout.js'
const v=(x,y,z)=>new T.Vector3(x,y,z)
const bounds=o=>new T.Box3().setFromObject(o,true)
test('premium clear rounded acrylic shell fits the original measured shelf and two sculpted stands actually support the tray',()=>{
 const root=hamsterCageModel();root.updateMatrixWorld(true);const shell=root.getObjectByName('Carnival Village enclosure'),b=bounds(root),base=bounds(shell.getObjectByName('seamless ivory rounded base'))
 assert.ok(b.max.x-b.min.x<=CAGE_SIZE[0]+.003);assert.ok(b.max.z-b.min.z<=CAGE_SIZE[1]+.004);assert.ok(b.max.y-b.min.y<=CAGE_SIZE[2]+.003)
 const supports=['left sculpted pedestal stand','right sculpted pedestal stand'].map(n=>shell.getObjectByName(n))
 for(const s of supports){assert.ok(s);const sb=bounds(s);assert.ok(Math.abs(sb.min.y)<.0003);assert.ok(sb.max.y>=base.min.y);assert.equal(s.children.filter(o=>o.name==='silicone rounded contact foot').length,2)}
 assert.ok(supports[0].position.x<-.15&&supports[1].position.x>.15)
 let corners=0;shell.traverse(o=>{if(o.name==='seamless rounded acrylic corner')corners++});assert.equal(corners,4)
})
test('single acrylic door has a real clear opening, two attached bottom hinges and a continuous downward pivot',()=>{
 const root=hamsterCageModel();syncCatalogVisuals(root,emptyHabitatLayout());const door=root.getObjectByName('habitat-drop-door'),surround=root.getObjectByName('one-piece clear acrylic front with actual door opening')
 assert.ok(door&&surround);assert.equal(root.getObjectByName('transparent front').visible,false)
 const panel=door.getObjectByName('single full-view acrylic drop door clear solid sheet');assert.ok(panel.children.length>=2&&panel.children.every(m=>m.material.transparent));assert.equal(door.children.filter(x=>x.name==='moving door hinge leaf').length,2)
 const seam=door.getObjectByName('drop door seam');assert.ok(seam&&seam.material.opacity>.6)
 assert.ok(Math.abs(door.position.z-ACRYLIC.pivotZ)<1e-9)
 const ray=new T.Raycaster(v(0,.12,.35),v(0,0,-1),0,.22)
 setDropDoor(root,0);root.updateMatrixWorld(true);assert.ok(ray.intersectObject(panel,true).length>0);assert.equal(ray.intersectObject(surround,true).length,0)
 setDropDoor(root,1);root.updateMatrixWorld(true);assert.equal(ray.intersectObject(panel,true).length,0);const open=bounds(panel);assert.ok(Math.abs(open.max.y-ACRYLIC.pivotY)<.003);assert.ok(open.max.z>.327)
 for(let i=0;i<=80;i++){setDropDoor(root,i/80);assert.equal(door.position.y,ACRYLIC.pivotY);assert.ok(Math.abs(door.rotation.x-i/80*Math.PI/2)<1e-9)}
 setDropDoor(root,0);assert.equal(door.rotation.x,0)
})

test('acrylic shell and door support the house editor single-material template clone contract',()=>{
 const root=hamsterCageModel().clone(true)
 const shell=root.getObjectByName('Carnival Village enclosure'),door=root.getObjectByName('habitat-drop-door')
 let count=0
 for(const group of [shell,door])group.traverse(m=>{if(!m.isMesh)return;assert.ok(m.material.isMaterial&&!Array.isArray(m.material));const original=m.material;m.material=m.material.clone();assert.notEqual(m.material,original);assert.equal(m.material.opacity,original.opacity);count++})
 assert.ok(count>20)
})
