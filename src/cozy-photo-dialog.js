import { t, language } from './i18n.js'
import { TYPES } from './layout.js'
import { model } from './models.js'
import { readPicture, silhouette, removeBackground } from './images.js'

const profiles = { outline: '多视角外形（推荐）', round: '花瓶 / 旋转体', box: '盒状物品' }
const variants = { roundTable:['圆形单柱桌','table'], openShelf:['开放式三层搁架','cabinet'], stool:['无靠背凳','seat'] }
function profileRow(profile,y) {
  const h=profile.length/2, left=profile.slice(0,h),right=profile.slice(h).reverse()
  const interp=points=>{
    const j=points.findIndex(p=>p[1]>=y)
    if(j<=0)return points[j<0?points.length-1:0][0]
    const a=points[j-1],b=points[j],f=(y-a[1])/Math.max(.0001,b[1]-a[1])
    return a[0]+f*(b[0]-a[0])
  }
  return [interp(left),interp(right)]
}
function mergeProfiles(front,back) {
  if (!back?.length) return front
  const half=front.length/2,rows=front.slice(0,half).map(p=>p[1])
  const pairs=rows.map(y=>{
    const [l,r]=profileRow(front,y),[bl,br]=profileRow(back,y)
    return [+( (l+1-br)/2 ).toFixed(4),+( (r+1-bl)/2 ).toFixed(4)]
  })
  return [...rows.map((y,k)=>[pairs[k][0],y]),...rows.map((y,k)=>[pairs[k][1],y]).reverse()]
}
export function photoItem(kind, analysis, size, color, name) {
  const type = variants[kind]?.[1] || (Object.hasOwn(profiles, kind) ? 'small' : kind)
  const props = { size, color, name }
  if(kind==='outline'&&analysis.masks?.front&&analysis.masks?.side){
    props.photoShape='hull';props.photoMasks=analysis.masks
    return {type,...props}
  }
  if (kind === 'round' || kind === 'outline') {
    props.profile=mergeProfiles(analysis.profile,analysis.backProfile)
    if (analysis.sideProfile?.length) {
      props.sideProfile=analysis.sideProfile
      props.photoShape='multi'
    }
  }
  if (!props.photoShape && (kind==='round'||kind==='box'||variants[kind])) props.photoShape=kind
  if (kind === 'box') props.faces = [{id:'top', label:'台面', x:0, z:0, w:1, d:1, h:1}]
  if (kind==='openShelf') {
    props.faces=[.06,.515,1].map((h,k)=>({id:'shelf'+k,label:'搁板 '+(k+1),x:0,z:0,w:.9,d:1,h}))
    props.solids=[[-.475,0,.5,.05,1,1],[.475,0,.5,.05,1,1],
      ...props.faces.map(f=>[0,0,f.h-.03,1,1,.06])]
  } else if(kind==='stool') {
    props.faces=[{id:'top',label:'台面',x:0,z:0,w:1,d:1,h:1}]
    props.solids=[[0,0,.94,1,1,.12],...[-.38,.38].flatMap(x=>[-.38,.38].map(z=>[x,z,.44,.10,.10,.88]))]
  } else if(kind==='roundTable') {
    props.topThickness=analysis.topThickness||.075
    props.faces=[{id:'top',label:'台面',x:0,z:0,w:.70,d:.70,h:1}]
    const column=1-props.topThickness-.05
    props.solids=[[0,0,1-props.topThickness/2,1,1,props.topThickness],[0,0,.05+column/2,.16,.16,column],[0,0,.025,.52,.52,.05]]
  } else if (type === 'table') {
    const slab = analysis.topThickness || .075, leg = 1 - slab
    props.topThickness = slab
    props.solids = [[0,0,1-slab/2,1,1,slab]]
    for (const x of [-.42,.42]) for (const z of [-.41,.41])
      props.solids.push([x,z,leg/2,.07,.07,leg])
  }
  return {type, ...props}
}

