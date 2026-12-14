// Original molded premium acrylic shell. Model coordinates are metres;
// the enclosure footprint, bedding height and door pivot match the existing
// Cozy Room cage, so no home or habitat save needs to be repositioned.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const V=(x,y,z)=>new T.Vector3(x,y,z)
export const ACRYLIC=Object.freeze({width:.552,depth:.338,beddingY:.035,pivotY:.036,pivotZ:.165,doorWidth:.194,doorHeight:.167,wallTop:.319})
const acrylicFace=new T.MeshPhysicalMaterial({color:'#e9f0ec',metalness:0,roughness:.17,clearcoat:1,clearcoatRoughness:.09,transparent:true,opacity:.075,depthWrite:false,side:T.DoubleSide})
const polishedEdge=new T.MeshPhysicalMaterial({color:'#90aaa4',metalness:0,roughness:.24,clearcoat:.8,transparent:true,opacity:.72,depthWrite:false,side:T.DoubleSide})
const bevelHighlight=new T.MeshStandardMaterial({color:'#e9f5ef',roughness:.24,transparent:true,opacity:.7,depthWrite:false})
const ivory=new T.MeshStandardMaterial({color:'#d9cbbb',roughness:.46})
const ivoryLip=new T.MeshStandardMaterial({color:'#f1e9da',roughness:.47})
const warmStand=new T.MeshStandardMaterial({color:'#a08c75',roughness:.55})
const standInset=new T.MeshStandardMaterial({color:'#bdab93',roughness:.63})
const softFeet=new T.MeshStandardMaterial({color:'#5c574f',roughness:.92})
const champagne=new T.MeshStandardMaterial({color:'#b9ac95',metalness:.46,roughness:.29})
const smokedSeam=new T.MeshStandardMaterial({color:'#718d87',roughness:.39,transparent:true,opacity:.90,depthWrite:false})
const G=(p,name)=>{let g=new T.Group();g.name=name;p?.add(g);return g}
function mesh(g,geo,m,x=0,y=0,z=0,name=''){
 // The house editor clones and tints one Material per mesh. Preserve the
 // bevel/face materials as real independent submeshes, not Material[].
 // This keeps the approved appearance while allowing the normal template
 // cloning, raycasting, visibility and disposal paths to work unchanged.
 if(Array.isArray(m)){
  const o=G(g,name);o.position.set(x,y,z)
  const flat=geo.index?geo.toNonIndexed():geo
  for(const part of flat.groups){
   const sub=new T.BufferGeometry()
   for(const [key,attr] of Object.entries(flat.attributes))sub.setAttribute(key,new T.BufferAttribute(attr.array.slice(part.start*attr.itemSize,(part.start+part.count)*attr.itemSize),attr.itemSize,attr.normalized))
   const child=new T.Mesh(sub,m[part.materialIndex]);child.name=name+(part.materialIndex===0?' face':' bevel');o.add(child)
  }
  if(flat!==geo)flat.dispose();geo.dispose();return o
 }
 const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.name=name;g.add(o);return o
}
function rounded(g,m,x,y,z,w,h,d,r,name){return mesh(g,new RoundedBoxGeometry(w,h,d,4,r),m,x,y,z,name)}
function shapeRect(w,h,rad){const s=new T.Shape(),x=-w/2,y=-h/2,r=Math.min(rad,w/2,h/2);s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);s.closePath();return s}
function roundedOutline(w,h,r,z=0){const s=shapeRect(w,h,r);return s.getPoints(9).map(p=>V(p.x,p.y,z))}
function outline(g,w,h,r,z,name='polished acrylic edge',mat=polishedEdge,thickness=.0011){
 const pts=roundedOutline(w,h,r,z),c=new T.CurvePath();for(let i=1;i<pts.length;i++)c.add(new T.LineCurve3(pts[i-1],pts[i]));if(pts[0].distanceTo(pts.at(-1))>1e-8)c.add(new T.LineCurve3(pts.at(-1),pts[0]));const a=mesh(g,new T.TubeGeometry(c,120,thickness,5,true),mat,0,0,0,name);a.renderOrder=4;return a
}
function acrylicPanel(g,w,h,t,r,x,y,z,angle,name,edge=false){
 const p=G(g,name);p.position.set(x,y,z);p.rotation.y=angle
 const s=shapeRect(w,h,r);const a=mesh(p,new T.ExtrudeGeometry(s,{depth:t-.0012,steps:1,bevelEnabled:true,bevelSize:.0006,bevelThickness:.0006,bevelSegments:2,curveSegments:12}),[acrylicFace,polishedEdge],0,0,-(t-.0012)/2,name+' clear solid sheet');a.renderOrder=2
 if(edge)outline(p,w+.0006,h+.0006,r,t/2,'visible acrylic polished perimeter')
 return p
}
function tubeLine(g,pts,r,m,name){const c=new T.CatmullRomCurve3(pts);const o=mesh(g,new T.TubeGeometry(c,24,r,6,false),m,0,0,0,name);o.renderOrder=4;return o}
const cornerRadius=style=>[.015,.021,.028][style]||.015
function trayRim(g,style=0){const r=cornerRadius(style);const outer=shapeRect(.548,.334,r+.001),inner=shapeRect(.540,.326,r-.002);outer.holes.push(new T.Path(inner.getPoints(16).reverse()));const a=mesh(g,new T.ExtrudeGeometry(outer,{depth:.003,steps:1,bevelEnabled:true,bevelThickness:.0006,bevelSize:.0006,bevelSegments:2,curveSegments:12}),polishedEdge,0,.316,0,'continuous transparent rounded upper lip');a.rotation.x=-Math.PI/2;a.renderOrder=4
 // A second very fine clear highlight traces the rounded outer shape and
 // catches studio light, without introducing opaque bars or corner posts.
 const path=roundedOutline(.548,.334,r+.001).map(p=>V(p.x,.319,p.y));const c=new T.CurvePath();for(let i=1;i<path.length;i++)c.add(new T.LineCurve3(path[i-1],path[i]));mesh(g,new T.TubeGeometry(c,140,.00065,5,true),bevelHighlight,0,0,0,'upper rim polished highlight').renderOrder=5
}
function curvedCorner(g,sx,sz,style=0){const r=cornerRadius(style),cx=sx*(.273-r),cz=sz*(.166-r),ri=r-.0025;
 // Quarter annulus in X/Z plane, actual solid bent acrylic corner.
 const q=new T.Shape(),start=sx>0?(sz>0?0:Math.PI*1.5):(sz>0?Math.PI*.5:Math.PI),end=start+Math.PI*.5;
 q.moveTo(r*Math.cos(start),r*Math.sin(start));q.absarc(0,0,r,start,end,false);q.lineTo(ri*Math.cos(end),ri*Math.sin(end));q.absarc(0,0,ri,end,start,true);q.closePath()
 // XZ shape geometry is extruded along +Z then turned so Y rises.
 const geo=new T.ExtrudeGeometry(q,{depth:.282,steps:1,bevelEnabled:false,curveSegments:16}),o=mesh(g,geo,acrylicFace,cx,.034,cz,'seamless rounded acrylic corner');o.rotation.x=-Math.PI/2
 // Rotation reflects shape-Z: use the corresponding quarter on the other
 // side of the local plane so the x/z bounds remain the same.
 o.rotation.set(Math.PI/2,0,0);o.position.y=.316
 // Fine highlights on the radius, not an opaque frame; the bent panel has
 // enough thickness to reveal its silhouette against a bright background.
 const pts=[];for(let i=0;i<=15;i++){const a=start+(end-start)*i/15;pts.push(V(cx+r*Math.cos(a),.316,cz+r*Math.sin(a)))}tubeLine(g,pts,.00065,bevelHighlight,'polished curved top corner')
 return o
}
function stand(g,x,style=0){const s=G(g,x<0?'left sculpted pedestal stand':'right sculpted pedestal stand');s.position.x=x
 // Crosswise sculpted inverted U: a curved continuous bridge connects two
 // load-bearing feet. Real closed profile with an open recess underneath.
 const p=new T.Shape();p.moveTo(-.144,.003);p.quadraticCurveTo(-.150,.009,-.145,.017);p.quadraticCurveTo(-.139,.027,-.122,.027);p.lineTo(.122,.027);p.quadraticCurveTo(.139,.027,.145,.017);p.quadraticCurveTo(.150,.009,.144,.003);p.lineTo(.111,.003);p.quadraticCurveTo(.104,.005,.104,.013);p.quadraticCurveTo(.097,.018,.085,.018);p.lineTo(-.085,.018);p.quadraticCurveTo(-.097,.018,-.104,.013);p.quadraticCurveTo(-.104,.005,-.111,.003);p.closePath()
 const width=style===1?.065:style===2?.062:.054,body=mesh(s,new T.ExtrudeGeometry(p,{depth:width-.004,steps:1,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelSegments:3,curveSegments:12}),[warmStand,standInset],(width-.004)/2,0,0,'rounded bridge stand');body.rotation.y=-Math.PI/2
 // Rounded anti-slip contact pads at both ends, actually resting at y=0.
 for(const z of [-.128,.128])rounded(s,softFeet,0,.0016,z,width-.007,.0032,.025,.0016,'silicone rounded contact foot')
}
export function premiumAcrylicEnclosure(style=0){
 const g=G(null,'Carnival Village enclosure')
 // Fits the original CAGE_SIZE and shelf. The tray top is unchanged;
 // feet replace the previous undersurface rather than adding shelf height.
 rounded(g,ivory,0,.025,0,.551,.006,.337,.0028,'seamless ivory rounded base')
 // Real hollow raised peripheral lip. No solid coplanar slab under the
 // bedding surface: oak and sage are visible only at the tray perimeter.
 const outerLip=shapeRect(.543,.329,.014),innerLip=shapeRect(.5275,.3115,.010);outerLip.holes.push(new T.Path(innerLip.getPoints(12).reverse()));const lip=mesh(g,new T.ExtrudeGeometry(outerLip,{depth:.006,steps:1,bevelEnabled:true,bevelSize:.0006,bevelThickness:.0006,bevelSegments:2,curveSegments:12}),ivoryLip,0,.0285,0,'soft rolled tray lip');lip.rotation.x=-Math.PI/2
 stand(g,-.178,style);stand(g,.178,style)
 const h=.282,y=.175,r=cornerRadius(style),sideWidth=2*(.166-r),faceWidth=2*(.273-r)
 acrylicPanel(g,sideWidth,h,.0028,.003,-.272,y,0,-Math.PI/2,'left clear acrylic side',false)
 acrylicPanel(g,sideWidth,h,.0028,.003,.272,y,0,Math.PI/2,'right clear acrylic side',false)
 acrylicPanel(g,faceWidth,h,.0028,.004,0,y,-.165,Math.PI,'rear clear acrylic panel',false)
 for(const x of [-1,1])for(const z of [-1,1])curvedCorner(g,x,z,style)
 // Fallback solid sheet is used until the actual hinged front assembly is
 // mounted. Existing callers may inspect this mesh by its original name.
 const front=mesh(g,new RoundedBoxGeometry(faceWidth,h,.0028,3,.0013),acrylicFace,0,y,.165,'transparent front');front.renderOrder=2
 trayRim(g,style)
 // Narrow seams only, like polished exposed acrylic edges, not pillars.
 for(const sx of [-1,1]){const x=sx*.272;for(const z of [-.165+r,.165-r])tubeLine(g,[V(x,.036,z),V(x,.175,z),V(x,.316,z)],.00065,polishedEdge,'fine clear side seam')}
 // The masks have the same actual interior width and floor height. Only
 // structural outer trim, sculpted pedestal width and material change.
 if(style===1){
  const oak=new T.MeshStandardMaterial({color:'#caa276',roughness:.63,map:oakGrain()})
  for(const name of ['seamless ivory rounded base','soft rolled tray lip'])g.getObjectByName(name).material=oak
  for(const side of ['left','right'])g.getObjectByName(side+' sculpted pedestal stand').traverse(o=>{if(o.isMesh&&o.name.includes('bridge stand'))o.material=oak})
  const inlay=new T.MeshStandardMaterial({color:'#e8cba1',roughness:.5})
  for(const z of [-.167,.167])rounded(g,inlay,0,.024,z,.516,.0018,.0018,.0008,'oak tray fine inlay')
 }else if(style===2){
  const sage=new T.MeshStandardMaterial({color:'#9eac88',roughness:.46}),lip=new T.MeshStandardMaterial({color:'#c3cbb2',roughness:.39})
  g.getObjectByName('seamless ivory rounded base').material=sage;g.getObjectByName('soft rolled tray lip').material=lip
  for(const side of ['left','right'])g.getObjectByName(side+' sculpted pedestal stand').traverse(o=>{if(o.isMesh&&o.name.includes('bridge stand'))o.material=sage})
  // A rounded decorative upper crown traces the glass edges, not bars.
  const path=roundedOutline(.549,.335,cornerRadius(style)+.002).map(p=>V(p.x,.316,p.y));const curve=new T.CurvePath();for(let i=1;i<path.length;i++)curve.add(new T.LineCurve3(path[i-1],path[i]))
  mesh(g,new T.TubeGeometry(curve,150,.0020,8,true),sage,0,0,0,'sage curved upper crown')
 }
 g.userData.acrylicStyle=style
 return g
}
let grainTexture
function oakGrain(){if(grainTexture)return grainTexture;const n=128,bytes=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=(x+y*n)*4,v=Math.round(227+12*Math.sin(y*.73+.38*Math.sin(x*.095))+8*Math.sin(y*.19+x*.014));bytes[k]=v;bytes[k+1]=Math.max(0,v-8);bytes[k+2]=Math.max(0,v-20);bytes[k+3]=255}grainTexture=new T.DataTexture(bytes,n,n,T.RGBAFormat);grainTexture.colorSpace=T.SRGBColorSpace;grainTexture.needsUpdate=true;return grainTexture}
const shellVariants=new WeakMap()
export function ensureAcrylicStyle(root,style=0){
 const old=root.getObjectByName('Carnival Village enclosure');if(old?.userData.acrylicStyle===style)return false
 const priorDoor=root.getObjectByName('habitat-drop-door'),angle=priorDoor?.rotation.x||0;const frame=root.getObjectByName('habitat-front-frame')
 let variants=shellVariants.get(root);if(!variants){variants=new Map();shellVariants.set(root,variants)}
 if(old&&frame)variants.set(old.userData.acrylicStyle||0,{shell:old,frame})
 for(const o of [old,frame])if(o)o.removeFromParent()
 const cached=variants.get(style);if(cached)root.add(cached.shell,cached.frame);else root.add(premiumAcrylicEnclosure(style))
 const door=makeAcrylicDropDoor(root);door.rotation.x=angle
 root.userData.catalogGraphChanged=true;return true
}
export function makeAcrylicDropDoor(root){
 let door=root.getObjectByName('habitat-drop-door');if(door)return door
 const original=root.getObjectByName('transparent front');if(original)original.visible=false
 const g=G(root,'habitat-front-frame'),z=ACRYLIC.pivotZ,w=ACRYLIC.doorWidth,h=ACRYLIC.doorHeight,y=ACRYLIC.pivotY
 // One clear continuous acrylic front surround. A real notch in the
 // lower edge leaves the rounded drop door opening, not two vertical joins
 // running all the way to the lid.
 const outer=.273-cornerRadius(root.getObjectByName('Carnival Village enclosure')?.userData.acrylicStyle||0),low=.034,top=.316,cut=w/2+.0015,cutTop=y+h+.0015,r=.008
 const surround=new T.Shape();surround.moveTo(-outer+.003,low);surround.lineTo(-cut,low);
 surround.lineTo(-cut,cutTop-r);surround.quadraticCurveTo(-cut,cutTop,-cut+r,cutTop);surround.lineTo(cut-r,cutTop);surround.quadraticCurveTo(cut,cutTop,cut,cutTop-r);surround.lineTo(cut,low);surround.lineTo(outer-.003,low);surround.quadraticCurveTo(outer,low,outer,low+.003);surround.lineTo(outer,top-.003);surround.quadraticCurveTo(outer,top,outer-.003,top);surround.lineTo(-outer+.003,top);surround.quadraticCurveTo(-outer,top,-outer,top-.003);surround.lineTo(-outer,low+.003);surround.quadraticCurveTo(-outer,low,-outer+.003,low);surround.closePath()
 const front=mesh(g,new T.ExtrudeGeometry(surround,{depth:.0016,steps:1,bevelEnabled:true,bevelSize:.0006,bevelThickness:.0006,bevelSegments:2,curveSegments:16}),[acrylicFace,polishedEdge],0,0,z-.0008,'one-piece clear acrylic front with actual door opening');front.renderOrder=2
 door=G(g,'habitat-drop-door');door.position.set(0,y,z)
 const p=acrylicPanel(door,w-.002,h-.004,.0034,.0080,0,h/2+.001,0,0,'single full-view acrylic drop door',false)
 // Visible bevel seam on all four sides, no horizontal rods. The seam
 // rotates as part of the actual slab, keeping the opening unambiguous.
 outline(p,w-.003,h-.0056,.0080,.0019,'drop door seam',smokedSeam,.00105)
 outline(p,w-.005,h-.005,.0069,.0020,'inner polished bevel highlight',bevelHighlight,.00048)
 // A small low-profile rounded latch, in the same coordinate system that
 // the existing fingertip animation follows (top minus 10 mm).
 rounded(door,champagne,0,h-.010,.0035,.029,.0055,.007,.0026,'front latch')
 rounded(door,ivoryLip,0,h-.010,.0059,.021,.0030,.0016,.0008,'latch polished insert')
 // Matched two lower pivot hinges. Bearings on the shell, leaf on the door.
 for(const x of [-.070,.070]){
  const b=mesh(g,new T.CylinderGeometry(.0036,.0036,.019,28),champagne,x,y,z,'bottom pivot bearing');b.rotation.z=Math.PI/2
  rounded(door,champagne,x,.006,.002,.017,.008,.005,.002,'moving door hinge leaf')
  rounded(g,champagne,x,y-.005,z-.001,.020,.008,.008,.0025,'stationary rounded hinge bracket')
 }
 return door
}
