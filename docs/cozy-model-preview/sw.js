
const VERSION="18.5-detail26-r37", CACHE='cozy-model-preview-'+VERSION;
const ASSETS=["index.html","editor-detail26-r37.js","boot-detail26-r18-unified.js","tips-detail26-r26.js","welcome-detail26-r32.css","brand-a2.png","welcome-model-wide.webp","welcome-model-tall.webp","catalog.glb","catalog-thumbs.webp","cozy-room-piano-slow-loop-12.mp3","cozy-room-piano-slow-loop-24.mp3","cozy-room-piano-slow-loop-50.mp3","cozy-room-piano-slow-loop-75.mp3","cozy-room-piano-slow-loop.mp3","../home.json","../home.glb","../walls.glb","style-detail26-r18-unified.css","../icon.svg","../open-mobile.png","tips/group.webp","tips/interact.webp","tips/lighting.webp","tips/precision.webp","tips/save.webp","tips/views.webp","tips/walk-mobile.webp","habitat-assets/bark-diff.webp","habitat-assets/bark-norm.webp","habitat-assets/ground-diff.webp","habitat-assets/ground-norm.webp","habitat-assets/moss-diff.webp","habitat-assets/moss-norm.webp","habitat-assets/path-diff.webp","habitat-assets/path-norm.webp","habitat-assets/path-warm-diff.webp","habitat-assets/right-xr.glb","habitat-assets/rock_face_03-diff.webp","habitat-assets/rock_face_03-norm.webp","habitat-assets/sand_01-diff.webp","habitat-assets/sand_01-norm.webp","habitat-assets/sand_02-diff.webp","habitat-assets/sand_02-norm.webp","habitat-assets/snow_02-diff.webp","habitat-assets/snow_02-norm.webp","habitat-assets/snow_03-diff.webp","habitat-assets/snow_03-norm.webp","habitat-assets/theme-r36-desert.webp","habitat-assets/theme-r36-lake.webp","habitat-assets/theme-r36-rainforest.webp","habitat-assets/theme-r36-snow.webp","habitat-assets/wood-diff.webp","habitat-assets/wood-norm.webp","habitat-assets/fern/fern.gltf","habitat-assets/fern/fern_02.bin","habitat-assets/fern/textures/fern_02_arm_1k.jpg","habitat-assets/fern/textures/fern_02_diff_1k.jpg","habitat-assets/fern/textures/fern_02_nor_gl_1k.jpg","hand-source/hand_l.gltf","hand-source/hand_r.gltf","coat24-r35-0.bin","coat24-r35-1.bin","coat24-r35-2.bin","coat24-r35-3.bin","anatomical-fur-albedo.png","portraits20.json","habitat-assets/card-bedding-0.png","habitat-assets/card-bedding-1.png","habitat-assets/card-bedding-2.png","habitat-assets/card-cage-0.png","habitat-assets/card-cage-1.png","habitat-assets/card-cage-2.png","habitat-assets/card-facility-0.png","habitat-assets/card-facility-1.png","habitat-assets/card-facility-2.png","habitat-assets/card-food-0.png","habitat-assets/card-food-1.png","habitat-assets/card-food-2.png","habitat-assets/card-house-0.png","habitat-assets/card-house-1.png","habitat-assets/card-house-2.png","habitat-assets/card-sand-0.png","habitat-assets/card-sand-1.png","habitat-assets/card-sand-2.png","habitat-assets/theme-r36-custom.webp","habitat-assets/card-theme-legacy.png","habitat-assets/card-water-0.png","habitat-assets/card-water-1.png","habitat-assets/card-water-2.png","habitat-assets/card-wheel-0.png","habitat-assets/card-wheel-1.png","habitat-assets/card-wheel-2.png","cozy-amberlight-12.mp3","cozy-amberlight-24.mp3","cozy-amberlight-50.mp3","cozy-amberlight-75.mp3","cozy-amberlight.mp3","cozy-echoes-of-home-12.mp3","cozy-echoes-of-home-24.mp3","cozy-echoes-of-home-50.mp3","cozy-echoes-of-home-75.mp3","cozy-echoes-of-home.mp3","season-autumn-paper-portrait.webp","season-autumn-paper-wide.webp","season-spring-paper-portrait.webp","season-spring-paper-wide.webp","season-summer-paper-portrait.webp","season-summer-paper-wide.webp","season-winter-paper-portrait.webp","season-winter-paper-wide.webp","entry-wood-soft-r30.wav","entry-owner-bell-r28.wav","entry-owner-gate-r28.wav"], BASE=new URL('./',self.location.href);
const URLS=new Set(ASSETS.map(p=>new URL(p,BASE).pathname));
for(const p of [  "habitat-assets/cave-desert.gz",   "habitat-assets/cave-rainforest.gz", "habitat-assets/cave-snow.gz"])URLS.add(new URL(p,BASE).pathname);
const INDEX=new URL('index.html',BASE).href;
let retired=false;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 await c.addAll(ASSETS.filter(p=>!p.startsWith('coat24-r35-')&&!/^cozy-(amberlight|echoes-of-home)/.test(p)).map(p=>new Request(new URL(p,BASE).href,{cache:'reload'})));
 const shell=await c.match(INDEX);if(!shell||!(await shell.text()).includes('editor-detail26-r37.js?v='+VERSION)){await caches.delete(CACHE);throw Error('Release shell mismatch')}
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('cozy-model-preview-')&&key!==CACHE)await caches.delete(key);
 await self.clients.claim()
})()));
// Safari asks native media for byte ranges, including when offline. Never
// return a full 200 or write a partial 206 into the cached complete MP3.
async function mediaRange(response,range){
 const bytes=await response.arrayBuffer(),size=bytes.byteLength;
 const m=/^bytes=(\d*)-(\d*)$/.exec(range.trim());let first,last;
 if(m&&(m[1]||m[2])){
  if(!m[1]){const tail=Number(m[2]);first=Math.max(0,size-tail);last=size-1}
  else{first=Number(m[1]);last=m[2]?Math.min(size-1,Number(m[2])):size-1}
 }
 if(!Number.isSafeInteger(first)||!Number.isSafeInteger(last)||first<0||first>=size||last<first)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size,'Accept-Ranges':'bytes'}});
 return new Response(bytes.slice(first,last+1),{status:206,headers:{'Content-Type':response.headers.get('Content-Type')||'audio/mpeg','Content-Range':'bytes '+first+'-'+last+'/'+size,'Accept-Ranges':'bytes','Content-Length':String(last-first+1)}})
}
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 const audio=u.pathname.endsWith('.mp3'),head=audio&&r.method==='HEAD';
 if(retired||(r.method!=='GET'&&!head)||u.origin!==BASE.origin)return;
 const nav=r.mode==='navigate'&&(u.pathname===BASE.pathname||u.pathname===new URL(INDEX).pathname);
 if(!nav&&!URLS.has(u.pathname))return;
 e.respondWith((async()=>{
  if(nav){
   try{
    const fresh=await fetch(r,{cache:'no-cache'});
    if(fresh.ok){
     const body=await fresh.clone().text();
     if(!body.includes('editor-detail26-r37.js?v='+VERSION)){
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
  if(v&&v!==VERSION&&v!=='cozy18'&&v!=='18.5-detail26-r18-unified'&&!(audio&&v==='18.5-detail26-r25'&&/^cozy-(amberlight|echoes-of-home)(-\d+)?\.mp3$/.test(u.pathname.split('/').at(-1))))return fetch(r,{cache:'no-cache'});
  const c=await caches.open(CACHE),key=new URL(u.pathname,BASE.origin).href;
  const cached=await c.match(key,{ignoreSearch:true});
  const range=r.headers?.get('Range');
  if(cached){
   if(head){const size=(await cached.arrayBuffer()).byteLength;return new Response(null,{status:200,headers:{'Content-Type':cached.headers.get('Content-Type')||'audio/mpeg','Content-Length':String(size),'Accept-Ranges':'bytes'}})}
   return range&&audio?mediaRange(cached,range):cached
  }
  const res=await fetch(r);
  if(res.status===200&&!range&&!head)await c.put(key,res.clone());
  return res
 })())
});
