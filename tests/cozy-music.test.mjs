import test from 'node:test'
import assert from 'node:assert/strict'
import{createMusicController,readMusicPreference,MUSIC_PREF_KEY,nearestMusicLevel,musicTrack,isAppleTouchMedia}from'../src/cozy-music.js'
const memory=()=>{let s={};return{getItem:k=>s[k]??null,setItem:(k,v)=>s[k]=v}}
class MockMedia extends EventTarget{
 constructor(){super();this.paused=true;this.muted=false;this.currentTime=0;this.duration=73.32682514285714285715;this.readyState=4;this.networkState=1;this.calls=[];this.volume=1;this.reject=false}
 set src(v){this._src=v;this.currentTime=0;this.calls.push(['src',v])}get src(){return this._src}
 play(){this.calls.push(['play']);if(this.reject)return Promise.reject(Object.assign(Error('blocked'),{name:'NotAllowedError'}));this.paused=false;return Promise.resolve()}
 pause(){this.paused=true;this.calls.push(['pause'])}
 load(){this.calls.push(['load'])}
 advance(delta){this.currentTime+=delta;this.dispatchEvent(new Event('timeupdate'))}
}
test('native play is called synchronously in the first gesture, only actual time progress reports playing, and one source resumes',async()=>{
 const storage=memory(),media=new MockMedia();let hidden=false,session=0
 const c=createMusicController({storage,media,hidden:()=>hidden,activateSession:()=>session++,delay:()=>{}})
 c.preload();assert.deepEqual(readMusicPreference(storage),{enabled:true,volume:.24})
 await c.play(false);assert.equal(media.calls.filter(x=>x[0]==='play').length,0)
 const p=c.play(true);assert.equal(media.calls.at(-1)[0],'play');assert.equal(session,1);assert.equal(c.snapshot().running,false)
 await p;assert.equal(c.snapshot().playPromise,'fulfilled');assert.equal(c.snapshot().running,false)
 media.advance(.25);assert.equal(c.snapshot().running,true);assert.equal(c.snapshot().startCount,1);assert.equal(media.volume,.24)
 await c.play(true);assert.equal(media.calls.filter(x=>x[0]==='play').length,1)
 await c.setVolume(.42,true);assert.equal(media.volume,.42);assert.equal(c.snapshot().volume,.42)
 hidden=true;c.visibility();assert.equal(c.snapshot().state,'background');assert.equal(media.paused,true)
 hidden=false;c.visibility();media.advance(.25);assert.equal(c.snapshot().running,true);assert.equal(c.snapshot().startCount,1)
 await c.setEnabled(false,true);assert.equal(c.snapshot().state,'off');assert.equal(JSON.parse(storage.getItem(MUSIC_PREF_KEY)).enabled,false)
 const m2=new MockMedia(),fresh=createMusicController({storage,media:m2,delay:()=>{}});fresh.preload();await fresh.play(true);assert.equal(fresh.snapshot().state,'off')
 const resumed=fresh.setEnabled(true,true);assert.equal(m2.calls.at(-1)[0],'play');await resumed;m2.advance(.25);assert.equal(fresh.snapshot().running,true);assert.equal(fresh.snapshot().volume,.42)
})
test('blocked native play is not mislabeled, retry explicitly reloads and unlocks, mute and background persist',async()=>{
 const m=new MockMedia();m.reject=true;const c=createMusicController({storage:memory(),media:m,delay:()=>{}});c.preload();await c.play(true);assert.equal(c.snapshot().state,'retry');assert.equal(c.snapshot().error,'NotAllowedError');assert.equal(c.snapshot().running,false)
 m.reject=false;const res=c.retry();assert.equal(m.calls.at(-1)[0],'play');await res;m.advance(.2);assert.equal(c.snapshot().running,true)
 await c.setVolume(0,true);assert.equal(c.snapshot().state,'muted');assert.ok(m.paused&&m.muted)
 const p=c.setVolume(.3,true);assert.equal(m.calls.at(-1)[0],'play');await p;m.advance(.2);assert.equal(c.snapshot().running,true)
})
test('native iPhone/iPad volume assets really differ, with direct gesture swap and no duplicate player',async()=>{
 assert.equal(isAppleTouchMedia({userAgent:'iPhone'}),true);assert.equal(isAppleTouchMedia({platform:'MacIntel',maxTouchPoints:5}),true);assert.equal(isAppleTouchMedia({userAgent:'Android'}),false)
 assert.equal(nearestMusicLevel(.24),.24);assert.equal(nearestMusicLevel(.01),.12);assert.equal(musicTrack(.24,true),'cozy-room-piano-slow-loop-24.mp3');assert.equal(musicTrack(.24,false),'cozy-room-piano-slow-loop.mp3')
 const m=new MockMedia(),c=createMusicController({storage:memory(),media:m,stepped:true,delay:()=>{}});c.preload();assert.match(c.snapshot().asset,/-24\.mp3$/);assert.equal(m.src,undefined);assert.equal(m.volume,1)
 await c.play(true);m.advance(.5);assert.equal(c.snapshot().running,true)
 const p=c.setVolume(.74,true);assert.match(m.src,/-75\.mp3$/);assert.equal(m.calls.at(-1)[0],'play');await p
 m.dispatchEvent(new Event('loadedmetadata'));m.advance(.25);assert.equal(c.snapshot().effectiveVolume,.75);assert.equal(c.snapshot().startCount,1);assert.equal(c.snapshot().running,true)
})
test('a stalled or pending native play exposes a retry; the next trusted gesture supersedes a non-gesture pending attempt',async()=>{
 const m=new MockMedia(),timers=[];let resolve;m.play=()=>{m.calls.push(['play']);m.paused=false;return new Promise(r=>resolve=r)}
 const c=createMusicController({storage:memory(),media:m,delay:f=>timers.push(f)});c.preload();c.play(true);timers.at(-1)();assert.equal(c.snapshot().state,'retry')
 c.retry();assert.equal(m.calls.at(-1)[0],'play');resolve();await Promise.resolve();m.advance(.5);assert.equal(c.snapshot().running,true)
})

