import { spawnSync } from 'node:child_process'
import { readFile, writeFile } from 'node:fs/promises'

const directory = 'docs/cozy-model-preview'
const previousVersion = '18.5-detail26-r28'
const version = '18.5-detail26-r29'
const previousBundle = 'editor-detail26-r28.js'
const bundle = 'editor-detail26-r29.js'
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

let editor = await readFile('docs/cozy-natural-preview/editor.js', 'utf8')
editor = editor
  .replace(/cozy-model-preview-18\.5-detail26-r(?:18-unified|19-apple-home-candidate-age-uniform-local|20|22|23|24|25|26|27|28)(?=["'])/g, 'cozy-model-preview-' + version)
  .replace(/(editor|welcome|tips)-detail26-r(?:22|20|18-unified|23)\./g, '$1-detail26-r29.')
  .replaceAll('coat24-', 'coat24-r24-')
  .replace(/"\.\/habitat-assets\/theme-"\+(\w\+)\+"\.webp"/g, '"./habitat-assets/theme-"+(["lake","rainforest"].includes($1)?"r24-":"")+$1+".webp"')
if (!editor.includes('overviewWallOpacity') || !editor.includes('entry-owner-bell-r28.wav')) {
  throw new Error('Editor build is missing the overview walls or entrance cues')
}
await writeFile(directory + '/' + bundle, editor)

for (const file of ['index.html', 'sw.js']) {
  const path = directory + '/' + file
  const original = await readFile(path, 'utf8')
  const updated = original.replaceAll(previousVersion, version).replaceAll(previousBundle, bundle)
  if (!updated.includes(version) || !updated.includes(bundle)) {
    throw new Error('Release version is missing from ' + file)
  }
  await writeFile(path, updated)
}
