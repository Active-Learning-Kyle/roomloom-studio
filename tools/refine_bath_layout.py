"""Measured, limited numeric geometry revision for the shower and mirror."""
from pathlib import Path
import json,sys,numpy as np
from refine_interactions import GLB

EXTEND=.075
SHOWER_OLD_END=3.953
BATH_END=4.745

def revise_bath(out):
    home=out/'home.json';d=json.loads(home.read_text('utf8'))
    by={i['id']:i for i in d['items']};cut=GLB(out/'home.glb')
    # Mounting surface centre: use the actual leaf vector and preserve the
    # 2mm clearance from the wood door surface.
    mirror=by['hall-door-mirror'];host=by['fixed-16']
    v=np.array([.084,.7996]);t=v/np.linalg.norm(v);n=np.array([t[1],-t[0]])
    center=np.array([.1702,2.941])+v/2+n*(.033/2+mirror['size'][1]/2+.002)
    mirror['x'],mirror['z']=map(float,center)
    mirror['y']=host['y']+(host['size'][2]-mirror['size'][2])/2
    cut.node('hall-door-mirror')['translation']=[mirror['x'],mirror['y'],mirror['z']]

    # Increase the depth toward the toilet, leaving the back wall, shower head,
    # drain and front track thickness fixed. Middle lengths increase smoothly.
    def stretch_z(z):return z+EXTEND*np.clip((z-3.045)/(.85),0,1)
    factor=1+EXTEND/.85
    def stretch_node(node,oldorg,neworg,drain=False,close_pane=False):
        for p in cut.prims(node):
            P=cut.read(p['attributes']['POSITION'])+oldorg;N=cut.read(p['attributes']['NORMAL'])
            if not(drain and p['material']==146):
                middle=(P[:,2]>3.045)&(P[:,2]<3.895)
                P[:,2]=stretch_z(P[:,2]);N[middle,2]/=factor
            if close_pane:
                # A short wall-side channel avoids the real projecting window
                # sill. Moving glass ends just before its inner face.
                k=(2.739-2.3335)/(2.7865-2.3335)
                P[:,0]=2.3335+(P[:,0]-2.3335)*k;N[:,0]/=k
            N/=np.maximum(np.linalg.norm(N,axis=1)[:,None],1e-9)
            p['attributes']['POSITION']=cut.acc(P-neworg,'VEC3',5126);p['attributes']['NORMAL']=cut.acc(N,'VEC3',5126)

    for key in ['fixed-3','fixed-6']:
        node=cut.node(key);old=np.array(node['translation'])
        if key=='fixed-6':
            # Replace just the far-wall upright with a shaped channel that
            # passes above/below the existing window sill rather than through it.
            removed=cut.extract(key,lambda m,a,b:'jamb' if m==149 and a[0]>2.78 and a[2]>3.90 and a[1]<.17 and b[1]>1.94 else None)
            assert 'jamb' in removed
        new=old+np.array([0,0,EXTEND/2])
        stretch_node(node,old,new,drain=key=='fixed-3')
        for k in node.get('children',[]):
            child=cut.g['nodes'][k];childOld=old+np.array(child['translation']);childNew=childOld+np.array([0,0,EXTEND])
            stretch_node(child,childOld,childNew,close_pane=child['name']=='slide-shower')
            child['translation']=(childNew-new).tolist()
        node['translation']=new.tolist()
        i=by[key];i['z']+=EXTEND/2;i['size'][1]+=EXTEND
        if key=='fixed-6':
            # Small aluminium adapter terminating the track on the room side
            # of the existing window sill (1.098–1.122m).
            for lo,hi in [(.158,1.096),(1.124,1.953)]:
                cut.prims(node).append(cut.block(149,np.array([2.778,(lo+hi)/2,3.93+EXTEND])-new,[.072,hi-lo,.031]))
            cut.prims(node).append(cut.block(149,np.array([2.744,1.055,3.93+EXTEND])-new,[.004,1.794,.03]))
            # Derive collision solids from the actual closed front, frame
            # and side glass components, in catalogue-local coordinates.
            solids=[];w,dep,h=i['size']
            for f in [node]+[cut.g['nodes'][k] for k in node.get('children',[])]:
                extra=np.zeros(3) if f is node else new
                for p in cut.prims(f):
                    for _,a,b in cut.parts(f,p):
                        a=a+extra;b=b+extra;mid=(a+b)/2;span=b-a
                        if min(span)<.0005:continue
                        solids.append([float((mid[0]-i['x'])/w),float((mid[2]-i['z'])/dep),float((mid[1]-i['y'])/h),
                          float(span[0]/w),float(span[2]/dep),float(span[1]/h)])
            i['solids']=[[round(x,6) for x in piece] for piece in solids]
    toilet=by['fixed-5'];end=SHOWER_OLD_END+EXTEND
    z=(end+BATH_END)/2;shift=z-toilet['z'];toilet['z']=z
    cut.node('fixed-5')['translation'][2]=z
    stool=by['bath-stool'];stool['z']+=shift;cut.node('bath-stool')['translation'][2]=stool['z']
    cut.finish(compact_indices=True)
    home.write_text(json.dumps(d,ensure_ascii=False,indent=1)+'\n','utf8')

if __name__=='__main__':revise_bath(Path(sys.argv[1] if len(sys.argv)>1 else 'docs'))
