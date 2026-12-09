// A stylized, continuous beveled hand for the fictional observation mode.
// It is an original game prop, not an illustration of real animal handling.
import * as T from 'three'
const V=(x,y,z)=>new T.Vector3(x,y,z)
export function virtualPalm(){
 const g=new T.Group();g.name='virtual-palm-observation-hand'
 // One closed contour, with rounded individual fingertips and thumb.
 const outline=new T.Shape()
 outline.moveTo(-.025,-.096);outline.bezierCurveTo(-.037,-.076,-.039,-.054,-.045,-.040)
 outline.bezierCurveTo(-.057,-.031,-.064,-.012,-.064,.000)
 outline.bezierCurveTo(-.064,.014,-.052,.016,-.046,.005)
 outline.lineTo(-.038,-.009);outline.bezierCurveTo(-.042,.016,-.041,.043,-.040,.055)
 outline.bezierCurveTo(-.038,.069,-.026,.068,-.026,.054)
 outline.lineTo(-.025,.015);outline.lineTo(-.023,.068)
 outline.bezierCurveTo(-.023,.080,-.009,.082,-.008,.067)
 outline.lineTo(-.007,.019);outline.lineTo(-.004,.075)
 outline.bezierCurveTo(-.003,.088,.011,.086,.012,.073)
 outline.lineTo(.012,.019);outline.lineTo(.016,.061)
 outline.bezierCurveTo(.017,.074,.030,.073,.031,.059)
 outline.lineTo(.030,.022);outline.bezierCurveTo(.041,.004,.042,-.020,.036,-.042)
 outline.bezierCurveTo(.031,-.062,.032,-.081,.027,-.096);outline.closePath()
 // Shape is in X / forward plane (y→-z). Top surface is y=0, and
 // the shallow solid underside remains above the deck during pickup.
 const skin=new T.MeshStandardMaterial({color:'#e5b99d',roughness:.83})
 const hand=new T.Mesh(new T.ExtrudeGeometry(outline,{depth:.005,bevelEnabled:true,bevelThickness:.004,bevelSize:.003,bevelSegments:4,curveSegments:14}),skin)
 hand.rotation.x=-Math.PI/2;hand.position.y=-.009;hand.name='continuous-sculpted-palm';g.add(hand)
 const crease=new T.LineBasicMaterial({color:'#bd8c71',transparent:true,opacity:.53})
 for(const pts of [[[-.030,-.018],[-.019,-.012],[.006,-.015],[.026,-.020]],[[-.029,-.031],[-.018,-.037],[-.006,-.047]],[[-.025,.006],[-.006,.001],[.023,.003]]]){
  const curve=new T.CatmullRomCurve3(pts.map(([x,z])=>V(x,.0005,z)));g.add(new T.Line(new T.BufferGeometry().setFromPoints(curve.getPoints(18)),crease))
 }
 // Veil the cut edge with the sleeve, keeping the palm centre unobstructed.
 const cuff=new T.Shape();cuff.moveTo(-.030,-.024);cuff.quadraticCurveTo(-.035,-.023,-.034,-.016);cuff.lineTo(-.033,.014);cuff.quadraticCurveTo(-.031,.024,-.024,.024);cuff.lineTo(.024,.024);cuff.quadraticCurveTo(.033,.024,.033,.015);cuff.lineTo(.033,-.016);cuff.quadraticCurveTo(.032,-.024,.024,-.024);cuff.closePath()
 const sleeve=new T.Mesh(new T.ExtrudeGeometry(cuff,{depth:.010,bevelEnabled:true,bevelSize:.004,bevelThickness:.003,bevelSegments:3,curveSegments:8}),new T.MeshStandardMaterial({color:'#d2bd9f',roughness:.92}));sleeve.rotation.x=-Math.PI/2;sleeve.position.set(.001,-.014,.105);sleeve.name='rounded cream-sleeve';g.add(sleeve)
 g.scale.setScalar(.82);g.traverse(o=>{o.raycast=()=>{}});return g
}
export const smoothStep=t=>{const p=Math.max(0,Math.min(1,t));return p*p*(3-2*p)}
export function holdGeometry(pad){
 return {pad:{...pad},board:{x:pad.x,y:pad.y+.019,z:pad.z+.041},outer:{x:pad.x,y:pad.y+.059,z:.274}}
}
export function blendPoint(a,b,t){const p=smoothStep(t);return {x:a.x+(b.x-a.x)*p,y:a.y+(b.y-a.y)*p,z:a.z+(b.z-a.z)*p}}
