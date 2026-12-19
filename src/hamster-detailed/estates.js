import {indexedBatchClone} from './indexed-batch.js'
// All drafting dimensions in mm, Y up. The model stays in the game's metre scale.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const V=(x,y,z)=>new T.Vector3(x*.001,y*.001,z*.001)
const ivory='#fff0d9',ocean='#467589',oak='#ad6843',walnut='#613832',gold='#b68140',blue='#264755',leaf='#427456',pink='#df8566',foam='#b7d8ce',lit='light'
function workshop(parent,name){
 const g=new T.Group();parent.add(g);g.name=name
 const palette=new Map()
 function put(geo,x,y,z,c){
  if(!palette.has(c))palette.set(c,new T.MeshStandardMaterial(c===lit?{color:'#fff3ba',emissive:'#ffbd64',emissiveIntensity:1.25}:{color:c,roughness:c===gold?.34:.76,metalness:c===gold?.54:0}))
  const m=new T.Mesh(geo,palette.get(c));m.position.copy(V(x,y,z));m.castShadow=m.receiveShadow=true;g.add(m);return m
 }
 function box(x,y,z,w,h,d,c,r=0){return put(r?new RoundedBoxGeometry(.001*w,.001*h,.001*d,2,.001*Math.min(w/2,h/2,d/2,r)):new T.BoxGeometry(.001*w,.001*h,.001*d),x,y,z,c)}
 function oval(x,y,z,w,h,d,c){const o=put(new T.SphereGeometry(.001,16,10),x,y,z,c);o.scale.set(w,h,d);return o}
 function pot(x,y,z,r,h,c,t=.68){return put(new T.CylinderGeometry(r*.001,t*r*.001,h*.001,24),x,y,z,c)}
 function wire(pts,r,c){return put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),Math.max(8,pts.length*2),.001*r,7,false),0,0,0,c)}
 function port(x,y,z,r,c){return put(new T.TorusGeometry(.001*r,.001*Math.max(1,r*.13),8,30),x,y,z,c)}
 function shrub(x,y,z,h=15){
  pot(x,y+h*.3,z,h*.36,h*.6,ivory)
  for(let j=0;j<8;j++){let a=j*2.4,t=.38*h,l=h*(j%2?.53:.69)
   let m=put(new T.SphereGeometry(.001,8,6),x+t*Math.sin(a),y+h*.54+l*.65,z+t*Math.cos(a),['#669655','#45684c','#8ca553'][j%3]);m.scale.set(h*.16,l,h*.065);m.rotation.set(0,a,-.56,'YXZ')}
 }
 function arch(x,y,z,w,h,c){let R=w/2,pts=Array.from({length:23},(_,i)=>[x-R*Math.cos(i*Math.PI/22),y+h-R+R*Math.sin(i*Math.PI/22),z]);wire(pts,2.1,c);for(const a of [-1,1])box(x+a*R,y+(h-R)/2,z,4,h-R,4,c,1)}
 function couch(x,y,z,w,c){
  box(x,y+6,z,w,10,35,walnut,3);box(x,y+20,z-16,w,31,10,c,4)
  for(const i of [-1,1]){box(x+i*(w/2-5),y+15,z,10,20,35,c,4);box(x+i*(w-20)/4,y+15,z+3,(w-20)/2-.8,10,26,c,4);box(x+i*(w/2-15),y+28,z-5,17,16,9,i===1?ivory:foam,4).rotation.z=i*.26}
 }
 function bake(){
  const target=new Map();for(const o of g.children){o.updateMatrix();const b=indexedBatchClone(o.geometry);b.applyMatrix4(o.matrix);if(!target.has(o.material))target.set(o.material,[]);target.get(o.material).push(b);o.geometry.dispose()}
  g.clear();for(const [mat,parts] of target){const b=new T.Mesh(mergeGeometries(parts,false),mat);b.castShadow=b.receiveShadow=true;g.add(b);parts.forEach(k=>k.dispose())}
 }
 return {g,box,wire,port,oval,pot,shrub,arch,couch,bake}
}
export function upper(root){
 const {box,port,oval,pot,shrub,wire,arch,couch}=workshop(root,'Sun bay • rooftop pool / music terrace')
 // Three lit bays and a shaded breakfast loggia against the back of the roof.
 box(1,127.5,-150,500,119,5,ivory);box(1,191,-139,510,7,31,ocean,2);box(1,195,-139,512,2,33,ivory)
 for(let x of [-207,-134,-61,12,85,158,231]){
  box(x,116,-146,48,82,3,foam,1);box(x,116,-144,4,80,2,ivory)
  box(x,128,-144,48,3,2,ivory);arch(x,68,-141,56,108,ocean)
  box(x,180,-143,17,3,5,lit,1)
 }
 // Window seat and miniature piano on the upper landing.
 couch(103,68,-121,72,pink);shrub(50,68,-126,19)
 for(const x of [-233,-181])for(const z of [-126,-97])box(x,85,z,5,34,5,oak)
 box(-207,105,-112,65,12,39,ivory,3);box(-207,111,-91,59,3,8,walnut)
 for(let j=0;j<19;j++){box(-234+j*3,113,-91,2.8,2,9,ivory);if(j%7!==2&&j%7!==6)box(-232.5+j*3,114.7,-93,1.2,1.5,5,blue)}
 box(-207,121,-114,65,3,37,ivory,1).rotation.x=.47;box(-207,119,-100,1.5,14,1.5,gold)
 // Infinity pool edge in blue and ivory mosaic. Leave the transfer jetty open.
 for(let i=0;i<84;i++){
  let a=i*Math.PI/42,x=147+Math.cos(a)*79,z=-9+Math.sin(a)*85
  if((x<99&&z>-31&&z<54)||z< -69)continue
  let m=box(x,68,z,6.7,5,5,i%4?ivory:ocean,.55)
  m.rotation.y=Math.atan2(-85*Math.cos(a),-79*Math.sin(a));m.userData.walkSurface=true
 }
 // Tiled cabana and reading bed on the quiet far side, supported on the terrace.
 for(const x of [171,234])for(const z of [-135,-101])box(x,112,z,3.6,88,3.6,oak,1)
 for(let a=0;a<11;a++)box(167+a*7,157,-118,6.95,5,47,a%2?ivory:ocean,1)
 box(202,75,-118,62,14,32,oak,2);box(202,85,-118,61,9,32,ivory,3);box(195,91,-118,43,6,33,foam,2)
 for(let z of [-125,-111])box(224,92,z,12,8,13,ivory,3)
 for(let x of [171,234]){wire([[x,153,-100],[x,141,-100]],.7,gold);oval(x,139,-100,4,5,4,lit)}
 for(let [x,z] of [[148,-128],[243,-76],[239,109],[-242,133]])shrub(x,68,z,19)
 // The arched clerestory and lamps carry the upper-room silhouette.
 for(let x of [-210,-62,86]){box(x,186,-126,18,3,12,oak,1);wire([[x,186,-124],[x,163,-124]],.7,gold);pot(x,161,-124,4,6,gold,2);oval(x,157,-124,5,4,5,lit)}
 // Brass handrails to the right of the pool.
 for(let z of [-17,4])wire([[232,68,z],[232,84,z],[225,88,z],[214,84,z],[214,55,z]],1.35,gold)
 for(let y of [61,68,75])box(214,y,-6.5,2.5,2.5,21,ivory)
 for(const x of [-257,257])for(let i=0;i<12;i++)box(x,84,-138+i*24,2,33,2,ocean)
 for(const x of [-257,257])box(x,101,-6,4,4,270,oak,1)
}
export function downstairs(world){
 const {g:root,box,port,oval,pot,shrub,wire,arch,couch,bake}=workshop(world.root,'Sun bay • living room and library')
 const H=world.height,F=-45,hh=.068,base= -.073;const walkSurfaces=[]
 // Identical geometric support and tap surface. Proxies are invisible and are not exported as solid obstacles.
 const walkRect=(x,y,z,w,d)=>{let m=new T.Mesh(new T.PlaneGeometry(w*.001,d*.001),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.FrontSide}));m.rotation.x=-Math.PI/2;m.position.copy(V(x,y,z));m.userData.walkSurface=true;m.name='Villa walking surface';walkSurfaces.push(m);return m}
 // Cut actual stairwell. The pool is part of the upstairs shell and has a solid soffit.
 // Keep a raycast-only floor for plan taps. Reject the stair opening in voidField.
 world.terrain.material = new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,transparent:true,opacity:0})
 world.terrain.castShadow=false;world.terrain.receiveShadow=false
 const tile=(l,r,b,t)=>{
   box((r+l)/2,62,(t+b)/2,r-l,12,t-b,ivory);walkRect((r+l)/2,68.12,(t+b)/2,r-l,t-b)
   for(let x=l+24;x<r;x+=24)box(x,68.04,(t+b)/2,.55,.12,t-b,'#e2c7ae')
   for(let z=b+24;z<t;z+=24)box((r+l)/2,68.04,z,r-l,.12,.55,'#e2c7ae')
 }
 tile(-262,66,-156,8);tile(-262,66,82,156);tile(-262,-206,8,82);tile(-99,66,8,82)
 tile(66,262,-156,-96);tile(66,262,78,156);tile(228,262,-96,78)
 // Square surround with elliptical opening, lined through the full depth of the pool.
 for(let i=0;i<96;i++){
  let th=i*Math.PI/48,cs=Math.cos(th),sn=Math.sin(th),f=1/Math.max(Math.abs(cs),Math.abs(sn))
  let m=box(147+79*cs,49,-9+84*sn,6.5,38,4,i%6===0?foam:ocean,.35);m.rotation.y=Math.atan2(-84*cs,-79*sn)
 }
 const border=new T.Shape();border.moveTo(.066,-.078);border.lineTo(.228,-.078);border.lineTo(.228,.096);border.lineTo(.066,.096);border.closePath()
 const opening=new T.Path();opening.absellipse(.147,.009,.076,.082,0,Math.PI*2,true,0);border.holes.push(opening)
 const rim=new T.Mesh(new T.ExtrudeGeometry(border,{depth:.005,bevelEnabled:false,curveSegments:40}),new T.MeshStandardMaterial({color:ivory}));rim.rotation.x=-Math.PI/2;rim.position.y=.063;root.add(rim);const pickRim=rim.clone();pickRim.material=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide});pickRim.userData.walkSurface=true;walkSurfaces.push(pickRim)
 pot(147,30,-9,79,5,ocean,1).scale.z=1.07
 // Cove trims and planters around the open arcade.
 for(let x of [-218,-113,0,115,218]){box(x,40,150,7,18,4,gold,1);oval(x,31,150,5,6,5,lit)}
 // The same ramp profile is used for the stair treads and the motion graph.
 for(let i=0;i<18;i++){let x=-99-(i+.5)*107/18,y=68-(i+.5)*113/18;box(x,(y-45)/2,45,6.03,y+45,74,ivory);box(x,y-.6,45,6.03,1.2,74,oak);walkRect(x,y+.04,45,6.03,74)}
 for(let z of [9,81]){for(let i=0;i<7;i++)box(-101-i*17,80-i*17.95,z,2.1,26,2.1,blue);wire([[-102,93,z],[-204,-15,z]],1.8,gold)}
 box(0,-59.1,0,526,25.8,314,walnut);walkRect(0,-44.98,0,526,314);for(let i=0;i<23;i++)box(0,-45.6,-150+i*13.65,526,1.2,13.1,i%3===0?'#dba376':'#e8b986')
 box(0,5,-151,514,102,2,ivory)
 for(let x of [-211,-104,0,104,211]){
  arch(x,-45,-146,85,97,oak);box(x,-2,-151,69,78,2,foam);for(let dx of [-21,0,21])box(x+dx,-2,-149,2,78,2,ivory)
 }
 for(let x of [-251,251])for(let z of [-142,-6,146]){box(x,6,z,11,102,11,ivory,2);box(x,47,z,14,6,14,gold,1)}
 for(let z of [-153,153]){box(0,58,z,521,8,5,ocean,1);box(0,51,z,521,4,4,gold)}
 couch(-80,F,-53,111,'#d88052');shrub(-153,F,-54,26)
 box(-73,F+.6,0,135,1.1,70,'#eedfc1',.45)
 for(let dx of [-24,24]){pot(-76+dx,-34,0,3,22,gold,1);pot(-76+dx,-23,0,19,3,walnut,1);pot(-76+dx,-17,0,4,9,ivory,1);port(-71+dx,-17,0,2.1,gold)}
 // Library, woven cushions, sideboard and hanging pendants.
 box(116,-20,-47,106,50,20,walnut)
 for(let i=0;i<2;i++){box(116,-42+22*i,-35,108,3,19,oak);for(let j=0;j<18;j++){let h=12+(i+j*3)%7;box(68+j*5.6,-40+22*i+h/2,-34,5.2,h,12,[blue,foam,gold,pink,ivory][(j+2*i)%5],.6)}}
 shrub(137,5,-47,13);couch(137,F,30,74,ocean);shrub(194,F,33,16)
 for(let x of [-78,14]){wire([[x,56,-9],[x,29,-9]],.75,gold);pot(x,28,-9,6,8,gold,1.8);oval(x,24,-9,7,5,7,lit)}
 const lamp=new T.PointLight(0xffbc6f,.015,.24,1.9);lamp.position.set(-.055,.023,.01);
 // A small fabric nursery with actual open entrance and clear interior, matching the warm villa.
 const nx=45,nz=111,half=61,front=72,back=149;
 box(nx,-44,nz,122,2,77,'#e7cfa3',1);box(nx,-40,back,122,10,3,foam,1);box(nx,0,back,122,8,3,foam,1);for(const sign of [-1,1])box(nx+sign*49,-19,back,24,34,3,foam,1);
 // Open-looking rear viewing window, with an actual clear panel retaining the wall.
 const pane=new T.Mesh(new T.BoxGeometry(.073,.034,.002),new T.MeshPhysicalMaterial({color:'#e8f0e8',transparent:true,opacity:.09,roughness:.12,depthWrite:false}));pane.position.copy(V(nx,-19,back));root.add(pane);
 for(let sign of [-1,1]){box(nx+sign*59,-23,nz,3,44,77,foam,1);let roof=box(nx+sign*30,6,nz,67,4,80,'#be9471',1);roof.rotation.z=-sign*.37;box(nx+sign*49,-23,front,21,44,3,foam,1)}
 box(nx,1,front,77,5,4,oak,1);walkRect(nx,-42.96,nz,116,72)
 bake();root.add(lamp,...walkSurfaces)
 // Furniture envelopes (millimetres converted to scene units), with a true
 // floor clearance and a reserved stair landing. The open nursery is separate.
 const solids=[[-80,-53,55.5,17.5],[-153,-54,13,13],[-100,0,19,19],[-52,0,19,19],[116,-47,53,10],[137,30,37,17.5],[194,33,12,12],[45,111,62,39],[-152.5,45,53.5,37]];
 const lowerClear=(x,z,r=0)=>Math.abs(x)+r<.263&&Math.abs(z)+r<.156&&solids.every(([cx,cz,hx,hz])=>{let dx=Math.max(0,Math.abs(x-cx*.001)-hx*.001),dz=Math.max(0,Math.abs(z-cz*.001)-hz*.001);return Math.hypot(dx,dz)>=r+.001});
 const nursery={gate:V(45,-41,47),door:V(45,-41,73),bed:V(45,-39,107),pups:[V(8,-39,130),V(82,-39,130)]};
 const a=V(-99,72,45),b=V(205,-41,-100)
 const route={entry:[a,V(-206,-41,45),V(-233,-41,45),V(-233,-41,-100)],front:[V(-225,-41,-100),V(-225,-41,102),V(-167,-41,126),V(164,-41,126),V(220,-41,95),b],rear:[b,V(-225,-41,-100)],exit:[b,b.clone()],inner:[],upper:[]}
 // Subdivide every course; the AI uses the same samples as the visual support.
 for(const k of ['entry','front','rear']){const pts=route[k],values=[];for(let j=1;j<pts.length;j++){let prev=pts[j-1],next=pts[j],n=Math.ceil(prev.distanceTo(next)/.007);for(let t=0;t<n;t++)values.push(prev.clone().lerp(next,t/n))}route[k]=[...values,pts.at(-1)]}
 const line=k=>new T.CatmullRomCurve3(route[k])
 return {root,earth:root,rooms:[],route,portals:[a],lowerClear,nursery,walkSurfaces,voidField:(x,y,z)=>y<.005?-.008:Math.max(x+.099,-.206-x,.008-z,z-.082),floorAt:()=>-.045,base,triangles:root.children.reduce((n,m)=>n+(m.geometry?.attributes.position.count||0)/3,0),lift:.108,light:lamp,entry:line('entry'),main:line('front'),rear:line('rear'),exit:line('rear')}
}
export function forestSteam(root,H){
 const {g,box,port,oval,pot,shrub,wire,arch}=workshop(root,'Canopy observatory • the postal steamer')
 const red='#ae4230',dark='#313b40',copper='#b66536',jade='#30756b'
 // A wooden elevated hull cradled by two rooted piers, with dovetail deck beams.
 for(let x of [26,144]){
  let y=H(x/1000,-.112)*1000
  pot(x,(146+y)*.5,-112,7,146-y,walnut,1.45)
  box(x,143,-112,25,6,42,copper,2);box(x,150,-112,15,9,18,walnut,2)
  for(let j of [-1,1])wire([[x,121,-112],[x+j*14,142,-112]],3,oak)
 }
 const pts=[],ix=[]
 for(let j=0;j<=30;j++){let t=j/30,f=Math.sin(t*Math.PI)**.52,x=5+162*t
  for(let k=0;k<=18;k++){let a=k*Math.PI/18;pts.push(.001*x,.001*(172+7*(1-f)-26*f*Math.sin(a)),.001*(-110+31*f*Math.cos(a)))
   if(j&&k){let i=j*19+k;ix.push(i-20,i-19,i-1,i-1,i-19,i)}}}
 const hull=new T.BufferGeometry();hull.setAttribute('position',new T.Float32BufferAttribute(pts,3));hull.setIndex(ix);hull.computeVertexNormals()
 const boat=new T.Mesh(hull,new T.MeshStandardMaterial({color:walnut,side:T.DoubleSide}));g.add(boat);boat.castShadow=true
 for(let side of [-1,1])for(let layer of [0,1,2])wire(Array.from({length:25},(_,k)=>{let f=Math.sin(k*Math.PI/24)**.52;return[5+162*k/24,172+7*(1-f)-f*layer*7,-110+side*f*[31,30,26.4][layer]]}),layer?1:2,layer===1?red:gold)
 box(86,172,-110,125,4,44,oak,2)
 for(let i=0;i<7;i++){let x=38+i*16,f=Math.sin((x-5)/162*Math.PI)**.52,z=-110+30*f;oval(x,164,z,3,3,2,lit);port(x,164,z+1,3.3,gold)}
 function cabin(x,y,z,w,h,d,c){
  box(x,y+h/2,z,w,h,d,c,1);let f=z+d/2
  for(let i=-1;i<=1;i++){let k=x+i*w*.275;box(k,y+h*.49,f+.6,w*.18,h*.48,1.6,lit,1);box(k,y+h*.49,f+1.7,1,h*.48,1,walnut)}
  for(let j of [-1,1]){box(x+j*w*.48,y+h/2,f+1,2,h,2,walnut)
   const pitch=j*.44
   box(x+j*w*.26,y+h+4,z,w*.62,3,d+8,red,1).rotation.z=-pitch
   for(let l=0;l<7;l++)box(x+j*w*.26,y+h+5.8,z-d/2-3+l*(d+6)/6,w*.62,1,1.2,copper).rotation.z=-pitch}
 }
 cabin(72,174,-108,52,30,36,jade);cabin(113,174,-104,30,19,25,oak);box(70,214,-109,32,4,27,walnut,1);cabin(70,216,-109,28,21,25,oak)
 for(let [x,h] of [[34,48],[135,68],[150,46]]){pot(x,174+h*.5,-113,5,h,dark,1.55);pot(x,174+h,-113,7,4,copper,1);pot(x,169+h,-113,6,3,gold,1)}
 for(let i=0;i<9;i++)box(34+i*12,181,-87,1.6,14,1.6,gold)
 box(82,188,-87,99,1.8,2,gold)
 for(let i=0;i<3;i++)shrub(49+i*24,174,-84,7)
 for(let i=0;i<24;i++){let x=51+i*1.4,y=190+6*Math.cos(i*.34);oval(x,y,-85,2.4,2,1.7,i%4?leaf:pink)}
 // Hand-carved flower paddle on a brass spindle.
 oval(144,181,-91,5,5,18,oak);port(144,181,-75,18,copper)
 for(let i=0;i<8;i++){let a=i*Math.PI/4;box(144+9*Math.cos(a),181+9*Math.sin(a),-75,17,2,2,gold).rotation.z=a;box(144+18*Math.cos(a),181+18*Math.sin(a),-75,4,8,7,jade,1).rotation.z=a}
 oval(144,181,-72,4,4,3,gold)
 // A little leaf-capped post owl on the bow.
 oval(29,182,-97,6.5,9,5,foam);for(let j of [-1,1]){oval(29+2.7*j,185,-92.9,2.3,2.3,1.2,ivory);oval(29+2.7*j,185,-91.8,1.2,1.35,.65,dark)}
 oval(29,182,-91.6,1.3,2,1,gold);oval(29,190,-97,8,2,6,leaf)
 // Blade tips remain below the walkable paw surface. Do not populate the landing.
 const geo=new T.BufferGeometry(),v=[],co=[]
 let s=832;let rand=()=>((s=16807*s%2147483647)/2147483647)
 for(let i=0;i<13700;i++){let x=rand()*.501-.2505,z=rand()*.290-.145;if((Math.abs(x)<.085&&z>.044)||Math.hypot(x+.121,z-.091)<.054||Math.hypot(x-.141,z-.129)<.054)continue
 let y=H(x,z)-.00035,h=.001+rand()*.0028,th=.00125,l=.002*rand()-.001,clr=new T.Color(['#5d993f','#8fb851','#44773d','#a2bb53'][i%4])
 v.push(x-th,y,z,x+th,y,z,x+l,y+h,z+.001);for(let j of [.58,.7,1.24])co.push(clr.r*j,clr.g*j,clr.b*j)}
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(co,3));geo.computeVertexNormals()
 let grass=new T.Mesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:1}));grass.receiveShadow=true;grass.userData.walkSurface=true;g.add(grass)
}


