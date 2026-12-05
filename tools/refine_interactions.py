"""Refine the existing geometric sample; no photos or source personal files are used.

Run once after prepare_sample.py, against the v1.11 geometry.  Requires NumPy/SciPy.
The catalogue and GLB vertices remain in the same coordinate system.
"""
import json, struct, sys
from pathlib import Path
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from fixture_details import box

def aligned(b, fill=b'\0'): return b+fill*((-len(b))%4)
class GLB:
    def __init__(self,path):
        self.path=path; d=path.read_bytes(); l=struct.unpack_from('<I',d,12)[0]
        self.g=json.loads(d[20:20+l]); self.b=bytearray(d[28+l:])
    def node(self,key):return next(n for n in self.g['nodes'] if n['name']==key)
    def prims(self,n):return self.g['meshes'][n['mesh']]['primitives']
    def read(self,k):
        a=self.g['accessors'][k];v=self.g['bufferViews'][a['bufferView']]
        n={'VEC3':3,'SCALAR':1,'VEC4':4}[a['type']]
        dt=np.dtype({5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']])
        return np.ndarray((a['count'],n),dtype=dt,buffer=self.b,offset=v.get('byteOffset',0)+a.get('byteOffset',0),strides=(v.get('byteStride',n*dt.itemsize),dt.itemsize)).copy()
    def acc(self,a,typ,comp):
        a=np.ascontiguousarray(a,dtype='<u4' if comp==5125 else '<f4')
        raw=a.tobytes(); v={'buffer':0,'byteOffset':len(self.b),'byteLength':len(raw)}
        self.b.extend(aligned(raw)); self.g['bufferViews'].append(v)
        info={'bufferView':len(self.g['bufferViews'])-1,'componentType':comp,'count':len(a),'type':typ}
        if typ=='VEC3':info.update(min=a.min(0).tolist(),max=a.max(0).tolist())
        self.g['accessors'].append(info);return len(self.g['accessors'])-1
    def mesh(self,p,idx,translate=(0,0,0),scale=None):
        inds=self.read(p['indices']).reshape(-1,3) if idx is None else idx.reshape(-1,3)
        used,back=np.unique(inds.ravel(),return_inverse=True)
        A={k:self.read(v)[used] for k,v in p['attributes'].items()}
        A['POSITION']+=np.array(translate,dtype=np.float32)
        if scale is not None:
            A['POSITION']*=np.array(scale,dtype=np.float32)
            n=A['NORMAL']/np.array(scale); A['NORMAL']=n/np.maximum(np.linalg.norm(n,axis=1)[:,None],1e-9)
        q={k:v for k,v in p.items() if k not in ('attributes','indices')}
        q['attributes']={k:self.acc(a,'VEC'+str(a.shape[1]),5126) for k,a in A.items()}
        q['indices']=self.acc(back,'SCALAR',5125)
        return q
    def parts(self,n,p):
        A=self.read(p['attributes']['POSITION'])+n.get('translation',[0,0,0])
        I=self.read(p['indices']).reshape(-1,3)
        _,inv=np.unique(A.round(5),axis=0,return_inverse=True);ii=inv[I]
        e=np.stack([ii,np.roll(ii,1,axis=1)],axis=-1).reshape(-1,2)
        _,labels=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(inv.max()+1,)*2),directed=False)
        labels=labels[ii[:,0]]
        for k in np.unique(labels):
            J=I[labels==k];a=A[J.ravel()];yield J,a.min(0),a.max(0)
    def extract(self,node,classifier):
        """Return semantic pieces as (source primitive, indices); remove them from node."""
        n=self.node(node); out={};keep=[]
        for p in self.prims(n):
            groups={}
            for idx,lo,hi in self.parts(n,p):
                key=classifier(p['material'],lo,hi)
                groups.setdefault(key,[]).append(idx)
            for key,x in groups.items():
                idx=np.concatenate(x)
                if key is None:
                    if len(groups)==1:keep.append(p)
                    else:keep.append(self.mesh(p,idx))
                else:out.setdefault(key,[]).append((p,idx))
        self.g['meshes'][n['mesh']]['primitives']=keep
        return out
    def addnode(self,name,prims,translation,parent=None):
        m=len(self.g['meshes']);self.g['meshes'].append({'primitives':prims})
        n={'name':name,'translation':list(translation),'mesh':m};k=len(self.g['nodes']);self.g['nodes'].append(n)
        if parent is None:self.g['scenes'][0]['nodes'].append(k)
        else:parent.setdefault('children',[]).append(k)
        return n
    def primitives_at(self,parts,source_origin,new_origin):
        delta=np.array(source_origin)-np.array(new_origin)
        return [self.mesh(p,idx,delta) for p,idx in parts]
    def subtree(self,node,transform,scale):
        n=self.node(node)
        self.g['meshes'][n['mesh']]['primitives']=[self.mesh(p,None,scale=scale) for p in self.prims(n)]
        n['translation']=list(transform)
    def addpanel(self,node,name,parts,pivot):
        n=self.node(node);orig=np.array(n.get('translation',[0,0,0]));pv=np.array(pivot)
        return self.addnode(name,self.primitives_at(parts,orig,pv),pv-orig,parent=n)
    def block(self,mat,center,size):
        P,N,I=box(center,size,.0015)
        return {'attributes':{'POSITION':self.acc(P,'VEC3',5126),'NORMAL':self.acc(N,'VEC3',5126)},'indices':self.acc(I,'SCALAR',5125),'material':mat}
    def finish(self, compact_indices=False):
        # Compact the buffers: extracted faces must not retain stale position bounds.
        old=self.g['accessors']; views=self.g['bufferViews']; data=self.b
        new=[];nv=[];nb=bytearray();mapping={}
        for mesh in self.g['meshes']:
            for p in mesh['primitives']:
                for target,k in [(p,'indices'),*[(p['attributes'],k) for k in p['attributes']]]:
                    oldid=target[k]
                    if oldid not in mapping:
                        a=old[oldid].copy();v=views[a['bufferView']]
                        start=v.get('byteOffset',0);raw=bytes(data[start:start+v['byteLength']])
                        # Every index fits in an unsigned short for the sample. Keep the exact
                        # values, ordering, vertices and normals while reducing transfer size.
                        if compact_indices and k=='indices' and a['componentType']==5125:
                            indices=self.read(oldid)
                            if int(indices.max(initial=0))<=65535:
                                raw=indices.astype('<u2').tobytes()
                                a['componentType']=5123
                                a.pop('byteOffset',None)
                                v={**v,'byteLength':len(raw)}
                        newview={**v,'byteOffset':len(nb)};nb.extend(aligned(raw))
                        a['bufferView']=len(nv);nv.append(newview);mapping[oldid]=len(new);new.append(a)
                    target[k]=mapping[oldid]
        self.g.update(accessors=new,bufferViews=nv,buffers=[{'byteLength':len(nb)}])
        h=aligned(json.dumps(self.g,separators=(',',':')).encode(),b' ')
        self.path.write_bytes(struct.pack('<4sIIII',b'glTF',2,28+len(h)+len(nb),len(h),0x4e4f534a)+h+struct.pack('<II',len(nb),0x004e4942)+nb)

