import { test } from 'node:test'
import assert from 'node:assert/strict'
import { introPose, entryMode, shouldPlayIntro } from '../src/intro-camera.js'
import { walkingStation,verticalFov } from '../src/room-view.js'
import { readFileSync } from 'node:fs'
const doc=JSON.parse(readFileSync(new URL('../docs/home.json',import.meta.url)))
const rooms=doc.rooms
test('default visits walk; explicit overview and plan deep links stay direct',()=>{
  assert.equal(entryMode(null),'inside')
  assert.equal(entryMode('plan'),'plan')
  assert.equal(entryMode('orbit'),'orbit')
  for(const args of [['plan',null,true,false],['orbit',null,true,false],[null,'0',true,false],[null,null,false,false],[null,null,true,true]])assert.equal(shouldPlayIntro(...args),false)
  assert.equal(shouldPlayIntro(null,null,true,false),true)
  assert.equal(shouldPlayIntro('walk',null,true,false),true)
})
for(const aspect of [.462,1.78,2.16])test('cinematic camera is finite, descends and settles precisely at '+aspect,()=>{
  for(const room of rooms){
    const station=walkingStation({...doc,kind:'sample'},room)
    const begin=introPose(rooms,room,station,aspect,0),end=introPose(rooms,room,station,aspect,1)
    assert.ok(begin.position[1]>room.height)
    assert.equal(begin.inside,false)
    assert.deepEqual(end.position,station.eye)
    assert.deepEqual(end.target,station.target)
    assert.equal(end.fov,verticalFov(station.width,aspect))
    assert.equal(end.inside,true)
    let previous=Infinity
    for(let j=0;j<=100;j++){
      const pose=introPose(rooms,room,station,aspect,j/100)
      assert.ok([...pose.position,...pose.target,pose.fov].every(Number.isFinite))
      assert.ok(pose.position[1]<=previous+1e-8)
      previous=pose.position[1]
      assert.ok(pose.fov>0&&pose.fov<120)
    }
  }
})
