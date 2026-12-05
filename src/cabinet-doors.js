// Each key identifies the actual hinge node in the surveyed mesh.
const layouts = {
  'fixed-9': [
    {key:'hinge-neg-fixed-9-8',label:'左侧柜门'},
    {key:'hinge-pos-fixed-9-7',label:'中间柜门'},
    {key:'hinge-neg-fixed-9-6',label:'右侧柜门'},
  ],
  'kitchen-fan-cabinet': [{key:'hinge-neg-kitchen-fan-cabinet-1',label:'转角柜门'}],
}
export function cabinetPanels(item) { return Object.hasOwn(layouts,item?.asset) ? layouts[item.asset] : [] }
export function cabinetPanel(item,key) {
  const panels=cabinetPanels(item)
  return panels.find(p=>p.key===key)||panels[0]
}
export function doorOpen(item,key) {
  return item.doorStates?.[key] ?? !!item.open
}
export function cabinetAction(item,key) {
  const panel=cabinetPanel(item,key)
  return panel ? (doorOpen(item,panel.key)?'关上':'打开')+panel.label : ''
}
export function toggleCabinetDoor(item,key) {
  const panel=cabinetPanel(item,key)
  if(!panel)return
  const states=Object.fromEntries(cabinetPanels(item).map(p=>[p.key,doorOpen(item,p.key)]))
  states[panel.key]=!states[panel.key]
  item.doorStates=states
  delete item.open
}
