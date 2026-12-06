import { build } from 'esbuild'
import { mkdir,copyFile,readFile } from 'node:fs/promises'
import {buildPreviewShell} from './preview-shell.mjs'
await mkdir('docs/opening-build',{recursive:true})
await copyFile('src/opening-build-preview.html','docs/opening-build/index.html')
await copyFile('src/opening-build-preview.css','docs/opening-build/preview.css')
await copyFile('src/preview-brand-a2.png','docs/opening-build/brand-a2.png')
await build({entryPoints:['src/opening-tips.js'],bundle:true,minify:true,format:'iife',outfile:'docs/opening-build/tips.js',target:'es2020'})
const shell=buildPreviewShell('docs',{includeFurniture:true})
await build({entryPoints:['src/opening-boot.js'],bundle:true,minify:true,format:'iife',outfile:'docs/opening-build/boot.js',target:'es2020',plugins:[{name:'preview-shell-data',setup(b){
 b.onResolve({filter:/^virtual:opening-shell$/},()=>({path:'shell',namespace:'opening-shell'}))
 b.onLoad({filter:/.*/,namespace:'opening-shell'},()=>({contents:'export default '+JSON.stringify(shell),loader:'js'}))
}}]})

const adapter=`
  async function prepareAssemblyEntry() {
    await prepareInterior()
    if(!cutShell||!cutWalls||!fullShell)throw Error('完整的小窩模型未能載入')
  }
  async function startAssemblyCover({initialPose,initialRoom,getRoom,reduced=false}={}) {
    // Reuse the single high-quality renderer and the exact scene used by
    // the opening film. The gallery draws in its own responsive viewport.
    cancel();control.enabled=false;faces.setEnabled(false);active.clear()
    mode='orbit';cam=eye;focus='';renderer.clippingPlanes=[]
    Object.assign(layers,{walls:true,ceiling:false,lights:false})
    shellVisible();custom();for(const i of doc.items)refreshItem(i)
    eye.up.set(0,1,0)
    const savedGround=ground.material.color.clone(),savedBackground=scene.background,ratio=renderer.getPixelRatio()
    scene.background=new T.Color('#eee9e2')
    ground.material.color.set('#eee5d5');renderer.setPixelRatio(Math.min(ratio,1.15))
    const motion=createCoverMotion(doc.rooms,{pose:initialPose,room:initialRoom,reduced,isolated:true})
    let raf=0,stopped=false,lastFrame=-Infinity,lastW=0,lastH=0
    const actualSize=new T.Vector2();let currentRoom=null
    const roomPlanes=[new T.Plane(new T.Vector3(1,0,0)),new T.Plane(new T.Vector3(0,0,1)),new T.Plane(new T.Vector3(-1,0,0)),new T.Plane(new T.Vector3(0,0,-1))]
    function draw(now){
      if(stopped)return
      if(now-lastFrame>=32||lastW!==cv.clientWidth||lastH!==cv.clientHeight){
        lastFrame=now
        const w=Math.max(1,cv.clientWidth),h=Math.max(1,cv.clientHeight)
        lastW=w;lastH=h;renderer.getSize(actualSize)
        // A queued host resize may otherwise restore the full-stage buffer
        // behind the smaller gallery, distorting the model.
        if(renderSize||actualSize.x!==w||actualSize.y!==h)renderSize=[w,h]
        const room=getRoom?.()||'living'
        if(room!==currentRoom){
          if(currentRoom&&!reduced&&document.body.dataset.coverNative==='true'){
            renderer.render(scene,cam);dissolveCoverFrame(cv)
          }
          const [x,z,X,Z]=coverRoomBounds(doc.rooms,room)
          roomPlanes[0].constant=-x;roomPlanes[1].constant=-z;roomPlanes[2].constant=X;roomPlanes[3].constant=Z
          renderer.clippingPlanes=roomPlanes;currentRoom=room
        }
        const pose=motion.update(room,now,Math.max(.25,w/h))
        eye.aspect=w/h;eye.fov=pose.fov;eye.updateProjectionMatrix()
        eye.position.set(...pose.position);lookAt(...pose.target);paint()
      }
      raf=requestAnimationFrame(draw)
    }
    draw(performance.now())
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    return {pose:()=>motion.state().pose,stop(){
      if(stopped)return;stopped=true;cancelAnimationFrame(raf);renderer.clippingPlanes=[];ground.material.color.copy(savedGround);scene.background=savedBackground;clearCoverDissolve()
      renderer.setPixelRatio(ratio);size()
    }}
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
  s="import { runAssemblyPreview,createCoverMotion,coverRoomBounds } from './assembly-preview.js'\nimport { dissolveCoverFrame,clearCoverDissolve } from './cover-dissolve.js'\n"+s.replace(insert,adapter+'\n'+insert).replace(ret,ret+'prepareAssemblyEntry,startAssemblyCover,playAssemblyPreview,')
  return {contents:s,loader:'js'}
 })
}}]})
