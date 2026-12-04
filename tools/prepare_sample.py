"""Bake only mesh geometry and numeric material colours from an individually modelled home.
Usage: python tools/prepare_sample.py cut.glb full-height.glb docs  (requires NumPy).
No source images, extras, scene paths, UVs, or unknown binary data enter the output.
"""
import json
import re
import struct
import sys
from pathlib import Path
import numpy as np

ROOMS = [
    ('living','客厅',[0,0,3.645,2.898],2.52), ('bed','卧室',[0,-3.12,1.635,-.1],2.7),
    ('closet','衣帽间',[1.735,-3.12,3.645,-.1],2.7), ('hall','走廊',[.14,2.998,1,4.48],2.52),
    ('kitchen','厨房',[.12,4.53,2.52,6.47],2.48), ('bath','卫生间',[1.1,3,2.82,4.445],2.48)]
LIVE={'rug':'rug','tv':'cabinet','piano':'cabinet','stool':'seat','pc':'table','sofa':'sofa','console':'table','device':'cabinet','lamp':'floorLamp','rack':'cabinet','narrow':'cabinet','bench':'bench','plant':'plant'}
BED={'bed':'bed','cab':'cabinet','desk':'table','lamp':'deskLamp','fan':'small','shelf':'wallShelf','board':'art','posters':'art'}
CLOSET={'desk':'table','ward':'cabinet','monitor':'small','chair':'seat','rail':'cabinet','mirror':'mirror','seat':'sofa','cart':'cabinet','shelves':'wallShelf'}
EXTRA={'料理设备 · 黑色单灶':('kitchen','hob','small'), '独立电器 · 滚筒洗衣机':('kitchen','washer','cabinet'), '独立电器 · 石墨色双门冰箱':('kitchen','fridge','cabinet'), '冰箱顶 · 绿萝':('kitchen','plant','plant'), '地面 · 水槽与洗衣机前的花砖纹垫':('kitchen','rug','rug'), '干区 · 浅灰地垫':('bath','rug','rug'), '坐厕前 · 白色脚踏凳':('bath','stool','seat')}
FIXED={'短墙 · 水槽柜':('kitchen','fixture'), '左侧 · 烹饪台':('kitchen','counter'), '右侧 · 白台面与抽屉':('kitchen','counter'), '淋浴区 · 灰砖地台':('bath','fixture'), '洗面台 · 双门地柜':('bath','fixture'), '坐厕 · 白瓷马桶':('bath','fixture'),'淋浴区 · 铝框玻璃隔断':('bath','fixture')}
FIXED.update({'门上浅木吊柜':('bed','fixture'),'门上浅木吊柜.001':('closet','fixture'),'灶上 · 木纹吊柜':('kitchen','fixture'),'灶上 · 不锈钢抽油烟机':('kitchen','fixture'),'洗衣台上方 · 浅灰木纹吊柜':('kitchen','fixture'),'冰箱上方 · 短吊柜':('kitchen','fixture'),'内开木门扇.001':('bath','fixture'),'卧室入口门扇.001':('bed','fixture'),'房门木扇.003':('closet','fixture'),'走廊门木扇':('hall','fixture'),'入户木门.001':('living','fixture')})
def classify(n):
    e=n.get('extras',{}); name=n.get('name','')
    for key,room,table in [('id','living',LIVE),('room_id','bed',BED),('workroom_id','closet',CLOSET)]:
        id=e.get(key)
        if id in table:return (room,id,table[id])
    return EXTRA.get(name)
def matrix(n):
    if 'matrix' in n:return np.array(n['matrix']).reshape(4,4).T
    x,y,z,w=n.get('rotation',[0,0,0,1])
    r=np.array([[1-2*(y*y+z*z),2*(x*y-w*z),2*(x*z+w*y)],[2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x)],[2*(x*z-w*y),2*(y*z+w*x),1-2*(x*x+y*y)]])
    m=np.eye(4);m[:3,:3]=r@np.diag(n.get('scale',[1,1,1]));m[:3,3]=n.get('translation',[0,0,0]);return m
