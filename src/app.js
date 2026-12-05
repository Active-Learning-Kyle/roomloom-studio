import { t, language, switchLanguage, localizeChrome } from './i18n.js'
import { upgradeGeometry } from './sample-update.js'
import { surfaces, surfacePlane } from './supports.js'
import { categories, category, members, shiftGroup } from './organize.js'
import { interaction } from './interactions.js'
import { stretchFace } from './face-resize.js'
import { roomLights, upgradeLights, setTimeOfDay, centerCeilingLight } from './layout.js'
import { view } from './view.js'
import { compactLayout, editorShell, updateTimeButton } from './editor-shell.js'
import { walkHud } from './walk-hud.js'
import { bindWalkControls } from './walk.js'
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
    if (txt != null) e.textContent = t(txt)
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
  control.setAttribute('aria-label', t(s))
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
let filter = '',
  bulk = null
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
  d.textContent = t(s)
  if (!persistent) timer = setTimeout(() => (d.textContent = ''), 3400)
}
function modal(title, ...content) {
  stopWalking()
  shell.closeRooms()
  $('#dialogTitle').textContent = t(title)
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
const buildId = document.querySelector('meta[name="roomloom-build"]').content
const releaseVersion = document.querySelector('meta[name="roomloom-release"]').content
const assetUrl = (name) => new URL(name + '?v=' + buildId, document.baseURI)

async function asset(name) {
  if (window.ROOMLOOM) {
    const str = atob(window.ROOMLOOM[name])
    return Uint8Array.from(str, (c) => c.charCodeAt(0)).buffer
  }
  const res = await fetch(assetUrl(name))
  if (!res.ok) throw Error('无法读取 ' + name)
  return res.arrayBuffer()
}
function save() {
  try {
    localStorage.setItem(prefix + current, JSON.stringify(doc))
    localStorage.setItem(prefix + 'active', current)
    return true
  } catch {
    say('浏览器保存空间不足，请在「设置」导出备份', true)
  }
}
const savePrompt = $('#savePrompt')
let pendingSave
function checkpoint() {
  return { current, room, selected, bulk: bulk && new Set(bulk), past: [...past], future: [...future], mode }
}
function askSave(before, context) {
  pendingSave = { before, context }
  queueMicrotask(() => {
    if (!pendingSave || savePrompt.open) return
    stopWalking()
    if (document.pointerLockElement) document.exitPointerLock()
    $('#exportUnsaved').hidden = true
    $('#exportUnsaved').textContent = t('导出备份')
    $('#saveTitle').textContent = t('保存这次修改？')
    $('#saveDescription').textContent = t('保存在当前浏览器，下次打开可以继续编辑。')
    $('#confirmEdit').textContent = t('保存修改')
    $('#discardEdit').textContent = t('放弃这次修改')
    savePrompt.showModal()
  })
}
function discard() {
  if (!pendingSave) return
  const { before, context } = pendingSave
  pendingSave = null
  savePrompt.close()
  if (D.open) close()
  const refit = room !== context.room || current !== context.current || mode !== context.mode
  doc = before
  current = context.current
  room = context.room
  selected = context.selected
  bulk = context.bulk
  past.splice(0, past.length, ...context.past)
  future.splice(0, future.length, ...context.future)
  if (mode !== context.mode) setMode(context.mode)
  refresh()
  if (refit) scene.fit(room)
}
$('#exportUnsaved').onclick = () => download()
$('#discardEdit').onclick = discard
savePrompt.oncancel = e => { e.preventDefault(); discard() }
$('#confirmEdit').onclick = () => {
  if (!save()) {
    $('#exportUnsaved').hidden = false
    $('#saveDescription').textContent = t('浏览器保存空间不足，请在「设置」导出备份')
    return
  }
  pendingSave = null
  savePrompt.close()
}
function record(before, context) {
  if (JSON.stringify(before) === JSON.stringify(doc)) { refresh(); return }
  past.push(before)
  if (past.length > 45) past.shift()
  future.length = 0
  askSave(before, context)
  refresh()
}
function change(fn) {
  if (pendingSave) return
  const before = clone(doc), context = checkpoint()
  fn()
  record(before, context)
}
function swap(list, other) {
  if (!list.length || pendingSave) return
  const before = clone(doc), context = checkpoint()
  other.push(before)
  doc = list.pop()
  if (!getRoom(room)) room = ''
  if (!doc.items.some((i) => i.id === selected && !i.stored)) selected = ''
  askSave(before, context)
  refresh()
}
$('#historyBack').onclick = () => swap(past, future)
$('#historyNext').onclick = () => swap(future, past)
function newPlan(d) {
  const before = doc, context = checkpoint()
  current = uid()
  doc = upgradeGeometry(upgradeLights(clone(d)), base)
  bulk = null
  filter = ''
  selected = ''
  room = ''
  past.length = future.length = 0
  askSave(before, context)
  refresh()
  scene.fit('')
}
function chooseRoom(id) {
  stopWalking()
  bulk = null
  filter = ''
  room = id
  selected = ''
  shell.closeRooms()
  $('#categoryMenu').open = false
  refresh()
  scene.fit(id)
}
function selectionIds() {
  return bulk || new Set(selected ? [selected] : [])
}
function setChecked(ids) {
  bulk = ids.size > 1 ? ids : null
  selected = ids.size === 1 ? [...ids][0] : ''
}
function chooseItems(ids, checked) {
  const next = new Set(selectionIds())
  for (const id of ids) {
    if (checked) next.add(id)
    else next.delete(id)
  }
  setChecked(next)
  refresh()
}
function selectionCheck(name, ids, chosen, controlId) {
  const control = input('checkbox')
  control.id = controlId
  control.setAttribute('aria-label', name)
  control.checked = ids.length > 0 && ids.every((id) => chosen.has(id))
  control.indeterminate = !control.checked && ids.some((id) => chosen.has(id))
  control.disabled = !ids.length
  const hit = el('label')
  hit.className = 'checkHit'
  hit.title = name
  hit.append(control)
  control.onchange = () => {
    chooseItems(ids, control.checked)
    document.getElementById(controlId)?.focus({ preventScroll: true })
  }
  return hit
}
function selectionText(count) {
  return language() === 'en' ? count + ' selected' : '已选择 ' + count + ' 件'
}
function pick(id, toggle = false) {
  const i = doc.items.find((o) => o.id === id)
  if (!i || (i.fixed && !interaction(i))) return
  const action = interaction(i)?.key
  if (action && !bulk && toggle) {
    selected = id
    change(() => (i[action] = !i[action]))
    return
  }
  if (bulk) {
    if (i.fixed && !i.curtain) return
    chooseItems([id], !bulk.has(id))
    return
  }
  selected = id
  shell.closeRooms()
  refresh()
}
function refresh() {
  if (!scene) return
  if (bulk)
    setChecked(new Set([...bulk].filter((id) => doc.items.some((i) => i.id === id && !i.stored))))
  if (!doc.items.some((i) => i.id === selected && !i.stored)) selected = ''
  if (night !== !!doc.night) {
    night = !!doc.night
    scene.lighting(night)
    updateTimeButton(night)
  }
  $('#projectName').textContent = doc.named ? doc.name : t(doc.name)
  $('#historyBack').disabled = !past.length
  $('#historyNext').disabled = !future.length
  $('#crumb').textContent =
    t(room ? getRoom(room).name : '全屋') +
    '  ·  ' +
    t(
      mode === 'inside'
        ? 'WASD 移动 · 鼠标拖动环视'
        : matchMedia('(pointer:coarse)').matches
          ? '轻点选择，再拖动移动'
          : '拖动物品移动 · 拖动空白处旋转'
    )
  $('#roomBadge span').textContent = t(room ? getRoom(room).name : '全屋')
  const rn = $('#rooms')
  rn.replaceChildren()
  for (const r of [{ id: '', name: '全屋' }, ...doc.rooms])
    rn.append(button(r.name, () => chooseRoom(r.id), room === r.id ? 'active' : ''))
  const all = doc.items.filter(
    (i) => (!i.fixed || interaction(i)) && !i.stored && (!room || i.room === room)
  )
  if (filter && !all.some((i) => category(i) === filter)) filter = ''
  const list = all.filter((i) => !filter || category(i) === filter)
  const chosen = selectionIds()
  $('#count').textContent = selectionText(chosen.size)
  $('#category').textContent = t(filter || '全部分类')
  const options = $('#categoryOptions')
  options.replaceChildren()
  for (const id of ['', ...categories.filter((c) => all.some((i) => category(i) === c))]) {
    const name = t(id || '全部分类')
    const ids = all.filter(i => (!i.fixed || i.curtain) && (!id || category(i) === id)).map(i => i.id)
    const option = button(name, () => {
      filter = id
      $('#categoryMenu').open = false
      refresh()
      $('#categoryMenu summary').focus({ preventScroll: true })
    }, 'categoryOption')
    option.setAttribute('aria-pressed', String(filter === id))
    options.append(div('checkRow', option, selectionCheck(t('勾选') + ' ' + name, ids, chosen, 'group-' + (id || 'all'))))
  }
  const objs = $('#objects')
  objs.replaceChildren()
  let lastCategory = ''
  list.sort((a, b) => categories.indexOf(category(a)) - categories.indexOf(category(b)))
  for (const i of list) {
    if (!filter && category(i) !== lastCategory) {
      lastCategory = category(i)
      const title = el('h3', lastCategory)
      title.className = 'itemGroup'
      objs.append(title)
    }
    const b = button('', () => {
      bulk = null
      pick(i.id)
    }, 'obj')
    b.setAttribute('aria-pressed', String(chosen.has(i.id)))
    const s = el('i')
    s.className = 'swatch'
    s.style.backgroundColor = i.color || TYPES[i.type][2]
    b.append(s, el('span', i.name))
    if (i.hidden) b.append(el('small', '已隐藏'))
    if (isLamp(i)) b.append(el('small', i.on ? '开' : '关'))
    const check = selectionCheck(t('勾选') + ' ' + t(i.name), i.fixed && !i.curtain ? [] : [i.id], chosen, 'check-' + i.id)
    objs.append(div('checkRow objectRow' + (chosen.has(i.id) ? ' checked' : ''), b, check))
  }
  if (!list.length) objs.append(hint('这个房间还没有家具。'))
  $('#storage').textContent =
    t('收纳箱') + ' ' + doc.items.filter((i) => i.stored && !i.parent).length
  scene.sync(doc, base.items)
  scene.highlight(selected)
  scene.highlightGroup(bulk || [])
  if (bulk) batchPanel()
  else inspect()
  const here = getRoom(room) || doc.rooms[0]
  hud.render({
    room: (room || mode === 'inside') ? here.name : '全屋',
    items: room || mode !== 'inside' ? all : all.filter(i => i.room === here.id),
    selected: doc.items.find(i => i.id === selected),
    count: chosen.size, selectionKey: [...chosen].join(','),
  })
}
document.addEventListener('pointerdown', (e) => {
  if (!$('#categoryMenu').contains(e.target)) $('#categoryMenu').open = false
})
$('#categoryMenu').addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('#categoryMenu').open) {
    e.stopPropagation()
    $('#categoryMenu').open = false
    $('#categoryMenu summary').focus()
  }
})
function batchPanel() {
  const box = $('#inspector')
  box.hidden = false
  box.replaceChildren()
  const group = members(doc, bulk),
    title = el('h2', selectionText(bulk.size))
  box.append(
    div(
      'line',
      title,
      button(
        '×',
        () => {
          bulk = null
          refresh()
        },
        'closemini'
      )
    ),
    hint('勾选清单右侧可增减物品。')
  )
  if (!group.length) return
  const dx = input('number', 0),
    dz = input('number', 0)
  box.append(
    visibilityButton(group),
    colorControls(group),
    div('positionFields', label('平移 X（cm）', dx), label('平移 Z（cm）', dz)),
    button('应用平移', () => {
      if (!Number.isFinite(dx.valueAsNumber + dz.valueAsNumber)) return
      const moved = shiftGroup(doc, bulk, dx.valueAsNumber / 100, dz.valueAsNumber / 100)
      if (typeof moved === 'string') return say(moved)
      change(() => (doc.items = moved))
    }),
    div(
      'row',
      button(
        '删除所选',
        () => {
          modal(
            '删除所选物品',
            hint(t('将移除') + ' ' + group.length + ' ' + t('件物品，可撤销。')),
            div(
              'row',
              button('取消', close),
              button(
                '确认删除',
                () => {
                  const ids = new Set(group.map((i) => i.id))
                  change(() => {
                    doc.items = doc.items.filter((i) => !ids.has(i.id))
                    bulk = null
                  })
                  close()
                },
                'danger'
              )
            )
          )
        },
        'danger'
      )
    )
  )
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
    if (!o.parent) {
      delete i.parent
      delete i.surfaceId
    }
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
function visibilityButton(items) {
  const hidden = items.every((i) => i.hidden)
  const action = t(hidden ? '显示物品' : '隐藏物品')
  const b = button('', () => change(() => {
    for (const i of items) i.hidden = !hidden
  }), 'visibilityButton')
  b.setAttribute('aria-label', action)
  b.title = action + ' · ' + t('保留摆放位置')
  const eye = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  eye.setAttribute('viewBox', '0 0 24 24')
  eye.setAttribute('aria-hidden', 'true')
  eye.innerHTML = '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>' +
    (hidden ? '<path d="M3 3l18 18"/>' : '')
  b.append(eye, el('span', hidden ? '已隐藏' : '可见'))
  return b
}
const finishes = [
  ['瓷白', '#e8e6df'], ['沙米', '#d5bf9d'], ['暖木', '#b38b60'],
  ['胡桃', '#705344'], ['苔绿', '#74846b'], ['石墨', '#45494b'],
]
function colorControls(items) {
  const selectedColor = items.every((i) => i.color === items[0].color) ? items[0].color : null
  function originalColor(i) {
    const original = base.items.find((o) => o.id === (i.asset || i.id))
    return original ? original.color : (i.originalColor || TYPES[i.type][2])
  }
  const changed = items.some((i) => i.color !== originalColor(i))
  function commit(value) {
    change(() => {
      for (const i of items) {
        const color = value || originalColor(i)
        if (color) i.color = color
        else delete i.color
      }
    })
  }
  const heading = el('h3', items.length > 1 ? '统一颜色' : '物品颜色')
  const reset = button('恢复原色', () => commit(null), 'resetFinish')
  reset.disabled = !changed
  const swatches = div('finishSwatches')
  for (const [name, hex] of finishes) {
    const b = button('', () => commit(hex), 'finishDot')
    b.style.setProperty('--finish', hex)
    b.title = t(name)
    b.setAttribute('aria-label', t(name))
    b.setAttribute('aria-pressed', String(selectedColor?.toLowerCase() === hex))
    swatches.append(b)
  }
  const custom = input('color', selectedColor || TYPES[items[0].type][2])
  custom.setAttribute('aria-label', t('自选颜色'))
  const ids = new Set(items.map((i) => i.id))
  custom.oninput = () => scene.sync({
    ...doc, items: doc.items.map((i) => ids.has(i.id) ? { ...i, color: custom.value } : i)
  }, base.items)
  custom.onchange = () => commit(custom.value)
  const more = el('label')
  more.className = 'customFinish'
  more.title = t('自选颜色')
  more.append(custom, el('span', '+'))
  if (selectedColor && !finishes.some(([, hex]) => hex === selectedColor)) {
    more.classList.add('chosen')
    more.style.setProperty('--custom-finish', selectedColor)
  }
  swatches.append(more)
  return div('finishPanel', div('line', heading, reset), swatches)
}
function tLabel(obj, face) {
  return t(face.label) + ' ' + Math.round(surfacePlane(obj, face.id).y * 100) + ' cm'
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
let lastPreview = { key: '', url: '' }
function inspect() {
  const box = $('#inspector'),
    i = doc.items.find((i) => i.id === selected && !i.stored)
  box.hidden = !i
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
    div('itemStatus',
      hint(t(getRoom(i.room).name) + ' · ' +
        t(i.curtain ? (i.open ? '已拉开' : '已合上') :
          ({ top: '台面', wall: '墙面', floor: '地面', ceiling: '天花板' }[i.mount] || ''))),
      visibilityButton(family(doc, i.id))
    )
  )
  if (!compactLayout.matches) {
    const key = JSON.stringify([current, i.id, i.asset || i.type, i.color, i.size, i.profile, i.open, i.on, i.powered])
    if (lastPreview.key !== key) lastPreview = { key, url: scene.preview(i.id) }
    if (lastPreview.url) {
      const image = el('img')
      image.className = 'inspectorThumb'
      image.alt = ''
      image.src = lastPreview.url
      box.append(image)
    }
  }
  if (interaction(i)?.key === 'open' && !i.curtain) {
    box.append(button(interaction(i).label, () => change(() => { i.open = !i.open }), 'primary'))
    if (i.fixed) return
  }
  if (i.asset === 'living-tv-screen')
    box.append(button(i.powered ? '关闭电视' : '打开电视', () => change(() => (i.powered = !i.powered))))
  if (i.curtain) {
    box.append(colorControls([i]))
    box.append(
      button(i.open ? '合上窗帘' : '拉开窗帘', () => change(() => (i.open = !i.open)), 'primary')
    )
    return
  }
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
  lockLabel.append(lock, ' ' + t('锁定比例'))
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
  box.append(colorControls([i]))
  const origin = getRoom(i.room).bounds
  const xField = input('number', +((i.x - origin[0]) * 100).toFixed(1))
  const zField = input('number', +((i.z - origin[1]) * 100).toFixed(1))
  const shift = () => {
    const x = origin[0] + xField.valueAsNumber / 100,
      z = origin[1] + zField.valueAsNumber / 100
    if (!Number.isFinite(x + z)) return inspect()
    const o =
      i.mount === 'wall'
        ? attach({ ...i }, getRoom(i.room), x, z, 'wall', null, i.y)
        : { ...i, x, z }
    if (!apply(i, o)) inspect()
  }
  xField.onchange = zField.onchange = shift
  box.append(div('positionFields', label('房内 X（cm）', xField), label('房内 Z（cm）', zField)))
  if (isLamp(i)) box.append(lightControls(i))
  if (i.mount === 'ceiling') {
    box.append(button('对齐房间中心', () => {
      const positions = centerCeilingLight(doc, i)
      if (!Array.isArray(positions)) return say(positions)
      change(() => {
        for (const pos of positions) Object.assign(doc.items.find((o) => o.id === pos.id), pos)
      })
    }))
  }
  if (mounts(i.type).includes('top')) {
    const targets = doc.items.filter(
      (t) => t.id !== i.id && t.room === i.room && !t.stored && surface(t)
    )
    const options = targets
      .filter((obj) => !obj.hidden)
      .flatMap((obj) =>
        surfaces(obj).map((f) => [
          JSON.stringify([obj.id, f.id]),
          t(obj.name) + ' · ' + tLabel(obj, f),
        ])
      )
    const parent = targets.find((t) => t.id === i.parent)
    const active = parent && surfacePlane(parent, i.surfaceId)
    const s = select(
      [['', '地面'], ...options],
      active ? JSON.stringify([parent.id, active.id]) : ''
    )
    s.onchange = () => {
      const [pid, face] = s.value ? JSON.parse(s.value) : []
      const t = targets.find((t) => t.id === pid),
        o = findSpace(doc, i, i.room, t, face)
      if (o) apply(i, o)
      else {
        say('所选位置没有足够空间')
        inspect()
      }
    }
    box.append(label('放置面', s))
  }
  const pack = button(i.doorPaper ? '取下并收纳' : '移入收纳箱', () => store(i))
  pack.title = t('可以重新放入其他房间')
  box.append(
    div('itemActions', button('复制', () => duplicate(i)), pack),
    div('deleteAction', button('删除物品', () => remove(i), 'danger'))
  )
}
function dragging(phase, id, x, z, targetId, faceId) {
  if (phase === 'begin') {
    drag = { before: clone(doc), context: checkpoint(), id, changed: false }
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
    if (d.changed) record(d.before, d.context)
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
  } else if (phase !== 'face') o = attach({ ...src }, getRoom(src.room), x, z, m, target, src.y, faceId)
  const result = phase === 'face' ? stretchFace(drag.before, id, z, targetId, x) : transform(drag.before, id, o)
  if (!result) return
  if (!Array.isArray(result)) {
    say(result)
    return
  }
  doc = clone(drag.before)
  for (const next of result) {
    const obj = doc.items.find((i) => i.id === next.id)
    Object.assign(obj, next)
    if (!next.parent) {
      delete obj.parent
      delete obj.surfaceId
    }
  }
  drag.changed = true
  scene.sync(doc, base.items)
  scene.highlight(id)
  if (target && m === 'top')
    say(t('放到') + t(target.name) + ' · ' + tLabel(target, surfacePlane(target, faceId)))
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
      bulk = null
      selected = i.id
    })
    close()
    if (mode !== 'inside' || room !== roomId) scene.fit(roomId)
    room = roomId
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
    ratio.title = t('加入时缩放百分比')
    ratio.style.width = '62px'
    const restore = () => {
      const factor = Number(ratio.value) / 100
      if (!(factor > 0 && factor <= 5)) return say('请填写 1–500% 缩放比例')
      const draft = { ...i, hidden: false, size: i.size.map((x) => x * factor) }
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
        bulk = null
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
  const catalog = Object.entries(TYPES)
    .filter(([type]) => !['fixture', 'counter'].includes(type))
    .map(([type, [name, , color]]) => ({ type, name, color }))
  for (const { type, name, asset, size, faces, foot } of base.items.filter(
    (i) => category(i) === '电器'
  )) {
    catalog.push({ type, name, asset, size, faces, foot })
  }
  const choose = select([['', '全部分类'], ...categories.map((c) => [c, c])], '')
  function populate() {
    grid.replaceChildren()
    for (const entry of catalog) {
      if (choose.value && category(entry) !== choose.value) continue
      const { type, name, color, asset, size, faces, foot } = entry
      const b = button('', () =>
        add(
          type,
          r.value,
          asset ? { name, asset, size: [...size], faces, foot, color: undefined } : {}
        )
      )
      const s = el('i')
      s.className = 'swatch'
      s.style.background = color || TYPES[type][2]
      b.append(s, t(name))
      grid.append(b)
    }
  }
  choose.onchange = populate
  populate()
  modal(
    '添加物品',
    div('positionFields', label('加入房间', r), label('物品分类', choose)),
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
  for (const i of doc.items.filter((i) => isLamp(i) && !i.stored && !i.hidden)) {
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
  const presets = div(
    'row',
    button('白光主灯', () => {
      change(() => {
        setTimeOfDay(doc, true)
        for (const i of doc.items.filter(i => i.mainLight && !i.stored && !i.hidden)) {
          i.on = true
          i.warm = false
        }
      })
      lights()
    }),
    button('只留暖光小灯', () => {
      change(() => {
        doc.night = true
        for (const i of doc.items.filter(isLamp)) {
          const accent =
            doc.kind === 'sample'
              ? ['living-lamp', 'bed-lamp'].includes(i.id)
              : ['floorLamp', 'deskLamp'].includes(i.type)
          i.on = accent && !i.stored && !i.hidden
          if (accent) i.warm = true
        }
      })
      lights()
    })
  )
  modal('独立灯光', presets, d)
}
function setMode(m) {
  stopWalking()
  shell.closeRooms()
  document.body.classList.toggle('walking', m === 'inside')
  mode = m
  scene.setMode(m)
  $('#mouseLook').hidden = m !== 'inside' || !('requestPointerLock' in HTMLCanvasElement.prototype)
  $('#layers').open = false
  $('#layers').hidden = m !== 'orbit'
  $('#allLights').hidden = $('#walk').hidden = m !== 'inside'
  $('#tape').hidden = m === 'inside'
  $('#zoomOut').hidden = $('#zoomIn').hidden = m === 'inside'
  if (m === 'inside') {
    measuring = false
    scene.measure(false)
    $('#tape').classList.remove('active')
    $('#railMeasure').setAttribute('aria-pressed', 'false')
  }
  for (const b of $('#modes').children) b.classList.toggle('active', b.dataset.mode === m)
  refresh()
}
$('#modes').onclick = (e) => {
  if (e.target.dataset.mode) setMode(e.target.dataset.mode)
}
$('#time').onclick = () => change(() => setTimeOfDay(doc, !night))
const stopWalking = bindWalkControls(
  $('#walk'),
  () => scene && mode === 'inside' && !D.open && !pendingSave && !$('#browser').classList.contains('open') &&
    !hud.busy() && !document.activeElement?.matches('input, textarea, select, [contenteditable="true"]'),
  (side, forward, turn) => scene.walk(side, forward, turn),
  action => scene.stance(action)
)
const hud = walkHud({
  update: refresh, stop: stopWalking, add: library,
  preview: id => scene?.preview(id), selectedText: selectionText,
  rooms: () => shell.toggleRooms(), list: () => shell.showList(),
  closeRooms: () => shell.closeRooms(),
  select(id) { bulk = null; pick(id) },
  clear() { selected = ''; bulk = null; refresh() },
  menu: () => [
    ['灯光', lights], ['收纳箱', storage],
    ['归位', () => scene.fit(room)], ['设置', plans],
    ['撤销', () => swap(past, future)], ['重做', () => swap(future, past)],
    [language() === 'zh' ? 'English' : '中文', () => $('#language').click()],
  ],
})
const shell = editorShell({ stop: stopWalking, update: refresh, lights })
$('#mouseLook').onclick = async () => {
  try { await scene.mouseLook() }
  catch { say('按住画面拖动即可环视') }
}
document.addEventListener('pointerdown', e => {
  const sidebar = $('#browser')
  if (compactLayout.matches && sidebar.classList.contains('open') && !sidebar.contains(e.target) &&
      !e.target.closest('#mobileRooms, #walkRoom')) shell.closeRooms()
})
function updateLayers() {
  scene.setLayers({ walls: $('#wallsLayer').checked, ceiling: $('#ceilingLayer').checked, lights: $('#lightsLayer').checked })
}
$('#layers').onchange = updateLayers
document.addEventListener('pointerdown', (e) => {
  if (!$('#layers').contains(e.target)) $('#layers').open = false
})
$('#layers').addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('#layers').open) {
    e.stopPropagation()
    $('#layers').open = false
    $('#layers summary').focus()
  }
})
$('#addCeilingLight').onclick = () => {
  $('#layers').open = false
  const target = select(doc.rooms.map((r) => [r.id, r.name]), room || doc.rooms[0].id)
  modal('添加吸顶灯', label('房间', target), button('添加', () => {
    $('#lightsLayer').checked = true
    updateLayers()
    add('ceilingLamp', target.value)
  }, 'primary'))
}
$('#allLights').onclick = lights
$('#mobileRooms').onclick = shell.toggleRooms
$('#mobileAdd').onclick = $('#library').onclick = library
$('#storage').onclick = storage
$('#zoomIn').onclick = () => scene.zoom(1.22)
$('#zoomOut').onclick = () => scene.zoom(1 / 1.22)
$('#resetView').onclick = () => scene.fit(room)
$('#tape').onclick = () => {
  measuring = !measuring
  scene.measure(measuring)
  $('#tape').classList.toggle('active', measuring)
  $('#railMeasure').setAttribute('aria-pressed', String(measuring))
  if (measuring) say('在平面上依次点两个位置，测量水平距离')
}
window.addEventListener('keydown', (e) => {
  if (D.open || savePrompt.open || pendingSave || ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return
  const key = e.key.toLowerCase()
  if ((e.ctrlKey || e.metaKey) && !e.altKey && (key === 'z' || key === 'y')) {
    e.preventDefault()
    if (key === 'y' || e.shiftKey) swap(future, past)
    else swap(past, future)
    return
  }
  if (e.key === 'Escape') {
    bulk = null
    stopWalking()
    shell.closeRooms()
    selected = ''
    refresh()
  }
})

function blankRoom(extend) {
  const project = input('text', t('我的户型')),
    name = input('text', t(extend ? '新房间' : '客厅')),
    w = input('number', 3.6),
    d = input('number', 3),
    h = input('number', 2.6)
  for (const f of [w, d, h]) {
    f.step = '.1'
    f.min = '.5'
    f.max = 60
  }
  project.maxLength = name.maxLength = 60
  const anchor = select(
      doc.rooms.map((r) => [r.id, r.name]),
      room || doc.rooms[0].id
    ),
    side = select(
      [
        ['east', '右侧'],
        ['west', '左侧'],
        ['north', '上方'],
        ['south', '下方'],
      ],
      'east'
    )
  function build() {
    const [W, D, H] = [w, d, h].map((f) => f.valueAsNumber)
    if (![W, D, H].every((v) => Number.isFinite(v) && v >= 0.5 && v <= 60) || H > 15)
      return say('请填写有效的房间尺寸')
    const parent = getRoom(anchor.value),
      [x, z, X, Z] = parent.bounds
    let left = 0,
      top = 0
    if (extend) {
      if (doc.rooms.length >= 60) return say('最多支持 60 个房间')
      left = side.value === 'east' ? X : side.value === 'west' ? x - W : x
      top = side.value === 'south' ? Z : side.value === 'north' ? z - D : z
    }
    const bounds = [left, top, left + W, top + D]
    if (bounds.some((v) => Math.abs(v) > 200)) return say('房间超出画布范围')
    if (
      extend &&
      doc.rooms.some(
        ({ bounds: [a, b, c, d] }) =>
          Math.min(c, bounds[2]) - Math.max(a, left) > 0.001 &&
          Math.min(d, bounds[3]) - Math.max(b, top) > 0.001
      )
    )
      return say('房间重叠，请换一侧')
    const r = { id: uid(), name: name.value.trim() || t('新房间'), height: H, bounds, openings: [] }
    if (extend) {
      const direction = { north: 0, east: 1, south: 2, west: 3 }[side.value],
        span = direction % 2 ? Math.min(D, Z - z) : Math.min(W, X - x),
        width = Math.min(0.8, span * 0.7)
      const join = {
        kind: 'door',
        width,
        side: direction,
        t: span / 2 / (direction % 2 ? Z - z : X - x),
      }
      const opening = parent.openings?.find(
        (o) =>
          o.side === direction &&
          o.kind === 'door' &&
          o.t * (direction % 2 ? Z - z : X - x) + o.width / 2 <= span
      )
      const point = opening ? opening.t * (direction % 2 ? Z - z : X - x) : span / 2
      r.openings.push({
        side: (direction + 2) % 4,
        kind: 'door',
        width: opening?.width || width,
        t: point / (direction % 2 ? D : W),
      })
      change(() => {
        if (!opening) (parent.openings ??= []).push(join)
        doc.rooms.push(r)
        doc.items.push(...roomLights(r, 'custom'))
      })
    } else {
      r.openings.push({ side: 2, t: 0.5, kind: 'door', width: Math.min(0.8, W * 0.7) })
      const next = sample({ kind: 'custom', rooms: [r], items: [] })
      next.name = project.value.trim() || t('我的户型')
      newPlan(next)
    }
    close()
    setMode('orbit')
    chooseRoom(r.id)
  }
  modal(
    extend ? '添加相邻房间' : '新建空白户型',
    ...(extend
      ? [div('positionFields', label('相邻房间', anchor), label('方向', side))]
      : [label('方案名称', project)]),
    label('房间名称', name),
    div('cols', label('宽（米）', w), label('深（米）', d), label('高（米）', h)),
    div('row', button('建立房间', build, 'primary'))
  )
}
function floorplan() {
  const f = input('file')
  f.accept = 'image/*'
  const cv = el('canvas')
  cv.id = 'planCanvas'
  cv.hidden = true
  const name = input('text', t('我的户型')),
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
        c.fillText(t(o.kind === 'door' ? '门' : '窗'), x - 5, y + 4)
      }
    }
  }
  function rows() {
    list.replaceChildren()
    rects.forEach((r, i) => {
      const nm = input('text', t(r.name))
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
    status.textContent = t(
      rects.length
        ? '已标出 ' + rects.length + ' 个房间。核对边线后可移除或重新框选。'
        : '请在图上拖出每个房间的内边界。'
    )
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
    const d = sample({ kind: 'custom', rooms, items: [] })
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
const titleButton = $('#projectName'),
  nameField = $('#planRename')
function renamePlan() {
  if (!doc || !nameField.hidden) return
  nameField.value = doc.named ? doc.name : t(doc.name)
  titleButton.hidden = true
  nameField.hidden = false
  nameField.focus()
  nameField.select()
}
function endRename(commit) {
  if (nameField.hidden) return
  nameField.hidden = true
  titleButton.hidden = false
  const name = nameField.value.trim()
  if (commit && name && name !== titleButton.textContent)
    change(() => {
      doc.name = name
      doc.named = true
    })
}
let previousTap = 0
titleButton.ondblclick = renamePlan
titleButton.onpointerup = (e) => {
  if (e.pointerType !== 'touch') return
  const now = performance.now()
  if (previousTap && now - previousTap < 440) {
    previousTap = 0
    renamePlan()
  } else previousTap = now
}
titleButton.onkeydown = (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    renamePlan()
  }
}
nameField.onblur = () => endRename(true)
nameField.onkeydown = (e) => {
  if (e.key === 'Enter' || e.key === 'Escape') {
    e.preventDefault()
    endRename(e.key === 'Enter')
    titleButton.focus()
  }
}
$('#language').onclick = () => {
  switchLanguage()
  localizeChrome()
  updateTimeButton(night)
  refresh()
}
localizeChrome()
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
        ? 'https://active-learning-kyle.github.io/roomloom-studio/latest/'
        : new URL('latest/', document.baseURI).href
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
  const more = el('details')
  more.className = 'moreSettings'
  more.append(el('summary', '方案与分享'))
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
            el('span', saved.named ? saved.name : t(saved.name)),
            button(k === prefix + current ? '当前' : '打开', () => {
              current = k.slice(prefix.length)
              doc = upgradeGeometry(upgradeLights(saved), base)
              filter = ''
              bulk = null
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
  more.append(
    d,
    div(
      'row',
      button('另存为副本', () => {
        newPlan({ ...doc, name: doc.name + ' ' + t('副本') })
        plans()
      }),
      button('跨设备链接', share)
    ),
    button('从原始示例新建', () => {
      newPlan({ ...base, name: '原始布局 · 副本' })
      close()
      setMode('orbit')
    })
  )
  more.append(
    button('手机扫码打开工作室', () => {
      const img = el('img')
      img.alt = '工作室网址二维码'
      img.width = 210
      img.height = 210
      img.style.display = 'block'
      img.style.margin = '10px auto'
      img.src = window.ROOMLOOM
        ? 'data:image/png;base64,' + window.ROOMLOOM['open-mobile.png']
        : assetUrl('open-mobile.png').href
      modal(
        '手机扫码打开工作室',
        img,
        hint('用相机扫码打开公开示例。当前布局可通过「设置」里的「跨设备链接」分享。')
      )
    })
  )
  const actions = div(
    'settingsGrid',
    button('新建空白户型', () => blankRoom(false), 'primary'),
    button('导入户型图', floorplan),
    button('导入备份', () => f.click()),
    button('导出备份', download)
  )
  if (doc.kind === 'custom') actions.append(button('添加相邻房间', () => blankRoom(true)))
  modal('设置', actions, f, more, hint('Roomloom ' + releaseVersion + ' · ' + buildId.slice(0, 7)))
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
  upgradeGeometry(upgradeLights(doc), base)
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
    asset,
    (id) => {
      room = id
      filter = ''
      bulk = null
      refresh()
    },
    () => !!bulk,
    id => pick(id, true)
  )
  save()
  refresh()
  const entry = new URLSearchParams(location.search)
  const entryRoom = getRoom(entry.get('room'))
  if (entryRoom) chooseRoom(entryRoom.id)
  else scene.fit('')
  const entryView = entry.get('view')
  if (entryView === 'walk' || (!entryView && compactLayout.matches)) {
    setMode('inside')
  } else if (entryView === 'plan') setMode('plan')
  $('#loading').hidden = true
  localizeChrome()
  updateTimeButton(night)
  if ('serviceWorker' in navigator && window.isSecureContext && !window.ROOMLOOM) {
    const worker = new URL('sw.js', document.baseURI)
    navigator.serviceWorker
      .register(worker, { updateViaCache: 'none' })
      .then((registration) => registration.active && registration.update())
      .catch(() => {})
  }
}
start().catch((e) => {
  $('#loading').textContent = t(
    '模型未能打开。请使用支持 WebGL 2 的 Safari、Edge 或 Chrome，刷新重试。'
  )
  console.error(e)
})
