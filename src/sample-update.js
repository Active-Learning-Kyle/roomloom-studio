import {splitInputObjects,legacyInputBase} from './input-split.js'
import {standardizeStockPlants} from './stock-standards.js'
import { updateFurnishings } from './furnishing-update.js'
import { migrateCabinetStates } from './cabinet-doors.js'
import { slideWall } from './wall-move.js'
import { updateInteractions } from './interaction-update.js'
import { overlap, centerCeilingLight, family, fits } from './layout.js'
import { surfacePlane, supportPoint } from './supports.js'
function alignSampleLights(doc) {
  if (doc.lightCenterRevision >= 1) return doc
  for (const room of doc.rooms) {
    const fixture = doc.items.find((i) => i.mainLight && !i.stored && i.room === room.id &&
      (i.id === 'light-' + room.id || (room.id === 'bed' && i.id === 'light-bed-2')))
    if (!fixture) continue
    const positions = centerCeilingLight(doc, fixture)
    if (Array.isArray(positions)) {
      for (const position of positions) Object.assign(doc.items.find((i) => i.id === position.id), position)
    }
  }
  doc.lightCenterRevision = 2
  return doc
}

function upgradeToRevisionThree(doc, base) {
  const originals = new Map(base.items.map((i) => [i.id, i]))
  for (const r of doc.rooms) {
    const current = base.rooms.find((o) => o.id === r.id)
    if (current && ['hall', 'kitchen', 'bath'].includes(r.id)) r.bounds = [...current.bounds]
  }
  for (const i of doc.items) {
    const template = originals.get(i.asset || i.id)
    if (template?.foot) i.foot = [...template.foot]
    if (template?.faces) i.faces = structuredClone(template.faces)
    if (i.room === 'kitchen') i.z += 0.16
    if (i.room === 'bath') {
      if (i.fixed && template)
        Object.assign(i, { x: template.x, z: template.z, size: [...template.size] })
      else if (i.id === 'light-bath') i.z += 0.08
      else if (i.z >= 3.92) i.z += 0.16
    }
    if (
      i.id === 'living-tv' &&
      i.room === 'living' &&
      Math.abs(i.x - 3.01213) < 0.0002 &&
      Math.abs(i.z - 0.28599) < 0.0002 &&
      i.angle === 0
    )
      Object.assign(i, { x: template.x, z: template.z, angle: template.angle })
  }
  for (const i of doc.items.filter((i) => i.parent && !i.surfaceId)) {
    const p = doc.items.find((p) => p.id === i.parent)
    if (!p) continue
    if (
      i.id === 'living-plant' &&
      p.asset === 'living-console' &&
      Math.abs(i.y - p.y - 0.745) < 0.005
    ) {
      const shelf = surfacePlane(p, 'shelf')
      const underShelf = overlap(i, { ...shelf, size: [shelf.w, shelf.d, 0.02] })
      const point = underShelf && supportPoint(i, shelf, i.x, i.z)
      if (point) Object.assign(i, point, { surfaceId: 'shelf', y: shelf.y + 0.002 })
      else {
        i.surfaceId = 'top'
        i.y = surfacePlane(p, 'top').y + 0.002
      }
    } else if (p.faces?.length)
      i.surfaceId = p.faces.reduce((best, f) =>
        Math.abs(surfacePlane(p, f.id).y - i.y) < Math.abs(surfacePlane(p, best.id).y - i.y)
          ? f
          : best
      ).id
  }
  for (const i of base.items.filter((o) => o.curtain))
    if (!doc.items.some((o) => o.id === i.id)) doc.items.push(structuredClone(i))
  doc.geometryRevision = 3
}

const revisedFixtures = ['fixed-0', 'fixed-1', 'fixed-3', 'fixed-4', 'fixed-6', 'fixed-9', 'fixed-10', 'fixed-13']
const near = (a, b) => Math.abs(a - b) < 0.0002

