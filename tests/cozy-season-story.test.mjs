import test from 'node:test'
import assert from 'node:assert/strict'
import {seasonIndex,seasonStory,preparationValue} from '../src/cozy-preparation-progress.js'
test('real percent quarters select only one current season, with no extra download time',()=>{
 assert.deepEqual([-1,0,24,25,49,50,74,75,100,120].map(seasonIndex),[0,0,0,1,1,2,2,3,3,3])
 let time=0,timers=[],el={isConnected:true,dataset:{current:'spring'}}
 const story=seasonStory(el,{now:()=>time,delay:(f,ms)=>timers.push({f,at:time+ms}),holdMs:440})
 story.progress(99);assert.equal(el.dataset.current,'spring')
 for(const expected of ['summer','autumn','winter']){const job=timers.shift();time=job.at;job.f();assert.equal(el.dataset.current,expected)}
 story.progress(10);assert.equal(el.dataset.current,'winter');assert.equal(preparationValue({resources:100,core:true,scene:1,interior:true,complete:true}),100)
})
