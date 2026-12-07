import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFileSync} from 'node:fs'
import {markLampShade,lampShadeBounds,lampShadeHit} from '../src/lamp-shade.js'
import {model} from '../src/models.js'
import {acceptedLessonAction,editFacts,LESSON_STEPS,PRACTICE_ID,SECOND_ID,PLANT_ID} from '../src/cozy-tutorial.js'
import {downloadedCatalog,homePalette,applyCatalogTint} from '../src/catalog.js'
test('actual surveyed lamp shade meshes are marked and their gray poles are not, including after scaling or rotation',async()=>{
 const data=readFileSync(new URL('../docs/home.glb',import.meta.url))
 const {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
 for(const [asset,type] of [['living-lamp','floorLamp'],['bed-lamp','deskLamp']]){
  const lamp=scene.getObjectByName(asset),item={asset,type};assert.ok(lamp)
  markLampShade(lamp,item)
  const parts=[];lamp.traverse(m=>{if(m.isMesh)parts.push(m)})
  const shade=parts.find(m=>m.userData.lampShade),pole=parts.find(m=>!m.userData.lampShade)
  assert.ok(shade&&pole)
  lamp.scale.set(.8,1.2,.75);lamp.rotation.y=.7;lamp.position.add(new T.Vector3(.3,.15,.2));lamp.updateWorldMatrix(true,true)
  const box=lampShadeBounds(lamp,item),shadeBox=new T.Box3().setFromObject(shade)
  assert.deepEqual(box.min.toArray(),shadeBox.min.toArray());assert.deepEqual(box.max.toArray(),shadeBox.max.toArray())
  assert.equal(lampShadeHit(lamp,item,shade,box.getCenter(new T.Vector3())),true)
  assert.equal(lampShadeHit(lamp,item,pole,new T.Box3().setFromObject(pole).getCenter(new T.Vector3())),false)
 }
})
test('built-in lamp models also expose only their real shade for lamp interaction',()=>{
 for(const type of ['deskLamp','floorLamp','ceilingLamp','wallLamp']){
  const item={type,size:[.2,.2,.4]},root=model(item);markLampShade(root,item)
  let shade,pole;root.traverse(m=>{if(m.isMesh){if(m.userData.lampShade)shade=m;else pole=m}})
  assert.ok(shade&&pole,type)
  assert.equal(lampShadeHit(root,item,pole,new T.Box3().setFromObject(pole).getCenter(new T.Vector3())),false)
 }
})
test('table and rug group dragging carries the plant; deletion and history affect only the plant',()=>{
 const a={id:PRACTICE_ID,x:1,y:0,z:0,angle:0,size:[.48,.48,.43]},b={id:SECOND_ID,x:2,y:0,z:0,angle:0,size:[2.1,2.42,.016]},c={id:PLANT_ID,type:'plant',parent:PRACTICE_ID,mount:'top',surfaceId:'top',x:1,y:.43,z:0,angle:0,size:[.19,.19,.24]}
 const all={items:[a,b,c]},withoutPlant={items:[a,b]},moved={items:[{...a,x:1.1},{...b,x:2.1},{...c,x:1.1}]}
 assert.deepEqual(LESSON_STEPS.slice(14,20),['add','multi','groupMove','delete','undo','redo'])
 assert.equal(acceptedLessonAction('groupMove','edit',editFacts(all,moved)),true)
 assert.equal(acceptedLessonAction('groupMove','edit',editFacts(all,{items:[{...a,x:1.1},{...b,x:2.1},c]})),false)
 assert.equal(acceptedLessonAction('add','edit',editFacts(withoutPlant,all)),true)
 assert.equal(acceptedLessonAction('add','edit',editFacts(withoutPlant,{items:[a,b,{...c,parent:undefined,mount:'floor'}]})),false)
 assert.equal(acceptedLessonAction('delete','edit',editFacts(all,withoutPlant)),true)
 assert.equal(acceptedLessonAction('delete','edit',editFacts(all,{items:[a,b,{...c,stored:true}]})),false)
 assert.equal(acceptedLessonAction('delete','edit',editFacts(all,{items:[b]})),false)
 assert.equal(acceptedLessonAction('undo','undo',editFacts(withoutPlant,all)),true)
 assert.equal(acceptedLessonAction('redo','redo',editFacts(all,withoutPlant)),true)
 assert.equal(acceptedLessonAction('undo','undo',editFacts(all,all)),false)
})
test('downloaded furniture palette is explicitly neutral; material finishes change while protected details stay original',()=>{
 const rugs=downloadedCatalog.filter(e=>e.type==='rug')
 assert.ok(rugs.every(e=>e.color===homePalette.rug))
 const color=new T.Color('#ff9999'),body={material:{name:'finish-ruground-carpet',color:color.clone()}},trim={material:{name:'finish-ruground-carpetDarker',color:color.clone()}},keys={material:{name:'protected-computerkeyboard-metalDark',color:color.clone()}}
 assert.equal(applyCatalogTint(body,homePalette.rug),true);assert.equal(body.material.color.getHexString(),homePalette.rug.slice(1))
 assert.equal(applyCatalogTint(trim,homePalette.rug),true);assert.notEqual(trim.material.color.getHexString(),body.material.color.getHexString())
 assert.equal(applyCatalogTint(keys,homePalette.rug),false);assert.equal(keys.material.color.getHexString(),color.getHexString())
})

import {sample} from '../src/layout.js'
import {detailedSample} from '../src/home-detail-layout.js'
import {catalogEntries,catalogKey} from '../src/catalog.js'
import {CATALOG_THUMB_KEYS,CATALOG_THUMB_COLS} from '../src/catalog-thumbs-map.js'
test('all 98 catalog entries use a unique rendered thumbnail, including every basic and home variant',()=>{
 const d=detailedSample(sample(JSON.parse(readFileSync(new URL('../docs/home.json',import.meta.url)))))
 const keys=catalogEntries(d.items).map(catalogKey)
 assert.equal(keys.length,98);assert.equal(CATALOG_THUMB_COLS,8)
 assert.deepEqual(CATALOG_THUMB_KEYS,keys)
 assert.equal(new Set(keys).size,98)
})
test('new stool uses a neutral seat, protected device parts and prior saved colors are unchanged',()=>{
 const mesh={material:{name:'protected-stoolbarsquare-carpet',color:new T.Color('#ff7e85')}}
 assert.equal(applyCatalogTint(mesh,'#c9b591'),false);assert.equal(mesh.material.color.getHexString(),'ff7e85')
 assert.equal(applyCatalogTint(mesh,'#c9b591',true),true);assert.equal(mesh.material.color.getHexString(),'e3d9c5')
 const plant=model({type:'plant',catalogPalette:true});assert.equal(plant.getObjectByName('plant-pot').material.color.getHexString(),'e8e5da')
})
