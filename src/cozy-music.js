import {entryAudio} from './cozy-entry-audio.js'
// One native media player, independent from plan storage. iOS uses its native
// playback session rather than a Web Audio graph that can report running while silent.
export const MUSIC_PREF_KEY='cozy.detailPreview5.music.v1',MUSIC_LOOP_SECONDS=73.326825,DEFAULT_MUSIC_VOLUME=.24
export const MUSIC_TRACK_LABEL='鋼琴配樂 · Piano Theme'
export const MUSIC_ASSET_VERSION='18.5-detail26-r18-unified'
export const SCENE_MUSIC_VERSION='18.5-detail26-r25'
export const SCENE_TRACKS=Object.freeze({lobby:'Amberlight · Scott Buckley',home:MUSIC_TRACK_LABEL,habitat:'Echoes Of Home · Scott Buckley'})
const trackBases={lobby:'cozy-amberlight',home:'cozy-room-piano-slow-loop',habitat:'cozy-echoes-of-home'}

export const MOBILE_MUSIC_LEVELS=Object.freeze([0,.12,.24,.5,.75,1])
const clamp=v=>Math.max(0,Math.min(1,Number(v)||0))
export const nearestMusicLevel=v=>clamp(v)===0?0:MOBILE_MUSIC_LEVELS.slice(1).reduce((a,b)=>Math.abs(b-clamp(v))<Math.abs(a-clamp(v))?b:a)
export const isAppleTouchMedia=(nav={})=>/iPhone|iPad|iPod/i.test(nav.userAgent||'')||(nav.platform==='MacIntel'&&nav.maxTouchPoints>1)
export function musicTrack(volume,stepped=false,scene='home'){
 const v=stepped?nearestMusicLevel(volume):1
 return (trackBases[scene]||trackBases.home)+(v>0&&v<1?'-'+Math.round(v*100):'')+'.mp3'
}
export function readMusicPreference(storage){
 try{const p=JSON.parse(storage?.getItem(MUSIC_PREF_KEY)||'null');if(p&&typeof p.enabled==='boolean'&&Number.isFinite(p.volume))return {enabled:p.enabled,volume:clamp(p.volume)}}catch{}
 return {enabled:true,volume:DEFAULT_MUSIC_VOLUME}
}
export function createMusicController({storage,media,stepped=false,initialScene='home',trackURL=name=>name,primeMediaURL=()=>{},resolveMediaURL=url=>url,hidden=()=>false,changed=()=>{},activateSession=()=>{},delay=(f,ms)=>setTimeout(f,ms)}){
 const pref=readMusicPreference(storage)
 let scene=Object.hasOwn(trackBases,initialScene)?initialScene:'home',mediaScene=null,transportMuted=false,entryLevel=1,nextSeek=null,entryHold=false;const positions={};let attempted=false,startCount=0,progress=0,lastTime=0,status='ready',error='',playPromise='idle',pending=null,pendingGesture=false,token=0,asset='',mediaURL='',failedMediaURL='',seekAt=0,restartPending=false,entryRestartCount=0
 const volume=()=>stepped?nearestMusicLevel(pref.volume):pref.volume
 const desired=()=>pref.enabled&&volume()>0&&!hidden()
 const persist=()=>{try{storage?.setItem(MUSIC_PREF_KEY,JSON.stringify(pref))}catch{}}
 const snapshot=()=>({scene,transportMuted,enabled:pref.enabled,volume:pref.volume,effectiveVolume:volume(),stepped,attempted,blocked:status==='retry'||status==='error',backend:'native-media',state:status,context:status==='playing'?'running':media.paused?'suspended':'loading',running:status==='playing'&&desired()&&!media.paused,startCount,entryRestartCount,sourceAlive:startCount>0,loop:!!media.loop,duration:Number.isFinite(media.duration)?media.duration:0,playSeconds:progress,position:Number(media.currentTime)||0,paused:!!media.paused,muted:!!media.muted,readyState:media.readyState,networkState:media.networkState,playPromise,error,asset,mediaURLKind:mediaURL.startsWith('blob:')?'blob':mediaURL?'network':'none'})
 const notify=()=>changed(snapshot())
 function setStatus(v,reason=''){if(status!==v||error!==reason){status=v;error=reason;notify()}}
 function applyVolume(){media.muted=transportMuted||volume()===0||entryLevel===0;try{media.volume=stepped?1:volume()*entryLevel}catch{}}
 function prepare(force=false){
  const next=trackURL(musicTrack(volume(),stepped,scene))
  primeMediaURL(next)
  const prepared=resolveMediaURL(next),physical=force&&prepared===failedMediaURL&&prepared!==next?next:prepared
  if(!force&&asset===next&&mediaURL){applyVolume();if(!media.paused||mediaURL===physical)return false}
  seekAt=nextSeek!==null?nextSeek:(restartPending?0:Number(media.currentTime)||0);nextSeek=null;lastTime=0;asset=next;mediaURL=physical;mediaScene=scene
  token++;pending=null;media.pause();media.src=physical;media.loop=true;try{media.playbackRate=1}catch{}
  applyVolume()
  if(force)try{media.load()}catch{}
  return true
 }
 function pause(reason=hidden()?'background':!pref.enabled?'off':volume()===0?'muted':'ready'){
  token++;pending=null;playPromise='idle';media.pause();applyVolume();setStatus(reason);notify()
 }
 function watch(id){delay(()=>{if(id===token&&desired()&&status==='loading')setStatus('retry','NoPlaybackProgress')},8500)}
 function play(gesture=false,force=false,autoplay=false){
  if(entryHold)return Promise.resolve(false)
  if(!desired()){pause();return Promise.resolve(false)}
  if(!attempted&&!gesture&&!autoplay)return Promise.resolve(false)
  attempted=true
  if(force||media.error||!mediaURL||asset!==trackURL(musicTrack(volume(),stepped,scene)))prepare(force||!!media.error)
  if(!force&&status==='playing'&&!media.paused)return Promise.resolve(true)
  if(!force&&pending&&status!=='retry'&&status!=='error'&&(!gesture||pendingGesture&&!media.paused))return pending
  // The actual native play call happens in THIS stack frame of the trusted
  // pointerup/click/key action. Nothing awaits fetch, animation, metadata or decode.
  activateSession();applyVolume()
  const id=++token;pendingGesture=gesture;playPromise='pending';setStatus('loading');notify()
  let action
  try{action=media.play()}catch(e){playPromise='rejected';setStatus('retry',e?.name||'PlayError');return Promise.resolve(false)}
  pending=Promise.resolve(action).then(()=>{
   if(id!==token){if(!desired())media.pause();return false}
   playPromise='fulfilled';notify();return true
  },e=>{
   if(id!==token)return false
   playPromise='rejected'
   setStatus(e?.name==='NotSupportedError'?'error':'retry',e?.name||'PlayError')
   return false
  }).finally(()=>{if(id===token)pending=null})
  watch(id);return pending
 }
 // Entry always starts a new playback of the same native audio element.
 // Cancel a pending lobby/autoplay attempt, pause, rewind, and call play()
 // synchronously in the entry gesture even if the track was already playing.
 // Never reuse the ordinary resume shortcut for an entry restart.
 function restartForEntry(gesture=true){
  entryRestartCount++;restartPending=true;seekAt=0;lastTime=0
  token++;pending=null;pendingGesture=false;playPromise='idle'
  media.pause()
  if(desired()&&(media.error||status==='error'||!mediaURL||asset!==trackURL(musicTrack(volume(),stepped,scene))))prepare(!!media.error||status==='error')
  try{media.currentTime=0;if(media.readyState>0&&Math.abs(Number(media.currentTime)||0)<.05)restartPending=false}catch{}
  seekAt=0;lastTime=0
  if(!desired()){pause();return Promise.resolve(false)}
  setStatus('ready');notify()
  return play(gesture,false,true)
 }
 function setSilenced(value){transportMuted=!!value;applyVolume()}
 function setEntryLevel(value){entryLevel=clamp(value);applyVolume()}
 function setScene(next,{restart=false,gesture=false,hold=false,prepareOnly=false}={}){
  if(!Object.hasOwn(trackBases,next))return Promise.resolve(false)
  entryHold=hold
  if(next===scene&&!restart)return !hold&&!prepareOnly&&desired()?play(gesture,false,true):Promise.resolve(false)
  if(mediaScene===scene&&mediaURL)positions[scene]=Number(media.currentTime)||0
  scene=next;nextSeek=restart?0:positions[next]||0;restartPending=nextSeek===0;seekAt=nextSeek
  if(restart&&scene==='home')entryRestartCount++
  token++;pending=null;pendingGesture=false;playPromise='idle';setStatus(!pref.enabled?'off':volume()===0?'muted':'ready');media.pause()
  if(!desired()){asset=trackURL(musicTrack(volume(),stepped,scene));mediaURL='';mediaScene=null;primeMediaURL(asset);notify();return Promise.resolve(false)}
  prepare(true);try{media.currentTime=seekAt}catch{}
  return hold||prepareOnly?Promise.resolve(false):play(gesture,false,true)
 }
 function parkEntryHome(){return setScene('home',{restart:true,hold:true})}
 function releaseEntryHome(){
  if(!entryHold)return setScene('home',{restart:true})
  // Explicitly rewind the staged asset again, even if a browser performed a
  // delayed media-source or metadata operation during entry. Unmute and set
  // the final native volume before play(), with no fade or graph.
  media.pause();try{media.currentTime=0}catch{}
  entryHold=false;entryLevel=1;transportMuted=false;nextSeek=null;seekAt=0;lastTime=0;restartPending=media.readyState===0;applyVolume()
  if(!desired()){pause();return Promise.resolve(false)}
  return play(false,false,true)
 }
 function cancelEntryHome(){if(entryHold)setScene('lobby',{prepareOnly:true})}
 function setEnabled(value,gesture=false){pref.enabled=!!value;persist();if(!pref.enabled){pause('off');return Promise.resolve(false)}notify();return play(gesture)}
 function setVolume(value,gesture=false){
  pref.volume=stepped?nearestMusicLevel(value):clamp(value);persist();applyVolume()
  if(volume()===0){pause(pref.enabled?'muted':'off');return Promise.resolve(false)}
  const swapped=prepare()
  notify()
  if(!desired())return Promise.resolve(false)
  if(swapped||media.paused||status==='retry'||status==='error')return play(gesture)
  return Promise.resolve(status==='playing')
 }
 function visibility(){if(hidden())pause('background');else if(pref.enabled&&attempted&&volume()>0)play(false);else{setStatus(!pref.enabled?'off':volume()===0?'muted':'ready');notify()}}
 function preload(){asset=trackURL(musicTrack(volume(),stepped,scene));primeMediaURL(asset);applyVolume();setStatus(!pref.enabled?'off':volume()===0?'muted':'ready');notify()}
 media.addEventListener('loadedmetadata',()=>{
  if(restartPending){try{media.currentTime=0;restartPending=false}catch{}}
  else if(seekAt>0&&Number.isFinite(media.duration)&&media.duration>0){try{media.currentTime=seekAt%media.duration}catch{}}
  seekAt=0;lastTime=Number(media.currentTime)||0;notify()
 })
 media.addEventListener('timeupdate',()=>{
  const now=Number(media.currentTime)||0
  let delta=now-lastTime
  if(delta<0&&lastTime>Math.max(0,(media.duration||MUSIC_LOOP_SECONDS)-2)&&now<2)delta=(media.duration||MUSIC_LOOP_SECONDS)-lastTime+now
  if(desired()&&!media.paused&&delta>.015&&delta<3){progress+=delta; if(!startCount)startCount=1;setStatus('playing')}
  lastTime=now
 })
 for(const event of ['waiting','stalled','playing'])media.addEventListener(event,()=>{
  if(!desired()||!attempted||media.paused)return
  if(event!=='playing'||status!=='playing'){setStatus('loading');watch(token)}
 })
 media.addEventListener('pause',()=>{
  if(desired()&&attempted&&status==='playing')setStatus('retry','PlaybackInterrupted')
 })
 media.addEventListener('error',()=>{failedMediaURL=mediaURL;if(desired()&&attempted){playPromise='rejected';setStatus('error','MediaError '+(media.error?.code||0))}})
 function resetSource(){token++;pending=null;media.pause();mediaURL='';asset='';seekAt=0;lastTime=0;preload()}
 return {snapshot,preload,resetSource,play,restartForEntry,setScene,parkEntryHome,releaseEntryHome,cancelEntryHome,setSilenced,setEntryLevel,tryAutoplay:()=>play(false,false,true),retry:()=>play(true,true),setEnabled,setVolume,visibility,pause}
}
export function installCozyMusic(t){
 // The opening HTML boots audio before any model download. The editor reuses
 // the same native element/controller and supplies its full translator.
 if(window.cozyMusicRuntime){window.cozyMusicRuntime.setTranslator(t);return window.cozyMusicRuntime}
 const d=document,quick=d.createElement('button'),retry=d.createElement('button'),media=d.createElement('audio')
 quick.id='cozyMusicQuick';quick.type='button';retry.id='cozyMusicRetry';retry.type='button';retry.hidden=true
 media.id='cozyMusicPlayer';media.preload='auto';media.loop=true;media.setAttribute('playsinline','');media.setAttribute('webkit-playsinline','');media.setAttribute('aria-hidden','true')
 d.getElementById('cozyWelcome')?.append(quick);d.body.append(media,retry)
 let entry,controller,customBlob='',customName=''
 // iPhone/iPad hardware volume is not reliably writable by script. Native
 // gain-scaled assets make the web slider genuinely change the music level.
 let stepped=isAppleTouchMedia(navigator)
 if(!stepped)try{media.volume=.24;stepped=Math.abs(media.volume-.24)>.01;media.volume=1}catch{stepped=true}
 const labels={off:'音樂已關閉',muted:'音量為零',playing:'播放中',retry:'等待點擊播放',error:'音樂載入失敗',loading:'音樂載入中',background:'音樂暫停',ready:'準備播放'}
 function refresh(s){
  entry?.changed(s)
  const waiting=s.enabled&&s.effectiveVolume>0&&!s.running
  quick.dataset.waiting=String(waiting)
  const playLabel=t('點一下播放音樂')
  quick.textContent=waiting?'♪ '+(playLabel==='點一下播放音樂'?'播放音樂':playLabel):(s.enabled?'♪ ':'♪̸ ')+t('音樂')
  quick.setAttribute('aria-pressed',String(s.enabled))
  quick.title=t(waiting?'點一下播放音樂':s.enabled?'關閉背景音樂':'開啟背景音樂');quick.setAttribute('aria-label',quick.title)
  retry.hidden=!(s.enabled&&s.attempted&&s.blocked);retry.textContent='♪ '+t('點一下播放音樂')
  const on=d.getElementById('cozyMusicEnabled'),vol=d.getElementById('cozyMusicVolume'),num=d.getElementById('cozyMusicVolumeValue'),status=d.getElementById('cozyMusicStatus'),tryButton=d.getElementById('cozyMusicTry')
  if(on)on.checked=s.enabled;if(vol)vol.disabled=!!customBlob&&s.stepped&&s.scene==='home';if(vol&&document.activeElement!==vol)vol.value=String(Math.round(s.effectiveVolume*100));if(num)num.textContent=Math.round(s.effectiveVolume*100)+'%'
  if(status){const value=t(labels[s.state]||labels.ready);if(status.textContent!==value)status.textContent=value;status.dataset.state=s.state;status.title=s.error||''}
  const track=d.querySelector('.cozyMusicHeading small'),restore=d.getElementById('cozyLocalRestore'),localHint=d.getElementById('cozyLocalHint')
  if(track)track.textContent=(s.scene==='home'&&customName)||t(SCENE_TRACKS[s.scene]||MUSIC_TRACK_LABEL)
  if(restore)restore.hidden=!customBlob
  if(localHint)localHint.textContent=t(customBlob&&s.stepped?'本機配樂請使用裝置音量鍵。':'本機音樂僅本次使用，不會上傳。')
  if(tryButton){tryButton.hidden=!s.enabled||s.effectiveVolume===0;tryButton.textContent=t(s.running?'重新播放音樂':'點一下播放音樂')}
 }
 let storage;try{storage=window.localStorage}catch{}
 const activateSession=()=>{try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}}
 // Prepare a complete, versioned MP3 before the user gesture. A native
 // streaming resource opened before the PWA worker claims the page can fail
 // mid-flight (real browser FFmpegDemuxer read error). A complete Blob URL
 // keeps playback on one stable byte source and avoids that handoff.
 const prepared=new Map(),inflight=new Map()
 const resolveMediaURL=url=>prepared.get(url)||url
 function primeMediaURL(url){
  if(url.startsWith('blob:'))return Promise.resolve()
  if(prepared.has(url)||inflight.has(url))return inflight.get(url)||Promise.resolve()
  const job=fetch(url,{cache:'force-cache'}).then(async res=>{
   if(res.status!==200)throw Error('Incomplete audio response')
   const bytes=await res.arrayBuffer();if(bytes.byteLength<10000)throw Error('Incomplete audio bytes')
   prepared.set(url,URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'})))
  }).catch(()=>{}).finally(()=>inflight.delete(url))
  inflight.set(url,job);return job
 }

 const trackURL=name=>name.startsWith(trackBases.home)&&customBlob?customBlob:new URL(name+'?v='+(name.startsWith(trackBases.home)?MUSIC_ASSET_VERSION:SCENE_MUSIC_VERSION),d.baseURI).href
 controller=createMusicController({storage,media,stepped,initialScene:'lobby',trackURL,primeMediaURL,resolveMediaURL,hidden:()=>d.hidden,changed:refresh,activateSession})
 entry=entryAudio(media,controller)
 controller.preload();refresh(controller.snapshot())
 // An allowed native autoplay can begin while the lobby is still loading.
 // Never promise audible autoplay on browsers that require a gesture.
 const tryLobby=()=>{
  const s=controller.snapshot()
  if(s.enabled&&!s.attempted&&s.effectiveVolume>0&&!d.hidden)controller.tryAutoplay()
 }
 tryLobby()
 d.addEventListener('visibilitychange',tryLobby)
 window.addEventListener('pageshow',tryLobby)
 // Warm only the next likely scene at the current effective volume. Never
 // download every gain variant of both full-length songs at startup.
 const warmScene=scene=>primeMediaURL(trackURL(musicTrack(controller.snapshot().effectiveVolume,stepped,scene)))
 primeMediaURL(controller.snapshot().asset).then(()=>warmScene('home'))
 let warmedHabitat=false
 const sceneChange=(next,opts={})=>{
  const p=controller.setScene(next,opts)
  if(next==='home'&&!warmedHabitat){warmedHabitat=true;warmScene('habitat')}
  return p
 }
 // This event is dispatched at the actual habitat entry/return boundary,
 // not on a UI timer. The same native player keeps its own gesture unlock.
 document.addEventListener('cozy:music-scene',e=>{
  const next=e.detail?.scene;if(next==='habitat')sceneChange('habitat',{restart:true,gesture:!!e.detail?.gesture})
  else if(next==='home')sceneChange('home',{restart:false,gesture:!!e.detail?.gesture})
 })
 document.addEventListener('cozy:music-prewarm',()=>{if(!warmedHabitat){warmedHabitat=true;warmScene('habitat')}})

 // A very early tap may use the native network URL before its full Blob is
 // ready. Do not let a newly claiming worker interrupt an unfinished stream.
 function registerWhenAudioSafe(){
  if(!('serviceWorker' in navigator)||!window.isSecureContext||window.ROOMLOOM)return
  const state=controller.snapshot()
  if(state.mediaURLKind==='network'&&!media.paused){
   const duration=media.duration,buffered=media.buffered
   if(!Number.isFinite(duration)||!buffered.length||buffered.end(buffered.length-1)<duration-.18){
    setTimeout(registerWhenAudioSafe,800);return
   }
  }
  navigator.serviceWorker.register(new URL('sw.js',d.baseURI),{updateViaCache:'none'}).catch(()=>{})
 }
 primeMediaURL(controller.snapshot().asset).then(registerWhenAudioSafe)
 // Keep the action the visitor actually pressed even if autoplay resolves
 // between pointer-down and click. A visible Play button must not mute music.
 let quickIntent=null
 const quickAction=s=>s.enabled&&!s.running&&s.effectiveVolume>0?'play':s.enabled?'off':'on'
 quick.addEventListener('pointerdown',()=>{quickIntent=quickAction(controller.snapshot())})
 quick.addEventListener('pointercancel',()=>{quickIntent=null})
 quick.onclick=()=>{const s=controller.snapshot(),intent=quickIntent||quickAction(s);quickIntent=null;if(intent==='play'){if(!s.enabled)controller.setEnabled(true,true);else if(!s.running)controller.play(true,s.blocked)}else controller.setEnabled(intent==='on',true)}
 retry.onclick=()=>controller.retry()
 const gesture=e=>{
  if(e.type==='keydown'&&!['Enter',' '].includes(e.key))return
  if(!e.isTrusted||e.type==='pointerdown'&&e.pointerType!=='mouse')return
  const musicControl=e.target?.closest?.('#cozyMusicQuick,#cozyMusicRetry,#cozyMusicEnabled,#cozyMusicTry,#cozyMusicVolume,#cozyLocalMusic,#cozyLocalChoose,#cozyLocalRestore,#enterHome,#cozyTutorialEntry')
  if(musicControl)return
  const state=controller.snapshot();if(state.enabled&&state.effectiveVolume>0&&!state.running&&(media.paused||state.blocked||!state.attempted))controller.play(true,state.state==='error')
 }
 d.addEventListener('pointerdown',gesture,true);d.addEventListener('pointerup',gesture,true);d.addEventListener('touchend',gesture,true);d.addEventListener('click',gesture,true);d.addEventListener('keydown',gesture,true)
 d.addEventListener('visibilitychange',controller.visibility);window.addEventListener('pagehide',()=>controller.pause('background'));window.addEventListener('pageshow',controller.visibility)
 function settingsPanel(){
  const section=d.createElement('section');section.className='cozyMusicSettings';section.innerHTML='<div class="cozyMusicHeading"><div><b></b><small></small></div><label class="musicSwitch"><input type="checkbox" id="cozyMusicEnabled"><span></span></label></div><div class="cozyVolumeRow"><label for="cozyMusicVolume"></label><input id="cozyMusicVolume" type="range" min="0" max="100" step="1"><span id="cozyMusicVolumeValue"></span></div><small id="cozyMusicVolumeHint"></small><div class="cozyMusicFoot"><small id="cozyMusicStatus" role="status" aria-live="polite"></small><button type="button" id="cozyMusicTry"></button></div>'
  section.querySelector('.cozyMusicHeading b').textContent=t('背景音樂');
  const credits=d.createElement('small');credits.className='cozyMusicCredits';credits.style.cssText='display:block;font-size:11px;line-height:1.5;margin:8px 0;color:#78664f';
  for(const [name,url] of [['Amberlight','https://www.scottbuckley.com.au/library/amberlight/'],['Echoes Of Home','https://www.scottbuckley.com.au/library/echoes-of-home/']]){const link=d.createElement('a');link.textContent=name;link.href=url;link.target='_blank';link.rel='noopener noreferrer';if(credits.childNodes.length)credits.append(' · ');credits.append(link)}
  const lic=d.createElement('a');lic.textContent='CC BY 4.0';lic.href='https://creativecommons.org/licenses/by/4.0/';lic.target='_blank';lic.rel='noopener noreferrer';credits.append(' — Scott Buckley · ',lic,' · full mix / original speed, re-encoded & gain variants');section.append(credits);
  const effects=d.createElement('small');effects.className='cozyMusicCredits';effects.style.cssText=credits.style.cssText;effects.append('Door SFX · ');
  for(const [name,url] of [['Iron Door — themightyglider / forseti1121 (CC0)','https://opengameart.org/content/iron-door'],['Creaky light wooden door — fractilegames','https://opengameart.org/content/creaky-light-wooden-door'],['CC BY 3.0','https://creativecommons.org/licenses/by/3.0/']]){const link=d.createElement('a');link.textContent=name;link.href=url;link.target='_blank';link.rel='noopener noreferrer';effects.append(link,' · ')}
  effects.append('trimmed, filtered, gain & tempo adjusted');section.append(effects);section.querySelector('label[for=cozyMusicVolume]').textContent=t('音量')
  const checkbox=section.querySelector('#cozyMusicEnabled'),slider=section.querySelector('#cozyMusicVolume'),num=section.querySelector('#cozyMusicVolumeValue')
  section.querySelector('#cozyMusicVolumeHint').textContent=t(stepped?'iPhone／iPad 音量分段調整，也可使用實體音量鍵。':'若無聲，請確認裝置媒體音量及音訊輸出。')
  checkbox.setAttribute('aria-label',t('背景音樂'));checkbox.checked=controller.snapshot().enabled;slider.value=String(Math.round(controller.snapshot().effectiveVolume*100));num.textContent=slider.value+'%'
  // Click, not asynchronous change: an iOS user gesture unlocks the player.
  checkbox.onclick=()=>controller.setEnabled(checkbox.checked,true)
  const commit=()=>{controller.setVolume(+slider.value/100,true);slider.value=String(Math.round(controller.snapshot().effectiveVolume*100));num.textContent=slider.value+'%'}
  slider.oninput=()=>{if(stepped)num.textContent=Math.round(nearestMusicLevel(+slider.value/100)*100)+'%';else controller.setVolume(+slider.value/100,false)}
  slider.onchange=commit;slider.onpointerup=commit;slider.ontouchend=commit
  section.querySelector('#cozyMusicTry').onclick=()=>controller.retry()
  const local=d.createElement('div');local.className='cozyMusicLocal'
  const file=d.createElement('input');file.id='cozyLocalMusic';file.type='file';file.accept='audio/*,.mp3,.m4a,.wav,.ogg';file.hidden=true
  const choose=d.createElement('button');choose.id='cozyLocalChoose';choose.type='button';choose.textContent=t('选择本机音乐')
  const restore=d.createElement('button');restore.id='cozyLocalRestore';restore.type='button';restore.textContent=t('恢复内置配乐');restore.hidden=!customBlob
  const hint=d.createElement('small');hint.id='cozyLocalHint';hint.textContent=t('本機音樂僅本次使用，不會上傳。')
  local.append(choose,restore,file,hint)
  if(d.documentElement.dataset.design==='hig'){
   const advanced=d.createElement('details');advanced.className='higAudioOptions'
   const summary=d.createElement('summary');summary.textContent=t('音樂選項')
   advanced.append(summary,section.querySelector('#cozyMusicVolumeHint'),local);section.append(advanced)
  }else section.append(local)
  choose.onclick=()=>file.click()
  function selectLocal(next,name=''){
    const old=customBlob;customBlob=next;customName=name
    if(controller.snapshot().scene!=='home'){if(old)URL.revokeObjectURL(old);refresh(controller.snapshot());return}
    try{media.currentTime=0}catch{}
    // Only a Blob URL is used. No network or plan writes, no audio uploads.
    controller.resetSource();if(controller.snapshot().enabled)controller.retry()
    if(old)URL.revokeObjectURL(old)
    refresh(controller.snapshot())
  }
  file.onchange=()=>{
    const f=file.files?.[0];if(!f)return
    if(f.size>50*1024*1024||!(f.type.startsWith('audio/')||/\.(mp3|m4a|wav|ogg|aac|flac)$/i.test(f.name))){hint.textContent=t('请选取有效的音频文件（不超过 50 MB）');return}
    selectLocal(URL.createObjectURL(f),f.name)
  }
  restore.onclick=()=>selectLocal('')
  queueMicrotask(()=>refresh(controller.snapshot()));return section
 }
 if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa'))window.__cozyMusicQA=()=>controller.snapshot()
 const runtime={entry,settingsPanel,sceneChange,restartForEntry:()=>controller.restartForEntry(true),refresh:()=>refresh(controller.snapshot()),setTranslator(next){t=next;refresh(controller.snapshot())}}
 window.cozyMusicRuntime=runtime
 return runtime
}
