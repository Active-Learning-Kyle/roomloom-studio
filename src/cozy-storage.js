// Normal preview layouts persist under their own namespace. The official
// Roomloom keys and documents are never read, replaced or enumerated as plans.
export const PREVIEW_TUTORIAL_KEY='cozy.preview.tutorial.v2'
export const PREVIEW_PLAN_PREFIX='cozy.preview.v1.'
const original=()=>{try{return window.localStorage}catch{return null}}
const backing=Object.create(null)
const storageKey=k=>k==='roomloom.tutorial.v1'?PREVIEW_TUTORIAL_KEY:PREVIEW_PLAN_PREFIX+k
function hydrate(){
 const s=original();if(!s)return
 try{for(let i=0;i<s.length;i++){const key=s.key(i);if(key?.startsWith(PREVIEW_PLAN_PREFIX)){const v=s.getItem(key);if(v!==null)backing[key.slice(PREVIEW_PLAN_PREFIX.length)]=v}}}catch{}
}
const methods={
 getItem(key){key=String(key);try{const v=original()?.getItem(storageKey(key));if(v!=null){backing[key]=v;return v}}catch{}return backing[key]??null},
 setItem(key,value){key=String(key);value=String(value);const s=original();if(s)s.setItem(storageKey(key),value);backing[key]=value},
 removeItem(key){key=String(key);original()?.removeItem(storageKey(key));delete backing[key]},
 clear(){hydrate();for(const key of Object.keys(backing))methods.removeItem(key)},
 key(index){hydrate();return Object.keys(backing)[index]??null}
}
export const previewStorage=new Proxy(backing,{
 get(target,key){if(key==='length'){hydrate();return Object.keys(target).length}return key in methods?methods[key]:target[key]},
 set(target,key,value){methods.setItem(key,value);return true},
 ownKeys(target){hydrate();return Reflect.ownKeys(target)}
})
export function returningUser(){return !!methods.getItem('roomloom.v1.active')}
