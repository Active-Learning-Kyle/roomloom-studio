// Coordinates are in metres. X and Z lie on the floor; Y is vertical.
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
  if (t === 'ceilingLamp') return ['ceiling']
  if (['small', 'plant', 'deskLamp'].includes(t)) return ['floor', 'top']
  return ['floor']
}
export const surface = (i) => ['table', 'cabinet', 'bench', 'wallShelf', 'counter'].includes(i.type)
export const uid = () =>
  crypto.randomUUID?.() || 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2)
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
export function sample(data) {
  const doc = structuredClone(data)
  doc.version = 1
  doc.kind = data.kind || 'sample'
  doc.name = '我的第一套方案'
  for (const i of doc.items) {
    Object.assign(i, {
      asset: i.id,
      angle: 0,
      stored: false,
      mount: i.parent ? 'top' : mounts(i.type)[0],
    })
    if (isLamp(i)) Object.assign(i, { on: false, warm: true })
  }
  for (const room of doc.rooms) doc.items.push(...roomLights(room, doc.kind))
  doc.lightRevision = 2
  return doc
}

export function roomLights(room, kind) {
  if (kind === 'sample' && !['living', 'bed', 'bath', 'kitchen'].includes(room.id)) return []
  const [x, z, X, Z] = room.bounds
  const center = (z + Z) / 2
  const offsets = kind === 'sample' && room.id === 'bed' ? [-0.24, 0.24] : [0]
  return offsets.map((offset, k) => ({
    id: 'light-' + room.id + (k ? '-2' : ''),
    name: room.name + '顶灯' + (offsets.length === 2 ? ' ' + (k + 1) : ''),
    room: room.id,
    type: 'ceilingLamp',
    mainLight: true,
    mount: 'ceiling',
    angle: 0,
    x: (x + X) / 2,
    z: center + offset,
    y: room.height - 0.075,
    size: [0.32, 0.32, 0.075],
    on: false,
    warm: false,
    stored: false,
    color: '#eee6d2',
  }))
}

export function setTimeOfDay(doc, night) {
  doc.night = night
  for (const light of doc.items.filter(isLamp)) {
    light.on = night && !!light.mainLight && !light.stored && !light.hidden
    if (light.mainLight) light.warm = false
  }
}

