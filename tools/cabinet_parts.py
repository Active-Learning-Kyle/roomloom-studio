"""Retain cabinet door pivots and replace solid placeholder carcasses with panels."""
import numpy as np
from fixture_details import box, combine

# The axis and sign point out of the real cabinet opening.
FRONTS = {
    'bed-cab': (0, 1), 'fixed-0': (0, -1), 'fixed-4': (2, 1),
    'fixed-7': (2, -1), 'fixed-8': (2, -1), 'fixed-9': (2, 1),
    'fixed-11': (2, -1), 'fixed-12': (2, -1),
}
DOORS = {'深木饰面柜门', '哑光柜门', '柜门', '浅木吊柜门', '吊柜独立门板', '木纹平板柜门'}
GRIPS = {'深色小拉手', '暗拉手', '吊柜小钮', '柜底握边'}
BODIES = {'高柜柜体', '水槽柜箱', '地柜箱体', '门头整排吊柜', '整排浅木吊柜', '吊柜箱'}

def carcass(points, axis, front):
    lo, hi = points.min(axis=0), points.max(axis=0)
    center, size = (lo+hi)/2, hi-lo
    panels = []
    def panel(k, at):
        dims, pos = size.copy(), center.copy()
        dims[k] = min(.016, size[k]/4)
        pos[k] += at*(size[k]-dims[k])/2
        panels.append(box(pos, dims, .001))
    panel(axis, -front)
    for k in [1, 2-axis]:
        for sign in [-1, 1]: panel(k, sign)
    return combine(panels)

def identify(key, name, points):
    if key not in FRONTS: return None
    base, _, suffix = name.partition('.')
    if base not in DOORS | GRIPS: return None
    idx = int(suffix or 0)
    axis, front = FRONTS[key]
    # Paired fronts hinge at their outer edges. The knobs on fixed-7 are all on the right.
    side = 1 if key != 'fixed-7' and idx % 2 else -1
    return idx, axis, front, side, base in DOORS

def pivot(points, axis, front, side):
    lo, hi = points.min(axis=0), points.max(axis=0)
    center = (lo+hi)/2
    span = 2-axis
    center[span] = (hi if side == 1 else lo)[span]
    center[axis] = (lo if front == 1 else hi)[axis]
    turn = side * front * (1 if axis == 2 else -1)
    return center, turn
