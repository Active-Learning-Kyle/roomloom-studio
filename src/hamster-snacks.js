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
