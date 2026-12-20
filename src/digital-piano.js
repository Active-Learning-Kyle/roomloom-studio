import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Local origin and envelope match the surveyed GLB. The player sits at -X,
// bass to treble runs along +Z. Batch once per finish, not per key/instance.
export function digitalPiano(){
  const root=new T.Group()
  root.name='living-piano'
  function finish(name,color,roughness,metalness,build){
    const parts=[]
    build((x,y,z,w,h,d,r=.003)=>{
      const box=new RoundedBoxGeometry(w,h,d,1,r)
      parts.push(box.translate(x,y,z))
    })
    const geometry=mergeGeometries(parts)
    for(const p of parts)p.dispose()
    const part=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness,metalness}))
    part.name=name
    part.userData.pianoFinish=name==='case'
    root.add(part)
  }
  finish('case','#242329',.49,.06,box=>{
    box(0,.628,0,.392,.132,1.36,.007)
    box(.082,.707,0,.228,.026,1.36)
    box(.145,.372,0,.034,.38,1.306)
    box(.097,.069,0,.126,.106,1.306)
    for(const s of [-1,1]){
      box(0,.301,s*.654,.36,.522,.04)
      box(-.005,.020,s*.654,.38,.04,.052)
      box(-.114,.708,s*.659,.164,.028,.042)
    }
    // Raised back deck supports the music rest and its front lip.
    box(.125,.810,0,.020,.18,.442,.006)
    box(.081,.726,0,.090,.012,.465)
    box(.040,.738,0,.009,.012,.465)
  })
  const pitch=1.276/52
  finish('ivory','#fffaf1',.29,.025,box=>{
    for(let i=0;i<52;i++)box(-.109,.7065,(i-25.5)*pitch,.158,.025,pitch-.0012,.0013)
  })
  finish('ebony','#13141a',.32,.04,box=>{
    // A0, B0, C1 ... C8. Omit gaps B-C and E-F.
    for(let i=0;i<51;i++)if(![1,4].includes(i%7))
      box(-.071,.729,(i-25)*pitch,.084,.020,.012,.0017)
    box(.012,.7215,-.49,.038,.003,.219,.001)
    for(let i=0;i<6;i++)box(.012,.725,-.575+i*.017,.017,.004,.010,.001)
  })
  finish('hardware','#bba47a',.28,.68,box=>{
    for(const z of [-.043,0,.043])box(-.010,.064,z,.096,.016,.021,.005)
    box(-.1956,.645,0,.0008,.007,.077,.00035)
    box(.012,.725,-.419,.024,.004,.038,.001)
  })
  return root
}