export function photoDialog({roomId, rooms, add, preview, dialog, ui, placement=null, lesson=false, onLesson=()=>{},lessonPhase=()=>''}) {
  const {el, div, select, input, label, hint, button, modal} = ui
  const file = input('file'), camera = input('file')
  for (const f of [file, camera]) { f.accept = 'image/*'; f.hidden = true }
  camera.setAttribute('capture','environment');file.id='cozyPhotoFile';camera.id='cozyPhotoCameraFile'
  const options = Object.entries(TYPES).filter(([key]) =>
    !['fixture','counter','small'].includes(key)).map(([key,[label]]) => [key,label])
  const kind = select([...options,...Object.entries(variants).map(([key,[name]])=>[key,name]),...Object.entries(profiles)], 'outline');kind.id='cozyPhotoKind'
  const room = select(rooms.map(r=>[r.id,r.name]), roomId)
  if(placement)room.disabled=true
  const name = input('text',''), color = input('color','#ab9378')
  name.maxLength = 64
  const dims = (lesson?[.22,.18,.28]:TYPES.small[1]).map((v,k) => {
    const n = input('number', +(v*100).toFixed(1))
    n.id='cozyPhotoSize'+k;n.min = .1; n.max = 2000; n.step = 'any'; n.inputMode = 'decimal'
    return n
  })
  const views = {front:{},side:{},back:{},top:{}}
  let activeAngle='front'
  const angles = Object.entries({front:'正面',side:'右侧面',back:'背面',top:'顶面'}).map(([key,name])=>{
    const b=button(name,()=>switchAngle(key),'photoAngle')
    b.dataset.angle=key
    return b
  })
  const angleRow=div('photoAngles',...angles)
  const status = hint('拍照、选图或拖入商品照。照片只在本机处理。')
  status.setAttribute('role','status')
  const choose = button('选择图片',()=>file.click(),'primary')
  const capture = button('拍照',openCamera,'photoCamera')
  choose.id='cozyPhotoChoose';capture.id='cozyPhotoCamera'
  const example=button('使用示範圖',useExample);example.id='cozyPhotoExample';example.hidden=!lesson
  const live = el('video')
  live.autoplay = true; live.muted = true; live.playsInline = true
  const snap = button('拍下照片',takeSnapshot,'primary');snap.id='cozyPhotoSnap'
  const cameraPanel = div('photoCapture',live,div('row',snap,button('取消拍照',stopCamera)))
  cameraPanel.hidden = true
  const original = div('photoSource');original.id='cozyPhotoSource'
  const cropButton = button('裁剪照片',()=>setCrop(!cropping));cropButton.id='cozyPhotoCrop'
  const resetCrop = button('恢复整张照片',()=>{delete views[activeAngle].maskSource;showSource(fullPhoto,false)})
  const cleanButton = button('去除背景',()=>cleanBackground())
  const threshold=input('range',55);threshold.min=15;threshold.max=150;threshold.step=5
  const tolerance=label('背景容差',threshold)
  tolerance.hidden=true
  const cropTools = div('row photoCropTools',cropButton,cleanButton,resetCrop,tolerance)
  cropTools.hidden = true
  const swatch = label('主体颜色', color)
  const viewer = div('photoStudio');viewer.id='cozyPhotoViewer'
  const stage = div('photoComparison', original, viewer)
  stage.hidden = true
  const help = hint('点照片取色，拖动模型查看各角度。')
  help.hidden = true
  const submit = button('放进房间',beginReview,'primary');submit.id='cozyPhotoPlace'
  submit.disabled = true
  const zone = div('photoUpload',angleRow,div('row',choose,capture,example), file,camera,status)
  const fields = div('photoFields',...(placement?[hint('将在已选择的放置面添加物品。')]:[]), div('positionFields',label('物品类型',kind),label('加入房间',room)),
    div('cols', ...dims.map((n,k)=>label(['左右宽 cm','前后深 cm','总高 cm'][k],n))),
    div('photoName',label('物品名称', name),swatch))
  const reviewText=hint('確認將物品放入目前房間？')
  const reviewCancel=button('取消',cancelReview),reviewConfirm=button('確認放入',commit,'primary')
  reviewCancel.id='cozyPhotoCancel';reviewConfirm.id='cozyPhotoConfirm'
  const review=div('cozyPhotoReview',reviewText,div('row',reviewCancel,reviewConfirm));review.hidden=true
  const footer = div('photoConfirm',div('row',submit),review)
  const root = div('photoBuilder',zone,cameraPanel,stage,cropTools,help,fields,
    hint('照片只在本機處理，不會上傳。相機未授權時可直接選取本機圖片。'),hint('建議正面、右側、背面及頂面各拍一張，保持物品水平、背景單純。頂面照片的上方朝向物品背面。多視角輪廓可重建外形與可見孔洞，不能還原看不到的內部或精細材質。'),footer)
  modal('从照片添加物品',root)
  let cv, fullPhoto, analysis, studio, mesh, raf = 0, revision = 0, draft, placed=false, cleaned=false, previewTurn=0
  root.id='cozyPhotoBuilder';root.dataset.ready='false'
  function refreshSubmit(){submit.disabled=!draft||lesson&&lessonPhase()!=='place'}
  function notify(event){onLesson(event);refreshSubmit()}
  root.addEventListener('cozyLessonPhase',refreshSubmit)
  function refreshAngles() {
    root.dataset.angle=activeAngle
    root.dataset.views=String(Object.values(views).filter(v=>v.analysis?.grid).length)
    for (const b of angles) {
      const key=b.dataset.angle, loaded=!!views[key].analysis?.grid
      b.setAttribute('aria-pressed',String(key===activeAngle))
      b.classList.toggle('loaded',loaded)
    }
  }
  function switchAngle(key) {
    if (key===activeAngle) return
    revision++;stopCamera();activeAngle=key
    const v=views[key];fullPhoto=v.full
    if (v.cv) showSource(v.cv,false)
    else {
      cv=null;analysis=null;original.replaceChildren(hint('添加当前角度照片'))
      cropTools.hidden=true;help.hidden=true
      stage.hidden=!views.front.cv
      refreshAngles();update()
    }
  }
  function cleanBackground() {
    const v=views[activeAngle]
    if (!cv) return
    if (v.maskSource) {
      const source=v.maskSource;delete v.maskSource
      showSource(source,false)
    } else {
      v.maskSource=cv
      showSource(removeBackground(cv,threshold.valueAsNumber),false)
    }
  }
  threshold.oninput=()=>{
    const v=views[activeAngle]
    if(v.maskSource)showSource(removeBackground(v.maskSource,threshold.valueAsNumber),false)
  }
  refreshAngles()
  let stream, cameraSession=0, cropping=false, cropStart, cropMark
  let yaw = -.55, pitch = .32, pointer
  const manualDims = new Set()
  let manualName = false
  function releaseMesh() {
    mesh?.traverse(o=>{o.geometry?.dispose(); o.material?.dispose()})
    mesh = null
  }
  function clean() {
    if(cleaned)return;cleaned=true
    if(!placed)notify('closed')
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
      previewTurn=0;pointer = {id:e.pointerId,x:e.clientX,y:e.clientY}
      canvas.setPointerCapture(e.pointerId)
    }
    canvas.onpointermove = e => {
      if (pointer?.id !== e.pointerId) return
      yaw -= (e.clientX-pointer.x)*.015
      pitch = Math.max(-1.25,Math.min(1.25,pitch+(e.clientY-pointer.y)*.012))
      previewTurn+=Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)*.015
      Object.assign(pointer,{x:e.clientX,y:e.clientY}); draw()
    }
    canvas.onpointerup=e=>{if(pointer?.id===e.pointerId&&draft&&previewTurn>.12)notify('previewed');pointer=undefined;previewTurn=0}
    canvas.onlostpointercapture = () => {pointer=undefined;previewTurn=0}
    canvas.onkeydown = e => {
      const offset = {ArrowLeft:[-.18,0],ArrowRight:[.18,0],ArrowUp:[0,.15],ArrowDown:[0,-.15]}[e.key]
      if (!offset) return
      e.preventDefault()
      yaw += offset[0]; pitch = Math.max(-1.25, Math.min(1.25,pitch+offset[1])); draw();if(draft)notify('previewed')
    }
  }
  function update() {
    releaseMesh(); draft = null; submit.disabled = true;root.dataset.ready='false';cancelReview()
    const front=views.front.analysis
    if (!views.front.cv) {
      status.textContent=t('请先添加正面照片，再添加右侧、背面和顶面。')
      return
    }
    const needsOutline = ['round','outline'].includes(kind.value)
    const size = dims.map(n=>n.valueAsNumber/100)
    const message = kind.value==='outline'&&!views.side.analysis?.grid?'请补充右侧面照片以生成空间外形。':needsOutline && !front?.profile ? '未取得清晰轮廓，请换纯色背景正面照或选择结构模板。'
      : !size.every(v => Number.isFinite(v) && v >= .001 && v <= 20) ? '请输入 0.1 至 2000 厘米的尺寸。' : ''
    const side=views.side.analysis,back=views.back.analysis,top=views.top.analysis
    status.textContent = t(message || (needsOutline
      ? side?.grid ? (language()==='en'?'Reconstructed from '+[front,side,back,top].filter(v=>v?.grid).length+' view silhouettes.':'已融合 '+[front,side,back,top].filter(v=>v?.grid).length+' 个方向的轮廓，重建近似外形。') : '请补充右侧面照片以生成空间外形。'
      : '预览使用所选结构和照片取色。'))
    if(activeAngle!=='front'&&cv&&!analysis?.profile) status.textContent+= ' '+t('当前角度轮廓不够清晰。')
    viewer.hidden = !!message;root.dataset.views=String([front,side,back,top].filter(v=>v?.grid).length)
    if (message) return
    const combined={...front,sideProfile:side?.profile,backProfile:back?.profile,masks:Object.fromEntries(Object.entries(views).filter(([k,v])=>v.analysis?.grid).map(([k,v])=>[k,v.analysis.grid]))}
    if (front?.topThickness&&side?.topThickness)combined.topThickness=(front.topThickness+side.topThickness)/2
    draft = photoItem(kind.value, combined, size, color.value, name.value.trim() || t('照片物品'))
    if (!studio) bindStudio()
    try{mesh = model(draft)}catch(error){draft=null;status.textContent=t('各角度轮廓不一致，请检查方向和裁切。');return}
    mesh.scale.set(size[0],size[2],size[1])
    root.dataset.ready='true';refreshSubmit()
    draw()
  }
  function cancelReview(){review.hidden=true;submit.hidden=false}
  function beginReview(){if(!draft||submit.disabled)return;reviewText.textContent=language()==='en'?'Place “'+(draft.name||t('照片物品'))+'” in '+room.selectedOptions[0].textContent+'? (Approximate model)':'將「'+(draft.name||t('照片物品'))+'」放入 '+room.selectedOptions[0].textContent+'？（近似模型）';submit.hidden=true;review.hidden=false;reviewConfirm.scrollIntoView({block:'nearest'});notify('review')}
  function commit() {
    if (!draft || submit.disabled || review.hidden) return
    const {type,...props} = draft
    props.name = name.value.trim() || t('照片物品')
    const didPlace=add(type,room.value,props)
    if(didPlace){placed=true;notify('placed')}else if(root.isConnected){status.textContent=t('目前空間不足，請調整尺寸後重試。');cancelReview()}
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
    views[activeAngle]={full:frame}
    if (!manualName && activeAngle==='front') name.value=t('照片物品')
    showSource(frame,activeAngle==='front');if(Object.values(views).every(v=>v.analysis?.grid))notify('image')
  }
  function setCrop(active) {
    cropping=active; cropStart=null; cropMark?.remove()
    original.classList.toggle('cropping',active)
    cropButton.textContent=t(active ? '取消裁剪' : '裁剪照片')
    help.textContent=t(active ? '在照片上拖出一个框，只保留要建模的物品。' : '点照片取色，拖动模型查看侧面和背面。')
  }
  function showSource(source,recolor=true) {
    cv=source
    setCrop(false)
    try { analysis=silhouette(cv) } catch { analysis={} }
    const context=cv.getContext('2d')
    const pixel=(x,y)=>'#'+[...context.getImageData(x,y,1,1).data].slice(0,3)
      .map(v=>v.toString(16).padStart(2,'0')).join('')
    const v=views[activeAngle]
    Object.assign(v,{cv,analysis})
    if(recolor && activeAngle==='front')color.value=analysis.color || pixel(cv.width>>1,cv.height>>1)
    cleanButton.textContent=t(v.maskSource?'恢复背景':'去除背景')
    tolerance.hidden=!v.maskSource
    refreshAngles()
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
      delete views[activeAngle].maskSource
      showSource(cut,activeAngle==='front');if(activeAngle==='front'&&draft)notify('configured')
    }
    resetCrop.hidden=cv===fullPhoto
    stage.hidden=false; help.hidden=false; cropTools.hidden=false
    update()
  }
  async function decode(chosen) {
    if (!chosen) return
    stopCamera()
    const ticket=++revision
    help.hidden=true; cropTools.hidden=true
    submit.disabled=true
    status.textContent=t('正在读取照片…')
    try {
      const decoded=await readPicture(chosen,560)
      if (ticket!==revision) return
      fullPhoto=decoded
      views[activeAngle]={full:decoded}
      if (!manualName && activeAngle==='front') name.value=chosen.name.replace(/\.[^.]+$/,'').slice(0,64)
      showSource(decoded,activeAngle==='front');if(Object.values(views).every(v=>v.analysis?.grid))notify('image')
    } catch (error) {
      if (ticket!==revision) return
      if (cv) {help.hidden=false;cropTools.hidden=false}
      update()
      status.textContent=t(error.name==='EncodingError' ? '无法解码图片，请选择 JPG、PNG 或 WebP。' : error.message)
    }
  }
  function useExample(){
    // A neutral, locally drawn practice image; explicitly not a private or real photograph.
    const make=(angle)=>{
      const sample=document.createElement('canvas');sample.width=360;sample.height=300
      const c=sample.getContext('2d');c.fillStyle='#f2efea';c.fillRect(0,0,360,300)
      c.fillStyle='#ae8768'
      if(angle==='front'||angle==='back'){
        c.fillRect(90,95,180,30);c.fillRect(93,125,22,132);c.fillRect(245,125,22,132)
      }else if(angle==='side'){
        c.fillRect(115,95,130,30);c.fillRect(118,125,19,132);c.fillRect(223,125,19,132)
      }else c.fillRect(90,90,180,130)
      return sample
    }
    for(const angle of ['front','side','back','top']){
      const frame=make(angle);views[angle]={full:frame,cv:frame,analysis:silhouette(frame)}
    }
    activeAngle='front';fullPhoto=views.front.full
    name.value=t('示範收納盒');showSource(fullPhoto);notify('image')

  }
  for (const f of [file,camera]) f.onchange = ()=>{decode(f.files[0]); f.value=''}
  zone.ondragover = e=>e.preventDefault()
  zone.ondrop = e=>{e.preventDefault(); decode(e.dataTransfer.files[0])}
  kind.onchange = ()=>{
    const defaults = (TYPES[variants[kind.value]?.[1] || kind.value] || TYPES.small)[1]
    dims.forEach((n,k)=>{if (!manualDims.has(k)) n.value = +(defaults[k]*100).toFixed(2)})
    update();if(draft)notify('configured')
  }
  dims.forEach((n,k)=>{n.oninput=()=>{manualDims.add(k);update()};n.onchange=()=>{if(draft)notify('configured')}})
  color.oninput = update
  name.oninput = ()=>{manualName = true}
  notify('opened')
}
