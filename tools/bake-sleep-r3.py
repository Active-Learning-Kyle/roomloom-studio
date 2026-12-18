"""Run from checkout root after node tools/bake-hamster-poses.mjs. Requires numpy and scipy.
Only edits the later C/D targets of the R2 avatar in the local test lanes. No runtime cost.
"""
import numpy as np,json,gzip,struct,os
from pathlib import Path
folder=Path('docs/cozy-model-preview')
def read(src):
 a=np.stack([np.frombuffer(gzip.decompress(Path(src+str(i)+'.bin').read_bytes()),dtype='u1').cumsum(dtype='u1') for i in range(4)],axis=1)
 return bytearray(a.tobytes())
raw=read(str(folder/'coat24-r31pose-'))
import hashlib
if hashlib.sha256(raw).hexdigest()!='ec4a4f2ab428df774ad893ed21ba67dce82c09762bae4389e2fb2ca8f5d9273c':
 raise ValueError('Expected unmodified Cozy31 R2 lanes from bake-hamster-poses.mjs')
size=struct.unpack_from('<I',raw,12)[0]
doc=json.loads(raw[20:20+size])
def buf(i):
 a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']]
 return np.frombuffer(raw,offset=28+size+v.get('byteOffset',0)+a.get('byteOffset',0),dtype={5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']],count=a['count']*(3 if a['type']=='VEC3' else 1)).reshape(-1,3)
nodes=[n for n in doc['nodes'] if 'mesh'in n]
def pr(n):return doc['meshes'][n['mesh']]['primitives'][0]
def loc(n,k=-1):
 p=pr(n)
 a=buf(p['attributes']['POSITION'])+np.array(n.get('translation',[0.,0.,0.]))
 if k>=0:a+=buf(p['targets'][k]['POSITION'])
 return a
body=next(n for n in nodes if n['name'].startswith('New awake') or n['name'].startswith('New_awake'))
B=loc(body);T=buf(pr(body)['indices']).astype(int)
from scipy.sparse import csr_matrix
from scipy.spatial import cKDTree
def s(a,b,x):
 t=np.clip((x-a)/(b-a),0,1)
 return t*t*(3-2*t)
def mix(u,v,t):return u+(v-u)*t[:,None]
def unit(p):return p/np.maximum(np.linalg.norm(p,axis=1,keepdims=True),1.e-12)
def normal(p):
 a,b,c=p[T].transpose(1,0,2); f=np.cross(b-a,c-a); n=np.zeros_like(p)
 for j in range(3):np.add.at(n,T[:,j],f)
 return unit(n)
def update(i,val):
 v=buf(i);v[:]=val
 assert np.isfinite(v).all()
 m=doc['accessors'][i]
 if 'min' in m:
  m['min']=(np.floor(v.astype(float).min(0)*1e6)/1e6).tolist()
  m['max']=(np.ceil(v.astype(float).max(0)*1e6)/1e6).tolist()
_,weld=np.unique(np.round(B,5),axis=0,return_inverse=True)
weld=weld.ravel()
ii=weld[T].ravel();jj=weld[T[:,[1,2,0]]].ravel()
adj=csr_matrix((np.ones(len(ii)),(ii,jj)));adj=adj+adj.T
adj.data[:]=1
adj=adj.multiply(1/np.maximum(1,adj.sum(axis=1))).tocsr()
join=csr_matrix((1/np.bincount(weld)[weld],(weld,np.arange(len(B)))))
def soften(A,count,amount):
 for _ in range(count):A=mix(A,(adj@(join@A))[weld],amount)
 return A
bx,by,bz=B.T
def seat_feature(i, points, skin):
 # The near side of the ear should enter the coat, regardless of head tilt.
 a,b,c=skin[T].transpose(1,0,2)
 n=unit(np.cross(b-a,c-a))
 g=(a+b+c)/3
 near=cKDTree(g).query(points,k=8)[1]
 d=((points[:,None]-g[near])*n[near]).sum(2).mean(1)
 normals=unit(n[near].mean(1))
 if i in [7,8]:
  band=d<np.percentile(d,18)
  shift=np.clip(-.060-np.percentile(d,4),-.116,.093)
  return points+shift*unit(normals[band].mean(0)[None,:])
 if i in [0,1,2,3]:
  gap=.019 if i<2 else .008
  return points+np.clip(gap-d,-.04,.06)[:,None]*normals
 return points
for end in (23,31):
 P=loc(body,end)
 x,y,z=P.T
 prone=end==23
 mid=-.065 if prone else -.22
 H=.63 if prone else .68
 W=1.57 if prone else 1.56
 L=1.91 if prone else 1.99
 R=1.01 if prone else 1.065
 def shell(V):
  d=unit((V-[0,.81 if prone else .90,mid])/[1.42,1.05,1.97])
  u,v,w=d.T
  a=(1-.074*v)*W
  return np.stack((u*a,.145*np.logaddexp(0,(H+R*v)/.145),mid+w*L),axis=1)
 def skull(V):
  x,y,z=V.T
  if prone:
   head=s(-.30,-1.49,z)*s(1.85,1.23,y)
   mask=s(.05,.37,y)
   chin=np.stack((1.066*x,y-.088*s(.05,1.34,y),z-.036*mask),axis=1)
  else:
   head=s(-.03,-.83,z)*s(.42,1.48,y)*(1-.17*s(-1.6,-2.25,z))
   chin=np.stack((x*1.015,y-.192*s(.28,1.4,y)-.16*s(1.84,2.36,y),z-.11*s(1.17,2.33,y)),axis=1)
  return chin,head
 chin,mask=skull(P)
 Q=mix(shell(P),chin,mask)
 if not prone:
  # Flank weight spreads to the shoulder as the back takes the load.
  dome=shell(P)
  dome[:,0]*=.975+.02*s(.9,-1.2,z)
  Q=mix(Q,dome,s(.38,1.12,abs(x))*s(1.72,.84,y))
  Q[:,0]*=1+.053*s(.34,.95,abs(x))*np.exp(-((z+1.28)/.59)**2)
  Q[:,0]*=1-.024*s(-.28,.83,z)
 if prone:
  paw=s(.55,.17,by)*s(.47,.85,abs(bz))*s(.23,.63,abs(bx))
  feet=P.copy(); feet[:,0]*=1.145;feet[:,1]=.005+1.32*(y-.018);feet[:,2]=z*1.08-.13*(z<0)
  Q=mix(Q,feet,paw)
 else:
  fore=s(.76,.16,by)*s(-.26,-.93,bz)*s(.13,.39,abs(bx))
  hind=s(.52,.12,by)*s(.51,.89,bz)*s(.23,.58,abs(bx))*s(.43,.93,z)
  paw=np.maximum(fore,hind)
  feet=P.copy()
  feet[:,1]=np.where(z<0,1.717+1.27*(y-1.99),1.32+(y-1.47)*.94+.065*(z-1.06))
  feet[:,0]=x*(1+.20*fore+.046*hind)
  feet[:,2]=z-.025*fore+.14*hind*(1.055-z)
  Q=mix(Q,feet,paw)
 if not prone:
  # Blend the shoulder and wrist into the upper arc of the rib cage.
  u,v,w=Q.T
  band=s(.90,1.68,v)*s(-1.24,-.7,w)*s(.32,-.1,w)*s(.17,.45,abs(u))
  cap=H+R*np.sqrt(np.maximum(.02,1-(u/(W*.943))**2-((w-mid)/L)**2))
  weight=s(.12,.48,by)*band
  Q[:,1]+=weight*.74*(cap+.07-v)
  Q=soften(Q,8,.55*s(.05,.34,by)*band)
 if not prone:
  Q=soften(Q,12,.54*s(.75,1.23,abs(x))*s(1.47,.79,y))
 Q=soften(Q,15,.55*(1-.94*paw)*(1-mask*.95))
 # Move each detail with its patch of skin without scaling the ears or nose.
 tree=cKDTree(P)
 deltas={}
 for i,n in enumerate(nodes):
  if 'targets' not in pr(n):continue
  V=loc(n,end)
  if n is body:delta=Q-P
  else:
   d,idx=tree.query(V,k=8)
   wt=1/(d+.04)**2
   delta=((Q-P)[idx]*wt[:,:,None]).sum(1)/wt.sum(1)[:,None]
   if i in (7,8):
    delta=np.tile(np.average(delta,weights=1/(d[:,0]+.015)**2,axis=0),(len(V),1))
   if i in (7,8):
    if not prone:
     delta[:,2]+=.043 if i==8 else -.054
     delta[:,1]+=.023 if i==7 else -.027
    delta+=np.array([np.sign(V[:,0].mean())*.04,.045,-.037] if prone else [np.sign(V[:,0].mean())*.055,.087,.025])
   if i in (2,3,6):
    delta=skull(V)[0]-V
    if not prone:delta[:,1]-=.027 if i==6 else .006
   if not prone and i in (2,3,6):
    delta[:,0]+=(.006 if i==6 else -.03)
    delta[:,2]+=(-.027 if i==6 else .03)
   if i in (0,1):
    u=abs(V[:,0])-abs(V[:,0].mean())
    if prone:
     delta[:,1]+=-.34*u+2.4*(u*u-.005)
    else:
     delta[:,2]+=-.34*u+1.13*(u*u-.005)
  deltas[i]=delta
 start=17 if prone else 26
 for k in range(start+1,end+1):
  U=loc(body,k)
  a,_,b=np.linalg.svd((P-P.mean(0)).T@(U-U.mean(0)))
  rot=a@b
  skin=U+s(start,end,k)*(deltas[nodes.index(body)]@rot)
  for i,delta in deltas.items():
   n=nodes[i]; V=loc(n,k)
   dst=V+s(start,end,k)*(delta@rot)
   if n is not body:dst=seat_feature(i,dst,skin)
   tgt=pr(n)['targets'][k]
   update(tgt['POSITION'],dst-loc(n))
   if n is body:update(tgt['NORMAL'],normal(dst)-buf(pr(n)['attributes']['NORMAL']))
 print(end,Q.min(0),Q.max(0))
encoded=json.dumps(doc,separators=(',',':'),ensure_ascii=False).encode()
assert len(encoded)<=size,(len(encoded),size)
raw[20:20+size]=encoded.ljust(size,b' ')
data=np.frombuffer(raw,dtype='u1').reshape(-1,4)
for i in range(4):
 lane=np.diff(data[:,i],prepend=np.uint8(0)).astype('u1')
 (folder/f'coat24-r32-{i}.bin').write_bytes(gzip.compress(lane.tobytes(),compresslevel=5,mtime=0))
assert raw==read(str(folder/'coat24-r32-'))

