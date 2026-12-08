// Local, fictional game rules. No elapsed wall-clock/offline aging.
import {HABITAT_OBSTACLES,HABITAT_STATIONS,safeHamsterPoint,safeHamsterPath} from './hamster-motion.js'
import {TUBE_GATES} from './hamster-tube-route.js'
import {enrichResident,normalizeLife} from './hamster-life.js'
export const CARE_KEY='cozy.habitat.care.v1',MAX_RESIDENTS=10,ADULT_DAY=4,SENIOR_DAY=24,BIRTH_COOLDOWN=.30
export const SPEEDS={gentle:300,normal:90,fast:30}
export const SUPPLIES={food:{name:'食盆',x:.075,z:-.111,half:.037,min:.035,max:.095},water:{name:'水瓶',x:-.055,z:-.108,half:.025,min:-.055,max:.015},toy:{name:'木質玩具',x:.005,z:-.116,half:.012,min:-.005,max:.025}}
export const DEFAULT_LAYOUT=Object.freeze(Object.fromEntries(Object.entries(SUPPLIES).map(([id,s])=>[id,s.x])))
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),round=n=>Math.round(n*1000)/1000
export const lifeStage=p=>p.age<ADULT_DAY?'young':p.age<SENIOR_DAY?'adult':'senior'
export const displayScale=p=>lifeStage(p)==='young'?.33+.23*(p.age/ADULT_DAY):lifeStage(p)==='senior'?.56:.58
export const defaultCare=()=>normalizeLife({version:1,day:0,speed:'normal',food:80,water:80,nextId:1,nextBirth:0,layout:{...DEFAULT_LAYOUT},residents:[
 {id:'hamster-gray',name:'灰灰',color:'gray',age:16,life:27,role:'father'},
 {id:'hamster-white',name:'雪球',color:'white',age:15,life:28,role:'mother'}
],records:[]})
export function habitatObstacles(layout=DEFAULT_LAYOUT){
 const fixed=HABITAT_OBSTACLES.filter(o=>!['food bowl','water bottle base'].includes(o.name))
 return [...fixed,{name:'food bowl',x:[layout.food-.037,layout.food+.037],z:[-.145,-.074]},{name:'water bottle base',x:[layout.water-.025,layout.water+.025],z:[-.127,-.075]},{name:'wood chew toy',x:[layout.toy-.012,layout.toy+.012],z:[-.128,-.104]}]
}
export function validHabitatLayout(candidate){
 if(!candidate)return false
 for(const [id,s] of Object.entries(SUPPLIES))if(!Number.isFinite(candidate[id])||candidate[id]<s.min-.0001||candidate[id]>s.max+.0001)return false
 const entries=Object.entries(SUPPLIES)
 for(let i=0;i<entries.length;i++)for(let j=i+1;j<entries.length;j++){
  const [a,A]=entries[i],[b,B]=entries[j];if(Math.abs(candidate[a]-candidate[b])<A.half+B.half+.006-.0001)return false
 }
 // The full-size legacy path remains clear. Structural equipment is fixed.
 const obs=habitatObstacles(candidate)
 return safeHamsterPath([TUBE_GATES[0].x,TUBE_GATES[0].z],[TUBE_GATES[1].x,TUBE_GATES[1].z],.045,obs)
}
export function moveSupply(state,id,x){
 if(!SUPPLIES[id]||!Number.isFinite(x))return {ok:false,reason:'blocked'}
 const s=SUPPLIES[id],next={...state.layout,[id]:round(clamp(Math.round((x-s.x)/.01)*.01+s.x,s.min,s.max))}
 if(!validHabitatLayout(next))return {ok:false,reason:'blocked'}
 if(next[id]===state.layout[id])return {ok:false,reason:'edge'}
 state.layout=next;return {ok:true,layout:next}
}
export function sanitizeCare(raw){
 const base=defaultCare()
 if(raw?.version!==1||!Array.isArray(raw.residents))return base
 let ids=new Set()
 const residents=raw.residents.filter(p=>p&&typeof p.id==='string'&&!ids.has(p.id)&&['gray','white','gold'].includes(p.color)&&Number.isFinite(p.age)&&Number.isFinite(p.life)&&p.age>=0&&p.life>=SENIOR_DAY&&p.age<p.life&&(ids.add(p.id),true)).slice(0,MAX_RESIDENTS).map(p=>enrichResident({id:p.id.slice(0,64),name:String(p.name||'小豆').slice(0,22),color:p.color,age:p.age,life:clamp(p.life,SENIOR_DAY,60),role:['father','mother'].includes(p.role)?p.role:'resident',sex:p.sex,genes:p.genes,parents:p.parents,bond:p.bond}))
 const records=Array.isArray(raw.records)?raw.records.filter(r=>r&&typeof r.name==='string'&&Number.isFinite(r.age)).slice(-80).map(r=>({name:r.name.slice(0,22),age:round(r.age),stage:['young','adult','senior'].includes(r.stage)?r.stage:'senior',day:Math.max(0,Number(r.day)||0)})):[]
 return normalizeLife({...base,residents,records,day:Math.max(0,Number(raw.day)||0),speed:Object.hasOwn(SPEEDS,raw.speed)?raw.speed:'normal',food:clamp(Number.isFinite(raw.food)?raw.food:80,0,100),water:clamp(Number.isFinite(raw.water)?raw.water:80,0,100),nextId:Math.max(1,Math.floor(Number(raw.nextId)||1),...residents.map(p=>(Number(p.id.match(/baby-(\d+)$/)?.[1])||0)+1)),nextBirth:Math.max(0,Number(raw.nextBirth)||0),layout:validHabitatLayout(raw.layout)?{...raw.layout}:{...DEFAULT_LAYOUT}},raw)
}
export function birthReason(state){
 if(state.residents.length>=MAX_RESIDENTS)return 'full'
 if(state.residents.filter(p=>lifeStage(p)==='adult').length<2)return 'adults'
 if(state.day+1e-8<state.nextBirth)return 'cooldown'
 return null
}
export function addResident(state,random=Math.random,canPlace=()=>true){
 const reason=birthReason(state);if(reason)return {ok:false,reason}
 const r=random(),id=state.nextId,color=r<.12?'gold':r<.56?'white':'gray',p={id:'hamster-baby-'+id,name:(color==='gold'?'金豆':color==='white'?'奶糖':'芝麻')+' '+id,color,age:0,life:32+Math.floor(random()*8),role:'resident'}
 if(!canPlace(p))return {ok:false,reason:'space'}
 const resident=enrichResident(p);state.nextId++;state.residents.push(resident);state.nextBirth=state.day+BIRTH_COOLDOWN;return {ok:true,resident}
}
export function adoptResident(state,random=Math.random,canPlace=()=>true){
 if(state.residents.length>=2)return {ok:false,reason:'adopt'}
 const n=state.nextId,color=random()<.5?'gray':'white',p={id:'hamster-baby-'+n,name:(color==='gray'?'灰豆':'雪球')+' '+n,color,age:5,life:34+Math.floor(random()*6),role:'resident'}
 if(!canPlace(p))return {ok:false,reason:'space'}
 const resident=enrichResident(p);state.nextId++;state.residents.push(resident);return {ok:true,resident}
}
export function advanceCare(state,seconds,active,canDepart=()=>true){
 if(!active||!Number.isFinite(seconds)||seconds<=0)return []
 const days=Math.min(seconds,2)/SPEEDS[state.speed];state.day+=days
 const departed=[]
 for(const p of state.residents){p.age+=days;if(p.age>=p.life){if(!canDepart(p.id)){p.age=p.life-.00001;continue}const r={name:p.name,age:round(p.life),stage:'senior',day:round(state.day)};departed.push(p.id);state.records.push(r)}}
 if(departed.length){state.residents=state.residents.filter(p=>!departed.includes(p.id));for(const p of state.residents)if(departed.includes(p.bond))p.bond=null;state.records=state.records.slice(-80)}
 return departed
}
export function fillSupply(state,id){if(id!=='food'&&id!=='water')return false;state[id]=100;return true}
export function consumeSupply(state,id,amount=3){if(!['food','water'].includes(id)||state[id]<amount)return false;state[id]=Math.max(0,state[id]-amount);return true}
export function createCareStore(storage,key=CARE_KEY){
 let raw;try{raw=JSON.parse(storage?.getItem(key)||'null')}catch{}
 const state=sanitizeCare(raw);let dirty=false,elapsed=0,persisted=true
 const save=()=>{if(!dirty)return persisted;if(!storage){persisted=false;return false}try{storage.setItem(key,JSON.stringify(state));dirty=false;persisted=true}catch{persisted=false}return persisted}
 return {state,save,get saved(){return persisted},changed(immediate=true){dirty=true;return immediate?save():true},tick(dt,active,canDepart){if(!active)return [];const departed=advanceCare(state,dt,true,canDepart);elapsed+=dt;dirty=true;if(elapsed>=5||departed.length){elapsed=0;save()}return departed}}
}
