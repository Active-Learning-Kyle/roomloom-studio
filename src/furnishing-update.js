import { uid } from './layout.js'
import { surfacePlane, surfaces } from './supports.js'

// Released v1.5.1 positions and dimensions, used to distinguish untouched placements from edits.
// Each row is X, Y, Z, width, depth, height, rotation in degrees.
const previous = {
  'fixed-1': [1.50025, 0.003, 5.086, 1.0595, 0.512, 0.8005, 0],
  'kitchen-hob': [1.485, 0.74, 5.099, 0.351, 0.362, 0.04578, 0],
  'fixed-2': [1.4955, 0.045, 6.332, 1.083, 0.594, 0.9015, 0],
  'kitchen-washer': [1.735, 0.017, 6.3015, 0.59, 0.628, 0.814, 0],
  'kitchen-plant': [0.65303, 1.692, 6.15822, 0.51731, 0.40517, 0.30348, 0],
  'fixed-10': [1.495, 1.539, 5.095, 0.812, 0.494, 0.171, 0],
  'closet-desk': [3.3525, 0.02, -0.878, 0.541, 1.36, 0.82158, 0],
  'closet-monitor': [3.43318, 0.7485, -0.9055, 0.22932, 0.88509, 0.4655, 0],
  'closet-mirror': [3.14584, 0.022, -2.30931, 0.23121, 0.38703, 1.51907, 0],
  'closet-seat': [2.3875, 0.0215, -2.83321, 1.235, 0.54242, 0.54651, 0],
  'closet-curtain': [2.504, 0.533, -2.98219, 0.97, 0.0914, 1.137, 0],
  'bed-shelf': [1.522, .875, -2.7585, .202, .533, .248, 0],
  'bed-board': [1.612, 1.0785, -2.66954, .032, .77307, .745, 0],
  'bed-lamp': [0.2035, 0.89, -2.986, 0.212, 0.212, 0.332, 0],
  'bed-fan': [0.5405, 0.769, -2.927, 0.1358, 0.126, 0.19091, 0],
  'bed-curtain': [1.0355, 0.428, -2.942, 1.131, 0.058, 1.712, 0],
  'living-tv': [2.831, 0, 0.37, 0.82593, 0.38093, 0.94344, 5],
  'living-piano': [3.44, 0.0245, 0.985, 0.36, 1.29, 1.0615, 0],
  'living-stool': [2.955, 0.025, 0.98, 0.29, 0.8, 0.481, 0],
  'living-pc': [3.42, 0, 1.985, 0.4, 0.64, 1.12374, 0],
  'living-console': [1.5095, 0.008, 2.66352, 0.965, 0.40496, 0.9285, 0],
  'living-device': [1.9855, 0.0175, 2.54, 0.285, 0.27, 0.5915, 0],
  'living-lamp': [2.02, 0.025, 2.747, 0.316, 0.316, 1.41, 0],
  'living-bench': [0.202, 0.0175, 0.695, 0.358, 0.668, 0.4395, 0],
  'living-plant': [1.73133, 0.9385, 2.7, 0.23446, 0.32301, 0.323, 0],
  'fixed-13': [1.4675, 0.0185, 4.696, 0.627, 0.031, 1.998, 0],
}
const components = {
  'living-pc': ['living-monitor','living-input'],
  'living-tv': ['living-tv-screen'],
  'closet-desk': ['closet-input','closet-tower','closet-laptop-stand'],
}
const close = (a,b) => Math.abs(a-b) < .0002
const rad = deg => deg * Math.PI / 180
const rotate = (x,z,a) => [x*Math.cos(a)+z*Math.sin(a),z*Math.cos(a)-x*Math.sin(a)]
function topAt(parent,y) {
  const planes=surfaces(parent).map(f=>surfacePlane(parent,f.id))
  return planes.reduce((best,f)=>!best || Math.abs(f.y-y)<Math.abs(best.y-y) ? f : best, null)
}
export function updateFurnishings(doc, base) {
  if (doc.geometryRevision !== 4) return
  // A backup can also carry already-split fixtures from a pre-release editor.
  if (doc.items.some(i=>i.asset==='kitchen-fan-cabinet')) {doc.geometryRevision=5; return}
  const templates=new Map(base.items.map(i=>[i.id,i]))
  const before=new Map(doc.items.map(i=>[i.id,structuredClone(i)]))
  const byId=new Map(doc.items.map(i=>[i.id,i]))
  const ratios=new Map()
  for (const item of doc.items) {
    const key=item.asset || item.id, spec=templates.get(key)
    if (!spec) continue
    const old=previous[key]
    if (old) {
      const scale=item.size.map((v,k)=>v/old[3+k])
      ratios.set(item.id,scale)
      if (item.fixed && !item.curtain) {
        Object.assign(item,{x:spec.x,y:spec.y,z:spec.z,angle:spec.angle,size:[...spec.size]})
      } else {
        const stock=item.room===spec.room && close(item.x,old[0]) &&
          close(item.z,old[2]) && close(item.angle,old[6])
        if (stock) Object.assign(item,{x:spec.x,z:spec.z})
        if (stock && close(item.y,old[1])) item.y=spec.y
        item.size=spec.size.map((v,k)=>v*scale[k])
      }
    }
    for (const k of ['solids','foot','faces']) {
      if (spec[k]) item[k]=structuredClone(spec[k])
      else delete item[k]
    }
    if (components[key]) {
      item.type=spec.type
      const labels={'living-pc':'白色电脑桌及显示器','living-tv':'黑屏与窄架','closet-desk':'白色电脑桌'}
      if (item.name.startsWith(labels[key])) item.name=spec.name+item.name.slice(labels[key].length)
    }
    if (item.mainLight && item.id==='light-kitchen') {
      item.fixtureStyle='batten'
      if (item.size.every((v,k)=>close(v,[.32,.32,.075][k]))) {
        item.size=[...spec.size];item.y+=.075-spec.size[2]
      }
    }
  }
  // Preserve items placed on an old assembly, including objects added by its owner.
  const done=new Set()
  function moveChild(item) {
    if (done.has(item.id)) return
    done.add(item.id)
    const parent=byId.get(item.parent)
    if (!parent) return
    moveChild(parent)
    const old=before.get(item.id), oldParent=before.get(parent.id)
    if (!parent.fixed && close(item.x,old.x) && close(item.z,old.z)) {
      item.x+=parent.x-oldParent.x; item.z+=parent.z-oldParent.z
    }
    const was=surfacePlane(oldParent,old.surfaceId)
    if (!was) return
    // Faces are renumbered when a former monitor or keyboard stops being part of a desk.
    const plane=topAt(parent,old.y)
    if (!plane) return
    const key=parent.asset || parent.id
    if (components[key] || key==='fixed-1' || (old.surfaceId && plane.id!==old.surfaceId)) {
      item.surfaceId=plane.id
      item.y=plane.y+.002
    } else if (close(item.y,old.y)) item.y+=parent.y-oldParent.y
  }
  for (const i of doc.items) moveChild(i)
  const occupied=new Set(byId.keys())
  for (const carrier of [...doc.items]) {
    const key=carrier.asset || carrier.id, pieces=components[key]
    if (!pieces) continue
    const stock=templates.get(key),scale=ratios.get(carrier.id) || [1,1,1]
    for (const asset of pieces) {
      const p=structuredClone(templates.get(asset))
      const [lx,lz]=rotate(p.x-stock.x,p.z-stock.z,-rad(stock.angle))
      const [dx,dz]=rotate(lx*scale[0],lz*scale[1],rad(carrier.angle))
      p.id=carrier.id===key && !occupied.has(asset) ? asset : uid()
      occupied.add(p.id)
      Object.assign(p,{x:carrier.x+dx,z:carrier.z+dz,y:carrier.y+(p.y-stock.y)*scale[2],
        room:carrier.room, angle:carrier.angle+p.angle-stock.angle, stored:carrier.stored,
        size:p.size.map((v,k)=>v*scale[k])})
      if (p.parent) p.parent=carrier.id
      if (carrier.hidden) p.hidden=true
      if (carrier.color) p.color=carrier.color
      if (asset==='living-tv-screen' && 'powered' in carrier) {
        p.powered=carrier.powered;delete carrier.powered
      }
      doc.items.push(p)
    }
  }
  for (const id of ['kitchen-bin','bath-heater','kitchen-fan-cabinet'])
    if (!occupied.has(id)) doc.items.push(structuredClone(templates.get(id)))
  doc.geometryRevision=5
}
