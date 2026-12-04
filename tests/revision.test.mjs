import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { sample, setTimeOfDay, upgradeLights, createItem, roomLights, centerCeilingLight, findSpace } from '../src/layout.js'
import { members, shiftGroup, category } from '../src/organize.js'
const source = JSON.parse(fs.readFileSync(new URL('../docs/home.json', import.meta.url)))
test('night enables five white mains and day resets lights; individual overrides survive loading', () => {
  const d = sample(source),
    main = d.items.filter((i) => i.mainLight),
    bed = main.filter((i) => i.room === 'bed')
  assert.deepEqual(main.map((i) => i.room).sort(), ['bath', 'bed', 'bed', 'kitchen', 'living'])
  assert.equal(bed[0].x, bed[1].x)
  assert(Math.abs((bed[0].z + bed[1].z) / 2 + 1.61) < 0.00001)
  assert(!d.items.some((i) => i.on))
  setTimeOfDay(d, true)
  assert(main.every((i) => i.on && !i.warm))
  assert(d.items.filter((i) => i.on).length === 5)
  main[0].on = false
  assert.equal(upgradeLights(structuredClone(d)).items.find((i) => i.id === main[0].id).on, false)
  setTimeOfDay(d, false)
  assert(!d.items.some((i) => i.on))
})
test('the ceiling plane survives cutaway view, and the centre of each light or pair matches the diagonals', () => {
  const d = sample(source)
  for (const room of d.rooms) {
    const mains = d.items.filter((i) => i.mainLight && i.room === room.id)
    if (!mains.length) continue
    const result = centerCeilingLight(d, mains[0])
    assert.ok(Array.isArray(result))
    const mean = (axis) => result.reduce((n, i) => n + i[axis], 0) / result.length
    assert.ok(Math.abs(mean('x') - (room.bounds[0] + room.bounds[2]) / 2) < 1e-8)
    assert.ok(Math.abs(mean('z') - (room.bounds[1] + room.bounds[3]) / 2) < 1e-8)
    assert.ok(result.every((i) => i.y + i.size[2] === room.height))
    const extra = findSpace(d, createItem('ceilingLamp', room.id), room.id)
    assert.ok(extra && extra.y + extra.size[2] === room.height)
    assert.ok(Math.hypot(extra.x - mean('x'), extra.z - mean('z')) < 0.8)
  }
  const b = fs.readFileSync(new URL('../docs/home.glb', import.meta.url))
  const glb = JSON.parse(b.toString('utf8', 20, 20 + b.readUInt32LE(12)))
  assert.ok(glb.nodes.some((n) => n.name === 'architecture'))
  assert.ok(glb.nodes.some((n) => n.name === 'shell'))
})
test('legacy plans keep edited furniture; old stock lighting corrected once, deleted lamps stay deleted', () => {
  const d = sample(source)
  delete d.lightRevision
  d.night = true
  d.items = d.items.filter((i) => !['light-bed-2', 'light-bath'].includes(i.id))
  d.items.push(
    ...roomLights(
      d.rooms.find((r) => r.id === 'hall'),
      'custom'
    )
  )
  const sofa = d.items.find((i) => i.id === 'living-sofa')
  sofa.color = '#112233'
  const out = upgradeLights(d)
  assert(!out.items.some((i) => i.id === 'light-hall' || i.id === 'light-bath'))
  assert.equal(out.items.find((i) => i.id === sofa.id).color, '#112233')
  assert(out.items.find((i) => i.id === 'light-bed-2').on)
  assert.equal(upgradeLights(d).items.filter((i) => i.id === 'light-bed-2').length, 1)
})
test('bulk selection follows objects on tabletops and rejects a room boundary atomically', () => {
  const d = { rooms: [{ id: 'a', bounds: [0, 0, 4, 4], height: 2.6 }], items: [] }
  const t = { ...createItem('table', 'a'), x: 1, z: 1 },
    p = { ...createItem('plant', 'a'), x: 1, z: 1, y: 0.75, mount: 'top', parent: t.id }
  d.items = [t, p]
  assert.equal(members(d, [t.id]).length, 2)
  assert.equal(shiftGroup(d, [t.id], 0.5, 0)[1].x, 1.5)
  assert.equal(t.x, 1)
  assert.equal(typeof shiftGroup(d, [t.id], 10, 0), 'string')
  assert.equal(category({ asset: 'living-piano', type: 'cabinet' }), '电器')
})
