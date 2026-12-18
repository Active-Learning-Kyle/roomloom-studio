"""Sculpt the grounded silhouette over the 26.33 animation set.
Use with a previously baked coat24-r33 in docs/cozy-model-preview.
"""
import numpy as np,json,gzip,struct,os
from pathlib import Path
folder=Path('docs/cozy-model-preview')
def read(src):
 a=np.stack([np.frombuffer(gzip.decompress(Path(src+str(i)+'.bin').read_bytes()),dtype='u1').cumsum(dtype='u1') for i in range(4)],axis=1)
 return bytearray(a.tobytes())
raw=read(str(folder/'coat24-r33-'))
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
 # Rest-space offsets go through each gait phase at full weight. The feet
 # and mouth retain their authored targets and exact contact coordinates.
 p=loc(n,k);q=p.copy()
 x,y,z=p.T
 f=-z
 if n is body:
  cheek=np.exp(-((f-1.24)/.72)**2)
  skull=smooth(.02,1.32,f)
  pad=smooth(.41,.84,abs(x))*smooth(.29,.92,y)
  broad=(.218*cheek+.080*np.exp(-((f-.44)/.62)**2))*pad
  q[:,0]+=x*broad*np.exp(-((y-.937)/.72)**2)
  # Carry the lower cheek through the brisket, taper smoothly to toes.
  chin=smooth(.10,.63,y)*smooth(1.28,.57,y)
  q[:,1]-=chin*(.062+.080*skull)*smooth(2.12,1.64,f)
  q[:,1]-=.11*smooth(.01,.244,y)*smooth(1.26,.26,y)*(1.-smooth(.48,1.07,f))*(1.-.70*smooth(.44,.76,abs(x))*smooth(.58,.95,z)*smooth(1.52,1.23,z)*smooth(.42,.14,y))
  q[:,0]+=x*.038*smooth(.01,.27,y)*smooth(1.39,.66,y)*smooth(-.06,.50,z)
  q[:,1]-=.027*smooth(.1,.47,y)*smooth(.97,.60,y)*smooth(.63,1.24,f)
  q[:,1]-=.079*smooth(.1,.79,abs(x))*smooth(1.71,2.18,y)*skull
  q[:,1]+=(.088*skull-.032*(1-skull))*smooth(1.78,2.31,y)
  q[:,2]-=.164*cheek*smooth(.29,.79,abs(x))*smooth(.26,.99,y)*smooth(1.71,1.28,y)
  q[:,1]-=.061*smooth(1.3,.78,y)*smooth(.0,.21,y)*smooth(.61,.16,abs(x))*smooth(1.56,1.09,f)
  q[:,0]-=np.sign(x)*.079*smooth(.38,.94,abs(x))*smooth(.09,.30,y)*smooth(.71,.27,y)*skull
  # Keep the forepaw pads short and full, leave their ground plane fixed.
  q[:,0]+=.12*(x-.56*np.sign(x))*smooth(.43,.12,y)*smooth(.85,1.22,f)*smooth(.25,.4,abs(x))
  # Smooth only the offset around the lower pads, retaining toe definition.
  affected=smooth(.07,.32,y)*smooth(1.53,1.03,y)*smooth(2.06,1.72,f)
  adj=np.concatenate((T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]))
  i,j=adj.T
  count=np.maximum(1,np.bincount(i,minlength=len(x)))
  d=q-p
  for _ in range(5):
   avg=np.stack([np.bincount(i,weights=axis[j],minlength=len(x))/count for axis in d.T],axis=1)
   d+=(avg-d)*(.60*affected[:,None])
  q=p+d
 elif n['name'].startswith('Soft pinna'):
  q=(p-(p.max(0)+p.min(0))/2)*[1.14,1.165,1.04]+(p.max(0)+p.min(0))/2
  q[:,1]+=.019
  q[:,0]-=.043*np.sign(x)
 elif n['name'].startswith('Almond eye'):
  q[:,1]+=(y-y.mean())*.136-.006
  q[:,2]-=.008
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
 (folder/f'coat24-r34-{i}.bin').write_bytes(gzip.compress(lane.tobytes(),compresslevel=6,mtime=0))
assert raw==read(str(folder/'coat24-r34-'))
