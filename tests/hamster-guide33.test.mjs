import test from 'node:test'
import assert from 'node:assert/strict'
import { waypoints, steer } from '../src/hamster-waypoints.js'
import * as T from 'three'
import {readFileSync} from 'node:fs'

test('a direct command turns and moves on the very first tick, even at 180 degrees',()=>{
 for(const behavior of ['pickup','guide']){
  const a={heading:0,behavior}
  assert.equal(steer(a,Math.PI,0,7),0)
  for(let i=0;i<12;i++)assert.ok(steer(a,Math.PI,1/30,7)>0)
  assert.ok(Math.abs(a.heading-Math.PI)<1e-6)
 }
})

test('third tap retires the first marker, retains physical visits, and rejects invalid taps',()=>{
 const root=new T.Group(),pts=[.02,.08,.04].map(x=>({x,y:0,z:0}))
 const a={x:0,y:0,z:0,heading:0,guideAwaiting:true},visited=[]
 const orders=waypoints({
  find:()=>a,begin:()=>true,cancel:()=>true,
  plan:(_,p)=>p.x>0?{target:[p.x,p.y,p.z]}:null,
  walk:(_,p)=>{visited.push(p.x);return {ok:true,point:p}}
 })
 root.userData.hamsterMotion={get orders(){return orders.state}}
 const code=readFileSync(new URL('../tools/cozy-hamster-observation-adapter.mjs',import.meta.url),'utf8')
 const start=code.indexOf('  function disposeDrop('),end=code.indexOf('  function guideSurface(',start)
 const create=new Function('T','observation','V','clamp', 'let guideMarker;const observationLayer=0,observationCamera=new T.PerspectiveCamera(),cozyReducedMotion=()=>true;'+code.slice(start,end)+';return {markGuide,animateDrops}')
 const ui=create(T,{root},(...args)=>new T.Vector3(...args),T.MathUtils.clamp)
 orders.beginMode('resident')
 for(const p of pts)ui.markGuide(orders.add('resident',p).point,false)
 ui.animateDrops(root)
 const markers=root.children[0].children
 assert.deepEqual(markers.map(d=>d.userData.point.x),[.08,.04])
 assert.deepEqual(markers.map(d=>d.children.at(-1).visible),[false,true])
 assert.equal(orders.add('resident',{x:-1,y:0,z:0}).ok,false)
 assert.equal(orders.state.points.length,3)
 for(const p of pts){Object.assign(a,p);orders.tick(.033);ui.animateDrops(root)}
 assert.deepEqual(visited,pts.map(p=>p.x))
 assert.equal(markers.length,0)
 assert.equal(orders.state,null)
})
