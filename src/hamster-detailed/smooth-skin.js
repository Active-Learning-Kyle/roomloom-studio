import * as T from 'three'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const clamp=x=>Math.max(0,Math.min(1,x)),s=x=>{x=clamp(x);return x*x*(3-2*x)}
function blendWeights(a,b,t=.5){let m=new Map();for(let [j,w] of a)m.set(j,(m.get(j)||0)+w*(1-t));for(let [j,w] of b)m.set(j,(m.get(j)||0)+w*t);let p=[...m].sort((x,y)=>y[1]-x[1]).slice(0,4),sum=p.reduce((n,x)=>n+x[1],0);return p.map(([j,w])=>[j,w/(sum||1)])}
export function smoothAnatomicalSkin(geo,nailFrames){
 // Weld texture-seam duplicates; the game uses a single skin material.
 const src=geo.attributes.position,si=geo.attributes.skinIndex,sw=geo.attributes.skinWeight,orig=geo.index,keys=new Map(),verts=[],map=[];
 for(let i=0;i<src.count;i++){let p=V().fromBufferAttribute(src,i),key=p.toArray().map(x=>Math.round(x*1e6)).join(',');if(!keys.has(key)){keys.set(key,verts.length);let w=[];for(let k=0;k<4;k++){let j=si.array[4*i+k],weight=sw.array[4*i+k];if(weight>1e-6)w.push([j,weight])}verts.push({p,w})}map.push(keys.get(key))}
 const faces=[],neighbors=verts.map(()=>new Set()),edges=new Map();
 function edge(a,b,c){let k=a<b?a+':'+b:b+':'+a;if(!edges.has(k))edges.set(k,{a,b,opp:[]});edges.get(k).opp.push(c);neighbors[a].add(b);neighbors[b].add(a)}
 for(let i=0;i<orig.count;i+=3){let a=map[orig.getX(i)],b=map[orig.getX(i+1)],c=map[orig.getX(i+2)];if(a===b||b===c||c===a)continue;faces.push([a,b,c]);edge(a,b,c);edge(b,c,a);edge(c,a,b)}
 // One Loop subdivision smooths the actual anatomical silhouette without
 // generating disconnected primitives. Skinning weights remain normalized.
 let out=verts.map((v,i)=>{let ad=[...neighbors[i]],n=ad.length,beta=n===3?3/16:3/(8*Math.max(1,n)),p=v.p.clone().multiplyScalar(1-n*beta);for(let j of ad)p.addScaledVector(verts[j].p,beta);return {p,w:v.w}})
 for(const q of edges.values()){let {a,b,opp}=q,pt;if(opp.length===2)pt=verts[a].p.clone().multiplyScalar(.375).addScaledVector(verts[b].p,.375).addScaledVector(verts[opp[0]].p,.125).addScaledVector(verts[opp[1]].p,.125);else pt=verts[a].p.clone().lerp(verts[b].p,.5);q.id=out.length;out.push({p:pt,w:blendWeights(verts[a].w,verts[b].w)})}
 let idx=[],mid=(a,b)=>edges.get(a<b?a+':'+b:b+':'+a).id;
 for(let [a,b,c] of faces){let ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);idx.push(a,ab,ca,ab,b,bc,ca,bc,c,ab,bc,ca)}
 const pos=[],joint=[],weight=[],color=[],skin=new T.Color('#d6a58b'),nail=new T.Color('#eecac1');
 for(let v of out){pos.push(...v.p.toArray());for(let i=0;i<4;i++){joint.push(v.w[i]?.[0]||0);weight.push(v.w[i]?.[1]||0)}
  let m=0;for(let f of nailFrames){let q=v.p.clone().sub(f.center),u=q.dot(f.across)/f.width,w=q.dot(f.long)/f.length,depth=q.dot(f.outward),r=Math.hypot(u,w);m=Math.max(m,(1-s((r-.72)/.28))*s((depth-.002)/.0045))}
  let c=skin.clone().lerp(nail,m*.94);color.push(c.r,c.g,c.b)
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(joint,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(weight,4));g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g
}
