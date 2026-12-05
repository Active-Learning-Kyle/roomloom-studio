// Distances are in metres, angular distances in radians and all durations in seconds.
const pace = 0.85
const turnRate = Math.PI / 8
const startTime = 0.24
const keyActions = {
  ArrowUp: 'forward', ArrowDown: 'back', ArrowLeft: 'left', ArrowRight: 'right',
  KeyW: 'forward', KeyS: 'back', KeyA: 'left', KeyD: 'right', KeyQ: 'turnLeft', KeyE: 'turnRight',
}

export function stickAxes(x, y) {
  const length = Math.hypot(x, y)
  if (length <= 0.09) return [0, 0]
  const scale = (Math.min(1, length) - 0.09) / (0.91 * length)
  return [x * scale, -y * scale]
}

export function walkingStep(actions, elapsed, dt, stick = [0, 0]) {
  const axis = (positive, negative) => Number(actions.has(positive)) - Number(actions.has(negative))
  const side = axis('right', 'left') + stick[0]
  const forward = axis('forward', 'back') + stick[1]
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
  return [side * distance / Math.max(1, length), forward * distance / Math.max(1, length), angle]
}

export function bindWalkControls(pad, enabled, walk, stance) {
  // Each finger or physical key owns its press. Releasing one leaves the others active.
  const held = new Map()
  const elapsed = { move: 0, turn: 0 }
  const joystick = pad.querySelector('#joystick')
  let finger = null, stick = [0, 0], frame = 0, last = 0
  function moveStick(x, y) {
    const bounds = joystick.getBoundingClientRect()
    const radius = bounds.width * 0.34
    const dx = (x - bounds.left - bounds.width / 2) / radius
    const dy = (y - bounds.top - bounds.height / 2) / radius
    const length = Math.max(1, Math.hypot(dx, dy))
    stick = stickAxes(dx, dy)
    joystick.style.setProperty('--x', dx / length * radius + 'px')
    joystick.style.setProperty('--y', dy / length * radius + 'px')
  }
  function releaseStick() {
    const id = finger
    finger = null
    stick = [0, 0]
    if (id !== null && joystick.hasPointerCapture(id)) joystick.releasePointerCapture(id)
    joystick.classList.remove('held')
    joystick.style.removeProperty('--x')
    joystick.style.removeProperty('--y')
  }
  function advance(now) {
    // Keep lower frame rates at the same pace, and bound travel after a suspended frame.
    const dt = Math.min(0.22, Math.max(0, (now - last) / 1000))
    last = Math.max(last, now)
    const step = walkingStep(new Set(held.values()), elapsed, dt, stick)
    if (step.some(Boolean)) walk(...step)
  }
  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
    held.clear()
    elapsed.move = elapsed.turn = 0
    releaseStick()
  }
  function tick(now) {
    if (!enabled()) return stop()
    advance(now)
    frame = requestAnimationFrame(tick)
  }
  function update(token, action) {
    if (held.get(token) === action) return
    const now = performance.now()
    if (frame) advance(now)
    else last = now
    if (action) held.set(token, action)
    else held.delete(token)
    if (!held.size && finger === null) return stop()
    walkingStep(new Set(held.values()), elapsed, 0, stick)
    if (!frame) frame = requestAnimationFrame(tick)
  }
  joystick.addEventListener('pointerdown', (e) => {
    if (finger !== null || e.button !== 0 || !enabled()) return
    e.preventDefault()
    finger = e.pointerId
    joystick.setPointerCapture(finger)
    joystick.classList.add('held')
    moveStick(e.clientX, e.clientY)
    if (!frame) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
  })
  joystick.addEventListener('pointermove', (e) => {
    if (e.pointerId === finger) moveStick(e.clientX, e.clientY)
  })
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
    joystick.addEventListener(event, (e) => {
      if (e.pointerId !== finger) return
      releaseStick()
      if (!held.size) stop()
    })
  joystick.addEventListener('contextmenu', (e) => e.preventDefault())
  for (const id of ['jump','crouch']) {
    const button = pad.querySelector('#' + id)
    button.onpointerdown = e => {
      if (e.button === 0 && enabled()) { e.preventDefault(); stance(id) }
    }
    button.onclick = e => { if (e.detail === 0 && enabled()) stance(id) }
  }
  window.addEventListener('keydown', (e) => {
    if (['Space','KeyC'].includes(e.code) && !e.ctrlKey && !e.metaKey && !e.altKey &&
        !e.defaultPrevented && enabled() && !(e.code === 'Space' && e.target.closest?.('button,summary,a'))) {
      e.preventDefault()
      if (!e.repeat) stance(e.code === 'Space' ? 'jump' : 'crouch')
      return
    }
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
