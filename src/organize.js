import { isLamp, family, fits } from './layout.js'
export const categories = ['座卧', '桌台', '收纳', '灯具', '电器', '装饰与织物']
export function category(i) {
  if (isLamp(i)) return '灯具'
  if(/^kenney-(computer|television|kitchenfridge|washer)/.test(i.asset||''))return '电器'
  if (
    [
      'kitchen-hob',
      'kitchen-washer',
      'kitchen-fridge',
      'living-device',
      'living-tv-screen', 'living-monitor', 'living-input', 'closet-input', 'living-mouse','closet-mouse', 'closet-tower', 'bath-heater',
      'living-piano',
      'bed-fan',
      'closet-monitor',
    ].includes(i.asset)
  )
    return '电器'
  if (['sofa', 'bed', 'seat', 'bench'].includes(i.type)) return '座卧'
  if (i.type === 'table' || i.type === 'counter') return '桌台'
  if (['cabinet', 'wallShelf'].includes(i.type)) return '收纳'
  return '装饰与织物'
}
export function members(doc, ids) {
  const chosen = new Set()
  for (const id of ids) for (const i of family(doc, id)) if ((!i.fixed || i.curtain) && !i.stored) chosen.add(i.id)
  return doc.items.filter((i) => chosen.has(i.id))
}
export function shiftGroup(doc, ids, dx, dz, destination=null) {
  const group = members(doc, ids),
    keys = new Set(group.map((i) => i.id))
  if((dx||dz)&&group.some(i=>i.doorMount))return '请先单独移动门上挂件'
  if ((dx || dz) && group.some((i) => i.curtain)) return '窗帘固定在窗轨上，请先取消勾选窗帘'
  const transfer=destination&&group.some(o=>o.room!==destination.id)
  if(transfer&&group.some(o=>o.mount==='wall'||o.parent&&!keys.has(o.parent)))return '请先分开移动挂件或台面物品'
  const moved = doc.items.map(i=>{
    if(!keys.has(i.id))return i
    const next={...i,x:i.x+dx,z:i.z+dz}
    if(transfer){
      next.room=destination.id
      if(i.mount==='ceiling')next.y=destination.height-i.size[2]
    }
    return next
  })
  const next = { ...doc, items: moved }
  for (const i of moved.filter((i) => keys.has(i.id))) {
    if (i.mount === 'wall') {
      const r = doc.rooms.find((r) => r.id === i.room),
        [a, b, c, d] = r.bounds,
        old = doc.items.find((t) => t.id === i.id)
      const distances = [old.x - a, c - old.x, old.z - b, d - old.z],
        axis = distances.indexOf(Math.min(...distances))
      if (Math.abs(axis < 2 ? dx : dz) > 0.001) return '挂墙物品只能沿墙移动'
    }
    const error = fits(next, i, keys)
    if (error) return error
  }
  return moved
}
