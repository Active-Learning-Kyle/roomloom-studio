import { fits, surfaceY, transform, wallCollision } from './layout.js'
import { isRoomDoor, gatePapers } from './room-doors.js'
// v1.11 untouched stock positions, before the second interior review.
const previousShapes={
"living-console":{"x": 1.4345, "y": 0.008, "z": 2.66352, "angle": 0, "size": [0.965, 0.40496, 0.9285], "room": "living", "parent": null},
"living-plant":{"x": 1.65633, "y": 0.9385, "z": 2.7, "angle": 0, "size": [0.23446, 0.32301, 0.323], "room": "living", "parent": "living-console"},
  "bed-bed": {
    "x": 0.5705,
    "y": 0.0375,
    "z": -1.784,
    "angle": 0,
    "size": [
      1.099,
      1.928,
      0.744
    ],
    "room": "bed",
    "parent": null
  },
  "bed-desk": {
    "x": 0.394,
    "y": 0.0065,
    "z": -2.9365,
    "angle": 0,
    "size": [
      0.738,
      0.337,
      0.8785
    ],
    "room": "bed",
    "parent": null
  },
  "bed-lamp": {
    "x": 0.2035,
    "y": 0.887,
    "z": -2.96,
    "angle": 0,
    "size": [
      0.212,
      0.212,
      0.332
    ],
    "room": "bed",
    "parent": "bed-desk"
  },
  "bed-fan": {
    "x": 0.5405,
    "y": 0.7645,
    "z": -2.927,
    "angle": 0,
    "size": [
      0.1358,
      0.126,
      0.19091
    ],
    "room": "bed",
    "parent": "bed-desk"
  },
  "living-piano": {
    "x": 3.44,
    "y": 0.0245,
    "z": 1.045,
    "angle": 0,
    "size": [
      0.36,
      1.29,
      0.8771
    ],
    "room": "living",
    "parent": null
  },
  "living-stool": {
    "x": 2.955,
    "y": 0.025,
    "z": 1.04,
    "angle": 0,
    "size": [
      0.29,
      0.8,
      0.481
    ],
    "room": "living",
    "parent": null
  },
  "living-pc": {
    "x": 3.42,
    "y": 0,
    "z": 2.01,
    "angle": 0,
    "size": [
      0.4,
      0.64,
      0.6985
    ],
    "room": "living",
    "parent": null
  },
  "living-monitor": {
    "x": 3.464,
    "y": 0.7005,
    "z": 2.01,
    "angle": 0,
    "size": [
      0.216,
      0.5376,
      0.42824
    ],
    "room": "living",
    "parent": "living-pc"
  },
  "living-input": {
    "x": 3.292,
    "y": 0.7005,
    "z": 2.04695,
    "angle": 0,
    "size": [
      0.1,
      0.4131,
      0.0335
    ],
    "room": "living",
    "parent": "living-pc"
  },
  "living-bench": {
    "x": 0.202,
    "y": 0.0175,
    "z": 0.747,
    "angle": 0,
    "size": [
      0.358,
      0.668,
      0.4395
    ],
    "room": "living",
    "parent": null
  },
  "bath-heater": {
    "x": 2.733,
    "y": 1.34821,
    "z": 3.18736,
    "angle": 0,
    "size": [
      0.162,
      0.26129,
      0.62879
    ],
    "room": "bath",
    "parent": null
  },
  "bed-vanity-mirror": {
    "x": 0.408,
    "y": 0.7645,
    "z": -2.964,
    "angle": 0,
    "size": [
      0.122,
      0.197,
      0.251
    ],
    "room": "bed",
    "parent": "bed-desk"
  }
}
const changesets=[
 ['living-bench'],
 ['living-console','living-plant'],
 ['living-piano','living-stool','living-pc','living-monitor','living-input'],
 ['bed-desk','bed-bed','bed-lamp','bed-fan','bed-vanity-mirror'],
 ['bath-heater'],
]
const added=['bath-mirror-cabinet','hall-door-mirror','living-iron-gate','living-trash-bin']
const close=(a,b)=>Math.abs(a-b)<.0003
export function updateInteractions(doc,base) {
  const stock=new Map(base.items.map(i=>[i.id,i]))
  const matches=(i,old)=>i&&old&&i.asset===i.id&&i.room===old.room&&
    (i.parent||null)===old.parent&&!i.stored&&['x','y','z','angle'].every(k=>close(i[k],old[k]))&&i.size.every((n,k)=>close(n,old.size[k]))
  for(const i of doc.items) {
    const next=stock.get(i.asset)
    if(next?.cabinetDoors)i.cabinetDoors=true
    if(isRoomDoor(i)&&next){i.name=next.name;i.open=i.open??next.open}
    if(gatePapers.includes(i.id)&&next&&!i.stored&&['x','y','z','angle'].every(k=>close(i[k],next[k])))
      i.doorMount='living-iron-gate'
  }
  for(const id of added)if(!doc.items.some(i=>i.id===id)&&stock.has(id))doc.items.push(structuredClone(stock.get(id)))
  for(const ids of changesets){
    const modifications=new Map()
    for(const id of ids){
      const i=doc.items.find(o=>o.id===id),next=stock.get(id)
      if(matches(i,previousShapes[id])&&next)modifications.set(id,{...i,x:next.x,y:next.y,z:next.z,angle:next.angle,size:[...next.size]})
    }
    if(!modifications.size)continue
    const trial={...doc,items:doc.items.map(i=>modifications.get(i.id)||i)}
    // Resizing a support changes the height for any personal objects resting on it;
    // keep their horizontal positions, dimensions, rotation and names intact.
    for(const i of trial.items.filter(o=>o.parent&&modifications.has(o.parent)&&!modifications.has(o.id))){
      const old=doc.items.find(p=>p.id===i.parent),next=modifications.get(i.parent)
      modifications.set(i.id,{...i,y:i.y+surfaceY(next,i.surfaceId)-surfaceY(old,i.surfaceId)})
    }
    trial.items=doc.items.map(i=>modifications.get(i.id)||i)
    if(trial.items.filter(i=>modifications.has(i.id)&&!i.fixed&&!i.stored).every(i=>!fits(trial,i)))
      for(const i of doc.items)if(modifications.has(i.id))Object.assign(i,modifications.get(i.id))
  }
  // The old editor could save a cupboard through the trim. Repair only such
  // actual structural collisions, searching nearest legal offsets, keeping children.
  for(const i of doc.items.filter(i=>!i.fixed&&!i.stored&&!i.parent&&wallCollision(doc,i))){
    const original={...i},already=new Set()
    let fixed=false
    for(let radius=.005;radius<=.50&&!fixed;radius+=.005){
      for(let n=0;n<16&&!fixed;n++){
        const a=n*Math.PI/8, proposal={...original,x:original.x+radius*Math.cos(a),z:original.z+radius*Math.sin(a)}
        const k=[proposal.x.toFixed(4),proposal.z.toFixed(4)].join(',')
        if(already.has(k))continue;already.add(k)
        const result=transform(doc,i.id,proposal)
        if(Array.isArray(result)){for(const next of result)Object.assign(doc.items.find(o=>o.id===next.id),next);fixed=true}
      }
    }
  }
  doc.geometryRevision=10
}
