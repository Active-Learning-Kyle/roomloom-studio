import * as T from 'three'
import {snackModel} from '../hamster-snacks.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),mat=(color,props={})=>new T.MeshStandardMaterial({color,roughness:.92,...props})
export function buildEcology(world,assets,memory){
 const g=new T.Group();g.name='natural-life-bath-and-cache';world.root.add(g);
 const stash=new T.Group();stash.name='visible grain cache in cave';g.add(stash);const cache=V(-.034,-.039,.147),pieces=[];
 for(let i=0;i<36;i++){const o=snackModel(['seed','oat','cookie'][i%3]),a=i*2.39996,r=.013*Math.sqrt((i+.5)/36);o.position.set(cache.x+Math.cos(a)*r,cache.y+.0028+Math.floor(i/12)*.0016,cache.z+Math.sin(a)*r);o.rotation.set(.15*Math.sin(i),a,.2*Math.cos(i));o.visible=false;stash.add(o);pieces.push(o)}
 const flying=snackModel('seed');flying.name='individual stored grain';flying.visible=false;g.add(flying);
 const bathX=world.id==='lake'?-.052:-.022,bathZ=world.id==='lake'?-.022:-.035,bathSite=V(bathX,world.height(bathX,bathZ)+.004,bathZ),bath=new T.Group();bath.name='dry sand bath with solid dish';bath.position.copy(bathSite).add(V(0,-.003,0));g.add(bath);
 const dish=new T.Mesh(new T.LatheGeometry([[0,.0008],[.032,.0008],[.035,.002],[.035,.0054],[.033,.0059],[.031,.004],[.029,.0031],[0,.0031]].map(p=>new T.Vector2(...p)),64),mat('#c3ac83'));dish.scale.z=.84;dish.receiveShadow=true;bath.add(dish);
 const sand=new T.Mesh(new T.SphereGeometry(1,36,16),mat('#d8b882',{map:assets.map.sand_01?.d,normalMap:assets.map.sand_01?.n}));sand.scale.set(.031,.0015,.026);sand.position.y=.0032;sand.userData.walkSurface=true;dish.userData.walkSurface=true;bath.add(sand)
 const dust=new T.InstancedMesh(new T.IcosahedronGeometry(.00070,0),mat('#dac091'),64);bath.add(dust);dust.visible=false;const dummy=new T.Object3D();
 function update(agents,t){pieces.forEach((o,i)=>o.visible=i<(memory.stash||0));flying.visible=false;dust.visible=false;
  const a=agents.find(q=>q.behavior==='sandbath'&&q.phase==='perform');if(a){dust.visible=true;for(let i=0;i<64;i++){const q=(t*1.8+i*.071)%1,angle=i*2.39996,r=.006+.026*q;dummy.position.set(Math.cos(angle)*r,.004+Math.sin(Math.PI*q)*.012,Math.sin(angle)*r);dummy.scale.setScalar(.45+.6*(1-q));dummy.updateMatrix();dust.setMatrixAt(i,dummy.matrix)}dust.instanceMatrix.needsUpdate=true}
  const b=agents.find(q=>q.behavior==='unload'&&q.phase==='perform'&&q.carried>0);if(b&&memory.stash<36){flying.visible=true;let q=(b.actionTime||0)%0.6/.6,start=V(b.x,b.y-.108+.023,b.z),goal=pieces[memory.stash].position;flying.position.copy(start.lerp(goal,q));flying.position.y+=.004*Math.sin(q*Math.PI)}
 }
 return {g,bathSite,pieces,update,memory,cache}
}
