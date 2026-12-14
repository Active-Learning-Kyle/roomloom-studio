// Rebuild the existing official preview, retaining all r24 model/coat assets,
// original home geometry and save keys. All new UI/audio are versioned.
import {spawnSync} from 'node:child_process'
import {readFile,writeFile,readdir,copyFile} from 'node:fs/promises'
import {build} from 'esbuild'
const dir='docs/cozy-model-preview',version='18.5-detail26-r26'
const res=spawnSync(process.execPath,['tools/build-cozy-preview.mjs'],{stdio:'inherit',env:{...process.env,COZY_MODEL_PREVIEW:'1',COZY_NATURAL_PREVIEW:'1',COZY_EDITOR_ONLY:'1'}})
if(res.status!==0)throw Error('Editor build failed')
let editor=await readFile('docs/cozy-natural-preview/editor.js','utf8')
for(const old of ['18.5-detail26-r19-apple-home-candidate-age-uniform-local','18.5-detail26-r18-unified','18.5-detail26-r20','18.5-detail26-r22','18.5-detail26-r23','18.5-detail26-r24','18.5-detail26-r25'])editor=editor.replaceAll('cozy-model-preview-'+old,'cozy-model-preview-'+version)
editor=editor.replace(/(editor|welcome|tips)-detail26-r(?:22|20|18-unified|23)\./g,'$1-detail26-r26.').replaceAll('coat24-','coat24-r24-').replace(/"\.\/habitat-assets\/theme-"\+(\w\+)\+"\.webp"/g,'"./habitat-assets/theme-"+(["lake","rainforest"].includes($1)?"r24-":"")+$1+".webp"')
// Preserve the existing native piano's immutable source and music cache token.
if(!editor.includes('cozy-distant-')||!editor.includes('Villa walking surface')||!editor.includes('cozy:music-scene')||!editor.includes('doorbell-press'))throw Error('Wrong candidate build')
await writeFile(dir+'/editor-detail26-r26.js',editor)
const boot=await build({entryPoints:['src/cozy-music-bootstrap.js'],bundle:true,minify:true,format:'iife',write:false,target:'es2020'})
const bootstrap=boot.outputFiles[0].text.replaceAll('</script','<\\/script')
await build({entryPoints:['src/cozy-tips.js'],bundle:true,minify:true,format:'iife',outfile:dir+'/tips-detail26-r26.js',target:'es2020',plugins:[{name:'season-progress',setup(b){b.onLoad({filter:/[/\\]src[/\\]cozy-tips\.js$/},async a=>({contents:"import {mountDetailProgress} from './cozy-preparation-progress.js'\nmountDetailProgress()\n"+await readFile(a.path,'utf8'),loader:'js'}))}}]})
let html=await readFile(dir+'/index.html','utf8')
html=html.replaceAll('18.5-detail26-r25',version).replaceAll('18.5-detail26-r24',version).replace(/(editor|welcome|tips)-detail26-r(?:24|25)\.js/g,'$1-detail26-r26.js').replace(/welcome-detail26-r(?:24|25)\.css/g,'welcome-detail26-r26.css')
html=html.replace(/<script data-cozy-music-bootstrap>[\s\S]*?<\/script>/,()=>'<script data-cozy-music-bootstrap>'+bootstrap+'</script>')
if(!html.includes('id="cozySeasonStory"')||!html.includes('cozy-amberlight')||!html.includes('editor-detail26-r26.js'))throw Error('Missing new shell parts')
await writeFile(dir+'/index.html',html)
const css=(await readFile(dir+'/welcome-detail26-r24.css','utf8')).replace('#stage>:not(canvas):not(#cozyWelcome):not(#cozyFilm){','#stage>:not(canvas):not(#cozyWelcome):not(#cozyFilm):not(#cozySeasonStory){'),hig=await readFile('src/cozy-hig.css','utf8'),suffix=hig.split('/* 26.25: residents have')[1]
if(!suffix)throw Error('Missing resident changes')
await writeFile(dir+'/welcome-detail26-r26.css',css+'\n/* 26.25: residents have'+suffix+'\n'+await readFile('src/cozy-season-progress.css','utf8'))
const newAudio=(await readdir('src/audio')).filter(f=>/^cozy-(amberlight|echoes-of-home)(-\d+)?\.mp3$/.test(f)),seasons=(await readdir('src/season-art')).filter(f=>/^season-.*-paper-(?:portrait|wide)\.webp$/.test(f))
for(const f of newAudio)await copyFile('src/audio/'+f,dir+'/'+f)
for(const f of seasons)await copyFile('src/season-art/'+f,dir+'/'+f)
let worker=await readFile(dir+'/sw.js','utf8')
worker=worker.replace(/const VERSION="18\.5-detail26-r(?:24|25)"/,'const VERSION="'+version+'"').replace(/(editor|tips|welcome)-detail26-r(?:24|25)\.(js|css)/g,'$1-detail26-r26.$2')
worker=worker.replace(/const ASSETS=(\[[^\n]+?\]), BASE=/,(_,a)=>'const ASSETS='+JSON.stringify([...new Set([...JSON.parse(a).filter(f=>!/^season-.*-r25\.svg$/.test(f)&&f!=='welcome-diorama.webp'),...newAudio,...seasons])])+', BASE=')
if(!worker.includes('!/^cozy-(amberlight|echoes-of-home)/.test(p)'))worker=worker.replace("!p.startsWith('coat24-r24-')","!p.startsWith('coat24-r24-')&&!/^cozy-(amberlight|echoes-of-home)/.test(p)")
if(!worker.includes("v!=='18.5-detail26-r18-unified'"))worker=worker.replace("v!=='cozy18'","v!=='cozy18'&&v!=='18.5-detail26-r18-unified'")
const audioToken="&&!(audio&&v==='18.5-detail26-r25'&&/^cozy-(amberlight|echoes-of-home)(-\\d+)?\\.mp3$/.test(u.pathname.split('/').at(-1)))"
if(!worker.includes("audio&&v==='18.5-detail26-r25'"))worker=worker.replace("v!=='18.5-detail26-r18-unified')","v!=='18.5-detail26-r18-unified'"+audioToken+")")
await writeFile(dir+'/sw.js',worker)
