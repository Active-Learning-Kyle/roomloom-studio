import {appearanceOf,validAppearance,inheritAppearance,coatSpec,COATS} from './hamster-appearance.js'
// Fictional two-locus illustration, not real species breeding information.
import {ADULT_DAY,SENIOR_DAY,MONTH_DAYS,MAX_RESIDENTS,MAX_BREEDING_RESIDENTS,MAX_LITTER,HAPPINESS_READY,pairCareReady,healthy,happy,remainingFor,stableNumber,newVirtualVitals,finite,clamp,CLOCK_SCHEMA} from './hamster-clock.js'
export const PAIR_NEST_DAYS=2,PAIR_COOLDOWN_DAYS=MONTH_DAYS,MAX_VIRTUAL_RESIDENTS=MAX_RESIDENTS
const ageAdult=p=>p.age>=ADULT_DAY&&p.age<SENIOR_DAY
const adult=p=>ageAdult(p)&&healthy(p)
export const FAMILY_SCHEMA=1
const idsOf=(a,max)=>Array.isArray(a)?[...new Set(a.filter(x=>typeof x==='string'&&x.length>0&&x.length<=64))].slice(0,max):[]
export const closeFamily=p=>new Set([p.id,...idsOf(p.parents,2),...idsOf(p.grandparents,4)])
export const unrelated=(a,b)=>a.id!==b.id&&![...closeFamily(a)].some(id=>closeFamily(b).has(id))
const pick=(list,r)=>list[Math.min(list.length-1,Math.max(0,Math.floor(r()*list.length)))]
export const coatFromGenes=g=>g.pigment.every(x=>x==='c')?'white':g.coat.every(x=>x==='g')?'gold':'gray'
const validGenes=g=>g&&Array.isArray(g.pigment)&&g.pigment.length===2&&g.pigment.every(x=>['C','c'].includes(x))&&Array.isArray(g.coat)&&g.coat.length===2&&g.coat.every(x=>['G','g'].includes(x))
export function genesFor(color){return color==='white'?{pigment:['c','c'],coat:['G','g']}:color==='gold'?{pigment:['C','c'],coat:['g','g']}:{pigment:['C','c'],coat:['G','g']}}
export function enrichResident(p){
 const sex=['male','female'].includes(p.sex)?p.sex:p.role==='father'?'male':p.role==='mother'?'female':stableNumber(p.id)<.5?'male':'female'
 const genes=validGenes(p.genes)&&coatFromGenes(p.genes)===p.color?{pigment:[...p.genes.pigment],coat:[...p.genes.coat]}:genesFor(p.color)
 return {...p,...appearanceOf(p),happiness:clamp(finite(p.happiness,82),0,100),lastAffectionDay:Math.max(-1,finite(p.lastAffectionDay,-1)),sex,genes,parents:idsOf(p.parents,2),grandparents:idsOf(p.grandparents,4),bond:typeof p.bond==='string'?p.bond:null,cooldownUntil:Math.max(0,finite(p.cooldownUntil))}
}
export function inheritGenes(a,b,random=Math.random){return {pigment:[pick(a.pigment,random),pick(b.pigment,random)],coat:[pick(a.coat,random),pick(b.coat,random)]}}
export function compatible(a,b){return adult(a)&&adult(b)&&a.sex!==b.sex&&unrelated(a,b)}
export function pairs(state,readyOnly=false){
 const all=state.residents.map(enrichResident),out=[]
 for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++)if(compatible(all[i],all[j])&&(!readyOnly||happy(all[i])&&happy(all[j])&&Math.max(remainingFor(all[i],state.day),remainingFor(all[j],state.day))<1e-7))out.push([all[i],all[j]])
 return out
}
export function potentialPairs(state){const a=state.residents.filter(p=>p.age<SENIOR_DAY).map(enrichResident),out=[];for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)if(a[i].sex!==a[j].sex&&unrelated(a[i],a[j]))out.push([a[i],a[j]]);return out}
export function inviteReason(state){
 if(state.pairing||state.residents.length>=MAX_RESIDENTS||state.residents.length>=2&&potentialPairs(state).length)return 'adopt'
 if(!pairCareReady(state))return 'care'
 return null
}
export function pairAdvice(state){
 const reason=lifePairReason(state)
 if(reason!=='partners')return reason
 if(!state.residents.length)return 'empty'
 if(potentialPairs(state).some(([a,b])=>!ageAdult(a)||!ageAdult(b)))return 'growth'
 if(potentialPairs(state).some(([a,b])=>ageAdult(a)&&ageAdult(b)&&(!healthy(a)||!healthy(b))))return 'health'
 const adults=state.residents.filter(ageAdult)
 if(adults.length>=2&&adults.some(a=>adults.some(b=>a.sex!==b.sex&&!unrelated(a,b))))return 'family'
 return 'partners'
}
export const pairCooldown=state=>{const delays=pairs(state).map(([a,b])=>Math.max(remainingFor(a,state.day),remainingFor(b,state.day)));return delays.length?Math.min(...delays):0}
export function lifePairReason(state){
 if(state.pairing)return 'nesting'
 if(state.residents.length>=MAX_BREEDING_RESIDENTS)return 'breeding-full'
 if(!pairCareReady(state))return 'care'
 if(!pairs(state).length)return 'partners'
 if(!pairs(state).some(([a,b])=>happy(a)&&happy(b)))return 'happiness'
 if(!pairs(state,true).length)return 'cooldown'
 return null
}
export function litterRoll(random=Math.random){const r=clamp(finite(random(),.5),0,.999999999);return r<.46?1:MAX_LITTER}
export function normalizeLife(state,raw=null){
 state.residents=state.residents.map(enrichResident)
 const familyById=new Map([...state.records.filter(r=>r.id),...state.residents].map(p=>[p.id,p]))
 for(const p of state.residents)p.grandparents=idsOf([...p.grandparents,...p.parents.flatMap(id=>familyById.get(id)?.parents||[])],4)
 const ids=new Set(state.residents.map(p=>p.id))
 for(const p of state.residents)if(!ids.has(p.bond))p.bond=null
 state.familySchema=FAMILY_SCHEMA
 // Legacy releases defaulted to manual pairing. The new rule enables natural
 // families once; subsequent deliberate opt-outs are preserved.
 state.autoPair=raw?.familySchema===FAMILY_SCHEMA&&typeof raw.autoPair==='boolean'?raw.autoPair:true
 state.pairing=null
 const out=raw?.lastPairOutcome
 state.lastPairOutcome=out&&['complete','care','space','cancelled'].includes(out.reason)&&Number.isFinite(out.day)?{reason:out.reason,day:clamp(out.day,0,state.day),delivered:Math.floor(clamp(finite(out.delivered),0,10))}:null
 const p=raw?.pairing
 if(p&&['courtship','nesting'].includes(p.phase)&&ids.has(p.father)&&ids.has(p.mother)&&p.father!==p.mother){
  const modern=raw.clockSchema===CLOCK_SCHEMA,delivered=modern?Math.floor(clamp(finite(p.delivered),0,10)):0
  const planned=Math.min(delivered+MAX_BREEDING_RESIDENTS-state.residents.length,modern?Math.floor(clamp(finite(p.planned,1),1,MAX_LITTER)):1)
  if(delivered>=MAX_LITTER){state.lastPairOutcome={reason:'complete',day:state.day,delivered};for(const q of state.residents)if(q.id===p.father||q.id===p.mother)q.cooldownUntil=Math.max(q.cooldownUntil||0,state.day+MONTH_DAYS)}
  if(planned>delivered){
   const rawBaby=p.pendingBaby,validBaby=rawBaby&&rawBaby.id==='hamster-baby-'+state.nextId&&!ids.has(rawBaby.id)&&COATS.some(c=>c.id===rawBaby.color)&&Number.isFinite(rawBaby.life)&&rawBaby.life>ADULT_DAY&&p.phase==='nesting'
   const parents=[p.father,p.mother],grandparents=idsOf(parents.flatMap(id=>familyById.get(id)?.parents||[]),4)
   const pendingBaby=validBaby?enrichResident({id:rawBaby.id,name:String(rawBaby.name||'小豆').slice(0,22),...appearanceOf(rawBaby),happiness:rawBaby.happiness,genes:rawBaby.genes,sex:rawBaby.sex,age:0,role:'resident',parents,grandparents,bond:null,health:clamp(finite(rawBaby.health,100),0,100),shortageDays:0,life:clamp(rawBaby.life,ADULT_DAY+1,300),frail:!!rawBaby.frail,cooldownUntil:0,snackReadyDay:0}):null
   state.pairing={father:p.father,mother:p.mother,phase:p.phase,planned,delivered,elapsedDays:modern?clamp(finite(p.elapsedDays),0,30):clamp(finite(p.elapsed)/20,0,1),bondDays:modern?clamp(finite(p.bondDays),0,1):clamp(finite(p.bondSeconds)/20,0,.75),lastDay:state.day,dueDay:p.phase==='courtship'?null:modern?Math.max(state.day-.5,finite(p.dueDay,state.day+PAIR_NEST_DAYS)):state.day+PAIR_NEST_DAYS,waitingSince:Number.isFinite(p.waitingSince)?clamp(p.waitingSince,0,state.day):null,retryDay:clamp(finite(p.retryDay,state.day),0,state.day+1),pendingBaby}
  }
 }
 return state
}
export function pairSessionReason(state){
 if(state.paused)return 'paused'
 if(state.pairing)return 'nesting'
 if(state.residents.length>=MAX_BREEDING_RESIDENTS)return 'breeding-full'
 if(!pairCareReady(state))return 'care'
 return null
}
export function pairCandidateReason(state,ids){
 if(!Array.isArray(ids)||ids.length!==2||ids[0]===ids[1])return 'select-pair'
 const selected=ids.map(id=>state.residents.find(p=>p.id===id)).map(p=>p&&enrichResident(p))
 const [a,b]=selected
 if(!a||!b)return 'select-pair'
 if(!ageAdult(a)||!ageAdult(b))return 'adults'
 if(!healthy(a)||!healthy(b))return 'care'
 if(!happy(a)||!happy(b))return 'happiness'
 if(a.sex===b.sex)return 'same-sex'
 if(!unrelated(a,b))return 'family'
 if(Math.max(remainingFor(a,state.day),remainingFor(b,state.day))>1e-7)return 'cooldown'
 return null
}
export function selectedPairReason(state,ids){return pairSessionReason(state)||pairCandidateReason(state,ids)}
export function beginPairing(state,random=Math.random,ids=null){
 const reason=ids!==null?selectedPairReason(state,ids):state.paused?'paused':lifePairReason(state);if(reason)return {ok:false,reason}
 const options=pairs(state,true),bonded=options.filter(([a,b])=>a.bond===b.id&&b.bond===a.id)
 const [a,b]=ids!==null?ids.map(id=>enrichResident(state.residents.find(p=>p.id===id))):pick(bonded.length&&random()<.72?bonded:options,random)
 const father=a.sex==='male'?a:b,mother=a.sex==='female'?a:b
 for(const p of state.residents){if(p.id===father.id)p.bond=mother.id;else if(p.id===mother.id)p.bond=father.id;else if([father.id,mother.id].includes(p.bond))p.bond=null}
 state.lastPairOutcome=null;state.pairing={father:father.id,mother:mother.id,phase:'courtship',planned:Math.min(litterRoll(random),MAX_BREEDING_RESIDENTS-state.residents.length),delivered:0,elapsedDays:0,bondDays:0,lastDay:state.day,dueDay:null,waitingSince:null,retryDay:state.day,pendingBaby:null}
 return {ok:true,pairing:state.pairing}
}
function finishPair(state,pair,result){
 const delay=pair.delivered>0||result.ok?MONTH_DAYS:3
 for(const p of state.residents.filter(p=>p.id===pair.father||p.id===pair.mother))p.cooldownUntil=Math.max(p.cooldownUntil||0,state.day+delay)
 state.lastPairOutcome={reason:result.ok?'complete':result.reason,day:state.day,delivered:pair.delivered}
 state.pairing=null;return result
}
export function cancelPairing(state){const p=state.pairing;if(!p)return {ok:false,reason:'nesting'};finishPair(state,p,{ok:false,reason:'cancelled',delivered:p.delivered});return {ok:true,stage:'cancelled',delivered:p.delivered}}
export function advancePairing(state,seconds,active,ready,canPlace,random=Math.random,navigationPending=false){
 if(!active||state.paused)return null
 if(!state.pairing){if(state.autoPair&&state.day>=.3&&!lifePairReason(state))return beginPairing(state,random);return null}
 const pair=state.pairing,a=state.residents.find(p=>p.id===pair.father),b=state.residents.find(p=>p.id===pair.mother)
 const delta=Math.max(0,Math.min(1,state.day-finite(pair.lastDay,state.day)));pair.lastDay=state.day
 if(!a||!b||a.age<ADULT_DAY||b.age<ADULT_DAY||!healthy(a)||!healthy(b)||a.sex===b.sex||!unrelated(a,b)||!pairCareReady(state))return finishPair(state,pair,{ok:false,reason:'care',delivered:pair.delivered})
 if(pair.delivered>=pair.planned||state.residents.length>=MAX_BREEDING_RESIDENTS)return finishPair(state,pair,{ok:true,stage:'complete',delivered:pair.delivered})
 if(pair.phase==='courtship'){
  pair.elapsedDays+=delta;pair.bondDays=ready?pair.bondDays+delta:Math.max(0,pair.bondDays-delta*.25)
  if(pair.elapsedDays>=24&&pair.bondDays<.75&&!navigationPending)return finishPair(state,pair,{ok:false,reason:'space',delivered:pair.delivered})
  if(pair.elapsedDays>=1&&pair.bondDays>=.75){pair.phase='nesting';pair.dueDay=state.day+PAIR_NEST_DAYS;return {ok:true,stage:'nesting'}}
  return null
 }
 if(state.day+1e-8<pair.dueDay)return null
 if(pair.waitingSince===null||!ready&&navigationPending)pair.waitingSince=state.day
 if(state.day-pair.waitingSince>=15)return finishPair(state,pair,{ok:false,reason:'space',delivered:pair.delivered})
 if(!ready||state.day+1e-8<pair.retryDay)return null
 if(!pair.pendingBaby){
  const genes=inheritGenes(a.genes,b.genes,random),appearance=inheritAppearance(a,b,random),color=appearance.color,n=state.nextId
  pair.pendingBaby=enrichResident({id:'hamster-baby-'+n,name:coatSpec(color).name+' '+n,...appearance,genes,sex:random()<.5?'male':'female',age:0,role:'resident',parents:[a.id,b.id],grandparents:idsOf([...a.parents,...b.parents],4),bond:null,...newVirtualVitals(n,random),snackReadyDay:0})
 }
 const baby=pair.pendingBaby
 if(!canPlace(baby)){pair.retryDay=state.day+.18;return null}
 // The candidate and identity are rolled once; retrying a crowded scene
 // never changes its colour, sex, health, or lineage.
 state.nextId++;state.residents.push(baby);pair.delivered++;pair.dueDay=state.day+.65;pair.waitingSince=null;pair.retryDay=pair.dueDay;pair.pendingBaby=null
 const complete=pair.delivered>=pair.planned||state.residents.length>=MAX_BREEDING_RESIDENTS
 const event={ok:true,stage:'birth',resident:baby,delivered:pair.delivered,planned:pair.planned,complete}
 return complete?finishPair(state,pair,event):event
}
export function inviteUnrelated(state,random=Math.random,canPlace=()=>true){
 const reason=inviteReason(state);if(reason)return {ok:false,reason}
 const id=state.nextId,color=random()<.5?'gray':'white',adults=state.residents.filter(p=>p.age<SENIOR_DAY)
 const sex=adults.length&&adults.every(p=>p.sex==='male')?'female':adults.length&&adults.every(p=>p.sex==='female')?'male':random()<.5?'male':'female'
 const p={id:'hamster-baby-'+id,name:(color==='gray'?'灰豆':'雪球')+' '+id,color,genes:genesFor(color),sex,age:ADULT_DAY+5,role:'resident',parents:[],grandparents:[],bond:null,...newVirtualVitals(id,random),frail:false,health:100,snackReadyDay:0}
 if(!canPlace(p))return {ok:false,reason:'space'};state.nextId++;state.residents.push(p);return {ok:true,resident:p}
}

