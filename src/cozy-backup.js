// Complete portable saves, intentionally scoped to Cozy Room data only.
// Room-only v1 files continue through the existing plan import/export path.
import {validDoc} from './layout.js'
import {CARE_KEY,sanitizeCare,validHabitatLayout,MAX_RESIDENTS} from './hamster-care.js'
import {PREVIEW_PLAN_PREFIX,PREVIEW_TUTORIAL_KEY} from './cozy-storage.js'
import {MUSIC_PREF_KEY} from './cozy-music.js'
import {COZY_MOTION_KEY} from './cozy-motion.js'
import {normalizeLayout} from './ui-layout.js'
import {normalizePrecision} from './precision.js'
export const FULL_BACKUP_FORMAT='cozy-room-full',FULL_BACKUP_VERSION=1,MAX_BACKUP_BYTES=8_000_000
export const ROLLBACK_KEY='cozy.detailPreview5.full-backup.rollback.v1'
export const PLAN_PREFIX=PREVIEW_PLAN_PREFIX+'roomloom.v1.',ACTIVE_KEY=PLAN_PREFIX+'active'
export const SETTING_KEYS=Object.freeze({
 language:PREVIEW_PLAN_PREFIX+'roomloom.language',intro:PREVIEW_PLAN_PREFIX+'roomloom.intro.v1',
 layout:PREVIEW_PLAN_PREFIX+'roomloom.ui-layout.v1',precision:PREVIEW_PLAN_PREFIX+'roomloom.precision.v1',
 tutorial:PREVIEW_TUTORIAL_KEY,music:MUSIC_PREF_KEY,motion:COZY_MOTION_KEY
})
const MAX_PLANS=50,plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
const fail=code=>{throw new Error(code)}
const parse=s=>{try{return JSON.parse(s)}catch{return null}}
function safeTree(o,depth=0){
 if(depth>40)return false
 if(o===null||typeof o==='string'||typeof o==='boolean')return true
 if(typeof o==='number')return Number.isFinite(o)
 if(Array.isArray(o))return o.every(x=>safeTree(x,depth+1))
 return plain(o)&&Object.keys(o).every(k=>!['__proto__','prototype','constructor'].includes(k)&&safeTree(o[k],depth+1))
}
const canonical=o=>Array.isArray(o)?o.map(canonical):plain(o)?Object.fromEntries(Object.keys(o).sort().map(k=>[k,canonical(o[k])])):o
const equal=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b))
const keysExactly=(o,keys)=>plain(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k))
const idOK=s=>typeof s==='string'&&/^[\w.-]{1,100}$/.test(s)&&s!=='active'
const planOK=p=>{try{return safeTree(p)&&validDoc(p)}catch{return false}}
function settingValue(key,value){
 if(value===null)return null
 if(key==='language')return ['zh','en'].includes(value)?value:undefined
 if(key==='intro'||key==='motion')return ['0','1'].includes(value)?value:undefined
 if(key==='tutorial')return ['done','pending'].includes(value)?value:undefined
 if(key==='music')return keysExactly(value,['enabled','volume'])&&typeof value.enabled==='boolean'&&Number.isFinite(value.volume)&&value.volume>=0&&value.volume<=1?value:undefined
 if(key==='layout')return plain(value)&&equal(normalizeLayout(value),value)?value:undefined
 if(key==='precision')return plain(value)&&equal(normalizePrecision(value),value)?value:undefined
}
const jsonSettings=new Set(['layout','precision','music'])
function readSettings(storage){
 return Object.fromEntries(Object.entries(SETTING_KEYS).map(([k,raw])=>{
  const v=storage.getItem(raw);if(v===null)return [k,null]
  let value=jsonSettings.has(k)?parse(v):v
  if(k==='layout'&&plain(value))value=normalizeLayout(value)
  if(k==='precision'&&plain(value))value=normalizePrecision(value)
  return [k,settingValue(k,value)??null]
 }))
}
export function makeFullBackup(storage,{current,plan,care,now=new Date()}){
 const serialized=parse(JSON.stringify(plan))
 if(!idOK(current)||!planOK(serialized))fail('invalid-plan')
 const plans=[{id:current,plan:serialized}]
 for(let i=0;i<storage.length;i++){
  const key=storage.key(i);if(!key?.startsWith(PLAN_PREFIX)||key===ACTIVE_KEY)continue
  const id=key.slice(PLAN_PREFIX.length);if(id===current)continue
  const p=parse(storage.getItem(key));if(!idOK(id)||!planOK(p))fail('invalid-saved-plan')
  plans.push({id,plan:p});if(plans.length>MAX_PLANS)fail('too-many-plans')
 }
 const b={format:FULL_BACKUP_FORMAT,version:FULL_BACKUP_VERSION,createdAt:now.toISOString(),active:current,plans,care:sanitizeCare(structuredClone(care)),settings:readSettings(storage)}
 return validateFullBackup(b)
}
export function validateFullBackup(b){
 if(!plain(b)||b.format!==FULL_BACKUP_FORMAT)fail('invalid-format')
 if(b.version!==FULL_BACKUP_VERSION)fail('unknown-version')
 if(!safeTree(b)||!keysExactly(b,['format','version','createdAt','active','plans','care','settings']))fail('invalid-backup')
 if(typeof b.createdAt!=='string'||b.createdAt.length>40||!Number.isFinite(Date.parse(b.createdAt)))fail('invalid-backup')
 if(!Array.isArray(b.plans)||!b.plans.length||b.plans.length>MAX_PLANS||!idOK(b.active))fail('invalid-plan')
 const ids=new Set()
 for(const p of b.plans){if(!keysExactly(p,['id','plan'])||!idOK(p.id)||ids.has(p.id)||!planOK(p.plan))fail('invalid-plan');ids.add(p.id)}
 if(!ids.has(b.active))fail('invalid-plan')
 const c=b.care
 if(!plain(c)||!Array.isArray(c.residents)||c.residents.length>MAX_RESIDENTS||!validHabitatLayout(c.layout))fail('invalid-care')
 let normalized;try{normalized=sanitizeCare(c)}catch{fail('invalid-care')}
 if(!equal(c,normalized))fail('invalid-care')
 if(!keysExactly(b.settings,Object.keys(SETTING_KEYS))||Object.entries(b.settings).some(([k,v])=>settingValue(k,v)===undefined))fail('invalid-settings')
 const text=JSON.stringify(b);if(new TextEncoder().encode(text).length>MAX_BACKUP_BYTES)fail('too-large')
 return structuredClone(b)
}
export function parseFullBackup(text){
 if(typeof text!=='string'||new TextEncoder().encode(text).length>MAX_BACKUP_BYTES)fail('too-large')
 let b;try{b=JSON.parse(text)}catch{fail('invalid-json')}
 return validateFullBackup(b)
}
export function summarizeFullBackup(b){
 const p=b.plans.find(p=>p.id===b.active).plan
 return {name:p.name,rooms:p.rooms.length,items:p.items.length,plans:b.plans.length,residents:b.care.residents.length,day:b.care.day,theme:b.care.layout.theme||'custom',food:b.care.food,water:b.care.water}
}
// Keep every existing plan untouched. The rollback record stores the previous
// active pointer and exact prior game preference / care bytes (not browser data).
const stateKeys=[ACTIVE_KEY,CARE_KEY,...Object.values(SETTING_KEYS)]
function capture(storage){
 const values=Object.fromEntries(stateKeys.map(k=>[k,storage.getItem(k)])),active=values[ACTIVE_KEY]
 return {version:1,savedAt:new Date().toISOString(),values,activePlan:active===null?null:storage.getItem(PLAN_PREFIX+active)}
}
function validRollback(storage,r){
 if(!plain(r)||r.version!==1||!keysExactly(r.values,stateKeys)||Object.values(r.values).some(v=>v!==null&&typeof v!=='string'))return false
 const a=r.values[ACTIVE_KEY];return a===null?r.activePlan===null:idOK(a)&&typeof r.activePlan==='string'&&planOK(parse(r.activePlan))
}
export function rollbackAvailable(storage){try{return validRollback(storage,parse(storage.getItem(ROLLBACK_KEY)))}catch{return false}}
function transaction(storage,writes){
 const previous=new Map();for(const [key]of writes)if(!previous.has(key))previous.set(key,storage.getItem(key))
 const done=[]
 try{for(const [key,value]of writes){if(value===null)storage.removeItem(key);else storage.setItem(key,value);done.push(key)}}
 catch(error){
  // Reverse only writes that actually succeeded. Never delete unrelated data.
  for(const key of [...new Set(done.reverse())]){const value=previous.get(key);try{if(value===null)storage.removeItem(key);else storage.setItem(key,value)}catch{fail('rollback-failed')}}
  fail('storage-failed')
 }
}
export function restoreFullBackup(storage,backup,{id=()=>crypto.randomUUID()}={}){
 const b=validateFullBackup(backup),old=capture(storage)
 if(!validRollback(storage,old))fail('invalid-current')
 const mapped=new Map(),writes=[]
 for(const p of b.plans){let next;for(let attempt=0;attempt<100;attempt++){const x=id();if(idOK(x)&&!mappedHas(mapped,x)&&storage.getItem(PLAN_PREFIX+x)===null){next=x;break}}if(!next)fail('storage-failed');mapped.set(p.id,next);writes.push([PLAN_PREFIX+next,JSON.stringify(p.plan)])}
 const active=mapped.get(b.active)
 transaction(storage,[[ROLLBACK_KEY,JSON.stringify(old)],...writes,[CARE_KEY,JSON.stringify(b.care)],...Object.entries(SETTING_KEYS).map(([k,v])=>[v,b.settings[k]===null?null:jsonSettings.has(k)?JSON.stringify(b.settings[k]):b.settings[k]]),[ACTIVE_KEY,active]])
 return {active,plans:b.plans.length}
}
const mappedHas=(m,v)=>[...m.values()].includes(v)
export function restorePreviousBackup(storage,{id=()=>crypto.randomUUID()}={}){
 const prior=parse(storage.getItem(ROLLBACK_KEY));if(!validRollback(storage,prior))fail('no-rollback')
 const current=capture(storage);if(!validRollback(storage,current))fail('invalid-current')
 let active=prior.values[ACTIVE_KEY];const writes=[]
 if(active!==null&&storage.getItem(PLAN_PREFIX+active)!==prior.activePlan){
  // The original plan might have been edited since importing. Restore a copy
  // of the exact pre-import layout without overwriting those later edits.
  let next;for(let n=0;n<100;n++){const candidate=id();if(idOK(candidate)&&storage.getItem(PLAN_PREFIX+candidate)===null){next=candidate;break}}
  if(!next)fail('storage-failed');writes.push([PLAN_PREFIX+next,prior.activePlan]);active=next
 }
 transaction(storage,[[ROLLBACK_KEY,JSON.stringify(current)],...writes,...stateKeys.filter(k=>k!==ACTIVE_KEY).map(k=>[k,prior.values[k]]),[ACTIVE_KEY,active]])
 return true
}
