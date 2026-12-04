import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {
  sample,
  validDoc,
  createItem,
  attach,
  transform,
  findSpace,
  fits,
  surfaceY,
} from '../src/layout.js'
const blank = () => ({
  version: 1,
  kind: 'custom',
  name: 'test',
  rooms: [
    { id: 'a', name: 'A', bounds: [0, 0, 4, 4], height: 2.55 },
    { id: 'b', name: 'B', bounds: [4, 0, 8, 4], height: 2.55 },
  ],
  items: [],
})
test('baseline sample opens with independent furniture and a valid support tree', () => {
  const d = sample(JSON.parse(fs.readFileSync(new URL('../docs/home.json', import.meta.url))))
  assert(validDoc(d))
  assert(d.items.find((i) => i.id === 'living-plant').parent === 'living-console')
  assert(d.rooms.some((r) => r.name === '衣帽间'))
})
test('boundary and rotated footprints, rug layering and ceiling', () => {
  const d = blank(),
    r = d.rooms[0],
    chair = attach(createItem('seat', 'a'), r, 1, 1, 'floor')
  d.items.push(chair)
  const block = attach(createItem('cabinet', 'a'), r, 1, 1, 'floor')
  assert.match(fits(d, block), /碰到/)
  assert.match(fits(d, { ...block, x: 0, angle: 45 }), /边界/)
  assert.match(fits(d, { ...block, y: 2 }), /天花板/)
  assert(!fits(d, attach(createItem('rug', 'a'), r, 1, 1, 'floor')))
  assert.match(fits(d, { ...chair, mount: 'ceiling' }), /安装面/)
})
test('stacking, rotation, carrying objects and storing across rooms', () => {
  const d = blank(),
    r = d.rooms[0],
    t = attach(createItem('table', 'a'), r, 1, 1, 'floor')
  d.items.push(t)
  const p = attach(createItem('plant', 'a'), r, 1.1, 1, 'top', t)
  d.items.push(p)
  assert(!fits(d, p))
  assert.match(fits(d, { ...p, x: 1.9 }), /边缘/)
  const moved = transform(d, t.id, { ...t, angle: 90, x: 2 })
  assert(Array.isArray(moved))
  assert(Math.abs(moved[1].x - 2) < 0.00001)
  assert(Math.abs(moved[1].z - 0.9) < 0.00001)
  t.stored = p.stored = true
  const target = findSpace(d, t, 'b')
  assert(target)
  const both = transform(d, t.id, target)
  assert(both.every((i) => i.room === 'b' && !i.stored))
  assert(Math.abs(both[1].y - (surfaceY(both[0]) + 0.002)) < 0.00001)
  const big = { ...t, size: [8, 8, 2.6] }
  assert.equal(findSpace(d, big, 'b'), null)
})
test('wall and ceiling attachments snap; backups reject cycles and non-finite dimensions', () => {
  const d = blank(),
    r = d.rooms[0]
  const a = attach(createItem('art', 'a'), r, 3.94, 2, 'wall', null, 1.25)
  assert(a.x < 4 && a.x > 3.95)
  assert(!fits(d, a))
  const c = attach(createItem('ceilingLamp', 'a'), r, 2, 2, 'ceiling')
  assert.equal(c.y + c.size[2], r.height)
  d.items.push(a, c)
  assert(validDoc(d))
  a.parent = c.id
  c.parent = a.id
  assert(!validDoc(d))
  delete a.parent
  delete c.parent
  a.size[1] = NaN
  assert(!validDoc(d))
})
test('public sample files contain geometry and numeric materials only', () => {
  for (const key of ['home', 'walls']) {
    const b = fs.readFileSync(new URL('../docs/' + key + '.glb', import.meta.url)),
      j = JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12)))
    assert(!j.images && !j.textures && !j.cameras && !j.animations)
    assert(j.nodes.every((n) => !n.extras && /^[a-z0-9-]+$/.test(n.name)))
    assert(j.buffers.every((b) => !b.uri))
    assert(j.materials.some((m) => m.pbrMetallicRoughness.baseColorFactor?.[0] < 0.15))
  }
})
