// Original miniature theme geometry. All decorations remain inside the
// shelter's existing collision footprint or on its supported roof.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const M=(g,geo,color,x=0,y=0,z=0,opts={})=>{const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.8,...opts}));m.position.set(x,y,z);g.add(m);return m}
const box=(g,c,x,y,z,w,h,d,r=.001)=>M(g,new RoundedBoxGeometry(w,h,d,3,r),c,x,y,z)
const cyl=(g,c,x,y,z,r,h,r2=r)=>M(g,new T.CylinderGeometry(r,r2,h,24),c,x,y,z)
const sph=(g,c,x,y,z,rx,ry=rx,rz=rx)=>{const m=M(g,new T.SphereGeometry(1,14,10),c,x,y,z);m.scale.set(rx,ry,rz);return m}
const ring=(g,c,x,y,z,r,t)=>M(g,new T.TorusGeometry(r,t,7,24),c,x,y,z)
export const THEME_PALETTES={
 cream:{body:'#eddbbc',accent:'#a2ad87',roof:'#a4b18b',wheel:'#e1d0af',bed:['#e8dccb','#fbf3e5','#d8c8b5']},
 circus:{body:'#f4dfb6',accent:'#c57868',roof:'#ce816d',wheel:'#cb8974',bed:['#e8d7bc','#f8ecd2','#e6cfae']},
 forest:{body:'#b99a70',accent:'#83a16f',roof:'#688a58',wheel:'#9caa84',bed:['#bfbb94','#e0dbb3','#a9b48a']},
 snow:{body:'#cfa982',accent:'#a2574b',roof:'#f7f2e6',wheel:'#9eaeac',bed:['#f1ede6','#fcfaf5','#e2e4e1']},
 desert:{body:'#d5ae7c',accent:'#bb8e5e',roof:'#d9bc88',wheel:'#bfa17b',bed:['#d0ac76','#e9c997','#b99468']},
 rainforest:{body:'#c5a16d',accent:'#799c6a',roof:'#7f9c66',wheel:'#8ba88b',bed:['#b8b692','#ddd5b1','#8caa86']},
 lake:{body:'#e2d2aa',accent:'#79a3aa',roof:'#7f9eae',wheel:'#a2c3c6',bed:['#dfd8be','#f1e9d3','#c9c7b2']}
}
function leaf(g,c,x,y,z,a,s=.014){let o=sph(g,c,x,y,z,s,.003,s*.50);o.rotation.y=a;o.rotation.z=.20*Math.sin(a);return o}
function flower(g,x,y,z){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;leaf(g,'#fff4d7',x+Math.cos(a)*.004,y,z+Math.sin(a)*.004,a,.006)}sph(g,'#dcaa64',x,y+.002,z,.003)}
function roofGable(g,color,snow=false){const w=.137,h=.041,d=.087,shape=new T.Shape();shape.moveTo(-w/2,0);shape.lineTo(0,h);shape.lineTo(w/2,0);shape.lineTo(w/2,-.006);shape.lineTo(0,h-.007);shape.lineTo(-w/2,-.006);shape.closePath();const roof=M(g,new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelThickness:.001,bevelSize:.001,bevelSegments:2,curveSegments:3}),color,0,.073,-d/2);if(snow)for(const sign of [-1,1])for(let j=0;j<5;j++){const x=sign*(.011+j*.011);const y=.114-Math.abs(x)*.59;sph(g,'#f9f7ef',x,y+.001,(j%2-.5)*.012,.014,.004,.039)}return roof}
function archBody(g,p){const w=.128,d=.078,h=.071,r=.032,k=.022;box(g,p.body,0,.002,0,w,.004,d);const shape=new T.Shape();shape.moveTo(-w/2,0);shape.lineTo(-r,0);shape.lineTo(-r,k);shape.absarc(0,k,r,Math.PI,0,true);shape.lineTo(r,0);shape.lineTo(w/2,0);shape.lineTo(w/2,h);shape.lineTo(-w/2,h);shape.closePath();M(g,new T.ExtrudeGeometry(shape,{depth:.004,bevelEnabled:true,bevelSegments:2,bevelThickness:.0008,bevelSize:.0008,curveSegments:16}),p.body,0,.004,d/2-.004);
 for(const x of [-.061,.061])box(g,p.body,x,.037,0,.006,.070,d);box(g,p.body,0,.037,-d/2+.002,w,.070,.005)
 // Open arch accent follows the clearance surface, not a filled doorway.
 const q=new T.CatmullRomCurve3(Array.from({length:25},(_,i)=>{const a=Math.PI-i*Math.PI/24;return new T.Vector3(r*Math.cos(a),.026+r*Math.sin(a),d/2+.002)}));M(g,new T.TubeGeometry(q,26,.0028,8,false),p.accent);
 for(const x of [-.047,.047]){const win=M(g,new T.CircleGeometry(.007,24),'#8a7664',x,.050,d/2+.002);ring(g,p.accent,x,.050,d/2+.0025,.008,.0015)}
}
export function thematicShelter(id,fallback){if(id==='cream'||!THEME_PALETTES[id])return fallback();const p=THEME_PALETTES[id],g=new T.Group();g.name='catalog-house';g.userData.theme=id;archBody(g,p)
 if(id==='circus'){
  // Solid pavilion roof with individually striped curved panels.
  for(let j=0;j<12;j++){const q=M(g,new T.ConeGeometry(.073,.061,12,1,false,j*Math.PI/6,Math.PI/6),j%2?p.roof:'#f5dfb4',0,.105,0);q.scale.z=.64}
  for(let j=0;j<9;j++)box(g,j%2?p.accent:'#f5dfb4',(j-4)*.014,.075,.039,.011,.010,.006,.002);
  cyl(g,'#bb955c',0,.151,0,.0018,.024);box(g,'#d3ac63',.011,.160,0,.022,.009,.001);for(const x of [-.051,.051])for(let y=.015;y<.066;y+=.012)sph(g,'#f9cd77',x,y,.043,.0022)
 }
 if(id==='forest'){
  const canopy=sph(g,p.roof,0,.078,0,.071,.045,.043);
  for(let i=0;i<22;i++){const a=i*2.40,x=Math.sin(a)*.052,z=Math.cos(a)*.029,y=.085+.018*Math.sqrt(Math.max(0,1-(x/.066)**2-(z/.042)**2));leaf(g,i%3===0?'#a6b887':'#73975d',x,y,z,a,.018)}
  for(const [x,z] of [[-.024,.014],[.012,.002],[.041,-.018]])flower(g,x,.124,z)
 }
 if(id==='snow'){
  roofGable(g,p.roof,true);box(g,'#936b51',.038,.115,-.022,.016,.026,.015,.002);box(g,'#f9f7f0',.038,.130,-.022,.021,.006,.021);
  ring(g,'#78976a',0,.064,.044,.008,.003);sph(g,'#b05d4f',0,.057,.047,.003)
  for(const x of [-.05,.05]){box(g,'#9e6d54',x,.028,.042,.020,.008,.005);box(g,'#f6f2e5',x,.033,.043,.022,.003,.007)}
 }
 if(id==='desert'){
  box(g,p.roof,0,.077,0,.132,.010,.080,.003);box(g,p.accent,0,.085,0,.108,.008,.068,.003);box(g,p.roof,0,.095,0,.081,.013,.053,.003);
  for(const x of [-.052,.052])for(let y=.018;y<.073;y+=.012)box(g,'#b58d61',x,y,.041,.020,.0014,.0013)
  const cactus=cyl(g,'#8b9d68',.015,.113,0,.006,.023);sph(g,'#8b9d68',.015,.125,0,.006,.004,.006);for(const x of [-.009,.009]){let o=cyl(g,'#8b9d68',.015+x,.115,0,.0035,.014);o.rotation.z=-Math.sign(x)*.35}flower(g,.015,.130,0)
 }
 if(id==='rainforest'){
  box(g,p.roof,0,.077,0,.139,.010,.087,.003);for(let i=0;i<11;i++){const o=cyl(g,i%2?'#c6a16a':'#cdb17d',(i-5)*.012,.088,0,.006,.087);o.rotation.x=Math.PI/2}
  for(const x of [-.054,.054])for(let z=-.026;z<=.027;z+=.026){cyl(g,'#9d8158',x,.043,z,.003,.079);for(let y=.018;y<.078;y+=.015){const r=ring(g,'#6f8654',x,y,z,.0032,.0006);r.rotation.x=Math.PI/2}}
  for(let i=0;i<9;i++){const a=i*.70,x=.026*Math.cos(a),z=.024*Math.sin(a);leaf(g,i%2?'#688d61':'#8cac70',x,.103+.002*(i%2),z,a,.023)}
 }
 if(id==='lake'){
  roofGable(g,p.roof);for(let i=0;i<8;i++)for(const sign of [-1,1]){const x=sign*(.010+i*.007),y=.114-Math.abs(x)*.60;box(g,i%2?'#8db0b6':'#7f9eae',x,y,-.002,.010,.002,.084,.001).rotation.z=-sign*.54}
  const panel=box(g,'#8ab9bf',0,.043,-.035,.119,.064,.002,.001);panel.name='lake illustration on rear shelter wall (dry scenery)'
  for(let i=0;i<6;i++)box(g,'#d4e5df',(i-2.5)*.014,.026+(i%3)*.010,-.032,.022,.0013,.001)
  ring(g,'#d4a96b',0,.086,.045,.008,.0015);sph(g,'#f4d9a6',0,.086,.043,.006,.006,.002)
 }
 return g
}
export function themeWheel(w,id){if(!THEME_PALETTES[id])return;const p=THEME_PALETTES[id],map=new Map();w.traverse(o=>{if(!o.isMesh||!o.material?.color||o.material.transparent||o.material.metalness>.25)return;const old=o.material;if(!map.has(old)){const m=old.clone();const c=old.color;const l=(c.r+c.g+c.b)/3;if(l>.22&&l<.96)m.color.set(l<.48?p.accent:p.wheel);map.set(old,m)}o.material=map.get(old)})}

