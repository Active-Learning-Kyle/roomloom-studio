import * as T from 'three'

// Texture maps are drawn from reusable, original patterns. No private photographs are embedded.
const textures = new Map()
function noise(x,y) {
  const n = Math.sin(x*127.1+y*311.7)*43758.5453
  return n-Math.floor(n)
}
function softNoise(x,y,scale) {
  const a=Math.floor(x/scale),b=Math.floor(y/scale)
  let u=x/scale-a,v=y/scale-b
  u=u*u*(3-2*u);v=v*v*(3-2*v)
  return (noise(a,b)*(1-u)+noise(a+1,b)*u)*(1-v)+(noise(a,b+1)*(1-u)+noise(a+1,b+1)*u)*v
}
function pattern(kind) {
  if (textures.has(kind)) return textures.get(kind)
  const cv=document.createElement('canvas')
  cv.width=cv.height=192
  const ctx=cv.getContext('2d'), data=ctx.createImageData(192,192)
  for(let y=0;y<192;y++) for(let x=0;x<192;x++){
    const n=noise(x,y), fine=noise(x+4,y+9)
    let v
    if(kind==='cloth') v=219+12*Math.cos(x*Math.PI/2)*Math.cos(y*Math.PI/2)+18*n
    else if(kind==='wood') v=224+9*Math.sin(x*.37+2*softNoise(x,y*.18,12)+.4*Math.sin(y*.02))+10*softNoise(x,y*.12,5)+9*n
    else if(kind==='stone') v=194+26*n+25*softNoise(x,y,11)+15*softNoise(x,y,3)+6*fine
    else v=221+9*Math.sin(y*2.1)+13*noise(1,y)+8*n
    const i=(y*192+x)*4
    data.data.set([v,v,v,255],i)
  }
  ctx.putImageData(data,0,0)
  const tex=new T.CanvasTexture(cv)
  tex.colorSpace=T.SRGBColorSpace
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.anisotropy=4
  textures.set(kind,tex)
  return tex
}
function projectUV(geometry,kind,sx,sy) {
  if (geometry.getAttribute('uv')) return
  const p=geometry.getAttribute('position'),n=geometry.getAttribute('normal')
  const uv=new Float32Array(p.count*2)
  for(let k=0;k<p.count;k++){
    const x=p.getX(k),y=p.getY(k),z=p.getZ(k)
    const nx=Math.abs(n.getX(k)),ny=Math.abs(n.getY(k)),nz=Math.abs(n.getZ(k))
    const u=nx>nz&&nx>ny?z:x
    const v=ny>nx&&ny>nz?z:y
    uv[k*2]=u/sx;uv[k*2+1]=v/sy
  }
  geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
}
function materialTexture(mesh,kind,sx,sy,bump) {
  projectUV(mesh.geometry,kind,sx,sy)
  const map=pattern(kind),m=mesh.material
  m.map=map
  if (!m.transparent) {m.bumpMap=map;m.bumpScale=bump}
  m.needsUpdate=true
}
function posterAtlas() {
  if(textures.has('prints'))return textures.get('prints')
  const cv=document.createElement('canvas');cv.width=cv.height=1024
  const c=cv.getContext('2d')
  const palette=[
    ['#d8caa9','#293d3e','#8e473c'],['#e5d4bd','#344f66','#c18359'],
    ['#e4c9b2','#673b2f','#cf9b47'],['#d2d2b8','#203a30','#83834c'],
    ['#d0d5d3','#36576e','#b77e69'],['#d8c7aa','#4d4c4c','#927251'],
    ['#cfb9a9','#54332d','#bb8271'],['#d0dad5','#214c41','#d4b45b'],
  ]
  const titles=['AFTERNOON','CITY LIGHTS','STILL LIFE','THE GARDEN','BLUE HOUR','ARCHIVE','PAPER MOON','WILD COAST',
    'DISTANT ROADS','WINDOWS','SUMMER','A QUIET PLACE','STUDIO','NIGHT WALK','COLOUR STUDIES','THE OTHER SIDE']
  for(let k=0;k<16;k++){
    const x=(k%4)*256,y=Math.floor(k/4)*256
    const [light,dark,accent]=palette[k%8]
    c.save();c.translate(x,y)
    c.fillStyle=light;c.fillRect(0,0,256,256)
    c.fillStyle=dark;c.fillRect(10,10,236,212)
    const grad=c.createLinearGradient(30,18,170,220)
    grad.addColorStop(0,light);grad.addColorStop(.58,accent);grad.addColorStop(1,dark)
    c.fillStyle=grad;c.fillRect(16,16,224,200)
    if(k%4===0){
      // Layered landscape and late afternoon light.
      c.fillStyle=light;c.beginPath();c.arc(175,64,22,0,Math.PI*2);c.fill()
      for(let layer=0;layer<3;layer++){
        c.fillStyle=[accent,dark,'#283b35'][layer]
        c.beginPath();c.moveTo(16,216);c.lineTo(16,135-layer*12)
        for(let i=0;i<9;i++) c.lineTo(16+i*28,130+layer*18-38*noise(i,k+layer))
        c.lineTo(240,216);c.closePath();c.fill()
      }
    }else if(k%4===1){
      // Architecture, mullions and shadows.
      for(let i=0;i<5;i++){
        const z=20+i*43,h=65+noise(i,k)*90
        c.fillStyle=i%2?accent:dark;c.fillRect(z,216-h,33,h)
        for(let w=0;w<4;w++){
          c.fillStyle=light;c.fillRect(z+6,216-h+9+w*17,7,8);c.fillRect(z+19,216-h+9+w*17,7,8)
        }
      }
    }else if(k%4===2){
      c.fillStyle=dark;c.beginPath();c.ellipse(127,128,43,60,.35,0,Math.PI*2);c.fill()
      c.fillStyle=light;c.beginPath();c.ellipse(141,88,22,30,.35,0,Math.PI*2);c.fill()
      c.strokeStyle=accent;c.lineWidth=9;c.beginPath();c.moveTo(38,196);c.bezierCurveTo(96,110,175,216,223,74);c.stroke()
    }else{
      for(let i=0;i<32;i++){
        const xx=18+noise(i,k)*214,yy=44+noise(k,i)*164
        c.fillStyle=i%3===0?accent:dark;c.beginPath();c.ellipse(xx,yy,5+noise(i,5)*12,17+noise(i,8)*16,noise(i,7)*2,0,Math.PI*2);c.fill()
      }
    }
    c.fillStyle=light;c.fillRect(10,217,236,30)
    c.fillStyle=dark;c.font='bold 15px Georgia';c.textAlign='center';c.fillText(titles[k],128,236,226)
    c.restore()
  }
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  textures.set('prints',tex);return tex
}
function printFinish(mesh) {
  const p=mesh.geometry.getAttribute('position')
  if (!mesh.geometry.getAttribute('uv')){
    const uv=new Float32Array(p.count*2)
    // The surveyed collage is a series of four-vertex paper rectangles, including rotation.
    for(let k=0;k<p.count;k+=4){
      const tile=(k/4)%16, x=(tile%4+.025)/4, y=1-(Math.floor(tile/4)+.975)/4
      for(const [i,u,v] of [[0,0,0],[1,1,0],[2,1,1],[3,0,1]]){
        uv[(k+i)*2]=x+u*.95/4;uv[(k+i)*2+1]=y+v*.95/4
      }
    }
    mesh.geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
  }
  mesh.material.map=posterAtlas();mesh.material.color.set('#ffffff')
  mesh.material.roughness=.88;mesh.material.needsUpdate=true
}
export function sampleFinish(mesh,asset,tint) {
  const c=mesh.material.color, m=mesh.material
  if(asset==='living-sofa'){c.set(tint||'#e8e2d6');m.vertexColors=false;m.map=null}
  if(asset==='bed-posters'||(asset==='bed-board'&&mesh.geometry.getAttribute('position').count===120&&c.r>c.g&&c.r<.65)){
    if(!tint) printFinish(mesh)
    return
  }
  if(/curtain/.test(asset)||['bed-bed','living-sofa','closet-seat','bed-lamp'].includes(asset)){
    materialTexture(mesh,'cloth',.07,.07,.00045);m.roughness=.92
  }else if(['bed-cab','living-console','fixed-7','fixed-8','fixed-13','fixed-14','fixed-15','fixed-16','fixed-17'].includes(asset)&&c.r>c.g*1.2&&c.g>c.b*1.1){
    materialTexture(mesh,'wood',.26,.75,.00055);m.roughness=.58
  }else if(['fixed-0','fixed-1'].includes(asset)&&c.r>c.g*1.5&&c.r<.5){
    materialTexture(mesh,'stone',.24,.24,.00035);m.roughness=.32
  }else if(m.metalness>.45){
    materialTexture(mesh,'metal',.17,.055,.00008);m.roughness=Math.max(.19,Math.min(.43,m.roughness))
  }else if(asset==='kitchen-bin'&&m.transparent){
    m.roughness=.19;m.envMapIntensity=.8
  }
}
function cushion(mesh,w,h,d,x,y,z,color) {
  const mat=new T.MeshStandardMaterial({color,roughness:.94})
  const geometry=new T.SphereGeometry(.5,32,20)
  const p=geometry.attributes.position
  // A rounded, square-edged cushion rather than a rigid cuboid.
  for(let k=0;k<p.count;k++){
    const round=v=>Math.sign(v)*Math.pow(Math.abs(v*2),.52)*.5
    p.setXYZ(k,round(p.getX(k))*w,round(p.getY(k))*h,round(p.getZ(k))*d)
  }
  geometry.computeVertexNormals()
  const o=new T.Mesh(geometry,mat)
  o.position.set(x,y,z);mesh.add(o)
  materialTexture(o,'cloth',.06,.06,.00045)
  return o
}
export function softDetails(group,asset,tint) {
  if(asset==='bed-bed'){
    cushion(group,.43,.105,.29,-.23,.475,-.74,tint||'#f4efe6')
    cushion(group,.43,.10,.29,.23,.473,-.74,tint||'#ece4d8')
    // A softly rippled duvet with a raised folded edge, wholly within the existing bed bounds.
    const mat=new T.MeshStandardMaterial({color:tint||'#e6e3dc',roughness:.97,side:T.DoubleSide})
    const geo=new T.PlaneGeometry(1.065,1.48,36,44)
    geo.rotateX(-Math.PI/2);const p=geo.attributes.position
    for(let k=0;k<p.count;k++){
      const x=p.getX(k),z=p.getZ(k)
      const folds=.012*Math.sin(x*30+z*3)+.013*Math.sin(z*15+x*4)*Math.exp(-((z+.48)**2)*11)
      p.setY(k,.435+folds+.025*Math.exp(-((z+.66)**2)*38))
    }
    geo.computeVertexNormals()
    const quilt=new T.Mesh(geo,mat);quilt.position.z=.20;group.add(quilt)
    materialTexture(quilt,'cloth',.07,.07,.00035)
  }else if(asset==='living-sofa'){
    const a=cushion(group,.24,.18,.10,-.36,.43,.105,tint||'#e8e2d6');a.rotation.z=-.13
    const b=cushion(group,.23,.17,.10,.35,.43,.11,tint||'#e8e2d6');b.rotation.z=.15
  }
}
