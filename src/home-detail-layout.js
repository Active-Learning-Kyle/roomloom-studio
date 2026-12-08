import {kitchenWindowZ} from './detail-kitchen-hinges.js'
// Independent detail preview. Dimensions (except the owner-measured vanity) are estimates in metres from the two
// reference montages; no source images, addresses, faces or personal prints.
export const DETAIL_REVISION=5
// Bedroom measured by the owner. Keep the shared partition and the living-room
// boundary fixed; the left and window exterior planes are the provisional
// way to absorb the correction without taking space from either neighbour.
export const BED_MEASURED={old:[0,-3.12,1.635,-.1],bounds:[-.165,-3.45,1.635,-.1],doorOuter:.05,headGap:.67}
export const CLOSET_MEASURED={old:[1.735,-3.12,3.645,-.1],bounds:[1.735,-3.45,3.635,-.1],doorOuter:.05}
export const closetWallX=x=>x>=3.645?x-.01:x>3.1?x-.01*(x-3.1)/.545:x
export const bedWallX=x=>x<=0?x-.165:x<.25?x-.165*(1-x/.25):x
export const bedWallZ=z=>z<=-2.9?z-.33:z<-2.6?z-.33*(-2.6-z)/.3:z
export function measuredBedroomFrames(doc,room,frames){
 if(doc.detailRevision!==4&&doc.detailRevision!==5)return frames
 return frames.map((b,k)=>{
  if(room==='kitchen'&&k>=3)return [b[0],b[1],kitchenWindowZ(b[2]),b[3],b[4],kitchenWindowZ(b[5])]
  if(room==='bed'){
   if(k===0||k===4)return [bedWallX(b[0]),b[1],bedWallZ(b[2]),bedWallX(b[3]),b[4],bedWallZ(b[5])]
   if(k===1||k===2||k===3)return [b[0],b[1],-.10,b[3],b[4],.05]
   if(k===5)return null // replaced by the measured model's detail beam
  }
  if(room==='closet'&&doc.detailRevision>=5){
   if(k===0||k>=3)return [closetWallX(b[0]),b[1],bedWallZ(b[2]),closetWallX(b[3]),b[4],bedWallZ(b[5])]
   if(k===1||k===2)return [b[0],b[1],-.10,b[3],b[4],.05]
  }
  if(room==='closet'&&k>=3)return [closetWallX(b[0]),b[1],b[2],closetWallX(b[3]),b[4],b[5]]
  if(room==='living'&&doc.detailRevision>=5&&[4,5,7].includes(k))return [b[0],b[1],-.10,b[3],b[4],.05]
  if(room==='living'&&k===6)return [b[0],b[1],-.10,b[3],b[4],.05]
  return b
 }).filter(Boolean)
}
export const measuredDetailBeams=beams=>beams.map(b=>b.room!=='bed'?b:{...b,min:[b.min[0]-.165,b.min[1],b.min[2]-.33],max:[b.max[0]-.165,b.max[1],b.id==='bed-long-beam'?b.max[2]:b.max[2]-.33]})
export const DETAIL_BEAMS=[
 // The existing lengthwise stainless rod spans the two solid end faces.
 {room:'hall',id:'hall-kitchen-head',min:[.14,2.30,4.752],max:[1.0,2.52,4.83]},
 {room:'hall',id:'hall-side-return',min:[.86,2.33,2.988],max:[1.0,2.52,4.752]},
 // A deeper left-side downstand above the bed and its return at the window.
 {room:'bed',id:'bed-long-beam',min:[0,2.40,-3.12],max:[.18,2.70,-.10],replace:[[0,2.496,-3.12],[.172,2.70,-.10]]},
 {room:'bed',id:'bed-window-pier',min:[0,0,-3.12],max:[.115,2.189,-3.008]},
 // Continuous high beam across the toilet/shower wall.
 {room:'bath',id:'bath-beam',min:[2.59,2.23,3.0],max:[2.821,2.484,4.745],replace:[[2.621,2.294,3.0],[2.821,2.484,4.745]]}
]
export function detailWallObstacles(doc,room){
 if(doc.kind!=='sample'||![1,2,3,4,DETAIL_REVISION].includes(doc.detailRevision))return []
 return (doc.detailRevision>=4?measuredDetailBeams(DETAIL_BEAMS):DETAIL_BEAMS).filter(b=>b.room===room).map(b=>({id:b.id,name:'墙体或横梁',x:(b.min[0]+b.max[0])/2,y:b.min[1],z:(b.min[2]+b.max[2])/2,size:[b.max[0]-b.min[0],b.max[2]-b.min[2],b.max[1]-b.min[1]],angle:0}))
}
export const SCREEN_ID='living-projector-screen'
export const CAGE_ID='living-hamster-cage'
export const SCREEN_METRICS={width:1.78,depth:.072,height:1.34,top:1.267,clothHeight:1.242,clothWidth:1.70}
export const RACK_SIZE=[.6084,.38552,1.019]
export const CAGE_SIZE=[.552,.338,.350]
// Owner-measured vanity: local 660 × 420 × 750 mm. In the bedroom its
// 90-degree pose puts the long edge perpendicular to the window wall.
export const VANITY_SIZE=[.660,.420,.750]
export const BOX_SIZE=[.260,.280,.145]
export const VANITY_MIRROR_SIZE=[.060,.190,.165]
// Shared physical skin and collision solids (local X,Z,centre-Y, X/Z/Y sizes).
export const VANITY_PARTS=[
 {name:'white worktop',p:[0,0,.737,...VANITY_SIZE.slice(0,2),.026]},
 {name:'far-end support',p:[-.318,0,.362,.024,.390,.724]},
 ...[-.180,.180].map(z=>({name:'aisle-side leg',p:[.312,z,.362,.028,.034,.724]})),
 {name:'shallow under-desk tray',p:[.1015,0,.669,.421,.360,.022]},
 {name:'tray front rail',p:[.312,0,.690,.018,.355,.026]},
 {name:'back brace',p:[-.036,-.185,.360,.518,.026,.037]}
]
export const BED_OVERHEAD_SIZE=[1.602,.384,.33]
export const isProjector=i=>i?.asset===SCREEN_ID
export const projectorAction=i=>i.open?'收起投影幕':'放下投影幕'
// The entrance always starts with the gray screen rolled up, including older saved open flags.
export function prepareProjectionScreen(doc){for(const item of doc?.items||[])if(isProjector(item)){item.open=false;item.solids=projectorSolids(item)}return doc}
export function projectorSolids(i){
 const h=SCREEN_METRICS.height
 return [[0,0,(h-.045)/h,1,1,.09/h],...(i.open?[[0,.17,(SCREEN_METRICS.top-SCREEN_METRICS.clothHeight/2)/h,SCREEN_METRICS.clothWidth/SCREEN_METRICS.width,.04,SCREEN_METRICS.clothHeight/h]]:[])]
}
const box=(x,z,cy,w,d,h,size)=>[x/size[0],z/size[1],cy/size[2],w/size[0],d/size[1],h/size[2]]
const f=(id,height,size,w=1,d=1)=>({id,label:'台面',x:0,z:0,w,d,h:height/size[2]})
const newItem=(id,room,name,type,pos,size,extra={})=>({id,asset:id,room,name,type,x:pos[0],y:pos[1],z:pos[2],size:[...size],angle:0,stored:false,mount:'floor',...extra})
// Only applied while creating the new preview's pristine base plan. Imported
// or saved plans are not migrated behind the user's back.
export function detailedSample(base){
 if(base.kind!=='sample')return base
 const d=structuredClone(base),find=id=>d.items.find(i=>i.id===id)
 d.detailRevision=DETAIL_REVISION
 // Owner-confirmed editor values: 210 × 242 × 1.6 cm, room-local
 // X=259.5 cm and Z=129 cm. Only the pristine base plan is corrected.
 const livingRug=find('living-rug'),livingRoom=d.rooms.find(r=>r.id==='living')
 if(livingRug&&livingRoom)Object.assign(livingRug,{size:[2.10,2.42,.016],x:livingRoom.bounds[0]+2.595,z:livingRoom.bounds[1]+1.29,angle:0})
 const bedRoom=d.rooms.find(r=>r.id==='bed')
 if(bedRoom){
  bedRoom.bounds=[...BED_MEASURED.bounds]
  const bed=find('bed-bed');if(bed){bed.x-=.165;bed.z=BED_MEASURED.bounds[1]+BED_MEASURED.headGap+bed.size[1]/2}
  const cab=find('bed-cab');if(cab)cab.x-=.165
  const curtain=find('bed-curtain');if(curtain)curtain.z-=.33
  const light=find('light-bed');if(light){light.x=(bedRoom.bounds[0]+bedRoom.bounds[2])/2;light.z=(bedRoom.bounds[1]+bedRoom.bounds[3])/2}
 }
 const closetRoom=d.rooms.find(r=>r.id==='closet')
 if(closetRoom){closetRoom.bounds=[...CLOSET_MEASURED.bounds];const light=find('light-closet');if(light){light.x=2.685;light.z=-1.775}
  // Keep the window-side cluster anchored to the moved window (no resizing).
  for(const id of ['closet-curtain','closet-seat','closet-cart','closet-rail','closet-mirror']){const i=find(id);if(i)i.z-=.33}
  const upper=find('fixed-8');if(upper){upper.x-=.005;upper.size[0]-=.01}
 }
 const desk=find('bed-desk')
 if(desk){
  // A 660 mm length in the owner-measured 670 mm window-to-headboard gap.
  // The 420 mm depth faces the aisle, on the side wall, clear of the pier.
  Object.assign(desk,{x:.19,z:-3.115,angle:90,size:[...VANITY_SIZE],
   faces:[f('top',VANITY_SIZE[2],VANITY_SIZE,.98,.96)],solids:VANITY_PARTS.map(({p})=>box(...p,VANITY_SIZE))})
  const top=desk.y+desk.size[2]+.002
  // Photo shows a low cream box at the recessed far end, not an 87cm tall
  // floor cabinet. Exact unseen underside/support is explicitly TBC.
  const organizer=newItem('bed-makeup-box','bed','台灯下矮化妆收纳盒','small',[.125,top,-2.93],BOX_SIZE,
   {mount:'top',parent:desk.id,surfaceId:'top',faces:[f('organizer-top',BOX_SIZE[2],BOX_SIZE,.97,.96)]})
  d.items.push(organizer)
  const boxTop=organizer.y+organizer.size[2]+.002
  const lamp=find('bed-lamp');if(lamp)Object.assign(lamp,{x:.086,y:boxTop,z:organizer.z,parent:organizer.id,surfaceId:'organizer-top',mount:'top'})
  const mirror=find('bed-vanity-mirror')
  if(mirror)Object.assign(mirror,{x:.221,z:organizer.z,y:boxTop,angle:0,size:[...VANITY_MIRROR_SIZE],foot:[0,0,.94,.80],parent:organizer.id,surfaceId:'organizer-top',mount:'top'})
  const fan=find('bed-fan');if(fan)Object.assign(fan,{x:.327,z:-2.93,y:top,angle:90,parent:desk.id,surfaceId:'top',mount:'top'})
  const chair=find('bed-vanity-chair');if(chair)Object.assign(chair,{x:.545,z:-3.115})
  d.items.push(newItem('bed-cosmetics','bed','梳妆台化妆用品','small',[.18,top,-3.28],[.21,.19,.17],{mount:'top',parent:desk.id,surfaceId:'top',foot:[0,0,.97,.97]}))
 }
 const overhead=find('fixed-7');if(overhead)Object.assign(overhead,{y:2.35,x:overhead.x-.0825,size:[BED_OVERHEAD_SIZE[0]+.165,BED_OVERHEAD_SIZE[1],BED_OVERHEAD_SIZE[2]]})
 const cab=find('bed-cab')
 if(cab){
  const y=cab.y+cab.size[2]+.002
  for(const [id,z,w,h] of [['bed-frame-a',-.325,.155,.18],['bed-frame-b',-.530,.135,.145]])
   d.items.push(newItem(id,'bed','装饰相框','small',[.130,y,z],[w,.058,h],{mount:'top',parent:cab.id,surfaceId:'top',angle:90}))
 }
 const mat=find('kitchen-rug');if(mat)Object.assign(mat,{name:'四分之一圆花砖纹地垫',size:[.80,.80,.01573],x:1.58,z:5.63,quarterRug:true})
 // Bring the toilet and its matching footstool 10 cm nearer the enclosure.
 for(const id of ['fixed-5','bath-stool']){const i=find(id);if(i)i.z-=.10}
 const rack=find('living-rack')
 if(rack){
  const faces=[f('cage-shelf',.129,RACK_SIZE,.96,.95),f('middle',.563,RACK_SIZE,.96,.95),f('upper',.824,RACK_SIZE,.96,.95),f('top',1.019,RACK_SIZE,.96,.95)]
  const [w,dep,h]=RACK_SIZE
  const solids=[...faces.map(s=>box(0,0,s.h*h-.009,w,dep,.018,RACK_SIZE))]
  for(const x of [-w/2+.011,w/2-.011])for(const z of [-dep/2+.011,dep/2-.011])solids.push(box(x,z,h/2,.017,.017,h,RACK_SIZE))
  solids.push(box(0,-.008,.684,.567,.335,.225,RACK_SIZE),box(0,-.008,.912,.567,.335,.176,RACK_SIZE))
  Object.assign(rack,{name:'白色层架与蓝色收纳盒',faces,solids})
  d.items.push(newItem(CAGE_ID,'living','透明仓鼠笼与小仓鼠','small',[rack.x,rack.y+.131,rack.z],CAGE_SIZE,{mount:'top',parent:rack.id,surfaceId:'cage-shelf',foot:[0,0,.99,.98]}))
 }
 const screen=newItem(SCREEN_ID,'living','卷轴式投影幕','fixture',[1.68,.932,.130],[SCREEN_METRICS.width,SCREEN_METRICS.depth,SCREEN_METRICS.height],{mount:'wall',fixed:true,open:false})
 screen.solids=projectorSolids(screen);d.items.push(screen)
 return d
}
// Geometrically correct quarter-ellipse rug contact in its rotated local
// coordinates. Rectangular empty corners do not lift nearby furniture.
export function quarterRugOverlap(item,rug){
 const angle=(rug.angle||0)*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle)
 const a=(item.angle||0)*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a)
 let poly=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([u,v])=>{
  const x=item.x+ca*u*item.size[0]+sa*v*item.size[1]-rug.x,z=item.z-sa*u*item.size[0]+ca*v*item.size[1]-rug.z
  return [.5-(c*x-s*z)/rug.size[0],.5-(s*x+c*z)/rug.size[1]]
 })
 for(let axis=0;axis<2;axis++){
  const clipped=[]
  for(let k=0;k<poly.length;k++){
   const a=poly[k],b=poly[(k+1)%poly.length],inA=a[axis]>=0,inB=b[axis]>=0
   if(inA)clipped.push(a)
   if(inA!==inB){const t=a[axis]/(a[axis]-b[axis]);clipped.push(a.map((v,j)=>v+(b[j]-v)*t))}
  }
  poly=clipped;if(!poly.length)return false
 }
 if(poly.some(p=>Math.hypot(...p)<.998))return true
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],x=b[0]-a[0],z=b[1]-a[1],l=x*x+z*z
  const t=l?Math.max(0,Math.min(1,-(a[0]*x+a[1]*z)/l)):0
  if(Math.hypot(a[0]+t*x,a[1]+t*z)<.998)return true
 }
 return false
}
