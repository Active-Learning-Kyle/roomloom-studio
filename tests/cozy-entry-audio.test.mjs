import test from 'node:test'
import assert from 'node:assert/strict'
import {entryAudio,ENTRY_DOOR_SOUNDS} from '../src/cozy-entry-audio.js'
import {ENTRY_BELL_SOUND,BELL_SECONDS,GATE_SOUND_SECONDS,GATE_OPEN_SECONDS} from '../src/cozy-entry-effects.js'
import {createMusicController} from '../src/cozy-music.js'
import {readFileSync} from 'node:fs'
import {ASSEMBLY_TIMING,entranceProgress} from '../src/assembly-preview.js'
import {FRONT_HOLD_SECONDS,frontEntryFrame} from '../src/cozy-showcase.js'

async function fixture(fn,{stepped=false,off=false,blocked=false}={}){
 const initialDoc=globalThis.document,initialWin=globalThis.window,events=[],nodes=[],fakeDocument=new EventTarget()
 fakeDocument.hidden=false
 class Graph{
  state='running';currentTime=0;sampleRate=44100;destination={}
  createGain(){return {connect(){},disconnect(){},gain:{value:1}}}
  createMediaElementSource(){throw Error('Music must not be routed through Web Audio')}
  createBuffer(_,n){return {copyToChannel(){},length:n}}
  decodeAudioData(data){return Promise.resolve({length:data.byteLength})}
  createBufferSource(){const n={connect(){},disconnect(){},start(){events.push(['fx',this.buffer.length])},stop(){events.push(['stop-fx',this.buffer.length])}};nodes.push(n);return n}
 }
 class Media extends EventTarget{
  paused=true;muted=false;volume=1;readyState=4;currentTime=0;duration=73.326825;calls=[]
  set src(v){this._src=v;this.currentTime=0}get src(){return this._src}
  play(){events.push(['play',this.src,this.currentTime,this.muted,this.volume]);if(blocked)return Promise.reject(Object.assign(Error('blocked'),{name:'NotAllowedError'}));this.paused=false;return Promise.resolve()}
  pause(){this.paused=true;events.push(['pause'])}load(){}
 }
 globalThis.document=fakeDocument;globalThis.window=Object.assign(new EventTarget(),{AudioContext:Graph})
 try{
  const media=new Media(),storage={getItem(){return off?JSON.stringify({enabled:false,volume:.24}):null},setItem(){}}
  let entry;const controller=createMusicController({storage,media,stepped,initialScene:'lobby',delay:()=>{},changed:s=>entry?.changed(s)})
  entry=entryAudio(media,controller,{readEffect:name=>new ArrayBuffer(name===ENTRY_DOOR_SOUNDS.gate?12:name===ENTRY_BELL_SOUND?36:24),schedule:()=>{}})
  controller.preload();await controller.tryAutoplay();entry.start();await new Promise(r=>setImmediate(r))
  await fn({entry,controller,media,events,nodes})
 }finally{globalThis.document=initialDoc;globalThis.window=initialWin}
}

