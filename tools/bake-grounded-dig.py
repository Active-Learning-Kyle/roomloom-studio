"""Bake rounded cheek contours and alternating rake strokes from 26.32.
Run at repository root with Python 3 and NumPy. No work during rendering.
"""
import numpy as np,json,gzip,struct,os
from pathlib import Path
folder=Path('docs/cozy-model-preview')
def read(src):
 a=np.stack([np.frombuffer(gzip.decompress(Path(src+str(i)+'.bin').read_bytes()),dtype='u1').cumsum(dtype='u1') for i in range(4)],axis=1)
 return bytearray(a.tobytes())
raw=read(str(folder/'coat24-r32-'))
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
def shape(n,k):
 p=loc(n,k);b=loc(n)
 x,y,z=b.T
 if n is body:
  # Reprofile a continuous band from the temples to the cheek pads.
  # The inner muzzle, eye sockets, ears and legs are outside this band.
  depth=smooth(-.58,-1.35,z)
  side=smooth(.54,.99,abs(x))
  weight=depth*side*smooth(.53,.99,y)*smooth(2.42,1.99,y)
  sx=x/1.075;sy=(y-1.505)/.926;sz=(z+1.184)/.943
  r=np.sqrt(sx*sx+sy*sy+sz*sz)
  profile=.85*weight*(1/np.maximum(r,.5)-1)
  p[:,0]+=x*profile
  p[:,1]+=(y-1.505)*profile
  p[:,2]+=(z+1.184)*profile
  # Soften the lower chin beneath the whiskers without shifting the lip.
  p[:,1]-=.068*smooth(-1.2,-1.72,z)*smooth(1.13,.79,y)*smooth(.4,.78,y)*smooth(.94,.26,abs(x))
 if 59<=k<=62:
  reach=k<61
  side=1 if k in (59,61) else -1
  # Shoulder follows the paw, while the nose moves with the cranium.
  skull=smooth(-.14,-1.33,z)*smooth(.38,1.08,y)
  if n is not body:skull=np.ones(len(x))
  p[:,0]+=side*.046*skull
  p[:,1]+=(-.10 if reach else .032)*skull
  p[:,2]+=(-.074 if reach else .018)*skull
  if n is body:
   arm=smooth(.92,.14,y)*smooth(-.37,-.99,z)*smooth(.04,.38,side*x)
   p[:,2]+=(-.192 if reach else .073)*arm
   p[:,0]+=side*(.054 if reach else .11)*arm
   p[:,1]+=(-.086 if reach else .0)*arm
 return p
locked=[*range(2,8), *range(16,32), *range(52,59)]
reference={k:loc(body,k) for k in locked}
for n in nodes:
 a=pr(n)
 if not a.get('targets'):continue
 base=loc(n);new=shape(n,-1)
 normal=buf(a['attributes']['NORMAL']).copy()
 newN=normals(new) if n is body else normal
 for k,t in enumerate(a['targets']):
  # Inactive channels share one zero buffer for both position and normal.
  if t.get('NORMAL')==t['POSITION']:continue
  # Compensate relative keys so the approved sleep and feeding poses stay fixed.
  if 40<=k<=51 or 59<=k<=62 or k in (0,1):
   newPose=shape(n,k)
   if k in (0,1):newPose=loc(n,k)+(newPose-loc(n,k))*(2-k)/3
   write(t['POSITION'],newPose-new)
   if n is body:write(t['NORMAL'],normals(newPose)-newN)
  elif n is body:
   write(t['POSITION'],loc(n,k)-new)
   write(t['NORMAL'],buf(t['NORMAL'])+normal-newN)
 if n is body:
  write(a['attributes']['POSITION'],new-np.array(n.get('translation',[0.,0.,0.])))
  write(a['attributes']['NORMAL'],newN)
for k in locked:
 assert np.max(np.abs(loc(body,k)-reference[k]))<1.e-6,k
encoded=json.dumps(doc,separators=(',',':'),ensure_ascii=False).encode()
assert len(encoded)<=size,(len(encoded),size)
raw[20:20+size]=encoded.ljust(size,b' ')
data=np.frombuffer(raw,dtype='u1').reshape(-1,4)
for i in range(4):
 lane=np.diff(data[:,i],prepend=np.uint8(0)).astype('u1')
 (folder/f'coat24-r33-{i}.bin').write_bytes(gzip.compress(lane.tobytes(),compresslevel=6,mtime=0))
assert raw==read(str(folder/'coat24-r33-'))
