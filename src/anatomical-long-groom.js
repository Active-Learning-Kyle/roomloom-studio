import * as T from 'three';
// A lightweight guide/ribbon coat in the same skin coordinate system.
// Each ribbon root duplicates the actual body vertex and all its morph
// position *and normal* deltas. GPU extends from the already posed normal,
// so root attachment and length do not depend on animation family.
const sm=(a,b,x)=>{let t=T.MathUtils.clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export function makeAnatomicalLongGroom(body,limit=2760){
 const g=body.geometry,p=g.attributes.position,mask=g.attributes.coatMask,N=p.count;
 const rng=i=>{let x=Math.imul(i+17,1664525)+1013904223|0;x^=x>>>15;x=Math.imul(x,2246822519);return (x>>>0)/4294967296};
 const candidates=[];for(let i=0;i<N;i++){
  const f=-p.getZ(i),m=mask.getX(i),head=sm(.85,1.55,f);
  const ax=Math.abs(p.getX(i)),h=p.getY(i);
  if(m<.23||h<.18||f>2.01)continue;
  if(f>1.46 && (ax<.49 || (h>1.31&&h<1.86&&ax<.83)))continue;
  const score=rng(i+31)/(m*(1+.92*head)+.01);candidates.push([score,i]);
 }
 candidates.sort((a,b)=>a[0]-b[0]);const roots=candidates.slice(0,limit).map(x=>x[1]);
 const count=roots.length*6,ids=new Uint32Array(count),strand=new Float32Array(count*4),ix=new Uint32Array(roots.length*12);
 for(const [j,i] of roots.entries()){
  const f=-p.getZ(i),m=mask.getX(i),rear=1-sm(-.65,.65,f),len=(.126+.082*rear)*(.75+.45*rng(i+79))*m,width=.018+.008*rng(i+143),phase=rng(i+183),v=j*6;
  for(let k=0;k<6;k++){ids[v+k]=i;strand.set([Math.floor(k/2)/2,k%2===0?-1:1,len,width],(v+k)*4)}
  ix.set([v,v+2,v+1,v+1,v+2,v+3,v+2,v+4,v+3,v+3,v+4,v+5],j*12);
 }
 const out=new T.BufferGeometry();
 const dup=(attr)=>{const ar=new Float32Array(count*attr.itemSize);for(let i=0;i<count;i++)for(let c=0;c<attr.itemSize;c++)ar[i*attr.itemSize+c]=attr.array[ids[i]*attr.itemSize+c];return new T.BufferAttribute(ar,attr.itemSize)};
 for(const k of ['position','normal','color','uv'])out.setAttribute(k,dup(g.attributes[k]));
 out.setAttribute('groom',new T.BufferAttribute(strand,4));out.setIndex(new T.BufferAttribute(ix,1));
 for(const k of ['position','normal'])out.morphAttributes[k]=(g.morphAttributes[k]||[]).map(dup);
 out.morphTargetsRelative=g.morphTargetsRelative;out.userData.groomRootIndices=roots;
 const m=body.material.clone();m.side=T.DoubleSide;m.roughness=.96;
 m.onBeforeCompile=(shader)=>{
  // Ribbons duplicate the posed OUTWARD skin normals. A double-sided plane
  // must not flip those normals to face into the body on its back side.
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;','float faceDirection = 1.0;'));
  shader.vertexShader='attribute vec4 groom;uniform float uGuardScale;uniform float uFurGround;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <morphtarget_vertex>',`#include <morphtarget_vertex>
  vec3 gn=normalize(objectNormal);vec3 grav=vec3(0.,-1.,0.);
  // Transport a continuous comb direction through the gravity pole.
  // Blend toward a trailing direction at the crown, without normalising a zero vector.
  vec3 backward=vec3(0.,0.,1.);
  float faceComb=smoothstep(.57,1.51,-position.z);
  vec3 radial=vec3(position.x,position.y-1.21,.38);
  vec3 sweep=mix(grav*.73+backward*.88,radial,faceComb*.82);
  vec3 rake=sweep-gn*dot(sweep,gn);
  float u=groom.x;
  float bend=smoothstep(.0,.82,length(rake));
  vec3 tangent=rake/max(.001,length(rake));
  vec3 widthAxis=cross(gn,tangent)*bend;
  vec3 dir=normalize(gn*(.82-.45*u)+tangent*bend*(.46+.64*u));
  float shortCoat=1.-step(.8,uGuardScale);
  float variation=fract(sin(dot(position,vec3(41.2,1.74,27.9)))*426.3);
  dir=normalize(dir+shortCoat*(gn*.17+widthAxis*(variation-.5)*.58));
  float softLength=(.094+.092*variation)*smoothstep(.13,.42,position.y);
  float len=mix(groom.z,softLength,shortCoat);
  vec3 viewAxis=normalize(cameraPosition-(modelMatrix*vec4(transformed,1.)).xyz)*mat3(modelMatrix);
  vec3 across=cross(dir,viewAxis);
  widthAxis=mix(widthAxis,across/max(.001,length(across)),shortCoat);
  transformed+=dir*(len*u)*mix(1.,.92,shortCoat)+widthAxis*(groom.y*groom.w*(1.-.975*u)*mix(1.,.156,shortCoat));
  transformed.y=max(transformed.y,uFurGround-.004);
  `);
 };
 m.customProgramCacheKey=()=> 'cozy-fixed-length-groom-v3';
 const mesh=new T.Mesh(out,m);mesh.name='Anatomical_long_fur_guides';
 mesh.position.copy(body.position);mesh.quaternion.copy(body.quaternion);mesh.scale.copy(body.scale);mesh.morphTargetInfluences=body.morphTargetInfluences;mesh.morphTargetDictionary=body.morphTargetDictionary;mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=true;mesh.visible=false;
 mesh.userData={sharedGeometry:true,guideRoots:roots.length,groomLengthBounds:[Math.min(...roots.map((r,i)=>strand[i*24+2])),Math.max(...roots.map((r,i)=>strand[i*24+2]))],fixedRootIndices:true};
 body.parent.add(mesh);return mesh;
}
