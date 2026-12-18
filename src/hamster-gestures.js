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
 if(p.phase==='perform'&&state.rear<.001&&state.gait<.001&&['dig','sandpit','sandbath','burrow'].includes(p.behavior)){
  const a=p.actionTime||0,amp=s(0,p.behavior==='burrow'?.28:.14,a),cycle=(a*(p.behavior==='burrow'?2.35:p.behavior==='sandbath'?1.24:1.72)%1)*4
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
// The release GLB already contains the gesture targets. Fit its lower
// muzzle and flex the wrists once, before creating fur shells and LODs.
export function fitFeedingPose(group){
 let body
 group.traverse(m=>{if(m.name.startsWith('New_awake'))body=m})
 if(!body||body.geometry.userData.muzzleFit||body.morphTargetDictionary.cup!==52)return
 const g=body.geometry,base=g.attributes.position
 const lips=['Lip_crease_-1','Lip_crease_1'].map(n=>group.getObjectByName(n))
 if(!lips.every(Boolean))return
 const originalStand=g.morphAttributes.position[7].clone()
 const work=new T.BufferGeometry(),pos=base.clone(),v=V(),b=V(),rear=V(),delta=V()
 work.setIndex(g.index);work.setAttribute('position',pos)
 const tip=V(),ray=new T.Ray(V(),V(0,0,1))
 const index=g.index.array
 for(const k of [2,3,4,5,6,7,52,53,54,55,56]){
  const target=g.morphAttributes.position[k],normal=g.morphAttributes.normal[k]
  const strength=k<8?s(1,7,k):1
  for(let i=0;i<base.count;i++){
   b.fromBufferAttribute(base,i).add(body.position)
   rear.fromBufferAttribute(originalStand,i).add(b)
   v.fromBufferAttribute(target,i).add(b)
   const paw=s(.85,.17,b.y)*s(-.28,-.88,b.z)*s(.14,.40,Math.abs(b.x))
   // Add the missing chin in the local head frame. Use the standing
   // reference even when the head is angled for a bite.
   const chin=.145*strength*(1-paw)*s(2.46,2.91,rear.y)*s(3.16,2.97,rear.y)*s(-.98,-1.34,rear.z)*s(.60,.09,Math.abs(rear.x))
   if(k<=7)v.z-=chin
   else{
    delta.set(0,0,-chin).applyAxisAngle(X,k>=57?(k===57?-.39:-.49):k>=54?-.12:k===53?-.094:-.025)
    if(k>=57)delta.applyAxisAngle(Y,.452)
    v.add(delta)
    if(paw>0&&k<=56){
     // The baked grip reversed the depth of the digits and flattened
     // the palm. Restore its thickness and curl the fingertips inward.
     const wrist=paw*s(.49,.16,b.y),finger=s(-1.07,-1.52,b.z)
     v.z+=wrist*((b.y-.13)*1.56+.019+(k<55?.069:.018)*finger)
     v.y+=wrist*(.27*(b.y-.09)+(k===53?-.062:k===52?.038:-.009)*finger)
     v.x+=Math.sign(b.x)*wrist*(k===53?.016:.003)
    }
   }
   pos.setXYZ(i,v.x,v.y,v.z)
   v.sub(b);target.setXYZ(i,v.x,v.y,v.z)
  }
  work.computeVertexNormals()
  for(let i=0;i<normal.array.length;i++)normal.array[i]=work.attributes.normal.array[i]-g.attributes.normal.array[i]
  // Seat the mouth ribbon on the deformed skin. Preserve its small
  // round cross-section by translating each whole ring together.
  const dir=ray.direction;dir.set(0,0,1)
  if(k>=57)dir.applyAxisAngle(Y,.452)
  const a=V(),c=V(),d=V(),p=V(),pt=V()
  const faces=[]
  for(let j=0;j<index.length;j+=3){
   a.fromBufferAttribute(pos,index[j])
   if(a.y>1.5&&a.z<-.55&&Math.abs(a.x)<1.12)faces.push(j)
  }
  for(const lip of lips){
   const geo=lip.geometry,src=geo.attributes.position,t=geo.morphAttributes.position[k]
   for(let i=0;i<src.count;i+=9){
    p.set(0,0,0)
    for(let j=i;j<i+9;j++)p.add(pt.fromBufferAttribute(src,j)).add(pt.fromBufferAttribute(t,j))
    p.multiplyScalar(1/9).add(lip.position)
    ray.origin.copy(p).addScaledVector(dir,-.28)
    let near=Infinity
    for(const j of faces){
     a.fromBufferAttribute(pos,index[j]);if(Math.abs(a.y-p.y)>.28||Math.abs(a.x-p.x)>.37)continue
     if(ray.intersectTriangle(a,c.fromBufferAttribute(pos,index[j+1]),d.fromBufferAttribute(pos,index[j+2]),false,tip))near=Math.min(near,tip.distanceTo(ray.origin))
    }
    if(!Number.isFinite(near)||Math.abs(near-.28)>.19)continue
    for(let j=i;j<i+9;j++){
     pt.fromBufferAttribute(t,j).addScaledVector(dir,near-.282)
     t.setXYZ(j,pt.x,pt.y,pt.z)
    }
   }
  }
 }
 work.dispose();settlePoses(group,body);g.userData.muzzleFit=true
}
const X=V(1,0,0),Y=V(0,1,0)

// Apply the same spatial map to facial features and skin. In particular,
// a groom used to rotate the nose rigidly but barely rotate its support.
function settlePoses(group,body){
 const p=V(),b=V(),q=V(),moved=V(),origin=V(0,2.73,-.37)
 const meshes=[]
 group.traverse(m=>{if(m.geometry?.morphAttributes.position?.length===63)meshes.push(m)})
 for(const mesh of meshes){
  const g=mesh.geometry,base=g.attributes.position,positions=g.morphAttributes.position
  const temp=new T.BufferGeometry(),pos=base.clone()
  temp.setIndex(g.index);temp.setAttribute('position',pos)
  // Derive the two head dips from the corrected neutral upright pose.
  for(const k of [57,58,52,53,54,55,56,2,3,4,5,6,7,19,20,21,22,23,27,28,29,30,31]){
   const target=positions[k],normal=g.morphAttributes.normal[k]
   for(let i=0;i<base.count;i++){
    b.fromBufferAttribute(base,i).add(mesh.position)
    p.fromBufferAttribute(target,i).add(b)
    if(k===57||k===58){
     p.fromBufferAttribute(positions[7],i).add(b)
     const h=s(1.89,2.84,p.y),dip=k===58
     moved.copy(p).sub(origin).applyAxisAngle(X,dip?-.42:-.29).applyAxisAngle(Y,dip?.17:.13).add(origin)
     moved.y-=dip?.17:.115
     p.lerp(moved,h*(.15+.85*s(1.1,-.18,p.z)))
     const pad=mesh===body?s(.70,.17,b.y)*s(-.28,-.88,b.z)*s(.14,.40,Math.abs(b.x)):0
     p.z-=.13*pad;p.x*=1-.20*pad;p.y+=.015*pad
    }
    if(k<=7||k>=52){
     const a=k>7?1:s(2,7,k),height=p.y
     const weight=s(.48,1.25,Math.abs(p.x))
     // A broad arc across rib cage and haunches, with a narrower base.
     const bottom=s(1.32,.11,height)
     const shoulder=s(.48,1.9,height)*s(3.18,2.32,height)
     p.x*=1+a*(.043*shoulder*weight-.116*bottom-.052*weight*Math.exp(-(((height-1.99)/.46)**2))+.023*s(2.41,3.20,height))
     p.y+=a*(.066*s(1.05,.29,height)*s(.49,1.23,Math.abs(p.x))-.082*s(.06,.79,height))
     p.z+=a*(.026-.25*((height-1.32)**2))*s(.55,1.52,p.z)*s(2.78,1.88,height)
     if(k>=52&&k<=54&&mesh===body){
      const weight=s(.46,.15,b.y)*s(-.65,-1.22,b.z)*s(.12,.41,Math.abs(b.x))
      p.x+=weight*Math.sign(b.x)*(.037-.055*s(-1.13,-1.48,b.z))
      p.y-=weight*.023*Math.abs(b.x)
     }
    }else if(k<=23){
     // Lift the muzzle, leaving the tucked paws and the belly grounded.
     const a=s(18,23,k),head=s(-.29,-1.49,p.z)
     p.y+=a*head*(.116*s(.01,.28,p.y)+.076*s(.68,1.47,p.y))
     p.z-=a*head*(.084*s(.08,.42,p.y)*s(1.41,.81,p.y))
     p.x*=1+a*.045*head*s(.04,.42,p.y)
     const lumbar=s(-1.23,-.16,p.z)
     const weight=s(.74,1.87,p.y)
     const dome=1.91-.285*(p.z-.14)**2
     p.y+=a*lumbar*weight*.71*(dome-p.y)
     p.y-=a*.055*s(.04,.50,p.y)*s(1.72,.74,p.y)
     p.x*=1+a*.059*s(.05,.46,p.y)*s(1.48,.55,p.y)
     p.z+=a*s(.83,1.87,p.z)*(.03-.32*((p.y-.82)**2))
     const rim=1.85-.69*((p.y-.79)**2)-.47*p.x*p.x
     p.z+=a*.64*s(1.02,1.74,p.z)*s(.02,.23,p.y)*s(1.56,1.18,p.y)*(rim-p.z)
    }else{
     const a=s(26,31,k),head=s(-.38,-1.23,p.z)
     const lift=s(.03,.78,p.y)
     // Uncurl the neck against the floor and let the feet rest inward.
     p.z+=a*(.115*s(.39,1.59,p.z)-.265*head*lift)
     p.y-=a*(.21*head+.18)*lift
     p.x-=a*.07*head*lift
     // A broad contact patch and a soft flank displaced toward the
     // floor. The easing starts during the roll, rather than at its end.
     const flank=s(.01,.64,p.y)*s(1.79,.58,p.y)
     p.x*=1+a*.057*flank
     p.y-=a*.135*head*lift
     p.y+=a*.13*s(1.43,2.16,p.y)*s(-1.76,-1.06,p.z)*s(-.22,-.72,p.z)*s(.14,.48,Math.abs(p.x))
     p.y*=1-a*.68*s(.63,.005,p.y)
     p.z-=a*.07*head*flank
     if(mesh.name.startsWith('Soft_pinna')){
      const side=Math.sign(p.x)
      p.x+=a*(side>0?-.064:.003)
      p.z+=a*(side>0?.083:-.018)
     }
     if(mesh===body){
      const fore=s(.54,.12,b.y)*s(-.35,-.96,b.z)*s(.12,.45,Math.abs(b.x))
      const hind=s(1.33,1.94,p.y)*s(.28,.81,p.z)*s(.32,.74,Math.abs(p.x))
      p.x*=1-a*(.22*fore+.14*hind)
      p.z-=a*(.155*fore+.068*hind)
      p.y-=a*(.104*fore+.08*hind)
     }
    }
    p.sub(mesh.position);pos.setXYZ(i,p.x,p.y,p.z);p.sub(q.fromBufferAttribute(base,i))
    target.setXYZ(i,p.x,p.y,p.z)
   }
   if(mesh===body){
    if(k===23||k===31||k===22||k===30||k===7||k>=52){
     smoothContour(pos,g,mesh.position,k)
     for(let j=0;j<target.array.length;j++)target.array[j]=pos.array[j]-base.array[j]
    }
    temp.computeVertexNormals()
    for(let j=0;j<normal.array.length;j++)normal.array[j]=temp.attributes.normal.array[j]-g.attributes.normal.array[j]
   }
  }
  temp.dispose()
 }
 fitClosedEyes(body,group)
}
function fitClosedEyes(body,group){
 const tri=body.geometry.index.array,skin=body.geometry,hit=V(),ray=new T.Ray(V(),V(0,0,1))
 const p=V(),a=V(),b=V(),c=V(),d=V()
 const coords=skin.attributes.position.clone()
 for(const k of [23,31]){
  const back=k===31,faces=[]
  for(let j=0;j<coords.array.length;j++)coords.array[j]=skin.attributes.position.array[j]+skin.morphAttributes.position[k].array[j]
  for(let j=0;j<tri.length;j+=3){
   a.fromBufferAttribute(coords,tri[j]).add(body.position)
   if(a.z<-.96&&Math.abs(a.x)<1.15)faces.push(j)
  }
  for(const side of [-1,1]){
   const eye=group.getObjectByName('Almond_eye_'+side)
   const g=eye.geometry,base=g.attributes.position,t=g.morphAttributes.position[k]
   const sign=back?-side:side,limits=new T.Box3()
   for(let i=0;i<base.count;i++)limits.expandByPoint(p.fromBufferAttribute(base,i).add(d.fromBufferAttribute(t,i)).add(eye.position))
   const mid=limits.getCenter(V()),span=limits.getSize(V())
   const samples=[]
   ray.direction.set(-sign*.52,back?-.86:-.23,back?.17:.85).normalize()
   for(let i=0;i<=24;i++){
    const u=i/12-1
    p.set(sign*((back?.66:.625)+(back?.126:.148)*u),back?1.61-.11*u+.018*(1-u*u):.83+.088*u+.024*(1-u*u),back?-1.55:-1.77)
    ray.origin.copy(p).addScaledVector(ray.direction,-.34)
    let near=Infinity
    for(const j of faces){
     a.fromBufferAttribute(coords,tri[j]).add(body.position);if(Math.abs(a.x-p.x)>.42)continue
     if(ray.intersectTriangle(a,b.fromBufferAttribute(coords,tri[j+1]).add(body.position),c.fromBufferAttribute(coords,tri[j+2]).add(body.position),false,hit))near=Math.min(near,hit.distanceTo(ray.origin))
    }
    samples.push(Number.isFinite(near)?ray.at(near-.018,V()):p.clone())
   }
   const box=new T.Box3().setFromBufferAttribute(base),center=box.getCenter(V()),size=box.getSize(V())
   for(let i=0;i<base.count;i++){
    a.fromBufferAttribute(base,i);p.copy(a).add(d.fromBufferAttribute(t,i)).add(eye.position)
    const u=Math.max(0,Math.min(24,(.5+sign*(p.x-mid.x)/span.x)*24)),l=Math.min(23,Math.floor(u))
    b.copy(samples[l]).lerp(samples[l+1],u-l)
    b.y+=.026*(a.y-center.y)/size.y
    b.z+=.025*(a.z-center.z)/size.z
    b.sub(p)
    for(let m=k-1;m<=k;m++){
     const w=g.morphAttributes.position[m]
     c.fromBufferAttribute(w,i).addScaledVector(b,m===k?1:.35)
     w.setXYZ(i,c.x,c.y,c.z)
    }
   }
  }
 }
}

// Average only the broad trunk, never the line of the lips or the digits.
// Use the bind position to weld duplicated UV seam vertices.
function smoothContour(pos,g,offset,k){
 const n=pos.count,src=g.attributes.position,idx=g.index.array
 const map=new Map(),links=new Uint32Array(n),alpha=new Float32Array(n)
 const a=new Float32Array(n*4),v=V(),b=V()
 for(let i=0;i<n;i++){
  b.fromBufferAttribute(src,i)
  const key=Math.round(b.x*10000)*1e10+Math.round(b.y*10000)*1e5+Math.round(b.z*10000)
  if(!map.has(key))map.set(key,i)
  links[i]=map.get(key)
  b.add(offset);v.fromBufferAttribute(pos,i).add(offset)
  if(k===23||k===22)alpha[i]=s(-1.04,-.30,v.z)*s(.04,.38,v.y)*(k===23?.49:.22)
  else if(k===31||k===30)alpha[i]=s(-1.36,-.82,v.z)*s(.03,.40,v.y)*s(1.87,1.36,v.y)*(k===31?.41:.22)
  else alpha[i]=s(.10,.67,v.y)*s(2.8,2.16,v.y)*s(-1.02,-.19,v.z)*.44
 }
 for(let pass=0;pass<12;pass++){
  a.fill(0)
  for(let j=0;j<idx.length;j+=3){
   for(let x=0;x<3;x++){
    const i=idx[j+x],p=links[i]*4,h=idx[j+(x+1)%3]*3
    if(alpha[i]===0)continue
    a[p]+=pos.array[h];a[p+1]+=pos.array[h+1];a[p+2]+=pos.array[h+2];a[p+3]++
   }
  }
  for(let i=0;i<n;i++){
   const p=links[i]*4
   if(!alpha[i]||!a[p+3])continue
   for(let j=0;j<3;j++)pos.array[3*i+j]+=alpha[i]*(a[p+j]/a[p+3]-pos.array[3*i+j])
  }
 }
}
