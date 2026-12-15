import { createOverviewWallSwitch, markSurveyWalls, styleOverviewWall } from './overview-walls.js'
import {bathShowerFixtureModel,removeLegacyShowerFitting,trimBathWallACBack} from './bath-shower-fixtures.js'
import {markLampShade,lampShadeBounds,lampShadeHit} from './lamp-shade.js'
import {raySupports} from './placement.js'
import {placementHitNormal,placementRingNormal,alignPlacementMarker} from './placement-marker.js'
import {downloadedCatalog,catalogEntries,catalogKey,applyCatalogTint} from './catalog.js'
import {CATALOG_THUMB_KEYS,CATALOG_THUMB_COLS} from './catalog-thumbs-map.js'
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { studioPreview, thumbnailRenderer } from './thumbnails.js'
import { model } from './models.js'
import { rugFinish } from './weave.js'
import { sampleFinish, softDetails } from './sample-finishes.js'
import { isLamp, surface, surfaces, surfacePlane, rugLifts, clamp, mounts, family } from './layout.js'
import { wallLightFallback } from './wall-light.js'
import { faceTool } from './face-tool.js'
import { movableFace } from './face-resize.js'
import { interaction } from './interactions.js'
import { installedPose, isRoomDoor } from './room-doors.js'
import { signedNumber } from './step-feedback.js'
import { inMovementRegion,edgeLookRate } from './walk.js'
import { wallDragFrame } from './wall-move.js'
import { cabinetPanels, cabinetPanel, doorOpen, panelMotion, panelYaw } from './cabinet-doors.js'
import { t } from './i18n.js'
import { walkingStation, verticalFov } from './room-view.js'
import { introPose, INTRO_DURATION } from './intro-camera.js'
import { showerModel } from './shower-model.js'
import { SHOWER_KEYS } from './shower-layout.js'
import { tapIntent,angularDelta } from './gesture-intent.js'
import { deskFanModel } from './desk-fan.js'
import { splitInputTemplates,reviseWindowUnits,roomCurtainModel } from './stock-mesh-revisions.js'
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export async function view(host, onPick, onDrag, onMeasure, asset, onRoom, isBatch, activate, walkControls, isSelected, onTurn) {
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6))
  renderer.setSize(100, 100, false)
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.shadowMap.enabled = true
  // Walking only moves the camera. Reuse the sun's shadow map until the room or furniture changes.
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.type = T.PCFShadowMap
  const cv = renderer.domElement
  cv.setAttribute('aria-label', '家居空间，可转动或选择家具')
  cv.tabIndex = 0
  host.prepend(cv)
  cv.addEventListener('contextmenu', e => e.preventDefault())
  cv.addEventListener('selectstart', e => e.preventDefault())
  const scene = new T.Scene(),
    env = new T.PMREMGenerator(renderer),
    studio = new RoomEnvironment(),
    envMap = env.fromScene(studio, 0.05)
  scene.environment = envMap.texture
  env.dispose()
  studio.dispose()
  const sky = new T.HemisphereLight(0xfffbef, 0xc5c1b0, 1.8),
    sun = new T.DirectionalLight(0xfff1dd, 2.1)
  sun.position.set(-3, 11, 5)
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.1, far: 30 })
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.normalBias = 0.012
  sun.shadow.bias = -0.0003
  scene.add(sky, sun)
  const wallLight = wallLightFallback()
  const shadowBudget = Math.max(1, Math.min(8, renderer.capabilities.maxTextures - 6))
  const ground = new T.Mesh(
    new T.PlaneGeometry(280, 280),
    new T.MeshStandardMaterial({ color: '#dddcd3', roughness: 1 })
  )
  wallLight.install(ground.material)
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.155
  ground.receiveShadow = true
  scene.add(ground)
  const ortho = new T.OrthographicCamera(-5, 5, 5, -5, 0.015, 180),
    eye = new T.PerspectiveCamera(69, 1, 0.028, 80)
  let cam = ortho,
    control
  const templates = new Map(),
    cache = new Map(),
    nodes = new Map(),
    lamps = new Map(),
    shells = new T.Group(),
    dynamic = new T.Group()
  scene.add(shells, dynamic)
  let mode = 'orbit',
    doc,
    focus = '',
    selection = '',
    selectedDoor = '',
    activeInteraction='',activeInteractionPanel='',interactionAnchor=null,
    mark,
    night = false,
    measure = false,
    measurePoints = [],
    ruler,
    customShell,
    fullShell,
    cutShell,
    cutWalls,
    frame = {width:10,height:10},
    walkingWidth = 83,
    planTurn = false,
    renderSize = null,
    backgroundKind = '',
    loadFull = null,
    switchOverviewWalls
  const layers = { walls: true, ceiling: false, lights: false }
  let pendingFrame = false
  function paint() {
    if (pendingFrame) return
    pendingFrame = true
    requestAnimationFrame(() => {
      pendingFrame = false
      let maps = 0
      for (const light of lamps.values()) {
        if (!light.visible) continue
        const cast = maps++ < shadowBudget
        if (light.castShadow !== cast) {
          light.castShadow = cast
          renderer.shadowMap.needsUpdate = true
        }
      }
      cam.updateMatrixWorld()
      faces.draw()
      if (renderSize) { renderer.setSize(...renderSize,false); renderSize = null }
      renderer.render(scene, cam)
      placeHandles()
      placeAction()
      placeRoomLabels()
    })
  }
  const labels = document.createElement('div')
  labels.className = 'planLabels'
  host.append(labels)
  function placeRoomLabels() {
    labels.hidden=mode!=='plan'||!!focus||!doc
    if(labels.hidden)return
    if(labels.children.length!==doc.rooms.length){
      labels.replaceChildren(...doc.rooms.map(()=>document.createElement('span')))
    }
    for(let k=0;k<doc.rooms.length;k++){
      const room=doc.rooms[k],[x,z,X,Z]=room.bounds
      const screen=V((x+X)/2,0,(z+Z)/2).project(cam)
      const label=labels.children[k]
      label.textContent=t(room.name)
      label.hidden=Math.abs(screen.x)>1||Math.abs(screen.y)>1
      label.style.left=(1+screen.x)*host.clientWidth/2+'px'
      label.style.top=(1-screen.y)*host.clientHeight/2+'px'
    }
  }
  const handles = document.createElement('div')
  handles.className = 'sceneHandles'
  host.append(handles)
  const faces = faceTool(host, scene, () => cam, onDrag, paint)
  const stretchStatus = document.createElement('button')
  stretchStatus.type='button'
  stretchStatus.className='stretchStatus'
  stretchStatus.hidden=true
  stretchStatus.onclick=()=>faces.setEnabled(false)
  host.append(stretchStatus)
  const tip = document.createElement('div')
  tip.className = 'sceneTip'
  tip.hidden = true
  const actionButton = document.createElement('button')
  actionButton.type = 'button'
  actionButton.className = 'sceneAction'
  actionButton.hidden = true
  actionButton.onclick = () => { if (activeInteraction) activate(activeInteraction,activeInteractionPanel) }
  host.append(tip, actionButton)
  function placeAction() {
    const item = doc?.items.find(i => i.id === activeInteraction)
    const action = interaction(item,activeInteractionPanel), object = nodes.get(activeInteraction)
    actionButton.hidden = !action || !object?.visible || measure || faces.enabled
    if (actionButton.hidden) return
    const panel=activeInteractionPanel&&object.getObjectByName(activeInteractionPanel)
    if(interactionAnchor?.id===activeInteraction){
      actionButton.textContent=t(action.label)
      const w=host.clientWidth,h=host.clientHeight,half=Math.max(42,actionButton.offsetWidth/2+8)
      const x=interactionAnchor.x*w,y=interactionAnchor.y*h,bh=actionButton.offsetHeight||36
      actionButton.style.left=clamp(x,half,Math.max(half,w-half))+'px'
      const top=interactionAnchor.touch?y-bh-17:y+13
      actionButton.style.top=clamp(top<6?y+15:top,6,Math.max(6,h-bh-8))+'px'
      return
    }
    const center = (isLamp(item)?lampPoint(item):new T.Box3().setFromObject(panel||object).getCenter(V())).project(cam)
    if (center.z < -1 || center.z > 1 || Math.abs(center.x)>1 || Math.abs(center.y)>1) {
      actionButton.hidden = true
      return
    }
    actionButton.textContent = t(action.label)
    const half=Math.min(host.clientWidth/2,Math.max(48,actionButton.offsetWidth/2+8))
    actionButton.style.left = clamp((1 + center.x) * host.clientWidth / 2, half, host.clientWidth - half) + 'px'
    const bounds=panel||isLamp(item)?null:projectedBox(item)
    const bottom=bounds ? (1-bounds.minY)*host.clientHeight/2 : (1-center.y)*host.clientHeight/2+(isLamp(item)?0:46)
    actionButton.style.top = clamp(bottom+12,55,host.clientHeight-74)+'px'
  }
  const grips = []
  for (const [action, text] of [
    ['rotate', '旋转'],
    ['scale', '缩放'],
    ['stretch', '单面拉伸'],
    ['move', '移动'],
  ]) {
    const b = document.createElement('button')
    b.type = 'button'
    b.dataset.action=action
    b.title = action==='stretch' ? t('单面拉伸') : t(action === 'move' ? '拖动物品' : '拖动以' + text + '家具')
    b.ariaLabel=b.title
    if(action==='stretch'){
      b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h11v12H3z M9 6v12 M13 12h8m-3-3 3 3-3 3"/></svg>'
      b.setAttribute('aria-pressed','false')
      b.onclick=()=>faces.setEnabled(!faces.enabled)
    } else b.textContent = action === 'rotate' ? '⟳' : action === 'move' ? '✥' : '⤢'
    handles.append(b)
    grips.push(b)
    b.style.touchAction = 'none'
    if(action==='stretch')continue
    let start = null
    b.onpointerdown = (e) => {
      if (!selection || e.button!==0) return
      faces.setEnabled(false)
      const i = doc.items.find((o) => o.id === selection)
      const box = new T.Box3().setFromObject(nodes.get(i.id)),
        p = box.getCenter(V()).project(cam),
        rect = cv.getBoundingClientRect()
      const cx = rect.left + ((p.x + 1) * rect.width) / 2,
        cy = rect.top + ((1 - p.y) * rect.height) / 2
      start = {
        id: i.id,
        planeY: i.y,
        wall: action==='move'?wallGrab(e,i):null,
        grab: action === 'move' ? point(e, i.y) : null,
        originalX: i.x,
        originalZ: i.z,
        cx,
        cy,
        x: e.clientX,
        y: e.clientY,
        r: Math.max(15, Math.hypot(e.clientX - cx, e.clientY - cy)),
        a: Math.atan2(e.clientY - cy, e.clientX - cx),turn:0,
      }
      b.setPointerCapture(e.pointerId)
      onDrag('begin', i.id, e.pointerType)
      e.preventDefault()
    }
    b.onpointermove = (e) => {
      if (!start) return
      const { id, cx, cy, a, r } = start
      if (action === 'move') {
        const update=cursor=>{
          if(!start)return
          if(start.wall){moveWall(cursor,start.wall,id,true);return}
          const p=point(cursor,start.planeY)
          if(p&&start.grab)onDrag('move',id,start.originalX+p.x-start.grab.x,start.originalZ+p.z-start.grab.z,null)
        }
        update(e);trackEdge(e,update)
        return
      }
      const next=Math.atan2(e.clientY-cy,e.clientX-cx)
      start.turn+=angularDelta(a,next);start.a=next
      const angle=start.turn
      const factor = clamp(Math.hypot(e.clientX - cx, e.clientY - cy) / r, 0.15, 5)
      onDrag(action, id, action === 'rotate' ? angle : factor)
    }
    b.onpointerup = () => {
      if(action==='move')stopEdgeLook()
      const hadStart=!!start
      start=null
      if (hadStart) onDrag('end')
    }
    b.onpointercancel = b.onlostpointercapture = () => {
      if(action==='move')stopEdgeLook()
      const hadStart=!!start
      start=null
      if (hadStart) onDrag('cancel')
    }
  }
  function rotationGuide(held,entered){
    const b=grips[0];b.classList.toggle('quarterSnap',held)
    if(entered){b.classList.remove('quarterPulse');void b.offsetWidth;b.classList.add('quarterPulse')}
    if(!held)b.classList.remove('quarterPulse')
  }
  function projectedBox(item) {
    item=installedPose(doc,item)
    const [w,d,h]=item.size,rotation=item.angle*Math.PI/180
    const center=V(item.x,item.y+(lifts.get(item.id)||0)+h/2,item.z), pts=[]
    for(const x of [-w/2,w/2])for(const y of [-h/2,h/2])for(const z of [-d/2,d/2]){
      const p=V(x,y,z).applyAxisAngle(V(0,1,0),rotation).add(center).project(cam)
      if(p.z>=-1&&p.z<=1)pts.push(p)
    }
    if(!pts.length)return null
    return {minX:Math.min(...pts.map(p=>p.x)),maxX:Math.max(...pts.map(p=>p.x)),
      minY:Math.min(...pts.map(p=>p.y)),maxY:Math.max(...pts.map(p=>p.y))}
  }
  function placeHandles() {
    const o=nodes.get(selection),i=doc?.items.find(x=>x.id===selection)
    const active=faces.enabled
    stretchStatus.hidden=!active
    stretchStatus.textContent=t('单面拉伸：选择一个面，再拖动箭头')+'  ×'
    stretchStatus.ariaLabel=t('退出单面拉伸')
    handles.hidden=!o||!o.visible||!i||i.fixed||measure||isBatch?.()
    if(handles.hidden)return
    const bounds=projectedBox(i)
    if(!bounds||bounds.maxX<-1||bounds.minX>1||bounds.maxY<-1||bounds.minY>1){
      handles.hidden=true;return
    }
    const w=host.clientWidth,h=host.clientHeight
    const compact=matchMedia('(pointer:coarse),(max-width:820px)').matches
    const step=compact?(w>h?39:45):37
    const x=clamp((1+bounds.maxX)*w/2+16,26,w-26)
    grips[0].hidden=i.mount==='wall'
    grips[2].hidden=!faces.available()
    grips[2].setAttribute('aria-pressed',String(active))
    grips[2].title=grips[2].ariaLabel=t(active?'退出单面拉伸':'单面拉伸')
    grips[3].hidden=i.type!=='rug'&&i.mount!=='wall'
    const visible=grips.filter(b=>!b.hidden)
    let minY=60,maxEnd=h-85
    if(compact){
      const stage=host.getBoundingClientRect()
      const draft=document.getElementById('draftBar'),bar=document.getElementById('selectionBar')
      if(draft?.getClientRects().length)minY=Math.max(minY,draft.getBoundingClientRect().bottom-stage.top+25)
      if(bar?.getClientRects().length)maxEnd=Math.min(maxEnd,bar.getBoundingClientRect().top-stage.top-24)
    }
    const y=clamp((1-bounds.maxY)*h/2,minY,Math.max(minY,maxEnd-step*(visible.length-1)))
    const roomForStack=maxEnd-minY>=step*(visible.length-1)
    visible.forEach((button,k)=>{
      button.style.left=(roomForStack?x:clamp(x-step*(visible.length-1)/2,26,Math.max(26,w-26-step*(visible.length-1)))+k*step)+'px'
      button.style.top=(roomForStack?y+k*step:clamp((1-bounds.maxY)*h/2,minY,Math.max(minY,maxEnd)))+'px'
    })
  }

  function controls() {
    control?.dispose()
    control = new OrbitControls(cam, cv)
    control.enabled = mode !== 'inside'
    control.minZoom = 0.35
    control.maxZoom = 12
    control.maxPolarAngle = mode==='plan' ? Math.PI : Math.PI / 2.03
    control.enableRotate = mode === 'orbit'
    control.enablePan = mode !== 'inside'
    control.enableZoom = mode !== 'inside'
    control.touches.ONE = mode === 'plan' ? T.TOUCH.PAN : T.TOUCH.ROTATE
    control.addEventListener('change', paint)
  }
  function size() {
    if (!doc) return
    const w = host.clientWidth,
      h = host.clientHeight
    if (w < 1 || h < 1) return
    const a = w / h
    const base = Math.max(frame.height,frame.width/a)*1.09
    ortho.left = (-base * a) / 2
    ortho.right = (base * a) / 2
    ortho.top = base / 2
    ortho.bottom = -base / 2
    ortho.updateProjectionMatrix()
    eye.aspect = a
    eye.fov = verticalFov(walkingWidth,a)
    eye.updateProjectionMatrix()
    const current = renderer.getSize(new T.Vector2())
    renderSize = current.x === w && current.y === h ? null : [w,h]
    paint()
  }
  function fit(room = focus, detail = '') {
    stopTutorialCamera()
    resetStance()
    faces.setEnabled(false)
    clearRejected()
    renderer.shadowMap.needsUpdate = true
    focus = room
    const list = doc.rooms.filter((r) => !room || r.id === room)
    if (!list.length) return
    const l = Math.min(...list.map((r) => r.bounds[0])),
      n = Math.min(...list.map((r) => r.bounds[1])),
      r = Math.max(...list.map((r) => r.bounds[2])),
      s = Math.max(...list.map((r) => r.bounds[3])),
      cx = (l + r) / 2,
      cz = (n + s) / 2
    renderer.clippingPlanes =
      room && mode !== 'inside'
        ? [
            new T.Plane(V(1, 0, 0), -l + 0.055),
            new T.Plane(V(-1, 0, 0), r + 0.055),
            new T.Plane(V(0, 0, 1), -n + 0.055),
            new T.Plane(V(0, 0, -1), s + 0.055),
          ]
        : []
    for (const item of doc.items) refreshItem(item)
    if (mode === 'inside') {
      const active = doc.rooms.find(q => q.id === room) || doc.rooms[0]
      const station = walkingStation(doc,active,detail)
      eye.up.set(0,1,0)
      walkingWidth = station.width
      eye.position.set(...station.eye)
      lookAt(...station.target)
      standingEye = eye.position.y
    } else {
      const height = mode === 'plan' ? 0 : Math.max(...list.map(q=>q.height))
      const previousUp=cam.up.clone()
      if(mode==='plan')cam.up.set(planTurn?1:0,0,planTurn?0:-1)
      else cam.up.set(0,1,0)
      if(!cam.up.equals(previousUp))controls()
      control.target.set(cx, height*.37, cz)
      const orbitOffset = room === 'living' ? V(-3.5,9.9,-3.8) : V(-3,12.3,5)
      cam.position.copy(control.target).add(mode === 'plan' ? V(0,16,.0001) : orbitOffset)
      cam.zoom = 1
      control.update()
      cam.updateMatrixWorld(true)
      const inverse = cam.quaternion.clone().invert()
      let halfW = 0, halfH = 0
      for (const x of [l,r]) for (const y of [0,height]) for (const z of [n,s]) {
        const p = V(x,y,z).sub(control.target).applyQuaternion(inverse)
        halfW = Math.max(halfW,Math.abs(p.x)); halfH = Math.max(halfH,Math.abs(p.y))
      }
      frame = {width:2*halfW+.12,height:2*halfH+.12}
    }
    size()
  }
  let yaw = 0,
    pitch = -0.12
  let standingEye = 1.58, crouched = false, jumpStart = null, stanceFrame = 0, eyeOffset = 0, lastStance = 0
  function updateCrouch() {
    const b = document.getElementById('crouch')
    b.setAttribute('aria-pressed', String(crouched))
    b.textContent = t(crouched ? '站起' : '蹲下/坐下')
  }
  function resetStance() {
    cancelAnimationFrame(stanceFrame)
    stanceFrame = 0
    crouched = false
    jumpStart = null
    eyeOffset = 0
    updateCrouch()
  }
  function stance(action) {
    if (mode !== 'inside') return
    const now = performance.now()
    if (action === 'crouch') { crouched = !crouched; updateCrouch() }
    else if (jumpStart === null) jumpStart = now
    if (!stanceFrame) { lastStance = now; stanceFrame = requestAnimationFrame(animateStance) }
  }
  function animateStance(now) {
    const target = crouched ? -.58 : 0
    const dt = Math.max(0,(now - lastStance) / 1000)
    lastStance = now
    eyeOffset += clamp(target - eyeOffset, -dt*2.2, dt*2.2)
    const elapsed = jumpStart === null ? 0 : (now-jumpStart)/1000
    const rise = Math.max(0, 2.7*elapsed - 4.905*elapsed*elapsed)
    if (elapsed > .55) jumpStart = null
    const ceiling = doc.rooms.find(r => r.id === focus)?.height || 2.6
    eye.position.y = clamp(standingEye + eyeOffset + rise, .15, Math.max(.15,ceiling-.12))
    paint()
    stanceFrame = jumpStart !== null || eyeOffset !== target ? requestAnimationFrame(animateStance) : 0
  }
  function lookAt(x, y, z) {
    const v = V(x, y, z).sub(eye.position)
    yaw = Math.atan2(v.x, -v.z)
    pitch = Math.atan2(v.y, Math.hypot(v.x, v.z))
    look()
  }
  function look() {
    eye.rotation.order = 'YXZ'
    eye.rotation.y = -yaw
    eye.rotation.x = pitch
    paint()
  }
  let tutorialCameraFrame=0,tutorialCameraMoving=false
  function stopTutorialCamera(){
    cancelAnimationFrame(tutorialCameraFrame);tutorialCameraFrame=0;tutorialCameraMoving=false
  }
  function tutorialFocus(ids,kind='practice'){
    stopTutorialCamera()
    const items=(Array.isArray(ids)?ids:[ids]).map(id=>doc?.items.find(i=>i.id===id)).filter(i=>i&&nodes.get(i.id)?.visible)
    if(!items.length||mode==='plan')return
    const box=new T.Box3()
    for(const i of items){
      const obj=nodes.get(i.id)
      box.union(isLamp(i)?lampShadeBounds(obj,i)||new T.Box3().setFromObject(obj):new T.Box3().setFromObject(obj))
    }
    if(box.isEmpty())return
    const center=box.getCenter(V()),dim=box.getSize(V()),r=doc.rooms.find(r=>r.id===items[0].room)
    if(!r)return
    const [l,n,R,S]=r.bounds,interior=V((l+R)/2-center.x,0,(n+S)/2-center.z)
    if(interior.lengthSq()<.015)interior.set(-1,0,-1)
    interior.normalize()
    const ms=matchMedia('(prefers-reduced-motion: reduce)').matches?0:640,start=performance.now()
    let draw
    if(mode==='inside'){
      // Aim the view at the actual shade. Stand inside the same room rather
      // than advancing through a wall or peering from behind the lamp.
      const target=center.clone(),end=center.clone().addScaledVector(interior,1.4)
      end.x=clamp(end.x,l+.20,R-.20);end.z=clamp(end.z,n+.20,S-.20);end.y=clamp(center.y+.03,.90,1.60)
      const from=eye.position.clone(),a=eye.quaternion.clone(),temp=eye.clone()
      temp.position.copy(end);temp.lookAt(target);const to=temp.quaternion.clone()
      draw=k=>{eye.position.lerpVectors(from,end,k);eye.quaternion.slerpQuaternions(a,to,k);eye.updateMatrixWorld(true)}
      standingEye=end.y
    }else{
      // A low three-quarter angle from the room's open side shows the actual
      // door leaf/front. For the practice objects, use a higher angle with ample floor.
      let dir=interior.clone()
      if(kind==='door'){
        // View the bedroom from its open front-left corner, with the bed
        // and window behind the whole swinging leaf (not edge-on).
        if(items[0].id==='fixed-14')dir.set(-.85,.58,1)
        else if(dim.x<dim.z*.45)dir.set(Math.sign(interior.x)||1,.45,.22*(Math.sign(interior.z)||1))
        else dir.set(.32*(Math.sign(interior.x)||1),.45,Math.sign(interior.z)||1)
      }else if(kind==='cabinet'){dir.y=.65;dir.z+=.12}
      else dir.set(-.42,2.30,-.70)
      dir.normalize()
      const startTarget=control.target.clone(),endTarget=center.clone()
      // Keep the target slightly below centre, with room for the coaching card.
      const aspect=Math.max(.35,host.clientWidth/Math.max(1,host.clientHeight))
      const viewHeight=Math.max(kind==='door'?3.45:kind==='cabinet'?1.35:2.25,dim.y*1.65,Math.max(dim.x,dim.z)*1.65/aspect)
      endTarget.y+=kind==='door'?.12:kind==='cabinet'?.10:.07
      if(kind==='door'&&items[0].id==='fixed-14'){endTarget.x-=aspect<.75?.10:.38;endTarget.z-=aspect<.75?.15:.55}
      const a=new T.Spherical().setFromVector3(ortho.position.clone().sub(startTarget)),b=new T.Spherical().setFromVector3(dir.multiplyScalar(Math.max(4,a.radius)))
      const delta=Math.atan2(Math.sin(b.theta-a.theta),Math.cos(b.theta-a.theta)),zoom=ortho.zoom,endZoom=clamp((ortho.top-ortho.bottom)/viewHeight,.5,5.5)
      draw=k=>{
        control.target.lerpVectors(startTarget,endTarget,k)
        ortho.position.copy(control.target).add(V().setFromSpherical(new T.Spherical(a.radius+(b.radius-a.radius)*k,a.phi+(b.phi-a.phi)*k,a.theta+delta*k)))
        ortho.zoom=zoom+(endZoom-zoom)*k;ortho.updateProjectionMatrix();control.update();ortho.updateMatrixWorld(true)
      }
    }
    tutorialCameraMoving=true
    function tick(now){
      const t=ms?Math.min(1,(now-start)/ms):1,k=t*t*(3-2*t)
      draw(k);paint()
      if(t<1)tutorialCameraFrame=requestAnimationFrame(tick)
      else{
        tutorialCameraFrame=0;tutorialCameraMoving=false
        if(mode==='inside'){
          // Match the walking controller to the animated view.
          const v=eye.getWorldDirection(V());yaw=Math.atan2(v.x,-v.z);pitch=Math.asin(clamp(v.y,-1,1));look()
        }
      }
    }
    tutorialCameraFrame=requestAnimationFrame(tick)
  }
  function walk(side, forward, turn = 0) {
    if (mode !== 'inside') return
    stopTutorialCamera()
    // Translate along the heading halfway through this frame when walking and turning together.
    const heading = yaw + turn / 2
    yaw += turn
    eye.rotation.y = -yaw
    eye.position.x += side * Math.cos(heading) + forward * Math.sin(heading)
    eye.position.z += side * Math.sin(heading) - forward * Math.cos(heading)
    const here = doc.rooms.find((r) => {
      const [x, z, X, Z] = r.bounds
      return (
        eye.position.x >= x && eye.position.x <= X && eye.position.z >= z && eye.position.z <= Z
      )
    })
    if (here && here.id !== focus) {
      focus = here.id
      onRoom?.(focus)
    }
    paint()
  }
  const load = async (name) => {
    const bytes = await asset(name)
    const model = await new GLTFLoader().parseAsync(bytes, '')
    if (name === 'walls.glb') {
      const shell = model.scene.children.find(object => object.name === 'shell')
      if (shell) markSurveyWalls(shell, model.parser.associations)
    }
    return model.scene
  }
  function prep(obj) {
    obj.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = !o.material.transparent
        o.receiveShadow = true
        o.material.shadowSide = T.DoubleSide
        wallLight.install(o.material)
      }
    })
    return obj
  }
  const cut = await load('home.glb')
  for (const o of [...cut.children]) {
    if (o.name === 'shell') {
      removeLegacyShowerFitting(o);cutShell = prep(o)
      shells.add(o)
    } else if (o.name === 'architecture') {
      reviseWindowUnits(o);trimBathWallACBack(o)
      cutWalls = prep(o)
      shells.add(o)
    } else {
      templates.set(o.name, o)
      o.removeFromParent()
    }
  }
  // Only the independent detail editor downloads the optional CC0 catalog.
  let catalogReady=false
  if(document.documentElement.dataset.welcomeLayout==='refined')try{
    const catalog=await load('cozy-model-preview/catalog.glb')
    for(const o of [...catalog.children]){
      const bounds=new T.Box3().setFromObject(o),dim=bounds.getSize(V()),center=bounds.getCenter(V()),name=o.name
      const root=new T.Group(),normalized=new T.Group();root.name=name
      normalized.scale.set(1/dim.x,1/dim.y,1/dim.z)
      normalized.position.set(-center.x/dim.x,-bounds.min.y/dim.y,-center.z/dim.z)
      normalized.add(o);root.add(normalized);templates.set(name,root)
    }
    catalogReady=true
  }catch(error){console.warn('Optional furniture kit unavailable',error)}
  // Replace just the old single-leaf shower template with the two-track mesh.
  templates.set('fixed-6',showerModel())
  templates.set('bath-heater',bathShowerFixtureModel())
  templates.set('bed-fan',deskFanModel())
  splitInputTemplates(templates)
  function shellVisible() {
    renderer.shadowMap.needsUpdate = true
    // With walls enabled, use the same surveyed full-height shell as the
    // interior (no roof, unless selected). Do not stack cutaway/floor meshes
    // over it. Walls off and the 2D plan retain their existing cutaway.
    const fullVisible=!!fullShell&&(mode==='inside'||(mode==='orbit'&&layers.walls))
    if (cutShell) cutShell.visible = doc.kind === 'sample' && !fullVisible
    if (cutWalls) cutWalls.visible = cutShell.visible && (mode !== 'orbit' || layers.walls)
    if (fullShell) {
      fullShell.visible = doc.kind === 'sample'
      switchOverviewWalls?.(fullVisible && mode === 'orbit')
      fullShell.traverse(o => o.layers.set(fullVisible ? 0 : 2))
    }
  }
  function dispose(root) {
    if (!root) return
    root.traverse((o) => {
      if (o.isMesh || o.isLine) {
        if (!o.userData.shared) o.geometry.dispose()
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) m?.dispose()
      }
    })
    root.removeFromParent()
  }
  let shadowWalls
  let ceilingGroup
  function ceilings() {
    if (ceilingGroup) dispose(ceilingGroup)
    ceilingGroup = null
    const roof = mode === 'inside' || (mode === 'orbit' && layers.ceiling)
    const guides = mode === 'orbit' && layers.lights
    if (!roof && !guides) return
    ceilingGroup = new T.Group()
    for (const r of doc.rooms) {
      const [x, z, X, Z] = r.bounds
      if (roof) {
        const translucent = mode === 'orbit'
        const ceiling = new T.Mesh(
          new T.BoxGeometry(X - x, 0.045, Z - z),
          new T.MeshStandardMaterial({
            color: '#eeeae1', roughness: 0.94, transparent: translucent,
            opacity: translucent ? 0.22 : 1, depthWrite: !translucent,
          })
        )
        ceiling.position.set((x + X) / 2, r.height + 0.0225, (z + Z) / 2)
        ceiling.receiveShadow = !translucent
        wallLight.install(ceiling.material)
        ceilingGroup.add(ceiling)
      }
      if (guides) {
        const y = r.height - 0.01
        const lines = new T.LineSegments(
          new T.BufferGeometry().setFromPoints([V(x,y,z), V(X,y,Z), V(X,y,z), V(x,y,Z)]),
          new T.LineDashedMaterial({ color: '#527764', dashSize: 0.08, gapSize: 0.06, transparent: true, opacity: 0.7 })
        )
        lines.computeLineDistances()
        ceilingGroup.add(lines)
      }
    }
    shells.add(ceilingGroup)
  }
  function custom(shadowOnly = false) {
    if (!shadowOnly) {
      ceilings()
      if (shadowWalls) dispose(shadowWalls)
      shadowWalls = null
    }
    if (!shadowOnly && customShell) { dispose(customShell); customShell = null }
    if (doc.kind !== 'custom') return
    const walls = new T.Group()
    if (shadowOnly) shadowWalls = walls
    else customShell = walls
    const block = (x, y, z, w, h, d, color, isWall = false) => {
      const material = new T.MeshStandardMaterial({ color })
      const seeThrough = isWall && !shadowOnly && mode === 'orbit'
      if (seeThrough) styleOverviewWall(material)
      const o = new T.Mesh(new T.BoxGeometry(w, h, d), material)
      o.position.set(x, y, z)
      o.receiveShadow = true
      o.castShadow = !seeThrough
      wallLight.install(o.material)
      if (shadowOnly) o.layers.set(2)
      walls.add(o)
    }
    for (const r of doc.rooms) {
      const [x, z, X, Z] = r.bounds,
        w = X - x,
        d = Z - z,
        h = shadowOnly || mode === 'inside' ||(mode==='orbit'&&layers.walls) ? r.height : mode === 'plan' ? 0.07 : 0.5
      block((x + X) / 2, -0.04, (z + Z) / 2, w, 0.08, d, '#c9a988')
      if (!shadowOnly && mode === 'orbit' && !layers.walls) continue
      const openings = r.openings ?? [{ side: 2, t: 0.5, kind: 'door', width: 0.78 }]
      for (let side = 0; side < 4; side++) {
        const alongX = side % 2 === 0,
          length = alongX ? w : d
        const wall = (a, b, base, head, color = '#e8e4d9', thick = 0.055) => {
          if (b - a < 0.001 || head - base < 0.001) return
          const mid = (a + b) / 2
          block(
            alongX ? x + mid : side === 1 ? X : x,
            (head + base) / 2,
            alongX ? (side === 0 ? z : Z) : z + mid,
            alongX ? b - a : thick,
            head - base,
            alongX ? thick : b - a,
            color,
            head - base > 0.025
          )
        }
        let prev = 0
        for (const cut of openings.filter((o) => o.side === side).sort((a, b) => a.t - b.t)) {
          const width = Math.min(length, cut.width || 0.8),
            center = clamp(cut.t * length, width / 2, length - width / 2),
            lo = Math.max(prev, center - width / 2),
            hi = center + width / 2
          wall(prev, lo, 0, h)
          if (cut.kind === 'door') {
            wall(lo, hi, Math.min(2.03, h), h)
            wall(lo, hi, 0, 0.009, '#97795b')
          } else {
            const sill = Math.min(0.84, r.height * 0.4),
              head = Math.min(2.1, r.height - 0.08)
            wall(lo, hi, 0, Math.min(h, sill))
            wall(lo, hi, Math.min(head, h), h)
            if (shadowOnly || mode === 'inside') wall(lo, hi, sill, head, '#bbd0ce', 0.018)
            else wall(lo, hi, h, h + 0.022, '#88a9ad')
          }
          prev = Math.max(prev, hi)
        }
        wall(prev, length, 0, h)
      }
    }
    shells.add(walls)
    if (!shadowOnly && mode !== 'inside') custom(true)
  }
  async function setMode(m, detail = '') {
    cancel()
    if (document.pointerLockElement === cv) document.exitPointerLock()
    active.clear()
    faces.setEnabled(false)
    tip.hidden = true
    if(m==='plan' && mode!=='plan')planTurn=!focus&&host.clientWidth>host.clientHeight*1.2
    mode = m
    cam = m === 'inside' ? eye : ortho
    controls()
    ensureFullShell()
    shellVisible()
    custom()
    fit(focus,detail)
    highlight(selection)
  }
  function ensureFullShell() {
    if (doc.kind === 'sample' && !loadFull) {
      loadFull = load('walls.glb')
        .then((root) => {
          const shell=root.children.find(o=>o.name==='shell');reviseWindowUnits(shell);trimBathWallACBack(shell);removeLegacyShowerFitting(shell);fullShell=prep(shell)
          switchOverviewWalls = createOverviewWallSwitch(fullShell, wallLight.install)
          shells.add(fullShell)
          shellVisible()
          paint()
        })
        .catch(() => {
          loadFull = null
        })
    }
  }
  async function prepareInterior() {
    ensureFullShell()
    if(loadFull) await loadFull
  }
  async function playIntro(roomId, detail, {signal, onReady, onProgress}) {
    await prepareInterior()
    if(signal.aborted) return
    const destination=doc.rooms.find(r=>r.id===roomId)||doc.rooms[0]
    const station=walkingStation(doc,destination,detail)
    const originalLayers={...layers}
    cancel()
    control.enabled=false
    faces.setEnabled(false)
    active.clear()
    mode='orbit';cam=eye;focus=''
    renderer.clippingPlanes=[]
    Object.assign(layers,{walls:true,ceiling:false,lights:false})
    shellVisible();custom()
    for(const i of doc.items)refreshItem(i)
    eye.up.set(0,1,0)
    size()
    const apply = progress => {
      const aspect=Math.max(.25,host.clientWidth/Math.max(1,host.clientHeight))
      const pose=introPose(doc.rooms,destination,station,aspect,progress)
      if(pose.inside && mode!=='inside'){
        mode='inside';shellVisible();custom()
        for(const i of doc.items)refreshItem(i)
      }
      eye.position.set(...pose.position)
      eye.aspect=aspect;eye.fov=pose.fov;eye.updateProjectionMatrix()
      // Use the normal camera look routine, so the final user-controlled yaw/pitch agrees.
      lookAt(...pose.target)
      onProgress?.(progress,pose.inside)
    }
    try {
      apply(0)
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
      if(signal.aborted)return
      onReady?.()
      await new Promise(resolve=>{
        let first, frameId
        const done=()=>{cancelAnimationFrame(frameId);signal.removeEventListener('abort',done);resolve()}
        const tick=now=>{
          if(signal.aborted){done();return}
          first??=now
          const progress=Math.min(1,(now-first)/INTRO_DURATION)
          apply(progress)
          if(progress===1)done()
          else frameId=requestAnimationFrame(tick)
        }
        signal.addEventListener('abort',done,{once:true})
        frameId=requestAnimationFrame(tick)
      })
    } finally {
      Object.assign(layers,originalLayers)
      mode='inside';cam=eye;focus=destination.id
      controls();shellVisible();custom();fit(destination.id,detail);highlight(selection)
    }
  }
  const sliding=new Map()
  let slideFrame=0
  function animateSlides(now){
    slideFrame=0
    for(const [part,m] of sliding){
      const progress=Math.max(0,Math.min(1,(now-m.time)/260)),ease=progress*progress*(3-2*progress)
      part.position.lerpVectors(m.start,m.target,ease)
      if(progress>=1)sliding.delete(part)
    }
    renderer.shadowMap.needsUpdate=true;paint()
    if(sliding.size)slideFrame=requestAnimationFrame(animateSlides)
  }
  function moveShowerPart(part,target){
    const previous=part.userData.slideTarget
    if(!previous){part.position.copy(target);part.userData.slideTarget=target.toArray();return}
    if(target.equals(V(...previous)))return
    part.userData.slideTarget=target.toArray()
    sliding.set(part,{start:part.position.clone(),target,time:performance.now()})
    if(!slideFrame)slideFrame=requestAnimationFrame(animateSlides)
  }
  function refreshItem(i) {
    const signature = JSON.stringify([i.asset || i.type, i.color, i.catalogPalette, i.profile, i.sideProfile, i.photoMasks, i.photoShape, i.topThickness, i.fixtureStyle])
    let o = nodes.get(i.id)
    if (o && cache.get(i.id) !== signature) {
      dispose(o)
      nodes.delete(i.id)
      o = null
    }
    if (!o) {
      const source = templates.get(i.asset)
      if(i.curtain&&['bed-curtain','closet-curtain'].includes(i.asset)){o=roomCurtainModel(i)}
      else if (source && i.type !== 'plant') {
        o = source.clone(true)
        o.traverse((m) => {
          if (m.isMesh && !m.userData.protectedKeys) {
            m.material = m.material.clone()
            m.userData.shared = true
            if(i.color && i.asset==='living-piano'){
              // The dark original primitive contains both casing and black keys.
              // Split by the measured key-zone; keep white keys/pedals unchanged.
              if(m.material.color.r<.045&&m.material.color.g<.045){
                const keyMaterial=m.material.clone(),caseMaterial=m.material
                const g=m.geometry.clone(),p=g.attributes.position,index=g.index
                const n=index?.count||p.count;g.clearGroups()
                let run=0,previous=-1
                for(let q=0;q<n;q+=3){
                  let key=true
                  for(let j=0;j<3;j++){const k=index?index.getX(q+j):q+j;const x=p.getX(k),y=p.getY(k);if(x<-.115||x>-.025||y<.713||y>.741)key=false}
                  const kind=key?1:0
                  if(kind!==previous){if(previous>=0)g.addGroup(run,q-run,previous);run=q;previous=kind}
                }
                if(previous>=0)g.addGroup(run,n-run,previous)
                const a=g.index?g.index.array:Array.from({length:p.count},(_,i)=>i),by=[[],[]]
                for(const group of g.groups)by[group.materialIndex].push(...a.slice(group.start,group.start+group.count))
                g.clearGroups();g.setIndex(by[0]);const keys=g.clone();keys.setIndex(by[1])
                const part=new T.Mesh(keys,keyMaterial);m.add(part);part.userData.shared=false;part.userData.protectedKeys=true
                caseMaterial.color.set(i.color);m.geometry=g
                m.userData.shared=false;m.userData.pianoFinish=true
              }
            }else if(i.asset?.startsWith('kenney-'))applyCatalogTint(m,i.color,i.catalogPalette===true)
            else if(i.color)m.material.color.set(i.color)
            if (['living-tv-screen','living-monitor','closet-monitor'].includes(i.asset)) {
              m.geometry.computeBoundingBox()
              const bounds = m.geometry.boundingBox
              m.userData.screen = i.asset==='living-tv-screen' ? bounds.min.y > 0.129 && bounds.max.x - bounds.min.x > 0.7 : bounds.max.y-bounds.min.y>.15 && Math.max(bounds.max.x-bounds.min.x,bounds.max.z-bounds.min.z)>.30 && Math.min(bounds.max.x-bounds.min.x,bounds.max.z-bounds.min.z)<.045
            }
            if (i.asset === 'living-rug') rugFinish(m, i.color)
            else if(!m.userData.pianoFinish)sampleFinish(m,i.asset,i.color)
          }
        })
        softDetails(o,i.asset,i.color)
      } else o = model(i)
      if(isLamp(i))markLampShade(o,i)
      prep(o)
      o.userData.item = i.id
      dynamic.add(o)
      nodes.set(i.id, o)
      cache.set(i.id, signature)
    }
    const orig = i.type !== 'plant' && templates.has(i.asset) ? originals.get(i.asset) : null
    const [w, d, h] = orig?.size || [1, 1, 1]
    const posed=installedPose(doc,i)
    o.position.set(posed.x, posed.y + (lifts.get(i.id) || 0), posed.z)
    o.rotation.y = (posed.angle * Math.PI) / 180
    o.scale.set(i.size[0] / w, i.size[2] / h, i.size[1] / d)
    if (i.curtain&&['bed-curtain','closet-curtain'].includes(i.asset)){
      o.scale.set(1,1,1);o.getObjectByName('curtain-open').visible=!!i.open;o.getObjectByName('curtain-closed').visible=!i.open
    } else if (i.curtain) {
      const isLiving = i.asset === 'living-curtain'
      const width = i.open
        ? isLiving
          ? i.size[0]
          : Math.min(i.size[0], 0.3)
        : isLiving
          ? 1.326
          : i.size[0]
      const actual = i.open === undefined && isLiving ? i.size[0] : width
      o.scale.x = actual / w
      o.position.x = i.x + (i.size[0] - actual) / 2
    }
    const hideUpper = i.fixed && i.y > 1.12 && mode !== 'inside' && !(mode==='orbit'&&layers.walls)
    const doorOrCurtain = i.curtain || i.doorPaper || isRoomDoor(i) || i.doorMount
    const hideWallFitting = mode === 'orbit' && !layers.walls && doorOrCurtain
    o.visible =
      !i.stored &&
      !i.hidden &&
      !hideUpper && !hideWallFitting &&
      (mode === 'inside' || !focus || i.room === focus) &&
      (mode === 'inside' || i.mount !== 'ceiling' || selection === i.id || (mode === 'orbit' && layers.lights))
    if (i.cabinetDoors || (!i.asset && i.type === 'cabinet' && i.photoShape !== 'openShelf')) o.traverse(part => {
      if(part.name.startsWith('hinge-')||part.name.startsWith('slide-')){
        const panels=cabinetPanels(i)
        const open=panels.length ? panels.some(p=>p.key===part.name)&&doorOpen(i,part.name):i.open
        const move=panelMotion(i,part.name,open)
        if(move){
          part.userData.closedPosition ||= part.position.toArray()
          const target=V(...part.userData.closedPosition).add(V(...move))
          if(SHOWER_KEYS.includes(part.name))moveShowerPart(part,target)
          else part.position.copy(target)
        } else part.rotation.y=panelYaw(part.name,open)
      }
    })
    if (['living-tv-screen','living-monitor','closet-monitor'].includes(i.asset)) {
      o.traverse(m => {
        if (m.userData.screen) {
          m.material.emissive.set(i.powered ? '#6794b5' : '#000000')
          m.material.emissiveIntensity = i.powered ? 1.2 : 0
        }
      })
    }
    if (isLamp(i)) {
      let light = lamps.get(i.id)
      if (!light) {
        light = new T.PointLight()
        light.castShadow = true
        light.shadow.mapSize.set(512,512)
        light.shadow.camera.near = .025
        light.shadow.normalBias = .004
        light.shadow.bias = -.00012
        light.shadow.camera.layers.enable(2)
        scene.add(light)
        lamps.set(i.id, light)
      }
      light.visible =
        i.on && !i.hidden && !i.stored && (mode === 'inside' || !focus || i.room === focus)
      light.color.set(i.warm ? '#ffb575' : '#eff6ff')
      light.intensity = i.type === 'ceilingLamp' ? 13 : 5
      light.distance = i.type === 'ceilingLamp' ? 5 : 2.8
      light.decay = 2
      light.position.set(
        i.x,
        i.mount === 'ceiling' ? i.y - 0.09 : i.y + (lifts.get(i.id) || 0) + i.size[2] * 0.8,
        i.z
      )
      o.traverse((m) => {
        if (m.isMesh && m.material.emissive) {
          m.castShadow = false
          m.material.emissive.copy(light.color)
          m.material.emissiveIntensity = light.visible ? 0.28 : 0
        }
      })
    }
  }
  let originals = new Map(),
    lifts = new Map()
  function sync(d, original) {
    doc = d
    ensureFullShell()
    lifts = rugLifts(doc)
    if (original) originals = new Map(original.map((i) => [i.id, i]))
    const ids = new Set(d.items.map((i) => i.id))
    for (const [id, o] of nodes) {
      if (!ids.has(id)) {
        dispose(o)
        nodes.delete(id)
        cache.delete(id)
        if (lamps.has(id)) {
          lamps.get(id).shadow.dispose()
          lamps.get(id).removeFromParent()
          lamps.delete(id)
        }
      }
    }
    if (backgroundKind !== JSON.stringify([d.kind, d.rooms])) {
      backgroundKind = JSON.stringify([d.kind, d.rooms])
      wallLight.update(d)
      custom()
      shellVisible()
    }
    for (const i of d.items) refreshItem(i)
    highlight(selection)
    paint()
  }
  let groupMarks = []
  function highlightGroup(ids) {
    if (ids.length || ids.size) faces.setEnabled(false)
    for (const m of groupMarks) {
      m.geometry.dispose()
      m.material.dispose()
      m.removeFromParent()
    }
    groupMarks = []
    for (const id of ids) {
      const o = nodes.get(id)
      if (o?.visible) {
        const h = new T.BoxHelper(o, 0x6e8955)
        scene.add(h)
        groupMarks.push(h)
      }
    }
    paint()
  }

  // Transient local guide. Equal spacing follows the actual drag plane, not a
  // fixed global floor grid; it never participates in raycast or collision.
  let precisionGroup,precisionSignature
  const precisionFeedback=document.getElementById('precisionFeedback')
  let precisionTick
  function clearPrecisionGeometry(){
    if(precisionGroup)dispose(precisionGroup)
    precisionGroup=null;precisionSignature=null;paint()
  }
  function clearPrecisionGuide(){
    clearPrecisionGeometry()
    precisionTick?.cancel();precisionTick=null
    precisionFeedback.hidden=true
    precisionFeedback.classList.remove('blocked')
  }
  function precisionReadout(reading,assist,wall,blocked,changed){
    const axis=assist.axis==='x'?'横向锁定':assist.axis==='z'?(wall?'上下锁定':'纵向锁定'):''
    const title=[assist.step?t('吸附')+' '+Math.round(assist.step*100)+' cm':t('自由移动'),axis?t(axis):''].filter(Boolean).join(' · ')
    precisionFeedback.querySelector('.precisionFeedbackTitle').textContent=title
    const names=wall?['横向','上下']:['X','Z']
    reading.axes.forEach((v,k)=>{
      const row=precisionFeedback.querySelector(k===0?'#precisionReadingA':'#precisionReadingB')
      row.querySelector('.precisionAxisName').textContent=t(names[k])
      const grid=row.querySelector('.precisionGridCount')
      grid.hidden=v.grids===null
      grid.textContent=v.grids===null?'':signedNumber(v.grids)+' '+t('格')
      row.querySelector('.precisionCmCount').textContent=signedNumber(v.cm)+' cm'
    })
    precisionFeedback.querySelector('.precisionBlocked').hidden=!blocked
    precisionFeedback.querySelector('.precisionBlocked').textContent=t('位置受阻 · 保留最后合法位置')
    precisionFeedback.classList.toggle('blocked',blocked);precisionFeedback.hidden=false
    if(blocked){precisionTick?.cancel();precisionTick=null}
    if(changed&&!blocked&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&typeof precisionFeedback.animate==='function'){
      precisionTick?.cancel()
      precisionTick=precisionFeedback.animate([{boxShadow:'0 0 0 0 #d8f5cb00'},{boxShadow:'0 0 0 3px #d8f5cbb8'},{boxShadow:'0 0 0 0 #d8f5cb00'}],{duration:135})
    }
  }
  function precisionGuide(start,proposal,assist,wall){
    if(!assist.step&&!assist.axis){clearPrecisionGeometry();return}
    const k=JSON.stringify([proposal.id,proposal.x,proposal.y,proposal.z,assist.step,assist.axis,wall,mode])
    if(k===precisionSignature)return
    clearPrecisionGeometry();precisionSignature=k
    const f=wall?wallDragFrame(doc,start):null
    const a=f?V(f.tx,0,f.tz):V(1,0,0),b=wall?V(0,1,0):V(0,0,1)
    const origin=installedPose(doc,start),pos=installedPose(doc,proposal)
    const point=V(pos.x,pos.y+(wall?proposal.size[2]/2:.009)+(lifts.get(pos.id)||0),pos.z)
    const base=V(origin.x,origin.y+(wall?start.size[2]/2:.009)+(lifts.get(origin.id)||0),origin.z)
    // Grid follows the actual support elevation, including the case where an
    // item has moved onto a shelf; the relative X/Z origin is unchanged.
    if(!wall)base.y=point.y
    const span=wall?Math.max(proposal.size[0],proposal.size[2]):Math.max(proposal.size[0],proposal.size[1])
    const half=Math.min(.75,Math.max(.24,span*.55))
    precisionGroup=new T.Group()
    const segments=(pts,color,opacity,depthTest)=>{
      if(!pts.length)return
      const g=new T.BufferGeometry().setFromPoints(pts)
      const line=new T.LineSegments(g,new T.LineBasicMaterial({color,opacity,transparent:true,depthWrite:false,depthTest}))
      line.renderOrder=10;precisionGroup.add(line)
    }
    const offset=point.clone().sub(base),u=offset.dot(a),w=offset.dot(b)
    const at=(x,y)=>base.clone().addScaledVector(a,x).addScaledVector(b,y)
    if(assist.step){
      const minor=[],major=[],step=assist.step
      for(let n=Math.ceil((u-half)/step);n<=(u+half)/step;n++){
        const pts=n%5===0?major:minor
        pts.push(at(n*step,w-half),at(n*step,w+half))
      }
      for(let n=Math.ceil((w-half)/step);n<=(w+half)/step;n++){
        const pts=n%5===0?major:minor
        pts.push(at(u-half,n*step),at(u+half,n*step))
      }
      segments(minor,0x658b73,.14,false)
      segments(major,0x3b855d,.32,false)
    }
    if(assist.axis){
      const pts=assist.axis==='x'?
        [at(Math.min(0,u)-half,0),at(Math.max(0,u)+half,0)]:
        [at(0,Math.min(0,w)-half),at(0,Math.max(0,w)+half)]
      segments(pts,assist.axis==='x'?0x167e62:0x3d89b4,.9,false)
    }
    scene.add(precisionGroup)
    paint()
  }

  let rejected, rejectedTimer
  function clearRejected() {
    clearTimeout(rejectedTimer)
    if (!rejected) return
    dispose(rejected)
    rejected = null
    paint()
  }
  function reject(proposal) {
    clearRejected()
    rejected=new T.Group()
    for (const item of Array.isArray(proposal)?proposal:[proposal]) {
      if (!item?.size?.every(v=>Number.isFinite(v)&&v>0) || ![item.x,item.y,item.z,item.angle].every(Number.isFinite)) continue
      const geo=new T.BoxGeometry(item.size[0],item.size[2],item.size[1]),box=new T.Group()
      const fill=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xcf4639,transparent:true,opacity:.13,depthWrite:false}))
      const edge=new T.LineSegments(new T.EdgesGeometry(geo),new T.LineBasicMaterial({color:0xdb4235,depthTest:false}))
      edge.renderOrder=12;box.add(fill,edge)
      box.rotation.y=item.angle*Math.PI/180
      box.position.set(item.x,item.y+(lifts.get(item.id)||0)+item.size[2]/2,item.z)
      rejected.add(box)
    }
    if(!rejected.children.length){rejected=null;return}
    scene.add(rejected)
    rejectedTimer=setTimeout(clearRejected,3400)
    paint()
  }
  function highlight(id,panel) {
    if (id !== selection) {clearRejected();selectedDoor=''}
    if(panel!==undefined)selectedDoor=panel
    renderer.shadowMap.needsUpdate = true
    selection = id
    const item = doc?.items.find(i => i.id === id)
    selectedDoor=cabinetPanel(item,selectedDoor)?.key||''
    if (doc)
      for (const i of doc.items) {
        if (i.mount === 'ceiling' && nodes.has(i.id))
          nodes.get(i.id).visible =
            !i.stored &&
            !i.hidden &&
            (mode === 'inside' || ((!focus || i.room === focus) && (id === i.id || (mode === 'orbit' && layers.lights))))
      }
    faces.bind(nodes.get(id)?.visible && !item?.doorMount ? item : null, lifts.get(id) || 0, doc?.rooms.find(r => r.id === item?.room))
    if (mark) {
      mark.geometry.dispose()
      mark.material.dispose()
      mark.removeFromParent()
      mark = null
    }
    const o = nodes.get(id)
    if (o && o.visible) {
      const size = item.size
      const outline = new T.BoxGeometry(size[0],size[2],size[1])
      mark = new T.LineSegments(new T.EdgesGeometry(outline), new T.LineBasicMaterial({color:0xbd7145}))
      outline.dispose()
      mark.rotation.y = o.rotation.y
      mark.position.set(o.position.x,o.position.y+size[2]/2,o.position.z)
      scene.add(mark)
    }
    paint()
  }
  function lighting(v) {
    night = v
    sky.intensity = v ? 0.12 : 1.42
    sun.intensity = v ? 0.1 : 1.8
    scene.environmentIntensity = v ? 0.065 : 0.48
    scene.background = new T.Color(v ? '#252e34' : '#e8e8df')
    ground.material.color.set(v ? '#343b3c' : '#deded3')
    paint()
  }
  const ray = new T.Raycaster(),
    v2 = new T.Vector2()
  function hits(e, arr) {
    const b = cv.getBoundingClientRect()
    v2.set((2 * (e.clientX - b.left)) / b.width - 1, 1 - (2 * (e.clientY - b.top)) / b.height)
    ray.setFromCamera(v2, cam)
    return ray.intersectObjects(arr, true)
  }
  function objects(e) {
    const intersections = hits(
      e,
      [...nodes.values()].filter((o) => o.visible)
    )
      .map((hit) => {
        let a=hit.object,hinge
        while(a&&!a.userData.item){
          if(a.name.startsWith('hinge-')||a.name.startsWith('slide-'))hinge=a.name
          a=a.parent
        }
        return {
          id:a?.userData.item, hinge, mesh:hit.object,
          distance: hit.distance,
          p: hit.point,
          up:
            hit.face?.normal
              .clone()
              .applyNormalMatrix(new T.Matrix3().getNormalMatrix(hit.object.matrixWorld)).y || 0,
        }
      })
      .filter((h) => h.id)
    // In plan view a vertical fold can be narrower than a pixel. Pick its rail span.
    if (mode === 'plan') {
      for (const item of doc.items.filter((item) => item.curtain)) {
        const cloth = nodes.get(item.id)
        if (!cloth?.visible) continue
        const bounds = new T.Box3().setFromObject(cloth)
        bounds.expandByVector(V(0.012, 0, 0.025))
        const point = ray.ray.intersectBox(bounds, V())
        if (point) {
          intersections.push({
            id: item.id, p: point, distance: ray.ray.origin.distanceTo(point), up: 0,
          })
        }
      }
      intersections.sort((a, b) => a.distance - b.distance)
    }
    return intersections
  }
  function point(e, y) {
    hits(e, [])
    const p = V()
    return ray.ray.intersectPlane(new T.Plane(V(0, 1, 0), -y), p) ? p : null
  }
  function wallGrab(e,i){
    const f=wallDragFrame(doc,i)
    if(!f)return null
    const origin=V(f.x,f.y,f.z),plane=new T.Plane().setFromNormalAndCoplanarPoint(V(-f.tz,0,f.tx),origin)
    hits(e,[])
    const at=mode==='plan'?null:ray.ray.intersectPlane(plane,V())
    return {f,plane,at:at?.clone(),flat:point(e,f.y),startY:e.clientY,startX:e.clientX}
  }
  function moveWall(e,grab,id,handle=false){
    hits(e,[])
    const {f,plane,at,flat}=grab
    const p=at&&ray.ray.intersectPlane(plane,V())
    if(p){
      const d=p.sub(at)
      onDrag('wall',id,d.x*f.tx+d.z*f.tz,d.y)
      return
    }
    // Top-down view cannot project onto a vertical plane; preserve height for body
    // drags and use the dedicated move grip's vertical gesture to change height.
    const q=point(e,f.y)
    const along=q&&flat?(q.x-flat.x)*f.tx+(q.z-flat.z)*f.tz:0
    const units=(ortho.top-ortho.bottom)/(Math.max(1,cv.clientHeight)*ortho.zoom)
    onDrag('wall',id,along,handle?(grab.startY-e.clientY)*units:0)
  }
  let floatingPress = null
  let edgeFrame=0,edgePointer=null,edgeTime=0,edgeCallback=null
  function stopEdgeLook(){
    cancelAnimationFrame(edgeFrame);edgeFrame=0;edgePointer=null;edgeTime=0;edgeCallback=null
  }
  function turnAtEdge(now){
    edgeFrame=0
    if(mode!=='inside'||!edgeCallback||!edgePointer)return stopEdgeLook()
    const dt=Math.max(0,Math.min(.10,(now-edgeTime)/1000))
    edgeTime=now
    const [horizontal,vertical]=edgeLookRate(cv.getBoundingClientRect(),edgePointer.clientX,edgePointer.clientY)
    if(!horizontal&&!vertical)return stopEdgeLook()
    yaw+=horizontal*dt;pitch=clamp(pitch+vertical*dt,-1.48,1.48)
    look();eye.updateMatrixWorld()
    edgeCallback(edgePointer)
    edgeFrame=requestAnimationFrame(turnAtEdge)
  }
  function trackEdge(e,update=moveDragged){
    if(mode!=='inside'||matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const rates=edgeLookRate(cv.getBoundingClientRect(),e.clientX,e.clientY)
    if(!rates.some(Boolean))return stopEdgeLook()
    edgePointer={clientX:e.clientX,clientY:e.clientY};edgeCallback=update
    if(!edgeFrame){edgeTime=performance.now();edgeFrame=requestAnimationFrame(turnAtEdge)}
  }
  let press = null,
    active = new Set()
  function cancel(revert = true) {
    stopEdgeLook()
    if (press) {
      if (press.drag && revert) onDrag('cancel')
      press = null
    }
    control.enabled = mode !== 'inside'
  }
  function lampPoint(i){
    return lampShadeBounds(nodes.get(i.id),i)?.getCenter(V())||V(i.x,i.y+i.size[2]/2,i.z)
  }
  function projectLampShade(i){
    const box=lampShadeBounds(nodes.get(i.id),i)
    if(!box)return null
    const pts=[]
    for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){
      const p=V(x,y,z).project(cam)
      if(p.z>=-1&&p.z<=1)pts.push(p)
    }
    if(!pts.length)return null
    return {minX:Math.min(...pts.map(p=>p.x)),maxX:Math.max(...pts.map(p=>p.x)),minY:Math.min(...pts.map(p=>p.y)),maxY:Math.max(...pts.map(p=>p.y))}
  }
  function hitAt(cursor) {
    const hit = objects(cursor)[0]
    const wall = mode === 'inside' ? hits(cursor, shells.children.filter(o => o.visible))[0] : null
    const nearest = Math.min(hit?.distance ?? Infinity, wall?.distance ?? Infinity)
    const id = hit && (!wall || hit.distance <= wall.distance + .015) ? hit.id : null
    const face = faces.enabled && !measure && !isBatch?.() ? faces.pick(cursor, nearest) : null
    const item=doc.items.find(i=>i.id===id)
    const panel=isLamp(item||{})&&hit&&!lampShadeHit(nodes.get(id),item,hit.mesh,hit.p)?'lamp-miss':cabinetPanels(item).find(p=>p.key===hit?.hinge)?.key
    return {id,face,panel}
  }
  function hoverAt(e) {
    if(placementCallback){markPlacement(e);return}
    if (e.pointerType !== 'mouse' || press || measure || !doc || document.pointerLockElement) return
    const hit = hitAt(e)
    faces.hover(hit.face)
    const item = doc.items.find(i => i.id === hit.id)
    const action = hit.panel==='lamp-miss'?null:interaction(item,hit.panel)
    let message = item && (action || !item.fixed) ? t(item.name) + ' · ' +
      t(isSelected?.(hit.id) && !item.fixed ? '拖动移动' : item.fixed?'单击互动':action?'单击互动 · 双击编辑':'双击编辑') : ''
    if(hit.panel&&hit.panel!=='lamp-miss'&&action)message=t(cabinetPanel(item,hit.panel).label)+' · '+t(action.label)
    if (hit.face) {
      const i = doc.items.find(i => i.id === selection)
      message = t(movableFace(i,hit.face.axis,hit.face.sign,doc.rooms.find(r => r.id === i?.room)) ? '点击选面，拖动箭头拉伸' : '此面固定在安装面上')
      // Keep face-mode hints focused on the face selection and its permitted motion.
    }
    tip.hidden = !message
    if (message) {
      tip.textContent = message
      const rect = host.getBoundingClientRect()
      tip.style.left = clamp(e.clientX-rect.left+14, 4, Math.max(4,rect.width-tip.offsetWidth-4))+'px'
      tip.style.top = clamp(e.clientY-rect.top+18, 4, rect.height-tip.offsetHeight-4)+'px'
    }
  }
  let hoverFrame = 0, latestHover
  function stopHover() {
    cancelAnimationFrame(hoverFrame)
    hoverFrame = 0
    tip.hidden = true
    faces.hover(null)
  }
  function scheduleHover(e) {
    if (e.pointerType !== 'mouse') return
    latestHover = e
    if (!hoverFrame) hoverFrame = requestAnimationFrame(() => { hoverFrame = 0; hoverAt(latestHover) })
  }
  cv.addEventListener('pointerleave',()=>{stopHover();if(placementMarker?.visible){placementMarker.visible=false;paint()}})
  function down(e) {
    stopTutorialCamera()
    stopHover()
    if(e.button===2&&mode==='inside'){e.preventDefault();e.stopImmediatePropagation();cv.focus({preventScroll:true});walkControls?.stance?.('crouch');return}
    if (e.button !== 0) return
    // Select on click, after the pointer gesture has finished. Opening the
    // catalogue on pointerdown lets the touch's remaining click dismiss or
    // interact with the new dialog, especially in narrow landscape layouts.
    if(placementCallback){e.preventDefault();e.stopImmediatePropagation();return}
    cv.focus({ preventScroll: true })
    const locked = document.pointerLockElement === cv
    const bounds = cv.getBoundingClientRect()
    const cursor = locked ? {clientX: bounds.left + bounds.width / 2, clientY: bounds.top + bounds.height / 2} : e
    const pointed = hitAt(cursor)
    const objectId = pointed.id, face = locked ? null : pointed.face
    const id = face ? selection : objectId
    const item=doc.items.find(i=>i.id===id)
    const compact=matchMedia('(pointer:coarse),(max-width:820px)').matches
    const selectedMovable=item&&!item.fixed&&isSelected?.(id)
    const leftZone=mode==='inside'&&e.pointerType==='touch'&&compact&&!locked&&
      inMovementRegion(bounds,e.clientX,e.clientY)
    if(leftZone&&!measure&&!faces.enabled){
      // A direct gesture on a selected editable object belongs to the editor,
      // including its wall-plane drag. Other taps can still select a new item.
      if(press?.obj||press?.face||floatingPress){return}
      if(!selectedMovable){
        if(!floatingPress&&walkControls?.startTouch(e,cv)){
          floatingPress={pid:e.pointerId,x:e.clientX,y:e.clientY,id,panel:pointed.panel,moved:false,concurrent:active.size>0}
          if(press)press.concurrentWalk=true
          e.preventDefault();e.stopImmediatePropagation();return
        }
        if(floatingPress)return
      }
    }
    if(floatingPress)floatingPress.concurrent=true
    active.add(e.pointerId)
    if (active.size > 1) { cancel();return }
    press = {
      id, face, panel:pointed.panel,
      x: e.clientX,
      y: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      pid: e.pointerId,
      concurrentWalk: !!floatingPress || !!walkControls?.activeTouch?.(),
      drag: false,
      moved: false,
    }
    if (mode === 'inside') {
      control.enabled = false
      cv.setPointerCapture(e.pointerId)
    }
    if (measure) {
      control.enabled = false
      return
    }
    if(face){
      // In explicit face mode a tap chooses a face. Dragging on the face itself
      // must not accidentally translate the object or rotate the camera.
      control.enabled=false
      cv.setPointerCapture(e.pointerId)
      e.stopImmediatePropagation()
      return
    }
    if(press.concurrentWalk)return // a second thumb only looks, never edits furniture
    const i = doc.items.find((i) => i.id === id)
    if (!i || i.fixed) return
    if (locked || !isSelected?.(id) || faces.enabled) return
    // Editing selection is explicit; any member of a multi-selection moves the group.
    press.batch=!!isBatch?.()
    const p = point(e, i.y+(lifts.get(i.id)||0))
    press.obj = i
    press.wall=press.batch?null:wallGrab(e,i)
    const posed=installedPose(doc,i)
    press.dx = p ? posed.x - p.x : 0
    press.dz = p ? posed.z - p.z : 0
    control.enabled = false
    cv.setPointerCapture(e.pointerId)
    e.stopImmediatePropagation()
  }
  function turnBy(dx, dy) {
    const sensitivity = clamp(1.65 / Math.min(cv.clientWidth, cv.clientHeight), 0.0016, 0.0042)
    yaw += dx * sensitivity
    pitch = clamp(pitch - dy * sensitivity, -1.48, 1.48)
    look()
    onTurn?.(Math.hypot(dx,dy)*sensitivity)
  }
  document.addEventListener('mousemove', e => {
    if (mode === 'inside' && document.pointerLockElement === cv) turnBy(e.movementX, e.movementY)
  })
  cv.addEventListener('wheel', e => {
    if (mode !== 'inside' || e.ctrlKey || document.pointerLockElement === cv) return
    e.preventDefault()
    const k = e.deltaMode === 1 ? 12 : e.deltaMode === 2 ? 160 : 1
    turnBy(e.deltaX * k * 0.6, e.deltaY * k * 0.6)
  }, { passive: false })
  function move(e) {
    if(floatingPress?.pid===e.pointerId){
      if(Math.hypot(e.clientX-floatingPress.x,e.clientY-floatingPress.y)>5)floatingPress.moved=true
      if(floatingPress.moved)walkControls.moveTouch(e)
      e.preventDefault();e.stopImmediatePropagation();return
    }
    if (!press) { scheduleHover(e); return }
    if (press.pid !== e.pointerId || active.size !== 1) return
    const dx = e.clientX - press.lastX,
      dy = e.clientY - press.lastY
    press.lastX = e.clientX
    press.lastY = e.clientY
    if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 5) press.moved = true
    if(press.face){e.stopImmediatePropagation();return}
    if (press.moved && press.obj && !press.drag) {
      press.drag = true
      lastTap=null
      onDrag('begin', press.id, e.pointerType)
    }
    if (mode === 'inside' && document.pointerLockElement === cv) return
    if (mode === 'inside' && press.moved && !press.drag) {
      turnBy(dx, dy)
      return
    }
    if (!press.drag || !press.moved) return
    e.stopImmediatePropagation()
    moveDragged(e)
    trackEdge(e)
  }
  function moveDragged(e){
    if(!press?.obj||!press.drag)return
    const i = press.obj
    if(press.batch){const p=point(e,i.y+(lifts.get(i.id)||0));if(p)onDrag('group',i.id,p.x+press.dx,p.z+press.dz);return}
    if(press.wall){moveWall(e,press.wall,i.id);return}
    const hs=objects(e)
    const ignored=new Set(family(doc,i.id).map(o=>o.id))
    const shell=hits(e,shells.children.filter(o=>o.visible))[0]
    const nearest=hs.find(h=>!ignored.has(h.id))
    const supports=mounts(i.type).includes('top')?raySupports(doc,ray.ray,t=>!ignored.has(t.id)&&nodes.get(t.id)?.visible,id=>lifts.get(id)||0):[]
    const support=supports.find(q=>(!shell||q.distance<shell.distance+.04)&&(!nearest||nearest.id===q.item.id||q.distance<=nearest.distance+.045))
    if(support){
      const same=support.item.id===i.parent
      onDrag('move',i.id,support.x+(same?press.dx:0),support.z+(same?press.dz:0),support.item.id,support.face)
    }else{
      const p=point(e,i.mount==='ceiling'?i.y:0)
      if(p)onDrag('move',i.id,p.x+press.dx,p.z+press.dz,null)
    }
  }
  let placementCallback=null,placementMarker=null
  function clearPlacement(){placementCallback=null;if(placementMarker){placementMarker.removeFromParent();placementMarker.geometry.dispose();placementMarker.material.dispose();placementMarker=null}cv.style.cursor='';paint()}
  function placementAt(e){
    // Only mesh faces are placement surfaces; ceiling guide lines are not.
    const furniture=objects(e)[0],wall=hits(e,shells.children.filter(o=>o.visible)).find(h=>h.object.isMesh&&h.face)
    const supports=raySupports(doc,ray.ray,i=>nodes.get(i.id)?.visible,id=>lifts.get(id)||0)
    const top=supports.find(p=>(!wall||p.distance<=wall.distance+.02)&&(!furniture||p.item.id===furniture.id||p.distance<=furniture.distance+.025))
    if(top)return {room:top.item.room,mount:'top',target:top.item.id,face:top.face,point:{x:top.x,z:top.z,y:top.plane.y+(lifts.get(top.item.id)||0)},normal:placementRingNormal('top').toArray()}
    const p=wall?.point||point(e,0)
    if(!p)return null
    const r=doc.rooms.find(r=>p.x>=r.bounds[0]-.035&&p.x<=r.bounds[2]+.035&&p.z>=r.bounds[1]-.035&&p.z<=r.bounds[3]+.035)
    if(!r)return null
    const hitNormal=placementHitNormal(wall,ray.ray.direction),up=hitNormal?.y
    const mount=p.y>r.height-.12&&up<-.6?'ceiling':p.y>.10&&hitNormal&&Math.abs(up)<.5?'wall':'floor'
    if(furniture&&furniture.distance<(wall?.distance??Infinity)-.02&&mount==='floor')return null
    return {room:r.id,mount,point:{x:p.x,y:p.y,z:p.z},normal:placementRingNormal(mount,hitNormal).toArray()}
  }
  function markPlacement(e){
    const p=placementAt(e)
    if(!placementMarker){placementMarker=new T.Mesh(new T.RingGeometry(.065,.09,32),new T.MeshBasicMaterial({color:'#b07143',side:T.DoubleSide,depthTest:true,depthWrite:false}));placementMarker.name='placement-surface-ring';placementMarker.renderOrder=10;scene.add(placementMarker)}
    placementMarker.visible=!!p
    if(p){alignPlacementMarker(placementMarker,p);placementMarker.userData.surface={mount:p.mount,normal:p.normal,point:p.point}}
    paint()
  }
  let lastTap=null
  function sceneTap(id,panel,e){
    const result=tapIntent(lastTap,id,panel,e.clientX,e.clientY,e.timeStamp,e.pointerType==='touch'?680:440);lastTap=result.next
    if(panel==='lamp-miss'&&result.intent==='interact'){interactionAnchor=null;onPick('','dismiss');return}
    if(result.intent==='interact'){
      const b=cv.getBoundingClientRect()
      interactionAnchor={id,x:clamp((e.clientX-b.left)/b.width,0,1),y:clamp((e.clientY-b.top)/b.height,0,1),touch:e.pointerType==='touch'}
    }else interactionAnchor=null
    onPick(id,result.intent,panel==='lamp-miss'?undefined:panel)
  }
  function finishFloating(e,tap=false){
    if(floatingPress?.pid!==e.pointerId)return false
    const gesture=floatingPress;floatingPress=null
    walkControls.endTouch(e)
    if(tap&&!gesture.moved&&!gesture.concurrent){
      if(gesture.id){
        sceneTap(gesture.id,gesture.panel,e)
      } else {lastTap=null;faces.setEnabled(false);onPick('','dismiss')}
    }
    e.stopImmediatePropagation();return true
  }
  function up(e) {
    if(finishFloating(e,true))return
    active.delete(e.pointerId)
    if (!press || press.pid !== e.pointerId) return
    if (press.drag) {
      stopEdgeLook()
      onDrag('end')
      if (e.pointerType === 'mouse') e.stopImmediatePropagation()
    } else if (!press.moved && measure) {
      const p = point(e, 0)
      if (p) {
        if (measurePoints.length === 2) measurePoints = []
        measurePoints.push(p)
        onMeasure(measurePoints)
        if (ruler) {
          ruler.geometry.dispose()
          ruler.material.dispose()
          ruler.removeFromParent()
          ruler = null
        }
        if (measurePoints.length === 2) {
          ruler = new T.Line(
            new T.BufferGeometry().setFromPoints(measurePoints.map((q) => V(q.x, 0.08, q.z))),
            new T.LineBasicMaterial({ color: '#d24f24' })
          )
          scene.add(ruler)
          paint()
        }
      }
    } else if (!press.moved && press.face) faces.choose(press.face)
    else if(!press.moved&&!press.concurrentWalk&&press.id){
      sceneTap(press.id,press.panel,e)
    }
    else if (!press.moved) {lastTap=null;faces.setEnabled(false);onPick('','dismiss')}
    cancel(false)
  }
  cv.addEventListener('wheel',stopTutorialCamera,{passive:true})
  cv.addEventListener('click', e=>{
    if(!placementCallback)return
    e.preventDefault();e.stopImmediatePropagation()
    const p=placementAt(e)
    if(p){const done=placementCallback;clearPlacement();done(p)}
  },true)
  cv.addEventListener('pointerdown', down, true)
  cv.addEventListener('pointermove', move, true)
  cv.addEventListener('pointerup', up, true)
  cv.addEventListener('pointercancel', (e) => {
    if(finishFloating(e))return
    active.delete(e.pointerId)
    cancel()
  })
  cv.addEventListener('lostpointercapture', e => {
    if(finishFloating(e))return
    active.delete(e.pointerId)
    if (press?.pid === e.pointerId) cancel()
  })
  document.addEventListener('pointerlockchange', () => {
    host.classList.toggle('mouseLook', document.pointerLockElement === cv)
    if(document.pointerLockElement===cv)faces.setEnabled(false)
  })
  if(location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).has('qa')){
    window.__cozyCatalogPreview=(only=null)=>{
      const studio=studioPreview(renderer,envMap.texture,180,132,{balanced:true}),result=[]
      try{
        for(const entry of catalogEntries([...originals.values()],catalogReady)){
          if(only&&!only.includes(catalogKey(entry)))continue
          const source=templates.get(entry.asset),i={...entry,angle:0,catalogPalette:true}
          let obj
          if(source&&i.type!=='plant'){
            obj=source.clone(true)
            obj.traverse(m=>{if(!m.isMesh)return;m.material=m.material.clone()
              if(i.asset?.startsWith('kenney-'))applyCatalogTint(m,i.color,true)
              else if(i.color)m.material.color.set(i.color)
              if(!i.asset?.startsWith('kenney-'))sampleFinish(m,i.asset,i.color)
            })
            softDetails(obj,i.asset,i.color)
          }else obj=model(i)
          const [w,d,h]=originals.get(i.asset)?.size||[1,1,1]
          obj.position.set(0,0,0);obj.rotation.set(0,0,0);obj.scale.set(i.size[0]/w,i.size[2]/h,i.size[1]/d);obj.visible=true
          studio.draw(obj,['kitchen-washer','kitchen-fridge'].includes(i.asset)?Math.PI-.55:-.65,.38)
          result.push({key:catalogKey(entry),image:studio.canvas.toDataURL('image/png')})
        }
      }finally{studio.dispose()}
      return result
    }
  }
  const thumbnail = thumbnailRenderer(renderer, envMap.texture)
  new ResizeObserver(size).observe(host)
  controls()
  lighting(false)
  return {
    sync,
    catalogAvailable(){return catalogReady},
    catalogThumbnail(asset,type){
      const k=CATALOG_THUMB_KEYS.indexOf(catalogKey({asset,type})),cols=CATALOG_THUMB_COLS,rows=Math.ceil(CATALOG_THUMB_KEYS.length/cols)
      if(k<0)return null
      const thumb=document.createElement('span');thumb.className='catalogThumb'
      thumb.setAttribute('aria-hidden','true');thumb.style.backgroundSize=cols*100+'% '+rows*100+'%'
      thumb.style.backgroundPosition=(k%cols)*100/Math.max(1,cols-1)+'% '+Math.floor(k/cols)*100/Math.max(1,rows-1)+'%'
      return thumb
    },
    pickPlacement(done){clearPlacement();faces.setEnabled(false);placementCallback=done;cv.style.cursor='crosshair'},
    cancelPlacement(){const done=placementCallback;clearPlacement();done?.(null)},
    revealItem(id){
      const i=doc.items.find(i=>i.id===id);if(!i)return
      fit(i.room)
      if(mode==='inside'){lookAt(i.x,i.y+i.size[2]*.5,i.z);look()}
      paint()
    },
    photoPreview() { return studioPreview(renderer, envMap.texture, 420, 300) },
    preview(id) { return thumbnail(nodes.get(id)) },
    mouseLook() { return cv.requestPointerLock() },
    fit,
    prepareInterior,playIntro,
    setMode,
    highlight,
    highlightGroup,
    reject, clearRejected, precisionGuide, clearPrecisionGuide, precisionReadout, rotationGuide,
    setInteraction(id,panel){if(!id||interactionAnchor?.id!==id)interactionAnchor=null;activeInteraction=id;activeInteractionPanel=panel;paint()},
    exitStretch() { if(!faces.enabled)return false;faces.setEnabled(false);return true },
    rotatePlan() { if(mode==='plan'){planTurn=!planTurn;fit(focus)} },
    setLayers(options) {
      Object.assign(layers, options)
      custom()
      shellVisible()
      sync(doc)
    },
    lighting,
    walk,
    stance,
    zoom(f) {
      if (mode !== 'inside') {
        ortho.zoom = clamp(ortho.zoom * f, 0.35, 12)
        ortho.updateProjectionMatrix()
        paint()
      }
    },
    measure(v) {
      faces.setEnabled(false)
      measure = v
      measurePoints = []
      if (ruler) {
        ruler.removeFromParent()
        ruler = null
      }
      paint()
    },
    tutorialFocus,
    guideRegion(ids){
      if(tutorialCameraMoving)return null
      cam.updateMatrixWorld(true)
      const r=cv.getBoundingClientRect(),pts=[]
      for(const id of ids){
        const o=nodes.get(id);if(!o?.visible)continue
        const item=doc?.items.find(i=>i.id===id),box=isLamp(item||{})?lampShadeBounds(o,item)||new T.Box3().setFromObject(o):new T.Box3().setFromObject(o)
        for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){
          const p=V(x,y,z).project(cam)
          if(p.z>=-1&&p.z<=1)pts.push([r.left+(1+p.x)*r.width/2,r.top+(1-p.y)*r.height/2])
        }
      }
      if(!pts.length)return null
      return {left:Math.max(r.left,Math.min(...pts.map(p=>p[0]))-14),right:Math.min(r.right,Math.max(...pts.map(p=>p[0]))+14),top:Math.max(r.top,Math.min(...pts.map(p=>p[1]))-14),bottom:Math.min(r.bottom,Math.max(...pts.map(p=>p[1]))+14)}
    },
    guideSupport(id,face='top'){
      const item=doc?.items.find(i=>i.id===id),o=nodes.get(id),plane=item&&surfacePlane(item,face)
      if(tutorialCameraMoving||!o?.visible||!plane)return null
      cam.updateMatrixWorld(true)
      const b=cv.getBoundingClientRect(),rad=plane.angle*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad)
      for(const [u,v] of [[0,0],[-.18,0],[.18,0],[0,-.18],[0,.18],[-.18,.18]]){
        const p=V(plane.x+c*u*plane.w+s*v*plane.d,plane.y+(lifts.get(id)||0),plane.z-s*u*plane.w+c*v*plane.d).project(cam)
        const x=b.left+(1+p.x)*b.width/2,y=b.top+(1-p.y)*b.height/2
        if(p.z<-1||p.z>1||x<b.left+8||x>b.right-8||y<b.top+8||y>b.bottom-8)continue
        const hitDOM=document.elementFromPoint(x,y)
        if(hitDOM!==cv&&!(hitDOM?.closest('#tutorialGuide')&&document.elementsFromPoint(x,y).includes(cv)))continue
        const hit=placementAt({clientX:x,clientY:y})
        if(hit?.mount==='top'&&hit.target===id&&hit.face===face)return [x,y]
      }
      return null
    },
    guideScreen(id) {
      const object=nodes.get(id),item=doc?.items.find(i=>i.id===id)
      if(tutorialCameraMoving||!object?.visible||!item)return null
      cam.updateMatrixWorld(true)
      object.updateWorldMatrix(true,true)
      const b=cv.getBoundingClientRect(),panels=cabinetPanels(item)
      const parts=isLamp(item)?[lampShadeBounds(object,item)]:panels.length?panels.map(p=>object.getObjectByName(p.key)).filter(Boolean).map(o=>new T.Box3().setFromObject(o)):[new T.Box3().setFromObject(object)]
      const check=(x,y)=>{
        const clientX=b.left+(1+x)*b.width/2,clientY=b.top+(1-y)*b.height/2
        if(clientX<b.left+8||clientX>b.right-8||clientY<b.top+8||clientY>b.bottom-8)return null
        const hitDOM=document.elementFromPoint(clientX,clientY)
        // Our own coaching bubble may cover a projected point. Allow the
        // genuine ray hit so the positioning pass can move the bubble away.
        // Other actual editor controls must still block scene targets.
        if(hitDOM!==cv&&!(hitDOM?.closest('#tutorialGuide')&&document.elementsFromPoint(clientX,clientY).includes(cv)))return null
        const hit=hitAt({clientX,clientY})
        if(hit.id===id&&hit.panel!=='lamp-miss'&&(!panels.length||panels.some(p=>p.key===hit.panel)))return [clientX,clientY]
        return null
      }
      for(const box of parts){
        if(!box||box.isEmpty())continue
        const center=box.getCenter(V()).project(cam),first=check(center.x,center.y)
        if(first)return first
        const pts=[]
        for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){
          const p=V(x,y,z).project(cam);if(p.z>=-1&&p.z<=1)pts.push(p)
        }
        if(!pts.length)continue
        const bounds={minX:Math.min(...pts.map(p=>p.x)),maxX:Math.max(...pts.map(p=>p.x)),minY:Math.min(...pts.map(p=>p.y)),maxY:Math.max(...pts.map(p=>p.y))}
        for(const fx of [.5,.27,.73,.13,.87])for(const fy of [.5,.65,.34,.8,.2]){
          const p=check(bounds.minX+(bounds.maxX-bounds.minX)*fx,bounds.minY+(bounds.maxY-bounds.minY)*fy)
          if(p)return p
        }
      }
      return null
    },
    screen(id) {
      const o = nodes.get(id)
      if (!o) return null
      const p = new T.Box3().setFromObject(o).getCenter(V()).project(cam),
        b = cv.getBoundingClientRect()
      return [b.left + ((p.x + 1) * b.width) / 2, b.top + ((1 - p.y) * b.height) / 2]
    },
  }
}
