"""Combine unmodified Kenney mesh buffers into one normalized glTF pack.
Source: Kenney Furniture Kit, CC0. Each top-level node is a usable template.
Run with a folder of the original .glb files from the cited mirror."""
import json,struct,pathlib,sys
src=pathlib.Path(sys.argv[1]);out=pathlib.Path(sys.argv[2])
res={'asset':{'version':'2.0','generator':'Cozy Room catalog pack'},'scene':0,'scenes':[{'nodes':[]}],'buffers':[{'byteLength':0}],'bufferViews':[],'accessors':[],'materials':[],'meshes':[],'nodes':[]}
buf=bytearray()
for path in sorted(src.glob('*.glb')):
 data=path.read_bytes();size=struct.unpack_from('<I',data,12)[0];j=json.loads(data[20:20+size]);bin=data[28+size:]
 offsets={k:len(res[k]) for k in ['bufferViews','accessors','materials','meshes','nodes']}
 start=len(buf);buf.extend(bin)
 while len(buf)%4:buf.append(0)
 for v in j['bufferViews']:
  v['buffer']=0;v['byteOffset']=start+v.get('byteOffset',0);res['bufferViews'].append(v)
 for a in j['accessors']:
  a['bufferView']+=offsets['bufferViews'];res['accessors'].append(a)
 mats=j['materials'];names=[m.get('name','') for m in mats]
 # Recolor the primary finish, not glass, keys, appliance controls or metal supports.
 slug=path.stem
 if slug.startswith(('lounge','chairdesk','rug','bed')):eligible=lambda n:n.startswith('carpet') and n!='carpetWhite'
 elif slug.startswith(('lamp',)):eligible=lambda n:n=='lamp'
 elif slug in ('washer','kitchenfridgelarge'):eligible=lambda n:n=='metalLight'
 elif slug in ('computerkeyboard','computerscreen','televisionmodern'):eligible=lambda n:n in ('metal','metalMedium')
 else:eligible=lambda n:n=='wood'
 if not any(eligible(n) for n in names):eligible=lambda n:n==names[0]
 for m in mats:
  n=m.get('name','');m['name']=('finish-' if eligible(n) else 'protected-')+slug+'-'+n;res['materials'].append(m)
 mins=[float('inf')]*3;maxs=[-float('inf')]*3
 for mesh in j['meshes']:
  for p in mesh['primitives']:
   a=j['accessors'][p['attributes']['POSITION']]
   for k in range(3):mins[k]=min(mins[k],a['min'][k]);maxs[k]=max(maxs[k],a['max'][k])
   p['attributes']={k:v+offsets['accessors'] for k,v in p['attributes'].items()}
   if 'indices'in p:p['indices']+=offsets['accessors']
   if 'material'in p:p['material']+=offsets['materials']
  res['meshes'].append(mesh)
 # Preserve the original hierarchy and local transforms (pillows, covers,
 # drawer fronts, appliance controls). The renderer normalizes each root.
 root=len(res['nodes'])
 res['scenes'][0]['nodes'].append(root)
 res['nodes'].append({'name':'kenney-'+slug,'children':[root+1+n for n in j['scenes'][j.get('scene',0)]['nodes']]})
 for node in j['nodes']:
  if 'mesh'in node:node['mesh']+=offsets['meshes']
  if 'children'in node:node['children']=[root+1+k for k in node['children']]
  res['nodes'].append(node)
res['buffers'][0]['byteLength']=len(buf)
js=json.dumps(res,separators=(',',':')).encode()
js+=b' '*((-len(js))%4)
out.write_bytes(struct.pack('<4sII',b'glTF',2,12+8+len(js)+8+len(buf))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
print(out,len(buf),len(res['scenes'][0]['nodes']))
