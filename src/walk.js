// Distances are in metres, angular distances in radians and all durations in seconds.
const pace = 0.85
const turnRate = Math.PI / 8
const startTime = 0.24
const keyActions = {
  ArrowUp: 'forward', ArrowDown: 'back', ArrowLeft: 'left', ArrowRight: 'right',
  KeyW: 'forward', KeyS: 'back', KeyA: 'left', KeyD: 'right', KeyQ: 'turnLeft', KeyE: 'turnRight',
}

export function walkingKey(e) {
  if(keyActions[e.code] || ['Space','KeyC'].includes(e.code)) return e.code
  const k=String(e.key||'').toLowerCase()
  return /^[wasdqec]$/.test(k)?'Key'+k.toUpperCase():k===' '?'Space':Object.keys(keyActions).find(v=>v.toLowerCase()===k)
}
export function stickAxes(x, y) {
  const length = Math.hypot(x, y)
  if (length <= 0.09) return [0, 0]
  const scale = (Math.min(1, length) - 0.09) / (0.91 * length)
  return [x * scale, -y * scale]
}

// Reserve the lower-left movement region, leaving the right side for looking.
// It is a gesture policy, not an overlay: furniture hit-testing remains available.
export function inMovementRegion(bounds,x,y) {
  return x>=bounds.left&&x<bounds.left+bounds.width*.48&&
    y>=bounds.top+bounds.height*.48&&y<bounds.top+bounds.height
}
export function stickAt(origin,x,y,radius) {
  const dx=(x-origin.x)/radius,dy=(y-origin.y)/radius
  const length=Math.max(1,Math.hypot(dx,dy))
  return {axes:stickAxes(dx,dy),x:dx/length*radius,y:dy/length*radius}
}

// Radians/second, proportional to how far a deliberate furniture drag enters
// the outer 12% of the viewport. A stationary drag can keep turning the view.
export function edgeLookRate(bounds,x,y) {
  const w=Math.max(1,bounds.width),h=Math.max(1,bounds.height),zone=.12
  const axis=(n)=>n<zone?-Math.min(1,(zone-n)/zone):n>1-zone?Math.min(1,(n-1+zone)/zone):0
  return [axis((x-bounds.left)/w)*.32,-axis((y-bounds.top)/h)*.19]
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
  const moveHint=pad.querySelector('#moveHint')
  let finger = null, capture = null, origin = null, radius = 1
  let stick = [0, 0], frame = 0, last = 0
  function moveStick(x, y) {
    if(!origin)return
    const next=stickAt(origin,x,y,radius)
    stick=next.axes
    joystick.style.setProperty('--x', next.x + 'px')
    joystick.style.setProperty('--y', next.y + 'px')
  }
  function releaseStick() {
    const id = finger,owner=capture
    finger = null; capture=null; origin=null
    stick = [0, 0]
    joystick.classList.remove('held')
    joystick.style.removeProperty('--x')
    joystick.style.removeProperty('--y')
    joystick.style.removeProperty('--center-x')
    joystick.style.removeProperty('--center-y')
    if (id !== null && owner?.hasPointerCapture(id)) owner.releasePointerCapture(id)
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
  // Canvas routes a left-side movement gesture here before dispatching camera or
  // furniture gestures. One touch owns this joystick; other fingers are free to look.
  stop.startTouch=(e,owner)=>{
    if (finger !== null || e.button !== 0 || !enabled()) return false
    const bounds=pad.getBoundingClientRect()
    radius=Math.max(1,joystick.getBoundingClientRect().width*.34)
    finger=e.pointerId; capture=owner; origin={x:e.clientX,y:e.clientY}
    joystick.style.setProperty('--center-x',e.clientX-bounds.left+'px')
    joystick.style.setProperty('--center-y',e.clientY-bounds.top+'px')
    joystick.classList.add('held')
    owner.setPointerCapture(finger)
    moveStick(e.clientX,e.clientY)
    if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}
    return true
  }
  stop.moveTouch=e=>{
    if(e.pointerId!==finger)return false
    if (!enabled()){stop();return false}
    moveStick(e.clientX,e.clientY)
    return true
  }
  stop.endTouch=e=>{
    if(e.pointerId!==finger)return false
    releaseStick()
    if(!held.size)stop()
    else walkingStep(new Set(held.values()),elapsed,0,stick)
    return true
  }
  // The persistent movement target is independent of object hit testing and
  // remains reachable even when a selected object fills the left view.
  stop.activeTouch=()=>finger!==null
  stop.stance=action=>{if(enabled())stance(action)}
  moveHint.addEventListener('pointerdown',e=>{
    if(document.activeElement?.matches('input,textarea,select,[contenteditable="true"]'))document.activeElement.blur()
    if(stop.startTouch(e,moveHint)){e.preventDefault();e.stopPropagation()}
  })
  moveHint.addEventListener('pointermove',e=>{if(stop.moveTouch(e)){e.preventDefault();e.stopPropagation()}})
  for(const event of ['pointerup','pointercancel','lostpointercapture'])
    moveHint.addEventListener(event,e=>{if(stop.endTouch(e))e.stopPropagation()})
  moveHint.addEventListener('click',e=>e.preventDefault())
  for (const id of ['jump','crouch']) {
    const button = pad.querySelector('#' + id)
    button.onpointerdown = e => {
      if (e.button === 0 && enabled()) { e.preventDefault(); stance(id) }
    }
    button.onclick = e => { if (e.detail === 0 && enabled()) stance(id) }
  }
  window.addEventListener('keydown', (e) => {
    const code=walkingKey(e)
    if (['Space','KeyC'].includes(code) && !e.ctrlKey && !e.metaKey && !e.altKey &&
        !e.defaultPrevented && enabled() && !(code === 'Space' && e.target.closest?.('button,summary,a'))) {
      e.preventDefault()
      if (!e.repeat) stance(code === 'Space' ? 'jump' : 'crouch')
      return
    }
    const action = keyActions[code]
    if (!action || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !enabled()) return
    e.preventDefault()
    if (!e.repeat) update(code, action)
  },true)
  window.addEventListener('keyup', (e) => update(walkingKey(e)),true)
  window.addEventListener('blur', stop)
  window.addEventListener('pagehide', stop)
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop() })
  return stop
}
