import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {VARIETIES} from '../src/hamster-appearance.js'
import {hamsterSculpt,animateHamsterSculpt,getUnifiedRig} from '../src/hamster-sculpt.js'
import {TUBE,TUBE_LENGTH,RAMP_LENGTH,TUBE_TRAVEL_LENGTH,tubeTravelPose,TUBE_CENTER_SAMPLES} from '../src/hamster-tube-route.js'
const V=()=>new T.Vector3()
const segments=TUBE_CENTER_SAMPLES.slice(1).map((b,i)=>{let a=TUBE_CENTER_SAMPLES[i],d=b.map((x,j)=>x-a[j]);return [...a,...d,1/d.reduce((n,x)=>n+x*x,0)]})
function clearance(p,index){let m=Infinity;for(let i=Math.max(0,index-30);i<Math.min(420,index+31);i++){const [x,y,z,dx,dy,dz,inv]=segments[i],px=p.x-x,py=p.y-y,pz=p.z-z,t=Math.max(0,Math.min(1,(px*dx+py*dy+pz*dz)*inv));m=Math.min(m,(px-t*dx)**2+(py-t*dy)**2+(pz-t*dz)**2)}return Math.sqrt(m)}
test('all 27 adult breed body/nose/ears clear the seven connected curved acrylic tube sections in both directions',()=>{
 let max=0,poses=0,vertices=0;const tmp=V()
 for(const breed of VARIETIES){const p=hamsterSculpt(breed.defaultColor,'tube-'+breed.id,1,{breed:breed.id,fur:breed.defaultFur}),r=getUnifiedRig(p);let id=r.body.uuid;
  for(const reverse of [false,true])for(let j=0;j<49;j++){
    const d=RAMP_LENGTH+.036+(TUBE_LENGTH-.072)*j/48,f=tubeTravelPose(d,reverse),t=(d-RAMP_LENGTH)/TUBE_LENGTH;
    animateHamsterSculpt(p,{x:f.foot[0],y:f.foot[1],z:f.foot[2],behavior:'tube',phase:'travel',walking:true,tubePhase:'traversing',tube:f,clock:j*.08,stride:j*.61,scale:.58*breed.size},.08);p.updateMatrixWorld(true)
    assert.equal(r.body.uuid,id);poses++;
    const index=Math.round((reverse?1-t:t)*420)
    for(let i=0;i<r.template.N;i+=13){r.body.getVertexPosition(i,tmp);r.body.localToWorld(tmp);let q=clearance(tmp,index);assert.ok(q<TUBE.inner-.0004,breed.id+' body '+j+' '+q);max=Math.max(max,q);vertices++}
    for(let o of r.face.items.filter(o=>o.visible&&['sculpted-ear','soft-triangular-nose','glossy-eye'].includes(o.name))){const a=o.geometry.attributes.position;for(let k=0;k<a.count;k+=19){tmp.fromBufferAttribute(a,k);o.localToWorld(tmp);let q=clearance(tmp,index);assert.ok(q<TUBE.inner-.0004,breed.id+' '+o.name+' '+j+' '+q);max=Math.max(max,q);vertices++}}
  }
 }
 console.log('Tube clearance:',poses,'poses;',vertices,'sampled actual skin/face vertices; largest radial distance',max,'vs',TUBE.inner)
})