test('prepared complete audio is chosen synchronously, and native failure can retry by the alternate source',async()=>{
 const m=new MockMedia();let ready=false;const storage=memory(),c=createMusicController({storage,media:m,primeMediaURL:()=>{},resolveMediaURL:url=>ready?'blob:complete-track':url,delay:()=>{}})
 c.preload();assert.equal(m.src,undefined,'never open a remote native stream before the first gesture')
 ready=true;const p=c.play(true);assert.equal(m.src,'blob:complete-track');assert.equal(m.calls.at(-1)[0],'play');await p;m.advance(.25);assert.equal(c.snapshot().mediaURLKind,'blob')
 m.error={code:2};m.dispatchEvent(new Event('error'));assert.equal(c.snapshot().state,'error')
 await c.retry();assert.equal(m.src,'cozy-room-piano-slow-loop.mp3');m.advance(.25);assert.equal(c.snapshot().running,true);assert.equal(c.snapshot().startCount,1)
})

test('loading-phase autoplay may reject; the first real gesture recovers, and changing a private source while off does not play the old source',async()=>{
 const m=new MockMedia();let source='default.mp3'
 const c=createMusicController({storage:memory(),media:m,trackURL:()=>source,delay:()=>{}})
 c.preload();m.reject=true;await c.tryAutoplay();assert.equal(c.snapshot().state,'retry')
 m.reject=false;await c.play(true);m.advance(.3);assert.equal(c.snapshot().running,true)
 await c.setEnabled(false,true);source='blob:private-music';c.resetSource();assert.ok(m.paused)
 await c.setEnabled(true,true);assert.equal(m.src,'blob:private-music');m.advance(.3);assert.equal(c.snapshot().running,true)
})

