// Coordinates are in metres. X and Z lie on the floor; Y is vertical.
import { surfaces, surface, surfacePlane, supportPoint } from './supports.js'
import { isRoomDoor, doorSlab, roomDoorOpen, validDoorAttachment, installedPose, gatePapers } from './room-doors.js'
import { wallObstacles } from './sample-walls.js'
import {splitInputObjects} from './input-split.js'
import {standardizeStockPlants} from './stock-standards.js'
import { isShower, SHOWER_KEYS, showerSolids, showerPanelSolids, showerSlideOpen } from './shower-layout.js'
export { surfaces, surface, surfacePlane } from './supports.js'
export const TYPES = {
  table: ['书桌', [1.05, 0.55, 0.74], '#b88e64'],
  seat: ['椅子', [0.44, 0.46, 0.82], '#718277'],
  bench: ['收纳凳', [0.72, 0.34, 0.44], '#c7b89c'],
  sofa: ['沙发', [1.45, 0.67, 0.75], '#c4b29b'],
  bed: ['床', [1.15, 1.9, 0.78], '#dad4c0'],
  cabinet: ['收纳柜', [0.65, 0.42, 1.15], '#a78464'],
  rug: ['地毯', [1.1, 0.72, 0.012], '#b99a80'],
  plant: ['盆栽', [0.24, 0.23, 0.36], '#657f59'],
  art: ['挂画', [0.46, 0.035, 0.58], '#bb7659'],
  wallShelf: ['墙搁板', [0.62, 0.19, 0.12], '#ad8863'],
  mirror: ['穿衣镜', [0.38, 0.18, 1.5], '#abbabb'],
  small: ['摆件', [0.19, 0.16, 0.23], '#cead84'],
  deskLamp: ['台灯', [0.22, 0.22, 0.36], '#d5b48b'],
  floorLamp: ['落地灯', [0.31, 0.31, 1.38], '#cbbca5'],
  ceilingLamp: ['吸顶灯', [0.34, 0.34, 0.075], '#ebd9ba'],
  wallLamp: ['壁灯', [0.19, 0.1, 0.25], '#dcc7a5'],
  counter: ['台面', [1, 0.5, 0.8], '#ddd'],
  fixture: ['固定设施', [1, 0.5, 0.8], '#ddd'],
}
export const isLamp = (i) => ['deskLamp', 'floorLamp', 'ceilingLamp', 'wallLamp'].includes(i.type)
export function mounts(t) {
  if (['art', 'wallShelf', 'wallLamp'].includes(t)) return ['wall']
  if (t === 'mirror') return ['floor','wall']
  if (t === 'ceilingLamp') return ['ceiling']
  if (['small', 'plant', 'deskLamp'].includes(t)) return ['floor', 'top']
  return ['floor']
}
export const uid = () =>
  crypto.randomUUID?.() || 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2)
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
export function sample(data) {
  const doc = structuredClone(data)
  doc.version = 1
  doc.kind = data.kind || 'sample'
  doc.name = '我的温馨小家'
  for (const i of doc.items) {
    Object.assign(i, {
      asset: i.id,
      angle: i.angle || 0,
      stored: false,
      mount: i.parent ? 'top' : (i.mount || mounts(i.type)[0]),
    })
    if (gatePapers.includes(i.id) && doc.items.some(o=>o.id==='living-iron-gate')) i.doorMount='living-iron-gate'
    if (i.curtain) i.open = i.id === 'living-curtain'
    if (isLamp(i)) Object.assign(i, { on: false, warm: true })
  }
  for (const i of doc.items.filter((i) => i.parent && !i.surfaceId)) {
    const p = doc.items.find((o) => o.id === i.parent)
    if (p?.faces?.length)
      i.surfaceId = p.faces.reduce((a, b) =>
        Math.abs(surfaceY(p, a.id) - i.y) < Math.abs(surfaceY(p, b.id) - i.y) ? a : b
      ).id
  }
  for (const room of doc.rooms) doc.items.push(...roomLights(room, doc.kind))
  doc.lightRevision = 3
  doc.lightCenterRevision = 2
  doc.geometryRevision = 13
  return standardizeStockPlants(splitInputObjects(doc))
}

