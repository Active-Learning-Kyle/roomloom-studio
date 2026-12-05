import {surfacePlane,supportPoint} from './supports.js'
// Same stock plant geometry and default size throughout the demonstration.
// Preserve a user's explicit resize, placement or colour on migration.
export const PLANT_STOCK_SIZE=[.23446,.32301,.323]
const oldKitchen=[.51731,.31237,.30348]
const sharedFoot=[-.00569,-.00965,.56299,.40865]
export function standardizeStockPlants(doc){
  if(doc.plantRevision)return doc
  const plant=doc.items.find(i=>i.id==='kitchen-plant'&&i.asset==='kitchen-plant')
  if(plant&&plant.size.every((v,k)=>Math.abs(v-oldKitchen[k])<.0005)){
    plant.size=[...PLANT_STOCK_SIZE];plant.foot=[sharedFoot[0],.23108,sharedFoot[2],sharedFoot[3]];delete plant.solids
    const host=doc.items.find(i=>i.id===plant.parent&&!i.stored),plane=host&&surfacePlane(host,plant.surfaceId)
    if(plane){const point=supportPoint(plant,plane,plant.x,plant.z);if(point)Object.assign(plant,point)}
  }
  doc.plantRevision=1
  return doc
}
