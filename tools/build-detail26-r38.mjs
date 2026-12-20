import { spawnSync } from 'node:child_process'
import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'

const directory = 'docs/cozy-model-preview'
const previousVersion = '18.5-detail26-r37'
const version = '18.5-detail26-r38'
const previousBundle = 'editor-detail26-r37.js'
const bundle = 'editor-detail26-r38.js'
const result = spawnSync(process.execPath, ['tools/build-cozy-preview.mjs'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    COZY_MODEL_PREVIEW: '1',
    COZY_NATURAL_PREVIEW: '1',
    COZY_EDITOR_ONLY: '1',
  },
})
if (result.status !== 0) throw new Error('Editor build failed')

for (let lane = 0; lane < 4; lane++) {
  const asset = await readFile(directory + '/coat24-r35-' + lane + '.bin')
  if (asset[0] !== 31 || asset[1] !== 139) throw Error('Invalid avatar lane')
}
let editor = await readFile('docs/cozy-natural-preview/editor.js', 'utf8')
editor = editor
  .replace(/cozy-model-preview-18\.5-detail26-r(?:18-unified|19-apple-home-candidate-age-uniform-local|20|22|23|24|25|26|27|28|29|30|31|32|33|34|35|36|37)(?=["'])/g, 'cozy-model-preview-' + version)
  .replace(/(editor|welcome|tips)-detail26-r(?:22|20|18-unified|23)\./g, '$1-detail26-r32.')
  .replaceAll('coat24-', 'coat24-r35-')
if (!editor.includes('overviewWallOpacity') || !editor.includes('entry-owner-bell-r28.wav') || !editor.includes('entry-wood-soft-r30.wav') || !editor.includes('theme-r36-lake.webp') || !editor.includes('habitatStatusStack') || !editor.includes('held-snack-')) {
  throw new Error('Editor build is missing the overview walls or entrance cues')
}
await writeFile(directory + '/' + bundle, editor)

// Keep the previous shell and its stylesheet usable by installed clients.
const baseCss = await readFile(directory+'/welcome-detail26-r32.css','utf8')
const homeCss = await readFile('src/cozy-home-edit.css','utf8')
await writeFile(directory+'/welcome-detail26-r38.css', baseCss.trimEnd()+'\n'+homeCss)

const music = await build({entryPoints:['src/cozy-music-bootstrap.js'],bundle:true,minify:true,format:'iife',write:false,target:'es2020'})
const bootstrap = music.outputFiles[0].text.replaceAll('</script','<\\/script')

for (const file of ['index.html', 'sw.js']) {
  const path = directory + '/' + file
  const original = await readFile(path, 'utf8')
  let updated = original.replaceAll(previousVersion, version).replaceAll(previousBundle, bundle)
    .replaceAll('18.5-detail26-r34', version).replaceAll('editor-detail26-r34.js', bundle)
    .replaceAll('coat24-r34-', 'coat24-r35-')
    .replaceAll('entry-wood-door-r27.wav', 'entry-wood-soft-r30.wav')
  updated = updated.replaceAll('welcome-detail26-r26.css','welcome-detail26-r32.css').replaceAll('coat24-r24-', 'coat24-r35-').replaceAll('coat24-r32-', 'coat24-r35-')
  updated=updated.replace(/theme-(?:r24-)?(rainforest|snow|desert|lake)\.webp/g,'theme-r36-$1.webp').replace('card-theme-custom.png','theme-r36-custom.webp')
  updated = updated.replaceAll('welcome-detail26-r32.css','welcome-detail26-r38.css')
  if (file === 'index.html') {
    const inline = /(<script data-cozy-music-bootstrap>)[\s\S]*?(<\/script>)/
    if (!inline.test(updated)) throw new Error('Music bootstrap script is missing')
    updated = updated.replace(inline, (_, open, close) => open + bootstrap + close)
  }
  if (!updated.includes(version) || !updated.includes(bundle)) {
    throw new Error('Release version is missing from ' + file)
  }
  await writeFile(path, updated)
}
