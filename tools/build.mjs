import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
await build({
  entryPoints: ['src/app.js'],
  bundle: true,
  minify: true,
  format: 'iife',
  outfile: 'docs/studio.js',
  target: 'es2020',
  legalComments: 'inline',
})
const files = [
  'index.html',
  'studio.js',
  'style.css',
  'icon.svg',
  'home.json',
  'home.glb',
  'walls.glb',
  'open-mobile.png',
]
const hash = createHash('sha256')
for (const f of files) hash.update(await readFile('docs/' + f))
const tag = hash.digest('hex').slice(0, 12)
await writeFile(
  'docs/sw.js',
  `const prefix='roomloom-editor-'+new URL(self.registration.scope).pathname+'-';
const cache=prefix+'${tag}',assets=${JSON.stringify(files)};
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cache).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(caches.open(cache).then(async c=>{const r=await c.match(e.request);if(r)return r;if(e.request.mode==='navigate')return (await c.match('index.html'))||fetch(e.request);return fetch(e.request)}))});`
)
if (process.argv[2]) {
  let html = await readFile('docs/index.html', 'utf8')
  const data = {}
  for (const path of ['home.json', 'home.glb', 'walls.glb', 'open-mobile.png'])
    data[path] = (await readFile('docs/' + path)).toString('base64')
  const css = await readFile('docs/style.css', 'utf8')
  const icon = 'data:image/svg+xml;base64,' + (await readFile('docs/icon.svg')).toString('base64')
  html = html
    .replaceAll('icon.svg', icon)
    .replace('<link rel="stylesheet" href="style.css">', () => '<style>' + css + '</style>')
  const js = await readFile('docs/studio.js', 'utf8')
  html = html.replace(
    '<script src="studio.js" defer></script>',
    () =>
      '<script>window.ROOMLOOM=' +
      JSON.stringify(data) +
      ';<\/script><script>' +
      js.replaceAll('</script', '<\\/script') +
      '<\/script>'
  )
  await writeFile(process.argv[2], html)
}
