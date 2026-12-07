import * as T from 'three'
import {artSpecs} from './art-catalog.js'
const textures=new Map()
const hash=(x)=>{const n=Math.sin(x*127.13+57.1)*43758.5453;return n-Math.floor(n)}
function paint(spec){
 if(textures.has(spec.asset))return textures.get(spec.asset)
 const cv=document.createElement('canvas');cv.height=512;cv.width=Math.max(310,Math.min(760,Math.round(512*spec.size[0]/spec.size[2])))
 const c=cv.getContext('2d'),W=cv.width,H=cv.height,[bg,a,b,d]=spec.palette,k=spec.index
 c.fillStyle=bg;c.fillRect(0,0,W,H)
 c.scale(W/1000,H/1000)
 const path=(color,points)=>{c.fillStyle=color;c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.closePath();c.fill()}
 const oval=(color,x,y,rx,ry,angle=0)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);c.fill()}
 const stroke=(color,width,fn)=>{c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();fn(c);c.stroke()}
 const hill=(color,base,amp,phase)=>{c.fillStyle=color;c.beginPath();c.moveTo(0,1000);c.lineTo(0,base);for(let x=0;x<=1010;x+=12)c.lineTo(x,base+Math.sin(x/225+phase)*amp+Math.sin(x/95+phase*.42)*amp*.23);c.lineTo(1000,1000);c.closePath();c.fill()}
 switch(spec.theme){
  case 'landscape':
    oval(a,220+(k*141)%630,215,95,95);hill(a,510,105,k*.41);hill(b,650,110,k*.62+2);hill(d,805,75,k*.33+4)
    stroke(bg,5,p=>{p.moveTo(0,850);p.bezierCurveTo(310,760,460,920,1000,850)})
    break
  case 'ink':
    oval(a,730,210,73,73);for(let j=0;j<4;j++){const base=480+j*106,col=[a,b,d,b][j];path(col,[[0,1000],[0,base+75],[110,base-70],[240,base+8],[400,base-120],[510,base+30],[700,base-80],[850,base+20],[1000,base-55],[1000,1000]])}
    c.globalAlpha=.28;hill(bg,780,30,k);c.globalAlpha=1;break
  case 'wave':
    for(let j=0;j<5;j++)hill([a,b,d,b,a][j],370+j*133,90-j*9,k*.25+j*1.6)
    for(let j=0;j<5;j++)stroke(bg,4,p=>{let y=560+j*75;p.moveTo(0,y);p.bezierCurveTo(360,y-150,630,y+125,1000,y-20)})
    break
  case 'abstract':
    oval(d,690,260,170,170);c.fillStyle=a;c.beginPath();c.moveTo(190,890);c.lineTo(190,435);c.arc(420,435,230,Math.PI,0);c.lineTo(650,890);c.fill()
    c.fillStyle=bg;c.beginPath();c.moveTo(280,890);c.lineTo(280,470);c.arc(420,470,140,Math.PI,0);c.lineTo(560,890);c.fill()
    oval(b,720,690,175,175);path(d,[[110,750],[245,620],[390,750],[245,875]])
    break
  case 'botanical':case 'ginkgo':case 'fern': {
    for(let j=0;j<3;j++){const end=180+j*105,ox=490+j*40,ex=250+j*225
     stroke(d,9,p=>{p.moveTo(500,865);p.quadraticCurveTo(ox,460,ex,end)})
     for(let m=0;m<6;m++){const t=.16+m*.125,x=500+(ex-500)*t,y=865+(end-865)*t,ang=(j-1)*.6
      for(const side of [-1,1]){const lx=x+side*(73+12*m),ly=y-35
       if(spec.theme==='ginkgo'){c.fillStyle=m%2?a:b;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(lx-28,ly+12,lx-74,ly-52);c.arc(lx,ly-52,74,Math.PI,0);c.quadraticCurveTo(lx+26,ly+20,x,y);c.fill()}
       else{oval(m%2?a:b,lx,ly,spec.theme==='fern'?72:105,spec.theme==='fern'?24:42,side*.48+ang);stroke(d,2,p=>{p.moveTo(x,y);p.lineTo(lx,ly)})}
      }
     }
    }break}
  case 'floral':
    for(let j=0;j<7;j++){const x=145+hash(k*31+j)*710,y=160+hash(k*97+j)*650,sz=75+hash(j+100)*45;stroke(d,7,p=>{p.moveTo(510,940);p.quadraticCurveTo(x,720,x,y)})
     oval(d,x+45,y+100,90,30,-.5)
     for(let m=0;m<7;m++){const ang=m*Math.PI*2/7;oval(a,x+Math.cos(ang)*sz*.58,y+Math.sin(ang)*sz*.58,sz*.65,sz*.40,ang)}
     oval(b,x,y,sz*.29,sz*.29)
    }break
  case 'still':
    path(d,[[0,780],[1000,780],[1000,1000],[0,1000]])
    oval(b,490,798,250,52);c.fillStyle=a;c.beginPath();c.moveTo(390,430);c.quadraticCurveTo(210,650,380,800);c.quadraticCurveTo(500,850,630,800);c.quadraticCurveTo(790,650,610,430);c.closePath();c.fill()
    oval(b,500,430,110,28);for(let j=0;j<5;j++){const x=280+j*110,y=160+(j%2)*86;stroke(d,7,p=>{p.moveTo(500,430);p.quadraticCurveTo(x,340,x,y)});oval(d,x,y,62,28,(j-2)*.5)}
    if(k%2){for(let j=0;j<3;j++)oval(a,690+j*72,790-j*14,52,50)}
    break
  case 'line':
    stroke(a,13,p=>{p.moveTo(140,820);p.bezierCurveTo(530,940,745,790,635,565);p.bezierCurveTo(575,465,465,495,420,407);p.bezierCurveTo(365,272,565,180,650,277);p.bezierCurveTo(840,500,365,805,245,560);p.bezierCurveTo(185,440,330,415,440,490);p.bezierCurveTo(625,610,765,723,865,780)})
    oval(b,250,230,67,67);break
  case 'texture':
    for(let j=0;j<14;j++)stroke([a,b,d][j%3],22+(j%4)*4,p=>{let y=70+j*65;p.moveTo(-20,y);p.bezierCurveTo(190,y-95,680,y+80,1020,y-20)})
    break
  case 'weave':
    for(let y=0;y<8;y++)for(let x=0;x<7;x++){
     const X=20+x*150,Y=10+y*140
     if(k%2){c.fillStyle=[a,b,bg,d][(x+y*2)%4];c.fillRect(X,Y,145,135)}
     else{path((x+y)%2?a:b,[[X+65,Y],[X+135,Y+65],[X+65,Y+130],[X,Y+65]]);path(bg,[[X+65,Y+30],[X+105,Y+65],[X+65,Y+100],[X+25,Y+65]])}
    }break
  case 'architecture':
    path(a,[[140,200],[750,200],[750,820],[140,820]]);path(b,[[650,190],[900,320],[900,900],[650,820]])
    c.fillStyle=bg;c.beginPath();c.moveTo(260,750);c.lineTo(260,430);c.arc(445,430,185,Math.PI,0);c.lineTo(630,750);c.fill()
    c.fillStyle=d;c.fillRect(435,260,14,490);c.fillRect(260,493,370,14);path(d,[[0,1000],[260,750],[630,750],[1000,1000]])
    oval(a,710,780,80,38);break
 }
 // Subtle deterministic paper speckle: original texture, no external imagery.
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=.12
 for(let i=0;i<3600;i++){c.fillStyle=i%2?'#ffffff':'#695d49';c.fillRect(hash(i*7+k*101)*W,hash(i*11+27+k)*H,1.2,1.2)}
 c.globalAlpha=1
 const texture=new T.CanvasTexture(cv);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;textures.set(spec.asset,texture);return texture
}
export function makeArtModel(item){
 const spec=artSpecs[item.asset];if(!spec)return null
 const g=new T.Group(),tone=item.color||spec.color,material=new T.MeshStandardMaterial({color:tone,roughness:.67})
 function mesh(geo,x,y,z,mat=material){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m}
 const block=(w,h,d,x,y,z,mat)=>mesh(new T.BoxGeometry(w,h,d),x,y,z,mat)
 const ell=(x,y,z,w,h,d,mat)=>{const o=mesh(new T.SphereGeometry(.5,24,16),x,y,z,mat);o.scale.set(w,h,d);return o}
 const lathe=(pts,sy=1)=>{const o=mesh(new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),48),0,0,0);o.scale.y=sy;return o}
 const torus=(radius,tube,x,y,z,angle=0,arc=Math.PI*2)=>{const m=mesh(new T.TorusGeometry(radius,tube,12,42,arc),x,y,z);m.rotation.z=angle;return m}
 if(spec.type==='art'){
  const backing=new T.MeshStandardMaterial({color:'#eae1d2',roughness:.92}),paper=new T.MeshStandardMaterial({map:paint(spec),color:'#ffffff',roughness:.95})
  block(1,1,.55,0,.5,-.15,backing)
  block(.045,1,1,-.4775,.5,0);block(.045,1,1,.4775,.5,0)
  block(.91,.045,1,0,.0225,0);block(.91,.045,1,0,.9775,0)
  block(.91,.91,.20,0,.5,.31,backing)
  mesh(new T.PlaneGeometry(.81,.81),0,.5,.46,paper)
 }else switch(spec.shape){
  case 'ribbed':case 'round':case 'bottle':case 'amphora':{
   const p=spec.shape==='round'?[[0,0],[.22,0],[.37,.10],[.48,.37],[.43,.60],[.25,.84],[.24,.98],[.19,1],[.17,.9],[.20,.82],[.29,.60],[.14,.12],[0,.09]]:
     spec.shape==='bottle'?[[0,0],[.22,0],[.42,.08],[.42,.53],[.26,.68],[.14,.75],[.14,.99],[.10,.99],[.10,.73],[.20,.63],[.33,.50],[.12,.07],[0,.07]]:
     [[0,0],[.21,0],[.36,.12],[.43,.51],[.35,.74],[.24,.95],[.25,1],[.19,1],[.19,.90],[.29,.70],[.30,.50],[.12,.07],[0,.07]]
   lathe(p)
   if(spec.shape==='ribbed')for(let m=0;m<24;m++){const a=m*Math.PI/12;const rib=mesh(new T.CylinderGeometry(.013,.013,.47,8),Math.cos(a)*.405,.43,Math.sin(a)*.405);rib.scale.y=.86}
   if(spec.shape==='amphora'){torus(.19,.043,-.37,.60,0);torus(.19,.043,.37,.60,0)}break}
  case 'bowl':case 'tray':lathe([[0,0],[.28,0],[.43,.04],[.50,.16],[.47,.18],[.38,.09],[0,.05]]);break
  case 'arch':case 'doubleArch':case 'bookend':{const n=spec.shape==='doubleArch'?2:1
   for(let q=0;q<n;q++){const x=n===1?0:(q-.5)*.48,scale=n===1?1:.66;torus(.28*scale,.085*scale,x,.53,0,0,Math.PI);block(.17*scale,.53,.16,x-.28*scale,.265,0);block(.17*scale,.53,.16,x+.28*scale,.265,0)}
   if(spec.shape==='bookend')block(.7,.06,.55,0,.03,0);break}
  case 'knot':{const curve=new T.Curve();curve.getPoint=t=>{const a=t*2*Math.PI;return new T.Vector3((.26+.10*Math.cos(3*a))*Math.cos(2*a),.49+.12*Math.sin(3*a),(.26+.10*Math.cos(3*a))*Math.sin(2*a))};mesh(new T.TubeGeometry(curve,96,.075,12,true),0,0,0);break}
  case 'rings':{torus(.28,.075,-.14,.44,0,.35);const o=torus(.25,.075,.17,.57,0,-.5);o.rotation.y=1.05;block(.68,.055,.34,0,.0275,0);break}
  case 'pebbles':for(let j=0;j<4;j++)ell((j%2-.5)*.08,.11+j*.20,0,.74-j*.12,.25,.61-j*.09,new T.MeshStandardMaterial({color:new T.Color(tone).multiplyScalar(1-j*.07),roughness:.86}));break
  case 'spheres':ell(-.22,.22,0,.45,.45,.45);ell(.22,.27,0,.52,.52,.52);ell(.10,.64,0,.26,.26,.26);break
  case 'geometric':mesh(new T.ConeGeometry(.23,.70,4),-.22,.35,0);mesh(new T.DodecahedronGeometry(.24),.23,.25,0);block(.68,.06,.34,0,.03,0);break
  case 'candle':lathe([[0,0],[.34,0],[.36,.08],[.16,.14],[.12,.67],[.34,.76],[.32,.82],[.20,.82],[.17,.76],[0,.76]]);mesh(new T.CylinderGeometry(.12,.12,.24,20),0,.89,0,new T.MeshStandardMaterial({color:'#f2eddf'}));break
 }
 // The editor multiplies this unit-sized geometry by the entered dimensions.
 g.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(g),dim=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3())
 const normalized=new T.Group();g.position.set(-center.x,-bounds.min.y,-center.z);normalized.add(g)
 const root=new T.Group();normalized.scale.set(1/Math.max(.001,dim.x),1/Math.max(.001,dim.y),1/Math.max(.001,dim.z));root.add(normalized)
 return root
}
