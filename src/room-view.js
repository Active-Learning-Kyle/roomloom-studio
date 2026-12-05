// Sample camera positions are measured in metres and kept inside the circulation paths.
const stations = {
  living: {eye:[.65,1.55,.73],target:[2.74,.91,1.83],width:90},
  bed: {eye:[1.28,1.53,-.24],target:[.68,.82,-2.12],width:82},
  closet: {eye:[2.27,1.53,-.23],target:[2.84,.95,-1.83],width:91},
  hall: {eye:[.55,1.52,3.19],target:[.58,1.10,4.92],width:76},
  kitchen: {eye:[.49,1.51,5.36],target:[1.68,.98,5.74],width:102},
  bath: {eye:[1.25,1.44,4.40],target:[2.00,.76,3.76],width:104},
}
export function walkingStation(doc, room, detail) {
  if (doc.kind === 'sample' && room.id === 'kitchen' && detail === 'low-counter')
    return {eye:[1.40,.78,5.98],target:[1.51,.34,5.16],width:90}
  if (doc.kind === 'sample' && stations[room.id]) return stations[room.id]
  const [x,z,X,Z] = room.bounds
  return {eye:[x+(X-x)*.32,Math.min(1.58,room.height*.64),Z-.23],
    target:[X-(X-x)*.28,1.04,z+.1],width:83}
}
export function verticalFov(horizontal, aspect) {
  // Landscape preserves natural proportions; portrait can use a wider vertical lens
  // instead of cropping the entire room to a narrow strip.
  const value = 2 * Math.atan(Math.tan(horizontal*Math.PI/360)/Math.max(.25,aspect))*180/Math.PI
  return Math.max(53,Math.min(108,value))
}