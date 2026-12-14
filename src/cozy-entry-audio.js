import {BELL_SECONDS,traditionalBellSamples} from './cozy-doorbell-chime.js'

export const ENTRY_DOOR_SOUNDS=Object.freeze({gate:'entry-iron-gate-r27.wav',wood:'entry-wood-door-r27.wav'})
// Music stays on the native media output, including on iOS. Only the short
// door effects use Web Audio; a suspended/resuming graph cannot swallow the
// piano's first notes while its media clock advances silently.
export function entryAudio(media,controller,{readEffect=async name=>{
 const response=await fetch(new URL(name,document.baseURI),{cache:'force-cache'});if(!response.ok)throw Error('Door effect unavailable');return response.arrayBuffer()
},schedule=(f,ms)=>setTimeout(f,ms),now=()=>performance.now()}={}){
 let ctx,bell,visit=null
 const enabled=()=>{const s=controller.snapshot();return s.enabled&&s.effectiveVolume>0&&!document.hidden}
 const mark=name=>performance.mark?.('cozy-entry-'+name)
 // Small independent requests start during the lobby, not at door contact.
 // The bytes are decoded only after the trusted entry gesture opens the FX graph.
 const bytes=new Map(),buffers=new Map(),decoding=new Map()
 const warm=name=>{if(!bytes.has(name))bytes.set(name,Promise.resolve().then(()=>readEffect(name)).catch(()=>null));return bytes.get(name)}
 for(const name of Object.values(ENTRY_DOOR_SOUNDS))warm(name)
 function decode(name){
  if(!ctx||buffers.has(name)||decoding.has(name))return
  const job=warm(name).then(data=>data?ctx.decodeAudioData(data.slice(0)):null).then(buffer=>{if(buffer)buffers.set(name,buffer);else bytes.delete(name)}).catch(()=>{bytes.delete(name)}).finally(()=>decoding.delete(name))
  decoding.set(name,job)
 }
 function silenceNodes(v){
  if(!v)return
  for(const node of v.nodes){node.onended=null;try{node.stop()}catch{};try{node.disconnect()}catch{}}
  v.nodes.clear()
  if(v.fx){try{v.fx.disconnect()}catch{};v.fx=null}
 }
 function stop(){
  const v=visit;visit=null;silenceNodes(v)
  if(v)controller.cancelEntryHome?.()
  controller.setEntryLevel(1);controller.setSilenced(false)
 }
 function changed(s){
  if(!visit)return
  if(!s.enabled||!s.effectiveVolume){silenceNodes(visit);return}
  if(visit.fx)visit.fx.gain.value=s.effectiveVolume
 }
 const bellSeconds=BELL_SECONDS
 function twoNotes(){const samples=traditionalBellSamples(ctx.sampleRate),buf=ctx.createBuffer(1,samples.length,ctx.sampleRate);buf.copyToChannel(samples,0);return buf}
 function start(){
  stop()
  const state=controller.snapshot(),audible=!media.paused&&!media.muted
  const v=visit={rang:false,doors:new Set(),nodes:new Set(),parked:false}
  if(!enabled()){controller.setSilenced(true);return}
  try{
   ctx??=new (window.AudioContext||window.webkitAudioContext)()
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
   v.fx=ctx.createGain();v.fx.connect(ctx.destination);v.fx.gain.value=state.effectiveVolume
   bell??=twoNotes();for(const name of Object.values(ENTRY_DOOR_SOUNDS))decode(name)
  }catch{}
  // Native play/unlock in this trusted gesture, but no music graph or late
  // fade-in. On stepped iOS volume the outgoing lobby stops being audible
  // immediately; other browsers use their native volume for the short fade.
  const fade=audible&&!state.stepped
  if(!fade)controller.setEntryLevel(0)
  controller.play(true,false,true)
  mark('fade-out')
  if(fade){const startAt=now(),tick=()=>{if(visit!==v||v.parked)return;const level=Math.max(0,1-(now()-startAt)/340);controller.setEntryLevel(level);if(level>0)schedule(tick,25)};schedule(tick,25)}
 }
 function playEffect(v,buffer,label){
  if(!v||!buffer||!enabled()||!v.fx||ctx?.state!=='running')return false
  let node
  try{
   node=ctx.createBufferSource();node.buffer=buffer;node.connect(v.fx);v.nodes.add(node)
   node.onended=()=>{node.disconnect();v.nodes.delete(node);mark(label+'-end')}
   node.start();mark(label);return true
  }catch{if(node){v.nodes.delete(node);try{node.disconnect()}catch{}}return false}
 }
 function park(v){
  if(!v||v.parked)return
  v.parked=true;controller.setEntryLevel(0);controller.setSilenced(true)
  controller.parkEntryHome()
 }
 function ring(){
  const v=visit;if(!v||v.rang)return false
  v.rang=true;park(v)
  if(playEffect(v,bell,'door')){v.began=ctx.currentTime;return true}
  return false
 }
 function door(kind){
  const v=visit;if(!v||!Object.hasOwn(ENTRY_DOOR_SOUNDS,kind)||v.doors.has(kind))return false
  v.doors.add(kind)
  // Never play a late download after a leaf is already open. The visual
  // entrance remains usable even if a browser or network refuses an effect.
  return playEffect(v,buffers.get(ENTRY_DOOR_SOUNDS[kind]),kind+'-open')
 }
 function sinceBell(){if(visit?.began==null||ctx?.state!=='running')return Infinity;return Math.max(0,ctx.currentTime-visit.began)}
 function arrive(){
  const v=visit;if(!v)return false
  park(v);visit=null;silenceNodes(v)
  // The actual room UI & camera have already rendered. Pause and seek to zero
  // BEFORE opening the native audio path. No graph, fade-in or late callback
  // can run the score under a mute.
  controller.pause();controller.setEntryLevel(1);controller.setSilenced(false)
  mark('home-start');const result=controller.releaseEntryHome()
  document.dispatchEvent(new Event('cozy:music-prewarm'));return result
 }
 const resume=()=>{if(ctx&&ctx.state!=='running'&&enabled())ctx.resume().catch(()=>{})}
 document.addEventListener('visibilitychange',()=>{if(document.hidden){silenceNodes(visit)}else resume()})
 document.addEventListener('click',resume,true);window.addEventListener('pagehide',stop)
 return {start,changed,stop,ring,door,arrive,sinceBell,bellSeconds}
}
