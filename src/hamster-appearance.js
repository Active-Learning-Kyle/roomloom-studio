// Original fictional game appearance families; these are visual choices,
// not real hamster species classifications or animal breeding advice.
export const COATS=Object.freeze([
 {id:'gold',zh:'金黃',en:'Golden',name:'金豆',palette:['#c99354','#a97538','#f1dfca','#e0ad72']},
 {id:'white',zh:'雪白',en:'Snow white',name:'雪球',palette:['#eee9e1','#ddd7ce','#fff9ee','#f2e7dc']},
 {id:'gray',zh:'灰白',en:'Ash gray',name:'灰豆',palette:['#766c68','#4d4947','#e7dcd1','#a2958c']},
 {id:'black',zh:'墨黑',en:'Ink black',name:'墨墨',palette:['#34302f','#1e1d1d','#bab0a2','#77706d']},
 {id:'cream',zh:'奶油',en:'Cream',name:'奶糖',palette:['#e2c99c','#c7a879','#fff2d9','#eacda9']},
 {id:'cinnamon',zh:'肉桂棕',en:'Cinnamon',name:'栗子',palette:['#9e684b','#684332','#ead3b6','#c99170']},
 {id:'piebald',zh:'奶咖花斑',en:'Patchwork',name:'花花',palette:['#aa805e','#795d49','#fff3dd','#d8ba94']},
 {id:'silver',zh:'銀霧',en:'Silver mist',name:'銀豆',palette:['#a6aaa8','#737c7c','#f7efe4','#c7c5bb']},
 {id:'lavender',zh:'淡紫灰',en:'Lavender ash',name:'紫糖',palette:['#96909d','#69616e','#ebe4e1','#b9aeb5']},
 {id:'amber',zh:'琥珀金',en:'Amber',name:'琥珀',palette:['#bd8149','#87572f','#f0d5ad','#d49d5a']}
])
// 27 illustrated look presets. Names are intentionally retained as game
// labels; categories refer only to visual design, never temperament/species.
const look=(id,zh,en,group,defaultColor,defaultFur,width,length,ear,eye,size,pattern,extras={})=>({id,zh,en,group,defaultColor,defaultFur,width,length,ear,eye,size,pattern,...extras})
export const VARIETIES=Object.freeze([
 look('pudding','布丁','Pudding','soft','cream','short',1.09,.93,.87,1.03,.88,'pudding'),
 look('milktea','奶茶','Milk tea','soft','cream','short',1.03,.98,.92,1,.92,'tea'),
 look('silverfox','銀狐','Silver fox','soft','white','short',.99,.95,.82,1.02,.89,'silvercrest'),
 look('purple-dwarf','紫倉','Purple ash','soft','lavender','short',1.05,.94,.86,1,.88,'dorsal'),
 look('snowball','雪球','Snowball','soft','white','short',1.12,.88,.81,1.06,.87,'snow'),
 look('golden','黃金','Golden','classic-patterns','gold','short',1.02,1.02,.98,1,.98,'golden'),
 look('three-stripe','三線','Three stripes','classic-patterns','gray','short',1.03,.96,.89,1,.90,'triple'),
 look('one-stripe','一線','One stripe','classic-patterns','amber','short',.98,.99,.91,1,.90,'dorsal'),
 look('hades','冥王','Midnight','classic-patterns','black','short',.94,1.07,1.05,.98,1,'shadow'),
 look('golden-teddy','金絲熊','Golden teddy','classic-patterns','gold','short',1,1.10,1.10,1,1.05,'golden'),
 look('cow','奶牛','Cow patches','bear-patterns','black','short',1.04,1.01,1.02,1,1.02,'cow'),
 look('black-bear','黑熊','Black bear','bear-patterns','black','short',1.12,.97,1.08,.96,1.04,'darksolid'),
 look('amber','琥珀','Amber glow','bear-patterns','amber','short',.99,1.04,1.01,1,1,'amber'),
 look('chocolate','巧克力','Chocolate','bear-patterns','cinnamon','short',1.06,1,.94,.98,1,'chocolate'),
 look('spotted','花斑','Speckled','bear-patterns','gray','short',1.02,1.02,1.04,1.02,.99,'spots'),
 look('white-bear','白熊','White bear','bear-patterns','white','short',1.08,1.04,1.12,.98,1.05,'snow'),
 look('old-gent','老公公','Little gentleman','round-special','silver','short',1.08,.88,.73,1.10,.80,'brow'),
 look('old-lady','老婆婆','Little lady','round-special','white','short',1.10,.85,.73,1.09,.80,'pale-brow'),
 look('mouse-ball','鼠球','Round ball','round-special','gray','short',1.14,.82,.70,1.06,.85,'tea'),
 look('violet-coat','紫衣','Violet coat','round-special','lavender','short',1.10,.91,.78,.99,.90,'violet'),
 look('satin','緞毛','Satin','round-special','gold','long',1.00,1.07,.98,1,1.05,'satin',{sheen:true}),
 look('tricolor','天竺鼠紋','Tricolour hamster','round-special','cinnamon','long',1.04,1.08,1.02,1,1.04,'tricolor'),
 look('gongpo','公婆類','Cream-faced dwarf','small-fluff','gray','short',1.11,.88,.75,1.09,.82,'creamface'),
 look('black-belly','黑腹','Dark belly','small-fluff','gray','short',1.03,.98,.88,1.01,.92,'blackbelly'),
 look('longhair-bear','長毛熊','Long-haired bear','small-fluff','silver','long',1.10,1.04,.86,1,1.05,'longcrest'),
 look('shorttail-dwarf','短尾侏儒','Short-tail dwarf','small-fluff','cream','short',1.00,.85,.76,1.08,.79,'dwarf',{shortTail:true}),
 look('roborovski','羅伯羅夫斯基','Roborovski-style','small-fluff','amber','short',1.02,.83,.72,1.12,.78,'robo',{shortTail:true})
])
export const LOOK_GROUPS=Object.freeze([
 {id:'soft',zh:'柔和色系',en:'Soft shades'},{id:'classic-patterns',zh:'經典與線紋',en:'Classic & striped'},{id:'bear-patterns',zh:'熊系與花斑',en:'Teddy & patches'},{id:'round-special',zh:'圓耳與特色',en:'Round & special'},{id:'small-fluff',zh:'小型與蓬鬆',en:'Small & fluffy'},{id:'base',zh:'自訂基礎體型',en:'Custom base shapes'}
])
export const BREEDS=Object.freeze([...VARIETIES,
 {id:'classic',zh:'金絲熊風・自訂',en:'Classic teddy · custom',group:'base',width:1,length:1,ear:1,eye:1,size:1,pattern:'plain'},
 {id:'round',zh:'圓耳團子・自訂',en:'Round dumpling · custom',group:'base',width:1.08,length:.88,ear:.78,eye:1,size:1,pattern:'plain'},
 {id:'slender',zh:'絲絨長身・自訂',en:'Velvet longbody · custom',group:'base',width:.90,length:1.10,ear:1.10,eye:1,size:1,pattern:'plain'}
])
export const FURS=Object.freeze([{id:'short',zh:'細絨短毛',en:'Short velvet'},{id:'long',zh:'蓬鬆長毛',en:'Long fluff'}])
export const coatSpec=id=>COATS.find(c=>c.id===id)||COATS[2]
export const breedSpec=id=>BREEDS.find(c=>c.id===id)||BREEDS.find(c=>c.id==='classic')
export const furSpec=id=>FURS.find(c=>c.id===id)||FURS[0]
export const validAppearance=x=>!!x&&COATS.some(c=>c.id===x.color)&&BREEDS.some(c=>c.id===x.breed)&&FURS.some(c=>c.id===x.fur)
export function appearanceOf(x={}){return {color:coatSpec(x.color).id,breed:breedSpec(x.breed).id,fur:furSpec(x.fur).id}}
export const appearanceKey=x=>{const a=appearanceOf(x);return a.color+':'+a.breed+':'+a.fur}
const pick=(xs,r)=>xs[Math.max(0,Math.min(xs.length-1,Math.floor(r()*xs.length)))]
export function inheritAppearance(a,b,r=Math.random){
 const one=appearanceOf(a),two=appearanceOf(b),inherit=(key,options,mutation)=>r()<mutation?pick(options,r).id:pick([one[key],two[key]],r)
 return {color:inherit('color',COATS,.10),breed:inherit('breed',BREEDS,.06),fur:inherit('fur',FURS,.08)}
}