test('every home entry pauses, rewinds and explicitly replays an already-playing native track while preserving its source and volume',async()=>{
 const m=new MockMedia(),storage=memory(),c=createMusicController({storage,media:m,delay:()=>{}})
 c.preload();await c.tryAutoplay();m.advance(1);m.currentTime=19.4
 const source=m.src,plays=m.calls.filter(x=>x[0]==='play').length
 const first=c.restartForEntry();assert.equal(m.currentTime,0);assert.equal(c.snapshot().entryRestartCount,1);assert.deepEqual(m.calls.slice(-2).map(x=>x[0]),['pause','play']);await first
 m.advance(.4);assert.equal(c.snapshot().running,true);assert.equal(c.snapshot().position,.4)
 m.currentTime=31;await c.restartForEntry();assert.equal(m.currentTime,0);assert.equal(c.snapshot().entryRestartCount,2)
 assert.equal(m.src,source);assert.equal(m.calls.filter(x=>x[0]==='play').length,plays+2);assert.equal(c.snapshot().startCount,1);assert.equal(c.snapshot().volume,.24)
})
test('entry unlocks blocked autoplay synchronously but never overrides a saved off or mute preference',async()=>{
 const m=new MockMedia(),storage=memory(),c=createMusicController({storage,media:m,delay:()=>{}})
 c.preload();m.reject=true;await c.tryAutoplay();assert.equal(c.snapshot().state,'retry')
 m.reject=false;const p=c.restartForEntry();assert.equal(m.calls.at(-1)[0],'play');await p;m.advance(.2);assert.equal(c.snapshot().running,true)
 await c.setEnabled(false,true);const count=m.calls.filter(x=>x[0]==='play').length;m.currentTime=30;await c.restartForEntry();assert.equal(m.currentTime,0);assert.equal(m.calls.filter(x=>x[0]==='play').length,count);assert.equal(readMusicPreference(storage).enabled,false)
 await c.setEnabled(true,true);await c.setVolume(0,true);const mutedCount=m.calls.filter(x=>x[0]==='play').length;await c.restartForEntry();assert.equal(m.calls.filter(x=>x[0]==='play').length,mutedCount);assert.equal(c.snapshot().effectiveVolume,0)
})
test('entry cancels the pending resume seek from a stepped-volume asset switch',async()=>{
 const m=new MockMedia(),c=createMusicController({storage:memory(),media:m,stepped:true,delay:()=>{}})
 c.preload();await c.play(true);m.advance(1);m.currentTime=16
 m.readyState=0;await c.setVolume(.5,true);await c.restartForEntry()
 m.readyState=4;m.dispatchEvent(new Event('loadedmetadata'))
 assert.equal(m.currentTime,0);m.advance(.3);assert.equal(c.snapshot().position,.3);assert.equal(c.snapshot().entryRestartCount,1)
})

test('entry also restarts a paused track rather than resuming its old position',async()=>{
 const m=new MockMedia(),c=createMusicController({storage:memory(),media:m,delay:()=>{}})
 c.preload();await c.tryAutoplay();m.advance(.3);m.currentTime=27;m.pause()
 const start=c.restartForEntry();assert.equal(m.currentTime,0);assert.equal(m.calls.at(-1)[0],'play');await start
 m.advance(.24);assert.equal(c.snapshot().position,.24);assert.equal(c.snapshot().running,true)
})
test('entry invalidates a still-pending lobby autoplay and starts from zero before that promise settles',async()=>{
 const m=new MockMedia(),c=createMusicController({storage:memory(),media:m,delay:()=>{}});let settle
 m.play=()=>{m.calls.push(['play']);m.paused=false;return new Promise(r=>settle=r)}
 c.preload();const old=c.tryAutoplay(),oldResolve=settle;m.currentTime=9.8
 const entry=c.restartForEntry(),entryResolve=settle;assert.notEqual(oldResolve,entryResolve);assert.equal(m.currentTime,0);assert.deepEqual(m.calls.slice(-2).map(x=>x[0]),['pause','play'])
 oldResolve();assert.equal(await old,false);entryResolve();assert.equal(await entry,true);m.advance(.3);assert.equal(c.snapshot().running,true);assert.equal(c.snapshot().position,.3)
})

