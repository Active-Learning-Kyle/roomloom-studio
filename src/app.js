import { view } from './view.js'
import {
  TYPES,
  uid,
  isLamp,
  sample,
  surface,
  surfaceY,
  createItem,
  family,
  attach,
  fits,
  transform,
  findSpace,
  mounts,
  validDoc,
  clamp,
} from './layout.js'
import { readPicture, detectRooms, silhouette } from './images.js'
const $ = (s) => document.querySelector(s),
  el = (tag, txt) => {
    const e = document.createElement(tag)
    if (txt != null) e.textContent = txt
    return e
  }
function button(txt, fn, cl = '') {
  const b = el('button', txt)
  b.className = cl
  b.onclick = fn
  return b
}
function div(cl, ...children) {
  const d = el('div')
  d.className = cl
  d.append(...children)
  return d
}
function select(entries, val) {
  const s = el('select')
  for (const [v, label] of entries) {
    const o = el('option', label)
    o.value = v
    s.append(o)
  }
  s.value = val
  return s
}
function input(type, val) {
  const e = el('input')
  e.type = type
  if (val !== undefined) e.value = val
  return e
}
const label = (s, control) => {
  const l = el('label', s)
  l.append(control)
  return l
}
const hint = (t) => {
  const p = el('p', t)
  p.className = 'hint'
  return p
}
const getRoom = (id) => doc.rooms.find((r) => r.id === id)
let base,
  doc,
  scene,
  current,
  selected = '',
  room = '',
  mode = 'orbit',
  night = false,
  measuring = false,
  drag = null,
  timer
const past = [],
  future = [],
  clone = structuredClone
const prefix = 'roomloom.v1.',
  D = $('#dialog'),
  body = $('#dialogBody')
