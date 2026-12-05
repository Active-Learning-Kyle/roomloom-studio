import { isLamp } from './layout.js'

export function interaction(i) {
  if (!i) return null
  if (isLamp(i)) return { key: 'on', label: i.on ? '关灯' : '开灯' }
  if (i.curtain) return { key: 'open', label: i.open ? '合上窗帘' : '拉开窗帘' }
  if (i.asset === 'living-tv-screen') return { key: 'powered', label: i.powered ? '关闭电视' : '打开电视' }
  if (i.cabinetDoors || (i.type === 'cabinet' && !i.asset && !i.profile && i.photoShape !== 'openShelf'))
    return { key: 'open', label: i.open ? '关上柜门' : '打开柜门' }
  return null
}
