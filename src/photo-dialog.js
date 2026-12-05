import { t } from './i18n.js'
import { TYPES } from './layout.js'
import { model } from './models.js'
import { readPicture, silhouette } from './images.js'

const profiles = { outline: '正面轮廓', round: '花瓶 / 旋转体', box: '盒状物品' }
export function photoItem(kind, analysis, size, color, name) {
  const type = Object.hasOwn(profiles, kind) ? 'small' : kind
  const props = { size, color, name }
  if (kind === 'round' || kind === 'outline') props.profile = analysis.profile
  if (kind === 'round' || kind === 'box') props.photoShape = kind
  if (kind === 'box') props.faces = [{id:'top', label:'台面', x:0, z:0, w:1, d:1, h:1}]
  if (type === 'table') {
    const slab = analysis.topThickness || .075, leg = 1 - slab
    props.topThickness = slab
    props.solids = [[0,0,1-slab/2,1,1,slab]]
    for (const x of [-.42,.42]) for (const z of [-.41,.41])
      props.solids.push([x,z,leg/2,.07,.07,leg])
  }
  return {type, ...props}
}

export function photoDialog({roomId, rooms, add, preview, dialog, ui}) {
  const {el, div, select, input, label, hint, button, modal} = ui
  const file = input('file'), camera = input('file')
  for (const f of [file, camera]) { f.accept = 'image/*'; f.hidden = true }
  camera.setAttribute('capture','environment')
  const options = Object.entries(TYPES).filter(([key]) =>
    !['fixture','counter','small'].includes(key)).map(([key,[label]]) => [key,label])
  const kind = select([...options,...Object.entries(profiles)], 'table')
  const room = select(rooms.map(r=>[r.id,r.name]), roomId)
  const name = input('text',''), color = input('color','#ab9378')
  name.maxLength = 64
  const dims = TYPES.table[1].map(v => {
    const n = input('number', +(v*100).toFixed(1))
    n.min = .1; n.max = 2000; n.step = 'any'; n.inputMode = 'decimal'
    return n
  })
  const status = hint('拍照、选图或拖入商品照。照片只在本机处理。')
  status.setAttribute('role','status')
  const choose = button('选择图片',()=>file.click(),'primary')
  const capture = button('拍照',openCamera,'photoCamera')
  const live = el('video')
  live.autoplay = true; live.muted = true; live.playsInline = true
  const snap = button('拍下照片',takeSnapshot,'primary')
  const cameraPanel = div('photoCapture',live,div('row',snap,button('取消拍照',stopCamera)))
  cameraPanel.hidden = true
  const original = div('photoSource')
  const cropButton = button('裁剪照片',()=>setCrop(!cropping))
  const resetCrop = button('恢复整张照片',()=>showSource(fullPhoto))
  const cropTools = div('row photoCropTools',cropButton,resetCrop)
  cropTools.hidden = true
  const swatch = label('主体颜色', color)
  const viewer = div('photoStudio')
  const stage = div('photoComparison', original, viewer)
  stage.hidden = true
  const help = hint('点照片取色，拖动模型查看侧面和背面。')
  help.hidden = true
  const submit = button('放进房间',commit,'primary')
  submit.disabled = true
  const zone = div('photoUpload', div('row',choose,capture), file,camera,status)
  const fields = div('photoFields', div('positionFields',label('物品类型',kind),label('加入房间',room)),
    div('cols', ...dims.map((n,k)=>label(['左右宽 cm','前后深 cm','总高 cm'][k],n))),
    div('photoName',label('物品名称', name),swatch))
  const footer = div('row photoConfirm',submit)
  const root = div('photoBuilder',zone,cameraPanel,stage,cropTools,help,fields,
    hint('尺寸按最宽、最深、最高处填写。照片提供颜色或轮廓，背面按所选结构近似。'),footer)
  modal('从照片添加物品',root)
  let cv, fullPhoto, analysis, studio, mesh, raf = 0, revision = 0, draft
  let stream, cameraSession=0, cropping=false, cropStart, cropMark
  let yaw = -.55, pitch = .32, pointer
  const manualDims = new Set()
  let manualName = false
  function releaseMesh() {
    mesh?.traverse(o=>{o.geometry?.dispose(); o.material?.dispose()})
    mesh = null
  }
  function clean() {
    revision++
    stopCamera()
    cancelAnimationFrame(raf)
    releaseMesh()
    studio?.dispose()
    observer.disconnect()
    dialog.removeEventListener('close',clean)
  }
  // Settings, library navigation and native Escape can all dismiss the shared dialog.
  const observer = new MutationObserver(()=>{if (!root.isConnected) clean()})
  observer.observe(root.parentElement,{childList:true})
  dialog.addEventListener('close',clean,{once:true})
  function draw() {
    if (raf) return
    raf = requestAnimationFrame(()=>{
      raf = 0
      if (mesh) studio.draw(mesh,yaw,pitch)
    })
  }
  function bindStudio() {
    studio = preview()
    const canvas = studio.canvas
    canvas.tabIndex = 0
    canvas.setAttribute('aria-label',t('旋转模型，或使用方向键'))
    viewer.append(canvas)
    canvas.onpointerdown = e => {
      if (pointer !== undefined) return
      pointer = {id:e.pointerId,x:e.clientX,y:e.clientY}
      canvas.setPointerCapture(e.pointerId)
    }
    canvas.onpointermove = e => {
      if (pointer?.id !== e.pointerId) return
      yaw -= (e.clientX-pointer.x)*.015
      pitch = Math.max(-1.25,Math.min(1.25,pitch+(e.clientY-pointer.y)*.012))
      Object.assign(pointer,{x:e.clientX,y:e.clientY}); draw()
    }
    canvas.onlostpointercapture = () => {pointer=undefined}
    canvas.onkeydown = e => {
      const offset = {ArrowLeft:[-.18,0],ArrowRight:[.18,0],ArrowUp:[0,.15],ArrowDown:[0,-.15]}[e.key]
      if (!offset) return
      e.preventDefault()
      yaw += offset[0]; pitch = Math.max(-1.25, Math.min(1.25,pitch+offset[1])); draw()
    }
  }
  function update() {
    releaseMesh(); draft = null; submit.disabled = true
    if (!cv) return
    const needsOutline = ['round','outline'].includes(kind.value)
    const size = dims.map(n=>n.valueAsNumber/100)
    const message = needsOutline && !analysis.profile ? '未取得清晰轮廓，请换纯色背景正面照或选择结构模板。'
      : !size.every(v => Number.isFinite(v) && v >= .001 && v <= 20) ? '请输入 0.1 至 2000 厘米的尺寸。' : ''
    status.textContent = t(message || (needsOutline ? '预览使用照片的正面轮廓。' : '预览使用所选结构和照片取色。'))
    viewer.hidden = !!message
    if (message) return
    draft = photoItem(kind.value, analysis, size, color.value, name.value.trim() || t('照片物品'))
    if (!studio) bindStudio()
    mesh = model(draft)
    mesh.scale.set(size[0],size[2],size[1])
    submit.disabled = false
    draw()
  }
  function commit() {
    if (!draft || submit.disabled) return
    const {type,...props} = draft
    props.name = name.value.trim() || t('照片物品')
    add(type,room.value,props)
  }
  function stopCamera() {
    cameraSession++
    stream?.getTracks().forEach(track=>track.stop())
    live.srcObject=null; stream=null; cameraPanel.hidden=true
  }
  async function openCamera() {
    if (navigator.maxTouchPoints > 0 || !navigator.mediaDevices?.getUserMedia) {
      camera.click(); return
    }
    stopCamera()
    const session = cameraSession
    try {
      const media = await navigator.mediaDevices.getUserMedia({video:true,audio:false})
      if (session !== cameraSession) { media.getTracks().forEach(track=>track.stop()); return }
      stream=media; live.srcObject=media; cameraPanel.hidden=false
      await live.play()
    } catch {
      if (session === cameraSession) {
        stopCamera()
        status.textContent=t('无法使用摄像头。请允许相机权限或选择图片。')
      }
    }
  }
  function takeSnapshot() {
    if (!live.videoWidth) return
    const frame = document.createElement('canvas')
    const scale = Math.min(1,560/Math.max(live.videoWidth,live.videoHeight))
    frame.width=Math.max(1,Math.round(live.videoWidth*scale)); frame.height=Math.max(1,Math.round(live.videoHeight*scale))
    frame.getContext('2d').drawImage(live,0,0,frame.width,frame.height)
    stopCamera(); revision++
    fullPhoto=frame
    if (!manualName) name.value=t('照片物品')
    showSource(frame)
  }
  function setCrop(active) {
    cropping=active; cropStart=null; cropMark?.remove()
    original.classList.toggle('cropping',active)
    cropButton.textContent=t(active ? '取消裁剪' : '裁剪照片')
    help.textContent=t(active ? '在照片上拖出一个框，只保留要建模的物品。' : '点照片取色，拖动模型查看侧面和背面。')
  }
  function showSource(source) {
    cv=source
    setCrop(false)
    try { analysis=silhouette(cv) } catch { analysis={} }
    const context=cv.getContext('2d')
    const pixel=(x,y)=>'#'+[...context.getImageData(x,y,1,1).data].slice(0,3)
      .map(v=>v.toString(16).padStart(2,'0')).join('')
    color.value=analysis.color || pixel(cv.width>>1,cv.height>>1)
    const frame=div('photoFrame',cv)
    original.replaceChildren(frame)
    function point(e) {
      const b=cv.getBoundingClientRect()
      return [Math.max(0,Math.min(1,(e.clientX-b.left)/b.width)),Math.max(0,Math.min(1,(e.clientY-b.top)/b.height))]
    }
    cv.onpointerdown=e=>{
      if (!cropping || cropStart) return
      cropStart={id:e.pointerId,p:point(e)}
      cv.setPointerCapture(e.pointerId)
      cropMark=div('cropMark'); frame.append(cropMark)
    }
    cv.onpointermove=e=>{
      if (cropStart?.id!==e.pointerId) return
      const [a,b]=cropStart.p,[x,y]=point(e)
      Object.assign(cropMark.style,{left:Math.min(a,x)*100+'%',top:Math.min(b,y)*100+'%',
        width:Math.abs(a-x)*100+'%',height:Math.abs(b-y)*100+'%'})
    }
    cv.onpointercancel=()=>{cropStart=null;cropMark?.remove()}
    cv.onpointerup=e=>{
      const [x,y]=point(e)
      if (!cropping) {
        color.value=pixel(Math.min(cv.width-1,Math.floor(x*cv.width)),Math.min(cv.height-1,Math.floor(y*cv.height)))
        update(); return
      }
      if (cropStart?.id!==e.pointerId) return
      const [a,b]=cropStart.p
      cropStart=null; cropMark?.remove()
      const cut=document.createElement('canvas')
      cut.width=Math.round(Math.abs(x-a)*cv.width);cut.height=Math.round(Math.abs(y-b)*cv.height)
      if (cut.width<8 || cut.height<8) return
      cut.getContext('2d').drawImage(cv,Math.min(a,x)*cv.width,Math.min(b,y)*cv.height,cut.width,cut.height,0,0,cut.width,cut.height)
      showSource(cut)
    }
    resetCrop.hidden=cv===fullPhoto
    stage.hidden=false; help.hidden=false; cropTools.hidden=false
    update()
  }
  async function decode(chosen) {
    if (!chosen) return
    stopCamera()
    const ticket=++revision
    cv=null; analysis=null; update(); stage.hidden=true; help.hidden=true; cropTools.hidden=true
    status.textContent=t('正在读取照片…')
    try {
      const decoded=await readPicture(chosen,560)
      if (ticket!==revision) return
      fullPhoto=decoded
      if (!manualName) name.value=chosen.name.replace(/\.[^.]+$/,'').slice(0,64)
      showSource(decoded)
    } catch (error) {
      if (ticket!==revision) return
      cv=null; analysis=null; update(); stage.hidden=true; help.hidden=true; cropTools.hidden=true
      status.textContent=t(error.name==='EncodingError' ? '无法解码图片，请选择 JPG、PNG 或 WebP。' : error.message)
    }
  }
  for (const f of [file,camera]) f.onchange = ()=>{decode(f.files[0]); f.value=''}
  zone.ondragover = e=>e.preventDefault()
  zone.ondrop = e=>{e.preventDefault(); decode(e.dataTransfer.files[0])}
  kind.onchange = ()=>{
    const defaults = (TYPES[kind.value] || TYPES.small)[1]
    dims.forEach((n,k)=>{if (!manualDims.has(k)) n.value = +(defaults[k]*100).toFixed(2)})
    update()
  }
  dims.forEach((n,k)=>n.oninput = ()=>{manualDims.add(k); update()})
  color.oninput = update
  name.oninput = ()=>{manualName = true}
}