function updateBathroom(doc, base) {
  const originals = new Map(base.items.map(i => [i.id, i]))
  const bounds = id => base.rooms.find(r => r.id === id).bounds
  const wallShift = bounds('bath')[3] - 4.605
  for (const room of doc.rooms) {
    if (['bath', 'kitchen', 'hall'].includes(room.id)) room.bounds = [...bounds(room.id)]
  }
  for (const id of revisedFixtures) {
    const item = doc.items.find(i => i.id === id && i.fixed)
    if (!item) continue
    const next = originals.get(id)
    for (const child of doc.items.filter(i => i.parent === id)) {
      // The sink stays put. Only the counter between its bowl and the hob gets shorter.
      const dz = id === 'fixed-0' ? wallShift * Math.min(1, Math.max(0, (5.34 - child.z) / (5.34 - 4.745))) : next.z - item.z
      for (const part of family(doc, child.id)) {
        part.x += next.x - item.x
        part.z += dz
      }
    }
    Object.assign(item, {x: next.x, z: next.z, size: [...next.size]})
    if (next.faces) item.faces = structuredClone(next.faces)
  }
  const mat = doc.items.find(i => i.id === 'bath-rug' && i.room === 'bath' && !i.stored)
  if (mat && near(mat.size[1], 0.23)) {
    const next = originals.get(mat.id)
    mat.size[1] = next.size[1]
    if (near(mat.x, 1.568) && near(mat.z, 3.607) && near(mat.angle || 0, 0)) {
      mat.x = next.x
      mat.z = next.z
    }
  }
  for (const i of doc.items.filter(i => !i.fixed && !i.parent && !i.stored)) {
    if (i.room !== 'bath' && i.room !== 'kitchen') continue
    const rad = (i.angle || 0) * Math.PI / 180
    const half = (Math.abs(Math.sin(rad)) * i.size[0] + Math.abs(Math.cos(rad)) * i.size[1]) / 2
    const atBathWall = i.room === 'bath' && i.mount === 'wall' && Math.abs(i.z + half - 4.605) < 0.025
    const atKitchenWall = i.room === 'kitchen' && ['wall', 'floor'].includes(i.mount) &&
      i.z - half >= 4.665 && i.z - half < bounds('kitchen')[1]
    if (atBathWall || atKitchenWall) {
      for (const part of family(doc, i.id)) part.z += wallShift
    } else if (i.id === 'light-' + i.room && i.mainLight) {
      const next = originals.get(i.id)
      if (next && near(i.x, next.x) && near(i.z, next.z - wallShift / 2)) i.z = next.z
    }
  }
  doc.geometryRevision = 4
}

function updatePhotoFixtures(doc, base) {
  const stock = new Map(base.items.map(i => [i.id,i]))
  const previousBounds = {
    'fixed-5': [2.51925,4.305,.5805,.365,.725],
    'bed-curtain': [1.0355,-2.99944,1.131,.17288,1.70699],
  }
  for (const i of doc.items) {
    const target = stock.get(i.asset)
    if (!target) continue
    if (i.asset === 'bed-desk') {
      const children = doc.items.filter(c => c.parent === i.id && c.surfaceId)
      const oldY = children.map(c => surfacePlane(i,c.surfaceId)?.y)
      i.faces = structuredClone(target.faces)
      if (i.name === '窗边白色台面') i.name = target.name
      children.forEach((c,k) => {
        const dy = surfacePlane(i,c.surfaceId)?.y - oldY[k]
        if (Number.isFinite(dy) && Math.abs(dy) > .0001)
          for (const member of family(doc,c.id)) member.y += dy
      })
    } else if (previousBounds[i.asset]) {
      const [x,z,...size] = previousBounds[i.asset]
      if (i.size.every((v,k) => near(v,size[k]))) i.size = [...target.size]
      if (near(i.x,x) && near(i.z,z)) Object.assign(i,{x:target.x,z:target.z})
    } else if (i.asset === 'bath-stool') {
      const before=surfacePlane(i,'top').y
      if (i.size.every((v,k)=>near(v,[.298,.393,.128][k]))) i.size=[...target.size]
      if (near(i.x,2.2785) && near(i.z,4.305)) i.x=target.x
      i.faces=structuredClone(target.faces)
      const delta=surfacePlane(i,'top').y-before
      for (const child of family(doc,i.id)) if (child.id!==i.id) child.y+=delta
    } else continue
    i.solids = structuredClone(target.solids)
  }
  const desk = doc.items.find(i => i.id === 'bed-desk' && i.asset === 'bed-desk')
  if (desk) {
    const original=stock.get(desk.asset), rad=desk.angle*Math.PI/180
    for (const id of ['bed-vanity-mirror','bed-vanity-chair']) {
      if (doc.items.some(i=>i.id===id)) continue
      const item=structuredClone(stock.get(id))
      const dx=(item.x-original.x)*desk.size[0]/original.size[0]
      const dz=(item.z-original.z)*desk.size[1]/original.size[1]
      Object.assign(item,{room:desk.room, angle:desk.angle, stored:desk.stored,
        x:desk.x+dx*Math.cos(rad)+dz*Math.sin(rad), z:desk.z+dz*Math.cos(rad)-dx*Math.sin(rad)})
      if (item.parent) item.y=surfacePlane(desk,item.surfaceId).y+.002
      if (desk.hidden) item.hidden=true
      if (!item.stored && fits(doc,item)) {
        item.stored=true; item.mount='floor'; delete item.parent; delete item.surfaceId
      }
      doc.items.push(item)
    }
  }
  doc.geometryRevision=7
}

