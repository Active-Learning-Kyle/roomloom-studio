import test from 'node:test'
import assert from 'node:assert/strict'
import {draftActionSurface} from '../src/cozy-hud-layout.js'
const state={pending:true,history:true,requested:true}
test('desktop uses exactly one stable edit action owner with or without inspector',()=>{
 for(const details of [true,false])assert.deepEqual(draftActionSurface({...state,compact:false,details}),{owner:'header',toggle:false,float:false})
})
test('compact property footer and history popover are mutually exclusive',()=>{
 assert.deepEqual(draftActionSurface({...state,compact:true,details:true}),{owner:'inspector',toggle:false,float:false})
 assert.deepEqual(draftActionSurface({...state,compact:true,requested:false}),{owner:'floating',toggle:true,float:false})
 assert.deepEqual(draftActionSurface({...state,compact:true}),{owner:'floating',toggle:true,float:true})
 assert.deepEqual(draftActionSurface({...state,compact:true,dragging:true}),{owner:'none',toggle:false,float:false})
})
test('tutorial targets and fullscreen fallback remain reachable without duplicate buttons',()=>{
 for(const step of ['undo','redo','save'])assert.deepEqual(draftActionSurface({...state,compact:true,lesson:true,step,requested:false}),{owner:'floating',toggle:false,float:true})
 assert.deepEqual(draftActionSurface({...state,compact:false,fullscreen:true}),{owner:'floating',toggle:false,float:true})
 assert.deepEqual(draftActionSurface({...state,compact:true,fullscreen:true,details:true}),{owner:'floating',toggle:false,float:true})
 assert.equal(draftActionSurface({compact:true,pending:false,history:false}).owner,'none')
})
