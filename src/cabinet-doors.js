import { SHOWER_LEFT, SHOWER_RIGHT, SHOWER_KEYS, isShower, showerSlideOpen, showerPanelMotion } from './shower-layout.js'
// The panel names are stable geometry nodes from the sample's actual fronts.
const panel=(key,label)=>({key,label})
const numbered=(asset,keys)=>keys.map(([direction,n],k)=>panel('hinge-'+direction+'-'+asset+'-'+n,'柜门 '+(k+1)))
const layouts = {
  'fixed-0': numbered('fixed-0',[['neg',0],['pos',1],['neg',2]]),
  'fixed-4': numbered('fixed-4',[['neg',0],['pos',1]]),
  'fixed-7': numbered('fixed-7',[['pos',0],['pos',1],['pos',2],['pos',3]]),
  'fixed-8': numbered('fixed-8',[['pos',0],['neg',1],['pos',2],['neg',3]]),
  'fixed-9': [
    panel('hinge-neg-fixed-9-8','左侧柜门'),
    panel('hinge-pos-fixed-9-7','中间柜门'),
    panel('hinge-neg-fixed-9-6','右侧柜门'),
  ],
  'fixed-11':numbered('fixed-11',[['pos',0],['neg',1],['pos',2]]),
  'fixed-12':numbered('fixed-12',[['pos',4],['neg',5]]),
  'bed-cab':numbered('bed-cab',[['pos',0],['neg',1]]),
  'kitchen-fan-cabinet':[panel('hinge-neg-kitchen-fan-cabinet-1','转角柜门')],
  'bath-mirror-cabinet':[panel('hinge-neg-bath-mirror-cabinet-0','镜柜')],
  'kitchen-fridge':[panel('hinge-pos-kitchen-fridge-top','上层冰箱门'),panel('hinge-pos-kitchen-fridge-bottom','下层冰箱门')],
  'kitchen-washer':[panel('hinge-pos-kitchen-washer-0','洗衣机门')],
  'living-bench':[panel('hinge-pos-living-bench-a','左侧柜门'),panel('hinge-neg-living-bench-b','右侧柜门')],
  'fixed-2':[panel('slide-drawer-2','上层抽屉'),panel('slide-drawer-1','中层抽屉'),panel('slide-drawer-0','下层抽屉')],
  'fixed-6':[panel(SHOWER_LEFT,'左侧淋浴门'),panel(SHOWER_RIGHT,'右侧淋浴门')],
}
export function cabinetPanels(item){return Object.hasOwn(layouts,item?.asset)?layouts[item.asset]:[]}
export function cabinetPanel(item,key){const panels=cabinetPanels(item);return panels.find(p=>p.key===key)||panels[0]}
export function doorOpen(item,key){return isShower(item)?showerSlideOpen(item,key):item.doorStates?.[key] ?? item.open ?? false}
export function panelMotion(item,key,open){
  if(key.startsWith('slide-drawer-'))return [0,0,open?-.255:0]
  if(SHOWER_KEYS.includes(key))return showerPanelMotion(key,Number(open))
  return null
}
export function panelYaw(key,open){
  if(!open)return 0
  const right=key==='hinge-neg-bath-mirror-cabinet-0'
  return (right||key.startsWith('hinge-pos')?1:-1)*Math.PI*.43
}
export function cabinetAction(item,key){const p=cabinetPanel(item,key);return p?(doorOpen(item,p.key)?'关上':'打开')+p.label:''}
export function toggleCabinetDoor(item,key){
  const p=cabinetPanel(item,key);if(!p)return
  const states=Object.fromEntries(cabinetPanels(item).map(p=>[p.key,doorOpen(item,p.key)]))
  states[p.key]=!states[p.key];item.doorStates=states;delete item.open
}

export function migrateCabinetStates(item){
  if(isShower(item)){
    const old=item.doorStates?.['slide-shower'] ?? item.open
    if(typeof old==='boolean'||Object.hasOwn(item.doorStates||{},'slide-shower')){
      item.doorStates={ [SHOWER_LEFT]:false,[SHOWER_RIGHT]:!!old,...item.doorStates }
      delete item.doorStates['slide-shower'];delete item.open
    }
  }
  const removed='hinge-neg-fixed-11-3',last='hinge-pos-fixed-11-2'
  if(item.asset==='fixed-11'&&Object.hasOwn(item.doorStates||{},removed)){
    // There is one right-hand bay rather than two. Preserve an open state
    // from either of the former two bays without touching the other doors.
    item.doorStates[last]=!!(item.doorStates[last]||item.doorStates[removed])
    delete item.doorStates[removed]
  }
}
