import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {splitInputTemplates,reviseWindowUnits,roomCurtainModel,WINDOW_AC} from '../src/stock-mesh-revisions.js'
import {legacyInputBase,splitInputObjects} from '../src/input-split.js'
import {sample,fits,validDoc} from '../src/layout.js'
import {upgradeGeometry} from '../src/sample-update.js'
import {shiftGroup} from '../src/organize.js'
const base=()=>sample(JSON.parse(fs.readFileSync(new URL('../docs/home.json',import.meta.url))))
const get=(d,id)=>d.items.find(i=>i.id===id)
const near=(a,b,e=.001)=>assert.ok(Math.abs(a-b)<e,a+' != '+b)
async function mesh(path){
 const b=fs.readFileSync(new URL('../docs/'+path,import.meta.url))
 return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene
}
test('the keyboard, mouse and desk mat are separate real mesh templates and group-move with the monitor',async()=>{
 const doc=base(),root=await mesh('home.glb'),templates=new Map(root.children.map(o=>[o.name,o]))
 splitInputTemplates(templates)
 for(const id of ['living-input','living-mouse','closet-input','closet-mouse','closet-mat']){
   const i=get(doc,id),s=new T.Box3().setFromObject(templates.get(id)).getSize(new T.Vector3())
   ;[s.x,s.z,s.y].forEach((x,k)=>near(x,i.size[k]));assert.equal(fits(doc,i),'')
 }
 const ids=['living-monitor','living-input','living-mouse'],moved=shiftGroup(doc,new Set(ids),.02,0)
 assert.ok(Array.isArray(moved));for(const id of ids){near(moved.find(i=>i.id===id).x,get(doc,id).x+.02);near(moved.find(i=>i.id===id).z,get(doc,id).z)}
 assert.equal(typeof shiftGroup(doc,new Set(ids),10,0),'string')
 assert.ok(validDoc(doc))
})
test('existing combined input set migrates once and retains saved personal position, scale and colour',()=>{
 const b=base(),d=legacyInputBase(b);delete d.inputRevision
 const old=get(d,'living-input');old.color='#123456';old.x-=.02
 upgradeGeometry(d,b);near(get(d,'living-input').x,old.x);assert.equal(get(d,'living-mouse').color,'#123456')
 assert.equal(d.inputRevision,1);const after=structuredClone(d);upgradeGeometry(d,b);assert.deepEqual(d,after)
})
test('both shells remove the old bedroom units and copy the same living-room geometry onto the right window side',async()=>{
 const cut=await mesh('home.glb'),full=await mesh('walls.glb')
 for(const r of [cut.getObjectByName('architecture'),full.getObjectByName('shell')]){
   const result=reviseWindowUnits(r);assert.ok(result.removed>0&&result.copied>=4)
   for(const info of Object.values(WINDOW_AC.rooms)){near(info.center[0]+WINDOW_AC.body[0]/2,info.window[1]-.03,.004)}
 }
 for(const id of ['bed-curtain','closet-curtain']){
  const i=get(base(),id),g=roomCurtainModel(i),info=WINDOW_AC.rooms[i.room],closed=g.getObjectByName('curtain-closed')
  assert.equal(closed.children.length,2);const low=new T.Box3().setFromObject(closed.children[1]);assert.ok(low.max.y+i.y<=info.bottom-.03)
  assert.ok(g.getObjectByName('curtain-open').children.length>0)
 }
})
test('same stock plant dimensions and footprint; plumbing fixtures cannot move but appliances remain editable',()=>{
 const d=base(),a=get(d,'living-plant'),b=get(d,'kitchen-plant')
 assert.deepEqual(a.size,b.size);assert.deepEqual(a.foot.slice(2),b.foot.slice(2));assert.equal(fits(d,b),'')
 for(const id of ['fixed-0','fixed-4','fixed-3','fixed-6','fixed-5'])assert.equal(get(d,id).fixed,true,id)
 for(const id of ['kitchen-washer','kitchen-fridge','living-tv-screen','living-tv'])assert.ok(!get(d,id).fixed,id)
})