export function roomLights(room, kind) {
  if (kind === 'sample' && !['living', 'bed', 'closet', 'bath', 'kitchen'].includes(room.id)) return []
  const [x, z, X, Z] = room.bounds
  const center = (z + Z) / 2
  const batten = kind === 'sample' && room.id === 'kitchen'
  return [{
    id: 'light-' + room.id,
    name: room.name + '顶灯',
    room: room.id,
    type: 'ceilingLamp',
    mainLight: true,
    mount: 'ceiling',
    angle: 0,
    x: (x + X) / 2,
    z: center,
    y: room.height - (batten ? 0.052 : 0.075),
    size: batten ? [1.04, 0.10, 0.052] : [0.32, 0.32, 0.075],
    ...(batten ? { fixtureStyle: 'batten' } : {}),
    on: false,
    warm: false,
    stored: false,
    color: '#eee6d2',
  }]
}

export function centerCeilingLight(doc, light) {
  const room = doc.rooms.find((r) => r.id === light.room)
  const [x, z, X, Z] = room.bounds
  const centered = { ...light, x: (x + X) / 2, z: (z + Z) / 2, y: room.height - light.size[2] }
  return fits(doc, centered) || [centered]
}

export function setTimeOfDay(doc, night) {
  doc.night = night
  for (const light of doc.items.filter(isLamp)) light.on = false
}

export function upgradeLights(doc) {
  if (doc.lightRevision === 3) return doc
  if (doc.kind === 'sample') {
    const bed = doc.rooms.find(r => r.id === 'bed')
    const closet = doc.rooms.find(r => r.id === 'closet')
    const old = doc.items.find(i => i.id === 'light-bed-2' && i.type === 'ceilingLamp')
    const existing = doc.items.find(i => i.id === 'light-closet')
    if (closet && !existing && (old || doc.lightRevision !== 2)) {
      const [fixture] = roomLights(closet, 'sample')
      if (old && ['bed','closet'].includes(old.room)) {
        const untouched = { stored: old.stored, hidden: old.hidden, size: old.size }
        Object.assign(old, fixture, untouched, { y: closet.height - old.size[2] })
      }
      else if (!old) doc.items.push(fixture)
    } else if (existing && old?.room === 'bed' && !old.stored) {
      doc.items = doc.items.filter(i => i !== old)
    }
    const first = doc.items.find(i => i.id === 'light-bed' && i.room === 'bed')
    if (bed && first && !first.stored) {
      const [fixture] = roomLights(bed, 'sample')
      Object.assign(first, { name: fixture.name, x: fixture.x, z: fixture.z, y: bed.height - first.size[2] })
    }
    if (doc.lightRevision !== 2)
      doc.items = doc.items.filter(i => !(i.id === 'light-hall' && i.room === 'hall' && !i.stored))
  }
  for (const i of doc.items.filter(isLamp)) {
    if (i.type === 'ceilingLamp' && i.id === 'light-' + i.room) i.mainLight = true
    if (doc.night) i.on = false
  }
  doc.lightRevision = 3
  return doc
}

