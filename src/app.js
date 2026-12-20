import {degrees,roomAt,pack,packed,destinations,placeChanges,locate} from './relocation.js'
import {BRAND_EN,productName,displayRelease} from './brand.js'
import {artSpecs} from './art-catalog.js'
import {placementOptions,placementKey,placementFor,findPlacement} from './placement.js'
import {downloadedCatalog,catalogEntries} from './catalog.js'
import { t, language, switchLanguage, localizeChrome } from './i18n.js'
import { upgradeGeometry } from './sample-update.js'
import { surfaces, surfacePlane } from './supports.js'
import { categories, category, members, shiftGroup } from './organize.js'
import { interaction } from './interactions.js'
import { cabinetPanels, cabinetPanel, cabinetAction, doorOpen, toggleCabinetDoor } from './cabinet-doors.js'
import { measureDrag, stepTracker, canRequestHaptic, rotationPulse } from './step-feedback.js'
import { DEFAULT_PRECISION, normalizePrecision, precisionMotion } from './precision.js'
import { slideWall, wallDragFrame } from './wall-move.js'
import { stretchFace, faceNormal } from './face-resize.js'
import { isRoomDoor } from './room-doors.js'
import { upgradeLights, setTimeOfDay, centerCeilingLight, doorBlocked, showerPanelBlocked } from './layout.js'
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
import { photoDialog } from './photo-dialog.js'
import { uiLayout } from './ui-layout.js'
import { toggleEditSelection,initialRotation,rotationDetent } from './gesture-intent.js'
import { entryMode, shouldPlayIntro, INTRO_KEY } from './intro-camera.js'
import { createTutorial,shouldStartTutorial,editFacts,TUTORIAL_KEY,PRACTICE_ID } from './tutorial.js'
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
let booting=true
const opening=new AbortController()
function introPreference(){try{return localStorage.getItem(INTRO_KEY)!=='0'}catch{return true}}
function skipOpening(){
  opening.abort()
  $('#bootSkip').hidden=true
  $('#introSkip').hidden=true
}
$('#bootSkip').onclick=skipOpening
$('#introSkip').onclick=skipOpening
$('#bootRetry').onclick=()=>location.reload()
function loadingPhase(value){$('#loadingStatus').textContent=t(value)}
for(const node of document.querySelectorAll('[data-boot-text]'))node.textContent=t(node.dataset.bootText)
loadingPhase('正在打开空间模型…')
const getRoom = (id) => doc.rooms.find((r) => r.id === id)
let base,
  doc,
  scene,
  current,
  selected = '',
  selectedDoor = '',
  interactionId = '', interactionDoor = '',
  room = '',
  mode = 'orbit',
  night = false,
  measuring = false,
  drag = null,
  timer
let filter = '',
  bulk = null
let lessonSnapshot=null,tutorial
const past = [],
  future = [],
  clone = structuredClone
const prefix = 'roomloom.v1.',
  D = $('#dialog'),
  body = $('#dialogBody')
