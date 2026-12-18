import * as T from 'three';
import {appearanceOf,coatSpec,breedSpec,appearanceKey,validAppearance} from './hamster-appearance.js';
// Palette and markings are evaluated in the *neutral skin coordinate*,
// never animation/world coords. Every resident shares the 52 morph arrays;
// each has its own material uniforms and weights. No geometry duplication.
const patterns=['plain','pudding','tea','silvercrest','dorsal','snow','golden','triple','shadow','cow','darksolid','amber','chocolate','spots','brow','pale-brow','violet','satin','tricolor','creamface','blackbelly','longcrest','dwarf','robo'];
export const anatomicalProfile=p=>appearanceOf(p);
export const supportsAnatomical=p=>validAppearance(p);
const paletteCode=`
uniform vec3 uCoatA,uCoatB,uCoatBelly,uCoatCheek;
uniform float uCoatPattern,uCoatEnabled,uSolidSnow;
float cgauss(float v,float c,float r){float k=(v-c)/r;return exp(-k*k);}
float cspot(vec3 v,vec3 c,vec3 r){vec3 q=(v-c)/r;return exp(-dot(q,q));}
vec3 coatColor(vec3 pos,vec3 original){
 if(uCoatEnabled<0.5)return original;
 float x=pos.x,y=-pos.z,z=pos.y,ax=abs(x);
 float vent=1.-smoothstep(.45,1.40,z);
 float cheek=cgauss(y,1.65,.64)*cgauss(z,1.20,.40)*(.80+.20*smoothstep(.09,.58,ax));
 float muzzle=cgauss(y,2.09,.29)*cgauss(z,1.25,.23);
 float pale=clamp(vent*.95+cheek*.80+muzzle*.32,0.,1.);
 float dorsal=smoothstep(.95,1.65,z)*(1.-.55*smoothstep(1.15,1.9,y));
 float stripe=(1.-smoothstep(.07,.235,ax))*dorsal;
 float flank=cgauss(ax,.56,.16)*dorsal;
 float brow=cgauss(ax,.55,.25)*cgauss(y,1.75,.35)*cgauss(z,1.53,.29);
 float face=smoothstep(1.0,2.0,y);
 vec3 coat=mix(uCoatA,uCoatB,dorsal*.65);
 vec3 c=mix(coat,uCoatBelly,pale);c=mix(c,uCoatCheek,cheek*.15);
 float p=uCoatPattern;
 vec3 white=vec3(.95,.86,.74),ink=vec3(.06,.045,.036);
 if(p==1.){
  float milk=1.-smoothstep(1.14,1.68,z+.026*cgauss(ax,.70,.40));
  milk=mix(milk,1.,.27*muzzle+.10*cheek);
  c=mix(mix(uCoatA,uCoatB,dorsal*.5),vec3(.97,.389,.096),.64*dorsal);
  c=mix(c,vec3(1.,.847,.656),milk*(.68+.29*smoothstep(.34,1.53,y)));
 }
 if(p==2.)c=mix(c,vec3(.38,.26,.17),dorsal*.52);
 if(p==3.)c=mix(c,vec3(.27,.32,.33),dorsal*.55);
 if(p==4.||p==7.)c=mix(c,uCoatB,min(.95,stripe*.9+(p==7.?flank*.8:0.)));
 if(p==5.)c=mix(c,white,.45);
 if(uSolidSnow>.5)c=mix(uCoatA,uCoatBelly,pale*.55);
 if(p==6.)c=mix(c,white,vent*.18);
 if(p==8.||p==10.)c=mix(coat,uCoatBelly,pale*(p==10.?.14:.26));
 if(p==9.||p==13.||p==18.||p==24.){
  vec3 q=vec3(x,z,y);float a=max(cspot(q,vec3(-.54,1.2,-.7),vec3(.72,.75,.78)),cspot(q,vec3(.72,1.,.75),vec3(.57,.71,.75)));
  a=max(a,cspot(q,vec3(-.51,1.65,1.6),vec3(.51,.46,.49)));
  float b=max(cspot(q,vec3(.5,1.70,1.51),vec3(.49,.49,.37)),cspot(q,vec3(-.75,.7,.20),vec3(.50,.54,.45)));
  float blaze=(1.-smoothstep(.10,.27,ax))*face;
  c=mix(white,coat,smoothstep(.37,.65,a)*(1.-blaze*.85));
  if(p==18.)c=mix(c,ink,smoothstep(.37,.65,b)*(1.-blaze*.85));
 }
 if(p==11.)c=mix(c,vec3(.42,.21,.07),dorsal*.24);
 if(p==12.)c=mix(c,vec3(.25,.12,.07),dorsal*.24);
 if(p==14.||p==15.||p==19.||p==22.||p==23.)c=mix(c,white,min(.95,brow*(p==15.?.45:.9)+face*vent*.25));
 if(p==16.)c=mix(c,vec3(.22,.17,.28),dorsal*.4);
 if(p==17.)c=mix(c,vec3(.62,.36,.12),dorsal*.32);
 if(p==20.)c=mix(c,ink,vent*.82);
 if(p==21.)c=mix(c,uCoatB,dorsal*.38);
 // Terracotta skin remains on short feet in every palette.
 float fore=cgauss(ax,.57,.25)*smoothstep(1.08,1.35,y)*(1.-smoothstep(.09,.28,z));
 float hind=cgauss(ax,.82,.29)*smoothstep(-1.48,-1.03,y)*(1.-smoothstep(-.77,-.40,y))*(1.-smoothstep(.08,.27,z));
 float skin=clamp(max(fore,hind)*1.3,0.,1.);
 c*=.98+.022*sin(x*8.4+y*5.2+z*4.7);
 return mix(c,vec3(.74,.33,.25),skin);
}`;
function profileMaterial(src,p,isShell,isGuide=false){
 const a=appearanceOf(p),look=breedSpec(a.breed),pcode=a.color==='piebald'&&look.pattern==='plain'?24:Math.max(0,patterns.indexOf(look.pattern||'plain'));
 const m=src.clone(),pal=coatSpec(a.color).palette.map(x=>new T.Color(x)),use=(a.color==='gray'&&pcode===0)?0:1,original=src.onBeforeCompile,priorKey=src.customProgramCacheKey();
 const floor={value:-100.},long=a.fur==='long',solidSnow=a.color==='white'&&['plain','snow','longcrest','satin'].includes(look.pattern||'plain'),spec={isShell,isGuide,long,furHeight:isGuide?.175:.027,palette:a.color,pattern:look.pattern,profile:appearanceKey(a)};
 m.userData={...m.userData,coatSpec:spec,furGround:floor,ownedProfile:true};
 m.onBeforeCompile=(shader,renderer)=>{
  original.call(src,shader,renderer);
  Object.assign(shader.uniforms,{uCoatA:{value:pal[0]},uCoatB:{value:pal[1]},uCoatBelly:{value:pal[2]},uCoatCheek:{value:pal[3]},uCoatPattern:{value:pcode},uCoatEnabled:{value:use},uSolidSnow:{value:solidSnow?1:0}});
  shader.vertexShader=paletteCode+'\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n#ifdef USE_COLOR\nvColor.rgb=coatColor(position,vColor.rgb);\n#endif');
  // Blend fine strands in stable rest coordinates, so a stretched UV pole
  // never draws a radial streak across the nose when the head lifts.
  shader.vertexShader='varying vec3 hairCoord;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhairCoord=position;');
  shader.fragmentShader='varying vec3 hairCoord;uniform float uSolidSnow;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    #ifdef USE_MAP
      vec3 p=hairCoord;
      float crown=smoothstep(.62,1.76,-p.z);
      float ang=atan(p.y-1.25,abs(p.x)+.066);
      vec2 fuv=vec2(ang*.235+sin(p.z*4.1+ang)*.017,-p.z*.78-.125*p.y);
      vec3 fine=texture2D(map,fuv).rgb;
      float cheekMask=smoothstep(.92,1.76,-p.z);
      vec2 radial=vec2(p.x,p.y-1.245);
      float combDistance=length(radial);
      vec2 comb=vec2(atan(radial.y,abs(radial.x)+.015)*.31,combDistance*.31);
      comb.x+=.016*sin(combDistance*6.+comb.x*3.);
      vec3 fibres=texture2D(map,comb).rgb;
      fine=mix(fine,fibres,cheekMask*smoothstep(.09,.37,combDistance)*.91);
      vec3 under=texture2D(map,vMapUv).rgb;
      if(uSolidSnow>.5){under=vec3(dot(under,vec3(.2126,.7152,.0722)));fine=vec3(dot(fine,vec3(.2126,.7152,.0722)));}
      diffuseColor.rgb*=mix(under,vec3(.83),.43+.45*crown)*mix(vec3(1.),clamp(fine*1.62-.30,.36,1.22),.6+.23*crown);
    #endif
  `);
  if(look.pattern==='pudding'){
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float fuzz=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
    float ruff=smoothstep(.42,1.12,-hairCoord.z)*(1.-smoothstep(1.15,1.57,-hairCoord.z));
    outgoingLight*=1.-.151*ruff*smoothstep(.38,.78,abs(hairCoord.x))*(1.-smoothstep(.74,1.55,hairCoord.y));
    float milkShade=smoothstep(.16,.89,hairCoord.y)*(1.-smoothstep(1.36,1.80,hairCoord.y));
    outgoingLight+=diffuseColor.rgb*(vec3(.17,.132,.091)*milkShade*(.22+.78*smoothstep(.1,1.36,-hairCoord.z))+vec3(.36,.254,.152)*fuzz);
    #include <opaque_fragment>`);
  }
  if(isGuide){
   shader.fragmentShader=shader.fragmentShader.replace('#include <tonemapping_fragment>',`
    float grazing=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
    gl_FragColor.rgb*=1.08+.32*grazing;
    #include <tonemapping_fragment>`);
   shader.uniforms.uFurGround=floor;
   shader.uniforms.uGuardScale={value:long?1:.46};
  }
  if(isShell&&shader.uniforms.uFurHeight){
   shader.uniforms.uFurGround=floor;
   shader.vertexShader='uniform float uFurGround;\n'+shader.vertexShader;
   // Fur grows from the final morphed surface and normalized morphed
   // normal. Length is rest-mask * fixed profile length, not a pose weight.
   // Only the little area touching the substrate is compressed.
   shader.vertexShader=shader.vertexShader.replace('transformed += normalize(objectNormal)*uFurHeight*coatMask;','transformed += normalize(objectNormal)*uFurHeight*coatMask;\ntransformed.y=max(transformed.y,uFurGround-.004);');
   
  }
 };
 m.customProgramCacheKey=()=>priorKey+'|cozy-profile-v4|'+(look.pattern==='pudding'?'apricot':'base')+'|'+(isGuide?'guide':isShell?'undercoat':'skin');
 return m;
}
export function applyAnatomicalProfile(group,body,shells,p,guides=[]){
 const a=appearanceOf(p),look=breedSpec(a.breed);body.material=profileMaterial(body.material,a,false);
 const pink=new T.Color('#c88c80'),rim=new T.Color(coatSpec(a.color).palette[0]);
 // Ear meshes retain their geometry and local pose weights. Their existing
 // pink inner color is retained; outer rim is tinted to the profile.
 group.traverse(o=>{if(o.isMesh&&o.name.startsWith('Soft_pinna')&&!(a.color==='gray'&&look.pattern==='plain')){
  const source=o.material,m=source.clone(),old=source.onBeforeCompile;m.onBeforeCompile=(s,r)=>{old.call(source,s,r);s.uniforms.uEarRim={value:rim};s.vertexShader='uniform vec3 uEarRim;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n#ifdef USE_COLOR\nfloat ep=clamp((vColor.r-vColor.g)*4.,0.,1.);vColor.rgb=mix(uEarRim,vColor.rgb,ep);\n#endif')};m.customProgramCacheKey=()=> 'cozy-profile-ear-v1';m.userData={...m.userData,ownedProfile:true};o.material=m;
 }});
 for(const sh of shells)sh.material=profileMaterial(sh.material,a,true);
 for(const hair of guides)hair.material=profileMaterial(hair.material,a,false,true);
 return {key:appearanceKey(a),color:a.color,fur:a.fur,breed:a.breed,length:a.fur==='long'?.175:.027,size:look.size||1,width:1+((look.width||1)-1)*.60,depth:1+((look.length||1)-1)*.60};
}
