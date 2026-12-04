import { overlap, centerCeilingLight } from './layout.js'
import { surfacePlane, supportPoint } from './supports.js'
function alignSampleLights(doc) {
  if (doc.lightCenterRevision === 1) return doc
  for (const room of doc.rooms) {
    const fixture = doc.items.find((i) => i.mainLight && !i.stored && i.room === room.id &&
      (i.id === 'light-' + room.id || (room.id === 'bed' && i.id === 'light-bed-2')))
    if (!fixture) continue
    const positions = centerCeilingLight(doc, fixture)
    if (Array.isArray(positions)) {
      for (const position of positions) Object.assign(doc.items.find((i) => i.id === position.id), position)
    }
  }
  doc.lightCenterRevision = 1
  return doc
}

export function upgradeGeometry(doc, base) {
  if (doc.kind !== 'sample') return doc
  if (doc.geometryRevision === 3) return alignSampleLights(doc)
  const originals = new Map(base.items.map((i) => [i.id, i]))
  for (const r of doc.rooms) {
    const current = base.rooms.find((o) => o.id === r.id)
    if (current && ['hall', 'kitchen', 'bath'].includes(r.id)) r.bounds = [...current.bounds]
  }
  for (const i of doc.items) {
    const template = originals.get(i.asset || i.id)
    if (template?.foot) i.foot = [...template.foot]
    if (template?.faces) i.faces = structuredClone(template.faces)
    if (i.room === 'kitchen') i.z += 0.16
    if (i.room === 'bath') {
      if (i.fixed && template)
        Object.assign(i, { x: template.x, z: template.z, size: [...template.size] })
      else if (i.id === 'light-bath') i.z += 0.08
      else if (i.z >= 3.92) i.z += 0.16
    }
    if (
      i.id === 'living-tv' &&
      i.room === 'living' &&
      Math.abs(i.x - 3.01213) < 0.0002 &&
      Math.abs(i.z - 0.28599) < 0.0002 &&
      i.angle === 0
    )
      Object.assign(i, { x: template.x, z: template.z, angle: template.angle })
  }
  for (const i of doc.items.filter((i) => i.parent && !i.surfaceId)) {
    const p = doc.items.find((p) => p.id === i.parent)
    if (!p) continue
    if (
      i.id === 'living-plant' &&
      p.asset === 'living-console' &&
      Math.abs(i.y - p.y - 0.745) < 0.005
    ) {
      const shelf = surfacePlane(p, 'shelf')
      const underShelf = overlap(i, { ...shelf, size: [shelf.w, shelf.d, 0.02] })
      const point = underShelf && supportPoint(i, shelf, i.x, i.z)
      if (point) Object.assign(i, point, { surfaceId: 'shelf', y: shelf.y + 0.002 })
      else {
        i.surfaceId = 'top'
        i.y = surfacePlane(p, 'top').y + 0.002
      }
    } else if (p.faces?.length)
      i.surfaceId = p.faces.reduce((best, f) =>
        Math.abs(surfacePlane(p, f.id).y - i.y) < Math.abs(surfacePlane(p, best.id).y - i.y)
          ? f
          : best
      ).id
  }
  for (const i of base.items.filter((o) => o.curtain))
    if (!doc.items.some((o) => o.id === i.id)) doc.items.push(structuredClone(i))
  doc.geometryRevision = 3
  return alignSampleLights(doc)
}
