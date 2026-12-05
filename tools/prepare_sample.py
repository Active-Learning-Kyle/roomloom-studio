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
import fixture_details as details
from photo_fixtures import add_parts
from low_counter import add_recess, FINISH
import cabinet_parts as cabinets
from sample_adjustments import BATH_WALL_SHIFT, CURTAINS, adjust_vertices

ROOMS = [
    ('living','客厅',[0,0,3.645,2.898],2.52), ('bed','卧室',[0,-3.12,1.635,-.1],2.7),
    ('closet','衣帽间',[1.735,-3.12,3.645,-.1],2.7), ('hall','走廊',[.14,2.998,1,round(4.64+BATH_WALL_SHIFT,3)],2.52),
    ('kitchen','厨房',[.12,round(4.69+BATH_WALL_SHIFT,3),2.52,6.63],2.48), ('bath','卫生间',[1.1,3,2.82,round(4.605+BATH_WALL_SHIFT,3)],2.48)]
LIVE={'rug':'rug','tv':'cabinet','piano':'cabinet','stool':'seat','pc':'table','sofa':'sofa','console':'table','device':'cabinet','lamp':'floorLamp','rack':'cabinet','narrow':'cabinet','bench':'bench','plant':'plant'}
BED={'bed':'bed','cab':'cabinet','desk':'table','lamp':'deskLamp','fan':'small','shelf':'wallShelf','board':'art','posters':'art'}
CLOSET={'desk':'table','ward':'cabinet','monitor':'small','chair':'seat','rail':'cabinet','mirror':'mirror','seat':'sofa','cart':'cabinet','shelves':'wallShelf'}
EXTRA={'料理设备 · 黑色单灶':('kitchen','hob','small'), '独立电器 · 滚筒洗衣机':('kitchen','washer','cabinet'), '独立电器 · 石墨色双门冰箱':('kitchen','fridge','cabinet'), '冰箱顶 · 绿萝':('kitchen','plant','plant'), '地面 · 水槽与洗衣机前的花砖纹垫':('kitchen','rug','rug'), '干区 · 浅灰地垫':('bath','rug','rug'), '坐厕前 · 白色脚踏凳':('bath','stool','seat')}
FIXED={'短墙 · 水槽柜':('kitchen','fixture'), '左侧 · 烹饪台':('kitchen','counter'), '右侧 · 白台面与抽屉':('kitchen','counter'), '淋浴区 · 灰砖地台':('bath','fixture'), '洗面台 · 双门地柜':('bath','fixture'), '坐厕 · 白瓷马桶':('bath','fixture'),'淋浴区 · 铝框玻璃隔断':('bath','fixture')}
FIXED.update({'门上浅木吊柜':('bed','fixture'),'门上浅木吊柜.001':('closet','fixture'),'灶上 · 木纹吊柜':('kitchen','fixture'),'灶上 · 不锈钢抽油烟机':('kitchen','fixture'),'洗衣台上方 · 浅灰木纹吊柜':('kitchen','fixture'),'冰箱上方 · 短吊柜':('kitchen','fixture'),'内开木门扇.001':('bath','fixture'),'卧室入口门扇.001':('bed','fixture'),'房门木扇.003':('closet','fixture'),'走廊门木扇':('hall','fixture'),'入户木门.001':('living','fixture')})
# Geometry that stays when the cutaway's architectural shell is hidden.
CUTAWAY_CONTENT = {
    '房间剖切地台', '灰色地砖基层', '灰色地砖', '右房地台', '浅色织面地板', '卧室地台',
    '卧室木板衬底', '沿床向木板', '走廊·地台', '走廊·地面', '走廊木地板', '客厅地台',
    '地板衬层', '木地板', '剖切地台', '地砖砂浆', '深灰方砖', '门外局部平台',
    '入口外浅色马赛克与深色点缀', '木门槛', '门槛金属压边', '入口金属门槛',
    '圆角白色机身', '顶面格栅细条', '黑色顶部通风面', '不锈钢层板', '不锈钢柜侧',
    '镜柜背板', '卫浴镜面正面', '卫浴镜面背面', '镜门背面', '挂杆', '混水阀',
    '花洒圆盘', '花洒手柄', '花洒接墙座', '软管', '壁挂加热器', '接水弯管', '黑色操作面窗',
}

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
def horizontal_bounds(pos, idx, splits):
    triangles=pos[idx.reshape(-1,3)]
    edges=np.stack((triangles,np.roll(triangles,-1,axis=1)),axis=2).reshape(-1,2,3)
    points=[pos]
    for y in splits:
        crossing=edges[(edges[:,0,1]-y)*(edges[:,1,1]-y)<0]
        a,b=crossing[:,0],crossing[:,1]
        cuts=a+(b-a)*((y-a[:,1])/(b[:,1]-a[:,1]))[:,None]
        cuts[:,1]=y
        points.append(cuts)
    points=np.concatenate(points)
    for low,high in zip([-np.inf,*splits],[*splits,np.inf]):
        band=points[(points[:,1]>=low)&(points[:,1]<=high)]
        if len(band): yield band.min(axis=0),band.max(axis=0)

