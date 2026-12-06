import { build } from 'esbuild'
import { mkdir,copyFile,readFile } from 'node:fs/promises'
await mkdir('docs/opening-build',{recursive:true})
await copyFile('src/opening-build-preview.html','docs/opening-build/index.html')
await copyFile('src/opening-build-preview.css','docs/opening-build/preview.css')
const adapter=`
  function previewPlanImage(frame) {
    // Draw real cutaway furniture to a temporary orthographic view. The draft
    // uses this exact world-to-pixel frame; no reference photo is exported.
    const camera=new T.OrthographicCamera(-frame.worldWidth/2,frame.worldWidth/2,frame.worldHeight/2,-frame.worldHeight/2,.02,80)
    camera.position.set(frame.centerX,12,frame.centerZ);camera.up.set(1,0,0);camera.lookAt(frame.centerX,0,frame.centerZ)
    camera.updateMatrixWorld(true);camera.updateProjectionMatrix()
    const ratio=renderer.getPixelRatio(),originalSize=renderer.getSize(new T.Vector2()),originalGround=ground.material.color.clone()
    try{
      renderer.setPixelRatio(1);renderer.setSize(frame.width,frame.height,false)
      ground.material.color.set('#f7efe2');renderer.shadowMap.needsUpdate=true
      renderer.render(scene,camera)
      return renderer.domElement.toDataURL('image/png')
    }finally{
      ground.material.color.copy(originalGround)
      renderer.setPixelRatio(ratio);renderer.setSize(originalSize.x,originalSize.y,false)
      renderer.shadowMap.needsUpdate=true;paint()
    }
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
  s="import { runAssemblyPreview } from './assembly-preview.js'\n"+s.replace(insert,adapter+'\n'+insert).replace(ret,ret+'playAssemblyPreview,previewPlanImage,')
  return {contents:s,loader:'js'}
 })
}}]})
