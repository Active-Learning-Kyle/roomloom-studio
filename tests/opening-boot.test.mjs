import {test} from 'node:test'
import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import * as T from 'three'
import {buildPreviewShell} from '../tools/preview-shell.mjs'
import {openingWidePose,assemblyCamera,assemblyPoses} from '../src/assembly-preview.js'
import {sample,upgradeLights} from '../src/layout.js'
import {upgradeGeometry} from '../src/sample-update.js'
import {readFileSync} from 'node:fs'
test('first-paint preview extracts the real cutaway, stays tiny and tracks exact asset sizes',()=>{
 const d=buildPreviewShell()
 assert.ok(d.vertices>1000&&d.triangles>1000)
 assert.ok(JSON.stringify(d).length<360000)
 assert.equal(Buffer.from(d.coords,'base64').byteLength,d.vertices*6)
 assert.equal(Buffer.from(d.colors,'base64').byteLength,d.vertices*3)
 assert.equal(Buffer.from(d.indices,'base64').byteLength,d.triangles*6)
 for(const [n,size] of Object.entries(d.sizes))assert.equal(size,statSync('docs/'+n).size)
})
test('first paint camera hands off to the native cinematic camera at exactly the same pose',()=>{
 const base=sample(JSON.parse(readFileSync('docs/home.json','utf8'))),doc=upgradeGeometry(upgradeLights(structuredClone(base)),base)
 for(const aspect of [.46,1.6,2.16]){
  assert.deepEqual(openingWidePose(doc.rooms,aspect),assemblyCamera('B',0,assemblyPoses(T,doc,aspect)))
 }
})
