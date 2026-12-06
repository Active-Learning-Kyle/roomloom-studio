import {test} from 'node:test'
import assert from 'node:assert/strict'
import {shouldStartTutorial,acceptedLessonAction,editFacts,PRACTICE_ID,LESSON_STEPS} from '../src/tutorial.js'
test('first visit starts; replay is explicit; existing users and deep links are not forced',()=>{
 assert.equal(shouldStartTutorial(),true)
 assert.equal(shouldStartTutorial({hasPlan:true}),false)
 assert.equal(shouldStartTutorial({complete:'done'}),false)
 assert.equal(shouldStartTutorial({complete:'pending',hasPlan:true}),true)
 assert.equal(shouldStartTutorial({explicit:true}),false)
 assert.equal(shouldStartTutorial({shared:true}),false)
 assert.equal(shouldStartTutorial({force:true,complete:'done',hasPlan:true}),true)
})
test('tutorial steps require real accepted changes rather than random clicks',()=>{
 const seat={id:PRACTICE_ID,x:1,y:0,z:1,size:[.35,.35,.45],angle:0}
 const before={items:[seat,{id:'monitor',x:0,y:0,z:0,size:[1,1,1],powered:false}]}
 const after=structuredClone(before);after.items[0].x+=.13;after.items[1].powered=true
 let facts=editFacts(before,after)
 assert.deepEqual(facts.moved,[PRACTICE_ID]);assert.deepEqual(facts.interacted,['monitor'])
 assert.equal(acceptedLessonAction('move','edit',facts),true)
 assert.equal(acceptedLessonAction('shape','edit',facts),false)
 assert.equal(acceptedLessonAction('interact','edit',facts),true)
 assert.equal(acceptedLessonAction('select','select','wrong'),false)
 assert.equal(acceptedLessonAction('select','select',PRACTICE_ID),true)
 assert.equal(acceptedLessonAction('save','click',true),false)
 assert.equal(acceptedLessonAction('add','edit',facts),false)
 assert.equal(LESSON_STEPS.length,10)
})
