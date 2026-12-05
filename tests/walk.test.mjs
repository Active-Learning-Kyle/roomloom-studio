import assert from 'node:assert/strict'
import test from 'node:test'
import { stickAxes, walkingStep, inMovementRegion, stickAt } from '../src/walk.js'

function walk(actions, fps, seconds, elapsed = { move: 0, turn: 0 }) {
  const total = [0, 0, 0]
  for (let frame = 0; frame < Math.round(fps * seconds); frame++) {
    const step = walkingStep(new Set(actions), elapsed, 1 / fps)
    step.forEach((v, axis) => { total[axis] += v })
  }
  return total
}
test('a gentle start and the same indoor pace and turn rate at 20, 60 and 120 Hz', () => {
  for (const fps of [20, 60, 120]) {
    const [x, z, yaw] = walk(['right', 'forward', 'turnRight'], fps, 2)
    assert.ok(Math.abs(Math.hypot(x, z) - 0.85 * (2 - 0.12)) < 1e-8)
    assert.ok(Math.abs(yaw - (Math.PI / 8) * (2 - 0.12)) < 1e-8)
    assert.ok(Math.abs(x - z) < 1e-8)
  }
})
test('release stops immediately, opposing inputs cancel, and turning starts independently', () => {
  const clock = { move: 0, turn: 0 }
  walk(['forward'], 60, 1, clock)
  const step = walkingStep(new Set(['forward', 'turnLeft']), clock, 1/60)
  assert.ok(step[2] < 0 && Math.abs(step[2]) < 0.002)
  assert.deepEqual(walkingStep(new Set(['forward','back','turnLeft','turnRight']), clock, 0.05), [0,0,0])
  assert.deepEqual(clock, { move: 0, turn: 0 })
  assert.deepEqual(walkingStep(new Set(), clock, 1/60), [0,0,0])
})
test('a radial joystick has a quiet centre, proportional speed and a circular speed limit', () => {
  assert.deepEqual(stickAxes(0.04, 0.02), [0, 0])
  const half = stickAxes(0, -0.545)
  const step = walkingStep(new Set(), { move: 0.24, turn: 0 }, 1, half)
  assert.ok(Math.abs(step[1] - 0.425) < 1e-9)
  const diagonal = walkingStep(new Set(['right']), { move: 0.24, turn: 0 }, 1, stickAxes(1, 1))
  assert.ok(Math.abs(Math.hypot(diagonal[0], diagonal[1]) - 0.85) < 1e-9)
})
test('floating stick measures from the exact new touch origin and leaves right view space free',()=>{
  const bounds={left:0,top:0,width:390,height:844}
  assert.ok(inMovementRegion(bounds,45,600))
  assert.ok(inMovementRegion(bounds,165,730))
  assert.ok(!inMovementRegion(bounds,240,600))
  assert.ok(!inMovementRegion(bounds,45,300))
  for(const origin of [{x:45,y:600},{x:165,y:730}]){
    assert.deepEqual(stickAt(origin,origin.x,origin.y,32).axes,[0,0])
    const halfway=stickAt(origin,origin.x,origin.y-17.44,32)
    assert.ok(Math.abs(halfway.axes[1]-.5)<1e-10)
    const diagonal=stickAt(origin,origin.x+80,origin.y-80,32)
    assert.ok(Math.abs(Math.hypot(...diagonal.axes)-1)<1e-10)
    assert.ok(Math.abs(Math.hypot(diagonal.x,diagonal.y)-32)<1e-10)
  }
})

test('edge look stays still in the middle and gently turns proportionally at a drag edge',async()=>{
  const {edgeLookRate}=await import('../src/walk.js')
  const rect={left:10,top:20,width:800,height:400}
  assert.deepEqual(edgeLookRate(rect,410,220),[0,-0])
  assert.equal(edgeLookRate(rect,10,220)[0],-.32)
  assert.equal(edgeLookRate(rect,810,220)[0],.32)
  assert.ok(edgeLookRate(rect,58,220)[0]<0&&edgeLookRate(rect,58,220)[0]>-.32)
  assert.equal(edgeLookRate(rect,410,20)[1],.19)
  assert.equal(edgeLookRate(rect,410,420)[1],-.19)
})