test('doorbell, iron gate and wooden door each start once; native piano begins unmuted at zero after real arrival',async()=>fixture(async({entry,controller,media,events})=>{
 assert.equal(entry.ring(),true);assert.equal(entry.ring(),false);assert.equal(media.paused,true);assert.equal(media.currentTime,0)
 assert.equal(entry.door('gate'),true);assert.equal(entry.door('gate'),false);assert.equal(entry.door('wood'),true);assert.equal(entry.door('wood'),false)
 assert.equal(media.paused,true);assert.equal(media.muted,true);assert.deepEqual(events.filter(e=>e[0]==='fx').map(e=>e[1]),[36,12,24])
 // Even a delayed/incorrect media seek before arrival cannot consume notes.
 media.currentTime=1.3;await entry.arrive();assert.deepEqual(events.filter(e=>e[0]==='play').at(-1),['play','cozy-room-piano-slow-loop.mp3',0,false,.24]);assert.equal(media.paused,false)
 const count=events.length;entry.arrive();assert.equal(events.length,count)
}))
test('iPhone-style stepped audio uses native gain variant and no fade-in; saved mute never produces effects or music',async()=>{
 await fixture(async({entry,media,events})=>{entry.ring();entry.door('gate');entry.door('wood');await entry.arrive();assert.deepEqual(events.filter(e=>e[0]==='play').at(-1),['play','cozy-room-piano-slow-loop-24.mp3',0,false,1]);assert.equal(media.paused,false)},{stepped:true})
 await fixture(async({entry,media,events})=>{assert.equal(entry.ring(),false);assert.equal(entry.door('gate'),false);assert.equal(entry.door('wood'),false);await entry.arrive();assert.equal(media.paused,true);assert.equal(events.filter(e=>e[0]==='play'||e[0]==='fx').length,0)},{off:true})
})
test('muting during the bell stops effects and never plays a later door sound; reduced motion without bell still rewinds piano',async()=>{
 await fixture(async({entry,controller,media,events})=>{entry.ring();await controller.setEnabled(false,true);assert.ok(events.some(e=>e[0]==='stop-fx'));assert.equal(entry.door('gate'),false);assert.equal(entry.door('wood'),false);await entry.arrive();assert.ok(media.paused)})
 await fixture(async({entry,events})=>{await entry.arrive();assert.deepEqual(events.filter(e=>e[0]==='play').at(-1),['play','cozy-room-piano-slow-loop.mp3',0,false,.24]);assert.equal(events.filter(e=>e[0]==='fx').length,0)})
})
test('autoplay denial remains explicit, and entry never falsely claims audible piano',async()=>fixture(async({entry,controller,media})=>{entry.ring();await entry.arrive();assert.equal(controller.snapshot().blocked,true);assert.equal(media.paused,true)},{blocked:true}))
test('physical door checkpoints use the same real animation times; WAV assets are local, small, and cached',()=>{
 const cfg=ASSEMBLY_TIMING.B,gate=FRONT_HOLD_SECONDS+cfg.doorOpen-cfg.front,wood=FRONT_HOLD_SECONDS+cfg.woodOpen-cfg.front
 assert.ok(gate<wood);assert.ok(entranceProgress(frontEntryFrame(gate+.005).time).gate>0);assert.equal(entranceProgress(frontEntryFrame(gate+.005).time).wood,0);assert.ok(entranceProgress(frontEntryFrame(wood+.005).time).wood>0)
 const text=readFileSync(new URL('../tools/cozy-showcase-adapter.mjs',import.meta.url),'utf8');assert.match(text,/gateAt=lead\+doorDelay\+FRONT_HOLD_SECONDS\+cfg.doorOpen-cfg.front/);assert.match(text,/woodAt=lead\+doorDelay\+FRONT_HOLD_SECONDS\+cfg.woodOpen-cfg.front/);assert.match(text,/audio\?\.door\?\.\('gate'\)/);assert.match(text,/audio\?\.door\?\.\('wood'\)/)
 const welcome=readFileSync(new URL('../src/cozy-welcome.js',import.meta.url),'utf8');assert.equal(welcome.indexOf('entry?.arrive()')>welcome.indexOf('export async function playCozyArrival'),true)
 const worker=readFileSync(new URL('../docs/cozy-model-preview/sw.js',import.meta.url),'utf8');for(const f of [ENTRY_BELL_SOUND,...Object.values(ENTRY_DOOR_SOUNDS)]){const data=readFileSync(new URL('../docs/cozy-model-preview/'+f,import.meta.url));assert.equal(data.subarray(0,4).toString(),'RIFF');assert.ok(data.length>15000&&data.length<130000);assert.ok(worker.includes(f))}
})

test('new owner recordings match actual PCM duration; iron gate finishes before unchanged wood motion',()=>{
 const wav=f=>readFileSync(new URL('../docs/cozy-model-preview/'+f,import.meta.url));for(const [f,sec] of [[ENTRY_BELL_SOUND,BELL_SECONDS],[ENTRY_DOOR_SOUNDS.gate,GATE_SOUND_SECONDS]]){const b=wav(f);assert.equal(b.readUInt32LE(24),24000);assert.equal(b.readUInt16LE(22),1);assert.equal((b.length-44)/48000,sec)}
 const cfg=ASSEMBLY_TIMING.B;assert.ok(Math.abs(cfg.woodOpen-cfg.doorOpen-GATE_OPEN_SECONDS-.04)<1e-8);assert.ok(Math.abs(cfg.descent-cfg.woodOpen-.7)<1e-8);assert.ok(Math.abs(cfg.end-cfg.descent-2.1)<1e-8)
})
