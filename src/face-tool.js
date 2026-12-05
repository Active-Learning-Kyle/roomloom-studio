import * as T from 'three'
import { faceNormal, movableFace } from './face-resize.js'
import { t } from './i18n.js'

// The pick proxy is an oriented box independent of the triangles used to draw the furniture.
export function faceTool(host, scene, camera, drag, paint) {
  const box = new T.Mesh(new T.BoxGeometry(), new T.MeshBasicMaterial({ side: T.DoubleSide }))
  const tint = new T.Mesh(new T.PlaneGeometry(), new T.MeshBasicMaterial({
    color: 0x65b797, side: T.DoubleSide, transparent: true, opacity: .19, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  }))
  tint.visible = false
  const normalArrow = new T.ArrowHelper(new T.Vector3(0,1,0), new T.Vector3(), .15, 0x286c4e)
  normalArrow.visible = false
  scene.add(tint, normalArrow)
  const arrow = document.createElement('button')
  arrow.className = 'faceArrow'
  arrow.type = 'button'
  arrow.hidden = true
  arrow.innerHTML = '<svg viewBox="0 0 48 32" aria-hidden="true"><path d="M6 16h32m-10-9 10 9-10 9"/></svg>'
  host.append(arrow)
  let item, room, lift = 0, chosen, hover, gesture, axisDrag, enabled = false
  const vector = () => new T.Vector3()
  const ray = new T.Raycaster()
  function clear() { chosen = hover = null; arrow.hidden = true; tint.visible = false; normalArrow.visible = false }
  function available() {
    return !!item && !item.fixed && !item.hidden && !item.stored && !item.locked
  }
  function setEnabled(value) {
    const next=!!value && available()
    if (next===enabled) return
    enabled=next
    clear()
    paint()
  }
  function bind(next, offset = 0, space) {
    const changed=next?.id!==item?.id
    room = space
    item = next
    lift = offset
    if(changed || !available())setEnabled(false)
  }
  function pick(event, nearest = Infinity) {
    if (!enabled || !available()) return null
    const rect = host.getBoundingClientRect()
    const ndc = new T.Vector2((event.clientX - rect.left) / rect.width * 2 - 1,
      1 - (event.clientY - rect.top) / rect.height * 2)
    ray.setFromCamera(ndc, camera())
    box.position.set(item.x, item.y + lift + item.size[2] / 2, item.z)
    box.scale.set(item.size[0], item.size[2], item.size[1])
    box.rotation.y = (item.angle || 0) * Math.PI / 180
    box.updateMatrixWorld(true)
    const h = ray.intersectObject(box)[0]
    if (!h || h.distance > nearest + .012) return null
    const n = h.face.normal
    return { axis: n.x ? 0 : n.z ? 1 : 2, sign: Math.sign(n.x || n.z || n.y) }
  }
  function screen(p) {
    const ndc = p.clone().project(camera())
    return new T.Vector2((1 + ndc.x) * host.clientWidth / 2, (1 - ndc.y) * host.clientHeight / 2)
  }
  function draw() {
    const face = hover || chosen
    tint.visible = enabled && !!(item && face)
    arrow.hidden = !enabled || !item || !chosen || !movableFace(item, chosen.axis, chosen.sign, room)
    normalArrow.visible = !arrow.hidden
    if (!tint.visible) return
    function basis(f) {
      const normal = vector().fromArray(faceNormal(item, f.axis, f.sign))
      const center = new T.Vector3(item.x, item.y + lift + item.size[2] / 2, item.z)
        .addScaledVector(normal, item.size[f.axis] / 2)
      return { normal, center }
    }
    const { center, normal } = basis(face)
    tint.position.copy(center).addScaledVector(normal, .002)
    tint.quaternion.setFromUnitVectors(new T.Vector3(0,0,1), normal)
    if (face.axis === 2) {
      tint.rotation.set(-face.sign * Math.PI / 2, 0, 0)
      tint.rotateOnWorldAxis(new T.Vector3(0,1,0), item.angle * Math.PI / 180)
    } else {
      tint.rotation.set(0, Math.atan2(normal.x, normal.z), 0)
    }
    const [w,d,h] = item.size
    tint.scale.set(face.axis === 0 ? d : w, face.axis === 2 ? d : h, 1)
    if (arrow.hidden) return
    const a = basis(chosen), cam = camera()
    const depth = a.center.clone().project(cam)
    if (depth.z < -1 || depth.z > 1) { arrow.hidden = true; normalArrow.visible = false; return }
    const p = screen(a.center)
    const projected = screen(a.center.clone().addScaledVector(a.normal,.02)).sub(p).multiplyScalar(50)
    const right = vector().setFromMatrixColumn(cam.matrixWorld,0)
    const across = screen(a.center.clone().addScaledVector(right,.02)).distanceTo(p) * 50
    normalArrow.position.copy(a.center)
    normalArrow.setDirection(a.normal)
    const length = Math.min(.6, 27 / Math.max(1, across))
    normalArrow.setLength(length, length*.28, length*.17)
    const headOn = projected.length() < across * .20
    const direction = headOn ? new T.Vector2(0,-1) : projected.clone().normalize()
    axisDrag = { direction, pixelsPerMetre: headOn ? across : Math.max(across * .25, projected.length()) }
    const anchor = p.addScaledVector(direction, 27)
    arrow.style.left = anchor.x + 'px'
    arrow.style.top = anchor.y + 'px'
    arrow.style.setProperty('--angle', Math.atan2(direction.y, direction.x) + 'rad')
    arrow.title = arrow.ariaLabel = t(headOn ? '向上拖动拉长，向下拖动缩短' : '拖动箭头拉伸此面')
    arrow.dataset.axis = chosen.axis
    arrow.dataset.sign = chosen.sign
  }
  arrow.onpointerdown = e => {
    if (!enabled || !chosen || gesture || e.button !== 0) return
    e.preventDefault()
    gesture = { ...axisDrag, ...chosen, id: item.id, x: e.clientX, y: e.clientY, pointer: e.pointerId }
    arrow.setPointerCapture(e.pointerId)
    drag('begin', item.id)
  }
  arrow.onpointermove = e => {
    if (gesture?.pointer !== e.pointerId) return
    const g = gesture
    const delta = new T.Vector2(e.clientX - g.x, e.clientY - g.y).dot(g.direction) / Math.max(1,g.pixelsPerMetre)
    drag('face', g.id, delta, g.axis, g.sign)
  }
  function finish(e, phase) {
    if (gesture?.pointer !== e.pointerId) return
    gesture = null
    drag(phase)
  }
  arrow.onpointerup = e => finish(e,'end')
  arrow.onpointercancel = arrow.onlostpointercapture = e => finish(e,'cancel')
  return {
    bind, draw, pick, clear, setEnabled, available,
    get enabled() { return enabled },
    hover(f) { if (enabled && (f?.axis !== hover?.axis || f?.sign !== hover?.sign)) { hover = f; paint() } },
    choose(f) { if(enabled){chosen = f; hover = null; paint()} },
  }
}
