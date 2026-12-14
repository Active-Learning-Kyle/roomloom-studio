// Rebuild the owner-recorded entrance sounds without altering the r27 assets,
// hamster meshes, seasonal art, or the three approved music files.
import {spawnSync} from 'node:child_process'
import {readFile,writeFile,copyFile} from 'node:fs/promises'
import {build} from 'esbuild'
const dir='docs/cozy-model-preview',version='18.5-detail26-r28'
const res=spawnSync(process.execPath,['tools/build-cozy-preview.mjs'],{stdio:'inherit',env:{...process.env,COZY_MODEL_PREVIEW:'1',COZY_NATURAL_PREVIEW:'1',COZY_EDITOR_ONLY:'1'}})
if(res.status!==0)throw Error('Editor build failed')
let editor=await readFile('docs/cozy-natural-preview/editor.js','utf8')
for(const old of ['18.5-detail26-r19-apple-home-candidate-age-uniform-local','18.5-detail26-r18-unified','18.5-detail26-r20','18.5-detail26-r22','18.5-detail26-r23','18.5-detail26-r24','18.5-detail26-r25','18.5-detail26-r26','18.5-detail26-r27'])editor=editor.replaceAll('cozy-model-preview-'+old,'cozy-model-preview-'+version)
editor=editor.replace(/(editor|welcome|tips)-detail26-r(?:22|20|18-unified|23)\./g,'$1-detail26-r28.').replaceAll('coat24-','coat24-r24-').replace(/"\.\/habitat-assets\/theme-"\+(\w\+)\+"\.webp"/g,'"./habitat-assets/theme-"+(["lake","rainforest"].includes($1)?"r24-":"")+$1+".webp"')
if(!editor.includes('cozy-distant-')||!editor.includes('Villa walking surface')||!editor.includes('cozy:music-scene')||!editor.includes('entry-owner-bell-r28.wav')||!editor.includes('entry-owner-gate-r28.wav'))throw Error('Wrong candidate build')
await writeFile(dir+'/editor-detail26-r28.js',editor)
const boot=await build({entryPoints:['src/cozy-music-bootstrap.js'],bundle:true,minify:true,format:'iife',write:false,target:'es2020'})
const bootstrap=boot.outputFiles[0].text.replaceAll('</script','<\\/script')
let html=await readFile(dir+'/index.html','utf8')
html=html.replaceAll('18.5-detail26-r27',version).replaceAll('editor-detail26-r27.js','editor-detail26-r28.js')
html=html.replace(/<script data-cozy-music-bootstrap>[\s\S]*?<\/script>/,()=>'<script data-cozy-music-bootstrap>'+bootstrap+'</script>')
if(!html.includes('id="cozySeasonStory"')||!html.includes('cozy-amberlight')||!html.includes('editor-detail26-r28.js'))throw Error('Missing shell parts')
await writeFile(dir+'/index.html',html)
const effects=['entry-owner-bell-r28.wav','entry-owner-gate-r28.wav']
for(const file of effects)await copyFile('src/audio/'+file,dir+'/'+file)
let worker=await readFile(dir+'/sw.js','utf8')
worker=worker.replace('const VERSION="18.5-detail26-r27"','const VERSION="'+version+'"').replaceAll('editor-detail26-r27.js','editor-detail26-r28.js')
worker=worker.replace(/const ASSETS=(\[[^\n]+?\]), BASE=/,(_,a)=>'const ASSETS='+JSON.stringify([...new Set([...JSON.parse(a).filter(f=>f!=='entry-iron-gate-r27.wav'),...effects])])+', BASE=')
await writeFile(dir+'/sw.js',worker)
