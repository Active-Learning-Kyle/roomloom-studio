"""Metric revisions for the public and offline editor. Source GLBs use Y up."""
import numpy as np

CURTAINS = {
    '侧收的浅色窗帘': ('living', '客厅窗帘'),
    '灰米色褶帘': ('bed', '卧室窗帘'),
    '窗下浅色挂布': ('closet', '衣帽间窗帘'),
}

def _revision_three(points, name, key):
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

# The doorway and its shared partition move as one. Offsets are estimates in metres.
BATH_WALL_SHIFT = .14

def adjust_vertices(points, name, key):
    _revision_three(points, name, key)
    x, z = points[:, 0].copy(), points[:, 2].copy()
    if z.max() < 2.998:
        return
    part = name.split('.')[0]
    if key in ('fixed-3', 'fixed-6'):
        # Keep sections of rail and glass at their original thicknesses. Extend the pan,
        # tracks, curb and both faces of the enclosure to the same corner.
        points[:, 0] -= np.interp(x, [1.985, 2.30], [.045, 0])
        points[:, 2] += np.interp(z, [3.06, 3.79], [0, .105])
    elif key == 'bath-rug':
        points[:, 2] = 3.508 + (z - 3.492) * (.47 / .23)
        points[:, 0] -= .035
    elif key == 'fixed-4' or part in (
        '不锈钢层板', '不锈钢柜侧', '镜柜背板', '卫浴镜面正面', '卫浴镜面背面', '镜门背面'
    ):
        # Keep the basin and its mirror aligned beside the deeper glass return.
        points[:, 0] -= .07
    elif key in ('fixed-13', 'fixed-1', 'fixed-9', 'fixed-10', 'kitchen-hob'):
        points[:, 2] += BATH_WALL_SHIFT
    elif key == 'fixed-0':
        # Shorten only the plain worktop end of the sink run. Keep the bowl and taps intact.
        points[:, 2] += np.interp(z, [4.745, 5.34], [BATH_WALL_SHIFT, 0])
    elif key == 'shell':
        if part.startswith(('卫生间入口墙', '走廊东墙 · 卫生间开口旁')):
            points[:, 2] += np.interp(z, [3.03, 3.86], [0, BATH_WALL_SHIFT])
        elif part in ('入口金属门槛', '木门套', '横门套', '卫生间门铰链轴', '门把手座', '门球把手') and (
            x.min() >= 1.0 and x.max() < 1.8 and 3.86 < z.min() < 4.60
        ):
            points[:, 2] += BATH_WALL_SHIFT
        elif part.startswith('厨房长灯'):
            points[:, 2] += BATH_WALL_SHIFT / 2
        else:
            # Extend the tiled floor, hall rail and bathroom side of the wall. Take the
            # extra space from the near end of the kitchen, before either window starts.
            points[:, 2] += np.interp(z, [4.535, 4.594, 4.745, 5.15],
                                      [0, BATH_WALL_SHIFT, BATH_WALL_SHIFT, 0])
