import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'

const dir = new URL('../docs/', import.meta.url)
const worker = await readFile(new URL('sw.js', dir), 'utf8')
const scope = 'https://example.org/roomloom/'
function installedWorker(online) {
  const handlers = new Map()
  vm.runInNewContext(worker, {
    self: { registration: { scope }, addEventListener: (name, fn) => handlers.set(name, fn) },
    URL,
    Request,
    Response,
    fetch: async (request, options) => {
      if (!online) throw new Error('offline')
      assert.equal(options.cache, 'no-cache')
      return new Response('network ' + request.url)
    },
    caches: { open: async () => ({ match: async (r) => new Response('cached ' + (r.url || r)) }) },
  })
  return async (path, mode) => {
    let response
    handlers.get('fetch')({
      request: { url: new URL(path, scope).href, method: 'GET', mode },
      respondWith: (value) => {
        response = value
      },
    })
    return (await response)?.text()
  }
}

test('online navigation upgrades both entry points, offline navigation restores the installed release', async () => {
  const online = installedWorker(true),
    offline = installedWorker(false)
  for (const [path, fallback] of [
    ['?v=old', 'index.html'],
    ['latest/', 'latest/index.html'],
  ]) {
    const url = new URL(path, scope).href
    assert.equal(await online(path, 'navigate'), 'network ' + url)
    assert.equal(await offline(path, 'navigate'), 'cached ' + scope + fallback)
  }
  assert.equal(
    await online('latest/studio.js', 'same-origin'),
    'network ' + scope + 'latest/studio.js'
  )
  assert.equal(await online('unrelated/', 'navigate'), undefined)
})

test('recovery entry and the main page use the same versioned app, model and offline cache', async () => {
  const html = await readFile(new URL('index.html', dir), 'utf8')
  const build = html.match(/name="roomloom-build" content="([a-f0-9]+)"/)[1]
  const bridge = await readFile(new URL('latest/studio.js', dir), 'utf8')
  assert.ok(bridge.includes('studio.js?v=' + build))
  const offline = installedWorker(false)
  for (const asset of [
    'studio.js',
    'style.css',
    'home.json',
    'home.glb',
    'walls.glb',
    'open-mobile.png',
    'latest/studio.js',
  ]) {
    const url = asset + '?v=' + build
    assert.equal(await offline(url, 'same-origin'), 'cached ' + scope + url)
  }
})
