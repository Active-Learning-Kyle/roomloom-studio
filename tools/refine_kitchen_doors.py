"""Revise only the two marked kitchen cabinet fronts in the numeric sample."""
from pathlib import Path
import sys,numpy as np
from refine_interactions import GLB

def revise_kitchen(out):
    cut=GLB(out/'home.glb')
    root=cut.node('kitchen-fan-cabinet');leaf=cut.node('hinge-neg-kitchen-fan-cabinet-1')
    old=np.array(root['translation'])+np.array(leaf['translation'])
    pivot=np.array([2.038,2.015,5.149])
    # The full door retains its closed geometry but swings from the opposite edge.
    cut.g['meshes'][leaf['mesh']]['primitives']=[cut.mesh(p,None,old-pivot) for p in cut.prims(leaf)]
    leaf['translation']=(pivot-np.array(root['translation'])).tolist()

    # Facing the fridge-side run: left to right is descending world X.
    # Keep the same 1.460m body, three equal modules and the existing 5mm reveals.
    root=cut.node('fixed-11');org=np.array(root['translation']);pitch=1.46/3
    keys=['hinge-pos-fixed-11-0','hinge-neg-fixed-11-1','hinge-pos-fixed-11-2']
    for k,key in enumerate(keys):
        leaf=cut.node(key);oldOrigin=org+np.array(leaf['translation'])
        door=next(p for p in cut.prims(leaf) if p['material']==179)
        oldX=cut.read(door['attributes']['POSITION'])[:,0]+oldOrigin[0]
        oldlow,oldhigh=float(oldX.min()),float(oldX.max())
        newlow=2.410-(k+1)*pitch+.0025;newhigh=2.410-k*pitch-.0025
        scale=(newhigh-newlow)/(oldhigh-oldlow)
        pivot=oldOrigin.copy();pivot[0]=newlow if k!=1 else newhigh
        for p in cut.prims(leaf):
            P=cut.read(p['attributes']['POSITION']);N=cut.read(p['attributes']['NORMAL'])
            P[:,0]=(P[:,0]+oldOrigin[0]-oldlow)*scale+newlow-pivot[0]
            N[:,0]/=scale;N/=np.maximum(np.linalg.norm(N,axis=1)[:,None],1e-9)
            p['attributes']['POSITION']=cut.acc(P,'VEC3',5126)
            p['attributes']['NORMAL']=cut.acc(N,'VEC3',5126)
        leaf['translation']=(pivot-org).tolist()

    # Remove the surplus fourth leaf, not just hide it. Keep stored first/second
    # panel keys and map any old rightmost state to the new third in the editor.
    gone=cut.node('hinge-neg-fixed-11-3')
    idx=cut.g['nodes'].index(gone);mesh=gone['mesh']
    cut.g['nodes'].pop(idx);cut.g['meshes'].pop(mesh)
    def reindex(ids):return [k-(k>idx) for k in ids if k!=idx]
    for n in cut.g['nodes']:
        if 'children' in n:n['children']=reindex(n['children'])
        if n.get('mesh',-1)>mesh:n['mesh']-=1
    for sc in cut.g['scenes']:sc['nodes']=reindex(sc['nodes'])
    # Real three-bay carcass, with narrow partitions behind the door joins.
    root=cut.node('fixed-11')
    for seam in [2.410-pitch,2.410-2*pitch]:
        cut.prims(root).append(cut.block(8,np.array([seam,1.905,6.465])-org,[.016,.738,.295]))
    cut.finish(compact_indices=True)

if __name__=='__main__':revise_kitchen(Path(sys.argv[1] if len(sys.argv)>1 else 'docs'))