# A paper backing and its ink share one editable asset. The centre-pier decoration
# exists only in the full-height source; take all four from that same source.
PAPERS = {
    '双门中柱上的红菱贴': ('living-pier-fu', '房门中柱福字', 0),
    '上格菱形挥春': ('living-gate-fu', '入户铁门福字', -90),
    '红色竖贴': ('living-gate-left-paper', '铁门左对联', -90),
    '红色竖贴.001': ('living-gate-right-paper', '铁门右对联', -90),
}

def bake(path,out,full,paper_meshes):
    data=path.read_bytes(); length=struct.unpack_from('<I',data,12)[0];j=json.loads(data[20:20+length]);binary=data[28+length:];batches={};entries={};mins={};maxs={};planes={}
    veneer_mat=len(j['materials'])+list(details.MATERIAL).index('ash')
    solids={}; doors={}; attachments=[]
    hinges={}
    def collect(key,mat,pos,norm,idx, bounds=True, solid=False):
        batches.setdefault(key,{}).setdefault(mat,[]).append((pos,norm,idx))
        low,high=pos.min(axis=0),pos.max(axis=0)
        if bounds:
            mins[key]=np.minimum(mins.get(key,np.inf),low)
            maxs[key]=np.maximum(maxs.get(key,-np.inf),high)
        if solid and key in details.OPEN: solids.setdefault(key,[]).append((low,high))
    def read(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];dt=np.dtype({5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]);n={'VEC3':3,'SCALAR':1}[a['type']]
        return np.ndarray((a['count'],n),dtype=dt,buffer=binary,offset=v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',n*dt.itemsize),dt.itemsize))
    def visit(i,m,key='shell'):
        n=j['nodes'][i];name=n.get('name','');m=m@matrix(n);obj=classify(n)
        panel='走廊门上亮子 · 可见色块'
        if name in (panel,panel+'.001'):return
        curtain=CURTAINS.get(name.split('.')[0])
        if curtain:
            if full:return
            room,label=curtain;key=room+'-curtain';entries[key]=dict(id=key,room=room,type='fixture',name=label,fixed=True,curtain=True)
        elif obj:
            if full:return
            room,id,typ=obj;key=room+'-'+id;entries[key]=dict(id=key,room=room,type=typ,name=name.split(' · ')[-1])
        elif name in FIXED:
            room,typ=FIXED[name];key='fixed-'+str(list(FIXED).index(name));entries[key]=dict(id=key,room=room,type=typ,name=name.split(' · ')[-1],fixed=True)
        if 'mesh' in n:
            for p in j['meshes'][n['mesh']]['primitives']:
                if p.get('mode',4)!=4:continue
                pos=read(p['attributes']['POSITION'])@m[:3,:3].T+m[:3,3]
                adjust_vertices(pos,name,key)
                normal=read(p['attributes']['NORMAL'])@np.linalg.pinv(m[:3,:3]);normal/=np.maximum(np.linalg.norm(normal,axis=1)[:,None],1e-9)
                idx=read(p['indices']).ravel() if 'indices' in p else np.arange(len(pos))
                if np.linalg.det(m[:3,:3])<0:idx=idx.reshape(-1,3)[:,[0,2,1]].ravel()
                paper = PAPERS.get(name.removesuffix(' · 福'))
                if paper:
                    if full:
                        material = j['materials'][p.get('material',0)]['name']
                        paper_meshes.setdefault(paper, []).append((material,pos,normal,idx))
                    continue
                part=details.group(key,name,pos)
                if part is None or (full and part not in ('shell','architecture') and part!=key):continue
                details.refine(pos,part,name)
                if part in ('living-tv','living-tv-screen'):
                    # The source TV and stand have a -6 degree yaw baked into their vertices.
                    # Undo it before collecting bounds, contact patches, and shelf planes.
                    a=np.radians(6)
                    rotation=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]])
                    pivot=np.array([3.01213,0,.28599])
                    pos=(pos-pivot)@rotation.T+pivot
                    normal=normal@rotation.T
                if key in details.DOORS: doors[key]=(pos,m)
                if key=='shell' and part in details.DOORS:
                    attachments.append((part,p.get('material',0),pos,normal,idx))
                    continue
                if part in details.ITEMS:
                    label,typ=details.ITEMS[part]
                    entries[part]=dict(id=part,room=part.split('-')[0],name=label,type=typ)
                    if typ=='fixture':entries[part]['fixed']=True
                candidate=entries.get(part,{})
                if part!='living-console' and (candidate.get('type') in ('table','cabinet','seat','sofa','bench','wallShelf','counter') or key=='fixed-0'):
                    triangles=pos[idx.reshape(-1,3)]
                    normals=np.cross(triangles[:,1]-triangles[:,0],triangles[:,2]-triangles[:,0])
                    flat=(normals[:,1]>1e-7)&(normals[:,1]>.99*np.linalg.norm(normals,axis=1))&(np.ptp(triangles[:,:,1],axis=1)<.002)
                    level=np.round(triangles[:,0,1],3)
                    for elevation in np.unique(level[flat]):
                        mask=flat&(level==elevation)
                        points=triangles[mask].reshape(-1,3);lo=points.min(axis=0);hi=points.max(axis=0)
                        w,d=(hi-lo)[[0,2]];area=normals[mask,1].sum()/2
                        if min(w,d)>.115 and area>.023 and area>.60*w*d:
                            planes.setdefault(part,[]).append((area,lo,hi))
                group = part
                if not full and part == 'shell' and re.sub(r'\.\d{3}$', '', name) not in CUTAWAY_CONTENT:
                    group = 'architecture'
                ceramic = group=='fixed-5' and name.split('.')[0]=='一体陶瓷坐便器'
                material=p.get('material',0)
                if not full and group in cabinets.FRONTS:
                    if name.split('.')[0] in cabinets.BODIES:
                        pos,normal,idx=cabinets.carcass(pos,*cabinets.FRONTS[group])
                    joint=cabinets.identify(group,name,pos)
                    if joint:
                        panel,axis,front,side,is_door=joint
                        if is_door and group in ('fixed-9','fixed-11','fixed-12'):
                            pos,normal,idx=cabinets.veneer(pos,axis,front)
                            material=veneer_mat
                        material=(material,panel)
                        if is_door: hinges[group,panel]=cabinets.pivot(pos,axis,front,side)
                collect(group,material,pos,normal,idx,solid=not ceramic and group!='bed-curtain')
                if group=='bed-curtain':
                    solids.setdefault(group,[]).extend(horizontal_bounds(pos,idx,[.72,1.04]))
                if ceramic:
                    # Slice at actual mesh rings so the footstool can straddle the pedestal.
                    levels=np.unique(pos[:,1].round(4))
                    for a,b in zip(levels,levels[1:]):
                        band=pos[(pos[:,1]>=a-.00006)&(pos[:,1]<=b+.00006)]
                        solids.setdefault(group,[]).append((band.min(axis=0),band.max(axis=0)))
        for k in n.get('children',[]):visit(k,m,key)
    for i in j['scenes'][j.get('scene',0)]['nodes']:visit(i,np.eye(4))
    if not full:
        materials = {m.get('name'): k for k,m in enumerate(j['materials'])}
        if set(paper_meshes) != set(PAPERS.values()):
            raise ValueError('The full-height source is missing an expected door decoration.')
        for (key,label,angle), pieces in paper_meshes.items():
            entries[key] = dict(id=key, room='living', type='art', name=label, doorPaper=True, angle=angle)
            for mat,pos,norm,idx in pieces:
                collect(key,materials[mat],pos,norm,idx)
    mats=[]
    for src in j['materials']:
        p=src.get('pbrMetallicRoughness',{});m={'pbrMetallicRoughness':{k:p[k] for k in ('baseColorFactor','metallicFactor','roughnessFactor') if k in p},'doubleSided':src.get('doubleSided',False)}
        if 'baseColorFactor' not in p and src.get('name') in palette:
            m['pbrMetallicRoughness']['baseColorFactor']=palette[src['name']]
        if 'alphaMode' in src:m['alphaMode']=src['alphaMode']
        if src.get('name')=='亮子插片2':
            m.update(alphaMode='OPAQUE',doubleSided=True)
            m['pbrMetallicRoughness'].update(baseColorFactor=[.59,.60,.55,1],roughnessFactor=.42,metallicFactor=.04)
        mats.append(m)
    for key,mat,pos,norm,idx in attachments:collect(key,mat,pos,norm,idx,False)
    indices={}
    for name,(r,g,b,m,rough) in details.MATERIAL.items():
        indices[name]=len(mats)
        mats.append({'pbrMetallicRoughness':{'baseColorFactor':[r,g,b,1],'roughnessFactor':rough,'metallicFactor':m}})
    if not full:
        indices['counter-stone']=materials['棕红斑纹台面']
        for name,(r,g,b,metal,rough,alpha) in FINISH.items():
            indices[name]=len(mats)
            mat={'pbrMetallicRoughness':{'baseColorFactor':[r,g,b,alpha],
                 'metallicFactor':metal,'roughnessFactor':rough}}
            if alpha<1: mat.update(alphaMode='BLEND',doubleSided=True)
            mats.append(mat)
    def emit(key,material,mesh):
        if full:
            if key!='architecture':return
            key='shell'
        elif key in details.ITEMS and key not in entries:
            label,typ=details.ITEMS[key]
            entries[key]=dict(id=key,name=label,room=key.split('-')[0],type=typ)
            if typ=='fixture':entries[key]['fixed']=True
        mat=indices[material]
        if not full and key=='kitchen-fan-cabinet':
            pts=mesh[0]; span=np.ptp(pts,axis=0)
            axis=2 if span[0]>span[2] else 0
            front=1 if axis==2 else -1
            if material=='cabinet': mesh=cabinets.carcass(pts,axis,front)
            elif axis==2:
                # The return at the blind corner is a fixed infill. Only the
                # perpendicular door beside the exhaust fan swings open.
                if material=='steel':return
                mesh=cabinets.veneer(pts,axis,front)
                mat=veneer_mat
            else:
                panel=1
                if material=='plastic':
                    hinges[key,panel]=cabinets.pivot(pts,axis,front,-1)
                    mesh=cabinets.veneer(pts,axis,front)
                    mat=veneer_mat
                mat=(mat,panel)
        collect(key,mat,*mesh,bounds=key not in details.DOORS,solid=key in ('fixed-1','fixed-5','bed-desk','bath-stool'))
    if not full:
        for key,(slab,basis) in doors.items():details.knobs(emit,key,slab,basis)
    details.extras(emit)
    if not full:
        add_parts(emit)
        add_recess(emit)
    result={'asset':{'version':'2.0','generator':'Roomloom'},'scenes':[{'nodes':[]}],'scene':0,'nodes':[],'meshes':[],'materials':mats,'bufferViews':[],'accessors':[]};buf=bytearray()
    def acc(array,typ,component):
        raw=array.tobytes();v={'buffer':0,'byteOffset':len(buf),'byteLength':len(raw)};buf.extend(pad(raw));a={'bufferView':len(result['bufferViews']),'componentType':component,'count':len(array),'type':typ}
        if typ=='VEC3':a.update(min=array.min(axis=0).tolist(),max=array.max(axis=0).tolist())
        result['bufferViews'].append(v);result['accessors'].append(a);return len(result['accessors'])-1
    for key,parts in batches.items():
        lo,hi=mins[key],maxs[key];center=(lo+hi)/2;center[1]=lo[1];origin=center if key!='shell' else np.zeros(3);prims=[]
        if key in entries:
            entries[key].update(x=round(center[0],5),y=round(lo[1],5),z=round(center[2],5),size=np.round((hi-lo)[[0,2,1]],5).tolist())
        # Normalize each print to face local +Z so the writing reads correctly on another wall.
        gate_paper = entries.get(key,{}).get('doorPaper') and entries[key]['angle'] == -90
        if gate_paper:
            entries[key]['size'][0], entries[key]['size'][1] = entries[key]['size'][1], entries[key]['size'][0]
        if key in solids and key in entries:
            ext=np.maximum(.0001,hi-lo)
            entries[key]['solids']=[np.round(np.r_[((a+b)/2-center)[[0,2,1]]/ext[[0,2,1]],(b-a)[[0,2,1]]/ext[[0,2,1]]],5).tolist() for a,b in solids[key]]
        if key in entries and entries[key]['type'] in ('small','plant','deskLamp'):
            all_points=np.concatenate([p for group in parts.values() for p,_,_ in group])
            sole=all_points[all_points[:,1]<=lo[1]+min(.018,(hi[1]-lo[1])*.065)]
            a,b=sole.min(axis=0),sole.max(axis=0)
            extent=np.maximum(.0001,hi-lo)
            mid=((a+b)/2-center)/extent
            entries[key]['foot']=[round(v,5) for v in (mid[0],mid[2],(b[0]-a[0])/extent[0],(b[2]-a[2])/extent[2])]
        if key in planes and key in entries:
            selected=[]
            for area,a,b in sorted(planes[key],key=lambda v:v[0],reverse=True):
                if b[1]-lo[1]<min(.12,.48*(hi[1]-lo[1])):continue
                if any(abs(b[1]-f[2][1])<.032 for f in selected):continue
                selected.append((area,a,b))
                if len(selected)>=4:break
            faces=[]
            for k,(_,a,b) in enumerate(sorted(selected,key=lambda f:f[2][1])):
                rel=((a+b)/2-center)/np.maximum(hi-lo,.001);span=(b-a)/np.maximum(hi-lo,.001)
                faces.append(dict(id='face'+str(k),label='台面',x=round(rel[0],5),z=round(rel[2],5),w=round(span[0],5),d=round(span[2],5),h=round((b[1]-lo[1])/(hi[1]-lo[1]),5)))
            if faces:entries[key]['faces']=faces
        moving={}
        for mat,lists in parts.items():
            positions=[];normals=[];indices=[];count=0
            pivot=origin
            target=prims
            if isinstance(mat,tuple):
                mat,panel=mat
                pivot,turn=hinges[key,panel]
                target=moving.setdefault(panel,[])
            for pos,norm,idx in lists:positions.append(pos-pivot);normals.append(norm);indices.append(idx.astype('uint32')+count);count+=len(pos)
            points=np.concatenate(positions).astype('<f4');norm=np.concatenate(normals).astype('<f4');ind=np.concatenate(indices).astype('<u2' if count<65536 else '<u4')
            if gate_paper:
                points=points[:,[2,1,0]].copy();points[:,2]*=-1
                norm=norm[:,[2,1,0]].copy();norm[:,2]*=-1
            attrs={'POSITION':acc(points,'VEC3',5126),'NORMAL':acc(norm,'VEC3',5126)}
            if mat==veneer_mat: attrs['COLOR_0']=acc(cabinets.grain(points),'VEC3',5126)
            target.append({'attributes':attrs,'indices':acc(ind,'SCALAR',5123 if count<65536 else 5125),'material':mat})
        node={'name':key,'mesh':len(result['meshes']),'translation':origin.tolist()}
        if gate_paper:
            node['rotation'] = [0,-float(np.sqrt(.5)),0,float(np.sqrt(.5))]
        if key=='fixed-13':
            # Leave clearance for the rear knob at the kitchen partition, retaining the hinge.
            a=np.radians(4.3);x=1.154+.3135*np.cos(a);z=4.696-.3135*np.sin(a)
            entries[key].update(x=round(x,5),z=round(z,5),angle=4.3)
            node.update(translation=[x,float(origin[1]),z],rotation=[0,float(np.sin(a/2)),0,float(np.cos(a/2))])
        elif key=='living-tv-screen':
            stand_center=(mins['living-tv']+maxs['living-tv'])/2
            dx,dz=(origin-stand_center)[[0,2]]
            x,z=2.831+dx,.37+dz
            entries[key].update(x=round(x,5),z=round(z,5),angle=0)
            node['translation']=[x,float(origin[1]),z]
        elif key=='living-tv':
            entries[key].update(x=2.831,z=.37,angle=0)
            node['translation']=[2.831,float(origin[1]),.37]
        elif key=='living-plant':
            entries[key].update(y=.9385,z=2.70,surfaceId='shelf')
            node['translation']=[float(origin[0]),.9385,2.70]
        if moving:
            entries[key]['cabinetDoors']=True
            node['children']=[]
            result['meshes'].append({'primitives':prims})
            for panel,primitives in moving.items():
                pivot,turn=hinges[key,panel]
                name='hinge-'+('pos' if turn>0 else 'neg')+'-'+key+'-'+str(panel)
                node['children'].append(len(result['nodes']))
                result['nodes'].append({'name':name,'translation':(pivot-origin).tolist(),'mesh':len(result['meshes'])})
                result['meshes'].append({'primitives':primitives})
        else:
            result['meshes'].append({'primitives':prims})
        result['scenes'][0]['nodes'].append(len(result['nodes']))
        result['nodes'].append(node)
    result['buffers']=[{'byteLength':len(buf)}];header=pad(json.dumps(result,separators=(',',':')).encode(),b' ');out.write_bytes(struct.pack('<4sIIII','glTF'.encode(),2,28+len(buf)+len(header),len(header),0x4e4f534a)+header+struct.pack('<II',len(buf),0x004e4942)+buf)
    return list(entries.values())
