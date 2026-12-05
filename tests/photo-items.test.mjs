import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
import { photoItem } from '../src/photo-dialog.js'
import { silhouette, foregroundMask } from '../src/images.js'
import { model } from '../src/models.js'
import { sample, createItem, fits, validDoc } from '../src/layout.js'
import { upgradeGeometry } from '../src/sample-update.js'

function tablePhoto() {
  const width=100,height=100,data=new Uint8ClampedArray(width*height*4).fill(255)
  for(let y=10;y<90;y++) for(let x=10;x<90;x++) {
    if (y>17 && x>16 && x<83) continue
    data.set([96,61,33,255],(y*width+x)*4)
  }
  return {width,height,getContext:()=>({getImageData:()=>({data})})}
}
test('table photo yields measured slab and usable space below, round and silhouette meshes match input dimensions',()=>{
  const analysis=silhouette(tablePhoto())
  assert.equal(analysis.color,'#603d21')
  assert.equal(analysis.topThickness,.1)
  const room={id:'r',bounds:[0,0,3,3],height:2.5,name:'r'}
  const props=photoItem('table',analysis,[1,.7,.8],analysis.color,'table')
  const desk={...createItem('table','r',props),x:1.5,z:1.5}
  const doc={version:1,kind:'custom',name:'photo',rooms:[room],items:[desk]}
  const box={...createItem('small','r',{size:[.15,.15,.3]}),x:1.5,z:1.5}
  assert.equal(fits(doc,box),'')
  assert.ok(fits(doc,{...box,x:1.92,z:1.787}))
  assert.ok(fits(doc,{...box,y:.7}))
  for(const kind of ['round','outline','table','box','cabinet']){
    const spec=photoItem(kind,analysis,[.5,.42,.75],analysis.color,kind)
    const mesh=model(spec)
    mesh.scale.set(.5,.75,.42)
    const size=new T.Box3().setFromObject(mesh).getSize(new T.Vector3())
    for(const [k,v] of [['x',.5],['y',.75],['z',.42]])assert.ok(Math.abs(size[k]-v)<.00001,kind)
    assert.ok(validDoc({...doc,items:[createItem(spec.type,'r',spec)]}))
    if(kind==='cabinet')assert.ok(mesh.getObjectByName('hinge-neg-left'))
  }
})
test('existing vanity keeps its edited placement and colour; new mirror travels with it, migration runs once',()=>{
  const base=sample(JSON.parse(fs.readFileSync(new URL('../docs/home.json',import.meta.url))))
  const d=structuredClone(base)
  d.geometryRevision=6
  d.items=d.items.filter(i=>!['bed-vanity-mirror','bed-vanity-chair'].includes(i.id))
  const desk=d.items.find(i=>i.id==='bed-desk')
  Object.assign(desk,{stored:true,x:1.05,z:-1.9,angle:90,name:'自己的桌',color:'#abcdef'})
  upgradeGeometry(d,base)
  const mirror=d.items.find(i=>i.id==='bed-vanity-mirror')
  assert.equal(desk.name,'自己的桌')
  assert.equal(desk.color,'#abcdef')
  assert.equal(mirror.parent,desk.id)
  assert.equal(mirror.stored,true)
  assert.equal(mirror.angle,90)
  const stockDesk=base.items.find(i=>i.id==='bed-desk'),stockMirror=base.items.find(i=>i.id==='bed-vanity-mirror')
  assert.ok(Math.abs(mirror.x-(desk.x+(stockMirror.z-stockDesk.z)*desk.size[1]/stockDesk.size[1]))<.0001)
  const once=structuredClone(d)
  upgradeGeometry(d,base)
  assert.deepEqual(d,once)
})

test('photo background mask respects alpha and side silhouettes produce bounded editable meshes',()=>{
  const photo=tablePhoto(), mask=foregroundMask(photo)
  assert.equal(mask[0],0);assert.equal(mask[10*100+10],1)
  const rgba=photo.getContext().getImageData().data
  rgba[3]=0
  assert.equal(foregroundMask(photo)[0],0)
  const profile=[[.4,0],[.1,.5],[.3,1],[.7,1],[.9,.5],[.6,0]]
  const side=[[.35,0],[.25,.5],[.4,1],[.6,1],[.75,.5],[.65,0]]
  const r={id:'r',name:'r',bounds:[0,0,4,4],height:2.8}
  const spec=photoItem('outline',{profile,sideProfile:side,backProfile:profile},[.4,.3,.7],'#889966','vase')
  assert.equal(spec.photoShape,'multi')
  assert.deepEqual(spec.sideProfile,side)
  const item=createItem(spec.type,'r',spec)
  assert.ok(validDoc({version:1,kind:'custom',name:'photo',rooms:[r],items:[item]}))
  const mesh=model(spec);mesh.scale.set(.4,.7,.3)
  const size=new T.Box3().setFromObject(mesh).getSize(new T.Vector3())
  for(const [k,v] of [['x',.4],['y',.7],['z',.3]])assert.ok(Math.abs(size[k]-v)<1e-5)
})
test('new shelf, pedestal and stool templates support objects on their actual surfaces',()=>{
  for(const kind of ['openShelf','roundTable','stool']){
    const spec=photoItem(kind,{topThickness:.08},[.7,.5,.8],'#a78b71',kind)
    const room={id:'r',bounds:[0,0,4,4],height:2.5,name:'r'}
    const furniture=createItem(spec.type,'r',{...spec,x:1.6,z:1.6})
    const mesh=model(spec);mesh.scale.set(.7,.8,.5)
    const size=new T.Box3().setFromObject(mesh).getSize(new T.Vector3())
    assert.ok(Math.abs(size.y-.8)<1e-5)
    const doc={version:1,kind:'custom',name:'photo',rooms:[room],items:[furniture]}
    assert.ok(validDoc(doc));assert.equal(fits(doc,furniture),'')
    assert.ok(spec.faces.length>=1)
    if(kind==='openShelf')assert.equal(spec.faces.length,3)
  }
})