// Seasonal architecture. Keep components separate until buildWorld has
// measured their obstacles, then batch with the other static geometry.
export function seasonDetails(id,root,height){
 const {box,wire,port,oval,pot,shrub,arch,g}=workshop(root,'Seasonal architecture • '+id)
 const cream='#ffedcc',brass='#dfaa55',green='#145955',red='#b83933',navy='#254152',peach='#e5755a',snow='#fffaf0',pine='#215043'
 const floor=(x,z)=>1000*height(x/1000,z/1000)
 function lamp(x,y,z,len){
  wire([[x,y,z],[x,y-len,z]],.67,walnut)
  pot(x,y-len-1,z,4,3,brass,1.3);oval(x,y-len-6,z,4.3,5,4.3,lit);pot(x,y-len-11,z,3.4,2,brass,1)
 }
 function garland(a,b,sag,col,flowers=false){
  const pts=Array.from({length:17},(_,i)=>a.map((n,k)=>n+(b[k]-n)*i/16-(k===1?sag*Math.sin(Math.PI*i/16):0)))
  wire(pts,flowers?1.6:.68,col)
  pts.forEach(([x,y,z],i)=>{
   if(flowers){
    oval(x,y,z,5,3.7,3.2,i%3?leaf:pine)
    if(i%2===0)oval(x,y+1,z+3,2.6,2.4,2.3,i%4?cream:pink)
   }else if(i%3===2)oval(x,y-2,z,2.2,3,2.2,i%2?lit:peach)
  })
 }
 function clockFace(x,y,z,r){
  oval(x,y,z,r,r,1.7,cream);port(x,y,z,r,brass)
  for(let k=0;k<12;k++){let a=k*Math.PI/6;box(x+Math.sin(a)*r*.76,y+Math.cos(a)*r*.76,z+1.7,1.4,2.6,1.4,navy).rotation.z=-a}
  wire([[x-r*.45,y+r*.29,z+2],[x,y,z+2],[x+r*.25,y+r*.54,z+2]],1,walnut)
  oval(x,y,z+2,2,2,1,brass)
 }
 function dome(x,y,z,r,c){
  pot(x,y+2,z,r+1,4,brass,1)
  oval(x,y+4,z,r,r*.77,r,c)
  for(let k=0;k<10;k++){
   const a=k*Math.PI/5
   wire(Array.from({length:8},(_,i)=>[x+r*Math.cos(i*.219)*Math.sin(a),y+4+r*.77*Math.sin(i*.219),z+r*Math.cos(i*.219)*Math.cos(a)]),.72,brass)
  }
  pot(x,y+9+r*.77,z,1.4,12,brass,1);oval(x,y+15+r*.77,z,3,3,3,brass)
 }
 function windowPane(x,y,z,w,h,c,side=1){
  box(x,y,z,w,h,1.7,c,1)
  for(let j of [-1,0,1])box(x+j*w/2,y,z+side,w*.09,h+2,1.6,walnut)
  for(let j of [-1,.2,1])box(x,y+j*h*.5,z+side,w+2,1.5,1.6,walnut)
  box(x,y-h*.5-1,z+side*1.4,w+5,2,4,cream)
 }
 if(id==='lake'){
  // Rooftop conservatory with a ribbed cupola and a wrap-around balustrade.
  box(0,199,-128,492,6,50,cream,2)
  box(0,196,-105,494,3,5,brass)
  for(let x of [-230,-122,-12,98,219]){
   box(x,182,-119,4,34,4,oak)
   wire([[x,163,-119],[x,183,-116],[x,196,-106]],1.7,oak)
  }
  box(4,226,-130,128,49,39,green,2)
  for(let side of [-1,1])for(let i=-2;i<=2;i++)windowPane(4+i*24,226,-130+side*20,17,31,i%2?foam:lit,side)
  box(4,252,-130,139,6,49,cream,1);box(4,256,-130,130,2.5,45,brass)
  dome(4,257,-130,24,green)
  for(let side of [-1,1]){
   for(let j=0;j<13;j++)box(side*(76+13*j),212,-104,2.5,21,2.5,green,1)
   box(side*154,223,-104,162,3,4,brass,1)
   for(let j=0;j<5;j++)shrub(side*(88+32*j),202,-129,18+j%2*6)
   for(let j=0;j<2;j++)garland([side*(73+81*j),221,-101],[side*(154+81*j),221,-101],11,pine,true)
   for(let j=0;j<3;j++)windowPane(side*(80+61*j),138,-153,39,70,foam,-1)
  }
  // Scalloped striped awning, planter boxes and pendant lights.
  for(let j=0;j<15;j++){
   const x=4+(j-7)*9,c=j%2?cream:green
   box(x,204,-94,9,3,38,c,1).rotation.x=.32
   oval(x,197,-76,4.55,5,1.3,c)
  }
  for(const x of [-58,66]){wire([[x,181,-128],[x,196,-78]],1.65,brass);lamp(x,197,-79,14)}
  for(const x of [-235,-164,-90,52,124,231]){box(x,187,-116,27,8,12,oak,2);garland([x-13,192,-111],[x+13,192,-111],4,leaf,true)}
  for(let side of [-1,1]){
   for(let i=0;i<4;i++)garland([side*257,101,-136+i*66],[side*257,101,-70+i*66],11,pine,true)
   for(const z of [-134,-2,124]){pot(side*257,104,z,3,6,brass,1);oval(side*257,110,z,4,5,4,lit)}
  }
  for(let x of [-180,0,180]){
   windowPane(x,14,-152,80,54,foam,-1)
   box(x,-16,-153,91,5,6,brass,1)
  }
  // Recessed tea-room sign, pin-mounted under the central valance.
  for(const x of [-24,32])wire([[x,196,-79],[x,184,-79]],.8,brass)
  box(4,178,-79,75,16,4,brass,2);box(4,178,-76.8,72,13,1.4,ivory,1)
  const glyphs={M:[[0,0],[0,7],[2.5,3],[5,7],[5,0]],O:[[1,0],[0,1],[0,6],[1,7],[4,7],[5,6],[5,1],[4,0],[1,0]],T:[[0,7],[5,7],[2.5,7],[2.5,0]],E:[[5,7],[0,7],[0,3.5],[4,3.5],[0,3.5],[0,0],[5,0]],A:[[0,0],[2.5,7],[5,0],[4,2.5],[1,2.5]]}
  for(const [i,c] of [...'MOMO TEA'].entries()){
   const pts=glyphs[c]||[]
   for(let k=1;k<pts.length;k++){
    const [x,y]=pts[k-1],[u,v]=pts[k]
    box(-26+i*8+(x+u)/2,174.5+(y+v)/2,-75.8,Math.hypot(u-x,v-y)+.5,1.1,.8,green).rotation.z=Math.atan2(v-y,u-x)
   }
  }
 }
 if(id==='rainforest'){
  // The steamer has two finished sides, including the stern-side gallery.
  // Tapered keel and brass bowsprit tied to the hull. A small belvedere
  // and trailing flowering vines make the silhouettes legible from below.
  wire([[2,181,-110],[25,162,-110],[86,145,-110],[148,162,-110],[168,181,-110]],3,walnut)
  wire([[150,174,-110],[167,181,-110],[188,195,-110]],2,oak)
  lamp(186,194,-110,9)
  for(let j of [-1,1]){
   for(let u of [0,1]){
    const X=48+u*51,Z=-110+27*j
    const chain=Array.from({length:12},(_,i)=>[X+Math.sin(i*.63)*6,189-i*4,Z+j*(4+Math.sin(i*.4)*2)])
    wire(chain,1.1,leaf)
    chain.forEach(([x,y,z],i)=>oval(x,y,z,3.6,i%4?4:3,2.7,i%4?(i%3?leaf:pine):pink))
   }
  }
  for(let u=0;u<9;u++){
   const x=-208+u*14,y=240+10*Math.sin(u*.23)
   wire([[x,y,-123],[x+3,y-14,-110],[x,y-25-u%3*6,-111]],.74,leaf)
   for(let j=0;j<5;j++)oval(x+3+2*Math.sin(j),y-9-j*4,-111,3.2,4.6,3,j%4?leaf:(u%3?peach:cream))
  }
  for(let s of [-1,1]){
   const z=-110+s*24
   for(let k=0;k<9;k++)box(35+k*12,181,z,1.4,14,1.5,brass)
   box(83,188,z,98,1.8,2,brass)
   garland([38,186,z+2*s],[111,186,z+2*s],9,leaf,true)
   for(let j of [0,1])wire(Array.from({length:28},(_,i)=>{const f=Math.sin(i*Math.PI/27)**.52;return[5+162*i/27,175+6*(1-f)+j*5,-110+s*f*30]}),1.35,j?brass:red)
  }
  for(let k=0;k<7;k++){const x=38+k*16,z=-110-30*Math.sin((x-5)/162*Math.PI)**.52;oval(x,164,z,3,3,1.6,lit);port(x,164,z-1.5,3.6,brass)}
  for(let x of [57,72,87])windowPane(x,190,-126,11,18,lit,-1)
  windowPane(70,225,-122,15,12,lit,-1);windowPane(111,184,-117,16,12,lit,-1)
  port(144,182,-140,16,red);oval(144,182,-128,4,4,15,brass)
  for(let i=0;i<10;i++){const t=i*Math.PI/5;box(144+8*Math.cos(t),182+8*Math.sin(t),-140,16,2,2,brass).rotation.z=t;box(144+16*Math.cos(t),182+16*Math.sin(t),-140,5,8,6,green,1).rotation.z=t}
  pot(96,225,-110,1.8,103,oak,1.4)
  wire([[17,177,-110],[96,273,-110],[162,178,-110]],.68,walnut)
  for(let i=0;i<7;i++)box(101+3*i,269-i*.5,-110+Math.sin(i)*2,3.4,12-i,3,red,1)
  dome(70,247,-109,12,'#34736b')
  garland([-173,244,-118],[-50,250,-139],49,oak)
  garland([-50,250,-139],[29,225,-114],28,oak)
  // Carved woodland guardian, based on the supplied miniature.
  const x=-49,z=-112,y=floor(x,z)
  pot(x,y+4,z,25,10,walnut,1.08)
  oval(x,y+37,z,24,34,20,'#646461');oval(x,y+30,z+11,20,23,11,'#e4d4ac')
  for(const s of [-1,1]){
   oval(x+s*12,y+70,z,4.5,11,4,'#66645e')
   oval(x+s*10,y+56,z+14,3.1,3,2,ivory);oval(x+s*10,y+56,z+16,1.4,1.6,1,navy)
   oval(x+s*21,y+33,z+7,6,15,7,'#595955')
   for(let j=0;j<3;j++)wire([[x+s*12,y+49-j*3,z+15],[x+s*27,y+49-j*5,z+12]],.44,navy)
  }
  oval(x,y+53,z+17,3,1.65,1.8,navy)
  for(let j=0;j<2;j++)for(let i=-1;i<=1;i++){const a=x+i*9,b=y+33+j*7;wire([[a-3,b,z+20],[a,b+2,z+21],[a+3,b,z+20]],.93,'#756e60')}
  wire([[x+16,y+36,z+12],[x+22,y+35,z+13],[x+22,y+89,z+6]],1.2,brass)
  oval(x+19,y+86,z+6,31,10,28,pine)
  for(let i=0;i<6;i++){const t=i*Math.PI/3;wire([[x+19,y+96,z+6],[x+19+21*Math.cos(t),y+93,z+6+20*Math.sin(t)],[x+19+30*Math.cos(t),y+87,z+6+27*Math.sin(t)]],.64,leaf)}
  for(let [x,z,r] of [[-88,-91,6],[-18,-91,7],[-10,-102,5],[207,-106,8],[-232,107,7],[-214,118,4]]){
   const y=floor(x,z);pot(x,y+r,z,r*.32,r*2,cream,1.6);oval(x,y+2*r,z,r,.66*r,r,red)
   for(let i=0;i<5;i++)oval(x+r*.6*Math.sin(i*1.27),y+2.5*r,z+r*.6*Math.cos(i*1.27),r*.17,1,r*.17,ivory)
  }
 }
 if(id==='desert'){
  // Adobe caravanserai, a tiled observatory and an open-air lantern souk.
  const tile='#238480',clay='#c27549',sand='#f6cc8c'
  for(const [x,z,w,h] of [[-56,-127,57,109],[-7,-133,42,69],[229,-131,36,91]]){
   const y=floor(x,z)+(x>200?21:-3),t=y+h
   box(x,y+h/2,z,w,h,36,clay,3)
   box(x,t-8,z,w+4,5,40,tile,1);box(x,t,z,w+6,6,42,sand,2)
   for(let j of [-1,1]){
    for(let i=-1;i<=1;i++){
     const xx=x+i*w*.3,zz=z+j*18.5
     box(xx,t-24,zz,9,19,2,lit,1);oval(xx,t-15,zz,4.5,4.5,1,lit)
     box(xx,t-24,zz+j,1,19,1,walnut)
     box(xx,t-36,zz+j,12,3,4,cream)
    }
   }
   dome(x,t+3,z,Math.min(19,w*.48),tile)
  }
  for(let k=0;k<8;k++){
   let x=-83+k*7.7,c=k%2?peach:sand
   box(x,138,-98,7.7,3,27,c,1).rotation.x=.32;oval(x,131,-85,4,4,1.3,c)
  }
  for(const x of [-81,-34])wire([[x,132,-85],[x,116,-107]],1.2,walnut)
  for(let x of [-79,-33])lamp(x,136,-90,12)
  function cactus(x,z,h,r){
   let y=floor(x,z)-1
   function finger(a,b,t,d){
    pot(a,b+t/2,z,d,t,'#478c63',1)
    oval(a,b+t,z,d,d,d,'#478c63')
    for(let k=0;k<8;k++)pot(a+d*Math.sin(k*.785),b+t/2,z+d*Math.cos(k*.785),.58,t,'#94b867',1)
    for(let k=0;k<5;k++)oval(a+2.2*Math.sin(k*1.26),b+t+d,z+2.2*Math.cos(k*1.26),1.7,2,1.7,peach)
   }
   finger(x,y,h,r)
   for(let j of [-1,1]){
    const b=y+h*(j>0?.37:.51),a=x+j*1.95*r
    wire([[x,b,z],[a,b+2,z],[a,b+8,z]],r*.57,'#478c63')
    finger(a,b+6,h*.25,r*.58)
   }
  }
  cactus(-221,1,83,9);cactus(-190,16,44,5);cactus(147,123,60,7);cactus(166,135,29,4)
  for(let [x,z,h] of [[-221,-84,143],[117,-132,114]]){
   const y=floor(x,z),t=y+h
   wire([[x,y,z],[x-6,t-57,z],[x,t,z]],4.7,oak)
   for(let i=0;i<11;i++){
    let a=i*2.4,L=i%2?34:28,dx=Math.cos(a)*L,dz=Math.sin(a)*L
    if(z+dz< -149||x+dx< -253)continue
    wire([[x,t,z],[x+dx*.54,t+12,z+dz*.54],[x+dx,t-10,z+dz]],2.7,i%2?leaf:pine)
    oval(x+dx*.5,t+7,z+dz*.5,5,3,L*.47,i%2?leaf:pine).rotation.y=Math.PI*.5-a
   }
   for(let j of [-1,1])oval(x+6*j,t-5,z+5,4,5,4,walnut)
  }
  garland([-221,floor(-221,-84)+139,-84],[-80,floor(-56,-127)+104,-111],28,walnut)
  garland([12,floor(-7,-133)+64,-117],[58,floor(103,-91)+67,-109],15,walnut)
 }
 if(id==='snow'){
  const x=-113,z=-123,y=floor(x,z),t=y+128
  box(x,y+60,z,44,136,44,'#973d2c',2)
  for(const side of [-1,1]){
   for(let j of [-1,1])box(x+side*21,y+60,z+j*21,4,135,4,walnut)
   windowPane(x,y+72,z+side*22,22,26,lit,side)

   if(side===1)clockFace(x,t-22,z+24,13)
  }
  box(x,t-3,z,53,5,53,oak,1)
  clockFace(x,t-22,z-25,13)
  const roof=new T.Mesh(new T.ConeGeometry(.043,.052,4),new T.MeshStandardMaterial({color:pine}))
  roof.rotation.y=Math.PI*.25;roof.position.copy(V(x,t+25,z));roof.castShadow=true;g.add(roof)
  for(let i of [-1,1])for(let j of [-1,1])wire([[x+i*30,t,z+j*30],[x+i*15,t+25,z+j*15],[x,t+51,z]],2.2,snow)
  box(x,t,z,62,4,62,snow,2);oval(x,t+52,z,5,6,5,brass)
  const X=174,Z=-110,Y=floor(X,Z)
  for(const side of [-1,1]){
   windowPane(X+side*39,Y+48,-74,13,20,lit)
   windowPane(X+side*23,Y+43,-144,22,31,lit,-1)
   box(X+side*43,Y+72,-70,6,13,5,oak)
   lamp(X+side*43,Y+75,-65,7)
   garland([X,Y+82,-66],[X+side*47,Y+74,-66],7,pine,true)
  }
  port(X,Y+79,-66,9,pine);oval(X,Y+70,-65,4,3,2,red)
  function snowman(x,z,r){
   let y=floor(x,z)-1
   oval(x,y+.8*r,z,r,r,r,snow);oval(x,y+2.18*r,z,.77*r,.77*r,.77*r,snow)
   for(let j of [-1,1]){
    oval(x+j*r*.27,y+2.36*r,z+.69*r,1.55,1.6,1.6,navy)
    wire([[x+j*r*.69,y+1.05*r,z],[x+j*1.3*r,y+1.2*r,z],[x+j*1.51*r,y+1.55*r,z]],1.2,walnut)
   }
   for(let j=0;j<3;j++)oval(x,y+.55*r+j*5,z+.97*r,1.6,1.6,1.6,walnut)
   pot(x,y+2.17*r,z+.94*r,1,11,'#e5772c',3.4).rotation.x=1.57
   oval(x,y+1.58*r,z,.92*r,.23*r,.92*r,red)
   box(x+r*.44,y+1.22*r,z+r*.89,5,r,3,red,1).rotation.z=.22
   pot(x,y+2.82*r,z,r*.79,3,pine,1);pot(x,y+3.17*r,z,.53*r,r*.66,pine,1)
   pot(x,y+3*r,z,r*.54,3.5,red,1);oval(x,y+3.55*r,z,4,4,4,snow)
  }
  snowman(-72,-67,17);snowman(-235,73,12)
  for(let x of [-135,-91]){
   box(x,y+7,z,4,18,42,walnut)
  }
  garland([-112,t,-101],[-62,floor(-62,-131)+120,-131],23,pine)
  garland([-62,floor(-62,-131)+120,-131],[27,floor(27,-130)+77,-115],16,pine)
 }
 return g
}
