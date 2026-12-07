// Local, single-source audio. The user's plan storage is not touched.
export const MUSIC_PREF_KEY='cozy.detailPreview5.music.v1',MUSIC_LOOP_SECONDS=40,DEFAULT_MUSIC_VOLUME=.24
export function readMusicPreference(storage){
 try{const p=JSON.parse(storage?.getItem(MUSIC_PREF_KEY)||'null');if(p&&typeof p.enabled==='boolean'&&Number.isFinite(p.volume))return {enabled:p.enabled,volume:Math.max(0,Math.min(1,p.volume))}}catch{}
 return {enabled:true,volume:DEFAULT_MUSIC_VOLUME}
}
export function createMusicController({storage,AudioContextClass,fetchAudio,hidden=()=>false,changed=()=>{},delay=(f,ms)=>setTimeout(f,ms)}){
 const pref=readMusicPreference(storage);let ctx=null,volumeNode=null,buffer=null,bytes=null,source=null,creating=null,attempted=false,blocked=false,startCount=0,startedAt=0
 const persist=()=>{try{storage?.setItem(MUSIC_PREF_KEY,JSON.stringify(pref))}catch{}}
 const snapshot=()=>({enabled:pref.enabled,volume:pref.volume,attempted,blocked,context:ctx?.state||'uninitialized',running:!!source&&pref.enabled&&!hidden()&&ctx?.state==='running',startCount,sourceAlive:!!source,loop:source?.loop||false,duration:source?.loopEnd||buffer?.duration||0,playSeconds:source?Math.max(0,ctx.currentTime-startedAt):0,position:source?Math.max(0,ctx.currentTime-startedAt)%source.loopEnd:0})
 const notify=()=>changed(snapshot())
 function gain(){if(!volumeNode||!ctx)return;const p=volumeNode.gain;p.cancelScheduledValues?.(ctx.currentTime);p.setTargetAtTime(pref.enabled&&!hidden()?pref.volume:0,ctx.currentTime,.045)}
 function fetchTrack(){if(!bytes)bytes=Promise.resolve().then(fetchAudio).catch(e=>{bytes=null;throw e});return bytes}
 function preload(){fetchTrack().catch(()=>{})}
 function init(){if(ctx)return true;if(!AudioContextClass)return false;try{ctx=new AudioContextClass();volumeNode=ctx.createGain();volumeNode.gain.value=pref.volume;volumeNode.connect(ctx.destination);ctx.addEventListener?.('statechange',()=>{if(ctx.state==='running')blocked=false;notify()});return true}catch{return false}}
 function pause(){if(ctx){gain();try{Promise.resolve(ctx.suspend()).catch(()=>{})}catch{}}notify()}
 function play(gesture=false){
  if(!pref.enabled||hidden())return Promise.resolve(false)
  if(!ctx&&!gesture)return Promise.resolve(false)
  attempted=true;if(!init()){blocked=true;notify();return Promise.resolve(false)}
  // resume() is invoked synchronously inside a trusted click, before any
  // asynchronous fetch/decode. This is essential on mobile Safari.
  let resumed;try{resumed=ctx.state==='running'?Promise.resolve():ctx.resume()}catch{blocked=true;notify();return Promise.resolve(false)}
  delay(()=>{if(pref.enabled&&!hidden()&&ctx?.state!=='running'){blocked=true;notify()}},1100)
  if(!creating)creating=(async()=>{
   try{
    await Promise.race([resumed,new Promise((_,reject)=>delay(()=>{if(ctx?.state!=='running')reject(Error('autoplay pending'))},1300))]);if(!pref.enabled||hidden())return false
    if(!buffer){const ab=await fetchTrack();buffer=await ctx.decodeAudioData(ab.slice(0));if(buffer.duration<39.9){buffer=null;throw Error('music loop incomplete')}}
    if(!pref.enabled||hidden())return false
    if(ctx.state!=='running'){blocked=true;notify();return false}
    if(!source){source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;source.loopStart=0;source.loopEnd=Math.min(MUSIC_LOOP_SECONDS,buffer.duration);source.connect(volumeNode);startedAt=ctx.currentTime;source.start();startCount++}
    blocked=false;gain();notify();return true
   }catch{blocked=true;notify();return false}finally{creating=null}
  })();else Promise.resolve(resumed).catch(()=>{})
  return creating
 }
 function setEnabled(value,gesture=false){pref.enabled=!!value;persist();if(!value){blocked=false;pause();notify();return Promise.resolve(false)}gain();notify();return play(gesture)}
 function setVolume(value){pref.volume=Math.max(0,Math.min(1,Number(value)||0));persist();gain();notify()}
 function visibility(){if(hidden())pause();else if(pref.enabled&&attempted)play(false);else notify()}
 return {snapshot,preload,play,setEnabled,setVolume,visibility,pause}
}
export function installCozyMusic(t){
 const d=document,quick=d.createElement('button'),retry=d.createElement('button');quick.id='cozyMusicQuick';quick.type='button';retry.id='cozyMusicRetry';retry.type='button';retry.hidden=true
 const welcome=d.getElementById('cozyWelcome');welcome?.append(quick);d.body.append(retry)
 let controller
 function refresh(s){
  quick.textContent=s.enabled?'♪':'♪̸';quick.setAttribute('aria-pressed',String(s.enabled));quick.title=t(s.enabled&&s.blocked?'點一下播放音樂':s.enabled?'關閉背景音樂':'開啟背景音樂');quick.setAttribute('aria-label',quick.title)
  retry.hidden=!(s.enabled&&s.attempted&&s.blocked);retry.textContent='♪ '+t('點一下播放音樂')
  const on=d.getElementById('cozyMusicEnabled'),vol=d.getElementById('cozyMusicVolume'),num=d.getElementById('cozyMusicVolumeValue'),status=d.getElementById('cozyMusicStatus')
  if(on)on.checked=s.enabled;if(vol&&document.activeElement!==vol)vol.value=String(Math.round(s.volume*100));if(num)num.textContent=Math.round(s.volume*100)+'%';if(status)status.textContent=t(!s.enabled?'音樂已關閉':s.running?'播放中':s.blocked?'等待點擊播放':'準備播放')
 }
 let storage;try{storage=window.localStorage}catch{}
 controller=createMusicController({storage,AudioContextClass:window.AudioContext||window.webkitAudioContext,fetchAudio:()=>fetch(new URL('quiet-afternoon-loop.mp3',d.baseURI),{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('music unavailable');return r.arrayBuffer()}),hidden:()=>d.hidden,changed:refresh})
 controller.preload();refresh(controller.snapshot())
 // The independent preview omits the base editor's normal startup worker.
 // Register only this preview's scoped worker, never the public root worker.
 if('serviceWorker' in navigator&&window.isSecureContext&&!window.ROOMLOOM){
  navigator.serviceWorker.register(new URL('sw.js',d.baseURI),{updateViaCache:'none'}).catch(()=>{})
 }
 quick.onclick=()=>{const s=controller.snapshot();if(s.enabled&&s.blocked)controller.play(true);else controller.setEnabled(!s.enabled,true)};retry.onclick=()=>controller.play(true)
 const gesture=e=>{if(!e.isTrusted)return;const a=e.target?.closest?.('#enterHome,#cozyTutorialEntry');if(a&&!a.disabled)controller.play(true);else if(controller.snapshot().blocked&&!e.target?.closest?.('#cozyMusicQuick,#cozyMusicRetry,#cozyMusicEnabled'))controller.play(true)}
 d.addEventListener('click',gesture,true);d.addEventListener('visibilitychange',controller.visibility);window.addEventListener('pagehide',controller.pause);window.addEventListener('pageshow',controller.visibility)
 function settingsPanel(){
  const section=d.createElement('section');section.className='cozyMusicSettings';section.innerHTML='<div class="cozyMusicHeading"><div><b></b><small>Quiet Afternoon · 小窩的午後</small></div><label class="musicSwitch"><input type="checkbox" id="cozyMusicEnabled"><span></span></label></div><div class="cozyVolumeRow"><label for="cozyMusicVolume"></label><input id="cozyMusicVolume" type="range" min="0" max="100" step="1"><span id="cozyMusicVolumeValue"></span></div><small id="cozyMusicStatus"></small>'
  section.querySelector('.cozyMusicHeading b').textContent=t('背景音樂');section.querySelector('label[for=cozyMusicVolume]').textContent=t('音量');const checkbox=section.querySelector('#cozyMusicEnabled'),slider=section.querySelector('#cozyMusicVolume');checkbox.setAttribute('aria-label',t('背景音樂'));checkbox.checked=controller.snapshot().enabled;slider.value=String(Math.round(controller.snapshot().volume*100));section.querySelector('#cozyMusicVolumeValue').textContent=slider.value+'%';checkbox.onchange=()=>controller.setEnabled(checkbox.checked,true);slider.oninput=()=>controller.setVolume(+slider.value/100);queueMicrotask(()=>refresh(controller.snapshot()));return section
 }
 if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa'))window.__cozyMusicQA=()=>controller.snapshot()
 return {settingsPanel,refresh:()=>refresh(controller.snapshot())}
}
