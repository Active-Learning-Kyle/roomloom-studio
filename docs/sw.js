const assets = ["index.html","latest/index.html","latest/studio.js","latest/studio.js?v=ab388a6dab67","studio.js?v=ab388a6dab67","style.css?v=ab388a6dab67","icon.svg?v=ab388a6dab67","home.json?v=ab388a6dab67","home.glb?v=ab388a6dab67","walls.glb?v=ab388a6dab67","open-mobile.png?v=ab388a6dab67"]
const scope = self.registration.scope
const prefix = 'roomloom-editor-' + new URL(scope).pathname + '-'
const cacheName = prefix + 'release-ab388a6dab67'
const address = (name) => new URL(name, scope).href
const appAssets = new Set(assets.map(address))

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName)
      await cache.addAll(assets.map((name) => new Request(address(name), { cache: 'reload' })))
      await self.skipWaiting()
    })()
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      await self.clients.claim()
      const keys = await caches.keys()
      await Promise.all(
        keys
          .filter((key) => key.startsWith(prefix) && key !== cacheName)
          .map((key) => caches.delete(key))
      )
    })()
  )
})

async function onlineEntry(request, fallback) {
  try {
    const response = await fetch(request, { cache: 'no-cache' })
    if (response.ok) return response
  } catch {
    // The installed release is complete even when the network is unavailable.
  }
  const cache = await caches.open(cacheName)
  return (await cache.match(address(fallback))) || Response.error()
}

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  const path = url.origin + url.pathname
  if (request.mode === 'navigate') {
    if (path === scope || path === address('index.html')) {
      event.respondWith(onlineEntry(request, 'index.html'))
    } else if (path === address('latest/') || path === address('latest/index.html')) {
      event.respondWith(onlineEntry(request, 'latest/index.html'))
    }
    return
  }
  if (path === address('latest/studio.js') && !url.search) {
    event.respondWith(onlineEntry(request, 'latest/studio.js'))
  } else if (appAssets.has(request.url)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(cacheName)
        return (await cache.match(request)) || fetch(request)
      })()
    )
  }
})
