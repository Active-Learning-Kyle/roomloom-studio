import {test} from 'node:test'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {DETAIL_KITCHEN_HINGES,SINK_DOOR_KEYS,SINK_BAY,sinkLeafBounds,sinkDoorBlocked,detailKitchenHingeYaw,leafSweepRect,leafClearance} from '../src/detail-kitchen-hinges.js'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {sample,validDoc,fits,doorBlocked,showerPanelBlocked} from '../src/layout.js'
import {SHOWER_KEYS} from '../src/shower-layout.js'
import {BED_MEASURED,CLOSET_MEASURED,measuredBedroomFrames,measuredDetailBeams,detailWallObstacles,detailedSample,quarterRugOverlap,projectorSolids,SCREEN_ID,CAGE_ID,CAGE_SIZE,VANITY_SIZE,BOX_SIZE,DETAIL_BEAMS} from '../src/home-detail-layout.js'
import {hamsterCageModel,projectorModel,setProjectorFraction,quarterMatModel,vanityModel,makeupBoxModel,installSinkDoubleDoors,expandBedroomArchitecture,installDetailArchitecture,cornerCabinetModel,rehingeDetailLeaf,updateHamster} from '../src/home-detail-models.js'
import {safeHamsterPoint,createHamsterMotion,HAMSTER_RADIUS} from '../src/hamster-motion.js'
const original=sample(JSON.parse(readFileSync(new URL('../docs/home.json',import.meta.url))))
const doc=detailedSample(original),get=id=>doc.items.find(i=>i.id===id)
const bounds=mesh=>new T.Box3().setFromObject(mesh)
test('detail preview creates only a new base with measured bedroom/closet, does not mutate previous saved plan, keeps all old IDs',()=>{
 assert.equal(original.detailRevision,undefined);assert.equal(original.items.some(i=>i.id===CAGE_ID),false)
 assert.ok(validDoc(doc));assert.deepEqual(doc.rooms.filter(r=>!['bed','closet'].includes(r.id)),original.rooms.filter(r=>!['bed','closet'].includes(r.id)));assert.deepEqual(doc.rooms.find(r=>r.id==='bed').bounds,BED_MEASURED.bounds);assert.deepEqual(doc.rooms.find(r=>r.id==='closet').bounds,CLOSET_MEASURED.bounds);assert.ok(original.items.every(i=>get(i.id)))
 assert.equal(doc.items.filter(i=>i.id==='fixed-7').length,1)
 assert.ok(get('fixed-7').y>2.3195);assert.ok(get('fixed-7').y+get('fixed-7').size[2]<=2.7)
 assert.deepEqual(get('bed-desk').size,[.660,.420,.750])
 assert.equal(get('bed-desk').angle,90);assert.ok(get('bed-desk').x-get('bed-desk').size[1]/2>-.05)
 assert.equal(get('bed-makeup-box').parent,'bed-desk')
 assert.ok(get('bed-makeup-box').size[2]<.16)
 assert.equal(get('bed-vanity-mirror').parent,'bed-makeup-box')
 assert.ok(get('bed-vanity-mirror').size[1]>get('bed-vanity-mirror').size[2])
 assert.equal(get('bed-lamp').parent,'bed-makeup-box')
 for(const id of ['bed-desk','bed-makeup-box','bed-lamp','bed-fan','bed-cosmetics','bed-vanity-mirror','bed-vanity-chair','bed-frame-a','bed-frame-b','living-rack',CAGE_ID,SCREEN_ID,'kitchen-rug','bath-stool','fixed-5','fixed-7'])assert.equal(fits(doc,get(id)), '',id)
 assert.equal(get(CAGE_ID).parent,'living-rack');assert.equal(get(CAGE_ID).surfaceId,'cage-shelf')
})
test('new beams are real structural obstacles only in the detail preview; rod mounting faces are exact',()=>{
 assert.equal(detailWallObstacles(original,'hall').length,0);assert.equal(detailWallObstacles(doc,'hall').length,2)
 for(const b of DETAIL_BEAMS)assert.ok(b.min.every((v,k)=>v<b.max[k]))
 const beam=DETAIL_BEAMS.find(b=>b.id==='hall-kitchen-head')
 assert.equal(beam.min[2],4.752);assert.ok(beam.min[1]<2.423&&beam.max[1]>2.423)
 assert.ok(beam.min[0]<.57&&beam.max[0]>.57)
 assert.ok(detailWallObstacles(doc,'bed').some(o=>o.id==='bed-window-pier'))
})
test('toilet is ten centimetres closer to the glass, with safe positive gap and both shower leaves and all room doors usable',()=>{
 assert.ok(Math.abs((original.items.find(i=>i.id==='fixed-5').z-get('fixed-5').z)-.10)<.00001)
 const gap=get('fixed-5').z-get('fixed-5').size[1]/2-4.024
 assert.ok(gap>.04&&gap<.08)
 for(const key of SHOWER_KEYS)assert.equal(showerPanelBlocked(doc,get('fixed-6'),key),'')
 for(const id of ['fixed-13','fixed-14','fixed-15','fixed-16','fixed-17'])assert.equal(doorBlocked(doc,get(id)),'',id)
})
test('quarter mat is a 90 degree floor sector with UV and respects the empty curved corner',()=>{
 const r=get('kitchen-rug'),g=quarterMatModel(),b=bounds(g)
 assert.ok(Math.abs(b.max.x-b.min.x-.80)<.001&&Math.abs(b.max.z-b.min.z-.80)<.001)
 assert.ok(g.children[0].geometry.getAttribute('uv'))
 const item=(x,z)=>({x:r.x+x,z:r.z+z,size:[.04,.04,.2],angle:0})
 assert.equal(quarterRugOverlap(item(-.37,-.37),r),false)
 assert.equal(quarterRugOverlap(item(.34,.34),r),true);assert.equal(quarterRugOverlap(item(0,0),r),true)
 assert.equal(quarterRugOverlap(item(.6,0),r),false)
})
test('projector cloth and bottom stay physically attached to the same fixed roll throughout every fraction',()=>{
 const g=projectorModel(),cloth=g.getObjectByName('screen-fabric'),bar=g.getObjectByName('screen-weight'),id=get(SCREEN_ID)
 assert.equal(id.open,false);assert.equal(cloth.visible,false);assert.equal(cloth.material.color.getHexString(),'a9aaa7')
 for(let k=0;k<=100;k++){
  const f=k/100;setProjectorFraction(g,f)
  assert.ok(Math.abs(cloth.position.y+cloth.geometry.parameters.height*cloth.scale.y/2-1.267)<.001)
  assert.ok(bar.position.y>=0&&bar.position.y<1.267);assert.equal(cloth.visible,f>.005)
 }
 assert.equal(projectorSolids(id).length,1);assert.equal(projectorSolids({...id,open:true}).length,2)
})
test('corner cabinet has a real left-hinged free edge and opens towards the aisle, not into the carcass',()=>{
 const g=cornerCabinetModel(),pivot=g.getObjectByName('hinge-neg-kitchen-fan-cabinet-1')
 assert.ok(pivot);assert.ok(g.children.some(i=>i.name==='interior shelf'))
 const v=new T.Vector3(0,0,.437),closed=v.clone().add(pivot.position)
 pivot.rotation.y=-Math.PI*.43;g.updateMatrixWorld(true);const open=pivot.localToWorld(v.clone())
 assert.ok(open.x<closed.x-.40&&open.z<closed.z)
})
test('two adult sculpted hamsters and the actual connected tunnel fit the existing cage',()=>{
 const g=hamsterCageModel(),pets=['gray','white'].map(coat=>g.getObjectByName('hamster-'+coat))
 assert.ok(g.getObjectByName('lavender-wheel'));assert.ok(g.getObjectByName('open-bore acrylic tube'));assert.equal(g.getObjectByName('hamster-gold'),undefined);assert.ok(g.getObjectByName('wood-shavings'))
 const b=bounds(g),v=b.getSize(new T.Vector3());assert.ok(v.x<=CAGE_SIZE[0]+.005&&v.y<=CAGE_SIZE[2]+.005&&v.z<=CAGE_SIZE[1]+.005)
 for(const p of pets){assert.ok(p);assert.ok(p.getObjectByName('continuous-sculpted-fur-body').geometry.index.count===2976*3)}
 const d=g.getObjectByName('transparent front');assert.ok(d.material.transparent)
 for(let n=0;n<600;n++){const s=updateHamster(g,.065);for(const a of s.agents){assert.ok(a.wheelPhase||a.tube||safeHamsterPoint(a.x,a.z,a.radius));assert.ok(Number.isFinite(a.y))}}
})
test('virtual hamster alternates walking and rest, changes directions, never teleports or leaves its safe floor area',()=>{
 for(const seed of [1,2,3,601,999]){
  const move=createHamsterMotion(seed),seen=new Set();let prev=move.advance(0),walk=0,rest=0
  for(let n=0;n<8000;n++){
   const dt=n%8===0?3:.043,p=move.advance(dt)
   assert.ok(safeHamsterPoint(p.x,p.z));assert.ok(Math.hypot(p.x-prev.x,p.z-prev.z)<=.0101)
   seen.add([p.x.toFixed(2),p.z.toFixed(2)].join(','));if(p.walking)walk++;else rest++
   prev=p
  }
  assert.ok(seen.size>100&&walk>500&&rest>500)
 }
})
import {preparationValue} from '../src/cozy-preparation-progress.js'
test('one preparation bar reflects independently completed resources, rendered layout and interior, never falsely reaches 100%',()=>{
 assert.equal(preparationValue({resources:0}),0)
 assert.equal(preparationValue({resources:100}),35)
 assert.equal(preparationValue({resources:65,core:true,scene:.20}),42)
 assert.ok(preparationValue({resources:65,core:true,scene:.8})>preparationValue({resources:65,core:true,scene:.2}))
 assert.equal(preparationValue({resources:100,core:true,scene:1,interior:false}),95)
 assert.equal(preparationValue({resources:100,core:true,scene:1,interior:true}),99)
 assert.equal(preparationValue({resources:100,core:true,scene:1,interior:true,complete:true}),100)
 assert.notEqual(preparationValue({resources:90,core:true,scene:1,interior:true,complete:true}),100)
})
test('lowering the screen has real clearance and refuses a new object through its fabric',()=>{
 const i={...get(SCREEN_ID),open:true};i.solids=projectorSolids(i);assert.equal(fits(doc,i),'')
 const obstacle={id:'temporary-obstacle',name:'tall test object',type:'cabinet',room:'living',x:i.x,z:i.z+.02,y:0,size:[.30,.09,1.5],angle:0,mount:'floor'}
 assert.match(fits({...doc,items:[...doc.items,obstacle]},i),/tall test object/)
})
test('rechecked vanity geometry, low box and nested supports match their real measured-model envelopes',()=>{
 const desk=get('bed-desk'),box=get('bed-makeup-box'),lamp=get('bed-lamp'),mirror=get('bed-vanity-mirror')
 assert.deepEqual(VANITY_SIZE,[.660,.420,.750])
 const physical=bounds(vanityModel()).getSize(new T.Vector3());for(const [axis,size] of [['x',.660],['z',.420],['y',.750]])assert.ok(Math.abs(physical[axis]-size)<1e-6,axis+' actual physical mesh '+physical[axis])
 for(const [obj,size] of [[vanityModel(),VANITY_SIZE],[makeupBoxModel(),BOX_SIZE]]){
  const b=bounds(obj),e=b.getSize(new T.Vector3());assert.ok(Math.abs(e.x-size[0])<.004);assert.ok(Math.abs(e.z-size[1])<.004);assert.ok(Math.abs(e.y-size[2])<.004)
 }
 assert.ok(Math.abs(desk.x-desk.size[1]/2-(-.02))<1e-8)
 const bed=get('bed-bed');assert.deepEqual(bed.size,original.items.find(i=>i.id==='bed-bed').size);assert.ok(Math.abs(bed.z-bed.size[1]/2-BED_MEASURED.bounds[1]-.67)<1e-8);assert.ok(Math.abs(bed.z-bed.size[1]/2-(desk.z+desk.size[0]/2)-.005)<1e-8);assert.ok(Math.abs(desk.z-desk.size[0]/2-BED_MEASURED.bounds[1]-.005)<1e-8)
 assert.equal(box.parent,desk.id);assert.ok(Math.abs(box.y-(desk.y+desk.size[2]+.002))<1e-8)
 for(const i of [lamp,mirror]){assert.equal(i.parent,box.id);assert.ok(Math.abs(i.y-(box.y+box.size[2]+.002))<1e-8)}
 assert.equal(get('bed-fan').angle,90)
 for(const id of ['bed-desk','bed-makeup-box','bed-lamp','bed-vanity-mirror','bed-fan','bed-cosmetics','bed-vanity-chair'])assert.equal(fits(doc,get(id)),'',id)
 assert.ok(Math.abs(desk.x+desk.size[1]/2-.4)<1e-8)
 const chair=get('bed-vanity-chair');assert.ok(chair.x-chair.size[0]/2>desk.x+desk.size[1]/2)
})