export function upgradeLights(doc) {
  if (doc.lightRevision === 2) return doc
  for (const room of doc.rooms) {
    const id = 'light-' + room.id
    const existing = doc.items.find((i) => i.id === id && i.type === 'ceilingLamp')
    if (!existing) continue
    const wanted = roomLights(room, doc.kind)
    if (!wanted.length) {
      // Keep lamps the owner intentionally moved or put away.
      if (existing.room === room.id && !existing.stored)
        doc.items = doc.items.filter((i) => i !== existing)
      continue
    }
    Object.assign(existing, { mainLight: true, warm: false })
    if (wanted.length === 2) {
      const center = (room.bounds[1] + room.bounds[3]) / 2
      if (Math.abs(existing.z - center) < 0.001) existing.z = wanted[0].z
      if (existing.name === room.name + '顶灯') existing.name = wanted[0].name
      if (!doc.items.some((i) => i.id === wanted[1].id)) doc.items.push(wanted[1])
    }
    if (doc.night && !existing.stored && !existing.hidden) existing.on = true
  }
  if (doc.night) {
    const second = doc.items.find((i) => i.id === 'light-bed-2')
    if (second && !second.stored && !second.hidden) second.on = true
  }
  doc.lightRevision = 2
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
function overlap(a, b) {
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
export function family(doc, id) {
  const seen = new Set([id])
  for (let k = 0; k < doc.items.length; k++) {
    const n = seen.size
    for (const i of doc.items) if (seen.has(i.parent)) seen.add(i.id)
    if (n === seen.size) break
  }
  return doc.items.filter((i) => seen.has(i.id))
}
export function surfaceY(i) {
  const ratios = {
    'living-console': 0.8,
    'living-pc': 0.64,
    'closet-desk': 0.887,
    'bed-desk': 0.87,
    'fixed-1': 0.922,
    'fixed-2': 0.96,
  }
  return i.y + i.size[2] * (ratios[i.asset] || 1)
}
export function fits(doc, i, ignore = new Set()) {
  const r = doc.rooms.find((r) => r.id === i.room)
  if (!r) return '请选择房间'
  const [l, n, h, s] = r.bounds
  if (i.y < -0.007 || i.y + i.size[2] > r.height + 0.003) return '高度超过地面或天花板'
  if (corners(i).some(([x, z]) => x < l - 0.003 || x > h + 0.003 || z < n - 0.003 || z > s + 0.003))
    return '物品超出房间边界'
  if (!mounts(i.type).includes(i.mount) && !i.fixed) return '这种物品不支持这个安装面'
  if (i.mount === 'top') {
    const p = doc.items.find((p) => p.id === i.parent && !p.stored && p.room === i.room)
    if (!p || !surface(p)) return '请选择承托台面'
    const a = ((p.angle || 0) * Math.PI) / 180,
      c = Math.cos(a),
      sn = Math.sin(a)
    if (
      corners(i).some(
        ([x, z]) =>
          Math.abs(c * (x - p.x) - sn * (z - p.z)) > p.size[0] / 2 + 0.003 ||
          Math.abs(sn * (x - p.x) + c * (z - p.z)) > p.size[1] / 2 + 0.003
      )
    )
      return '物品超出台面边缘'
  }
  for (const o of doc.items) {
    if (
      o.id === i.id ||
      o.id === i.parent ||
      o.parent === i.id ||
      ignore.has(o.id) ||
      o.stored ||
      o.room !== i.room
    )
      continue
    if ((o.type === 'rug') !== (i.type === 'rug')) continue
    if (Math.min(i.y + i.size[2], o.y + o.size[2]) - Math.max(i.y, o.y) <= 0.006) continue
    if (overlap(i, o)) return '碰到' + o.name
  }
  return ''
}
export function attach(i, room, x, z, mount, target, alt) {
  const [l, n, r, s] = room.bounds
  i.x = x
  i.z = z
  i.mount = mount
  delete i.parent
  if (mount === 'wall') {
    const sides = [z - n, r - x, s - z, x - l]
    const side = sides.indexOf(Math.min(...sides))
    const thinX = i.size[0] < i.size[1]
    i.angle = [0, 90, 180, 270][side] + (thinX ? 90 : 0)
    const thick = Math.min(i.size[0], i.size[1]) / 2 + 0.004
    if (side === 0) i.z = n + thick
    if (side === 1) i.x = r - thick
    if (side === 2) i.z = s - thick
    if (side === 3) i.x = l + thick
    i.y = clamp(alt ?? i.y ?? 1.15, 0, Math.max(0, room.height - i.size[2]))
  } else if (mount === 'ceiling') i.y = room.height - i.size[2]
  else if (mount === 'top' && target) {
    i.y = surfaceY(target) + 0.002
    i.parent = target.id
  } else {
    i.mount = 'floor'
    i.y = i.type === 'rug' ? 0.005 : 0.02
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
      y: i.y + proposal.y - old.y + surfaceY({ ...proposal, y: 0 }) - surfaceY({ ...old, y: 0 }),
      angle: i.angle + proposal.angle - old.angle,
      room: proposal.room,
      stored: proposal.stored,
    })
  }
  const map = new Map(changes.map((i) => [i.id, i]))
  const projected = { ...doc, items: doc.items.map((i) => map.get(i.id) || i) }
  for (const i of changes) {
    const err = fits(projected, i)
    if (err) return err
  }
  return changes
}
export function findSpace(doc, i, room, target = null) {
  const r = doc.rooms.find((r) => r.id === room),
    m = target ? 'top' : mounts(i.type)[0],
    [l, n, h, s] = r.bounds
  const source = { ...i, room, stored: false },
    x = target?.x ?? (l + h) / 2,
    z = target?.z ?? (n + s) / 2
  const tryAt = (xx, zz) => {
    const o = attach({ ...source }, r, xx, zz, m, target, 1.15)
    if (doc.items.some((it) => it.id === i.id))
      return Array.isArray(transform(doc, i.id, o)) ? o : null
    return fits(doc, o) ? null : o
  }
  let ok = tryAt(x, z)
  if (ok) return ok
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
    ...(isLamp({ type }) ? { on: true, warm: true } : {}),
    ...props,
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
      ![i.x, i.y, i.z, i.angle].every(number) ||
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
