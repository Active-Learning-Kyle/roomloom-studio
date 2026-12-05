import * as T from 'three'

// A textured-looking curved leaf uses a central ridge, a tapered heart-shaped tip
// and vertex colour variations. Geometry is shared at the plant level, not per frame.
export function foliage(tone, sample = false) {
  const g=new T.Group(), green=new T.Color(tone), colours=[green.clone().multiplyScalar(.63),green.clone().multiplyScalar(1.14)]
  const leafMaterial=new T.MeshStandardMaterial({color:'#ffffff',vertexColors:true,side:T.DoubleSide,roughness:.57})
  const stemMaterial=new T.MeshStandardMaterial({color:green.clone().multiplyScalar(.65),roughness:.76})
  const potMaterial=new T.MeshStandardMaterial({color:sample?'#e8e5da':'#b77c60',roughness:.53})
  const pot=new T.Mesh(new T.LatheGeometry([
    new T.Vector2(0,0),new T.Vector2(.19,0),new T.Vector2(.22,.02),new T.Vector2(.265,.30),
    new T.Vector2(.27,.32),new T.Vector2(.247,.33),new T.Vector2(.239,.30),
    new T.Vector2(.20,.08),new T.Vector2(0,.08)
  ],40),potMaterial)
  pot.name='plant-pot';g.add(pot)
  const soil=new T.Mesh(new T.CylinderGeometry(.239,.239,.019,32),new T.MeshStandardMaterial({color:'#554434',roughness:1}))
  soil.name='plant-soil';soil.position.y=.295;g.add(soil)
  for(let k=0;k<21;k++){
    const a=k*2.399963, tier=k%5, angle=a+.2*Math.sin(k)
    const spread=.13+tier*.051
    const start=new T.Vector3(.018*Math.cos(a),.31,.018*Math.sin(a))
    const stemEnd=new T.Vector3(Math.cos(angle)*spread,.45+(4-tier)*.071,Math.sin(angle)*spread)
    const stalk=new T.QuadraticBezierCurve3(start,new T.Vector3(stemEnd.x*.18,stemEnd.y+.065,stemEnd.z*.2),stemEnd)
    const stem=new T.Mesh(new T.TubeGeometry(stalk,9,.006,5,false),stemMaterial)
    stem.name='plant-stem';g.add(stem)
    const length=.24+.075*(tier%3),width=.12+.036*(k%4),positions=[],colors=[],indices=[]
    const forward=new T.Vector3(Math.cos(angle),0,Math.sin(angle)),right=new T.Vector3(-forward.z,0,forward.x)
    const base=stemEnd.clone()
    const rows=14,cols=8
    for(let i=0;i<=rows;i++){
      const t=i/rows
      const shape=Math.pow(Math.sin(Math.PI*t),.75)*(.95+.26*Math.cos(Math.PI*t))
      for(let j=0;j<=cols;j++){
        const u=2*j/cols-1
        const curve=base.clone().addScaledVector(forward,length*t).addScaledVector(right,width*shape*u/2)
        curve.y+=.14*Math.sin(t*Math.PI*.8)-.22*t*t+.055*(1-u*u)*shape
        positions.push(...curve.toArray())
        const colour=colours[k%2].clone().multiplyScalar(.83+.20*Math.sin(Math.PI*t)+.08*Math.sin(k*3+u*7+t*14))
        if(j===cols/2)colour.multiplyScalar(1.24)
        colors.push(colour.r,colour.g,colour.b)
        if(i<rows&&j<cols){
          const n=i*(cols+1)+j
          indices.push(n,n+1,n+cols+1,n+1,n+cols+2,n+cols+1)
        }
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals()
    // Distinct material objects keep the existing submesh disposal behaviour safe.
    g.add(new T.Mesh(geo,leafMaterial.clone()))
  }
  leafMaterial.dispose()
  return g
}
