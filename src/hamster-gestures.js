import * as T from 'three'
const sat=x=>Math.max(0,Math.min(1,x)),s=(a,b,x)=>{let v=sat((x-a)/(b-a));return v*v*(3-2*v)}
const actions=['cup','gnaw','lickPaws','wipe','ears','flank','lickFur','digLeft','digRight','scoopLeft','scoopRight']
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
// Work on the shared rear keys, before copying them into fur and gestures.
// The source stand includes ~11 degrees of head yaw and ~4.5 of roll.
// Untwist progressively through the neck so both cheeks face forward.
// Fit residual side differences to a shared, mirrored tangent surface,
// rather than copying vertices by index (this is a retopologised mesh).
function balanceStanding(mesh,body){
 const g=mesh.geometry,base=g.attributes.position,normal=g.attributes.normal
 const work=new T.BufferGeometry(),v=V(),u=V(),q=V(),pivot=V(0,2.96,-.44)
 const coords=base.clone(),end=g.morphAttributes.position[7],axis=V(0,0,1),yaw=V(0,1,0)
 work.setIndex(g.index);work.setAttribute('position',coords)
 const pawWeight=p=>s(.85,.17,p.y)*s(-.28,-.88,p.z)*s(.14,.40,Math.abs(p.x))
 for(let i=0;i<base.count;i++){
  u.fromBufferAttribute(base,i).add(mesh.position);q.fromBufferAttribute(end,i).add(u)
  const h=body?s(1.97,2.94,q.y)*(1-pawWeight(u)):1
  v.copy(q).sub(pivot).applyAxisAngle(axis,.079).applyAxisAngle(yaw,.198).add(pivot)
  v.x+=.078
  q.lerp(v,h)
  if(body){
   const side=Math.abs(q.x)
   const cheek=Math.exp(-(((side-.74)/.33)**2+((q.y-2.98)/.35)**2+((q.z+.94)/.55)**2))*(1-pawWeight(u))
   q.z-=.066*cheek;q.y-=.031*cheek
   const w=s(.21,.61,q.y)*(1-s(1.85,2.44,q.y))*s(.48,1.1,side)*(1-pawWeight(u))
   const rx=1.48*Math.sqrt(Math.max(.2,1-((q.y-1.26)/1.44)**2))
   const span=rx*Math.sqrt(Math.max(.1,1-((q.z-.16)/1.40)**2))
   q.x+=w*.82*(Math.sign(q.x)*span-q.x)
  }
  coords.setXYZ(i,q.x,q.y,q.z)
 }
 if(body){
  const key=(x,y,z)=>x*16384+y*128+z,grid=new Map(),cell=.12,n=base.count
  const deltas=new Float32Array(n)
  for(let i=0;i<n;i++){
   v.fromBufferAttribute(coords,i)
   const k=key(Math.floor(v.x/cell),Math.floor(v.y/cell),Math.floor(v.z/cell))
   if(!grid.has(k))grid.set(k,[]);grid.get(k).push(i)
  }
  work.computeVertexNormals()
  const normals=work.attributes.normal
  for(let i=0;i<n;i++){
   v.fromBufferAttribute(coords,i);if(v.y<.18)continue
   v.x=-v.x;const a=Math.floor(v.x/cell),b=Math.floor(v.y/cell),c=Math.floor(v.z/cell)
   u.fromBufferAttribute(normals,i);u.x=-u.x;let sum=0,w=0
   for(let x=a-1;x<=a+1;x++)for(let y=b-1;y<=b+1;y++)for(let z=c-1;z<=c+1;z++){
    const bucket=grid.get(key(x,y,z));if(!bucket)continue
    for(const j of bucket){
     q.fromBufferAttribute(coords,j).sub(v);const dd=q.lengthSq();if(dd>.0144)continue
     const d=q.dot(u);q.fromBufferAttribute(normals,j);if(q.dot(u)<.76)continue
     const k=(1-dd/.0144)**2/(.0004+dd);sum+=k*d;w+=k
    }
   }
   if(w)deltas[i]=T.MathUtils.clamp(.5*sum/w,-.046,.046)*s(.18,.46,v.y)
  }
  for(let i=0;i<n;i++){v.fromBufferAttribute(coords,i).addScaledVector(u.fromBufferAttribute(normals,i),deltas[i]);coords.setXYZ(i,v.x,v.y,v.z)}
 }
 const correction=coords.array.slice()
 for(let i=0;i<base.count;i++){
  v.fromBufferAttribute(coords,i).sub(mesh.position).sub(u.fromBufferAttribute(base,i)).sub(q.fromBufferAttribute(end,i))
  v.toArray(correction,i*3)
 }
 for(let k=2;k<8;k++){
  const mix=s(1,7,k),t=g.morphAttributes.position[k],tn=g.morphAttributes.normal[k]
  for(let i=0;i<t.array.length;i++){t.array[i]+=mix*correction[i];coords.array[i]=base.array[i]+t.array[i]}
  work.computeVertexNormals()
  for(let i=0;i<t.array.length;i++)tn.array[i]=work.attributes.normal.array[i]-normal.array[i]
 }
 work.dispose()
}

