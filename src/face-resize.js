import { clamp, fits, family, surfaceY } from './layout.js'

export function movableFace(item, axis, sign, room) {
  if (!item || item.fixed || item.stored || item.hidden || item.locked) return false
  if (axis === 2) {
    if (sign < 0 && ['floor', 'top'].includes(item.mount)) return false
    if (sign > 0 && item.mount === 'ceiling') return false
  }
  // A wall fitting keeps its back on the mounting plane.
  if (item.mount === 'wall' && axis === (item.size[0] < item.size[1] ? 0 : 1)) {
    if (item.doorPaper) return sign > 0
    if (!room) return false
    const [l,n,r,s] = room.bounds
    const distances = [item.z-n,r-item.x,s-item.z,item.x-l]
    const side = distances.indexOf(Math.min(...distances))
    const towardRoom = [[0,1],[-1,0],[0,-1],[1,0]][side]
    const normal = faceNormal(item, axis, sign)
    return normal[0]*towardRoom[0] + normal[2]*towardRoom[1] > .5
  }
  return true
}

export function faceNormal(item, axis, sign) {
  const angle = (item.angle || 0) * Math.PI / 180
  if (axis === 2) return [0, sign, 0]
  return axis === 0
    ? [sign * Math.cos(angle), 0, -sign * Math.sin(angle)]
    : [sign * Math.sin(angle), 0, sign * Math.cos(angle)]
}

// A face drag edits the envelope in the item's own axes. Supported objects keep their
// horizontal positions while their supporting shelves rise or fall.
export function stretchFace(doc, id, axis, sign, distance) {
  const item = doc.items.find(i => i.id === id)
  if (![0,1,2].includes(axis) || ![-1,1].includes(sign) || !Number.isFinite(distance) ||
      !movableFace(item, axis, sign, doc.rooms.find(r => r.id === item?.room))) return null
  const normal = faceNormal(item, axis, sign)
  const descendants = family(doc, id).filter(i => i !== item)
  const original = new Map(doc.items.map(i => [i.id, i]))
  function attempt(delta) {
    const root = { ...item, size: [...item.size] }
    root.size[axis] += delta
    root.x += normal[0] * delta / 2
    root.z += normal[2] * delta / 2
    if (axis === 2 && sign < 0) root.y -= delta
    const changes = new Map([[id, root]])
    function supported(child) {
      if (changes.has(child.id)) return changes.get(child.id)
      const parent = original.get(child.parent)
      const moved = supported(parent)
      const next = { ...child, y: child.y + surfaceY(moved, child.surfaceId) - surfaceY(parent, child.surfaceId) }
      changes.set(child.id, next)
      return next
    }
    descendants.forEach(supported)
    const projected = { ...doc, items: doc.items.map(i => changes.get(i.id) || i) }
    for (const i of changes.values()) if (fits(projected, i, undefined, doc)) return null
    return [...changes.values()]
  }
  const delta = clamp(item.size[axis] + distance, Math.min(.001, item.size[axis]), 20) - item.size[axis]
  const whole = attempt(delta)
  if (whole) return whole
  let good = 0, bad = delta, last = null
  while (Math.abs(bad - good) > .0005) {
    const mid = (bad + good) / 2
    const valid = attempt(mid)
    if (valid) { good = mid; last = valid }
    else bad = mid
  }
  return last || [item, ...descendants]
}
