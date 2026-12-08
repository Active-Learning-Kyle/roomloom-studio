import { compactLayout } from './editor-shell.js'
import { t } from './i18n.js'
import { interaction } from './interactions.js'
import { fullscreenControl } from './fullscreen.js'

export function walkHud(actions) {
  const byId = id => document.getElementById(id)
  const hud = byId('walkHud'), nav = byId('walkNav'), handle = byId('itemsHandle')
  const tray = byId('itemTray'), grip = byId('trayGrip'), cards = byId('trayCards')
  const options = byId('walkOptions'), menu = byId('walkMenu'), bar = byId('selectionBar')
  const full = fullscreenControl(byId('fullscreen'), t)
  const cache = new Map(), pending = new Set()
  let frame = 0, lastSelection = '', lastCards = '', open = false
  function nextImage() {
    frame = 0
    const img = pending.values().next().value
    if (!img) return
    pending.delete(img)
    if (img.isConnected && open) {
      const url = cache.get(img.dataset.key) || actions.preview(img.dataset.id)
      if (url) {
        img.src = url
        if (cache.size >= 160) cache.delete(cache.keys().next().value)
        cache.set(img.dataset.key, url)
      }
    }
    if (pending.size) frame = requestAnimationFrame(nextImage)
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting && open) pending.add(entry.target)
      else pending.delete(entry.target)
    }
    if (!frame && pending.size) frame = requestAnimationFrame(nextImage)
  }, { root: cards, rootMargin: '0px 70px' })
  function trayOpen(value) {
    open = value
    handle.setAttribute('aria-expanded', String(open))
    tray.inert = !open
    tray.classList.toggle('open', open)
    if (open) {
      menuOpen(false)
      actions.closeRooms()
      document.body.classList.remove('detailsOpen','sheetTall')
      actions.stop()
      actions.update()
    } else {
      observer.disconnect()
      pending.clear()
      lastCards = ''
    }
  }
  function menuOpen(value) {
    options.setAttribute('aria-expanded', String(value))
    menu.hidden = !value
    if (value) {
      trayOpen(false)
      actions.closeRooms()
      actions.stop()
      menu.replaceChildren()
      for (const [name, run] of actions.menu()) {
        const b = document.createElement('button')
        b.textContent = t(name)
        b.onclick = () => { menuOpen(false); run() }
        menu.append(b)
      }
    }
  }
  function swipe(button, clickAction) {
    let gesture
    button.onpointerdown = e => {
      if (e.button !== 0 || gesture) return
      gesture = { id: e.pointerId, y: e.clientY, swiped: false }
      button.setPointerCapture(e.pointerId)
    }
    button.onpointermove = e => {
      if (gesture?.id !== e.pointerId || gesture.swiped || Math.abs(e.clientY - gesture.y) < 13) return
      gesture.swiped = true
      trayOpen(e.clientY > gesture.y)
    }
    button.onpointerup = e => {
      if (gesture?.id !== e.pointerId) return
      const tap = !gesture.swiped
      gesture = null
      if (tap) clickAction()
    }
    button.onpointercancel = button.onlostpointercapture = () => { gesture = null }
    // Keyboard and assistive activation do not produce a pointer sequence.
    button.onclick = e => { if (e.detail === 0) clickAction() }
  }
  swipe(handle, () => trayOpen(!open))
  swipe(grip, () => trayOpen(false))
  byId('trayList').onclick = () => { trayOpen(false); actions.list() }
  byId('trayAdd').onclick = () => { trayOpen(false); actions.add() }
  options.onclick = () => menuOpen(menu.hidden)
  byId('walkRoom').onclick = () => { trayOpen(false); menuOpen(false); actions.rooms() }
  byId('showDetails').onclick = () => { if(interactionChoice){const hadSelection=editCount>0;actions.editInteraction?.();if(!hadSelection)document.body.classList.add('detailsOpen')}else{if(!editCount)actions.editInteraction?.();document.body.classList.add('detailsOpen')}actions.stop() }
  let quickId,editCount=0,interactionChoice=false
  byId('quickAction').onclick = () => actions.quickAction(quickId)
  byId('clearPick').onclick = actions.clear
  document.addEventListener('pointerdown', e => {
    if (!tray.contains(e.target) && !handle.contains(e.target) && open) trayOpen(false)
    if (!menu.contains(e.target) && !options.contains(e.target) && !menu.hidden) menuOpen(false)
  }, true)
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { trayOpen(false); menuOpen(false) }
  })
  function render({room, items, selected, selectedDoor, count, selectionKey,interactionItem,interactionDoor}) {
    hud.hidden = !compactLayout.matches
    full.sync()
    byId('walkRoom').querySelector('b').textContent = t(room)
    handle.querySelector('span').textContent = t('物品')
    byId('trayAdd').textContent = t('＋ 添加物品')
    editCount=count
    interactionChoice=!!(interactionItem&&!interactionItem.fixed)
    byId('showDetails').textContent = t(interactionChoice?(selectionKey.split(',').includes(interactionItem.id)?'取消选取':count?'加入选取':'编辑'):count?'属性':'编辑')
    nav.hidden = !compactLayout.matches
    if (!compactLayout.matches) {
      if (open) trayOpen(false)
      if (!menu.hidden) menuOpen(false)
    }
    if (lastSelection !== selectionKey || !count) document.body.classList.remove('detailsOpen','sheetTall')
    lastSelection = selectionKey
    bar.hidden = !count&&!interactionItem
    const quick=byId('quickAction'),candidate=interactionItem||selected
    quickId=candidate?.id
    const action=interaction(candidate,interactionItem?interactionDoor:selectedDoor)
    quick.hidden=!candidate||!action
    quick.textContent=t(action?.label||'')
    bar.querySelector('b').textContent=interactionItem?(count?actions.selectedText(count)+' · ':'')+t(interactionItem.name):count>1?actions.selectedText(count):selected?t(selected.name):''
    if (!open) return
    tray.querySelector('h2').textContent = t(room) + ' · ' + t('物品')
    const signature = JSON.stringify(items.map(i => [i.id, t(i.name), i.color, i.size, i.profile, i.sideProfile, i.photoMasks, i.photoShape, i.topThickness, i.open, i.doorStates, i.hidden]).concat(selectionKey))
    if (lastCards === signature) return
    lastCards = signature
    const scroll = cards.scrollLeft
    pending.clear()
    observer.disconnect()
    cards.replaceChildren()
    for (const i of items) {
      const b = document.createElement('button'), img = document.createElement('img')
      b.className = 'trayCard'
      b.setAttribute('aria-pressed', String(selected?.id === i.id))
      img.alt = ''
      img.draggable = false
      img.dataset.id = i.id
      img.dataset.key = JSON.stringify([i.asset || i.type, i.color, i.size, i.profile, i.sideProfile, i.photoMasks, i.photoShape, i.topThickness, i.open, i.doorStates])
      const url = cache.get(img.dataset.key)
      if (url) img.src = url
      const label = document.createElement('span')
      label.textContent = t(i.name)
      b.append(img, label)
      b.onclick = () => { trayOpen(false); actions.select(i.id) }
      cards.append(b)
      if (!url) observer.observe(img)
    }
    if (!items.length) cards.textContent = t('这个房间还没有家具。')
    cards.scrollLeft = scroll
  }
  return { render, busy: () => open || !menu.hidden }
}
