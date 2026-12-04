import * as T from 'three';
export function model(item){
 const g=new T.Group(),tone=item.color||'#bb9a77';
 const material=c=>new T.MeshStandardMaterial({color:c,roughness:.68});
 function solid(geo,c,x,y,z){const o=new T.Mesh(geo,material(c));o.position.set(x,y,z);g.add(o);return o}
 const box=(w,h,d,x,y,z,c=tone)=>solid(new T.BoxGeometry(w,h,d),c,x,y,z);
 const tube=(top,bot,h,x,y,z,c=tone)=>solid(new T.CylinderGeometry(top,bot,h,28),c,x,y,z);
 const ell=(w,h,d,x,y,z,c)=>{const o=solid(new T.SphereGeometry(.5,20,14),c,x,y,z);o.scale.set(w,h,d);return o};
 const legs=(y,h=.75)=>{for(const x of [-.41,.41])for(const z of [-.40,.40])box(.065,h,.065,x,y,z,'#786754')};
 if(item.profile?.length){const shape=new T.Shape();item.profile.forEach(([x,y],idx)=>idx?shape.lineTo(x-.5,1-y):shape.moveTo(x-.5,1-y));shape.closePath();solid(new T.ExtrudeGeometry(shape,{depth:.92,bevelEnabled:true,bevelSize:.027,bevelThickness:.035,bevelSegments:2}),tone,0,0,-.46)}
 else switch(item.type){
 case 'table':legs(.44,.88);box(1,.09,1,0,.95,0);break;
 case 'seat':legs(.22,.44);box(.95,.12,.95,0,.48,0);box(.93,.49,.11,0,.75,-.39);break;
 case 'bench':box(.96,.79,.95,0,.4,0);box(1,.18,1,0,.9,0,'#bfae98');break;
 case 'sofa':box(.97,.26,.96,0,.22,0);box(.98,.61,.18,0,.68,-.4);for(const x of [-.45,.45])box(.1,.48,.84,x,.51,.04);for(const x of [-.21,.21])box(.40,.15,.7,x,.43,.08);break;
 case 'bed':box(.99,.39,1,0,.22,0,'#756d61');box(1,.26,.98,0,.52,0);box(.99,.9,.055,0,.54,-.47,'#827a70');break;
 case 'cabinet':box(1,.97,.94,0,.49,0);for(const x of [-.25,.25]){box(.485,.91,.04,x,.5,.48);box(.025,.14,.03,x*.25,.56,.51,'#615e57')}break;
 case 'plant':tube(.26,.20,.34,0,.17,0,'#b77c60');for(let k=0;k<13;k++){const a=k*2.4,rad=.12+(k%3)*.06;const leaf=ell(.22,.52,.12,rad*Math.cos(a),.62+(k%4)*.035,rad*Math.sin(a),tone);leaf.rotation.z=Math.sin(a)*.71;leaf.rotation.x=Math.cos(a)*.71}break;
 case 'rug':box(1,.8,1,0,.4,0);for(const x of [-.46,.46])box(.018,.06,.96,x,.83,0,'#e2ccae');break;
 case 'art':box(1,1,.75,0,.5,0,'#765d49');box(.92,.92,.24,0,.5,.435,'#e8dac1');ell(.62,.42,.05,-.06,.43,.575,tone);ell(.25,.25,.06,.14,.7,.58,'#828f75');break;
 case 'wallShelf':box(1,.26,1,0,.86,0);for(const x of [-.37,.37])box(.045,.78,.36,x,.4,-.28,'#5a5d54');break;
 case 'mirror':box(1,1,.24,0,.5,-.2,'#ac9070');box(.91,.94,.1,0,.5,-.01,'#abb9bc');box(.7,.045,1,0,.025,0);break;
 case 'deskLamp': case 'floorLamp':tube(.30,.36,.05,0,.025,0,'#787772');tube(.032,.032,.71,0,.38,0,'#867d70');tube(.25,.49,.30,0,.85,0);break;
 case 'ceilingLamp':tube(.49,.47,.82,0,.55,0);tube(.445,.42,.17,0,.09,0,'#fff0cf');break;
 case 'wallLamp':box(.58,.8,.18,0,.46,-.4,'#827562');ell(.85,.73,.65,0,.6,.08,tone);break;
 default:ell(.93,.99,.91,0,.5,0,tone)
 }
 g.updateMatrixWorld(true);const b=new T.Box3().setFromObject(g),d=b.getSize(new T.Vector3()),ctr=b.getCenter(new T.Vector3());
 const inner=new T.Group();inner.add(g);g.position.set(-ctr.x,-b.min.y,-ctr.z);const outer=new T.Group();outer.add(inner);inner.scale.set(1/(d.x||1),1/(d.y||1),1/(d.z||1));return outer
}
