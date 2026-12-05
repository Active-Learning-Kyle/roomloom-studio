import { updateFurnishings } from './furnishing-update.js'
import { overlap, centerCeilingLight, family } from './layout.js'
import { surfacePlane, supportPoint } from './supports.js'
function alignSampleLights(doc) {
  if (doc.lightCenterRevision >= 1) return doc
  for (const room of doc.rooms) {
    const fixture = doc.items.find((i) => i.mainLight && !i.stored && i.room === room.id &&
      (i.id === 'light-' + room.id || (room.id === 'bed' && i.id === 'light-bed-2')))
    if (!fixture) continue
    const positions = centerCeilingLight(doc, fixture)
    if (Array.isArray(positions)) {
      for (const position of positions) Object.assign(doc.items.find((i) => i.id === position.id), position)
    }
  }
  doc.lightCenterRevision = 2
  return doc
}

function upgradeToRevisionThree(doc, base) {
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
}

const revisedFixtures = ['fixed-0', 'fixed-1', 'fixed-3', 'fixed-4', 'fixed-6', 'fixed-9', 'fixed-10', 'fixed-13']
const near = (a, b) => Math.abs(a - b) < 0.0002

function updateBathroom(doc, base) {
  const originals = new Map(base.items.map(i => [i.id, i]))
  const bounds = id => base.rooms.find(r => r.id === id).bounds
  const wallShift = bounds('bath')[3] - 4.605
  for (const room of doc.rooms) {
    if (['bath', 'kitchen', 'hall'].includes(room.id)) room.bounds = [...bounds(room.id)]
  }
  for (const id of revisedFixtures) {
    const item = doc.items.find(i => i.id === id && i.fixed)
    if (!item) continue
    const next = originals.get(id)
    for (const child of doc.items.filter(i => i.parent === id)) {
      // The sink stays put. Only the counter between its bowl and the hob gets shorter.
      const dz = id === 'fixed-0' ? wallShift * Math.min(1, Math.max(0, (5.34 - child.z) / (5.34 - 4.745))) : next.z - item.z
      for (const part of family(doc, child.id)) {
        part.x += next.x - item.x
        part.z += dz
      }
    }
    Object.assign(item, {x: next.x, z: next.z, size: [...next.size]})
    if (next.faces) item.faces = structuredClone(next.faces)
  }
  const mat = doc.items.find(i => i.id === 'bath-rug' && i.room === 'bath' && !i.stored)
  if (mat && near(mat.size[1], 0.23)) {
    const next = originals.get(mat.id)
    mat.size[1] = next.size[1]
    if (near(mat.x, 1.568) && near(mat.z, 3.607) && near(mat.angle || 0, 0)) {
      mat.x = next.x
      mat.z = next.z
    }
  }
  for (const i of doc.items.filter(i => !i.fixed && !i.parent && !i.stored)) {
    if (i.room !== 'bath' && i.room !== 'kitchen') continue
    const rad = (i.angle || 0) * Math.PI / 180
    const half = (Math.abs(Math.sin(rad)) * i.size[0] + Math.abs(Math.cos(rad)) * i.size[1]) / 2
    const atBathWall = i.room === 'bath' && i.mount === 'wall' && Math.abs(i.z + half - 4.605) < 0.025
    const atKitchenWall = i.room === 'kitchen' && ['wall', 'floor'].includes(i.mount) &&
      i.z - half >= 4.665 && i.z - half < bounds('kitchen')[1]
    if (atBathWall || atKitchenWall) {
      for (const part of family(doc, i.id)) part.z += wallShift
    } else if (i.id === 'light-' + i.room && i.mainLight) {
      const next = originals.get(i.id)
      if (next && near(i.x, next.x) && near(i.z, next.z - wallShift / 2)) i.z = next.z
    }
  }
  doc.geometryRevision = 4
}

export function upgradeGeometry(doc, base) {
  const cabinets = new Set(base.items.filter(i => i.cabinetDoors).map(i => i.id))
  for (const i of doc.items) if (cabinets.has(i.asset)) i.cabinetDoors = true
  if (doc.kind !== 'sample') return doc
  if (!(doc.geometryRevision >= 3)) upgradeToRevisionThree(doc, base)
  if (doc.geometryRevision === 3) updateBathroom(doc, base)
  updateFurnishings(doc, base)
  if (doc.geometryRevision === 5) {
    const ids = new Set(doc.items.map(i => i.id))
    for (const paper of base.items.filter(i => i.doorPaper)) {
      if (!ids.has(paper.id) && doc.rooms.some(r => r.id === paper.room))
        doc.items.push(structuredClone(paper))
    }
    doc.geometryRevision = 6
  }
  return alignSampleLights(doc)
}
