import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {indexedBatchClone} from '../src/hamster-detailed/indexed-batch.js'
import {compactGeometry,chooseAnatomicalLOD,chooseFarLOD} from '../src/anatomical-lod.js'
test('render-only LOD copies every retained skin attribute and all 64 authored keys',()=>{
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,0,1,0,1,1,0],3));g.setAttribute('normal',new T.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3));g.setIndex([0,1,2,1,3,2]);g.morphTargetsRelative=true
 for(const k of ['position','normal'])g.morphAttributes[k]=Array.from({length:64},(_,i)=>new T.Float32BufferAttribute(Array.from({length:12},(_,j)=>i/12+j/29),3))
 g.computeBoundingSphere()
 const out=compactGeometry(g,[1,3,2])
 assert.equal(out.attributes.position.count,3);assert.equal(out.index.count,3);assert.deepEqual(out.boundingSphere,g.boundingSphere);assert.equal(out.morphTargetsRelative,true)
 for(const k of ['position','normal'])for(let i=0;i<64;i++)for(let j=0;j<3;j++){const old=[1,3,2][j];assert.equal(out.morphAttributes[k][i].getX(j),g.morphAttributes[k][i].getX(old));assert.equal(out.morphAttributes[k][i].getY(j),g.morphAttributes[k][i].getY(old));assert.equal(out.morphAttributes[k][i].getZ(j),g.morphAttributes[k][i].getZ(old))}
 assert.equal(g.attributes.position.count,4);g.dispose();out.dispose()
})
test('projected-size quality is stable through zoom boundaries and full detail is forced for close observation',()=>{
 assert.equal(chooseAnatomicalLOD(50,false),true)
 assert.equal(chooseAnatomicalLOD(130,false),false)
 assert.equal(chooseAnatomicalLOD(130,true),true)
 assert.equal(chooseAnatomicalLOD(160,true),false)
 assert.equal(chooseAnatomicalLOD(20,true,true),false)
 assert.equal(chooseAnatomicalLOD(Infinity,true),false)
})

test('tiny tier retains hysteresis and indexed batching preserves the expanded triangle stream',()=>{
 assert.ok(chooseFarLOD(50,false));assert.ok(!chooseFarLOD(85,false));assert.ok(chooseFarLOD(85,true));assert.ok(!chooseFarLOD(100,true))
 const g=new T.SphereGeometry(1,12,8),out=indexedBatchClone(g),expanded=g.toNonIndexed(),expandedOut=out.toNonIndexed()
 assert.deepEqual(expanded.attributes.position.array,expandedOut.attributes.position.array);assert.deepEqual(expanded.attributes.normal.array,expandedOut.attributes.normal.array);assert.deepEqual(expanded.attributes.uv.array,expandedOut.attributes.uv.array)
 assert.ok(out.attributes.position.count<expanded.attributes.position.count)
 const non=expanded.clone(),reindexed=indexedBatchClone(non)
 assert.deepEqual(reindexed.toNonIndexed().attributes.position.array,non.attributes.position.array)
})
