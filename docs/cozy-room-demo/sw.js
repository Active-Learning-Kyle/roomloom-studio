const VERSION='cozy-fictional-demo-18.5-detail26-r2-demo-1',BASE=new URL('./',self.location.href)
const FILES=['index.html','app-detail26-r2.js','style-detail26-r2.css','brand-a2.png','manifest.webmanifest']
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(VERSION);await c.addAll(FILES.map(p=>new Request(new URL(p,BASE),{cache:'reload'})));await self.skipWaiting()})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('cozy-fictional-demo-')&&key!==VERSION)await caches.delete(key);await self.clients.claim()})()))
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(u.origin!==BASE.origin||!u.pathname.startsWith(BASE.pathname))return
 const relative=u.pathname.slice(BASE.pathname.length);if(!FILES.includes(relative)&&e.request.mode!=='navigate')return
 e.respondWith((async()=>{const c=await caches.open(VERSION);if(e.request.mode==='navigate'){try{const r=await fetch(e.request);if(r.ok)return r}catch{}return c.match(new URL('index.html',BASE))}
 const key=new URL(relative,BASE),cached=await c.match(key);return cached||fetch(e.request)})())
})
