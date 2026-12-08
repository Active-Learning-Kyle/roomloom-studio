// Fictional virtual life cycle: two illustrative Mendelian-style game loci.
// This is NOT a species-specific genetic prediction or real husbandry model.
export const PAIR_NEST_DAYS=.65,PAIR_COOLDOWN_DAYS=1.65,MAX_VIRTUAL_RESIDENTS=10
const adult=p=>p.age>=4&&p.age<24
const pick=(list,r)=>list[Math.min(list.length-1,Math.floor(r()*list.length))]
const stable=id=>{let h=2166136261;for(const c of String(id))h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)/4294967296}
export const coatFromGenes=g=>g.pigment.every(x=>x==='c')?'white':g.coat.every(x=>x==='g')?'gold':'gray'
const validGenes=g=>g&&Array.isArray(g.pigment)&&g.pigment.length===2&&g.pigment.every(x=>['C','c'].includes(x))&&Array.isArray(g.coat)&&g.coat.length===2&&g.coat.every(x=>['G','g'].includes(x))
export function genesFor(color){return color==='white'?{pigment:['c','c'],coat:['G','g']}:color==='gold'?{pigment:['C','c'],coat:['g','g']}:{pigment:['C','c'],coat:['G','g']}}
export function enrichResident(p){
 const sex=['male','female'].includes(p.sex)?p.sex:p.role==='father'?'male':p.role==='mother'?'female':stable(p.id)<.5?'male':'female'
 const genes=validGenes(p.genes)&&coatFromGenes(p.genes)===p.color?{pigment:[...p.genes.pigment],coat:[...p.genes.coat]}:genesFor(p.color)
 return {...p,sex,genes,parents:Array.isArray(p.parents)?p.parents.filter(x=>typeof x==='string').slice(0,2):[],bond:typeof p.bond==='string'?p.bond:null}
}
export function inheritGenes(a,b,random=Math.random){return {pigment:[pick(a.pigment,random),pick(b.pigment,random)],coat:[pick(a.coat,random),pick(b.coat,random)]}}
export function compatible(a,b){return a.id!==b.id&&adult(a)&&adult(b)&&a.sex!==b.sex&&!a.parents?.includes(b.id)&&!b.parents?.includes(a.id)&&!a.parents?.some(x=>b.parents?.includes(x))}
export function pairs(state){
 const all=state.residents.map(enrichResident),out=[]
 for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++)if(compatible(all[i],all[j]))out.push([all[i],all[j]])
 return out
}
export function lifePairReason(state){
 if(state.residents.length>=MAX_VIRTUAL_RESIDENTS)return 'full'
 if(state.pairing)return 'nesting'
 if(!pairs(state).length)return 'partners'
 if(state.day+1e-8<state.nextBirth)return 'cooldown'
 return null
}
export function normalizeLife(state,raw=null){
 state.residents=state.residents.map(enrichResident)
 const ids=new Set(state.residents.map(p=>p.id))
 for(const p of state.residents)if(!ids.has(p.bond))p.bond=null
 // Older saves remain manual until the user opts in. No offline aging.
 state.autoPair=typeof raw?.autoPair==='boolean'?raw.autoPair:raw?false:true
 state.pairing=null
 const p=raw?.pairing
 if(p&&['courtship','nesting'].includes(p.phase)&&ids.has(p.father)&&ids.has(p.mother)&&p.father!==p.mother)state.pairing={father:p.father,mother:p.mother,phase:p.phase,elapsed:Math.max(0,Math.min(90,Number(p.elapsed)||0)),bondSeconds:Math.max(0,Math.min(4,Number(p.bondSeconds)||0)),due:p.phase==='courtship'?null:Number.isFinite(p.due)?p.due:state.day+PAIR_NEST_DAYS}
 return state
}
export function beginPairing(state,random=Math.random){
 const reason=lifePairReason(state);if(reason)return {ok:false,reason}
 const options=pairs(state),bonded=options.filter(([a,b])=>a.bond===b.id&&b.bond===a.id),[a,b]=pick(bonded.length&&random()<.72?bonded:options,random)
 const father=a.sex==='male'?a:b,mother=a.sex==='female'?a:b
 for(const p of state.residents){if(p.id===father.id)p.bond=mother.id;else if(p.id===mother.id)p.bond=father.id;else if([father.id,mother.id].includes(p.bond))p.bond=null}
 state.pairing={father:father.id,mother:mother.id,phase:'courtship',elapsed:0,bondSeconds:0,due:null}
 return {ok:true,pairing:state.pairing}
}
export function advancePairing(state,seconds,active,ready,canPlace,random=Math.random){
 if(!active)return null
 if(!state.pairing){if(state.autoPair&&state.day>=.09&&!lifePairReason(state))return beginPairing(state,random);return null}
 const pair=state.pairing,a=state.residents.find(p=>p.id===pair.father),b=state.residents.find(p=>p.id===pair.mother)
 if(!a||!b){state.pairing=null;state.nextBirth=state.day+.3;return {ok:false,reason:'partners'}}
 if(pair.phase==='courtship'){
  pair.elapsed+=Math.min(2,Math.max(0,seconds||0))
  // The two animals first perform their visible, non-explicit bonding pose.
  // If floor routes are blocked, wait instead of forcing them through objects.
  pair.bondSeconds=ready?(pair.bondSeconds||0)+Math.min(2,Math.max(0,seconds||0)):Math.max(0,(pair.bondSeconds||0)-Math.max(0,seconds||0)*.25)
  if(pair.elapsed>=4&&pair.bondSeconds>=2.5){pair.phase='nesting';pair.due=state.day+PAIR_NEST_DAYS;return {ok:true,stage:'nesting'}}
  return null
 }
 if(state.day+1e-8<pair.due||!ready||state.residents.length>=MAX_VIRTUAL_RESIDENTS)return null
 const genes=inheritGenes(a.genes,b.genes,random),color=coatFromGenes(genes),n=state.nextId
 const baby={id:'hamster-baby-'+n,name:(color==='gold'?'金豆':color==='white'?'奶糖':'芝麻')+' '+n,color,genes,sex:random()<.5?'male':'female',age:0,life:26+Math.floor(random()*5),role:'resident',parents:[a.id,b.id],bond:null}
 // Do not create a baby until a genuinely safe nest-adjacent floor position exists.
 if(!canPlace(baby))return null
 state.nextId++;state.residents.push(baby);state.pairing=null;state.nextBirth=state.day+PAIR_COOLDOWN_DAYS
 return {ok:true,stage:'birth',resident:baby}
}

export function inviteUnrelated(state,random=Math.random,canPlace=()=>true){
 if(state.residents.length>=MAX_VIRTUAL_RESIDENTS||state.residents.length>=2&&pairs(state).length)return {ok:false,reason:'adopt'}
 const id=state.nextId,color=random()<.5?'gray':'white',adults=state.residents.filter(adult)
 const sex=adults.length&&adults.every(p=>p.sex==='male')?'female':adults.length&&adults.every(p=>p.sex==='female')?'male':random()<.5?'male':'female'
 const p={id:'hamster-baby-'+id,name:(color==='gray'?'灰豆':'雪球')+' '+id,color,genes:genesFor(color),sex,age:5,life:27+Math.floor(random()*5),role:'resident',parents:[],bond:null}
 if(!canPlace(p))return {ok:false,reason:'space'};state.nextId++;state.residents.push(p);return {ok:true,resident:p}
}
