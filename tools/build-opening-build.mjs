import { build } from 'esbuild'
import { mkdir,copyFile,readFile } from 'node:fs/promises'
import {buildPreviewShell} from './preview-shell.mjs'
await mkdir('docs/opening-build',{recursive:true})
await copyFile('src/opening-build-preview.html','docs/opening-build/index.html')
await copyFile('src/opening-build-preview.css','docs/opening-build/preview.css')
await copyFile('src/preview-brand-a2.png','docs/opening-build/brand-a2.png')
await build({entryPoints:['src/opening-tips.js'],bundle:true,minify:true,format:'iife',outfile:'docs/opening-build/tips.js',target:'es2020'})
const shell=buildPreviewShell()
await build({entryPoints:['src/opening-boot.js'],bundle:true,minify:true,format:'iife',outfile:'docs/opening-build/boot.js',target:'es2020',plugins:[{name:'preview-shell-data',setup(b){
 b.onResolve({filter:/^virtual:opening-shell$/},()=>({path:'shell',namespace:'opening-shell'}))
 b.onLoad({filter:/.*/,namespace:'opening-shell'},()=>({contents:'export default '+JSON.stringify(shell),loader:'js'}))
}}]})

const adapter=`
  async function prepareAssemblyEntry() {
    await prepareInterior()
    if(!cutShell||!cutWalls||!fullShell)throw Error('完整的小窩模型未能載入')
  }
  async function playAssemblyPreview(variant, options={}) {
    const interiorReady=prepareInterior()
    if(options.signal?.aborted)return
    if(!cutShell||!cutWalls)throw Error('The original home geometry could not be loaded')
    const originalLayers={...layers}
    cancel();control.enabled=false;faces.setEnabled(false);active.clear()
    mode='orbit';cam=eye;focus='';renderer.clippingPlanes=[]
    Object.assign(layers,{walls:true,ceiling:false,lights:false})
    shellVisible();custom();for(const i of doc.items)refreshItem(i)
    eye.up.set(0,1,0);size()
    const destination=doc.rooms.find(r=>r.id==='living')||doc.rooms[0]
    const enterInside=()=>{
      mode='inside';shellVisible();custom()
      for(const i of doc.items)refreshItem(i)
    }
    try {
      await runAssemblyPreview({T,doc,scene,renderer,host,eye,cutShell,cutWalls,getFullShell:()=>fullShell,interiorReady,nodes,ground,paint,enterInside,
        setPose(pose){
          eye.aspect=Math.max(.25,host.clientWidth/Math.max(1,host.clientHeight))
          eye.fov=pose.fov;eye.updateProjectionMatrix();eye.position.set(...pose.position);lookAt(...pose.target)
        }},variant,options)
    } finally {
      Object.assign(layers,originalLayers)
      mode='inside';cam=eye;focus=destination.id
      controls();shellVisible();custom();fit(destination.id);highlight(selection)
    }
  }
`
await build({entryPoints:['src/opening-build-preview.js'],bundle:true,minify:true,format:'iife',outfile:'docs/opening-build/preview.js',target:'es2020',legalComments:'inline',plugins:[{name:'preview-assembly-adapter',setup(b){
 b.onLoad({filter:/[/\\]view\.js$/},async args=>{
  let s=await readFile(args.path,'utf8')
  const insert='  const sliding=new Map()',ret='    prepareInterior,playIntro,'
  if(!s.includes(insert)||!s.includes(ret))throw Error('View adapter anchor changed')
  s="import { runAssemblyPreview } from './assembly-preview.js'\n"+s.replace(insert,adapter+'\n'+insert).replace(ret,ret+'prepareAssemblyEntry,playAssemblyPreview,')
  return {contents:s,loader:'js'}
 })
}}]})
