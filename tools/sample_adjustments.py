"""Metric revisions for the public and offline editor. Source GLBs use Y up."""
import numpy as np

CURTAINS = {
    '侧收的浅色窗帘': ('living', '客厅窗帘'),
    '灰米色褶帘': ('bed', '卧室窗帘'),
    '窗下浅色挂布': ('closet', '衣帽间窗帘'),
}

def adjust_vertices(points, name, key):
    z = points[:, 2].copy()
    if z.max() <= 2.998:
        return
    # The basin and shower stay in place. Lengthen the space before the toilet
    # and translate the kitchen intact, including its corridor-side partition.
    if key in ('fixed-3', 'fixed-4', 'fixed-6', 'fixed-16', 'bath-rug'):
        return
    if key in ('fixed-5', 'bath-stool', 'fixed-13'):
        points[:, 2] += .16
    else:
        entrance = points[:, 0].max() < 1.151
        if entrance:
            points[:, 2] += np.interp(z, [2.998, 3.66, 3.73, 4.38], [0, .20, .20, .16])
        else:
            points[:, 2] += np.interp(z, [3.852, 4.0], [0, .16])
    # Four centimetres come off the latch edge. Hinge and right jamb stay together.
    if key == 'fixed-13':
        points[:, 0] = 1.154 + (points[:, 0] - 1.154) * (.627 / .667)
    elif name in ('门把手座', '门球把手') and z.min() > 4.2 and points[:, 0].max() < 1.9:
        points[:, 0] -= .04
