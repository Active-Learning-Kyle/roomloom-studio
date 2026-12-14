import {BELL_SECONDS,traditionalBellSamples} from './cozy-doorbell-chime.js'
// One native media element. Web Audio is opened only by the entry gesture;
// it handles the music envelope and the separately synthesized doorbell.
export function entryAudio(media,controller){
 let ctx,music,source,bell,visit=null,pendingFade=false
 const enabled=()=>{const s=controller.snapshot();return s.enabled&&s.effectiveVolume>0&&!document.hidden}
 const mark=name=>performance.mark?.('cozy-entry-'+name)
 function ramp(level,seconds=0){
  if(!source){controller.setSilenced(level===0);return}
  const p=music.gain,t=ctx.currentTime
  p.cancelScheduledValues(t);p.setValueAtTime(p.value,t)
  if(seconds)p.linearRampToValueAtTime(level,t+seconds)
  else p.setValueAtTime(level,t)
 }
 function silenceNode(v){
  if(v?.node){v.node.onended=null;try{v.node.stop()}catch{};v.node.disconnect();v.node=null}
  if(v?.fx){v.fx.disconnect();v.fx=null}
 }
 function stop(){
  silenceNode(visit);visit=null;pendingFade=false
  controller.setSilenced(false);ramp(1)
 }
 function changed(s){
  if(visit){
   // Muting mid-entry cancels the doorbell but never unmutes the lobby BGM
   // or ends the entry isolation gate.
   if(!s.enabled||!s.effectiveVolume){silenceNode(visit);return}
   if(visit.fx)visit.fx.gain.value=s.effectiveVolume
   return
  }
  if(pendingFade&&s.scene!=='home'){pendingFade=false;controller.setSilenced(false);ramp(1,.24)}
  if(pendingFade&&s.scene==='home'&&s.running){
   pendingFade=false;mark('fade-in');controller.setSilenced(false);ramp(1,.62)
  }
 }
 const bellSeconds=BELL_SECONDS
 function twoNotes(){
  const samples=traditionalBellSamples(ctx.sampleRate),buf=ctx.createBuffer(1,samples.length,ctx.sampleRate);buf.copyToChannel(samples,0);return buf
 }
 function start(){
  stop()
  const audible=!media.paused&&!media.muted
  visit={rang:false}
  if(!enabled()){controller.setSilenced(true);if(source)ramp(0);return}
  try{
   ctx??=new (window.AudioContext||window.webkitAudioContext)()
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
   if(!source){
    music=ctx.createGain();music.connect(ctx.destination)
    source=ctx.createMediaElementSource(media);source.connect(music)
   }
   visit.fx=ctx.createGain();visit.fx.connect(ctx.destination);visit.fx.gain.value=controller.snapshot().effectiveVolume
   bell??=twoNotes()
  }catch{}
  // Unlock synchronously in the real entry gesture. If the graph is unavailable
  // retain a silent native element; never allow a dry BGM leak during the bell.
  if(source){if(!audible)ramp(0);controller.setSilenced(false)}
  else controller.setSilenced(true)
  controller.play(true,false,true)
  mark('fade-out');ramp(0,audible?.34:0)
 }
 function ring(){
  const v=visit
  if(!v||v.rang||!enabled()||!v.fx||ctx.state!=='running')return false
  v.rang=true
  try{
   const node=v.node=ctx.createBufferSource();node.buffer=bell??=twoNotes();node.connect(v.fx)
   node.onended=()=>{node.disconnect();v.node=null;mark('door-end')}
   node.start();v.began=ctx.currentTime;mark('door');return true
  }catch{return false}
 }
 function sinceBell(){
  if(visit?.began==null||ctx.state!=='running')return Infinity
  return Math.max(0,ctx.currentTime-visit.began)
 }
 function arrive(){
  // Called only after the actual entry film has completed and the real room
  // camera has been restored. The old source is silent before switching.
  silenceNode(visit);visit=null
  pendingFade=true;ramp(0)
  controller.setScene('home',{restart:true})
  document.dispatchEvent(new Event('cozy:music-prewarm'))
  if(!enabled()){pendingFade=false;controller.setSilenced(false);ramp(1)}
 }
 const resume=()=>{if(source&&ctx.state!=='running'&&enabled())ctx.resume().catch(()=>{})}
 document.addEventListener('visibilitychange',()=>{if(document.hidden){silenceNode(visit)}else resume()})
 document.addEventListener('click',resume,true);window.addEventListener('pagehide',stop)
 return {start,changed,stop,ring,arrive,sinceBell,bellSeconds}
}
