// Rebuild the current public editor without modifying the approved home,
// welcome assets, save keys, or any previous cache versions.
import {spawnSync} from 'node:child_process'
import {readFile,writeFile} from 'node:fs/promises'
const build=spawnSync(process.execPath,['tools/build-cozy-preview.mjs'],{stdio:'inherit',env:{...process.env,COZY_MODEL_PREVIEW:'1',COZY_NATURAL_PREVIEW:'1',COZY_EDITOR_ONLY:'1'}})
if(build.status!==0)throw Error('Editor build failed')
let s=await readFile('docs/cozy-natural-preview/editor.js','utf8')
for(const old of ['18.5-detail26-r19-apple-home-candidate-age-uniform-local','18.5-detail26-r18-unified','18.5-detail26-r20','18.5-detail26-r22','18.5-detail26-r23'])s=s.replaceAll(old,'18.5-detail26-r24')
s=s.replace(/(editor|welcome|tips)-detail26-r(?:22|20|18-unified|23)\./g,'$1-detail26-r24.').replaceAll('coat24-','coat24-r24-').replace(/"\.\/habitat-assets\/theme-"\+(\w+)\+"\.webp"/g,'"./habitat-assets/theme-"+(["lake","rainforest"].includes($1)?"r24-":"")+$1+".webp"')
if(!s.includes('cozy-distant-')||!s.includes('Villa walking surface')||s.includes('__cozyPerfTest'))throw Error('Wrong editor build')
await writeFile('docs/cozy-model-preview/editor-detail26-r24.js',s)