test('the three reference-corrected cabinet pivots retain closed leaf geometry and clear their adjacent doors through the entire independent travel',async()=>{
 globalThis.ProgressEvent ||= class ProgressEvent{constructor(t,p){Object.assign(this,p)}}
 const bytes=readFileSync(new URL('../docs/home.glb',import.meta.url))
 const glb=(await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene
 const map=new Map(glb.children.map(n=>[n.name,n]))
 const corner=cornerCabinetModel();corner.position.set(2.2625,1.74,5.219);map.set('kitchen-fan-cabinet',corner)
 const rect=b=>[b.min.x,b.min.z,b.max.x,b.max.z],leaves=[]
 for(const [key,spec] of Object.entries(DETAIL_KITCHEN_HINGES).filter(([k])=>!SINK_DOOR_KEYS.includes(k))){
  const r=map.get(spec.asset),part=r.getObjectByName(key);r.updateMatrixWorld(true);const before=bounds(part)
  const hinge=rehingeDetailLeaf(r,key),after=bounds(hinge)
  assert.ok(before.min.distanceTo(after.min)<1e-6&&before.max.distanceTo(after.max)<1e-6)
  const p=hinge.getWorldPosition(new T.Vector3())
  assert.ok(Math.abs(p.x-after[spec.x].x)<1e-6&&Math.abs(p.z-after[spec.z].z)<1e-6)
  const yaw=detailKitchenHingeYaw(key,true)
  leaves.push({rect:rect(after),pivot:[p.x,p.z],yaw})
  assert.equal(detailKitchenHingeYaw(key,false),0)
 }
 const [a,b,c]=leaves,sweep=(o,i)=>leafSweepRect(o.rect,o.pivot,o.yaw*i/100)
 const fixed=rect(bounds(corner.getObjectByName('fixed corner infill')))
 const fixedPoly=leafSweepRect(fixed,[0,0],0)
 const adjacentA=leafSweepRect(rect(bounds(map.get('fixed-9').getObjectByName('hinge-pos-fixed-9-7'))),[0,0],0)
 const adjacentC=leafSweepRect(rect(bounds(map.get('fixed-11').getObjectByName('hinge-neg-fixed-11-1'))),[0,0],0)
 let min=Infinity
 for(let i=0;i<=100;i++){
  const A=sweep(a,i),B=sweep(b,i),C=sweep(c,i)
  assert.ok(leafClearance(A,fixedPoly)>0)
  assert.ok(leafClearance(B,fixedPoly)>0)
  assert.ok(leafClearance(A,adjacentA)>0)
  assert.ok(leafClearance(C,adjacentC)>0)
  assert.ok(C.every(p=>p[0]<2.52&&p[1]<=c.rect[3]+1e-6))
  for(let j=0;j<=100;j++)min=Math.min(min,leafClearance(A,sweep(b,j)))
 }
 assert.ok(min>.004,'minimum separation '+min)
})

test('measured room shell transforms have exact inner bounds and preserve the adjacent living room and partition',async()=>{
 globalThis.ProgressEvent ||= class ProgressEvent{constructor(t,p){Object.assign(this,p)}}
 const load=async f=>{const b=readFileSync(new URL('../docs/'+f,import.meta.url));return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene}
 const glb=await load('home.glb'),floor=glb.getObjectByName('shell'),walls=glb.getObjectByName('architecture')
 const before=bounds(floor.getObjectByName('mesh_0_23'))
 expandBedroomArchitecture(floor,'cutFloor');expandBedroomArchitecture(walls,'cutWalls')
 const b=bounds(floor.getObjectByName('mesh_0_7')),c=bounds(floor.getObjectByName('mesh_0_5'))
 const near=(a,b)=>assert.ok(Math.abs(a-b)<.00001,a+' versus '+b)
 near(b.min.x,-.165);near(b.max.x,1.635);near(b.min.z,-3.45);near(b.max.z,-.1)
 near(c.min.x,1.735);near(c.max.x,3.635);near(c.min.z,-3.45);near(c.max.z,-.1)
 assert.deepEqual(bounds(floor.getObjectByName('mesh_0_23')),before)
 const frame=bounds(walls.getObjectByName('mesh_1_16'));near(frame.min.z,-.1);near(frame.max.z,.05)
 const win=bounds(walls.getObjectByName('mesh_1_19'));near(win.min.z,-3.4955)
 const full=(await load('walls.glb')).getObjectByName('shell')
 const oldClosetWindow=bounds(full.getObjectByName('mesh_0_23'))
 installDetailArchitecture(full)
 const fullFloor=bounds(full.getObjectByName('mesh_0_28')),beam=bounds(full.getObjectByName('bed-long-beam'))
 assert.ok(fullFloor.min.x<-.165&&fullFloor.min.z< -3.45)
 near(beam.min.x,-.165);near(beam.min.z,-3.45);near(beam.max.z,-.1)
 const moved=bounds(full.getObjectByName('mesh_0_23'));near(moved.min.x,oldClosetWindow.min.x);near(moved.max.x,oldClosetWindow.max.x);near(moved.min.z,oldClosetWindow.min.z-.33);near(moved.max.z,oldClosetWindow.max.z-.33)
})

test('wardrobe room is 190 × 335 cm, aligned with bedroom, window furnishings preserve their size and offset',()=>{
 const r=doc.rooms.find(r=>r.id==='closet'),bed=doc.rooms.find(r=>r.id==='bed')
 assert.ok(Math.abs(r.bounds[2]-r.bounds[0]-1.9)<1e-9);assert.ok(Math.abs(r.bounds[3]-r.bounds[1]-3.35)<1e-9)
 assert.equal(r.bounds[1],bed.bounds[1]);assert.equal(r.bounds[3],bed.bounds[3])
 for(const id of ['closet-seat','closet-cart','closet-rail','closet-mirror','closet-curtain']){
  const old=original.items.find(o=>o.id===id),next=get(id);assert.deepEqual(old.size,next.size);assert.ok(Math.abs(next.z-old.z+.33)<1e-9,id);assert.equal(fits(doc,next),'',id)
 }
 for(const id of ['closet-ward','closet-desk','closet-chair','closet-monitor','closet-laptop-stand','closet-shelves'])assert.equal(fits(doc,get(id)),'',id)
 assert.equal(doorBlocked(doc,get('fixed-15')),'')
})
test('sink base has exactly two equal independently moving leaf meshes, clears the washer and storage and blocks a new obstacle',async()=>{
 globalThis.ProgressEvent ||= class ProgressEvent{constructor(t,p){Object.assign(this,p)}}
 const bytes=readFileSync(new URL('../docs/home.glb',import.meta.url)),g=(await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene
 const sink=g.getObjectByName('fixed-0'),counterBefore=bounds(sink.getObjectByName('mesh_2_3'))
 installSinkDoubleDoors(sink);sink.updateMatrixWorld(true)
 assert.deepEqual(sink.children.filter(o=>o.name.startsWith('hinge-')).map(o=>o.name).sort(),[...SINK_DOOR_KEYS].sort())
 assert.deepEqual(bounds(sink.getObjectByName('mesh_2_3')),counterBefore)
 assert.ok(sink.getObjectByName('sink cabinet bottom'));assert.equal(sink.getObjectByName('mesh_2_4'),undefined)
 const doors=SINK_DOOR_KEYS.map(k=>{const o=rehingeDetailLeaf(sink,k),b=bounds(o);return{key:k,node:o,rect:[b.min.x,b.min.z,b.max.x,b.max.z],pivot:o.getWorldPosition(new T.Vector3()).toArray(),yaw:detailKitchenHingeYaw(k,true)}})
 assert.ok(Math.abs(doors[0].rect[3]-doors[0].rect[1]-(doors[1].rect[3]-doors[1].rect[1]))<1e-6)
 assert.ok(Math.abs(doors[0].pivot[2]-SINK_BAY.z0)<1e-6&&Math.abs(doors[1].pivot[2]-SINK_BAY.z1)<1e-6)
 let min=Infinity
 for(let a=0;a<=84;a++)for(let b=0;b<=84;b++){
  const get=(d,n)=>leafSweepRect(d.rect,[d.pivot[0],d.pivot[2]],d.yaw*n/84)
  min=Math.min(min,leafClearance(get(doors[0],a),get(doors[1],b)))
 }assert.ok(min>0,'door separation '+min)
 const item=structuredClone(get('fixed-0'));for(const key of SINK_DOOR_KEYS){assert.equal(sinkDoorBlocked(doc,item,key),'');item.doorStates={...item.doorStates,[key]:true}}
 for(const key of SINK_DOOR_KEYS)assert.equal(sinkDoorBlocked(doc,item,key),'')
 const obstruction={id:'sink-test',name:'test object',room:'kitchen',x:1.86,y:.02,z:5.50,size:[.10,.10,.5],angle:0}
 assert.match(sinkDoorBlocked({...doc,items:[...doc.items,obstruction]},{...item,doorStates:{}},SINK_DOOR_KEYS[0]),/test object/)
 assert.equal(DETAIL_KITCHEN_HINGES['hinge-neg-fixed-9-6'].degrees,38);assert.equal(DETAIL_KITCHEN_HINGES['hinge-neg-kitchen-fan-cabinet-1'].degrees,-38);assert.equal(DETAIL_KITCHEN_HINGES['hinge-pos-fixed-11-0'].degrees,-78)
})
