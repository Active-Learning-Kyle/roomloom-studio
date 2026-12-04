// Fullscreen the document so dialogs, the touch controls and the exit button stay usable.
export function fullscreenControl(button, translate) {
  const root = document.documentElement
  let active = false, busy = false, inWalk = false
  const native = () => document.fullscreenElement || document.webkitFullscreenElement
  function sync() {
    const label = translate(active ? '退出全屏' : '进入全屏')
    button.title = label
    button.setAttribute('aria-label', label)
    button.setAttribute('aria-pressed', String(active))
    document.body.classList.toggle('walkFullscreen', active)
  }
  async function leave() {
    if (native() === root) {
      const exit = document.exitFullscreen || document.webkitExitFullscreen
      if (exit) await exit.call(document)
    }
    active = false
    sync()
  }
  async function toggle() {
    if (busy || !inWalk) return
    busy = true
    try {
      if (active) await leave()
      else {
        const request = root.requestFullscreen || root.webkitRequestFullscreen
        try {
          if (request) await request.call(root)
        } catch { /* Embedded browsers can still offer a page-filling view. */ }
        active = inWalk
        if (!inWalk && native() === root) await leave()
      }
    } finally {
      busy = false
      sync()
    }
  }
  button.onclick = () => toggle().catch(sync)
  function changed() {
    active = inWalk && native() === root
    sync()
  }
  document.addEventListener('fullscreenchange', changed)
  document.addEventListener('webkitfullscreenchange', changed)
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && active && !native()) leave()
  })
  return {
    sync,
    mode(walking) {
      inWalk = walking
      if (!walking && active) leave().catch(sync)
    },
  }
}
