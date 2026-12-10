import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {studioTableTexture,studioShadowTexture,studioFootprints,trackPoint,createStudioShadows} from '../src/hamster-studio.js'
import {hamsterExpression,residentPhase} from '../src/hamster-expression.js'
import {defaultCare,emptyHabitatLayout,previewCatalog,validHabitatLayout} from '../src/hamster-care.js'
test('studio tabletop fades to exact background: no edge or horizon discontinuity',()=>{
 const n=32,m=studioTableTexture(n),d=m.image.data;
 for(const index of [0,n-1,(n-1)*n,n*n-1])assert.deepEqual([...d.slice(index*4,index*4+4)],[232,225,213,255])
 assert.ok(d[((n/2)*n+n/2)*4]<232);m.dispose()
})
test('soft occlusion fades to transparent edges and supports fixed supplies without adding obstacles',()=>{
 const t=studioShadowTexture(32),d=t.image.data;assert.equal(d[3],0);assert.ok(d[((16)*32+16)*4+3]>230)
 const base=emptyHabitatLayout(),l=previewCatalog(previewCatalog(base,'house',2).layout,'wheel',0).layout,before=JSON.stringify(l),list=studioFootprints(l)
 assert.deepEqual(list.map(x=>x.id).sort(),['food','house','water','wheel']);assert.ok(validHabitatLayout(l));assert.equal(JSON.stringify(l),before);t.dispose()
})
test('individual tracking is continuous, stable at rest and capped after a stalled frame',()=>{
 const a=new T.Vector3(),b=new T.Vector3(1,1,0),step=trackPoint(a,b,.016);assert.ok(step.length()>0&&step.length()<.018)
 assert.ok(trackPoint(a,b,3).length()<=.111);assert.deepEqual(trackPoint(b,b,.016).toArray(),b.toArray())
 let cur=a;for(let i=0;i<180;i++)cur=trackPoint(cur,b,1/60);assert.ok(cur.distanceTo(b)<.01)
})
test('observation shadows follow grounded residents and disappear in hand or arranging, disposed on exit',()=>{
 const r=new T.Group(),p=new T.Group();p.name='gray';p.userData.coat='gray';p.position.set(.1,.035,.05);p.scale.setScalar(.58);r.add(p)
 const shadows=createStudioShadows(r,28),l=emptyHabitatLayout(),agents=[{id:'gray',heading:1}]
 shadows.sync(l,agents,null,false);assert.equal(shadows.count,3);const pet=shadows.group.children.at(-1);assert.ok(pet.visible);assert.equal(pet.position.x,.1)
 shadows.sync(l,agents,'gray',false);assert.equal(pet.visible,false);shadows.sync(l,agents,null,true);assert.equal(shadows.group.visible,false)
 shadows.sync(l,[],null,false);assert.equal(shadows.count,2);shadows.dispose();assert.ok(!r.children.includes(shadows.group));assert.ok(r.children.includes(p))
})
test('expression timing is independent by resident, blink and ear animation remain bounded',()=>{
 assert.notEqual(residentPhase('hamster-gray'),residentPhase('hamster-white'))
 let different=0;for(let i=0;i<1000;i++){let t=i*.017,a=hamsterExpression('hamster-gray',t),b=hamsterExpression('hamster-white',t);assert.ok(a.blink>=.08&&a.blink<=1);assert.ok(Math.abs(a.leftEar)<.16);if(Math.abs(a.blink-b.blink)>.05)different++}
 assert.ok(different>5)
})

import {beddingGrainGeometry} from '../src/hamster-bedding-shapes.js'
test('three distinct lightweight bedding shapes: physically folded flakes and curved fibre, not pebbles',()=>{
 for(let i=0;i<3;i++){
  const g=beddingGrainGeometry(i);g.computeBoundingBox();const s=g.boundingBox.getSize(new T.Vector3()),tri=(g.index?.count||g.attributes.position.count)/3
  assert.ok(s.x<.011&&s.y<.005&&s.z<.011);assert.ok(tri<100&&tri>7);if(i<2)assert.ok(s.y>0&&Math.max(s.x,s.z)>3*s.y);g.dispose()
 }
})
