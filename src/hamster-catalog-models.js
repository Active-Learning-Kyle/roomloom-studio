import * as T from 'three'
import {CATALOG,customLayout,hasTerrace,hasTube,hasFeature} from './hamster-catalog.js'
import {carnivalWheel} from './hamster-park-model.js'
import {HABITAT_STATIONS} from './hamster-motion.js'
import {habitatHeight} from './hamster-habitat-terrain.js'
const colors=['#eee3cb','#a7b7a2','#d3a3aa'],wood='#c8a57f',gold='#b49870',cream='#eddbbc'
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
 const g=G(null,'catalog-house'),m=mat(cream),accent=mat(['#b7a7ca','#9db3a0','#cc9a9e'][style]),grain=mat(wood),w=.132,d=.080,h=.070
 box(g,grain,0,.0015,0,w,.003,d);extr(g,arch(w,h,.064,.058),m,0,.003,d/2-.004,.003)
 for(const x of [-w/2+.002,w/2-.002])box(g,m,x,h/2,0,.004,h,d)
 box(g,m,0,h/2,-d/2+.002,w,h,.004)
 // Open central entrance, side alcoves with space to turn; no painted door.
 for(const x of [-.044,.044]){box(g,grain,x,.018,-.021,.003,.036,.030);let window=M(g,new T.CircleGeometry(.009,28),mat('#9d8064'),x,.05,d/2+.001);let rim=M(g,new T.TorusGeometry(.009,.0014,8,30),mat('#f6e8cc'),x,.05,d/2+.002)}
 if(style===0){let s=new T.Shape();s.moveTo(-w*.51,0);s.quadraticCurveTo(0,.048,w*.51,0);s.lineTo(w*.51,-.005);s.quadraticCurveTo(0,.037,-w*.51,-.005);s.closePath();extr(g,s,accent,0,h,-d*.55,d*1.1)}
 else{box(g,accent,0,h+.006,0,w+.004,.012,d+.002);for(let k=-2;k<=2;k++)box(g,m,k*.024,h+.019,d/2,.014,.014,.007)
 if(style===2){for(const x of [-.047,.047]){cy(g,m,x,.09,-.018,.017,.058);cy(g,accent,x,.141,-.018,0,.044,.022);cy(g,mat(gold),x,.165,-.018,.002,.009);for(let k=0;k<8;k++)box(g,mat('#f4e4c8'),x+.015*Math.cos(k*Math.PI/4),.112,-.018+.015*Math.sin(k*Math.PI/4),.006,.006,.006)}}}
 // Flush threshold, narrow wooden inlay and real recessed side niches.
 for(let i=-3;i<=3;i++)box(g,grain,i*.008,.003,d/2-.005,.006,.002,.009)
 return g
}
export function bowlModel(g,x,z,style=0){const m=mat(colors[style]),p=[[0,0],[.025,0],[.034,.005],[.034,.017],[.031,.017],[.026,.004],[0,.004]].map(a=>new T.Vector2(...a));M(g,new T.LatheGeometry(p,64),m,x,.035,z,'solid ceramic bowl and interior');tor(g,mat(gold),x,.052,z,.032,.001)
 const r=rnd(213),palette=['#a17b4d','#d0ac76','#c4bca2','#8e9270','#6b5140'];for(let i=0;i<14;i++){const a=i*2.39996,rr=.025*Math.sqrt((i+.5)/14),o=M(g,i%5===0?new T.CapsuleGeometry(.0017,.007,4,8):new T.IcosahedronGeometry(.0036,1),mat(palette[i%5]),x+Math.cos(a)*rr,.044+r()*.005,z+Math.sin(a)*rr,'care-pellet-'+i);o.rotation.set(0,a,i%5===0?Math.PI/2:.4);if(i%5!==0)o.scale.set(1,.55,i%3===0?1.65:1)}
}
export function bottleModel(g,x,z,style=0){const m=mat(colors[style]),glass=mat('#e4eff0',{transparent:true,opacity:.20,depthWrite:false,roughness:.24});box(g,m,x,.039,z,.042,.008,.044);box(g,m,x,.095,z-.017,.006,.114,.009);cy(g,glass,x,.108,z,.015,.094);cy(g,mat('#b1d3d6',{transparent:true,opacity:.78,roughness:.25}),x,.1055,z,.012,.081,.012,'care-water-fill').userData.fillHeight=.081
 cy(g,m,x,.060,z,.016,.010);cy(g,m,x,.155,z,.017,.007);cy(g,m,x,.165,z,.016,.011,.017,'care-water-cap');const a=new T.Vector3(x,.060,z),b=new T.Vector3(x+.01,.044,z+.031),d=b.clone().sub(a),n=cy(g,mat('#9d9fa0',{metalness:.6}),...a.clone().lerp(b,.5).toArray(),.0027,d.length());n.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())}
