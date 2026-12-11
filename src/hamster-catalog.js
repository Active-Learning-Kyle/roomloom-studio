// Virtual modular habitat. Geometry footprints and navigation use the same data.
export const CATALOG={
 cage:{zh:'籠子',en:'Enclosure',styles:['奶油全景','原木小屋','鼠鼠樂園'],english:['Panoramic cream','Natural oak','Sage playhouse']},
 bedding:{zh:'墊料',en:'Bedding',styles:['紙絮','淺色木屑','亞麻纖維'],english:['Paper fluff','Aspen flakes','Hemp fibres']},
 house:{zh:'小屋',en:'Shelter',styles:['拱門小屋','蘑菇小屋','奶油城堡'],english:['Arch cottage','Mushroom hide','Cream castle'],half:.067,depth:.041,anchor:[.055,-.09]},
 wheel:{zh:'跑輪',en:'Wheel',styles:['奶油風','鼠尾草綠','暖原木'],english:['Cream','Sage','Natural oak'],half:.081,depth:.035,anchor:[-.14,-.10]},
 facility:{zh:'設施',en:'Play',styles:['木質坡道','探索隧道','觀景平台'],english:['Oak ramp','Connected tunnel','Lookout deck'],anchor:[0,.068],fixed:true},
 sand:{zh:'沙浴',en:'Digging',styles:['核桃色顆粒','淺色浴沙','暖砂小盆'],english:['Walnut-tone granules','Pale sand','Warm sand'],half:.043,depth:.037,anchor:[.133,.067]},
 food:{zh:'食盆',en:'Food bowl',styles:['奶油陶瓷','鼠尾草綠','淺莓陶瓷'],english:['Cream ceramic','Sage ceramic','Rose ceramic']},
 water:{zh:'水壺',en:'Water bottle',styles:['奶油白','鼠尾草綠','淺莓色'],english:['Cream','Sage','Rose']}
}
export const MODULES=['house','wheel','facility','sand'];
export const initialCatalog=()=>({version:1,bedding:0,food:0,water:0,items:{}})
export const styleIndex=v=>Number.isInteger(v)&&v>=0&&v<3?v:0
export function copyCatalog(c){if(!c||c.version!==1)return null;return {version:1,bedding:styleIndex(c.bedding),food:styleIndex(c.food),water:styleIndex(c.water),items:Object.fromEntries(MODULES.filter(id=>c.items?.[id]&&Number.isFinite(c.items[id].x)&&Number.isFinite(c.items[id].z)).map(id=>[id,{x:c.items[id].x,z:c.items[id].z,style:styleIndex(c.items[id].style),...(turnIndex(c.items[id].turn)>0?{turn:turnIndex(c.items[id].turn)}:{})}]))}}
export const customLayout=l=>!!l?.catalog
export const hasFeature=(l,id)=>!customLayout(l)||!!l.catalog.items[id]
export const hasTube=l=>!customLayout(l)
export const customTunnel=l=>customLayout(l)&&l.catalog.items.facility?.style===1?l.catalog.items.facility:null
export const facilityAnchor=style=>style===1?[.123,.065]:CATALOG.facility.anchor
export const tunnelWalls=p=>[-1,1].map(sign=>({name:'custom tunnel '+(sign<0?'north':'south'),x:[p.x-.047,p.x+.047],z:[p.z+sign*.035-.002,p.z+sign*.035+.002]}))
export const hasTerrace=l=>!customLayout(l)||[0,2].includes(l.catalog.items.facility?.style)
export const modulePoint=(l,id)=>l.catalog?.items[id]||{x:CATALOG[id].anchor[0],z:CATALOG[id].anchor[1],style:0}
export const turnIndex=n=>Number.isInteger(n)?((n%4)+4)%4:0
export const moduleYaw=p=>turnIndex(p?.turn)*Math.PI/2
export const rotatedPoint=(p,x,z)=>{const a=moduleYaw(p);return {x:p.x+x*Math.cos(a)+z*Math.sin(a),z:p.z-x*Math.sin(a)+z*Math.cos(a)}}
export const moduleBox=(id,p)=>{let s=CATALOG[id],turn=turnIndex(p.turn)%2,h=turn?s.depth:s.half,d=turn?s.half:s.depth;return {name:id==='house'?'wood hide':id==='wheel'?'wheel stand':id,x:[p.x-h,p.x+h],z:[p.z-d,p.z+d]}}
