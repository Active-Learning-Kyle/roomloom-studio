// Original decorative designs, generated locally. No licensed-art image,
// personal photo, or network image is embedded in the collection.
const wall=[
 ['dunes','奶油沙丘','Cream dunes','landscape',[.58,.035,.42],['#f4ead8','#d9b88c','#b98d69','#8b7760']],
 ['mist','晨雾远山','Morning mist','ink',[.65,.038,.42],['#ece9e0','#c1c5be','#85938d','#65736c']],
 ['seaside','海边微风','Coastal breeze','wave',[.62,.035,.43],['#e8e9df','#afc1bd','#718f97','#d2ba94']],
 ['sun','落日丘陵','Sunset hills','landscape',[.46,.035,.58],['#f0e2c9','#d6ad84','#b67555','#8b746b']],
 ['olive','橄榄枝线描','Olive stems','botanical',[.38,.032,.56],['#f4eee0','#7f8a69','#a4ab86','#ad967a']],
 ['ginkgo','银杏叶','Ginkgo leaves','ginkgo',[.42,.032,.54],['#f1e7d6','#c4a267','#d6bc86','#8b775c']],
 ['fern','蕨叶标本','Fern study','fern',[.37,.032,.54],['#ede9d9','#768465','#9ca77b','#605e49']],
 ['blossom','白山茶花','White camellia','floral',[.47,.035,.47],['#e8ded1','#f9f4e4','#b7a07a','#83906d']],
 ['vase','陶罐静物','Ceramic still life','still',[.44,.034,.56],['#eee4d4','#c2a583','#bbaa8e','#727c61']],
 ['fruit','柚子静物','Citrus still life','still',[.51,.035,.44],['#eee5d6','#cfaa65','#b38a62','#7e8368']],
 ['moon','月亮与云','Moon above clouds','ink',[.5,.035,.5],['#ebe8df','#bebfc1','#788783','#d2b991']],
 ['arches','圆拱几何','Warm arches','abstract',[.43,.032,.57],['#f4eee1','#c9a981','#b58c6a','#dbd0bd']],
 ['shapes','柔和色块','Soft geometry','abstract',[.47,.035,.47],['#eee5d5','#beab90','#a3ada3','#d5bd9c']],
 ['ink-line','单线人物','Continuous line','line',[.38,.032,.55],['#f5efe4','#685346','#baa78c','#ddd1be']],
 ['sand','沙纹肌理','Sand textures','texture',[.52,.034,.52],['#eee4d4','#cfbca0','#ae9a80','#f7efe2']],
 ['woven','手织菱格','Woven diamond','weave',[.38,.035,.54],['#e4d5bc','#8d8167','#ba9d75','#ede3cd']],
 ['blue-grid','雾霾蓝棋格','Blue-grey check','weave',[.45,.03,.45],['#ede9df','#9baeb0','#bac4bf','#d2bd9c']],
 ['grand-mountain','水墨山水','Ink mountains','ink',[.72,.038,.39],['#efece2','#b5b8ae','#737e72','#404d49']],
 ['window','窗边光影','Window light','architecture',[.45,.032,.57],['#f0e6d7','#c4a987','#b3bcad','#776b5a']],
 ['cafe','街角咖啡馆','Quiet café','architecture',[.52,.035,.43],['#e9e0d2','#bba28a','#a3b0a6','#796b5b']],
 ['wave','潮汐线','Tidal lines','wave',[.65,.036,.40],['#f1e8d6','#c1c6bd','#879e9b','#657c80']],
 ['leaf','抽象绿叶','Abstract leaves','botanical',[.50,.035,.50],['#f1e8d5','#8d9b7c','#b3ba94','#ad9374']],
 ['terrace','远方梯田','Terrace landscape','landscape',[.60,.035,.39],['#eee4d0','#bcae83','#8e9a7b','#788064']],
 ['ribbon','流动线条','Flowing ribbon','line',[.44,.032,.56],['#eee6d9','#9d8366','#bfb19a','#d6cbbb']]
]
const objects=[
 ['vase-ribbed','竖纹陶瓷花瓶','Ribbed ceramic vase','ribbed',[.19,.19,.34],'#e8dfd0'],
 ['vase-round','圆肚奶油花瓶','Round cream vase','round',[.24,.24,.25],'#e9e1d2'],
 ['vase-blue','雾蓝陶瓷瓶','Blue-grey vase','bottle',[.16,.16,.31],'#9caeaf'],
 ['vase-taupe','暖灰长颈花瓶','Taupe bottle vase','bottle',[.16,.16,.38],'#b8a58f'],
 ['amphora','双耳陶罐','Two-handle amphora','amphora',[.26,.20,.31],'#d4bea2'],
 ['bowl','浅木装饰碗','Wooden decorative bowl','bowl',[.29,.29,.09],'#b99a73'],
 ['arch','奶油拱形雕塑','Cream arch sculpture','arch',[.23,.10,.26],'#e5d9c5'],
 ['arch-double','双拱桌面雕塑','Double arch sculpture','doubleArch',[.28,.12,.25],'#c6b297'],
 ['knot','陶瓷绳结','Ceramic knot','knot',[.22,.19,.20],'#d9c9b4'],
 ['rings','交错圆环雕塑','Interlocking rings','rings',[.26,.18,.28],'#c1a67f'],
 ['pebbles','叠石艺术摆件','Stacked pebbles','pebbles',[.17,.17,.28],'#cebda7'],
 ['sphere','石质球体摆件','Stone spheres','spheres',[.27,.16,.20],'#b9bdb4'],
 ['cone','几何立体摆件','Geometric sculpture','geometric',[.22,.17,.22],'#c9b89f'],
 ['candle','陶瓷烛台','Ceramic candle holder','candle',[.14,.14,.24],'#d5c7b3'],
 ['tray','椭圆陶瓷托盘','Oval ceramic tray','tray',[.31,.19,.05],'#e6dfd0'],
 ['bookend','拱门书挡','Arch bookend','bookend',[.18,.15,.21],'#bda98b']
]
export const artSpecs=Object.fromEntries(wall.map(([slug,name,en,theme,size,palette],k)=>['artwork-'+slug,{asset:'artwork-'+slug,type:'art',name,en,theme,size,palette,index:k,color:k%5===0?'#987d5e':k%5===1?'#e2d7c5':'#c1a583',style:'艺术挂画'}]).concat(objects.map(([slug,name,en,shape,size,color],k)=>['artwork-'+slug,{asset:'artwork-'+slug,type:'small',name,en,shape,size,color,index:k,style:'艺术摆件'}])))
export const artCatalog=Object.values(artSpecs)
