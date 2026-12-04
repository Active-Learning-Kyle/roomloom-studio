// Dimensions of the raised shelf relative to the surveyed console's bounding box.
const deskHeights = {
  'living-pc': 0.64,
  'closet-desk': 0.887,
  'bed-desk': 0.87,
  'fixed-1': 0.922,
  'fixed-2': 0.96,
}
const topTypes = ['table', 'cabinet', 'bench', 'wallShelf', 'counter', 'seat']
export function surfaces(i) {
  if (i.asset === 'living-console')
    return [
      { id: 'top', label: '桌面', x: 0, z: 0, w: 1, d: 1, h: 0.8 },
      { id: 'shelf', label: '上层搁板', x: 0.07, z: 0.161, w: 0.74, d: 0.561, h: 1 },
    ]
  if (i.faces?.length) return i.faces
  if (!i.profile) {
    const lowTops = {
      seat: [0.54, 0.94, 0.78, 0.06],
      sofa: [0.465, 0.8, 0.69, 0.08],
      bed: [0.65, 0.98, 0.92, 0.025],
    }
    const shape = lowTops[i.type]
    if (shape)
      return [
        { id: 'top', label: '台面', x: 0, z: shape[3], w: shape[1], d: shape[2], h: shape[0] },
      ]
  }
  if (!topTypes.includes(i.type)) return []
  return [{ id: 'top', label: '台面', x: 0, z: 0, w: 1, d: 1, h: deskHeights[i.asset] || 1 }]
}
export const surface = (i) => surfaces(i).length > 0
export function surfacePlane(i, id) {
  const list = surfaces(i),
    p = list.find((p) => p.id === id) || list[0]
  if (!p) return null
  const [w, d, h] = i.size,
    rad = (i.angle * Math.PI) / 180,
    c = Math.cos(rad),
    s = Math.sin(rad)
  return {
    id: p.id,
    label: p.label,
    x: i.x + c * p.x * w + s * p.z * d,
    z: i.z - s * p.x * w + c * p.z * d,
    y: i.y + h * p.h,
    w: w * p.w,
    d: d * p.d,
    angle: i.angle,
  }
}
export function supportPoint(i, plane, x, z) {
  const rad = (plane.angle * Math.PI) / 180,
    c = Math.cos(rad),
    s = Math.sin(rad)
  const angle = ((i.angle - plane.angle) * Math.PI) / 180,
    ca = Math.abs(Math.cos(angle)),
    sa = Math.abs(Math.sin(angle))
  const [ox, oz, fw, fd] = i.foot || [
    0,
    0,
    i.type === 'plant' ? 0.45 : 1,
    i.type === 'plant' ? 0.45 : 1,
  ]
  const offsetX = Math.cos(angle) * ox * i.size[0] + Math.sin(angle) * oz * i.size[1]
  const offsetZ = -Math.sin(angle) * ox * i.size[0] + Math.cos(angle) * oz * i.size[1]
  const padX = (plane.w - (ca * fw * i.size[0] + sa * fd * i.size[1])) / 2
  const padZ = (plane.d - (sa * fw * i.size[0] + ca * fd * i.size[1])) / 2
  if (padX < -0.003 || padZ < -0.003) return null
  const dx = x - plane.x,
    dz = z - plane.z
  const u =
    Math.max(-Math.max(0, padX), Math.min(Math.max(0, padX), c * dx - s * dz + offsetX)) - offsetX
  const v =
    Math.max(-Math.max(0, padZ), Math.min(Math.max(0, padZ), s * dx + c * dz + offsetZ)) - offsetZ
  return { x: plane.x + c * u + s * v, z: plane.z - s * u + c * v }
}
