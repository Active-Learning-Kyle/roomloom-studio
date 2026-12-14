// Reuse one native piano and one graph for the life of this page.
export function entryAudio(media,controller){
 let ctx,music,source,bell,visit=null
 const enabled=()=>{const s=controller.snapshot();return s.enabled&&s.effectiveVolume>0&&!document.hidden}
 const mark=name=>performance.mark?.('cozy-entry-'+name)
 function ramp(level,seconds){
  if(!source){media.muted=level===0||controller.snapshot().effectiveVolume===0;return}
  const p=music.gain,t=ctx.currentTime
  p.cancelScheduledValues(t);p.setValueAtTime(p.value,t)
  if(seconds)p.linearRampToValueAtTime(level,t+seconds)
  else p.setValueAtTime(level,t)
 }
 function stop(){
  if(!visit)return
  if(visit.node){visit.node.onended=null;try{visit.node.stop()}catch{};visit.node.disconnect()}
  visit.fx?.disconnect();visit=null;ramp(1,0)
 }
 function changed(s){
  if(!visit)return
  if(!s.enabled||!s.effectiveVolume){stop();return}
  if(visit.fx)visit.fx.gain.value=s.effectiveVolume
 }
 function start(){
  stop()
  if(!enabled())return
  const audible=!media.paused&&!media.muted
  visit={rang:false}
  try{
   ctx??=new (window.AudioContext||window.webkitAudioContext)()
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
   if(!source){
    music=ctx.createGain();music.connect(ctx.destination)
    source=ctx.createMediaElementSource(media);source.connect(music)
   }
   visit.fx=ctx.createGain();visit.fx.connect(ctx.destination);visit.fx.gain.value=controller.snapshot().effectiveVolume
  }catch{}
  // When autoplay was denied, unlock in the entry click at zero gain.
  // A still-loading theme must not leak a piano note over the bell.
  if(!audible&&source)ramp(0,0)
  controller.play(true,false,true)
  mark('fade-out');ramp(0,audible?.34:0)
 }
 const bellSeconds=1.94
 function twoNotes(){
  const rate=ctx.sampleRate,n=Math.ceil(rate*bellSeconds),buf=ctx.createBuffer(1,n,rate),out=buf.getChannelData(0)
  // A pair of struck brass bars. The partials decay before the resonant tone.
  const note=(t,f,decay)=>{
   if(t<0)return 0
   const a=2*Math.PI*f*t
   return (1-Math.exp(-t*330))*(
     (Math.sin(a)+.19*Math.sin(a*1.0021))*Math.exp(-t*decay)
     +.22*Math.sin(a*2.008)*Math.exp(-t*5.6)
     +.11*Math.sin(a*2.754)*Math.exp(-t*9)
     +.046*Math.sin(a*5.407)*Math.exp(-t*22))
  }
  const ring=t=>note(t,659.255,3.22)+.96*note(t-.60,493.883,2.53)
  for(let i=0;i<n;i++){
   const t=i/rate,fade=Math.min(1,(bellSeconds-t)/.25)
   out[i]=.49*(ring(t)+.076*ring(t-.037)+.039*ring(t-.071))*fade*fade*(3-2*fade)
  }
  return buf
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
  const v=visit;if(!v)return
  v.fx?.disconnect();visit=null
  if(!enabled()){ramp(1,0);return}
  try{media.currentTime=0}catch{}
  if(media.paused)controller.play(false,false,true)
  mark('fade-in');ramp(1,.62)
 }
 const resume=()=>{if(source&&ctx.state!=='running'&&enabled())ctx.resume().catch(()=>{})}
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(visit?.node)try{visit.node.stop()}catch{}}else resume()})
 document.addEventListener('click',resume,true);window.addEventListener('pagehide',stop)
 return {start,changed,stop,ring,arrive,sinceBell,bellSeconds}
}

