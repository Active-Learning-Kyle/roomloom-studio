import {waterOutlet,drinkPoint,savedWaterTanks,savedSupplyTanks} from './hamster-supply.js'
import {COATS,appearanceOf,breedSpec} from './hamster-appearance.js'
import {snackStyle} from './hamster-snacks.js'
import {CATALOG,MODULES,initialCatalog,copyCatalog,customLayout,hasTube,hasTerrace,modulePoint,moduleBox,styleIndex,customTunnel,facilityAnchor,tunnelWalls,turnIndex,rotatedPoint} from './hamster-catalog.js'
// Local, fictional game rules. No elapsed wall-clock/offline aging.
import {HABITAT,HABITAT_OBSTACLES,HABITAT_STATIONS,safeHamsterPoint,safeHamsterPath} from './hamster-motion.js'
import {habitatHeight} from './hamster-habitat-terrain.js'
import {TUBE_GATES} from './hamster-tube-route.js'
import {enrichResident,normalizeLife,pairCooldown,pairs,lifePairReason,inviteUnrelated,FAMILY_SCHEMA} from './hamster-life.js'
import {CLOCK_SCHEMA,ADULT_DAY,SENIOR_DAY,MONTH_DAYS,MAX_RESIDENTS,MAX_BREEDING_RESIDENTS,SPEEDS,normalizeSpeed,virtualDays,ageFromLegacy,newVirtualVitals,lifeStage,RESCUE_DAYS,LOSS_GAP_DAYS,stableNumber,pairCareReady,finite} from './hamster-clock.js'
export {ADULT_DAY,SENIOR_DAY,MAX_RESIDENTS,MAX_BREEDING_RESIDENTS,SPEEDS,lifeStage,MONTH_DAYS}
export const CARE_KEY='cozy.habitat.care.v1',BIRTH_COOLDOWN=MONTH_DAYS
export const SUPPLIES={food:{name:'食盆',x:.075,z:-.111,half:.037,depth:.037,min:-.185,max:.185},water:{name:'水瓶',x:-.055,z:-.108,half:.0215,depth:.026,min:-.196,max:.196},toy:{name:'木質玩具',x:.005,z:-.116,half:.012,depth:.012,min:-.208,max:.208}}
export const DEFAULT_LAYOUT=Object.freeze({...Object.fromEntries(Object.entries(SUPPLIES).map(([id,s])=>[id,s.x])),z:Object.freeze(Object.fromEntries(Object.entries(SUPPLIES).map(([id,s])=>[id,s.z]))),stored:Object.freeze([])})
export const copyLayout=l=>({...Object.fromEntries(Object.keys(SUPPLIES).map(id=>[id,l[id]])),z:{...DEFAULT_LAYOUT.z,...l.z},stored:[...(l.stored||[])],...(l.catalog?{catalog:copyCatalog(l.catalog)}:{}),...(styleIndex(l.cageStyle)>0?{cageStyle:styleIndex(l.cageStyle)}:{}),...(fixedTheme(l.theme)?{theme:l.theme}:{})})
export const supplyPosition=(l,id)=>({x:l[id],z:l.z?.[id]??SUPPLIES[id].z,stored:l.stored?.includes(id)||false})
const available=(s,id,n=0)=>!s.layout.stored?.includes(id)&&s[id]>=n
export const careReady=pairCareReady
export const shortage=s=>!available(s,'food',.05)||!available(s,'water',.05)
export const remainingCooldown=pairCooldown
const bounded=(v,lo,hi,fallback)=>Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):fallback
export const residentVitals=p=>({...p,health:bounded(p.health,0,100,100),happiness:bounded(p.happiness,0,100,82),lastAffectionDay:bounded(p.lastAffectionDay,-1,1e10,-1),shortageDays:bounded(p.shortageDays,0,1000,0),cooldownUntil:Math.max(0,finite(p.cooldownUntil)),frail:!!p.frail,snackReadyDay:Math.max(0,finite(p.snackReadyDay))})
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),round=n=>Math.round(n*1000)/1000
import {ageShape} from './hamster-age-shape.js'
export const displayScale=(p,population=2)=>{const normal=ageShape(p.age).scale;return normal*(breedSpec(p.breed).size||1)*(1-.49*clamp((population-10)/20,0,1))}
export const defaultCare=()=>normalizeLife({version:1,clockSchema:CLOCK_SCHEMA,auditSchema:1,themeSchema:1,detailedMemory:{},guideSeen:false,paused:false,pendingSnack:null,lastSnackOutcome:null,layoutRepaired:false,day:0,speed:'1x',food:80,water:80,nextId:1,activeSeconds:0,lastLossDay:-LOSS_GAP_DAYS,layout:copyLayout(DEFAULT_LAYOUT),residents:[
 {id:'hamster-gray',name:'灰灰',color:'gray',age:82,life:158,role:'father'},
 {id:'hamster-white',name:'雪球',color:'white',age:77,life:170,role:'mother'}
].map(residentVitals),records:[]})
const fixed=HABITAT_OBSTACLES.filter(o=>!['food bowl','water bottle base'].includes(o.name))
const obstacleNames={food:'food bowl',water:'water bottle base',toy:'wood chew toy'}
function supplyBox(layout,id){
 const d=SUPPLIES[id],p=supplyPosition(layout,id)
 return {name:obstacleNames[id],x:[p.x-d.half,p.x+d.half],z:[p.z-d.depth,p.z+d.depth]}
}
export function habitatObstacles(layout=DEFAULT_LAYOUT){
 return [...(customLayout(layout)?[...(hasTube(layout)?fixed.filter(o=>!['wheel stand','wood hide'].includes(o.name)):[]),...(customTunnel(layout)?tunnelWalls(customTunnel(layout)):[]),...['house','wheel'].filter(id=>layout.catalog.items[id]).map(id=>moduleBox(id,layout.catalog.items[id]))]:fixed),...Object.keys(SUPPLIES).filter(id=>!supplyPosition(layout,id).stored).map(id=>supplyBox(layout,id))]
}
// Keep saved placements intact. Choose the open-facing nozzle orientation
// from the same legal floor mask used by the resident planner.
export function waterLayoutOutlet(layout){
 const p=supplyPosition(layout,'water');if(p.stored)return null;
 const obs=habitatObstacles(layout),yaw=Math.atan2(-p.x,-p.z);
 for(const delta of [0,.35,-.35,.70,-.70,1.05,-1.05,1.4,-1.4]){
  const t=waterOutlet(p.x,p.z,{x:Math.sin(yaw+delta),z:Math.cos(yaw+delta)}),q=drinkPoint(t,.61),r=.027;
  if(!safeHamsterPoint(q.x,q.z,r,obs))continue;
  const end={x:q.x+t.dx*.018,z:q.z+t.dz*.018};
  if(safeHamsterPath([q.x,q.z],[end.x,end.z],r,obs))return t;
 }
 return null
}
const intersects=(a,b,gap=.004)=>a.x[0]<b.x[1]+gap&&a.x[1]>b.x[0]-gap&&a.z[0]<b.z[1]+gap&&a.z[1]>b.z[0]-gap
export const HABITAT_THEMES=Object.freeze([
 {id:'rainforest',zh:'春霧雨林',en:'Spring Rainforest',thumbnail:'theme-r36-rainforest.webp',bedding:2,house:1,wheel:1,food:1,water:1,facility:0,cage:2},
 {id:'lake',zh:'夏日別墅',en:'Summer Villa',thumbnail:'theme-r36-lake.webp',bedding:0,house:0,wheel:0,food:1,water:1,facility:2,cage:0},
 {id:'desert',zh:'秋色綠洲',en:'Autumn Oasis',thumbnail:'theme-r36-desert.webp',bedding:1,house:0,wheel:2,food:0,water:0,facility:2,cage:1},
 {id:'snow',zh:'冬雪村落',en:'Winter Village',thumbnail:'theme-r36-snow.webp',bedding:0,house:0,wheel:0,food:2,water:0,facility:0,cage:0}
])
export const fixedTheme=id=>HABITAT_THEMES.some(t=>t.id===id)
export const themeSpec=id=>HABITAT_THEMES.find(t=>t.id===id)||HABITAT_THEMES[0]
export function themeLayout(id){
 if(!fixedTheme(id))return null
 const t=themeSpec(id),l=emptyHabitatLayout();l.theme=id;if(t.cage)l.cageStyle=t.cage
 Object.assign(l.catalog,{bedding:t.bedding,food:t.food,water:t.water})
 const add=(id,style,x,z)=>l.catalog.items[id]={style,x,z}
 add('house',t.house,.055,-.09);add('wheel',t.wheel,-.14,-.10)
 if(t.facility!==null)add('facility',t.facility,0,.068)
 if(id==='desert')add('sand',2,.18,.015)
 return l
}
export function selectHabitatTheme(state,id){
 if(id!=='custom'&&id!=='legacy'&&!fixedTheme(id))return {ok:false,reason:'theme-invalid'}
 if((state.layout.theme||'custom')===id&&customLayout(state.layout))return {ok:false,reason:'edge'}
 if(!fixedTheme(state.layout.theme)){
  if(customLayout(state.layout))state.customLayoutBackup=copyLayout(state.layout)
  else state.legacyLayout=copyLayout(state.layout)
 }
 const target=id==='legacy'?state.legacyLayout:id==='custom'?(state.customLayoutBackup||emptyHabitatLayout()):themeLayout(id)
 if(!target||!validHabitatLayout(target))return {ok:false,reason:'blocked'}
 state.layout=copyLayout(target);state.themeSchema=1;return {ok:true,layout:state.layout}
}
export function emptyHabitatLayout(){const l=copyLayout(DEFAULT_LAYOUT);l.catalog=initialCatalog();l.stored=['toy'];l.food=-.18;l.z.food=.065;l.water=.185;l.z.water=-.095;return l}
function validCustom(l){
 if(!l.catalog||l.catalog.version!==1||!l.catalog.items||typeof l.catalog.items!=='object'||Array.isArray(l.catalog.items)||Object.keys(l.catalog.items).some(id=>!MODULES.includes(id))||!Array.isArray(l.stored)||l.stored.some(id=>id!=='toy'))return false
 if(!['bedding','food','water'].every(id=>[0,1,2].includes(l.catalog[id])))return false
 const boxes=[]
 for(const id of ['food','water','toy']){const p=supplyPosition(l,id),s=SUPPLIES[id];if(!Number.isFinite(p.x)||!Number.isFinite(p.z)||p.x<s.min||p.x>s.max||p.z<-.117||p.z>.116-s.depth)return false;if(!p.stored)boxes.push(supplyBox(l,id))}
 for(const [id,p] of Object.entries(l.catalog.items)){
  const spec=CATALOG[id];if(![0,1,2].includes(p.style)||!Number.isFinite(p.x)||!Number.isFinite(p.z))return false
  if(spec.fixed){const a=facilityAnchor(p.style);if(Math.abs(p.x-a[0])>.001||Math.abs(p.z-a[1])>.001)return false;if(p.style===1)boxes.push({name:'local tunnel',x:[p.x-.047,p.x+.047],z:[p.z-.037,p.z+.037]});continue}
  if(p.turn!==undefined&&(!Number.isInteger(p.turn)||p.turn<0||p.turn>3))return false
  const b=moduleBox(id,p);if(b.x[0]<-.224||b.x[1]>.224||b.z[0]<-.135||b.z[1]>.135)return false;if(b.z[1]>.047&&b.x[0]<.070&&b.x[1]>-.070)return false
  boxes.push(b)
 }
 for(let i=0;i<boxes.length;i++){if(boxes.slice(0,i).some(b=>intersects(b,boxes[i],.005)))return false}
 if(hasTerrace(l)&&boxes.some(b=>b.x[0]<.123&&b.x[1]>-.123&&b.z[1]>.012&&b.z[0]<.133))return false
 const obs=habitatObstacles(l),r=.027,front=[0,.086]
 if(!safeHamsterPoint(...front,r,obs))return false
 if(hasTube(l)&&boxes.some(b=>fixed.filter(x=>!['wheel stand','wood hide'].includes(x.name)).some(x=>intersects(b,x,.002))))return false
 const goals=[{...supplyPosition(l,'food'),reach:.105},{...supplyPosition(l,'water'),reach:.085}]
 if(l.catalog.items.house){const p=l.catalog.items.house;goals.push({...rotatedPoint(p,0,.08),reach:.027})}
 if(l.catalog.items.wheel){const p=l.catalog.items.wheel;goals.push({...rotatedPoint(p,0,.084),reach:.035})}
 if(hasTube(l))for(const p of TUBE_GATES)goals.push({...p,reach:.025})
 const local=customTunnel(l);const nodes=[front];if(local){for(let x=local.x-.080;x<=local.x+.081;x+=.020)if(safeHamsterPoint(x,local.z,r,obs))nodes.push([x,local.z]);goals.push({x:local.x,z:local.z,reach:.018})}for(let x=-.18;x<=.181;x+=.024)for(let z=-.096;z<=.0961;z+=.024)if(safeHamsterPoint(x,z,r,obs))nodes.push([x,z])
 const queue=[front],seen=new Set([front]);while(queue.length){const a=queue.shift();for(const b of nodes)if(!seen.has(b)&&Math.hypot(b[0]-a[0],b[1]-a[1])<.039&&safeHamsterPath(a,b,r,obs)){seen.add(b);queue.push(b)}}
 return seen.size>=18&&goals.every(g=>[...seen].some(p=>Math.hypot(p[0]-g.x,p[1]-g.z)<=g.reach))
}
// New placements include projecting eaves, the back of the spinning
// wheel and the entire round dish. Keep the original route grid and
// deserialisation rules for already saved layouts.
function fitsVisibleProps(layout,changed){
 if(!customLayout(layout))return true
 const boxes=[]
 for(const id of ['food','water','toy'])if(!supplyPosition(layout,id).stored)boxes.push({...supplyBox(layout,id),id})
 for(const [id,p] of Object.entries(layout.catalog.items)){
  if(id==='facility'&&p.style!==1)continue
  let [w,d]=id==='wheel'?[.0812,.0401]:id==='sand'?[.042,.042]:id==='house'?[[.0681,.0448],[.066,.0423],[.069,.0436]][p.style]:[.047,.037]
  if(turnIndex(p.turn)%2)[w,d]=[d,w]
  boxes.push({id,x:[p.x-w,p.x+w],z:[p.z-d,p.z+d]})
 }
 const target=boxes.find(b=>b.id===changed)
 return !target||!boxes.some(b=>b!==target&&intersects(b,target,.0005))
}
export function previewCatalog(layout,id,style,x,z,remove=false,turn=undefined){
 if(fixedTheme(layout.theme)||(!customLayout(layout)&&id!=='cage')||!CATALOG[id]||!Number.isInteger(style)||style<0||style>2)return {ok:false,reason:'blocked'}
 if(id==='cage'){const next=copyLayout(layout);if(style)next.cageStyle=style;else delete next.cageStyle;return {ok:validHabitatLayout(next),reason:null,layout:next,position:null}}
 const next=copyLayout(layout),c=next.catalog,s=CATALOG[id]
 if(!MODULES.includes(id))c[id]=style
 else if(remove)delete c.items[id]
 else {const prior=modulePoint(next,id);const a=s.fixed?facilityAnchor(style):s.anchor;c.items[id]={x:s.fixed?a[0]:round(Number.isFinite(x)?x:prior.x),z:s.fixed?a[1]:round(Number.isFinite(z)?z:prior.z),style,...(!s.fixed&&turnIndex(turn??prior.turn)>0?{turn:turnIndex(turn??prior.turn)}:{})}}
 const ok=validCustom(next)&&fitsVisibleProps(next,id)&&!!waterLayoutOutlet(next)
 return {ok,reason:ok?null:'blocked',layout:next,position:MODULES.includes(id)?c.items[id]:null}
}
export function catalogSlots(layout,id,style){if(!MODULES.includes(id))return [];const spec=CATALOG[id];if(spec.fixed){const a=facilityAnchor(style);return previewCatalog(layout,id,style,...a).ok?[a]:[];}const out=[spec.anchor];for(let x=-.18;x<=.181;x+=.04)for(let z=-.09;z<=.092;z+=.035)out.push([round(x),round(z)]);return out.filter(([x,z])=>previewCatalog(layout,id,style,x,z).ok)}
export function validHabitatLayout(candidate){
 if(candidate?.cageStyle!==undefined&&![0,1,2].includes(candidate.cageStyle))return false
 if(customLayout(candidate))return validCustom(candidate)
 if(!candidate||typeof candidate!=='object'||candidate.stored&&(!Array.isArray(candidate.stored)||candidate.stored.some(id=>!SUPPLIES[id])||new Set(candidate.stored).size!==candidate.stored.length))return false
 const boxes=[]
 for(const [id,s] of Object.entries(SUPPLIES)){
  const p=supplyPosition(candidate,id)
  if(!Number.isFinite(p.x)||!Number.isFinite(p.z)||p.x<s.min-.0001||p.x>s.max+.0001||p.z<-.117-.0001||p.z>.116-s.depth+.0001)return false
  if(p.stored)continue
  const b=supplyBox(candidate,id)
  // All accessories sit on the flat bedding, not the sloped terrace or walls.
  if(Math.max(...b.x.flatMap(x=>b.z.map(z=>habitatHeight(x,z))),habitatHeight(p.x,p.z))>.038)return false
  if(boxes.some(o=>intersects(b,o,.006))||fixed.some(o=>intersects(b,o,.001)))return false
  boxes.push(b)
 }
 const obs=habitatObstacles(candidate)
 // Preserve the original full-size tunnel return corridor, and access
 // to the wheel and nest; do not dismantle fixed structures.
 const left=[TUBE_GATES[0].x,TUBE_GATES[0].z],right=[TUBE_GATES[1].x,TUBE_GATES[1].z]
 return safeHamsterPath(left,right,.045,obs)&&safeHamsterPath(left,[-.159,-.012],.045,obs)&&safeHamsterPath(right,[.177,-.018],.045,obs)
}
export function previewSupply(layout,id,x,z=undefined,stored=false){
 if(fixedTheme(layout.theme))return {ok:false,reason:'fixed-theme'}
 if(!SUPPLIES[id]||!Number.isFinite(x)||z!==undefined&&!Number.isFinite(z))return {ok:false,reason:'blocked'}
 const s=SUPPLIES[id],next=copyLayout(layout)
 if(customLayout(layout)&&['food','water'].includes(id))return {ok:false,reason:'blocked'}
 next[id]=round(clamp(Math.round((x-s.x)/.01)*.01+s.x,s.min,s.max))
 next.z[id]=z===undefined?supplyPosition(layout,id).z:round(clamp(Math.round((z-s.z)/.01)*.01+s.z,-.117,.116-s.depth))
 next.stored=next.stored.filter(k=>k!==id);if(stored)next.stored.push(id)
 const onFloor=stored||z===undefined||x>=s.min-.005&&x<=s.max+.005&&z>=-.122&&z<=.121-s.depth
 const ok=onFloor&&validHabitatLayout(next)&&fitsVisibleProps(next,id)&&(next.stored.includes('water')||!!waterLayoutOutlet(next))
 return {ok,reason:ok?null:'blocked',layout:next,position:supplyPosition(next,id)}
}
export function moveSupply(state,id,x,z,stored=false){
 const result=previewSupply(state.layout,id,x,z,stored)
 if(!result.ok)return result
 if(JSON.stringify(result.layout)===JSON.stringify(copyLayout(state.layout)))return {ok:false,reason:'edge'}
 state.layout=result.layout;return result
}
export function replaceSupplyLayout(state,next){
 if(fixedTheme(state.layout.theme))return {ok:false,reason:'fixed-theme'}
 if(!validHabitatLayout(next))return {ok:false,reason:'blocked'}
 state.layout=copyLayout(next);return {ok:true,layout:state.layout}
}
export function repairHabitatLayout(raw){
 if(['cream','forest','circus'].includes(raw?.theme))return themeLayout('rainforest')
 if(fixedTheme(raw?.theme)){const preset=themeLayout(raw.theme);if(validHabitatLayout(preset))return preset}
 if(validHabitatLayout(raw))return copyLayout(raw)
 if(customLayout(raw)){let l=emptyHabitatLayout(),c=copyCatalog(raw.catalog);if(styleIndex(raw.cageStyle)>0)l.cageStyle=styleIndex(raw.cageStyle);if(c){for(const id of ['bedding','food','water'])l.catalog[id]=c[id];for(const [id,p] of Object.entries(c.items)){const r=previewCatalog(l,id,p.style,p.x,p.z,false,p.turn);if(r.ok)l=r.layout}}return l}
 if(!raw||typeof raw!=='object'||Object.keys(SUPPLIES).some(id=>!Number.isFinite(raw[id]))||raw.stored&&!Array.isArray(raw.stored))return copyLayout(DEFAULT_LAYOUT)
 const l=copyLayout(raw),ids=Object.keys(SUPPLIES),active=ids.filter(id=>!l.stored.includes(id)),work=copyLayout(l)
 // A new fixed facility may invalidate a formerly valid location. Preserve
 // all unaffected accessories first; only then minimize distance moved.
 // Search the full legal grid instead of resetting the entire enclosure
 // when the closest safe spot is more than 3 game centimetres away.
 for(const id of ids.filter(id=>l.stored.includes(id))){
  const d=SUPPLIES[id]
  if(!Number.isFinite(work[id])||work[id]<d.min||work[id]>d.max)work[id]=d.x
  if(!Number.isFinite(work.z[id])||work.z[id]<-.117||work.z[id]>.116-d.depth)work.z[id]=d.z
 }
 const candidates=new Map()
 for(const id of active){
  const d=SUPPLIES[id],solo={...copyLayout(work),stored:ids.filter(x=>x!==id)},points=[],seen=new Set()
  const add=(x,z)=>{
   const c=copyLayout(solo);c[id]=x;c.z[id]=z
   if(!validHabitatLayout(c))return
   const key=x+':'+z;if(seen.has(key))return;seen.add(key)
   const distance=Math.hypot(x-l[id],z-l.z[id]);points.push({x,z,distance,moved:distance>1e-5?1:0})
  }
  add(l[id],l.z[id]);add(d.x,d.z)
  for(let i=Math.ceil((d.min-d.x)/.01);i<=Math.floor((d.max-d.x)/.01);i++)
   for(let j=Math.ceil((-.117-d.z)/.01);j<=Math.floor((.116-d.depth-d.z)/.01);j++)add(round(d.x+i*.01),round(d.z+j*.01))
  points.sort((a,b)=>a.moved-b.moved||a.distance-b.distance);candidates.set(id,points)
 }
 let best=null,bestMoved=Infinity,bestCost=Infinity
 const boxes=[]
 function search(i,moved,cost){
  if(moved>bestMoved||moved===bestMoved&&cost>=bestCost)return
  if(i===active.length){if(validHabitatLayout(work)){best=copyLayout(work);bestMoved=moved;bestCost=cost}return}
  const id=active[i]
  for(const p of candidates.get(id)){
   work[id]=p.x;work.z[id]=p.z
   const box=supplyBox(work,id);if(boxes.some(o=>intersects(o,box,.006)))continue
   boxes.push(box);search(i+1,moved+p.moved,cost+p.distance);boxes.pop()
  }
 }
 search(0,0,0)
 if(best)return best
 const fallback=copyLayout(DEFAULT_LAYOUT);fallback.stored=[...l.stored];return validHabitatLayout(fallback)?fallback:copyLayout(DEFAULT_LAYOUT)
}
export function sanitizeCare(raw){
 const base=defaultCare()
 if(raw?.version!==1||!Array.isArray(raw.residents))return base
 const modern=raw.clockSchema===CLOCK_SCHEMA,day=Math.max(0,finite(raw.day))*(modern?1:5)
 const oldLeft=Number.isFinite(raw.nextBirthAt)?clamp(raw.nextBirthAt-finite(raw.activeSeconds),0,30):clamp((finite(raw.nextBirth)-finite(raw.day))/1.65*30,0,30)
 const ages=n=>modern?n:ageFromLegacy(n),ids=new Set()
 const residents=raw.residents.filter(p=>p&&typeof p.id==='string'&&!ids.has(p.id.slice(0,64))&&p.id.length>0&&COATS.some(c=>c.id===p.color)&&Number.isFinite(p.age)&&Number.isFinite(p.life)&&p.age>=0&&p.life>0&&(ids.add(p.id.slice(0,64)),true)).slice(0,MAX_RESIDENTS).map(p=>residentVitals(enrichResident({id:p.id.slice(0,64),name:String(p.name||'小豆').slice(0,22),...appearanceOf(p),happiness:p.happiness,lastAffectionDay:p.lastAffectionDay,age:ages(p.age),life:Math.max(1,ages(p.life)),role:['father','mother'].includes(p.role)?p.role:'resident',sex:p.sex,genes:p.genes,parents:p.parents,grandparents:p.grandparents,bond:p.bond,health:p.health,shortageDays:modern?p.shortageDays:finite(p.shortageSeconds)*.2,cooldownUntil:modern?p.cooldownUntil:day+(p.age>=4?oldLeft:0),frail:p.frail,snackReadyDay:modern?p.snackReadyDay:0})))
 const records=Array.isArray(raw.records)?raw.records.filter(r=>r&&typeof r.name==='string'&&Number.isFinite(r.age)).slice(-80).map(r=>({name:r.name.slice(0,22),...(typeof r.id==='string'?{id:r.id.slice(0,64),parents:Array.isArray(r.parents)?r.parents.filter(x=>typeof x==='string').slice(0,2):[],grandparents:Array.isArray(r.grandparents)?r.grandparents.filter(x=>typeof x==='string').slice(0,4):[]}:{}),age:round(ages(r.age)),stage:['young','adult','senior'].includes(r.stage)?r.stage:'senior',cause:['shortage','frail','adopted'].includes(r.cause)?r.cause:'age',day:Math.max(0,finite(r.day))*(modern?1:5)})):[]
 const historicalIds=[...residents,...records].flatMap(p=>[p.id,...(p.parents||[]),...(p.grandparents||[])])
 const boundedNextId=Number.isSafeInteger(raw.nextId)&&raw.nextId>0&&raw.nextId<Number.MAX_SAFE_INTEGER-100?raw.nextId:1
 const pending=raw.pendingSnack&&residents.some(p=>p.id===raw.pendingSnack.id)?{id:raw.pendingSnack.id,day:clamp(finite(raw.pendingSnack.day,day),0,day)}:null
 const snackOut=raw.lastSnackOutcome
 const lastSnackOutcome=snackOut&&typeof snackOut.id==='string'&&['fed','cancelled','food','space'].includes(snackOut.reason)&&Number.isFinite(snackOut.day)?{id:snackOut.id,day:clamp(snackOut.day,0,day),reason:snackOut.reason,gain:clamp(finite(snackOut.gain),0,8),...(snackOut.style?{style:snackStyle(snackOut.style)}:{})}:null
 const detailedMemory=Object.fromEntries(HABITAT_THEMES.filter(t=>raw.detailedMemory?.[t.id]).map(t=>{const m=raw.detailedMemory[t.id];return [t.id,{stash:Math.floor(clamp(finite(m.stash),0,36)),dig:clamp(finite(m.dig),0,1),carried:Object.fromEntries(residents.filter(p=>Number.isFinite(m.carried?.[p.id])).map(p=>[p.id,Math.floor(clamp(m.carried[p.id],0,6))]))}]}))
 const tanks=savedWaterTanks(raw),foodTanks=savedSupplyTanks(raw,'food');return normalizeLife({...base,detailedMemory,...(tanks?{waterTanks:tanks}:{}),...(foodTanks?{foodTanks}:{}),...(raw.legacyLayout&&!raw.legacyLayout.theme&&validHabitatLayout(raw.legacyLayout)&&!customLayout(raw.legacyLayout)?{legacyLayout:copyLayout(raw.legacyLayout)}:{}),...(raw.customLayoutBackup&&!raw.customLayoutBackup.theme&&validHabitatLayout(raw.customLayoutBackup)&&customLayout(raw.customLayoutBackup)?{customLayoutBackup:copyLayout(raw.customLayoutBackup)}:{}),residents,records,day,lastSnackOutcome,layoutRepaired:!!raw.layoutRepaired||!!raw.layout&&!validHabitatLayout(raw.layout),guideSeen:!!raw.guideSeen,paused:!!raw.paused,pendingSnack:pending,speed:normalizeSpeed(raw.speed),food:clamp(finite(raw.food,80),0,100),water:clamp(finite(raw.water,80),0,100),nextId:Math.max(1,boundedNextId,...historicalIds.map(id=>{const n=Number(String(id).match(/^hamster-baby-(\d+)$/)?.[1]);return Number.isSafeInteger(n)&&n>0&&n<Number.MAX_SAFE_INTEGER-100?n+1:1})),activeSeconds:bounded(raw.activeSeconds,0,1e10,0),lastLossDay:modern?bounded(raw.lastLossDay,-LOSS_GAP_DAYS,day,-LOSS_GAP_DAYS):day-LOSS_GAP_DAYS,layout:repairHabitatLayout(raw.layout)},raw)
}
// Single-arrival helper retained for offline simulation fixtures. Live
// pairing always uses the transactional litter state machine in hamster-life.
export function birthReason(state){
 if(state.residents.length>=MAX_BREEDING_RESIDENTS)return 'breeding-full'
 if(state.residents.filter(p=>lifeStage(p)==='adult').length<2)return 'adults'
 return lifePairReason(state)
}
export function addResident(state,random=Math.random,canPlace=()=>true){
 const reason=birthReason(state);if(reason)return {ok:false,reason}
 const [a,b]=pairs(state,true)[0],r=random(),id=state.nextId,color=r<.12?'gold':r<.56?'white':'gray',p={id:'hamster-baby-'+id,name:(color==='gold'?'金豆':color==='white'?'奶糖':'芝麻')+' '+id,color,age:0,role:'resident',...newVirtualVitals(id,random)}
 if(!canPlace(p))return {ok:false,reason:'space'}
 const resident=residentVitals(enrichResident(p));state.nextId++;state.residents.push(resident)
 for(const q of state.residents.filter(q=>q.id===a.id||q.id===b.id))q.cooldownUntil=state.day+MONTH_DAYS
 return {ok:true,resident}
}
export function adoptResident(state,random=Math.random,canPlace=()=>true){if(state.residents.length>=2)return {ok:false,reason:'adopt'};return inviteUnrelated(state,random,canPlace)}
// The calendar is the sole authority for resource use. The scene's
// normal eating/drinking animations represent this budget; an explicitly
// requested snack can debit an extra amount only on actual arrival.
export function dailyUsage(state){
 const units=state.residents.reduce((n,p)=>n+(lifeStage(p)==='young'?.45+.55*clamp(p.age/ADULT_DAY,0,1):lifeStage(p)==='senior'?.8:1),0)
 return {food:units*.45,water:units*.60}
}
function ageStep(state,days,canDepart,departed,physical=false){
 state.day+=days
 if(state.pendingSnack&&state.day-state.pendingSnack.day>=12){state.lastSnackOutcome={id:state.pendingSnack.id,day:state.day,reason:'space',gain:0};state.pendingSnack=null}
 const integrated=age=>age<=ADULT_DAY?.45*age+.275*age*age/ADULT_DAY:.725*ADULT_DAY+Math.min(age-ADULT_DAY,SENIOR_DAY-ADULT_DAY)+.8*Math.max(0,age-SENIOR_DAY)
 const units=state.residents.reduce((n,p)=>n+integrated(p.age+days)-integrated(p.age),0)
 const usage={food:units*.45,water:units*.60}
 if(!physical)for(const id of ['food','water'])if(!state.layout.stored?.includes(id))state[id]=Math.max(0,state[id]-usage[id])
 const missing=shortage(state)
 for(const p of state.residents){
  if(!Number.isFinite(p.health))p.health=100
  if(!Number.isFinite(p.happiness))p.happiness=82
  const comfortable=!missing&&state.food>=15&&state.water>=15&&p.health>=70
  p.happiness=clamp(p.happiness+days*(comfortable?1.7:missing?-2.4:-.85),0,100)
  if(!Number.isFinite(p.shortageDays))p.shortageDays=0
  const offset=stableNumber(p.id)*6,grace=RESCUE_DAYS+offset-(p.frail&&p.age<ADULT_DAY?3:0)
  if(missing){const before=p.shortageDays;p.shortageDays+=days;const beyond=Math.max(0,p.shortageDays-grace)-Math.max(0,before-grace);p.health=Math.max(0,p.health-beyond*(p.frail&&p.age<ADULT_DAY?5.8:4.2+offset*.18))}
  else{p.shortageDays=0;p.health=Math.min(100,p.health+days*(p.frail&&p.age<ADULT_DAY?2.5:4))}
  // Age always advances on the same calendar, even when a resident is ill.
  // Care changes health/survival, not the definition of a game day.
  p.age+=days
  if(Math.abs(p.age-ADULT_DAY)<1e-8)p.age=ADULT_DAY;if(Math.abs(p.age-SENIOR_DAY)<1e-8)p.age=SENIOR_DAY
  const careEnd=missing&&p.shortageDays>=grace&&p.health<=0
  if(!careEnd)continue
  if(state.day-state.lastLossDay<LOSS_GAP_DAYS-1e-8||!canDepart(p.id)){continue}
  state.lastLossDay=state.day
  state.records.push({id:p.id,parents:[...(p.parents||[])],grandparents:[...(p.grandparents||[])],name:p.name,age:round(p.age),stage:lifeStage(p),cause:p.frail&&p.age<ADULT_DAY?'frail':'shortage',day:round(state.day)})
  departed.push(p.id)
 }
 if(departed.length){if(departed.includes(state.pendingSnack?.id))state.pendingSnack=null;state.residents=state.residents.filter(p=>!departed.includes(p.id));for(const p of state.residents)if(departed.includes(p.bond))p.bond=null;state.records=state.records.slice(-80)}
}
export function sendToNewHome(state,ids,canRelease=()=>true){
 if(!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length)return {ok:false,reason:'send-select'}
 const selected=ids.map(id=>state.residents.find(p=>p.id===id))
 if(selected.some(p=>!p))return {ok:false,reason:'resident'}
 if(selected.some(p=>!canRelease(p.id)))return {ok:false,reason:'send-busy'}
 const gone=new Set(ids)
 if(state.pairing&&(gone.has(state.pairing.father)||gone.has(state.pairing.mother))){
  const pair=state.pairing;for(const p of state.residents.filter(p=>!gone.has(p.id)&&(p.id===pair.father||p.id===pair.mother)))p.cooldownUntil=Math.max(p.cooldownUntil||0,state.day+(pair.delivered?MONTH_DAYS:3))
  state.lastPairOutcome={reason:'cancelled',day:state.day,delivered:pair.delivered};state.pairing=null
 }
 for(const p of selected)state.records.push({id:p.id,parents:[...(p.parents||[])],grandparents:[...(p.grandparents||[])],name:p.name,age:round(p.age),stage:lifeStage(p),cause:'adopted',day:round(state.day)})
 state.residents=state.residents.filter(p=>!gone.has(p.id));for(const p of state.residents)if(gone.has(p.bond))p.bond=null
 if(gone.has(state.pendingSnack?.id))state.pendingSnack=null
 state.records=state.records.slice(-80);return {ok:true,residents:selected}
}
export function advanceCare(state,seconds,active,canDepart=()=>true,physical=false){
 if(!active||state.paused||!Number.isFinite(seconds)||seconds<=0)return []
 const dt=Math.min(seconds,2),d=virtualDays(dt,state.speed),steps=Math.max(1,Math.ceil(d/.1)),departed=[]
 state.activeSeconds=(state.activeSeconds||0)+dt
 for(let i=0;i<steps;i++)ageStep(state,d/steps,canDepart,departed,physical)
 return departed
}
export function fillSupply(state,id){if(!['food','water'].includes(id)||state.layout.stored?.includes(id))return false;state[id]=100;return true}
export function consumeSupply(state,id,amount=3){if(!['food','water'].includes(id)||!Number.isFinite(amount)||amount<=0||!available(state,id,amount))return false;state[id]=Math.max(0,state[id]-amount);return true}
export const SNACK_COST=5,SNACK_COOLDOWN=2
export function snackReason(state,id){
 const p=state.residents.find(p=>p.id===id)
 if(!p)return 'resident'
 if(state.pendingSnack)return 'snack-pending'
 if(p.snackReadyDay>state.day+1e-8)return 'snack-cooldown'
 if(!available(state,'food',SNACK_COST))return 'food'
 return null
}
export function requestSnack(state,id){const reason=snackReason(state,id);if(reason)return {ok:false,reason};state.pendingSnack={id,day:state.day};state.lastSnackOutcome=null;return {ok:true}}
export function cancelSnack(state){if(!state.pendingSnack)return {ok:false,reason:'resident'};const id=state.pendingSnack.id;state.pendingSnack=null;state.lastSnackOutcome={id,day:state.day,reason:'cancelled',gain:0};return {ok:true,id}}
export function completeSnack(state,id){
 if(state.paused||state.pendingSnack?.id!==id)return {ok:false,reason:'snack-pending'}
 const p=state.residents.find(p=>p.id===id)
 state.pendingSnack=null
 if(!p||p.snackReadyDay>state.day+1e-8||!consumeSupply(state,'food',SNACK_COST)){state.lastSnackOutcome={id,day:state.day,reason:'food',gain:0};return {ok:false,reason:'food'}}
 p.snackReadyDay=state.day+SNACK_COOLDOWN
 p.health=bounded(p.health,0,100,100);const before=p.health
 if(available(state,'water',.05))p.health=Math.min(100,p.health+8)
 state.lastSnackOutcome={id,day:state.day,reason:'fed',gain:p.health-before};return {ok:true,healthGain:p.health-before}
}
export function heldSnackReason(state,id){const p=state.residents.find(p=>p.id===id);return !p?'resident':p.snackReadyDay>state.day+1e-8?'snack-cooldown':null}
// Hand treats are separate from the shared bowl and are not a replacement
// for full food and water. A cooldown prevents repeated health farming.
export function giveHeldSnack(state,id,style='seed'){const reason=heldSnackReason(state,id);if(reason)return {ok:false,reason};const p=state.residents.find(p=>p.id===id);p.snackReadyDay=state.day+SNACK_COOLDOWN;const before=p.health;if(available(state,'water',.05)&&available(state,'food',.05)){p.health=Math.min(100,p.health+8);p.happiness=Math.min(100,(p.happiness??82)+4)}state.lastSnackOutcome={id,day:state.day,reason:'fed',gain:p.health-before,style:snackStyle(style)};return {ok:true,style:snackStyle(style)}}
export function createCareStore(storage,key=CARE_KEY){
 let raw=null,original=null,readFailed=false
 try{original=storage?.getItem(key)||null;raw=JSON.parse(original||'null')}catch{readFailed=true}
 const state=sanitizeCare(raw);if(!original&&!readFailed){state.layout=themeLayout('rainforest');state.customLayoutBackup=emptyHabitatLayout();state.autoPair=true}const migratedLayout=!!original&&!!raw?.layout&&!validHabitatLayout(raw.layout);let dirty=!!original&&(raw?.auditSchema!==1||raw?.familySchema!==FAMILY_SCHEMA||raw?.themeSchema!==1||['cream','circus','forest'].some(k=>raw?.layout?.theme===k||raw?.detailedMemory?.[k])||migratedLayout),elapsed=0,persisted=!!storage&&!readFailed
 // Remove any obsolete individually queued bowl request without charging it.
 if(state.pendingSnack){state.lastSnackOutcome={id:state.pendingSnack.id,day:state.day,reason:'cancelled',gain:0};state.pendingSnack=null;dirty=true}
 const backupKey=key+'.pre26.8'
 const save=()=>{
  if(!dirty)return persisted
  if(!storage||readFailed&&original===null){persisted=false;return false}
  try{
   // Retain the exact previous local bytes once before replacing them.
   if(original&&!storage.getItem(backupKey))storage.setItem(backupKey,original)
   if(original&&raw?.familySchema!==FAMILY_SCHEMA&&!storage.getItem(key+'.pre26.17'))storage.setItem(key+'.pre26.17',original)
   if(original&&raw?.themeSchema!==1&&!storage.getItem(key+'.pre26.18'))storage.setItem(key+'.pre26.18',original)
   if(migratedLayout&&!storage.getItem(key+'.pre26.11'))storage.setItem(key+'.pre26.11',original)
   storage.setItem(key,JSON.stringify(state));dirty=false;persisted=true;return true
  }catch{persisted=false;return false}
 }
 return {state,save,get saved(){return persisted},changed(immediate=true){dirty=true;return immediate?save():true},tick(dt,active,canDepart,physical=false){if(!active||state.paused)return [];const departed=advanceCare(state,dt,true,canDepart,physical);elapsed+=dt;dirty=true;if(elapsed>=5||departed.length){elapsed=0;save()}return departed}}
}