function say(s, persistent = false, error = false) {
  clearTimeout(timer)
  const d = D.open ? $('#dialogStatus') || el('p') : $('#toast')
  if (D.open) {
    d.id = 'dialogStatus'
    d.setAttribute('role', 'status')
    body.append(d)
  }
  d.classList.toggle('placementError',error)
  d.textContent = t(s)
  if (!persistent) timer = setTimeout(() => (d.textContent = ''), 3400)
}
function modal(title, ...content) {
  stopWalking()
  shell.closeRooms()
  $('#dialogTitle').textContent = t(title)
  $('#close').textContent = title==='设置'?(language()==='en'?'Done':'完成'):'×'
  $('#close').setAttribute('aria-label',title==='设置'?(language()==='en'?'Done':'完成'):t('关闭'))
  D.classList.toggle('higSettingsDialog',title==='设置')
  visibleCards.disconnect()
  body.replaceChildren(...content)
  body.querySelectorAll('.inventoryCard img').forEach(img=>visibleCards.observe(img))
  body.scrollTop=0
  if (!D.open) D.showModal()
}
function close() {
  D.close()
}
$('#close').onclick = close
// A backdrop dismissal must be a deliberate press that began on this
// dialog's backdrop. A scene placement can open it during pointerdown;
// the compatible click from that same touch must not close the new dialog.
function onDialogBackdrop(e) {
  if (e.target !== D) return false
  const b = D.getBoundingClientRect()
  return e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom
}
let dialogBackdropPressed=false
D.addEventListener('pointerdown', e => {dialogBackdropPressed=e.button===0&&onDialogBackdrop(e)})
D.addEventListener('pointercancel', () => {dialogBackdropPressed=false})
D.addEventListener('close', () => {dialogBackdropPressed=false})
D.addEventListener('click', e => {
  const dismiss=dialogBackdropPressed&&onDialogBackdrop(e)
  dialogBackdropPressed=false
  if(dismiss)close()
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
  if(lessonSnapshot)return true // The tutorial runs on an isolated, disposable sample.
  try {
    localStorage.setItem(prefix + current, JSON.stringify(doc))
    localStorage.setItem(prefix + 'active', current)
    return true
  } catch {
    say('浏览器保存空间不足，请在「设置」导出备份', true)
  }
}
let pendingSave
function checkpoint() {
  return { current, room, selected, selectedDoor, filter, bulk: bulk && new Set(bulk), past: [...past], future: [...future], mode }
}
function warnUncommitted(e) {
  e.preventDefault()
  e.returnValue=''
}
function setPending(next) {
  if(lessonSnapshot){pendingSave=next;return}
  if(pendingSave&&!next)window.removeEventListener('beforeunload',warnUncommitted)
  if(!pendingSave&&next)window.addEventListener('beforeunload',warnUncommitted)
  pendingSave=next
}
function markDraft(before, context) {
  if(!pendingSave)setPending({before,context})
  // Undo can return exactly to the last saved version.
  if(current===pendingSave.context.current && JSON.stringify(doc)===JSON.stringify(pendingSave.before))setPending(null)
}
function updateEditActions() {
  const dirty=!!pendingSave
  for(const id of ['historyBack','editUndo','draftUndo'])$('#'+id).disabled=!past.length
  for(const id of ['historyNext','editRedo','draftRedo'])$('#'+id).disabled=!future.length
  for(const id of ['headerSave','confirmEdit','draftSave','headerDiscard','discardEdit','draftDiscard'])$('#'+id).disabled=!dirty
  for(const id of ['headerSave','confirmEdit','draftSave'])$('#'+id).textContent=t('保存')
  for(const id of ['headerDiscard','discardEdit','draftDiscard'])$('#'+id).textContent=t('放弃修改')
  $('#editUndo span').textContent=t('撤销')
  $('#editRedo span').textContent=t('重做')
  $('#draftBar').hidden=!(selected||bulk||dirty||past.length||future.length)
  for(const id of ['editStatus','draftStatus']) {
    const label=$('#'+id)
    const value=t(dirty?'未保存的修改':'已保存')
    if(label.textContent!==value)label.textContent=value
    label.classList.toggle('dirty',dirty)
  }
  document.body.classList.toggle('hasEditActions',!$('#draftBar').hidden)
  $('#headerDraftStatus').textContent=t(dirty?'未保存的修改':'已保存')
  $('#headerDraftStatus').hidden=!dirty
  $('#headerSave').dataset.dirty=String(dirty)
  $('#headerDiscard').hidden=$('#discardEdit').hidden=$('#draftDiscard').hidden=!dirty
}
function commitEdits() {
  if(drag)return false
  if(!pendingSave)return true
  // Last-line structural validation: even a new editing path cannot persist a
  // newly introduced wall/frame intersection. Existing untouched layouts remain intact.
  const before=new Map(pendingSave.before.items.map(i=>[i.id,i]))
  for(const i of doc.items){
    if(i.fixed||i.stored)continue
    const old=before.get(i.id),physical=o=>JSON.stringify([o?.x,o?.y,o?.z,o?.size,o?.angle,o?.room,o?.mount,o?.stored,o?.doorMount])
    if(physical(old)===physical(i))continue
    const issue=fits(doc,i)
    if(issue){scene.reject(i);say(issue+'：'+i.name,false,true);return false}
  }
  if(!save())return false
  setPending(null)
  updateEditActions()
  say(lessonSnapshot?'练习已完成，正式方案不变':'已保存修改')
  tutorial?.event('save',true)
  return true
}
function followHistoryRoom(){
  if(!getRoom(room))room=''
  const follow=room&&doc.items.find(o=>o.id===selected&&!o.stored)
  if(follow&&room!==follow.room){room=follow.room;filter='';scene.fit(room)}
}
function discard() {
  if(!pendingSave||drag)return
  const {before,context}=pendingSave
  setPending(null)
  const switched=current!==context.current
  doc=before
  current=context.current
  if(switched){
    room=context.room;selected=context.selected;selectedDoor=context.selectedDoor;bulk=context.bulk;filter=context.filter
    if(mode!==context.mode)setMode(context.mode)
  }
  followHistoryRoom()
  past.splice(0,past.length,...context.past)
  future.splice(0,future.length,...context.future)
  refresh()
  if(switched)scene.fit(room)
  say('已放弃未保存的修改')
}
// A separate prompt is needed only when leaving the current plan with an unsaved draft.
function leaveDraft(next) {
  if(!pendingSave){next();return}
  modal('有未保存的修改',hint('切换方案前，可以保存当前修改或放弃它们。'),
    div('row',button('取消',plans),button('放弃后继续',()=>{discard();next()}),
      button('保存后继续',()=>{if(commitEdits())next()},'primary')))
}
for(const id of ['confirmEdit','draftSave','headerSave'])$('#'+id).onclick=commitEdits
for(const id of ['headerDiscard','discardEdit','draftDiscard'])$('#'+id).onclick=discard
function record(before, context) {
  if (JSON.stringify(before) === JSON.stringify(doc)) { refresh(); return }
  past.push(before)
  if (past.length > 45) past.shift()
  future.length = 0
  markDraft(before,context)
  refresh()
  if(lessonSnapshot)tutorial?.event('edit',editFacts(before,doc))
}
function change(fn) {
  const before = clone(doc), context = checkpoint()
  fn()
  record(before, context)
}
function swap(list, other) {
  if(!list.length||drag)return
  const before=clone(doc),context=checkpoint()
  other.push(before)
  doc=list.pop()
  followHistoryRoom()
  if(!doc.items.some(i=>i.id===selected&&!i.stored))selected=''
  markDraft(before,context)
  refresh()
  if(lessonSnapshot&&list===past)tutorial?.event('undo',true)
}
for(const id of ['historyBack','editUndo','draftUndo'])$('#'+id).onclick=()=>swap(past,future)
for(const id of ['historyNext','editRedo','draftRedo'])$('#'+id).onclick=()=>swap(future,past)
function newPlan(d) {
  clearInteraction()
  const before = doc, context = checkpoint()
  current = uid()
  doc = upgradeGeometry(upgradeLights(clone(d)), base)
  bulk = null
  filter = ''
  selected = ''
  room = ''
  past.length = future.length = 0
  markDraft(before,context)
  refresh()
  scene.fit('')
}
function chooseRoom(id) {
  clearInteraction()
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
function setChecked(ids,clear=true) {
  if(clear)clearInteraction()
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
function clearInteraction(){interactionId=interactionDoor=''}
function scenePick(id,intent,panel){
  if(!id){clearInteraction();refresh();return}
  const item=doc.items.find(o=>o.id===id&&!o.stored)
  if(!item||(item.fixed&&!interaction(item)))return
  const door=cabinetPanel(item,panel)?.key||''
  if(intent==='interact'){
    interactionId=id;interactionDoor=door;refresh();return
  }
  clearInteraction()
  if(item.fixed){
    // Fixed fixtures have action controls, not furniture transforms.
    if(!selectionIds().size){selected=id;selectedDoor=door;refresh();if(compactLayout.matches)document.body.classList.add('detailsOpen')}
    else {interactionId=id;interactionDoor=door;refresh()}
    return
  }
  const ids=new Set([...selectionIds()].filter(k=>!doc.items.find(o=>o.id===k)?.fixed))
  setChecked(toggleEditSelection(ids,id))
  selectedDoor=selected===id?door:''
  refresh()
  if(lessonSnapshot&&selected===id)tutorial?.event('select',id)
}
function activateInteraction(id,panel){
  const i=doc.items.find(o=>o.id===id&&!o.stored)
  if(!i)return
  const key=cabinetPanel(i,panel)?.key||'',action=interaction(i,key)?.key
  if(!action)return
  const err=isRoomDoor(i)?doorBlocked(doc,i):action==='doorStates'?showerPanelBlocked(doc,i,key):''
  if(err){say(err,false,true);return}
  change(()=>{if(action==='doorStates')toggleCabinetDoor(i,key);else i[action]=!i[action]})
}
function pick(id,toggle=false,panel) {
  const i=doc.items.find(o=>o.id===id)
  if(!i||(i.fixed&&!interaction(i)))return
  selectedDoor=cabinetPanel(i,panel||(selected===id?selectedDoor:undefined))?.key||''
  const action=interaction(i,selectedDoor)?.key
  if(action&&!bulk&&toggle){
    selected=id
    const err=isRoomDoor(i)?doorBlocked(doc,i):action==='doorStates'?showerPanelBlocked(doc,i,selectedDoor):''
    if(err){refresh();say(err,false,true);return}
    change(()=>{
      if(action==='doorStates')toggleCabinetDoor(i,selectedDoor)
      else i[action]=!i[action]
    })
    return
  }
  if (bulk) {
    if (i.fixed && !i.curtain) return
    chooseItems([id], !bulk.has(id))
    return
  }
  clearInteraction()
  selected = id
  shell.closeRooms()
  refresh()
}
function refresh() {
  if (!scene) return
  if (bulk)
    setChecked(new Set([...bulk].filter((id) => doc.items.some((i) => i.id === id && !i.stored))),false)
  if (!doc.items.some((i) => i.id === selected && !i.stored)) selected = ''
  if (!doc.items.some(i=>i.id===interactionId&&!i.stored))clearInteraction()
  if (night !== !!doc.night) {
    night = !!doc.night
    scene.lighting(night)
    updateTimeButton(night)
  }
  if(!doc.named&&doc.name==='我的第一套方案')doc.name='我的温馨小家'
  $('#projectName').textContent = doc.named ? doc.name : t(doc.name)
  const help=$('#operationHint b'),multi=selectionIds().size>1
  help.textContent=t(multi?'已选中多件物品 · 拖动任意一件一起移动':mode==='inside'?(compactLayout.matches?'左手移动 · 右手环视 · 双击编辑':'WASD 移动 · 鼠标环视 · 右键蹲下/坐下'):'双击选择 · 拖动移动 · 单击互动')
  $('#operationHint').classList.toggle('groupSelected',multi)
  updateEditActions()
  renderPrecision()
  $('#crumb').textContent =
    t(room ? getRoom(room).name : '全屋') +
    '  ·  ' +
    t(
      mode === 'inside'
        ? 'WASD 移动 · 鼠标拖动环视'
        : matchMedia('(pointer:coarse)').matches
          ? '双击选择，再拖动移动'
          : '双击选择 · 拖动已选物体或空白处'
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
  selectedDoor=cabinetPanel(doc.items.find(i=>i.id===selected),selectedDoor)?.key||''
  scene.sync(doc, base.items)
  scene.highlight(selected,selectedDoor)
  scene.setInteraction(interactionId,interactionDoor)
  scene.highlightGroup(bulk || [])
  if (bulk) batchPanel()
  else inspect()
  const here = getRoom(room) || doc.rooms[0]
  hud.render({
    room: (room || mode === 'inside') ? here.name : '全屋',
    items: room || mode !== 'inside' ? all : all.filter(i => i.room === here.id),
    selected: doc.items.find(i => i.id === selected), selectedDoor,
    interactionItem:doc.items.find(i=>i.id===interactionId),interactionDoor,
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
function sheetTools(box) {
  const grip = button('',() => {},'sheetGrip')
  grip.setAttribute('aria-label',t('拖动调整属性面板高度'))
  const expanded = () => document.body.classList.contains('sheetTall')
  function setTall(value) {
    document.body.classList.toggle('sheetTall',value)
    more.textContent=t(value ? '半屏' : '展开全部')
    more.setAttribute('aria-expanded',String(value))
    box.style.removeProperty('--sheet-height')
  }
  const more = button(expanded() ? '半屏' : '展开全部',()=>setTall(!expanded()))
  more.setAttribute('aria-expanded',String(expanded()))
  const collapse = button('收起',()=>{
    document.body.classList.remove('detailsOpen','sheetTall')
    box.style.removeProperty('--sheet-height')
  })
  let start, height
  grip.onpointerdown=e=>{
    if (e.button!==0) return
    start=e.clientY; height=box.getBoundingClientRect().height
    grip.setPointerCapture(e.pointerId)
    e.preventDefault()
  }
  grip.onpointermove=e=>{
    if (start===undefined) return
    const h = box.parentElement.clientHeight
    box.style.setProperty('--sheet-height',clamp(height+start-e.clientY,100,h*.85)+'px')
  }
  grip.onpointerup=e=>{
    if (start===undefined) return
    const delta=start-e.clientY; start=undefined
    if (delta < -70 && !expanded()) collapse.click()
    else setTall(delta>25 ? true : delta < -25 ? false : !expanded())
  }
  grip.onpointercancel=()=>{start=undefined;box.style.removeProperty('--sheet-height')}
  grip.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setTall(!expanded())}}
  return div('sheetControls',grip,div('sheetButtons',more,collapse))
}
function fullPlan(){
  room='';filter='';clearInteraction()
  document.body.classList.remove('detailsOpen','sheetTall')
  setMode('plan')
  scene.fit('')
  say('拖到目标房间的空位')
}
function batchPanel() {
  const panel=$('#inspector'),box=$('#inspectorFields')
  panel.hidden=false
  box.replaceChildren()
  const group = members(doc, bulk),
    title = el('h2', selectionText(bulk.size))
  box.append(sheetTools($('#inspector')),div(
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
    hint('双击物体或勾选清单可增减选择；拖动任意已选物体即可整组移动。')
  )
  if (!group.length) return
  const dx = input('number', 0),
    dz = input('number', 0)
  box.append(
    visibilityButton(group),
    ...(!group.some(o=>o.fixed||o.curtain||o.mount==='wall')?[
      div('moveButtons',button('全屋拖动',fullPlan),button('移入收纳箱',()=>change(()=>{
        const roots=group.filter(i=>!group.some(o=>o.id===i.parent))
        for(const item of roots){previewCache.delete(item);pack(doc,item)}
        bulk=null;selected=''
      })))
    ]:[]),
    colorControls(group),
    div('positionFields', label('平移 X（cm）', dx), label('平移 Z（cm）', dz)),
    button('应用平移', () => {
      if (!Number.isFinite(dx.valueAsNumber + dz.valueAsNumber)) return say('请输入有效数值',false,true)
      const moved = shiftGroup(doc, bulk, dx.valueAsNumber / 100, dz.valueAsNumber / 100)
      if (typeof moved === 'string') {
        scene.reject(group.map(i=>({...i,x:i.x+dx.valueAsNumber/100,z:i.z+dz.valueAsNumber/100})))
        return say(moved,false,true)
      }
      scene.clearRejected()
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
  if (![o.x,o.y,o.z,o.angle,...o.size].every(Number.isFinite)) {
    inspect();say('请输入有效数值',false,true);return false
  }
  const changed = transform(doc, i.id, o)
  if (typeof changed === 'string') {
    inspect()
    scene.reject(o)
    say(changed,false,true)
    return false
  }
  scene.clearRejected()
  change(() => {
    for (const next of changed)
      Object.assign(
        doc.items.find((it) => it.id === next.id),
        next
      )
    if (!o.doorMount)delete i.doorMount
    if (!o.parent) {
      delete i.parent
      delete i.surfaceId
    }
  })
  return true
}
function store(i) {
  change(() => {
    previewCache.delete(i)
    pack(doc,i)
    selected = ''
  })
  say(t(i.name)+' · '+t('已放入「添加物品」的收纳箱'))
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
      delete copy.doorMount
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
    return original ? original.color : artSpecs[i.asset] ? artSpecs[i.asset].color : i.asset?.startsWith('kenney-') ? (i.catalogPalette?downloadedCatalog.find(e=>e.asset===i.asset)?.color:undefined) : (i.originalColor || TYPES[i.type][2])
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
  const panel=$('#inspector'),box=$('#inspectorFields'),
    i = doc.items.find((i) => i.id === selected && !i.stored)
  panel.hidden = !i
  box.replaceChildren()
  if (panel.hidden) return
  box.append(sheetTools($('#inspector')),div(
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
    const key = JSON.stringify([current, i.id, i.asset || i.type, i.color, i.size, i.profile, i.sideProfile, i.photoMasks, i.photoShape, i.topThickness, i.open, i.doorStates, i.on, i.powered])
    if (lastPreview.key !== key) lastPreview = { key, url: scene.preview(i.id) }
    if (lastPreview.url) {
      const image = el('img')
      image.className = 'inspectorThumb'
      image.alt = ''
      image.src = lastPreview.url
      box.append(image)
    }
  }
  const panels=cabinetPanels(i)
  if(panels.length){
    box.append(div('cabinetDoorControls',...panels.map(panel=>{
      const btn=button(cabinetAction(i,panel.key),()=>{
        selectedDoor=panel.key
        const err=showerPanelBlocked(doc,i,panel.key)
        if(err){refresh();say(err,false,true);return}
        change(()=>toggleCabinetDoor(i,panel.key))
      },doorOpen(i,panel.key)?'active':'')
      btn.dataset.panel=panel.key
      btn.setAttribute('aria-pressed',String(doorOpen(i,panel.key)))
      return btn
    })))
    if(i.fixed)return
  }
  if (interaction(i)?.key === 'open' && !i.curtain) {
    box.append(button(interaction(i).label, () => pick(i.id,true), 'primary'))
    if (i.fixed) return
  }
  if (interaction(i)?.key==='powered')box.append(button(interaction(i).label,()=>pick(i.id,true)))
  if (i.curtain) {
    box.append(colorControls([i]))
    box.append(
      button(i.open ? '合上窗帘' : '拉开窗帘', () => change(() => (i.open = !i.open)), 'primary')
    )
    return
  }
  if(i.fixed)return
  const goWide=button('全屋拖动',fullPlan)
  goWide.id='dragAcross'
  const move=button('移动到',()=>reposition(i),'primary')
  move.id='relocateItem'
  const packButton=button(i.doorPaper||i.doorMount?'取下并收纳':'移入收纳箱',()=>store(i))
  packButton.title=t('可以重新放入其他房间')
  box.append(div('moveButtons',move,packButton))
  if(i.mount!=='wall')box.append(goWide)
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
      say('尺寸应在 0.1 至 2000 厘米之间',false,true)
      inspect()
      return
    }
    const d = i.locked
      ? i.size.map((o) => (o * v) / i.size[k])
      : i.size.map((o, n) => (n === k ? v : o))
    const o = { ...i, size: d }
    if (i.mount === 'ceiling') o.y = getRoom(i.room).height - d[2]
    apply(i, o)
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
    apply(i, o)
  }
  box.append(label('整体缩放', scale))
  const angle = input('number', Math.round(i.angle))
  angle.value=degrees(i.angle)
  angle.onchange = () => {
    if (!Number.isFinite(angle.valueAsNumber)){ inspect();say('请输入有效数值',false,true);return }
    const result=locate(doc,i,{room:i.room,mount:i.mount,target:i.parent,face:i.surfaceId},angle.valueAsNumber,1,{rotate:true})
    if(!result){inspect();say('这里放不下，请转向或换一个放置面',false,true);return}
    const offset=Math.hypot(result[0].x-i.x,result[0].z-i.z)
    change(()=>placeChanges(doc,result))
    if(offset>.003)say(t('旋转时已避让')+' '+Math.round(offset*100)+' cm')
  }
  if (i.mount !== 'wall') box.append(hint('旋转角度 °'),rotationRow(angle,angle.onchange))
  else {
    const h = input('number', Math.round(i.y * 100))
    h.step='.1'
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
    if (!Number.isFinite(x + z)) { inspect(); return say('请输入有效数值',false,true) }
    const frame=wallDragFrame(doc,i)
    if(i.doorMount&&frame){
      // X/Z fields are stored in the reference pose: preserve the door plane.
      const ref=wallDragFrame({...doc,items:doc.items.map(o=>o.id===i.doorMount?{...o,open:true}:o)},i)
      const o=slideWall(doc,i,(x-i.x)*ref.tx+(z-i.z)*ref.tz,0)
      if(o)apply(i,o)
      return
    }
    const o=i.mount==='wall'?attach({...i},getRoom(i.room),x,z,'wall',null,i.y):{...i,x,z}
    apply(i,o)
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
      (t) => t.id !== i.id && t.room === i.room && !t.stored && (t.asset!=='living-piano'||i.parent===t.id) && surface(t)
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
  if(i.mount==='wall')box.append(hint('选中后沿安装面上下左右拖动，或输入底边离地高度。'))
  if(i.doorMount)box.append(button('取下并挂到墙面',()=>{
    const o=findSpace(doc,{...i,doorMount:undefined},i.room)
    if(o)apply(i,o)
    else say('所选位置没有足够空间',false,true)
  }),hint('门上挂件沿门板移动，开关门时随门一起移动。'))
  box.append(
    div('itemActions',button('复制',()=>duplicate(i)),button('收纳箱',storage)),
    div('deleteAction', Object.assign(button('删除物品', () => {if(lessonSnapshot)remove(i);else modal('删除物品',hint(t('将移除')+' '+t(i.name)+' · '+t('可撤销')),div('row',button('取消',close),button('确认删除',()=>{remove(i);close()},'danger')))}, 'danger'),{id:'deleteItemButton'}))
  )
}
const precisionKey='roomloom.precision.v1'
let precision={...DEFAULT_PRECISION}
try{precision=normalizePrecision(JSON.parse(localStorage.getItem(precisionKey)))}catch{}
function precisionText(){
  return precision.step?t('吸附')+' '+Math.round(precision.step*100)+' cm':t('自由移动')
}
function renderPrecision(){
  const control=$('#precisionControl'),i=doc?.items.find(o=>o.id===selected&&!o.stored)
  control.hidden=!(bulk?.size||i&&!i.fixed)
  if(control.hidden)control.open=false
  $('#precisionBadge').textContent=precisionText()
  $('#snapStep').value=String(precision.step)
  $('#snapAxis').value=precision.axis
  $('#snapHaptic').checked=precision.haptic
  $('#hapticStatus').textContent=t(!precision.haptic?'震动已关闭；保留视觉反馈':
    !(navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches)?'电脑仅显示视觉反馈':
    typeof navigator.vibrate!=='function'?'此浏览器不支持震动；仅视觉反馈':
    !precision.step?'自由移动不震动；直角吸附仍会轻震':
    '合法网格步进和直角吸附会轻震（设备支持时）')
}
function changePrecision(){
  precision=normalizePrecision({step:Number($('#snapStep').value),axis:$('#snapAxis').value,haptic:$('#snapHaptic').checked})
  try{localStorage.setItem(precisionKey,JSON.stringify(precision))}catch{}
  renderPrecision()
}
$('#snapStep').onchange=()=>{
  if(Number($('#snapStep').value)===0)$('#snapAxis').value='off'
  else if(precision.step===0&&$('#snapAxis').value==='off')$('#snapAxis').value='auto'
  changePrecision()
}
$('#snapAxis').onchange=changePrecision
$('#snapHaptic').onchange=changePrecision
$('#precisionControl').addEventListener('toggle',()=>{if($('#precisionControl').open)stopWalking()})
document.addEventListener('pointerdown',e=>{
  const p=$('#precisionControl')
  if(p.open&&!p.contains(e.target))p.open=false
},true)
function dragging(phase, id, x, z, targetId, faceId) {
  if (phase === 'begin') {
    scene.clearRejected()
    scene.clearPrecisionGuide()
    scene.rotationGuide(false,false)
    clearInteraction();scene.setInteraction('','')
    drag = { before: clone(doc), context: checkpoint(), id, changed: false, precision:{...precision}, axis:null,
      haptic:canRequestHaptic(navigator,matchMedia('(pointer:coarse)').matches,x)&&precision.haptic,
      steps:stepTracker(typeof navigator.vibrate==='function'?(n)=>navigator.vibrate(n):undefined),
      rotation:initialRotation(doc.items.find(o=>o.id===id)?.angle||0),group:bulk?new Set(bulk):null }
    return
  }
  if (!drag) return
  if (phase === 'cancel') {
    scene.clearRejected()
    scene.clearPrecisionGuide()
    scene.rotationGuide(false,false)
    doc = drag.before
    drag = null
    refresh()
    return
  }
  if (phase === 'end') {
    scene.clearRejected()
    scene.clearPrecisionGuide()
    scene.rotationGuide(false,false)
    const d = drag
    drag = null
    if (d.changed) record(d.before, d.context)
    return
  }
  const src = drag.before.items.find((o) => o.id === id),
    target = doc.items.find((i) => i.id === targetId),
    m = target && mounts(src.type).includes('top') ? 'top' : (src.mount==='wall'&&mounts(src.type).includes('wall')?'wall':mounts(src.type)[0])
  let o,assist,snap
  if(phase==='move'||phase==='wall'||phase==='group'){
    const dx=phase==='wall'?x:x-src.x,dz=phase==='wall'?z:z-src.z
    // When transferring to a different support, permit diagonal alignment to it.
    const crossing=!room&&roomAt(doc,x,z)?.id!==src.room
    const config=(phase==='move'||phase==='group')&&(crossing||(target?.id||null)!==(src.parent||null))&&drag.precision.axis==='auto'?{...drag.precision,axis:'off'}:drag.precision
    assist=precisionMotion(dx,dz,config,drag.axis)
    drag.axis=assist.axis
    x=phase==='wall'?assist.dx:src.x+assist.dx
    z=phase==='wall'?assist.dz:src.z+assist.dz
  }
  if(phase==='group'&&drag.group){
    const dx=x-src.x,dz=z-src.z,moved=shiftGroup(drag.before,drag.group,dx,dz,!room&&roomAt(drag.before,x,z))
    const accepted=doc.items.find(i=>i.id===id)
    const reportGroup=(item,blocked)=>{const reading=measureDrag(drag.before,src,item,false,assist.step);const f=blocked?{changed:false}:drag.steps.accept(reading,performance.now(),drag.haptic);scene.precisionGuide(src,item,assist,false);scene.precisionReadout(reading,assist,false,blocked,f.changed)}
    if(!Array.isArray(moved)){scene.reject(members(drag.before,drag.group).map(i=>({...i,x:i.x+dx,z:i.z+dz})));reportGroup(accepted,true);say(moved,false,true);return}
    scene.clearRejected();doc={...clone(drag.before),items:moved};drag.changed=true;scene.sync(doc,base.items);scene.highlightGroup(drag.group);reportGroup(doc.items.find(i=>i.id===id),false);return
  }
  if (phase === 'rotate') {snap=rotationDetent(src.angle+x,drag.rotation);o={...src,angle:snap.angle}}
  else if (phase === 'scale') {
    o = { ...src, size: src.size.map((v) => v * x) }
    if (o.mount === 'ceiling') o.y = getRoom(o.room).height - o.size[2]
  } else if(phase==='wall') o=slideWall(drag.before,src,x,z)
  else if (phase !== 'face') {
    const dest=target?.room||(!room&&roomAt(drag.before,x,z)?.id)||src.room
    o=attach({...src,room:dest},getRoom(dest),x,z,m,target,src.y,faceId)
  }
  if(phase==='wall'&&!o)return
  const report=(accepted,blocked)=>{
    if(!assist||!accepted)return
    const reading=measureDrag(drag.before,src,accepted,phase==='wall',assist.step)
    // An invalid candidate must never advance the cell tracker or haptic.
    const feedback=blocked?{changed:false}:drag.steps.accept(reading,performance.now(),drag.haptic)
    scene.precisionGuide(src,accepted,assist,phase==='wall')
    scene.precisionReadout(reading,assist,phase==='wall',blocked,feedback.changed)
  }
  const result = phase === 'face' ? stretchFace(drag.before, id, z, targetId, x) : transform(drag.before, id, o)
  if (!result) return
  if (!Array.isArray(result)) {
    scene.reject(o)
    if(snap)scene.rotationGuide(false,false)
    report(doc.items.find(i=>i.id===id),true)
    say(result,false,true)
    return
  }
  if (phase==='face' && Math.abs(result[0].size[z]-src.size[z]-x)>.002) {
    const normal=faceNormal(src,z,targetId),proposal={...src,size:[...src.size]}
    proposal.size[z]+=x
    proposal.x+=normal[0]*x/2;proposal.z+=normal[2]*x/2
    if(z===2&&targetId<0)proposal.y-=x
    scene.reject(proposal);say('已达到摆放边界',false,true)
  } else scene.clearRejected()
  doc = clone(drag.before)
  for (const next of result) {
    const obj = doc.items.find((i) => i.id === next.id)
    Object.assign(obj, next)
    if(!next.doorMount)delete obj.doorMount
    if (!next.parent) {
      delete obj.parent
      delete obj.surfaceId
    }
  }
  drag.changed = true
  scene.sync(doc, base.items)
  scene.highlight(id)
  if(snap){drag.rotation=snap;scene.rotationGuide(snap.lock!==null,snap.entered);rotationPulse(typeof navigator.vibrate==='function'?n=>navigator.vibrate(n):undefined,snap.entered,drag.haptic)}
  report(doc.items.find(i=>i.id===id),false)
  if (target && m === 'top')
    say(t('放到') + t(target.name) + ' · ' + tLabel(target, surfacePlane(target, faceId)))
}
function add(type, roomId, props = {}, placement=null) {
  const i = createItem(type, roomId, props)
  let pos = placement?findPlacement(doc,i,placement):findSpace(doc,i,roomId)
  if(!pos&&placement&&!placement.point&&placement.mount==='floor')pos=locate(doc,i,placement)?.[0]
  if(!placement&&!pos&&mounts(type).includes('top'))
    for(const target of doc.items.filter(o=>o.room===roomId&&!o.stored&&!o.hidden&&o.asset!=='living-piano'&&surface(o))){
      pos=findSpace(doc,i,roomId,target);if(pos)break
    }
  if (!pos) {say('所选放置面空间不足，或不适合这种物品。请换一个位置。',true,true);return false}
  change(()=>{doc.items.push(pos);bulk=null;selected=i.id;room=roomId})
  close()
  scene.revealItem(i.id)
  refresh()
  say('已加入'+getRoom(roomId).name)
  return true
}
function rotationRow(angle,run) {
  angle.step='any'
  angle.setAttribute('aria-label',t('旋转角度 °'))
  const turn=delta=>{angle.value=degrees((angle.valueAsNumber||0)+delta);run?.()}
  return div('turnRow',button('↶ 90°',()=>turn(-90)),angle,button('90° ↷',()=>turn(90)))
}
function reposition(item,preferred,back){
  const r=select(doc.rooms.map(o=>[o.id,o.name]),preferred?.room||room||item.room)
  r.id='moveRoom'
  const surface=select([],''),angle=input('number',degrees(item.angle)),ratio=input('number',100)
  ratio.min=1;ratio.max=500;ratio.step='any'
  const rotation=div('moveAngle',hint('旋转角度 °'),rotationRow(angle))
  const refreshTargets=()=>{
    const choices=destinations(doc,item,r.value)
    surface.replaceChildren(...choices.map(([id,name])=>Object.assign(el('option',name),{value:id})))
    const preferredKey=preferred?.room===r.value?placementKey(preferred):item.mount
    if(choices.some(([key])=>key===preferredKey))surface.value=preferredKey
    rotation.hidden=surface.value==='wall'
  }
  r.onchange=()=>{preferred=null;refreshTargets()}
  surface.onchange=()=>{preferred=null;rotation.hidden=surface.value==='wall'}
  refreshTargets()
  const familyList=family(doc,item.id).filter(o=>o!==item)
  const status=hint('')
  status.setAttribute('role','status')
  function put(original){
    const point=preferred&&placementKey(preferred)===surface.value?preferred.point:null
    const dest=original?{room:item.room,mount:'original'}:placementFor(doc,r.value,surface.value,point)
    const factor=original?1:ratio.valueAsNumber/100
    const turn=original||dest.mount==='wall'?item.angle:angle.valueAsNumber
    if(!Number.isFinite(turn)||!(factor>0&&factor<=5)){status.textContent=t('请输入有效数值');return}
    const changes=locate(doc,item,dest,turn,factor)
    if(!changes){
      status.textContent=t(original?'原位已被占用，请重新选择位置':'这里放不下，请转向或换一个放置面')
      return
    }
    change(()=>{
      placeChanges(doc,changes)
      clearInteraction();bulk=null;selected=item.id;room=dest.room;filter=''
    })
    close()
    scene.revealItem(item.id)
    refresh()
    say(t(item.name)+' · '+t(getRoom(room).name)+' · '+degrees(changes[0].angle)+'°')
  }
  const fields=div('relocate',
    hint(t(getRoom(item.room).name)+' · '+item.size.map(n=>Math.round(n*100)).join(' × ')+' cm'),
    div('positionFields',label('目标房间',r),label('放置面',surface)),rotation)
  if(item.stored)fields.append(label('加入时缩放百分比',ratio))
  if(familyList.length)fields.append(hint(t('一起移动')+' · '+familyList.map(o=>t(o.name)).join('、')))
  fields.append(status)
  if(item.stored)fields.append(button('放回原位',()=>put(true)))
  fields.append(div('moveButtons',button(back?'返回':'取消',back||close),
    Object.assign(button('确认摆放',()=>put(false),'primary'),{id:'placeExisting'})))
  modal(item.name,fields)
}
// Only draw thumbnails as the corresponding cards enter the viewport.
const previewCache=new WeakMap()
const visibleCards=new IntersectionObserver(events=>{
  for(const {target,isIntersecting} of events){
    if(!isIntersecting)continue
    visibleCards.unobserve(target)
    requestAnimationFrame(()=>{
      if(!target.isConnected||!D.open)return
      const item=doc.items.find(o=>o.id===target.dataset.id&&o.stored)
      if(!item)return
      const url=previewCache.get(item)||scene.preview(item.id)
      if(url){previewCache.set(item,url);target.src=url}
    })
  }
})
function inventoryCard(i,preferred,back){
  const card=button('',()=>reposition(i,preferred,back),'inventoryCard')
  const icon=el('img')
  icon.alt='';icon.dataset.id=i.id
  visibleCards.observe(icon)
  const group=family(doc,i.id)
  const note=[getRoom(i.room).name,...group.filter(o=>o.id!==i.id).map(o=>o.name)].map(t).join(' · ')
  card.append(icon,div('',el('b',i.name),el('small',t('已收纳')+' · '+note)),el('span','›'))
  return card
}
function storage() {
  const d=div('storedList')
  const objects=packed(doc)
  if(!objects.length)d.append(hint('收起来的家具会出现在这里。选择目标房间就能重新摆放。'))
  const search=input('search','')
  search.placeholder=t('搜索家具')
  const results=div('storedList')
  function populate(){
    results.querySelectorAll('img').forEach(img=>visibleCards.unobserve(img))
    results.replaceChildren()
    for(const i of objects.filter(o=>matchesStored(o,search.value))){
      const del=button('删除物品',()=>modal('删除物品',hint(family(doc,i.id).map(o=>t(o.name)).join('、')),
        div('moveButtons',button('取消',storage),button('确认删除',()=>{remove(i);storage()},'danger'))),'danger')
      results.append(div('storedRow',inventoryCard(i,null,storage),del))
    }
    if(!results.childElementCount)results.append(hint('没有匹配的物品'))
  }
  if(objects.length){search.oninput=populate;populate();d.append(search,results)}
  d.append(button('添加物品',()=>library()))
  modal('收纳箱',d)
}
function matchesStored(i,term) {
  const key=term.trim().toLowerCase()
  return !key||family(doc,i.id).some(o=>(t(o.name)+' '+o.name+' '+(o.asset||'')).toLowerCase().includes(key))
}

let placementPicking=false
function library(picked=null) {
  if(!picked?.mount)picked=null
  const r=select(doc.rooms.map(r=>[r.id,r.name]),picked?.room||room||doc.rooms[0].id)
  const place=select([], '')
  place.id='catalogSurface'
  let point=picked?.point||null
  function updateSurfaces(){
    const key=picked&&picked.room===r.value?placementKey(picked):'floor'
    place.replaceChildren(...placementOptions(doc,r.value).map(([v,name])=>{const o=el('option',name);o.value=v;return o}))
    place.value=key
    if(!place.value)place.value='floor'
  }
  updateSurfaces()
  const grid=div('catalog richCatalog')
  const stored=packed(doc),matches=div('storedList')
  const tab=button('',storage,'storageTab')
  tab.append(el('b',t('收纳箱')+' · '+stored.length),el('span',t('全部房间')+' ›'))
  const catalog=catalogEntries(base.items,scene.catalogAvailable?.()===true)
  const choose=select([['','全部分类'],...categories.map(c=>[c,c])],'')
  const style=select([['','全部样式'],['基本款','基本款'],['家中款式','家中款式'],['Kenney','Kenney · 低多边形'],['艺术挂画','艺术挂画'],['艺术摆件','艺术摆件']],'')
  const search=input('search','');search.placeholder=t('搜索家具')
  const locationHint=hint(picked?'已选中场景放置面':'选择地面、墙面、天花板或已有家具的台面，再选择物品。')
  function selectedPlacement(){return placementFor(doc,r.value,place.value,point)}
  function populate(){
    grid.replaceChildren()
    matches.querySelectorAll('img').forEach(img=>visibleCards.unobserve(img))
    matches.replaceChildren()
    for(const i of stored.filter(o=>matchesStored(o,search.value)&&(!choose.value||category(o)===choose.value))){
      matches.append(inventoryCard(i,selectedPlacement(),()=>library(selectedPlacement())))
    }
    for(const entry of catalog){
      if(choose.value&&category(entry)!==choose.value||style.value&&entry.style!==style.value)continue
      if(search.value&&!((t(entry.name)+' '+entry.name+' '+(entry.asset||'')).toLowerCase().includes(search.value.toLowerCase())))continue
      const {type,name,color,asset,size,faces,foot}=entry
      const allowed=mounts(type).includes(selectedPlacement().mount)
      const b=button('',()=>{
        const props={name,size:[...size],...(asset?{asset,faces,foot,color,...(asset.startsWith('kenney-')?{catalogPalette:true}:{})}:{color,catalogPalette:true})}
        const target=selectedPlacement()
        if(!allowed){say('这种物品不支持这个安装面',false,true);return}
        const a=input('number',0)
        const create=()=>{
          if(!Number.isFinite(a.valueAsNumber)){say('请输入有效数值',false,true);return}
          add(type,r.value,{...props,angle:degrees(a.valueAsNumber)},target)
        }
        const confirm=button('确认加入',create,'primary');confirm.id='confirmTutorialAdd'
        const cancel=button('取消',()=>library(target));cancel.id='cancelTutorialAdd'
        const summary=hint(t(name)+' · '+place.selectedOptions[0].textContent+' · '+t(getRoom(r.value).name))
        const pic=scene.catalogThumbnail?.(asset,type,color)
        modal('确认添加物品',...(pic?[pic]:[]),summary,...(target.mount==='wall'?[]:[hint('旋转角度 °'),rotationRow(a)]),div('row',cancel,confirm))
      })
      const thumb=scene.catalogThumbnail?.(asset,type,color)
      if(thumb)b.append(thumb)
      else{const sw=el('i');sw.className='swatch';sw.style.background=color||TYPES[type][2];b.append(sw)}
      const caption=el('b',name);b.append(caption,el('small',entry.style))
      b.dataset.catalogType=type
      b.classList.toggle('incompatible',!allowed)
      if(allowed)grid.append(b)
    }
    if(!grid.children.length&&!matches.children.length)grid.append(hint('当前放置面没有匹配的物品。请切换分类或放置面。'))
  }
  r.onchange=()=>{picked=null;point=null;updateSurfaces();populate()}
  place.onchange=()=>{point=null;locationHint.textContent=t('已选择放置面');populate()}
  choose.onchange=search.oninput=populate
  style.onchange=()=>{
    if(['艺术挂画','艺术摆件'].includes(style.value))choose.value='装饰与织物'
    if(style.value==='艺术挂画'&&place.value!=='wall'){
      place.value='wall';point=null;locationHint.textContent=t('艺术挂画需要墙面。可选择具体墙面再添加。')
    }else if(style.value==='艺术摆件'&&!['floor','top'].some(m=>place.value.startsWith(m))){
      place.value='floor';point=null;locationHint.textContent=t('艺术摆件可放在地面或家具台面。')
    }
    populate()
  }
  const pickButton=button('在场景中选择放置面',()=>{
    close();placementPicking=true
    $('#placementCancel').hidden=false
    say('点击地面、墙面、天花板或家具台面（Esc 取消）',true)
    scene.pickPlacement(p=>{
      placementPicking=false;$('#placementCancel').hidden=true
      if(!p){say('已取消选择放置面');library();return}
      say('已选择放置面');library(p)
    })
  })
  pickButton.id='pickPlacement'
  const photoButton=button('拍照 / 上传照片',()=>photo(r.value,selectedPlacement()),'primary')
  populate()
  modal('添加物品',tab,div('positionFields',label('加入房间',r),label('放置面',place)),div('row',pickButton),locationHint,
    div('row photoEntry',photoButton),div('positionFields',label('物品分类',choose),label('样式',style)),search,matches,grid)
}
function photo(roomId,placement=null) {
  const addPhoto=(type,r,props)=>add(type,r,props,placement&&placement.room===r?placement:null)
  photoDialog({ roomId, rooms: doc.rooms, add: addPhoto, preview: scene.photoPreview, dialog: D, placement,
    ui: { el, div, select, input, label, hint, button, modal } })
}
$('#placementCancel').onclick=()=>scene.cancelPlacement()
$('#operationHint').onclick=()=>modal('操作指南',
  hint('双击家具进行选择；连续双击不同家具可多选，再拖动任意已选物品一起移动。'),
  hint('单击门、柜门或灯罩附近可互动。室内使用 WASD 或方向键移动，拖动空白区域环视，右键蹲下/坐下。'),
  hint('添加物品时先选择放置面，再挑选现成款式，或拍摄正面、右侧、背面和顶面生成近似外形。'),
  button('重新播放新手教学',()=>{close();startLesson()},'primary'))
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
function setMode(m, detail = '') {
  if(placementPicking){scene.cancelPlacement();return}
  stopWalking()
  shell.closeRooms()
  document.body.classList.toggle('walking', m === 'inside')
  mode = m
  scene.setMode(m,detail)
  $('#mouseLook').hidden = m !== 'inside' || !('requestPointerLock' in HTMLCanvasElement.prototype)
  $('#layers').open = false
  $('#layers').hidden = m !== 'orbit'
  $('#allLights').hidden = $('#walk').hidden = m !== 'inside'
  $('#planRotate').hidden = m !== 'plan'
  $('#roomOverview').hidden = m !== 'inside'
  $('#roomOverview span').textContent=t('房间全貌')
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
  tutorial?.event('mode',m)
}
$('#modes').onclick = (e) => {
  if (e.target.dataset.mode) setMode(e.target.dataset.mode)
}
$('#time').onclick = () => change(() => setTimeOfDay(doc, !night))
const stopWalking = bindWalkControls(
  $('#walk'),
  () => !booting && scene && mode === 'inside' && !D.open && !$('#browser').classList.contains('open') &&
    !hud.busy() && !$('#precisionControl').open && !document.activeElement?.matches('input, textarea, select, [contenteditable="true"]'),
  (side, forward, turn) => {scene.walk(side, forward, turn);if(lessonSnapshot){tutorial?.event('walk',Math.hypot(side,forward));tutorial?.event('look',Math.abs(turn))}},
  action => {scene.stance(action);if(lessonSnapshot)tutorial?.event('stance',action)}
)
// Keep a guaranteed walking target outside the property sheet, including a
// custom panel dock or a resized portrait sheet. Selection itself never stops walking.
const positionWalkTarget=()=>{
  const hint=$('#moveHint'),panel=$('#inspector'),stage=$('#stage')
  hint.classList.remove('walkTargetOffset')
  if(!compactLayout.matches||!document.body.classList.contains('detailsOpen')||panel.hidden||!panel.getClientRects().length)return
  const p=panel.getBoundingClientRect(),b=stage.getBoundingClientRect(),w=hint.offsetWidth||120,h=hint.offsetHeight||36
  let x=18,y=Math.max(62,b.height-h-38)
  if(p.left<=b.left+x+w&&p.right>b.left+x&&p.top<b.top+y+h&&p.bottom>b.top+y){
    if(p.width<b.width*.63&&p.left<b.left+b.width*.45)x=Math.min(b.width-w-12,p.right-b.left+12)
    else if(p.top-b.top>h+62)y=Math.max(62,p.top-b.top-h-12)
    else if(b.bottom-p.bottom>h+12)y=p.bottom-b.top+12
    else y=62
  }
  hint.style.setProperty('--walk-target-x',x+'px')
  hint.style.setProperty('--walk-target-y',y+'px')
  hint.classList.add('walkTargetOffset')
}
new ResizeObserver(positionWalkTarget).observe($('#stage'))
new ResizeObserver(positionWalkTarget).observe($('#inspector'))
new MutationObserver(positionWalkTarget).observe(document.body,{attributes:true,attributeFilter:['class','data-ui-profile']})
new MutationObserver(positionWalkTarget).observe($('#inspector'),{attributes:true,attributeFilter:['hidden','data-ui-position']})
const hud = walkHud({
  update: refresh, stop: stopWalking, add: library,
  preview: id => scene?.preview(id), selectedText: selectionText,
  rooms: () => shell.toggleRooms(), list: () => shell.showList(),
  closeRooms: () => shell.closeRooms(),
  select(id) { bulk = null; pick(id) },
  clear() { selected = ''; bulk = null; clearInteraction(); refresh() },
  editInteraction(){if(interactionId){const id=interactionId,panel=interactionDoor;scenePick(id,'edit',panel)}},
  quickAction(id) {
    const i=doc.items.find(o=>o.id===id)
    if (!i) return
    if (interaction(i)) activateInteraction(id,id===interactionId?interactionDoor:selectedDoor)
    else change(()=>{const hidden=!i.hidden;for(const o of family(doc,id)) o.hidden=hidden})
  },
  menu: () => [
    ['房间全貌', showRoomOverview],
    ['灯光', lights], ['收纳箱', storage],
    ['归位', () => scene.fit(room)], ['设置', plans],
    ['撤销', () => swap(past, future)], ['重做', () => swap(future, past)],
    [language() === 'zh' ? 'English' : '中文', () => $('#language').click()],
  ],
})
const shell = editorShell({ stop: stopWalking, update: refresh, lights })
const layoutSettings=uiLayout(compactLayout,{open:modal,close,stop:stopWalking})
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
function showRoomOverview() {
  if (!room) chooseRoom(doc.rooms[0].id)
  setMode('orbit')
}
$('#roomOverview').onclick = showRoomOverview
$('#planRotate').onclick = () => scene.rotatePlan()
$('#tape').onclick = () => {
  measuring = !measuring
  scene.measure(measuring)
  $('#tape').classList.toggle('active', measuring)
  $('#railMeasure').setAttribute('aria-pressed', String(measuring))
  if (measuring) say('在平面上依次点两个位置，测量水平距离')
}
window.addEventListener('keydown', (e) => {
  if(booting){if(e.key==='Escape')skipOpening();return}
  if(D.open)return
  const key=e.key.toLowerCase()
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&key==='s'){
    e.preventDefault()
    document.activeElement?.blur()
    commitEdits()
    return
  }
  if(['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName))return
  if ((e.ctrlKey || e.metaKey) && !e.altKey && (key === 'z' || key === 'y')) {
    e.preventDefault()
    if (key === 'y' || e.shiftKey) swap(future, past)
    else swap(past, future)
    return
  }
  if (e.key === 'Escape') {
    if(placementPicking){scene.cancelPlacement();return}
    if(scene?.exitStretch())return
    bulk = null
    stopWalking()
    shell.closeRooms()
    selected = ''
    clearInteraction()
    refresh()
  }
})

$('#newHome').onclick = library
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
  $('#roomOverview span').textContent=t('房间全貌')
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
  a.download = (doc.name || BRAND_EN).replace(/[<>:"/\\|?*]/g, '-') + '.cozy-room.json'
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
      if (b.format !== 'roomloom' || b.version !== 1 || !validDoc(b.plan)) throw Error('无法识别这个窩居备份')
      leaveDraft(()=>{newPlan(b.plan);close();say('已导入为独立方案')})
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
              if(k===prefix+current){close();return}
              leaveDraft(()=>{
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
        close()
      }),
      button('跨设备链接', share)
    ),
    button('从原始示例新建', () => {
      leaveDraft(()=>{
        newPlan({ ...base, name: '原始布局 · 副本' })
        close()
        setMode('orbit')
      })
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
    button('界面布局', layoutSettings.show),
    button('重新播放新手教学',()=>{close();startLesson()}),
    button('导入备份', () => f.click()),
    button('导出备份', download)
  )
  actions.prepend(
    button('灯光',()=>{close();lights()}),
    button('房间全貌',()=>{close();showRoomOverview()}),
    button(language()==='zh'?'English':'中文',()=>{close();$('#language').click();plans()}),
    button('收纳箱',()=>{close();storage()}),
    button('归位',()=>{close();scene.fit(room)}),
    button('全屏',()=>{close();$('#fullscreen').click()}))
  const historyUndo=button('撤销',()=>{close();swap(past,future)})
  const historyRedo=button('重做',()=>{close();swap(future,past)})
  historyUndo.disabled=!past.length;historyRedo.disabled=!future.length
  actions.append(historyUndo,historyRedo)
  const intro=input('checkbox')
  intro.id='openingPreference';intro.checked=introPreference()
  intro.onchange=()=>{try{localStorage.setItem(INTRO_KEY,intro.checked?'1':'0')}catch{}}
  const introSetting=div('introSetting',label('每次进入播放开场动画',intro),hint('从全屋鸟瞰进入室内。关闭后直接进入室内体验。'))
  modal('设置', actions, introSetting, f, more, hint(productName(language()) + ' · ' + displayRelease(releaseVersion)))
}
$('#plans').onclick = plans
function visibleGuideTarget(selector){
 for(const part of selector.split(','))for(const node of document.querySelectorAll(part)){
  const b=node.getBoundingClientRect(),style=getComputedStyle(node)
  if(b.width>0&&b.height>0&&b.right>0&&b.bottom>0&&b.left<innerWidth&&b.top<innerHeight&&style.visibility==='visible'&&style.display!=='none'&&!node.closest('[hidden]'))return b
 }
 return null
}
let guideCache={id:'',time:0,point:null}
function guidePoint(id){
 const now=performance.now()
 if(guideCache.id!==id||now-guideCache.time>220){guideCache={id,time:now,point:scene?.guideScreen(id)}}
 const point=guideCache.point,b=$('#stage').getBoundingClientRect()
 if(!point||point[0]<b.left+8||point[0]>b.right-8||point[1]<b.top+8||point[1]>b.bottom-8)return null
 const [x,y]=point;return {left:x-24,right:x+24,top:y-24,bottom:y+24}
}
function guideTarget(step){
 const mobile=compactLayout.matches
 if(step==='walk')return visibleGuideTarget('#moveHint')
 if(step==='look'){
  const b=$('#stage').getBoundingClientRect(),x=b.left+b.width*.73,y=b.top+b.height*.48
  return {left:x-30,right:x+30,top:y-28,bottom:y+28}
 }
 if(step==='interact')return visibleGuideTarget('#quickAction,.sceneAction')||guidePoint('living-monitor')||guidePoint('living-lamp')
 if(step==='orbit')return visibleGuideTarget(mobile?'#roomOverview':'#modes [data-mode=orbit]')
 if(step==='select'||step==='move')return guidePoint(PRACTICE_ID)
 if(step==='shape')return visibleGuideTarget('.sceneHandles [data-action=rotate],.sceneHandles [data-action=scale]')||guidePoint(PRACTICE_ID)
 if(step==='add'){
  if(D.open)return visibleGuideTarget('#dialog [data-catalog-type=plant]')||visibleGuideTarget('#dialog .catalog button')
  return visibleGuideTarget(mobile?'#trayAdd,#mobileAdd,#itemsHandle':'#library')
 }
 if(step==='undo')return visibleGuideTarget(mobile?'#draftUndo,#editUndo':'#historyBack')
 if(step==='save')return visibleGuideTarget(mobile?'#draftSave,#confirmEdit':'#headerSave')
 return null
}
function startLesson(){
 if(lessonSnapshot||!scene)return
 if(drag)dragging('cancel')
 const ctx=checkpoint(),wasPending=pendingSave,original=doc,training=clone(base)
 const practice=createItem('seat','living',{name:'练习小椅子',size:[.35,.35,.45],color:'#b69a75'})
 practice.id=PRACTICE_ID
 const place=findSpace(training,practice,'living')
 if(!place){say('无法创建练习空间');return}
 training.items.push(place)
 setPending(null)
 lessonSnapshot={doc:original,context:ctx,pending:wasPending}
 doc=training;current='tutorial-practice'
 selected=selectedDoor='';bulk=null;filter='';clearInteraction();past.length=future.length=0
 chooseRoom('living');setMode('inside')
 tutorial.start()
}
function finishLesson(skipped){
 if(!lessonSnapshot)return
 stopWalking()
 if(drag)dragging('cancel')
 if(D.open)close()
 const snapshot=lessonSnapshot,ctx=snapshot.context
 lessonSnapshot=null
 doc=snapshot.doc;current=ctx.current;room=ctx.room;selected=ctx.selected;selectedDoor=ctx.selectedDoor;filter=ctx.filter;bulk=ctx.bulk
 past.splice(0,past.length,...ctx.past);future.splice(0,future.length,...ctx.future)
 clearInteraction();pendingSave=null;setPending(snapshot.pending)
 document.body.classList.remove('detailsOpen','sheetTall')
 setMode(ctx.mode);scene.fit(room)
 if(!skipped)say('欢迎开始布置自己的家！')
}
tutorial=createTutorial({
 mobile:()=>compactLayout.matches,language,target:guideTarget,
 onStep(step){
  guideCache={id:'',time:0,point:null}
  if(step==='interact'){chooseRoom('living');setMode('inside')}
  if(step==='select'){chooseRoom('living');setMode('orbit')}
 },
 onFinish:finishLesson
})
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
  loadingPhase('正在布置家具与材质…')
  scene = await view(
    $('#stage'),
    scenePick,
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
      clearInteraction()
      filter = ''
      refresh()
    },
    () => !!bulk,
    activateInteraction,
    stopWalking,
    id=>selectionIds().has(id),
    angle=>{if(lessonSnapshot)tutorial?.event('look',angle)}
  )
  save()
  refresh()
  const entry = new URLSearchParams(location.search)
  const entryRoom = getRoom(entry.get('room'))
  const requestedMode=entryMode(entry.get('view'))
  const detail=entry.get('detail')
  const animate=shouldPlayIntro(entry.get('view'),entry.get('intro'),introPreference(),matchMedia('(prefers-reduced-motion: reduce)').matches)
  if(!animate)$('#bootSkip').hidden=true
  if(requestedMode==='inside'){
    loadingPhase('正在准备室内光影…')
    await scene.prepareInterior()
    const destination=entryRoom||getRoom('living')||doc.rooms[0]
    if(animate&&!opening.signal.aborted){
      let lastCaption=''
      await scene.playIntro(destination.id,detail,{
        signal:opening.signal,
        onReady(){
          $('#loading').classList.add('loadingReveal')
          $('#introHud').hidden=false
          document.body.classList.add('intro-playing')
        },
        onProgress(progress,inside){
          $('#introHud').style.setProperty('--intro-progress',progress)
          const caption=inside?'欢迎回家':progress>.58?'正在进入室内':'全屋鸟瞰'
          if(lastCaption!==caption){lastCaption=caption;$('#introCaption').textContent=t(caption)}
        }
      })
    }
    chooseRoom(destination.id)
    setMode('inside',detail)
  } else {
    if(entryRoom)chooseRoom(entryRoom.id)
    else scene.fit('')
    if(requestedMode==='plan')setMode('plan')
  }
  $('#loading').hidden = true
  $('#introHud').hidden=true
  document.body.classList.remove('booting','intro-playing')
  booting=false
  localizeChrome()
  updateTimeButton(night)
  let tutorialState=''
  try{tutorialState=localStorage.getItem(TUTORIAL_KEY)||''}catch{}
  if(shouldStartTutorial({force:entry.get('tutorial')==='1',complete:tutorialState,hasPlan:validDoc(saved),explicit:!!(entry.get('view')||entry.get('room')),shared:!!shared})){
    if(entry.has('tutorial')){entry.delete('tutorial');history.replaceState(null,'',location.pathname+(entry.size?'?'+entry.toString():'')+location.hash)}
    startLesson()
  }
  if ('serviceWorker' in navigator && window.isSecureContext && !window.ROOMLOOM) {
    const worker = new URL('sw.js', document.baseURI)
    navigator.serviceWorker
      .register(worker, { updateViaCache: 'none' })
      .then((registration) => registration.active && registration.update())
      .catch(() => {})
  }
}
start().catch((e) => {
  $('#loading').classList.remove('loadingReveal')
  $('#introHud').hidden=true
  $('#bootSkip').hidden=true
  $('#bootRetry').hidden=false
  $('#loading').classList.add('bootFailed')
  loadingPhase('模型未能打开。请使用支持 WebGL 2 的 Safari、Edge 或 Chrome，刷新重试。')
  console.error(e)
})
