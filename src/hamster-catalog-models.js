import {waterOutlet,NOZZLE_Y} from './hamster-supply.js'
import {mixedFeedModel} from './hamster-snacks.js'
import {beddingGrainGeometry} from './hamster-bedding-shapes.js'
import {snackModel} from './hamster-snacks.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {makeAcrylicDropDoor,premiumAcrylicEnclosure,ensureAcrylicStyle} from './hamster-acrylic-enclosure.js'
import * as T from 'three'
import {thematicShelter,themeWheel,THEME_PALETTES,themeBackScenery,themeDeck} from './hamster-theme-models.js'
import {themeLayout,supplyPosition,waterLayoutOutlet} from './hamster-care.js'
import {CATALOG,customLayout,hasTerrace,hasTube,hasFeature,styleIndex,moduleYaw} from './hamster-catalog.js'
import {carnivalWheel} from './hamster-park-model.js'
import {HABITAT_STATIONS} from './hamster-motion.js'
import {habitatHeight} from './hamster-habitat-terrain.js'
const colors=['#eee3cb','#a7b7a2','#c4a781'],wood='#c8a57f',gold='#b49870',cream='#eddbbc'
const mat=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.81,...o})
const G=(parent,name)=>{const g=new T.Group();g.name=name;parent?.add(g);return g}
function M(g,geo,m,x=0,y=0,z=0,n=''){let o=new T.Mesh(geo,m);o.position.set(x,y,z);o.name=n;g.add(o);return o}
const box=(g,m,x,y,z,w,h,d,n)=>M(g,new T.BoxGeometry(w,h,d),m,x,y,z,n)
const cy=(g,m,x,y,z,r,h,r2=r,n)=>M(g,new T.CylinderGeometry(r,r2,h,40),m,x,y,z,n)
const tor=(g,m,x,y,z,r,t)=>{let m1=M(g,new T.TorusGeometry(r,t,8,44),m,x,y,z);m1.rotation.x=-Math.PI/2;return m1}
const extr=(g,shape,m,x,y,z,d)=>M(g,new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelThickness:.0007,bevelSize:.0007,bevelSegments:2,curveSegments:16}),m,x,y,z)
const rnd=(n=37)=>()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
const destroy=g=>{for(const o of [...g.children]){o.traverse(m=>{m.geometry?.dispose();if(m.material&&!m.userData.shared)for(const a of Array.isArray(m.material)?m.material:[m.material])a.dispose()});g.remove(o)}}
function arch(w,h,dw,dh){let s=new T.Shape(),r=dw/2,k=dh-r;s.moveTo(-w/2,0);s.lineTo(-r,0);s.lineTo(-r,k);s.absarc(0,k,r,Math.PI,0,true);s.lineTo(r,0);s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(-w/2,h);s.closePath();return s}
export function shelterModel(style=0){
 if(style===1){
  const g=G(null,'catalog-house'),m=mat('#efdfc5'),sage=mat('#96a780'),grain=mat('#b89b76'),w=.126,d=.077,h=.066
  // Same open arch as other shelters; real floor, side and rear walls.
  box(g,grain,0,.0015,0,w,.003,d);extr(g,arch(w,h,.062,.055),m,0,.003,d/2-.004,.003)
  for(const x of [-.061,.061])M(g,new RoundedBoxGeometry(.005,h,d,3,.0015),m,x,h/2,0)
  M(g,new RoundedBoxGeometry(w,h,.005,3,.001),m,0,h/2,-d/2+.002)
  // True sculpted rounded canopy, not a solid obstructor in the doorway.
  const profile=[[0,.042],[.023,.041],[.046,.027],[.064,.009],[.066,.001],[.060,-.005],[.038,-.007],[0,-.007]].map(a=>new T.Vector2(...a))
  const roof=M(g,new T.LatheGeometry(profile,56),sage,0,h,0,'mushroom dome roof');roof.scale.z=.64
  for(const [x,z,k] of [[-.038,.012,.009],[.022,.018,.007],[.034,-.012,.008],[-.02,-.02,.005]]){const dot=M(g,new T.SphereGeometry(1,16,10),m,x,h+.022,z);dot.scale.set(k,.002,k*.8)}
  const sill=M(g,new RoundedBoxGeometry(.066,.004,.012,3,.0018),grain,0,.002,d/2-.003)
  return g
 }
 const g=G(null,'catalog-house'),m=mat(cream),accent=mat(['#cba881','#9db3a0','#a2ad87'][style]),grain=mat(wood),w=.132,d=.080,h=.070
 box(g,grain,0,.0015,0,w,.003,d);extr(g,arch(w,h,.064,.058),m,0,.003,d/2-.004,.003)
 for(const x of [-w/2+.002,w/2-.002])box(g,m,x,h/2,0,.004,h,d)
 box(g,m,0,h/2,-d/2+.002,w,h,.004)
 // Open central entrance, side alcoves with space to turn; no painted door.
 for(const x of [-.044,.044]){box(g,grain,x,.018,-.021,.003,.036,.030);let window=M(g,new T.CircleGeometry(.009,28),mat('#9d8064'),x,.05,d/2+.001);let rim=M(g,new T.TorusGeometry(.009,.0014,8,30),mat('#f6e8cc'),x,.05,d/2+.002)}
 if(style===0){let s=new T.Shape();s.moveTo(-w*.51,0);s.quadraticCurveTo(0,.048,w*.51,0);s.lineTo(w*.51,-.005);s.quadraticCurveTo(0,.037,-w*.51,-.005);s.closePath();extr(g,s,accent,0,h,-d*.55,d*1.1)}
 else{M(g,new RoundedBoxGeometry(w+.004,.012,d+.002,3,.003),accent,0,h+.006,0);for(let k=-2;k<=2;k++)box(g,m,k*.024,h+.019,d/2,.014,.014,.007)
 if(style===2){for(const x of [-.047,.047]){cy(g,m,x,.09,-.018,.017,.058);cy(g,accent,x,.141,-.018,0,.044,.022);cy(g,mat(gold),x,.165,-.018,.002,.009);for(let k=0;k<8;k++)box(g,mat('#f4e4c8'),x+.015*Math.cos(k*Math.PI/4),.112,-.018+.015*Math.sin(k*Math.PI/4),.006,.006,.006)}}}
 // Flush threshold, narrow wooden inlay and real recessed side niches.
 for(let i=-3;i<=3;i++)box(g,grain,i*.008,.003,d/2-.005,.006,.002,.009)
 return g
}
export const FOOD_PIECE_COUNT=48
export function bowlModel(g,x,z,style=0){const m=mat(colors[style]),p=[[0,0],[.024,0],[.030,.002],[.034,.006],[.034,.016],[.0328,.017],[.0305,.015],[.025,.004],[0,.004]].map(a=>new T.Vector2(...a));M(g,new T.LatheGeometry(p,64),m,x,.035,z,'solid ceramic bowl and interior');tor(g,mat(gold),x,.052,z,.032,.0008)
 const r=rnd(213);for(let i=0;i<FOOD_PIECE_COUNT;i++){const a=i*2.39996,rr=.025*Math.sqrt((i%24+.5)/24),o=mixedFeedModel(i);o.position.set(x+Math.cos(a)*rr,.041+Math.floor(i/24)*.004+r()*.0015,z+Math.sin(a)*rr);o.rotation.set(.1*r(),a,.3*r());o.name='care-pellet-'+i;g.add(o)}
}
export function bottleModel(g,x,z,style=0,orient){const t=waterOutlet(x,z,orient);g.userData.outlet=t;const m=mat(colors[style]),glass=mat('#e4eff0',{transparent:true,opacity:.20,depthWrite:false,roughness:.19,side:T.DoubleSide});
 M(g,new RoundedBoxGeometry(.042,.008,.044,3,.003),m,x,.039,z);M(g,new RoundedBoxGeometry(.006,.114,.009,2,.0015),m,x-t.dx*.019,.095,z-t.dz*.019);
 // Hollow shell with closed bottom and actual open neck under the removable cap.
 const profile=[[0,0],[.017,0],[.019,.003],[.019,.090],[.017,.094],[.014,.094],[.014,.089],[.016,.087],[.016,.005],[0,.005]].map(a=>new T.Vector2(...a));M(g,new T.LatheGeometry(profile,48),glass,x,.060,z,'clear bottle with open neck and solid bottom')
 const water=cy(g,mat('#75afc3',{transparent:true,opacity:.79,roughness:.18,depthWrite:false}),x,.1055,z,.0157,.081,.0157,'care-water-fill');water.userData.fillHeight=.081;water.userData.fillBase=.065;cy(g,mat('#7eb9ca',{transparent:true,opacity:.86,roughness:.18,depthWrite:false}),x,.146,z,.0157,.001,.0157,'care-water-meniscus')
 cy(g,m,x,.060,z,.020,.010);tor(g,glass,x,.154,z,.016,.0012);cy(g,m,x,.161,z,.020,.011,.021,'care-water-cap');
 const a=new T.Vector3(x,.060,z),b=new T.Vector3(t.x,NOZZLE_Y,t.z),d=b.clone().sub(a),n=cy(g,mat('#9d9fa0',{metalness:.6}),...a.clone().lerp(b,.5).toArray(),.0027,d.length());n.name='care-water-nozzle';n.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());M(g,new T.SphereGeometry(.00165,12,8),mat('#b7c0c0',{metalness:.65}),t.x,t.y,t.z,'care-water-ball-valve')
}
const beddingColors=[['#e8dccb','#fbf3e5','#d8c8b5'],['#d6b589','#e9d2ac','#be9f78'],['#cfc2a8','#eae2c9','#baae92']]
// Small fibres under the instanced folded pieces. The same surface is
// compressed under a resting resident, so the details do not float above it.
const beddingTiles=[]
function beddingTile(style){
 if(typeof document==='undefined')return null
 if(beddingTiles[style])return beddingTiles[style]
 const tile=document.createElement('canvas'),N=512
 tile.width=tile.height=N
 const c=tile.getContext('2d'),r=rnd(848+style)
 if(!c)return null
 c.fillStyle=style===2?'#ad9980':'#ceae8e';c.fillRect(0,0,N,N)
 for(let i=0;i<5400;i++){
  const x=r()*N,y=r()*N,a=r()*Math.PI*2,w=5+r()*7,h=2.2+r()*5
  const f=177+Math.floor(r()*75),d=style===2?20:11
  for(const xx of [x,...(x<18?[x+N]:x>N-18?[x-N]:[])]){
   for(const yy of [y,...(y<18?[y+N]:y>N-18?[y-N]:[])]){
    c.setTransform(Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),xx,yy)
    c.fillStyle='rgba(95,54,24,.25)';c.fillRect(-w+1,-h+1,w*2,h*2)
    c.beginPath();c.moveTo(-w,-h*.46);c.lineTo(-w*.16,-h);c.lineTo(w,-h*.81)
    c.lineTo(w*.83,.71*h);c.lineTo(-w*.68,h);c.lineTo(-w*.99,.28*h);c.closePath()
    c.fillStyle='rgb('+f+','+(f-d)+','+(f-d*2)+')';c.fill()
    c.fillStyle='rgba(255,249,230,.29)';c.fillRect(-.8*w,-.48*h,1.22*w,1.22)
   }
  }
 }
 const tex=new T.CanvasTexture(tile)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(6.2,3.65);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return beddingTiles[style]=tex
}

