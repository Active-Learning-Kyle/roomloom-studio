// Tiny, independent first-paint renderer and real download tracker.
// The main renderer reuses these same asset promises; never download twice.
import data from 'virtual:opening-shell'
import {openingWidePose} from './assembly-preview.js'
if(document.documentElement.dataset.openingMode==='B')start()
function start(){
 const $=id=>document.getElementById(id),body=document.body,canvas=$('bootModel')
 const loaded={},done={},promises=new Map(),total=Object.values(data.sizes).reduce((a,b)=>a+b,0)
 let mainReady=false,active=true,raf=0,angle=0,alignment=null,skipRequested=false,gl=null,disposeTimer=0
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 for(const n of Object.keys(data.sizes))loaded[n]=0
 function progress(){
  const bytes=Object.keys(loaded).reduce((sum,n)=>sum+Math.min(loaded[n],data.sizes[n]),0)
  const finished=Object.keys(data.sizes).every(n=>done[n])
  const percent=finished?100:Math.min(99,Math.floor(bytes/total*100))
  body.dataset.resourcePercent=String(percent)
  body.dataset.resourceStage=finished?(mainReady?'ready':'decoding'):'download'
  $('liveProgress').style.setProperty('--actual-progress',percent/100)
  $('livePercent').textContent=percent+'%'
  $('liveProgress').setAttribute('aria-valuenow',String(percent))
  $('liveHeadline').textContent=finished&&mainReady&&body.dataset.phase!=='loading'?'正在布置你的小窩':'正在準備你的小窩'
  $('liveStage').textContent=finished?(mainReady?'資源下載完成':'正在準備 3D 模型'):'正在載入模型'
 }
 function asset(name){
  if(!Object.hasOwn(data.sizes,name))return fetch(new URL('../'+name,location.href)).then(r=>{if(!r.ok)throw Error('無法載入 '+name);return r.arrayBuffer()})
  if(!promises.has(name)){
   const p=fetch(new URL('../'+name,location.href),{priority:name==='walls.glb'?'low':'high'}).then(async r=>{
    if(!r.ok)throw Error('無法載入 '+name)
    if(!r.body?.getReader){const buf=await r.arrayBuffer();loaded[name]=buf.byteLength;done[name]=true;progress();return buf}
    const reader=r.body.getReader(),chunks=[];let size=0
    for(;;){const {done:finish,value}=await reader.read();if(finish)break;if(value){chunks.push(value);size+=value.byteLength;loaded[name]=size;progress()}}
    const buf=new Uint8Array(size);let p=0;for(const c of chunks){buf.set(c,p);p+=c.length}
    loaded[name]=size;done[name]=true;progress();return buf.buffer
   }).catch(e=>{promises.delete(name);loaded[name]=0;delete done[name];body.dataset.resourceStage='error';throw e})
   promises.set(name,p);p.catch(()=>{})
  }
  return promises.get(name)
 }
 // Start downloading before the much larger main bundle initializes.
 progress();asset('home.json');asset('home.glb');asset('walls.glb')
 const earlySkip=()=>{skipRequested=true;$('skip').hidden=true}
 $('skip').addEventListener('click',earlySkip)
 function stop(fade=false){
  active=false;cancelAnimationFrame(raf);clearTimeout(disposeTimer)
  if(alignment){clearTimeout(alignment.timer);alignment.resolve();alignment=null}
  const dispose=()=>{canvas.hidden=true;if(gl){gl.getExtension('WEBGL_lose_context')?.loseContext();gl=null}}
  if(fade&&!reduce&&!canvas.hidden)disposeTimer=setTimeout(dispose,220);else dispose()
  progress()
 }
 function align(){
  if(!active||!gl||reduce||Math.abs(angle)<.012){angle=0;return Promise.resolve()}
  return new Promise(resolve=>{alignment={start:performance.now(),from:angle,resolve,timer:setTimeout(()=>{if(alignment){alignment=null;angle=0;resolve()}},300)}})
 }
 window.cozyOpeningBoot={asset,align,stop,ready(){mainReady=true;progress()},takeSkip(){ $('skip').removeEventListener('click',earlySkip);return skipRequested },state(){return {loaded:{...loaded},done:{...done},percent:Number(body.dataset.resourcePercent)}}}
 try{
  gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'})
  if(!gl){canvas.hidden=true;return}
  const decode=(b,Type)=>{const s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return new Type(a.buffer)}
  const coords=decode(data.coords,Int16Array),colors=decode(data.colors,Uint8Array),indices=decode(data.indices,Uint16Array)
  const vertex=`#version 300 es
  in vec3 pos;in vec3 color;out vec3 vWorld;out vec3 vColor;
  uniform vec3 eye,forward,right,up;uniform vec2 lens;uniform float shadow,unit;
  void main(){vec3 p=pos*unit;if(shadow>0.5){p.x+=p.y*.14;p.z+=p.y*.08;p.y=-.67;}
  vec3 d=p-eye;float z=dot(d,forward);gl_Position=vec4(dot(d,right)/lens.x,dot(d,up)/lens.y,z*1.00061-.06002,z);
  vWorld=p;vColor=color;}`
  const fragment=`#version 300 es
  precision highp float;in vec3 vWorld;in vec3 vColor;uniform float shadow;out vec4 frag;
  void main(){if(shadow>0.5){frag=vec4(.88,.85,.81,1.);return;}
  vec3 n=normalize(cross(dFdx(vWorld),dFdy(vWorld)));if(!gl_FrontFacing)n=-n;
  float light=.88+.12*max(0.,dot(n,normalize(vec3(-.35,.88,.32))));
  frag=vec4(vColor*light,1.);}`
  const compile=(type,src)=>{const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
  const program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)||'Preview shader failed')
  gl.useProgram(program)
  const array=(name,a,type,normalized)=>{const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);const i=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,type,normalized,0,0)}
  array('pos',coords,gl.SHORT,false);array('color',colors,gl.UNSIGNED_BYTE,true)
  const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
  const uniform=n=>gl.getUniformLocation(program,n),u={};for(const n of ['eye','forward','right','up','lens','shadow','unit'])u[n]=uniform(n)
  gl.uniform1f(u.unit,data.units)
  gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0)
  const norm=a=>{const m=Math.hypot(...a);return a.map(v=>v/m)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
  let first=0
  function draw(now){
   if(!active)return
   first||=now
   if(alignment){
    const t=Math.min(1,(now-alignment.start)/190),e=t*t*(3-2*t);angle=alignment.from*(1-e)
    if(t===1){const a=alignment;clearTimeout(a.timer);alignment=null;angle=0;a.resolve()}
   }else if(!reduce&&!mainReady)angle=.18*Math.sin((now-first)/1250)
   const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight),ratio=Math.min(devicePixelRatio||1,1.15)
   if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);gl.viewport(0,0,canvas.width,canvas.height)}
   const pose=openingWidePose(data.rooms,Math.max(.25,w/h),angle),f=norm(pose.target.map((v,i)=>v-pose.position[i])),r=norm(cross(f,[0,1,0])),up=cross(r,f),tan=Math.tan(pose.fov*Math.PI/360)
   gl.uniform3fv(u.eye,pose.position);gl.uniform3fv(u.forward,f);gl.uniform3fv(u.right,r);gl.uniform3fv(u.up,up);gl.uniform2f(u.lens,tan*w/h,tan)
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   gl.disable(gl.DEPTH_TEST);gl.uniform1f(u.shadow,1);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
   gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform1f(u.shadow,0);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
   body.dataset.bootFrame='ready'
   raf=requestAnimationFrame(draw)
  }
  canvas.hidden=false;raf=requestAnimationFrame(draw)
 }catch(e){console.warn('Lightweight opening unavailable',e);canvas.hidden=true;gl=null}
}
