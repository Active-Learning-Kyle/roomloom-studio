import * as T from 'three'
// Cosmetic virtual-game snacks; no real animal feeding recommendations.
export const SNACKS=[
 {id:'seed',zh:'葵花籽',en:'Sunflower seed'},
 {id:'oat',zh:'燕麥粒',en:'Oat flake'},
 {id:'cookie',zh:'小餅乾',en:'Tiny biscuit'}
]
export const snackStyle=value=>SNACKS.some(s=>s.id===value)?value:'seed'
const M=(g,geo,c,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.78}));o.position.set(x,y,z);g.add(o);return o}
export function snackModel(id,large=false){
 const g=new T.Group();g.name='virtual-snack-'+snackStyle(id);const k=large?3:1
 if(id==='seed'){
  const a=M(g,new T.SphereGeometry(1,18,12),'#685446');a.scale.set(.0025,.00115,.0045)
  for(let i=-1;i<=1;i++){const c=new T.CatmullRomCurve3([new T.Vector3(i*.001,.0003,-.0038),new T.Vector3(i*.0014,.00108,0),new T.Vector3(i*.0008,.0003,.0038)]);M(g,new T.TubeGeometry(c,10,.00019,5), '#dbc7a3')}
 }else if(id==='oat'){const a=M(g,new T.SphereGeometry(1,20,12),'#e3ca96');a.scale.set(.0028,.0008,.0040);M(g,new T.CapsuleGeometry(.00026,.0048,3,8),'#be9d68',0,.00075,0).rotation.x=Math.PI/2}
 else{const a=M(g,new T.TorusGeometry(.003,.0014,9,24),'#d5a871');a.rotation.x=Math.PI/2;for(let i=0;i<5;i++){const t=i*Math.PI*2/5;M(g,new T.SphereGeometry(.00045,7,5),'#b78b59',.003*Math.cos(t),.00135,.003*Math.sin(t))}}
 g.scale.setScalar(k);g.traverse(o=>o.raycast=()=>{});return g
}

// Distinct virtual mixed-ration kernels. Shared palette and compact geometry.
export function mixedFeedModel(i){
 const type=i%6;if(type<2)return snackModel(type===0?'seed':'oat');
 const g=new T.Group();g.name='mixed-feed-'+type;
 if(type===2){const a=M(g,new T.SphereGeometry(1,10,7),'#d8b969');a.scale.set(.0019,.0016,.0023)}
 if(type===3){const a=M(g,new T.CapsuleGeometry(.0014,.0033,3,8),'#aa875b');a.rotation.x=Math.PI/2}
 if(type===4){const a=M(g,new T.DodecahedronGeometry(.0025,0),'#858f57');a.scale.y=.62}
 if(type===5){const c=new T.CatmullRomCurve3([new T.Vector3(-.003,0,0),new T.Vector3(-.001,0,.0015),new T.Vector3(.001,0,.002),new T.Vector3(.003,0,0)]);M(g,new T.TubeGeometry(c,8,.0009,5),'#bd955d')}
 return g
}