export function corners(i) {
  const [w, d] = i.size,
    a = ((i.angle || 0) * Math.PI) / 180,
    c = Math.cos(a),
    s = Math.sin(a)
  return [
    [-w, -d],
    [w, -d],
    [w, d],
    [-w, d],
  ].map(([x, z]) => [i.x + (c * x + s * z) / 2, i.z + (-s * x + c * z) / 2])
}
export function overlap(a, b) {
  const A = corners(a),
    B = corners(b)
  for (const p of [A, B])
    for (let k = 0; k < 2; k++) {
      const u = p[k],
        v = p[k + 1],
        len = Math.hypot(v[0] - u[0], v[1] - u[1])
      if (!len) continue
      const dot = (q) => (q[0] * (u[1] - v[1]) + q[1] * (v[0] - u[0])) / len
      const x = A.map(dot),
        y = B.map(dot)
      if (
        Math.min(Math.max(...x), Math.max(...y)) - Math.max(Math.min(...x), Math.min(...y)) <=
        0.002
      )
        return false
    }
  return true
}
// Open furniture has separate solid components. Its enclosing box also contains usable air.
function collisionParts(i, y, pieces=isShower(i)?showerSolids(i):i.solids) {
  if (!pieces) return [{...i, y}]
  const [w,d,h] = i.size, a = (i.angle || 0) * Math.PI / 180
  return pieces.map(([x,z,cy,sw,sd,sh]) => ({
    x: i.x + x*w*Math.cos(a) + z*d*Math.sin(a),
    z: i.z - x*w*Math.sin(a) + z*d*Math.cos(a),
    y: y + (cy-sh/2)*h, angle: i.angle, size: [sw*w,sd*d,sh*h],
  }))
}
function solidContact(a, ay, b, by) {
  if (!overlap(a,b)) return false
  if (!a.solids && !b.solids && !isShower(a) && !isShower(b)) return true
  const right = collisionParts(b,by)
  return collisionParts(a,ay).some(p => right.some(q =>
    Math.min(p.y+p.size[2],q.y+q.size[2])-Math.max(p.y,q.y) > .006 && overlap(p,q)))
}
export function wallCollision(doc,i,y=i.y+(rugLifts(doc).get(i.id)||0)) {
  if(i.fixed||i.stored||i.doorMount&&validDoorAttachment(doc,i))return ''
  // The original paper decoration intentionally sits across the narrow trim.
  if(i.asset==='living-pier-fu'&&i.room==='living'&&i.mount==='wall'&&Math.abs(i.x-1.684)<.001&&Math.abs(i.z-.03475)<.001&&i.size[0]<=.253&&i.size[1]<=.009)return ''
  for(const wall of wallObstacles(doc,i.room)){
    if(Math.min(y+i.size[2],wall.y+wall.size[2])-Math.max(y,wall.y)>.006&&solidContact(i,y,wall,wall.y))
      return '碰到墙体或门框'
  }
  return ''
}
export function doorBlocked(doc,door) {
  if(!isRoomDoor(door))return ''
  const lifts=rugLifts(doc), start=roomDoorOpen(door)?1:0
  const obstacle=doc.items.filter(i=>i.id!==door.id&&!i.stored&&!i.curtain&&i.type!=='rug'&&i.doorMount!==door.id&&!isRoomDoor(i))
  const hits=(slab,i)=>{
    if(!slab)return false
    const y=i.y+(lifts.get(i.id)||0)
    return Math.min(slab.y+slab.size[2],y+i.size[2])-Math.max(slab.y,y)>.006&&solidContact(slab,slab.y,i,y)
  }
  const before=doorSlab(door,start)
  for(let k=1;k<=24;k++){
    const slab=doorSlab(door,start+(1-2*start)*k/24)
    for(const i of obstacle)if(hits(slab,i)&&(!hits(before,i)||k===24))return '门扇碰到'+i.name
  }
  return ''
}
// Reject a slide if any part of the moving leaf sweeps through an object.
export function showerPanelBlocked(doc,item,key){
  if(!isShower(item)||!SHOWER_KEYS.includes(key))return ''
  const start=Number(showerSlideOpen(item,key)),lifts=rugLifts(doc)
  const obstacles=doc.items.filter(o=>o.id!==item.id&&o.room===item.room&&!o.stored&&!o.curtain&&o.type!=='rug')
    .map(o=>isRoomDoor(o)?doorSlab(o):o).filter(Boolean)
  const hits=(parts,o)=>{
    const y=o.y+(lifts.get(o.id)||0)
    return parts.some(p=>collisionParts(o,y).some(q=>
      Math.min(p.y+p.size[2],q.y+q.size[2])-Math.max(p.y,q.y)>.006&&overlap(p,q)))
  }
  const before=collisionParts(item,item.y,showerPanelSolids(key,start))
  for(let k=1;k<=24;k++){
    const parts=collisionParts(item,item.y,showerPanelSolids(key,start+(1-2*start)*k/24))
    for(const o of obstacles)if(hits(parts,o)&&(!hits(before,o)||k===24))return '门扇碰到'+o.name
  }
  return ''
}
export function family(doc, id) {
  const seen = new Set([id])
  for (let k = 0; k < doc.items.length; k++) {
    const n = seen.size
    for (const i of doc.items) if (seen.has(i.parent)) seen.add(i.id)
    if (n === seen.size) break
  }
  return doc.items.filter((i) => seen.has(i.id))
}
export function surfaceY(i, id) {
  return surfacePlane(i, id)?.y ?? i.y + i.size[2]
}
// Keep saved positions floor-relative. Every child inherits the same rug lift as its furniture.
export function rugLifts(doc) {
  const layers = doc.items.filter((i) => i.type === 'rug' && !i.stored && !i.hidden)
  const lifts = new Map(),
    byId = new Map(doc.items.map((i) => [i.id, i]))
  function lift(i) {
    if (lifts.has(i.id)) return lifts.get(i.id)
    let value = 0
    if (!i.stored && !i.fixed && i.type !== 'rug') {
      if (i.parent && byId.has(i.parent)) value = lift(byId.get(i.parent))
      else if (i.mount === 'floor') {
        for (const rug of layers)
          if (rug.room === i.room && overlap(i, rug))
            value = Math.max(value, rug.y + rug.size[2] - i.y)
      }
    }
    lifts.set(i.id, value)
    return value
  }
  doc.items.forEach(lift)
  return lifts
}
export function fits(doc, i, ignore = new Set(), previous = doc) {
  const r = doc.rooms.find((r) => r.id === i.room)
  if (!r) return '请选择房间'
  const [l, n, h, s] = r.bounds
  const projected = { ...doc, items: doc.items.filter((o) => o.id !== i.id).concat(i) }
  const lifts = rugLifts(projected),
    physicalY = i.y + lifts.get(i.id)
  if (i.y < -0.007 || physicalY + i.size[2] > r.height + 0.003) return '高度超过地面或天花板'
  if(i.doorMount&&!validDoorAttachment(doc,i))return '挂件超出门板安装范围'
  if(i.doorMount==='fixed-16'){
    const posed=installedPose(doc,i)
    for(const roomId of ['hall','living'])for(const wall of wallObstacles(doc,roomId)){
      if(Math.min(posed.y+posed.size[2],wall.y+wall.size[2])-Math.max(posed.y,wall.y)>.006&&solidContact(posed,posed.y,wall,wall.y))
        return '碰到墙体或门框'
    }
    for(const o of doc.items.filter(o=>!o.stored&&!o.fixed&&o.id!==i.id&&o.type!=='rug'&&!o.curtain&&['hall','living'].includes(o.room))){
      const q=installedPose(doc,o),oy=q.y+(lifts.get(o.id)||0)
      if(Math.min(posed.y+posed.size[2],oy+q.size[2])-Math.max(posed.y,oy)>.006&&solidContact(posed,posed.y,q,oy))return '碰到'+o.name
    }
    return ''
  }
  const footprint = corners(i)
  // The papered upper grille is on the outside face of the sample's entry gate,
  // just beyond the living room's interior floor bounds.
  const onGate = i.doorPaper && i.type === 'art' && i.mount === 'wall' && doc.kind === 'sample' &&
    i.room === 'living' && i.y >= 1.299 && physicalY + i.size[2] <= 2.042 &&
    footprint.every(([x,z]) => x >= -.164 && x <= -.149 && z >= 2.16 && z <= 3.046)
  if (!onGate && footprint.some(([x, z]) => x < l - 0.003 || x > h + 0.003 || z < n - 0.003 || z > s + 0.003))
    return '物品超出房间边界'
  const wallError=wallCollision(doc,i,physicalY)
  if(wallError)return wallError
  if(!i.fixed&&i.type!=='rug'&&!onGate){
    for(const door of doc.items.filter(o=>isRoomDoor(o)&&!o.stored)){
      const slab=doorSlab(door)
      if(!slab||i.doorMount===door.id)continue
      if(Math.min(physicalY+i.size[2],slab.y+slab.size[2])-Math.max(physicalY,slab.y)>.006&&solidContact(i,physicalY,slab,slab.y))return '碰到'+door.name
    }
  }
  if (!mounts(i.type).includes(i.mount) && !i.fixed) return '这种物品不支持这个安装面'
  if (i.mount === 'top') {
    const p = doc.items.find((p) => p.id === i.parent && !p.stored && p.room === i.room)
    if (!p || !surface(p)) return '请选择承托台面'
    const plane = surfacePlane(p, i.surfaceId),
      centered = supportPoint(i, plane, i.x, i.z)
    if (!centered || Math.hypot(centered.x - i.x, centered.z - i.z) > 0.004)
      return '物品超出台面边缘'
    for (const f of surfaces(p)) {
      const upper = surfacePlane(p, f.id)
      if (upper.y <= plane.y + 0.03 || upper.y > i.y + i.size[2] + 0.01) continue
      if (overlap(i, { ...upper, size: [upper.w, upper.d, 0.02] })) return '物品碰到上层搁板'
    }
  }
  for (const o of doc.items) {
    if (
      o.id === i.id ||
      o.id === i.parent ||
      o.parent === i.id ||
      ignore.has(o.id) ||
      o.stored ||
      isRoomDoor(o) || (o.doorMount && !(i.doorPaper&&o.doorPaper)) ||
      o.curtain ||
      o.room !== i.room
    )
      continue
    if ((o.type === 'rug') !== (i.type === 'rug')) continue
    const oy = o.y + (lifts.get(o.id) || 0)
    if (Math.min(physicalY + i.size[2], oy + o.size[2]) - Math.max(physicalY, oy) <= 0.006) continue
    if (solidContact(i, physicalY, o, oy)) return '碰到' + o.name
  }
  if (i.type === 'rug') {
    const before = rugLifts(previous)
    for (const o of projected.items) {
      const delta = lifts.get(o.id)
      if (o.room !== i.room || o.stored || !delta) continue
      if (o.y + delta + o.size[2] > r.height + 0.003) return '高度超过地面或天花板'
      if (delta <= (before.get(o.id) || 0) + 0.001) continue
      for (const obstacle of projected.items) {
        if (
          obstacle.room !== o.room ||
          obstacle.stored ||
          obstacle.type === 'rug' ||
          obstacle.curtain ||
          obstacle === o ||
          o.parent === obstacle.id ||
          obstacle.parent === o.id
        )
          continue
        if (
          (lifts.get(obstacle.id) || 0) - (before.get(obstacle.id) || 0) >=
          delta - (before.get(o.id) || 0) - 0.001
        )
          continue
        const separation = (map) =>
          Math.min(
            o.y + (map.get(o.id) || 0) + o.size[2],
            obstacle.y + (map.get(obstacle.id) || 0) + obstacle.size[2]
          ) - Math.max(o.y + (map.get(o.id) || 0), obstacle.y + (map.get(obstacle.id) || 0))
        // Installation raises furniture. Only reject a newly introduced vertical collision.
        // Overlapping floor footprints may already share an envelope (e.g. a lamp beside a sofa).
        if (separation(before) <= 0.006 && separation(lifts) > 0.006 &&
            solidContact(o, o.y + lifts.get(o.id), obstacle, obstacle.y + lifts.get(obstacle.id)))
          return '碰到' + obstacle.name
      }
    }
  }
  return ''
}
export function attach(i, room, x, z, mount, target, alt, surfaceId) {
  const [l, n, r, s] = room.bounds
  i.x = x
  i.z = z
  i.mount = mount
  delete i.surfaceId
  delete i.parent
  delete i.doorMount
  if (mount === 'wall') {
    const sides = [z - n, r - x, s - z, x - l]
    const side = sides.indexOf(Math.min(...sides))
    const thinX = i.size[0] < i.size[1]
    i.angle = i.doorPaper ? [0, 270, 180, 90][side] : [0, 90, 180, 270][side] + (thinX ? 90 : 0)
    const thick = Math.min(i.size[0], i.size[1]) / 2 + 0.004
    if (side === 0) i.z = n + thick
    if (side === 1) i.x = r - thick
    if (side === 2) i.z = s - thick
    if (side === 3) i.x = l + thick
    i.y = clamp(alt ?? i.y ?? 1.15, 0, Math.max(0, room.height - i.size[2]))
  } else if (mount === 'ceiling') i.y = room.height - i.size[2]
  else if (mount === 'top' && target) {
    const plane = surfacePlane(target, surfaceId)
    if (!plane) return i
    const spot = supportPoint(i, plane, x, z)
    if (spot) Object.assign(i, spot)
    i.surfaceId = plane.id
    i.y = plane.y + 0.002
    i.parent = target.id
  } else {
    i.mount = 'floor'
    i.y = i.type === 'rug' ? 0.005 : 0.006
  }
  const pts = corners(i),
    xx = pts.map((p) => p[0] - i.x),
    zz = pts.map((p) => p[1] - i.z)
  i.x = clamp(i.x, l - Math.min(...xx), r - Math.max(...xx))
  i.z = clamp(i.z, n - Math.min(...zz), s - Math.max(...zz))
  return i
}
export function transform(doc, id, proposal) {
  const list = family(doc, id),
    old = list.find((i) => i.id === id)
  const a = ((proposal.angle - old.angle) * Math.PI) / 180,
    c = Math.cos(a),
    s = Math.sin(a)
  const changes = [proposal]
  for (const i of list.filter((o) => o !== old)) {
    const dx = i.x - old.x,
      dz = i.z - old.z
    changes.push({
      ...i,
      x: proposal.x + c * dx + s * dz,
      z: proposal.z - s * dx + c * dz,
      y:
        i.y +
        proposal.y -
        old.y +
        surfaceY({ ...proposal, y: 0 }, i.surfaceId) -
        surfaceY({ ...old, y: 0 }, i.surfaceId),
      angle: i.angle + proposal.angle - old.angle,
      room: proposal.room,
      stored: proposal.stored,
    })
  }
  const map = new Map(changes.map((i) => [i.id, i]))
  const projected = { ...doc, items: doc.items.map((i) => map.get(i.id) || i) }
  for (const i of changes) {
    const err = fits(projected, i, undefined, doc)
    if (err) return err
  }
  return changes
}
export function findSpace(doc, i, room, target = null, surfaceId) {
  const r = doc.rooms.find((r) => r.id === room),
    m = target ? 'top' : (i.mount==='wall'&&mounts(i.type).includes('wall')?'wall':mounts(i.type)[0]),
    [l, n, h, s] = r.bounds
  const source = { ...i, room, stored: false },
    plane = target && surfacePlane(target, surfaceId),
    x = plane?.x ?? (l + h) / 2,
    z = plane?.z ?? (n + s) / 2
  const tryAt = (xx, zz) => {
    const o = attach({ ...source }, r, xx, zz, m, target, 1.15, surfaceId)
    if (doc.items.some((it) => it.id === i.id))
      return Array.isArray(transform(doc, i.id, o)) ? o : null
    return fits(doc, o) ? null : o
  }
  // Rehang a stored print at its previous location when the spot is still available.
  if (!target && i.doorPaper && i.stored && i.room === room && !fits(doc, source)) return source
  delete source.doorMount
  let ok = tryAt(x, z)
  if (ok) return ok
  if (m === 'ceiling') {
    // With an existing centre fixture, offer the closest free ceiling space first.
    const radius = Math.hypot(h-l, s-n) / 2
    for (let offset = 0.12; offset <= radius + 0.12; offset += 0.12) {
      const count = Math.ceil(2 * Math.PI * offset / 0.12)
      for (let k = 0; k < count; k++) {
        const angle = k * 2 * Math.PI / count
        ok = tryAt(x + offset * Math.cos(angle), z + offset * Math.sin(angle))
        if (ok) return ok
      }
    }
    return null
  }
  const xmin = target ? x - Math.max(...target.size.slice(0, 2)) / 2 : l,
    xmax = target ? 2 * x - xmin : h,
    zmin = target ? z - Math.max(...target.size.slice(0, 2)) / 2 : n,
    zmax = target ? 2 * z - zmin : s
  for (let zz = zmin; zz <= zmax + 0.04; zz += 0.09)
    for (let xx = xmin; xx <= xmax + 0.04; xx += 0.09) {
      ok = tryAt(xx, zz)
      if (ok) return ok
    }
  return null
}
export function createItem(type, room, props = {}) {
  const [name, size, color] = TYPES[type]
  return {
    id: uid(),
    name,
    type,
    room,
    size: [...size],
    color,
    x: 0,
    y: 0,
    z: 0,
    mount: mounts(type)[0],
    angle: 0,
    stored: false,
    ...(isLamp({ type }) ? { on: false, warm: type !== 'ceilingLamp' } : {}),
    ...props,
    ...(props.color && !props.asset ? { originalColor: props.color } : {}),
  }
}
export function validDoc(d) {
  if (
    !d ||
    d.version !== 1 ||
    !['sample', 'custom'].includes(d.kind) ||
    !Array.isArray(d.rooms) ||
    !d.rooms.length ||
    d.rooms.length > 60 ||
    !Array.isArray(d.items) ||
    d.items.length > 1000
  )
    return false
  const ids = new Set(),
    rooms = new Set()
  const number = (v) => Number.isFinite(v) && Math.abs(v) <= 200
  for (const r of d.rooms) {
    if (
      typeof r.id !== 'string' ||
      rooms.has(r.id) ||
      typeof r.name !== 'string' ||
      !Array.isArray(r.bounds) ||
      r.bounds.length !== 4 ||
      !r.bounds.every(number) ||
      r.bounds[0] >= r.bounds[2] ||
      r.bounds[1] >= r.bounds[3] ||
      !number(r.height) ||
      r.height <= 0
    )
      return false
    rooms.add(r.id)
  }
  for (const r of d.rooms) {
    if (
      r.openings !== undefined &&
      (!Array.isArray(r.openings) ||
        r.openings.length > 120 ||
        !r.openings.every(
          (o) =>
            o &&
            [0, 1, 2, 3].includes(o.side) &&
            ['door', 'window'].includes(o.kind) &&
            number(o.t) &&
            o.t >= 0 &&
            o.t <= 1 &&
            number(o.width) &&
            o.width > 0 &&
            o.width <= 5
        ))
    )
      return false
  }
  for (const i of d.items) {
    if (
      typeof i.id !== 'string' ||
      ids.has(i.id) ||
      !rooms.has(i.room) ||
      !Object.hasOwn(TYPES, i.type) ||
      typeof i.name !== 'string' ||
      !Array.isArray(i.size) ||
      i.size.length !== 3 ||
      !i.size.every((v) => number(v) && v > 0) ||
      (![i.x, i.y, i.z].every(number) || !Number.isFinite(i.angle)) ||
      (i.solids !== undefined &&
        (!Array.isArray(i.solids) || i.solids.length === 0 || i.solids.length > 200 ||
          !i.solids.every(p => Array.isArray(p) && p.length === 6 && p.every(number) &&
            p.slice(3).every(v => v >= 0 && v <= 1.01)))) ||
      (i.foot !== undefined &&
        (!Array.isArray(i.foot) ||
          i.foot.length !== 4 ||
          !i.foot.every(number) ||
          i.foot.slice(2).some((v) => v < 0 || v > 1.01))) ||
      (i.faces !== undefined &&
        (!Array.isArray(i.faces) ||
          i.faces.length > 16 ||
          !i.faces.every(
            (f) =>
              f &&
              typeof f.id === 'string' &&
              typeof f.label === 'string' &&
              [f.x, f.z, f.w, f.d, f.h].every(number) &&
              f.w > 0 &&
              f.d > 0 &&
              f.w <= 1.01 &&
              f.d <= 1.01 &&
              f.h >= 0 &&
              f.h <= 1.01 &&
              Math.abs(f.x) <= 0.51 &&
              Math.abs(f.z) <= 0.51
          ))) ||
      (i.doorStates !== undefined && (!i.doorStates || typeof i.doorStates!=='object' || Array.isArray(i.doorStates) ||
        Object.keys(i.doorStates).length>16 || !Object.values(i.doorStates).every(v=>typeof v==='boolean'))) ||
      (i.topThickness !== undefined && (!number(i.topThickness) || i.topThickness < .025 || i.topThickness > .19)) ||
      (i.photoShape !== undefined && !['round','box','multi','hull','roundTable','openShelf','stool'].includes(i.photoShape)) ||
      (['round','multi'].includes(i.photoShape) && (!Array.isArray(i.profile) || i.profile.length < 4 || i.profile.length % 2)) ||
      (i.photoShape === 'multi' && (!Array.isArray(i.sideProfile) || i.sideProfile.length<4 || i.sideProfile.length%2)) ||
      (i.photoShape==='hull' && (!i.photoMasks?.front || !i.photoMasks?.side || Object.keys(i.photoMasks).some(k=>!['front','side','back','top'].includes(k)) || !Object.values(i.photoMasks).every(m=>typeof m==='string'&&/^[0-9a-f]{256}$/.test(m)))) ||
      (i.sideProfile !== undefined && (!Array.isArray(i.sideProfile) || i.sideProfile.length>128 ||
        !i.sideProfile.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&v>=0&&v<=1)))) ||
      (i.profile &&
        (!Array.isArray(i.profile) ||
          i.profile.length > 128 ||
          !i.profile.every(
            (p) =>
              Array.isArray(p) &&
              p.length === 2 &&
              p.every((v) => Number.isFinite(v) && v >= 0 && v <= 1)
          )))
    )
      return false
    ids.add(i.id)
  }
  const by = new Map(d.items.map((i) => [i.id, i]))
  for (const i of d.items) {
    let p = i
    const seen = new Set()
    while (p.parent) {
      if (!by.has(p.parent) || seen.has(p.id)) return false
      seen.add(p.id)
      p = by.get(p.parent)
    }
  }
  return true
}
