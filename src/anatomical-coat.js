import * as T from 'three';
const sm=(a,b,x)=>{const t=T.MathUtils.clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const gauss=(v,c,r)=>Math.exp(-Math.pow((v-c)/r,2));
const mix=(a,b,t)=>a*(1-t)+b*t;
export async function attachAnatomicalCoat(model,renderer,layers=4){
 const body=model.getObjectByName('New_awake_anatomical_continuous_target')||(()=>{let found;model.traverse(o=>{if(o.isMesh&&o.name.startsWith('New_awake'))found=o});return found})();if(!body)throw Error('continuous anatomy absent');
 const g=body.geometry,p=g.attributes.position,N=p.count,co=new Float32Array(N*3),uv=new Float32Array(N*2),mask=new Float32Array(N);const back=[.235,.167,.122],cream=[.72,.54,.385],pink=[.82,.29,.20];
 for(let i=0;i<N;i++){
  const x=p.getX(i),z=p.getY(i),y=-p.getZ(i),ax=Math.abs(x);
  // Broad continuous ventral-to-dorsal gradient and rounded pale cheeks.
  // Color is defined on anatomical rest coordinates, so it follows every pose.
  const vent=1-sm(.45,1.40,z),cheek=gauss(y,1.65,.64)*gauss(z,1.20,.40)*(.80+.20*sm(.09,.58,ax)),muzzle=gauss(y,2.09,.29)*gauss(z,1.25,.23);const pale=T.MathUtils.clamp(vent*.95+cheek*.80+muzzle*.32,0,1);
  const fore=gauss(ax,.57,.25)*sm(1.08,1.35,y)*sm(.28,.09,z),hind=gauss(ax,.82,.29)*sm(-1.48,-1.03,y)*sm(-.40,-.77,y)*sm(.27,.08,z);const skin=T.MathUtils.clamp(Math.max(fore,hind)*1.3,0,1);
  const tint=.98+.022*Math.sin(x*8.4+y*5.2+z*4.7);
  for(let j=0;j<3;j++)co[3*i+j]=mix(mix(back[j],cream[j],pale)*tint,pink[j],skin);
  const head=sm(.65,1.8,y);mask[i]=(1-.94*skin)*(1-.49*head)*(1-.65*muzzle);
  uv[2*i]=Math.atan2(z-1.18,x)/(2*Math.PI)+.5;uv[2*i+1]=(y+2.05)/4.28;
 }
 g.setAttribute('color',new T.BufferAttribute(co,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('coatMask',new T.BufferAttribute(mask,1));
 const tex=await new T.TextureLoader().loadAsync('anatomical-fur-albedo.png');tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping;tex.wrapT=T.RepeatWrapping;tex.anisotropy=renderer?Math.min(8,renderer.capabilities.getMaxAnisotropy()):2;
 body.material=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,map:tex,roughness:.96});
 // Ear concha is pink, rim transitions to the same gray-taupe coat. Actual
 // thin ear meshes keep their authored morphs, never attach a flat picture.
 model.traverse(o=>{if(!o.isMesh||!o.name.startsWith('Soft_pinna'))return;const gg=o.geometry,pp=gg.attributes.position,nn=gg.attributes.normal;gg.computeBoundingBox();const box=gg.boundingBox,ct=box.getCenter(new T.Vector3()),sz=box.getSize(new T.Vector3()),aa=new Float32Array(pp.count*3);const side=ct.x<0?-1:1;const dir=new T.Vector3(side*.42,.07,-.90).normalize();for(let i=0;i<pp.count;i++){const v=new T.Vector3(pp.getX(i),pp.getY(i),pp.getZ(i)),n=new T.Vector3(nn.getX(i),nn.getY(i),nn.getZ(i));const radial=Math.hypot((v.x-ct.x)/(sz.x*.53),(v.y-ct.y)/(sz.y*.53));const inner=(1-sm(.57,.95,radial))*sm(-.08,.50,n.dot(dir))*sm(box.min.y+.025,box.min.y+.12,v.y);for(let c=0;c<3;c++)aa[i*3+c]=mix(back[c],pink[c],inner*.88)}if(pp.count===1858){for(let i=0;i<pp.count;i++){
   const j=i<897?i:i-897,ring=j===0?0:(j<129?1:Math.floor((j-129)/64)+2),r=ring/(i<897?13:14);
   const tint=i<897?.75+.24*sm(0,.45,r)-.90*sm(.63,.98,r):.18*(1-r);
   for(let c=0;c<3;c++)aa[3*i+c]=mix(back[c],pink[c],tint);
  }}
  gg.setAttribute('color',new T.BufferAttribute(aa,3));o.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,color:0xffffff,side:T.DoubleSide});});
 const shells=[];
 for(let i=1;i<=layers;i++){
  const layer=i/layers,m=body.material.clone();m.alphaTest=.5;m.transparent=false;m.depthWrite=true;m.side=T.FrontSide;
  m.onBeforeCompile=shader=>{
   shader.uniforms.uFurLayer={value:layer};shader.uniforms.uFurHeight={value:.046*layer};shader.vertexShader='attribute float coatMask;uniform float uFurHeight;varying float vCoat;varying vec2 vCoatUV;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCoat=coatMask;vCoatUV=uv;').replace('#include <morphtarget_vertex>','#include <morphtarget_vertex>\ntransformed += normalize(objectNormal)*uFurHeight*coatMask;');
   shader.fragmentShader='uniform float uFurLayer;varying float vCoat;varying vec2 vCoatUV;\nfloat hhash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <alphamap_fragment>',`#include <alphamap_fragment>
vec2 coord=vCoatUV*vec2(515.,285.);coord.y+=uFurLayer*1.25;coord.x+=.18*sin(coord.y*.27+coord.x*.10)*uFurLayer;
vec2 cell=floor(coord);vec2 local=fract(coord)-.5;float rand=hhash(cell);vec2 shift=vec2(hhash(cell+17.3)-.5,hhash(cell+71.1)-.5)*.47;float radius=mix(.61,.235,uFurLayer);float dist=length((local-shift)*vec2(1.22,.72));float keep=step(dist,radius)*step(uFurLayer*.74,rand)*step(.15,vCoat);diffuseColor.a*=keep;diffuseColor.rgb*=mix(.92,1.075,rand)*mix(.97,1.028,uFurLayer);`);
  };m.customProgramCacheKey=()=> 'cozy-new-anatomy-fur-v1';
  const sh=new T.Mesh(g,m);sh.name='Anatomical_fur_shell_'+i;sh.position.copy(body.position);sh.quaternion.copy(body.quaternion);sh.scale.copy(body.scale);sh.morphTargetInfluences=body.morphTargetInfluences;sh.morphTargetDictionary=body.morphTargetDictionary;sh.castShadow=false;sh.receiveShadow=true;sh.frustumCulled=false;body.parent.add(sh);shells.push(sh);
 }
 // Actual small whisker meshes, with geometry for every existing morph.
 // Each root is a vertex on the same body skin and is transformed together.
 const nose=model.getObjectByName('Small_pink_triangular_nose');
 if(nose){nose.material=nose.material.clone();nose.material.color.setRGB(.81,.226,.162);nose.material.roughness=.50}
 model.traverse(o=>{if(o.isMesh&&o.name.startsWith('Almond_eye')){o.material=o.material.clone();o.material.color.setRGB(.025,.014,.009);o.material.roughness=.31;o.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`float sparkle=max(dot(normal,normalize(vec3(-.19,.43,1.))),0.);outgoingLight+=vec3(1.,.94,.81)*(1.3*pow(sparkle,119.)+.065*pow(sparkle,14.));\n#include <opaque_fragment>`)};o.material.envMapIntensity=.65;}});const whiskers=[];const morph=g.morphAttributes.position||[];if(nose&&morph.length){
  const base=(index,k=-1)=>{const v=new T.Vector3().fromBufferAttribute(p,index);if(k>=0){const q=new T.Vector3().fromBufferAttribute(morph[k],index);if(g.morphTargetsRelative)v.add(q);else v.copy(q)}return v};
  const choose=(v)=>{let best=0,d=Infinity;for(let i=0;i<N;i++){const ds=base(i).distanceToSquared(v);if(ds<d){best=i;d=ds}}return best};
  const noseCenter=(k)=>{const pp=nose.geometry.attributes.position,mm=nose.geometry.morphAttributes.position||[],v=new T.Vector3(),t=new T.Vector3();for(let i=0;i<pp.count;i++){t.fromBufferAttribute(pp,i);if(k>=0&&mm[k]){const q=new T.Vector3().fromBufferAttribute(mm[k],i);if(nose.geometry.morphTargetsRelative)t.add(q);else t.copy(q)}v.add(t)}return v.multiplyScalar(1/pp.count).add(nose.position).sub(body.position)};
  const positions=[],allPose=Array.from({length:morph.length},()=>[]),indices=[];
  const keyNames=Object.fromEntries(Object.entries(body.morphTargetDictionary||{}).map(([n,i])=>[i,n]));
  const standingWeight=k=>model.userData.standingFace4&&k>=0&&keyNames[k]?.startsWith('Anatomical motion ')?Math.pow(Number(keyNames[k].split(' ').at(-1)),1.45):0;
  const normalAt=(idx,k)=>{const q=new T.Vector3().fromBufferAttribute(g.attributes.normal,idx);if(k>=0&&g.morphAttributes.normal?.[k]){const v=new T.Vector3().fromBufferAttribute(g.morphAttributes.normal[k],idx);g.morphTargetsRelative?q.add(v):q.copy(v)}return q.normalize()};
 
  for(const side of [-1,1])for(let j=0;j<4;j++){
   const idx=choose(new T.Vector3(side*(.29+.045*j),1.19+.025*j,-2.14+.045*j)),upper=choose(new T.Vector3(side*.31,1.45,-2.04));const off=positions.length/3;
   const poseIndex=Object.keys(keyNames).find(i=>keyNames[i]==='Anatomical motion 1.000');
   let follicle=idx;
   if(poseIndex!=null&&model.userData.standingFace4){
    const center=noseCenter(+poseIndex),goal=center.clone().add(new T.Vector3(side*(.175+.024*j),-.148+.043*j-.014*side,side*(.034+.005*j)));
    let score=1e5;
    for(let i=0;i<N;i++){const d=base(i,+poseIndex).sub(goal);const v=d.x*d.x+2.56*d.y*d.y+.27*d.z*d.z;if(v<score){score=v;follicle=i;}}
   }
   const build=(k)=>{const root=base(idx,k),nc=noseCenter(k),up=base(upper,k).sub(root).normalize(),out=root.clone().sub(nc);out.addScaledVector(up,-out.dot(up)).normalize();if(out.lengthSq()<.1)out.set(side,0,0);const amount=standingWeight(k),normal=normalAt(follicle,k);if(amount>0){
     root.lerp(base(follicle,k),amount);
     const fan=new T.Vector3(side*.91-.073,(j-1.5)*.174,-.396+.182*side).normalize();
     out.lerp(fan,amount).addScaledVector(normal,.095*amount).normalize();
    }
    if(k<0||(k>=40&&k<=51)||(k>=59&&k<=62)){out.set(side,.044*(j-1.5),-.31).normalize();up.set(0,1,0)}if(amount>0)up.lerp(new T.Vector3(0,1,0),amount).normalize();
    const sidev=new T.Vector3().crossVectors(out,up).normalize(),length=T.MathUtils.lerp(.51+.051*j,[.68,.79,.73,.58][j],amount),verts=[];for(let i=0;i<=7;i++){const t=i/7,center=root.clone().addScaledVector(out,length*t).addScaledVector(up,T.MathUtils.lerp((j-1.5)*.069*t+.144*t-.18*t*t,(j-1.5)*.076*t-.105*t*t,amount)).addScaledVector(sidev,T.MathUtils.lerp(.030*t*t,.022*t*t,amount));if(amount>0)center.addScaledVector(normal,amount*(.067*t-.030*t*t));const r=T.MathUtils.lerp(.0053*(1-.86*t),[.006,.0065,.0057,.0049][j]*(1-.90*t),amount);for(let c=0;c<4;c++){const a=c*Math.PI*.5;const v=center.clone().addScaledVector(up,r*Math.cos(a)).addScaledVector(sidev,r*Math.sin(a));verts.push(...v.toArray())}}return verts};
   positions.push(...build(-1));for(let k=0;k<morph.length;k++)allPose[k].push(...build(k));for(let i=0;i<7;i++)for(let c=0;c<4;c++){const a=off+i*4+c,b=off+i*4+(c+1)%4;indices.push(a,b,b+4,a,b+4,a+4)}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals();geo.morphAttributes.position=allPose.map(v=>new T.Float32BufferAttribute(v,3));geo.morphTargetsRelative=false;const w=new T.Mesh(geo,new T.MeshStandardMaterial({color:'#fff7e3',emissive:0x635c4f,roughness:.84,side:T.DoubleSide}));w.name='Real_following_whiskers';w.position.copy(body.position);w.morphTargetInfluences=body.morphTargetInfluences;w.morphTargetDictionary=body.morphTargetDictionary;w.frustumCulled=false;body.parent.add(w);whiskers.push(w);
 }
 return {body,shells,whiskers,layers,sharedMorph:shells.every(o=>o.geometry===body.geometry&&o.morphTargetInfluences===body.morphTargetInfluences)&&whiskers.every(o=>o.morphTargetInfluences===body.morphTargetInfluences)};
}
