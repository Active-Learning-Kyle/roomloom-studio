"""Cheek and ear refinement for the 26.34 grounded model."""
import numpy as np,json,gzip,struct,os
from pathlib import Path
folder=Path('docs/cozy-model-preview')
def read(src):
 a=np.stack([np.frombuffer(gzip.decompress(Path(src+str(i)+'.bin').read_bytes()),dtype='u1').cumsum(dtype='u1') for i in range(4)],axis=1)
 return bytearray(a.tobytes())
raw=read(str(folder/'coat24-r34-'))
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

def smooth(a,b,x):
 t=np.clip((x-a)/(b-a),0,1)
 return t*t*(3-2*t)
def write(index,v):
 a=buf(index);a[:]=v
 assert np.isfinite(a).all()
 entry=doc['accessors'][index]
 if 'min' in entry:
  entry['min']=(np.floor(a.astype(float).min(0)*1e6)/1e6).tolist()
  entry['max']=(np.ceil(a.astype(float).max(0)*1e6)/1e6).tolist()
def normals(p):
 a,b,c=p[T].transpose(1,0,2); area=np.cross(b-a,c-a);v=np.zeros_like(p)
 for i in range(3):np.add.at(v,T[:,i],area)
 return v/np.maximum(1e-10,np.linalg.norm(v,axis=1)[:,None])

def warp(n,k=-1):
 # Paired cheek pads centred below and behind the eye sockets. Evaluate
 # in each pose, so the lobes do not pull the forelimbs out of the floor.
 p=loc(n,k);q=p.copy()
 x,y,z=p.T
 ax=np.abs(x);f=-z
 if n is body:
  head=smooth(.32,1.23,f)
  pad=smooth(.13,.72,y)*smooth(1.77,.95,y)*smooth(.16,.8,ax)
  volume=head*pad
  q[:,0]+=np.sign(x)*volume*(.145+.025*np.exp(-((y-.86)/.48)**2))
  # Round the front edges in depth with a tapered falloff at the lip.
  q[:,2]-=.045*volume*smooth(.66,1.62,f)*smooth(2.17,1.92,f)
  q[:,1]+=.048*volume*np.tanh((y-1.04)*3.)
  # Draw the cheek back from the whisker pad. The nose remains foremost.
  q[:,2]+=.112*smooth(.21,.79,ax)*smooth(1.12,1.93,f)*smooth(1.65,1.27,y)*smooth(.14,.55,y)
  # Blend a small snout into the two full cheeks and soften the chin.
  nose=np.exp(-(x/.285)**2-((y-1.24)/.22)**2)
  q[:,2]-=.057*nose*smooth(1.88,2.12,f)
  q[:,2]+=.105*smooth(1.48,2.1,f)*smooth(1.24,.88,y)*smooth(.17,.60,y)
  q[:,1]-=.009*smooth(.28,.72,y)*smooth(.99,.61,y)*smooth(.52,1.33,f)
  q[:,0]-=.047*x*smooth(1.53,1.95,y)*head
  # Extend the occiput back into the shoulders with no dorsal bump.
  q[:,1]+=.039*smooth(1.48,2.26,y)*np.exp(-((f-.49)/.76)**2)
  # Soften local curvature. Nose, feet and the eyes stay anchored.
  blend=smooth(.18,.50,y)*smooth(.36,.96,f)*smooth(2.17,1.97,f)*smooth(1.68,1.43,y)
  adj=np.concatenate((T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]))
  i,j=adj.T
  count=np.maximum(1,np.bincount(i,minlength=len(x)))
  for _ in range(3 if k in (59,60,61,62) else 8):
   avg=np.stack([np.bincount(i,weights=axis[j],minlength=len(x))/count for axis in q.T],axis=1)
   q+=(avg-q)*(.46*blend[:,None])
 elif n['name'].startswith(('Small pink','Lip crease')):
  q[:,2]-=.087 if n['name'].startswith('Small pink') else .061
 elif n['name'].startswith('Soft pinna'):
  q=(p-p.mean(0))*[1.30,1.32,1.07]+p.mean(0)
  a=-np.sign(x.mean())*.31
  c=q.mean(0)
  q=(q-c)@np.array([[np.cos(a),0,-np.sin(a)],[0,1,0],[np.sin(a),0,np.cos(a)]])+c
  q[:,0]+=.008*np.sign(x);q[:,1]+=.018
 elif n['name'].startswith('Almond eye'):
  q[:,1]+=(y-y.mean())*.087
  q[:,0]+=.036*np.sign(x)+(x-x.mean())*.063
  q[:,2]+=.006+(z-z.mean())*.12
 return q-p
for n in nodes:
 a=pr(n)
 if not a.get('targets'):continue
 base=loc(n);delta=warp(n);new=base+delta
 N=buf(a['attributes']['NORMAL']).copy()
 newN=normals(new) if n is body else N
 locked={k:loc(n,k) for k in [*range(3,8),*range(16,32),*range(52,59)]}
 for k,t in enumerate(a['targets']):
  if t.get('NORMAL')==t['POSITION']:continue
  weight=1. if 40<=k<=51 or 59<=k<=62 else (max(0,3-k)/4 if k<8 else 0.)
  dst=loc(n,k)+weight*(warp(n,k) if n is body and weight==1 else delta)
  write(t['POSITION'],dst-new)
  if n is body:
   write(t['NORMAL'],normals(dst)-newN if weight else buf(t['NORMAL'])+N-newN)
 write(a['attributes']['POSITION'],new-np.array(n.get('translation',[0.,0.,0.])))
 if n is body:write(a['attributes']['NORMAL'],newN)
 for k,old in locked.items():
  assert np.max(np.abs(old-loc(n,k)))<1.e-6,(n['name'],k)
encoded=json.dumps(doc,separators=(',',':'),ensure_ascii=False).encode()
assert len(encoded)<=size,(len(encoded),size)
raw[20:20+size]=encoded.ljust(size,b' ')
data=np.frombuffer(raw,dtype='u1').reshape(-1,4)
for i in range(4):
 lane=np.diff(data[:,i],prepend=np.uint8(0)).astype('u1')
 (folder/f'coat24-r35-{i}.bin').write_bytes(gzip.compress(lane.tobytes(),compresslevel=6,mtime=0))
assert raw==read(str(folder/'coat24-r35-'))