function say(s, persistent = false) {
  clearTimeout(timer)
  const d = D.open ? $('#dialogStatus') || el('p') : $('#toast')
  if (D.open) {
    d.id = 'dialogStatus'
    d.setAttribute('role', 'status')
    body.append(d)
  }
  d.textContent = s
  if (!persistent) timer = setTimeout(() => (d.textContent = ''), 3400)
}
function modal(title, ...content) {
  $('#browser').classList.remove('open')
  $('#dialogTitle').textContent = title
  body.replaceChildren(...content)
  if (!D.open) D.showModal()
}
function close() {
  D.close()
}
$('#close').onclick = close
D.addEventListener('click', (e) => {
  if (e.target === D) {
    const b = D.getBoundingClientRect()
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
      close()
  }
})
async function asset(name) {
  if (window.ROOMLOOM) {
    const str = atob(window.ROOMLOOM[name])
    return Uint8Array.from(str, (c) => c.charCodeAt(0)).buffer
  }
  const res = await fetch('./' + name)
  if (!res.ok) throw Error('无法读取 ' + name)
  return res.arrayBuffer()
}
function save() {
  try {
    localStorage.setItem(prefix + current, JSON.stringify(doc))
    localStorage.setItem(prefix + 'active', current)
  } catch {
    say('浏览器保存空间不足，请在「我的方案」导出备份', true)
  }
}
function record(before) {
  past.push(before)
  if (past.length > 45) past.shift()
  future.length = 0
  save()
  refresh()
}
function change(fn) {
  const before = clone(doc)
  fn()
  record(before)
}
function swap(list, other) {
  if (!list.length) return
  other.push(clone(doc))
  doc = list.pop()
  if (!getRoom(room)) room = ''
  if (!doc.items.some((i) => i.id === selected && !i.stored)) selected = ''
  save()
  refresh()
}
$('#historyBack').onclick = () => swap(past, future)
$('#historyNext').onclick = () => swap(future, past)
function newPlan(d) {
  current = uid()
  doc = clone(d)
  selected = ''
  room = ''
  past.length = future.length = 0
  save()
  refresh()
  scene.fit('')
}
function chooseRoom(id) {
  room = id
  selected = ''
  $('#browser').classList.remove('open')
  refresh()
  scene.fit(id)
}
function pick(id) {
  const i = doc.items.find((o) => o.id === id)
  if (!i || i.fixed) return
  if (mode === 'inside') {
    if (isLamp(i)) {
      change(() => (i.on = !i.on))
      say(i.name + (i.on ? '已打开' : '已关闭'))
    }
    return
  }
  selected = id
  $('#browser').classList.remove('open')
  refresh()
}
function refresh() {
  if (!scene) return
  if (!doc.items.some((i) => i.id === selected && !i.stored)) selected = ''
  if (night !== !!doc.night) {
    night = !!doc.night
    scene.lighting(night)
    $('#time').textContent = night ? '☾ 夜间' : '☀ 日间'
  }
  $('#projectName').textContent = doc.name
  $('#historyBack').disabled = !past.length
  $('#historyNext').disabled = !future.length
  $('#crumb').textContent =
    (room ? getRoom(room).name : '全屋') +
    '  ·  ' +
    (mode === 'inside'
      ? '拖动环视'
      : matchMedia('(pointer:coarse)').matches
        ? '长按物品移动'
        : '拖动物品移动 · 拖动空白处旋转')
  const rn = $('#rooms')
  rn.replaceChildren()
  for (const r of [{ id: '', name: '全屋' }, ...doc.rooms])
    rn.append(button(r.name, () => chooseRoom(r.id), room === r.id ? 'active' : ''))
  const list = doc.items.filter((i) => !i.fixed && !i.stored && (!room || i.room === room))
  $('#count').textContent = list.length + ' 件'
  const objs = $('#objects')
  objs.replaceChildren()
  for (const i of list) {
    const b = button('', () => pick(i.id), 'obj' + (selected === i.id ? ' selected' : ''))
    const s = el('i')
    s.className = 'swatch'
    s.style.backgroundColor = i.color || TYPES[i.type][2]
    b.append(s, el('span', i.name))
    if (isLamp(i)) b.append(el('small', i.on ? '开' : '关'))
    objs.append(b)
  }
  if (!list.length) objs.append(hint('这个房间还没有家具。'))
  $('#storage').textContent = '收纳箱 ' + doc.items.filter((i) => i.stored && !i.parent).length
  scene.sync(doc, base.items)
  scene.highlight(selected)
  inspect()
}
function apply(i, o) {
  const changed = transform(doc, i.id, o)
  if (typeof changed === 'string') {
    say(changed)
    return false
  }
  change(() => {
    for (const next of changed)
      Object.assign(
        doc.items.find((it) => it.id === next.id),
        next
      )
    if (!o.parent) delete i.parent
  })
  return true
}
function store(i) {
  change(() => {
    for (const a of family(doc, i.id)) a.stored = true
    delete i.parent
    selected = ''
  })
  say('已收纳，可以选择其他房间重新加入')
}
function remove(i) {
  change(() => {
    const group = new Set(family(doc, i.id).map((o) => o.id))
    doc.items = doc.items.filter((o) => !group.has(o.id))
    selected = ''
  })
  say('已移除，可撤销')
}
function duplicate(i) {
  const group = family(doc, i.id),
    ids = new Map(group.map((o) => [o.id, uid()]))
  change(() => {
    for (const o of group) {
      const copy = clone(o)
      copy.id = ids.get(o.id)
      copy.stored = true
      copy.name = o === i ? o.name + ' 副本' : o.name
      if (ids.has(o.parent)) copy.parent = ids.get(o.parent)
      else delete copy.parent
      doc.items.push(copy)
    }
  })
  storage()
}
function colorControls(i) {
  const color = input('color', i.color || TYPES[i.type][2])
  color.setAttribute('aria-label', '自选颜色')
  color.oninput = () => {
    const temp = {
      ...doc,
      items: doc.items.map((o) => (o === i ? { ...i, color: color.value } : o)),
    }
    scene.sync(temp, base.items)
  }
  color.onchange = () => change(() => (i.color = color.value))
  return label('物品颜色', color)
}
function lightControls(i) {
  const row = div(
    'row',
    button(i.on ? '关灯' : '开灯', () => change(() => (i.on = !i.on))),
    button('暖光', () => change(() => (i.warm = true)), i.warm ? 'active' : ''),
    button('白光', () => change(() => (i.warm = false)), !i.warm ? 'active' : '')
  )
  return row
}
function inspect() {
  const box = $('#inspector'),
    i = doc.items.find((i) => i.id === selected && !i.stored)
  box.hidden = !i || mode === 'inside'
  box.replaceChildren()
  if (box.hidden) return
  box.append(
    div(
      'line',
      el('h2', i.name),
      button(
        '×',
        () => {
          selected = ''
          refresh()
        },
        'closemini'
      )
    ),
    hint(
      getRoom(i.room).name +
        ' · ' +
        ({ top: '台面', wall: '墙面', floor: '地面', ceiling: '天花板' }[i.mount] || '')
    )
  )
  const fields = i.size.map((v) => {
    const n = input('number', +(v * 100).toFixed(1))
    n.step = '.1'
    n.min = '.1'
    return n
  })
  const lock = input('checkbox')
  lock.checked = !!i.locked
  lock.onchange = () => change(() => (i.locked = lock.checked))
  function sizes(k) {
    const v = Number(fields[k].value) / 100
    if (v < 0.001 || v > 20) {
      say('尺寸应在 0.1 至 2000 厘米之间')
      inspect()
      return
    }
    const d = i.locked
      ? i.size.map((o) => (o * v) / i.size[k])
      : i.size.map((o, n) => (n === k ? v : o))
    const o = { ...i, size: d }
    if (i.mount === 'ceiling') o.y = getRoom(i.room).height - d[2]
    if (!apply(i, o)) inspect()
  }
  fields.forEach((f, k) => (f.onchange = () => sizes(k)))
  box.append(div('cols', ...fields.map((f, k) => label(['长 cm', '宽 cm', '高 cm'][k], f))))
  const lockLabel = el('label')
  lockLabel.append(lock, ' 锁定比例')
  box.append(lockLabel)
  const scale = input('range', 100)
  scale.min = 40
  scale.max = 175
  scale.step = 1
  scale.onchange = () => {
    const o = { ...i, size: i.size.map((v) => (v * Number(scale.value)) / 100) }
    if (o.mount === 'ceiling') o.y = getRoom(i.room).height - o.size[2]
    if (!apply(i, o)) inspect()
  }
  box.append(label('整体缩放', scale))
  const angle = input('number', Math.round(i.angle))
  angle.step = 15
  angle.onchange = () => {
    if (Number.isFinite(angle.valueAsNumber)) apply(i, { ...i, angle: angle.valueAsNumber % 360 })
  }
  if (i.mount !== 'wall') box.append(label('旋转角度 °', angle))
  else {
    const h = input('number', Math.round(i.y * 100))
    h.onchange = () => apply(i, { ...i, y: h.valueAsNumber / 100 })
    box.append(label('底边离地 cm', h))
  }
  box.append(colorControls(i))
  if (isLamp(i)) box.append(lightControls(i))
  if (mounts(i.type).includes('top')) {
    const targets = doc.items.filter(
      (t) => t.id !== i.id && t.room === i.room && !t.stored && surface(t)
    )
    const s = select([['', '地面'], ...targets.map((t) => [t.id, t.name])], i.parent || '')
    s.onchange = () => {
      const t = targets.find((t) => t.id === s.value),
        o = findSpace(doc, i, i.room, t)
      if (o) apply(i, o)
      else {
        say('所选位置没有足够空间')
        inspect()
      }
    }
    box.append(label('放置面', s))
  }
  box.append(
    div(
      'row',
      button('收起来', () => store(i)),
      button('复制', () => duplicate(i)),
      button('移除', () => remove(i), 'danger')
    )
  )
}
function dragging(phase, id, x, z, targetId) {
  if (phase === 'begin') {
    drag = { before: clone(doc), id, changed: false }
    return
  }
  if (!drag) return
  if (phase === 'cancel') {
    doc = drag.before
    drag = null
    refresh()
    return
  }
  if (phase === 'end') {
    const d = drag
    drag = null
    if (d.changed) record(d.before)
    return
  }
  const src = drag.before.items.find((o) => o.id === id),
    target = doc.items.find((i) => i.id === targetId),
    m = target && mounts(src.type).includes('top') ? 'top' : mounts(src.type)[0]
  let o
  if (phase === 'rotate') o = { ...src, angle: Math.round((src.angle + x) / 5) * 5 }
  else if (phase === 'scale') {
    o = { ...src, size: src.size.map((v) => v * x) }
    if (o.mount === 'ceiling') o.y = getRoom(o.room).height - o.size[2]
  } else o = attach({ ...src }, getRoom(src.room), x, z, m, target, src.y)
  const result = transform(drag.before, id, o)
  if (!Array.isArray(result)) {
    say(result)
    return
  }
  doc = clone(drag.before)
  for (const next of result) {
    const obj = doc.items.find((i) => i.id === next.id)
    Object.assign(obj, next)
    if (!next.parent) delete obj.parent
  }
  drag.changed = true
  scene.sync(doc, base.items)
  scene.highlight(id)
  if (target) say('放到' + target.name)
}
function add(type, roomId, props = {}) {
  const i = createItem(type, roomId, props)
  let pos = findSpace(doc, i, roomId)
  if (!pos && mounts(type).includes('top'))
    for (const t of doc.items.filter((o) => o.room === roomId && !o.stored && surface(o))) {
      pos = findSpace(doc, i, roomId, t)
      if (pos) break
    }
  if (pos) {
    change(() => {
      doc.items.push(pos)
      selected = i.id
    })
    close()
    room = roomId
    scene.fit(roomId)
    refresh()
    say('已加入' + getRoom(roomId).name)
  } else {
    i.stored = true
    change(() => doc.items.push(i))
    close()
    say('房间没有足够空间，物品已放入收纳箱，可调小后加入')
  }
}
function storage() {
  const d = div('')
  const objects = doc.items.filter((i) => i.stored && !i.parent)
  if (!objects.length) d.append(hint('收起来的家具会出现在这里。选择目标房间就能重新摆放。'))
  for (const i of objects) {
    const row = div('listrow'),
      r = select(
        doc.rooms.map((r) => [r.id, r.name]),
        room || i.room
      ),
      ratio = input('number', 100)
    ratio.min = 1
    ratio.max = 500
    ratio.title = '加入时缩放百分比'
    ratio.style.width = '62px'
    const restore = () => {
      const factor = Number(ratio.value) / 100
      if (!(factor > 0 && factor <= 5)) return say('请填写 1–500% 缩放比例')
      const draft = { ...i, size: i.size.map((x) => x * factor) }
      const o = findSpace(doc, draft, r.value)
      if (!o) {
        say('目标房间空间不足，可缩小或选择其他房间')
        return
      }
      const changes = transform(doc, i.id, o)
      if (typeof changes === 'string') {
        say(changes)
        return
      }
      change(() => {
        for (const a of changes)
          Object.assign(
            doc.items.find((t) => t.id === a.id),
            a
          )
        selected = i.id
        room = r.value
      })
      scene.fit(room)
      close()
    }
    row.append(
      el('span', i.name),
      r,
      ratio,
      button('加入', restore),
      button('×', () => {
        remove(i)
        storage()
      })
    )
    d.append(row)
  }
  modal('收纳箱', d)
}
function library() {
  const r = select(
      doc.rooms.map((r) => [r.id, r.name]),
      room || doc.rooms[0].id
    ),
    grid = div('catalog')
  for (const [type, [name, , color]] of Object.entries(TYPES).filter(
    ([t]) => !['fixture', 'counter'].includes(t)
  )) {
    const b = button('', () => add(type, r.value))
    const s = el('i')
    s.className = 'swatch'
    s.style.background = color
    b.append(s, name)
    grid.append(b)
  }
  modal(
    '添加物品',
    label('加入房间', r),
    grid,
    div(
      'row panelgroup',
      button('用产品照片生成模型', () => photo(r.value))
    )
  )
}
function photo(r) {
  const f = input('file')
  f.accept = 'image/*'
  const nm = input('text', '照片物品'),
    typ = select(
      Object.entries(TYPES)
        .filter(([k]) => !['fixture', 'counter'].includes(k))
        .map(([k, v]) => [k, v[0]]),
      'small'
    )
  const dims = [35, 20, 40].map((v) => input('number', v))
  let data
  const img = el('canvas')
  img.className = 'photoPreview'
  img.hidden = true
  const zone = div(
    'drop',
    hint('选择或拖入正面产品照。正面轮廓和颜色取自照片，厚度按输入值向后延伸。'),
    f
  )
  const decode = async (file) => {
    try {
      const cv = await readPicture(file, 360)
      data = silhouette(cv)
      dims[0].value = Math.round(Number(dims[2].value) * data.aspect * 10) / 10
      img.hidden = false
      img.width = 200
      img.height = 120
      const c = img.getContext('2d')
      c.clearRect(0, 0, 200, 120)
      c.fillStyle = data.color
      c.beginPath()
      const w = Math.min(164, 96 * data.aspect),
        h = w / data.aspect
      data.profile.forEach(([x, y], idx) =>
        idx
          ? c.lineTo(100 + (x - 0.5) * w, 60 + (y - 0.5) * h)
          : c.moveTo(100 + (x - 0.5) * w, 60 + (y - 0.5) * h)
      )
      c.closePath()
      c.fill()
      nm.value = file.name.replace(/\.[^.]+$/, '').slice(0, 48)
    } catch (e) {
      data = null
      img.hidden = true
      say(e.message)
    }
  }
  f.onchange = () => decode(f.files[0])
  zone.ondragover = (e) => e.preventDefault()
  zone.ondrop = (e) => {
    e.preventDefault()
    decode(e.dataTransfer.files[0])
  }
  modal(
    '照片生成近似 3D',
    zone,
    img,
    label('物品名称', nm),
    label('用途与安装方式', typ),
    div('cols', ...dims.map((f, k) => label(['长 cm', '宽 cm', '高 cm'][k], f))),
    hint('单张照片看不到背面。请用最大外包尺寸校准比例。'),
    div(
      'row',
      button(
        '生成并加入',
        () => {
          if (!data) return say('请先选择产品照片')
          const sz = dims.map((n) => n.valueAsNumber / 100)
          if (!sz.every((v) => v >= 0.001 && v <= 20)) return say('请检查长宽高')
          add(typ.value, r, {
            name: nm.value.trim() || '照片物品',
            size: sz,
            profile: data.profile,
            color: data.color,
          })
        },
        'primary'
      )
    )
  )
}
function lights() {
  const d = div('')
  for (const i of doc.items.filter((i) => isLamp(i) && !i.stored && (!room || i.room === room))) {
    const row = div(
      'listrow',
      el('span', i.name),
      button(i.on ? '关灯' : '开灯', () => {
        change(() => (i.on = !i.on))
        lights()
      }),
      button(i.warm ? '暖光' : '白光', () => {
        change(() => (i.warm = !i.warm))
        lights()
      })
    )
    d.append(row)
  }
  modal('独立灯光', d)
}
function setMode(m) {
  mode = m
  selected = ''
  scene.setMode(m)
  $('#walk').hidden = m !== 'inside'
  $('#tape').hidden = m === 'inside'
  $('#zoomOut').hidden = $('#zoomIn').hidden = m === 'inside'
  if (m === 'inside') {
    measuring = false
    scene.measure(false)
    $('#tape').classList.remove('active')
  }
  for (const b of $('#modes').children) b.classList.toggle('active', b.dataset.mode === m)
  refresh()
}
$('#modes').onclick = (e) => {
  if (e.target.dataset.mode) setMode(e.target.dataset.mode)
}
$('#time').onclick = () => change(() => (doc.night = !night))
$('#walk').onclick = (e) => {
  if (e.target.dataset.step) scene.walk(...e.target.dataset.step.split(',').map(Number))
}
$('#allLights').onclick = lights
$('#mobileRooms').onclick = () => $('#browser').classList.toggle('open')
$('#mobileAdd').onclick = $('#library').onclick = library
$('#storage').onclick = storage
$('#zoomIn').onclick = () => scene.zoom(1.22)
$('#zoomOut').onclick = () => scene.zoom(1 / 1.22)
$('#resetView').onclick = () => scene.fit(room)
$('#tape').onclick = () => {
  measuring = !measuring
  scene.measure(measuring)
  $('#tape').classList.toggle('active', measuring)
  if (measuring) say('在平面上依次点两个位置，测量水平距离')
}
window.addEventListener('keydown', (e) => {
  if (D.open || ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault()
    e.shiftKey ? swap(future, past) : swap(past, future)
  }
  if (
    mode === 'inside' &&
    ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(e.key)
  ) {
    e.preventDefault()
    const k = e.key
    scene.walk(
      ['a', 'ArrowLeft'].includes(k) ? -0.18 : ['d', 'ArrowRight'].includes(k) ? 0.18 : 0,
      ['w', 'ArrowUp'].includes(k) ? 0.18 : ['s', 'ArrowDown'].includes(k) ? -0.18 : 0
    )
  }
  if (e.key === 'Escape') {
    selected = ''
    refresh()
  }
})

