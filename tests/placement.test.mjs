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
  assert.deepEqual([tv.x, tv.z, tv.angle], [2.831, 0.37, 0])
  assert.equal(base.items.filter((i) => i.curtain).length, 3)
  assert(validDoc(base))
  const door = base.items.find((i) => i.id === 'fixed-13')
  assert.equal(door.size[0], 0.627)
  assert.ok(Math.abs(door.z + door.size[0]/2 * Math.sin(door.angle * Math.PI/180) - 4.696) < .00001)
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

test('doorway revision reaches existing plans once and preserves edited mats, lights and supported objects', () => {
  const base = example()
  const doc = structuredClone(base)
  const get = id => doc.items.find(i => i.id === id)
  const baseline = id => base.items.find(i => i.id === id)
  const curb = baseline('fixed-3'), glass = baseline('fixed-6'), toilet = baseline('fixed-5')
  const right = i => i.z + i.size[1] / 2
  assert.ok(Math.abs(right(curb) - right(glass)) < .002)
  // The added side control projects about 2.8 cm beyond the cistern toward the shower.
  const nearEdge = part => toilet.z + (part[1] - part[4]/2) * toilet.size[1]
  const cistern = toilet.solids.find(part => part[5]*toilet.size[2] > .30)
  assert.ok(Math.abs(nearEdge(cistern) - right(curb) - .1975) < .003)
  assert.ok(Math.abs(toilet.z - toilet.size[1]/2 - right(curb) - .162) < .003)
  assert.equal(baseline('bath-rug').size[1], .47)
  doc.geometryRevision = 3
  Object.assign(get('bath-rug'), {x: 1.568, z: 3.607, size: [.623,.23,.012], color: '#225544'})
  get('fixed-1').z -= .14
  get('kitchen-hob').z -= .12 // two centimetres off centre, still on the hob counter
  get('fixed-13').z = 4.556
  get('light-kitchen').z -= .07
  get('light-bath').x += .08
  const customLight = {...get('light-bath')}
  const edited = structuredClone(doc)
  const editedMat = edited.items.find(i => i.id === 'bath-rug')
  editedMat.x -= .04
  editedMat.size[1] = .31
  upgradeGeometry(edited, base)
  assert.equal(editedMat.x, 1.528)
  assert.equal(editedMat.size[1], .31)
  upgradeGeometry(doc, base)
  assert.deepEqual(get('bath-rug').size, baseline('bath-rug').size)
  assert.equal(get('bath-rug').color, '#225544')
  assert.deepEqual(get('fixed-13'), baseline('fixed-13'))
  assert.ok(Math.abs(get('kitchen-hob').z - baseline('kitchen-hob').z - .02) < 1e-8)
  assert.equal(get('light-kitchen').z, baseline('light-kitchen').z)
  assert.deepEqual(get('light-bath'), customLight)
  const once = structuredClone(doc)
  upgradeGeometry(doc, base)
  assert.deepEqual(doc, once)
})

test('door papers migrate once, store individually and rehang at the same spot', () => {
  const base = example()
  const papers = base.items.filter(i => i.doorPaper)
  assert.equal(papers.length, 4)
  const before = structuredClone(base)
  before.geometryRevision = 5
  before.items = before.items.filter(i => !i.doorPaper)
  const olderItems = structuredClone(before.items)
  upgradeGeometry(before, base)
  assert.deepEqual(before.items.filter(i => !i.doorPaper), olderItems)
  assert.deepEqual(before.items.filter(i => i.doorPaper), papers)
  for (const paper of before.items.filter(i => i.doorPaper)) {
    assert.equal(paper.type, 'art')
    assert.equal(paper.mount, 'wall')
    assert.equal(fits(before, paper), '')
    paper.stored = true
    const restored = findSpace(before, paper, paper.room)
    assert.deepEqual(restored, { ...paper, stored: false })
    assert.deepEqual(transform(before, paper.id, restored), [restored])
  }
  const left = before.items.find(i => i.id === 'living-gate-left-paper')
  const right = before.items.find(i => i.id === 'living-gate-right-paper')
  const sameSpot = { ...left, id: 'occupied', stored: false }
  before.items.push(sameSpot)
  const elsewhere = findSpace(before, left, 'living')
  assert.ok(elsewhere && elsewhere.x !== left.x)
  assert.equal(fits(before, {...right, x: -1, stored: false}), '挂件超出门板安装范围')
  assert.equal(findSpace(before, right, 'bed').room, 'bed')
  before.items = before.items.filter(i => i.id !== right.id)
  const saved = structuredClone(before)
  upgradeGeometry(before, base)
  assert.deepEqual(before, saved)
  const custom = {...before, kind:'custom', geometryRevision:5, items:[]}
  upgradeGeometry(custom, base)
  assert.deepEqual(custom.items, [])
})