test('three scene tracks use the same native element, preserve global volume, and resume the original room position',async()=>{
 const storage=memory(),m=new MockMedia(),c=createMusicController({storage,media:m,initialScene:'lobby',stepped:true,delay:()=>{}})
 c.preload();assert.equal(c.snapshot().asset,'cozy-amberlight-24.mp3');await c.tryAutoplay();m.advance(.25);assert.equal(c.snapshot().scene,'lobby')
 await c.setScene('home',{restart:true});m.dispatchEvent(new Event('loadedmetadata'));assert.equal(m.src,'cozy-room-piano-slow-loop-24.mp3');assert.equal(m.currentTime,0);assert.equal(m.playbackRate,1)
 m.advance(.2);m.currentTime=19.25
 await c.setScene('habitat',{restart:true,gesture:true});m.dispatchEvent(new Event('loadedmetadata'));assert.equal(m.src,'cozy-echoes-of-home-24.mp3');assert.equal(m.currentTime,0);m.advance(.2)
 await c.setScene('home');m.dispatchEvent(new Event('loadedmetadata'));assert.equal(m.currentTime,19.25);assert.equal(m.src,'cozy-room-piano-slow-loop-24.mp3')
 assert.equal(c.snapshot().effectiveVolume,.24);assert.equal(c.snapshot().entryRestartCount,1)
 assert.deepEqual(readMusicPreference(storage),{enabled:true,volume:.24})
 for(let i=0;i<m.calls.length;i++)if(m.calls[i][0]==='src')assert.equal(m.calls[i-1][0],'pause')
})
test('scene switching while music is off never plays; a blocked source switch can recover with a real gesture; the entry mute gate survives volume changes',async()=>{
 const m=new MockMedia(),storage=memory(),c=createMusicController({storage,media:m,initialScene:'lobby',delay:()=>{}});c.preload();await c.tryAutoplay();c.setSilenced(true)
 await c.setVolume(.35,true);assert.equal(m.muted,true);await c.setScene('home',{restart:true});assert.equal(m.muted,true);c.setSilenced(false);assert.equal(m.muted,false)
 await c.setEnabled(false,true);const count=m.calls.filter(x=>x[0]==='play').length;await c.setScene('habitat',{restart:true});assert.equal(m.calls.filter(x=>x[0]==='play').length,count);assert.equal(c.snapshot().scene,'habitat')
 m.reject=true;await c.setEnabled(true,true);assert.equal(c.snapshot().blocked,true);m.reject=false;await c.play(true);m.advance(.2);assert.equal(m.src,'cozy-echoes-of-home.mp3');assert.equal(c.snapshot().running,true)
})

test('entry stages piano during the bell while paused, and releases the same ready source from zero without reload',async()=>{
 const m=new MockMedia(),c=createMusicController({storage:memory(),media:m,initialScene:'lobby',delay:()=>{}})
 c.preload();await c.tryAutoplay();m.advance(.5)
 await c.parkEntryHome();assert.equal(m.src,'cozy-room-piano-slow-loop.mp3');assert.ok(m.paused);assert.equal(m.currentTime,0)
 const plays=m.calls.filter(x=>x[0]==='play').length,loads=m.calls.filter(x=>x[0]==='load').length
 m.dispatchEvent(new Event('loadedmetadata'));c.visibility();await c.play(true);await c.setVolume(.35,true)
 assert.ok(m.paused);assert.equal(m.currentTime,0);assert.equal(m.calls.filter(x=>x[0]==='play').length,plays)
 await c.releaseEntryHome();assert.equal(m.currentTime,0);assert.equal(m.calls.filter(x=>x[0]==='load').length,loads);assert.equal(m.calls.filter(x=>x[0]==='play').length,plays+1);m.advance(.2);assert.ok(c.snapshot().running)
})
test('staged home respects saved off and abort releases the entry hold without starting music',async()=>{
 const m=new MockMedia(),c=createMusicController({storage:memory(),media:m,initialScene:'lobby',delay:()=>{}})
 c.preload();await c.tryAutoplay();await c.parkEntryHome();await c.setEnabled(false,true);await c.releaseEntryHome();assert.ok(m.paused)
 await c.setEnabled(true,true);await c.parkEntryHome();c.cancelEntryHome();assert.equal(c.snapshot().scene,'lobby');assert.ok(m.paused)
})