// Pose correctives in the character's own GLB frame. Their common support
// is the original standing key. All shells and grooming strands inherit them.
// Keep the original roll into bed, then rest the nose over the midline.
// Work in the common character frame so the ears, eyelids and muzzle follow the face.
function levelSleep(mesh,body){
 const g=mesh.geometry,base=g.attributes.position,work=new T.BufferGeometry(),point=V(),tmp=V(),anchor=V(),xAxis=V(1,0,0)
 work.setIndex(g.index);const coords=base.clone();work.setAttribute('position',coords)
 for(const [end,angle,dx,y,z] of [[23,.016,.018,.72,-1.69],[31,.319,.09,2.165,-1.315]]){
  const t=g.morphAttributes.position[end],delta=new Float32Array(base.array.length)
  const rot=new T.Quaternion().setFromUnitVectors(V(Math.cos(angle),-Math.sin(angle),end===31?-.063:.014).normalize(),xAxis)
  anchor.set(-dx,y,z)
  for(let i=0;i<base.count;i++){
   point.fromBufferAttribute(base,i).add(mesh.position).add(tmp.fromBufferAttribute(t,i))
   const h=body?s(-.27,-1.14,point.z)*(end===31?s(.32,1.39,point.y):1):1
   tmp.copy(point).sub(anchor).applyQuaternion(rot).add(anchor)
   tmp.x+=dx-(end===31?-.122*s(2.16,2.60,point.y):0)
   tmp.sub(point).multiplyScalar(h)
   if(body&&end===31){
    const w=s(.25,.86,point.y)*(1-s(1.22,1.89,point.y))*s(.85,1.38,Math.abs(point.x))*s(-1.15,.04,point.z)
    tmp.x-=point.x*.049*w
   }
   tmp.toArray(delta,i*3)
  }
  for(let k=end-4;k<=end;k++){
   const amount=s(end-5,end,k),a=g.morphAttributes.position[k].array,b=g.morphAttributes.normal[k].array
   for(let i=0;i<a.length;i++){a[i]+=amount*delta[i];coords.array[i]=base.array[i]+a[i]}
   work.computeVertexNormals()
   for(let i=0;i<a.length;i++)b[i]=work.attributes.normal.array[i]-g.attributes.normal.array[i]
  }
 }
 work.dispose()
}
export function authorGestures(group){
 group.traverse(mesh=>{
  const g=mesh.geometry;if(!g?.morphAttributes.position||g.morphAttributes.position.length!==52)return
  const base=g.attributes.position,normal=g.attributes.normal,body=mesh.name.startsWith('New_awake'),eye=mesh.name.startsWith('Almond_eye')
  balanceStanding(mesh,body);levelSleep(mesh,body)
  const ref=g.morphAttributes.position[7],q=V(),p=V(),scratch=new T.BufferGeometry()
  scratch.setIndex(g.index)
  for(const [j,name] of actions.entries()){
   const coords=base.clone(),wash=j>=2&&j<=4,lick=j>=5,bite=j===1
   for(let i=0;i<base.count;i++){
    p.fromBufferAttribute(base,i).add(mesh.position)
    q.fromBufferAttribute(ref,i).add(p)
    const {x,y,z}=p,side=Math.sign(x)||1
    const paw=body?s(.85,.17,y)*s(-.28,-.88,z)*s(.14,.40,Math.abs(x)):0
    if(j>=7){
     q.copy(p)
     const near=(side===1)===(j%2===1), extend=j<9
     // Opposite paws lift, reach and rake backwards in alternation.
     if(paw>0&&near){
      q.z+=paw*(extend?-.46:.21)
      q.y+=paw*(extend?.145:.008)
      q.x+=side*paw*(extend?-.04:.058)
     }
     const shoulder=s(.12,.56,y)*s(-.28,-.94,z)
     q.y-=.031*shoulder
     q.sub(mesh.position);coords.setXYZ(i,q.x,q.y,q.z);continue
    }
    const head=body?s(lick?1.93:2.22,lick?3.15:2.91,q.y)*(1-paw):1
    const pitch=lick?(j===5?-.39:-.49):wash?-.12: bite?-.094:-.025
    const turn=lick?.65:.198
    const local=q.clone().sub(V(0,2.96,-.44))
    local.applyAxisAngle(V(1,0,0),pitch).applyAxisAngle(V(0,1,0),turn-.198)
    if(eye && j>=3)local.y=.55+(local.y-.55)*.66
    local.add(V(lick?-.02:0,lick?2.75:2.96,-.44))
    if(bite&&body)local.x*=1+.041*Math.exp(-((local.y-3.06)**2+(local.z+1.04)**2)*5)
    q.lerp(local,head)
    if(paw>0){
     const [dx,dy,dz]=[[.187,2.79,-1.69],[.163,2.805,-1.62],[.215,2.86,-1.69],[.39,3.19,-1.655],[.68,3.4,-1.45],[.54,2.23,-1.10],[.56,2.19,-1.08]][j]
     const arm=s(.13,.74,y)
     const joint=V(side*(dx+(Math.abs(x)-.566)*.9+arm*(.65-dx)),dy-(z+1.35)*.84-.40*(y-.07)+arm*(2.48-dy),dz-(y-.07)*.52+arm*(-.57-dz))
     joint.z-=Math.sin(arm*Math.PI)*(wash?.31:.16)
     if(lick&&side<0)joint.y-=.07
     q.lerp(joint,paw)
    }
    q.sub(mesh.position);coords.setXYZ(i,q.x,q.y,q.z)
   }
   scratch.setAttribute('position',coords);scratch.computeVertexNormals()
   const n=scratch.attributes.normal.clone()
   for(let i=0;i<coords.array.length;i++){coords.array[i]-=base.array[i];n.array[i]-=normal.array[i]}
   coords.name=n.name=name;g.morphAttributes.position.push(coords);g.morphAttributes.normal.push(n)
   mesh.morphTargetDictionary[name]=52+j;mesh.morphTargetInfluences.push(0)
  }
  scratch.dispose()
 })
}
export function gesture(body,p,state){
 if(state.sleep>.001||p.walking)return
 if(p.phase==='perform'&&state.rear<.001&&state.gait<.001&&['dig','sandpit','burrow'].includes(p.behavior)){
  const a=p.actionTime||0,amp=s(0,.28,a),cycle=(a*2.35%1)*4
  const w=body.morphTargetInfluences,seq=[59,61,60,62,59],k=Math.floor(cycle),t=s(0,1,cycle-k)
  w[seq[k]]=amp*(1-t);w[seq[k+1]]=amp*t;return
 }
 if(state.rear<.7)return
 const w=body.morphTargetInfluences,a=p.actionTime??0
 let strength=s(.70,.99,state.rear),i=0,j=1,t=0
 if(p.behavior==='hand-feed'){
  strength*=s(1.96,3.10,p.clock)*(1-s(6.85,7.17,p.clock))
  t=p.chomp||0
 }else if(p.phase==='perform'&&['wash','groom'].includes(p.behavior)){
  const wash=p.behavior==='wash',limit=wash?2.7:3.2
  strength*=s(.22,.72,a)*(1-s(limit-.44,limit,a))
  if(wash||a<1.43){
   const v=((a+.08)%.72)/.72
   const key=v<.22?0:v<.54?2*s(.22,.54,v):2*(1-s(.54,1,v))
   i=2+Math.floor(key);j=Math.min(4,i+1);t=key%1
  }else{
   i=5;j=6;t=.5-.5*Math.cos((a-1.43)*15.4)
   strength*=s(1.43,1.93,a)
  }
  if(!wash&&a<1.43)strength*=1-s(1.22,1.43,a)
 }else if(p.eating&&p.phase==='perform'){t=.5-.5*Math.cos(a*16)}
 else return
 strength=Math.min(strength,w[7]);w[7]-=strength;w[52+i]+=strength*(1-t);w[52+j]+=strength*t
}
// The far end, breadth and depth stay fixed. A bite replaces just the
// leading surface with a scalloped, capped cut. The paws then regrip.
const times=[4.15,4.53,4.94,5.47,5.87,6.33,6.75]
export function chew(t){
 let pulse=0,n=0
 for(const at of times){pulse+=s(at-.18,at,t)*(1-s(at,at+.145,t));if(t>=at)n++}
 return {pulse,n,reach:s(3.14,3.92,t),feed:times.reduce((v,a)=>v+s(a,a+.14,t),0)}
}
export function biteGeometry(seed,tipFactor,bites){
 const geo=seed.geometry,vertex=geo.attributes.position
 if(geo.userData.count===bites)return
 if(!geo.userData.whole)geo.userData.whole=vertex.array.slice()
 const source=geo.userData.whole
 for(let i=0;i<vertex.count;i++){
  const x=source[i*3],y=source[i*3+1],z=source[i*3+2]
  const edge=tipFactor-(tipFactor+1)*bites/7
  vertex.setX(i,bites?Math.min(x,edge+.045*Math.cos(8*y+2.1*bites)+.035*Math.sin(7*z)):x)
 }
 geo.userData.count=bites;vertex.needsUpdate=true;geo.computeVertexNormals()
}


