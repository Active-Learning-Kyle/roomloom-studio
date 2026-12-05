import { t } from './i18n.js'

// Layout preferences are browser-level, deliberately separate from the home
// document, history and backups. A phone and a desktop have independent profiles.
export const UI_LAYOUT_KEY = 'roomloom.ui-layout.v1'
export const ANCHORS = ['tl','tc','tr','ml','mc','mr','bl','bc','br']
const vertical = ['tc','mc','bc']
const sides = ['left','right']
const horizontal = ['left','center','right']
export const PANEL_SPECS = [
  ['workspace','空间与物品侧栏','#browser',sides,ANCHORS],
  ['inspector','物品属性面板','#inspector',sides,vertical],
  ['rail','编辑工具栏','#editorRail',sides,null],
  ['headerModes','视角切换','#headerModes',horizontal,null],
  ['headerTools','顶部操作按钮','#headerTools',sides,null],
  ['nav','手机顶部操作栏','#walkNav',null,vertical],
  ['tray','物品卡片面板','#itemTray',null,ANCHORS],
  ['menu','视图与设置菜单','#walkMenu',null,ANCHORS],
  ['layers','图层按钮','.toptools',ANCHORS,null],
  ['toolbar','视角工具栏','#toolbar',ANCHORS,ANCHORS],
  ['roomBadge','房间标题','#roomBadge',ANCHORS,null],
  ['breadcrumb','操作说明','#crumb',ANCHORS,null],
  ['save','撤销／重做／保存','#draftBar',ANCHORS,ANCHORS],
  ['selection','选中物品操作条','#selectionBar',null,ANCHORS],
  ['stance','跳跃与蹲下','#stancePad',null,ANCHORS],
  ['moveHint','移动提示','#moveHint',null,ANCHORS],
  ['precision','精准移动设置','#precisionControl',ANCHORS,ANCHORS],
  ['feedback','位移反馈','#precisionFeedback',ANCHORS,ANCHORS],
  ['stretch','拉伸提示','.stretchStatus',ANCHORS,ANCHORS],
  ['tip','物品悬停提示','.sceneTip',ANCHORS,ANCHORS],
  ['action','物品交互按钮','.sceneAction',ANCHORS,ANCHORS],
  ['toast','通知与碰撞提示','#toast',ANCHORS,ANCHORS],
]
const profiles = ['desktop','mobile','landscape']
const pointNames = {tl:'左上',tc:'上方居中',tr:'右上',ml:'左中',mc:'居中',mr:'右中',bl:'左下',bc:'下方居中',br:'右下',left:'左侧',center:'居中',right:'右侧'}
export function layoutOptions(key,profile) {
  const spec=PANEL_SPECS.find(s=>s[0]===key)
  return profile==='landscape'&&key==='inspector'?sides:spec?.[profile==='desktop'?3:4] || []
}
export function normalizeLayout(raw) {
  const result={desktop:{},mobile:{},landscape:{}}
  for (const profile of profiles) for (const [key] of PANEL_SPECS) {
    const value=raw?.[profile]?.[key]
    if(layoutOptions(key,profile).includes(value))result[profile][key]=value
  }
  return result
}
export function updateLayoutPreference(raw, profile, key, value) {
  const result=normalizeLayout(raw)
  if(!profiles.includes(profile))return result
  if(layoutOptions(key,profile).includes(value))result[profile][key]=value
  else delete result[profile][key]
  return result
}
export function uiLayout(media, {open, close, stop}) {
  let saved
  try{saved=normalizeLayout(JSON.parse(localStorage.getItem(UI_LAYOUT_KEY)))}catch{saved=normalizeLayout(null)}
  let draft=null
  const orientation=matchMedia('(orientation: landscape)')
  const current=()=>media.matches?(orientation.matches?'landscape':'mobile'):'desktop'
  function apply() {
    const profile=current(),prefs=(draft||saved)[profile]
    for(const [key,,selector] of PANEL_SPECS) {
      const node=document.querySelector(selector)
      if(!node)continue
      const value=prefs[key]
      if(value)node.dataset.uiPosition=value
      else delete node.dataset.uiPosition
    }
    document.body.dataset.uiProfile=profile
    document.body.classList.toggle('uiCustomized',Object.keys(prefs).length>0)
  }
  media.addEventListener('change',apply)
  orientation.addEventListener('change',apply)
  // Scene tooltip/action nodes are created when the renderer loads.
  const observer=new MutationObserver(records=>{
    if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&n.matches?.('.sceneTip,.sceneAction,.stretchStatus'))))apply()
  })
  observer.observe(document.getElementById('stage'),{childList:true})
  apply()
  const make=(tag,label,cls)=>{const e=document.createElement(tag);if(label)e.textContent=t(label);if(cls)e.className=cls;return e}
  const btn=(label,fn,cls)=>{const e=make('button',label,cls); e.type='button';e.onclick=fn;return e}
  const dialog=document.getElementById('dialog')
  const recovery=make('button',null,'uiLayoutRecovery')
  recovery.textContent='☷'
  recovery.type='button'; recovery.setAttribute('aria-label',t('界面布局'));recovery.title=t('界面布局')
  recovery.onclick=()=>show()
  document.body.append(recovery)
  document.addEventListener('keydown',e=>{
    if(e.altKey&&e.shiftKey&&e.code==='KeyL'&&!e.repeat){e.preventDefault();show()}
  })
  dialog.addEventListener('close',()=>{if(draft){draft=null;apply()}})
  function show(){
    stop()
    draft=normalizeLayout(saved)
    let profile=current(),selected=''
    const root=make('div',null,'layoutEditor')
    const note=make('p','选择面板，再选择位置。电脑、手机竖屏与横屏分别保存。','hint')
    const tabs=make('div',null,'layoutEditorTabs')
    const list=make('div',null,'layoutEditorList'),map=make('div',null,'layoutEditorMap')
    const status=make('p',null,'layoutEditorStatus');status.setAttribute('role','status')
    const panelTitle=make('h3')
    function render(){
      tabs.replaceChildren(...profiles.map(p=>{
        const b=btn(p==='desktop'?'电脑':p==='mobile'?'手机竖屏':'手机横屏',()=>{profile=p;selected='';render()})
        b.setAttribute('aria-pressed',String(p===profile));return b
      }))
      const specs=PANEL_SPECS.filter(s=>layoutOptions(s[0],profile).length)
      if(!specs.some(s=>s[0]===selected))selected=specs[0][0]
      list.replaceChildren(...specs.map(([key,title])=>{
        const b=btn(title,()=>{selected=key;render()})
        b.setAttribute('aria-pressed',String(key===selected))
        const span=make('small',pointNames[draft[profile][key]]||'自动')
        b.append(span)
        return b
      }))
      panelTitle.textContent=t(specs.find(s=>s[0]===selected)[1])
      const options=layoutOptions(selected,profile),value=draft[profile][selected]
      map.classList.toggle('layoutEditorSides',!options.some(v=>ANCHORS.includes(v)))
      const choices=options.some(v=>ANCHORS.includes(v))?ANCHORS:horizontal
      map.replaceChildren(...choices.map(p=>{
        const b=btn(pointNames[p],()=>{
          draft=updateLayoutPreference(draft,profile,selected,p);apply();render()
        })
        b.disabled=!options.includes(p);b.setAttribute('aria-pressed',String(value===p));return b
      }))
      const clashes=specs.filter(([k])=>k!==selected&&draft[profile][k]===value&&value).map(s=>t(s[1]))
      list.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})
      status.textContent=clashes.length?t('同一位置的面板可能在同时出现时重叠：')+clashes.join(' · '):t(profile===current()?'已预览当前设备布局':'切换到对应设备后生效')
    }
    const automatic=btn('此面板恢复自动',()=>{draft=updateLayoutPreference(draft,profile,selected,'');apply();render()})
    const reset=btn('恢复此设备默认布局',()=>{draft[profile]={};apply();render()})
    const cancel=btn('取消',()=>{draft=null;apply();close()})
    const commit=btn('保存布局',()=>{saved=normalizeLayout(draft);draft=null;try{localStorage.setItem(UI_LAYOUT_KEY,JSON.stringify(saved))}catch{}apply();close()},'primary')
    const edit=make('div',null,'layoutEditorDetail');edit.append(panelTitle,map,automatic,status)
    const options=make('div',null,'layoutEditorColumns');options.append(list,edit)
    const buttons=make('div',null,'layoutEditorButtons');buttons.append(reset,cancel,commit)
    root.append(note,tabs,options,buttons)
    render()
    open('界面布局',root)
  }
  return { show }
}