function floorplan() {
  const f = input('file')
  f.accept = 'image/*'
  const cv = el('canvas')
  cv.id = 'planCanvas'
  cv.hidden = true
  const name = input('text', '我的户型'),
    scale = input('number', 6),
    height = input('number', 2.6)
  let picture,
    rects = [],
    active = -1,
    start,
    outline
  const list = div(''),
    status = hint('导入平面图会自动识别封闭的矩形房间，也可在图上拖动框选。')
  const tool = select(
      [
        ['room', '框选房间'],
        ['door', '点墙标门'],
        ['window', '点墙标窗'],
      ],
      'room'
    ),
    openingWidth = input('number', 80)
  openingWidth.min = 12
  openingWidth.max = 500
  function openingAt(r, o) {
    return [
      o.side % 2 === 0 ? r.l + o.t * (r.r - r.l) : o.side === 1 ? r.r : r.l,
      o.side % 2 !== 0 ? r.n + o.t * (r.s - r.n) : o.side === 0 ? r.n : r.s,
    ]
  }
  function markOpening(x, y) {
    const candidates = []
    for (const r of rects)
      for (let side = 0; side < 4; side++) {
        const t = clamp(side % 2 === 0 ? (x - r.l) / (r.r - r.l) : (y - r.n) / (r.s - r.n), 0, 1)
        const [px, py] = openingAt(r, { side, t })
        candidates.push({ r, side, t, dist: Math.hypot(x - px, y - py) })
      }
    candidates.sort((a, b) => a.dist - b.dist)
    const nearest = candidates[0]
    if (!nearest || nearest.dist > Math.max(13, cv.width * 0.048)) return say('请点在房间边线上')
    const width = openingWidth.valueAsNumber / 100
    if (!(width >= 0.12 && width <= 5)) return say('开口宽度可填 12 至 500 厘米')
    const apply = (c) => {
      const items = (c.r.openings ??= [])
      const index = items.findIndex((o) => o.side === c.side && Math.abs(o.t - c.t) < 0.095)
      if (index >= 0) items.splice(index, 1)
      else items.push({ side: c.side, t: c.t, kind: tool.value, width })
    }
    apply(nearest)
    const neighbor = candidates.find(
      (c) =>
        c.r !== nearest.r &&
        Math.abs(c.side - nearest.side) === 2 &&
        c.dist < Math.max(12, cv.width * 0.032)
    )
    if (neighbor) apply(neighbor)
    draw()
  }
  function draw() {
    if (!picture) return
    const c = cv.getContext('2d')
    c.drawImage(picture, 0, 0)
    for (const [i, r] of [...rects, ...(outline ? [outline] : [])].entries()) {
      c.fillStyle = i === active ? '#ca81445c' : '#557c5b44'
      c.strokeStyle = i === active ? '#b76636' : '#3e6c4f'
      c.lineWidth = 2
      c.fillRect(r.l, r.n, r.r - r.l, r.s - r.n)
      c.strokeRect(r.l, r.n, r.r - r.l, r.s - r.n)
      c.fillStyle = '#21382d'
      c.font = 'bold 15px sans-serif'
      c.fillText(String(i + 1), r.l + 5, r.n + 18)
      for (const o of r.openings || []) {
        const [x, y] = openingAt(r, o)
        c.beginPath()
        c.arc(x, y, 8, 0, 2 * Math.PI)
        c.fillStyle = o.kind === 'door' ? '#9c562f' : '#406e8b'
        c.fill()
        c.fillStyle = 'white'
        c.font = '10px sans-serif'
        c.fillText(o.kind === 'door' ? '门' : '窗', x - 5, y + 4)
      }
    }
  }
  function rows() {
    list.replaceChildren()
    rects.forEach((r, i) => {
      const nm = input('text', r.name)
      nm.maxLength = 48
      nm.oninput = () => (r.name = nm.value)
      nm.onfocus = () => {
        active = i
        draw()
      }
      list.append(
        div(
          'line',
          el('span', String(i + 1)),
          nm,
          button('移除', () => {
            rects.splice(i, 1)
            active = -1
            rows()
            draw()
          })
        )
      )
    })
    status.textContent = rects.length
      ? '已标出 ' + rects.length + ' 个房间。核对边线后可移除或重新框选。'
      : '请在图上拖出每个房间的内边界。'
  }
  f.onchange = async () => {
    try {
      picture = await readPicture(f.files[0], 620)
      cv.width = picture.width
      cv.height = picture.height
      cv.hidden = false
      rects = detectRooms(picture)
      rows()
      draw()
    } catch (e) {
      say(e.message)
    }
  }
  function point(e) {
    const b = cv.getBoundingClientRect(),
      k = Math.min(b.width / cv.width, b.height / cv.height)
    return [
      clamp((e.clientX - b.left - (b.width - cv.width * k) / 2) / k, 0, cv.width),
      clamp((e.clientY - b.top - (b.height - cv.height * k) / 2) / k, 0, cv.height),
    ]
  }
  cv.onpointerdown = (e) => {
    if (tool.value !== 'room') {
      markOpening(...point(e))
      return
    }
    start = point(e)
    cv.setPointerCapture(e.pointerId)
  }
  cv.onpointermove = (e) => {
    if (!start) return
    const [x, y] = point(e)
    outline = {
      l: Math.min(start[0], x),
      r: Math.max(start[0], x),
      n: Math.min(start[1], y),
      s: Math.max(start[1], y),
    }
    draw()
  }
  cv.onpointerup = () => {
    if (outline && outline.r - outline.l > 7 && outline.s - outline.n > 7) {
      rects.push({ ...outline, name: '房间 ' + (rects.length + 1) })
      active = rects.length - 1
      rows()
    }
    outline = start = null
    draw()
  }
  cv.onpointercancel = () => {
    start = outline = null
    draw()
  }
  function generate() {
    if (!rects.length || rects.length > 60) return say('请标出 1 到 60 个房间')
    const val = scale.valueAsNumber,
      h = height.valueAsNumber
    if (!(val > 0.1 && val <= 120 && h > 0.5 && h < 15)) return say('请填写有效的宽度和层高')
    for (let i = 0; i < rects.length; i++)
      for (let j = i + 1; j < rects.length; j++) {
        const a = rects[i],
          b = rects[j]
        if (
          Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2 &&
          Math.min(a.s, b.s) - Math.max(a.n, b.n) > 2
        )
          return say('第 ' + (i + 1) + ' 和 ' + (j + 1) + ' 个房间重叠，请重新框选')
      }
    const l = Math.min(...rects.map((r) => r.l)),
      n = Math.min(...rects.map((r) => r.n)),
      k = val / (Math.max(...rects.map((r) => r.r)) - l)
    const rooms = rects.map((r, i) => ({
      id: 'r' + i,
      name: r.name.trim() || '房间 ' + (i + 1),
      bounds: [(r.l - l) * k, (r.n - n) * k, (r.r - l) * k, (r.s - n) * k],
      height: h,
      openings: r.openings || [],
    }))
    const d = sample({ rooms, items: [] })
    d.kind = 'custom'
    d.name = name.value.trim() || '我的户型'
    newPlan(d)
    close()
    setMode('orbit')
    say('户型已生成，可以开始添加家具')
  }
  modal(
    '从户型图生成空间',
    f,
    status,
    div('row', label('画图工具', tool), label('门窗宽 cm', openingWidth)),
    cv,
    list,
    label('方案名称', name),
    label('所有房间最左到最右的实际宽度（米）', scale),
    label('层高（米）', height),
    hint('要加门窗，选对应工具后点墙。再点同一处可移除。异形房间可分段框选。'),
    div('row', button('生成 3D 户型', generate, 'primary'))
  )
}
$('#newHome').onclick = floorplan
function download() {
  const url = URL.createObjectURL(
      new Blob([JSON.stringify({ format: 'roomloom', version: 1, plan: doc }, null, 2)], {
        type: 'application/json',
      })
    ),
    a = el('a')
  a.href = url
  a.download = (doc.name || 'Roomloom').replace(/[<>:"/\\|?*]/g, '-') + '.roomloom.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1800)
}
async function share() {
  try {
    const packed = await new Response(
      new Blob([JSON.stringify(doc)]).stream().pipeThrough(new CompressionStream('gzip'))
    ).arrayBuffer()
    let data = ''
    for (const n of new Uint8Array(packed)) data += String.fromCharCode(n)
    const baseUrl =
      location.protocol === 'file:'
        ? 'https://active-learning-kyle.github.io/roomloom-studio/'
        : location.href.split('#')[0]
    const url =
      baseUrl + '#p=' + btoa(data).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
    if (url.length > 24000) return say('方案较大，请导出备份文件传给另一台设备')
    const field = el('textarea')
    field.value = url
    field.readOnly = true
    field.style.width = '100%'
    modal(
      '跨设备打开此版本',
      hint('链接包含此刻的方案副本。拿到链接的人可以查看，之后的修改分别保存在各自设备。'),
      field,
      div(
        'row',
        button('复制链接', async () => {
          try {
            await navigator.clipboard.writeText(url)
            say('已复制方案链接')
          } catch {
            field.select()
            say('已选中，可手动复制')
          }
        })
      )
    )
  } catch {
    say('此浏览器请使用导出备份在设备间传递方案')
  }
}
function plans() {
  const nm = input('text', doc.name)
  nm.maxLength = 60
  const f = input('file')
  f.accept = '.json,application/json'
  f.hidden = true
  f.onchange = async () => {
    try {
      if (!f.files.length) return
      if (f.files[0].size > 3e6) throw Error('备份超过 3 MB')
      const b = JSON.parse(await f.files[0].text())
      if (b.format !== 'roomloom' || !validDoc(b.plan)) throw Error('无法识别这个 Roomloom 备份')
      newPlan(b.plan)
      close()
      say('已导入为独立方案')
    } catch (e) {
      say(e.message)
    }
  }
  const d = div('')
  try {
    for (const k of Object.keys(localStorage).filter(
      (k) => k.startsWith(prefix) && k !== prefix + 'active'
    )) {
      try {
        const saved = JSON.parse(localStorage.getItem(k))
        if (!validDoc(saved)) continue
        d.append(
          div(
            'listrow',
            el('span', saved.name),
            button(k === prefix + current ? '当前' : '打开', () => {
              current = k.slice(prefix.length)
              doc = saved
              room = selected = ''
              past.length = future.length = 0
              save()
              refresh()
              scene.fit('')
              close()
            })
          )
        )
      } catch {}
    }
  } catch {}
  modal(
    '我的方案',
    hint('自动保存到本机。原始示例可随时重新打开。'),
    label('当前方案名称', nm),
    div(
      'row',
      button('保存名称', () => {
        change(() => (doc.name = nm.value.trim() || doc.name))
        plans()
      }),
      button('另存为副本', () => {
        newPlan({ ...doc, name: (nm.value.trim() || doc.name) + ' 副本' })
        plans()
      })
    ),
    d,
    div(
      'row panelgroup',
      button('导出备份', download),
      button('导入备份', () => f.click()),
      button('跨设备链接', share)
    ),
    f,
    div(
      'row',
      button('从原始示例新建', () => {
        newPlan({ ...base, name: '原始布局 · 副本' })
        close()
        setMode('orbit')
      }),
      button('导入其他户型', floorplan)
    ),
    button('手机扫码打开工作室', () => {
      const img = el('img')
      img.alt = '工作室网址二维码'
      img.width = 210
      img.height = 210
      img.style.display = 'block'
      img.style.margin = '10px auto'
      img.src = window.ROOMLOOM
        ? 'data:image/png;base64,' + window.ROOMLOOM['open-mobile.png']
        : './open-mobile.png'
      modal(
        '手机扫码打开工作室',
        img,
        hint('用相机扫码打开公开示例。要接着编辑当前布局，请在「我的方案」选择「跨设备链接」。')
      )
    })
  )
}
$('#plans').onclick = plans
async function start() {
  const data = JSON.parse(new TextDecoder().decode(await asset('home.json')))
  base = sample(data)
  let shared
  if (location.hash.startsWith('#p=')) {
    try {
      const enc = location.hash.slice(3)
      if (enc.length > 32000) throw Error()
      const bytes = Uint8Array.from(atob(enc.replaceAll('-', '+').replaceAll('_', '/')), (c) =>
        c.charCodeAt(0)
      )
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
      const reader = stream.getReader(),
        parts = []
      let total = 0
      for (;;) {
        const { value, done } = await reader.read()
        if (done) break
        total += value.length
        if (total > 3e6) {
          await reader.cancel()
          throw Error()
        }
        parts.push(value)
      }
      const d = JSON.parse(await new Blob(parts).text())
      if (validDoc(d)) shared = d
      else throw Error()
    } catch {
      say('分享链接无法读取，已打开当前方案')
    }
  }
  let saved
  try {
    current = localStorage.getItem(prefix + 'active')
    saved = JSON.parse(localStorage.getItem(prefix + current))
  } catch {}
  if (shared) {
    current = uid()
    doc = shared
    history.replaceState(null, '', location.pathname + location.search)
  } else if (validDoc(saved)) {
    doc = saved
  } else {
    current = uid()
    doc = clone(base)
  }
  scene = await view(
    $('#stage'),
    pick,
    dragging,
    (pts) =>
      say(
        pts.length === 1
          ? '再点一下终点'
          : '水平距离 ' + (pts[0].distanceTo(pts[1]) * 100).toFixed(1) + ' 厘米'
      ),
    asset
  )
  save()
  refresh()
  scene.fit('')
  $('#loading').hidden = true
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.ROOMLOOM)
    navigator.serviceWorker.register('./sw.js').catch(() => {})
}
start().catch((e) => {
  $('#loading').textContent =
    '模型未能打开。请使用支持 WebGL 2 的 Safari、Edge 或 Chrome，刷新重试。'
  console.error(e)
})
