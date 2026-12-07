import {artCatalog} from './art-catalog.js'
import {TYPES} from './layout.js'
import {category} from './organize.js'
// Kenney Furniture Kit (CC0 1.0), source and processed pack are documented in catalog-LICENSE.md.
const rows=[
 ['desk','table','直角书桌','Writing desk',[1.1,.56,.74]],['deskcorner','table','转角书桌','Corner desk',[1.3,1.05,.74]],['chair','seat','木质餐椅','Dining chair',[.45,.47,.83]],['chairdesk','seat','办公椅','Office chair',[.56,.56,.92]],['chairrounded','seat','圆背餐椅','Rounded chair',[.48,.49,.82]],['loungedesignsofa','sofa','现代双人沙发','Modern sofa',[1.65,.84,.81]],['loungesofa','sofa','软垫双人沙发','Cushioned sofa',[1.65,.82,.81]],['loungesofacorner','sofa','转角沙发','Corner sofa',[2.2,1.5,.82]],['bedsingle','bed','单人床','Single bed',[.95,1.95,.78]],['beddouble','bed','双人床','Double bed',[1.45,2,.8]],['bookcaseopen','cabinet','开放式书柜','Open bookcase',[.8,.34,1.7]],['bookcaseclosed','cabinet','封闭式书柜','Closed bookcase',[.8,.38,1.7]],['cabinetbeddrawer','cabinet','抽屉床头柜','Bedside drawers',[.42,.4,.55]],['tablecoffee','table','长方茶几','Coffee table',[.86,.49,.43]],['tableround','table','圆形餐桌','Round table',[.8,.8,.74]],['sidetable','table','边桌','Side table',[.45,.45,.52]],['stoolbarsquare','seat','方形高凳','Bar stool',[.4,.4,.75]],['lamproundfloor','floorLamp','圆罩落地灯','Round floor lamp',[.33,.33,1.45]],['lampsquaretable','deskLamp','方罩台灯','Square table lamp',[.23,.23,.36]],['lampwall','wallLamp','壁灯','Wall lamp',[.22,.13,.24]],['ruground','rug','圆形地毯','Round rug',[.96,.96,.014]],['rugrectangle','rug','长方地毯','Rectangle rug',[1.5,.9,.014]],['computerkeyboard','small','电脑键盘（简约）','Keyboard',[.43,.15,.026]],['computerscreen','small','显示器（简约）','Monitor',[.52,.21,.45]],['televisionmodern','small','平板电视（简约）','Flat TV',[.85,.22,.53]],['kitchenfridgelarge','cabinet','双门冰箱（简约）','Fridge',[.72,.68,1.72]],['washer','cabinet','洗衣机（简约）','Washing machine',[.60,.60,.85]]
]
// A new item borrows the home's existing neutral finish palette. These
// defaults are applied only on creation, never to an existing saved item.
export const homePalette={table:'#e6e0d6',seat:'#b99b73',bench:'#e3d9c5',sofa:'#e8e2d6',bed:'#e7e1d6',cabinet:'#d8c7ad',rug:'#ded3be',plant:'#657f59',art:'#bba481',wallShelf:'#bb9d75',mirror:'#b6c2c2',small:'#c4ad8a',deskLamp:'#e8e1d2',floorLamp:'#e8e1d2',wallLamp:'#e8e1d2',ceilingLamp:'#eee8da'}
const assetPalette={desk:'#ece8df',deskcorner:'#e8e1d6',chair:'#c5a780',chairdesk:'#55524b',chairrounded:'#c9b08c',tablecoffee:'#c2a784',tableround:'#c2a784',sidetable:'#c5ad8b',stoolbarsquare:'#c9b591',bookcaseopen:'#eadfd0',bookcaseclosed:'#e8ddcb',cabinetbeddrawer:'#e9e4db',computerkeyboard:'#444747',computerscreen:'#3b3e40',televisionmodern:'#323537',kitchenfridgelarge:'#555654',washer:'#e9e8e3'}
export const downloadedCatalog=rows.map(([slug,type,name,en,size])=>({asset:'kenney-'+slug,type,name,en,size,style:'Kenney',color:assetPalette[slug]||homePalette[type]||TYPES[type][2]}))
export function catalogEntries(items,includeDownloaded=true){
 const basic=Object.entries(TYPES).filter(([type])=>!['fixture','counter'].includes(type))
   .map(([type,[name,size,color]])=>({type,name,size,color:homePalette[type]||color,style:'基本款'}))
 const home=items.filter(i=>category(i)==='电器').map(({type,name,asset,size,faces,foot,color})=>({type,name,asset,size,faces,foot,color,style:'家中款式'}))
 return [...(includeDownloaded?downloadedCatalog:[]),...basic,...home,...artCatalog]
}
export const catalogKey=e=>e.asset||'basic-'+e.type
export function applyCatalogTint(mesh,color,neutral=false){
 const name=mesh.material?.name||''
 if(neutral&&name.startsWith('protected-')){
  // The kit has a pink cushion on the bar stool and saturated wood trim.
  // New catalog models use the home's existing materials, not those accents.
  if(name==='protected-stoolbarsquare-carpet'){mesh.material.color.set('#e3d9c5');return true}
  if(/-wood$/.test(name)){mesh.material.color.set('#b99c77');return true}
 }
 if(!color||!name.startsWith('finish-'))return false
 mesh.material.color.set(color)
 // Keep the original visual distinction of a rug border.
 if(/carpetDarker$/i.test(mesh.material.name))mesh.material.color.multiplyScalar(.83)
 return true
}
export const catalogEnglish={...Object.fromEntries(rows.map(([_,__,name,en])=>[name,en])),...Object.fromEntries(artCatalog.map(e=>[e.name,e.en])),'艺术挂画':'Wall art','艺术摆件':'Decorative art'}
