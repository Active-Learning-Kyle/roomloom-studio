import assert from 'node:assert/strict'
import test from 'node:test'
import { stickAxes, walkingStep } from '../src/walk.js'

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
