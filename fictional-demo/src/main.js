import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {ROOMS,ENTRANCE,initialPlan,clone,roomFor,canPlace,moveGroup,supportAt,findSpace,rect,MAX_RESIDENTS,freshCare,lifeStage,advanceCare,movedSupply,SAVE_KEY,CARE_KEY,PREF_KEY} from './demo-data.js'
import {makeObject,applyState,box,ball,tube,makeHabitat,updateHabitat,canSpawnHabitat} from './demo-models.js'
import {artCatalog} from './art-catalog.js'
import {visualHullGeometry} from './photo-shape.js'
import {normalizeLife,beginPairing,advancePairing,lifePairReason,pairs,inviteUnrelated} from './hamster-life.js'
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
const el=(tag,text,cl='')=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;e.className=cl;return e}
const button=(text,fn,cl='',id='')=>{const e=el('button',text,cl);e.type='button';if(id)e.id=id;e.onclick=fn;return e}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),smooth=n=>{n=clamp(n,0,1);return n*n*(3-2*n)}
const get=(key,fallback)=>{try{const v=JSON.parse(localStorage.getItem(key));return v??fallback}catch{return fallback}}
const write=(key,v)=>{try{localStorage.setItem(key,JSON.stringify(v));return true}catch{return false}}
let pref={lang:'zh',reduce:false,music:true,volume:.24,...get(PREF_KEY,{})}
let items=get(SAVE_KEY,null)?.items
if(!Array.isArray(items)||!items.length||items.some(i=>!i.id||!roomFor(i.room)||!Array.isArray(i.size)))items=initialPlan()
items=clone(items);for(const i of items)if(['projector','door','gate'].includes(i.type)&&['living-projector','main-door','main-gate'].includes(i.id))i.open=false
let saved=clone(items),history=[],future=[],dirty=false,focus='',selected=new Set(),multi=false,mode='orbit',phase='loading',placement=null,lesson=null,observe=false,preObserve=null
let care=get(CARE_KEY,freshCare());if(!care?.residents||!Array.isArray(care.residents)||!care.layout)care=freshCare()
care=normalizeLife(care,clone(care));care.residents=care.residents.slice(0,MAX_RESIDENTS)
const item=id=>items.find(i=>i.id===id),lang=(zh,en)=>pref.lang==='en'?en:zh,name=i=>pref.lang==='en'?(i.en||i.name):i.name,reduce=()=>pref.reduce||matchMedia('(prefers-reduced-motion: reduce)').matches,compact=()=>matchMedia('(max-width:870px),(max-height:520px)').matches
let noticeTimer=0
function notice(text){const n=$('#notice');n.textContent=text;n.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{n.hidden=true},3800)}
const stage=$('#stage'),world=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'})
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.25));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12
stage.append(renderer.domElement);renderer.domElement.tabIndex=0;renderer.domElement.setAttribute('aria-label','Interactive fictional 3D home')
const canvas=renderer.domElement,sceneRoot=new T.Group(),architecture=new T.Group(),furniture=new T.Group(),effects=new T.Group(),outlines=new T.Group()
world.add(sceneRoot);sceneRoot.add(architecture,furniture,effects,outlines)
const sky=new T.HemisphereLight(0xfff9ed,0x858077,2.4),sun=new T.DirectionalLight(0xfff1dc,2.85)
sun.position.set(-6,13,5);sun.target.position.set(5,0,3);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.1,far:40});sun.shadow.normalBias=.03;world.add(sky,sun,sun.target)
world.background=new T.Color('#eee9e0')
const ground=new T.Mesh(new T.PlaneGeometry(180,180),new T.MeshStandardMaterial({color:'#eee9e0',roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.18;ground.receiveShadow=true;world.add(ground)
const cam=new T.PerspectiveCamera(45,1,.025,100),planCam=new T.OrthographicCamera(-10,10,10,-10,.03,100),insideCam=new T.PerspectiveCamera(70,1,.025,80);let camera=cam
const controls=new OrbitControls(cam,canvas);controls.enableDamping=true;controls.dampingFactor=.10;controls.enablePan=false;controls.minDistance=3;controls.maxDistance=42;controls.maxPolarAngle=Math.PI*.48;controls.rotateSpeed=.54;controls.zoomSpeed=.85
const planControl=new OrbitControls(planCam,canvas);planControl.enableRotate=false;planControl.enablePan=true;planControl.enableDamping=true;planControl.minZoom=.65;planControl.maxZoom=4;planControl.enabled=false
const center=new T.Vector3(5.8,.35,3.7),wallMeshes=[],nodes=new Map(),cageMap=new Map(),ray=new T.Raycaster(),ndc=new T.Vector2(),floorPlane=new T.Plane(new T.Vector3(0,1,0),0)
let night=false,animationLock=true,autoOrbit=true,orbitPauseUntil=0,lastRender=0,lastFrame=0,insideYaw=0,insidePitch=0,crouching=false,stance='standing',jumpY=0,jumpV=0,nearId='',held=new Set(),joystick={x:0,z:0},drag=null,activePointers=new Map(),lastActionPoint=null
function wall(w,h,d,x,y,z,color='#f5efe4',normal=[0,0]){const m=box(architecture,w,h,d,x,y,z,color);m.receiveShadow=true;m.castShadow=true;wallMeshes.push({m,normal,x,z,height:h,originalY:y,outer:normal[0]!==0&&(x<.15||x>11.45)||normal[1]!==0&&(z<.15||z>7.25)});return m}
function buildArchitecture(){
 for(const r of ROOMS){
  const [x,z,X,Z]=r.bounds,w=X-x,d=Z-z,cx=(x+X)/2,cz=(z+Z)/2
  const f=box(architecture,w,.15,d,cx,-.075,cz,r.floor);f.userData.room=r.id;f.receiveShadow=true
  // Original alternating plank/tile details, no texture photos.
  if(r.id==='bath'||r.id==='kitchen'){for(let a=x+.4;a<X;a+=.42)box(architecture,.008,.002,d,a,.002,cz,'#babdb3');for(let b=z+.4;b<Z;b+=.42)box(architecture,w,.002,.008,cx,.002,b,'#babdb3')}
  else for(let a=x+.35;a<X;a+=.32)box(architecture,.008,.002,d,a,.003,cz,'#c8b191')
  const h=r.height
  // Inner wall passages are independently invented. Separate wall segments
  // keep the center opening clear, with full-height headers above it.
  function horizontal(v,n,opening){const gap=opening?.width||.9,mid=opening?.x??cx,a=mid-gap/2,b=mid+gap/2
   if(a>x+.08)wall(a-x,h,.11,(a+x)/2,h/2,v,'#f3ece0',[0,n])
   if(X>b+.08)wall(X-b,h,.11,(X+b)/2,h/2,v,'#f3ece0',[0,n])
   wall(gap,.52,.11,mid,h-.26,v,'#f3ece0',[0,n])
  }
  function vertical(v,n){const a=cz-.47,b=cz+.47;wall(.11,h,a-z,v,h/2,(z+a)/2,'#f3ece0',[n,0]);wall(.11,h,Z-b,v,h/2,(Z+b)/2,'#f3ece0',[n,0]);wall(.11,.52,.94,v,h-.26,cz,'#f3ece0',[n,0])}
  horizontal(z,-1,r.id==='living'?ENTRANCE:r.id==='bedroom'?{x:2.9,width:.92}:null)
  horizontal(Z,1);vertical(x,-1);vertical(X,1)
  // Thin base trims add physical depth to the cutaway without hiding furniture.
  box(architecture,w,.08,.035,cx,.04,z+.07,'#c9b192');box(architecture,w,.08,.035,cx,.04,Z-.07,'#c9b192')
 }
 // A patterned welcome mat outside the generic front door.
 box(architecture,1.44,.035,.64,2.3,.012,-.49,'#c9b9a4')
}
function resize(){
 const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);renderer.setSize(w,h,false);cam.aspect=insideCam.aspect=w/h;cam.updateProjectionMatrix();insideCam.updateProjectionMatrix()
 const f=focus?6.2:15.3,ratio=w/h;Object.assign(planCam,{left:-f*ratio/2,right:f*ratio/2,top:f/2,bottom:-f/2});planCam.updateProjectionMatrix();if(observe)fitHabitat(true)
}
new ResizeObserver(resize).observe(stage);resize()
function wallStyle(){
 const p=camera.position
 for(const {m,normal:n,x,z,height,originalY,outer} of wallMeshes){
  if(mode==='inside'&&!observe&&phase==='editor'){m.scale.y=1;m.position.y=originalY;m.visible=true}
  else {const front=(p.x-x)*n[0]+(p.z-z)*n[1]>0
   const high=phase==='entry'||phase==='loading'||mode==='orbit'?(outer&&!front?Math.min(1.6,height):outer?.24:.34): .16
   m.scale.y=high/height;m.position.y=high/2;m.visible=height>1&&!observe}
 }
}
function clearGeometry(o){o.traverse(n=>{if(n.isMesh){n.geometry?.dispose();if(Array.isArray(n.material))n.material.forEach(m=>m.dispose());else n.material?.dispose()}})}
function syncScene(){
 const keep=new Set(items.map(i=>i.id))
 for(const [id,n] of nodes)if(!keep.has(id)){furniture.remove(n);clearGeometry(n);nodes.delete(id);cageMap.delete(id)}
 for(const i of items){
  const sig=JSON.stringify([i.type,i.size,i.color,i.asset,i.photoShape,i.photoMasks,i.fixtureStyle])
  let n=nodes.get(i.id)
  if(!n||n.userData.sig!==sig){if(n){furniture.remove(n);clearGeometry(n);cageMap.delete(i.id)}
   if(i.type==='habitat'){const h=makeHabitat();n=new T.Group();n.add(h.root);h.root.scale.set(i.size[0]/1.25,i.size[2]/.72,i.size[1]/.84);n.userData.itemId=i.id;cageMap.set(i.id,h)}
   else n=makeObject(i)
   n.userData.sig=sig;furniture.add(n);nodes.set(i.id,n)
  }
  n.position.set(i.x,i.y,i.z);n.rotation.y=(i.angle||0)*Math.PI/180;n.visible=!i.hidden;n.scale.setScalar(1);applyState(n,i,performance.now()/1000)
 }
 updateOutlines()
}
function updateOutlines(){for(const o of [...outlines.children]){outlines.remove(o);o.geometry?.dispose();o.material?.dispose()}if(phase!=='editor'||observe)return;for(const id of selected){const n=nodes.get(id);if(!n||!n.visible)continue;const helper=new T.BoxHelper(n,0x829579);outlines.add(helper)}}
function wholePose(az=-.72,tilt=.68){
 const a=cam.aspect||1,d=Math.max(17.2,10.1/Math.max(.48,a))*1.10;if(a<.84&&az!==Math.PI)az=-1.42;return {target:center.clone(),position:center.clone().add(new T.Vector3(Math.sin(az)*Math.sin(tilt)*d,Math.cos(tilt)*d,Math.cos(az)*Math.sin(tilt)*d))}
}
function roomPose(r,az=-.63,tilt=.77){const [x,z,X,Z]=r.bounds,t=new T.Vector3((x+X)/2,.5,(z+Z)/2),d=Math.max(X-x,Z-z)/(Math.min(1,cam.aspect)*.63)+3.3;return {target:t,position:t.clone().add(new T.Vector3(Math.sin(az)*Math.sin(tilt)*d,Math.cos(tilt)*d,Math.cos(az)*Math.sin(tilt)*d))}}
function objectPose(id,az,tilt=.82){const o=nodes.get(id),b=new T.Box3().setFromObject(o),t=b.getCenter(new T.Vector3()),size=b.getSize(new T.Vector3()),d=Math.max(4.2,size.length()/(Math.min(1,cam.aspect)*.48)+.8);return {target:t,position:t.clone().add(new T.Vector3(Math.sin(az)*Math.sin(tilt)*d,Math.cos(tilt)*d,Math.cos(az)*Math.sin(tilt)*d))}}
function showPose(p){controls.target.copy(p.target);cam.position.copy(p.position);cam.lookAt(p.target);controls.update()}
function tweenPose(p,dur){const a=cam.position.clone(),q=controls.target.clone(),start=performance.now();return new Promise(resolve=>{function tick(now){const k=dur?smooth((now-start)/dur):1;cam.position.copy(a).lerp(p.position,k);controls.target.copy(q).lerp(p.target,k);cam.lookAt(controls.target);if(k>=1)resolve();else requestAnimationFrame(tick)}requestAnimationFrame(tick)})}
function tweenScalar(dur,fn){const start=performance.now();return new Promise(resolve=>{function tick(now){const p=dur?clamp((now-start)/dur,0,1):1;fn(p);if(p>=1)resolve();else requestAnimationFrame(tick)}requestAnimationFrame(tick)})}
function setProgress(percent,desc){$('#progress').style.width=clamp(percent,0,100)+'%';$('#loadStage').textContent=desc}
const TIP_DATA=[['↔','自由轉動','拖動小窩，看看每個角落。','Orbit the home','Drag to look around'],['＋','添加物品','先選模型，再選擺放的平面。','Add items','Choose a model then place it'],['▣','多選搬動','選中兩件物品，一起移動。','Move together','Select two items and drag together'],['☼','日間／夜間','切換光線，再點亮小燈。','Day and night','Change the light and switch on a lamp'],['⌁','室內走動','WASD 移動，右鍵蹲下。','Walk inside','WASD to walk, right-click to crouch'],['▤','儲存方案','隨時撤銷、保存或放棄。','Save plans','Undo, save or discard changes']]
let tip=0;function updateTip(){const x=TIP_DATA[tip++%TIP_DATA.length];$('.tip-icon').textContent=x[0];$('#tipTitle').textContent=lang(x[1],x[3]);$('#tipText').textContent=lang(x[2],x[4])}setInterval(updateTip,3300)
const wait=ms=>new Promise(r=>setTimeout(r,ms))
async function prepare(){
 phase='loading';document.body.dataset.phase=phase;buildArchitecture();syncScene();for(const n of nodes.values())n.visible=false
 showPose(wholePose());setProgress(10,lang('3D 場景已就緒','Scene ready'));await wait(220);$('#launch').hidden=true
 const order=['living','study','kitchen','bath','bedroom','entry'];let count=0
 for(const id of order){
  const room=roomFor(id),list=items.filter(i=>i.room===id)
  const dur=reduce()?90:460
  await tweenPose(roomPose(room),dur)
  await tweenScalar(reduce()?150:1200,p=>{
   for(let k=0;k<list.length;k++){const n=nodes.get(list[k].id);const q=clamp((p-k/list.length*.70)/.30,0,1);if(q<=0)continue;n.visible=true;const bounce=1+Math.sin(q*Math.PI)*.13;n.scale.setScalar(q===1?1:Math.max(.65,smooth(q))*bounce)}
   setProgress(10+80*(count+p)/order.length,lang('布置'+room.name,'Furnishing '+room.en))
  })
  for(const i of list){const n=nodes.get(i.id);n.visible=!i.hidden;n.scale.setScalar(1)}
  count++;await tweenPose(wholePose(-.72+(count%3)*.22),dur)
 }
 setProgress(100,lang('小窩準備完成','Ready'));phase='entry';document.body.dataset.phase=phase;animationLock=false;controls.enabled=true;$('#loadingCopy').hidden=true;$('#entryActions').hidden=false
}
function setMode(next,room=focus){
 mode=next;focus=room||'';camera=next==='plan'?planCam:next==='inside'?insideCam:cam
 controls.enabled=next==='orbit'&&!animationLock;planControl.enabled=next==='plan'
 if(next==='orbit'){showPose(focus?roomPose(roomFor(focus)):wholePose());camera=cam}
 if(next==='plan'){const p=focus?roomPose(roomFor(focus)).target:center;planControl.target.set(p.x,0,p.z);planCam.position.set(p.x,22,p.z+.0001);planCam.up.set(0,0,-1);planCam.lookAt(planControl.target);planCam.zoom=1;resize();planControl.update()}
 if(next==='inside'){const r=roomFor(focus||'living'),[x,z,X,Z]=r.bounds;insideCam.position.set((x+X)/2+.23,1.57,z+.92);insideYaw=Math.PI;insidePitch=0;stance='standing';crouching=false;insideCam.rotation.order='YXZ';insideCam.rotation.set(insidePitch,insideYaw,0)}
 $$('#viewModes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===next)));$('#walkControls').hidden=next!=='inside';$('#modeHint').textContent=next==='inside'?lang('WASD 移動 · 滑動環視 · 右鍵蹲下','WASD · look · right-click crouch'):next==='plan'?lang('平面布置 · 拖動物品','Plan layout · move items'):lang('拖動旋轉 · 滾輪或雙指縮放','Drag to orbit · scroll / pinch to zoom');$('#nearActions').hidden=true
 if(phase==='editor'){renderSidebar();renderDraft()}signal(next)
}
async function enter(tutorial){
 if(phase!=='entry')return;animationLock=true;phase='arrival';document.body.dataset.phase=phase;controls.enabled=false;$('#lobby').hidden=true
 for(const id of ['main-door','main-gate']){const i=item(id);i.open=false;applyState(nodes.get(id),i,0)}
 const p=wholePose(Math.PI,.72);await tweenPose(p,reduce()?0:480)
 const target=new T.Vector3(ENTRANCE.x,1.05,-.04),front={target,position:new T.Vector3(ENTRANCE.x,1.65,-2.55)}
 await tweenPose(front,reduce()?0:860)
 const gate=item('main-gate'),door=item('main-door'),gn=nodes.get(gate.id),dn=nodes.get(door.id)
 await tweenScalar(reduce()?0:480,v=>gn.getObjectByName('gate').position.x=smooth(v)*gate.size[0]*1.07);gate.open=true
 await tweenScalar(reduce()?0:520,v=>dn.getObjectByName('hinge').rotation.y=-smooth(v)*Math.PI*.48);door.open=true
 await tweenPose({target:new T.Vector3(2.3,1.05,2.9),position:new T.Vector3(2.3,1.57,.83)},reduce()?0:760)
 phase='editor';document.body.dataset.phase=phase;animationLock=false;$('#editor').hidden=false;setMode('inside','living');notice(lang('歡迎回到小窩！','Welcome home!'))
 if(tutorial){await wait(600);startLesson()}
}
function selectedItems(){return items.filter(i=>selected.has(i.id))}
function beforeChange(){history.push(clone(items));if(history.length>60)history.shift();future=[]}
function changed(){dirty=JSON.stringify(items)!==JSON.stringify(saved);syncScene();renderSidebar();renderDraft()}
function mutate(fn){beforeChange();fn();changed()}
function selectId(id,group=multi){
 const i=item(id);if(!i)return
 if($('#notice').textContent===lang('歡迎回到小窩！','Welcome home!'))$('#notice').hidden=true
 if(lesson?.step===13&&!['practice-table','living-rug'].includes(id)){notice(lang('請選擇圓桌或地毯','Choose the coffee table or rug'));return}
 if(group){if(selected.has(id))selected.delete(id);else selected.add(id)}else selected=new Set([id])
 renderProperties();if(compact()&&lesson?.step===13)$('#properties').hidden=true;renderDraft();updateOutlines();renderSidebar();signal('select:'+id);if(selected.has('living-rug')&&selected.has('practice-table'))signal('group-select')
}
function clearSelection(){selected.clear();$('#properties').hidden=true;updateOutlines();renderSidebar();renderDraft()}
function renderSidebar(){
 const grid=$('#roomList');grid.replaceChildren()
 const all=button(lang('全屋','All'),()=>{focus='';setMode(mode==='inside'?'orbit':mode,'');closeMobilePane()},focus?'':'active','room-all');grid.append(all)
 for(const r of ROOMS)grid.append(button(name(r),()=>{focus=r.id;setMode(mode,r.id);closeMobilePane()},focus===r.id?'active':''))
 $('#mobileRooms').textContent=focus?name(roomFor(focus)):lang('全屋','All rooms')
 const list=$('#itemList');list.replaceChildren()
 for(const i of items.filter(i=>!focus||i.room===focus)){
  const b=button('',()=>{selectId(i.id);if(compact())closeMobilePane()},'item-row'+(selected.has(i.id)?' active':''));b.dataset.item=i.id
  const sw=el('span','','swatch');sw.style.background=i.color;b.append(sw,el('span',name(i)));list.append(b)
 }
 $('#multi').setAttribute('aria-pressed',String(multi))
}
function closeMobilePane(){$('#roomsPane').classList.remove('mobile-open')}
function setDirtyToolbar(){const d=$('#draft'),isCompact=compact();const owner=isCompact?$('#editor'):$('#headControls');if(d.parentElement!==owner)owner.prepend(d);d.classList.toggle('desktop-draft',!isCompact);if((!dirty&&!history.length&&!future.length)||drag||observe||phase!=='editor'||mode==='inside'){d.hidden=true;return}d.hidden=false; if(!isCompact){d.style.left=d.style.top=d.style.bottom='';return}
 if(compact()&&lastActionPoint&&!lesson&&$('#properties').hidden){const r=stage.getBoundingClientRect(),w=d.offsetWidth,h=d.offsetHeight,over=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top
  const blockers=['#properties','#roomsPane','#mobileTop','#viewModes','#walkControls','#help'].map(k=>$(k)).filter(n=>n&&!n.hidden&&n.getClientRects().length).map(n=>n.getBoundingClientRect()).filter(r=>r.width&&r.height)
  for(const id of selected){const b=itemRect(id);if(b)blockers.push({left:b.left,right:b.left+b.width,top:b.top,bottom:b.top+b.height})}
  let found=null;for(const [dx,dy] of [[0,75],[0,-h-38],[w*.55+30,25],[-w*.55-30,25],[0,145]]){
   const x=clamp(lastActionPoint.x+dx,w/2+8,innerWidth-w/2-8),y=clamp(lastActionPoint.y-r.top+dy,60,stage.clientHeight-h-65),q={left:x-w/2,right:x+w/2,top:y+r.top,bottom:y+r.top+h}
   if(!blockers.some(b=>over(q,b))){found={x,y};break}
  }
  if(found){d.style.left=found.x+'px';d.style.top=found.y+'px';d.style.bottom='auto';return}
 }
 d.style.left='50%';d.style.top='auto';d.style.bottom=''
}
function renderDraft(){setDirtyToolbar();$('#undo').disabled=!history.length;$('#redo').disabled=!future.length;$('#save').disabled=!dirty&&!lesson;$('#discard').disabled=!dirty;$('#draft span').textContent=dirty?lang('未保存','Unsaved'):lang('已保存','Saved')}
function savePlan(){if(lesson){signal('save');notice(lang('已保存練習方案','Practice saved'));return}
 saved=clone(items);write(SAVE_KEY,{name:lang('我的溫馨小家','My Cozy Home'),items:saved});dirty=false;renderDraft();notice(lang('已保存我的溫馨小家','My Cozy Home saved'))}
$('#save').onclick=savePlan;$('#discard').onclick=()=>{confirmBox(lang('放棄未保存修改？','Discard unsaved changes?'),()=>{items=clone(saved);history=[];future=[];clearSelection();changed();notice(lang('已還原方案','Plan restored'))})}
$('#undo').onclick=()=>{if(history.length){future.push(clone(items));items=history.pop();changed();renderProperties()}}
$('#redo').onclick=()=>{if(future.length){history.push(clone(items));items=future.pop();changed();renderProperties()}}
$('#multi').onclick=()=>{multi=!multi;$('#multi').setAttribute('aria-pressed',String(multi));if(multi)signal('multi')}
$('#mobileRooms').onclick=$('#mobileItems').onclick=()=>{$('#roomsPane').classList.toggle('mobile-open')}
function propertyInput(label,id,value,fn,step=1){const l=el('label',label),n=el('input');n.type='number';n.step=step;n.id=id;n.value=value;l.append(n);n.onchange=()=>fn(+n.value);return l}
function renderProperties(){
 const p=$('#properties'),s=selectedItems();p.replaceChildren();p.hidden=!s.length||observe||mode==='inside';if(p.hidden)return
 const row=el('div',undefined,'property-title');row.append(el('h3',s.length===1?name(s[0]):lang('已選擇 '+s.length+' 件',s.length+' selected')),button('×',clearSelection));p.append(row)
 if(s.length===1){const i=s[0];p.append(el('small',name(roomFor(i.room))))
  if(i.type==='habitat')p.append(button(lang('觀察倉鼠','Observe hamsters'),enterHabitat,'primary','observeFromProperties'))
  if(i.open!==undefined||i.powered!==undefined)p.append(button(actionLabel(i),()=>performAction(i.id),'primary','object-action'))
  if(!i.fixed){const grid=el('div',undefined,'property-grid');['長','深','高'].forEach((x,k)=>grid.append(propertyInput(lang(x,['W','D','H'][k]),'size-'+k,Math.round(i.size[k]*100),v=>{const next={...i,size:[...i.size]};next.size[k]=clamp(v/100,.03,4);if(canPlace(items,next)){mutate(()=>Object.assign(i,next));signal('resize')}else{notice(lang('空間不足','Not enough space'));renderProperties()}},1)));p.append(grid)
   const a=propertyInput(lang('旋轉角度','Rotation °'),'rotate',i.angle||0,v=>{const next={...i,angle:v};if(canPlace(items,next)){mutate(()=>i.angle=v);signal('rotate')}else notice(lang('空間不足','Not enough space'))},15);p.append(a)
   p.append(button(lang('旋轉 15°','Rotate 15°'),()=>{const n={...i,angle:(i.angle+15)%360};if(canPlace(items,n)){mutate(()=>i.angle=n.angle);signal('rotate')}},'','rotate-step'))
  }
 }
 const colors=el('div',undefined,'colors');for(const c of ['#eee7da','#d1bd99','#b08c67','#765b46','#81927a','#424a49']){const b=button('',()=>mutate(()=>s.filter(i=>!i.fixed).forEach(i=>i.color=c)));const sw=el('i');sw.style.background=c;b.append(sw);b.setAttribute('aria-label',c);colors.append(b)}p.append(el('small',lang('物品顏色','Colour')),colors)
 const actions=el('div',undefined,'row');actions.append(button(lang('複製','Duplicate'),()=>{const i=s[0],next=findSpace(items,{...clone(i),id:'item-'+Date.now(),fixed:false,parent:undefined,y:0},i.room);if(next){mutate(()=>items.push(next));selectId(next.id,false)}else notice(lang('空間不足','Not enough space'))}),button(lang('收納','Store'),()=>{mutate(()=>s.filter(i=>!i.fixed).forEach(i=>i.hidden=true));clearSelection()}));p.append(actions)
 p.append(button(lang('刪除物品','Delete item'),()=>{const ids=new Set(selected);if(s.some(i=>i.fixed)){notice(lang('固定物品不能刪除','Fixed items cannot be removed'));return}confirmBox(lang('確定刪除所選物品？','Delete selected items?'),()=>{mutate(()=>items=items.filter(i=>!ids.has(i.id)&&!ids.has(i.parent)));clearSelection();signal('delete')})},'danger','deleteItem'))
}
function showDialog(title,body){const d=$('#modal'),b=$('#modalBody');b.replaceChildren();const h=el('div',undefined,'dialog-head');h.append(el('h2',title),button('×',()=>{d.close();signal('cancel')},'','modalClose'));b.append(h,...body);if(!d.open)d.showModal();updateLessonTarget()}
function confirmBox(text,yes){const row=el('div',undefined,'row');row.append(button(lang('取消','Cancel'),()=>{$('#modal').close();signal('cancel')}),button(lang('確認','Confirm'),()=>{$('#modal').close();yes()},'primary','confirmAction'));showDialog(text,[row])}
$('#modal').addEventListener('close',()=>setTimeout(updateLessonTarget,0))
const specs=[
 ['table','書桌','Desk',[1.05,.55,.74],'#c4a37d'],['round','低圓桌','Low round table',[.73,.73,.34],'#e2ceb2','table'],['seat','椅子','Chair',[.48,.50,.82],'#a3ab93'],['bench','收納凳','Bench',[.78,.38,.46],'#d8c5a8'],['sofa','沙發','Sofa',[1.58,.77,.86],'#eadaC1'],['bed','床','Bed',[1.4,2,.76],'#e9e0ce'],['cabinet','收納櫃','Cupboard',[.78,.50,1.15],'#bda284'],['rug','地毯','Rug',[1.25,.86,.025],'#e6d9c0'],['plant','盆栽','Plant',[.26,.26,.38],'#7c9772'],['wallShelf','牆架','Wall shelf',[.65,.22,.12],'#bc9b74'],['mirror','全身鏡','Mirror',[.46,.13,1.5],'#b8c6c1'],['deskLamp','桌燈','Desk lamp',[.24,.24,.43],'#e2cfab'],['floorLamp','落地燈','Floor lamp',[.35,.35,1.48],'#e8d8c4'],['ceilingLamp','吊燈','Ceiling lamp',[.4,.4,.16],'#e6d5b6'],['piano','電子琴','Piano',[1.5,.46,.88],'#343937'],['tv','螢幕','Screen',[.65,.18,.49],'#454847'],['fridge','冰箱','Refrigerator',[.74,.65,1.76],'#ebe9df'],['counter','小櫃檯','Console',[.82,.50,.86],'#cfb99a'],['small','陶瓷擺件','Ceramic object',[.22,.19,.24],'#d8c3a4']
].map(([id,name,en,size,color,type])=>({id,name,en,type:type||id,size,color,...(id==='round'?{fixtureStyle:'practice-round-table'}:{})}))
const catalog=[...specs,...artCatalog.map((v,k)=>({...v,id:v.asset}))]
const category=i=>['art','small'].includes(i.type)?'art':['plant','deskLamp','floorLamp','ceilingLamp','wallLamp'].includes(i.type)?'decor':['piano','tv','fridge'].includes(i.type)?'device':'furniture'
const thumbnailCache=new Map();let thumbnailRenderer
function thumb(spec){
 if(thumbnailCache.has(spec.id))return thumbnailCache.get(spec.id)
 try{thumbnailRenderer||=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});const r=thumbnailRenderer;r.setSize(168,110);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.1
  const s=new T.Scene();s.background=new T.Color('#eee7db');s.add(new T.HemisphereLight('#fff6e0','#827d73',2.3));const light=new T.DirectionalLight('#fff8e6',2.8);light.position.set(-2,5,4);s.add(light)
  const o=makeObject({...spec,x:0,y:0,z:0,angle:0});s.add(o);const b=new T.Box3().setFromObject(o),c=b.getCenter(new T.Vector3()),d=b.getSize(new T.Vector3()).length(),p=new T.PerspectiveCamera(34,168/110,.005,100);p.position.copy(c).add(new T.Vector3(d*.95,d*.76,d*1.19));p.lookAt(c);r.render(s,p);const u=r.domElement.toDataURL('image/webp',.78);clearGeometry(o);thumbnailCache.set(spec.id,u);return u
 }catch{const c=document.createElement('canvas');c.width=168;c.height=110;let x=c.getContext('2d');x.fillStyle='#eee7db';x.fillRect(0,0,168,110);x.fillStyle=spec.color;x.fillRect(48,28,72,55);return c.toDataURL()}
}
function openCatalog(){
 closeMobilePane();const tabs=el('div',undefined,'catalog-filters'),grid=el('div',undefined,'catalog-grid')
 const filters=[['all','全部','All'],['furniture','家具','Furniture'],['decor','燈飾／植物','Decor'],['art','掛畫／藝術品','Art'],['device','電器','Devices']]
 function filter(key){grid.replaceChildren();for(const [k] of filters){const b=tabs.querySelector('[data-cat='+k+']');b?.setAttribute('aria-pressed',String(k===key))}
  for(const i of catalog.filter(i=>key==='all'||category(i)===key)){const b=button('',()=>{startPlacement(i);signal('catalog:'+i.type)},'catalog-card');b.dataset.catalog=i.id;const im=el('img');im.alt=name(i);im.loading='lazy';im.dataset.thumb=i.id;im.style.background='#eee7db';b.append(im,el('b',name(i)),el('small',lang('原創／基本款','Original / classic')));grid.append(b);const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){im.src=thumb(i);observer.disconnect()}},{root:grid.parentElement,rootMargin:'140px'});observer.observe(b)}
 }
 for(const [k,zh,en] of filters){const b=button(lang(zh,en),()=>filter(k));b.dataset.cat=k;tabs.append(b)}
 const row=el('div',undefined,'row');row.append(button(lang('拍照／上傳圖片','Photo / import image'),openPhoto,'','photoImport'))
 showDialog(lang('添加物品','Add item'),[row,tabs,grid]);filter(lesson?.step===15?'decor':'all');signal('catalog-open')
}
$('#addItem').onclick=openCatalog
function startPlacement(spec){$('#modal').close();placement={spec:clone(spec),candidate:null};$('body').dataset.placing='true';clearSelection();if(mode==='inside')setMode('orbit',focus||'living');notice(lang('請點選要放置的地面、桌面或牆面','Choose a floor, surface or wall'));signal('placement-start')}
function choosePlacement(p,hit){
 if(!placement)return;const room=ROOMS.find(r=>p.x>=r.bounds[0]&&p.x<=r.bounds[2]&&p.z>=r.bounds[1]&&p.z<=r.bounds[3]);if(!room){notice(lang('請選擇室內平面','Choose an indoor surface'));return}
 const spec=placement.spec,i={...spec,id:(lesson&&spec.type==='plant'?'practice-plant':'item-'+Date.now()),room:room.id,x:p.x,y:0,z:p.z,size:[...spec.size],angle:0}
 if(['art','wallShelf'].includes(i.type)){i.y=1.35;i.z=room.bounds[3]-.09}
 else if(i.type==='ceilingLamp')i.y=room.height-i.size[2]
 else if(['small','plant','deskLamp','tv'].includes(i.type)){const host=hit&&item(hit);const support=(host&&['table','cabinet','counter','bench'].includes(host.type))?host:supportAt(items,p.x,p.z,room.id)
  if(support){i.parent=support.id;i.y=support.y+support.size[2]+.002;i.x=clamp(i.x,support.x-support.size[0]/2+i.size[0]/2,support.x+support.size[0]/2-i.size[0]/2);i.z=clamp(i.z,support.z-support.size[1]/2+i.size[1]/2,support.z+support.size[1]/2-i.size[1]/2)}
 }
 if(!canPlace(items,i)){notice(lang('空間不足，請換一個平面','Not enough room; choose a different surface'));return}
 placement.candidate=i;signal('surface')
 const pic=el('img');pic.src=thumb({...i,id:'preview-'+i.id});pic.style.cssText='width:168px;max-width:100%;align-self:center;border-radius:12px'
 const row=el('div',undefined,'row');row.append(button(lang('取消','Cancel'),()=>{$('#modal').close();placement.candidate=null;signal('cancel')}),button(lang('確認放入','Confirm placement'),()=>{mutate(()=>items.push(i));placement=null;delete document.body.dataset.placing;$('#modal').close();notice(lang('已放入小窩','Placed in your home'));selectId(i.id,false);signal('add:'+i.type)},'primary','confirmPlacement'))
 showDialog(lang('預覽並加入','Preview and place'),[pic,el('p',name(i)+' · '+name(room)),row]);signal('preview')
}
const sampleMask=()=>{let str='';for(let y=0;y<32;y++){for(let b=0;b<8;b++){let v=0;for(let k=0;k<4;k++){let x=b*4+k;if((x-15.5)**2/105+(y-15.5)**2/174<1)v|=1<<k}str+=v.toString(16)}}return str}
async function fileSilhouette(file){
 if(!file||file.size>18*1024*1024)throw Error('invalid image')
 let img,cleanup=()=>{}
 if(typeof createImageBitmap==='function'){try{img=await createImageBitmap(file,{imageOrientation:'from-image'});cleanup=()=>img.close()}catch{}}
 if(!img){const url=URL.createObjectURL(file);img=new Image();img.src=url;try{await img.decode()}catch(e){URL.revokeObjectURL(url);throw e}cleanup=()=>URL.revokeObjectURL(url)}
 const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d',{willReadFrequently:true}),w=img.width,h=img.height,scale=Math.min(128/w,128/h),W=Math.max(1,Math.round(w*scale)),H=Math.max(1,Math.round(h*scale));ctx.drawImage(img,0,0,W,H)
 const a=ctx.getImageData(0,0,W,H).data,bg=[a[0],a[1],a[2]],bits=new Uint8Array(W*H);let x0=W,y0=H,x1=-1,y1=-1,n=0
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const q=(y*W+x)*4;const ok=a[q+3]>28&&(a[3]<28||a[q+3]<245||Math.hypot(a[q]-bg[0],a[q+1]-bg[1],a[q+2]-bg[2])>38)
  if(ok){bits[y*W+x]=1;n++;x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)}}
 cleanup();if(n<24||x1<x0||y1<y0)throw Error('模糊輪廓')
 // Auto-crop the selected silhouette, with a small padding so edges remain
 // inside the 32×32 orthographic masks. No original pixels are ever stored.
 let mask='';for(let y=0;y<32;y++)for(let j=0;j<8;j++){let v=0;for(let k=0;k<4;k++){let x=j*4+k;if(x<2||x>29||y<2||y>29)continue;const u=Math.min(x1,Math.round(x0+(x-2)/27*(x1-x0))),vv=Math.min(y1,Math.round(y0+(y-2)/27*(y1-y0)));if(bits[vv*W+u])v|=1<<k}mask+=v.toString(16)}
 const preview=document.createElement('canvas');preview.width=preview.height=128;const px=preview.getContext('2d');px.fillStyle='#f5eee2';px.fillRect(0,0,128,128);px.drawImage(c,x0,y0,x1-x0+1,y1-y0+1,8,8,112,112)
 return {mask,preview:preview.toDataURL('image/png')}
}
function openPhoto(){
 const masks={},exampleImages={},grid=el('div',undefined,'photo-grid'),fields=[['front','正面','Front'],['side','右側','Right side'],['back','背面','Back'],['top','上方','Top']]
 const status=el('p',lang('相片僅在裝置上處理；多角度輪廓估算並非精確掃描。','Images stay on this device. The silhouette estimate is not an exact scan.'),'small')
 const dims=el('div',undefined,'property-grid');for(const [k,v] of [['長',30],['深',30],['高',38]])dims.append(propertyInput(k,'photo-size-'+dims.children.length,v,()=>{}))
 const preview=el('img');preview.style.cssText='width:180px;align-self:center;max-width:100%;display:none;border-radius:12px'
 for(const [id,zh,en] of fields){const l=el('label',lang(zh,en)),f=el('input');f.type='file';f.accept='image/jpeg,image/png,image/webp,image/*';f.id='photo-'+id;const im=el('img');im.alt=lang('未選取','Not selected');im.style.background='#e7decc';exampleImages[id]=im;l.append(f,im)
  f.onchange=async()=>{if(!f.files?.[0])return;try{const result=await fileSilhouette(f.files[0]);masks[id]=result.mask;im.src=result.preview;status.textContent=lang('已自動裁切輪廓，可預覽','Silhouette auto-cropped; ready to preview');signal('photo-file')}catch{status.textContent=lang('圖片不能解碼或輪廓不清楚，請選另一張。','Could not decode or identify a clear outline.')}};if(id==='front'){const camFile=el('input');camFile.type='file';camFile.accept='image/*';camFile.setAttribute('capture','environment');camFile.hidden=true;camFile.id='photo-camera';camFile.onchange=async()=>{if(!camFile.files?.[0])return;try{const result=await fileSilhouette(camFile.files[0]);masks.front=result.mask;im.src=result.preview;status.textContent=lang('已裁切正面照片','Front photo auto-cropped');signal('photo-file')}catch{status.textContent=lang('相機不可用或圖片不支援，請選取本機照片。','Camera or image unavailable; choose a local photo.')}};l.append(button(lang('拍攝正面','Take front photo'),()=>camFile.click()),camFile)}grid.append(l)
 }
 const sample=button(lang('使用示範圖片','Use example images'),()=>{for(const [id] of fields){masks[id]=sampleMask();const c=document.createElement('canvas');c.width=128;c.height=108;const x=c.getContext('2d');x.fillStyle='#f7f2e9';x.fillRect(0,0,128,108);x.fillStyle='#a39781';x.beginPath();x.ellipse(64,54,id==='top'?32:25,id==='top'?27:40,0,0,Math.PI*2);x.fill();exampleImages[id].src=c.toDataURL('image/png')}status.textContent=lang('四個原創示範輪廓已準備','Four synthetic silhouettes ready');signal('photo-file')},'','samplePhoto')
 const gen=button(lang('預覽 3D 模型','Preview 3D model'),()=>{
  if(!masks.front){status.textContent=lang('至少選擇正面照片','Choose a front image first');return}
  const item={id:'photo-preview-'+Date.now(),type:'small',name:lang('照片物品','Photo object'),en:'Photo object',size:[0,1,2].map(k=>clamp(+$('#photo-size-'+k).value/100,.04,2)),color:'#c7b497',photoShape:'hull',photoMasks:{...masks}}
  try{const g=visualHullGeometry(item.photoMasks);g.dispose();preview.src=thumb(item);preview.style.display='block';confirm.disabled=false;confirm.onclick=()=>{for(const im of grid.querySelectorAll('img'))if(im.src.startsWith('blob:'))URL.revokeObjectURL(im.src);startPlacement(item);signal('photo-preview')};status.textContent=lang('近似模型已生成。請確認尺寸。','Approximate model ready. Check dimensions.');signal('photo-generated')}catch{status.textContent=lang('視角輪廓不一致，請調整照片','Inconsistent silhouettes; adjust images')}
 },'primary','generatePhoto'),confirm=button(lang('使用此模型','Use this model'),()=>{},'','usePhoto');confirm.disabled=true
 const row=el('div',undefined,'row');row.append(gen,confirm);showDialog(lang('從照片建立物品','Create from photos'),[status,grid,dims,sample,preview,row]);signal('photo-open')
}
function hitAt(x,y){const r=canvas.getBoundingClientRect();ndc.set((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2);ray.setFromCamera(ndc,camera)
 const hits=ray.intersectObjects([...nodes.values()].filter(o=>o.visible),true)
 for(const h of hits){let n=h.object;while(n&&!n.userData.itemId)n=n.parent;if(n?.userData.itemId&&n.visible)return {id:n.userData.itemId,point:h.point,object:h.object}}
 const p=new T.Vector3();ray.ray.intersectPlane(floorPlane,p);return {id:null,point:p}
}
function planeAt(x,y,level=0){const r=canvas.getBoundingClientRect();ndc.set((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2);ray.setFromCamera(ndc,camera);const plane=new T.Plane(new T.Vector3(0,1,0),-level),p=new T.Vector3();return ray.ray.intersectPlane(plane,p)?p:null}
function pointerDown(e){
 if(e.button===2){if(mode==='inside'&&phase==='editor'){e.preventDefault();toggleCrouch()}return}
 if(e.button!==0)return
 activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY})
 if(phase!=='editor'||observe||animationLock||placement||mode==='inside'||activePointers.size>1)return
 const hit=hitAt(e.clientX,e.clientY),i=item(hit.id)
 if(i&&!i.fixed&&selected.has(i.id)&&!i.hidden){const a=planeAt(e.clientX,e.clientY,i.y);if(!a)return;drag={pointer:e.pointerId,start:a,original:clone(items),ids:new Set(selected),i,moved:false};controls.enabled=false;planControl.enabled=false;canvas.setPointerCapture(e.pointerId);$('#draft').hidden=true;e.stopImmediatePropagation();e.preventDefault()}
}
function pointerMove(e){
 const pt=activePointers.get(e.pointerId);if(!pt)return
 if(drag&&drag.pointer===e.pointerId){const a=planeAt(e.clientX,e.clientY,drag.i.y);if(!a)return;let dx=Math.round((a.x-drag.start.x)*50)/50,dz=Math.round((a.z-drag.start.z)*50)/50;const next=moveGroup(drag.original,drag.ids,dx,dz);if(next&&Math.hypot(dx,dz)>.018&&(!lesson||lesson.step!==10||canPlace(next,{...next.find(i=>i.id==='practice-table'),angle:15}))){items=next;drag.moved=true;syncScene()}e.preventDefault();return}
 if(mode==='inside'&&!observe&&phase==='editor'){insideYaw-=(e.clientX-pt.x)*.0036;insidePitch=clamp(insidePitch-(e.clientY-pt.y)*.0032,-1.2,1.2);signal('look')}
 pt.x=e.clientX;pt.y=e.clientY
}
function pointerUp(e){
 const pt=activePointers.get(e.pointerId);activePointers.delete(e.pointerId);if(!pt)return
 const moved=Math.hypot(e.clientX-pt.ox,e.clientY-pt.oy)>8
 if(drag&&drag.pointer===e.pointerId){const d=drag;drag=null;controls.enabled=mode==='orbit';planControl.enabled=mode==='plan';lastActionPoint={x:e.clientX,y:e.clientY};if(d.moved){history.push(d.original);future=[];changed();renderProperties();signal(d.ids.size>1?'group-move':'move')}else renderDraft();return}
 if(phase==='entry'){orbitPauseUntil=performance.now()+3500;return}
 if(phase!=='editor'||animationLock)return
 if(observe){if(!moved){const h=cageMap.get('habitat'),r=canvas.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(ndc,camera);let o=ray.intersectObjects([...h.pets.values()],true).find(hit=>{for(let x=hit.object;x;x=x.parent)if(!x.visible)return false;return true})?.object;while(o&&!o.userData.petId)o=o.parent;if(o?.userData.petId){o.userData.touchUntil=performance.now()/1000+1.7;for(const q of h.pets.values())if(q!==o&&q.userData.behavior==='sleep'&&q.position.distanceTo(o.position)<.20)q.userData.touchUntil=performance.now()/1000+.9;notice(lang('小住客注意到你了','A little resident noticed you'))}}return}
 if(moved){if(mode==='orbit')signal('orbit-drag');return}
 const h=hitAt(e.clientX,e.clientY);lastActionPoint={x:e.clientX,y:e.clientY}
 if(placement){choosePlacement(h.point,h.id);return}
 if(h.id){if(mode==='inside'){const obj=item(h.id);if(['floorLamp','deskLamp','ceilingLamp','wallLamp'].includes(obj?.type)&&!h.object?.userData.lampShade)return;nearId=h.id;showNear(obj,true)}else{selectId(h.id);if(item(h.id)?.fixed&&item(h.id)?.open!==undefined)renderProperties()}}
 else if(!multi&&!lesson)clearSelection()
}
canvas.addEventListener('pointerdown',pointerDown,true);canvas.addEventListener('pointermove',pointerMove,true);canvas.addEventListener('pointerup',pointerUp,true);canvas.addEventListener('pointercancel',e=>{activePointers.delete(e.pointerId);if(drag){items=drag.original;drag=null;syncScene();renderDraft();controls.enabled=mode==='orbit';planControl.enabled=mode==='plan'}})
canvas.addEventListener('contextmenu',e=>e.preventDefault())
canvas.addEventListener('wheel',()=>{orbitPauseUntil=performance.now()+2500;signal('zoom')},{passive:true})
controls.addEventListener('start',()=>{orbitPauseUntil=performance.now()+4000});controls.addEventListener('end',()=>{if(activePointers.size>1)signal('zoom')})
for(const b of $$('#viewModes button'))b.onclick=()=>{clearSelection();setMode(b.dataset.mode,b.dataset.mode==='inside'?(focus||'living'):focus)}
function actionLabel(i){return i.open!==undefined?i.type==='projector'?lang(i.open?'收起投影幕':'放下投影幕',i.open?'Retract screen':'Lower screen'):lang(i.open?'關閉':'打開',i.open?'Close':'Open'):lang(i.powered?'關閉':'開啟',i.powered?'Turn off':'Turn on')}
function performAction(id){const i=item(id);if(!i)return;const n=nodes.get(id)
 if(i.open!==undefined){mutate(()=>i.open=!i.open);notice(actionLabel({...i,open:!i.open}));signal('action:'+id+(i.open?':open':':close'))}
 else if(i.powered!==undefined){mutate(()=>i.powered=!i.powered);notice(lang(i.powered?'已開啟':'已關閉',i.powered?'Turned on':'Turned off'));signal('action:'+id+(i.powered?':on':':off'))}
 renderProperties()
}
function showNear(i,clicked=false){
 const box=$('#nearActions');box.replaceChildren();if(!i||observe){box.hidden=true;return}
 if(i.open!==undefined||i.powered!==undefined)box.append(button(actionLabel(i),()=>performAction(i.id),'','near-action'))
 if(['seat','bench','sofa','bed','toilet'].includes(i.type)){if(i.type!=='bed')box.append(button(lang('坐下','Sit'),()=>sit(i,false)));if(['bed','sofa'].includes(i.type))box.append(button(lang('躺下','Lie down'),()=>sit(i,true)))}
 if(i.type==='habitat')box.append(button(lang('觀察倉鼠','Observe hamsters'),enterHabitat,'','observeHamster'))
 box.hidden=!box.children.length
 if(clicked&&lastActionPoint){box.style.bottom='auto';box.style.top=clamp(lastActionPoint.y-stage.getBoundingClientRect().top+20,65,stage.clientHeight-120)+'px';box.style.left=clamp(lastActionPoint.x,105,innerWidth-105)+'px'}else{box.style.top='';box.style.bottom='';box.style.left='50%'}
}
let nextNear=0
function updateNear(now){if(mode!=='inside'||observe||phase!=='editor'||held.size||Math.abs(joystick.x)+Math.abs(joystick.z)>.1||stance!=='standing'){if(stance==='standing')$('#nearActions').hidden=true;nearId='';return}if(now<nextNear)return;nextNear=now+250
 const forward=new T.Vector3();insideCam.getWorldDirection(forward);let best=null,score=Infinity
 for(const i of items.filter(i=>['seat','bench','sofa','bed','toilet','habitat'].includes(i.type)||i.open!==undefined||i.powered!==undefined)){const p=new T.Vector3(i.x,i.y+i.size[2]*.6,i.z),v=p.sub(insideCam.position),d=v.length(),dot=v.clone().normalize().dot(forward);if(d<2&&dot>.63&&d*(1.5-dot)<score){score=d*(1.5-dot);best=i}}
 if(best?.id!==nearId){nearId=best?.id||'';showNear(best)}
}
function sit(i,lie){stance=lie?'lying':'seated';insideCam.position.set(i.x,i.y+i.size[2]*.53+(lie?.18:.63),i.z);$('#nearActions').replaceChildren(button(lang('站起','Stand'),stand));$('#nearActions').hidden=false;notice(lang(lie?'已躺下':'已坐下',lie?'Lying down':'Seated'))}
function stand(){if(stance==='standing')return;stance='standing';crouching=false;insideCam.position.y=1.57;$('#nearActions').hidden=true}
function toggleCrouch(){if(stance!=='standing')stand();crouching=!crouching;$('#crouch').textContent=crouching?lang('站起','Stand'):lang('蹲下','Crouch');signal('crouch')}
function jump(){stand();crouching=false;if(jumpY<=.001)jumpV=2.55;signal('jump')}
$('#crouch').onclick=toggleCrouch;$('#jump').onclick=jump
window.addEventListener('keydown',e=>{if(mode!=='inside'||observe||phase!=='editor'||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)||$('#modal').open)return;if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase())){e.preventDefault();held.add(e.key.toLowerCase());if(e.key===' ')jump()}})
window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>{held.clear();joystick={x:0,z:0}})
const js=$('#joystick');let joystickId=null
js.addEventListener('pointerdown',e=>{joystickId=e.pointerId;js.setPointerCapture(e.pointerId);joystickMove(e)})
function joystickMove(e){if(e.pointerId!==joystickId)return;const r=js.getBoundingClientRect();joystick={x:clamp((e.clientX-r.x-r.width/2)/38,-1,1),z:clamp((e.clientY-r.y-r.height/2)/38,-1,1)};js.querySelector('i').style.transform='translate('+joystick.x*15+'px,'+joystick.z*15+'px)'}
js.addEventListener('pointermove',joystickMove);function joyEnd(){joystickId=null;joystick={x:0,z:0};js.querySelector('i').style.transform=''}js.addEventListener('pointerup',joyEnd);js.addEventListener('pointercancel',joyEnd)
function walkUpdate(dt){
 if(mode!=='inside'||observe||phase!=='editor')return
 if(stance==='standing'){
  let x=(held.has('d')||held.has('arrowright')?1:0)-(held.has('a')||held.has('arrowleft')?1:0)+joystick.x,z=(held.has('s')||held.has('arrowdown')?1:0)-(held.has('w')||held.has('arrowup')?1:0)+joystick.z
  const l=Math.hypot(x,z);if(l>.05){x/=Math.max(1,l);z/=Math.max(1,l);const a=insideYaw,dx=(x*Math.cos(a)+z*Math.sin(a))*dt*1.38,dz=(-x*Math.sin(a)+z*Math.cos(a))*dt*1.38
   const p=insideCam.position,blocked=(x,z)=>{if(x<.18||x>11.42||z<.18||z>7.23)return true;for(const wall of wallMeshes){if(wall.height<1)continue;const m=wall.m,w=m.geometry.parameters.width,d=m.geometry.parameters.depth;if(Math.abs(x-wall.x)<w/2+.08&&Math.abs(z-wall.z)<d/2+.08)return true}for(const i of items){if(i.hidden||i.open&&['door','gate'].includes(i.type)||i.type==='rug'||i.y>.55||i.y+i.size[2]<.18)continue;const r=rect(i);if(x>r[0]-.12&&x<r[2]+.12&&z>r[1]-.12&&z<r[3]+.12)return true}return false}
   if(!blocked(p.x+dx,p.z)){p.x+=dx;signal('walk')}if(!blocked(p.x,p.z+dz)){p.z+=dz;signal('walk')}
  }
  if(jumpV||jumpY){jumpY=Math.max(0,jumpY+jumpV*dt);jumpV-=8.5*dt;if(jumpY===0)jumpV=0}
  insideCam.position.y+=(1.57-(crouching?.53:0)+jumpY-insideCam.position.y)*Math.min(1,dt*10)
 }
 insideCam.rotation.set(insidePitch,insideYaw,0)
}
function fitHabitat(reset=false){
 if(!observe)return
 const pane=$('#carePane'),w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight),r=pane.getBoundingClientRect(),portrait=compact()&&innerHeight>innerWidth
 const shown=!pane.hidden,side=shown&&!portrait?r.width+18:0,below=shown&&portrait?r.height+12:0,top=portrait?52:10
 const aw=Math.max(120,w-side-18),ah=Math.max(120,h-below-top-12)
 const ox=side/2,oy=(h/2)-(top+ah/2)
 cam.setViewOffset(w,h,ox,oy,w,h)
 if(reset){const distance=Math.max(1.73,1.80*(h/732)*650/aw,1.80*(h/732)*475/ah)
  const direction=cam.position.clone().sub(controls.target).normalize();cam.position.copy(controls.target).addScaledVector(direction,Math.min(5.5,distance));controls.update()
 }
}
$('#toggleCare').onclick=()=>{const pane=$('#carePane');pane.hidden=!pane.hidden;$('#toggleCare').setAttribute('aria-expanded',String(!pane.hidden));$('#toggleCare').textContent=pane.hidden?lang('展開照料','Show care'):lang('收起照料','Hide care');fitHabitat(true)}
function enterHabitat(){
 const h=cageMap.get('habitat'),i=item('habitat');if(!h||!i)return
 preObserve={mode,focus,pos:insideCam.position.clone(),yaw:insideYaw,pitch:insidePitch,stance,crouching};observe=true;renderDraft();mode='orbit';camera=cam;$('#editor').hidden=true;$('#habitatHud').hidden=false;$('#nearActions').hidden=true
 // Present only the independently generated terrarium, not occluded by the room.
 architecture.visible=false;for(const [id,n] of nodes)n.visible=id==='habitat'
 controls.enabled=true;controls.minDistance=.65;controls.maxDistance=5.5;const t=new T.Vector3(i.x,i.y+.30,i.z);controls.target.copy(t);cam.position.copy(t).add(new T.Vector3(-.85,.66,1.43));cam.lookAt(t);controls.update();$('#carePane').hidden=false;$('#toggleCare').setAttribute('aria-expanded','true');$('#toggleCare').textContent=lang('收起照料','Hide care');renderCare();fitHabitat(true)
}
$('#leaveHabitat').onclick=()=>{if(!observe)return;observe=false;cam.clearViewOffset();write(CARE_KEY,care);architecture.visible=true;for(const [id,n] of nodes)n.visible=!item(id)?.hidden;controls.minDistance=3;controls.maxDistance=42;$('#habitatHud').hidden=true;$('#editor').hidden=false;setMode(preObserve.mode,preObserve.focus);insideCam.position.copy(preObserve.pos);insideYaw=preObserve.yaw;insidePitch=preObserve.pitch;stance=preObserve.stance;crouching=preObserve.crouching;preObserve=null}
let careTab='care',careSupply='food',careRenderAt=0,feedResident=''
function renderCare(){
 if(!observe)return;const pane=$('#carePane');pane.replaceChildren();pane.append(el('h3',lang('倉鼠小屋','Hamster house')),el('small',lang('遊戲日 ','Game day ')+care.day.toFixed(1)+' · '+care.residents.length+'/10'))
 const tabs=el('div',undefined,'row');for(const [key,zh,en] of [['care','照料','Care'],['layout','佈置','Arrange'],['residents','住客','Residents']])tabs.append(button(lang(zh,en),()=>{careTab=key;renderCare()},careTab===key?'active':''));pane.append(tabs)
 if(careTab==='care'){
  for(const [id,zh,en] of [['food','食物','Food'],['water','飲水','Water']]){const row=el('div',undefined,'row'),m=el('meter');m.max=100;m.value=care[id];row.append(el('label',lang(zh,en)),el('b',Math.floor(care[id])+'%'));pane.append(row,m)}
  const who=el('select');who.setAttribute('aria-label',lang('選擇餵食對象','Choose resident'));for(const p of care.residents){const o=el('option',p.name);o.value=p.id;who.append(o)}if(!care.residents.some(p=>p.id===feedResident))feedResident=care.residents[0]?.id||'';who.value=feedResident;who.onchange=()=>feedResident=who.value;pane.append(who)
  const row=el('div',undefined,'row');row.append(button(lang('補充食物','Refill food'),()=>{care.food=100;write(CARE_KEY,care);renderCare()}),button(lang('加水','Refill water'),()=>{care.water=100;write(CARE_KEY,care);renderCare()}),button(lang('餵一口','Feed'),()=>{if(care.food>=5&&feedResident){const pet=cageMap.get('habitat')?.pets.get(feedResident);if(pet){pet.userData.feedRequested=true;care.food-=5;write(CARE_KEY,care);notice(lang('已餵食','Snack given'))}}renderCare()}));pane.append(row)
  const reason=lifePairReason(care),b=button(lang('配對繁衍','Pair & nest'),()=>{const r=beginPairing(care);if(r.ok){notice(lang('已開始配對','Pairing started'));write(CARE_KEY,care)}renderCare()},'primary','careBirth');b.disabled=!!reason;pane.append(b)
  if(care.pairing){const p=care.pairing,a=care.residents.find(x=>x.id===p.father),b=care.residents.find(x=>x.id===p.mother);pane.append(el('small',(a?.name||'')+' ♥ '+(b?.name||'')+' · '+lang(p.phase==='courtship'?'相互認識':'築巢中',p.phase==='courtship'?'Bonding':'Nesting')))}
  const auto=button(lang(care.autoPair?'自動配對：開':'自動配對：關',care.autoPair?'Auto pairing on':'Auto pairing off'),()=>{care.autoPair=!care.autoPair;write(CARE_KEY,care);renderCare()});auto.setAttribute('aria-pressed',String(care.autoPair));pane.append(auto)
  if(care.residents.length<10&&(care.residents.length<2||!pairs(care).length))pane.append(button(lang('邀請新住客','Invite resident'),()=>{inviteUnrelated(care);renderCare();write(CARE_KEY,care)}))
 }else if(careTab==='layout'){
  const r=el('div',undefined,'row');for(const [id,zh,en] of [['food','食盆','Bowl'],['water','水瓶','Bottle'],['toy','玩具','Toy']])r.append(button(lang(zh,en),()=>{careSupply=id;renderCare()},careSupply===id?'active':''));pane.append(r);const q=el('div',undefined,'row');for(const d of [-.04,.04])q.append(button(d<0?'←':'→',()=>{const old=care.layout[careSupply];if(movedSupply(care,careSupply,d)){const h=cageMap.get('habitat'),x=care.layout[careSupply];if(h&&[...h.pets.values()].some(p=>Math.abs(p.position.x-x)<.11&&Math.abs(p.position.z+.03)<.11)){care.layout[careSupply]=old;notice(lang('住客在此處，稍後再移動','A resident is here; try later'))}else write(CARE_KEY,care)}else notice(lang('空間不足','No safe space'));renderCare()}));pane.append(q,el('small',lang('用品可移動，管道固定。','Move supplies; routes remain fixed.')))
 }else{
  const roster=el('div',undefined,'care-coats');for(const p of care.residents){const mate=care.residents.find(a=>a.id===p.bond);roster.append(el('span',p.name+' · '+lang(p.sex==='male'?'雄':'雌',p.sex==='male'?'M':'F')+' · '+lang({young:'幼年',adult:'成年',senior:'老年'}[lifeStage(p)],lifeStage(p))+' '+Math.floor(p.age)+(mate?' ♥ '+mate.name:'')))}pane.append(roster)
  const sp=el('select');for(const [id,zh,en] of [['gentle','舒緩','Relaxed'],['normal','標準','Normal'],['fast','快速','Fast']]){const o=el('option',lang(zh,en));o.value=id;sp.append(o)}sp.value=care.speed;sp.onchange=()=>{care.speed=sp.value;write(CARE_KEY,care)};pane.append(el('label',lang('遊戲時間','Game speed')),sp)
  const d=el('details');d.append(el('summary',lang('生命紀錄','Life records')+' ('+care.records.length+')'));for(const p of care.records)d.append(el('p',p.name+' · '+p.age));pane.append(d)
 }
 pane.append(el('small',lang('虛擬遊戲；離開即暫停生命時間，不代表真實飼養方式。','Fictional game; life time pauses when you leave. Not real pet-care advice.')))
}
const dayNight=button('☼',()=>setNight(!night),'','dayNight');dayNight.setAttribute('aria-label',lang('切換日夜','Switch day/night'));$('#headControls').prepend(dayNight)
function setNight(v){night=v;sky.intensity=v?.48:2.4;sun.intensity=v?.22:2.85;world.background.set(v?'#5e6770':'#eee9e0');ground.material.color.set(v?'#646b72':'#eee9e0');dayNight.textContent=v?'☾':'☼';dayNight.setAttribute('aria-pressed',String(v));signal(v?'night':'day')}
const lamps=new Map()
function syncLights(){
 for(const [id,l] of lamps)if(!item(id)){effects.remove(l);lamps.delete(id)}
 for(const i of items.filter(i=>['floorLamp','deskLamp','ceilingLamp','wallLamp'].includes(i.type))){let l=lamps.get(i.id);if(!l){l=new T.PointLight('#ffdfaa',1.6,4,1.7);effects.add(l);lamps.set(i.id,l)}l.position.set(i.x,i.y+i.size[2]*.86,i.z);l.intensity=night?2.8:.85;l.visible=!!i.powered&&!observe}
}
const originalMusicURL='https://active-learning-kyle.github.io/roomloom-studio/cozy-model-preview/garden-breeze-loop'
const player=new Audio();player.loop=true;player.preload='auto';player.setAttribute('playsinline','');let musicStatus='ready',musicSource=''
const isMobileApple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
function musicUpdate(retry=false){
 let v=clamp(pref.volume,0,1),level=isMobileApple?[.12,.24,.5,.75,1].reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a):1
 const url=originalMusicURL+(level<1?'-'+Math.round(level*100):'')+'.mp3'
 if(musicSource!==url){player.src=url;musicSource=url}try{player.volume=isMobileApple?1:v}catch{}
 if(!pref.music||v===0||document.hidden){player.pause();musicStatus='paused';return}
 if(player.paused||retry){try{player.play().then(()=>{musicStatus='playing';musicLabel()},()=>{musicStatus='retry';musicLabel()})}catch{musicStatus='retry';musicLabel()}}
}
const musicQuick=button('♪',()=>{if(musicStatus==='retry')musicUpdate(true);else{pref.music=!pref.music;write(PREF_KEY,pref);musicUpdate();musicLabel()}},'','cozyMusicQuick');$('#lobby').append(musicQuick)
function musicLabel(){musicQuick.textContent=musicStatus==='retry'?lang('♪ 點一下播放','♪ Tap to play'):pref.music?lang('♪ 音樂','♪ Music'):lang('♪ 已靜音','♪ Muted')}
window.addEventListener('pointerup',()=>{if(pref.music&&(musicStatus==='retry'||player.paused))musicUpdate(true)},{capture:true});document.addEventListener('visibilitychange',()=>musicUpdate());musicUpdate();musicLabel()
function settings(){
 const rows=[],row=(label,control)=>{const r=el('div',undefined,'row');r.append(el('label',label),control);rows.push(r)}
 row(lang('光線','Lighting'),button(night?lang('夜間','Night'):lang('日間','Day'),()=>{setNight(!night);settings()}))
 row(lang('減少動態效果','Reduce motion'),button(pref.reduce?lang('開啟','On'):lang('關閉','Off'),()=>{pref.reduce=!pref.reduce;write(PREF_KEY,pref);settings()}))
 row(lang('背景音樂 · 庭院微風','Music · Garden Breeze'),button(pref.music?lang('開啟','On'):lang('關閉','Off'),()=>{pref.music=!pref.music;write(PREF_KEY,pref);musicUpdate(true);musicLabel();settings()}))
 const range=el('input');range.type='range';range.min=0;range.max=100;range.value=Math.round(pref.volume*100);range.oninput=()=>{pref.volume=+range.value/100;write(PREF_KEY,pref);musicUpdate()};row(lang('音量','Volume'),range)
 rows.push(button(lang('重新播放音樂','Retry music'),()=>musicUpdate(true)),el('small',lang('配樂由現有原創曲目網址播放；示例未附帶私人音訊。','The existing original track is streamed; no private audio is included.')))
 if(phase==='editor'&&dirty&&$('#draft').hidden){const d=el('div',undefined,'row');d.append(button(lang('保存修改','Save changes'),()=>{$('#modal').close();savePlan()},'primary'),button(lang('放棄修改','Discard changes'),()=>{$('#modal').close();$('#discard').click()}));rows.push(d)}
 if(phase==='editor')rows.push(button(lang('新手教學','Replay tutorial'),()=>{$('#modal').close();startLesson()}),button(lang('返回開始頁','Return to lobby'),()=>{if(dirty&&!lesson){confirmBox(lang('放棄未保存修改並返回？','Discard unsaved changes and return?'),()=>location.reload())}else location.reload()}))
 rows.push(el('small','Cozy Room · V18.5 Detail 26.2'));showDialog(lang('設定','Settings'),rows)
}
$('#settings').onclick=settings
function translateUI(){
 document.documentElement.lang=pref.lang==='en'?'en':'zh-Hant';$('#brandName').textContent=pref.lang==='en'?'Cozy Room':'窩居';$('.brand small').hidden=pref.lang==='en';$('#demoBadge').textContent=lang('虛構示例','Fictional demo');$('#lang').textContent=lang('EN','中文')
 $('#enterHome').textContent=lang('進入小窩　→','Enter home →');$('#enterTutorial').textContent=lang('新手教學','Tutorial');$('#entryActions h2').textContent=lang('今天想怎麼布置？','Make yourself at home');$('#entryActions p').textContent=lang('拖動旋轉 · 雙指或滾輪縮放','Drag to orbit · pinch or scroll to zoom')
 const texts={'[data-mode=orbit]':['3D 鳥瞰','3D view'],'[data-mode=plan]':['2D 平面','Floor plan'],'[data-mode=inside]':['室內體驗','Walk inside'],'#addItem':['＋ 添加物品','＋ Add item'],'#multi':['多選','Multi-select'],'#save':['保存','Save'],'#discard':['放棄','Discard'],'#mobileItems':['物品','Items'],'#leaveHabitat':['‹ 返回小窩','‹ Return home']}
 for(const [key,value] of Object.entries(texts))$(key).textContent=lang(...value)
 renderSidebar();renderDraft();musicLabel();updateTip();if(observe){$('#toggleCare').textContent=$('#carePane').hidden?lang('展開照料','Show care'):lang('收起照料','Hide care');renderCare()}if(lesson)renderLesson()
}
$('#lang').onclick=()=>{pref.lang=pref.lang==='en'?'zh':'en';write(PREF_KEY,pref);translateUI()}
$('#help').onclick=()=>showDialog(lang('操作提示','Controls'),TIP_DATA.map(x=>el('p',x[0]+' '+lang(x[1],x[3])+' — '+lang(x[2],x[4]))))
const STEPS=[
 ['旋轉小窩','Orbit the home','按住滑鼠左鍵或用一指拖動場景。','Drag the scene with left mouse or one finger.'],
 ['拉近看看','Zoom in','使用滾輪或雙指縮放。','Scroll or pinch to zoom.'],
 ['切換平面圖','Floor plan','點按「2D 平面」。','Choose Floor plan.'],
 ['回到立體','Return to 3D','點按「3D 鳥瞰」。','Choose 3D view.'],
 ['打開房門','Open a door','先點門，再按打開。','Select the door, then press Open.'],
 ['關上房門','Close the door','點按關閉，看看門回到原位。','Press Close.'],
 ['試試夜間模式','Night mode','點上方日夜按鈕，切換成夜間。','Switch to night mode.'],
 ['點亮小窩','Turn on the lamp','點白色燈罩，再按開啟。','Choose the lampshade, then turn it on.'],
 ['回到日間','Day mode','再點日夜按鈕。','Switch back to daytime.'],
 ['選擇小圓桌','Select the round table','點選練習小圓桌，查看屬性。','Select the practice coffee table.'],
 ['拖動小圓桌','Move the table','拖著選中的桌子移到地毯附近。','Drag the selected table to a new place.'],
 ['旋轉家具','Rotate furniture','點一下旋轉按鈕。','Choose Rotate 15°.'],
 ['調整尺寸','Resize furniture','修改桌子的長、深或高。','Change one size dimension.'],
 ['一起選擇家具','Select together','開啟多選，選擇圓桌和地毯。','Turn on multi-select and select table and rug.'],
 ['一起拖動','Move together','拖動圓桌，地毯會一同移動。','Drag the table to move both.'],
 ['添一盆小綠植','Add a plant','開啟添加物品，選植物，點桌面並確認。','Add a plant, choose the tabletop and confirm.'],
 ['刪除練習植物','Delete the practice plant','先選植物，再點刪除及確認。','Select the plant, then delete and confirm.'],
 ['從照片建立模型','Create from photos','添加物品 → 拍照／上傳圖片，選照片或示範輪廓。','Add item → Photo import, choose photos or the example.'],
 ['預覽近似模型','Preview the estimate','點預覽 3D，再使用此模型。','Preview 3D, then Use this model.'],
 ['將模型放進小窩','Place the model','選一個有空間的平面並確認放入。','Choose a free surface and confirm.'],
 ['在室內走動','Walk inside','電腦使用 WASD；手機拖動搖桿。','Use WASD or the mobile joystick.'],
 ['蹲下與保存','Crouch and save','右鍵／蹲下按鈕切換視角，再回鳥瞰保存練習。','Right-click or crouch, then return to 3D and save the practice.']
]
function startLesson(){
 if(lesson)return
 const old={items:clone(items),saved:clone(saved),history:clone(history),future:clone(future),dirty,mode,focus,night,selected:[...selected]}
 items=clone(items);if(!items.some(i=>i.id==='practice-table')){const table={...specs.find(i=>i.id==='round'),id:'practice-table',room:'living',x:2.36,y:0,z:2.06,angle:0,name:'練習小圓桌',en:'Practice coffee table'}
  const p=canPlace(items,table)?table:findSpace(items,table,'living');if(p)items.push(p)
 }
 const practice=item('practice-table');if(practice){practice.name='練習小圓桌';practice.en='Practice coffee table'}
 lesson={step:0,done:false,old,flags:{},preparing:false};saved=clone(items);history=[];future=[];dirty=false;clearSelection();syncScene();prepareStep();renderLesson()
}
function finishLesson(){
 if(!lesson)return;const old=lesson.old;lesson=null;items=old.items;saved=old.saved;history=old.history;future=old.future;dirty=old.dirty;selected=new Set(old.selected);multi=false;placement=null
 $('#tutorialCard').hidden=$('#tutorialMask').hidden=$('#tutorialHand').hidden=true;$('#modal').classList.remove('lesson-open');$('#modal').close();setNight(old.night);setMode(old.mode,old.focus);syncScene();renderSidebar();renderProperties();renderDraft();notice(lang('教學已結束，原方案保持不變','Tutorial finished. Your plan is unchanged.'))
}
function prepareStep(){
 if(!lesson)return;lesson.preparing=true;lesson.flags={};multi=false
 const k=lesson.step
 if(k===0||k===1||k===2||k===3){clearSelection();setMode(k===3?'plan':'orbit','')}
 if([4,5].includes(k)){setMode('orbit','bedroom');showPose(objectPose('bed-door',Math.PI,.88));if(k===4){item('bed-door').open=false;syncScene();clearSelection()}else selected=new Set(['bed-door']);renderProperties()}
 if([6,7,8,9,10,11,12,13,14,15,16].includes(k)){if(k===6){setNight(false);setMode('orbit','living');clearSelection()}if(k===7){setMode('orbit','living');showPose(objectPose('living-lamp',Math.PI-.25,.82));item('living-lamp').powered=false;syncScene();clearSelection()}if(k===9){setMode('orbit','living');clearSelection()}if(k===11){const t=item('practice-table');if(t&&!canPlace(items,{...t,angle:t.angle+15})){const base=findSpace(items,{...t,angle:t.angle+15},'living');if(base){t.x=base.x;t.z=base.z;syncScene()}}}
 if(k===10||k===11||k===12){selected=new Set(['practice-table']);renderProperties();if(k===10&&compact())$('#properties').hidden=true;updateOutlines()}if(k===13){clearSelection();showPose(roomPose(roomFor('living'),-.63,.43));if(compact())$('#roomsPane').classList.add('mobile-open')}if(k===14){showPose(roomPose(roomFor('living'),-.63,.43));multi=true;selected=new Set(['practice-table','living-rug']);renderProperties();if(compact())$('#properties').hidden=true;updateOutlines()}if(k===15){clearSelection();if(compact())$('#roomsPane').classList.add('mobile-open')}if(k===16){clearSelection()}}
 if(k===17){clearSelection();if(compact())$('#roomsPane').classList.add('mobile-open')}
 if(k===20){clearSelection();setMode('inside','living')}
 if(k===21){setMode('inside','living');lesson.flags.crouched=false}
 lesson.preparing=false
}
function signal(action){
 if(!lesson||lesson.done||lesson.preparing)return;const k=lesson.step
 const required={0:'orbit-drag',1:'zoom',2:'plan',3:'orbit',4:'action:bed-door:open',5:'action:bed-door:close',6:'night',7:'action:living-lamp:on',8:'day',9:'select:practice-table',10:'move',11:'rotate',12:'resize',13:'group-select',14:'group-move',15:'add:plant',16:'delete',17:'photo-file',18:'photo-preview',19:'add:small',20:'walk'}
 if(k===21&&action==='crouch'){lesson.flags.crouched=true;updateLessonTarget();return}
 if(k===21&&action==='save'&&lesson.flags.crouched||required[k]===action){lesson.done=true;renderLesson()}
 else updateLessonTarget()
}
function renderLesson(){
 const c=$('#tutorialCard');if(!lesson){c.hidden=true;return}const k=lesson.step,s=STEPS[k];c.hidden=false;c.replaceChildren()
 const top=el('div',undefined,'row'),small=el('small',lang('新手教學','Tutorial')+' '+(k+1)+' / 22');top.append(small,button(lang('跳過教學','Skip tutorial'),()=>confirmBox(lang('結束教學？原方案不變。','End tutorial? Your plan will be unchanged.'),finishLesson)))
 const meter=el('div',undefined,'lesson-meter'),bar=el('i');bar.style.width=(k+1)/22*100+'%';meter.append(bar)
 const title=el('h3',lesson.done?lang('✓ 動作完成！','✓ Action complete!'):lang(s[0],s[1]));const desc=el('p',lesson.done?lang('準備好後，請點「繼續」。','When ready, press Continue.'):lang(s[2],s[3]))
 const row=el('div',undefined,'row'),back=button(lang('‹ 上一步','‹ Back'),()=>{if(!lesson.step)return;lesson.step--;lesson.done=false;prepareStep();renderLesson()}),next=button(lesson.done?lang(k===21?'完成教學':'完成動作・繼續 →',k===21?'Finish tutorial':'Continue →'):lang('完成動作後繼續','Complete the action first'),()=>{if(!lesson.done)return;if(lesson.step===21){finishLesson();return}lesson.step++;lesson.done=false;prepareStep();renderLesson()},'primary','lessonContinue');next.disabled=!lesson.done;back.disabled=k===0;row.append(back,next);c.append(top,meter,title,desc,row);updateLessonTarget()
}
function itemRect(id,shade=false){
 const o=nodes.get(id);if(!o)return null;let a=o
 if(shade)o.traverse(n=>{if(n.userData.lampShade)a=n})
 const b=new T.Box3().setFromObject(a),r=canvas.getBoundingClientRect(),points=[]
 for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){const p=new T.Vector3(x,y,z).project(camera);points.push([r.left+(p.x+1)*r.width/2,r.top+(1-p.y)*r.height/2])}
 let x1=Math.min(...points.map(x=>x[0])),x2=Math.max(...points.map(x=>x[0])),y1=Math.min(...points.map(x=>x[1])),y2=Math.max(...points.map(x=>x[1]))
 if(!Number.isFinite(x1))return null;return {left:x1,top:y1,width:Math.max(45,x2-x1),height:Math.max(45,y2-y1)}
}
function exactItemTarget(id,shade=false){
 const r=itemRect(id,shade);if(!r)return null
 // Pick a small visible part of the actual object, rather than the entire
 // bounding box which may include a different item (especially a rug).
 const cx=r.left+r.width/2,cy=r.top+r.height/2,points=[]
 for(const y of [.5,.27,.73,.14,.86,.39,.61])for(const x of [.5,.24,.76,.12,.88,.39,.61])points.push({x:r.left+r.width*x,y:r.top+r.height*y})
 points.sort((a,b)=>Math.hypot(a.x-cx,a.y-cy)-Math.hypot(b.x-cx,b.y-cy))
 for(const q of points){if(q.x<24||q.x>innerWidth-24||q.y<70||q.y>innerHeight-24)continue;if(document.elementFromPoint(q.x,q.y)!==canvas)continue;const hit=hitAt(q.x,q.y)
   if(hit.id===id&&(!shade||hit.object?.userData.lampShade)){return {left:q.x-23,top:q.y-23,width:46,height:46}}}
 return r
}
function targetFor(){
 const k=lesson.step;if(lesson.done)return $('#lessonContinue');const modal=$('#modal').open
 const visible=s=>{const o=$(s);return o&&o.getBoundingClientRect().width>0&&o.getBoundingClientRect().height>0?o:null}
 const chooseAdd=()=>visible('#addItem')||$('#mobileItems')
 const node=id=>({item:id})
 if(k===0||k===1)return {scene:true};if(k===2)return $('[data-mode=plan]');if(k===3)return $('[data-mode=orbit]')
 if(k===4||k===5)return selected.has('bed-door')&&visible('#object-action')?$('#object-action'):node('bed-door')
 if(k===6||k===8)return dayNight
 if(k===7)return selected.has('living-lamp')&&visible('#object-action')?$('#object-action'):{item:'living-lamp',shade:true}
 if(k===9||k===10)return node('practice-table')
 if(k===11)return visible('#rotate-step')||node('practice-table')
 if(k===12)return visible('#size-0')||node('practice-table')
 if(k===13){if(!multi)return visible('#multi')||$('#mobileItems');return !selected.has('practice-table')?node('practice-table'):node('living-rug')}
 if(k===14)return node('practice-table')
 if(k===15){if(modal&&visible('#confirmPlacement'))return $('#confirmPlacement');if(placement)return node('practice-table');if(modal)return visible('[data-catalog=plant]')||visible('[data-cat=decor]');return chooseAdd()}
 if(k===16){if(modal)return visible('#confirmAction');if(selected.has('practice-plant')&&visible('#deleteItem'))return $('#deleteItem');return node('practice-plant')}
 if(k===17){if(modal)return visible('#samplePhoto')||visible('#photoImport');return chooseAdd()}
 if(k===18)return visible('#usePhoto')&&!$('#usePhoto').disabled?$('#usePhoto'):visible('#generatePhoto')
 if(k===19){if(modal)return visible('#confirmPlacement');return {scene:true}}
 if(k===20)return compact()?$('#joystick'):{scene:true}
 if(k===21){if(!lesson.flags.crouched)return compact()?$('#crouch'):{scene:true};return mode==='inside'?$('[data-mode=orbit]'):$('#save')}
 return {scene:true}
}
function updateLessonTarget(){
 if(!lesson)return;const c=$('#tutorialCard'),mask=$('#tutorialMask'),hand=$('#tutorialHand'),d=$('#modal')
 const parent=d.open?d:$('#app');if(c.parentNode!==parent){parent.append(mask,hand,c);d.classList.toggle('lesson-open',d.open)}
 const target=targetFor();let r
 if(target?.item)r=exactItemTarget(target.item,target.shade)
 else if(target?.scene){const a=canvas.getBoundingClientRect(),w=Math.min(a.width*.52,350),h=Math.min(a.height*.44,220);r={left:a.left+(a.width-w)/2,top:a.top+(a.height-h)/2,width:w,height:h}}
 else if(target?.getBoundingClientRect){r=target.getBoundingClientRect();if(r.width>0&&(r.bottom<60||r.top>innerHeight-40)&&target.scrollIntoView)target.scrollIntoView({block:'nearest'});r=target.getBoundingClientRect()}
 if(!r||!r.width||!r.height){mask.hidden=hand.hidden=true;return}
 let x=clamp(r.left-5,5,innerWidth-52),y=clamp(r.top-5,5,innerHeight-52),w=clamp(r.width+10,44,innerWidth-x-5),h=clamp(r.height+10,44,innerHeight-y-5)
 mask.hidden=hand.hidden=false;Object.assign(mask.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})
 hand.innerHTML=(!compact()&&[0,1,20,21].includes(lesson.step)&&!lesson.done)?'<svg width="46" height="55" viewBox="0 0 46 55"><rect x="5" y="3" width="36" height="48" rx="18" fill="#fffaf0" stroke="#9b7452" stroke-width="2"/><path d="M23 4v19M6 23h34" stroke="#9b7452" stroke-width="2"/><path d="M'+(lesson.step===21?'24 5h8q7 3 7 16H24':'19 5h-7q-6 3-6 16h13')+'Z" fill="#c6a381"/></svg>':'<svg width="46" height="55" viewBox="0 0 46 55"><path d="M20 50C16 44 7 37 6 31c0-4 5-6 8-2l5 5V8c0-7 9-7 9 0v17c2-5 8-4 9 1 2-4 8-1 8 4v8c0 7-6 13-10 13z" fill="#fffaf0" stroke="#9b7452" stroke-width="2" stroke-linejoin="round"/><path d="M14 5 7 1m24 4 7-4" stroke="#c79f79" stroke-width="2" stroke-linecap="round"/></svg>'
 Object.assign(hand.style,{left:clamp(x+w*.53-19,5,innerWidth-44)+'px',top:clamp(y+h-18,5,innerHeight-47)+'px'})
 if(!lesson.done){const cr=c.getBoundingClientRect(),cw=cr.width,ch=cr.height
  let cx=clamp(x+w/2-cw/2,8,innerWidth-cw-8),cy=y+h+17
  if(cy+ch>innerHeight-8)cy=y-ch-18
  if(cy<8){cy=clamp(y,8,innerHeight-ch-8);cx=x+cw+w+18<innerWidth?x+w+18:clamp(x-cw-18,8,innerWidth-cw-8)}
  Object.assign(c.style,{left:cx+'px',top:clamp(cy,8,innerHeight-ch-8)+'px'})
 }
}
$('#enterHome').onclick=()=>enter(false);$('#enterTutorial').onclick=()=>enter(true)
let lastCareSave=0,lastLessonTarget=0
function frame(now){
 requestAnimationFrame(frame);if(now-lastRender<33)return;lastRender=now;const dt=lastFrame?Math.min(.12,(now-lastFrame)/1000):.035;lastFrame=now
 if(phase==='entry'&&autoOrbit&&now>orbitPauseUntil){const p=cam.position.clone().sub(controls.target);const a=.075*dt;const x=p.x*Math.cos(a)+p.z*Math.sin(a),z=-p.x*Math.sin(a)+p.z*Math.cos(a);cam.position.set(controls.target.x+x,cam.position.y,controls.target.z+z);controls.update()}
 if(!animationLock){if(camera===cam)controls.update();if(camera===planCam)planControl.update()}walkUpdate(dt);updateNear(now);wallStyle()
 for(const i of items){const n=nodes.get(i.id);if(n&&n.visible&&phase!=='arrival')applyState(n,i,now/1000)}
 syncLights();for(const h of cageMap.values())updateHabitat(h,care,now/1000,dt,observe)
 if(observe){const h=cageMap.get('habitat');advanceCare(care,dt,!document.hidden,id=>!h?.pets.get(id)?.userData.tube);const e=advancePairing(care,dt,!document.hidden,care.pairing?.phase==='nesting'?h?.nestReady:h?.ready,()=>!!h&&canSpawnHabitat(h,care));if(e){write(CARE_KEY,care);renderCare();if(e.stage==='birth')notice(lang('小寶寶出生了！','A baby was born!'))}
  if(now-lastCareSave>4000){lastCareSave=now;write(CARE_KEY,care)}if(now-careRenderAt>1600&&!$('#carePane').contains(document.activeElement)){careRenderAt=now;renderCare()}}
 if(lesson&&now-lastLessonTarget>110){lastLessonTarget=now;updateLessonTarget()}
 renderer.render(world,camera)
}
if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa'))window.__demoQA=()=>({phase,mode,focus,lesson:lesson?{step:lesson.step,done:lesson.done}:null,items:clone(items),care:clone(care),observe,selected:[...selected],itemRect:Object.fromEntries(items.map(i=>[i.id,itemRect(i.id)])),dirty,night,camera:camera.position.toArray(),pets:[...(cageMap.get('habitat')?.pets?.values()||[])].map(o=>{const body=o.getObjectByName('hamster-pose-'+o.userData.motion?.pose),v=(body?new T.Box3().setFromObject(body).getCenter(new T.Vector3()):o.getWorldPosition(new T.Vector3())).project(camera),r=canvas.getBoundingClientRect();return {id:o.userData.petId,motion:o.userData.motion,point:{x:r.left+(v.x+1)*r.width/2,y:r.top+(1-v.y)*r.height/2}}}),farewells:(cageMap.get('habitat')?.departing||[]).map(f=>({time:f.time,roll:f.o.rotation.z,marks:f.o.getObjectByName('hamster-pose-quad').getObjectsByProperty('name','farewell-eye-cross').filter(x=>x.visible).length}))})
new ResizeObserver(()=>{if(observe)fitHabitat(false)}).observe($('#carePane'))
window.addEventListener('resize',()=>{if(phase==='editor')renderDraft()})
window.addEventListener('pagehide',()=>{if(observe)write(CARE_KEY,care)})
canvas.addEventListener('pointermove',()=>{if(activePointers.size>1)signal('zoom')},{passive:true})
controls.enabled=false;translateUI();requestAnimationFrame(frame);prepare().catch(e=>{console.error(e);$('#loadStage').textContent=lang('無法準備場景，請重新載入','Scene could not load. Reload to retry')})

if('serviceWorker' in navigator&&isSecureContext)navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{})