if __name__=='__main__':
    cut,full,out=map(Path,sys.argv[1:4]);palette=json.loads(Path(sys.argv[4]).read_text('utf8')) if len(sys.argv)>4 else {}
    paper_meshes = {}
    bake(full,out/'walls.glb',True,paper_meshes)
    items=bake(cut,out/'home.glb',False,paper_meshes)
    next(i for i in items if i['id']=='bed-desk')['name']='窗边梳妆台'
    stool=next(i for i in items if i['id']=='bath-stool')
    # Use the uninterrupted front tread; the curved rear cutout stays clear.
    stool['faces']=[dict(id='top',label='台面',x=-.16,z=0,w=.58,d=.88,h=1)]
    for child,parent in {'bed-vanity-mirror':'bed-desk','living-plant':'living-console','bed-lamp':'bed-desk','bed-fan':'bed-desk','closet-monitor':'closet-desk','kitchen-plant':'kitchen-fridge','kitchen-hob':'fixed-1','living-tv-screen':'living-tv','living-monitor':'living-pc','living-input':'living-pc','closet-input':'closet-desk','closet-laptop-stand':'closet-desk'}.items():
        item=next(i for i in items if i['id']==child)
        item['parent']=parent
        support=next(i for i in items if i['id']==parent)
        if support.get('faces'):
            def height(face):return support['y']+support['size'][2]*face['h']
            face=min(support['faces'],key=lambda f:abs(height(f)-item['y']))
            item.update(y=round(height(face)+.002,5),surfaceId=face['id'])
    (out/'home.json').write_text(json.dumps({'rooms':[dict(id=i,name=n,bounds=b,height=h) for i,n,b,h in ROOMS],'items':items},ensure_ascii=False,indent=1),'utf8')

    # Reconstruct the independently operable furniture/door parts from the baked numeric meshes.
    from refine_interactions import refine
    refine(out)

    from refine_mounts import revise
    revise(out)
    from refine_kitchen_doors import revise_kitchen
    revise_kitchen(out)
    from refine_bath_layout import revise_bath
    revise_bath(out)