// A short flexible lick follows the existing lip mesh. The pad curls
// against a nearby point of the animated chest rather than world space.
const tongueMat=new T.MeshStandardMaterial({color:'#de8a84',roughness:.51})
const tongueGeo=new T.SphereGeometry(1,12,9)
export function groomContact(r,p,lip,nose){
 if(r.tongue)r.tongue.visible=false
 if(p.behavior!=='groom'||p.phase!=='perform'||p.walking||!p.actionTime)return
 const phase=p.actionTime-1.43, w=r.body.morphTargetInfluences
 if(phase<=0||w[57]+w[58]<.72)return
 const lick=s(.04,.96,.5-.5*Math.cos(phase*15.4))
 if(lick<.04)return
 if(!r.tongue){
  const m=new T.Mesh(tongueGeo,tongueMat)
  m.name='grooming tongue';m.layers.mask=r.body.layers.mask;m.userData.sharedGeometry=true
  m.visible=false;m.scale.setScalar(.00001);r.root.add(m);r.tongue=m
 }
 const start=lip.clone().lerp(nose,.28),target=V(),u=V(),b=r.body
 const pos=b.geometry.attributes.position
 let best=Infinity
 for(let i=0;i<pos.count;i+=2){
  if(pos.getZ(i)<-.66||pos.getY(i)>1.26||pos.getX(i)>.05)continue
  b.getVertexPosition(i,u).add(b.position)
  if(u.y>start.y-.018)continue
  const d=u.distanceToSquared(start)
  if(d<best){best=d;target.copy(u)}
 }
 if(best>.15||best<.0001)return
 const delta=target.sub(start)
 const len=Math.min(.17,delta.length())*lick
 const m=r.tongue;delta.normalize()
 m.visible=true;m.position.copy(start).addScaledVector(delta,.42*len)
 m.quaternion.setFromUnitVectors(V(0,1,0),delta)
 m.scale.set(.044*lick,.58*len+.02,.039*lick)
}
