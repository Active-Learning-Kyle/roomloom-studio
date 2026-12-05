
from pathlib import Path
import json,sys,numpy as np
from refine_interactions import GLB

def revise(out):
    # The source is only the previous numeric, public model. No reference images.
    home=out/'home.json';doc=json.loads(home.read_text('utf8'))
    items={i['id']:i for i in doc['items']}
    cut=GLB(out/'home.glb')
    def rehinge(key,child,pivot,translation=(0,0,0)):
        root=cut.node(key);leaf=cut.node(child)
        orig=np.array(root['translation'])+np.array(leaf['translation'])
        delta=orig+np.array(translation)-np.array(pivot)
        cut.g['meshes'][leaf['mesh']]['primitives']=[cut.mesh(p,None,delta) for p in cut.prims(leaf)]
        leaf['translation']=(np.array(pivot)-root['translation']).tolist()
    # The mirror cabinet opens outward on its right edge, not its left.
    rehinge('bath-mirror-cabinet','hinge-neg-bath-mirror-cabinet-0',[1.841,1.058,3.158])
    # Enlarge the blind-corner return's carcass depth; the door face now meets the first
    # run with a 13.5mm reveal, rather than a 176.5mm exposed blank infill.
    root=cut.node('kitchen-fan-cabinet')
    parts=cut.extract('kitchen-fan-cabinet',lambda m,a,b:'return' if m==185 and a[2]>5.14 else None)
    assert 'return' in parts
    oldFront,newFront,back=2.202,2.039,2.512
    for p,idx in parts['return']:
        q=cut.mesh(p,idx)
        A=cut.read(q['attributes']['POSITION']);N=cut.read(q['attributes']['NORMAL'])
        factor=(back-newFront)/(back-oldFront);org=root['translation'][0]
        A[:,0]=(A[:,0]+org-back)*factor+back-org
        N[:,0]/=factor;N/=np.maximum(np.linalg.norm(N,axis=1)[:,None],1e-9)
        q['attributes']['POSITION']=cut.acc(A,'VEC3',5126);q['attributes']['NORMAL']=cut.acc(N,'VEC3',5126)
        cut.prims(root).append(q)
    rehinge('kitchen-fan-cabinet','hinge-neg-kitchen-fan-cabinet-1',[2.038,2.015,5.603],[-.163,0,0])
    # Fixed front pane belongs on the mirror side. Keep the glass on its own
    # parallel track, separated in depth from the movable right pane.
    root=cut.node('fixed-6');org=np.array(root['translation'])
    parts=cut.extract('fixed-6',lambda m,a,b:'fixed-front' if (m==164 and a[0]>2.32 and a[2]>3.91) or (m==149 and 2.765<a[0]<2.78 and a[1]>.17 and b[1]<1.95) else None)
    assert 'fixed-front' in parts
    for p,idx in parts['fixed-front']:cut.prims(root).append(cut.mesh(p,idx,[-.415,0,.018]))
    # Closed geometry covers the toilet-side opening. Opening translates -0.415m.
    leaf=cut.node('slide-shower');leaf['translation'][0]+=.032
    cut.prims(root).append(cut.block(149,np.array([2.3575,.1675,3.922])-org,[.895,.019,.054]))
    # widen the top guide by a few millimetres on its outer edge (two parallel lanes).
    cut.prims(root).append(cut.block(149,np.array([2.3625,1.945,3.944])-org,[.895,.022,.014]))
    # Move the heater towards the window above the shower head, along the same wall.
    items['bath-heater']['x']=2.49;cut.node('bath-heater')['translation'][0]=2.49
    # Mirror lies in front of, not within, the original 33mm wood door slab.
    mirror=items['hall-door-mirror'];t=np.array([.084,.7996]);t/=np.linalg.norm(t);n=np.array([t[1],-t[0]])
    h=np.array([.1702,2.941]);old=np.array([mirror['x'],mirror['z']])-h
    pos=h+t*np.dot(old,t)+n*(.033/2+mirror['size'][1]/2+.002)
    mirror['x'],mirror['z']=map(float,pos)
    cut.node('hall-door-mirror')['translation']=[mirror['x'],mirror['y'],mirror['z']]
    cut.finish(compact_indices=True)
    home.write_text(json.dumps(doc,ensure_ascii=False,indent=1)+'\n','utf8')
if __name__=='__main__':revise(Path(sys.argv[1] if len(sys.argv)>1 else 'docs'))
