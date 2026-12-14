import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// The surveyed bath wall is z=3.000. The item's existing position, dimensions,
// and 90deg rotation remain in the save. Model this assembly in the wall's
// world axes and transform back to that original selectable fixture anchor.
export const BATH_FIXTURE_ANCHOR=[2.49,1.5,3.09]
export const BATH_OLD_SHOWER_BOUNDS={min:[2.265,.681,3.006],max:[2.525,1.81,3.154]}
const V=(...p)=>new T.Vector3(...p)
const mat=(color,metalness=0,roughness=.4,extra={})=>new T.MeshStandardMaterial({color,metalness,roughness,...extra})
export function removeLegacyShowerFitting(root){
 // Survey GLBs merge the old shower rail/hose into a single, uniquely bounded
 // 753-vertex material primitive. Do not erase any wall/window/glass mesh.
 const old=[];root.traverse(o=>{if(!o.isMesh||o.geometry?.attributes?.position?.count!==753)return;o.geometry.computeBoundingBox();const b=o.geometry.boundingBox
  if([b.min.toArray(),b.max.toArray()].every((a,k)=>a.every((x,i)=>Math.abs(x-(k?BATH_OLD_SHOWER_BOUNDS.max:BATH_OLD_SHOWER_BOUNDS.min)[i])<.006)))old.push(o)})
 for(const mesh of old)mesh.removeFromParent();return old.length
}
// The reverse side of the living room AC body used to protrude 16 mm
// through the shared bathroom wall in the real GLB. Trim only that measured
// body primitive behind the wall; its living-room face stays untouched.
export function trimBathWallACBack(root){
 root.updateMatrixWorld(true);let count=0;const v=new T.Vector3()
 root.traverse(o=>{if(!o.isMesh||o.geometry?.attributes?.position?.count!==216)return;const b=new T.Box3().setFromObject(o),lo=[2.2265,1.719,2.774],hi=[2.7635,2.151,3.014]
  if(![b.min.toArray(),b.max.toArray()].every((a,k)=>a.every((x,i)=>Math.abs(x-(k?hi:lo)[i])<.005)))return
  const geo=o.geometry.clone(),p=geo.attributes.position,inv=o.matrixWorld.clone().invert()
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);if(v.z>2.994){v.z=2.994;v.applyMatrix4(inv);p.setXYZ(i,v.x,v.y,v.z)}}p.needsUpdate=true;geo.computeBoundingBox();geo.computeBoundingSphere();o.geometry=geo;count++
 });return count
}
export function bathShowerFixtureModel(){
 const root=new T.Group();root.name='bath-heater';const wall=new T.Group();wall.name='photo-matched bath fittings';wall.rotation.y=-Math.PI/2;root.add(wall)
 const A=BATH_FIXTURE_ANCHOR,P=(p)=>p.map((x,i)=>x-A[i])
 const white=mat('#eeeee8',.025,.28),back=mat('#cdcec7',.08,.45),black=mat('#161818',.12,.36),display=mat('#333b35',.01,.44),digits=mat('#c3dfba',0,.46,{emissive:'#88ab80',emissiveIntensity:.16}),chrome=mat('#c0c4c5',.91,.24),steel=mat('#858b8e',.87,.35),hose=mat('#5c6265',.78,.38),gun=mat('#32383b',.58,.38),nozzle=mat('#9ba19f',.05,.48),orange=mat('#d86122',0,.48),blue=mat('#244d85',.12,.48),pipe=mat('#cbd0c8',.02,.48),glass=mat('#b9c9c6',.05,.22,{transparent:true,opacity:.42,depthWrite:false}),bottle=mat('#252628',.02,.47),pink=mat('#ce848e',0,.64),brass=mat('#8a7458',.78,.47)
 function add(name,geometry,m,p,parent=wall){const o=new T.Mesh(geometry,m);o.name=name;o.position.set(...P(p));parent.add(o);return o}
 function box(name,p,size,m,r=.003){return add(name,new RoundedBoxGeometry(...size,3,Math.min(r,...size.map(x=>x/2-.0001))),m,p)}
 function cyl(name,p,r1,r2,len,m,axis='y',n=20){const o=add(name,new T.CylinderGeometry(r1,r2,len,n),m,p);if(axis==='z')o.rotation.x=Math.PI/2;else if(axis==='x')o.rotation.z=Math.PI/2;return o}
 function sphere(name,p,r,m){return add(name,new T.SphereGeometry(r,16,10),m,p)}
 function tube(name,pts,r,m,steps=48){const curve=new T.CatmullRomCurve3(pts.map(p=>V(...P(p))));const o=new T.Mesh(new T.TubeGeometry(curve,steps,r,10,false),m);o.name=name;wall.add(o);return curve}
 function ribbed(name,pts,r){const curve=tube(name,pts,r,hose,72),length=curve.getLength();const num=Math.ceil(length/.009),geom=new T.TorusGeometry(r*.99,.0017,5,10),rings=new T.InstancedMesh(geom,chrome,num);rings.name=name+' corrugations';const temp=new T.Object3D(),axis=V(0,0,1);for(let i=0;i<num;i++){const u=(i+.5)/num;temp.position.copy(curve.getPointAt(u));temp.quaternion.setFromUnitVectors(axis,curve.getTangentAt(u).normalize());temp.updateMatrix();rings.setMatrixAt(i,temp.matrix)}rings.instanceMatrix.needsUpdate=true;wall.add(rings);return curve}
 // Photo: slim cream-white instantaneous heater, radiused corners, black
 // lower control strip. No private service sticker, QR code or serial number.
 box('heater back housing',[2.49,1.923,3.046],[.262,.412,.082],back,.014)
 box('heater white rounded front',[2.49,1.927,3.089],[.26,.408,.102],white,.018)
 box('black recessed control window',[2.49,1.783,3.141],[.205,.067,.004],black,.007)
 box('subtle digital display',[2.49,1.790,3.144],[.079,.033,.003],display,.002)
 const seg=[[-.007,.013,.012,.002],[.0,.007,.002,.010],[.0,-.007,.002,.010],[-.007,-.013,.012,.002],[-.014,-.007,.002,.010],[-.014,.007,.002,.010],[-.007,0,.012,.002]]
 for(const [x,active] of [[2.482,[0,1,2,3,6]],[2.506,[0,1,2,3,4,5,6]]])for(const k of active){const [dx,dy,w,h]=seg[k];box('display segment',[x+dx,1.792+dy*.65,3.146],[w,h*.75,.0013],digits,.0004)}
 for(let j=0;j<5;j++)cyl('heater touch button',[2.441+j*.0245,1.759,3.144],.0042,.0042,.0016,back,'z',12)
 box('small manufacturer badge',[2.49,2.067,3.140],[.052,.012,.0018],mat('#52647b',0,.56),.0007)
 // electrical junction at the right and visible short orange cable loop.
 box('white electrical wall box',[2.684,1.741,3.035],[.098,.10,.050],white,.008)
 for(const x of [2.650,2.717])cyl('box screw',[x,1.74,3.061],.0025,.0025,.002,steel,'z',8)
 tube('orange supply cable',[[2.59,1.727,3.086],[2.61,1.672,3.091],[2.665,1.664,3.08],[2.699,1.707,3.058],[2.699,1.69,3.052]],.006,orange,24)
 // Twin heater outlets, chrome fittings, water inlet, wall clips and valve.
 for(const x of [2.43,2.54]){cyl('metal heater outlet',[x,1.713,3.09],.012,.012,.025,chrome);cyl('hex union',[x,1.696,3.09],.014,.014,.015,steel,'y',6)}
 cyl('heater circular inlet control',[2.54,1.693,3.113],.019,.019,.017,back,'z',20)
 ribbed('heater inlet corrugated connector',[[2.54,1.680,3.091],[2.55,1.56,3.096],[2.59,1.41,3.085],[2.602,1.32,3.067]],.007)
 cyl('inlet brass coupling',[2.602,1.304,3.067],.012,.012,.027,brass,'y',6)
 cyl('white inlet pipe',[2.602,1.177,3.060],.008,.008,.232,pipe)
 for(const y of [1.25,1.086]){box('pipe retaining strap',[2.602,y,3.053],[.032,.009,.018],chrome,.003);box('pipe wall clip',[2.602,y,3.021],[.029,.012,.041],steel,.003)}
 tube('lower L-shaped shutoff pipe',[[2.602,1.064,3.06],[2.602,1.034,3.06],[2.626,1.019,3.058],[2.689,1.019,3.039],[2.704,1.019,3.018]],.011,brass,22)
 cyl('shutoff valve union',[2.665,1.019,3.05],.016,.016,.024,chrome,'x',6)
 box('blue shutoff lever',[2.665,.978,3.069],[.014,.079,.012],blue,.005)
 cyl('wall valve escutcheon',[2.704,1.019,3.014],.026,.026,.012,chrome,'z')
 // Round chrome riser rail, side wall brackets, adjustable collar and a
 // graphite round handheld head with three rings of real nozzle detail.
 const railX=2.175
 for(const y of [1.078,1.776]){cyl('round rail wall escutcheon',[railX,y,3.014],.026,.026,.018,chrome,'z');cyl('rail standoff',[railX,y,3.054],.013,.013,.074,chrome,'z');sphere('rounded rail support cap',[railX,y,3.086],.018,chrome)}
 cyl('vertical adjustable shower rail',[railX,1.427,3.082],.012,.012,.70,chrome)
 cyl('slider collar',[railX,1.317,3.082],.021,.021,.055,steel)
 cyl('handset sliding holder',[railX-.014,1.319,3.115],.019,.019,.061,chrome,'x')
 cyl('graphite shower handle',[railX-.019,1.420,3.126],.015,.013,.205,gun,'y',20)
 sphere('handset bend',[railX-.019,1.523,3.128],.019,gun)
 cyl('round shower back',[railX-.019,1.574,3.13],.055,.052,.026,gun,'z',36)
 cyl('flat circular spray plate',[railX-.019,1.574,3.145],.050,.050,.004,black,'z',36)
 for(const [radius,count] of [[.014,8],[.028,13],[.042,20]])for(let j=0;j<count;j++){const t=j*2*Math.PI/count;const x=railX-.019+Math.cos(t)*radius,y=1.574+Math.sin(t)*radius;cyl('spray nozzle',[x,y,3.148],.0022,.0022,.0021,nozzle,'z',8)}
 cyl('central spray selector',[railX-.019,1.574,3.148],.008,.008,.002,gun,'z',18)
 cyl('handle selector button',[railX-.019,1.477,3.143],.0055,.0055,.003,black,'z',12)
 cyl('handset hose coupling',[railX-.019,1.303,3.126],.01,.01,.025,chrome,'y',16)
 ribbed('hand shower U-shaped flexible hose',[[railX-.019,1.29,3.126],[2.157,1.04,3.127],[2.165,.72,3.132],[2.183,.51,3.13],[2.24,.441,3.134],[2.318,.455,3.126],[2.372,.55,3.111],[2.408,.80,3.107],[2.424,1.19,3.097],[2.43,1.686,3.09]],.0078)
 // The shelf is attached just below the slider on the rail's left. Small
 // pump bottle and tube fit inside, rather than floating outside its bounds.
 box('shower shelf chrome support',[2.085,1.157,3.087],[.167,.020,.065],steel,.008)
 box('shower shelf translucent rounded tray',[2.084,1.166,3.111],[.181,.018,.118],glass,.008)
 box('shower shelf front rim',[2.084,1.178,3.164],[.176,.013,.009],glass,.003)
 for(const x of [1.998,2.171])box('shelf side rim',[x,1.178,3.112],[.012,.013,.104],glass,.003)
 cyl('dark shampoo pump bottle',[2.055,1.246,3.109],.038,.036,.145,bottle,'y',24)
 cyl('pink paper label',[2.055,1.246,3.109],.0384,.0384,.056,pink,'y',24)
 cyl('shampoo bottle shoulder',[2.055,1.323,3.109],.020,.035,.026,bottle,'y',24)
 cyl('pump neck',[2.055,1.349,3.109],.011,.011,.028,black)
 box('small pump top',[2.067,1.368,3.109],[.049,.008,.019],black,.004)
 cyl('little translucent tube on shelf',[2.128,1.181,3.112],.013,.013,.060,glass,'z',16)
 cyl('tube cap',[2.128,1.181,3.144],.012,.012,.007,pipe,'z',16)
 // All fittings are static. Batch by material (keep ribbed hoses instanced)
 // so detailed nozzles and trim do not add a hundred draw calls on mobile.
 const groups=new Map();root.userData.partNames=[]
 for(const o of [...wall.children]){root.userData.partNames.push(o.name);if(!o.isMesh||o.isInstancedMesh)continue;o.updateMatrix();const geo=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix);if(!groups.has(o.material))groups.set(o.material,[]);groups.get(o.material).push(geo);o.removeFromParent();o.geometry.dispose()}
 for(const [material,geometries] of groups){const combined=mergeGeometries(geometries);if(!combined)throw Error('Bath fixture material batch failed');const mesh=new T.Mesh(combined,material);mesh.name='bath static fitting batch';wall.add(mesh);for(const g of geometries)g.dispose()}
 return root
}
