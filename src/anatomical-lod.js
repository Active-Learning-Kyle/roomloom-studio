import * as T from 'three'
import {MeshoptSimplifier} from 'three/addons/libs/meshopt_simplifier.module.js'
// Render-only projected-size LOD. The original high resolution skin remains
// the unique motion/contact and near-camera mesh. Reduced draw indices are
// chosen on the original bind surface with normals and actual pose deltas
// as constraints; every retained vertex copies ALL 64 original morph keys
// verbatim. No separate posed hamster or substitute character is introduced.
export function compactGeometry(g,indices){
 const n=g.attributes.position.count,ids=[],remap=new Int32Array(n);remap.fill(-1)
 const ix=new Uint32Array(indices.length)
 for(let k=0;k<indices.length;k++){const i=indices[k];if(remap[i]===-1){remap[i]=ids.length;ids.push(i)}ix[k]=remap[i]}
 const out=new T.BufferGeometry()
 const copy=a=>{const ar=new a.array.constructor(ids.length*a.itemSize);for(let k=0;k<ids.length;k++)for(let j=0;j<a.itemSize;j++)ar[k*a.itemSize+j]=a.array[ids[k]*a.itemSize+j];const v=new T.BufferAttribute(ar,a.itemSize,a.normalized);v.name=a.name;return v}
 for(const [k,a] of Object.entries(g.attributes))out.setAttribute(k,copy(a))
 for(const [k,targets] of Object.entries(g.morphAttributes))out.morphAttributes[k]=targets.map(copy)
 out.morphTargetsRelative=g.morphTargetsRelative;out.setIndex(new T.BufferAttribute(ids.length<=65535?new Uint16Array(ix):ix,1))
 // Copy the conservative union of all original poses, not the reduced mesh
 // bound, so LOD can never disappear sooner than its source.
 out.boundingSphere=g.boundingSphere?.clone()||null;out.userData={...g.userData,sharedGeometry:true,cozyLOD:true,cozySourceVertices:n,cozySourceIndices:indices.length};return out
}
export async function buildAnatomicalLOD(body,guide,scene=null){
 if(!MeshoptSimplifier.supported)return null
 await MeshoptSimplifier.ready
 const g=body.geometry,p=g.attributes.position,n=p.count,normal=g.attributes.normal,targets=g.morphAttributes.position,keys=[7,15,23,31,38,44,52,56,63].filter(i=>targets[i]),dim=3+keys.length*3,attrs=new Float32Array(n*dim)
 for(let i=0;i<n;i++){let k=i*dim;attrs[k++]=normal.getX(i);attrs[k++]=normal.getY(i);attrs[k++]=normal.getZ(i);for(const j of keys){const t=targets[j];attrs[k++]=t.getX(i);attrs[k++]=t.getY(i);attrs[k++]=t.getZ(i)}}
 const weights=[.12,.12,.12,...keys.flatMap(()=>[.18,.18,.18])]
 const target=Math.floor(g.index.count*.27/3)*3
 const [ix,error]=MeshoptSimplifier.simplifyWithAttributes(g.index.array,p.array,3,attrs,dim,weights,null,target,.009,['LockBorder'])
 // A tiny displayed animal needs its silhouette protected first. If the
 // error-limited simplifier cannot produce a useful reduction, omit the LOD.
 if(ix.length>g.index.count*.80)return null
 const skin=compactGeometry(g,ix);skin.userData.cozyError=error
 // A second, error-constrained tier for genuinely tiny on-screen pets.
 const [farIx,farError]=MeshoptSimplifier.simplifyWithAttributes(g.index.array,p.array,3,attrs,dim,weights,null,Math.floor(g.index.count*.12/3)*3,.009,['LockBorder'])
 const far=farIx.length<ix.length*.85?compactGeometry(g,farIx):skin
 far.userData.cozyError=farError
 function hairAt(step){if(!guide)return null;const source=guide.geometry.index.array,selected=[];for(let i=0;i<source.length;i+=12)if((i/12)%step===0)for(let k=0;k<12;k++)selected.push(source[i+k]);return compactGeometry(guide.geometry,selected)}
 const hair=hairAt(2),farHair=hairAt(4),parts=new Map();let partHigh=0,partLow=0
 // Eyes, ears and nose remain *full detail* in close observation. For
 // small silhouettes retain exact sampled vertices/morphs, including the
 // eyelid closure keys, and constrain deformation error using key poses.
 if(scene)scene.traverse(o=>{
  if(!o.isMesh||!(/^(Almond_eye|Soft_pinna|Small_pink_triangular_nose)/.test(o.name)))return
  const f=o.geometry,pos=f.attributes.position,norm=f.attributes.normal,t=f.morphAttributes.position;if(!f.index||!norm||!t?.length||f.index.count<480)return
  const keys=[7,23,31,52,56,63].filter(i=>t[i]),stride=3+3*keys.length,attr=new Float32Array(pos.count*stride)
  for(let i=0;i<pos.count;i++){let k=i*stride;attr[k++]=norm.getX(i);attr[k++]=norm.getY(i);attr[k++]=norm.getZ(i);for(const j of keys){attr[k++]=t[j].getX(i);attr[k++]=t[j].getY(i);attr[k++]=t[j].getZ(i)}}
  const ws=[.20,.20,.20,...keys.flatMap(()=>[.20,.20,.20])];
  const [index,e]=MeshoptSimplifier.simplifyWithAttributes(f.index.array,pos.array,3,attr,stride,ws,null,Math.floor(f.index.count*.22/3)*3,.009,['LockBorder'])
  partHigh+=f.index.count/3
  if(index.length<f.index.count*.8){const low=compactGeometry(f,index);low.userData.cozyError=e;parts.set(f.uuid,low);partLow+=index.length/3}else partLow+=f.index.count/3
 })
 return {skin,far,hair,farHair,parts,stats:{high:g.index.count/3,low:ix.length/3,far:far.index.count/3,error,farError,hairHigh:guide?.geometry.index.count/3||0,hairLow:hair?.index.count/3||0,hairFar:farHair?.index.count/3||0,partHigh,partLow}}
}
// Pure hysteresis. Selected/followed/held animals retain their full geometry,
// as do all portraits. Only small projected animals can choose render LOD.
export function chooseAnatomicalLOD(pixels,prior,force=false){return !force&&Number.isFinite(pixels)&&(prior?pixels<150:pixels<115)}

export function chooseFarLOD(pixels,prior){return Number.isFinite(pixels)&&(prior?pixels<91:pixels<70)}
