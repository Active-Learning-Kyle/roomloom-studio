import { isLamp } from './layout.js'
import { isRoomDoor, doorAction } from './room-doors.js'
import { cabinetPanels, cabinetAction } from './cabinet-doors.js'

export function interaction(i,panel) {
  if (!i) return null
  if (isLamp(i)) return { key: 'on', label: i.on ? '关灯' : '开灯' }
  if (isRoomDoor(i)) return {key:'open',label:doorAction(i)}
  if (i.curtain) return { key: 'open', label: i.open ? '合上窗帘' : '拉开窗帘' }
  if (i.asset === 'living-tv-screen') return { key: 'powered', label: i.powered ? '关闭电视' : '打开电视' }
  if (['living-monitor','closet-monitor'].includes(i.asset))return {key:'powered',label:i.powered?'关闭显示器':'打开显示器'}
  if(cabinetPanels(i).length)return {key:'doorStates',label:cabinetAction(i,panel)}
  if (i.cabinetDoors || (i.type === 'cabinet' && !i.asset && !i.profile && i.photoShape !== 'openShelf'))
    return { key: 'open', label: i.open ? '关上柜门' : '打开柜门' }
  return null
}
