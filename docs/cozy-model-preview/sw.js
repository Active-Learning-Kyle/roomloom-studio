
const VERSION="18.5-detail20", CACHE='cozy-model-preview-'+VERSION;
const ASSETS=["index.html","editor.js","boot.js","tips.js","welcome.css","brand-a2.png","welcome-diorama.webp","welcome-model-wide.webp","welcome-model-tall.webp","catalog.glb","catalog-thumbs.webp","quiet-afternoon-loop.mp3","../home.json","../home.glb","../walls.glb","../style.css","../icon.svg","../open-mobile.png","tips/group.webp","tips/interact.webp","tips/lighting.webp","tips/precision.webp","tips/save.webp","tips/views.webp","tips/walk-mobile.webp"], BASE=new URL('./',self.location.href);
const URLS=new Set(ASSETS.map(p=>new URL(p,BASE).pathname));
const INDEX=new URL('index.html',BASE).href;
let retired=false;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 await c.addAll(ASSETS.map(p=>new URL(p,BASE).href));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('cozy-model-preview-')&&key!==CACHE)await caches.delete(key);
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(retired||r.method!=='GET'||u.origin!==BASE.origin)return;
 const nav=r.mode==='navigate'&&(u.pathname===BASE.pathname||u.pathname===new URL(INDEX).pathname);
 if(!nav&&!URLS.has(u.pathname))return;
 e.respondWith((async()=>{
  if(nav){
   try{
    const fresh=await fetch(r,{cache:'no-cache'});
    if(fresh.ok){
     const body=await fresh.clone().text();
     if(!body.includes('editor.js?v='+VERSION)){
      // The deployed entry changed, including rollback to a pre-worker edition.
      // Do not keep serving an obsolete release after that successful navigation.
      retired=true;
      await self.registration.unregister();
      await caches.delete(CACHE)
     }
    }
    return fresh
   }catch(err){
    const cached=await (await caches.open(CACHE)).match(INDEX);
    if(cached)return cached;
    throw err
   }
  }
  const v=u.searchParams.get('v');
  if(v&&v!==VERSION&&v!=='cozy18')return fetch(r,{cache:'no-cache'});
  const c=await caches.open(CACHE),key=new URL(u.pathname,BASE.origin).href;
  const cached=await c.match(key,{ignoreSearch:true});
  if(cached)return cached;
  const res=await fetch(r);
  if(res.ok)await c.put(key,res.clone());
  return res
 })())
});
