// Private, optional reduced motion. System accessibility is always respected;
// no preference is written unless the player changes the switch.
export const COZY_MOTION_KEY='cozy.detailPreview5.motion.v1'
const query='(prefers-reduced-motion: reduce)'
export const systemReduced=()=>typeof matchMedia==='function'&&matchMedia(query).matches
const storageOrNull=()=>{try{return typeof window!=='undefined'?window.localStorage:null}catch{return null}}
export function motionPreference(storage=storageOrNull()){try{return storage?.getItem(COZY_MOTION_KEY)==='1'}catch{return false}}
export const reducedMotion=()=>systemReduced()||motionPreference()
export function syncMotion(){if(typeof document!=='undefined')document.documentElement.dataset.cozyMotion=reducedMotion()?'reduced':'full'}
export function setMotionPreference(value,storage=storageOrNull()){try{storage?.setItem(COZY_MOTION_KEY,value?'1':'0')}catch{}syncMotion()}
export function installMotion(){syncMotion();if(typeof matchMedia==='function')matchMedia(query).addEventListener?.('change',syncMotion)}
