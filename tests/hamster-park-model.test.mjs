import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {hamsterCageModel,updateHamster} from '../src/home-detail-models.js'
import {CAGE_SIZE} from '../src/home-detail-layout.js'
import {TUBE_LENGTH,TUBE_GATES,tubeFrame} from '../src/hamster-tube-route.js'
import {safeHamsterPath} from '../src/hamster-motion.js'
test('approved B village is a rendered mesh with detailed distinct geometry, not a flat card',()=>{
 const g=hamsterCageModel(),names=['clocktower village — ornamental arched clock','striped circus sleeping pavilion','rose-roof arched cottage','blue-roof arched cottage','spiral castle lookout with true helical walkway','carousel — real swept canopy and hollow teacups','pastel labyrinth with cut-through archways','nursery — walk-in arch at existing nest','front ice cream shop / decorative kiosk','front playful scalloped sandbox']
 for(const name of names){const p=g.getObjectByName(name);assert.ok(p,name);let meshCount=0,triangles=0;p.traverse(o=>{if(o.isMesh){meshCount++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3}});assert.ok(meshCount>=4&&triangles>250,name+' has actual complex 3D geometry')}
 const b=new T.Box3().setFromObject(g,true).getSize(new T.Vector3());assert.ok(b.x<CAGE_SIZE[0]+.003&&b.y<CAGE_SIZE[2]+.003&&b.z<CAGE_SIZE[1]+.003);assert.ok(g.getObjectByName('transparent front').material.transparent)
 assert.ok(g.getObjectByName('care-water-fill'));assert.ok(g.getObjectByName('care-pellet-13'))
})
test('carnival roof crossing is truly behind the front opening and both existing doors stay joined',()=>{
 const f=tubeFrame(TUBE_LENGTH/2);assert.equal(f.segment,'roof-crossing');assert.ok(f.center[2]<-.095);assert.ok(f.center[1]>.26);assert.ok(safeHamsterPath(TUBE_GATES.map(g=>[g.x,g.z])[0],TUBE_GATES.map(g=>[g.x,g.z])[1]))
 const g=hamsterCageModel();g.updateMatrixWorld(true)
 const nursery=g.getObjectByName('nursery — walk-in arch at existing nest')
 const ray=new T.Raycaster(new T.Vector3(.177,.051,-.052),new T.Vector3(0,0,-1),0,.022)
 assert.equal(ray.intersectObject(nursery,true).length,0,'true nursery doorway')
 const rotor=g.getObjectByName('park-carousel-rotor');let a=rotor.rotation.y;for(let k=0;k<16;k++)updateHamster(g,.065);assert.notEqual(rotor.rotation.y,a)
})
