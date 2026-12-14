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
test('slow artwork transitions follow real progress and completion is never delayed for the artwork',()=>{
 let time=0,jobs=[],el={isConnected:true,dataset:{current:'spring'}},changes=[]
 const story=seasonStory(el,{now:()=>time,delay:(f,ms)=>jobs.push({f,at:time+ms}),onChange:s=>changes.push(s)})
 story.progress(24);assert.equal(story.current,'spring')
 story.progress(26);assert.equal(story.current,'spring');assert.equal(jobs[0].at,1800)
 time=1800;jobs.shift().f();assert.equal(story.current,'summer')
 time=1900;story.progress(76);assert.equal(story.current,'summer')
 time=1950;story.progress(100);assert.equal(story.current,'winter')
 time=3600;jobs.shift().f();assert.equal(story.current,'winter')
 assert.deepEqual(changes,['spring','summer','winter'])
})
test('reduced motion selects true progress without waiting',()=>{
 const el={isConnected:true,dataset:{}}
 const story=seasonStory(el,{holdMs:0,delay:()=>{throw Error('No waiting in reduced motion')}})
 story.progress(55);assert.equal(story.current,'autumn')
 story.progress(100);assert.equal(story.current,'winter')
})
