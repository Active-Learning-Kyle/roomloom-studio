import {normalizeLife} from './hamster-life.js'
// Entirely invented sample. No survey, photo, real home, imported layout or measurements.
export const SAVE_KEY='cozy.fictional-demo.v1.plan',CARE_KEY='cozy.fictional-demo.v1.care',PREF_KEY='cozy.fictional-demo.v1.preferences'
export const ROOMS=[
 {id:'living',name:'客廳',en:'Living room',bounds:[0,0,4.6,3.8],floor:'#e5cdab'},
 {id:'study',name:'書房',en:'Study',bounds:[4.8,0,8.0,3.8],floor:'#ded0b6'},
 {id:'kitchen',name:'廚房',en:'Kitchen',bounds:[8.2,0,11.6,3.8],floor:'#e4e1d5'},
 {id:'bedroom',name:'臥室',en:'Bedroom',bounds:[0,4,4.6,7.4],floor:'#dec6a6'},
 {id:'entry',name:'玄關',en:'Entry',bounds:[4.8,4,8,7.4],floor:'#e5d9c7'},
 {id:'bath',name:'浴室',en:'Bathroom',bounds:[8.2,4,11.6,7.4],floor:'#d7e2df'}
].map(r=>({...r,height:2.8}))
export const ENTRANCE={x:2.3,z:-.10,room:'living',width:1.0}
const I=(id,room,type,name,en,x,z,size,color,extra={})=>({id,room,type,name,en,x,z,y:0,size,color,angle:0,...extra})
const fixture=(...args)=>I(...args)
export const INITIAL=[
 I('living-rug','living','rug','米白編織地毯','Woven rug',2.35,2.12,[2.6,2.15,.035],'#ece2ce'),
 I('living-sofa','living','sofa','奶油雙人沙發','Cream sofa',2.35,3.18,[2.28,.83,.91],'#f1e7d7',{angle:180}),
 I('practice-table','living','table','矮圓桌','Low coffee table',2.36,2.06,[.73,.73,.34],'#e2ceb2',{fixtureStyle:'practice-round-table'}),
 I('living-lamp','living','floorLamp','落地燈','Floor lamp',3.95,3.13,[.44,.44,1.64],'#f0dfb8',{powered:false}),
 I('living-tv','living','tv','電視','Television',2.32,.59,[1.36,.29,.95],'#554c45',{powered:false}),
 I('living-console','living','cabinet','低櫃','Low cupboard',.54,.72,[.88,.53,.78],'#c5ac88',{open:false}),
 I('living-projector','living','projector','投影幕','Projector screen',2.3,.14,[1.76,.12,1.29],'#c2c3bf',{y:1.38,open:false,fixed:true}),
 I('habitat','living','habitat','倉鼠小屋','Hamster habitat',.67,2.66,[1.02,.66,.58],'#d3bfa7',{y:.74,fixed:true}),
 I('habitat-table','living','cabinet','倉鼠小屋底櫃','Habitat stand',.67,2.66,[1.12,.71,.74],'#c8b08b',{fixed:true}),
 I('living-art','living','art','暖色風景畫','Warm landscape',2.25,3.68,[.83,.055,.58],'#aa8f72',{y:1.42,fixed:true,angle:180,asset:'artwork-dunes'}),
 I('living-green','living','plant','綠植','Green plant',.54,.72,[.24,.24,.34],'#76936d',{y:.78,parent:'living-console'}),
 I('study-piano','study','piano','電子鋼琴','Digital piano',6.48,3.15,[1.57,.49,.85],'#383332',{angle:180}),
 I('study-chair','study','seat','書桌椅','Desk chair',5.55,1.30,[.58,.55,.90],'#a4aa91'),
 I('study-desk','study','table','橡木書桌','Oak desk',5.54,.59,[1.16,.62,.76],'#c1a079'),
 I('study-monitor','study','tv','電腦顯示器','Computer display',5.55,.62,[.65,.23,.48],'#4b4b4b',{y:.76,powered:false,parent:'study-desk'}),
 I('study-lamp','study','deskLamp','桌燈','Desk lamp',5.12,.47,[.24,.24,.42],'#e5d5b1',{y:.76,parent:'study-desk',powered:false}),
 I('study-plant','study','plant','盆栽','Potted plant',7.48,.65,[.36,.36,.75],'#78956b'),
 I('k-counter','kitchen','counter','工作檯','Worktop',10.15,3.25,[2.6,.64,.91],'#c2ad91',{open:false,fixed:true,angle:180}),
 I('k-tap','kitchen','tap','水龍頭','Tap',10.64,3.25,[.25,.22,.35],'#b5babe',{y:.91,powered:false,fixed:true}),
 I('k-fridge','kitchen','fridge','冰箱','Refrigerator',8.7,3.14,[.77,.72,1.87],'#e3e5e1',{open:false,angle:180}),
 I('k-stove','kitchen','counter','料理桌','Cooking table',10.1,.77,[1.45,.69,.90],'#c6ab89',{open:false}),
 I('k-fan','kitchen','fan','排氣扇','Exhaust fan',11.43,2.3,[.25,.46,.46],'#a9b4af',{y:1.96,powered:false,fixed:true,angle:90}),
 I('bed-bed','bedroom','bed','舒適寢床','Cozy bed',1.35,6.18,[1.8,2.25,.83],'#e3d7c1',{angle:180}),
 I('bed-night','bedroom','table','床邊桌','Nightstand',.52,4.65,[.57,.54,.6],'#d2b692'),
 I('bed-lamp','bedroom','deskLamp','床頭燈','Bedside lamp',.52,4.65,[.22,.22,.4],'#f0d9aa',{y:.6,parent:'bed-night',powered:false}),
 I('bed-wardrobe','bedroom','cabinet','衣櫃','Wardrobe',4.08,6.17,[.85,1.6,2.0],'#e7d9c3',{open:false}),
 I('bed-air','bedroom','aircon','冷氣','Air conditioner',2.4,7.2,[1.15,.23,.32],'#f1efe8',{y:2.3,powered:false,fixed:true}),
 I('bed-art','bedroom','art','晨光掛畫','Morning print',2.85,7.26,[.75,.035,.58],'#bd9372',{y:1.52,fixed:true,angle:180,asset:'artwork-mist'}),
 I('entry-seat','entry','bench','玄關長凳','Entry bench',5.48,6.61,[1.0,.46,.48],'#c5aa84'),
 I('entry-plant','entry','plant','高腳盆栽','Tall planter',7.45,6.61,[.47,.47,.95],'#789b6f'),
 I('entry-mirror','entry','mirror','全身鏡','Full-length mirror',7.8,5.35,[.65,.14,1.75],'#bac9c6',{angle:90}),
 I('bath-toilet','bath','toilet','馬桶','Toilet',8.78,6.85,[.68,.78,.81],'#f4f0e7',{open:false}),
 I('bath-vanity','bath','counter','洗手台','Vanity',10.73,4.62,[1.24,.66,.85],'#d9c8ac',{open:false}),
 I('bath-tap','bath','tap','洗手台水龍頭','Basin tap',10.73,4.62,[.23,.25,.35],'#9faeb2',{y:.85,powered:false,parent:'bath-vanity'}),
 I('bath-shower','bath','shower','淋浴間','Shower',10.79,6.55,[1.3,1.4,2.16],'#cad8d5',{open:false,fixed:true}),
 I('main-door','living','door','大門','Front door',2.3,-.1,[1.0,.085,2.15],'#ae8259',{fixed:true,open:false}),
 I('main-gate','living','gate','鐵栅門','Entry gate',2.3,-.23,[1.0,.065,2.15],'#8a8f84',{fixed:true,open:false}),
 I('bed-door','bedroom','door','臥室門','Bedroom door',2.9,3.9,[.92,.085,2.12],'#c39d75',{fixed:true,open:false})
]
export const initialPlan=()=>structuredClone(INITIAL)
export const clone=v=>structuredClone(v)
export const roomFor=id=>ROOMS.find(r=>r.id===id)
export function rect(item){const ang=(item.angle||0)*Math.PI/180,w=Math.abs(Math.cos(ang))*item.size[0]+Math.abs(Math.sin(ang))*item.size[1],d=Math.abs(Math.sin(ang))*item.size[0]+Math.abs(Math.cos(ang))*item.size[1];return [item.x-w/2,item.z-d/2,item.x+w/2,item.z+d/2]}
export function canPlace(items,item,ignore=new Set()){
 const r=roomFor(item.room);if(!r||item.size.some(v=>!Number.isFinite(v)||v<.01||v>5)||!Number.isFinite(item.x)||!Number.isFinite(item.z)||!Number.isFinite(item.y))return false
 const b=rect(item),a=r.bounds;if(b[0]<a[0]-.01||b[1]<a[1]-.01||b[2]>a[2]+.01||b[3]>a[3]+.01||item.y<0||item.y+item.size[2]>r.height+.01)return false
 if(item.type==='rug')return true
 return !items.some(o=>{
  if(ignore.has(o.id)||o.id===item.id||o.hidden||o.room!==item.room||o.type==='rug'||o.id===item.parent||o.parent===item.id)return false
  if(o.y+o.size[2]<=item.y+.008||item.y+item.size[2]<=o.y+.008)return false
  const c=rect(o);return b[0]<c[2]-.012&&b[2]>c[0]+.012&&b[1]<c[3]-.012&&b[3]>c[1]+.012
 })
}
export function moveGroup(items,ids,dx,dz){
 const group=new Set(ids)
 for(const i of items)if(group.has(i.parent))group.add(i.id)
 const next=items.map(i=>group.has(i.id)?{...i,x:i.x+dx,z:i.z+dz}:i)
 return next.filter(i=>group.has(i.id)).every(i=>canPlace(next,i,group))?next:null
}
export function supportAt(items,x,z,room,exclude=new Set()){
 return items.filter(i=>i.room===room&&!exclude.has(i.id)&&!i.hidden&&['table','cabinet','counter','bench'].includes(i.type)).filter(i=>{const r=rect(i);return x>=r[0]&&z>=r[1]&&x<=r[2]&&z<=r[3]}).sort((a,b)=>b.y+b.size[2]-a.y-a.size[2])[0]
}
export function findSpace(items,item,roomId){
 const r=roomFor(roomId);if(!r)return null
 const [x,z,X,Z]=r.bounds,cx=(x+X)/2,cz=(z+Z)/2
 const candidates=[];for(let a=x+.18;a<X;a+=.14)for(let b=z+.18;b<Z;b+=.14)candidates.push([a,b])
 candidates.sort((a,b)=>Math.hypot(a[0]-cx,a[1]-cz)-Math.hypot(b[0]-cx,b[1]-cz))
 for(const [a,b] of candidates){const p={...item,x:a,z:b,room:roomId};if(canPlace(items,p))return p}
 return null
}
export const MAX_RESIDENTS=10
export const lifeStage=p=>p.age<4?'young':p.age<24?'adult':'senior'
export const freshCare=()=>normalizeLife({version:1,day:0,speed:'normal',food:80,water:80,nextBirth:0,nextId:3,layout:{food:-.34,water:.36,toy:0},residents:[{id:'pet-1',name:'灰灰',color:'gray',age:16,life:27,role:'father'},{id:'pet-2',name:'雪球',color:'white',age:15,life:28,role:'mother'}],records:[]})
export function advanceCare(c,dt,active,canDepart=()=>true){if(!active)return;const days=Math.min(dt,2)/({gentle:300,normal:90,fast:30}[c.speed]||90);c.day+=days;c.food=Math.max(0,c.food-days*1.2);c.water=Math.max(0,c.water-days);for(const r of c.residents)r.age+=days;c.residents=c.residents.filter(r=>{if(r.age<r.life)return true;if(!canDepart(r.id)){r.age=r.life-.00001;return true}for(const p of c.residents)if(p.bond===r.id)p.bond=null;c.records.push({name:r.name,age:Math.floor(r.age),stage:lifeStage(r)});return false})}
export function movedSupply(c,id,delta){if(!Object.hasOwn(c.layout,id))return false;const value=Math.max(-.43,Math.min(.43,c.layout[id]+delta));if(Object.entries(c.layout).some(([k,v])=>k!==id&&Math.abs(v-value)<.16))return false;c.layout[id]=value;return true}
