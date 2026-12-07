import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {sample,fits,findSpace} from '../src/layout.js'
import {detailedSample} from '../src/home-detail-layout.js'
import {practiceTable,practicePlant,PRACTICE_ID,SECOND_ID,PLANT_ID,tutorialInputIcon} from '../src/cozy-tutorial.js'
import {findPlacement} from '../src/placement.js'
import {surfacePlane} from '../src/supports.js'
import {shiftGroup} from '../src/organize.js'
import {model} from '../src/models.js'
test('the measured new sample rug is legal and the training round table supports a plant that moves with the selected table and rug',()=>{
 const old=sample(JSON.parse(readFileSync(new URL('../docs/home.json',import.meta.url),'utf8'))),before=JSON.stringify(old)
 const doc=detailedSample(old),rug=doc.items.find(i=>i.id===SECOND_ID),room=doc.rooms.find(r=>r.id==='living')
 assert.equal(JSON.stringify(old),before)
 assert.deepEqual(rug.size,[2.10,2.42,.016]);assert.equal(rug.x-room.bounds[0],2.595);assert.equal(rug.z-room.bounds[1],1.29);assert.equal(rug.angle,0);assert.equal(fits(doc,rug),'')
 const table=findSpace(doc,practiceTable(),'living');assert.ok(table);doc.items.push(table)
 let cylinders=0;model(table).traverse(o=>{if(o.geometry?.type==='CylinderGeometry')cylinders++})
 assert.ok(cylinders>=4)
 const plant=findPlacement(doc,practicePlant(),{room:'living',mount:'top',target:PRACTICE_ID,face:'top'})
 assert.ok(plant);assert.equal(plant.parent,PRACTICE_ID);assert.equal(plant.surfaceId,'top');assert.ok(Math.abs(plant.y-surfacePlane(table,'top').y)<.01);doc.items.push(plant)
 const moved=shiftGroup(doc,new Set([PRACTICE_ID,SECOND_ID]),-.04,0);assert.ok(Array.isArray(moved))
 for(const id of [PRACTICE_ID,SECOND_ID,PLANT_ID])assert.ok(Math.abs(moved.find(i=>i.id===id).x-doc.items.find(i=>i.id===id).x+.04)<1e-7)
})

test('desktop look highlights left mouse and stance right mouse, never on touch or confirmation',()=>{
 assert.equal(tutorialInputIcon('look',false),'mouse-left')
 assert.equal(tutorialInputIcon('stance',false),'mouse-right')
 for(const step of ['look','stance']){assert.equal(tutorialInputIcon(step,true),'hand');assert.equal(tutorialInputIcon(step,false,true),'hand')}
 assert.equal(tutorialInputIcon('select',false),'hand')
})
