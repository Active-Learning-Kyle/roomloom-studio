import * as T from 'three'
import {model} from './models.js'
const mat=(color,opts={})=>new T.MeshStandardMaterial({color,roughness:.65,...opts})
export const box=(p,w,h,d,x,y,z,c,opts)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c,opts));m.position.set(x,y,z);p.add(m);return m}
export const ball=(p,rx,ry,rz,x,y,z,c)=>{const m=new T.Mesh(new T.SphereGeometry(1,20,14),mat(c));m.position.set(x,y,z);m.scale.set(rx,ry,rz);p.add(m);return m}
export const tube=(p,r,h,x,y,z,c,opts={})=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,h,32),mat(c,opts));m.position.set(x,y,z);p.add(m);return m}
const group=()=>new T.Group()
export const tagged=(m,tag)=>{m.userData.special=tag;return m}
const transparent={transparent:true,opacity:.16,depthWrite:false,roughness:.2}
export function makeObject(i){
 const g=group(),[w,d,h]=i.size,c=i.color
 const norm=['table','seat','bench','sofa','bed','cabinet','rug','plant','art','wallShelf','mirror','small','deskLamp','floorLamp','ceilingLamp','wallLamp']
 if(norm.includes(i.type)&&!(i.open!==undefined&&i.type==='cabinet')){
   const m=model(i);m.scale.set(w,h,d);g.add(m)
 }else switch(i.type){
 case 'door':{const pivot=group();pivot.name='hinge';pivot.position.x=-w/2;g.add(pivot);box(pivot,w,h,d,w/2,h/2,0,c);box(pivot,w*.82,h*.78,.016,w/2,h*.52,d*.53,'#c6a17a');ball(pivot,.038,.038,.038,w*.87,1.02,d*.9,'#c5cbc8');break}
 case 'gate':{const pivot=group();pivot.name='gate';g.add(pivot);for(let k=0;k<8;k++)box(pivot,.026,h,.027,-w*.46+k*w*.13,h/2,0,c);for(const y of [.05,1.05,h-.05])box(pivot,w,.045,.045,0,y,0,c);break}
 case 'projector':{tube(g,d*.5,w,0,h-.06,0,'#b3b5b2').rotation.z=Math.PI/2;const cloth=box(g,w*.95,h-.12,.018,0,(h-.12)/2,0,c);cloth.name='screen-cloth';break}
 case 'tv':{box(g,w*.9,h*.81,d*.16,0,h*.58,0,'#373c3a');tagged(box(g,w*.83,h*.72,d*.16,0,h*.58,.018,'#191b1c'),'display');box(g,w*.12,h*.18,d*.20,0,h*.095,0,c);box(g,w*.45,h*.035,d*.85,0,h*.018,0,c);break}
 case 'piano':{box(g,w,h*.18,d,0,h*.88,0,c).name='piano-shell';for(const x of [-w*.42,w*.42])box(g,w*.08,h*.82,d*.8,x,h*.41,0,c).name='piano-shell';for(let k=0;k<26;k++)box(g,w*.88/26-.002,h*.04,d*.5,(k-12.5)*w*.88/26,h*.977,d*.21,'#f7f3e9');for(let k=0;k<25;k++)if(k%7!==2&&k%7!==6)box(g,w*.024,h*.045,d*.31,(k-12)*w*.88/26,h*1.01,d*.11,'#25292b');break}
 case 'counter':case 'cabinet':case 'fridge':{
  box(g,w,h,d*.86,0,h/2,-d*.04,c);box(g,w,h*.045,d,0,h*.98,0,i.type==='counter'?'#a28a6e':c)
  for(let k=0;k<2;k++){const leaf=group();leaf.name='leaf-'+k;leaf.position.set(k===0?-w/2:w/2,0,d*.44);g.add(leaf);box(leaf,w*.49,h*.91,.035,(k===0?1:-1)*w*.245,h*.48,0,c);box(leaf,.055,h*.045,.032,(k===0?1:-1)*w*.42,h*.79,.04,'#b3b8b4')}
  if(i.type==='fridge'){const l=new T.PointLight('#ffefd4',1.2,1.3,2);l.position.set(0,h*.76,d*.3);l.name='fridge-light';g.add(l)}
  break}
 case 'tap':{tube(g,.025,h*.84,0,h*.42,0,c);tube(g,.025,d*.65,0,h*.84,d*.28,c).rotation.x=Math.PI/2;const flow=tube(g,.018,.28,0,h*.67,d*.54,'#98cde2',{transparent:true,opacity:.55});flow.name='flow';break}
 case 'toilet':{ball(g,w*.46,h*.29,d*.44,0,h*.25,d*.06,c);box(g,w*.81,h*.68,d*.35,0,h*.64,-d*.31,c);const lid=group();lid.name='lid';lid.position.set(0,h*.52,-d*.04);g.add(lid);ball(lid,w*.43,.035,d*.36,0,0,d*.10,c);break}
 case 'shower':{box(g,w,.055,d,0,.025,0,'#d0d8d4');box(g,.025,h,d,-w/2,h/2,0,c,transparent);box(g,.025,h,d,w/2,h/2,0,c,transparent);const l=box(g,w*.92,h,.025,0,h/2,d/2,c,transparent);l.name='shower-door';for(const x of [-w/2,w/2])box(g,.035,h,.035,x,h/2,d/2,'#879790');break}
 case 'fan':{box(g,w,h,d,0,h/2,0,'#cdd5ce');const rotor=group();rotor.name='rotor';rotor.position.set(0,h/2,d*.53);g.add(rotor);for(let k=0;k<4;k++){const p=box(rotor,w*.22,h*.46,.024,0,h*.19,0,'#6f827b');p.geometry.translate(0,-h*.19,0);p.rotation.z=k*Math.PI/2}ball(rotor,w*.16,h*.08,.036,0,0,.02,'#84958d');break}
 case 'aircon':{box(g,w,h,d,0,h/2,0,c);for(let k=0;k<5;k++)box(g,w*.85,.018,.04,0,h*.14+k*.025,d*.51,'#b8c2bd');for(let k=0;k<5;k++){const a=box(g,.023,.015,.19,(k-2)*w*.15,-.03,d*.57,'#b8dce9',{transparent:true,opacity:.38});a.name='breeze-'+k}break}
 case 'habitat':g.add(makeHabitat().root);g.children[0].scale.set(w/1.25,h/.72,d/.84);break
 default:box(g,w,h,d,0,h/2,0,c)
 }
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
 g.position.set(i.x,i.y,i.z);g.rotation.y=(i.angle||0)*Math.PI/180;g.userData.itemId=i.id
 applyState(g,i,0)
 return g
}
export function applyState(g,i,t){
 const hinge=g.getObjectByName('hinge');if(hinge)hinge.rotation.y=i.open?-Math.PI*.48:0
 const gate=g.getObjectByName('gate');if(gate)gate.position.x=i.open?i.size[0]*1.06:0
 for(let k=0;k<2;k++){const o=g.getObjectByName('leaf-'+k);if(o)o.rotation.y=i.open?(k===0?1:-1)*Math.PI*.48:0}
 const l=g.getObjectByName('fridge-light');if(l)l.visible=!!i.open
 const cloth=g.getObjectByName('screen-cloth');if(cloth){cloth.scale.y=i.open?1:.03;cloth.position.y=i.size[2]-.12-(i.size[2]-.12)*cloth.scale.y/2}
 const lid=g.getObjectByName('lid');if(lid)lid.rotation.x=i.open?-1.45:0
 const shower=g.getObjectByName('shower-door');if(shower)shower.position.x=i.open?i.size[0]*.43:0
 const flow=g.getObjectByName('flow');if(flow){flow.visible=!!i.powered;flow.scale.y=.85+.15*Math.sin(t*13);flow.position.y=i.size[2]*.3}
 const r=g.getObjectByName('rotor');if(r&&i.powered)r.rotation.z=t*8
 g.traverse(o=>{if(o.userData.special==='display'){o.material.color.set(i.powered?'#fff':'#191b1c');o.material.emissive.set(i.powered?'#fff':'#000');o.material.emissiveIntensity=i.powered?.35:0}if(o.userData.lampShade){o.material.emissive?.set(i.powered?'#ffdba1':'#000');o.material.emissiveIntensity=i.powered?.55:0}if(o.name.startsWith('breeze-')){o.visible=!!i.powered;o.position.z=i.size[1]*.52+.15*(1+Math.sin(t*3))}})
}
export function makeHabitat(){
 // This playful fictional enclosure is a new generic terrarium, not a scaled real cage.
 const root=group();box(root,1.25,.075,.84,0,.0375,0,'#b3a18b');box(root,1.19,.055,.78,0,.10,0,'#d6bb90')
 for(const x of [-.625,.625])box(root,.016,.58,.84,x,.365,0,'#e0e4df',transparent)
 for(const z of [-.42,.42])box(root,1.25,.58,.016,0,.365,z,'#e0e4df',transparent)
 const wheel=group();wheel.name='wheel';wheel.position.set(-.42,.30,-.27);root.add(wheel);const tor=new T.Mesh(new T.TorusGeometry(.18,.022,10,36),mat('#b5a7ca'));wheel.add(tor);for(let a=0;a<10;a++){const p=box(wheel,.014,.16,.10,0,.10,0,'#d6cce4');p.rotation.z=a*Math.PI/5}
 box(root,.38,.035,.29,.40,.37,-.24,'#ba9d72');for(const x of [.24,.55])box(root,.035,.29,.035,x,.24,-.35,'#b89c74')
 const path=new T.CatmullRomCurve3([new T.Vector3(-.50,.16,.24),new T.Vector3(-.52,.39,.30),new T.Vector3(0,.54,.31),new T.Vector3(.52,.39,.30),new T.Vector3(.50,.16,.24)],false,'catmullrom',.42)
 const pipe=new T.Mesh(new T.TubeGeometry(path,80,.071,18,false),mat('#b9dbdc',{transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide}));root.add(pipe)
 box(root,.23,.17,.19,.42,.18,-.18,'#c5a47b');box(root,.14,.10,.03,.42,.12,-.075,'#7e6a52');
 const food=tube(root,.07,.035,-.34,.16,-.03,'#e5cba7');food.name='food'
 for(let i=0;i<11;i++)ball(food,.009,.007,.009,Math.sin(i*2.4)*.052,.02,Math.cos(i*2.4)*.05,'#956f46')
 const water=tube(root,.036,.20,.36,.24,-.03,'#c0dcd8',{transparent:true,opacity:.8});water.name='water'
 const toy=tube(root,.045,.10,0,.165,-.03,'#cfa775');toy.name='toy';toy.rotation.z=Math.PI/2
 return {root,path,wheel,food,water,toy,pets:new Map(),departing:[],tubeOwner:null,ready:false,nestReady:false}
}
export function newPet(color){
 const g=group(),c={gray:'#a4a4a0',white:'#f0e9db',gold:'#d5a566'}[color]||'#c5b39b'
 ball(g,.053,.043,.085,0,.045,0,c);ball(g,.046,.042,.046,0,.067,.064,c);ball(g,.034,.027,.041,0,.027,.025,'#f0e6d9')
 for(const x of [-.031,.031]){ball(g,.018,.021,.014,x,.103,.058,c);ball(g,.010,.012,.008,x,.104,.068,'#d9b2aa');const eye=ball(g,.0065,.007,.006,x,.081,.10,'#222');eye.name='eye';ball(g,.015,.009,.020,x,.014,.060,'#dbc1af')
  const cross=group();cross.name='x-eye';cross.position.set(x,.081,.107);for(const r of [-.78,.78])box(cross,.003,.018,.003,0,0,0,'#493e37').rotation.z=r;cross.visible=false;g.add(cross)
 }
 ball(g,.009,.007,.006,0,.064,.111,'#ce9993')
 const bubble=ball(g,.012,.014,.012,.012,.08,.128,'#b8e0de');bubble.name='sleep-bubble';bubble.material.transparent=true;bubble.material.opacity=.55;bubble.material.depthWrite=false;bubble.visible=false
 return g
}
const groundSlots=[];for(let z of [.095,.20,.31,-.13])for(let x=-.49;x<=.50;x+=.125)groundSlots.push({x,z})
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rand=o=>{o.userData.seed=(Math.imul(o.userData.seed,1664525)+1013904223)>>>0;return o.userData.seed/4294967296}
function floorSafe(h,care,o,p){
 if(p.x<-.51||p.x>.51||p.z<-.19||p.z>.33)return false
 if(h.tubeOwner&&o.userData?.petId!==h.tubeOwner&&[-.50,.50].some(x=>dist(p,{x,z:.24})<.135))return false
 if(p.z<.04&&Object.values(care.layout).some(x=>Math.abs(p.x-x)<.09&&Math.abs(p.z+.03)<.10))return false
 if(p.x<-.25&&p.z<-.12||p.x>.24&&p.z<-.11)return false
 return [...h.pets.values()].every(q=>q===o||q.userData.tube&&q.position.y>.22||dist(p,q.position)>.106*(o.scale.x+q.scale.x)/2)
}
function spot(h,care,o,target=null){const list=groundSlots.filter(p=>floorSafe(h,care,o,p));if(!list.length)return null;return target?list.sort((a,b)=>dist(a,target)-dist(b,target))[0]:list[Math.floor(rand(o)*list.length)]}
export function canSpawnHabitat(h,care){const probe={scale:{x:.43},userData:{}};return h.pets.size<10&&groundSlots.some(p=>floorSafe(h,care,probe,p))}
function fadeDeparted(h,o){h.pets.delete(o.userData.petId)
 const ghost=o.clone(true);ghost.userData.petId=null;ghost.traverse(n=>{if(n.isMesh)n.material=new T.MeshBasicMaterial({color:'#f9efd6',transparent:true,opacity:.56,depthWrite:false})});ghost.visible=false
 o.traverse(n=>{if(n.name==='eye'||n.name==='sleep-bubble')n.visible=false;if(n.name==='x-eye')n.visible=true;if(n.isMesh){n.material=n.material.clone();n.material.transparent=true;n.material.depthWrite=false}})
 h.root.add(ghost);h.departing.push({o,ghost,time:0,y:o.position.y,scale:o.scale.x,heading:o.rotation.y})
}
export function updateHabitat(h,care,time,dt,active){
 const ids=new Set(care.residents.map(p=>p.id))
 for(const [id,o] of h.pets)if(!ids.has(id))fadeDeparted(h,o)
 for(const f of h.departing){f.time+=dt;let q=clamp((f.time-.85)/3.4,0,1),r=clamp(f.time/.44,0,1);f.o.rotation.set(0,f.heading,Math.PI*r*r*(3-2*r),'YXZ');f.o.position.y=f.y+Math.sin(Math.PI*r/2)*.10*f.scale;f.ghost.visible=f.time>=.85;f.ghost.position.y=f.y+.26*q;f.o.traverse(n=>{if(n.isMesh)n.material.opacity=1-q});f.ghost.traverse(n=>{if(n.isMesh)n.material.opacity=.58*(1-q)});if(q===1){h.root.remove(f.o,f.ghost)}}
 h.departing=h.departing.filter(f=>f.time<4.25)
 for(let n=0;n<care.residents.length;n++){
  const p=care.residents[n];let o=h.pets.get(p.id)
  if(!o){o=newPet(p.color);Object.assign(o.userData,{petId:p.id,seed:[...p.id].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261),remain:2+n*1.5,behavior:'sleep',goal:null,birthAt:time});o.scale.setScalar(p.age<4?.43:1);const start=spot(h,care,o,p.age===0?{x:.43,z:.12}:null);if(!start)continue;o.position.set(start.x,.13,start.z);h.pets.set(p.id,o);h.root.add(o)}
  const u=o.userData,r=()=>rand(o),scale=p.age<4?.43+.14*p.age:1
  const visual=scale*(p.age<.055?Math.min(1,.32+(time-u.birthAt)*.9):1),oldScale=o.scale.x;if(visual<=oldScale||[...h.pets.values()].every(q=>q===o||dist(o.position,q.position)>.106*(visual+q.scale.x)/2))o.scale.setScalar(visual)
  const pair=care.pairing,bonding=pair?.phase==='courtship'&&[pair.father,pair.mother].includes(p.id),nesting=pair?.phase==='nesting'&&p.id===pair.mother
  if(u.feedRequested&&!u.tube){u.feedRequested=false;u.behavior='eat';u.goal=spot(h,care,o,{x:care.layout.food,z:.12});u.remain=5}
  if(u.touchUntil&&u.touchUntil>time&&!u.tube){u.behavior='curious';u.remain=1.5;o.rotation.y+=dt*1.7;u.goal=null}
  else if(u.tube){u.tubeT=Math.min(1,u.tubeT+dt*.085);o.position.copy(h.path.getPointAt(u.reverse?1-u.tubeT:u.tubeT));const d=h.path.getTangentAt(u.reverse?1-u.tubeT:u.tubeT);o.rotation.y=Math.atan2(d.x,d.z)+(u.reverse?Math.PI:0);if(u.tubeT===1){u.tube=false;h.tubeOwner=null;u.behavior='rest';u.remain=3;o.position.y=.13}}
  else{
   const mate=bonding?h.pets.get(pair.father===p.id?pair.mother:pair.father):null
   if(bonding&&mate){u.behavior='courtship';if(dist(o.position,mate.position)<.21){u.goal=null;o.rotation.y=Math.atan2(mate.position.x-o.position.x,mate.position.z-o.position.z)}else if(!u.goal)u.goal=spot(h,care,o,mate.position)}
   else if(nesting){u.behavior='nesting';if(!u.goal&&dist(o.position,{x:.43,z:.13})>.18)u.goal=spot(h,care,o,{x:.43,z:.13})}
   else {u.remain-=dt;if(u.remain<=0){u.goal=null;const chance=r();u.behavior=chance<.67?'sleep':chance<.75?'eat':chance<.81?'drink':chance<.88?'play':chance<.94?'wheel':'tube';u.remain=u.behavior==='sleep'?8+r()*20:3+r()*6
    if(u.behavior==='tube'&&!h.tubeOwner){const free=[{x:-.50,z:.24},{x:.50,z:.24}].every(g=>[...h.pets.values()].every(q=>q===o||dist(g,q.position)>.145));if(free){u.goal={x:r()<.5?-.50:.50,z:.24};u.reverse=u.goal.x>0;h.tubeOwner=p.id}else u.behavior='rest'}
    else if(u.behavior==='eat')u.goal=spot(h,care,o,{x:care.layout.food,z:.12});else if(u.behavior==='drink')u.goal=spot(h,care,o,{x:care.layout.water,z:.12});else if(u.behavior==='play'){const peers=[...h.pets.values()].filter(q=>q!==o&&!q.userData.tube);const mate=peers[Math.floor(r()*peers.length)];u.goal=spot(h,care,o,mate?.position)}else if(u.behavior==='wheel')u.goal=spot(h,care,o,{x:-.42,z:-.06});else if(u.behavior!=='sleep')u.goal=spot(h,care,o)
   }}
   if(u.goal){const dx=u.goal.x-o.position.x,dz=u.goal.z-o.position.z,d=Math.hypot(dx,dz)
    if(d<.007){u.goal=null;if(u.behavior==='tube'&&h.tubeOwner===p.id){const gate=h.path.getPointAt(u.reverse?1:0);if(dist(o.position,gate)<.14){u.tube=true;u.tubeT=0}else h.tubeOwner=null}}
    else {const v=Math.min(d,dt*.065),next={x:o.position.x+dx/d*v,z:o.position.z+dz/d*v};if(floorSafe(h,care,o,next)){o.position.set(next.x,.13,next.z);o.rotation.y=Math.atan2(dx,dz)}else{u.goal=null;if(h.tubeOwner===p.id)h.tubeOwner=null}}
   }
  }
  const sleepy=u.behavior==='sleep';o.getObjectByName('sleep-bubble').visible=sleepy;o.getObjectByName('sleep-bubble').scale.setScalar(.007+.005*(1+Math.sin(time*2.1)));o.traverse(m=>{if(m.name==='eye')m.scale.y=sleepy?.0015:.007})
 }
 const pair=care.pairing,a=pair&&h.pets.get(pair.father),b=pair&&h.pets.get(pair.mother);h.ready=!!(a&&b&&a.userData.behavior==='courtship'&&b.userData.behavior==='courtship'&&dist(a.position,b.position)<.22);h.nestReady=!!(b&&b.userData.behavior==='nesting'&&dist(b.position,{x:.43,z:.13})<.20)
 h.food.position.x=care.layout.food;h.water.position.x=care.layout.water;h.toy.position.x=care.layout.toy
 if([...h.pets.values()].some(o=>o.userData.behavior==='wheel'&&dist(o.position,{x:-.42,z:-.06})<.19))h.wheel.rotation.z+=dt*2.1
 if(typeof document!=='undefined'){if(h.ready){if(!h.heart){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.font='50px sans-serif';x.fillStyle='#b58b75';x.textAlign='center';x.fillText('♥',32,49);h.heart=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));h.heart.scale.set(.10,.10,.10);h.heart.raycast=()=>{};h.root.add(h.heart)}h.heart.visible=true;h.heart.position.set((a.position.x+b.position.x)/2,.31,(a.position.z+b.position.z)/2)}else if(h.heart)h.heart.visible=false}
}