function updateCooktopRecess(doc, base) {
  const counter = base.items.find(i => i.id === 'fixed-1')
  const bin = base.items.find(i => i.id === 'kitchen-bin')
  for (const item of doc.items.filter(i => i.asset === 'fixed-1')) {
    // The support reaches the floor. The hob and objects already on the stone keep their heights.
    if (!near(item.faces?.[0]?.h ?? 0, counter.faces[0].h)) {
      const scale = item.size[2] / .37556
      const extension = (.35294 - counter.y) * scale
      const bottom = Math.max(0,item.y-extension)
      item.size[2] += item.y-bottom
      item.y = bottom
    }
    item.solids=structuredClone(counter.solids)
    item.faces=structuredClone(counter.faces)
  }
  for (const item of doc.items.filter(i => i.asset === 'kitchen-bin')) {
    const oldSize = [.47,.339,.3145]
    const stock = item.room === bin.room && near(item.x,1.51) && near(item.z,5.11) &&
      near(item.y,.0085) && near(item.angle,0) && !item.parent && item.mount === 'floor' &&
      item.size.every((v,k)=>near(v,oldSize[k]))
    if (stock) {
      const proposal = {...item,x:bin.x,y:bin.y,z:bin.z,size:[...bin.size],foot:[...bin.foot]}
      if (item.stored || !fits(doc,proposal)) Object.assign(item,proposal)
    }
    item.foot = [...bin.foot]
  }
  doc.geometryRevision=8
}

// Prior assets were measured on world axes with a six-degree yaw baked into the mesh.
const oldTelevision = {
  'living-tv': {x:2.831,y:0,z:.37,angle:5,size:[.82593,.38093,.3835]},
  'living-tv-screen': {x:2.83277,y:.3855,z:.36984,angle:5,size:[.77384,.19498,.56294]},
}
function televisionLegacyBase(base) {
  return {...base,items:base.items.map(i=>oldTelevision[i.id]?{...i,...oldTelevision[i.id]}:i)}
}
function updateTelevision(doc, base) {
  const replacements = new Map()
  for (const item of doc.items) {
    const old = oldTelevision[item.asset]
    const stock = old && base.items.find(i=>i.id===item.asset)
    if (!stock) continue
    for (const key of ['solids','faces','foot']) {
      if (stock[key]) item[key]=structuredClone(stock[key])
      else delete item[key]
    }
    // Only untouched default placements receive the squared-up nominal dimensions.
    // User-entered positions, angles, and custom dimensions retain their values.
    if(doc.kind==='sample' && item.id===stock.id && item.room===stock.room &&
       item.parent===stock.parent && ['x','y','z','angle'].every(k=>near(item[k],old[k])) &&
       item.size.every((v,k)=>near(v,old.size[k]))) {
      replacements.set(item.id,{...item,x:stock.x,y:stock.y,z:stock.z,angle:stock.angle,size:[...stock.size]})
    }
  }
  const trial = {...doc,items:doc.items.map(i=>replacements.get(i.id)||i)}
  // A saved object on the shelf may rely on the former, larger envelope.
  const affected = new Set([...replacements.keys()].flatMap(id=>family(trial,id).map(i=>i.id)))
  if (trial.items.filter(i=>affected.has(i.id)&&!i.stored).every(i=>!fits(trial,i))) {
    for(const item of doc.items) if(replacements.has(item.id)) Object.assign(item,replacements.get(item.id))
  }
  doc.geometryRevision=9
}

