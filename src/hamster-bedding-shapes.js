// Actual lightweight folded surfaces, not opaque stones. These meshes share
// the same instanced positions, collision model and deformable bedding floor.
import * as T from 'three'
export function beddingGrainGeometry(style=0){
 if(style===2){
  const path=new T.CatmullRomCurve3([new T.Vector3(-.0034,0,-.0005),new T.Vector3(-.0018,.0006,.00035),new T.Vector3(0,.0001,-.00038),new T.Vector3(.0017,.00045,.0006),new T.Vector3(.0035,.0002,-.00015)])
  return new T.TubeGeometry(path,7,.00063,5,false)
 }
 // irregular, softly crimped ribbon with an actual center fold
 const paper=style===0,rows=paper?[
  [-.0035,-.0011,.0001,.00055,-.00025],[-.0019,-.0025,.0010,.00205,.00038],[-.0003,-.0015,.0000,.0018,.00012],[.0013,-.0022,.0010,.0014,.00048],[.0035,-.0006,.00015,.0012,.00028]
 ]:[
  [-.0044,-.0011,.0004,.0011,.00032],[-.0026,-.0019,.0001,.0018,.00015],[-.0004,-.00185,-.00015,.0019,.00022],[.0020,-.0017,.0002,.0016,.0002],[.0043,-.0010,.0006,.0007,.0004]
 ],positions=[],indices=[]
 for(const [z,left,y,right,offset] of rows){positions.push(left,y*.5,z,offset,paper?y+.0008:y+.00035,z,right,y*.42,z+.00022)}
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<2;i++){const a=j*3+i,b=a+3;indices.push(a,a+1,b,b,a+1,b+1)}
 const mesh=new T.BufferGeometry();mesh.setAttribute('position',new T.Float32BufferAttribute(positions,3));mesh.setIndex(indices);mesh.computeVertexNormals();mesh.computeBoundingBox();return mesh
}
