import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createItem,fits} from '../src/layout.js'
import {findPlacement,raySupports} from '../src/placement.js'
import {visualHullGeometry} from '../src/photo-shape.js'
import {walkingKey} from '../src/walk.js'
import {acceptedLessonAction,PRACTICE_ID,SECOND_ID,PLANT_ID} from '../src/cozy-tutorial.js'
import {downloadedCatalog} from '../src/catalog.js'
test('physical WASD and fallback key values; grouped lesson requires both objects actually move',()=>{
 for(const key of ['w','a','s','d']){assert.equal(walkingKey({code:'Unidentified',key}), 'Key'+key.toUpperCase());assert.equal(walkingKey({code:'Key'+key.toUpperCase(),key:'Unidentified'}),'Key'+key.toUpperCase())}
 assert.equal(acceptedLessonAction('groupMove','edit',{moved:[PRACTICE_ID]}),false)
 assert.equal(acceptedLessonAction('groupMove','edit',{moved:[PRACTICE_ID,SECOND_ID,PLANT_ID]}),true)
})
test('rotated support plane projects without exact mesh ray hit; constrained placement refuses the wrong surface',()=>{
 const room={id:'r',bounds:[0,0,4,4],height:3},table={...createItem('table','r'),x:2,z:2,y:.006,angle:30,size:[1,.8,.75]},d={kind:'custom',rooms:[room],items:[table]}
 const ray={origin:{x:2,y:3,z:2},direction:{x:0,y:-1,z:0}}
 const hit=raySupports(d,ray)[0];assert.equal(hit.item.id,table.id);assert.equal(hit.face,'top')
 const item=createItem('small','r',{size:[.14,.12,.2]})
 const p=findPlacement(d,item,{room:'r',mount:'top',target:table.id,face:'top',point:{x:2,z:2}})
 assert.equal(p.parent,table.id);assert.ok(Math.abs(p.y-.758)<1e-8);assert.equal(fits(d,p),'')
 assert.equal(findPlacement(d,createItem('sofa','r'),{room:'r',mount:'top',target:table.id,face:'top'}),null)
})
const grid=fn=>Array.from({length:32},(_,y)=>Array.from({length:8},(_,k)=>[0,1,2,3].reduce((b,i)=>b|(fn(k*4+i,y)?1<<i:0),0).toString(16)).join('')).join('')
test('four actual silhouettes create volumetric exterior and visible openings, top view affects geometry',()=>{
 const front=grid((x,y)=>y<8||x<6||x>25),side=grid((x,y)=>y<8||x<6||x>25),top=grid((x,y)=>x<16||y<16),back=front
 const shape=visualHullGeometry({front,side,back,top}),plain=visualHullGeometry({front,side})
 assert.ok(shape.index.count>0&&plain.index.count>0);assert.notEqual(shape.index.count,plain.index.count)
 assert.throws(()=>visualHullGeometry({front,side,back:'0'.repeat(256),top}),/Inconsistent/)
})
test('catalog really contains all 27 downloaded glTF models and protected finish names',()=>{
 const data=fs.readFileSync(new URL('../docs/cozy-model-preview/catalog.glb',import.meta.url)),json=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)).toString())
 assert.equal(data.toString('utf8',0,4),'glTF');assert.equal(json.scenes[0].nodes.length,27)
 assert.deepEqual(json.scenes[0].nodes.map(n=>json.nodes[n].name).sort(),downloadedCatalog.map(i=>i.asset).sort())
 assert.ok(json.materials.some(m=>m.name.startsWith('finish-'))&&json.materials.some(m=>m.name.startsWith('protected-')))
})