export function upgradeGeometry(doc, base) {
  if(!doc.inputRevision)base=legacyInputBase(base)
  const cabinets = new Set(base.items.filter(i => i.cabinetDoors).map(i => i.id))
  for (const i of doc.items) {if (cabinets.has(i.asset)) i.cabinetDoors = true; migrateCabinetStates(i)}
  if (doc.kind !== 'sample') {
    if (!(doc.geometryRevision>=9) && doc.items.some(i=>oldTelevision[i.asset])) updateTelevision(doc,base)
    return splitInputObjects(doc)
  }
  const historical = !(doc.geometryRevision>=5) ? televisionLegacyBase(base) : base
  if (!(doc.geometryRevision >= 3)) upgradeToRevisionThree(doc, historical)
  if (doc.geometryRevision === 3) updateBathroom(doc, base)
  updateFurnishings(doc, historical)
  if (doc.geometryRevision === 5) {
    const ids = new Set(doc.items.map(i => i.id))
    for (const paper of base.items.filter(i => i.doorPaper)) {
      if (!ids.has(paper.id) && doc.rooms.some(r => r.id === paper.room))
        doc.items.push(structuredClone(paper))
    }
    doc.geometryRevision = 6
  }
  if (doc.geometryRevision === 6) updatePhotoFixtures(doc, base)
  if (doc.geometryRevision === 7) updateCooktopRecess(doc, base)
  if (doc.geometryRevision === 8) updateTelevision(doc,base)
  if (doc.geometryRevision === 9) updateInteractions(doc,base)
  if(doc.geometryRevision===10){
    const heater=doc.items.find(i=>i.id==='bath-heater'&&i.asset==='bath-heater'&&i.fixed)
    const next=base.items.find(i=>i.id==='bath-heater')
    if(heater&&next&&Math.abs(heater.x-2.225)<.001)heater.x=next.x
    const mirror=doc.items.find(i=>i.id==='hall-door-mirror'&&i.doorMount==='fixed-16'&&!i.stored)
    if(mirror){
      const repaired=slideWall(doc,mirror,0,0)
      if(repaired&&!fits(doc,repaired))Object.assign(mirror,repaired)
    }
    doc.geometryRevision=11
  }
  if(doc.geometryRevision===11){
    const oldMirror={x:.2478432637897476,y:.342,z:3.436018466535344}
    const mirror=doc.items.find(i=>i.id==='hall-door-mirror'&&i.asset==='hall-door-mirror'&&i.doorMount==='fixed-16'&&!i.stored)
    const baseMirror=base.items.find(i=>i.id==='hall-door-mirror')
    if(mirror&&baseMirror&&['x','y','z'].every(k=>Math.abs(mirror[k]-oldMirror[k])<.0005)&&mirror.size.every((v,k)=>Math.abs(v-baseMirror.size[k])<.0005))
      Object.assign(mirror,{x:baseMirror.x,y:baseMirror.y,z:baseMirror.z})
    for(const id of ['fixed-3','fixed-5','fixed-6']){
      const old=doc.items.find(i=>i.id===id&&i.fixed),next=base.items.find(i=>i.id===id)
      if(old&&next){
        Object.assign(old,{x:next.x,y:next.y,z:next.z,size:[...next.size]})
        if(next.solids)old.solids=structuredClone(next.solids)
      }
    }
    const stool=doc.items.find(i=>i.id==='bath-stool'&&!i.stored&&i.room==='bath')
    const next=base.items.find(i=>i.id==='bath-stool')
    if(stool&&next&&Math.abs(stool.x-2.28007)<.0005&&Math.abs(stool.z-4.305)<.0005&&Math.abs(stool.y-.0105)<.0005&&stool.size.every((v,k)=>Math.abs(v-next.size[k])<.0005))
      stool.z=next.z
    doc.geometryRevision=12
  }
  if(doc.geometryRevision===12){
    const stock=base.items.find(i=>i.id==='fixed-6')
    const current=doc.items.find(i=>i.id==='fixed-6'&&i.asset==='fixed-6'&&i.fixed)
    if(stock&&current)current.solids=structuredClone(stock.solids)
    doc.geometryRevision=13
  }
  return standardizeStockPlants(splitInputObjects(alignSampleLights(doc)))
}
