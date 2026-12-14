// Rebuild the existing official preview, retaining all r24 model/coat assets,
// original home geometry and save keys. All new UI/audio are versioned.
import {spawnSync} from 'node:child_process'
import {readFile,writeFile,readdir,copyFile} from 'node:fs/promises'
import {build} from 'esbuild'
const dir='docs/cozy-model-preview',version='18.5-detail26-r25'
const res=spawnSync(process.execPath,['tools/build-cozy-preview.mjs'],{stdio:'inherit',env:{...process.env,COZY_MODEL_PREVIEW:'1',COZY_NATURAL_PREVIEW:'1',COZY_EDITOR_ONLY:'1'}})
if(res.status!==0)throw Error('Editor build failed')
let editor=await readFile('docs/cozy-natural-preview/editor.js','utf8')
for(const old of ['18.5-detail26-r19-apple-home-candidate-age-uniform-local','18.5-detail26-r18-unified','18.5-detail26-r20','18.5-detail26-r22','18.5-detail26-r23'])editor=editor.replaceAll(old,version)
editor=editor.replace(/(editor|welcome|tips)-detail26-r(?:22|20|18-unified|23)\./g,'$1-detail26-r25.').replaceAll('coat24-','coat24-r24-').replace(/"\.\/habitat-assets\/theme-"\+(\w\+)\+"\.webp"/g,'"./habitat-assets/theme-"+(["lake","rainforest"].includes($1)?"r24-":"")+$1+".webp"')
// Preserve the existing native piano's immutable source and music cache token.
if(!editor.includes('cozy-distant-')||!editor.includes('Villa walking surface')||!editor.includes('cozy:music-scene')||!editor.includes('doorbell-press'))throw Error('Wrong candidate build')
await writeFile(dir+'/editor-detail26-r25.js',editor)
const boot=await build({entryPoints:['src/cozy-music-bootstrap.js'],bundle:true,minify:true,format:'iife',write:false,target:'es2020'})
const bootstrap=boot.outputFiles[0].text.replaceAll('</script','<\\/script')
await build({entryPoints:['src/cozy-tips.js'],bundle:true,minify:true,format:'iife',outfile:dir+'/tips-detail26-r25.js',target:'es2020',plugins:[{name:'season-progress',setup(b){b.onLoad({filter:/[/\\]src[/\\]cozy-tips\.js$/},async a=>({contents:"import {mountDetailProgress} from './cozy-preparation-progress.js'\nmountDetailProgress()\n"+await readFile(a.path,'utf8'),loader:'js'}))}}]})
let html=await readFile(dir+'/index.html','utf8')
html=html.replace(/<script data-cozy-music-bootstrap>[\s\S]*?<\/script>/,()=>'<script data-cozy-music-bootstrap>'+bootstrap+'</script>')
html=html.replaceAll('18.5-detail26-r24',version).replaceAll('editor-detail26-r24.js','editor-detail26-r25.js').replaceAll('tips-detail26-r24.js','tips-detail26-r25.js').replaceAll('welcome-detail26-r24.css','welcome-detail26-r25.css')
if(!html.includes('id="cozySeasonStory"')||!html.includes('cozy-amberlight')||!html.includes('editor-detail26-r25.js'))throw Error('Missing new shell parts')
await writeFile(dir+'/index.html',html)
const css=await readFile(dir+'/welcome-detail26-r24.css','utf8'),hig=await readFile('src/cozy-hig.css','utf8'),suffix=hig.split('/* 26.25: residents have')[1]
if(!suffix)throw Error('Missing resident changes')
await writeFile(dir+'/welcome-detail26-r25.css',css+'\n/* 26.25: residents have'+suffix+'\n'+await readFile('src/cozy-season-progress.css','utf8'))
const newAudio=(await readdir('src/audio')).filter(f=>/^cozy-(amberlight|echoes-of-home)(-\d+)?\.mp3$/.test(f)),seasons=(await readdir('src/season-art')).filter(f=>/^season-.*-r25\.svg$/.test(f))
for(const f of newAudio)await copyFile('src/audio/'+f,dir+'/'+f)
for(const f of seasons)await copyFile('src/season-art/'+f,dir+'/'+f)
let worker=await readFile(dir+'/sw.js','utf8')
worker=worker.replaceAll('18.5-detail26-r24',version).replaceAll('editor-detail26-r24.js','editor-detail26-r25.js').replaceAll('tips-detail26-r24.js','tips-detail26-r25.js').replaceAll('welcome-detail26-r24.css','welcome-detail26-r25.css')
worker=worker.replace(/const ASSETS=(\[[^\n]+?\]), BASE=/,(_,a)=>'const ASSETS='+JSON.stringify([...new Set([...JSON.parse(a),...newAudio,...seasons])])+', BASE=')
worker=worker.replace("!p.startsWith('coat24-r24-')","!p.startsWith('coat24-r24-')&&!/^cozy-(amberlight|echoes-of-home)/.test(p)")
worker=worker.replace("v!=='cozy18'","v!=='cozy18'&&v!=='18.5-detail26-r18-unified'")
await writeFile(dir+'/sw.js',worker)
