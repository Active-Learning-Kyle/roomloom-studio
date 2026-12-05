// Coordinates of the already surveyed keyboard, mouse, and mat components.
// Keep each component independent while migrating existing combined sets.
const specs={
  'living-input':{
    origin:[3.28,.742,1.95],size:[.1,.4131,.0335],name:'客厅键盘与鼠标',room:'living',parent:'living-pc',surfaceId:'face2',
    solids:[[0,-.08945,.1791,1,.82111,.35821]],foot:[0,-.01013,.97657,.97407],
    parts:[
      {asset:'living-input',name:'客厅键盘',origin:[3.28,.742,1.913],size:[.1,.3392,.017],key:'keyboard'},
      {asset:'living-mouse',name:'客厅鼠标',origin:[3.275,.7425,2.1331],size:[.073,.047,.033],key:'mouse'},
    ],
  },
  'closet-input':{
    origin:[3.29299,.7475,-.8236],size:[.34894,.9248,.0395],name:'工作桌键鼠与桌垫',room:'closet',parent:'closet-desk',surfaceId:'face0',
    solids:[[0,0,.06329,1,1,.12658],[-.09302,-.02941,.36709,.42414,.48335,.48101],[-.10449,-.0359,.6962,.36682,.45048,.2324],[-.09302,.35294,.64557,.24932,.06055,.70886]],foot:[0,0,1,1],
    parts:[
      {asset:'closet-mat',name:'工作桌桌垫',origin:[3.29299,.7475,-.8236],size:[.34894,.9248,.005],key:'mat'},
      {asset:'closet-input',name:'工作桌键盘',origin:[3.26053,.7525,-.8508],size:[.148,.447,.02709],key:'keyboard'},
      {asset:'closet-mouse',name:'工作桌鼠标',origin:[3.26053,.759,-.4972],size:[.087,.056,.028],key:'mouse'},
    ],
  },
}
export const INPUT_SPECS=specs
export function inputPart(asset,y,z){
  if(asset==='living-input')return z>2.096?'mouse':'keyboard'
  if(asset==='closet-input')return y<.75251?'mat':z>-.58?'mouse':'keyboard'
  return null
}
export function legacyInputBase(base){
  if(!base.inputRevision)return base
  const copy=structuredClone(base)
  copy.items=copy.items.filter(i=>!Object.values(specs).some(s=>s.parts.some(p=>p.asset===i.asset)))
  for(const [asset,s] of Object.entries(specs)){
    const [x,y,z]=s.origin
    copy.items.push({id:asset,asset,name:s.name,room:s.room,type:'small',x,y,z,angle:0,size:[...s.size],solids:structuredClone(s.solids),foot:[...s.foot],mount:'top',stored:false,parent:s.parent,surfaceId:s.surfaceId})
  }
  return copy
}
export function splitInputObjects(doc){
  if(doc.inputRevision)return doc
  const originals=[...doc.items]
  const ids=new Set(originals.map(i=>i.id))
  for(const old of originals){
    const s=specs[old.asset]
    if(!s)continue
    const k=doc.items.indexOf(old),scale=old.size.map((v,j)=>v/s.size[j]),angle=(old.angle||0)*Math.PI/180
    const available=asset=>{
      if(old.id===old.asset&&!ids.has(asset)){ids.add(asset);return asset}
      let id=old.id+'-'+asset.split('-').at(-1),n=2
      while(ids.has(id))id=old.id+'-'+asset.split('-').at(-1)+'-'+n++
      ids.add(id);return id
    }
    const items=s.parts.map(p=>{
      const dx=(p.origin[0]-s.origin[0])*scale[0],dz=(p.origin[2]-s.origin[2])*scale[1]
      const id=p.asset===old.asset?old.id:available(p.asset)
      const next={...old,id,asset:p.asset,name:p.name,x:old.x+dx*Math.cos(angle)+dz*Math.sin(angle),
        z:old.z-dx*Math.sin(angle)+dz*Math.cos(angle),y:old.y,size:p.size.map((v,j)=>v*scale[j]),foot:[0,0,1,1]}
      delete next.solids;delete next.faces
      if(p.key==='mat')next.faces=[{id:'top',label:'台面',x:0,z:0,w:1,d:1,h:1}]
      return next
    })
    const mat=items.find(i=>i.asset==='closet-mat')
    if(mat)for(const i of items.filter(i=>i!==mat)){i.parent=mat.id;i.surfaceId='top';i.mount='top';i.y=mat.y+mat.size[2]+.002}
    doc.items.splice(k,1,...items)
  }
  doc.inputRevision=1
  return doc
}
