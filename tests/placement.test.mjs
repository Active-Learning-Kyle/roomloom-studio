import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {
  sample,
  createItem,
  fits,
  rugLifts,
  findSpace,
  transform,
  validDoc,
} from '../src/layout.js'
import { upgradeGeometry } from '../src/sample-update.js'
const example = () =>
  sample(JSON.parse(fs.readFileSync(new URL('../docs/home.json', import.meta.url))))
test('a rug slides underneath a sofa and furniture carrying a plant, without moving either footprint', () => {
  const room = { id: 'a', bounds: [0, 0, 6, 6], height: 2.6 },
    doc = { rooms: [room], items: [] }
  const make = (type, x, z) => ({ ...createItem(type, 'a'), x, z })
  const sofa = make('sofa', 2, 2),
    table = make('table', 3, 2),
    plant = { ...make('plant', 3, 2), mount: 'top', parent: table.id, y: 0.74 },
    rug = { ...make('rug', 2.45, 2), size: [2.4, 1.2, 0.025] }
  doc.items = [sofa, table, plant, rug]
  assert.equal(fits(doc, rug), '')
  const lifts = rugLifts(doc)
  for (const i of [sofa, table, plant]) assert.equal(lifts.get(i.id), 0.025)
  assert.equal(lifts.get(rug.id), 0)
  rug.x = 5
  assert.equal(rugLifts(doc).get(sofa.id), 0)
  rug.x = 2.45
  sofa.size[2] = 2.59
  assert.match(fits(doc, rug), /天花板/)
})
test('both console surfaces support the potted plant, reject an obstruction and carry it after rotation', () => {
  const d = example(),
    p = d.items.find((i) => i.id === 'living-plant'),
    t = d.items.find((i) => i.id === 'living-console')
  const low = findSpace(d, p, 'living', t, 'top'),
    high = findSpace(d, p, 'living', t, 'shelf')
  assert(low && high)
  assert(high.y - low.y > 0.18)
  assert.equal(fits(d, low), '')
  assert.equal(fits(d, high), '')
  assert.match(fits(d, { ...low, x: high.x, z: high.z }), /搁板/)
  const scene = { ...d, items: [t, high] }
  const moved = transform(scene, t.id, { ...t, x: 1.5, z: 1.5, angle: 90 })
  assert(Array.isArray(moved))
  assert.equal(moved.find((o) => o.id === p.id).surfaceId, 'shelf')
})
test('the furnished example allows the rug to slide past the floor lamp and under the sofa', () => {
  const doc = example()
  const rug = doc.items.find((i) => i.id === 'living-rug')
  const proposal = { ...rug, x: rug.x - 0.1, z: rug.z + 0.08, y: 0.005 }
  const changes = transform(doc, rug.id, proposal)
  assert.ok(Array.isArray(changes))
  assert.deepEqual(changes.map((i) => i.id), [rug.id])
})
test('bath revision, surveyed TV and operable curtains migrate once; retain personal TV edits', () => {
  const base = example(),
    d = structuredClone(base),
    tv = d.items.find((i) => i.id === 'living-tv')
  assert.deepEqual([tv.x, tv.z, tv.angle], [2.831, 0.37, 5])
  assert.equal(base.items.filter((i) => i.curtain).length, 3)
  assert(validDoc(base))
  const door = base.items.find((i) => i.id === 'fixed-13')
  assert.equal(door.size[0], 0.627)
  assert.equal(door.z, 4.556)
  delete d.geometryRevision
  d.items = d.items.filter((i) => !i.curtain)
  tv.x = 2.72
  tv.angle = 25
  upgradeGeometry(d, base)
  const once = JSON.stringify(d)
  upgradeGeometry(d, base)
  assert.equal(JSON.stringify(d), once)
  assert.equal(tv.x, 2.72)
  assert.equal(tv.angle, 25)
  assert.equal(d.items.filter((i) => i.curtain).length, 3)
})