function beddingMesh(style,terrace,theme){const colors=THEME_PALETTES[theme]?.bed||beddingColors[style];const g=G(null,'catalog-bedding'),base=mat(colors[0],{map:beddingTile(style)});box(g,base,0,.0215,0,.526,.012,.31,'solid bedding foundation');const geo=new T.PlaneGeometry(.526,.31,96,56);geo.rotateX(-Math.PI/2);const surface=M(g,geo,base,0,.0355,0,'deformable bedding surface'),pos=geo.getAttribute('position'),rest=new Float32Array(pos.array)
 const r=rnd(752),grain=beddingGrainGeometry(style),inst=new T.InstancedMesh(grain,mat('#ffffff',{side:T.DoubleSide,roughness:.93}),[3600,3100,2900][style]),points=[],dummy=new T.Object3D()
 for(let i=0;i<inst.count;i++){let x,z;do{x=(r()-.5)*.516;z=(r()-.5)*.30}while(terrace&&habitatHeight(x,z)>.0365);const y=.03565+r()*.00113;dummy.position.set(x,y,z);dummy.rotation.set((r()-.5)*.60,r()*6.28,(r()-.5)*.68);dummy.scale.set(.34+r()*.36,.53+r()*.25,.31+r()*.42);dummy.updateMatrix();const matrix=dummy.matrix.clone();points.push({x,y,z,matrix});inst.setMatrixAt(i,matrix);inst.setColorAt(i,new T.Color(colors[i%3]))}
 inst.instanceMatrix.setUsage(T.DynamicDrawUsage);inst.name='catalog loose bedding particles';g.add(inst);g.userData.bedding=true;return {g,inst,points,surface,rest,prior:[],priorVertices:[]}}
