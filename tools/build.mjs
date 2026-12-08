import { build } from 'esbuild'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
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

const version = '1.21.0' // Stable classic edition, independent of the current product package version.
const index = await readFile('src/index.html', 'utf8')
const worker = await readFile('tools/service-worker.js', 'utf8')
const launcher = await readFile('tools/latest-entry.js', 'utf8')
const assets = [
  'studio.js',
  'style.css',
  'icon.svg',
  'brand-a2.png',
  'home.json',
  'home.glb',
  'walls.glb',
  'open-mobile.png',
]
const hash = createHash('sha256').update(version).update(index).update(worker).update(launcher)
for (const name of assets) hash.update(await readFile('docs/' + name))
const tag = hash.digest('hex').slice(0, 12)
const versioned = (name) => name + '?v=' + tag
const html = index.replaceAll('{{build}}', tag).replaceAll('{{version}}', version)
await writeFile('docs/index.html', html)

// Old workers return the previous root HTML even for a new URL. Its relative studio.js
// now resolves here, so this entry can restore the current UI on the same storage origin.
await mkdir('docs/latest', { recursive: true })
const bootMarkup = html.match(/<div id="loading"[^]*?<div id="introHud"/)[0]
  .replace(/<div id="introHud"$/, '').replaceAll('src="icon.svg','src="../icon.svg')
const latestPage =
  '<!doctype html><html lang="zh-Hans"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#203a32"><link rel="canonical" href="../cozy-model-preview/"><script>if(!new URLSearchParams(location.search).has("classic"))location.replace(new URL("../cozy-model-preview/",location.href).href)</script><title>窩居 · Cozy Room</title><meta name="application-name" content="Cozy Room"><meta name="apple-mobile-web-app-title" content="Cozy Room"><link rel="apple-touch-icon" href="../brand-a2.png"><link rel="stylesheet" href="../'+versioned('style.css')+'"></head><body class="booting"><main><section id="stage">'+bootMarkup.replace('<button id="bootSkip"','<button hidden id="bootSkip"')+'</section></main><script defer src="' +
  versioned('studio.js') +
  '"></script></body></html>'
await writeFile('docs/latest/index.html', latestPage)
await writeFile(
  'docs/latest/studio.js',
  launcher.replace("'__APP_HTML__'", () =>
    JSON.stringify(html.replace('<head>', '<head><base href="../">'))
  )
)
await writeFile('docs/latest/style.css', 'body{visibility:hidden}\n')
await writeFile('docs/latest/icon.svg', await readFile('docs/icon.svg'))
const precache = [
  'index.html',
  'latest/index.html',
  'latest/studio.js',
  versioned('latest/studio.js'),
  ...assets.map(versioned),
]
await writeFile(
  'docs/sw.js',
  worker.replace("'__PRECACHE_LIST__'", () => JSON.stringify(precache)).replaceAll('{{build}}', tag)
)

if (process.argv[2]) {
  const data = {}
  for (const path of ['home.json', 'home.glb', 'walls.glb', 'open-mobile.png']) {
    data[path] = (await readFile('docs/' + path)).toString('base64')
  }
  const css = await readFile('docs/style.css', 'utf8')
  const icon = 'data:image/svg+xml;base64,' + (await readFile('docs/icon.svg')).toString('base64')
  const js = await readFile('docs/studio.js', 'utf8')
  const standalone = html
    .replaceAll(versioned('icon.svg'), icon)
    .replace(
      '<link rel="stylesheet" href="' + versioned('style.css') + '">',
      () => '<style>' + css + '</style>'
    )
    .replace(
      '<script src="' + versioned('studio.js') + '" defer></script>',
      () =>
        '<script>window.ROOMLOOM=' +
        JSON.stringify(data) +
        ';<\/script><script>' +
        js.replaceAll('</script', '<\\/script') +
        '<\/script>'
    )
  await writeFile(process.argv[2], standalone)
}