const beddingColors=[['#e8dccb','#fbf3e5','#d8c8b5'],['#d6b589','#e9d2ac','#be9f78'],['#cfc2a8','#eae2c9','#baae92']]
function beddingMesh(style,terrace){const g=G(null,'catalog-bedding'),base=mat(beddingColors[style][0]);box(g,base,0,.0215,0,.526,.012,.31,'solid bedding foundation');const geo=new T.PlaneGeometry(.526,.31,55,34);geo.rotateX(-Math.PI/2);const surface=M(g,geo,base,0,.035,0,'deformable bedding surface'),pos=geo.getAttribute('position'),rest=new Float32Array(pos.array)
 const r=rnd(752),grain=style===0?new T.DodecahedronGeometry(.0026,0):style===1?new T.BoxGeometry(.008,.0015,.004):new T.CapsuleGeometry(.0012,.005,2,5),inst=new T.InstancedMesh(grain,mat('#ffffff'),2600),points=[],dummy=new T.Object3D()
 for(let i=0;i<inst.count;i++){let x,z;do{x=(r()-.5)*.516;z=(r()-.5)*.30}while(terrace&&habitatHeight(x,z)>.0365);const y=.0355+r()*.0013;dummy.position.set(x,y,z);dummy.rotation.set(r()*.65,r()*6.28,r()*.75);dummy.scale.set(.5+r()*.75,.65+r()*.45,.6+r()*.75);dummy.updateMatrix();const matrix=dummy.matrix.clone();points.push({x,y,z,matrix});inst.setMatrixAt(i,matrix);inst.setColorAt(i,new T.Color(beddingColors[style][i%3]))}
 inst.instanceMatrix.setUsage(T.DynamicDrawUsage);inst.name='catalog loose bedding particles';g.add(inst);g.userData.bedding=true;return {g,inst,points,surface,rest,prior:[],priorVertices:[]}}
function localTunnel(){const g=G(null,'catalog-facility');const glass=mat('#c2b5d0',{transparent:true,opacity:.42,side:T.DoubleSide,depthWrite:false,roughness:.32}),rim=mat('#e4cfac');const w=M(g,new T.CylinderGeometry(.035,.035,.094,48,1,true),glass,0,.031,0);w.rotation.z=Math.PI/2;for(const x of [-.047,-.016,.016,.047]){const a=M(g,new T.TorusGeometry(.035,.0017,12,48),rim,x,.031,0);a.rotation.y=Math.PI/2}return g}
function sandModel(style){const g=G(null,'catalog-sand'),m=mat(['#b49b7a','#e2d2ad','#c9b18b'][style]);const p=[[0,0],[.041,0],[.042,.002],[.040,.002],[.037,.001],[0,.001]].map(a=>new T.Vector2(...a));M(g,new T.LatheGeometry(p,48),mat('#b1b99f'));cy(g,m,0,.002,0,.038,.001);const r=rnd(127),inst=new T.InstancedMesh(new T.IcosahedronGeometry(.00085,0),mat(['#a88c6b','#ebddbc','#c9aa88'][style]),550),d=new T.Object3D();for(let i=0;i<inst.count;i++){const t=r()*6.28,b=Math.sqrt(r())*.037;d.position.set(Math.cos(t)*b,.003+ r()*.0007,Math.sin(t)*b);d.scale.set(1.15,.6,.8);d.updateMatrix();inst.setMatrixAt(i,d.matrix)}g.add(inst);return g}
export function buildCatalogSample(id,style=0){let g=G(null,'catalog sample');if(id==='house')g.add(shelterModel(style));if(id==='wheel'){const w=carnivalWheel(g);w.position.set(.159,-.035,.101);if(style)w.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.material=o.material.clone();const c=o.material.color;if(c&&c.b>c.r*1.05)c.set(style===1?'#a4b4a2':'#c7a57d')}})}if(id==='sand')g.add(sandModel(style));if(id==='food'){bowlModel(g,0,0,style);g.position.y=-.035}if(id==='water'){bottleModel(g,0,0,style);g.position.y=-.035}if(id==='bedding'){const b=beddingMesh(style,false).g;b.scale.setScalar(.22);b.position.y=-.035*.22;g.add(b)}
 if(id==='facility'){if(style===1){g.add(localTunnel())}else{for(let i=0;i<9;i++)box(g,mat(style===2?'#b2c7be':wood),0,i*.003,i*.011,.09,.006,.011);box(g,mat(cream),0,.013,.075,.09,.026,.045)}}
 return g}
