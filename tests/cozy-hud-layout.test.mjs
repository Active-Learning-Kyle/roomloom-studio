import test from 'node:test'
import assert from 'node:assert/strict'
import {overlayPosition,overlapArea} from '../src/cozy-hud-layout.js'
import {createLessonLayout,SECOND_ID,PRACTICE_ID,placePracticeTable,practiceGroupMove} from '../src/cozy-tutorial.js'
import {readFileSync} from 'node:fs'
import {sample} from '../src/layout.js'
import {detailedSample} from '../src/home-detail-layout.js'
const rect=(left,top,right,bottom)=>({left,top,right,bottom})
for(const [w,h] of [[390,680],[844,390],[1280,800]])test('safe overlay slots avoid actual controls at '+w+' × '+h,()=>{
 const bounds=rect(10,10,w-10,h-10),size={width:w<500?292:300,height:52}
 const hard=[rect(10,10,w-10,55),rect(w/2-135,61,w/2+135,95),rect(w/2-132,h-54,w/2+132,h-10),rect(10,h-110,142,h-60),rect(w-125,h-110,w-10,h-60)]
 const selected=rect(w*.4,h*.37,w*.68,h*.59)
 const p=overlayPosition(bounds,size,{x:w*.55,y:h*.5},hard,[selected])
 const r=rect(p.x,p.y,p.x+size.width,p.y+size.height)
 assert.ok(r.left>=bounds.left&&r.top>=bounds.top&&r.right<=bounds.right&&r.bottom<=bounds.bottom)
 assert.ok(hard.every(o=>!overlapArea(r,o,8)));assert.equal(p.blocked,0)
})
test('training starts from the saved current layout, not the stock room or rug; changes remain isolated',()=>{
 const base=detailedSample(sample(JSON.parse(readFileSync(new URL('../docs/home.json',import.meta.url),'utf8'))))
 const real=structuredClone(base),rug=real.items.find(i=>i.id===SECOND_ID)
 rug.size=[1.70,2.14,.016];rug.x=2.4;rug.z=1.26;rug.angle=4
 const chair=real.items.find(i=>i.id==='living-sofa');chair.color='#c4c0b8'
 const snapshot=structuredClone(real),training=createLessonLayout(real,base)
 assert.deepEqual(training,real)
 const table=placePracticeTable(training);assert.ok(table);training.items.push(table)
 training.items.find(i=>i.id===SECOND_ID).x-=.1
 assert.deepEqual(real,snapshot)
 assert.equal(real.items.some(i=>i.id===PRACTICE_ID),false)
 assert.ok(practiceGroupMove(training),'a legal displacement exists from the cloned layout')
})
