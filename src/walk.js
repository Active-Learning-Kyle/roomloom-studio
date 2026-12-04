// Distances are in metres, angular distances in radians and all durations in seconds.
const pace = 0.85
const turnRate = Math.PI / 8
const startTime = 0.24
const keyActions = {
  ArrowUp: 'forward', ArrowDown: 'back', ArrowLeft: 'left', ArrowRight: 'right',
  KeyW: 'forward', KeyS: 'back', KeyA: 'turnLeft', KeyD: 'turnRight',
}

export function walkingStep(actions, elapsed, dt) {
  const axis = (positive, negative) => Number(actions.has(positive)) - Number(actions.has(negative))
  const side = axis('right', 'left')
  const forward = axis('forward', 'back')
  const turn = axis('turnRight', 'turnLeft')
  const length = Math.hypot(side, forward)
  // Integrate the gentle start, so both fast and slow displays cover the same distance.
  function accelerated(time, active) {
    if (!active) return 0
    const ramp = Math.min(dt, startTime - time)
    return (time + ramp / 2) * ramp / startTime + dt - ramp
  }
  const distance = pace * accelerated(elapsed.move, length)
  const angle = turnRate * turn * accelerated(elapsed.turn, turn)
  elapsed.move = length ? Math.min(startTime, elapsed.move + dt) : 0
  elapsed.turn = turn ? Math.min(startTime, elapsed.turn + dt) : 0
  return [side * distance / (length || 1), forward * distance / (length || 1), angle]
}

export function bindWalkControls(pad, enabled, walk) {
  // Each finger or physical key owns its press. Releasing one leaves the others active.
  const held = new Map()
  const elapsed = { move: 0, turn: 0 }
  let frame = 0, last = 0
  function advance(now) {
    // Keep lower frame rates at the same pace, and bound travel after a suspended frame.
    const dt = Math.min(0.22, Math.max(0, (now - last) / 1000))
    last = Math.max(last, now)
    const step = walkingStep(new Set(held.values()), elapsed, dt)
    if (step.some(Boolean)) walk(...step)
  }
  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
    held.clear()
    elapsed.move = elapsed.turn = 0
    for (const b of pad.querySelectorAll('.held')) b.classList.remove('held')
  }
  function tick(now) {
    if (!enabled()) return stop()
    advance(now)
    frame = requestAnimationFrame(tick)
  }
  function update(token, action) {
    if (held.get(token) === action) return
    const now = performance.now()
    if (held.size) advance(now)
    else last = now
    if (action) held.set(token, action)
    else held.delete(token)
    if (!held.size) return stop()
    const actions = new Set(held.values())
    walkingStep(actions, elapsed, 0)
    for (const b of pad.querySelectorAll('[data-walk]'))
      b.classList.toggle('held', actions.has(b.dataset.walk))
    if (!frame) frame = requestAnimationFrame(tick)
  }
  pad.addEventListener('pointerdown', (e) => {
    const button = e.target.closest('[data-walk]')
    if (!button || e.button !== 0 || !enabled()) return
    e.preventDefault()
    button.setPointerCapture(e.pointerId)
    update(e.pointerId, button.dataset.walk)
  })
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
    pad.addEventListener(name, (e) => update(e.pointerId))
  pad.addEventListener('contextmenu', (e) => e.preventDefault())
  pad.addEventListener('click', (e) => {
    const action = e.target.closest('[data-walk]')?.dataset.walk
    if (action && e.detail === 0 && enabled())
      walk(...walkingStep(new Set([action]), { move: startTime, turn: startTime }, 0.1))
  })
  window.addEventListener('keydown', (e) => {
    const action = keyActions[e.code]
    if (!action || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !enabled()) return
    e.preventDefault()
    if (!e.repeat) update(e.code, action)
  })
  window.addEventListener('keyup', (e) => update(e.code))
  window.addEventListener('blur', stop)
  window.addEventListener('pagehide', stop)
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop() })
  return stop
}
