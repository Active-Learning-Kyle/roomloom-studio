import {test} from 'node:test'
import assert from 'node:assert/strict'
import {statSync,readFileSync} from 'node:fs'
import {OPENING_TIPS,shuffledTips,tipForDevice,TIP_INTERVAL_MS} from '../src/opening-tips.js'

test('loading guides use actual small example images and accurate device-specific tips',()=>{
 assert.ok(OPENING_TIPS.length>=6)
 assert.equal(new Set(OPENING_TIPS.map(t=>t.id)).size,OPENING_TIPS.length)
 let total=0
 for(const tip of OPENING_TIPS){
  for(const touch of [false,true]){
   const t=tipForDevice(tip,touch);assert.ok(t.title&&t.copy&&t.alt)
   const path='docs/opening-build/tips/'+t.image+'.webp'
   assert.ok(statSync(path).size<50_000)
   const b=readFileSync(path);assert.equal(b.subarray(0,4).toString(),'RIFF');assert.equal(b.subarray(8,12).toString(),'WEBP')
  }
  total+=statSync('docs/opening-build/tips/'+tip.image+'.webp').size
 }
 assert.ok(total<250_000)
 assert.match(tipForDevice(OPENING_TIPS.find(t=>t.id==='walk'),false).copy,/WASD/)
 assert.match(tipForDevice(OPENING_TIPS.find(t=>t.id==='walk'),true).copy,/搖桿/)
 assert.ok(TIP_INTERVAL_MS>=5000&&TIP_INTERVAL_MS<=8000)
})
test('each loading session shuffles all tips with no repeats during the first cycle',()=>{
 const low=shuffledTips(OPENING_TIPS,()=>0),high=shuffledTips(OPENING_TIPS,()=>.9999)
 assert.notEqual(low[0].id,high[0].id)
 assert.deepEqual([...low.map(t=>t.id)].sort(),[...high.map(t=>t.id)].sort())
 assert.equal(new Set(low.map(t=>t.id)).size,OPENING_TIPS.length)
 assert.equal(OPENING_TIPS[0].id,'lighting','source deck is not mutated')
})
