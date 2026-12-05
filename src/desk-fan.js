import * as T from 'three'
// Stock dimensions 13.58 x 12.6 x 19.091 cm; fan faces the room (+Z).
export function deskFanModel(){
  const g=new T.Group();g.name='bed-fan'
  const ivory=new T.MeshStandardMaterial({color:'#dedcd0',roughness:.57})
  const trim=new T.MeshStandardMaterial({color:'#b6b9b2',roughness:.48,metalness:.22})
  const blade=new T.MeshStandardMaterial({color:'#e8e8df',roughness:.48,side:T.DoubleSide})
  const dark=new T.MeshStandardMaterial({color:'#59635e',roughness:.57})
  const mesh=(geometry,mat,x,y,z)=>{const o=new T.Mesh(geometry,mat);o.position.set(x,y,z);g.add(o);return o}
  const tube=(r,h,x,y,z,mat=ivory)=>mesh(new T.CylinderGeometry(r,r,h,32),mat,x,y,z)
  function wire(a,b,r=.00085,mat=trim){
    const va=new T.Vector3(...a),vb=new T.Vector3(...b),d=vb.clone().sub(va),m=va.clone().add(vb).multiplyScalar(.5)
    const o=mesh(new T.CylinderGeometry(r,r,d.length(),8),mat,...m.toArray())
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
  }
  const base=tube(.059,.013,0,.0065,0);base.scale.z=1.02
  const neck=tube(.010,.066,0,.045,-.010)
  const centerY=.124,front=.027,back=-.026,R=.065
  const motor=tube(.023,.036,0,centerY,-.035,ivory);motor.rotation.x=Math.PI/2
  const hub=tube(.015,.014,0,centerY,.007,ivory);hub.rotation.x=Math.PI/2
  for(let k=0;k<5;k++){
    const shape=new T.Shape();shape.moveTo(.010,-.008);shape.bezierCurveTo(.023,-.018,.052,-.015,.054,.002);shape.bezierCurveTo(.056,.031,.034,.048,.018,.028);shape.quadraticCurveTo(.012,.014,.010,-.008)
    const o=mesh(new T.ExtrudeGeometry(shape,{depth:.002,bevelEnabled:false,curveSegments:10}),blade,0,centerY,-.006)
    o.rotation.z=k*Math.PI*2/5
  }
  for(const z of [back,front]){
    for(const r of [R,.048,.029]){
      mesh(new T.TorusGeometry(r,r===R?.0021:.00085,8,48),trim,0,centerY,z)
    }
    for(let k=0;k<24;k++){
      const a=k*Math.PI/12
      wire([Math.cos(a)*.014,centerY+Math.sin(a)*.014,z],[Math.cos(a)*R,centerY+Math.sin(a)*R,z])
    }
    const cap=tube(.013,.006,0,centerY,z+(z>0?.003:-.003),ivory);cap.rotation.x=Math.PI/2
  }
  for(let k=0;k<12;k++){const a=k*Math.PI/6;wire([Math.cos(a)*R,centerY+Math.sin(a)*R,back],[Math.cos(a)*R,centerY+Math.sin(a)*R,front],.0012)}
  for(const x of [-.013,0,.013]){const o=tube(.004,.002,x,.014,.034,dark)}
  return g
}
