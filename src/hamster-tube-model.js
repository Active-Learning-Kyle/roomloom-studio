import * as T from 'three'
import {TUBE,TUBE_LENGTH,TUBE_TRAVEL_LENGTH,TUBE_SEGMENTS,tubeFrame,tubeTravelPose} from './hamster-tube-route.js'
const V=a=>new T.Vector3(...a),basis=f=>new T.Matrix4().makeBasis(V(f.right),V(f.up),V(f.tangent))
export function virtualTubeModel(){
 const g=new T.Group();g.name='complete-hollow-tunnel';g.userData.routeLength=TUBE_LENGTH
 // One continuous double-wall shell, with annular rims but no end caps
 // spanning the bore. The exact movement centerline creates the mesh.
 const pos=[],indices=[],n=180,m=32,stride=(n+1)*m
 for(const radius of [TUBE.outer,TUBE.inner])for(let i=0;i<=n;i++){
  const f=tubeFrame(TUBE_LENGTH*i/n)
  for(let j=0;j<m;j++){const a=j/m*Math.PI*2,c=Math.cos(a),s=Math.sin(a);pos.push(...f.center.map((v,k)=>v+radius*(c*f.right[k]+s*f.up[k])))}
 }
 for(let layer=0;layer<2;layer++)for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const a=layer*stride+i*m+j,b=layer*stride+i*m+(j+1)%m,c=a+m,d=b+m
  if(layer===0)indices.push(a,b,c,b,d,c);else indices.push(a,c,b,b,c,d)
 }
 for(const i of [0,n])for(let j=0;j<m;j++){
  const a=i*m+j,b=i*m+(j+1)%m,c=a+stride,d=b+stride
  if(i===0)indices.push(a,c,b,b,c,d);else indices.push(a,b,c,b,d,c)
 }
 const shellGeo=new T.BufferGeometry();shellGeo.setAttribute('position',new T.Float32BufferAttribute(pos,3));shellGeo.setIndex(indices);shellGeo.computeVertexNormals()
 const acrylic=new T.MeshStandardMaterial({color:'#f0e7f4',transparent:true,opacity:.095,roughness:.15,depthWrite:false,side:T.DoubleSide})
 const shell=new T.Mesh(shellGeo,acrylic);shell.name='open-bore acrylic tube';g.add(shell)
 // Lavender-ivory connectors outside the clear bore. A ring cannot cap it.
 const cuffMat=new T.MeshStandardMaterial({color:'#c7a66c',metalness:.46,roughness:.34});let at=0;const seams=[0]
 for(const p of TUBE_SEGMENTS){at+=p.length;seams.push(at)}
 const cuffGeo=new T.TorusGeometry(TUBE.outer+.00025,.00155,10,40)
 const cream=new T.MeshStandardMaterial({color:'#e5cda7',roughness:.44}),bandGeometry=new T.CylinderGeometry(TUBE.outer+.0009,TUBE.outer+.0009,.0048,40,1,true);bandGeometry.rotateX(Math.PI/2)
 for(const d of [...seams,.31,.37,.44]){
  const f=tubeFrame(Math.max(0,Math.min(TUBE_LENGTH,d))),B=basis(f).setPosition(V(f.center))
  const band=new T.Mesh(bandGeometry.clone().applyMatrix4(B),cream);band.name='open cream tunnel collar band';g.add(band)
  for(let shift of [-.0024,.0024]){const geo=cuffGeo.clone().translate(0,0,shift).applyMatrix4(B),o=new T.Mesh(geo,cuffMat);o.name='open tunnel coupler';g.add(o)}
 }
 bandGeometry.dispose()
 cuffGeo.dispose()
 // A continuous subtle tread/ramp follows the same support frame used by
 // the animals. Its width is small, leaving the open bore clearly visible.
 const treadPos=[],treadIndex=[],N=180
 for(let i=0;i<=N;i++){
  const f=tubeTravelPose(TUBE_TRAVEL_LENGTH*i/N)
  for(const sign of [-1,1])treadPos.push(...f.foot.map((v,k)=>v+sign*.014*f.right[k]-.0015*f.up[k]))
  if(i<N){let a=i*2;treadIndex.push(a,a+1,a+2,a+1,a+3,a+2)}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(treadPos,3));geo.setIndex(treadIndex);geo.computeVertexNormals()
 const tread=new T.Mesh(geo,new T.MeshStandardMaterial({color:'#e1d7c7',transparent:true,opacity:.48,side:T.DoubleSide,roughness:.82,depthWrite:false}));tread.name='connected access ramps and inner tread';g.add(tread)
 const count=35,grips=new T.InstancedMesh(new T.BoxGeometry(.027,.002,.0055),new T.MeshStandardMaterial({color:'#d8cfc1',transparent:true,opacity:.56,roughness:.85}),count),d=new T.Object3D()
 for(let i=0;i<count;i++){const f=tubeTravelPose((i+.5)*TUBE_TRAVEL_LENGTH/count);d.position.copy(V(f.foot)).addScaledVector(V(f.up),-.0012);d.quaternion.setFromRotationMatrix(basis(f));d.updateMatrix();grips.setMatrixAt(i,d.matrix)}
 grips.name='tunnel traction ridges';g.add(grips);return g
}
