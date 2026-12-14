import test from 'node:test'
import assert from 'node:assert/strict'
import {entryAudio} from '../src/cozy-entry-audio.js'

test('home opens the graph before playback even if running notification is delayed',()=>{
 const initialDoc=globalThis.document,initialWin=globalThis.window
 const events=[],gainNodes=[];const fakeDocument=new EventTarget();fakeDocument.hidden=false
 class Graph{
  state='running';currentTime=0;sampleRate=44100;destination={}
  createGain(){const node={connect(){},disconnect(){},gain:{value:1,cancelScheduledValues(){},setValueAtTime(v){this.value=v;events.push(['gain',v])},linearRampToValueAtTime(v){this.value=v;events.push(['ramp',v])}}};gainNodes.push(node);return node}
  createMediaElementSource(){return {connect(){}}}
  createBuffer(_,n){return {copyToChannel(){},length:n}}
 }
 globalThis.document=fakeDocument;globalThis.window=Object.assign(new EventTarget(),{AudioContext:Graph})
 try{
  let state={enabled:true,effectiveVolume:.24,scene:'lobby',running:false},transport=false
  const media={paused:false,muted:false}
  const controller={snapshot:()=>state,setSilenced(v){transport=v;events.push(['transport',v])},play(){events.push(['lobby-play'])},pause(){media.paused=true;events.push(['pause-old'])},releaseEntryHome(){events.push(['new-play','home',true,gainNodes[0].gain.value,transport,media.paused]);state={...state,scene:'home',running:false}}}
  const entry=entryAudio(media,controller);entry.start()
  assert.equal(gainNodes[0].gain.value,0)
  events.length=0;entry.arrive()
  assert.deepEqual(events[0],['pause-old'])
  assert.deepEqual(events.at(-1),['new-play','home',true,1,false,true])
  // With no timeupdate for a hypothetical 8 s of heavy rendering, the gain
  // is already at one and a later status change does not start another fade.
  const before=events.length;entry.changed({...state,running:true});assert.equal(events.length,before)
 }finally{globalThis.document=initialDoc;globalThis.window=initialWin}
})