function localTunnel(){const g=G(null,'catalog-facility');const glass=mat('#c2b5d0',{transparent:true,opacity:.42,side:T.DoubleSide,depthWrite:false,roughness:.32}),rim=mat('#e4cfac');const w=M(g,new T.CylinderGeometry(.035,.035,.094,48,1,true),glass,0,.031,0);w.rotation.z=Math.PI/2;for(const x of [-.047,-.016,.016,.047]){const a=M(g,new T.TorusGeometry(.035,.0017,12,48),rim,x,.031,0);a.rotation.y=Math.PI/2}return g}
function sandModel(style){const g=G(null,'catalog-sand'),m=mat(['#b49b7a','#e2d2ad','#c9b18b'][style]);const p=[[0,0],[.041,0],[.042,.002],[.040,.002],[.037,.001],[0,.001]].map(a=>new T.Vector2(...a));M(g,new T.LatheGeometry(p,48),mat('#b1b99f'));cy(g,m,0,.002,0,.038,.001);const r=rnd(127),inst=new T.InstancedMesh(new T.IcosahedronGeometry(.00085,0),mat(['#a88c6b','#ebddbc','#c9aa88'][style]),550),d=new T.Object3D();for(let i=0;i<inst.count;i++){const t=r()*6.28,b=Math.sqrt(r())*.037;d.position.set(Math.cos(t)*b,.003+ r()*.0007,Math.sin(t)*b);d.scale.set(1.15,.6,.8);d.updateMatrix();inst.setMatrixAt(i,d.matrix)}g.add(inst);return g}
function tintWheel(w,style){w.traverse(o=>{if(o.isMesh&&!o.material.transparent){const c=o.material.color;if(c&&c.b>c.r*1.05){o.material=o.material.clone();o.material.color.set(['#e5d4b7','#a4b4a2','#caa37a'][style])}}})}
export function buildCatalogSample(id,style=0){let g=G(null,'catalog sample');if(id==='cage'){g.add(premiumAcrylicEnclosure(style));makeAcrylicDropDoor(g);const bed=beddingMesh(0,false).g;g.add(bed);bowlModel(g,-.16,.065,0);bottleModel(g,.17,-.09,0)}if(id==='house')g.add(shelterModel(style));if(id==='wheel'){const w=carnivalWheel(g);w.position.set(.159,-.035,.101);tintWheel(w,style)}if(id==='sand')g.add(sandModel(style));if(id==='food'){bowlModel(g,0,0,style);g.position.y=-.035}if(id==='water'){bottleModel(g,0,0,style);g.position.y=-.035}if(id==='bedding'){const b=beddingMesh(style,false).g;b.scale.setScalar(.22);b.position.y=-.035*.22;g.add(b)}
 if(id==='facility'){if(style===1){g.add(localTunnel())}else{for(let i=0;i<9;i++)box(g,mat(style===2?'#b2c7be':wood),0,i*.003,i*.011,.09,.006,.011);box(g,mat(cream),0,.013,.075,.09,.026,.045)}}
 return g}