// Detailed back-edge scenery uses only the narrow non-navigation strip
// behind the mounted furniture. It is supported at the bedding surface and
// never occupies a route; the bridge itself stays on the real terrain.
function pine(g,x,z,h,white=false){cyl(g,'#a18563',x,.035+h*.25,z,.003,h*.50);for(let i=0;i<3;i++){const r=.020*(1-i*.23)*h/.10,o=cyl(g,white&&i%2?'#f6eee0':'#7f9970',x,.035+h*(.35+i*.22),z,0,h*.44,r);o.scale.z=.35;if(white){const snow=cyl(g,'#f6f2e7',x,.035+h*(.42+i*.22),z,0,h*.25,r*.7);snow.scale.z=.35}}}
function rootedPlant(g,x,z,h,kind='forest'){const stem=cyl(g,'#aa916b',x,.035+h*.40,z,.0025,h*.80);for(let i=0;i<7;i++){const a=i*2.39996,o=sph(g,i%2?'#7a9e69':'#94ac79',x+Math.cos(a)*.014,.035+h*(.68+i%3*.11),z,.019,.005,.008);o.rotation.z=Math.sin(a)*.6}}
function cactus(g,x,z,h){const o=cyl(g,'#889c70',x,.035+h/2,z,.007,h);o.scale.z=.62;sph(g,'#889c70',x,.035+h,z,.007,.004,.004);for(const sign of [-1,1]){const arm=cyl(g,'#93aa79',x+sign*.012,.035+h*.55,z,.0035,h*.32);arm.rotation.z=-sign*.45;arm.scale.z=.7}sph(g,'#e3b768',x,.040+h,z,.004,.002,.004)}
export function themeBackScenery(id){
 const g=new T.Group();g.name='supported theme rear scenery';if(!THEME_PALETTES[id]||id==='cream')return g
 const rear=-.145
 if(id==='forest'||id==='rainforest'){for(const [x,h] of [[-.221,.10],[-.026,.095],[.129,.105],[.221,.088]])rootedPlant(g,x,rear,h,id)}
 if(id==='snow'){for(const [x,h] of [[-.235,.102],[-.026,.087],[.140,.112],[.233,.082]])pine(g,x,rear,h,true);
 for(const x of [-.230,.136]){box(g,'#b46e5b',x,.044,rear,.011,.018,.011);box(g,'#e3c990',x,.044,rear+.006,.002,.018,.001);box(g,'#e3c990',x,.053,rear,.012,.002,.012)}}
 if(id==='desert'){for(const [x,h] of [[-.234,.090],[-.026,.065],[.135,.085],[.232,.052]])cactus(g,x,rear,h)}
 if(id==='circus'){
  const x0=-.237,x1=.233,top=.229;for(const x of [x0,x1]){cyl(g,'#bb9d72',x,(.035+top)/2,rear,.003,(top-.035));sph(g,'#d6b16b',x,top,rear,.005)}
  const pts=Array.from({length:21},(_,i)=>{const t=i/20;return new T.Vector3(x0+(x1-x0)*t,top-.030*Math.sin(Math.PI*t),rear)});M(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),32,.001,6,false),'#bb9d72')
  for(let i=1;i<12;i++){const t=i/12,x=x0+(x1-x0)*t,y=top-.030*Math.sin(Math.PI*t),v=new T.BufferGeometry();v.setAttribute('position',new T.Float32BufferAttribute([x-.014,y,rear,x+.014,y,rear,x,y-.023,rear+.001],3));v.computeVertexNormals();M(g,v,i%2?'#cb8872':'#e5c582',0,0,0,{side:T.DoubleSide})}
 }
 if(id==='lake'){
  // Solid, sealed scenic relief, not an interactive water body.
  const backdrop=box(g,'#91c3c7',0,.073,rear,.478,.064,.008,.003);backdrop.name='sealed blue lake landscape relief (not swim water)'
  for(let i=0;i<13;i++){const x=(i-6)*.036,y=.053+(i%3)*.018;box(g,'#c9e1db',x,y,rear+.005,.023,.0015,.001)}
  for(const [x,h] of [[-.221,.088],[-.027,.075],[.137,.08],[.221,.085]])rootedPlant(g,x,rear+.002,h)
 }
 return g
}
export function themeDeck(id,height){
 const p=THEME_PALETTES[id];const g=new T.Group();g.name='theme-specific surface on supported walkable terrace';if(!p)return g
 const tones=id==='circus'?['#d6ad88','#e6d8b9','#bd8a79']:id==='forest'?['#b69f75','#c8b891','#aab994']:id==='snow'?['#f2eee5','#d9d7ca','#e8ded1']:id==='desert'?['#dcc49a','#d1af7c','#e0c99d']:id==='rainforest'?['#b9bc89','#c5bb8f','#9daa83']:['#a7b5b1','#c7c6ae','#aabdbb']
 for(let i=0;i<11;i++){const z0=.005+i*.011,z1=z0+.0105,sx=18,sz=4,pos=[],ix=[]
  for(let z=0;z<=sz;z++)for(let x=0;x<=sx;x++){const px=-.116+x*.232/sx,pz=z0+(z1-z0)*z/sz;pos.push(px,height(px,pz)+.0012,pz)}
  for(let z=0;z<sz;z++)for(let x=0;x<sx;x++){const a=z*(sx+1)+x,b=a+1,c=a+sx+1,d=c+1;ix.push(a,c,b,b,c,d)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(ix);geo.computeVertexNormals();M(g,geo,tones[i%tones.length])}
 return g
}
