import { t } from './i18n.js'

export const compactLayout = matchMedia('(pointer: coarse), (max-width: 820px), (orientation: landscape) and (max-height: 530px) and (max-width: 1100px)')

// Move the live controls between layouts so edits, keyboard handlers and fullscreen state
// keep using the same DOM elements when a device rotates or a window is resized.
export function editorShell({ stop, update, lights }) {
  const get = id => document.getElementById(id)
  const sidebar = get('browser')
  const modes = get('modes'), inspector = get('inspector')
  let panel = 'railItems'
  function syncPanel() {
    for (const id of ['railRooms', 'railItems']) {
      get(id).setAttribute('aria-expanded', String(panel === id))
    }
    sidebar.classList.toggle('roomsOnly', compactLayout.matches ? !sidebar.classList.contains('itemList') : panel === 'railRooms')
    document.body.classList.toggle('panelClosed', !panel)
    get('walkRoom').setAttribute('aria-expanded', String(sidebar.classList.contains('open')))
  }
  function closeRooms() {
    sidebar.classList.remove('open', 'itemList')
    syncPanel()
  }
  function showList() {
    stop()
    sidebar.classList.add('open', 'itemList')
    syncPanel()
    get('categoryMenu').querySelector('summary').focus({ preventScroll: true })
  }
  function toggleRooms() {
    stop()
    document.body.classList.remove('detailsOpen','sheetTall')
    if (sidebar.classList.contains('itemList')) sidebar.classList.remove('itemList')
    else sidebar.classList.toggle('open')
    syncPanel()
  }
  for (const id of ['railRooms', 'railItems']) {
    get(id).onclick = () => {
      panel = panel === id ? '' : id
      syncPanel()
      if (panel) {
        const target = id === 'railRooms' ? sidebar.querySelector('#rooms .active') : sidebar.querySelector('#categoryMenu summary')
        target?.focus({ preventScroll: true })
      }
    }
  }
  get('railMeasure').onclick = () => get('tape').click()
  get('railLights').onclick = lights
  get('closeRooms').onclick = () => { closeRooms(); get('walkRoom').focus() }
  function arrange() {
    const compact = compactLayout.matches
    get(compact ? 'stageModes' : 'headerModes').append(modes)
    get(compact ? 'compactTools' : 'headerTools').append(get('draftToggle'),get('language'),get('time'),get('plans'),get('fullscreen'))
    get('toolbar').insertBefore(get('roomOverview'),get('resetView'))
    const tools = compact ? get('toolbar') : document.querySelector('.toptools')
    tools.append(get('layers'))
    const titleSlot = compact ? get('compactProject') : document.querySelector('header')
    const before = compact ? null : get('headerModes')
    titleSlot.insertBefore(get('projectName'), before)
    titleSlot.insertBefore(get('planRename'), before)
    if (compact) get('stage').insertBefore(inspector, get('toast'))
    else get('stage').after(inspector)
    document.body.classList.remove('detailsOpen','sheetTall')
    closeRooms()
    update()
  }
  compactLayout.addEventListener('change', arrange)
  arrange()
  return { closeRooms, toggleRooms, showList }
}

export function updateTimeButton(night) {
  const button = document.getElementById('time')
  button.dataset.night = String(night)
  button.title = t(night ? '切换到日间' : '切换到夜间')
  button.setAttribute('aria-label', button.title)
  button.setAttribute('aria-pressed', String(night))
}
