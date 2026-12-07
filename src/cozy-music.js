// One native media player, independent from plan storage. iOS uses its native
// playback session rather than a Web Audio graph that can report running while silent.
export const MUSIC_PREF_KEY='cozy.detailPreview5.music.v1',MUSIC_LOOP_SECONDS=40,DEFAULT_MUSIC_VOLUME=.24
export const MUSIC_ASSET_VERSION='18.5-detail21'
export const MOBILE_MUSIC_LEVELS=Object.freeze([0,.12,.24,.5,.75,1])
const clamp=v=>Math.max(0,Math.min(1,Number(v)||0))
export const nearestMusicLevel=v=>clamp(v)===0?0:MOBILE_MUSIC_LEVELS.slice(1).reduce((a,b)=>Math.abs(b-clamp(v))<Math.abs(a-clamp(v))?b:a)
export const isAppleTouchMedia=(nav={})=>/iPhone|iPad|iPod/i.test(nav.userAgent||'')||(nav.platform==='MacIntel'&&nav.maxTouchPoints>1)
export function musicTrack(volume,stepped=false){
 const v=stepped?nearestMusicLevel(volume):1
 return 'quiet-afternoon-loop'+(v>0&&v<1?'-'+Math.round(v*100):'')+'.mp3'
}
export function readMusicPreference(storage){
 try{const p=JSON.parse(storage?.getItem(MUSIC_PREF_KEY)||'null');if(p&&typeof p.enabled==='boolean'&&Number.isFinite(p.volume))return {enabled:p.enabled,volume:clamp(p.volume)}}catch{}
 return {enabled:true,volume:DEFAULT_MUSIC_VOLUME}
}
export function createMusicController({storage,media,stepped=false,trackURL=name=>name,primeMediaURL=()=>{},resolveMediaURL=url=>url,hidden=()=>false,changed=()=>{},activateSession=()=>{},delay=(f,ms)=>setTimeout(f,ms)}){
 const pref=readMusicPreference(storage)
 let attempted=false,startCount=0,progress=0,lastTime=0,status='ready',error='',playPromise='idle',pending=null,pendingGesture=false,token=0,asset='',mediaURL='',failedMediaURL='',seekAt=0
 const volume=()=>stepped?nearestMusicLevel(pref.volume):pref.volume
 const desired=()=>pref.enabled&&volume()>0&&!hidden()
 const persist=()=>{try{storage?.setItem(MUSIC_PREF_KEY,JSON.stringify(pref))}catch{}}
 const snapshot=()=>({enabled:pref.enabled,volume:pref.volume,effectiveVolume:volume(),stepped,attempted,blocked:status==='retry'||status==='error',backend:'native-media',state:status,context:status==='playing'?'running':media.paused?'suspended':'loading',running:status==='playing'&&desired()&&!media.paused,startCount,sourceAlive:startCount>0,loop:!!media.loop,duration:Number.isFinite(media.duration)?media.duration:0,playSeconds:progress,position:Number(media.currentTime)||0,paused:!!media.paused,muted:!!media.muted,readyState:media.readyState,networkState:media.networkState,playPromise,error,asset,mediaURLKind:mediaURL.startsWith('blob:')?'blob':mediaURL?'network':'none'})
 const notify=()=>changed(snapshot())
 function setStatus(v,reason=''){if(status!==v||error!==reason){status=v;error=reason;notify()}}
 function applyVolume(){media.muted=volume()===0;try{media.volume=stepped?1:volume()}catch{}}
 function prepare(force=false){
  const next=trackURL(musicTrack(volume(),stepped))
  primeMediaURL(next)
  const prepared=resolveMediaURL(next),physical=force&&prepared===failedMediaURL&&prepared!==next?next:prepared
  if(!force&&asset===next&&mediaURL){applyVolume();if(!media.paused||mediaURL===physical)return false}
  seekAt=Number(media.currentTime)||0;lastTime=0;asset=next;mediaURL=physical
  token++;pending=null;media.pause();media.src=physical;media.loop=true
  applyVolume()
  if(force)try{media.load()}catch{}
  return true
 }
 function pause(reason=hidden()?'background':!pref.enabled?'off':volume()===0?'muted':'ready'){
  token++;pending=null;playPromise='idle';media.pause();applyVolume();setStatus(reason);notify()
 }
 function watch(id){delay(()=>{if(id===token&&desired()&&status!=='playing')setStatus('retry','NoPlaybackProgress')},8500)}
 function play(gesture=false,force=false){
  if(!desired()){pause();return Promise.resolve(false)}
  if(!attempted&&!gesture)return Promise.resolve(false)
  attempted=true
  if(force||media.error||!mediaURL||asset!==trackURL(musicTrack(volume(),stepped)))prepare(force||!!media.error)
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
 function preload(){asset=trackURL(musicTrack(volume(),stepped));primeMediaURL(asset);applyVolume();setStatus(!pref.enabled?'off':volume()===0?'muted':'ready');notify()}
 media.addEventListener('loadedmetadata',()=>{
  if(seekAt>0&&Number.isFinite(media.duration)&&media.duration>0){try{media.currentTime=seekAt%media.duration}catch{}}
  seekAt=0;lastTime=Number(media.currentTime)||0;notify()
 })
 media.addEventListener('timeupdate',()=>{
  const now=Number(media.currentTime)||0
  let delta=now-lastTime
  if(delta<0&&lastTime>Math.max(0,(media.duration||40)-2)&&now<2)delta=(media.duration||40)-lastTime+now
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
 return {snapshot,preload,play,retry:()=>play(true,true),setEnabled,setVolume,visibility,pause}
}
export function installCozyMusic(t){
 const d=document,quick=d.createElement('button'),retry=d.createElement('button'),media=d.createElement('audio')
 quick.id='cozyMusicQuick';quick.type='button';retry.id='cozyMusicRetry';retry.type='button';retry.hidden=true
 media.id='cozyMusicPlayer';media.preload='none';media.loop=true;media.setAttribute('playsinline','');media.setAttribute('webkit-playsinline','');media.setAttribute('aria-hidden','true')
 d.getElementById('cozyWelcome')?.append(quick);d.body.append(media,retry)
 let controller
 // iPhone/iPad hardware volume is not reliably writable by script. Native
 // gain-scaled assets make the web slider genuinely change the music level.
 let stepped=isAppleTouchMedia(navigator)
 if(!stepped)try{media.volume=.24;stepped=Math.abs(media.volume-.24)>.01;media.volume=1}catch{stepped=true}
 const labels={off:'音樂已關閉',muted:'音量為零',playing:'播放中',retry:'等待點擊播放',error:'音樂載入失敗',loading:'音樂載入中',background:'音樂暫停',ready:'準備播放'}
 function refresh(s){
  quick.textContent=s.enabled?'♪':'♪̸';quick.setAttribute('aria-pressed',String(s.enabled));quick.title=t(s.enabled&&(s.blocked||!s.attempted)?'點一下播放音樂':s.enabled?'關閉背景音樂':'開啟背景音樂');quick.setAttribute('aria-label',quick.title)
  retry.hidden=!(s.enabled&&s.attempted&&s.blocked);retry.textContent='♪ '+t('點一下播放音樂')
  const on=d.getElementById('cozyMusicEnabled'),vol=d.getElementById('cozyMusicVolume'),num=d.getElementById('cozyMusicVolumeValue'),status=d.getElementById('cozyMusicStatus'),tryButton=d.getElementById('cozyMusicTry')
  if(on)on.checked=s.enabled;if(vol&&document.activeElement!==vol)vol.value=String(Math.round(s.effectiveVolume*100));if(num)num.textContent=Math.round(s.effectiveVolume*100)+'%'
  if(status){const value=t(labels[s.state]||labels.ready);if(status.textContent!==value)status.textContent=value;status.dataset.state=s.state;status.title=s.error||''}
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
  if(prepared.has(url)||inflight.has(url))return inflight.get(url)||Promise.resolve()
  const job=fetch(url,{cache:'force-cache'}).then(async res=>{
   if(res.status!==200)throw Error('Incomplete audio response')
   const bytes=await res.arrayBuffer();if(bytes.byteLength<10000)throw Error('Incomplete audio bytes')
   prepared.set(url,URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'})))
  }).catch(()=>{}).finally(()=>inflight.delete(url))
  inflight.set(url,job);return job
 }

 const trackURL=name=>new URL(name+'?v='+MUSIC_ASSET_VERSION,d.baseURI).href
 controller=createMusicController({storage,media,stepped,trackURL,primeMediaURL,resolveMediaURL,hidden:()=>d.hidden,changed:refresh,activateSession})
 controller.preload();refresh(controller.snapshot())
 if(stepped)primeMediaURL(controller.snapshot().asset).then(()=>{const warm=()=>MOBILE_MUSIC_LEVELS.filter(v=>v>0).forEach(v=>primeMediaURL(trackURL(musicTrack(v,true))));if('requestIdleCallback'in window)requestIdleCallback(warm,{timeout:6000});else setTimeout(warm,1500)})
 if('serviceWorker' in navigator&&window.isSecureContext&&!window.ROOMLOOM)navigator.serviceWorker.register(new URL('sw.js',d.baseURI),{updateViaCache:'none'}).catch(()=>{})
 quick.onclick=()=>{const s=controller.snapshot();if(s.enabled&&(s.blocked||!s.attempted))controller.play(true,s.blocked);else controller.setEnabled(!s.enabled,true)}
 retry.onclick=()=>controller.retry()
 const gesture=e=>{
  if(!e.isTrusted||e.type==='pointerup'&&e.pointerType==='mouse'||e.type!=='click'&&navigator.userActivation&&!navigator.userActivation.isActive)return
  const a=e.target?.closest?.('#enterHome,#cozyTutorialEntry')
  if(a&&!a.disabled)controller.play(true)
  else if(controller.snapshot().blocked&&!e.target?.closest?.('#cozyMusicQuick,#cozyMusicRetry,#cozyMusicEnabled,#cozyMusicTry,#cozyMusicVolume'))controller.play(true,true)
 }
 d.addEventListener('pointerup',gesture,true);d.addEventListener('touchend',gesture,true);d.addEventListener('click',gesture,true)
 d.addEventListener('visibilitychange',controller.visibility);window.addEventListener('pagehide',()=>controller.pause('background'));window.addEventListener('pageshow',controller.visibility)
 function settingsPanel(){
  const section=d.createElement('section');section.className='cozyMusicSettings';section.innerHTML='<div class="cozyMusicHeading"><div><b></b><small>Quiet Afternoon · 小窩的午後</small></div><label class="musicSwitch"><input type="checkbox" id="cozyMusicEnabled"><span></span></label></div><div class="cozyVolumeRow"><label for="cozyMusicVolume"></label><input id="cozyMusicVolume" type="range" min="0" max="100" step="1"><span id="cozyMusicVolumeValue"></span></div><small id="cozyMusicVolumeHint"></small><div class="cozyMusicFoot"><small id="cozyMusicStatus" role="status" aria-live="polite"></small><button type="button" id="cozyMusicTry"></button></div>'
  section.querySelector('.cozyMusicHeading b').textContent=t('背景音樂');section.querySelector('label[for=cozyMusicVolume]').textContent=t('音量')
  const checkbox=section.querySelector('#cozyMusicEnabled'),slider=section.querySelector('#cozyMusicVolume'),num=section.querySelector('#cozyMusicVolumeValue')
  section.querySelector('#cozyMusicVolumeHint').textContent=t(stepped?'iPhone／iPad 音量分段調整，也可使用實體音量鍵。':'若無聲，請確認裝置媒體音量及音訊輸出。')
  checkbox.setAttribute('aria-label',t('背景音樂'));checkbox.checked=controller.snapshot().enabled;slider.value=String(Math.round(controller.snapshot().effectiveVolume*100));num.textContent=slider.value+'%'
  // Click, not asynchronous change: an iOS user gesture unlocks the player.
  checkbox.onclick=()=>controller.setEnabled(checkbox.checked,true)
  const commit=()=>{controller.setVolume(+slider.value/100,true);slider.value=String(Math.round(controller.snapshot().effectiveVolume*100));num.textContent=slider.value+'%'}
  slider.oninput=()=>{if(stepped)num.textContent=Math.round(nearestMusicLevel(+slider.value/100)*100)+'%';else controller.setVolume(+slider.value/100,false)}
  slider.onchange=commit;slider.onpointerup=commit;slider.ontouchend=commit
  section.querySelector('#cozyMusicTry').onclick=()=>controller.retry()
  queueMicrotask(()=>refresh(controller.snapshot()));return section
 }
 if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa'))window.__cozyMusicQA=()=>controller.snapshot()
 return {settingsPanel,refresh:()=>refresh(controller.snapshot())}
}
