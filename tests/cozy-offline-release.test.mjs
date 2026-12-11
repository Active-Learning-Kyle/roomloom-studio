import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {privateOfflineWorker} from '../tools/cozy-detail-offline.mjs'
function worker(){
 const version='18.5-detail25', origin='https://example.test', entry=origin+'/roomloom/cozy-model-preview/', cacheName='cozy-model-preview-'+version
 const content=new Map([[entry+'index.html',new Response('editor.js?v='+version)],[entry+'editor.js',new Response('current editor')],[entry+'cozy-room-piano-slow-loop.mp3',new Response(Uint8Array.from([0,1,2,3,4,5,6,7]),{headers:{'Content-Type':'audio/mp3'}})]])
 let online=true,networkVersion=version,unregistered=false,deleted=false,fetches=[]
 const events={},cache={match:async k=>content.get(k)?.clone(),put:async(k,v)=>content.set(k,v.clone()),addAll:async()=>{}}
 vm.runInNewContext(privateOfflineWorker(version,['index.html','editor.js','cozy-room-piano-slow-loop.mp3']),{
  URL,Response,Request,
  self:{location:{href:entry+'sw.js'},registration:{unregister:async()=>{unregistered=true}},addEventListener:(n,f)=>events[n]=f,clients:{claim:async()=>{}},skipWaiting:async()=>{}},
  caches:{open:async()=>cache,keys:async()=>[cacheName],delete:async k=>{assert.equal(k,cacheName);deleted=true;content.clear()}},
  fetch:async(r,o)=>{fetches.push([r.url,o?.cache]);if(!online)throw Error('offline');return new Response(r.mode==='navigate'?'editor.js?v='+networkVersion:'network editor '+networkVersion)}
 })
 async function raw(path='',mode='navigate',range,method='GET'){
  let result
  events.fetch({request:{method,url:entry+path,mode,headers:new Headers(range?{Range:range}:{})},respondWith:p=>{result=p}})
  return result ? await result : null
 }
 async function request(path,mode){const r=await raw(path,mode);return r?await r.text():'unintercepted'}
 return {request,raw,offline:()=>{online=false},rollback:()=>{networkVersion='18.5-detail22'},state:()=>({unregistered,deleted,fetches})}
}
test('online navigation checks network and offline falls back to the current cached shell and asset',async()=>{
 const w=worker()
 assert.equal(await w.request('?v=18.5-detail25'),'editor.js?v=18.5-detail25')
 assert.equal(w.state().fetches[0][1],'no-cache')
 w.offline()
 assert.equal(await w.request('?v=18.5-detail25'),'editor.js?v=18.5-detail25')
 assert.equal(await w.request('editor.js?v=18.5-detail25','cors'),'current editor')
 assert.equal(w.state().unregistered,false)
})
test('online rollback releases stale scoped worker and uses the old versioned asset from network',async()=>{
 const w=worker();w.rollback()
 assert.equal(await w.request('?v=18.5-detail22'),'editor.js?v=18.5-detail22')
 assert.equal(w.state().unregistered,true);assert.equal(w.state().deleted,true)
 assert.equal(await w.request('editor.js?v=18.5-detail22','cors'),'unintercepted')
 assert.equal(await w.request('editor.js','cors'),'unintercepted')
 // Old controlled pages can still issue fetches until navigation settles.
 // A retired worker must pass everything through rather than recreating its cache.
 assert.equal(w.state().fetches.at(-1)[1],'no-cache')
})

test('offline MP3 requests produce correct 206 ranges and 416 for invalid ranges',async()=>{
 const w=worker();w.offline();
 const r=await w.raw('cozy-room-piano-slow-loop.mp3?v=18.5-detail25','cors','bytes=2-4')
 assert.equal(r.status,206);assert.equal(r.headers.get('Content-Range'),'bytes 2-4/8');assert.equal(r.headers.get('Content-Length'),'3');assert.deepEqual([...new Uint8Array(await r.arrayBuffer())],[2,3,4])
 const suffix=await w.raw('cozy-room-piano-slow-loop.mp3','cors','bytes=-2');assert.equal(suffix.status,206);assert.deepEqual([...new Uint8Array(await suffix.arrayBuffer())],[6,7])
 const head=await w.raw('cozy-room-piano-slow-loop.mp3','cors',null,'HEAD');assert.equal(head.status,200);assert.equal(head.headers.get('Content-Length'),'8');assert.equal((await head.arrayBuffer()).byteLength,0)
 const bad=await w.raw('cozy-room-piano-slow-loop.mp3','cors','bytes=8-9');assert.equal(bad.status,416);assert.equal(bad.headers.get('Content-Range'),'bytes */8')
})

test('release worker precaches the entire approved runtime habitat asset set, not just the hand',()=>{const code=privateOfflineWorker('test',['index.html','editor.js','habitat-assets/right-xr.glb','habitat-assets/ground-diff.webp','habitat-assets/fern/fern.gltf']);assert.match(code,/c\.addAll\(ASSETS\.map/);assert.doesNotMatch(code,/ASSETS\.filter/);assert.match(code,/ground-diff\.webp/)})
