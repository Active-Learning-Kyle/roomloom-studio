import * as T from 'three'
import {habitatHeight,habitatTerraces} from './hamster-habitat-terrain.js'
const mat=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.85,...o})
const box=(g,m,x,y,z,w,h,d,name)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.name=name||'';g.add(o);return o}
function surface(name,range,nx,nz,position,color){const g=new T.BufferGeometry(),pos=[],col=[],indices=[];for(let i=0;i<=nz;i++)for(let j=0;j<=nx;j++){const x=range[0]+(range[1]-range[0])*j/nx,z=range[2]+(range[3]-range[2])*i/nz;pos.push(x,position(x,z),z);const c=color(x,z);col.push(c.r,c.g,c.b);if(i<nz&&j<nx){let p=i*(nx+1)+j;indices.push(p,p+nx+1,p+1,p+1,p+nx+1,p+nx+2)}}g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(indices);g.computeVertexNormals();const m=new T.Mesh(g,mat('#ffffff',{vertexColors:true,side:T.DoubleSide}));m.name=name;return m}
export function beddingAndTerraces(g){
 const sand=new T.Color('#d8b781'),cream=new T.Color('#e7cfaa'),warm=new T.Color('#b99670');const baseColor=(x,z)=>{const nest=Math.exp(-((x-.18)**2+(z+.10)**2)*380),pale=Math.exp(-((x+.13)**2+(z+.02)**2)*95),c=sand.clone().lerp(cream,pale*.75).lerp(warm,nest*.68);return c.multiplyScalar(1+.025*Math.sin(x*74+z*43))}
 g.add(surface('three subtle bedding color zones',[-.2375,.2375,-.1275,.1275],28,18,()=>.0354,baseColor))
 const oak=new T.Color('#d5b48d'),honey=new T.Color('#b69771'),edge=new T.Color('#b59a7f')
 g.add(surface('two-level gently sloped oak terrace',[-.123,.123,.001,.133],54,49,(x,z)=>habitatHeight(x,z)+.0006,(x,z)=>{const [a,b]=habitatTerraces(x,z),c=oak.clone().lerp(honey,Math.max(0,b/.026)*.65).lerp(edge,Math.max(0,1-a/.018)*.24);return c.multiplyScalar((Math.floor((z-.006)/.008)%2?.985:1.028)*(1+.018*Math.sin(x*180)))}))
 // Fine plank seams follow the exact walkable height field, not raised barriers.
 const lineMat=new T.LineBasicMaterial({color:'#a88e73',transparent:true,opacity:.42}),pts=[]
 for(let z=.018;z<.123;z+=.008)for(let i=0;i<20;i++){let x=-.087+i*.174/20,X=x+.174/20;pts.push(new T.Vector3(x,habitatHeight(x,z)+.00082,z),new T.Vector3(X,habitatHeight(X,z)+.00082,z))}
 const lines=new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),lineMat);lines.name='subtle terrace plank seams';g.add(lines)
}
export function openBabyHide(g){
 // A hollow sheltered nook with an actual arched portal, not the previous
 // dark disc painted over a solid cuboid. Adult pets rest outside this nook.
 const wood=mat('#b98d60'),roof=mat('#c8a27a'),dark=mat('#9e7754'),x=.177,z=-.100,y=.035,w=.086,d=.064,h=.063,t=.004,front=z+d/2,back=z-d/2
 for(const a of [-1,1])box(g,wood,x+a*(w/2-t/2),y+h/2,z,t,h,d,'hide sidewall')
 box(g,dark,x,y+h/2,back+t/2,w-2*t,h,t,'hide backwall')
 box(g,roof,x,y+h-.003,z,w,.006,d,'shelter roof')
 const r=.023,arch=.013,shape=new T.Shape();shape.moveTo(-w/2,0);shape.lineTo(-r,0);shape.lineTo(-r,arch);shape.quadraticCurveTo(-r,arch+r,0,arch+r);shape.quadraticCurveTo(r,arch+r,r,arch);shape.lineTo(r,0);shape.lineTo(w/2,0);shape.lineTo(w/2,h);shape.lineTo(-w/2,h);shape.closePath()
 const panel=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:t,bevelEnabled:false,curveSegments:12}),wood);panel.position.set(x,y,front-t);panel.name='open arched shelter entrance';g.add(panel)
 for(let i=0;i<7;i++)box(g,i%2?wood:roof,x,y+h-.0006,back+.005+i*.008,w-.001,.001,.006,'roof slat')
 const interior=new T.Mesh(new T.PlaneGeometry(w-.016,d-.014),mat('#ddc49e',{side:T.DoubleSide}));interior.rotation.x=-Math.PI/2;interior.position.set(x,y+.0007,z);interior.name='shelter soft floor';g.add(interior)
}