def pad(b,fill=b'\0'):return b+fill*((-len(b))%4)
def bake(path,out,full):
    data=path.read_bytes(); length=struct.unpack_from('<I',data,12)[0];j=json.loads(data[20:20+length]);binary=data[28+length:];batches={};entries={};mins={};maxs={}
    def read(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];dt=np.dtype({5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]);n={'VEC3':3,'SCALAR':1}[a['type']]
        return np.ndarray((a['count'],n),dtype=dt,buffer=binary,offset=v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',n*dt.itemsize),dt.itemsize))
    def visit(i,m,key='shell'):
        n=j['nodes'][i];name=n.get('name','');m=m@matrix(n);obj=classify(n)
        if obj:
            if full:return
            room,id,typ=obj;key=room+'-'+id;entries[key]=dict(id=key,room=room,type=typ,name=name.split(' · ')[-1])
        elif name in FIXED:
            room,typ=FIXED[name];key='fixed-'+str(list(FIXED).index(name));entries[key]=dict(id=key,room=room,type=typ,name=name.split(' · ')[-1],fixed=True)
        if 'mesh' in n:
            for p in j['meshes'][n['mesh']]['primitives']:
                if p.get('mode',4)!=4:continue
                pos=read(p['attributes']['POSITION'])@m[:3,:3].T+m[:3,3]
                normal=read(p['attributes']['NORMAL'])@np.linalg.pinv(m[:3,:3]);normal/=np.maximum(np.linalg.norm(normal,axis=1)[:,None],1e-9)
                idx=read(p['indices']).ravel() if 'indices' in p else np.arange(len(pos))
                if np.linalg.det(m[:3,:3])<0:idx=idx.reshape(-1,3)[:,[0,2,1]].ravel()
                batches.setdefault(key,{}).setdefault(p.get('material',0),[]).append((pos,normal,idx));mins[key]=np.minimum(mins.get(key,np.inf),pos.min(axis=0));maxs[key]=np.maximum(maxs.get(key,-np.inf),pos.max(axis=0))
        for k in n.get('children',[]):visit(k,m,key)
    for i in j['scenes'][j.get('scene',0)]['nodes']:visit(i,np.eye(4))
    mats=[]
    for src in j['materials']:
        p=src.get('pbrMetallicRoughness',{});m={'pbrMetallicRoughness':{k:p[k] for k in ('baseColorFactor','metallicFactor','roughnessFactor') if k in p},'doubleSided':src.get('doubleSided',False)}
        if 'baseColorFactor' not in p and src.get('name') in palette:
            m['pbrMetallicRoughness']['baseColorFactor']=palette[src['name']]
        if 'alphaMode' in src:m['alphaMode']=src['alphaMode']
        mats.append(m)
    result={'asset':{'version':'2.0','generator':'Roomloom'},'scenes':[{'nodes':[]}],'scene':0,'nodes':[],'meshes':[],'materials':mats,'bufferViews':[],'accessors':[]};buf=bytearray()
    def acc(array,typ,component):
        raw=array.tobytes();v={'buffer':0,'byteOffset':len(buf),'byteLength':len(raw)};buf.extend(pad(raw));a={'bufferView':len(result['bufferViews']),'componentType':component,'count':len(array),'type':typ}
        if typ=='VEC3':a.update(min=array.min(axis=0).tolist(),max=array.max(axis=0).tolist())
        result['bufferViews'].append(v);result['accessors'].append(a);return len(result['accessors'])-1
    for key,parts in batches.items():
        lo,hi=mins[key],maxs[key];center=(lo+hi)/2;center[1]=lo[1];origin=center if key!='shell' else np.zeros(3);prims=[]
        if key in entries:
            entries[key].update(x=round(center[0],5),y=round(lo[1],5),z=round(center[2],5),size=np.round((hi-lo)[[0,2,1]],5).tolist())
        for mat,lists in parts.items():
            positions=[];normals=[];indices=[];count=0
            for pos,norm,idx in lists:positions.append(pos-origin);normals.append(norm);indices.append(idx.astype('uint32')+count);count+=len(pos)
            points=np.concatenate(positions).astype('<f4');norm=np.concatenate(normals).astype('<f4');ind=np.concatenate(indices).astype('<u2' if count<65536 else '<u4')
            prims.append({'attributes':{'POSITION':acc(points,'VEC3',5126),'NORMAL':acc(norm,'VEC3',5126)},'indices':acc(ind,'SCALAR',5123 if count<65536 else 5125),'material':mat})
        result['scenes'][0]['nodes'].append(len(result['nodes']));result['nodes'].append({'name':key,'mesh':len(result['meshes']),'translation':origin.tolist()});result['meshes'].append({'primitives':prims})
    result['buffers']=[{'byteLength':len(buf)}];header=pad(json.dumps(result,separators=(',',':')).encode(),b' ');out.write_bytes(struct.pack('<4sIIII','glTF'.encode(),2,28+len(buf)+len(header),len(header),0x4e4f534a)+header+struct.pack('<II',len(buf),0x004e4942)+buf)
    return list(entries.values())
if __name__=='__main__':
    cut,full,out=map(Path,sys.argv[1:4]);palette=json.loads(Path(sys.argv[4]).read_text('utf8')) if len(sys.argv)>4 else {}
    items=bake(cut,out/'home.glb',False);bake(full,out/'walls.glb',True)
    for child,parent in {'living-plant':'living-console','bed-lamp':'bed-desk','bed-fan':'bed-desk','closet-monitor':'closet-desk','kitchen-plant':'kitchen-fridge','kitchen-hob':'fixed-1'}.items():
        next(i for i in items if i['id']==child)['parent']=parent
    (out/'home.json').write_text(json.dumps({'rooms':[dict(id=i,name=n,bounds=b,height=h) for i,n,b,h in ROOMS],'items':items},ensure_ascii=False,indent=1),'utf8')