def refine(out):
    home=out/'home.json';doc=json.loads(home.read_text('utf8'))
    items={i['id']:i for i in doc['items']}
    if 'bath-mirror-cabinet' in items:raise ValueError('Already refined')
    cut=GLB(out/'home.glb');full=GLB(out/'walls.glb')
    def entry(id,room,type,name,xyz,size,**props):
        i=dict(id=id,room=room,type=type,name=name,x=xyz[0],y=xyz[1],z=xyz[2],size=size,**props)
        doc['items'].append(i);items[id]=i;return i
    def change(id,x=None,y=None,z=None,size=None,angle=None):
        i=items[id];n=cut.node(id)
        old=i['size'];size=old if size is None else size
        xyz=[i['x'] if x is None else x,i['y'] if y is None else y,i['z'] if z is None else z]
        scale=np.array(size)/np.array(old)
        cut.subtree(id,xyz,scale[[0,2,1]])
        i.update(x=xyz[0],y=xyz[1],z=xyz[2],size=size)
        if angle is not None:
            n['rotation']=[0,float(np.sin(np.radians(angle)/2)),0,float(np.cos(np.radians(angle)/2))]
            i['angle']=angle
        return i
    # Preserve the existing mirrored steel cabinet's dimensions and internal shelves.
    def mirror_cab(lo,hi):
        return (lo[0]>1.155 and hi[0]<1.854 and lo[1]>1.05 and hi[1]<1.795 and lo[2]>3.005 and hi[2]<3.175)
    def cabinet_class(mat,lo,hi):
        if mirror_cab(lo,hi) and mat in (149,159):return 'door' if lo[2]>3.14 else 'body'
    parts=cut.extract('shell',cabinet_class)
    assert set(parts)=={'body','door'},parts.keys()
    xyz=[1.505,1.058,3.09]
    n=cut.addnode('bath-mirror-cabinet',cut.primitives_at(parts['body'],[0,0,0],xyz),xyz)
    pivot=[1.164,1.058,3.158]
    cut.addnode('hinge-neg-bath-mirror-cabinet-0',cut.primitives_at(parts['door'],[0,0,0],pivot),np.array(pivot)-xyz,n)
    entry('bath-mirror-cabinet','bath','fixture','不锈钢镜柜',xyz,[.688,.158,.728],fixed=True,cabinetDoors=True)
    removed=full.extract('shell',lambda mat,lo,hi:'cab' if mat in (159,170) and mirror_cab(lo,hi) else None)
    assert 'cab' in removed
    # Remove duplicated fixed mirror from both views; preserve its glass as a movable item.
    orig=cut.node('fixed-16')['translation']
    mirror=cut.extract('fixed-16',lambda mat,lo,hi:'mirror' if mat==111 else None)['mirror']
    center=[.2385,.342,3.437]
    raw=mirror[0][0]
    # Local front +Z faces the hall, with the measured width, depth and height.
    mat=raw['material']
    p=cut.block(mat,[0,.677,0],[.584,1.354,.014])
    cut.addnode('hall-door-mirror',[p],center)
    entry('hall-door-mirror','hall','mirror','走廊门长镜',center,[.584,.014,1.354],angle=96,mount='wall',doorMount='fixed-16')
    removed=full.extract('shell',lambda mat,lo,hi:'mirror' if mat==63 and .195<lo[0]<.22 and hi[0]<.28 and .32<lo[1]<.35 and 1.69<hi[1]<1.72 and 3.12<lo[2]<3.16 and 3.72<hi[2]<3.75 else None)
    assert 'mirror' in removed
    # Real sliding iron grille: keep stationary track/frame, move only the grille leaf.
    def gate_class(mat,lo,hi,mats):
        if mat in mats and -.25<lo[0] and hi[0]<-.105 and 2.155<lo[2] and hi[2]<3.07 and -.001<lo[1] and hi[1]<2.045:return 'gate'
    ag=cut.node('architecture')['translation'];p=cut.extract('architecture',lambda m,a,b:gate_class(m,a,b,(170,171)))['gate']
    xyz=[-.14,.016,2.6105]
    cut.addnode('living-iron-gate',cut.primitives_at(p,ag,xyz),xyz)
    entry('living-iron-gate','living','fixture','入户推拉铁门',xyz,[.112,.899,2.026],fixed=True,open=True)
    assert 'gate' in full.extract('shell',lambda m,a,b:gate_class(m,a,b,(180,181)))
    # Add the shorter raised seat clearance, making the storage bench extend toward the entrance.
    change('living-bench',z=.9515,size=[.358,1.077,.4395])
    entry('living-trash-bin','living','small','窄高垃圾桶',[.153,.006,1.657],[.22,.23,.48],color='#efeee9',fixtureStyle='trash-bin',procedural=True)
    # Reposition the heater to the perpendicular wall, immediately left/above shower head.
    change('bath-heater',x=2.225,y=1.5,z=3.09,angle=90)
    # More generous desk and keyboard, sized to the existing wall and adjacent sofa.
    change('living-piano',x=3.439,z=.89,size=[.392,1.36,.90])
    change('living-pc',x=3.415,z=1.95,size=[.44,.76,.74])
    change('living-stool',x=2.94,z=.94)
    # The new structural check exposes a 15 mm overlap of the old console with the hall jamb.
    change('living-console',z=2.64852)
    change('living-plant',z=2.685)
    change('living-monitor',x=3.47,z=1.95,y=.742)
    change('living-input',x=3.28,z=1.95,y=.742)
    # Match the vanity to its window-side wall: added depth comes from the bed's head end.
    old=items['bed-desk'].copy()
    change('bed-desk',z=-2.8815,size=[.738,.447,.8785])
    new=items['bed-desk']
    change('bed-bed',z=-1.7375,size=[1.099,1.835,.744])
    for id in ('bed-lamp','bed-fan','bed-vanity-mirror'):
        t=items[id];change(id,z=round(new['z']+(t['z']-old['z'])*new['size'][1]/old['size'][1],5))
    # Individual doors for fridge, bench and front-loading washer, and sliding drawers.
    # Extract the actual fronts and handles, then give them real pivots, not visual overlays.
    def fridge(m,a,b):
        if m in (18,13) and a[2]<6.09 and b[2]<6.102 and a[1]>.068 and b[1]<1.70 and b[0]-a[0]>.50:
            return 'top' if a[1]>.81 else 'bottom'
        if m==6 and a[1]>1.5 and b[2]<6.05:return 'top'
    p=cut.extract('kitchen-fridge',fridge)
    carcass=cut.extract('kitchen-fridge',lambda m,a,b:'body' if m==17 and b[1]-a[1]>1.5 else None)
    assert 'body' in carcass
    fr=cut.node('kitchen-fridge');ox,oy,oz=fr['translation']
    def fridgeblock(mat,c,size):
        cut.prims(fr).append(cut.block(mat,np.array(c)-[ox,oy,oz],size))
    for x in [.36,.929]:fridgeblock(17,[x,.859,6.355],[.028,1.672,.526])
    fridgeblock(17,[.645,.859,6.607],[.57,1.672,.028])
    for y in [.035,.817,1.682]:fridgeblock(17,[.645,y,6.355],[.57,.028,.526])
    for y in [.36,1.11,1.41]:fridgeblock(16,[.645,y,6.354],[.54,.018,.477])
    for key,y in [('top',.825),('bottom',.071)]:
        assert key in p;cut.addpanel('kitchen-fridge','hinge-pos-kitchen-fridge-'+key,p[key],[.354,y,6.09])
    def washer(m,a,b):
        if .178<a[1] and b[1]<.618 and a[0]>1.50 and b[0]<1.95 and b[2]<6.058 and m in (9,16,6,13,14):
            # All concentric rings, glass and small front handle at the door's height.
            return 'door'
    p=cut.extract('kitchen-washer',washer);assert 'door'in p
    cut.addpanel('kitchen-washer','hinge-pos-kitchen-washer-0',p['door'],[1.525,.18,6.041])
    # Add a dark recessed drum mouth beneath the real articulated circular door.
    from fixture_details import turned
    washer=cut.node('kitchen-washer');origin=np.array(washer['translation'])
    P,N,I=turned(np.array([1.728,.397,6.045])-origin,(0,0,-1),[(0,.179),(.002,.180),(.004,.163),(.006,.160),(.006,0)],48)
    cut.prims(washer).append({'attributes':{'POSITION':cut.acc(P,'VEC3',5126),'NORMAL':cut.acc(N,'VEC3',5126)},'indices':cut.acc(I,'SCALAR',5125),'material':6})

    def drawer(m,a,b):
        if m in (8,9) and a[0]>.95 and b[0]<1.433 and a[2]>6.05 and b[2]<6.09 and b[1]<.84:
            return str(min(2,int((a[1]-.08)/.253 + .03))) if m==8 else str(min(2,int((a[1]-.32)/.253+.03)))
    p=cut.extract('fixed-2',drawer)
    assert len(p)==3,p.keys()
    boxbody=cut.extract('fixed-2',lambda m,a,b:'body' if m==8 and b[1]-a[1]>.7 and b[0]<1.433 else None)
    assert 'body' in boxbody
    f2=cut.node('fixed-2');org=np.array(f2['translation'])
    def drawerblock(node,mat,c,size):
        cut.prims(node).append(cut.block(mat,np.array(c)-org,size))
    for x in [.967,1.419]:drawerblock(f2,8,[x,.435,6.351],[.026,.78,.544])
    drawerblock(f2,8,[1.193,.435,6.61],[.43,.78,.026])
    for y in [.057,.812]:drawerblock(f2,8,[1.193,y,6.351],[.43,.024,.544])
    for key,parts in p.items():
        leaf=cut.addpanel('fixed-2','slide-drawer-'+key,parts,f2['translation'])
        bottom=.09+int(key)*.253
        drawerblock(leaf,8,[1.193,bottom+.018,6.30],[.423,.026,.43])
        for x in [1.0,1.386]:drawerblock(leaf,8,[x,bottom+.092,6.30],[.024,.16,.43])
        drawerblock(leaf,8,[1.193,bottom+.092,6.512],[.41,.16,.024])

    # Make the bench a true opening cabinet by keeping its existing fronts and adding the hollow body.
    bench=cut.node('living-bench');z0=items['living-bench']['z']
    def bench_class(m,a,b):
        if m in (130,132,133) and a[0]>.35 and b[0]<.39:return 'a' if (a[2]+b[2])/2<z0 else 'b'
        if m==119:return 'body'
    p=cut.extract('living-bench',bench_class)
    assert set(p)=={'a','b','body'},p.keys()
    o=np.array(bench['translation']);w,d,h=items['living-bench']['size'];bodyH=.395
    for xx in [-w/2+.016,w/2-.016]:
        if xx<0:cut.prims(bench).append(cut.block(119,[xx,bodyH/2,0],[.032,bodyH,d-.012]))
    for zz in [-d/2+.015,d/2-.015,0]:
        cut.prims(bench).append(cut.block(119,[0,bodyH/2,zz],[w-.012,bodyH,.03]))
    for yy in [.026,.377]:
        cut.prims(bench).append(cut.block(119,[0,yy,0],[w-.012,.025,d-.01]))
    for key,sign in [('a',-1),('b',1)]:
        z=z0+sign*(d/2-.015)
        cut.addpanel('living-bench',('hinge-pos-' if sign<0 else 'hinge-neg-')+'living-bench-'+key,p[key],[.366,.07,z])
    # Sliding shower glass: move the front track's nearer panel along its existing parallel track.
    def shower(m,a,b):
        if .17<a[1] and b[1]<1.94 and a[0]>2.30 and b[0]<2.76 and 3.896<a[2] and b[2]<3.955 and m in (164,149,153):return 'slide'
        if m==153 and 2.38<a[0] and b[0]<2.43 and 3.915<a[2] and b[2]<3.956:return 'slide'
    p=cut.extract('fixed-6',shower)
    if 'slide' in p:cut.addpanel('fixed-6','slide-shower',p['slide'],cut.node('fixed-6')['translation'])
    # Metadata for visual state and collision.
    names={'fixed-13':'卫生间门','fixed-14':'卧室门','fixed-15':'衣帽间门','fixed-16':'走廊门','fixed-17':'入户木门'}
    for key,name in names.items():items[key].update(name=name,open=key!='fixed-17')
    for key in ['kitchen-fridge','kitchen-washer','fixed-2','living-bench','fixed-6']:items[key]['cabinetDoors']=True
    cut.finish(compact_indices=True);full.finish()
    home.write_text(json.dumps(doc,ensure_ascii=False,indent=1)+'\n','utf8')

if __name__=='__main__':refine(Path(sys.argv[1] if len(sys.argv)>1 else 'docs'))