export function buildThemeSample(id){
 const l=themeLayout(id),g=G(null,'theme miniature '+id);if(!l)return buildCatalogSample('cage',0);
 g.add(premiumAcrylicEnclosure(l.cageStyle||0));makeAcrylicDropDoor(g);g.add(beddingMesh(l.catalog.bedding,!!l.catalog.items.facility,id).g);g.add(themeBackScenery(id));
 bowlModel(g,l.food,l.z.food,l.catalog.food);bottleModel(g,l.water,l.z.water,l.catalog.water);
 const h=l.catalog.items.house,m=thematicShelter(id,()=>shelterModel(h.style));m.position.set(h.x,.035,h.z);g.add(m);
 const w=l.catalog.items.wheel,v=carnivalWheel(g);v.position.set(w.x+.159,0,w.z+.101);tintWheel(v,w.style);themeWheel(v,id);
 const sand=l.catalog.items.sand;if(sand){const m=sandModel(sand.style);m.position.set(sand.x,.034,sand.z);g.add(m)}
 // Same supported walkable terrace slope as the live model; thumbnail only.
 if(l.catalog.items.facility){const geo=new T.PlaneGeometry(.244,.132,30,18);geo.rotateX(-Math.PI/2);geo.translate(0,0,.066);const a=geo.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,habitatHeight(a.getX(i),a.getZ(i)));geo.computeVertexNormals();M(g,geo,mat('#d6ba91'),0,0,0,'supported terrace base');g.add(themeDeck(id,habitatHeight))}
 return g
}
const refs=new WeakMap()
const legacyNames=['bedding surface','three subtle bedding color zones','wood-shavings','Dream Carnival Village — approved B','complete-hollow-tunnel','pastel wheel with carved hub, solid tread and marquee lights']
export function ensureDropDoor(root){return makeAcrylicDropDoor(root)}
export function setDropDoor(root,f){const door=root.userData.detailedWorld?.door||ensureDropDoor(root);door.rotation.x=Math.max(0,Math.min(1,f))*Math.PI*.5;return door}
export function syncCatalogVisuals(root,layout,preview=false){
 ensureAcrylicStyle(root,styleIndex(layout.cageStyle));ensureDropDoor(root);const custom=customLayout(layout),key=JSON.stringify([layout.cageStyle||0,layout.catalog||null,layout.theme||'custom',layout.water,layout.z?.water]);let r=refs.get(root)
 if(!r){r={key:null,mode:null,group:G(root,'custom habitat catalogue'),foodStyle:-1,waterStyle:-1,beddingKey:'',itemsKey:'',bedding:null};refs.set(root,r)}
 if(r.key===key&&r.mode===custom)return r;
 if(r.mode!==custom){r.mode=custom;root.userData.catalogGraphChanged=true;for(const n of legacyNames){const a=root.getObjectByName(n);if(a)a.visible=!custom}r.group.visible=custom}
 const waterDirection=waterLayoutOutlet(layout),directionKey=JSON.stringify([layout.water,layout.z?.water,waterDirection?.dx,waterDirection?.dz]);
 const palette=layout.catalog||{bedding:1,food:0,water:0,items:{}};const terrain=hasTerrace(layout)
 for(const n of ['two-level gently sloped oak terrace','subtle terrace plank seams']){const a=root.getObjectByName(n);if(a)a.visible=terrain}
 const tube=root.getObjectByName('complete-hollow-tunnel');if(tube)tube.visible=hasTube(layout)
 const legacyWheel=root.getObjectByName('pastel wheel with carved hub, solid tread and marquee lights');if(legacyWheel)legacyWheel.visible=!custom
 // Legacy care supplies keep exact saved positions. Replace just meshes; the
 // old care-food/care-water nodes remain the same object identity.
 for(const id of ['food','water'])if(r[id+'Style']!==palette[id]||r.key===null||id==='water'&&r.waterPosition!==directionKey){const g=root.getObjectByName('care-'+id);if(g){const station=id==='food'?HABITAT_STATIONS.food:HABITAT_STATIONS.bottle;destroy(g);if(id==='water'){const p=supplyPosition(layout,id);bottleModel(g,station.x,station.z,palette[id],waterDirection?{x:waterDirection.dx,z:waterDirection.dz}:{x:-p.x,z:-p.z});r.waterPosition=directionKey}else bowlModel(g,station.x,station.z,palette[id]);r[id+'Style']=palette[id];root.userData.catalogGraphChanged=true}}
 if(custom){
  const bk=palette.bedding+':'+terrain+':'+(layout.theme||'custom');if(bk!==r.beddingKey){if(r.bedding){r.group.remove(r.bedding.g);destroy(r.bedding.g)}r.bedding=beddingMesh(palette.bedding,terrain,layout.theme);r.group.add(r.bedding.g);r.beddingKey=bk;root.userData.catalogGraphChanged=true}
  const ik=JSON.stringify([palette.items,layout.theme||'custom']);if(ik!==r.itemsKey){for(const g of [...r.group.children])if(g!==r.bedding.g){r.group.remove(g);/* shared park materials stay alive */}
   if(layout.theme)r.group.add(themeBackScenery(layout.theme));
   for(const [id,p] of Object.entries(palette.items)){if(id==='house'){const m=thematicShelter(layout.theme,()=>shelterModel(p.style));m.position.set(p.x,.035,p.z);m.rotation.y=moduleYaw(p);r.group.add(m)}
    if(id==='wheel'){const w=G(r.group,'catalog-wheel'),v=carnivalWheel(w);w.position.set(p.x,0,p.z);w.rotation.y=moduleYaw(p);v.position.set(.159,0,.101);const rotor=v.getObjectByName('lavender-wheel');if(rotor)rotor.name='catalog-wheel-rotor';tintWheel(v,p.style);themeWheel(v,layout.theme)}
    if(id==='sand'){const m=sandModel(p.style);m.position.set(p.x,.034,p.z);m.rotation.y=moduleYaw(p);r.group.add(m)}
    // The ramp and lookout use the exact original walkable sloped surface,
    // with flush plank detail rather than inaccessible decorative props.
    if(id==='facility'&&p.style===1){const m=localTunnel();m.position.set(p.x,.035,p.z);m.rotation.y=moduleYaw(p);r.group.add(m)}
    if(id==='facility'&&p.style!==1){const m=G(r.group,'catalog-facility');if(layout.theme)m.add(themeDeck(layout.theme,habitatHeight));else for(let k=-3;k<=3;k++){const x=k*.022,z=.087;box(m,mat(p.style===2?'#a6b9b2':'#cfb088'),x,habitatHeight(x,z)+.0008,z,.019,.001,.026)}}
   }r.itemsKey=ik;root.userData.catalogGraphChanged=true}
 }
 r.key=key;return r
}
export function deformBedding(root,agents){
 const b=refs.get(root)?.bedding;if(!b)return
 const pos=b.surface.geometry.attributes.position,active=agents.filter(a=>a.dig>.005).map(a=>({x:a.x,z:a.z,d:a.dig}))
 const beds=[]
 for(const pet of root.children){
  const stamp=pet.userData.sleepStamp
  if(!stamp||!pet.visible||pet.position.y<.031||pet.position.y>.039)continue
  const {x,y,z}=pet.position,c=Math.cos(pet.rotation.y),s=Math.sin(pet.rotation.y)
  beds.push({...stamp,x,y,z,c,s})
 }
 const key=beds.map(a=>[a.x,a.y,a.z,a.rx,a.rz,a.c,a.s,a.k].map(n=>Math.round(n*10000)).join('/')).join('|')
 if(key===b.lastBeds&&!active.length)return
 b.lastBeds=active.length?null:key
 if(!beds.length&&!active.length&&!b.prior.length&&!b.priorVertices.length)return
 const m=new T.Matrix4();for(const i of b.prior)b.inst.setMatrixAt(i,b.points[i].matrix);b.prior=[];for(const i of b.priorVertices)pos.setY(i,b.rest[i*3+1]);b.priorVertices=[]
 function pressure(x,z,margin){
  let q=0
  for(const a of beds){
   const u=x-a.x,v=z-a.z
   if(Math.abs(u)>.044||Math.abs(v)>.044)continue
   const d=Math.hypot((a.c*u-a.s*v)/(a.rx+margin),(a.s*u+a.c*v)/(a.rz+margin))
   const k=Math.max(0,Math.min(1,(1.26-d)/.29))
   q=Math.max(q,a.k*k*k*(3-2*k))
  }
  return q
 }
 for(let i=0;i<b.points.length;i++){
  const p=b.points[i],k=pressure(p.x,p.z,.0035)
  if(k>0){
   // Flatten folded shavings, including the tilt of their long axis.
   m.copy(p.matrix);for(const n of [1,5,9])m.elements[n]*=1-.98*k
   for(const n of [0,2,4,6,8,10])m.elements[n]*=1-.45*k;m.elements[13]+=(.03496-p.y)*k;b.inst.setMatrixAt(i,m);b.prior.push(i);continue
  }
  for(const a of active){let dx=p.x-a.x,dz=p.z-a.z,r=Math.hypot(dx,dz);if(r>.038)continue;const q=(1-r/.038)*a.d;m.copy(p.matrix);m.elements[12]+=dx*q*.85;m.elements[14]+=dz*q*.85;m.elements[13]+=.006*Math.sin(r/.038*Math.PI)*q-.009*q;b.inst.setMatrixAt(i,m);b.prior.push(i);break}
 }
 for(let i=0;i<pos.count;i++){
  const x=b.rest[i*3],z=b.rest[i*3+2],k=pressure(x,z,.003)
  let h=-.00057*k
  if(k===0)for(const a of active){const r=Math.hypot(x-a.x,z-a.z);if(r<.030){h=-.006*(1-r/.030)**2*a.d;break}}
  if(h!==0){pos.setY(i,b.rest[i*3+1]+h);b.priorVertices.push(i)}
 }
 b.inst.instanceMatrix.needsUpdate=true;pos.needsUpdate=true;b.surface.geometry.computeVertexNormals()
}