const refs=new WeakMap()
const legacyNames=['bedding surface','three subtle bedding color zones','wood-shavings','Dream Carnival Village — approved B','complete-hollow-tunnel','pastel wheel with carved hub, solid tread and marquee lights']
export function ensureDropDoor(root){
 let door=root.getObjectByName('habitat-drop-door');if(door)return door
 const frame=root.children.find(o=>o.name==='Carnival Village enclosure'),original=frame?.getObjectByName('transparent front');if(original)original.visible=false
 const g=G(root,'habitat-front-frame'),m=mat(cream),gl=mat('#f0e9db',{transparent:true,opacity:.055,depthWrite:false,side:T.DoubleSide}),brass=mat(gold),w=.194,h=.167,z=.165
 for(const x of [-.177,.177])box(g,gl,x,.164,z,.156,.274,.0015,'fixed side panes');box(g,gl,0,.252,z,.198,.103,.0015,'fixed upper pane')
 door=G(g,'habitat-drop-door');door.position.set(0,.036,z);box(door,gl,0,h/2,0,w,h,.0018)
 for(const x of [-w/2,w/2])box(door,brass,x,h/2,0,.004,h,.005)
 for(let y=0;y<=h+.0001;y+=h/12)box(door,m,0,y,.001,w,.0028,.004)
 box(door,brass,0,h-.010,.003,.029,.006,.006,'front latch')
 for(const x of [-.07,.07]){let c=cy(g,brass,x,.036,z,.004,.018);c.rotation.z=Math.PI/2}return door
}
export function setDropDoor(root,f){const door=ensureDropDoor(root);door.rotation.x=Math.max(0,Math.min(1,f))*Math.PI*.5;return door}
export function syncCatalogVisuals(root,layout,preview=false){
 ensureDropDoor(root);const custom=customLayout(layout),key=JSON.stringify(layout.catalog||null);let r=refs.get(root)
 if(!r){r={key:null,mode:null,group:G(root,'custom habitat catalogue'),foodStyle:-1,waterStyle:-1,beddingKey:'',itemsKey:'',bedding:null};refs.set(root,r)}
 if(r.key===key&&r.mode===custom)return r;
 if(r.mode!==custom){r.mode=custom;root.userData.catalogGraphChanged=true;for(const n of legacyNames){const a=root.getObjectByName(n);if(a)a.visible=!custom}r.group.visible=custom}
 const palette=layout.catalog||{bedding:1,food:0,water:0,items:{}};const terrain=hasTerrace(layout)
 for(const n of ['two-level gently sloped oak terrace','subtle terrace plank seams']){const a=root.getObjectByName(n);if(a)a.visible=terrain}
 const tube=root.getObjectByName('complete-hollow-tunnel');if(tube)tube.visible=hasTube(layout)
 const legacyWheel=root.getObjectByName('pastel wheel with carved hub, solid tread and marquee lights');if(legacyWheel)legacyWheel.visible=!custom
 // Legacy care supplies keep exact saved positions. Replace just meshes; the
 // old care-food/care-water nodes remain the same object identity.
 for(const id of ['food','water'])if(r[id+'Style']!==palette[id]||r.key===null){const g=root.getObjectByName('care-'+id);if(g){const station=id==='food'?HABITAT_STATIONS.food:HABITAT_STATIONS.bottle;destroy(g);(id==='food'?bowlModel:bottleModel)(g,station.x,station.z,palette[id]);r[id+'Style']=palette[id];root.userData.catalogGraphChanged=true}}
 if(custom){
  const bk=palette.bedding+':'+terrain;if(bk!==r.beddingKey){if(r.bedding){r.group.remove(r.bedding.g);destroy(r.bedding.g)}r.bedding=beddingMesh(palette.bedding,terrain);r.group.add(r.bedding.g);r.beddingKey=bk;root.userData.catalogGraphChanged=true}
  const ik=JSON.stringify(palette.items);if(ik!==r.itemsKey){for(const g of [...r.group.children])if(g!==r.bedding.g){r.group.remove(g);/* shared park materials stay alive */}
   for(const [id,p] of Object.entries(palette.items)){if(id==='house'){const m=shelterModel(p.style);m.position.set(p.x,.035,p.z);r.group.add(m)}
    if(id==='wheel'){const w=G(r.group,'catalog-wheel'),v=carnivalWheel(w);v.position.set(p.x+.159,0,p.z+.101);const rotor=v.getObjectByName('lavender-wheel');if(rotor)rotor.name='catalog-wheel-rotor';if(p.style)v.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.material=o.material.clone();if(o.material.color.b>o.material.color.r*1.05)o.material.color.set(p.style===1?'#a4b4a2':'#caa37a')}})}
    if(id==='sand'){const m=sandModel(p.style);m.position.set(p.x,.034,p.z);r.group.add(m)}
    // The ramp and lookout use the exact original walkable sloped surface,
    // with flush plank detail rather than inaccessible decorative props.
    if(id==='facility'&&p.style===1){const m=localTunnel();m.position.set(p.x,.035,p.z);r.group.add(m)}
    if(id==='facility'&&p.style!==1){const m=G(r.group,'catalog-facility');for(let k=-3;k<=3;k++){const x=k*.022,z=.087;box(m,mat(p.style===2?'#a6b9b2':'#cfb088'),x,habitatHeight(x,z)+.0008,z,.019,.001,.026)}}
   }r.itemsKey=ik;root.userData.catalogGraphChanged=true}
 }
 r.key=key;return r
}
export function deformBedding(root,agents){
 const b=refs.get(root)?.bedding;if(!b)return
 const pos=b.surface.geometry.attributes.position,active=agents.filter(a=>a.dig>.005).map(a=>({x:a.x,z:a.z,d:a.dig}));if(!active.length&&!b.prior.length&&!b.priorVertices.length)return
 const m=new T.Matrix4();for(const i of b.prior)b.inst.setMatrixAt(i,b.points[i].matrix);b.prior=[];for(const i of b.priorVertices)pos.setY(i,b.rest[i*3+1]);b.priorVertices=[]
 for(let i=0;i<b.points.length;i++){const p=b.points[i];for(const a of active){let dx=p.x-a.x,dz=p.z-a.z,r=Math.hypot(dx,dz);if(r>.038)continue;const q=(1-r/.038)*a.d;m.copy(p.matrix);m.elements[12]+=dx*q*.85;m.elements[14]+=dz*q*.85;m.elements[13]+=.006*Math.sin(r/.038*Math.PI)*q-.009*q;b.inst.setMatrixAt(i,m);b.prior.push(i);break}}
 for(let i=0;i<pos.count;i++)for(const a of active){const r=Math.hypot(b.rest[i*3]-a.x,b.rest[i*3+2]-a.z);if(r<.030){pos.setY(i,b.rest[i*3+1]-.010*(1-r/.030)**2*a.d);b.priorVertices.push(i);break}}
 b.inst.instanceMatrix.needsUpdate=true;pos.needsUpdate=true;b.surface.geometry.computeVertexNormals()
}