export const reservedPups=state=>state.pairing?Math.max(0,state.pairing.planned-state.pairing.delivered):0
export function inviteCoupleReason(state){
 if(state.residents.length+reservedPups(state)+2>MAX_RESIDENTS)return 'invite-capacity'
 if(reservedPups(state)&&state.residents.length+reservedPups(state)+2>MAX_BREEDING_RESIDENTS)return 'invite-pending'
 if(!pairCareReady(state))return 'care'
 return null
}
export function inviteCouple(state,choices,random=Math.random,canPlaceAll=()=>true){
 const reason=inviteCoupleReason(state);if(reason)return {ok:false,reason}
 if(!Array.isArray(choices)||choices.length!==2||!choices.every(validAppearance))return {ok:false,reason:'invite-choice'}
 const list=choices.map((choice,i)=>{const id=state.nextId+i,a=appearanceOf(choice);return enrichResident({id:'hamster-baby-'+id,name:coatSpec(a.color).name+' '+id,...a,genes:genesFor(a.color),sex:i?'female':'male',age:ADULT_DAY+5,role:'resident',parents:[],grandparents:[],bond:'hamster-baby-'+(state.nextId+1-i),...newVirtualVitals(id,random),frail:false,health:100,happiness:85,snackReadyDay:0})})
 // Placement callback must commit both or neither. Reject before mutating
 // the saved calendar or advancing identity; no duplicate or half couples.
 if(!canPlaceAll(list))return {ok:false,reason:'space'}
 state.nextId+=2;state.residents.push(...list);return {ok:true,residents:list}
}
