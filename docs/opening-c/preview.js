(()=>{/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var Ss={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Mi={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},dp=0,gu=1,fp=2;var Js=1,pp=2,Yr=3,Di=0,Rn=1,Vt=2,$s=0,Zr=1,xu=2,_u=3,yu=4,mp=5;var Qs=100,gp=101,xp=102,_p=103,yp=104,vp=200,Mp=201,bp=202,Sp=203,vu=204,Mu=205,Tp=206,wp=207,Ap=208,Ep=209,Rp=210,Cp=211,Pp=212,Ip=213,Lp=214,Sl=0,Tl=1,wl=2,Rr=3,Al=4,El=5,Rl=6,Cl=7,tc=0,Dp=1,Np=2,Ni=0,bu=1,Su=2,Tu=3,ma=4,wu=5,Au=6,Eu=7,eu="attached",Op="detached",Ru=300,er=301,Kr=302,nc=303,ic=304,oi=1e3,si=1001,Cr=1002,an=1003,sc=1004;var tr=1005;var xn=1006,jr=1007;var ai=1008;var qn=1009,Cu=1010,Pu=1011,Jr=1012,rc=1013,bi=1014,Gn=1015,Si=1016,oc=1017,ac=1018,nr=1020,Iu=35902,Lu=35899,Du=1021,Nu=1022,Yn=1023,ji=1026,as=1027,lc=1028,cc=1029,Ts=1030,hc=1031;var uc=1033,ga=33776,xa=33777,_a=33778,ya=33779,dc=35840,fc=35841,pc=35842,mc=35843,gc=36196,xc=37492,_c=37496,yc=37488,vc=37489,va=37490,Mc=37491,bc=37808,Sc=37809,Tc=37810,wc=37811,Ac=37812,Ec=37813,Rc=37814,Cc=37815,Pc=37816,Ic=37817,Lc=37818,Dc=37819,Nc=37820,Oc=37821,Uc=36492,Fc=36494,Bc=36495,zc=36283,kc=36284,Ma=36285,Gc=36286;var zs=2300,ks=2301,Ml=2302,tu=2303,nu=2400,iu=2401,su=2402,Up=2500;var Ou=0,ba=1,$r=2,Fp=3200;var Sa=0,Bp=1,ls="",Wt="srgb",Fn="srgb-linear",Uo="linear",Ft="srgb";var bl=7680;var zp=519,kp=512,Gp=513,Hp=514,Uu=515,Vp=516,Wp=517,Fu=518,Bu=519,zu=35044;var ku="300 es",ri=2e3,Pr=2001;function c0(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function h0(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Ir(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Xp(){let i=Ir("canvas");return i.style.display="block",i}var xf={},Lr=null;function Fo(...i){let e="THREE."+i.shift();Lr?Lr("log",e,...i):console.log(e,...i)}function qp(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function je(...i){i=qp(i);let e="THREE."+i.shift();if(Lr)Lr("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function ot(...i){i=qp(i);let e="THREE."+i.shift();if(Lr)Lr("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function Bs(...i){let e=i.join(" ");e in xf||(xf[e]=!0,je(...i))}function Yp(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var Zp={[Sl]:Sl,[wl]:Rl,[Al]:Al,[Rr]:El,[Tl]:Tl,[Rl]:wl,[Cl]:Cl,[El]:Rr},xi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},Pn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],_f=1234567,Ar=Math.PI/180,Gs=180/Math.PI;function Ti(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Pn[i&255]+Pn[i>>8&255]+Pn[i>>16&255]+Pn[i>>24&255]+"-"+Pn[e&255]+Pn[e>>8&255]+"-"+Pn[e>>16&15|64]+Pn[e>>24&255]+"-"+Pn[t&63|128]+Pn[t>>8&255]+"-"+Pn[t>>16&255]+Pn[t>>24&255]+Pn[n&255]+Pn[n>>8&255]+Pn[n>>16&255]+Pn[n>>24&255]).toLowerCase()}function gt(i,e,t){return Math.max(e,Math.min(t,i))}function Gu(i,e){return(i%e+e)%e}function u0(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function d0(i,e,t){return i!==e?(t-i)/(e-i):0}function Do(i,e,t){return(1-t)*i+t*e}function f0(i,e,t,n){return Do(i,e,1-Math.exp(-t*n))}function p0(i,e=1){return e-Math.abs(Gu(i,e*2)-e)}function m0(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function g0(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function x0(i,e){return i+Math.floor(Math.random()*(e-i+1))}function _0(i,e){return i+Math.random()*(e-i)}function y0(i){return i*(.5-Math.random())}function v0(i){i!==void 0&&(_f=i);let e=_f+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function M0(i){return i*Ar}function b0(i){return i*Gs}function S0(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function T0(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Hu(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function w0(i,e,t,n,s){let r=Math.cos,o=Math.sin,a=r(t/2),c=o(t/2),l=r((e+n)/2),h=o((e+n)/2),u=r((e-n)/2),d=o((e-n)/2),f=r((n-e)/2),m=o((n-e)/2);switch(s){case"XYX":i.set(a*h,c*u,c*d,a*l);break;case"YZY":i.set(c*d,a*h,c*u,a*l);break;case"ZXZ":i.set(c*u,c*d,a*h,a*l);break;case"XZX":i.set(a*h,c*m,c*f,a*l);break;case"YXY":i.set(c*f,a*h,c*m,a*l);break;case"ZYZ":i.set(c*m,c*f,a*h,a*l);break;default:je("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Hc(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Vu(i,e){if(e.constructor===Float32Array)return i;let t=Hc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function Wu(i,e){if(e.constructor===Float32Array)return i;let t=Hc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var Qr={DEG2RAD:Ar,RAD2DEG:Gs,generateUUID:Ti,clamp:gt,euclideanModulo:Gu,mapLinear:u0,inverseLerp:d0,lerp:Do,damp:f0,pingpong:p0,smoothstep:m0,smootherstep:g0,randInt:x0,randFloat:_0,randFloatSpread:y0,seededRandom:v0,degToRad:M0,radToDeg:b0,isPowerOfTwo:S0,ceilPowerOfTwo:T0,floorPowerOfTwo:Hu,setQuaternionFromProperEuler:w0,normalize:Wu,denormalize:Vu},ju=class ju{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=gt(this.x,e.x,t.x),this.y=gt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=gt(this.x,e,t),this.y=gt(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(gt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(gt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};ju.prototype.isVector2=!0;var oe=ju,Ln=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let c=n[s+0],l=n[s+1],h=n[s+2],u=n[s+3],d=r[o+0],f=r[o+1],m=r[o+2],x=r[o+3];if(u!==x||c!==d||l!==f||h!==m){let p=c*d+l*f+h*m+u*x;p<0&&(d=-d,f=-f,m=-m,x=-x,p=-p);let g=1-a;if(p<.9995){let y=Math.acos(p),M=Math.sin(y);g=Math.sin(g*y)/M,a=Math.sin(a*y)/M,c=c*g+d*a,l=l*g+f*a,h=h*g+m*a,u=u*g+x*a}else{c=c*g+d*a,l=l*g+f*a,h=h*g+m*a,u=u*g+x*a;let y=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=y,l*=y,h*=y,u*=y}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,o){let a=n[s],c=n[s+1],l=n[s+2],h=n[s+3],u=r[o],d=r[o+1],f=r[o+2],m=r[o+3];return e[t]=a*m+h*u+c*f-l*d,e[t+1]=c*m+h*d+l*u-a*f,e[t+2]=l*m+h*f+a*d-c*u,e[t+3]=h*m-a*u-c*d-l*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(s/2),u=a(r/2),d=c(n/2),f=c(s/2),m=c(r/2);switch(o){case"XYZ":this._x=d*h*u+l*f*m,this._y=l*f*u-d*h*m,this._z=l*h*m+d*f*u,this._w=l*h*u-d*f*m;break;case"YXZ":this._x=d*h*u+l*f*m,this._y=l*f*u-d*h*m,this._z=l*h*m-d*f*u,this._w=l*h*u+d*f*m;break;case"ZXY":this._x=d*h*u-l*f*m,this._y=l*f*u+d*h*m,this._z=l*h*m+d*f*u,this._w=l*h*u-d*f*m;break;case"ZYX":this._x=d*h*u-l*f*m,this._y=l*f*u+d*h*m,this._z=l*h*m-d*f*u,this._w=l*h*u+d*f*m;break;case"YZX":this._x=d*h*u+l*f*m,this._y=l*f*u+d*h*m,this._z=l*h*m-d*f*u,this._w=l*h*u-d*f*m;break;case"XZY":this._x=d*h*u-l*f*m,this._y=l*f*u-d*h*m,this._z=l*h*m+d*f*u,this._w=l*h*u+d*f*m;break;default:je("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],c=t[9],l=t[2],h=t[6],u=t[10],d=n+a+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-c)*f,this._y=(r-l)*f,this._z=(o-s)*f}else if(n>a&&n>u){let f=2*Math.sqrt(1+n-a-u);this._w=(h-c)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+l)/f}else if(a>u){let f=2*Math.sqrt(1+a-n-u);this._w=(r-l)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(c+h)/f}else{let f=2*Math.sqrt(1+u-n-a);this._w=(o-s)/f,this._x=(r+l)/f,this._y=(c+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(gt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+o*a+s*l-r*c,this._y=s*h+o*c+r*a-n*l,this._z=r*h+o*l+n*c-s*a,this._w=o*h-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=this.dot(e);a<0&&(n=-n,s=-s,r=-r,o=-o,a=-a);let c=1-t;if(a<.9995){let l=Math.acos(a),h=Math.sin(l);c=Math.sin(c*l)/h,t=Math.sin(t*l)/h,this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+o*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+o*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Ju=class Ju{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(yf.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(yf.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*s-a*n),h=2*(a*t-r*s),u=2*(r*n-o*t);return this.x=t+c*l+o*u-a*h,this.y=n+c*h+a*l-r*u,this.z=s+c*u+r*h-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=gt(this.x,e.x,t.x),this.y=gt(this.y,e.y,t.y),this.z=gt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=gt(this.x,e,t),this.y=gt(this.y,e,t),this.z=gt(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(gt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,c=t.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return wh.copy(this).projectOnVector(e),this.sub(wh)}reflect(e){return this.sub(wh.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(gt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Ju.prototype.isVector3=!0;var P=Ju,wh=new P,yf=new Ln,$u=class $u{constructor(e,t,n,s,r,o,a,c,l){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l)}set(e,t,n,s,r,o,a,c,l){let h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],u=n[7],d=n[2],f=n[5],m=n[8],x=s[0],p=s[3],g=s[6],y=s[1],M=s[4],v=s[7],E=s[2],A=s[5],_=s[8];return r[0]=o*x+a*y+c*E,r[3]=o*p+a*M+c*A,r[6]=o*g+a*v+c*_,r[1]=l*x+h*y+u*E,r[4]=l*p+h*M+u*A,r[7]=l*g+h*v+u*_,r[2]=d*x+f*y+m*E,r[5]=d*p+f*M+m*A,r[8]=d*g+f*v+m*_,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8];return t*o*h-t*a*l-n*r*h+n*a*c+s*r*l-s*o*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],u=h*o-a*l,d=a*c-h*r,f=l*r-o*c,m=t*u+n*d+s*f;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/m;return e[0]=u*x,e[1]=(s*l-h*n)*x,e[2]=(a*n-s*o)*x,e[3]=d*x,e[4]=(h*t-s*c)*x,e[5]=(s*r-a*t)*x,e[6]=f*x,e[7]=(n*c-l*t)*x,e[8]=(o*t-n*r)*x,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+e,-s*l,s*c,-s*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return Bs("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Ah.makeScale(e,t)),this}rotate(e){return Bs("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Ah.makeRotation(-e)),this}translate(e,t){return Bs("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Ah.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};$u.prototype.isMatrix3=!0;var st=$u,Ah=new st,vf=new st().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Mf=new st().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function A0(){let i={enabled:!0,workingColorSpace:Fn,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===Ft&&(s.r=Ki(s.r),s.g=Ki(s.g),s.b=Ki(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Ft&&(s.r=Er(s.r),s.g=Er(s.g),s.b=Er(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ls?Uo:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Fn]:{primaries:e,whitePoint:n,transfer:Uo,toXYZ:vf,fromXYZ:Mf,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Wt},outputColorSpaceConfig:{drawingBufferColorSpace:Wt}},[Wt]:{primaries:e,whitePoint:n,transfer:Ft,toXYZ:vf,fromXYZ:Mf,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Wt}}}),i}var Mt=A0();function Ki(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Er(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var dr,Pl=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{dr===void 0&&(dr=Ir("canvas")),dr.width=e.width,dr.height=e.height;let s=dr.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=dr}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Ir("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Ki(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Ki(t[n]/255)*255):t[n]=Ki(t[n]);return{data:t,width:e.width,height:e.height}}else return je("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},E0=0,Dr=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:E0++}),this.uuid=Ti(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Eh(s[o].image)):r.push(Eh(s[o]))}else r=Eh(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function Eh(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Pl.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(je("Texture: Unable to serialize Texture."),{})}var R0=0,Rh=new P,_n=class i extends xi{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=si,s=si,r=xn,o=ai,a=Yn,c=qn,l=i.DEFAULT_ANISOTROPY,h=ls){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:R0++}),this.uuid=Ti(),this.name="",this.source=new Dr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new oe(0,0),this.repeat=new oe(1,1),this.center=new oe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new st,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Rh).x}get height(){return this.source.getSize(Rh).y}get depth(){return this.source.getSize(Rh).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){je(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){je(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Ru)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case oi:e.x=e.x-Math.floor(e.x);break;case si:e.x=e.x<0?0:1;break;case Cr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case oi:e.y=e.y-Math.floor(e.y);break;case si:e.y=e.y<0?0:1;break;case Cr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};_n.DEFAULT_IMAGE=null;_n.DEFAULT_MAPPING=Ru;_n.DEFAULT_ANISOTROPY=1;var Qu=class Qu{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,l=c[0],h=c[4],u=c[8],d=c[1],f=c[5],m=c[9],x=c[2],p=c[6],g=c[10];if(Math.abs(h-d)<.01&&Math.abs(u-x)<.01&&Math.abs(m-p)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+x)<.1&&Math.abs(m+p)<.1&&Math.abs(l+f+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let M=(l+1)/2,v=(f+1)/2,E=(g+1)/2,A=(h+d)/4,_=(u+x)/4,b=(m+p)/4;return M>v&&M>E?M<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(M),s=A/n,r=_/n):v>E?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=A/s,r=b/s):E<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),n=_/r,s=b/r),this.set(n,s,r,t),this}let y=Math.sqrt((p-m)*(p-m)+(u-x)*(u-x)+(d-h)*(d-h));return Math.abs(y)<.001&&(y=1),this.x=(p-m)/y,this.y=(u-x)/y,this.z=(d-h)/y,this.w=Math.acos((l+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=gt(this.x,e.x,t.x),this.y=gt(this.y,e.y,t.y),this.z=gt(this.z,e.z,t.z),this.w=gt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=gt(this.x,e,t),this.y=gt(this.y,e,t),this.z=gt(this.z,e,t),this.w=gt(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(gt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Qu.prototype.isVector4=!0;var kt=Qu,Il=class extends xi{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:xn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new kt(0,0,e,t),this.scissorTest=!1,this.viewport=new kt(0,0,e,t),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new _n({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:xn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Dr(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Bn=class extends Il{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Bo=class extends _n{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=an,this.minFilter=an,this.wrapR=si,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Ll=class extends _n{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=an,this.minFilter=an,this.wrapR=si,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var ec=class ec{constructor(e,t,n,s,r,o,a,c,l,h,u,d,f,m,x,p){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l,h,u,d,f,m,x,p)}set(e,t,n,s,r,o,a,c,l,h,u,d,f,m,x,p){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=s,g[1]=r,g[5]=o,g[9]=a,g[13]=c,g[2]=l,g[6]=h,g[10]=u,g[14]=d,g[3]=f,g[7]=m,g[11]=x,g[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ec().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/fr.setFromMatrixColumn(e,0).length(),r=1/fr.setFromMatrixColumn(e,1).length(),o=1/fr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let d=o*h,f=o*u,m=a*h,x=a*u;t[0]=c*h,t[4]=-c*u,t[8]=l,t[1]=f+m*l,t[5]=d-x*l,t[9]=-a*c,t[2]=x-d*l,t[6]=m+f*l,t[10]=o*c}else if(e.order==="YXZ"){let d=c*h,f=c*u,m=l*h,x=l*u;t[0]=d+x*a,t[4]=m*a-f,t[8]=o*l,t[1]=o*u,t[5]=o*h,t[9]=-a,t[2]=f*a-m,t[6]=x+d*a,t[10]=o*c}else if(e.order==="ZXY"){let d=c*h,f=c*u,m=l*h,x=l*u;t[0]=d-x*a,t[4]=-o*u,t[8]=m+f*a,t[1]=f+m*a,t[5]=o*h,t[9]=x-d*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){let d=o*h,f=o*u,m=a*h,x=a*u;t[0]=c*h,t[4]=m*l-f,t[8]=d*l+x,t[1]=c*u,t[5]=x*l+d,t[9]=f*l-m,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){let d=o*c,f=o*l,m=a*c,x=a*l;t[0]=c*h,t[4]=x-d*u,t[8]=m*u+f,t[1]=u,t[5]=o*h,t[9]=-a*h,t[2]=-l*h,t[6]=f*u+m,t[10]=d-x*u}else if(e.order==="XZY"){let d=o*c,f=o*l,m=a*c,x=a*l;t[0]=c*h,t[4]=-u,t[8]=l*h,t[1]=d*u+x,t[5]=o*h,t[9]=f*u-m,t[2]=m*u-f,t[6]=a*h,t[10]=x*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(C0,e,P0)}lookAt(e,t,n){let s=this.elements;return jn.subVectors(e,t),jn.lengthSq()===0&&(jn.z=1),jn.normalize(),ds.crossVectors(n,jn),ds.lengthSq()===0&&(Math.abs(n.z)===1?jn.x+=1e-4:jn.z+=1e-4,jn.normalize(),ds.crossVectors(n,jn)),ds.normalize(),Va.crossVectors(jn,ds),s[0]=ds.x,s[4]=Va.x,s[8]=jn.x,s[1]=ds.y,s[5]=Va.y,s[9]=jn.y,s[2]=ds.z,s[6]=Va.z,s[10]=jn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],u=n[5],d=n[9],f=n[13],m=n[2],x=n[6],p=n[10],g=n[14],y=n[3],M=n[7],v=n[11],E=n[15],A=s[0],_=s[4],b=s[8],U=s[12],I=s[1],C=s[5],k=s[9],V=s[13],L=s[2],N=s[6],F=s[10],H=s[14],ne=s[3],q=s[7],te=s[11],ie=s[15];return r[0]=o*A+a*I+c*L+l*ne,r[4]=o*_+a*C+c*N+l*q,r[8]=o*b+a*k+c*F+l*te,r[12]=o*U+a*V+c*H+l*ie,r[1]=h*A+u*I+d*L+f*ne,r[5]=h*_+u*C+d*N+f*q,r[9]=h*b+u*k+d*F+f*te,r[13]=h*U+u*V+d*H+f*ie,r[2]=m*A+x*I+p*L+g*ne,r[6]=m*_+x*C+p*N+g*q,r[10]=m*b+x*k+p*F+g*te,r[14]=m*U+x*V+p*H+g*ie,r[3]=y*A+M*I+v*L+E*ne,r[7]=y*_+M*C+v*N+E*q,r[11]=y*b+M*k+v*F+E*te,r[15]=y*U+M*V+v*H+E*ie,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],c=e[9],l=e[13],h=e[2],u=e[6],d=e[10],f=e[14],m=e[3],x=e[7],p=e[11],g=e[15],y=c*f-l*d,M=a*f-l*u,v=a*d-c*u,E=o*f-l*h,A=o*d-c*h,_=o*u-a*h;return t*(x*y-p*M+g*v)-n*(m*y-p*E+g*A)+s*(m*M-x*E+g*_)-r*(m*v-x*A+p*_)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],o=e[5],a=e[9],c=e[2],l=e[6],h=e[10];return t*(o*h-a*l)-n*(r*h-a*c)+s*(r*l-o*c)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],u=e[9],d=e[10],f=e[11],m=e[12],x=e[13],p=e[14],g=e[15],y=t*a-n*o,M=t*c-s*o,v=t*l-r*o,E=n*c-s*a,A=n*l-r*a,_=s*l-r*c,b=h*x-u*m,U=h*p-d*m,I=h*g-f*m,C=u*p-d*x,k=u*g-f*x,V=d*g-f*p,L=y*V-M*k+v*C+E*I-A*U+_*b;if(L===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let N=1/L;return e[0]=(a*V-c*k+l*C)*N,e[1]=(s*k-n*V-r*C)*N,e[2]=(x*_-p*A+g*E)*N,e[3]=(d*A-u*_-f*E)*N,e[4]=(c*I-o*V-l*U)*N,e[5]=(t*V-s*I+r*U)*N,e[6]=(p*v-m*_-g*M)*N,e[7]=(h*_-d*v+f*M)*N,e[8]=(o*k-a*I+l*b)*N,e[9]=(n*I-t*k-r*b)*N,e[10]=(m*A-x*v+g*y)*N,e[11]=(u*v-h*A-f*y)*N,e[12]=(a*U-o*C-c*b)*N,e[13]=(t*C-n*U+s*b)*N,e[14]=(x*M-m*E-p*y)*N,e[15]=(h*E-u*M+d*y)*N,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,c=e.z,l=r*o,h=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,h*a+n,h*c-s*o,0,l*c-s*a,h*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,o=t._y,a=t._z,c=t._w,l=r+r,h=o+o,u=a+a,d=r*l,f=r*h,m=r*u,x=o*h,p=o*u,g=a*u,y=c*l,M=c*h,v=c*u,E=n.x,A=n.y,_=n.z;return s[0]=(1-(x+g))*E,s[1]=(f+v)*E,s[2]=(m-M)*E,s[3]=0,s[4]=(f-v)*A,s[5]=(1-(d+g))*A,s[6]=(p+y)*A,s[7]=0,s[8]=(m+M)*_,s[9]=(p-y)*_,s[10]=(1-(d+x))*_,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let o=fr.set(s[0],s[1],s[2]).length(),a=fr.set(s[4],s[5],s[6]).length(),c=fr.set(s[8],s[9],s[10]).length();r<0&&(o=-o),pi.copy(this);let l=1/o,h=1/a,u=1/c;return pi.elements[0]*=l,pi.elements[1]*=l,pi.elements[2]*=l,pi.elements[4]*=h,pi.elements[5]*=h,pi.elements[6]*=h,pi.elements[8]*=u,pi.elements[9]*=u,pi.elements[10]*=u,t.setFromRotationMatrix(pi),n.x=o,n.y=a,n.z=c,this}makePerspective(e,t,n,s,r,o,a=ri,c=!1){let l=this.elements,h=2*r/(t-e),u=2*r/(n-s),d=(t+e)/(t-e),f=(n+s)/(n-s),m,x;if(c)m=r/(o-r),x=o*r/(o-r);else if(a===ri)m=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===Pr)m=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=u,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=m,l[14]=x,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=ri,c=!1){let l=this.elements,h=2/(t-e),u=2/(n-s),d=-(t+e)/(t-e),f=-(n+s)/(n-s),m,x;if(c)m=1/(o-r),x=o/(o-r);else if(a===ri)m=-2/(o-r),x=-(o+r)/(o-r);else if(a===Pr)m=-1/(o-r),x=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=u,l[9]=0,l[13]=f,l[2]=0,l[6]=0,l[10]=m,l[14]=x,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};ec.prototype.isMatrix4=!0;var lt=ec,fr=new P,pi=new lt,C0=new P(0,0,0),P0=new P(1,1,1),ds=new P,Va=new P,jn=new P,bf=new lt,Sf=new Ln,Ei=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(gt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-gt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(gt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-gt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(gt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-gt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:je("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return bf.makeRotationFromQuaternion(e),this.setFromRotationMatrix(bf,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Sf.setFromEuler(this),this.setFromQuaternion(Sf,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ei.DEFAULT_ORDER="XYZ";var Nr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},I0=0,Tf=new P,pr=new Ln,Hi=new lt,Wa=new P,So=new P,L0=new P,D0=new Ln,wf=new P(1,0,0),Af=new P(0,1,0),Ef=new P(0,0,1),Rf={type:"added"},N0={type:"removed"},mr={type:"childadded",child:null},Ch={type:"childremoved",child:null},Ht=class i extends xi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:I0++}),this.uuid=Ti(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new P,t=new Ei,n=new Ln,s=new P(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new lt},normalMatrix:{value:new st}}),this.matrix=new lt,this.matrixWorld=new lt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Nr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return pr.setFromAxisAngle(e,t),this.quaternion.multiply(pr),this}rotateOnWorldAxis(e,t){return pr.setFromAxisAngle(e,t),this.quaternion.premultiply(pr),this}rotateX(e){return this.rotateOnAxis(wf,e)}rotateY(e){return this.rotateOnAxis(Af,e)}rotateZ(e){return this.rotateOnAxis(Ef,e)}translateOnAxis(e,t){return Tf.copy(e).applyQuaternion(this.quaternion),this.position.add(Tf.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(wf,e)}translateY(e){return this.translateOnAxis(Af,e)}translateZ(e){return this.translateOnAxis(Ef,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Hi.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Wa.copy(e):Wa.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),So.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Hi.lookAt(So,Wa,this.up):Hi.lookAt(Wa,So,this.up),this.quaternion.setFromRotationMatrix(Hi),s&&(Hi.extractRotation(s.matrixWorld),pr.setFromRotationMatrix(Hi),this.quaternion.premultiply(pr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(ot("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Rf),mr.child=e,this.dispatchEvent(mr),mr.child=null):ot("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(N0),Ch.child=e,this.dispatchEvent(Ch),Ch.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Hi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Hi.multiply(e.parent.matrixWorld)),e.applyMatrix4(Hi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Rf),mr.child=e,this.dispatchEvent(mr),mr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(So,e,L0),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(So,D0,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let u=c[l];r(e.shapes,u)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(e.materials,this.material[c]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(e.animations,c))}}if(t){let a=o(e.geometries),c=o(e.materials),l=o(e.textures),h=o(e.images),u=o(e.shapes),d=o(e.skeletons),f=o(e.animations),m=o(e.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),m.length>0&&(n.nodes=m)}return n.object=s,n;function o(a){let c=[];for(let l in a){let h=a[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};Ht.DEFAULT_UP=new P(0,1,0);Ht.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ht.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var At=class extends Ht{constructor(){super(),this.isGroup=!0,this.type="Group"}},O0={type:"move"},Or=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new At,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new At,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new P,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new P),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new At,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new P,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new P,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){o=!0;for(let x of e.hand.values()){let p=t.getJointPose(x,n),g=this._getHandJoint(l,x);p!==null&&(g.matrix.fromArray(p.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=p.radius),g.visible=p!==null}let h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,m=.005;l.inputState.pinching&&d>f+m?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&d<=f-m&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(O0)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new At;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Kp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},fs={h:0,s:0,l:0},Xa={h:0,s:0,l:0};function Ph(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Xe=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Wt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Mt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=Mt.workingColorSpace){return this.r=e,this.g=t,this.b=n,Mt.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=Mt.workingColorSpace){if(e=Gu(e,1),t=gt(t,0,1),n=gt(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=Ph(o,r,e+1/3),this.g=Ph(o,r,e),this.b=Ph(o,r,e-1/3)}return Mt.colorSpaceToWorking(this,s),this}setStyle(e,t=Wt){function n(r){r!==void 0&&parseFloat(r)<1&&je("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:je("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);je("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Wt){let n=Kp[e.toLowerCase()];return n!==void 0?this.setHex(n,t):je("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ki(e.r),this.g=Ki(e.g),this.b=Ki(e.b),this}copyLinearToSRGB(e){return this.r=Er(e.r),this.g=Er(e.g),this.b=Er(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Wt){return Mt.workingToColorSpace(In.copy(this),e),Math.round(gt(In.r*255,0,255))*65536+Math.round(gt(In.g*255,0,255))*256+Math.round(gt(In.b*255,0,255))}getHexString(e=Wt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Mt.workingColorSpace){Mt.workingToColorSpace(In.copy(this),t);let n=In.r,s=In.g,r=In.b,o=Math.max(n,s,r),a=Math.min(n,s,r),c,l,h=(a+o)/2;if(a===o)c=0,l=0;else{let u=o-a;switch(l=h<=.5?u/(o+a):u/(2-o-a),o){case n:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-n)/u+2;break;case r:c=(n-s)/u+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=Mt.workingColorSpace){return Mt.workingToColorSpace(In.copy(this),t),e.r=In.r,e.g=In.g,e.b=In.b,e}getStyle(e=Wt){Mt.workingToColorSpace(In.copy(this),e);let t=In.r,n=In.g,s=In.b;return e!==Wt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(fs),this.setHSL(fs.h+e,fs.s+t,fs.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(fs),e.getHSL(Xa);let n=Do(fs.h,Xa.h,t),s=Do(fs.s,Xa.s,t),r=Do(fs.l,Xa.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},In=new Xe;Xe.NAMES=Kp;var Ji=class extends Ht{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ei,this.environmentIntensity=1,this.environmentRotation=new Ei,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},mi=new P,Vi=new P,Ih=new P,Wi=new P,gr=new P,xr=new P,Cf=new P,Lh=new P,Dh=new P,Nh=new P,Oh=new kt,Uh=new kt,Fh=new kt,Zi=class i{constructor(e=new P,t=new P,n=new P){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),mi.subVectors(e,t),s.cross(mi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){mi.subVectors(s,t),Vi.subVectors(n,t),Ih.subVectors(e,t);let o=mi.dot(mi),a=mi.dot(Vi),c=mi.dot(Ih),l=Vi.dot(Vi),h=Vi.dot(Ih),u=o*l-a*a;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(l*c-a*h)*d,m=(o*h-a*c)*d;return r.set(1-f-m,m,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Wi)===null?!1:Wi.x>=0&&Wi.y>=0&&Wi.x+Wi.y<=1}static getInterpolation(e,t,n,s,r,o,a,c){return this.getBarycoord(e,t,n,s,Wi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Wi.x),c.addScaledVector(o,Wi.y),c.addScaledVector(a,Wi.z),c)}static getInterpolatedAttribute(e,t,n,s,r,o){return Oh.setScalar(0),Uh.setScalar(0),Fh.setScalar(0),Oh.fromBufferAttribute(e,t),Uh.fromBufferAttribute(e,n),Fh.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(Oh,r.x),o.addScaledVector(Uh,r.y),o.addScaledVector(Fh,r.z),o}static isFrontFacing(e,t,n,s){return mi.subVectors(n,t),Vi.subVectors(e,t),mi.cross(Vi).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return mi.subVectors(this.c,this.b),Vi.subVectors(this.a,this.b),mi.cross(Vi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,o,a;gr.subVectors(s,n),xr.subVectors(r,n),Lh.subVectors(e,n);let c=gr.dot(Lh),l=xr.dot(Lh);if(c<=0&&l<=0)return t.copy(n);Dh.subVectors(e,s);let h=gr.dot(Dh),u=xr.dot(Dh);if(h>=0&&u<=h)return t.copy(s);let d=c*u-h*l;if(d<=0&&c>=0&&h<=0&&c-h>0)return o=c/(c-h),t.copy(n).addScaledVector(gr,o);Nh.subVectors(e,r);let f=gr.dot(Nh),m=xr.dot(Nh);if(m>=0&&f<=m)return t.copy(r);let x=f*l-c*m;if(x<=0&&l>=0&&m<=0)return a=l/(l-m),t.copy(n).addScaledVector(xr,a);let p=h*m-f*u;if(p<=0&&u-h>=0&&f-m>=0)return Cf.subVectors(r,s),a=(u-h)/(u-h+(f-m)),t.copy(s).addScaledVector(Cf,a);let g=1/(p+x+d);return o=x*g,a=d*g,t.copy(n).addScaledVector(gr,o).addScaledVector(xr,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Xt=class{constructor(e=new P(1/0,1/0,1/0),t=new P(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(gi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(gi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=gi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,gi):gi.fromBufferAttribute(r,o),gi.applyMatrix4(e.matrixWorld),this.expandByPoint(gi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),qa.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),qa.copy(n.boundingBox)),qa.applyMatrix4(e.matrixWorld),this.union(qa)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,gi),gi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(To),Ya.subVectors(this.max,To),_r.subVectors(e.a,To),yr.subVectors(e.b,To),vr.subVectors(e.c,To),ps.subVectors(yr,_r),ms.subVectors(vr,yr),Ds.subVectors(_r,vr);let t=[0,-ps.z,ps.y,0,-ms.z,ms.y,0,-Ds.z,Ds.y,ps.z,0,-ps.x,ms.z,0,-ms.x,Ds.z,0,-Ds.x,-ps.y,ps.x,0,-ms.y,ms.x,0,-Ds.y,Ds.x,0];return!Bh(t,_r,yr,vr,Ya)||(t=[1,0,0,0,1,0,0,0,1],!Bh(t,_r,yr,vr,Ya))?!1:(Za.crossVectors(ps,ms),t=[Za.x,Za.y,Za.z],Bh(t,_r,yr,vr,Ya))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,gi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(gi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Xi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Xi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Xi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Xi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Xi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Xi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Xi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Xi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Xi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Xi=[new P,new P,new P,new P,new P,new P,new P,new P],gi=new P,qa=new Xt,_r=new P,yr=new P,vr=new P,ps=new P,ms=new P,Ds=new P,To=new P,Ya=new P,Za=new P,Ns=new P;function Bh(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Ns.fromArray(i,r);let a=s.x*Math.abs(Ns.x)+s.y*Math.abs(Ns.y)+s.z*Math.abs(Ns.z),c=e.dot(Ns),l=t.dot(Ns),h=n.dot(Ns);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}var hn=new P,Ka=new oe,U0=0,Qt=class extends xi{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:U0++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=zu,this.updateRanges=[],this.gpuType=Gn,this.version=0,this._normalizationScale=e!==void 0?Hc(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Ka.fromBufferAttribute(this,t),Ka.applyMatrix3(e),this.setXY(t,Ka.x,Ka.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)hn.fromBufferAttribute(this,t),hn.applyMatrix3(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)hn.fromBufferAttribute(this,t),hn.applyMatrix4(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)hn.fromBufferAttribute(this,t),hn.applyNormalMatrix(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)hn.fromBufferAttribute(this,t),hn.transformDirection(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Vu(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Wu(e,this.array)}};var zo=class extends Qt{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var ko=class extends Qt{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var ft=class extends Qt{constructor(e,t,n){super(new Float32Array(e),t,n)}},F0=new Xt,wo=new P,zh=new P,Vn=class{constructor(e=new P,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):F0.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;wo.subVectors(e,this.center);let t=wo.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(wo,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(zh.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(wo.copy(e.center).add(zh)),this.expandByPoint(wo.copy(e.center).sub(zh))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},B0=0,ii=new lt,kh=new Ht,Mr=new P,Jn=new Xt,Ao=new Xt,Tn=new P,Pt=class i extends xi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:B0++}),this.uuid=Ti(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(c0(e)?ko:zo)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new st().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return ii.makeRotationFromQuaternion(e),this.applyMatrix4(ii),this}rotateX(e){return ii.makeRotationX(e),this.applyMatrix4(ii),this}rotateY(e){return ii.makeRotationY(e),this.applyMatrix4(ii),this}rotateZ(e){return ii.makeRotationZ(e),this.applyMatrix4(ii),this}translate(e,t,n){return ii.makeTranslation(e,t,n),this.applyMatrix4(ii),this}scale(e,t,n){return ii.makeScale(e,t,n),this.applyMatrix4(ii),this}lookAt(e){return kh.lookAt(e),kh.updateMatrix(),this.applyMatrix4(kh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Mr).negate(),this.translate(Mr.x,Mr.y,Mr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ft(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&je("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Xt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ot("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new P(-1/0,-1/0,-1/0),new P(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];Jn.setFromBufferAttribute(r),this.morphTargetsRelative?(Tn.addVectors(this.boundingBox.min,Jn.min),this.boundingBox.expandByPoint(Tn),Tn.addVectors(this.boundingBox.max,Jn.max),this.boundingBox.expandByPoint(Tn)):(this.boundingBox.expandByPoint(Jn.min),this.boundingBox.expandByPoint(Jn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ot('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Vn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ot("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new P,1/0);return}if(e){let n=this.boundingSphere.center;if(Jn.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Ao.setFromBufferAttribute(a),this.morphTargetsRelative?(Tn.addVectors(Jn.min,Ao.min),Jn.expandByPoint(Tn),Tn.addVectors(Jn.max,Ao.max),Jn.expandByPoint(Tn)):(Jn.expandByPoint(Ao.min),Jn.expandByPoint(Ao.max))}Jn.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)Tn.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Tn));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)Tn.fromBufferAttribute(a,l),c&&(Mr.fromBufferAttribute(e,l),Tn.add(Mr)),s=Math.max(s,n.distanceToSquared(Tn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&ot('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){ot("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new Qt(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],c=[],l=new Uint8Array(n.count);for(let U=0;U<n.count;U++)a[U]=new P,c[U]=new P;let h=new P,u=new P,d=new P,f=new oe,m=new oe,x=new oe,p=new P,g=new P;function y(U,I,C){l[U]=l[I]=l[C]=1,h.fromBufferAttribute(n,U),u.fromBufferAttribute(n,I),d.fromBufferAttribute(n,C),f.fromBufferAttribute(r,U),m.fromBufferAttribute(r,I),x.fromBufferAttribute(r,C),u.sub(h),d.sub(h),m.sub(f),x.sub(f);let k=1/(m.x*x.y-x.x*m.y);isFinite(k)&&(p.copy(u).multiplyScalar(x.y).addScaledVector(d,-m.y).multiplyScalar(k),g.copy(d).multiplyScalar(m.x).addScaledVector(u,-x.x).multiplyScalar(k),a[U].add(p),a[I].add(p),a[C].add(p),c[U].add(g),c[I].add(g),c[C].add(g))}let M=this.groups;M.length===0&&(M=[{start:0,count:e.count}]);for(let U=0,I=M.length;U<I;++U){let C=M[U],k=C.start,V=C.count;for(let L=k,N=k+V;L<N;L+=3)y(e.getX(L+0),e.getX(L+1),e.getX(L+2))}let v=new P,E=new P,A=new P,_=new P;function b(U){A.fromBufferAttribute(s,U),_.copy(A);let I=a[U];v.copy(I),v.sub(A.multiplyScalar(A.dot(I))).normalize(),E.crossVectors(_,I);let k=E.dot(c[U])<0?-1:1;o.setXYZW(U,v.x,v.y,v.z,k)}for(let U=0,I=n.count;U<I;++U)l[U]&&b(U);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new Qt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let s=new P,r=new P,o=new P,a=new P,c=new P,l=new P,h=new P,u=new P;if(e)for(let d=0,f=e.count;d<f;d+=3){let m=e.getX(d+0),x=e.getX(d+1),p=e.getX(d+2);s.fromBufferAttribute(t,m),r.fromBufferAttribute(t,x),o.fromBufferAttribute(t,p),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,m),c.fromBufferAttribute(n,x),l.fromBufferAttribute(n,p),a.add(h),c.add(h),l.add(h),n.setXYZ(m,a.x,a.y,a.z),n.setXYZ(x,c.x,c.y,c.z),n.setXYZ(p,l.x,l.y,l.z)}else for(let d=0,f=t.count;d<f;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),o.fromBufferAttribute(t,d+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Tn.fromBufferAttribute(e,t),Tn.normalize(),e.setXYZ(t,Tn.x,Tn.y,Tn.z)}toNonIndexed(){function e(a,c){let l=a.array,h=a.itemSize,u=a.normalized,d=new l.constructor(c.length*h),f=0,m=0;for(let x=0,p=c.length;x<p;x++){a.isInterleavedBufferAttribute?f=c[x]*a.data.stride+a.offset:f=c[x]*h;for(let g=0;g<h;g++)d[m++]=l[f++]}return new Qt(d,h,u)}if(this.index===null)return je("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=e(c,n);t.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let h=0,u=l.length;h<u;h++){let d=l[h],f=e(d,n);c.push(f)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let u=0,d=l.length;u<d;u++){let f=l[u];h.push(f.toJSON(e.data))}h.length>0&&(s[c]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(t))}let r=e.morphAttributes;for(let l in r){let h=[],u=r[l];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let l=0,h=o.length;l<h;l++){let u=o[l];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ur=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=zu,this.updateRanges=[],this.version=0,this.uuid=Ti()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Pf(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Pf(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Pf(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=Ti()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var Un=new P,Fr=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s,this._normalizationScale=e!==void 0?Hc(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Un.fromBufferAttribute(this,t),Un.applyMatrix4(e),this.setXYZ(t,Un.x,Un.y,Un.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Un.fromBufferAttribute(this,t),Un.applyNormalMatrix(e),this.setXYZ(t,Un.x,Un.y,Un.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Un.fromBufferAttribute(this,t),Un.transformDirection(e),this.setXYZ(t,Un.x,Un.y,Un.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Fo("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new Qt(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Fo("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Vu(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Wu(e,this.data.array)}},Gh=new P,z0=new P,k0=new st,un=class{constructor(e=new P(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=Gh.subVectors(n,t).cross(z0.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(Gh),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(s,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||k0.getNormalMatrix(e),s=this.coplanarPoint(Gh).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},G0=0,zn=class extends xi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:G0++}),this.uuid=Ti(),this.name="",this.type="Material",this.blending=Zr,this.side=Di,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=vu,this.blendDst=Mu,this.blendEquation=Qs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Xe(0,0,0),this.blendAlpha=0,this.depthFunc=Rr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=zp,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=bl,this.stencilZFail=bl,this.stencilZPass=bl,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){je(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){je(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Xe().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new un().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new oe().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new oe().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var qi=new P,Hh=new P,ja=new P,Ja=new P,Ri=class{constructor(e=new P,t=new P(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,qi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=qi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(qi.copy(this.origin).addScaledVector(this.direction,t),qi.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Hh.copy(e).add(t).multiplyScalar(.5),ja.copy(t).sub(e).normalize(),Ja.copy(this.origin).sub(Hh);let r=e.distanceTo(t)*.5,o=-this.direction.dot(ja),a=Ja.dot(this.direction),c=-Ja.dot(ja),l=Ja.lengthSq(),h=Math.abs(1-o*o),u,d,f,m;if(h>0)if(u=o*c-a,d=o*a-c,m=r*h,u>=0)if(d>=-m)if(d<=m){let x=1/h;u*=x,d*=x,f=u*(u+o*d+2*a)+d*(o*u+d+2*c)+l}else d=r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*c)+l;else d=-r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*c)+l;else d<=-m?(u=Math.max(0,-(-o*r+a)),d=u>0?-r:Math.min(Math.max(-r,-c),r),f=-u*u+d*(d+2*c)+l):d<=m?(u=0,d=Math.min(Math.max(-r,-c),r),f=d*(d+2*c)+l):(u=Math.max(0,-(o*r+a)),d=u>0?r:Math.min(Math.max(-r,-c),r),f=-u*u+d*(d+2*c)+l);else d=o>0?-r:r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Hh).addScaledVector(ja,d),f}intersectSphere(e,t){if(e.radius<0)return null;qi.subVectors(e.center,this.origin);let n=qi.dot(this.direction),s=qi.dot(qi)-n*n,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,c,l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return l>=0?(n=(e.min.x-d.x)*l,s=(e.max.x-d.x)*l):(n=(e.max.x-d.x)*l,s=(e.min.x-d.x)*l),h>=0?(r=(e.min.y-d.y)*h,o=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,o=(e.min.y-d.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(e.min.z-d.z)*u,c=(e.max.z-d.z)*u):(a=(e.max.z-d.z)*u,c=(e.min.z-d.z)*u),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,qi)!==null}intersectTriangle(e,t,n,s,r){let o=this.origin,a=this.direction,c=a.x,l=a.y,h=a.z,u=e.x-o.x,d=e.y-o.y,f=e.z-o.z,m=t.x-o.x,x=t.y-o.y,p=t.z-o.z,g=n.x-o.x,y=n.y-o.y,M=n.z-o.z,v=Math.abs(c),E=Math.abs(l),A=Math.abs(h),_,b,U,I,C,k,V,L,N,F,H,ne;if(v>=E&&v>=A?(U=c,k=u,N=m,ne=g,c>=0?(_=l,b=h,I=d,C=f,V=x,L=p,F=y,H=M):(_=h,b=l,I=f,C=d,V=p,L=x,F=M,H=y)):E>=A?(U=l,k=d,N=x,ne=y,l>=0?(_=h,b=c,I=f,C=u,V=p,L=m,F=M,H=g):(_=c,b=h,I=u,C=f,V=m,L=p,F=g,H=M)):(U=h,k=f,N=p,ne=M,h>=0?(_=c,b=l,I=u,C=d,V=m,L=x,F=g,H=y):(_=l,b=c,I=d,C=u,V=x,L=m,F=y,H=g)),U===0)return null;let q=_/U,te=b/U,ie=1/U,Re=I-q*k,$e=C-te*k,j=V-q*N,pe=L-te*N,Ae=F-q*ne,Ge=H-te*ne,ye=Ae*pe-Ge*j,We=Re*Ge-$e*Ae,It=j*$e-pe*Re;if(s){if(ye<0||We<0||It<0)return null}else if((ye<0||We<0||It<0)&&(ye>0||We>0||It>0))return null;let Je=ye+We+It;if(Je===0)return null;let pt=ie*(ye*k+We*N+It*ne);return(Je>0?pt<0:pt>0)?null:this.at(pt/Je,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Dn=class extends zn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Xe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ei,this.combine=tc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},If=new lt,Os=new Ri,$a=new Vn,Lf=new P,Qa=new P,el=new P,tl=new P,Vh=new P,nl=new P,Df=new P,il=new P,at=class extends Ht{constructor(e=new Pt,t=new Dn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){nl.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=a[c],u=r[c];h!==0&&(Vh.fromBufferAttribute(u,e),o?nl.addScaledVector(Vh,h):nl.addScaledVector(Vh.sub(t),h))}t.add(nl)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),$a.copy(n.boundingSphere),$a.applyMatrix4(r),Os.copy(e.ray).recast(e.near),!($a.containsPoint(Os.origin)===!1&&(Os.intersectSphere($a,Lf)===null||Os.origin.distanceToSquared(Lf)>(e.far-e.near)**2))&&(If.copy(r).invert(),Os.copy(e.ray).applyMatrix4(If),!(n.boundingBox!==null&&Os.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Os)))}_computeIntersections(e,t,n){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let m=0,x=d.length;m<x;m++){let p=d[m],g=o[p.materialIndex],y=Math.max(p.start,f.start),M=Math.min(a.count,Math.min(p.start+p.count,f.start+f.count));for(let v=y,E=M;v<E;v+=3){let A=a.getX(v),_=a.getX(v+1),b=a.getX(v+2);s=sl(this,g,e,n,l,h,u,A,_,b),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{let m=Math.max(0,f.start),x=Math.min(a.count,f.start+f.count);for(let p=m,g=x;p<g;p+=3){let y=a.getX(p),M=a.getX(p+1),v=a.getX(p+2);s=sl(this,o,e,n,l,h,u,y,M,v),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let m=0,x=d.length;m<x;m++){let p=d[m],g=o[p.materialIndex],y=Math.max(p.start,f.start),M=Math.min(c.count,Math.min(p.start+p.count,f.start+f.count));for(let v=y,E=M;v<E;v+=3){let A=v,_=v+1,b=v+2;s=sl(this,g,e,n,l,h,u,A,_,b),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{let m=Math.max(0,f.start),x=Math.min(c.count,f.start+f.count);for(let p=m,g=x;p<g;p+=3){let y=p,M=p+1,v=p+2;s=sl(this,o,e,n,l,h,u,y,M,v),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}}};function H0(i,e,t,n,s,r,o,a){let c;if(e.side===Rn?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,e.side===Di,a),c===null)return null;il.copy(a),il.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(il);return l<t.near||l>t.far?null:{distance:l,point:il.clone(),object:i}}function sl(i,e,t,n,s,r,o,a,c,l){i.getVertexPosition(a,Qa),i.getVertexPosition(c,el),i.getVertexPosition(l,tl);let h=H0(i,e,t,n,Qa,el,tl,Df);if(h){let u=new P;Zi.getBarycoord(Df,Qa,el,tl,u),s&&(h.uv=Zi.getInterpolatedAttribute(s,a,c,l,u,new oe)),r&&(h.uv1=Zi.getInterpolatedAttribute(r,a,c,l,u,new oe)),o&&(h.normal=Zi.getInterpolatedAttribute(o,a,c,l,u,new P),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a,b:c,c:l,normal:new P,materialIndex:0};Zi.getNormal(Qa,el,tl,d.normal),h.face=d,h.barycoord=u}return h}var Eo=new kt,Nf=new kt,Of=new kt,V0=new kt,Uf=new lt,rl=new P,Wh=new Vn,Ff=new lt,Xh=new Ri,Go=class extends at{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=eu,this.bindMatrix=new lt,this.bindMatrixInverse=new lt,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Xt),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,rl),this.boundingBox.expandByPoint(rl)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Vn),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,rl),this.boundingSphere.expandByPoint(rl)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Wh.copy(this.boundingSphere),Wh.applyMatrix4(s),e.ray.intersectsSphere(Wh)!==!1&&(Ff.copy(s).invert(),Xh.copy(e.ray).applyMatrix4(Ff),!(this.boundingBox!==null&&Xh.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Xh)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new kt,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===eu?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Op?this.bindMatrixInverse.copy(this.bindMatrix).invert():je("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,s=this.geometry;Nf.fromBufferAttribute(s.attributes.skinIndex,e),Of.fromBufferAttribute(s.attributes.skinWeight,e),t.isVector4?(Eo.copy(t),t.set(0,0,0,0)):(Eo.set(t.x,t.y,t.z,1),t.set(0,0,0)),Eo.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let o=Of.getComponent(r);if(o!==0){let a=Nf.getComponent(r);Uf.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),t.addScaledVector(V0.copy(Eo).applyMatrix4(Uf),o)}}return t.isVector4&&(t.w=Eo.w),t.applyMatrix4(this.bindMatrixInverse)}},Br=class extends Ht{constructor(){super(),this.isBone=!0,this.type="Bone"}},_s=class extends _n{constructor(e=null,t=1,n=1,s,r,o,a,c,l=an,h=an,u,d){super(null,o,a,c,l,h,s,r,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Bf=new lt,W0=new lt,Ho=class i{constructor(e=[],t=[]){this.uuid=Ti(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){je("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new lt)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new lt;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,o=e.length;r<o;r++){let a=e[r]?e[r].matrixWorld:W0;Bf.multiplyMatrices(a,t[r]),Bf.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new _s(t,e,e,Yn,Gn);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){let r=e.bones[n],o=t[r];o===void 0&&(je("Skeleton: No bone found with UUID:",r),o=new Br),this.bones.push(o),this.boneInverses.push(new lt().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let o=t[s];e.bones.push(o.uuid);let a=n[s];e.boneInverses.push(a.toArray())}return e}},$i=class extends Qt{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},br=new lt,zf=new lt,ol=[],kf=new Xt,X0=new lt,Ro=new at,Co=new Vn,Hs=class extends at{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new $i(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,X0)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Xt),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,br),kf.copy(e.boundingBox).applyMatrix4(br),this.boundingBox.union(kf)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Vn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,br),Co.copy(e.boundingSphere).applyMatrix4(br),this.boundingSphere.union(Co)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(Ro.geometry=this.geometry,Ro.material=this.material,Ro.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Co.copy(this.boundingSphere),Co.applyMatrix4(n),e.ray.intersectsSphere(Co)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,br),zf.multiplyMatrices(n,br),Ro.matrixWorld=zf,Ro.raycast(e,ol);for(let o=0,a=ol.length;o<a;o++){let c=ol[o];c.instanceId=r,c.object=this,t.push(c)}ol.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new $i(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new _s(new Float32Array(s*this.count),s,this.count,lc,Gn));let r=this.morphTexture.source.data.data,o=0;for(let l=0;l<n.length;l++)o+=n[l];let a=this.geometry.morphTargetsRelative?1:1-o,c=s*e;return r[c]=a,r.set(n,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Us=new Vn,q0=new oe(.5,.5),al=new P,ys=class{constructor(e=new un,t=new un,n=new un,s=new un,r=new un,o=new un){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=ri,n=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],c=r[2],l=r[3],h=r[4],u=r[5],d=r[6],f=r[7],m=r[8],x=r[9],p=r[10],g=r[11],y=r[12],M=r[13],v=r[14],E=r[15];if(s[0].setComponents(l-o,f-h,g-m,E-y).normalize(),s[1].setComponents(l+o,f+h,g+m,E+y).normalize(),s[2].setComponents(l+a,f+u,g+x,E+M).normalize(),s[3].setComponents(l-a,f-u,g-x,E-M).normalize(),n)s[4].setComponents(c,d,p,v).normalize(),s[5].setComponents(l-c,f-d,g-p,E-v).normalize();else if(s[4].setComponents(l-c,f-d,g-p,E-v).normalize(),t===ri)s[5].setComponents(l+c,f+d,g+p,E+v).normalize();else if(t===Pr)s[5].setComponents(c,d,p,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Us.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Us.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Us)}intersectsSprite(e){Us.center.set(0,0,0);let t=q0.distanceTo(e.center);return Us.radius=.7071067811865476+t,Us.applyMatrix4(e.matrixWorld),this.intersectsSphere(Us)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(al.x=s.normal.x>0?e.max.x:e.min.x,al.y=s.normal.y>0?e.max.y:e.min.y,al.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(al)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Gf=new lt,Dl=class i{constructor(){this.coordinateSystem=ri,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];Gf.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new ys),n[s].setFromProjectionMatrix(Gf,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new ys),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};var Wn=class extends zn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Xe(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Nl=new P,Ol=new P,Hf=new lt,Po=new Ri,ll=new Vn,qh=new P,Vf=new P,Ci=class extends Ht{constructor(e=new Pt,t=new Wn){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)Nl.fromBufferAttribute(t,s-1),Ol.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Nl.distanceTo(Ol);e.setAttribute("lineDistance",new ft(n,1))}else je("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ll.copy(n.boundingSphere),ll.applyMatrix4(s),ll.radius+=r,e.ray.intersectsSphere(ll)===!1)return;Hf.copy(s).invert(),Po.copy(e.ray).applyMatrix4(Hf);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){let f=Math.max(0,o.start),m=Math.min(h.count,o.start+o.count);for(let x=f,p=m-1;x<p;x+=l){let g=h.getX(x),y=h.getX(x+1),M=cl(this,e,Po,c,g,y,x);M&&t.push(M)}if(this.isLineLoop){let x=h.getX(m-1),p=h.getX(f),g=cl(this,e,Po,c,x,p,m-1);g&&t.push(g)}}else{let f=Math.max(0,o.start),m=Math.min(d.count,o.start+o.count);for(let x=f,p=m-1;x<p;x+=l){let g=cl(this,e,Po,c,x,x+1,x);g&&t.push(g)}if(this.isLineLoop){let x=cl(this,e,Po,c,m-1,f,m-1);x&&t.push(x)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function cl(i,e,t,n,s,r,o){let a=i.geometry.attributes.position;if(Nl.fromBufferAttribute(a,s),Ol.fromBufferAttribute(a,r),t.distanceSqToSegment(Nl,Ol,qh,Vf)>n)return;qh.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(qh);if(!(l<e.near||l>e.far))return{distance:l,point:Vf.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}var Wf=new P,Xf=new P,_i=class extends Ci{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)Wf.fromBufferAttribute(t,s),Xf.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Wf.distanceTo(Xf);e.setAttribute("lineDistance",new ft(n,1))}else je("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},Vo=class extends Ci{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},zr=class extends zn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Xe(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},qf=new lt,ru=new Ri,hl=new Vn,ul=new P,Wo=class extends Ht{constructor(e=new Pt,t=new zr){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),hl.copy(n.boundingSphere),hl.applyMatrix4(s),hl.radius+=r,e.ray.intersectsSphere(hl)===!1)return;qf.copy(s).invert(),ru.copy(e.ray).applyMatrix4(qf);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,u=n.attributes.position;if(l!==null){let d=Math.max(0,o.start),f=Math.min(l.count,o.start+o.count);for(let m=d,x=f;m<x;m++){let p=l.getX(m);ul.fromBufferAttribute(u,p),Yf(ul,p,c,s,e,t,this)}}else{let d=Math.max(0,o.start),f=Math.min(u.count,o.start+o.count);for(let m=d,x=f;m<x;m++)ul.fromBufferAttribute(u,m),Yf(ul,m,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Yf(i,e,t,n,s,r,o){let a=ru.distanceSqToPoint(i);if(a<t){let c=new P;ru.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var Xo=class extends _n{constructor(e=[],t=er,n,s,r,o,a,c,l,h){super(e,t,n,s,r,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},vs=class extends _n{constructor(e,t,n,s,r,o,a,c,l){super(e,t,n,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Qi=class extends _n{constructor(e,t,n=bi,s,r,o,a=an,c=an,l,h=ji,u=1){if(h!==ji&&h!==as)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:u};super(d,s,r,o,a,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Dr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},qo=class extends Qi{constructor(e,t=bi,n=er,s,r,o=an,a=an,c,l=ji){let h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,t,n,s,r,o,a,c,l),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Yo=class extends _n{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},yn=class i extends Pt{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],h=[],u=[],d=0,f=0;m("z","y","x",-1,-1,n,t,e,o,r,0),m("z","y","x",1,-1,n,t,-e,o,r,1),m("x","z","y",1,1,e,n,t,s,o,2),m("x","z","y",1,-1,e,n,-t,s,o,3),m("x","y","z",1,-1,e,t,n,s,r,4),m("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new ft(l,3)),this.setAttribute("normal",new ft(h,3)),this.setAttribute("uv",new ft(u,2));function m(x,p,g,y,M,v,E,A,_,b,U){let I=v/_,C=E/b,k=v/2,V=E/2,L=A/2,N=_+1,F=b+1,H=0,ne=0,q=new P;for(let te=0;te<F;te++){let ie=te*C-V;for(let Re=0;Re<N;Re++){let $e=Re*I-k;q[x]=$e*y,q[p]=ie*M,q[g]=L,l.push(q.x,q.y,q.z),q[x]=0,q[p]=0,q[g]=A>0?1:-1,h.push(q.x,q.y,q.z),u.push(Re/_),u.push(1-te/b),H+=1}}for(let te=0;te<b;te++)for(let ie=0;ie<_;ie++){let Re=d+ie+N*te,$e=d+ie+N*(te+1),j=d+(ie+1)+N*(te+1),pe=d+(ie+1)+N*te;c.push(Re,$e,pe),c.push($e,j,pe),ne+=6}a.addGroup(f,ne,U),f+=ne,d+=H}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var $n=class i extends Pt{constructor(e=1,t=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],d=[],f=[],m=0,x=[],p=n/2,g=0;y(),o===!1&&(e>0&&M(!0),t>0&&M(!1)),this.setIndex(h),this.setAttribute("position",new ft(u,3)),this.setAttribute("normal",new ft(d,3)),this.setAttribute("uv",new ft(f,2));function y(){let v=new P,E=new P,A=0,_=(t-e)/n;for(let b=0;b<=r;b++){let U=[],I=b/r,C=I*(t-e)+e;for(let k=0;k<=s;k++){let V=k/s,L=V*c+a,N=Math.sin(L),F=Math.cos(L);E.x=C*N,E.y=-I*n+p,E.z=C*F,u.push(E.x,E.y,E.z),v.set(N,_,F).normalize(),d.push(v.x,v.y,v.z),f.push(V,1-I),U.push(m++)}x.push(U)}for(let b=0;b<s;b++)for(let U=0;U<r;U++){let I=x[U][b],C=x[U+1][b],k=x[U+1][b+1],V=x[U][b+1];(e>0||U!==0)&&(h.push(I,C,V),A+=3),(t>0||U!==r-1)&&(h.push(C,k,V),A+=3)}l.addGroup(g,A,0),g+=A}function M(v){let E=m,A=new oe,_=new P,b=0,U=v===!0?e:t,I=v===!0?1:-1;for(let k=1;k<=s;k++)u.push(0,p*I,0),d.push(0,I,0),f.push(.5,.5),m++;let C=m;for(let k=0;k<=s;k++){let L=k/s*c+a,N=Math.cos(L),F=Math.sin(L);_.x=U*F,_.y=p*I,_.z=U*N,u.push(_.x,_.y,_.z),d.push(0,I,0),A.x=N*.5+.5,A.y=F*.5*I+.5,f.push(A.x,A.y),m++}for(let k=0;k<s;k++){let V=E+k,L=C+k;v===!0?h.push(L,L+1,V):h.push(L+1,L,V),b+=3}l.addGroup(g,b,v===!0?1:2),g+=b}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Ul=class i extends $n{constructor(e=1,t=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,e,t,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(e){return new i(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var dl=new P,fl=new P,Yh=new P,pl=new Zi,kr=class extends Pt{constructor(e=null,t=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:e,thresholdAngle:t},e!==null){let s=Math.pow(10,4),r=Math.cos(Ar*t),o=e.getIndex(),a=e.getAttribute("position"),c=o?o.count:a.count,l=[0,0,0],h=["a","b","c"],u=new Array(3),d=new Map,f=[];for(let m=0;m<c;m+=3){o?(l[0]=o.getX(m),l[1]=o.getX(m+1),l[2]=o.getX(m+2)):(l[0]=m,l[1]=m+1,l[2]=m+2);let{a:x,b:p,c:g}=pl;if(x.fromBufferAttribute(a,l[0]),p.fromBufferAttribute(a,l[1]),g.fromBufferAttribute(a,l[2]),pl.getNormal(Yh),u[0]=`${Math.round(x.x*s)},${Math.round(x.y*s)},${Math.round(x.z*s)}`,u[1]=`${Math.round(p.x*s)},${Math.round(p.y*s)},${Math.round(p.z*s)}`,u[2]=`${Math.round(g.x*s)},${Math.round(g.y*s)},${Math.round(g.z*s)}`,!(u[0]===u[1]||u[1]===u[2]||u[2]===u[0]))for(let y=0;y<3;y++){let M=(y+1)%3,v=u[y],E=u[M],A=pl[h[y]],_=pl[h[M]],b=`${v}_${E}`,U=`${E}_${v}`,I=d.get(U);I?(Yh.dot(I.normal)<=r&&(f.push(A.x,A.y,A.z),f.push(_.x,_.y,_.z)),d.set(U,null)):d.has(b)||d.set(b,{index0:l[y],index1:l[M],normal:Yh.clone()})}}for(let m of d.values())if(m){let{index0:x,index1:p}=m;dl.fromBufferAttribute(a,x),fl.fromBufferAttribute(a,p),f.push(dl.x,dl.y,dl.z),f.push(fl.x,fl.y,fl.z)}this.setAttribute("position",new ft(f,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}},Qn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){je("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,o;t?o=t:o=e*n[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=n[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===o)return s/(r-1);let h=n[s],d=n[s+1]-h,f=(o-h)/d;return(s+f)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),c=t||(o.isVector2?new oe:new P);return c.copy(a).sub(o).normalize(),c}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new P,s=[],r=[],o=[],a=new P,c=new lt;for(let f=0;f<=e;f++){let m=f/e;s[f]=this.getTangentAt(m,new P)}r[0]=new P,o[0]=new P;let l=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),u<=l&&(l=u,n.set(0,1,0)),d<=l&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(s[f-1],s[f]),a.length()>Number.EPSILON){a.normalize();let m=Math.acos(gt(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(c.makeRotationAxis(a,m))}o[f].crossVectors(s[f],r[f])}if(t===!0){let f=Math.acos(gt(r[0].dot(r[e]),-1,1));f/=e,s[0].dot(a.crossVectors(r[0],r[e]))>0&&(f=-f);for(let m=1;m<=e;m++)r[m].applyMatrix4(c.makeRotationAxis(s[m],f*m)),o[m].crossVectors(s[m],r[m])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},Gr=class extends Qn{constructor(e=0,t=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(e,t=new oe){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+e*r,c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=c-this.aX,f=l-this.aY;c=d*h-f*u+this.aX,l=d*u+f*h+this.aY}return n.set(c,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Fl=class extends Gr{constructor(e,t,n,s,r,o){super(e,t,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function Xu(){let i=0,e=0,t=0,n=0;function s(r,o,a,c){i=r,e=a,t=-3*r+3*o-2*a-c,n=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,h,u){let d=(o-r)/l-(a-r)/(l+h)+(a-o)/h,f=(a-o)/h-(c-o)/(h+u)+(c-a)/u;d*=h,f*=h,s(o,a,d,f)},calc:function(r){let o=r*r,a=o*r;return i+e*r+t*o+n*a}}}var Zf=new P,Kf=new P,Zh=new Xu,Kh=new Xu,jh=new Xu,Bl=class extends Qn{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new P){let n=t,s=this.points,r=s.length,o=(r-(this.closed?0:1))*e,a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,h;this.closed||a>0?l=s[(a-1)%r]:(Kf.subVectors(s[0],s[1]).add(s[0]),l=Kf);let u=s[a%r],d=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(Zf.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Zf),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,m=Math.pow(l.distanceToSquared(u),f),x=Math.pow(u.distanceToSquared(d),f),p=Math.pow(d.distanceToSquared(h),f);x<1e-4&&(x=1),m<1e-4&&(m=x),p<1e-4&&(p=x),Zh.initNonuniformCatmullRom(l.x,u.x,d.x,h.x,m,x,p),Kh.initNonuniformCatmullRom(l.y,u.y,d.y,h.y,m,x,p),jh.initNonuniformCatmullRom(l.z,u.z,d.z,h.z,m,x,p)}else this.curveType==="catmullrom"&&(Zh.initCatmullRom(l.x,u.x,d.x,h.x,this.tension),Kh.initCatmullRom(l.y,u.y,d.y,h.y,this.tension),jh.initCatmullRom(l.z,u.z,d.z,h.z,this.tension));return n.set(Zh.calc(c),Kh.calc(c),jh.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new P().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function jf(i,e,t,n,s){let r=(n-e)*.5,o=(s-t)*.5,a=i*i,c=i*a;return(2*t-2*n+r+o)*c+(-3*t+3*n-2*r-o)*a+r*i+t}function Y0(i,e){let t=1-i;return t*t*e}function Z0(i,e){return 2*(1-i)*i*e}function K0(i,e){return i*i*e}function No(i,e,t,n){return Y0(i,e)+Z0(i,t)+K0(i,n)}function j0(i,e){let t=1-i;return t*t*t*e}function J0(i,e){let t=1-i;return 3*t*t*i*e}function $0(i,e){return 3*(1-i)*i*i*e}function Q0(i,e){return i*i*i*e}function Oo(i,e,t,n,s){return j0(i,e)+J0(i,t)+$0(i,n)+Q0(i,s)}var Zo=class extends Qn{constructor(e=new oe,t=new oe,n=new oe,s=new oe){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new oe){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Oo(e,s.x,r.x,o.x,a.x),Oo(e,s.y,r.y,o.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},zl=class extends Qn{constructor(e=new P,t=new P,n=new P,s=new P){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new P){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Oo(e,s.x,r.x,o.x,a.x),Oo(e,s.y,r.y,o.y,a.y),Oo(e,s.z,r.z,o.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ko=class extends Qn{constructor(e=new oe,t=new oe){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new oe){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new oe){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},kl=class extends Qn{constructor(e=new P,t=new P){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new P){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new P){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},jo=class extends Qn{constructor(e=new oe,t=new oe,n=new oe){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new oe){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(No(e,s.x,r.x,o.x),No(e,s.y,r.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Vs=class extends Qn{constructor(e=new P,t=new P,n=new P){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new P){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(No(e,s.x,r.x,o.x),No(e,s.y,r.y,o.y),No(e,s.z,r.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Jo=class extends Qn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new oe){let n=t,s=this.points,r=(s.length-1)*e,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],h=s[o>s.length-2?s.length-1:o+1],u=s[o>s.length-3?s.length-1:o+2];return n.set(jf(a,c.x,l.x,h.x,u.x),jf(a,c.y,l.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new oe().fromArray(s))}return this}},Gl=Object.freeze({__proto__:null,ArcCurve:Fl,CatmullRomCurve3:Bl,CubicBezierCurve:Zo,CubicBezierCurve3:zl,EllipseCurve:Gr,LineCurve:Ko,LineCurve3:kl,QuadraticBezierCurve:jo,QuadraticBezierCurve3:Vs,SplineCurve:Jo}),Hl=class extends Qn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Gl[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let o=s[r]-n,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,s=this.curves.length;n<s;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let s=0,r=this.curves;s<r.length;s++){let o=r[s],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,c=o.getPoints(a);for(let l=0;l<c.length;l++){let h=c[l];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(new Gl[s.type]().fromJSON(s))}return this.cacheLengths=null,this}},$o=class extends Hl{constructor(e){super(),this.type="Path",this.currentPoint=new oe,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new Ko(this.currentPoint.clone(),new oe(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,s){let r=new jo(this.currentPoint.clone(),new oe(e,t),new oe(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(e,t,n,s,r,o){let a=new Zo(this.currentPoint.clone(),new oe(e,t),new oe(n,s),new oe(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new Jo(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,s,r,o){let a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(e+a,t+c,n,s,r,o),this}absarc(e,t,n,s,r,o){return this.absellipse(e,t,n,n,s,r,o),this}ellipse(e,t,n,s,r,o,a,c){let l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+l,t+h,n,s,r,o,a,c),this}absellipse(e,t,n,s,r,o,a,c){let l=new Gr(e,t,n,s,r,o,a,c);if(this.curves.length>0){let u=l.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(l);let h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},Ms=class extends $o{constructor(e){super(e),this.uuid=Ti(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,s=this.holes.length;n<s;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let s=e.holes[t];this.holes.push(new $o().fromJSON(s))}return this}};function ex(i,e,t=2){let n=e&&e.length,s=n?e[0]*t:i.length,r=jp(i,0,s,t,!0),o=[];if(!r||r.next===r.prev)return o;let a,c,l;if(n&&(r=rx(i,e,r,t)),i.length>80*t){a=i[0],c=i[1];let h=a,u=c;for(let d=t;d<s;d+=t){let f=i[d],m=i[d+1];f<a&&(a=f),m<c&&(c=m),f>h&&(h=f),m>u&&(u=m)}l=Math.max(h-a,u-c),l=l!==0?32767/l:0}return Qo(r,o,t,a,c,l,0),o}function jp(i,e,t,n,s){let r;if(s===gx(i,e,t,n)>0)for(let o=e;o<t;o+=n)r=Jf(o/n|0,i[o],i[o+1],r);else for(let o=t-n;o>=e;o-=n)r=Jf(o/n|0,i[o],i[o+1],r);return r&&Hr(r,r.next)&&(ta(r),r=r.next),r}function Ws(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(Hr(t,t.next)||tn(t.prev,t,t.next)===0)){if(ta(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function Qo(i,e,t,n,s,r,o){if(!i)return;!o&&r&&hx(i,n,s,r);let a=i;for(;i.prev!==i.next;){let c=i.prev,l=i.next;if(r?nx(i,n,s,r):tx(i)){e.push(c.i,i.i,l.i),ta(i),i=l.next,a=l.next;continue}if(i=l,i===a){o?o===1?(i=ix(Ws(i),e),Qo(i,e,t,n,s,r,2)):o===2&&sx(i,e,t,n,s,r):Qo(Ws(i),e,t,n,s,r,1);break}}}function tx(i){let e=i.prev,t=i,n=i.next;if(tn(e,t,n)>=0)return!1;let s=e.x,r=t.x,o=n.x,a=e.y,c=t.y,l=n.y,h=Math.min(s,r,o),u=Math.min(a,c,l),d=Math.max(s,r,o),f=Math.max(a,c,l),m=n.next;for(;m!==e;){if(m.x>=h&&m.x<=d&&m.y>=u&&m.y<=f&&Io(s,a,r,c,o,l,m.x,m.y)&&tn(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function nx(i,e,t,n){let s=i.prev,r=i,o=i.next;if(tn(s,r,o)>=0)return!1;let a=s.x,c=r.x,l=o.x,h=s.y,u=r.y,d=o.y,f=Math.min(a,c,l),m=Math.min(h,u,d),x=Math.max(a,c,l),p=Math.max(h,u,d),g=ou(f,m,e,t,n),y=ou(x,p,e,t,n),M=i.prevZ,v=i.nextZ;for(;M&&M.z>=g&&v&&v.z<=y;){if(M.x>=f&&M.x<=x&&M.y>=m&&M.y<=p&&M!==s&&M!==o&&Io(a,h,c,u,l,d,M.x,M.y)&&tn(M.prev,M,M.next)>=0||(M=M.prevZ,v.x>=f&&v.x<=x&&v.y>=m&&v.y<=p&&v!==s&&v!==o&&Io(a,h,c,u,l,d,v.x,v.y)&&tn(v.prev,v,v.next)>=0))return!1;v=v.nextZ}for(;M&&M.z>=g;){if(M.x>=f&&M.x<=x&&M.y>=m&&M.y<=p&&M!==s&&M!==o&&Io(a,h,c,u,l,d,M.x,M.y)&&tn(M.prev,M,M.next)>=0)return!1;M=M.prevZ}for(;v&&v.z<=y;){if(v.x>=f&&v.x<=x&&v.y>=m&&v.y<=p&&v!==s&&v!==o&&Io(a,h,c,u,l,d,v.x,v.y)&&tn(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function ix(i,e){let t=i;do{let n=t.prev,s=t.next.next;!Hr(n,s)&&$p(n,t,t.next,s)&&ea(n,s)&&ea(s,n)&&(e.push(n.i,t.i,s.i),ta(t),ta(t.next),t=i=s),t=t.next}while(t!==i);return Ws(t)}function sx(i,e,t,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&fx(o,a)){let c=Qp(o,a);o=Ws(o,o.next),c=Ws(c,c.next),Qo(o,e,t,n,s,r,0),Qo(c,e,t,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function rx(i,e,t,n){let s=[];for(let r=0,o=e.length;r<o;r++){let a=e[r]*n,c=r<o-1?e[r+1]*n:i.length,l=jp(i,a,c,n,!1);l===l.next&&(l.steiner=!0),s.push(dx(l))}s.sort(ox);for(let r=0;r<s.length;r++)t=ax(s[r],t);return t}function ox(i,e){let t=i.x-e.x;if(t===0&&(t=i.y-e.y,t===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=n-s}return t}function ax(i,e){let t=lx(i,e);if(!t)return e;let n=Qp(t,i);return Ws(n,n.next),Ws(t,t.next)}function lx(i,e){let t=e,n=i.x,s=i.y,r=-1/0,o;if(Hr(i,t))return t;do{if(Hr(i,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let u=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=n&&u>r&&(r=u,o=t.x<t.next.x?t:t.next,u===n))return o}t=t.next}while(t!==e);if(!o)return null;let a=o,c=o.x,l=o.y,h=1/0;t=o;do{if(n>=t.x&&t.x>=c&&n!==t.x&&Jp(s<l?n:r,s,c,l,s<l?r:n,s,t.x,t.y)){let u=Math.abs(s-t.y)/(n-t.x);ea(t,i)&&(u<h||u===h&&(t.x>o.x||t.x===o.x&&cx(o,t)))&&(o=t,h=u)}t=t.next}while(t!==a);return o}function cx(i,e){return tn(i.prev,i,e.prev)<0&&tn(e.next,i,i.next)<0}function hx(i,e,t,n){let s=i;do s.z===0&&(s.z=ou(s.x,s.y,e,t,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,ux(s)}function ux(i){let e,t=1;do{let n=i,s;i=null;let r=null;for(e=0;n;){e++;let o=n,a=0;for(let l=0;l<t&&(a++,o=o.nextZ,!!o);l++);let c=t;for(;a>0||c>0&&o;)a!==0&&(c===0||!o||n.z<=o.z)?(s=n,n=n.nextZ,a--):(s=o,o=o.nextZ,c--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=o}r.nextZ=null,t*=2}while(e>1);return i}function ou(i,e,t,n,s){return i=(i-t)*s|0,e=(e-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function dx(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function Jp(i,e,t,n,s,r,o,a){return(s-o)*(e-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(t-o)*(e-a)&&(t-o)*(r-a)>=(s-o)*(n-a)}function Io(i,e,t,n,s,r,o,a){return!(i===o&&e===a)&&Jp(i,e,t,n,s,r,o,a)}function fx(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!px(i,e)&&(ea(i,e)&&ea(e,i)&&mx(i,e)&&(tn(i.prev,i,e.prev)||tn(i,e.prev,e))||Hr(i,e)&&tn(i.prev,i,i.next)>0&&tn(e.prev,e,e.next)>0)}function tn(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function Hr(i,e){return i.x===e.x&&i.y===e.y}function $p(i,e,t,n){let s=gl(tn(i,e,t)),r=gl(tn(i,e,n)),o=gl(tn(t,n,i)),a=gl(tn(t,n,e));return!!(s!==r&&o!==a||s===0&&ml(i,t,e)||r===0&&ml(i,n,e)||o===0&&ml(t,i,n)||a===0&&ml(t,e,n))}function ml(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function gl(i){return i>0?1:i<0?-1:0}function px(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&$p(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function ea(i,e){return tn(i.prev,i,i.next)<0?tn(i,e,i.next)>=0&&tn(i,i.prev,e)>=0:tn(i,e,i.prev)<0||tn(i,i.next,e)<0}function mx(i,e){let t=i,n=!1,s=(i.x+e.x)/2,r=(i.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function Qp(i,e){let t=au(i.i,i.x,i.y),n=au(e.i,e.x,e.y),s=i.next,r=e.prev;return i.next=e,e.prev=i,t.next=s,s.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function Jf(i,e,t,n){let s=au(i,e,t);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function ta(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function au(i,e,t){return{i,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function gx(i,e,t,n){let s=0;for(let r=e,o=t-n;r<t;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}var lu=class{static triangulate(e,t,n=2){return ex(e,t,n)}},Fs=class i{static area(e){let t=e.length,n=0;for(let s=t-1,r=0;r<t;s=r++)n+=e[s].x*e[r].y-e[r].x*e[s].y;return n*.5}static isClockWise(e){return i.area(e)<0}static triangulateShape(e,t){let n=[],s=[],r=[];$f(e),Qf(n,e);let o=e.length;t.forEach($f);for(let c=0;c<t.length;c++)s.push(o),o+=t[c].length,Qf(n,t[c]);let a=lu.triangulate(n,s);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}};function $f(i){let e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function Qf(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}var Xs=class i extends Pt{constructor(e=new Ms([new oe(.5,.5),new oe(-.5,.5),new oe(-.5,-.5),new oe(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,s=[],r=[];for(let a=0,c=e.length;a<c;a++){let l=e[a];o(l)}this.setAttribute("position",new ft(s,3)),this.setAttribute("uv",new ft(r,2)),this.computeVertexNormals();function o(a){let c=[],l=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,u=t.depth!==void 0?t.depth:1,d=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,m=t.bevelSize!==void 0?t.bevelSize:f-.1,x=t.bevelOffset!==void 0?t.bevelOffset:0,p=t.bevelSegments!==void 0?t.bevelSegments:3,g=t.extrudePath,y=t.UVGenerator!==void 0?t.UVGenerator:xx,M,v=!1,E,A,_,b;if(g){M=g.getSpacedPoints(h),v=!0,d=!1;let ae=g.isCatmullRomCurve3?g.closed:!1;E=g.computeFrenetFrames(h,ae),A=new P,_=new P,b=new P}d||(p=0,f=0,m=0,x=0);let U=a.extractPoints(l),I=U.shape,C=U.holes;if(!Fs.isClockWise(I)){I=I.reverse();for(let ae=0,ve=C.length;ae<ve;ae++){let fe=C[ae];Fs.isClockWise(fe)&&(C[ae]=fe.reverse())}}function V(ae){let fe=10000000000000001e-36,Ee=ae[0];for(let Te=1;Te<=ae.length;Te++){let ze=Te%ae.length,Be=ae[ze],_t=Be.x-Ee.x,ht=Be.y-Ee.y,Ze=_t*_t+ht*ht,B=Math.max(Math.abs(Be.x),Math.abs(Be.y),Math.abs(Ee.x),Math.abs(Ee.y)),Lt=fe*B*B;if(Ze<=Lt){ae.splice(ze,1),Te--;continue}Ee=Be}}V(I),C.forEach(V);let L=C.length,N=I;for(let ae=0;ae<L;ae++){let ve=C[ae];I=I.concat(ve)}function F(ae,ve,fe){return ve||ot("ExtrudeGeometry: vec does not exist"),ae.clone().addScaledVector(ve,fe)}let H=I.length;function ne(ae,ve,fe){let Ee,Te,ze,Be=ae.x-ve.x,_t=ae.y-ve.y,ht=fe.x-ae.x,Ze=fe.y-ae.y,B=Be*Be+_t*_t,Lt=Be*Ze-_t*ht;if(Math.abs(Lt)>Number.EPSILON){let it=Math.sqrt(B),Bt=Math.sqrt(ht*ht+Ze*Ze),ue=ve.x-_t/it,Kt=ve.y+Be/it,Qe=fe.x-Ze/Bt,rt=fe.y+ht/Bt,R=((Qe-ue)*Ze-(rt-Kt)*ht)/(Be*Ze-_t*ht);Ee=ue+Be*R-ae.x,Te=Kt+_t*R-ae.y;let T=Ee*Ee+Te*Te;if(T<=2)return new oe(Ee,Te);ze=Math.sqrt(T/2)}else{let it=!1;Be>Number.EPSILON?ht>Number.EPSILON&&(it=!0):Be<-Number.EPSILON?ht<-Number.EPSILON&&(it=!0):Math.sign(_t)===Math.sign(Ze)&&(it=!0),it?(Ee=-_t,Te=Be,ze=Math.sqrt(B)):(Ee=Be,Te=_t,ze=Math.sqrt(B/2))}return new oe(Ee/ze,Te/ze)}let q=[];for(let ae=0,ve=N.length,fe=ve-1,Ee=ae+1;ae<ve;ae++,fe++,Ee++)fe===ve&&(fe=0),Ee===ve&&(Ee=0),q[ae]=ne(N[ae],N[fe],N[Ee]);let te=[],ie,Re=q.concat();for(let ae=0,ve=L;ae<ve;ae++){let fe=C[ae];ie=[];for(let Ee=0,Te=fe.length,ze=Te-1,Be=Ee+1;Ee<Te;Ee++,ze++,Be++)ze===Te&&(ze=0),Be===Te&&(Be=0),ie[Ee]=ne(fe[Ee],fe[ze],fe[Be]);te.push(ie),Re=Re.concat(ie)}let $e;if(p===0)$e=Fs.triangulateShape(N,C);else{let ae=[],ve=[];for(let fe=0;fe<p;fe++){let Ee=fe/p,Te=f*Math.cos(Ee*Math.PI/2),ze=m*Math.sin(Ee*Math.PI/2)+x;for(let Be=0,_t=N.length;Be<_t;Be++){let ht=F(N[Be],q[Be],ze);We(ht.x,ht.y,-Te),Ee===0&&ae.push(ht)}for(let Be=0,_t=L;Be<_t;Be++){let ht=C[Be];ie=te[Be];let Ze=[];for(let B=0,Lt=ht.length;B<Lt;B++){let it=F(ht[B],ie[B],ze);We(it.x,it.y,-Te),Ee===0&&Ze.push(it)}Ee===0&&ve.push(Ze)}}$e=Fs.triangulateShape(ae,ve)}let j=$e.length,pe=m+x;for(let ae=0;ae<H;ae++){let ve=d?F(I[ae],Re[ae],pe):I[ae];v?(_.copy(E.normals[0]).multiplyScalar(ve.x),A.copy(E.binormals[0]).multiplyScalar(ve.y),b.copy(M[0]).add(_).add(A),We(b.x,b.y,b.z)):We(ve.x,ve.y,0)}for(let ae=1;ae<=h;ae++)for(let ve=0;ve<H;ve++){let fe=d?F(I[ve],Re[ve],pe):I[ve];v?(_.copy(E.normals[ae]).multiplyScalar(fe.x),A.copy(E.binormals[ae]).multiplyScalar(fe.y),b.copy(M[ae]).add(_).add(A),We(b.x,b.y,b.z)):We(fe.x,fe.y,u/h*ae)}for(let ae=p-1;ae>=0;ae--){let ve=ae/p,fe=f*Math.cos(ve*Math.PI/2),Ee=m*Math.sin(ve*Math.PI/2)+x;for(let Te=0,ze=N.length;Te<ze;Te++){let Be=F(N[Te],q[Te],Ee);We(Be.x,Be.y,u+fe)}for(let Te=0,ze=C.length;Te<ze;Te++){let Be=C[Te];ie=te[Te];for(let _t=0,ht=Be.length;_t<ht;_t++){let Ze=F(Be[_t],ie[_t],Ee);v?We(Ze.x,Ze.y+M[h-1].y,M[h-1].x+fe):We(Ze.x,Ze.y,u+fe)}}}Ae(),Ge();function Ae(){let ae=s.length/3;if(d){let ve=0,fe=H*ve;for(let Ee=0;Ee<j;Ee++){let Te=$e[Ee];It(Te[2]+fe,Te[1]+fe,Te[0]+fe)}ve=h+p*2,fe=H*ve;for(let Ee=0;Ee<j;Ee++){let Te=$e[Ee];It(Te[0]+fe,Te[1]+fe,Te[2]+fe)}}else{for(let ve=0;ve<j;ve++){let fe=$e[ve];It(fe[2],fe[1],fe[0])}for(let ve=0;ve<j;ve++){let fe=$e[ve];It(fe[0]+H*h,fe[1]+H*h,fe[2]+H*h)}}n.addGroup(ae,s.length/3-ae,0)}function Ge(){let ae=s.length/3,ve=0;ye(N,ve),ve+=N.length;for(let fe=0,Ee=C.length;fe<Ee;fe++){let Te=C[fe];ye(Te,ve),ve+=Te.length}n.addGroup(ae,s.length/3-ae,1)}function ye(ae,ve){let fe=ae.length;for(;--fe>=0;){let Ee=fe,Te=fe-1;Te<0&&(Te=ae.length-1);for(let ze=0,Be=h+p*2;ze<Be;ze++){let _t=H*ze,ht=H*(ze+1),Ze=ve+Ee+_t,B=ve+Te+_t,Lt=ve+Te+ht,it=ve+Ee+ht;Je(Ze,B,Lt,it)}}}function We(ae,ve,fe){c.push(ae),c.push(ve),c.push(fe)}function It(ae,ve,fe){pt(ae),pt(ve),pt(fe);let Ee=s.length/3,Te=y.generateTopUV(n,s,Ee-3,Ee-2,Ee-1);ct(Te[0]),ct(Te[1]),ct(Te[2])}function Je(ae,ve,fe,Ee){pt(ae),pt(ve),pt(Ee),pt(ve),pt(fe),pt(Ee);let Te=s.length/3,ze=y.generateSideWallUV(n,s,Te-6,Te-3,Te-2,Te-1);ct(ze[0]),ct(ze[1]),ct(ze[3]),ct(ze[1]),ct(ze[2]),ct(ze[3])}function pt(ae){s.push(c[ae*3+0]),s.push(c[ae*3+1]),s.push(c[ae*3+2])}function ct(ae){r.push(ae.x),r.push(ae.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return _x(t,n,e)}static fromJSON(e,t){let n=[];for(let r=0,o=e.shapes.length;r<o;r++){let a=t[e.shapes[r]];n.push(a)}let s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new Gl[s.type]().fromJSON(s)),new i(n,e.options)}},xx={generateTopUV:function(i,e,t,n,s){let r=e[t*3],o=e[t*3+1],a=e[n*3],c=e[n*3+1],l=e[s*3],h=e[s*3+1];return[new oe(r,o),new oe(a,c),new oe(l,h)]},generateSideWallUV:function(i,e,t,n,s,r){let o=e[t*3],a=e[t*3+1],c=e[t*3+2],l=e[n*3],h=e[n*3+1],u=e[n*3+2],d=e[s*3],f=e[s*3+1],m=e[s*3+2],x=e[r*3],p=e[r*3+1],g=e[r*3+2];return Math.abs(a-h)<Math.abs(o-l)?[new oe(o,1-c),new oe(l,1-u),new oe(d,1-m),new oe(x,1-g)]:[new oe(a,1-c),new oe(h,1-u),new oe(f,1-m),new oe(p,1-g)]}};function _x(i,e,t){if(t.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];t.shapes.push(r.uuid)}else t.shapes.push(i.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var qs=class i extends Pt{constructor(e=[new oe(0,-.5),new oe(.5,0),new oe(0,.5)],t=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:s},t=Math.floor(t),s=gt(s,0,Math.PI*2);let r=[],o=[],a=[],c=[],l=[],h=1/t,u=new P,d=new oe,f=new P,m=new P,x=new P,p=0,g=0;for(let y=0;y<=e.length-1;y++)switch(y){case 0:p=e[y+1].x-e[y].x,g=e[y+1].y-e[y].y,f.x=g*1,f.y=-p,f.z=g*0,x.copy(f),f.normalize(),c.push(f.x,f.y,f.z);break;case e.length-1:x.normalize(),c.push(x.x,x.y,x.z);break;default:p=e[y+1].x-e[y].x,g=e[y+1].y-e[y].y,f.x=g*1,f.y=-p,f.z=g*0,m.copy(f),f.x+=x.x,f.y+=x.y,f.z+=x.z,f.normalize(),c.push(f.x,f.y,f.z),x.copy(m)}for(let y=0;y<=t;y++){let M=n+y*h*s,v=Math.sin(M),E=Math.cos(M);for(let A=0;A<=e.length-1;A++){u.x=e[A].x*v,u.y=e[A].y,u.z=e[A].x*E,o.push(u.x,u.y,u.z),d.x=y/t,d.y=A/(e.length-1),a.push(d.x,d.y);let _=c[3*A+0]*v,b=c[3*A+1],U=c[3*A+0]*E;l.push(_,b,U)}}for(let y=0;y<t;y++)for(let M=0;M<e.length-1;M++){let v=M+y*e.length,E=v,A=v+e.length,_=v+e.length+1,b=v+1;r.push(E,A,b),r.push(_,b,A)}this.setIndex(r),this.setAttribute("position",new ft(o,3)),this.setAttribute("uv",new ft(a,2)),this.setAttribute("normal",new ft(l,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.points,e.segments,e.phiStart,e.phiLength)}};var yi=class i extends Pt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(n),c=Math.floor(s),l=a+1,h=c+1,u=e/a,d=t/c,f=[],m=[],x=[],p=[];for(let g=0;g<h;g++){let y=g*d-o;for(let M=0;M<l;M++){let v=M*u-r;m.push(v,-y,0),x.push(0,0,1),p.push(M/a),p.push(1-g/c)}}for(let g=0;g<c;g++)for(let y=0;y<a;y++){let M=y+l*g,v=y+l*(g+1),E=y+1+l*(g+1),A=y+1+l*g;f.push(M,v,A),f.push(v,E,A)}this.setIndex(f),this.setAttribute("position",new ft(m,3)),this.setAttribute("normal",new ft(x,3)),this.setAttribute("uv",new ft(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var Ys=class i extends Pt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),l=0,h=[],u=new P,d=new P,f=[],m=[],x=[],p=[];for(let g=0;g<=n;g++){let y=[],M=g/n,v=o+M*a,E=e*Math.cos(v),A=Math.sqrt(e*e-E*E),_=0;g===0&&o===0?_=.5/t:g===n&&c===Math.PI&&(_=-.5/t);for(let b=0;b<=t;b++){let U=b/t,I=s+U*r;u.x=-A*Math.cos(I),u.y=E,u.z=A*Math.sin(I),m.push(u.x,u.y,u.z),d.copy(u).normalize(),x.push(d.x,d.y,d.z),p.push(U+_,1-M),y.push(l++)}h.push(y)}for(let g=0;g<n;g++)for(let y=0;y<t;y++){let M=h[g][y+1],v=h[g][y],E=h[g+1][y],A=h[g+1][y+1];(g!==0||o>0)&&f.push(M,v,A),(g!==n-1||c<Math.PI)&&f.push(v,E,A)}this.setIndex(f),this.setAttribute("position",new ft(m,3)),this.setAttribute("normal",new ft(x,3)),this.setAttribute("uv",new ft(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var na=class i extends Pt{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r,thetaStart:o,thetaLength:a},n=Math.floor(n),s=Math.floor(s);let c=[],l=[],h=[],u=[],d=new P,f=new P,m=new P;for(let x=0;x<=n;x++){let p=o+x/n*a;for(let g=0;g<=s;g++){let y=g/s*r;f.x=(e+t*Math.cos(p))*Math.cos(y),f.y=(e+t*Math.cos(p))*Math.sin(y),f.z=t*Math.sin(p),l.push(f.x,f.y,f.z),d.x=e*Math.cos(y),d.y=e*Math.sin(y),m.subVectors(f,d).normalize(),h.push(m.x,m.y,m.z),u.push(g/s),u.push(x/n)}}for(let x=1;x<=n;x++)for(let p=1;p<=s;p++){let g=(s+1)*x+p-1,y=(s+1)*(x-1)+p-1,M=(s+1)*(x-1)+p,v=(s+1)*x+p;c.push(g,y,v),c.push(y,M,v)}this.setIndex(c),this.setAttribute("position",new ft(l,3)),this.setAttribute("normal",new ft(h,3)),this.setAttribute("uv",new ft(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};var ia=class i extends Pt{constructor(e=new Vs(new P(-1,-1,0),new P(-1,1,0),new P(1,1,0)),t=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:s,closed:r};let o=e.computeFrenetFrames(t,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new P,c=new P,l=new oe,h=new P,u=[],d=[],f=[],m=[];x(),this.setIndex(m),this.setAttribute("position",new ft(u,3)),this.setAttribute("normal",new ft(d,3)),this.setAttribute("uv",new ft(f,2));function x(){for(let M=0;M<t;M++)p(M);p(r===!1?t:0),y(),g()}function p(M){h=e.getPointAt(M/t,h);let v=o.normals[M],E=o.binormals[M];for(let A=0;A<=s;A++){let _=A/s*Math.PI*2,b=Math.sin(_),U=-Math.cos(_);c.x=U*v.x+b*E.x,c.y=U*v.y+b*E.y,c.z=U*v.z+b*E.z,c.normalize(),d.push(c.x,c.y,c.z),a.x=h.x+n*c.x,a.y=h.y+n*c.y,a.z=h.z+n*c.z,u.push(a.x,a.y,a.z)}}function g(){for(let M=1;M<=t;M++)for(let v=1;v<=s;v++){let E=(s+1)*(M-1)+(v-1),A=(s+1)*M+(v-1),_=(s+1)*M+v,b=(s+1)*(M-1)+v;m.push(E,A,b),m.push(A,_,b)}}function y(){for(let M=0;M<=t;M++)for(let v=0;v<=s;v++)l.x=M/t,l.y=v/s,f.push(l.x,l.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new i(new Gl[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}};function ir(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(ep(s))s.isRenderTargetTexture?(je("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(ep(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function Nn(i){let e={};for(let t=0;t<i.length;t++){let n=ir(i[t]);for(let s in n)e[s]=n[s]}return e}function ep(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function yx(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function qu(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Mt.workingColorSpace}var em={clone:ir,merge:Nn},vx=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Mx=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Pi=class extends zn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=vx,this.fragmentShader=Mx,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ir(e.uniforms),this.uniformsGroups=yx(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new Xe().setHex(s.value);break;case"v2":this.uniforms[n].value=new oe().fromArray(s.value);break;case"v3":this.uniforms[n].value=new P().fromArray(s.value);break;case"v4":this.uniforms[n].value=new kt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new st().fromArray(s.value);break;case"m4":this.uniforms[n].value=new lt().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Vl=class extends Pi{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Et=class extends zn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Xe(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Xe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Sa,this.normalScale=new oe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ei,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},kn=class extends Et{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new oe(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return gt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Xe(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Xe(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Xe(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return Bs('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){Bs('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var sa=class extends zn{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Xe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Xe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Sa,this.normalScale=new oe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ei,this.combine=tc,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Wl=class extends zn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Fp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Xl=class extends zn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};var ra=class extends Wn{constructor(e){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(e)}copy(e){return super.copy(e),this.scale=e.scale,this.dashSize=e.dashSize,this.gapSize=e.gapSize,this}};function xs(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function Lo(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}function bx(i){function e(s,r){return i[s]-i[r]}let t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function tp(i,e,t){let n=i.length,s=new i.constructor(n);for(let r=0,o=0;o!==n;++r){let a=t[r]*e;for(let c=0;c!==e;++c)s[o++]=i[a+c]}return s}function Sx(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let o=r[n];if(o!==void 0)if(Array.isArray(o))do o=r[n],o!==void 0&&(e.push(r.time),t.push(...o)),r=i[s++];while(r!==void 0);else if(o.toArray!==void 0)do o=r[n],o!==void 0&&(e.push(r.time),o.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do o=r[n],o!==void 0&&(e.push(r.time),t.push(o)),r=i[s++];while(r!==void 0)}var Ii=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=t[++n],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},ql=class extends Ii{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:nu,endingEnd:nu}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case iu:r=e,a=2*t-n;break;case su:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case iu:o=e,c=2*n-t;break;case su:o=1,c=n+s[1]-s[0];break;default:o=e-1,c=t}let l=(n-t)*.5,h=this.valueSize;this._weightPrev=l/(t-a),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,m=(n-t)/(s-t),x=m*m,p=x*m,g=-d*p+2*d*x-d*m,y=(1+d)*p+(-1.5-2*d)*x+(-.5+d)*m+1,M=(-1-f)*p+(1.5+f)*x+.5*m,v=f*p-f*x;for(let E=0;E!==a;++E)r[E]=g*o[h+E]+y*o[l+E]+M*o[c+E]+v*o[u+E];return r}},Yl=class extends Ii{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=(n-t)/(s-t),u=1-h;for(let d=0;d!==a;++d)r[d]=o[l+d]*u+o[c+d]*h;return r}},Zl=class extends Ii{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Kl=class extends Ii{interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=this.inTangents,u=this.outTangents;if(!h||!u){let m=(n-t)/(s-t),x=1-m;for(let p=0;p!==a;++p)r[p]=o[l+p]*x+o[c+p]*m;return r}let d=a*2,f=e-1;for(let m=0;m!==a;++m){let x=o[l+m],p=o[c+m],g=f*d+m*2,y=u[g],M=u[g+1],v=e*d+m*2,E=h[v],A=h[v+1],_=wx(n,t,y,E,s);r[m]=tm(_,x,M,A,p)}return r}};function tm(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function Tx(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function wx(i,e,t,n,s){let r=(i-e)/(s-e);for(let o=0;o<8;o++){let a=tm(r,e,t,n,s)-i;if(Math.abs(a)<1e-10)break;let c=Tx(r,e,t,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-a/c))}return r}var Xn=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=xs(t,this.TimeBufferType),this.values=xs(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:xs(e.times,Array),values:xs(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),Lo(e.settings)&&(n.settings={inTangents:xs(e.settings.inTangents,Array),outTangents:xs(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Zl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Yl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ql(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Kl(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case zs:t=this.InterpolantFactoryMethodDiscrete;break;case ks:t=this.InterpolantFactoryMethodLinear;break;case Ml:t=this.InterpolantFactoryMethodSmooth;break;case tu:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return je("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return zs;case this.InterpolantFactoryMethodLinear:return ks;case this.InterpolantFactoryMethodSmooth:return Ml;case this.InterpolantFactoryMethodBezier:return tu}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e;Lo(this.settings)&&(np(this.settings.inTangents,e),np(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;Lo(this.settings)&&(ip(this.settings.inTangents,e),ip(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(ot("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(ot("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){ot("KeyframeTrack: Time is not a valid number.",this,a,c),e=!1;break}if(o!==null&&o>c){ot("KeyframeTrack: Out of order keys.",this,a,c,o),e=!1;break}o=c}if(s!==void 0&&h0(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){ot("KeyframeTrack: Value is not a valid number.",this,a,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Ml,r=e.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=e[a],h=e[a+1];if(l!==h&&(a!==1||l!==e[0]))if(s)c=!0;else{let u=a*n,d=u-n,f=u+n;for(let m=0;m!==n;++m){let x=t[u+m];if(x!==t[d+m]||x!==t[f+m]){c=!0;break}}}if(c){if(a!==o){e[o]=e[a];let u=a*n,d=o*n;for(let f=0;f!==n;++f)t[d+f]=t[u+f]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)t[c+l]=t[a+l];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,Lo(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function np(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function ip(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}Xn.prototype.ValueTypeName="";Xn.prototype.TimeBufferType=Float32Array;Xn.prototype.ValueBufferType=Float32Array;Xn.prototype.DefaultInterpolation=ks;var es=class extends Xn{constructor(e,t,n){super(e,t,n)}};es.prototype.ValueTypeName="bool";es.prototype.ValueBufferType=Array;es.prototype.DefaultInterpolation=zs;es.prototype.InterpolantFactoryMethodLinear=void 0;es.prototype.InterpolantFactoryMethodSmooth=void 0;var oa=class extends Xn{constructor(e,t,n,s){super(e,t,n,s)}};oa.prototype.ValueTypeName="color";var ts=class extends Xn{constructor(e,t,n,s){super(e,t,n,s)}};ts.prototype.ValueTypeName="number";var jl=class extends Ii{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-t)/(s-t),l=e*a;for(let h=l+a;l!==h;l+=4)Ln.slerpFlat(r,0,o,l-a,o,l,c);return r}},ns=class extends Xn{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new jl(this.times,this.values,this.getValueSize(),e)}};ns.prototype.ValueTypeName="quaternion";ns.prototype.InterpolantFactoryMethodSmooth=void 0;var is=class extends Xn{constructor(e,t,n){super(e,t,n)}};is.prototype.ValueTypeName="string";is.prototype.ValueBufferType=Array;is.prototype.DefaultInterpolation=zs;is.prototype.InterpolantFactoryMethodLinear=void 0;is.prototype.InterpolantFactoryMethodSmooth=void 0;var bs=class extends Xn{constructor(e,t,n,s){super(e,t,n,s)}};bs.prototype.ValueTypeName="vector";var aa=class{constructor(e="",t=-1,n=[],s=Up){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=Ti(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,s=1/(e.fps||1);for(let o=0,a=n.length;o!==a;++o)t.push(Ex(n[o]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,o=n.length;r!==o;++r)t.push(Xn.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){let r=t.length,o=[];for(let a=0;a<r;a++){let c=[],l=[];c.push((a+r-1)%r,a,(a+1)%r),l.push(0,1,0);let h=bx(c);c=tp(c,1,h),l=tp(l,1,h),!s&&c[0]===0&&(c.push(r),l.push(l[0])),o.push(new ts(".morphTargetInfluences["+t[a].name+"]",c,l).scale(1/n))}return new this(e,-1,o)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let s={},r=/^([\w-]*?)([\d]+)$/;for(let a=0,c=e.length;a<c;a++){let l=e[a],h=l.name.match(r);if(h&&h.length>1){let u=h[1],d=s[u];d||(s[u]=d=[]),d.push(l)}}let o=[];for(let a in s)o.push(this.CreateFromMorphTargetSequence(a,s[a],t,n));return o}resetDuration(){let e=this.tracks,t=0;for(let n=0,s=e.length;n!==s;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function Ax(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return ts;case"vector":case"vector2":case"vector3":case"vector4":return bs;case"color":return oa;case"quaternion":return ns;case"bool":case"boolean":return es;case"string":return is}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function Ex(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=Ax(i.type);if(i.times===void 0){let n=[],s=[];Sx(i.keys,n,s,"value"),i.times=n,i.values=s}let t;return e.parse!==void 0?t=e.parse(i):t=new e(i.name,i.times,i.values,i.interpolation),Lo(i.settings)&&(t.settings={inTangents:xs(i.settings.inTangents,Float32Array),outTangents:xs(i.settings.outTangents,Float32Array)}),t}var Ai={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(sp(i)||(this.files[i]=e))},get:function(i){if(this.enabled!==!1&&!sp(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function sp(i){try{let e=i.slice(i.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var Jl=class{constructor(e,t,n){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){let u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=l.length;u<d;u+=2){let f=l[u],m=l[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},nm=new Jl,Li=class{constructor(e){this.manager=e!==void 0?e:nm,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Li.DEFAULT_MATERIAL_NAME="__DEFAULT";var Yi={},cu=class extends Error{constructor(e,t){super(e),this.response=t}},Vr=class extends Li{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=Ai.get(`file:${e}`);if(r!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0);return}if(Yi[e]!==void 0){Yi[e].push({onLoad:t,onProgress:n,onError:s});return}Yi[e]=[],Yi[e].push({onLoad:t,onProgress:n,onError:s});let o=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),a=this.mimeType,c=this.responseType;fetch(o).then(l=>{if(l.status===200||l.status===0){if(l.status===0&&je("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;let h=Yi[e],u=l.body.getReader(),d=l.headers.get("X-File-Size")||l.headers.get("Content-Length"),f=d?parseInt(d):0,m=f!==0,x=0,p=new ReadableStream({start(g){y();function y(){u.read().then(({done:M,value:v})=>{if(M)g.close();else{x+=v.byteLength;let E=new ProgressEvent("progress",{lengthComputable:m,loaded:x,total:f});for(let A=0,_=h.length;A<_;A++){let b=h[A];b.onProgress&&b.onProgress(E)}g.enqueue(v),y()}},M=>{g.error(M)})}}});return new Response(p)}else throw new cu(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then(l=>{switch(c){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then(h=>new DOMParser().parseFromString(h,a));case"json":return l.json();default:if(a==="")return l.text();{let u=/charset="?([^;"\s]*)"?/i.exec(a),d=u&&u[1]?u[1].toLowerCase():void 0,f=new TextDecoder(d);return l.arrayBuffer().then(m=>f.decode(m))}}}).then(l=>{Ai.add(`file:${e}`,l);let h=Yi[e];delete Yi[e];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onLoad&&f.onLoad(l)}}).catch(l=>{let h=Yi[e];if(h===void 0)throw this.manager.itemError(e),l;delete Yi[e];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onError&&f.onError(l)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Sr=new WeakMap,$l=class extends Li{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=Ai.get(`image:${e}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);else{let u=Sr.get(o);u===void 0&&(u=[],Sr.set(o,u)),u.push({onLoad:t,onError:s})}return o}let a=Ir("img");function c(){h(),t&&t(this);let u=Sr.get(this)||[];for(let d=0;d<u.length;d++){let f=u[d];f.onLoad&&f.onLoad(this)}Sr.delete(this),r.manager.itemEnd(e)}function l(u){h(),s&&s(u),Ai.remove(`image:${e}`);let d=Sr.get(this)||[];for(let f=0;f<d.length;f++){let m=d[f];m.onError&&m.onError(u)}Sr.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){a.removeEventListener("load",c,!1),a.removeEventListener("error",l,!1)}return a.addEventListener("load",c,!1),a.addEventListener("error",l,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),Ai.add(`image:${e}`,a),r.manager.itemStart(e),a.fetchPriority=this.priority,a.src=e,a}};var la=class extends Li{constructor(e){super(e)}load(e,t,n,s){let r=new _n,o=new $l(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){r.image=a,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},Zs=class extends Ht{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Xe(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Ks=class extends Zs{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ht.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Xe(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Jh=new lt,rp=new P,op=new P,Wr=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new oe(512,512),this.mapType=qn,this.map=null,this.mapPass=null,this.matrix=new lt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ys,this._frameExtents=new oe(1,1),this._viewportCount=1,this._viewports=[new kt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;rp.setFromMatrixPosition(e.matrixWorld),t.position.copy(rp),op.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(op),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){Jh.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Jh,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,c=s?s.x/r.x:0,l=s?s.y/r.y:0;e.coordinateSystem===Pr||e.reversedDepth?t.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,1,0,0,0,0,1):t.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,.5,.5,0,0,0,1),t.multiply(Jh)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},xl=new P,_l=new Ln,wi=new P,ca=class extends Ht{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new lt,this.projectionMatrix=new lt,this.projectionMatrixInverse=new lt,this.coordinateSystem=ri,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(xl,_l,wi),wi.x===1&&wi.y===1&&wi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(xl,_l,wi.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(xl,_l,wi),wi.x===1&&wi.y===1&&wi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(xl,_l,wi.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},gs=new P,ap=new oe,lp=new oe,gn=class extends ca{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Gs*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Ar*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Gs*2*Math.atan(Math.tan(Ar*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){gs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(gs.x,gs.y).multiplyScalar(-e/gs.z),gs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(gs.x,gs.y).multiplyScalar(-e/gs.z)}getViewSize(e,t){return this.getViewBounds(e,ap,lp),t.subVectors(lp,ap)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Ar*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,t-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},hu=class extends Wr{constructor(){super(new gn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=Gs*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},ha=class extends Zs{constructor(e,t,n=0,s=Math.PI/3,r=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Ht.DEFAULT_UP),this.updateMatrix(),this.target=new Ht,this.distance=n,this.angle=s,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new hu}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},uu=class extends Wr{constructor(){super(new gn(90,1,.5,500)),this.isPointLightShadow=!0}},ss=class extends Zs{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new uu}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},vi=class extends ca{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,o=n+e,a=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},du=class extends Wr{constructor(){super(new vi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},rs=class extends Zs{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ht.DEFAULT_UP),this.updateMatrix(),this.target=new Ht,this.shadow=new du}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var os=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var $h=new WeakMap,ua=class extends Li{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&je("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&je("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=Ai.get(`image-bitmap:${e}`);if(o!==void 0){if(r.manager.itemStart(e),o.then){o.then(l=>{$h.has(o)===!0?(s&&s($h.get(o)),r.manager.itemError(e),r.manager.itemEnd(e)):(t&&t(l),r.manager.itemEnd(e))});return}setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);return}let a={};a.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",a.headers=this.requestHeader,a.priority=this.priority,a.cache=this.cache,a.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let c=fetch(e,a).then(function(l){return l.blob()}).then(function(l){return createImageBitmap(l,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(l){return Ai.add(`image-bitmap:${e}`,l),t&&t(l),r.manager.itemEnd(e),l}).catch(function(l){s&&s(l),$h.set(c,l),Ai.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});Ai.add(`image-bitmap:${e}`,c),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Tr=-90,wr=1,Xr=class extends Ht{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new gn(Tr,wr,e,t);s.layers=this.layers,this.add(s);let r=new gn(Tr,wr,e,t);r.layers=this.layers,this.add(r);let o=new gn(Tr,wr,e,t);o.layers=this.layers,this.add(o);let a=new gn(Tr,wr,e,t);a.layers=this.layers,this.add(a);let c=new gn(Tr,wr,e,t);c.layers=this.layers,this.add(c);let l=new gn(Tr,wr,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,c]=t;for(let l of t)this.remove(l);if(e===ri)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===Pr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),m=e.xr.enabled;e.xr.enabled=!1;let x=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let p=!1;e.isWebGLRenderer===!0?p=e.state.buffers.depth.getReversed():p=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,2,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,3,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(n,4,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),n.texture.mipmapsAutoUpdate=x,e.setRenderTarget(n,5,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(u,d,f),e.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},Ql=class extends gn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var Yu="\\[\\]\\.:\\/",Rx=new RegExp("["+Yu+"]","g"),Zu="[^"+Yu+"]",Cx="[^"+Yu.replace("\\.","")+"]",Px=/((?:WC+[\/:])*)/.source.replace("WC",Zu),Ix=/(WCOD+)?/.source.replace("WCOD",Cx),Lx=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Zu),Dx=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Zu),Nx=new RegExp("^"+Px+Ix+Lx+Dx+"$"),Ox=["material","materials","bones","map"],fu=class{constructor(e,t,n){let s=n||Gt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Gt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Rx,"")}static parseTrackName(e){let t=Nx.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Ox.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let c=n(a.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){je("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){ot("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){ot("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){ot("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){ot("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){ot("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){ot("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){ot("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let o=e[s];if(o===void 0){let l=t.nodeName;ot("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){ot("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){ot("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Gt.Composite=fu;Gt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Gt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Gt.prototype.GetterByBindingType=[Gt.prototype._getValue_direct,Gt.prototype._getValue_array,Gt.prototype._getValue_arrayElement,Gt.prototype._getValue_toArray];Gt.prototype.SetterByBindingTypeAndVersioning=[[Gt.prototype._setValue_direct,Gt.prototype._setValue_direct_setNeedsUpdate,Gt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Gt.prototype._setValue_array,Gt.prototype._setValue_array_setNeedsUpdate,Gt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Gt.prototype._setValue_arrayElement,Gt.prototype._setValue_arrayElement_setNeedsUpdate,Gt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Gt.prototype._setValue_fromArray,Gt.prototype._setValue_fromArray_setNeedsUpdate,Gt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var SS=new Float32Array(1);var cp=new lt,js=class{constructor(e,t,n=0,s=1/0){this.ray=new Ri(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new Nr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):ot("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return cp.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(cp),this}intersectObject(e,t=!0,n=[]){return pu(e,this,n,t),n.sort(hp),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)pu(e[s],this,n,t);return n.sort(hp),n}};function hp(i,e){return i.distance-e.distance}function pu(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let o=0,a=r.length;o<a;o++)pu(r[o],e,t,!0)}}var qr=class{constructor(e=1,t=0,n=0){this.radius=e,this.phi=t,this.theta=n}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=gt(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(gt(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var ed=class ed{constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};ed.prototype.isMatrix2=!0;var mu=ed;var yl=new Xt,da=class extends _i{constructor(e,t=16776960){let n=new Uint16Array([0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7]),s=new Float32Array(24),r=new Pt;r.setIndex(new Qt(n,1)),r.setAttribute("position",new Qt(s,3)),super(r,new Wn({color:t,toneMapped:!1})),this.object=e,this.type="BoxHelper",this.matrixAutoUpdate=!1,this.update()}update(){if(this.object!==void 0&&yl.setFromObject(this.object),yl.isEmpty())return;let e=yl.min,t=yl.max,n=this.geometry.attributes.position,s=n.array;s[0]=t.x,s[1]=t.y,s[2]=t.z,s[3]=e.x,s[4]=t.y,s[5]=t.z,s[6]=e.x,s[7]=e.y,s[8]=t.z,s[9]=t.x,s[10]=e.y,s[11]=t.z,s[12]=t.x,s[13]=t.y,s[14]=e.z,s[15]=e.x,s[16]=t.y,s[17]=e.z,s[18]=e.x,s[19]=e.y,s[20]=e.z,s[21]=t.x,s[22]=e.y,s[23]=e.z,n.needsUpdate=!0,this.geometry.computeBoundingSphere()}setFromObject(e){return this.object=e,this.update(),this}copy(e,t){return super.copy(e,t),this.object=e.object,this}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}};var up=new P,vl,Qh,fa=class extends Ht{constructor(e=new P(0,0,1),t=new P(0,0,0),n=1,s=16776960,r=n*.2,o=r*.2){super(),this.type="ArrowHelper",vl===void 0&&(vl=new Pt,vl.setAttribute("position",new ft([0,0,0,0,1,0],3)),Qh=new Ul(.5,1,5,1),Qh.translate(0,-.5,0)),this.position.copy(t),this.line=new Ci(vl,new Wn({color:s,toneMapped:!1})),this.line.matrixAutoUpdate=!1,this.add(this.line),this.cone=new at(Qh,new Dn({color:s,toneMapped:!1})),this.cone.matrixAutoUpdate=!1,this.add(this.cone),this.setDirection(e),this.setLength(n,r,o)}setDirection(e){if(e.y>.99999)this.quaternion.set(0,0,0,1);else if(e.y<-.99999)this.quaternion.set(1,0,0,0);else{up.set(e.z,0,-e.x).normalize();let t=Math.acos(e.y);this.quaternion.setFromAxisAngle(up,t)}}setLength(e,t=e*.2,n=t*.2){this.line.scale.set(1,Math.max(1e-4,e-t),1),this.line.updateMatrix(),this.cone.scale.set(n,t,n),this.cone.position.y=e,this.cone.updateMatrix()}setColor(e){this.line.material.color.set(e),this.cone.material.color.set(e)}copy(e){return super.copy(e,!1),this.line.copy(e.line),this.cone.copy(e.cone),this}dispose(){super.dispose(),this.line.geometry.dispose(),this.line.material.dispose(),this.cone.geometry.dispose(),this.cone.material.dispose()}};var pa=class extends xi{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}};function Ku(i,e,t,n){let s=Ux(n);switch(t){case Du:return i*e;case lc:return i*e/s.components*s.byteLength;case cc:return i*e/s.components*s.byteLength;case Ts:return i*e*2/s.components*s.byteLength;case hc:return i*e*2/s.components*s.byteLength;case Nu:return i*e*3/s.components*s.byteLength;case Yn:return i*e*4/s.components*s.byteLength;case uc:return i*e*4/s.components*s.byteLength;case ga:case xa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case _a:case ya:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case fc:case mc:return Math.max(i,16)*Math.max(e,8)/4;case dc:case pc:return Math.max(i,8)*Math.max(e,8)/2;case gc:case xc:case yc:case vc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case _c:case va:case Mc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case bc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Sc:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Tc:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case wc:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Ac:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Ec:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Rc:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Cc:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Pc:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Ic:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Lc:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Dc:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Nc:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Oc:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Uc:case Fc:case Bc:return Math.ceil(i/4)*Math.ceil(e/4)*16;case zc:case kc:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Ma:case Gc:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Ux(i){switch(i){case qn:case Cu:return{byteLength:1,components:1};case Jr:case Pu:case Si:return{byteLength:2,components:1};case oc:case ac:return{byteLength:2,components:4};case bi:case rc:case Gn:return{byteLength:4,components:1};case Iu:case Lu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?je("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Tm(){let i=null,e=!1,t=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),t(r,o)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Bx(i){let e=new WeakMap;function t(a,c){let l=a.array,h=a.usage,u=l.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,l,h),a.onUploadCallback();let f;if(l instanceof Float32Array)f=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)f=i.HALF_FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=i.SHORT;else if(l instanceof Uint32Array)f=i.UNSIGNED_INT;else if(l instanceof Int32Array)f=i.INT;else if(l instanceof Int8Array)f=i.BYTE;else if(l instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,c,l){let h=c.array,u=c.updateRanges;if(i.bindBuffer(l,a),u.length===0)i.bufferSubData(l,0,h);else{u.sort((f,m)=>f.start-m.start);let d=0;for(let f=1;f<u.length;f++){let m=u[d],x=u[f];x.start<=m.start+m.count+1?m.count=Math.max(m.count,x.start+x.count-m.start):(++d,u[d]=x)}u.length=d+1;for(let f=0,m=u.length;f<m;f++){let x=u[f];i.bufferSubData(l,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=e.get(a);c&&(i.deleteBuffer(c.buffer),e.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=e.get(a);if(l===void 0)e.set(a,t(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}var zx=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,kx=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Gx=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Hx=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Vx=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Wx=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Xx=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,qx=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Yx=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Zx=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Kx=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,jx=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Jx=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,$x=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Qx=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,e_=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,t_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,n_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,i_=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,s_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,r_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,o_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,a_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,l_=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,c_=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,h_=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,u_=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,d_=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,f_=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,p_="gl_FragColor = linearToOutputTexel( gl_FragColor );",m_=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,g_=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,x_=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,__=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,y_=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,v_=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,M_=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,b_=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,S_=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,T_=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,w_=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,A_=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,E_=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,R_=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,C_=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,P_=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,I_=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,L_=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,D_=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,N_=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,O_=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,U_=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,F_=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,B_=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,z_=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,k_=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,G_=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,H_=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,V_=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,W_=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,X_=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,q_=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Y_=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Z_=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,K_=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,j_=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,J_=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,$_=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Q_=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ey=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,ty=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ny=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,iy=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,sy=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ry=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,oy=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,ay=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,ly=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,cy=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,hy=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,uy=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,dy=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,fy=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,py=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,my=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,gy=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,xy=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,_y=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,yy=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,vy=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,My=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,by=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Sy=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Ty=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,wy=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Ay=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Ey=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Ry=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Cy=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Py=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Iy=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Ly=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Dy=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Ny=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Oy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Uy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Fy=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,By=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,zy=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ky=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Gy=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Hy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Vy=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Wy=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Xy=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,qy=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Yy=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Zy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Ky=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jy=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Jy=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,$y=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Qy=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ev=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,tv=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,nv=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,iv=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,sv=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,rv=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,ov=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,av=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,lv=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,cv=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,hv=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,uv=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,dv=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,fv=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,pv=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,mv=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,gv=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,xv=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,xt={alphahash_fragment:zx,alphahash_pars_fragment:kx,alphamap_fragment:Gx,alphamap_pars_fragment:Hx,alphatest_fragment:Vx,alphatest_pars_fragment:Wx,aomap_fragment:Xx,aomap_pars_fragment:qx,batching_pars_vertex:Yx,batching_vertex:Zx,begin_vertex:Kx,beginnormal_vertex:jx,bsdfs:Jx,iridescence_fragment:$x,bumpmap_pars_fragment:Qx,clipping_planes_fragment:e_,clipping_planes_pars_fragment:t_,clipping_planes_pars_vertex:n_,clipping_planes_vertex:i_,color_fragment:s_,color_pars_fragment:r_,color_pars_vertex:o_,color_vertex:a_,common:l_,defaultnormal_vertex:c_,displacementmap_pars_vertex:h_,displacementmap_vertex:u_,emissivemap_fragment:d_,emissivemap_pars_fragment:f_,colorspace_fragment:p_,colorspace_pars_fragment:m_,envmap_fragment:g_,envmap_common_pars_fragment:x_,envmap_pars_fragment:__,envmap_pars_vertex:y_,envmap_physical_pars_fragment:P_,envmap_vertex:v_,fog_vertex:M_,fog_pars_vertex:b_,fog_fragment:S_,fog_pars_fragment:T_,gradientmap_pars_fragment:w_,lightmap_pars_fragment:A_,lights_lambert_fragment:E_,lights_lambert_pars_fragment:R_,lights_pars_begin:C_,lights_toon_fragment:I_,lights_toon_pars_fragment:L_,lights_phong_fragment:D_,lights_phong_pars_fragment:N_,lights_physical_fragment:O_,lights_physical_pars_fragment:U_,lights_fragment_begin:F_,lights_fragment_maps:B_,lights_fragment_end:z_,lightprobes_pars_fragment:k_,logdepthbuf_fragment:G_,logdepthbuf_pars_fragment:H_,logdepthbuf_pars_vertex:V_,logdepthbuf_vertex:W_,map_fragment:X_,map_pars_fragment:q_,map_particle_fragment:Y_,map_particle_pars_fragment:Z_,metalnessmap_fragment:K_,metalnessmap_pars_fragment:j_,morphinstance_vertex:J_,morphcolor_vertex:$_,morphnormal_vertex:Q_,morphtarget_pars_vertex:ey,morphtarget_vertex:ty,normal_fragment_begin:ny,normal_fragment_maps:iy,normal_pars_fragment:sy,normal_pars_vertex:ry,normal_vertex:oy,normalmap_pars_fragment:ay,clearcoat_normal_fragment_begin:ly,clearcoat_normal_fragment_maps:cy,clearcoat_pars_fragment:hy,iridescence_pars_fragment:uy,opaque_fragment:dy,packing:fy,premultiplied_alpha_fragment:py,project_vertex:my,dithering_fragment:gy,dithering_pars_fragment:xy,roughnessmap_fragment:_y,roughnessmap_pars_fragment:yy,shadowmap_pars_fragment:vy,shadowmap_pars_vertex:My,shadowmap_vertex:by,shadowmask_pars_fragment:Sy,skinbase_vertex:Ty,skinning_pars_vertex:wy,skinning_vertex:Ay,skinnormal_vertex:Ey,specularmap_fragment:Ry,specularmap_pars_fragment:Cy,tonemapping_fragment:Py,tonemapping_pars_fragment:Iy,transmission_fragment:Ly,transmission_pars_fragment:Dy,uv_pars_fragment:Ny,uv_pars_vertex:Oy,uv_vertex:Uy,worldpos_vertex:Fy,background_vert:By,background_frag:zy,backgroundCube_vert:ky,backgroundCube_frag:Gy,cube_vert:Hy,cube_frag:Vy,depth_vert:Wy,depth_frag:Xy,distance_vert:qy,distance_frag:Yy,equirect_vert:Zy,equirect_frag:Ky,linedashed_vert:jy,linedashed_frag:Jy,meshbasic_vert:$y,meshbasic_frag:Qy,meshlambert_vert:ev,meshlambert_frag:tv,meshmatcap_vert:nv,meshmatcap_frag:iv,meshnormal_vert:sv,meshnormal_frag:rv,meshphong_vert:ov,meshphong_frag:av,meshphysical_vert:lv,meshphysical_frag:cv,meshtoon_vert:hv,meshtoon_frag:uv,points_vert:dv,points_frag:fv,shadow_vert:pv,shadow_frag:mv,sprite_vert:gv,sprite_frag:xv},Le={common:{diffuse:{value:new Xe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new st},alphaMap:{value:null},alphaMapTransform:{value:new st},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new st}},envmap:{envMap:{value:null},envMapRotation:{value:new st},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new st}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new st}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new st},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new st},normalScale:{value:new oe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new st},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new st}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new st}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new st}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Xe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Xe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new st},alphaTest:{value:0},uvTransform:{value:new st}},sprite:{diffuse:{value:new Xe(16777215)},opacity:{value:1},center:{value:new oe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new st},alphaMap:{value:null},alphaMapTransform:{value:new st},alphaTest:{value:0}}},Ui={basic:{uniforms:Nn([Le.common,Le.specularmap,Le.envmap,Le.aomap,Le.lightmap,Le.fog]),vertexShader:xt.meshbasic_vert,fragmentShader:xt.meshbasic_frag},lambert:{uniforms:Nn([Le.common,Le.specularmap,Le.envmap,Le.aomap,Le.lightmap,Le.emissivemap,Le.bumpmap,Le.normalmap,Le.displacementmap,Le.fog,Le.lights,{emissive:{value:new Xe(0)},envMapIntensity:{value:1}}]),vertexShader:xt.meshlambert_vert,fragmentShader:xt.meshlambert_frag},phong:{uniforms:Nn([Le.common,Le.specularmap,Le.envmap,Le.aomap,Le.lightmap,Le.emissivemap,Le.bumpmap,Le.normalmap,Le.displacementmap,Le.fog,Le.lights,{emissive:{value:new Xe(0)},specular:{value:new Xe(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:xt.meshphong_vert,fragmentShader:xt.meshphong_frag},standard:{uniforms:Nn([Le.common,Le.envmap,Le.aomap,Le.lightmap,Le.emissivemap,Le.bumpmap,Le.normalmap,Le.displacementmap,Le.roughnessmap,Le.metalnessmap,Le.fog,Le.lights,{emissive:{value:new Xe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:xt.meshphysical_vert,fragmentShader:xt.meshphysical_frag},toon:{uniforms:Nn([Le.common,Le.aomap,Le.lightmap,Le.emissivemap,Le.bumpmap,Le.normalmap,Le.displacementmap,Le.gradientmap,Le.fog,Le.lights,{emissive:{value:new Xe(0)}}]),vertexShader:xt.meshtoon_vert,fragmentShader:xt.meshtoon_frag},matcap:{uniforms:Nn([Le.common,Le.bumpmap,Le.normalmap,Le.displacementmap,Le.fog,{matcap:{value:null}}]),vertexShader:xt.meshmatcap_vert,fragmentShader:xt.meshmatcap_frag},points:{uniforms:Nn([Le.points,Le.fog]),vertexShader:xt.points_vert,fragmentShader:xt.points_frag},dashed:{uniforms:Nn([Le.common,Le.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:xt.linedashed_vert,fragmentShader:xt.linedashed_frag},depth:{uniforms:Nn([Le.common,Le.displacementmap]),vertexShader:xt.depth_vert,fragmentShader:xt.depth_frag},normal:{uniforms:Nn([Le.common,Le.bumpmap,Le.normalmap,Le.displacementmap,{opacity:{value:1}}]),vertexShader:xt.meshnormal_vert,fragmentShader:xt.meshnormal_frag},sprite:{uniforms:Nn([Le.sprite,Le.fog]),vertexShader:xt.sprite_vert,fragmentShader:xt.sprite_frag},background:{uniforms:{uvTransform:{value:new st},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:xt.background_vert,fragmentShader:xt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new st}},vertexShader:xt.backgroundCube_vert,fragmentShader:xt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:xt.cube_vert,fragmentShader:xt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:xt.equirect_vert,fragmentShader:xt.equirect_frag},distance:{uniforms:Nn([Le.common,Le.displacementmap,{referencePosition:{value:new P},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:xt.distance_vert,fragmentShader:xt.distance_frag},shadow:{uniforms:Nn([Le.lights,Le.fog,{color:{value:new Xe(0)},opacity:{value:1}}]),vertexShader:xt.shadow_vert,fragmentShader:xt.shadow_frag}};Ui.physical={uniforms:Nn([Ui.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new st},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new st},clearcoatNormalScale:{value:new oe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new st},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new st},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new st},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new st},sheen:{value:0},sheenColor:{value:new Xe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new st},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new st},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new st},transmissionSamplerSize:{value:new oe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new st},attenuationDistance:{value:0},attenuationColor:{value:new Xe(0)},specularColor:{value:new Xe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new st},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new st},anisotropyVector:{value:new oe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new st}}]),vertexShader:xt.meshphysical_vert,fragmentShader:xt.meshphysical_frag};var Vc={r:0,b:0,g:0},_v=new lt,wm=new st;wm.set(-1,0,0,0,1,0,0,0,1);function yv(i,e,t,n,s,r){let o=new Xe(0),a=s===!0?0:1,c,l,h=null,u=0,d=null;function f(y){let M=y.isScene===!0?y.background:null;if(M&&M.isTexture){let v=y.backgroundBlurriness>0;M=e.get(M,v)}return M}function m(y){let M=!1,v=f(y);v===null?p(o,a):v&&v.isColor&&(p(v,1),M=!0);let E=i.xr.getEnvironmentBlendMode();E==="additive"?t.buffers.color.setClear(0,0,0,1,r):E==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||M)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function x(y,M){let v=f(M);v&&v.isCubeTexture?(l===void 0&&(l=new at(new yn(1,1,1),new Pi({name:"BackgroundCubeMaterial",uniforms:ir(Ui.backgroundCube.uniforms),vertexShader:Ui.backgroundCube.vertexShader,fragmentShader:Ui.backgroundCube.fragmentShader,side:Rn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(E,A,_){this.matrixWorld.copyPosition(_.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=v,l.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(_v.makeRotationFromEuler(M.backgroundRotation)).transpose(),v.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(wm),l.material.toneMapped=Mt.getTransfer(v.colorSpace)!==Ft,(h!==v||u!==v.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,h=v,u=v.version,d=i.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null)):v&&v.isTexture&&(c===void 0&&(c=new at(new yi(2,2),new Pi({name:"BackgroundMaterial",uniforms:ir(Ui.background.uniforms),vertexShader:Ui.background.vertexShader,fragmentShader:Ui.background.fragmentShader,side:Di,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=v,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.toneMapped=Mt.getTransfer(v.colorSpace)!==Ft,v.matrixAutoUpdate===!0&&v.updateMatrix(),c.material.uniforms.uvTransform.value.copy(v.matrix),(h!==v||u!==v.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,h=v,u=v.version,d=i.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function p(y,M){y.getRGB(Vc,qu(i)),t.buffers.color.setClear(Vc.r,Vc.g,Vc.b,M,r)}function g(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(y,M=1){o.set(y),a=M,p(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(y){a=y,p(o,a)},render:m,addToRenderList:x,dispose:g}}function vv(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,o=!1;function a(C,k,V,L,N){let F=!1,H=u(C,L,V,k);r!==H&&(r=H,l(r.object)),F=f(C,L,V,N),F&&m(C,L,V,N),N!==null&&e.update(N,i.ELEMENT_ARRAY_BUFFER),(F||o)&&(o=!1,v(C,k,V,L),N!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(N).buffer))}function c(){return i.createVertexArray()}function l(C){return i.bindVertexArray(C)}function h(C){return i.deleteVertexArray(C)}function u(C,k,V,L){let N=L.wireframe===!0,F=n[k.id];F===void 0&&(F={},n[k.id]=F);let H=C.isInstancedMesh===!0?C.id:0,ne=F[H];ne===void 0&&(ne={},F[H]=ne);let q=ne[V.id];q===void 0&&(q={},ne[V.id]=q);let te=q[N];return te===void 0&&(te=d(c()),q[N]=te),te}function d(C){let k=[],V=[],L=[];for(let N=0;N<t;N++)k[N]=0,V[N]=0,L[N]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:k,enabledAttributes:V,attributeDivisors:L,object:C,attributes:{},index:null}}function f(C,k,V,L){let N=r.attributes,F=k.attributes,H=0,ne=V.getAttributes();for(let q in ne)if(ne[q].location>=0){let ie=N[q],Re=F[q];if(Re===void 0&&(q==="instanceMatrix"&&C.instanceMatrix&&(Re=C.instanceMatrix),q==="instanceColor"&&C.instanceColor&&(Re=C.instanceColor)),ie===void 0||ie.attribute!==Re||Re&&ie.data!==Re.data)return!0;H++}return r.attributesNum!==H||r.index!==L}function m(C,k,V,L){let N={},F=k.attributes,H=0,ne=V.getAttributes();for(let q in ne)if(ne[q].location>=0){let ie=F[q];ie===void 0&&(q==="instanceMatrix"&&C.instanceMatrix&&(ie=C.instanceMatrix),q==="instanceColor"&&C.instanceColor&&(ie=C.instanceColor));let Re={};Re.attribute=ie,ie&&ie.data&&(Re.data=ie.data),N[q]=Re,H++}r.attributes=N,r.attributesNum=H,r.index=L}function x(){let C=r.newAttributes;for(let k=0,V=C.length;k<V;k++)C[k]=0}function p(C){g(C,0)}function g(C,k){let V=r.newAttributes,L=r.enabledAttributes,N=r.attributeDivisors;V[C]=1,L[C]===0&&(i.enableVertexAttribArray(C),L[C]=1),N[C]!==k&&(i.vertexAttribDivisor(C,k),N[C]=k)}function y(){let C=r.newAttributes,k=r.enabledAttributes;for(let V=0,L=k.length;V<L;V++)k[V]!==C[V]&&(i.disableVertexAttribArray(V),k[V]=0)}function M(C,k,V,L,N,F,H){H===!0?i.vertexAttribIPointer(C,k,V,N,F):i.vertexAttribPointer(C,k,V,L,N,F)}function v(C,k,V,L){x();let N=L.attributes,F=V.getAttributes(),H=k.defaultAttributeValues;for(let ne in F){let q=F[ne];if(q.location>=0){let te=N[ne];if(te===void 0&&(ne==="instanceMatrix"&&C.instanceMatrix&&(te=C.instanceMatrix),ne==="instanceColor"&&C.instanceColor&&(te=C.instanceColor)),te!==void 0){let ie=te.normalized,Re=te.itemSize,$e=e.get(te);if($e===void 0)continue;let j=$e.buffer,pe=$e.type,Ae=$e.bytesPerElement,Ge=pe===i.INT||pe===i.UNSIGNED_INT||te.gpuType===rc;if(te.isInterleavedBufferAttribute){let ye=te.data,We=ye.isInterleavedBuffer===!0?ye.stride:ye.itemSize,It=te.offset;if(ye.isInstancedInterleavedBuffer||ye.isInstancedBufferAttribute){for(let Je=0;Je<q.locationSize;Je++)g(q.location+Je,ye.meshPerAttribute);C.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=ye.meshPerAttribute*ye.count)}else for(let Je=0;Je<q.locationSize;Je++)p(q.location+Je);i.bindBuffer(i.ARRAY_BUFFER,j);for(let Je=0;Je<q.locationSize;Je++)M(q.location+Je,Re/q.locationSize,pe,ie,We*Ae,(It+Re/q.locationSize*Je)*Ae,Ge)}else{if(te.isInstancedBufferAttribute){for(let ye=0;ye<q.locationSize;ye++)g(q.location+ye,te.meshPerAttribute);C.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=te.meshPerAttribute*te.count)}else for(let ye=0;ye<q.locationSize;ye++)p(q.location+ye);i.bindBuffer(i.ARRAY_BUFFER,j);for(let ye=0;ye<q.locationSize;ye++)M(q.location+ye,Re/q.locationSize,pe,ie,Re*Ae,Re/q.locationSize*ye*Ae,Ge)}}else if(H!==void 0){let ie=H[ne];if(ie!==void 0)switch(ie.length){case 2:i.vertexAttrib2fv(q.location,ie);break;case 3:i.vertexAttrib3fv(q.location,ie);break;case 4:i.vertexAttrib4fv(q.location,ie);break;default:i.vertexAttrib1fv(q.location,ie)}}}}y()}function E(){U();for(let C in n){let k=n[C];for(let V in k){let L=k[V];for(let N in L){let F=L[N];for(let H in F)h(F[H].object),delete F[H];delete L[N]}}delete n[C]}}function A(C){if(n[C.id]===void 0)return;let k=n[C.id];for(let V in k){let L=k[V];for(let N in L){let F=L[N];for(let H in F)h(F[H].object),delete F[H];delete L[N]}}delete n[C.id]}function _(C){for(let k in n){let V=n[k];for(let L in V){let N=V[L];if(N[C.id]===void 0)continue;let F=N[C.id];for(let H in F)h(F[H].object),delete F[H];delete N[C.id]}}}function b(C){for(let k in n){let V=n[k],L=C.isInstancedMesh===!0?C.id:0,N=V[L];if(N!==void 0){for(let F in N){let H=N[F];for(let ne in H)h(H[ne].object),delete H[ne];delete N[F]}delete V[L],Object.keys(V).length===0&&delete n[k]}}}function U(){I(),o=!0,r!==s&&(r=s,l(r.object))}function I(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:U,resetDefaultState:I,dispose:E,releaseStatesOfGeometry:A,releaseStatesOfObject:b,releaseStatesOfProgram:_,initAttributes:x,enableAttribute:p,disableUnusedAttributes:y}}function Mv(i,e,t){let n;function s(c){n=c}function r(c,l){i.drawArrays(n,c,l),t.update(l,n,1)}function o(c,l,h){h!==0&&(i.drawArraysInstanced(n,c,l,h),t.update(l,n,h))}function a(c,l,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,h);let d=0;for(let f=0;f<h;f++)d+=l[f];t.update(d,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function bv(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let _=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(_){return!(_!==Yn&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(_){let b=_===Si&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(_!==qn&&_!==Gn&&!b&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(_){if(_==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",h=c(l);h!==l&&(je("WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=t.logarithmicDepthBuffer===!0&&u===!1;t.reversedDepthBuffer===!0&&u===!1&&je("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&u===!0&&je("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),p=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),M=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),E=i.getParameter(i.MAX_SAMPLES),A=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:m,maxTextureSize:x,maxCubemapSize:p,maxAttributes:g,maxVertexUniforms:y,maxVaryings:M,maxFragmentUniforms:v,maxSamples:E,samples:A}}function Sv(i){let e=this,t=null,n=0,s=!1,r=!1,o=new un,a=new st,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||s;return s=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,f){let m=u.clippingPlanes,x=u.clipIntersection,p=u.clipShadows,g=i.get(u);if(!s||m===null||m.length===0||r&&!p)r?h(null):l();else{let y=r?0:n,M=y*4,v=g.clippingState||null;c.value=v,v=h(m,d,M,f);for(let E=0;E!==M;++E)v[E]=t[E];g.clippingState=v,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=y}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,d,f,m){let x=u!==null?u.length:0,p=null;if(x!==0){if(p=c.value,m!==!0||p===null){let g=f+x*4,y=d.matrixWorldInverse;a.getNormalMatrix(y),(p===null||p.length<g)&&(p=new Float32Array(g));for(let M=0,v=f;M!==x;++M,v+=4)o.copy(u[M]).applyMatrix4(y,a),o.normal.toArray(p,v),p[v+3]=o.constant}c.value=p,c.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,p}}var Aa=class extends Bn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Xo(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new yn(5,5,5),r=new Pi({name:"CubemapFromEquirect",uniforms:ir(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Rn,blending:$s});r.uniforms.tEquirect.value=t;let o=new at(s,r),a=t.minFilter;return t.minFilter===ai&&(t.minFilter=xn),new Xr(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}},im=256,Tv=3,wv=20,Am=256,Em=16,Av=3,Ev=new P,Rv=new Xe,to=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Xr(1,10,null),this._boxMesh=new at(new yn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:o=256,position:a=Ev}=r,c=this._renderer;this._setSize(o);let l=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let u=c.autoClear,d=c.autoClearColor,f=c.autoClearDepth,m=c.autoClearStencil,x=e.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,x===null&&(e.background=c.getClearColor(Rv));let p=new Xr(n,s,h);return p.position.copy(a),p.update(c,e),c.autoClear=u,c.autoClearColor=d,c.autoClearDepth=f,c.autoClearStencil=m,e.background=x,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(l,t)),this._applyPMREM(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=om(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=rm(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(im,Hu(e))}_fromTexture(e,t){e.mapping===er||e.mapping===Kr?this._setSize(e.image.length===0?im:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=sm(e,!1,!1),n=Math.log2(e)-Tv;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=sm(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let o=e.width>>t;e.viewport.set(0,0,o,o),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===er||e.mapping===Kr?(this._cubemapMaterial===null&&(this._cubemapMaterial=om()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=rm()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Cv(),this._integrationMaterial=Pv());let t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Em);for(let o=0;o<=n;o++){let a=i.lodToRoughness(o,n);if(o>n-Av)r.roughness.value=a,this._renderCube(e,o,this._integrationMaterial);else{let c=a>0?Math.log2(t)+.5*Math.log2(6/(Am*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=c,this._renderCube(e,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Iv());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,n),s.envMap.value=e.texture,this._renderCube(r,0,n)}};function sm(i,e,t){return new Aa(i,{minFilter:ai,generateMipmaps:e,type:Si,colorSpace:Fn,depthBuffer:t})}function Ea(i,e,t){return new Pi({name:i,uniforms:e,vertexShader:xt.cube_vert,fragmentShader:t,side:Rn,blending:$s,depthTest:!1,depthWrite:!1})}function Cv(){return Ea("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Am}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Pv(){return Ea("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Em}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Iv(){return Ea("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${wv}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function rm(){return Ea("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function om(){return Ea("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Lv(i){let e=new WeakMap,t=new WeakMap,n=null;function s(d,f=!1){return d==null?null:f?o(d):r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===nc||f===ic)if(e.has(d)){let m=e.get(d).texture;return a(m,d.mapping)}else{let m=d.image;if(m&&m.height>0){let x=new Aa(m.height);return x.fromEquirectangularTexture(i,d),e.set(d,x),d.addEventListener("dispose",l),a(x.texture,d.mapping)}else return null}}return d}function o(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,m=f===nc||f===ic,x=f===er||f===Kr;if(m||x){let p=t.get(d),g=p!==void 0?p.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==g)return n===null&&(n=new to(i)),p=m?n.fromEquirectangular(d,p):n.fromCubemap(d,p),p.texture.pmremVersion=d.pmremVersion,t.set(d,p),p.texture;if(p!==void 0)return p.texture;{let y=d.image;return m&&y&&y.height>0||x&&y&&c(y)?(n===null&&(n=new to(i)),p=m?n.fromEquirectangular(d):n.fromCubemap(d),p.texture.pmremVersion=d.pmremVersion,t.set(d,p),d.addEventListener("dispose",h),p.texture):null}}}return d}function a(d,f){return f===nc?d.mapping=er:f===ic&&(d.mapping=Kr),d}function c(d){let f=0,m=6;for(let x=0;x<m;x++)d[x]!==void 0&&f++;return f===m}function l(d){let f=d.target;f.removeEventListener("dispose",l);let m=e.get(f);m!==void 0&&(e.delete(f),m.dispose())}function h(d){let f=d.target;f.removeEventListener("dispose",h);let m=t.get(f);m!==void 0&&(t.delete(f),m.dispose())}function u(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:u}}function Dv(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Bs("WebGLRenderer: "+n+" extension not supported."),s}}}function Nv(i,e,t,n){let s={},r=new WeakMap,o=new FinalizationRegistry(m=>delete s[m]);function a(m){c(m.target)}function c(m){m.index!==null&&e.remove(m.index);for(let p in m.attributes)e.remove(m.attributes[p]);m.removeEventListener("dispose",a),delete s[m.id],o.unregister(m);let x=r.get(m);x&&(e.remove(x),r.delete(m)),n.releaseStatesOfGeometry(m),m.isInstancedBufferGeometry===!0&&delete m._maxInstanceCount,t.memory.geometries--}function l(m,x){return s[x.id]!==void 0||(x.addEventListener("dispose",a),s[x.id]=new WeakRef(x),o.register(x,x.id,x),t.memory.geometries++),x}function h(m){let x=m.attributes;for(let p in x)e.update(x[p],i.ARRAY_BUFFER)}function u(m){let x=m.index,p=m.attributes.position,g=0;if(p===void 0)return;let y=x!==null?x.array.length:p.array.length/3-1,M=p.count>=65535?ko:zo,v=new M(Math.ceil(y/3)*6,1),E=v.array;if(x!==null){let _=x.array;g=x.version;for(let b=0,U=0;b<y;b+=3){let I=_[b+0],C=_[b+1],k=_[b+2];E[U++]=I,E[U++]=C,E[U++]=C,E[U++]=k,E[U++]=k,E[U++]=I}}else{g=p.version;for(let _=0,b=0;_<y;_+=3){let U=_+0,I=_+1,C=_+2;E[b++]=U,E[b++]=I,E[b++]=I,E[b++]=C,E[b++]=C,E[b++]=U}}v.version=g;let A=r.get(m);A&&e.remove(A),r.set(m,v)}function d(m){let x=r.get(m);if(x){let p=m.index;p!==null&&x.version<p.version&&u(m)}else u(m);return r.get(m)}function f(){for(let m in s){let x=s[m].deref();x!==void 0&&c(x)}}return{get:l,update:h,getWireframeAttribute:d,dispose:f}}function Ov(i,e,t){let n;function s(u){n=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function c(u,d){i.drawElements(n,d,r,u*o),t.update(d,n,1)}function l(u,d,f){f!==0&&(i.drawElementsInstanced(n,d,r,u*o,f),t.update(d,n,f))}function h(u,d,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,u,0,f);let x=0;for(let p=0;p<f;p++)x+=d[p];t.update(x,n,1)}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h}function Uv(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:ot("WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Fv(i,e,t){let n=new WeakMap,s=new kt;function r(o,a,c){let l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(a);if(d===void 0||d.count!==u){let U=function(){_.dispose(),n.delete(a),a.removeEventListener("dispose",U)};d!==void 0&&d.texture.dispose();let f=a.morphAttributes.position!==void 0,m=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],y=a.morphAttributes.color||[],M=0;f===!0&&(M=1),m===!0&&(M=2),x===!0&&(M=3);let v=a.attributes.position.count*M,E=1;v>e.maxTextureSize&&(E=Math.ceil(v/e.maxTextureSize),v=e.maxTextureSize);let A=new Float32Array(v*E*4*u),_=new Bo(A,v,E,u);_.type=Gn,_.needsUpdate=!0;let b=M*4;for(let I=0;I<u;I++){let C=p[I],k=g[I],V=y[I],L=v*E*4*I;for(let N=0;N<C.count;N++){let F=N*b;f===!0&&(s.fromBufferAttribute(C,N),A[L+F+0]=s.x,A[L+F+1]=s.y,A[L+F+2]=s.z,A[L+F+3]=0),m===!0&&(s.fromBufferAttribute(k,N),A[L+F+4]=s.x,A[L+F+5]=s.y,A[L+F+6]=s.z,A[L+F+7]=0),x===!0&&(s.fromBufferAttribute(V,N),A[L+F+8]=s.x,A[L+F+9]=s.y,A[L+F+10]=s.z,A[L+F+11]=V.itemSize===4?s.w:1)}}d={count:u,texture:_,size:new oe(v,E)},n.set(a,d),a.addEventListener("dispose",U)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let f=0;for(let x=0;x<l.length;x++)f+=l[x];let m=a.morphTargetsRelative?1:1-f;c.getUniforms().setValue(i,"morphTargetBaseInfluence",m),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function Bv(i,e,t,n,s){let r=new WeakMap;function o(l){let h=s.render.frame,u=l.geometry,d=e.get(l,u);if(r.get(d)!==h&&(e.update(d),r.set(d,h)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==h&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,h))),l.isSkinnedMesh){let f=l.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return d}function a(){r=new WeakMap}function c(l){let h=l.target;h.removeEventListener("dispose",c),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:o,dispose:a}}var zv={[bu]:"LINEAR_TONE_MAPPING",[Su]:"REINHARD_TONE_MAPPING",[Tu]:"CINEON_TONE_MAPPING",[ma]:"ACES_FILMIC_TONE_MAPPING",[Au]:"AGX_TONE_MAPPING",[Eu]:"NEUTRAL_TONE_MAPPING",[wu]:"CUSTOM_TONE_MAPPING"};function kv(i,e,t,n,s,r){let o=new Bn(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,c=null,l=null,h=new Pt;h.setAttribute("position",new ft([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new ft([0,2,0,0,2,0],2));let u=new Vl({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new at(h,u),f=new vi(-1,1,1,-1,0,1),m=null,x=null,p=!1,g,y=null,M=[],v=!1;this.setSize=function(E,A){o.setSize(E,A),a!==null&&a.setSize(E,A),c!==null&&c.setSize(E,A);for(let _=0;_<M.length;_++){let b=M[_];b.setSize&&b.setSize(E,A)}},this.setEffects=function(E){M=E,v=M.length>0&&M[0].isRenderPass===!0;let A=o.width,_=o.height;M.length>0&&a===null&&(a=new Bn(A,_,{type:Si,depthBuffer:!1,stencilBuffer:!1}),c=new Bn(A,_,{type:Si,depthBuffer:!1,stencilBuffer:!1}));let b=s===!0&&M.some(U=>U.needsDepthTexture===!0);b!==(o.depthTexture!==null)&&(b===!0&&l===null&&(l=new Qi(A,_),r===!0&&(l.format=as,l.type=nr)),o.dispose(),o.depthTexture=b?l:null,o.resolveDepthBuffer=b,o.storeMultisampledDepthBuffer=b);for(let U=0;U<M.length;U++){let I=M[U];I.setSize&&I.setSize(A,_),b&&I.needsDepthTexture===!0&&I.setDepthTexture&&I.setDepthTexture(l)}},this.begin=function(E,A){if(p||E.toneMapping===Ni&&M.length===0)return!1;if(y=A,A!==null){let _=A.width,b=A.height;(o.width!==_||o.height!==b)&&this.setSize(_,b)}return v===!1&&E.setRenderTarget(o),g=E.toneMapping,E.toneMapping=Ni,!0},this.hasRenderPass=function(){return v},this.end=function(E,A){E.toneMapping=g,p=!0;let _=o,b=a;for(let U=0;U<M.length;U++){let I=M[U];I.enabled!==!1&&(I.render(E,b,_,A),I.needsSwap!==!1&&(_=b,b=b===a?c:a))}if(m!==E.outputColorSpace||x!==E.toneMapping){m=E.outputColorSpace,x=E.toneMapping,u.defines={},Mt.getTransfer(m)===Ft&&(u.defines.SRGB_TRANSFER="");let U=zv[x];U&&(u.defines[U]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=_.texture,E.setRenderTarget(y),E.render(d,f),y=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}var Rm=new _n,Cm=new Qi(1,1),Pm=new qo(1),Im=new Bo,Lm=new Ll,Dm=new Xo,am=[],lm=[],cm=new Float32Array(16),hm=new Float32Array(9),um=new Float32Array(4);function no(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=am[s];if(r===void 0&&(r=new Float32Array(s),am[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function vn(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Mn(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function qc(i,e){let t=lm[e];t===void 0&&(t=new Int32Array(e),lm[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Gv(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function Hv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(vn(t,e))return;i.uniform2fv(this.addr,e),Mn(t,e)}}function Vv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(vn(t,e))return;i.uniform3fv(this.addr,e),Mn(t,e)}}function Wv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(vn(t,e))return;i.uniform4fv(this.addr,e),Mn(t,e)}}function Xv(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(vn(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Mn(t,e)}else{if(vn(t,n))return;um.set(n),i.uniformMatrix2fv(this.addr,!1,um),Mn(t,n)}}function qv(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(vn(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Mn(t,e)}else{if(vn(t,n))return;hm.set(n),i.uniformMatrix3fv(this.addr,!1,hm),Mn(t,n)}}function Yv(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(vn(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Mn(t,e)}else{if(vn(t,n))return;cm.set(n),i.uniformMatrix4fv(this.addr,!1,cm),Mn(t,n)}}function Zv(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Kv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(vn(t,e))return;i.uniform2iv(this.addr,e),Mn(t,e)}}function jv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(vn(t,e))return;i.uniform3iv(this.addr,e),Mn(t,e)}}function Jv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(vn(t,e))return;i.uniform4iv(this.addr,e),Mn(t,e)}}function $v(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Qv(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(vn(t,e))return;i.uniform2uiv(this.addr,e),Mn(t,e)}}function eM(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(vn(t,e))return;i.uniform3uiv(this.addr,e),Mn(t,e)}}function tM(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(vn(t,e))return;i.uniform4uiv(this.addr,e),Mn(t,e)}}function Yc(i){return i.version===0&&(i.compareFunction=Bu,i.needsUpdate=!0),i}function nM(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Yc(Cm):r=Rm,t.setTexture2D(e||r,s)}function iM(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Lm,s)}function sM(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Yc(Pm):r=Dm,t.setTextureCube(e||r,s)}function rM(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Im,s)}function oM(i){switch(i){case 5126:return Gv;case 35664:return Hv;case 35665:return Vv;case 35666:return Wv;case 35674:return Xv;case 35675:return qv;case 35676:return Yv;case 5124:case 35670:return Zv;case 35667:case 35671:return Kv;case 35668:case 35672:return jv;case 35669:case 35673:return Jv;case 5125:return $v;case 36294:return Qv;case 36295:return eM;case 36296:return tM;case 35678:case 36198:case 36298:case 36306:case 35682:return nM;case 35679:case 36299:case 36307:return iM;case 35680:case 36300:case 36308:case 36293:return sM;case 36289:case 36303:case 36311:case 36292:return rM}}function aM(i,e){i.uniform1fv(this.addr,e)}function lM(i,e){let t=no(e,this.size,2);i.uniform2fv(this.addr,t)}function cM(i,e){let t=no(e,this.size,3);i.uniform3fv(this.addr,t)}function hM(i,e){let t=no(e,this.size,4);i.uniform4fv(this.addr,t)}function uM(i,e){let t=no(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function dM(i,e){let t=no(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function fM(i,e){let t=no(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function pM(i,e){i.uniform1iv(this.addr,e)}function mM(i,e){i.uniform2iv(this.addr,e)}function gM(i,e){i.uniform3iv(this.addr,e)}function xM(i,e){i.uniform4iv(this.addr,e)}function _M(i,e){i.uniform1uiv(this.addr,e)}function yM(i,e){i.uniform2uiv(this.addr,e)}function vM(i,e){i.uniform3uiv(this.addr,e)}function MM(i,e){i.uniform4uiv(this.addr,e)}function bM(i,e,t){let n=this.cache,s=e.length,r=qc(t,s);vn(n,r)||(i.uniform1iv(this.addr,r),Mn(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=Yc(Cm):o=Rm;for(let a=0;a!==s;++a)t.setTexture2D(e[a]||o,r[a])}function SM(i,e,t){let n=this.cache,s=e.length,r=qc(t,s);vn(n,r)||(i.uniform1iv(this.addr,r),Mn(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||Lm,r[o])}function TM(i,e,t){let n=this.cache,s=e.length,r=qc(t,s);vn(n,r)||(i.uniform1iv(this.addr,r),Mn(n,r));let o;this.type===i.SAMPLER_CUBE_SHADOW?o=Yc(Pm):o=Dm;for(let a=0;a!==s;++a)t.setTextureCube(e[a]||o,r[a])}function wM(i,e,t){let n=this.cache,s=e.length,r=qc(t,s);vn(n,r)||(i.uniform1iv(this.addr,r),Mn(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||Im,r[o])}function AM(i){switch(i){case 5126:return aM;case 35664:return lM;case 35665:return cM;case 35666:return hM;case 35674:return uM;case 35675:return dM;case 35676:return fM;case 5124:case 35670:return pM;case 35667:case 35671:return mM;case 35668:case 35672:return gM;case 35669:case 35673:return xM;case 5125:return _M;case 36294:return yM;case 36295:return vM;case 36296:return MM;case 35678:case 36198:case 36298:case 36306:case 35682:return bM;case 35679:case 36299:case 36307:return SM;case 35680:case 36300:case 36308:case 36293:return TM;case 36289:case 36303:case 36311:case 36292:return wM}}var id=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=oM(t.type)}},sd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=AM(t.type)}},rd=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],n)}}},td=/(\w+)(\])?(\[|\.)?/g;function dm(i,e){i.seq.push(e),i.map[e.id]=e}function EM(i,e,t){let n=i.name,s=n.length;for(td.lastIndex=0;;){let r=td.exec(n),o=td.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){dm(t,l===void 0?new id(a,i,e):new sd(a,i,e));break}else{let u=t.map[a];u===void 0&&(u=new rd(a),dm(t,u)),t=u}}}var eo=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=e.getActiveUniform(t,o),c=e.getUniformLocation(t,a.name);EM(a,c,this)}let s=[],r=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&n.push(o)}return n}};function fm(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var RM=37297,CM=0;function PM(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var pm=new st;function IM(i){Mt._getMatrix(pm,Mt.workingColorSpace,i);let e=`mat3( ${pm.elements.map(t=>t.toFixed(4))} )`;switch(Mt.getTransfer(i)){case Uo:return[e,"LinearTransferOETF"];case Ft:return[e,"sRGBTransferOETF"];default:return je("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function mm(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+PM(i.getShaderSource(e),a)}else return r}function LM(i,e){let t=IM(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var DM={[bu]:"Linear",[Su]:"Reinhard",[Tu]:"Cineon",[ma]:"ACESFilmic",[Au]:"AgX",[Eu]:"Neutral",[wu]:"Custom"};function NM(i,e){let t=DM[e];return t===void 0?(je("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Wc=new P;function OM(){Mt.getLuminanceCoefficients(Wc);let i=Wc.x.toFixed(4),e=Wc.y.toFixed(4),t=Wc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function UM(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(wa).join(`
`)}function FM(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function BM(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function wa(i){return i!==""}function gm(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function xm(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var zM=/^[ \t]*#include +<([\w\d./]+)>/gm;function od(i){return i.replace(zM,kM)}function kM(i,e){let t=xt[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return od(t)}var GM=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function _m(i){return i.replace(GM,HM)}function HM(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function ym(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var VM={[Js]:"SHADOWMAP_TYPE_PCF",[Yr]:"SHADOWMAP_TYPE_VSM"};function WM(i){return VM[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var XM={[Kr]:"ENVMAP_MODE_REFRACTION"};function qM(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":XM[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var YM={[tc]:"ENVMAP_BLENDING_MULTIPLY",[Dp]:"ENVMAP_BLENDING_MIX",[Np]:"ENVMAP_BLENDING_ADD"};function ZM(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":YM[i.combine]||"ENVMAP_BLENDING_NONE"}function KM(i,e,t,n){let s=i.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,c=WM(t),l=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=qM(t),u=ZM(t),d=UM(t),f=FM(r),m=s.createProgram(),x,p,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(x=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(wa).join(`
`),x.length>0&&(x+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(wa).join(`
`),p.length>0&&(p+=`
`)):(x=[ym(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(wa).join(`
`),p=[ym(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Ni?"#define TONE_MAPPING":"",t.toneMapping!==Ni?xt.tonemapping_pars_fragment:"",t.toneMapping!==Ni?NM("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",xt.colorspace_pars_fragment,LM("linearToOutputTexel",t.outputColorSpace),OM(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(wa).join(`
`)),o=od(o),o=gm(o,t),o=xm(o,t),a=od(a),a=gm(a,t),a=xm(a,t),o=_m(o),a=_m(a),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,x=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,p=["#define varying in",t.glslVersion===ku?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===ku?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let y=g+x+o,M=g+p+a,v=fm(s,s.VERTEX_SHADER,y),E=fm(s,s.FRAGMENT_SHADER,M);s.attachShader(m,v),s.attachShader(m,E),t.index0AttributeName!==void 0?s.bindAttribLocation(m,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function A(I){if(i.debug.checkShaderErrors){let C=s.getProgramInfoLog(m)||"",k=s.getShaderInfoLog(v)||"",V=s.getShaderInfoLog(E)||"",L=C.trim(),N=k.trim(),F=V.trim(),H=!0,ne=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if(H=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,m,v,E);else{let q=mm(s,v,"vertex"),te=mm(s,E,"fragment");ot("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Material Name: `+I.name+`
Material Type: `+I.type+`

Program Info Log: `+L+`
`+q+`
`+te)}else L!==""?je("WebGLProgram: Program Info Log:",L):(N===""||F==="")&&(ne=!1);ne&&(I.diagnostics={runnable:H,programLog:L,vertexShader:{log:N,prefix:x},fragmentShader:{log:F,prefix:p}})}s.deleteShader(v),s.deleteShader(E),_=new eo(s,m),b=BM(s,m)}let _;this.getUniforms=function(){return _===void 0&&A(this),_};let b;this.getAttributes=function(){return b===void 0&&A(this),b};let U=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return U===!1&&(U=s.getProgramParameter(m,RM)),U},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=CM++,this.cacheKey=e,this.usedTimes=1,this.program=m,this.vertexShader=v,this.fragmentShader=E,this}var jM=0,ad=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new ld(e),t.set(e,n)),n}},ld=class{constructor(e){this.id=jM++,this.code=e,this.usedTimes=0}};function JM(i){return i===Ts||i===va||i===Ma}function $M(i,e,t,n,s,r){let o=new Nr,a=new ad,c=new Set,l=[],h=new Map,u=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(_){return c.add(_),_===0?"uv":`uv${_}`}function m(_,b,U,I,C,k){let V=I.fog,L=C.geometry,N=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?I.environment:null,F=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,H=e.get(_.envMap||N,F),ne=d[_.type],q=n.precision;_.precision!==null&&(q=n.getMaxPrecision(_.precision),q!==_.precision&&je("WebGLProgram.getParameters:",_.precision,"not supported, using",q,"instead."));let te=L.morphAttributes.position||L.morphAttributes.normal||L.morphAttributes.color,ie=te!==void 0?te.length:0,Re=0;L.morphAttributes.position!==void 0&&(Re=1),L.morphAttributes.normal!==void 0&&(Re=2),L.morphAttributes.color!==void 0&&(Re=3);let $e,j,pe,Ae;if(ne){let we=Ui[ne];$e=we.vertexShader,j=we.fragmentShader}else{$e=_.vertexShader,j=_.fragmentShader;let we=a.getVertexShaderStage(_),Tt=a.getFragmentShaderStage(_);a.update(_,we,Tt),pe=we.id,Ae=Tt.id}let Ge=i.getRenderTarget(),ye=i.state.buffers.depth.getReversed(),We=C.isInstancedMesh===!0,It=C.isBatchedMesh===!0,Je=!!_.map,pt=!!_.matcap,ct=!!H,ae=ct&&H.isPMREMTexture===!0,ve=!!_.aoMap,fe=!!_.lightMap,Ee=!!_.bumpMap&&_.wireframe===!1,Te=!!_.normalMap,ze=!!_.displacementMap,Be=!!_.emissiveMap,_t=!!_.metalnessMap,ht=!!_.roughnessMap,Ze=_.anisotropy>0,B=_.clearcoat>0,Lt=_.diffuseRoughness>0,it=_.dispersion>0,Bt=_.retroreflectivity>0,ue=_.iridescence>0,Kt=_.sheen>0,Qe=_.transmission>0,rt=Ze&&!!_.anisotropyMap,R=B&&!!_.clearcoatMap,T=B&&!!_.clearcoatNormalMap,Y=B&&!!_.clearcoatRoughnessMap,le=Lt&&!!_.diffuseRoughnessMap,re=ue&&!!_.iridescenceMap,xe=ue&&!!_.iridescenceThicknessMap,ge=Kt&&!!_.sheenColorMap,J=Kt&&!!_.sheenRoughnessMap,ee=!!_.specularMap,me=!!_.specularColorMap,D=!!_.specularIntensityMap,se=Qe&&!!_.transmissionMap,$=Qe&&!!_.thicknessMap,Me=!!_.gradientMap,de=!!_.alphaMap,_e=_.alphaTest>0,qe=!!_.alphaHash,mt=!!_.extensions,he=Ni;_.toneMapped&&(Ge===null||Ge.isXRRenderTarget===!0)&&(he=i.toneMapping);let Ke=ae?H.isCompressedCubeTexture?H.image[0].mipmaps:H.mipmaps:null,ut={shaderID:ne,shaderType:_.type,shaderName:_.name,vertexShader:$e,fragmentShader:j,defines:_.defines,customVertexShaderID:pe,customFragmentShaderID:Ae,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:q,batching:It,batchingColor:It&&C._colorsTexture!==null,instancing:We,instancingColor:We&&C.instanceColor!==null,instancingMorph:We&&C.morphTexture!==null,outputColorSpace:Ge===null?i.outputColorSpace:Ge.isXRRenderTarget===!0?Ge.texture.colorSpace:Mt.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Je,matcap:pt,envMap:ct,envMapMode:ct&&H.mapping,envMapPMREM:ae,envMapMaxLod:ae?Ke.length-1:null,envMapSize:ae?Ke[0].width:null,aoMap:ve,lightMap:fe,bumpMap:Ee,normalMap:Te,displacementMap:ze,emissiveMap:Be,normalMapObjectSpace:Te&&_.normalMapType===Bp,normalMapTangentSpace:Te&&_.normalMapType===Sa,packedNormalMap:Te&&_.normalMapType===Sa&&JM(_.normalMap.format),metalnessMap:_t,roughnessMap:ht,anisotropy:Ze,anisotropyMap:rt,clearcoat:B,clearcoatMap:R,clearcoatNormalMap:T,clearcoatRoughnessMap:Y,diffuseRoughness:Lt,diffuseRoughnessMap:le,dispersion:it,retroreflection:Bt,iridescence:ue,iridescenceMap:re,iridescenceThicknessMap:xe,sheen:Kt,sheenColorMap:ge,sheenRoughnessMap:J,specularMap:ee,specularColorMap:me,specularIntensityMap:D,transmission:Qe,transmissionMap:se,thicknessMap:$,gradientMap:Me,opaque:_.transparent===!1&&_.blending===Zr&&_.alphaToCoverage===!1,alphaMap:de,alphaTest:_e,alphaHash:qe,combine:_.combine,mapUv:Je&&f(_.map.channel),aoMapUv:ve&&f(_.aoMap.channel),lightMapUv:fe&&f(_.lightMap.channel),bumpMapUv:Ee&&f(_.bumpMap.channel),normalMapUv:Te&&f(_.normalMap.channel),displacementMapUv:ze&&f(_.displacementMap.channel),emissiveMapUv:Be&&f(_.emissiveMap.channel),metalnessMapUv:_t&&f(_.metalnessMap.channel),roughnessMapUv:ht&&f(_.roughnessMap.channel),anisotropyMapUv:rt&&f(_.anisotropyMap.channel),clearcoatMapUv:R&&f(_.clearcoatMap.channel),clearcoatNormalMapUv:T&&f(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Y&&f(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:le&&f(_.diffuseRoughnessMap.channel),iridescenceMapUv:re&&f(_.iridescenceMap.channel),iridescenceThicknessMapUv:xe&&f(_.iridescenceThicknessMap.channel),sheenColorMapUv:ge&&f(_.sheenColorMap.channel),sheenRoughnessMapUv:J&&f(_.sheenRoughnessMap.channel),specularMapUv:ee&&f(_.specularMap.channel),specularColorMapUv:me&&f(_.specularColorMap.channel),specularIntensityMapUv:D&&f(_.specularIntensityMap.channel),transmissionMapUv:se&&f(_.transmissionMap.channel),thicknessMapUv:$&&f(_.thicknessMap.channel),alphaMapUv:de&&f(_.alphaMap.channel),vertexTangents:!!L.attributes.tangent&&(Te||Ze),vertexNormals:!!L.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!L.attributes.color&&L.attributes.color.itemSize===4,pointsUvs:C.isPoints===!0&&!!L.attributes.uv&&(Je||de),fog:!!V,useFog:_.fog===!0,fogExp2:!!V&&V.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||L.attributes.normal===void 0&&Te===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:ye,skinning:C.isSkinnedMesh===!0,hasPositionAttribute:L.attributes.position!==void 0,morphTargets:L.morphAttributes.position!==void 0,morphNormals:L.morphAttributes.normal!==void 0,morphColors:L.morphAttributes.color!==void 0,morphTargetsCount:ie,morphTextureStride:Re,numSunLights:b.sun.length,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numSunLightShadows:b.sunShadowMap.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numLightProbeGrids:k.filter(we=>we.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&U.length>0,shadowMapType:i.shadowMap.type,toneMapping:he,decodeVideoTexture:Je&&_.map.isVideoTexture===!0&&Mt.getTransfer(_.map.colorSpace)===Ft,decodeVideoTextureEmissive:Be&&_.emissiveMap.isVideoTexture===!0&&Mt.getTransfer(_.emissiveMap.colorSpace)===Ft,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===Vt,flipSided:_.side===Rn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:mt&&_.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(mt&&_.extensions.multiDraw===!0||It)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return ut.vertexUv1s=c.has(1),ut.vertexUv2s=c.has(2),ut.vertexUv3s=c.has(3),c.clear(),ut}function x(_){let b=[];if(_.shaderID?b.push(_.shaderID):(b.push(_.customVertexShaderID),b.push(_.customFragmentShaderID)),_.defines!==void 0)for(let U in _.defines)b.push(U),b.push(_.defines[U]);return _.isRawShaderMaterial===!1&&(p(b,_),g(b,_),b.push(i.outputColorSpace)),b.push(_.customProgramCacheKey),b.join()}function p(_,b){_.push(b.precision),_.push(b.outputColorSpace),_.push(b.envMapMode),_.push(b.envMapPMREM),_.push(b.envMapMaxLod),_.push(b.envMapSize),_.push(b.mapUv),_.push(b.alphaMapUv),_.push(b.lightMapUv),_.push(b.aoMapUv),_.push(b.bumpMapUv),_.push(b.normalMapUv),_.push(b.displacementMapUv),_.push(b.emissiveMapUv),_.push(b.metalnessMapUv),_.push(b.roughnessMapUv),_.push(b.anisotropyMapUv),_.push(b.clearcoatMapUv),_.push(b.clearcoatNormalMapUv),_.push(b.clearcoatRoughnessMapUv),_.push(b.diffuseRoughnessMapUv),_.push(b.iridescenceMapUv),_.push(b.iridescenceThicknessMapUv),_.push(b.sheenColorMapUv),_.push(b.sheenRoughnessMapUv),_.push(b.specularMapUv),_.push(b.specularColorMapUv),_.push(b.specularIntensityMapUv),_.push(b.transmissionMapUv),_.push(b.thicknessMapUv),_.push(b.combine),_.push(b.fogExp2),_.push(b.sizeAttenuation),_.push(b.morphTargetsCount),_.push(b.numSunLights),_.push(b.numDirLights),_.push(b.numPointLights),_.push(b.numSpotLights),_.push(b.numSpotLightMaps),_.push(b.numHemiLights),_.push(b.numRectAreaLights),_.push(b.numSunLightShadows),_.push(b.numDirLightShadows),_.push(b.numPointLightShadows),_.push(b.numSpotLightShadows),_.push(b.numSpotLightShadowsWithMaps),_.push(b.numLightProbes),_.push(b.numLightProbeGrids),_.push(b.shadowMapType),_.push(b.toneMapping),_.push(b.numClippingPlanes),_.push(b.numClipIntersection),_.push(b.depthPacking)}function g(_,b){o.disableAll(),b.instancing&&o.enable(0),b.instancingColor&&o.enable(1),b.instancingMorph&&o.enable(2),b.matcap&&o.enable(3),b.envMap&&o.enable(4),b.normalMapObjectSpace&&o.enable(5),b.normalMapTangentSpace&&o.enable(6),b.clearcoat&&o.enable(7),b.iridescence&&o.enable(8),b.alphaTest&&o.enable(9),b.vertexColors&&o.enable(10),b.vertexAlphas&&o.enable(11),b.vertexUv1s&&o.enable(12),b.vertexUv2s&&o.enable(13),b.vertexUv3s&&o.enable(14),b.vertexTangents&&o.enable(15),b.anisotropy&&o.enable(16),b.alphaHash&&o.enable(17),b.batching&&o.enable(18),b.dispersion&&o.enable(19),b.retroreflection&&o.enable(24),b.diffuseRoughness&&o.enable(25),b.batchingColor&&o.enable(20),b.gradientMap&&o.enable(21),b.packedNormalMap&&o.enable(22),b.vertexNormals&&o.enable(23),_.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reversedDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.decodeVideoTextureEmissive&&o.enable(20),b.alphaToCoverage&&o.enable(21),b.numLightProbeGrids>0&&o.enable(22),b.hasPositionAttribute&&o.enable(23),_.push(o.mask)}function y(_){let b=d[_.type],U;if(b){let I=Ui[b];U=em.clone(I.uniforms)}else U=_.uniforms;return U}function M(_,b){let U=h.get(b);return U!==void 0?++U.usedTimes:(U=new KM(i,b,_,s),l.push(U),h.set(b,U)),U}function v(_){if(--_.usedTimes===0){let b=l.indexOf(_);l[b]=l[l.length-1],l.pop(),h.delete(_.cacheKey),_.destroy()}}function E(_){a.remove(_)}function A(){a.dispose()}return{getParameters:m,getProgramCacheKey:x,getUniforms:y,acquireProgram:M,releaseProgram:v,releaseShaderCache:E,programs:l,dispose:A}}function QM(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function eb(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function vm(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Mm(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function a(d,f,m,x,p,g){let y=i[e];return y===void 0?(y={id:d.id,object:d,geometry:f,material:m,materialVariant:o(d),groupOrder:x,renderOrder:d.renderOrder,z:p,group:g},i[e]=y):(y.id=d.id,y.object=d,y.geometry=f,y.material=m,y.materialVariant=o(d),y.groupOrder=x,y.renderOrder=d.renderOrder,y.z=p,y.group=g),e++,y}function c(d,f,m,x,p,g,y){y.reversedDepth===!0&&(p=-p);let M=a(d,f,m,x,p,g);m.transmission>0?n.push(M):m.transparent===!0?s.push(M):t.push(M)}function l(d,f,m,x,p,g){let y=a(d,f,m,x,p,g);m.transmission>0?n.unshift(y):m.transparent===!0?s.unshift(y):t.unshift(y)}function h(d,f){t.length>1&&t.sort(d||eb),n.length>1&&n.sort(f||vm),s.length>1&&s.sort(f||vm)}function u(){for(let d=e,f=i.length;d<f;d++){let m=i[d];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:c,unshift:l,finish:u,sort:h}}function tb(){let i=new WeakMap;function e(n,s){let r=i.get(n),o;return r===void 0?(o=new Mm,i.set(n,[o])):s>=r.length?(o=new Mm,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function nb(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new P,color:new Xe};break;case"SpotLight":t={position:new P,direction:new P,color:new Xe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new P,color:new Xe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new P,skyColor:new Xe,groundColor:new Xe};break;case"RectAreaLight":t={color:new Xe,position:new P,halfWidth:new P,halfHeight:new P};break}return i[e.id]=t,t}}}function ib(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new oe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new oe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new oe,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var sb=0;function rb(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function ob(i){let e=new nb,t=ib(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new P);let s=new P,r=new lt,o=new lt;function a(l){let h=0,u=0,d=0;for(let k=0;k<9;k++)n.probe[k].set(0,0,0);let f=0,m=0,x=0,p=0,g=0,y=0,M=0,v=0,E=0,A=0,_=0,b=0,U=0,I=0;l.sort(rb);for(let k=0,V=l.length;k<V;k++){let L=l[k],N=L.color,F=L.intensity,H=L.distance,ne=null;if(L.shadow&&L.shadow.map&&(L.shadow.map.texture.format===Ts?ne=L.shadow.map.texture:ne=L.shadow.map.depthTexture||L.shadow.map.texture),L.isAmbientLight)h+=N.r*F,u+=N.g*F,d+=N.b*F;else if(L.isLightProbe){for(let q=0;q<9;q++)n.probe[q].addScaledVector(L.sh.coefficients[q],F);I++}else if(L.isSunLight){let q=e.get(L);if(q.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let te=L.shadow,ie=t.get(L);ie.shadowIntensity=te.intensity,ie.shadowBias=te.bias,ie.shadowNormalBias=te.normalBias,ie.shadowRadius=te.radius,ie.shadowMapSize.copy(te.mapSize).multiply(te.getFrameExtents()),n.sunShadow[m]=ie,n.sunShadowMap[m]=ne;let Re=te.getViewportCount();for(let $e=0;$e<Re;$e++)n.sunShadowMatrix[x+$e]=te.getMatrix($e),n.sunShadowCascade[x+$e]=te._cascadeData[$e];x+=Re,m++}n.sun[f]=q,f++}else if(L.isDirectionalLight){let q=e.get(L);if(q.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let te=L.shadow,ie=t.get(L);ie.shadowIntensity=te.intensity,ie.shadowBias=te.bias,ie.shadowNormalBias=te.normalBias,ie.shadowRadius=te.radius,ie.shadowMapSize=te.mapSize,n.directionalShadow[p]=ie,n.directionalShadowMap[p]=ne,n.directionalShadowMatrix[p]=L.shadow.matrix,E++}n.directional[p]=q,p++}else if(L.isSpotLight){let q=e.get(L);q.position.setFromMatrixPosition(L.matrixWorld),q.color.copy(N).multiplyScalar(F),q.distance=H,q.coneCos=Math.cos(L.angle),q.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),q.decay=L.decay,n.spot[y]=q;let te=L.shadow;if(L.map&&(n.spotLightMap[b]=L.map,b++,te.updateMatrices(L),L.castShadow&&U++),n.spotLightMatrix[y]=te.matrix,L.castShadow){let ie=t.get(L);ie.shadowIntensity=te.intensity,ie.shadowBias=te.bias,ie.shadowNormalBias=te.normalBias,ie.shadowRadius=te.radius,ie.shadowMapSize=te.mapSize,n.spotShadow[y]=ie,n.spotShadowMap[y]=ne,_++}y++}else if(L.isRectAreaLight){let q=e.get(L);q.color.copy(N).multiplyScalar(F),q.halfWidth.set(L.width*.5,0,0),q.halfHeight.set(0,L.height*.5,0),n.rectArea[M]=q,M++}else if(L.isPointLight){let q=e.get(L);if(q.color.copy(L.color).multiplyScalar(L.intensity),q.distance=L.distance,q.decay=L.decay,L.castShadow){let te=L.shadow,ie=t.get(L);ie.shadowIntensity=te.intensity,ie.shadowBias=te.bias,ie.shadowNormalBias=te.normalBias,ie.shadowRadius=te.radius,ie.shadowMapSize=te.mapSize,ie.shadowCameraNear=te.camera.near,ie.shadowCameraFar=te.camera.far,n.pointShadow[g]=ie,n.pointShadowMap[g]=ne,n.pointShadowMatrix[g]=L.shadow.matrix,A++}n.point[g]=q,g++}else if(L.isHemisphereLight){let q=e.get(L);q.skyColor.copy(L.color).multiplyScalar(F),q.groundColor.copy(L.groundColor).multiplyScalar(F),n.hemi[v]=q,v++}}M>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Le.LTC_FLOAT_1,n.rectAreaLTC2=Le.LTC_FLOAT_2):(n.rectAreaLTC1=Le.LTC_HALF_1,n.rectAreaLTC2=Le.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let C=n.hash;(C.sunLength!==f||C.directionalLength!==p||C.pointLength!==g||C.spotLength!==y||C.rectAreaLength!==M||C.hemiLength!==v||C.numSunShadows!==m||C.numDirectionalShadows!==E||C.numPointShadows!==A||C.numSpotShadows!==_||C.numSpotMaps!==b||C.numLightProbes!==I)&&(n.sun.length=f,n.directional.length=p,n.spot.length=y,n.rectArea.length=M,n.point.length=g,n.hemi.length=v,n.sunShadow.length=m,n.sunShadowMap.length=m,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=E,n.directionalShadowMap.length=E,n.directionalShadowMatrix.length=E,n.pointShadow.length=A,n.pointShadowMap.length=A,n.pointShadowMatrix.length=A,n.spotShadow.length=_,n.spotShadowMap.length=_,n.spotLightMatrix.length=_+b-U,n.spotLightMap.length=b,n.numSpotLightShadowsWithMaps=U,n.numLightProbes=I,C.sunLength=f,C.directionalLength=p,C.pointLength=g,C.spotLength=y,C.rectAreaLength=M,C.hemiLength=v,C.numSunShadows=m,C.numDirectionalShadows=E,C.numPointShadows=A,C.numSpotShadows=_,C.numSpotMaps=b,C.numLightProbes=I,n.version=sb++)}function c(l,h){let u=0,d=0,f=0,m=0,x=0,p=0,g=h.matrixWorldInverse;for(let y=0,M=l.length;y<M;y++){let v=l[y];if(v.isSunLight){let E=n.sun[u];E.direction.setFromMatrixPosition(v.matrixWorld),E.direction.transformDirection(g),u++}else if(v.isDirectionalLight){let E=n.directional[d];E.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(g),d++}else if(v.isSpotLight){let E=n.spot[m];E.position.setFromMatrixPosition(v.matrixWorld),E.position.applyMatrix4(g),E.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(g),m++}else if(v.isRectAreaLight){let E=n.rectArea[x];E.position.setFromMatrixPosition(v.matrixWorld),E.position.applyMatrix4(g),o.identity(),r.copy(v.matrixWorld),r.premultiply(g),o.extractRotation(r),E.halfWidth.set(v.width*.5,0,0),E.halfHeight.set(0,v.height*.5,0),E.halfWidth.applyMatrix4(o),E.halfHeight.applyMatrix4(o),x++}else if(v.isPointLight){let E=n.point[f];E.position.setFromMatrixPosition(v.matrixWorld),E.position.applyMatrix4(g),f++}else if(v.isHemisphereLight){let E=n.hemi[p];E.direction.setFromMatrixPosition(v.matrixWorld),E.direction.transformDirection(g),p++}}}return{setup:a,setupView:c,state:n}}function bm(i){let e=new ob(i),t=[],n=[],s=[];function r(u){h.camera=u,t.length=0,n.length=0,s.length=0}function o(u){u.isLightProbeGrid?s.push(u):t.push(u)}function a(u){n.push(u)}function c(){e.setup(t),s.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function l(u){e.setupView(t,u)}let h={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:a}}function ab(i){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new bm(i),e.set(s,[a])):r>=o.length?(a=new bm(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var lb=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,cb=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,hb=[new P(1,0,0),new P(-1,0,0),new P(0,1,0),new P(0,-1,0),new P(0,0,1),new P(0,0,-1)],ub=[new P(0,-1,0),new P(0,-1,0),new P(0,0,1),new P(0,0,-1),new P(0,-1,0),new P(0,-1,0)],Sm=new lt,Ta=new P,nd=new P;function db(i,e,t){let n=new ys,s=new oe,r=new oe,o=new kt,a=new Wl,c=new Xl,l={},h=t.maxTextureSize,u={[Di]:Rn,[Rn]:Di,[Vt]:Vt},d=new Pi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new oe},radius:{value:4}},vertexShader:lb,fragmentShader:cb}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let m=new Pt;m.setAttribute("position",new Qt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new at(m,d),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Js;let g=this.type;this.render=function(A,_,b){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||A.length===0)return;this.type===pp&&(je("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Js);let U=i.getRenderTarget(),I=i.getActiveCubeFace(),C=i.getActiveMipmapLevel(),k=i.state;k.setBlending($s),k.buffers.depth.getReversed()===!0?k.buffers.color.setClear(0,0,0,0):k.buffers.color.setClear(1,1,1,1),k.buffers.depth.setTest(!0),k.setScissorTest(!1);let V=g!==this.type;V&&_.traverse(function(L){L.material&&(Array.isArray(L.material)?L.material.forEach(N=>N.needsUpdate=!0):L.material.needsUpdate=!0)});for(let L=0,N=A.length;L<N;L++){let F=A[L],H=F.shadow;if(H===void 0){je("WebGLShadowMap:",F,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;s.copy(H.mapSize);let ne=H.getFrameExtents();s.multiply(ne),r.copy(H.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ne.x),s.x=r.x*ne.x,H.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ne.y),s.y=r.y*ne.y,H.mapSize.y=r.y));let q=i.state.buffers.depth.getReversed();if(H.camera._reversedDepth=q,H.map===null||V===!0){if(H.map!==null&&(H.map.depthTexture!==null&&(H.map.depthTexture.dispose(),H.map.depthTexture=null),H.map.dispose()),this.type===Yr){if(F.isPointLight){je("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}H.map=new Bn(s.x,s.y,{format:Ts,type:Si,minFilter:xn,magFilter:xn,generateMipmaps:!1}),H.map.texture.name=F.name+".shadowMap",H.map.depthTexture=new Qi(s.x,s.y,Gn),H.map.depthTexture.name=F.name+".shadowMapDepth",H.map.depthTexture.format=ji,H.map.depthTexture.compareFunction=null,H.map.depthTexture.minFilter=an,H.map.depthTexture.magFilter=an}else F.isPointLight?(H.map=new Aa(s.x),H.map.depthTexture=new qo(s.x,bi)):(H.map=new Bn(s.x,s.y),H.map.depthTexture=new Qi(s.x,s.y,bi)),H.map.depthTexture.name=F.name+".shadowMap",H.map.depthTexture.format=ji,this.type===Js?(H.map.depthTexture.compareFunction=q?Fu:Uu,H.map.depthTexture.minFilter=xn,H.map.depthTexture.magFilter=xn):(H.map.depthTexture.compareFunction=null,H.map.depthTexture.minFilter=an,H.map.depthTexture.magFilter=an);H.camera.updateProjectionMatrix()}H.map.isWebGLCubeRenderTarget!==!0&&(H.map.width!==s.x||H.map.height!==s.y)&&H.map.setSize(s.x,s.y);let te=H.map.isWebGLCubeRenderTarget?6:H.getViewportCount();F.isPointLight!==!0&&H.updateMatrices(F,b);let ie=(H.camera.layers.mask&4294967294)!==0?H.camera.layers:b.layers;for(let Re=0;Re<te;Re++){let $e=H.getCamera(Re);if(F.isPointLight){let j=H.camera,pe=H.matrix,Ae=F.distance||j.far;Ae!==j.far&&(j.far=Ae,j.updateProjectionMatrix()),Ta.setFromMatrixPosition(F.matrixWorld),j.position.copy(Ta),nd.copy(j.position),nd.add(hb[Re]),j.up.copy(ub[Re]),j.lookAt(nd),j.updateMatrixWorld(),pe.makeTranslation(-Ta.x,-Ta.y,-Ta.z),Sm.multiplyMatrices(j.projectionMatrix,j.matrixWorldInverse),H._frustum.setFromProjectionMatrix(Sm,j.coordinateSystem,j.reversedDepth)}if(H.map.isWebGLCubeRenderTarget)i.setRenderTarget(H.map,Re),i.clear();else{Re===0&&(i.setRenderTarget(H.map),i.clear());let j=H.getViewport(Re);o.set(r.x*j.x,r.y*j.y,r.x*j.z,r.y*j.w),k.viewport(o)}n=H.getFrustum(Re),v(_,b,$e,F,ie,this.type)}H.isPointLightShadow!==!0&&this.type===Yr&&y(H,b),H.needsUpdate=!1}g=this.type,p.needsUpdate=!1,i.setRenderTarget(U,I,C)};function y(A,_){let b=e.update(x);d.defines.VSM_SAMPLES!==A.blurSamples&&(d.defines.VSM_SAMPLES=A.blurSamples,f.defines.VSM_SAMPLES=A.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),A.mapPass===null?A.mapPass=new Bn(s.x,s.y,{format:Ts,type:Si}):(A.mapPass.width!==A.map.width||A.mapPass.height!==A.map.height)&&A.mapPass.setSize(A.map.width,A.map.height),d.uniforms.shadow_pass.value=A.map.depthTexture,d.uniforms.resolution.value.set(A.map.width,A.map.height),d.uniforms.radius.value=A.radius,i.setRenderTarget(A.mapPass),i.clear(),i.renderBufferDirect(_,null,b,d,x,null),f.uniforms.shadow_pass.value=A.mapPass.texture,f.uniforms.resolution.value.set(A.map.width,A.map.height),f.uniforms.radius.value=A.radius,i.setRenderTarget(A.map),i.clear(),i.renderBufferDirect(_,null,b,f,x,null)}function M(A,_,b,U){let I=null,C=b.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(C!==void 0)I=C;else if(I=b.isPointLight===!0?c:a,i.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let k=I.uuid,V=_.uuid,L=l[k];L===void 0&&(L={},l[k]=L);let N=L[V];N===void 0&&(N=I.clone(),L[V]=N,_.addEventListener("dispose",E)),I=N}if(I.visible=_.visible,I.wireframe=_.wireframe,U===Yr?I.side=_.shadowSide!==null?_.shadowSide:_.side:I.side=_.shadowSide!==null?_.shadowSide:u[_.side],I.alphaMap=_.alphaMap,I.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,I.map=_.map,I.clipShadows=_.clipShadows,I.clippingPlanes=_.clippingPlanes,I.clipIntersection=_.clipIntersection,I.displacementMap=_.displacementMap,I.displacementScale=_.displacementScale,I.displacementBias=_.displacementBias,I.wireframeLinewidth=_.wireframeLinewidth,I.linewidth=_.linewidth,b.isPointLight===!0&&I.isMeshDistanceMaterial===!0){let k=i.properties.get(I);k.light=b}return I}function v(A,_,b,U,I,C){if(A.visible===!1)return;if(A.layers.test(I)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&C===Yr)&&(!A.frustumCulled||A.intersectsFrustum(n))){A.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,A.matrixWorld);let L=e.update(A),N=A.material;if(Array.isArray(N)){let F=L.groups;for(let H=0,ne=F.length;H<ne;H++){let q=F[H],te=N[q.materialIndex];if(te&&te.visible){let ie=M(A,te,U,C);A.onBeforeShadow(i,A,_,b,L,ie,q),i.renderBufferDirect(b,null,L,ie,A,q),A.onAfterShadow(i,A,_,b,L,ie,q)}}}else if(N.visible){let F=M(A,N,U,C);A.onBeforeShadow(i,A,_,b,L,F,null),i.renderBufferDirect(b,null,L,F,A,null),A.onAfterShadow(i,A,_,b,L,F,null)}}let V=A.children;for(let L=0,N=V.length;L<N;L++)v(V[L],_,b,U,I,C)}function E(A){A.target.removeEventListener("dispose",E);for(let b in l){let U=l[b],I=A.target.uuid;I in U&&(U[I].dispose(),delete U[I])}}}function fb(i,e){function t(){let D=!1,se=new kt,$=null,Me=new kt(0,0,0,0);return{setMask:function(de){$!==de&&!D&&(i.colorMask(de,de,de,de),$=de)},setLocked:function(de){D=de},setClear:function(de,_e,qe,mt,he){he===!0&&(de*=mt,_e*=mt,qe*=mt),se.set(de,_e,qe,mt),Me.equals(se)===!1&&(i.clearColor(de,_e,qe,mt),Me.copy(se))},reset:function(){D=!1,$=null,Me.set(-1,0,0,0)}}}function n(){let D=!1,se=!1,$=null,Me=null,de=null;return{setReversed:function(_e){if(se!==_e){let qe=e.get("EXT_clip_control");_e?qe.clipControlEXT(qe.LOWER_LEFT_EXT,qe.ZERO_TO_ONE_EXT):qe.clipControlEXT(qe.LOWER_LEFT_EXT,qe.NEGATIVE_ONE_TO_ONE_EXT),se=_e;let mt=de;de=null,this.setClear(mt)}},getReversed:function(){return se},setTest:function(_e){_e?ye(i.DEPTH_TEST):We(i.DEPTH_TEST)},setMask:function(_e){$!==_e&&!D&&(i.depthMask(_e),$=_e)},setFunc:function(_e){if(se&&(_e=Zp[_e]),Me!==_e){switch(_e){case Sl:i.depthFunc(i.NEVER);break;case Tl:i.depthFunc(i.ALWAYS);break;case wl:i.depthFunc(i.LESS);break;case Rr:i.depthFunc(i.LEQUAL);break;case Al:i.depthFunc(i.EQUAL);break;case El:i.depthFunc(i.GEQUAL);break;case Rl:i.depthFunc(i.GREATER);break;case Cl:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Me=_e}},setLocked:function(_e){D=_e},setClear:function(_e){de!==_e&&(de=_e,se&&(_e=1-_e),i.clearDepth(_e))},reset:function(){D=!1,$=null,Me=null,de=null,se=!1}}}function s(){let D=!1,se=null,$=null,Me=null,de=null,_e=null,qe=null,mt=null,he=null;return{setTest:function(Ke){D||(Ke?ye(i.STENCIL_TEST):We(i.STENCIL_TEST))},setMask:function(Ke){se!==Ke&&!D&&(i.stencilMask(Ke),se=Ke)},setFunc:function(Ke,ut,we){($!==Ke||Me!==ut||de!==we)&&(i.stencilFunc(Ke,ut,we),$=Ke,Me=ut,de=we)},setOp:function(Ke,ut,we){(_e!==Ke||qe!==ut||mt!==we)&&(i.stencilOp(Ke,ut,we),_e=Ke,qe=ut,mt=we)},setLocked:function(Ke){D=Ke},setClear:function(Ke){he!==Ke&&(i.clearStencil(Ke),he=Ke)},reset:function(){D=!1,se=null,$=null,Me=null,de=null,_e=null,qe=null,mt=null,he=null}}}let r=new t,o=new n,a=new s,c={},l=new WeakMap,h={},u={},d={},f=new WeakMap,m=[],x=null,p=!1,g=null,y=null,M=null,v=null,E=null,A=null,_=null,b=new Xe(0,0,0),U=0,I=!1,C=null,k=null,V=null,L=null,N=null,F=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),H=!1,ne=0,q=i.getParameter(i.VERSION);q.indexOf("WebGL")!==-1?(ne=parseFloat(/^WebGL (\d)/.exec(q)[1]),H=ne>=1):q.indexOf("OpenGL ES")!==-1&&(ne=parseFloat(/^OpenGL ES (\d)/.exec(q)[1]),H=ne>=2);let te=null,ie={},Re=i.getParameter(i.SCISSOR_BOX),$e=i.getParameter(i.VIEWPORT),j=new kt().fromArray(Re),pe=new kt().fromArray($e);function Ae(D,se,$,Me){let de=new Uint8Array(4),_e=i.createTexture();i.bindTexture(D,_e),i.texParameteri(D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(D,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let qe=0;qe<$;qe++)D===i.TEXTURE_3D||D===i.TEXTURE_2D_ARRAY?i.texImage3D(se,0,i.RGBA,1,1,Me,0,i.RGBA,i.UNSIGNED_BYTE,de):i.texImage2D(se+qe,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,de);return _e}let Ge={};Ge[i.TEXTURE_2D]=Ae(i.TEXTURE_2D,i.TEXTURE_2D,1),Ge[i.TEXTURE_CUBE_MAP]=Ae(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ge[i.TEXTURE_2D_ARRAY]=Ae(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Ge[i.TEXTURE_3D]=Ae(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),ye(i.DEPTH_TEST),o.setFunc(Rr),Ee(!1),Te(gu),ye(i.CULL_FACE),ve($s);function ye(D){h[D]!==!0&&(i.enable(D),h[D]=!0)}function We(D){h[D]!==!1&&(i.disable(D),h[D]=!1)}function It(D,se){return d[D]!==se?(i.bindFramebuffer(D,se),d[D]=se,D===i.DRAW_FRAMEBUFFER&&(d[i.FRAMEBUFFER]=se),D===i.FRAMEBUFFER&&(d[i.DRAW_FRAMEBUFFER]=se),!0):!1}function Je(D,se){let $=m,Me=!1;if(D){$=f.get(se),$===void 0&&($=[],f.set(se,$));let de=D.textures;if($.length!==de.length||$[0]!==i.COLOR_ATTACHMENT0){for(let _e=0,qe=de.length;_e<qe;_e++)$[_e]=i.COLOR_ATTACHMENT0+_e;$.length=de.length,Me=!0}}else $[0]!==i.BACK&&($[0]=i.BACK,Me=!0);Me&&i.drawBuffers($)}function pt(D){return x!==D?(i.useProgram(D),x=D,!0):!1}let ct={[Qs]:i.FUNC_ADD,[gp]:i.FUNC_SUBTRACT,[xp]:i.FUNC_REVERSE_SUBTRACT};ct[_p]=i.MIN,ct[yp]=i.MAX;let ae={[vp]:i.ZERO,[Mp]:i.ONE,[bp]:i.SRC_COLOR,[vu]:i.SRC_ALPHA,[Rp]:i.SRC_ALPHA_SATURATE,[Ap]:i.DST_COLOR,[Tp]:i.DST_ALPHA,[Sp]:i.ONE_MINUS_SRC_COLOR,[Mu]:i.ONE_MINUS_SRC_ALPHA,[Ep]:i.ONE_MINUS_DST_COLOR,[wp]:i.ONE_MINUS_DST_ALPHA,[Cp]:i.CONSTANT_COLOR,[Pp]:i.ONE_MINUS_CONSTANT_COLOR,[Ip]:i.CONSTANT_ALPHA,[Lp]:i.ONE_MINUS_CONSTANT_ALPHA};function ve(D,se,$,Me,de,_e,qe,mt,he,Ke){if(D===$s){p===!0&&(We(i.BLEND),p=!1);return}if(p===!1&&(ye(i.BLEND),p=!0),D!==mp){if(D!==g||Ke!==I){if((y!==Qs||E!==Qs)&&(i.blendEquation(i.FUNC_ADD),y=Qs,E=Qs),Ke)switch(D){case Zr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case xu:i.blendFunc(i.ONE,i.ONE);break;case _u:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case yu:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:ot("WebGLState: Invalid blending: ",D);break}else switch(D){case Zr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case xu:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case _u:ot("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case yu:ot("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ot("WebGLState: Invalid blending: ",D);break}M=null,v=null,A=null,_=null,b.set(0,0,0),U=0,g=D,I=Ke}return}de=de||se,_e=_e||$,qe=qe||Me,(se!==y||de!==E)&&(i.blendEquationSeparate(ct[se],ct[de]),y=se,E=de),($!==M||Me!==v||_e!==A||qe!==_)&&(i.blendFuncSeparate(ae[$],ae[Me],ae[_e],ae[qe]),M=$,v=Me,A=_e,_=qe),(mt.equals(b)===!1||he!==U)&&(i.blendColor(mt.r,mt.g,mt.b,he),b.copy(mt),U=he),g=D,I=!1}function fe(D,se){D.side===Vt?We(i.CULL_FACE):ye(i.CULL_FACE);let $=D.side===Rn;se&&($=!$),Ee($),D.blending===Zr&&D.transparent===!1?ve($s):ve(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),o.setFunc(D.depthFunc),o.setTest(D.depthTest),o.setMask(D.depthWrite),r.setMask(D.colorWrite);let Me=D.stencilWrite;a.setTest(Me),Me&&(a.setMask(D.stencilWriteMask),a.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),a.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),Be(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?ye(i.SAMPLE_ALPHA_TO_COVERAGE):We(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ee(D){C!==D&&(D?i.frontFace(i.CW):i.frontFace(i.CCW),C=D)}function Te(D){D!==dp?(ye(i.CULL_FACE),D!==k&&(D===gu?i.cullFace(i.BACK):D===fp?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):We(i.CULL_FACE),k=D}function ze(D){D!==V&&(H&&i.lineWidth(D),V=D)}function Be(D,se,$){D?(ye(i.POLYGON_OFFSET_FILL),(L!==se||N!==$)&&(L=se,N=$,o.getReversed()&&(se=-se,$=-$),i.polygonOffset(se,$))):We(i.POLYGON_OFFSET_FILL)}function _t(D){D?ye(i.SCISSOR_TEST):We(i.SCISSOR_TEST)}function ht(D){D===void 0&&(D=i.TEXTURE0+F-1),te!==D&&(i.activeTexture(D),te=D)}function Ze(D,se,$){$===void 0&&(te===null?$=i.TEXTURE0+F-1:$=te);let Me=ie[$];Me===void 0&&(Me={type:void 0,texture:void 0},ie[$]=Me),(Me.type!==D||Me.texture!==se)&&(te!==$&&(i.activeTexture($),te=$),i.bindTexture(D,se||Ge[D]),Me.type=D,Me.texture=se)}function B(){let D=ie[te];D!==void 0&&D.type!==void 0&&(i.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function Lt(){try{i.compressedTexImage2D(...arguments)}catch(D){ot("WebGLState:",D)}}function it(){try{i.compressedTexImage3D(...arguments)}catch(D){ot("WebGLState:",D)}}function Bt(){try{i.texSubImage2D(...arguments)}catch(D){ot("WebGLState:",D)}}function ue(){try{i.texSubImage3D(...arguments)}catch(D){ot("WebGLState:",D)}}function Kt(){try{i.compressedTexSubImage2D(...arguments)}catch(D){ot("WebGLState:",D)}}function Qe(){try{i.compressedTexSubImage3D(...arguments)}catch(D){ot("WebGLState:",D)}}function rt(){try{i.texStorage2D(...arguments)}catch(D){ot("WebGLState:",D)}}function R(){try{i.texStorage3D(...arguments)}catch(D){ot("WebGLState:",D)}}function T(){try{i.texImage2D(...arguments)}catch(D){ot("WebGLState:",D)}}function Y(){try{i.texImage3D(...arguments)}catch(D){ot("WebGLState:",D)}}function le(D){return u[D]!==void 0?u[D]:i.getParameter(D)}function re(D,se){u[D]!==se&&(i.pixelStorei(D,se),u[D]=se)}function xe(D){j.equals(D)===!1&&(i.scissor(D.x,D.y,D.z,D.w),j.copy(D))}function ge(D){pe.equals(D)===!1&&(i.viewport(D.x,D.y,D.z,D.w),pe.copy(D))}function J(D,se){let $=l.get(se);$===void 0&&($=new WeakMap,l.set(se,$));let Me=$.get(D);Me===void 0&&(Me=i.getUniformBlockIndex(se,D.name),i.uniformBlockBinding(se,Me,Me),$.set(D,Me))}function ee(D,se,$){let de=l.get(se).get(D);c[de]!==$&&(i.bindBufferBase(i.UNIFORM_BUFFER,de,$),c[de]=$)}function me(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},u={},te=null,ie={},d={},c={},f=new WeakMap,m=[],x=null,p=!1,g=null,y=null,M=null,v=null,E=null,A=null,_=null,b=new Xe(0,0,0),U=0,I=!1,C=null,k=null,V=null,L=null,N=null,j.set(0,0,i.canvas.width,i.canvas.height),pe.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:ye,disable:We,bindFramebuffer:It,drawBuffers:Je,useProgram:pt,setBlending:ve,setMaterial:fe,setFlipSided:Ee,setCullFace:Te,setLineWidth:ze,setPolygonOffset:Be,setScissorTest:_t,activeTexture:ht,bindTexture:Ze,unbindTexture:B,compressedTexImage2D:Lt,compressedTexImage3D:it,texImage2D:T,texImage3D:Y,pixelStorei:re,getParameter:le,updateUBOMapping:J,uniformBlockBinding:ee,texStorage2D:rt,texStorage3D:R,texSubImage2D:Bt,texSubImage3D:ue,compressedTexSubImage2D:Kt,compressedTexSubImage3D:Qe,scissor:xe,viewport:ge,reset:me}}function pb(i,e,t,n,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new oe,h=new WeakMap,u=new Set,d,f=new WeakMap,m=new Set,x=new FinalizationRegistry(R=>m.delete(R)),p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(R,T){return p?new OffscreenCanvas(R,T):Ir("canvas")}function y(R,T,Y){let le=1,re=rt(R);if((re.width>Y||re.height>Y)&&(le=Y/Math.max(re.width,re.height)),le<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let xe=Math.floor(le*re.width),ge=Math.floor(le*re.height);d===void 0&&(d=g(xe,ge));let J=T?g(xe,ge):d;return J.width=xe,J.height=ge,J.getContext("2d").drawImage(R,0,0,xe,ge),je("WebGLRenderer: Texture has been resized from ("+re.width+"x"+re.height+") to ("+xe+"x"+ge+")."),J}else return"data"in R&&je("WebGLRenderer: Image in DataTexture is too big ("+re.width+"x"+re.height+")."),R;return R}function M(R){return R.generateMipmaps}function v(R){i.generateMipmap(R)}function E(R){return R.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?i.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function A(R,T,Y,le,re,xe=!1){if(R!==null){if(i[R]!==void 0)return i[R];je("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let ge;le&&(ge=e.get("EXT_texture_norm16"),ge||je("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let J=T;if(T===i.RED&&(Y===i.FLOAT&&(J=i.R32F),Y===i.HALF_FLOAT&&(J=i.R16F),Y===i.UNSIGNED_BYTE&&(J=i.R8),Y===i.UNSIGNED_SHORT&&ge&&(J=ge.R16_EXT),Y===i.SHORT&&ge&&(J=ge.R16_SNORM_EXT)),T===i.RED_INTEGER&&(Y===i.UNSIGNED_BYTE&&(J=i.R8UI),Y===i.UNSIGNED_SHORT&&(J=i.R16UI),Y===i.UNSIGNED_INT&&(J=i.R32UI),Y===i.BYTE&&(J=i.R8I),Y===i.SHORT&&(J=i.R16I),Y===i.INT&&(J=i.R32I)),T===i.RG&&(Y===i.FLOAT&&(J=i.RG32F),Y===i.HALF_FLOAT&&(J=i.RG16F),Y===i.UNSIGNED_BYTE&&(J=i.RG8),Y===i.UNSIGNED_SHORT&&ge&&(J=ge.RG16_EXT),Y===i.SHORT&&ge&&(J=ge.RG16_SNORM_EXT)),T===i.RG_INTEGER&&(Y===i.UNSIGNED_BYTE&&(J=i.RG8UI),Y===i.UNSIGNED_SHORT&&(J=i.RG16UI),Y===i.UNSIGNED_INT&&(J=i.RG32UI),Y===i.BYTE&&(J=i.RG8I),Y===i.SHORT&&(J=i.RG16I),Y===i.INT&&(J=i.RG32I)),T===i.RGB_INTEGER&&(Y===i.UNSIGNED_BYTE&&(J=i.RGB8UI),Y===i.UNSIGNED_SHORT&&(J=i.RGB16UI),Y===i.UNSIGNED_INT&&(J=i.RGB32UI),Y===i.BYTE&&(J=i.RGB8I),Y===i.SHORT&&(J=i.RGB16I),Y===i.INT&&(J=i.RGB32I)),T===i.RGBA_INTEGER&&(Y===i.UNSIGNED_BYTE&&(J=i.RGBA8UI),Y===i.UNSIGNED_SHORT&&(J=i.RGBA16UI),Y===i.UNSIGNED_INT&&(J=i.RGBA32UI),Y===i.BYTE&&(J=i.RGBA8I),Y===i.SHORT&&(J=i.RGBA16I),Y===i.INT&&(J=i.RGBA32I)),T===i.RGB&&(Y===i.UNSIGNED_SHORT&&ge&&(J=ge.RGB16_EXT),Y===i.SHORT&&ge&&(J=ge.RGB16_SNORM_EXT),Y===i.UNSIGNED_INT_5_9_9_9_REV&&(J=i.RGB9_E5),Y===i.UNSIGNED_INT_10F_11F_11F_REV&&(J=i.R11F_G11F_B10F)),T===i.RGBA){let ee=xe?Uo:Mt.getTransfer(re);Y===i.FLOAT&&(J=i.RGBA32F),Y===i.HALF_FLOAT&&(J=i.RGBA16F),Y===i.UNSIGNED_BYTE&&(J=ee===Ft?i.SRGB8_ALPHA8:i.RGBA8),Y===i.UNSIGNED_SHORT&&ge&&(J=ge.RGBA16_EXT),Y===i.SHORT&&ge&&(J=ge.RGBA16_SNORM_EXT),Y===i.UNSIGNED_SHORT_4_4_4_4&&(J=i.RGBA4),Y===i.UNSIGNED_SHORT_5_5_5_1&&(J=i.RGB5_A1)}return(J===i.R16F||J===i.R32F||J===i.RG16F||J===i.RG32F||J===i.RGBA16F||J===i.RGBA32F)&&e.get("EXT_color_buffer_float"),J}function _(R,T){let Y;return R?T===null||T===bi||T===nr?Y=i.DEPTH24_STENCIL8:T===Gn?Y=i.DEPTH32F_STENCIL8:T===Jr&&(Y=i.DEPTH24_STENCIL8,je("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===bi||T===nr?Y=i.DEPTH_COMPONENT24:T===Gn?Y=i.DEPTH_COMPONENT32F:T===Jr&&(Y=i.DEPTH_COMPONENT16),Y}function b(R,T){return M(R)===!0||R.isFramebufferTexture&&R.minFilter!==an&&R.minFilter!==xn?Math.log2(Math.max(T.width,T.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?T.mipmaps.length:1}function U(R){let T=new WeakRef(R);n.get(R).__ref=T,m.add(T),x.register(R,T,T)}function I(R){let T=n.get(R).__ref;T!==void 0&&(m.delete(T),x.unregister(T))}function C(R){V(R.target)}function k(R){L(R.target)}function V(R){R.removeEventListener("dispose",C),I(R),F(R),R.isVideoTexture&&h.delete(R),R.isHTMLTexture&&u.delete(R)}function L(R){R.removeEventListener("dispose",k),I(R),ne(R)}function N(){for(let R of m){let T=R.deref();T!==void 0&&(T.isRenderTarget===!0?L(T):V(T))}m.clear(),u.clear()}function F(R){let T=n.get(R);if(T.__webglInit===void 0)return;let Y=R.source,le=f.get(Y);if(le){let re=le[T.__cacheKey];re.usedTimes--,re.usedTimes===0&&H(R),Object.keys(le).length===0&&f.delete(Y)}n.remove(R)}function H(R){let T=n.get(R);i.deleteTexture(T.__webglTexture);let Y=R.source,le=f.get(Y);delete le[T.__cacheKey],o.memory.textures--}function ne(R){let T=n.get(R);T.__depthDisposeCallback&&T.__depthDisposeCallback();let Y=R.depthTexture;if(Y&&Y.renderTarget===R&&V(Y),R.isWebGLCubeRenderTarget)for(let re=0;re<6;re++){if(Array.isArray(T.__webglFramebuffer[re]))for(let xe=0;xe<T.__webglFramebuffer[re].length;xe++)i.deleteFramebuffer(T.__webglFramebuffer[re][xe]);else i.deleteFramebuffer(T.__webglFramebuffer[re]);T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer[re])}else{if(Array.isArray(T.__webglFramebuffer))for(let re=0;re<T.__webglFramebuffer.length;re++)i.deleteFramebuffer(T.__webglFramebuffer[re]);else i.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&i.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let re=0;re<T.__webglColorRenderbuffer.length;re++)T.__webglColorRenderbuffer[re]&&i.deleteRenderbuffer(T.__webglColorRenderbuffer[re]);T.__webglDepthRenderbuffer&&i.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let le=R.textures;for(let re=0,xe=le.length;re<xe;re++){let ge=n.get(le[re]);ge.__webglTexture&&(i.deleteTexture(ge.__webglTexture),o.memory.textures--),n.remove(le[re])}n.remove(R)}let q=0;function te(){q=0}function ie(){return q}function Re(R){q=R}function $e(){let R=q;return R>=s.maxTextures&&je("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+s.maxTextures),q+=1,R}function j(R){let T=[];return T.push(R.wrapS),T.push(R.wrapT),T.push(R.wrapR||0),T.push(R.magFilter),T.push(R.minFilter),T.push(R.anisotropy),T.push(R.internalFormat),T.push(R.format),T.push(R.type),T.push(R.generateMipmaps),T.push(R.mipmapsAutoUpdate),T.push(R.premultiplyAlpha),T.push(R.flipY),T.push(R.unpackAlignment),T.push(R.colorSpace),T.join()}function pe(R,T){let Y=n.get(R);if(R.isVideoTexture&&Kt(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&Y.__version!==R.version){let le=R.image;if(le===null)je("WebGLRenderer: Texture marked for update but no image data found.");else if(le.complete===!1)je("WebGLRenderer: Texture marked for update but image is incomplete");else{fe(Y,R,T);return}}else R.isExternalTexture&&(Y.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,Y.__webglTexture,i.TEXTURE0+T)}function Ae(R,T){let Y=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&Y.__version!==R.version){fe(Y,R,T);return}else R.isExternalTexture&&(Y.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,Y.__webglTexture,i.TEXTURE0+T)}function Ge(R,T){let Y=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&Y.__version!==R.version){fe(Y,R,T);return}t.bindTexture(i.TEXTURE_3D,Y.__webglTexture,i.TEXTURE0+T)}function ye(R,T){let Y=n.get(R);if(R.version>0&&Y.__version!==R.version){Ee(Y,R,T);return}t.bindTexture(i.TEXTURE_CUBE_MAP,Y.__webglTexture,i.TEXTURE0+T)}let We={[oi]:i.REPEAT,[si]:i.CLAMP_TO_EDGE,[Cr]:i.MIRRORED_REPEAT},It={[an]:i.NEAREST,[sc]:i.NEAREST_MIPMAP_NEAREST,[tr]:i.NEAREST_MIPMAP_LINEAR,[xn]:i.LINEAR,[jr]:i.LINEAR_MIPMAP_NEAREST,[ai]:i.LINEAR_MIPMAP_LINEAR},Je={[kp]:i.NEVER,[Bu]:i.ALWAYS,[Gp]:i.LESS,[Uu]:i.LEQUAL,[Hp]:i.EQUAL,[Fu]:i.GEQUAL,[Vp]:i.GREATER,[Wp]:i.NOTEQUAL};function pt(R,T){if(T.type===Gn&&e.has("OES_texture_float_linear")===!1&&(T.magFilter===xn||T.magFilter===jr||T.magFilter===tr||T.magFilter===ai||T.minFilter===xn||T.minFilter===jr||T.minFilter===tr||T.minFilter===ai)&&je("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(R,i.TEXTURE_WRAP_S,We[T.wrapS]),i.texParameteri(R,i.TEXTURE_WRAP_T,We[T.wrapT]),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,We[T.wrapR]),i.texParameteri(R,i.TEXTURE_MAG_FILTER,It[T.magFilter]),i.texParameteri(R,i.TEXTURE_MIN_FILTER,It[T.minFilter]),T.compareFunction&&(i.texParameteri(R,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(R,i.TEXTURE_COMPARE_FUNC,Je[T.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===an||T.minFilter!==tr&&T.minFilter!==ai||T.type===Gn&&e.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||n.get(T).__currentAnisotropy){let Y=e.get("EXT_texture_filter_anisotropic");i.texParameterf(R,Y.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,s.getMaxAnisotropy())),n.get(T).__currentAnisotropy=T.anisotropy}}}function ct(R,T){let Y=!1;R.__webglInit===void 0&&(R.__webglInit=!0,T.addEventListener("dispose",C),U(T));let le=T.source,re=f.get(le);re===void 0&&(re={},f.set(le,re));let xe=j(T);if(xe!==R.__cacheKey){re[xe]===void 0&&(re[xe]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,Y=!0),re[xe].usedTimes++;let ge=re[R.__cacheKey];ge!==void 0&&(re[R.__cacheKey].usedTimes--,ge.usedTimes===0&&H(T)),R.__cacheKey=xe,R.__webglTexture=re[xe].texture}return Y}function ae(R,T,Y){return Math.floor(Math.floor(R/Y)/T)}function ve(R,T,Y,le){let xe=R.updateRanges;if(xe.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,T.width,T.height,Y,le,T.data);else{xe.sort((D,se)=>D.start-se.start);let ge=0;for(let D=1;D<xe.length;D++){let se=xe[ge],$=xe[D],Me=se.start+se.count,de=ae($.start,T.width,4),_e=ae(se.start,T.width,4);$.start<=Me+1&&de===_e&&ae($.start+$.count-1,T.width,4)===de?se.count=Math.max(se.count,$.start+$.count-se.start):(++ge,xe[ge]=$)}xe.length=ge+1;let J=t.getParameter(i.UNPACK_ROW_LENGTH),ee=t.getParameter(i.UNPACK_SKIP_PIXELS),me=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,T.width);for(let D=0,se=xe.length;D<se;D++){let $=xe[D],Me=Math.floor($.start/4),de=Math.ceil($.count/4),_e=Me%T.width,qe=Math.floor(Me/T.width),mt=de,he=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,_e),t.pixelStorei(i.UNPACK_SKIP_ROWS,qe),t.texSubImage2D(i.TEXTURE_2D,0,_e,qe,mt,he,Y,le,T.data)}R.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,J),t.pixelStorei(i.UNPACK_SKIP_PIXELS,ee),t.pixelStorei(i.UNPACK_SKIP_ROWS,me)}}function fe(R,T,Y){let le=i.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(le=i.TEXTURE_2D_ARRAY),T.isData3DTexture&&(le=i.TEXTURE_3D);let re=ct(R,T),xe=T.source;t.bindTexture(le,R.__webglTexture,i.TEXTURE0+Y);let ge=n.get(xe);if(xe.version!==ge.__version||re===!0){if(t.activeTexture(i.TEXTURE0+Y),(typeof ImageBitmap<"u"&&T.image instanceof ImageBitmap)===!1){let he=Mt.getPrimaries(Mt.workingColorSpace),Ke=T.colorSpace===ls?null:Mt.getPrimaries(T.colorSpace),ut=T.colorSpace===ls||he===Ke?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ut)}t.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment);let ee=y(T.image,!1,s.maxTextureSize);ee=Qe(T,ee);let me=r.convert(T.format,T.colorSpace),D=r.convert(T.type),se=A(T.internalFormat,me,D,T.normalized,T.colorSpace,T.isVideoTexture);pt(le,T);let $,Me=T.mipmaps,de=T.isVideoTexture!==!0,_e=ge.__version===void 0||re===!0,qe=xe.dataReady,mt=b(T,ee);if(T.isDepthTexture)se=_(T.format===as,T.type),_e&&(de?t.texStorage2D(i.TEXTURE_2D,1,se,ee.width,ee.height):t.texImage2D(i.TEXTURE_2D,0,se,ee.width,ee.height,0,me,D,null));else if(T.isDataTexture)if(Me.length>0){de&&_e&&t.texStorage2D(i.TEXTURE_2D,mt,se,Me[0].width,Me[0].height);for(let he=0,Ke=Me.length;he<Ke;he++)$=Me[he],de?qe&&t.texSubImage2D(i.TEXTURE_2D,he,0,0,$.width,$.height,me,D,$.data):t.texImage2D(i.TEXTURE_2D,he,se,$.width,$.height,0,me,D,$.data);T.generateMipmaps=!1}else de?(_e&&t.texStorage2D(i.TEXTURE_2D,mt,se,ee.width,ee.height),qe&&ve(T,ee,me,D)):t.texImage2D(i.TEXTURE_2D,0,se,ee.width,ee.height,0,me,D,ee.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){de&&_e&&t.texStorage3D(i.TEXTURE_2D_ARRAY,mt,se,Me[0].width,Me[0].height,ee.depth);for(let he=0,Ke=Me.length;he<Ke;he++)if($=Me[he],T.format!==Yn)if(me!==null)if(de){if(qe)if(T.layerUpdates.size>0){let ut=Ku($.width,$.height,T.format,T.type);for(let we of T.layerUpdates){let Tt=$.data.subarray(we*ut/$.data.BYTES_PER_ELEMENT,(we+1)*ut/$.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,he,0,0,we,$.width,$.height,1,me,Tt)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,he,0,0,0,$.width,$.height,ee.depth,me,$.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,he,se,$.width,$.height,ee.depth,0,$.data,0,0);else je("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else de?qe&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,he,0,0,0,$.width,$.height,ee.depth,me,D,$.data):t.texImage3D(i.TEXTURE_2D_ARRAY,he,se,$.width,$.height,ee.depth,0,me,D,$.data);T.layerUpdates.size>0&&T.clearLayerUpdates()}else{de&&_e&&t.texStorage2D(i.TEXTURE_2D,mt,se,Me[0].width,Me[0].height);for(let he=0,Ke=Me.length;he<Ke;he++)$=Me[he],T.format!==Yn?me!==null?de?qe&&t.compressedTexSubImage2D(i.TEXTURE_2D,he,0,0,$.width,$.height,me,$.data):t.compressedTexImage2D(i.TEXTURE_2D,he,se,$.width,$.height,0,$.data):je("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):de?qe&&t.texSubImage2D(i.TEXTURE_2D,he,0,0,$.width,$.height,me,D,$.data):t.texImage2D(i.TEXTURE_2D,he,se,$.width,$.height,0,me,D,$.data)}else if(T.isDataArrayTexture)if(de){if(_e&&t.texStorage3D(i.TEXTURE_2D_ARRAY,mt,se,ee.width,ee.height,ee.depth),qe)if(T.layerUpdates.size>0){let he=Ku(ee.width,ee.height,T.format,T.type);for(let Ke of T.layerUpdates){let ut=ee.data.subarray(Ke*he/ee.data.BYTES_PER_ELEMENT,(Ke+1)*he/ee.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Ke,ee.width,ee.height,1,me,D,ut)}T.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ee.width,ee.height,ee.depth,me,D,ee.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,se,ee.width,ee.height,ee.depth,0,me,D,ee.data);else if(T.isData3DTexture)de?(_e&&t.texStorage3D(i.TEXTURE_3D,mt,se,ee.width,ee.height,ee.depth),qe&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ee.width,ee.height,ee.depth,me,D,ee.data)):t.texImage3D(i.TEXTURE_3D,0,se,ee.width,ee.height,ee.depth,0,me,D,ee.data);else if(T.isFramebufferTexture){if(_e)if(de)t.texStorage2D(i.TEXTURE_2D,mt,se,ee.width,ee.height);else{let he=ee.width,Ke=ee.height;for(let ut=0;ut<mt;ut++)t.texImage2D(i.TEXTURE_2D,ut,se,he,Ke,0,me,D,null),he>>=1,Ke>>=1}}else if(T.isHTMLTexture){if("texElementImage2D"in i){let he=i.canvas;if(he.hasAttribute("layoutsubtree")||he.setAttribute("layoutsubtree","true"),ee.parentNode!==he){he.appendChild(ee),u.add(T),he.onpaint=Ke=>{let ut=Ke.changedElements;for(let we of u)ut.includes(we.image)&&(we.needsUpdate=!0)},he.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,ee);else{let ut=i.RGBA,we=i.RGBA,Tt=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,ut,we,Tt,ee)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(Me.length>0){if(de&&_e){let he=rt(Me[0]);t.texStorage2D(i.TEXTURE_2D,mt,se,he.width,he.height)}for(let he=0,Ke=Me.length;he<Ke;he++)$=Me[he],de?qe&&t.texSubImage2D(i.TEXTURE_2D,he,0,0,me,D,$):t.texImage2D(i.TEXTURE_2D,he,se,me,D,$);T.generateMipmaps=!1}else if(de){if(_e){let he=rt(ee);t.texStorage2D(i.TEXTURE_2D,mt,se,he.width,he.height)}qe&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,me,D,ee)}else t.texImage2D(i.TEXTURE_2D,0,se,me,D,ee);M(T)&&T.mipmapsAutoUpdate===!0&&v(le),ge.__version=xe.version,T.onUpdate&&T.onUpdate(T)}R.__version=T.version}function Ee(R,T,Y){if(T.image.length!==6)return;let le=ct(R,T),re=T.source;t.bindTexture(i.TEXTURE_CUBE_MAP,R.__webglTexture,i.TEXTURE0+Y);let xe=n.get(re);if(re.version!==xe.__version||le===!0){t.activeTexture(i.TEXTURE0+Y);let ge=Mt.getPrimaries(Mt.workingColorSpace),J=T.colorSpace===ls?null:Mt.getPrimaries(T.colorSpace),ee=T.colorSpace===ls||ge===J?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ee);let me=T.isCompressedTexture||T.image[0].isCompressedTexture,D=T.image[0]&&T.image[0].isDataTexture,se=[];for(let we=0;we<6;we++)!me&&!D?se[we]=y(T.image[we],!0,s.maxCubemapSize):se[we]=D?T.image[we].image:T.image[we],se[we]=Qe(T,se[we]);let $=se[0],Me=r.convert(T.format,T.colorSpace),de=r.convert(T.type),_e=A(T.internalFormat,Me,de,T.normalized,T.colorSpace),qe=T.isVideoTexture!==!0,mt=xe.__version===void 0||le===!0,he=re.dataReady,Ke=b(T,$);pt(i.TEXTURE_CUBE_MAP,T);let ut;if(T.isDepthTexture){if(_e=_(T.format===as,T.type),mt)if(qe)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,_e,$.width,$.height);else for(let we=0;we<6;we++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,0,_e,$.width,$.height,0,Me,de,null)}else if(me){qe&&mt&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Ke,_e,$.width,$.height);for(let we=0;we<6;we++){ut=se[we].mipmaps;for(let Tt=0;Tt<ut.length;Tt++){let en=ut[Tt];T.format!==Yn?Me!==null?qe?he&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,Tt,0,0,en.width,en.height,Me,en.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,Tt,_e,en.width,en.height,0,en.data):je("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):qe?he&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,Tt,0,0,en.width,en.height,Me,de,en.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,Tt,_e,en.width,en.height,0,Me,de,en.data)}}}else{if(ut=T.mipmaps,qe&&mt){ut.length>0&&Ke++;let we=rt(se[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Ke,_e,we.width,we.height)}for(let we=0;we<6;we++)if(D){qe?he&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,0,0,0,se[we].width,se[we].height,Me,de,se[we].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,0,_e,se[we].width,se[we].height,0,Me,de,se[we].data);for(let Tt=0;Tt<ut.length;Tt++){let Cn=ut[Tt].image[we].image;qe?he&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,Tt+1,0,0,Cn.width,Cn.height,Me,de,Cn.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,Tt+1,_e,Cn.width,Cn.height,0,Me,de,Cn.data)}}else{qe?he&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,0,0,0,Me,de,se[we]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,0,_e,Me,de,se[we]);for(let Tt=0;Tt<ut.length;Tt++){let en=ut[Tt];qe?he&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,Tt+1,0,0,Me,de,en.image[we]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+we,Tt+1,_e,Me,de,en.image[we])}}}M(T)&&T.mipmapsAutoUpdate===!0&&v(i.TEXTURE_CUBE_MAP),xe.__version=re.version,T.onUpdate&&T.onUpdate(T)}R.__version=T.version}function Te(R,T,Y,le,re,xe){let ge=r.convert(Y.format,Y.colorSpace),J=r.convert(Y.type),ee=A(Y.internalFormat,ge,J,Y.normalized,Y.colorSpace),me=n.get(T),D=n.get(Y);if(D.__renderTarget=T,!me.__hasExternalTextures){let se=Math.max(1,T.width>>xe),$=Math.max(1,T.height>>xe);re===i.TEXTURE_3D||re===i.TEXTURE_2D_ARRAY?t.texImage3D(re,xe,ee,se,$,T.depth,0,ge,J,null):t.texImage2D(re,xe,ee,se,$,0,ge,J,null)}t.bindFramebuffer(i.FRAMEBUFFER,R),ue(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,le,re,D.__webglTexture,0,Bt(T)):(re===i.TEXTURE_2D||re>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&re<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,le,re,D.__webglTexture,xe),t.bindFramebuffer(i.FRAMEBUFFER,null)}function ze(R,T,Y){if(i.bindRenderbuffer(i.RENDERBUFFER,R),T.depthBuffer){let le=T.depthTexture,re=le&&le.isDepthTexture?le.type:null,xe=_(T.stencilBuffer,re),ge=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;ue(T)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Bt(T),xe,T.width,T.height):Y?i.renderbufferStorageMultisample(i.RENDERBUFFER,Bt(T),xe,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,xe,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ge,i.RENDERBUFFER,R)}else{let le=T.textures;for(let re=0;re<le.length;re++){let xe=le[re],ge=r.convert(xe.format,xe.colorSpace),J=r.convert(xe.type),ee=A(xe.internalFormat,ge,J,xe.normalized,xe.colorSpace);ue(T)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Bt(T),ee,T.width,T.height):Y?i.renderbufferStorageMultisample(i.RENDERBUFFER,Bt(T),ee,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,ee,T.width,T.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Be(R,T,Y){let le=T.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,R),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let re=n.get(T.depthTexture);re.__renderTarget=T;let xe=le?T.depthTexture.image[0]:T.depthTexture.image;(!re.__webglTexture||xe.width!==T.width||xe.height!==T.height)&&(xe.width=T.width,xe.height=T.height,T.depthTexture.needsUpdate=!0),le?ye(T.depthTexture,0):pe(T.depthTexture,0);let ge=re.__webglTexture,J=Bt(T),ee=le?i.TEXTURE_CUBE_MAP_POSITIVE_X+Y:i.TEXTURE_2D,me=T.depthTexture.format===as?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(T.depthTexture.format===ji)ue(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,me,ee,ge,0,J):i.framebufferTexture2D(i.FRAMEBUFFER,me,ee,ge,0);else if(T.depthTexture.format===as)ue(T)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,me,ee,ge,0,J):i.framebufferTexture2D(i.FRAMEBUFFER,me,ee,ge,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function _t(R){let T=n.get(R),Y=R.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==R.depthTexture){let le=R.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),le){let re=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,le.removeEventListener("dispose",re)};le.addEventListener("dispose",re),T.__depthDisposeCallback=re}T.__boundDepthTexture=le}if(R.depthTexture&&!T.__autoAllocateDepthBuffer)if(Y)for(let le=0;le<6;le++)Be(T.__webglFramebuffer[le],R,le);else R.texture.mipmaps.length>0?Be(T.__webglFramebuffer[0],R,0):Be(T.__webglFramebuffer,R,0);else if(Y){T.__webglDepthbuffer=[];for(let le=0;le<6;le++)if(t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer[le]),T.__webglDepthbuffer[le]===void 0)T.__webglDepthbuffer[le]=i.createRenderbuffer(),ze(T.__webglDepthbuffer[le],R,!1);else{let re=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,xe=T.__webglDepthbuffer[le];i.bindRenderbuffer(i.RENDERBUFFER,xe),i.framebufferRenderbuffer(i.FRAMEBUFFER,re,i.RENDERBUFFER,xe)}}else if(R.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=i.createRenderbuffer(),ze(T.__webglDepthbuffer,R,!1);else{let re=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,xe=T.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,xe),i.framebufferRenderbuffer(i.FRAMEBUFFER,re,i.RENDERBUFFER,xe)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function ht(R,T,Y){let le=n.get(R);T!==void 0&&Te(le.__webglFramebuffer,R,R.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),Y!==void 0&&_t(R)}function Ze(R){let T=R.texture,Y=n.get(R),le=n.get(T);R.addEventListener("dispose",k),U(R);let re=R.textures,xe=R.isWebGLCubeRenderTarget===!0,ge=re.length>1;if(ge||(le.__webglTexture===void 0&&(le.__webglTexture=i.createTexture()),le.__version=T.version,o.memory.textures++),xe){Y.__webglFramebuffer=[];for(let J=0;J<6;J++)if(T.mipmaps.length>0){Y.__webglFramebuffer[J]=[];for(let ee=0;ee<T.mipmaps.length;ee++)Y.__webglFramebuffer[J][ee]=i.createFramebuffer()}else Y.__webglFramebuffer[J]=i.createFramebuffer()}else{if(T.mipmaps.length>0){Y.__webglFramebuffer=[];for(let J=0;J<T.mipmaps.length;J++)Y.__webglFramebuffer[J]=i.createFramebuffer()}else Y.__webglFramebuffer=i.createFramebuffer();if(ge)for(let J=0,ee=re.length;J<ee;J++){let me=n.get(re[J]);me.__webglTexture===void 0&&(me.__webglTexture=i.createTexture(),o.memory.textures++)}if(R.samples>0&&ue(R)===!1){Y.__webglMultisampledFramebuffer=i.createFramebuffer(),Y.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,Y.__webglMultisampledFramebuffer);for(let J=0;J<re.length;J++){let ee=re[J];Y.__webglColorRenderbuffer[J]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,Y.__webglColorRenderbuffer[J]);let me=r.convert(ee.format,ee.colorSpace),D=r.convert(ee.type),se=A(ee.internalFormat,me,D,ee.normalized,ee.colorSpace,R.isXRRenderTarget===!0),$=Bt(R);i.renderbufferStorageMultisample(i.RENDERBUFFER,$,se,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+J,i.RENDERBUFFER,Y.__webglColorRenderbuffer[J])}i.bindRenderbuffer(i.RENDERBUFFER,null),R.depthBuffer&&(Y.__webglDepthRenderbuffer=i.createRenderbuffer(),ze(Y.__webglDepthRenderbuffer,R,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(xe){t.bindTexture(i.TEXTURE_CUBE_MAP,le.__webglTexture),pt(i.TEXTURE_CUBE_MAP,T);for(let J=0;J<6;J++)if(T.mipmaps.length>0)for(let ee=0;ee<T.mipmaps.length;ee++)Te(Y.__webglFramebuffer[J][ee],R,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+J,ee);else Te(Y.__webglFramebuffer[J],R,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0);M(T)?v(i.TEXTURE_CUBE_MAP):T.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),t.unbindTexture()}else if(ge){for(let J=0,ee=re.length;J<ee;J++){let me=re[J],D=n.get(me),se=i.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(se=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(se,D.__webglTexture),pt(se,me),Te(Y.__webglFramebuffer,R,me,i.COLOR_ATTACHMENT0+J,se,0),M(me)&&v(se)}t.unbindTexture()}else{let J=i.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(J=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(J,le.__webglTexture),pt(J,T),T.mipmaps.length>0)for(let ee=0;ee<T.mipmaps.length;ee++)Te(Y.__webglFramebuffer[ee],R,T,i.COLOR_ATTACHMENT0,J,ee);else Te(Y.__webglFramebuffer,R,T,i.COLOR_ATTACHMENT0,J,0);M(T)?v(J):T.mipmaps.length>0&&i.texParameteri(J,i.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),t.unbindTexture()}R.depthBuffer&&_t(R)}function B(R){let T=R.textures;for(let Y=0,le=T.length;Y<le;Y++){let re=T[Y];if(M(re)&&re.mipmapsAutoUpdate===!0){let xe=E(R),ge=n.get(re).__webglTexture;t.bindTexture(xe,ge),v(xe),t.unbindTexture()}}}let Lt=[];function it(R){if(R.samples>0){if(ue(R)===!1){let T=R.textures,Y=R.width,le=R.height,re=i.COLOR_BUFFER_BIT,xe=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ge=n.get(R),J=T.length>1;if(J)for(let me=0;me<T.length;me++)t.bindFramebuffer(i.FRAMEBUFFER,ge.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+me,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,ge.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+me,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,ge.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ge.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ge.__webglFramebuffer);for(let me=0;me<T.length;me++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(re|=i.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(re|=i.STENCIL_BUFFER_BIT)),J){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ge.__webglColorRenderbuffer[me]);let D=n.get(T[me]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,D,0)}i.blitFramebuffer(0,0,Y,le,0,0,Y,le,re,i.NEAREST),c===!0&&(Lt.length=0,Lt.push(i.COLOR_ATTACHMENT0+me),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&Lt.push(xe),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Lt))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),J)for(let me=0;me<T.length;me++){t.bindFramebuffer(i.FRAMEBUFFER,ge.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+me,i.RENDERBUFFER,ge.__webglColorRenderbuffer[me]);let D=n.get(T[me]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,ge.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+me,i.TEXTURE_2D,D,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ge.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&c){let T=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[T])}}}function Bt(R){return Math.min(s.maxSamples,R.samples)}function ue(R){let T=n.get(R);return R.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function Kt(R){let T=o.render.frame;h.get(R)!==T&&(h.set(R,T),R.update())}function Qe(R,T){let Y=R.colorSpace,le=R.format,re=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||Y!==Fn&&Y!==ls&&(Mt.getTransfer(Y)===Ft?(le!==Yn||re!==qn)&&je("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ot("WebGLTextures: Unsupported texture color space:",Y)),T}function rt(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(l.width=R.naturalWidth||R.width,l.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(l.width=R.displayWidth,l.height=R.displayHeight):(l.width=R.width,l.height=R.height),l}this.allocateTextureUnit=$e,this.resetTextureUnits=te,this.getTextureUnits=ie,this.setTextureUnits=Re,this.setTexture2D=pe,this.setTexture2DArray=Ae,this.setTexture3D=Ge,this.setTextureCube=ye,this.rebindTextures=ht,this.setupRenderTarget=Ze,this.updateRenderTargetMipmap=B,this.updateMultisampleRenderTarget=it,this.setupDepthRenderbuffer=_t,this.setupFrameBufferTexture=Te,this.useMultisampledRTT=ue,this.dispose=N}function mb(i,e){function t(n,s=ls){let r,o=Mt.getTransfer(s);if(n===qn)return i.UNSIGNED_BYTE;if(n===oc)return i.UNSIGNED_SHORT_4_4_4_4;if(n===ac)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Iu)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Lu)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Cu)return i.BYTE;if(n===Pu)return i.SHORT;if(n===Jr)return i.UNSIGNED_SHORT;if(n===rc)return i.INT;if(n===bi)return i.UNSIGNED_INT;if(n===Gn)return i.FLOAT;if(n===Si)return i.HALF_FLOAT;if(n===Du)return i.ALPHA;if(n===Nu)return i.RGB;if(n===Yn)return i.RGBA;if(n===ji)return i.DEPTH_COMPONENT;if(n===as)return i.DEPTH_STENCIL;if(n===lc)return i.RED;if(n===cc)return i.RED_INTEGER;if(n===Ts)return i.RG;if(n===hc)return i.RG_INTEGER;if(n===uc)return i.RGBA_INTEGER;if(n===ga||n===xa||n===_a||n===ya)if(o===Ft)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ga)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===xa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===_a)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ya)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ga)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===xa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===_a)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ya)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===dc||n===fc||n===pc||n===mc)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===dc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===fc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===pc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===mc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===gc||n===xc||n===_c||n===yc||n===vc||n===va||n===Mc)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===gc||n===xc)return o===Ft?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===_c)return o===Ft?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===yc)return r.COMPRESSED_R11_EAC;if(n===vc)return r.COMPRESSED_SIGNED_R11_EAC;if(n===va)return r.COMPRESSED_RG11_EAC;if(n===Mc)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===bc||n===Sc||n===Tc||n===wc||n===Ac||n===Ec||n===Rc||n===Cc||n===Pc||n===Ic||n===Lc||n===Dc||n===Nc||n===Oc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===bc)return o===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Sc)return o===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Tc)return o===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===wc)return o===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Ac)return o===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Ec)return o===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Rc)return o===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Cc)return o===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Pc)return o===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ic)return o===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Lc)return o===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Dc)return o===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Nc)return o===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Oc)return o===Ft?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Uc||n===Fc||n===Bc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Uc)return o===Ft?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Fc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Bc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===zc||n===kc||n===Ma||n===Gc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===zc)return r.COMPRESSED_RED_RGTC1_EXT;if(n===kc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Ma)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Gc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===nr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var gb=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,xb=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,cd=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Yo(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Pi({vertexShader:gb,fragmentShader:xb,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new at(new yi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},hd=class extends xi{constructor(e,t){super();let n=this,s=null,r=1,o=null,a="local-floor",c=1,l=null,h=null,u=null,d=null,f=null,m=null,x=typeof XRWebGLBinding<"u",p=new cd,g={},y=t.getContextAttributes(),M=null,v=null,E=[],A=[],_=new oe,b=null,U=null,I=new gn;I.viewport=new kt;let C=new gn;C.viewport=new kt;let k=[I,C],V=new Ql,L=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(j){let pe=E[j];return pe===void 0&&(pe=new Or,E[j]=pe),pe.getTargetRaySpace()},this.getControllerGrip=function(j){let pe=E[j];return pe===void 0&&(pe=new Or,E[j]=pe),pe.getGripSpace()},this.getHand=function(j){let pe=E[j];return pe===void 0&&(pe=new Or,E[j]=pe),pe.getHandSpace()};function F(j){let pe=A.indexOf(j.inputSource);if(pe===-1)return;let Ae=E[pe];Ae!==void 0&&(Ae.update(j.inputSource,j.frame,l||o),Ae.dispatchEvent({type:j.type,data:j.inputSource}))}function H(){s.removeEventListener("select",F),s.removeEventListener("selectstart",F),s.removeEventListener("selectend",F),s.removeEventListener("squeeze",F),s.removeEventListener("squeezestart",F),s.removeEventListener("squeezeend",F),s.removeEventListener("end",H),s.removeEventListener("inputsourceschange",ne);for(let j=0;j<E.length;j++){let pe=A[j];pe!==null&&(A[j]=null,E[j].disconnect(pe))}L=null,N=null,p.reset();for(let j in g)delete g[j];if(e.setRenderTarget(M),f=null,d=null,u=null,s=null,v=null,$e.stop(),n.isPresenting=!1,e.setPixelRatio(b),e.setSize(_.width,_.height,!1),U!==null){let j=U.camera;j.fov=U.fov,j.zoom=U.zoom,j.updateProjectionMatrix(),U=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(j){r=j,n.isPresenting===!0&&je("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(j){a=j,n.isPresenting===!0&&je("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(j){l=j},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(j){if(s=j,s!==null){if(M=e.getRenderTarget(),s.addEventListener("select",F),s.addEventListener("selectstart",F),s.addEventListener("selectend",F),s.addEventListener("squeeze",F),s.addEventListener("squeezestart",F),s.addEventListener("squeezeend",F),s.addEventListener("end",H),s.addEventListener("inputsourceschange",ne),y.xrCompatible!==!0&&await t.makeXRCompatible(),b=e.getPixelRatio(),e.getSize(_),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let Ae=null,Ge=null,ye=null;y.depth&&(ye=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Ae=y.stencil?as:ji,Ge=y.stencil?nr:bi);let We={colorFormat:t.RGBA8,depthFormat:ye,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(We),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),v=new Bn(d.textureWidth,d.textureHeight,{format:Yn,type:qn,depthTexture:new Qi(d.textureWidth,d.textureHeight,Ge,void 0,void 0,void 0,void 0,void 0,void 0,Ae),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let Ae={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,Ae),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),v=new Bn(f.framebufferWidth,f.framebufferHeight,{format:Yn,type:qn,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),$e.setContext(s),$e.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function ne(j){for(let pe=0;pe<j.removed.length;pe++){let Ae=j.removed[pe],Ge=A.indexOf(Ae);Ge>=0&&(A[Ge]=null,E[Ge].disconnect(Ae))}for(let pe=0;pe<j.added.length;pe++){let Ae=j.added[pe],Ge=A.indexOf(Ae);if(Ge===-1){for(let We=0;We<E.length;We++)if(We>=A.length){A.push(Ae),Ge=We;break}else if(A[We]===null){A[We]=Ae,Ge=We;break}if(Ge===-1)break}let ye=E[Ge];ye&&ye.connect(Ae)}}function q(j,pe){pe===null?j.matrixWorld.copy(j.matrix):j.matrixWorld.multiplyMatrices(pe.matrixWorld,j.matrix),j.matrixWorldInverse.copy(j.matrixWorld).invert()}this.updateCamera=function(j){if(s===null)return;let pe=j.near,Ae=j.far;p.texture!==null&&(p.depthNear>0&&(pe=p.depthNear),p.depthFar>0&&(Ae=p.depthFar)),V.near=C.near=I.near=pe,V.far=C.far=I.far=Ae,(L!==V.near||N!==V.far)&&(s.updateRenderState({depthNear:V.near,depthFar:V.far}),L=V.near,N=V.far),V.layers.mask=j.layers.mask|6,I.layers.mask=V.layers.mask&-5,C.layers.mask=V.layers.mask&-3;let Ge=j.parent,ye=V.cameras;q(V,Ge);for(let We=0;We<ye.length;We++)q(ye[We],Ge);V.projectionMatrix.copy(I.projectionMatrix),V.projectionMatrixInverse.copy(I.projectionMatrixInverse),U===null&&j.isPerspectiveCamera&&(U={camera:j,fov:j.fov,zoom:j.zoom}),te(j,V,Ge)};function te(j,pe,Ae){Ae===null?j.matrix.copy(pe.matrixWorld):(j.matrix.copy(Ae.matrixWorld),j.matrix.invert(),j.matrix.multiply(pe.matrixWorld)),j.matrix.decompose(j.position,j.quaternion,j.scale),j.updateMatrixWorld(!0),j.projectionMatrix.copy(pe.projectionMatrix),j.projectionMatrixInverse.copy(pe.projectionMatrixInverse),j.isPerspectiveCamera&&(j.fov=Gs*2*Math.atan(1/j.projectionMatrix.elements[5]),j.zoom=1)}this.getCamera=function(){return V},this.getFoveation=function(){if(!(d===null&&f===null))return c},this.setFoveation=function(j){c=j,d!==null&&(d.fixedFoveation=j),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=j)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(V)},this.getCameraTexture=function(j){return g[j]};let ie=null;function Re(j,pe){if(h=pe.getViewerPose(l||o),m=pe,h!==null){let Ae=h.views;f!==null&&(e.setRenderTargetFramebuffer(v,f.framebuffer),e.setRenderTarget(v));let Ge=!1;Ae.length!==V.cameras.length&&(V.cameras.length=0,Ge=!0);for(let Je=0;Je<Ae.length;Je++){let pt=Ae[Je],ct=null;if(f!==null)ct=f.getViewport(pt);else{let ve=u.getViewSubImage(d,pt);ct=ve.viewport,Je===0&&(e.setRenderTargetTextures(v,ve.colorTexture,ve.depthStencilTexture),e.setRenderTarget(v))}let ae=k[Je];ae===void 0&&(ae=new gn,ae.layers.enable(Je),ae.viewport=new kt,k[Je]=ae),ae.matrix.fromArray(pt.transform.matrix),ae.matrix.decompose(ae.position,ae.quaternion,ae.scale),ae.projectionMatrix.fromArray(pt.projectionMatrix),ae.projectionMatrixInverse.copy(ae.projectionMatrix).invert(),ae.viewport.set(ct.x,ct.y,ct.width,ct.height),Je===0&&(V.matrix.copy(ae.matrix),V.matrix.decompose(V.position,V.quaternion,V.scale)),Ge===!0&&V.cameras.push(ae)}let ye=s.enabledFeatures;if(ye&&ye.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){u=n.getBinding();let Je=u.getDepthInformation(Ae[0]);Je&&Je.isValid&&Je.texture&&p.init(Je,s.renderState)}if(ye&&ye.includes("camera-access")&&x){e.state.unbindTexture(),u=n.getBinding();for(let Je=0;Je<Ae.length;Je++){let pt=Ae[Je].camera;if(pt){let ct=g[pt];ct||(ct=new Yo,g[pt]=ct);let ae=u.getCameraImage(pt);ct.sourceTexture=ae}}}}for(let Ae=0;Ae<E.length;Ae++){let Ge=A[Ae],ye=E[Ae];Ge!==null&&ye!==void 0&&ye.update(Ge,pe,l||o)}ie&&ie(j,pe),pe.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:pe}),m=null}let $e=new Tm;$e.setAnimationLoop(Re),this.setAnimationLoop=function(j){ie=j},this.dispose=function(){}}},_b=new lt,Nm=new st;Nm.set(-1,0,0,0,1,0,0,0,1);function yb(i,e){function t(p,g){p.matrixAutoUpdate===!0&&p.updateMatrix(),g.value.copy(p.matrix)}function n(p,g){g.color.getRGB(p.fogColor.value,qu(i)),g.isFog?(p.fogNear.value=g.near,p.fogFar.value=g.far):g.isFogExp2&&(p.fogDensity.value=g.density)}function s(p,g,y,M,v){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(p,g):g.isMeshLambertMaterial?(r(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(p,g),u(p,g)):g.isMeshPhongMaterial?(r(p,g),h(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(p,g),d(p,g),g.isMeshPhysicalMaterial&&f(p,g,v)):g.isMeshMatcapMaterial?(r(p,g),m(p,g)):g.isMeshDepthMaterial?r(p,g):g.isMeshDistanceMaterial?(r(p,g),x(p,g)):g.isMeshNormalMaterial?r(p,g):g.isLineBasicMaterial?(o(p,g),g.isLineDashedMaterial&&a(p,g)):g.isPointsMaterial?c(p,g,y,M):g.isSpriteMaterial?l(p,g):g.isShadowMaterial?(p.color.value.copy(g.color),p.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(p,g){p.opacity.value=g.opacity,g.color&&p.diffuse.value.copy(g.color),g.emissive&&p.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(p.map.value=g.map,t(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,t(g.alphaMap,p.alphaMapTransform)),g.bumpMap&&(p.bumpMap.value=g.bumpMap,t(g.bumpMap,p.bumpMapTransform),p.bumpScale.value=g.bumpScale,g.side===Rn&&(p.bumpScale.value*=-1)),g.normalMap&&(p.normalMap.value=g.normalMap,t(g.normalMap,p.normalMapTransform),p.normalScale.value.copy(g.normalScale),g.side===Rn&&p.normalScale.value.negate()),g.displacementMap&&(p.displacementMap.value=g.displacementMap,t(g.displacementMap,p.displacementMapTransform),p.displacementScale.value=g.displacementScale,p.displacementBias.value=g.displacementBias),g.emissiveMap&&(p.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,p.emissiveMapTransform)),g.specularMap&&(p.specularMap.value=g.specularMap,t(g.specularMap,p.specularMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest);let y=e.get(g),M=y.envMap,v=y.envMapRotation;M&&(p.envMap.value=M,p.envMapRotation.value.setFromMatrix4(_b.makeRotationFromEuler(v)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&p.envMapRotation.value.premultiply(Nm),p.reflectivity.value=g.reflectivity,p.ior.value=g.ior,p.refractionRatio.value=g.refractionRatio),g.lightMap&&(p.lightMap.value=g.lightMap,p.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,p.lightMapTransform)),g.aoMap&&(p.aoMap.value=g.aoMap,p.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,p.aoMapTransform))}function o(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,g.map&&(p.map.value=g.map,t(g.map,p.mapTransform))}function a(p,g){p.dashSize.value=g.dashSize,p.totalSize.value=g.dashSize+g.gapSize,p.scale.value=g.scale}function c(p,g,y,M){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.size.value=g.size*y,p.scale.value=M*.5,g.map&&(p.map.value=g.map,t(g.map,p.uvTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,t(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function l(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.rotation.value=g.rotation,g.map&&(p.map.value=g.map,t(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,t(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function h(p,g){p.specular.value.copy(g.specular),p.shininess.value=Math.max(g.shininess,1e-4)}function u(p,g){g.gradientMap&&(p.gradientMap.value=g.gradientMap)}function d(p,g){p.metalness.value=g.metalness,g.metalnessMap&&(p.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,p.metalnessMapTransform)),p.roughness.value=g.roughness,g.roughnessMap&&(p.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,p.roughnessMapTransform)),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)}function f(p,g,y){p.ior.value=g.ior,g.diffuseRoughness>0&&(p.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(p.diffuseRoughnessMap.value=g.diffuseRoughnessMap,t(g.diffuseRoughnessMap,p.diffuseRoughnessMapTransform))),g.sheen>0&&(p.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),p.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(p.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,p.sheenColorMapTransform)),g.sheenRoughnessMap&&(p.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,p.sheenRoughnessMapTransform))),g.clearcoat>0&&(p.clearcoat.value=g.clearcoat,p.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(p.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,p.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(p.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Rn&&p.clearcoatNormalScale.value.negate())),g.dispersion>0&&(p.dispersion.value=g.dispersion),g.retroreflectivity>0&&(p.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(p.iridescence.value=g.iridescence,p.iridescenceIOR.value=g.iridescenceIOR,p.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,p.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(p.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,p.iridescenceMapTransform)),g.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),g.transmission>0&&(p.transmission.value=g.transmission,p.transmissionSamplerMap.value=y.texture,p.transmissionSamplerSize.value.set(y.width,y.height),g.transmissionMap&&(p.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,p.transmissionMapTransform)),p.thickness.value=g.thickness,g.thicknessMap&&(p.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=g.attenuationDistance,p.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(p.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(p.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=g.specularIntensity,p.specularColor.value.copy(g.specularColor),g.specularColorMap&&(p.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,p.specularColorMapTransform)),g.specularIntensityMap&&(p.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,p.specularIntensityMapTransform))}function m(p,g){g.matcap&&(p.matcap.value=g.matcap)}function x(p,g){let y=e.get(g).light;p.referencePosition.value.setFromMatrixPosition(y.matrixWorld),p.nearDistance.value=y.shadow.camera.near,p.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function vb(i,e,t,n){let s={},r={};function o(y,M){let v=M.program;n.uniformBlockBinding(y,v,s[y.id])}function a(y,M){let v=s[y.id];v===void 0&&(m(y),v=c(y),s[y.id]=v,y.addEventListener("dispose",p));let E=M.program;n.updateUBOMapping(y,E);let A=e.render.frame;r[y.id]!==A&&(l(y),r[y.id]=A)}function c(y){let M=i.createBuffer(),v=y.__size,E=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,M),i.bufferData(i.UNIFORM_BUFFER,v,E),i.bindBuffer(i.UNIFORM_BUFFER,null),M}function l(y){let M=s[y.id],v=y.uniforms,E=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,M);for(let A=0,_=v.length;A<_;A++){let b=v[A];if(Array.isArray(b))for(let U=0,I=b.length;U<I;U++)h(b[U],A,U,E);else h(b,A,0,E)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(y,M,v,E){if(d(y,M,v,E)===!0){let A=y.__offset,_=y.value;if(Array.isArray(_)){let b=0;for(let U=0;U<_.length;U++){let I=_[U],C=x(I,!0);u(I,y.__data,b),b+=C.storage/Float32Array.BYTES_PER_ELEMENT}}else u(_,y.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,A,y.__data)}}function u(y,M,v){typeof y=="number"||typeof y=="boolean"?M[v]=y:y.isMatrix3?(M[v]=y.elements[0],M[v+1]=y.elements[1],M[v+2]=y.elements[2],M[v+3]=0,M[v+4]=y.elements[3],M[v+5]=y.elements[4],M[v+6]=y.elements[5],M[v+7]=0,M[v+8]=y.elements[6],M[v+9]=y.elements[7],M[v+10]=y.elements[8],M[v+11]=0):ArrayBuffer.isView(y)?M.set(y.subarray(0,M.length-v),v):y.toArray(M,v)}function d(y,M,v,E){let A=y.value,_=M+"_"+v;if(Array.isArray(A)){E[_]===void 0&&(E[_]=[]);let b=E[_],U=!1;for(let I=0;I<A.length;I++)f(A[I],b,I)===!0&&(U=!0);return U}return f(A,E,_)}function f(y,M,v){if(M[v]===void 0)return typeof y=="number"||typeof y=="boolean"?M[v]=y:ArrayBuffer.isView(y)?M[v]=y.slice():M[v]=y.clone(),!0;{let E=M[v];if(typeof y=="number"||typeof y=="boolean"){if(E!==y)return M[v]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(E.equals(y)===!1)return E.copy(y),!0}}return!1}function m(y){let M=y.uniforms,v=0,E=16;for(let _=0,b=M.length;_<b;_++){let U=Array.isArray(M[_])?M[_]:[M[_]];for(let I=0,C=U.length;I<C;I++){let k=U[I],V=Array.isArray(k.value)?k.value:[k.value],L=Array.isArray(M[_])||Array.isArray(k.value),N=v;for(let H=0,ne=V.length;H<ne;H++){let q=V[H],te=x(q,L),ie=v%E,Re=ie%te.boundary,$e=ie+Re;v+=Re,$e!==0&&E-$e<te.storage&&(v+=E-$e),H===0&&(N=v),v+=te.storage}let F=k.type==="int"?Int32Array:k.type==="uint"?Uint32Array:Float32Array;k.__data=new F((v-N)/Float32Array.BYTES_PER_ELEMENT),k.__offset=N}}let A=v%E;return A>0&&(v+=E-A),y.__size=v,y.__cache={},this}function x(y,M){let v={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(v.boundary=4,v.storage=4):y.isVector2?(v.boundary=8,v.storage=8):y.isVector3||y.isColor?(v.boundary=16,v.storage=12):y.isVector4?(v.boundary=16,v.storage=16):y.isMatrix3?(v.boundary=16,v.storage=48):y.isMatrix4?(v.boundary=16,v.storage=64):y.isTexture?je("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(v.boundary=16,v.storage=y.byteLength):je("WebGLRenderer: Unsupported uniform value type.",y),M===!0&&(v.boundary=16,v.storage=Math.ceil(v.storage/16)*16),v}function p(y){let M=y.target;M.removeEventListener("dispose",p),i.deleteBuffer(s[M.id]),delete s[M.id],delete r[M.id]}function g(){for(let y in s)i.deleteBuffer(s[y]);s={},r={}}return{bind:o,update:a,dispose:g}}var Mb=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Oi=null;function bb(){return Oi===null&&(Oi=new _s(Mb,16,16,Ts,Si),Oi.name="DFG_LUT",Oi.minFilter=xn,Oi.magFilter=xn,Oi.wrapS=si,Oi.wrapT=si,Oi.generateMipmaps=!1,Oi.needsUpdate=!0),Oi}var Xc=class{constructor(e={}){let{canvas:t=Xp(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=qn}=e;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=n.getContextAttributes().alpha}else m=o;let x=f,p=new Set([uc,hc,cc]),g=new Set([qn,bi,Jr,nr,oc,ac]),y=new Uint32Array(4),M=new Int32Array(4),v={textures:[],min:[],max:[],resolution:[]},E=null,A=null,_=[],b=[],U=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ni,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let I=this,C=!1,k=null,V=null,L=null,N=null;this._outputColorSpace=Wt;let F=0,H=0,ne=null,q=-1,te=null,ie=new kt,Re=new kt,$e=null,j=new Xe(0),pe=0,Ae=t.width,Ge=t.height,ye=1,We=null,It=null,Je=new kt(0,0,Ae,Ge),pt=new kt(0,0,Ae,Ge),ct=!1,ae=new ys,ve=new Dl,fe=!1,Ee=!1,Te=new lt,ze=new P,Be=new kt,_t={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ht=!1;function Ze(){return ne===null?ye:1}let B=n;function Lt(w,z){return t.getContext(w,z)}let it,Bt,ue,Kt,Qe,rt,R,T,Y,le,re,xe,ge,J,ee,me,D,se,$,Me,de,_e,qe;try{let w={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",Ke,!1),t.addEventListener("webglcontextrestored",ut,!1),t.addEventListener("webglcontextcreationerror",we,!1),B===null){let z="webgl2";if(B=Lt(z,w),B===null)throw Lt(z)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}mt()}catch(w){throw t.removeEventListener("webglcontextlost",Ke,!1),t.removeEventListener("webglcontextrestored",ut,!1),t.removeEventListener("webglcontextcreationerror",we,!1),ot("WebGLRenderer: "+w.message),w}function mt(){it=new Dv(B),it.init(),de=new mb(B,it),Bt=new bv(B,it,e,de),ue=new fb(B,it),Bt.reversedDepthBuffer&&d&&ue.buffers.depth.setReversed(!0),V=B.createFramebuffer(),L=B.createFramebuffer(),N=B.createFramebuffer(),Kt=new Uv(B),Qe=new QM,rt=new pb(B,it,ue,Qe,Bt,de,Kt),R=new Lv(I),T=new Bx(B),_e=new vv(B,T),Y=new Nv(B,T,Kt,_e),le=new Bv(B,Y,T,_e,Kt),se=new Fv(B,Bt,rt),ee=new Sv(Qe),re=new $M(I,R,it,Bt,_e,ee),xe=new yb(I,Qe),ge=new tb,J=new ab(it),D=new yv(I,R,ue,le,m,c),me=new db(I,le,Bt),qe=new vb(B,Kt,Bt,ue),$=new Mv(B,it,Kt),Me=new Ov(B,it,Kt),Kt.programs=re.programs,I.capabilities=Bt,I.extensions=it,I.properties=Qe,I.renderLists=ge,I.shadowMap=me,I.state=ue,I.info=Kt}x!==qn&&(U=new kv(x,t.width,t.height,a,s,r));let he=new hd(I,B);this.xr=he,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){let w=it.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=it.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return ye},this.setPixelRatio=function(w){w!==void 0&&(ye=w,this.setSize(Ae,Ge,!1))},this.getSize=function(w){return w.set(Ae,Ge)},this.setSize=function(w,z,K=!0){if(he.isPresenting){je("WebGLRenderer: Can't change size while VR device is presenting.");return}Ae=w,Ge=z,t.width=Math.floor(w*ye),t.height=Math.floor(z*ye),K===!0&&(t.style.width=w+"px",t.style.height=z+"px"),U!==null&&U.setSize(t.width,t.height),this.setViewport(0,0,w,z)},this.getDrawingBufferSize=function(w){return w.set(Ae*ye,Ge*ye).floor()},this.setDrawingBufferSize=function(w,z,K){Ae=w,Ge=z,ye=K,t.width=Math.floor(w*K),t.height=Math.floor(z*K),this.setViewport(0,0,w,z)},this.setEffects=function(w){if(x===qn){ot("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(w){for(let z=0;z<w.length;z++)if(w[z].isOutputPass===!0){je("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}U.setEffects(w||[])},this.getCurrentViewport=function(w){return w.copy(ie)},this.getViewport=function(w){return w.copy(Je)},this.setViewport=function(w,z,K,Z){w.isVector4?Je.set(w.x,w.y,w.z,w.w):Je.set(w,z,K,Z),ue.viewport(ie.copy(Je).multiplyScalar(Ze()).round())},this.getScissor=function(w){return w.copy(pt)},this.setScissor=function(w,z,K,Z){w.isVector4?pt.set(w.x,w.y,w.z,w.w):pt.set(w,z,K,Z),ue.scissor(Re.copy(pt).multiplyScalar(Ze()).round())},this.getScissorTest=function(){return ct},this.setScissorTest=function(w){ue.setScissorTest(ct=w)},this.setOpaqueSort=function(w){We=w},this.setTransparentSort=function(w){It=w},this.getClearColor=function(w){return w.copy(D.getClearColor())},this.setClearColor=function(){D.setClearColor(...arguments)},this.getClearAlpha=function(){return D.getClearAlpha()},this.setClearAlpha=function(){D.setClearAlpha(...arguments)},this.clear=function(w=!0,z=!0,K=!0){let Z=0;if(w){let W=!1;if(ne!==null){let be=ne.texture.format;W=p.has(be)}if(W){let be=ne.texture.type,Ne=g.has(be),Se=D.getClearColor(),Pe=D.getClearAlpha(),He=Se.r,nt=Se.g,yt=Se.b;Ne?(y[0]=He,y[1]=nt,y[2]=yt,y[3]=Pe,B.clearBufferuiv(B.COLOR,0,y)):(M[0]=He,M[1]=nt,M[2]=yt,M[3]=Pe,B.clearBufferiv(B.COLOR,0,M))}else Z|=B.COLOR_BUFFER_BIT}z&&(Z|=B.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),K&&(Z|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),Z!==0&&B.clear(Z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(w){w.setRenderer(this),k=w},this.dispose=function(){t.removeEventListener("webglcontextlost",Ke,!1),t.removeEventListener("webglcontextrestored",ut,!1),t.removeEventListener("webglcontextcreationerror",we,!1),D.dispose(),ge.dispose(),J.dispose(),rt.dispose(),Qe.dispose(),R.dispose(),le.dispose(),Y.dispose(),_e.dispose(),qe.dispose(),re.dispose(),he.dispose(),he.removeEventListener("sessionstart",cr),he.removeEventListener("sessionend",xo),zi.stop()};function Ke(w){w.preventDefault(),Fo("WebGLRenderer: Context Lost."),C=!0}function ut(){Fo("WebGLRenderer: Context Restored."),C=!1;let w=Kt.autoReset,z=me.enabled,K=me.autoUpdate,Z=me.needsUpdate,W=me.type;mt(),Kt.autoReset=w,me.enabled=z,me.autoUpdate=K,me.needsUpdate=Z,me.type=W}function we(w){ot("WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function Tt(w){let z=w.target;z.removeEventListener("dispose",Tt),en(z)}function en(w){Cn(w),Qe.remove(w)}function Cn(w){let z=Qe.get(w).programs;z!==void 0&&(z.forEach(function(K){re.releaseProgram(K)}),w.isShaderMaterial&&re.releaseShaderCache(w))}this.renderBufferDirect=function(w,z,K,Z,W,be){z===null&&(z=_t);let Ne=W.isMesh&&W.matrixWorld.determinantAffine()<0,Se=us(w,z,K,Z,W);ue.setMaterial(Z,Ne);let Pe=K.index,He=1;if(Z.wireframe===!0){if(Pe=Y.getWireframeAttribute(K),Pe===void 0)return;He=2}let nt=K.drawRange,yt=K.attributes.position,Ue=nt.start*He,vt=(nt.start+nt.count)*He;be!==null&&(Ue=Math.max(Ue,be.start*He),vt=Math.min(vt,(be.start+be.count)*He)),Pe!==null?(Ue=Math.max(Ue,0),vt=Math.min(vt,Pe.count)):yt!=null&&(Ue=Math.max(Ue,0),vt=Math.min(vt,yt.count));let Ot=vt-Ue;if(Ot<0||Ot===1/0)return;_e.setup(W,Z,Se,K,Pe);let zt,Ut=$;if(Pe!==null&&(zt=T.get(Pe),Ut=Me,Ut.setIndex(zt)),W.isMesh)Z.wireframe===!0?(ue.setLineWidth(Z.wireframeLinewidth*Ze()),Ut.setMode(B.LINES)):Ut.setMode(B.TRIANGLES);else if(W.isLine){let Dt=Z.linewidth;Dt===void 0&&(Dt=1),ue.setLineWidth(Dt*Ze()),W.isLineSegments?Ut.setMode(B.LINES):W.isLineLoop?Ut.setMode(B.LINE_LOOP):Ut.setMode(B.LINE_STRIP)}else W.isPoints?Ut.setMode(B.POINTS):W.isSprite&&Ut.setMode(B.TRIANGLES);if(W.isBatchedMesh)if(it.get("WEBGL_multi_draw"))Ut.renderMultiDraw(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount);else{let Dt=W._multiDrawStarts,Oe=W._multiDrawCounts,sn=W._multiDrawCount,wt=Pe?T.get(Pe).bytesPerElement:1,ti=Qe.get(Z).currentProgram.getUniforms();for(let jt=0;jt<sn;jt++)ti.setValue(B,"_gl_DrawID",jt),Ut.render(Dt[jt]/wt,Oe[jt])}else if(W.isInstancedMesh)Ut.renderInstances(Ue,Ot,W.count);else if(K.isInstancedBufferGeometry){let Dt=K._maxInstanceCount!==void 0?K._maxInstanceCount:1/0,Oe=Math.min(K.instanceCount,Dt);Ut.renderInstances(Ue,Ot,Oe)}else Ut.render(Ue,Ot)};function ka(w,z,K,Z){k!==null&&w.isNodeMaterial&&k.setObject(Z,w),fe===!0&&ee.setState(w,K,!1),w.transparent===!0&&w.side===Vt&&w.forceSinglePass===!1?(w.side=Rn,w.needsUpdate=!0,Sn(w,z,Z),w.side=Di,w.needsUpdate=!0,Sn(w,z,Z),w.side=Vt):Sn(w,z,Z)}this.compile=function(w,z,K=null){K===null&&(K=w),k!==null&&k.renderStart(w,z,K),A=J.get(K),A.init(z),b.push(A),K.traverseVisible(function(W){W.isLight&&W.layers.test(z.layers)&&(A.pushLight(W),W.castShadow&&A.pushShadow(W))}),w!==K&&w.traverseVisible(function(W){W.isLight&&W.layers.test(z.layers)&&(A.pushLight(W),W.castShadow&&A.pushShadow(W))}),A.setupLights(),k!==null&&k.updateLights(A.state.lightsArray),Ee=this.localClippingEnabled,fe=ee.init(this.clippingPlanes,Ee),fe===!0&&ee.setGlobalState(this.clippingPlanes,z),k!==null&&me.render(A.state.shadowsArray,K,z);let Z=new Set;return w.traverse(function(W){if(!(W.isMesh||W.isPoints||W.isLine||W.isSprite))return;let be=W.material;if(be)if(Array.isArray(be))for(let Ne=0;Ne<be.length;Ne++){let Se=be[Ne];ka(Se,K,z,W),Z.add(Se)}else ka(be,K,z,W),Z.add(be)}),A=b.pop(),k!==null&&k.renderEnd(),Z},this.compileAsync=function(w,z,K=null){let Z=this.compile(w,z,K);return new Promise(W=>{function be(){if(Z.forEach(function(Ne){let Pe=Qe.get(Ne).currentProgram;(Pe===void 0||Pe.isReady())&&Z.delete(Ne)}),Z.size===0){W(w);return}setTimeout(be,10)}it.get("KHR_parallel_shader_compile")!==null?be():setTimeout(be,10)})};let di=null;function bh(w){di&&di(w)}function cr(){zi.stop()}function xo(){zi.start()}let zi=new Tm;zi.setAnimationLoop(bh),typeof self<"u"&&zi.setContext(self),this.setAnimationLoop=function(w){di=w,he.setAnimationLoop(w),w===null?zi.stop():zi.start()},he.addEventListener("sessionstart",cr),he.addEventListener("sessionend",xo),this.render=function(w,z){if(z!==void 0&&z.isCamera!==!0){ot("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;k!==null&&k.renderStart(w,z);let K=he.enabled===!0&&he.isPresenting===!0,Z=U!==null&&(ne===null||K)&&U.begin(I,ne);if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),z.parent===null&&z.matrixWorldAutoUpdate===!0&&z.updateMatrixWorld(),he.enabled===!0&&he.isPresenting===!0&&(U===null||U.isCompositing()===!1)&&(he.cameraAutoUpdate===!0&&he.updateCamera(z),z=he.getCamera()),w.isScene===!0&&w.onBeforeRender(I,w,z,ne),A=J.get(w,b.length),A.init(z),A.state.textureUnits=rt.getTextureUnits(),b.push(A),Te.multiplyMatrices(z.projectionMatrix,z.matrixWorldInverse),z.isArrayCamera?ve.setFromArrayCamera(z):ae.setFromProjectionMatrix(Te,ri,z.reversedDepth),Ee=this.localClippingEnabled,fe=ee.init(this.clippingPlanes,Ee),E=ge.get(w,_.length),E.init(),_.push(E),this.info.render.frame++,he.enabled===!0&&he.isPresenting===!0){let Ne=I.xr.getDepthSensingMesh();Ne!==null&&hs(Ne,z,-1/0,I.sortObjects)}hs(w,z,0,I.sortObjects),E.finish(),k!==null&&k.updateLights(A.state.lightsArray),I.sortObjects===!0&&E.sort(We,It),ht=he.enabled===!1||he.isPresenting===!1||he.hasDepthSensing()===!1,ht&&D.addToRenderList(E,w),this.info.autoReset===!0&&this.info.reset(),fe===!0&&ee.beginShadows();let W=A.state.shadowsArray;if(me.render(W,w,z),fe===!0&&ee.endShadows(),(Z&&U.hasRenderPass())===!1){let Ne=E.opaque,Se=E.transmissive;if(A.setupLights(),z.isArrayCamera){let Pe=z.cameras;if(Se.length>0)for(let He=0,nt=Pe.length;He<nt;He++){let yt=Pe[He];_o(Ne,Se,w,yt)}ht&&D.render(w);for(let He=0,nt=Pe.length;He<nt;He++){let yt=Pe[He];Ps(E,w,yt,yt.viewport)}}else Se.length>0&&_o(Ne,Se,w,z),ht&&D.render(w),Ps(E,w,z)}ne!==null&&H===0&&(rt.updateMultisampleRenderTarget(ne),rt.updateRenderTargetMipmap(ne)),Z&&U.end(I),w.isScene===!0&&w.onAfterRender(I,w,z),_e.resetDefaultState(),q=-1,te=null,b.pop(),b.length>0?(A=b[b.length-1],rt.setTextureUnits(A.state.textureUnits),fe===!0&&ee.setGlobalState(I.clippingPlanes,A.state.camera)):A=null,_.pop(),_.length>0?E=_[_.length-1]:E=null,k!==null&&k.renderEnd()};function hs(w,z,K,Z){if(w.visible===!1)return;if(w.layers.test(z.layers)){if(w.isGroup)K=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(z);else if(w.isLight)A.pushLight(w),w.castShadow&&A.pushShadow(w);else if(w.isSprite){let Ne=z.isArrayCamera?ve:ae;if(!w.frustumCulled||w.intersectsFrustum(Ne)){Z&&Be.setFromMatrixPosition(w.matrixWorld).applyMatrix4(Te);let Se=le.update(w),Pe=w.material;Pe.visible&&E.push(w,Se,Pe,K,Be.z,null,z)}}else if(w.isMesh||w.isLine||w.isPoints){let Ne=z.isArrayCamera?ve:ae;if(!w.frustumCulled||w.intersectsFrustum(Ne)){let Se=le.update(w),Pe=w.material;if(Z&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Be.copy(w.boundingSphere.center)):(Se.boundingSphere===null&&Se.computeBoundingSphere(),Be.copy(Se.boundingSphere.center)),Be.applyMatrix4(w.matrixWorld).applyMatrix4(Te)),Array.isArray(Pe)){let He=Se.groups;for(let nt=0,yt=He.length;nt<yt;nt++){let Ue=He[nt],vt=Pe[Ue.materialIndex];vt&&vt.visible&&E.push(w,Se,vt,K,Be.z,Ue,z)}}else Pe.visible&&E.push(w,Se,Pe,K,Be.z,null,z)}}}let be=w.children;for(let Ne=0,Se=be.length;Ne<Se;Ne++)hs(be[Ne],z,K,Z)}function Ps(w,z,K,Z){let{opaque:W,transmissive:be,transparent:Ne}=w;A.setupLightsView(K),fe===!0&&ee.setGlobalState(I.clippingPlanes,K),Z&&ue.viewport(ie.copy(Z)),W.length>0&&hr(W,z,K),be.length>0&&hr(be,z,K),Ne.length>0&&hr(Ne,z,K),ue.buffers.depth.setTest(!0),ue.buffers.depth.setMask(!0),ue.buffers.color.setMask(!0),ue.setPolygonOffset(!1)}function _o(w,z,K,Z){if((K.isScene===!0?K.overrideMaterial:null)!==null)return;if(A.state.transmissionRenderTarget[Z.id]===void 0){let Ue=it.has("EXT_color_buffer_half_float")||it.has("EXT_color_buffer_float");A.state.transmissionRenderTarget[Z.id]=new Bn(1,1,{generateMipmaps:!0,type:Ue?Si:qn,minFilter:ai,samples:Math.max(4,Bt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Mt.workingColorSpace})}let be=A.state.transmissionRenderTarget[Z.id],Ne=Z.viewport||ie;be.setSize(Ne.z*I.transmissionResolutionScale,Ne.w*I.transmissionResolutionScale);let Se=I.getRenderTarget(),Pe=I.getActiveCubeFace(),He=I.getActiveMipmapLevel();I.setRenderTarget(be),I.getClearColor(j),pe=I.getClearAlpha(),pe<1&&I.setClearColor(16777215,.5),I.clear(),ht&&D.render(K);let nt=I.toneMapping;I.toneMapping=Ni;let yt=Z.viewport;if(Z.viewport!==void 0&&(Z.viewport=void 0),A.setupLightsView(Z),fe===!0&&ee.setGlobalState(I.clippingPlanes,Z),hr(w,K,Z),rt.updateMultisampleRenderTarget(be),rt.updateRenderTargetMipmap(be),it.has("WEBGL_multisampled_render_to_texture")===!1){let Ue=!1;for(let vt=0,Ot=z.length;vt<Ot;vt++){let zt=z[vt],{object:Ut,geometry:Dt,material:Oe,group:sn}=zt;if(Oe.side===Vt&&Ut.layers.test(Z.layers)){let wt=Oe.side;Oe.side=Rn,Oe.needsUpdate=!0,Is(Ut,K,Z,Dt,Oe,sn),Oe.side=wt,Oe.needsUpdate=!0,Ue=!0}}Ue===!0&&(rt.updateMultisampleRenderTarget(be),rt.updateRenderTargetMipmap(be))}I.setRenderTarget(Se,Pe,He),I.setClearColor(j,pe),yt!==void 0&&(Z.viewport=yt),I.toneMapping=nt}function hr(w,z,K){let Z=z.isScene===!0?z.overrideMaterial:null;for(let W=0,be=w.length;W<be;W++){let Ne=w[W],{object:Se,geometry:Pe,group:He}=Ne,nt=Ne.material;nt.allowOverride===!0&&Z!==null&&(nt=Z),Se.layers.test(K.layers)&&Is(Se,z,K,Pe,nt,He)}}function Is(w,z,K,Z,W,be){k!==null&&W.isNodeMaterial&&k.setObject(w,W),w.onBeforeRender(I,z,K,Z,W,be),w.modelViewMatrix.multiplyMatrices(K.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),W.onBeforeRender(I,z,K,Z,w,be),W.transparent===!0&&W.side===Vt&&W.forceSinglePass===!1?(W.side=Rn,W.needsUpdate=!0,I.renderBufferDirect(K,z,Z,W,w,be),W.side=Di,W.needsUpdate=!0,I.renderBufferDirect(K,z,Z,W,w,be),W.side=Vt):I.renderBufferDirect(K,z,Z,W,w,be),w.onAfterRender(I,z,K,Z,W,be)}function yo(w){let z=0;for(let K of w)K.texture!==null&&z++;return z}function Sn(w,z,K){z.isScene!==!0&&(z=_t);let Z=Qe.get(w),W=A.state.lights,be=A.state.shadowsArray,Ne=W.state.version,Se=re.getParameters(w,W.state,be,z,K,A.state.lightProbeGridArray),Pe=re.getProgramCacheKey(Se),He=Z.programs;Z.environment=w.isMeshStandardMaterial||w.isMeshLambertMaterial||w.isMeshPhongMaterial?z.environment:null,Z.fog=z.fog;let nt=w.isMeshStandardMaterial||w.isMeshLambertMaterial&&!w.envMap||w.isMeshPhongMaterial&&!w.envMap;Z.envMap=R.get(w.envMap||Z.environment,nt),Z.envMapRotation=Z.environment!==null&&w.envMap===null?z.environmentRotation:w.envMapRotation,He===void 0&&(w.addEventListener("dispose",Tt),He=new Map,Z.programs=He,Z.programVariants=new Map);let yt=He.get(Pe);if(yt!==void 0){if(Z.currentProgram===yt&&Z.lightsStateVersion===Ne)return Ha(w,Se),yt}else Se.uniforms=re.getUniforms(w),k!==null&&w.isNodeMaterial&&k.build(w,K,Se),w.onBeforeCompile(Se,I),yt=re.acquireProgram(Se,Pe),He.set(Pe,yt),Z.uniforms=Se.uniforms;let Ue=Z.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Ue.clippingPlanes=ee.uniform),Ha(w,Se),Z.needsLights=ei(w),Z.lightsStateVersion=Ne,Z.needsLights&&(Ue.ambientLightColor.value=W.state.ambient,Ue.lightProbe.value=W.state.probe,Ue.sunLights.value=W.state.sun,Ue.sunLightShadows.value=W.state.sunShadow,Ue.directionalLights.value=W.state.directional,Ue.directionalLightShadows.value=W.state.directionalShadow,Ue.spotLights.value=W.state.spot,Ue.spotLightShadows.value=W.state.spotShadow,Ue.rectAreaLights.value=W.state.rectArea,Ue.ltc_1.value=W.state.rectAreaLTC1,Ue.ltc_2.value=W.state.rectAreaLTC2,Ue.pointLights.value=W.state.point,Ue.pointLightShadows.value=W.state.pointShadow,Ue.hemisphereLights.value=W.state.hemi,Ue.sunShadowMatrix.value=W.state.sunShadowMatrix,Ue.sunShadowCascade.value=W.state.sunShadowCascade,Ue.directionalShadowMatrix.value=W.state.directionalShadowMatrix,Ue.spotLightMatrix.value=W.state.spotLightMatrix,Ue.spotLightMap.value=W.state.spotLightMap,Ue.pointShadowMatrix.value=W.state.pointShadowMatrix),Z.numLightProbeGrids=yo(A.state.lightProbeGridArray),Z.currentProgram=yt,Z.uniformsList=null,yt}function Ga(w,z,K,Z,W){let be=Qe.get(w),Ne=be.currentProgram.id+","+Z+","+W,Se=be.programVariants.get(Ne);return Se===void 0?(Se=Sn(w,z,K),be.programVariants.set(Ne,Se)):(be.currentProgram=Se,be.uniformsList=null,be.outputColorSpace=Z,be.toneMapping=W),Se}function ur(w){if(w.uniformsList===null){let z=w.currentProgram.getUniforms();w.uniformsList=eo.seqWithValue(z.seq,w.uniforms)}return w.uniformsList}function Ha(w,z){let K=Qe.get(w);K.outputColorSpace=z.outputColorSpace,K.batching=z.batching,K.batchingColor=z.batchingColor,K.instancing=z.instancing,K.instancingColor=z.instancingColor,K.instancingMorph=z.instancingMorph,K.skinning=z.skinning,K.morphTargets=z.morphTargets,K.morphNormals=z.morphNormals,K.morphColors=z.morphColors,K.morphTargetsCount=z.morphTargetsCount,K.numClippingPlanes=z.numClippingPlanes,K.numIntersection=z.numClipIntersection,K.vertexAlphas=z.vertexAlphas,K.vertexTangents=z.vertexTangents,K.toneMapping=z.toneMapping}function us(w,z,K,Z,W){z.isScene!==!0&&(z=_t),rt.resetTextureUnits();let be=z.fog,Ne=Z.isMeshStandardMaterial||Z.isMeshLambertMaterial||Z.isMeshPhongMaterial?z.environment:null,Se=ne===null?I.outputColorSpace:ne.isXRRenderTarget===!0?ne.texture.colorSpace:Mt.workingColorSpace,Pe=Z.isMeshStandardMaterial||Z.isMeshLambertMaterial&&!Z.envMap||Z.isMeshPhongMaterial&&!Z.envMap,He=R.get(Z.envMap||Ne,Pe),nt=Z.vertexColors===!0&&!!K.attributes.color&&K.attributes.color.itemSize===4,yt=!!K.attributes.tangent&&(!!Z.normalMap||Z.anisotropy>0),Ue=!!K.morphAttributes.position,vt=!!K.morphAttributes.normal,Ot=!!K.morphAttributes.color,zt=Ni;Z.toneMapped&&(ne===null||ne.isXRRenderTarget===!0)&&(zt=I.toneMapping);let Ut=K.morphAttributes.position||K.morphAttributes.normal||K.morphAttributes.color,Dt=Ut!==void 0?Ut.length:0,Oe=Qe.get(Z),sn=A.state.lights;if(fe===!0&&(Ee===!0||w!==te)){let Yt=w===te&&Z.id===q;ee.setState(Z,w,Yt)}let wt=!1,ti=!1;Z.version===Oe.__version?Oe.needsLights&&Oe.lightsStateVersion!==sn.state.version||W.isBatchedMesh&&Oe.batching===!1||!W.isBatchedMesh&&Oe.batching===!0||W.isBatchedMesh&&Oe.batchingColor===!0&&W._colorsTexture===null||W.isBatchedMesh&&Oe.batchingColor===!1&&W._colorsTexture!==null||W.isInstancedMesh&&Oe.instancing===!1||!W.isInstancedMesh&&Oe.instancing===!0||W.isSkinnedMesh&&Oe.skinning===!1||!W.isSkinnedMesh&&Oe.skinning===!0||W.isInstancedMesh&&Oe.instancingColor===!0&&W.instanceColor===null||W.isInstancedMesh&&Oe.instancingColor===!1&&W.instanceColor!==null||W.isInstancedMesh&&Oe.instancingMorph===!0&&W.morphTexture===null||W.isInstancedMesh&&Oe.instancingMorph===!1&&W.morphTexture!==null||Oe.envMap!==He||Z.fog===!0&&Oe.fog!==be||Oe.numClippingPlanes!==void 0&&(Oe.numClippingPlanes!==ee.numPlanes||Oe.numIntersection!==ee.numIntersection)||Oe.vertexAlphas!==nt||Oe.vertexTangents!==yt||Oe.morphTargets!==Ue||Oe.morphNormals!==vt||Oe.morphColors!==Ot||Oe.morphTargetsCount!==Dt||Oe.numLightProbeGrids!==yo(A.state.lightProbeGridArray)?wt=!0:(Oe.outputColorSpace!==Se||Oe.toneMapping!==zt)&&(ti=!0):(wt=!0,Oe.__version=Z.version);let jt=Oe.currentProgram;(wt===!0||ti===!0)&&(jt=ti===!0?Ga(Z,z,W,Se,zt):Sn(Z,z,W),k&&Z.isNodeMaterial&&k.onUpdateProgram(Z,jt,Oe));let Ls=!1,fi=!1,Fe=!1,dt=jt.getUniforms(),Jt=Oe.uniforms;if(ue.useProgram(jt.program)&&(Ls=!0,fi=!0,Fe=!0),Z.id!==q&&(q=Z.id,fi=!0),Ls||te!==w){ue.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),dt.setValue(B,"projectionMatrix",w.projectionMatrix),dt.setValue(B,"viewMatrix",w.matrixWorldInverse);let $t=dt.map.cameraPosition;$t!==void 0&&$t.setValue(B,ze.setFromMatrixPosition(w.matrixWorld)),Bt.logarithmicDepthBuffer&&dt.setValue(B,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(Z.isMeshPhongMaterial||Z.isMeshToonMaterial||Z.isMeshLambertMaterial||Z.isMeshBasicMaterial||Z.isMeshStandardMaterial||Z.isShaderMaterial)&&dt.setValue(B,"isOrthographic",w.isOrthographicCamera===!0),te!==w&&(te=w,fi=!0,Fe=!0)}if(Oe.needsLights&&(sn.state.sunShadowMap.length>0&&dt.setValue(B,"sunShadowMap",sn.state.sunShadowMap,rt),sn.state.directionalShadowMap.length>0&&dt.setValue(B,"directionalShadowMap",sn.state.directionalShadowMap,rt),sn.state.spotShadowMap.length>0&&dt.setValue(B,"spotShadowMap",sn.state.spotShadowMap,rt),sn.state.pointShadowMap.length>0&&dt.setValue(B,"pointShadowMap",sn.state.pointShadowMap,rt)),W.isSkinnedMesh){dt.setOptional(B,W,"bindMatrix"),dt.setOptional(B,W,"bindMatrixInverse");let Yt=W.skeleton;Yt&&(Yt.boneTexture===null&&Yt.computeBoneTexture(),dt.setValue(B,"boneTexture",Yt.boneTexture,rt))}W.isBatchedMesh&&(dt.setOptional(B,W,"batchingTexture"),dt.setValue(B,"batchingTexture",W._matricesTexture,rt),dt.setOptional(B,W,"batchingIdTexture"),dt.setValue(B,"batchingIdTexture",W._indirectTexture,rt),dt.setOptional(B,W,"batchingColorTexture"),W._colorsTexture!==null&&dt.setValue(B,"batchingColorTexture",W._colorsTexture,rt));let Hn=K.morphAttributes;if((Hn.position!==void 0||Hn.normal!==void 0||Hn.color!==void 0)&&se.update(W,K,jt),(fi||Oe.receiveShadow!==W.receiveShadow)&&(Oe.receiveShadow=W.receiveShadow,dt.setValue(B,"receiveShadow",W.receiveShadow)),(Z.isMeshStandardMaterial||Z.isMeshLambertMaterial||Z.isMeshPhongMaterial)&&Z.envMap===null&&z.environment!==null&&(Jt.envMapIntensity.value=z.environmentIntensity),Jt.dfgLUT!==void 0&&(Jt.dfgLUT.value=bb()),fi){if(dt.setValue(B,"toneMappingExposure",I.toneMappingExposure),Oe.needsLights&&vo(Jt,Fe),be&&Z.fog===!0&&xe.refreshFogUniforms(Jt,be),xe.refreshMaterialUniforms(Jt,Z,ye,Ge,A.state.transmissionRenderTarget[w.id]),Oe.needsLights&&Oe.numLightProbeGrids>0){let Yt=v,$t=0;for(let ni of A.state.lightProbeGridArray)ni.texture!==null&&(Yt.textures[$t]=ni.texture,Yt.min[$t]=ni.boundingBox.min,Yt.max[$t]=ni.boundingBox.max,Yt.resolution[$t]=ni.resolution,$t++);for(let ni in Yt)Yt[ni].length=$t;Jt.probesSH.value=Yt.textures,Jt.probesMin.value=Yt.min,Jt.probesMax.value=Yt.max,Jt.probesResolution.value=Yt.resolution}eo.upload(B,ur(Oe),Jt,rt)}if(Z.isShaderMaterial&&Z.uniformsNeedUpdate===!0&&(eo.upload(B,ur(Oe),Jt,rt),Z.uniformsNeedUpdate=!1),Z.isSpriteMaterial&&dt.setValue(B,"center",W.center),dt.setValue(B,"modelViewMatrix",W.modelViewMatrix),dt.setValue(B,"normalMatrix",W.normalMatrix),dt.setValue(B,"modelMatrix",W.matrixWorld),Z.uniformsGroups!==void 0){let Yt=Z.uniformsGroups;for(let $t=0,ni=Yt.length;$t<ni;$t++){let Mo=Yt[$t];qe.update(Mo,jt),qe.bind(Mo,jt)}}return jt}function vo(w,z){w.ambientLightColor.needsUpdate=z,w.lightProbe.needsUpdate=z,w.sunLights.needsUpdate=z,w.sunLightShadows.needsUpdate=z,w.directionalLights.needsUpdate=z,w.directionalLightShadows.needsUpdate=z,w.pointLights.needsUpdate=z,w.pointLightShadows.needsUpdate=z,w.spotLights.needsUpdate=z,w.spotLightShadows.needsUpdate=z,w.rectAreaLights.needsUpdate=z,w.hemisphereLights.needsUpdate=z}function ei(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return F},this.getActiveMipmapLevel=function(){return H},this.getRenderTarget=function(){return ne},this.setRenderTargetTextures=function(w,z,K){let Z=Qe.get(w);Z.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,Z.__autoAllocateDepthBuffer===!1&&(Z.__useRenderToTexture=!1),Qe.get(w.texture).__webglTexture=z,Qe.get(w.depthTexture).__webglTexture=Z.__autoAllocateDepthBuffer?void 0:K,Z.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,z){let K=Qe.get(w);K.__webglFramebuffer=z,K.__useDefaultFramebuffer=z===void 0},this.setRenderTarget=function(w,z=0,K=0){ne=w,F=z,H=K;let Z=null,W=!1,be=!1;if(w){let Se=Qe.get(w);if(Se.__useDefaultFramebuffer!==void 0){ue.bindFramebuffer(B.FRAMEBUFFER,Se.__webglFramebuffer),ie.copy(w.viewport),Re.copy(w.scissor),$e=w.scissorTest,ue.viewport(ie),ue.scissor(Re),ue.setScissorTest($e),q=-1;return}else if(Se.__webglFramebuffer===void 0)rt.setupRenderTarget(w);else if(Se.__hasExternalTextures)rt.rebindTextures(w,Qe.get(w.texture).__webglTexture,Qe.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let nt=w.depthTexture;if(Se.__boundDepthTexture!==nt){if(nt!==null&&Qe.has(nt)&&(w.width!==nt.image.width||w.height!==nt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");rt.setupDepthRenderbuffer(w)}}let Pe=w.texture;(Pe.isData3DTexture||Pe.isDataArrayTexture||Pe.isCompressedArrayTexture)&&(be=!0);let He=Qe.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(He[z])?Z=He[z][K]:Z=He[z],W=!0):w.samples>0&&rt.useMultisampledRTT(w)===!1?Z=Qe.get(w).__webglMultisampledFramebuffer:Array.isArray(He)?Z=He[K]:Z=He,ie.copy(w.viewport),Re.copy(w.scissor),$e=w.scissorTest}else ie.copy(Je).multiplyScalar(ye).floor(),Re.copy(pt).multiplyScalar(ye).floor(),$e=ct;if(K!==0&&(Z=V),ue.bindFramebuffer(B.FRAMEBUFFER,Z)&&ue.drawBuffers(w,Z),ue.viewport(ie),ue.scissor(Re),ue.setScissorTest($e),W){let Se=Qe.get(w.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+z,Se.__webglTexture,K)}else if(be){let Se=z;for(let Pe=0;Pe<w.textures.length;Pe++){let He=Qe.get(w.textures[Pe]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+Pe,He.__webglTexture,K,Se)}}else if(w!==null&&K!==0){let Se=Qe.get(w.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,Se.__webglTexture,K)}q=-1};function ki(w){let z=Qe.get(w);return(z.__readFormat!==w.format||z.__readType!==w.type)&&(z.__readFormat=w.format,z.__readType=w.type,z.__formatReadable=Bt.textureFormatReadable(w.format),z.__typeReadable=Bt.textureTypeReadable(w.type)),z}this.readRenderTargetPixels=function(w,z,K,Z,W,be,Ne,Se=0){if(!(w&&w.isWebGLRenderTarget)){ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Pe=Qe.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Ne!==void 0&&(Pe=Pe[Ne],Array.isArray(Pe)&&(Pe=Pe[0])),Pe){ue.bindFramebuffer(B.FRAMEBUFFER,Pe);try{let He=w.textures[Se],nt=He.format,yt=He.type;w.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+Se);let Ue=ki(He);if(Ue.__formatReadable===!1){ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ue.__typeReadable===!1){ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}z>=0&&z<=w.width-Z&&K>=0&&K<=w.height-W&&B.readPixels(z,K,Z,W,de.convert(nt),de.convert(yt),be)}finally{let He=ne!==null?Qe.get(ne).__webglFramebuffer:null;ue.bindFramebuffer(B.FRAMEBUFFER,He)}}},this.readRenderTargetPixelsAsync=async function(w,z,K,Z,W,be,Ne,Se=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Pe=Qe.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Ne!==void 0&&(Pe=Pe[Ne],Array.isArray(Pe)&&(Pe=Pe[0])),Pe)if(z>=0&&z<=w.width-Z&&K>=0&&K<=w.height-W){ue.bindFramebuffer(B.FRAMEBUFFER,Pe);let He=w.textures[Se],nt=He.format,yt=He.type;w.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+Se);let Ue=ki(He);if(Ue.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ue.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let vt=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,vt),B.bufferData(B.PIXEL_PACK_BUFFER,be.byteLength,B.STREAM_READ),B.readPixels(z,K,Z,W,de.convert(nt),de.convert(yt),0),B.bindBuffer(B.PIXEL_PACK_BUFFER,null);let Ot=ne!==null?Qe.get(ne).__webglFramebuffer:null;ue.bindFramebuffer(B.FRAMEBUFFER,Ot);let zt=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await Yp(B,zt,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,vt),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,be),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),B.deleteBuffer(vt),B.deleteSync(zt),be}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,z=null,K=0){let Z=Math.pow(2,-K),W=Math.floor(w.image.width*Z),be=Math.floor(w.image.height*Z),Ne=z!==null?z.x:0,Se=z!==null?z.y:0;rt.setTexture2D(w,0),B.copyTexSubImage2D(B.TEXTURE_2D,K,0,0,Ne,Se,W,be),ue.unbindTexture()},this.copyTextureToTexture=function(w,z,K=null,Z=null,W=0,be=0){let Ne,Se,Pe,He,nt,yt,Ue,vt,Ot,zt=w.isCompressedTexture?w.mipmaps[be]:w.image;if(K!==null)Ne=K.max.x-K.min.x,Se=K.max.y-K.min.y,Pe=K.isBox3?K.max.z-K.min.z:1,He=K.min.x,nt=K.min.y,yt=K.isBox3?K.min.z:0;else{let dt=Math.pow(2,-W);Ne=Math.floor(zt.width*dt),Se=Math.floor(zt.height*dt),w.isDataArrayTexture?Pe=zt.depth:w.isData3DTexture?Pe=Math.floor(zt.depth*dt):Pe=1,He=0,nt=0,yt=0}Z!==null?(Ue=Z.x,vt=Z.y,Ot=Z.z):(Ue=0,vt=0,Ot=0);let Ut=de.convert(z.format),Dt=de.convert(z.type),Oe;z.isData3DTexture?(rt.setTexture3D(z,0),Oe=B.TEXTURE_3D):z.isDataArrayTexture||z.isCompressedArrayTexture?(rt.setTexture2DArray(z,0),Oe=B.TEXTURE_2D_ARRAY):(rt.setTexture2D(z,0),Oe=B.TEXTURE_2D),ue.activeTexture(B.TEXTURE0),ue.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,z.flipY),ue.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,z.premultiplyAlpha),ue.pixelStorei(B.UNPACK_ALIGNMENT,z.unpackAlignment);let sn=ue.getParameter(B.UNPACK_ROW_LENGTH),wt=ue.getParameter(B.UNPACK_IMAGE_HEIGHT),ti=ue.getParameter(B.UNPACK_SKIP_PIXELS),jt=ue.getParameter(B.UNPACK_SKIP_ROWS),Ls=ue.getParameter(B.UNPACK_SKIP_IMAGES);ue.pixelStorei(B.UNPACK_ROW_LENGTH,zt.width),ue.pixelStorei(B.UNPACK_IMAGE_HEIGHT,zt.height),ue.pixelStorei(B.UNPACK_SKIP_PIXELS,He),ue.pixelStorei(B.UNPACK_SKIP_ROWS,nt),ue.pixelStorei(B.UNPACK_SKIP_IMAGES,yt);let fi=w.isDataArrayTexture||w.isData3DTexture,Fe=z.isDataArrayTexture||z.isData3DTexture;if(w.isDepthTexture){let dt=Qe.get(w),Jt=Qe.get(z),Hn=Qe.get(dt.__renderTarget),Yt=Qe.get(Jt.__renderTarget);ue.bindFramebuffer(B.READ_FRAMEBUFFER,Hn.__webglFramebuffer),ue.bindFramebuffer(B.DRAW_FRAMEBUFFER,Yt.__webglFramebuffer);for(let $t=0;$t<Pe;$t++)fi&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Qe.get(w).__webglTexture,W,yt+$t),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Qe.get(z).__webglTexture,be,Ot+$t)),B.blitFramebuffer(He,nt,He+Ne,nt+Se,Ue,vt,Ue+Ne,vt+Se,B.DEPTH_BUFFER_BIT,B.NEAREST);ue.bindFramebuffer(B.READ_FRAMEBUFFER,null),ue.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(W!==0||w.isRenderTargetTexture||Qe.has(w)){let dt=Qe.get(w),Jt=Qe.get(z);ue.bindFramebuffer(B.READ_FRAMEBUFFER,L),ue.bindFramebuffer(B.DRAW_FRAMEBUFFER,N);for(let Hn=0;Hn<Pe;Hn++)fi?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,dt.__webglTexture,W,yt+Hn):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,dt.__webglTexture,W),Fe?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Jt.__webglTexture,be,Ot+Hn):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,Jt.__webglTexture,be),W!==0?B.blitFramebuffer(He,nt,He+Ne,nt+Se,Ue,vt,Ue+Ne,vt+Se,B.COLOR_BUFFER_BIT,B.NEAREST):Fe?B.copyTexSubImage3D(Oe,be,Ue,vt,Ot+Hn,He,nt,Ne,Se):B.copyTexSubImage2D(Oe,be,Ue,vt,He,nt,Ne,Se);ue.bindFramebuffer(B.READ_FRAMEBUFFER,null),ue.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else Fe?w.isDataTexture||w.isData3DTexture?B.texSubImage3D(Oe,be,Ue,vt,Ot,Ne,Se,Pe,Ut,Dt,zt.data):z.isCompressedArrayTexture?B.compressedTexSubImage3D(Oe,be,Ue,vt,Ot,Ne,Se,Pe,Ut,zt.data):B.texSubImage3D(Oe,be,Ue,vt,Ot,Ne,Se,Pe,Ut,Dt,zt):w.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,be,Ue,vt,Ne,Se,Ut,Dt,zt.data):w.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,be,Ue,vt,zt.width,zt.height,Ut,zt.data):B.texSubImage2D(B.TEXTURE_2D,be,Ue,vt,Ne,Se,Ut,Dt,zt);ue.pixelStorei(B.UNPACK_ROW_LENGTH,sn),ue.pixelStorei(B.UNPACK_IMAGE_HEIGHT,wt),ue.pixelStorei(B.UNPACK_SKIP_PIXELS,ti),ue.pixelStorei(B.UNPACK_SKIP_ROWS,jt),ue.pixelStorei(B.UNPACK_SKIP_IMAGES,Ls),be===0&&z.generateMipmaps===!0&&z.mipmapsAutoUpdate===!0&&B.generateMipmap(Oe),ue.unbindTexture()},this.initRenderTarget=function(w){Qe.get(w).__webglFramebuffer===void 0&&rt.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?rt.setTextureCube(w,0):w.isData3DTexture?rt.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?rt.setTexture2DArray(w,0):rt.setTexture2D(w,0),ue.unbindTexture()},this.resetState=function(){F=0,H=0,ne=null,ue.reset(),_e.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ri}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Mt._getDrawingBufferColorSpace(e),t.unpackColorSpace=Mt._getUnpackColorSpace()}};var Om={type:"change"},dd={type:"start"},Fm={type:"end"},Zc=new Ri,Um=new un,Sb=Math.cos(70*Qr.DEG2RAD),bn=new P,Zn=2*Math.PI,Nt={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},ud=1e-6,Kc=class extends pa{constructor(e,t=null){super(e,t),this.state=Nt.NONE,this.target=new P,this.cursor=new P,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Ss.ROTATE,MIDDLE:Ss.DOLLY,RIGHT:Ss.PAN},this.touches={ONE:Mi.ROTATE,TWO:Mi.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new P,this._lastQuaternion=new Ln,this._lastTargetPosition=new P,this._quat=new Ln().setFromUnitVectors(e.up,new P(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new qr,this._sphericalDelta=new qr,this._scale=1,this._panOffset=new P,this._rotateStart=new oe,this._rotateEnd=new oe,this._rotateDelta=new oe,this._panStart=new oe,this._panEnd=new oe,this._panDelta=new oe,this._dollyStart=new oe,this._dollyEnd=new oe,this._dollyDelta=new oe,this._dollyDirection=new P,this._mouse=new oe,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=wb.bind(this),this._onPointerDown=Tb.bind(this),this._onPointerUp=Ab.bind(this),this._onContextMenu=Db.bind(this),this._onMouseWheel=Cb.bind(this),this._onKeyDown=Pb.bind(this),this._onTouchStart=Ib.bind(this),this._onTouchMove=Lb.bind(this),this._onMouseDown=Eb.bind(this),this._onMouseMove=Rb.bind(this),this._interceptControlDown=Nb.bind(this),this._interceptControlUp=Ob.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=Nt.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this.domElement.style.cursor="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Om),this.update(),this.state=Nt.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let t=this.object.position;bn.copy(t).sub(this.target),bn.applyQuaternion(this._quat),this._spherical.setFromVector3(bn),this.autoRotate&&this.state===Nt.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=Zn:n>Math.PI&&(n-=Zn),s<-Math.PI?s+=Zn:s>Math.PI&&(s-=Zn),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let o=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=o!=this._spherical.radius}if(bn.setFromSpherical(this._spherical),bn.applyQuaternion(this._quatInverse),t.copy(this.target).add(bn),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let o=null;if(this.object.isPerspectiveCamera){let a=bn.length();o=this._clampDistance(a*this._scale);let c=a-o;this.object.position.addScaledVector(this._dollyDirection,c),this.object.updateMatrixWorld(),r=!!c}else if(this.object.isOrthographicCamera){let a=new P(this._mouse.x,this._mouse.y,0);a.unproject(this.object);let c=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=c!==this.object.zoom;let l=new P(this._mouse.x,this._mouse.y,0);l.unproject(this.object),this.object.position.sub(l).add(a),this.object.updateMatrixWorld(),o=bn.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;o!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(o).add(this.object.position):(Zc.origin.copy(this.object.position),Zc.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Zc.direction))<Sb?this.object.lookAt(this.target):(Um.setFromNormalAndCoplanarPoint(this.object.up,this.target),Zc.intersectPlane(Um,this.target))))}else if(this.object.isOrthographicCamera){let o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),o!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>ud||8*(1-this._lastQuaternion.dot(this.object.quaternion))>ud||this._lastTargetPosition.distanceToSquared(this.target)>ud?(this.dispatchEvent(Om),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?Zn/60*this.autoRotateSpeed*e:Zn/60/60*this.autoRotateSpeed}_getZoomScale(e){let t=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){bn.setFromMatrixColumn(t,0),bn.multiplyScalar(-e),this._panOffset.add(bn)}_panUp(e,t){this.screenSpacePanning===!0?bn.setFromMatrixColumn(t,1):(bn.setFromMatrixColumn(t,0),bn.crossVectors(this.object.up,bn)),bn.multiplyScalar(e),this._panOffset.add(bn)}_pan(e,t){let n=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;bn.copy(s).sub(this.target);let r=bn.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*r/n.clientHeight,this.object.matrix),this._panUp(2*t*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),s=e-n.left,r=t-n.top,o=n.width,a=n.height;this._mouse.x=s/o*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientY),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(Zn*this._rotateDelta.x/t.clientHeight),this._rotateUp(Zn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(Zn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-Zn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(Zn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-Zn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0;break}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panStart.set(n,s)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let n=this._getSecondPointerPosition(e),s=.5*(e.pageX+n.x),r=.5*(e.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(Zn*this._rotateDelta.x/t.clientHeight),this._rotateUp(Zn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let o=(e.pageX+t.x)*.5,a=(e.pageY+t.y)*.5;this._updateZoomParameters(o,a)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new oe,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function Tb(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function wb(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function Ab(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Fm),this.state=Nt.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let e=this._pointers[0],t=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:t.x,pageY:t.y});break}}function Eb(i){let e;switch(i.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case Ss.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=Nt.DOLLY;break;case Ss.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=Nt.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=Nt.ROTATE}break;case Ss.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=Nt.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=Nt.PAN}break;default:this.state=Nt.NONE}this.state!==Nt.NONE&&this.dispatchEvent(dd)}function Rb(i){switch(this.state){case Nt.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case Nt.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case Nt.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function Cb(i){this.enabled===!1||this.enableZoom===!1||this.state!==Nt.NONE||(i.preventDefault(),this.dispatchEvent(dd),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(Fm))}function Pb(i){this.enabled!==!1&&this._handleKeyDown(i)}function Ib(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case Mi.ROTATE:if(this.enableRotate===!1){this.state=Nt.NONE;break}this._handleTouchStartRotate(i),this.state=Nt.TOUCH_ROTATE;break;case Mi.PAN:if(this.enablePan===!1){this.state=Nt.NONE;break}this._handleTouchStartPan(i),this.state=Nt.TOUCH_PAN;break;default:this.state=Nt.NONE}break;case 2:switch(this.touches.TWO){case Mi.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=Nt.TOUCH_DOLLY_PAN;break;case Mi.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=Nt.TOUCH_DOLLY_ROTATE;break;default:this.state=Nt.NONE}break;default:this.state=Nt.NONE}this.state!==Nt.NONE&&this.dispatchEvent(dd)}function Lb(i){switch(this._trackPointer(i),this.state){case Nt.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case Nt.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case Nt.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case Nt.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=Nt.NONE}}function Db(i){this.enabled!==!1&&i.preventDefault()}function Nb(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function Ob(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function fd(i,e){if(e===Ou)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===$r||e===ba){let t=i.getIndex();if(t===null){let r=[],o=i.getAttribute("position");if(o!==void 0){for(let a=0;a<o.count;a++)r.push(a);i.setIndex(r),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}let n=t.count-2,s=[];if(e===$r)for(let r=1;r<=n;r++)s.push(t.getX(0)),s.push(t.getX(r)),s.push(t.getX(r+1));else for(let r=0;r<n;r++)r%2===0?(s.push(t.getX(r)),s.push(t.getX(r+1)),s.push(t.getX(r+2))):(s.push(t.getX(r+2)),s.push(t.getX(r+1)),s.push(t.getX(r)));return s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),i.setIndex(s),i.clearGroups(),i}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}function Bm(i){let e=new Map,t=new Map,n=i.clone();return zm(i,n,function(s,r){e.set(r,s),t.set(s,r)}),n.traverse(function(s){if(!s.isSkinnedMesh)return;let r=s,o=e.get(s),a=o.skeleton.bones;r.skeleton=o.skeleton.clone(),r.bindMatrix.copy(o.bindMatrix),r.skeleton.bones=a.map(function(c){return t.get(c)}),r.bind(r.skeleton,r.bindMatrix)}),n}function zm(i,e,t){t(i,e);for(let n=0;n<i.children.length;n++)zm(i.children[n],e.children[n],t)}var jc=class extends Li{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new vd(t)}),this.register(function(t){return new Md(t)}),this.register(function(t){return new bd(t)}),this.register(function(t){return new Id(t)}),this.register(function(t){return new Ld(t)}),this.register(function(t){return new Dd(t)}),this.register(function(t){return new Td(t)}),this.register(function(t){return new wd(t)}),this.register(function(t){return new Ad(t)}),this.register(function(t){return new Ed(t)}),this.register(function(t){return new yd(t)}),this.register(function(t){return new Rd(t)}),this.register(function(t){return new Sd(t)}),this.register(function(t){return new Pd(t)}),this.register(function(t){return new Cd(t)}),this.register(function(t){return new xd(t)}),this.register(function(t){return new Jc(t,bt.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new Jc(t,bt.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new Nd(t)})}load(e,t,n,s){let r=this,o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){let l=os.extractUrlBase(e);o=os.resolveURL(l,this.path)}else o=os.extractUrlBase(e);this.manager.itemStart(e);let a=function(l){s?s(l):console.error(l),r.manager.itemError(e),r.manager.itemEnd(e)},c=new Vr(this.manager);c.setPriority(this.priority),c.setCache(this.cache),c.setPath(this.path),c.setResponseType("arraybuffer"),c.setRequestHeader(this.requestHeader),c.setWithCredentials(this.withCredentials),c.load(e,function(l){try{r.parse(l,o,function(h){t(h),r.manager.itemEnd(e)},a)}catch(h){a(h)}},n,a)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r,o={},a={},c=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(c.decode(new Uint8Array(e,0,4))===Wm){try{o[bt.KHR_BINARY_GLTF]=new Od(e)}catch(u){s&&s(u);return}r=JSON.parse(o[bt.KHR_BINARY_GLTF].content)}else r=JSON.parse(c.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let l=new Hd(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});l.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](l);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[u.name]=u,o[u.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let u=r.extensionsUsed[h],d=r.extensionsRequired||[];switch(u){case bt.KHR_MATERIALS_UNLIT:o[u]=new _d;break;case bt.KHR_DRACO_MESH_COMPRESSION:o[u]=new Ud(r,this.dracoLoader);break;case bt.KHR_TEXTURE_TRANSFORM:o[u]=new Fd;break;case bt.KHR_MESH_QUANTIZATION:o[u]=new Bd;break;default:d.indexOf(u)>=0&&a[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}l.setExtensions(o),l.setPlugins(a),l.parse(n,s)}parseAsync(e,t){let n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}};function Ub(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}function nn(i,e,t){let n=i.json.materials[e];return n.extensions&&n.extensions[t]?n.extensions[t]:null}var bt={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},xd=class{constructor(e){this.parser=e,this.name=bt.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,s=t.cache.get(n);if(s)return s;let r=t.json,c=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],l,h=new Xe(16777215);c.color!==void 0&&h.setRGB(c.color[0],c.color[1],c.color[2],Fn);let u=c.range!==void 0?c.range:0;switch(c.type){case"directional":l=new rs(h),l.target.position.set(0,0,-1),l.add(l.target);break;case"point":l=new ss(h),l.distance=u;break;case"spot":l=new ha(h),l.distance=u,c.spot=c.spot||{},c.spot.innerConeAngle=c.spot.innerConeAngle!==void 0?c.spot.innerConeAngle:0,c.spot.outerConeAngle=c.spot.outerConeAngle!==void 0?c.spot.outerConeAngle:Math.PI/4,l.angle=c.spot.outerConeAngle,l.penumbra=1-c.spot.innerConeAngle/c.spot.outerConeAngle,l.target.position.set(0,0,-1),l.add(l.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+c.type)}return l.position.set(0,0,0),Fi(l,c),c.intensity!==void 0&&(l.intensity=c.intensity),l.name=t.createUniqueName(c.name||"light_"+e),s=Promise.resolve(l),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],a=(r.extensions&&r.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(c){return n._getNodeRef(t.cache,a,c)})}},_d=class{constructor(){this.name=bt.KHR_MATERIALS_UNLIT}getMaterialType(){return Dn}extendParams(e,t,n){let s=[];e.color=new Xe(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let o=r.baseColorFactor;e.color.setRGB(o[0],o[1],o[2],Fn),e.opacity=o[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,Wt))}return Promise.all(s)}},yd=class{constructor(e){this.parser=e,this.name=bt.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=nn(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},vd=class{constructor(e){this.parser=e,this.name=bt.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return nn(this.parser,e,this.name)!==null?kn:null}extendMaterialParams(e,t){let n=nn(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatMap",n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(s.push(this.parser.assignTexture(t,"clearcoatNormalMap",n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let r=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new oe(r,r)}return Promise.all(s)}},Md=class{constructor(e){this.parser=e,this.name=bt.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return nn(this.parser,e,this.name)!==null?kn:null}extendMaterialParams(e,t){let n=nn(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return t.diffuseRoughness=n.diffuseRoughnessFactor!==void 0?n.diffuseRoughnessFactor:0,n.diffuseRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"diffuseRoughnessMap",n.diffuseRoughnessTexture)),Promise.all(s)}},bd=class{constructor(e){this.parser=e,this.name=bt.KHR_MATERIALS_DISPERSION}getMaterialType(e){return nn(this.parser,e,this.name)!==null?kn:null}extendMaterialParams(e,t){let n=nn(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion!==void 0?n.dispersion:0),Promise.resolve()}},Sd=class{constructor(e){this.parser=e,this.name=bt.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return nn(this.parser,e,this.name)!==null?kn:null}extendMaterialParams(e,t){let n=nn(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceMap",n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceThicknessMap",n.iridescenceThicknessTexture)),Promise.all(s)}},Td=class{constructor(e){this.parser=e,this.name=bt.KHR_MATERIALS_SHEEN}getMaterialType(e){return nn(this.parser,e,this.name)!==null?kn:null}extendMaterialParams(e,t){let n=nn(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];if(t.sheenColor=new Xe(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let r=n.sheenColorFactor;t.sheenColor.setRGB(r[0],r[1],r[2],Fn)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenColorMap",n.sheenColorTexture,Wt)),n.sheenRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenRoughnessMap",n.sheenRoughnessTexture)),Promise.all(s)}},wd=class{constructor(e){this.parser=e,this.name=bt.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return nn(this.parser,e,this.name)!==null?kn:null}extendMaterialParams(e,t){let n=nn(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&s.push(this.parser.assignTexture(t,"transmissionMap",n.transmissionTexture)),Promise.all(s)}},Ad=class{constructor(e){this.parser=e,this.name=bt.KHR_MATERIALS_VOLUME}getMaterialType(e){return nn(this.parser,e,this.name)!==null?kn:null}extendMaterialParams(e,t){let n=nn(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];t.thickness=n.thicknessFactor!==void 0?n.thicknessFactor:0,n.thicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"thicknessMap",n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let r=n.attenuationColor||[1,1,1];return t.attenuationColor=new Xe().setRGB(r[0],r[1],r[2],Fn),Promise.all(s)}},Ed=class{constructor(e){this.parser=e,this.name=bt.KHR_MATERIALS_IOR}getMaterialType(e){return nn(this.parser,e,this.name)!==null?kn:null}extendMaterialParams(e,t){let n=nn(this.parser,e,this.name);return n===null||(t.ior=n.ior!==void 0?n.ior:1.5,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},Rd=class{constructor(e){this.parser=e,this.name=bt.KHR_MATERIALS_SPECULAR}getMaterialType(e){return nn(this.parser,e,this.name)!==null?kn:null}extendMaterialParams(e,t){let n=nn(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];t.specularIntensity=n.specularFactor!==void 0?n.specularFactor:1,n.specularTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularIntensityMap",n.specularTexture));let r=n.specularColorFactor||[1,1,1];return t.specularColor=new Xe().setRGB(r[0],r[1],r[2],Fn),n.specularColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularColorMap",n.specularColorTexture,Wt)),Promise.all(s)}},Cd=class{constructor(e){this.parser=e,this.name=bt.EXT_MATERIALS_BUMP}getMaterialType(e){return nn(this.parser,e,this.name)!==null?kn:null}extendMaterialParams(e,t){let n=nn(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return t.bumpScale=n.bumpFactor!==void 0?n.bumpFactor:1,n.bumpTexture!==void 0&&s.push(this.parser.assignTexture(t,"bumpMap",n.bumpTexture)),Promise.all(s)}},Pd=class{constructor(e){this.parser=e,this.name=bt.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return nn(this.parser,e,this.name)!==null?kn:null}extendMaterialParams(e,t){let n=nn(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&s.push(this.parser.assignTexture(t,"anisotropyMap",n.anisotropyTexture)),Promise.all(s)}},Id=class{constructor(e){this.parser=e,this.name=bt.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],o=t.options.ktx2Loader;if(!o){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,o)}},Ld=class{constructor(e){this.parser=e,this.name=bt.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],c=n.textureLoader;if(a.uri){let l=n.options.manager.getHandler(a.uri);l!==null&&(c=l)}return n.loadTextureImage(e,o.source,c)}},Dd=class{constructor(e){this.parser=e,this.name=bt.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],c=n.textureLoader;if(a.uri){let l=n.options.manager.getHandler(a.uri);l!==null&&(c=l)}return n.loadTextureImage(e,o.source,c)}},Jc=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(a){let c=s.byteOffset||0,l=s.byteLength||0,h=s.count,u=s.byteStride,d=new Uint8Array(a,c,l);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(h,u,d,s.mode,s.filter).then(function(f){return f.buffer}):o.ready.then(function(){let f=new ArrayBuffer(h*u);return o.decodeGltfBuffer(new Uint8Array(f),h,u,d,s.mode,s.filter),f})})}else return null}},Nd=class{constructor(e){this.name=bt.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let s=t.meshes[n.mesh];for(let l of s.primitives)if(l.mode!==ci.TRIANGLES&&l.mode!==ci.TRIANGLE_STRIP&&l.mode!==ci.TRIANGLE_FAN&&l.mode!==void 0)return null;let o=n.extensions[this.name].attributes,a=[],c={};for(let l in o)a.push(this.parser.getDependency("accessor",o[l]).then(h=>(c[l]=h,c[l])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(l=>{let h=l.pop(),u=h.isGroup?h.children:[h],d=l[0].count,f=[];for(let m of u){let x=new lt,p=new P,g=new Ln,y=new P(1,1,1),M=new Hs(m.geometry,m.material,d);for(let E=0;E<d;E++)c.TRANSLATION&&p.fromBufferAttribute(c.TRANSLATION,E),c.ROTATION&&g.fromBufferAttribute(c.ROTATION,E),c.SCALE&&y.fromBufferAttribute(c.SCALE,E),M.setMatrixAt(E,x.compose(p,g,y));let v=null;for(let E in c)if(E==="_COLOR_0"){let A=c[E];M.instanceColor=new $i(A.array,A.itemSize,A.normalized)}else if(E!=="TRANSLATION"&&E!=="ROTATION"&&E!=="SCALE"){if(v===null){let _=M.geometry;v=new Pt,v.name=_.name;for(let b in _.attributes)v.setAttribute(b,_.attributes[b]);for(let b in _.morphAttributes)v.morphAttributes[b]=_.morphAttributes[b];_.index!==null&&v.setIndex(_.index),v.morphTargetsRelative=_.morphTargetsRelative;for(let b of _.groups)v.addGroup(b.start,b.count,b.materialIndex);_.boundingBox!==null&&(v.boundingBox=_.boundingBox.clone()),_.boundingSphere!==null&&(v.boundingSphere=_.boundingSphere.clone()),v.drawRange.start=_.drawRange.start,v.drawRange.count=_.drawRange.count,v.userData=Object.assign({},_.userData),M.geometry=v}let A=c[E];v.setAttribute(E,new $i(A.array,A.itemSize,A.normalized))}Ht.prototype.copy.call(M,m),this.parser.assignFinalMaterial(M),f.push(M)}return h.isGroup?(h.clear(),h.add(...f),h):f[0]}))}},Wm="glTF",Ra=12,km={JSON:1313821514,BIN:5130562},Od=class{constructor(e){this.name=bt.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Ra),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Wm)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-Ra,r=new DataView(e,Ra),o=0;for(;o<s;){let a=r.getUint32(o,!0);o+=4;let c=r.getUint32(o,!0);if(o+=4,c===km.JSON){let l=new Uint8Array(e,Ra+o,a);this.content=n.decode(l)}else if(c===km.BIN){let l=Ra+o;this.body=e.slice(l,l+a)}o+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},Ud=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=bt.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,o=e.extensions[this.name].attributes,a={},c={},l={};for(let h in o){let u=kd[h]||h.toLowerCase();a[u]=o[h]}for(let h in e.attributes){let u=kd[h]||h.toLowerCase();if(o[h]!==void 0){let d=n.accessors[e.attributes[h]],f=io[d.componentType];l[u]=f.name,c[u]=d.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(u,d){s.decodeDracoFile(h,function(f){for(let m in f.attributes){let x=f.attributes[m],p=c[m];p!==void 0&&(x.normalized=p)}u(f)},a,l,Fn,d)})})}},Fd=class{constructor(){this.name=bt.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let n=Math.cos(e.rotation),s=Math.sin(e.rotation);e.matrix.set(e.repeat.x*n,e.repeat.y*s,e.offset.x,-e.repeat.x*s,e.repeat.y*n,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},Bd=class{constructor(){this.name=bt.KHR_MESH_QUANTIZATION}},$c=class extends Ii{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let o=0;o!==s;o++)t[o]=n[r+o];return t}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=a*2,l=a*3,h=s-t,u=(n-t)/h,d=u*u,f=d*u,m=e*l,x=m-l,p=-2*f+3*d,g=f-d,y=1-p,M=g-d+u;for(let v=0;v!==a;v++){let E=o[x+v+a],A=o[x+v+c]*h,_=o[m+v+a],b=o[m+v]*h;r[v]=y*E+M*A+p*_+g*b}return r}},Fb=new Ln,zd=class extends $c{interpolate_(e,t,n,s){let r=super.interpolate_(e,t,n,s);return Fb.fromArray(r).normalize().toArray(r),r}},ci={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},io={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Gm={9728:an,9729:xn,9984:sc,9985:jr,9986:tr,9987:ai},Hm={33071:si,33648:Cr,10497:oi},pd={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},kd={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},ws={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},Bb={CUBICSPLINE:void 0,LINEAR:ks,STEP:zs},md={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function zb(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new Et({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:Di})),i.DefaultMaterial}function sr(i,e,t){for(let n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function Fi(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function kb(i,e,t){let n=!1,s=!1,r=!1;for(let l=0,h=e.length;l<h;l++){let u=e[l];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(s=!0),u.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);let o=[],a=[],c=[];for(let l=0,h=e.length;l<h;l++){let u=e[l];if(n){let d=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):i.attributes.position;o.push(d)}if(s){let d=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):i.attributes.normal;a.push(d)}if(r){let d=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):i.attributes.color;c.push(d)}}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(c)]).then(function(l){let h=l[0],u=l[1],d=l[2];return n&&(i.morphAttributes.position=h),s&&(i.morphAttributes.normal=u),r&&(i.morphAttributes.color=d),i.morphTargetsRelative=!0,i})}function Gb(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function Hb(i){let e,t=i.extensions&&i.extensions[bt.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+gd(t.attributes):e=i.indices+":"+gd(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+gd(i.targets[n]);return e}function gd(i){let e="",t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function Gd(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function Vb(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var Wb=new lt,Hd=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new Ub,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,s=-1,r=!1,o=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let a=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(a)===!0;let c=a.match(/Version\/(\d+)/);s=n&&c?parseInt(c[1],10):-1,r=a.indexOf("Firefox")>-1,o=r?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&s<17||r&&o<98?(this.textureLoader=new la(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new ua(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Vr(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(o){let a={scene:o[0][s.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:s.asset,parser:n,userData:{}};return sr(r,a,s),Fi(a,s),Promise.all(n._invokeAll(function(c){return c.afterRoot&&c.afterRoot(a)})).then(function(){for(let c of a.scenes)c.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){let o=t[s].joints;for(let a=0,c=o.length;a<c;a++)e[o[a]].isBone=!0}for(let s=0,r=e.length;s<r;s++){let o=e[s];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(n[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let s=n.clone(),r=(o,a)=>{let c=this.associations.get(o);c!=null&&this.associations.set(a,c);for(let[l,h]of o.children.entries())r(h,a.children[l])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let s=e(t[n]);if(s)return s}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let s=0;s<t.length;s++){let r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,o){return n.getDependency(e,o)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[bt.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,o){n.load(os.resolveURL(t.uri,s.path),r,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){let t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){let o=pd[s.type],a=io[s.componentType],c=s.normalized===!0,l=new a(s.count*o);return Promise.resolve(new Qt(l,o,c))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(o){let a=o[0],c=pd[s.type],l=io[s.componentType],h=l.BYTES_PER_ELEMENT,u=h*c,d=s.byteOffset||0,f=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,m=s.normalized===!0,x,p;if(f&&f!==u){let g=Math.floor(d/f),y="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+g+":"+s.count,M=t.cache.get(y);M||(x=new l(a,g*f,s.count*f/h),M=new Ur(x,f/h),t.cache.add(y,M)),p=new Fr(M,c,d%f/h,m)}else a===null?x=new l(s.count*c):x=new l(a,d,s.count*c),p=new Qt(x,c,m);if(s.sparse!==void 0){let g=pd.SCALAR,y=io[s.sparse.indices.componentType],M=s.sparse.indices.byteOffset||0,v=s.sparse.values.byteOffset||0,E=new y(o[1],M,s.sparse.count*g),A=new l(o[2],v,s.sparse.count*c);a!==null&&(p=new Qt(p.array.slice(),p.itemSize,p.normalized)),p.normalized=!1;for(let _=0,b=E.length;_<b;_++){let U=E[_];if(p.setX(U,A[_*c]),c>=2&&p.setY(U,A[_*c+1]),c>=3&&p.setZ(U,A[_*c+2]),c>=4&&p.setW(U,A[_*c+3]),c>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}p.normalized=m}return p})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,o=t.images[r],a=this.textureLoader;if(o.uri){let c=n.manager.getHandler(o.uri);c!==null&&(a=c)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){let s=this,r=this.json,o=r.textures[e],a=r.images[t],c=(a.uri||a.bufferView)+":"+o.sampler;if(this.textureCache[c])return this.textureCache[c];let l=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=o.name||a.name||"",h.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(h.name=a.uri);let d=(r.samplers||{})[o.sampler]||{};return h.magFilter=Gm[d.magFilter]||xn,h.minFilter=Gm[d.minFilter]||ai,h.wrapS=Hm[d.wrapS]||oi,h.wrapT=Hm[d.wrapT]||oi,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==an&&h.minFilter!==xn,s.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[c]=l,l}loadImageSource(e,t){let n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(d=>d.clone());let o=s.images[e],a=self.URL||self.webkitURL,c=o.uri||"",l=!1,h;if(t.isKTX2Loader===!0&&o.bufferView!==void 0)h=n.getDependency("bufferView",o.bufferView).then(function(d){return new Promise(function(f,m){t.parse(d,f,m)})});else{if(o.bufferView!==void 0)c=n.getDependency("bufferView",o.bufferView).then(function(d){l=!0;let f=new Blob([d],{type:o.mimeType});return c=a.createObjectURL(f),c});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");h=Promise.resolve(c).then(function(d){return new Promise(function(f,m){let x=f;t.isImageBitmapLoader===!0&&(x=function(p){let g=new _n(p);g.needsUpdate=!0,f(g)}),t.load(os.resolveURL(d,r.path),x,void 0,m)})})}let u=h.then(function(d){return l===!0&&a.revokeObjectURL(c),Fi(d,o),d.userData.mimeType=o.mimeType||Vb(o.uri),d}).catch(function(d){throw console.error("THREE.GLTFLoader: Couldn't load texture",c),d});return this.sourceCache[e]=u,u}assignTexture(e,t,n,s){let r=this;return this.getDependency("texture",n.index).then(function(o){if(!o)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(o=o.clone(),o.channel=n.texCoord),r.extensions[bt.KHR_TEXTURE_TRANSFORM]){let a=n.extensions!==void 0?n.extensions[bt.KHR_TEXTURE_TRANSFORM]:void 0;if(a){let c=r.associations.get(o);o=r.extensions[bt.KHR_TEXTURE_TRANSFORM].extendTexture(o,a),r.associations.set(o,c)}}return s!==void 0&&(o.colorSpace=s),e[t]=o,o})}assignFinalMaterial(e){let t=e.geometry,n=e.material,s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,o=t.attributes.normal===void 0;if(e.isPoints){let a="PointsMaterial:"+n.uuid,c=this.cache.get(a);c||(c=new zr,zn.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,c.sizeAttenuation=!1,this.cache.add(a,c)),n=c}else if(e.isLine){let a="LineBasicMaterial:"+n.uuid,c=this.cache.get(a);c||(c=new Wn,zn.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,this.cache.add(a,c)),n=c}if(s||r||o){let a="ClonedMaterial:"+n.uuid+":";s&&(a+="derivative-tangents:"),r&&(a+="vertex-colors:"),o&&(a+="flat-shading:");let c=this.cache.get(a);c||(c=n.clone(),r&&(c.vertexColors=!0),o&&(c.flatShading=!0),s&&(c.normalScale&&(c.normalScale.y*=-1),c.clearcoatNormalScale&&(c.clearcoatNormalScale.y*=-1)),this.cache.add(a,c),this.associations.set(c,this.associations.get(n))),n=c}e.material=n}getMaterialType(){return Et}loadMaterial(e){let t=this,n=this.json,s=this.extensions,r=n.materials[e],o,a={},c=r.extensions||{},l=[];if(c[bt.KHR_MATERIALS_UNLIT]){let u=s[bt.KHR_MATERIALS_UNLIT];o=u.getMaterialType(),l.push(u.extendParams(a,r,t))}else{let u=r.pbrMetallicRoughness||{};if(a.color=new Xe(1,1,1),a.opacity=1,Array.isArray(u.baseColorFactor)){let d=u.baseColorFactor;a.color.setRGB(d[0],d[1],d[2],Fn),a.opacity=d[3]}u.baseColorTexture!==void 0&&l.push(t.assignTexture(a,"map",u.baseColorTexture,Wt)),a.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,a.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(l.push(t.assignTexture(a,"metalnessMap",u.metallicRoughnessTexture)),l.push(t.assignTexture(a,"roughnessMap",u.metallicRoughnessTexture))),o=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(e)}),l.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(e,a)})))}r.doubleSided===!0&&(a.side=Vt);let h=r.alphaMode||md.OPAQUE;if(h===md.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,h===md.MASK&&(a.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&o!==Dn&&(l.push(t.assignTexture(a,"normalMap",r.normalTexture)),a.normalScale=new oe(1,1),r.normalTexture.scale!==void 0)){let u=r.normalTexture.scale;a.normalScale.set(u,u)}if(r.occlusionTexture!==void 0&&o!==Dn&&(l.push(t.assignTexture(a,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&o!==Dn){let u=r.emissiveFactor;a.emissive=new Xe().setRGB(u[0],u[1],u[2],Fn)}return r.emissiveTexture!==void 0&&o!==Dn&&l.push(t.assignTexture(a,"emissiveMap",r.emissiveTexture,Wt)),Promise.all(l).then(function(){let u=new o(a);return r.name&&(u.name=r.name),Fi(u,r),t.associations.set(u,{materials:e}),r.extensions&&sr(s,u,r),u})}createUniqueName(e){let t=Gt.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,s=this.primitiveCache;function r(a){return n[bt.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,t).then(function(c){return Vm(c,a,t)})}let o=[];for(let a=0,c=e.length;a<c;a++){let l=e[a],h=Hb(l),u=s[h];if(u)o.push(u.promise);else{let d;l.extensions&&l.extensions[bt.KHR_DRACO_MESH_COMPRESSION]?d=r(l):d=Vm(new Pt,l,t),l.mode===ci.TRIANGLE_STRIP?d=d.then(f=>fd(f,ba)):l.mode===ci.TRIANGLE_FAN&&(d=d.then(f=>fd(f,$r))),s[h]={primitive:l,promise:d},o.push(d)}}return Promise.all(o)}loadMesh(e){let t=this,n=this.json,s=this.extensions,r=n.meshes[e],o=r.primitives,a=[];for(let c=0,l=o.length;c<l;c++){let h=o[c].material===void 0?zb(this.cache):this.getDependency("material",o[c].material);a.push(h)}return a.push(t.loadGeometries(o)),Promise.all(a).then(async function(c){let l=c.slice(0,c.length-1),h=c[c.length-1],u=[];for(let f=0,m=h.length;f<m;f++){let x=h[f],p=o[f],g,y=l[f];if(p.mode===ci.TRIANGLES||p.mode===ci.TRIANGLE_STRIP||p.mode===ci.TRIANGLE_FAN||p.mode===void 0){let M=r.isSkinnedMesh===!0,v=x.hasAttribute("skinIndex")&&x.hasAttribute("skinWeight");M&&v===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),g=M&&v?new Go(x,y):new at(x,y),g.isSkinnedMesh===!0&&g.normalizeSkinWeights()}else if(p.mode===ci.LINES)g=new _i(x,y);else if(p.mode===ci.LINE_STRIP)g=new Ci(x,y);else if(p.mode===ci.LINE_LOOP)g=new Vo(x,y);else if(p.mode===ci.POINTS)g=new Wo(x,y);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+p.mode);Object.keys(g.geometry.morphAttributes).length>0&&Gb(g,r),g.name=t.createUniqueName(r.name||"mesh_"+e),Fi(g,r),p.extensions&&sr(s,g,p),t.assignFinalMaterial(g),u.push(g)}for(let f=0,m=u.length;f<m;f++)t.associations.set(u[f],{meshes:e,primitives:f});if(u.length===1)return r.extensions&&sr(s,u[0],r),u[0];let d=new At;r.extensions&&sr(s,d,r),t.associations.set(d,{meshes:e});for(let f=0,m=u.length;f<m;f++)d.add(u[f]);return d})}loadCamera(e){let t,n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new gn(Qr.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new vi(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),Fi(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){let r=s.pop(),o=s,a=[],c=[];for(let l=0,h=o.length;l<h;l++){let u=o[l];if(u){a.push(u);let d=new lt;r!==null&&d.fromArray(r.array,l*16),c.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[l])}return new Ho(a,c)})}loadAnimation(e){let t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,o=[],a=[],c=[],l=[],h=[];for(let u=0,d=s.channels.length;u<d;u++){let f=s.channels[u],m=s.samplers[f.sampler],x=f.target,p=x.node,g=s.parameters!==void 0?s.parameters[m.input]:m.input,y=s.parameters!==void 0?s.parameters[m.output]:m.output;x.node!==void 0&&(o.push(this.getDependency("node",p)),a.push(this.getDependency("accessor",g)),c.push(this.getDependency("accessor",y)),l.push(m),h.push(x))}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(c),Promise.all(l),Promise.all(h)]).then(function(u){let d=u[0],f=u[1],m=u[2],x=u[3],p=u[4],g=[];for(let M=0,v=d.length;M<v;M++){let E=d[M],A=f[M],_=m[M],b=x[M],U=p[M];if(E===void 0)continue;E.updateMatrix&&E.updateMatrix();let I=n._createAnimationTracks(E,A,_,b,U);if(I)for(let C=0;C<I.length;C++)g.push(I[C])}let y=new aa(r,void 0,g);return Fi(y,s),y})}createNodeMesh(e){let t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){let o=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&o.traverse(function(a){if(a.isMesh)for(let c=0,l=s.weights.length;c<l;c++)a.morphTargetInfluences[c]=s.weights[c]}),o})}loadNode(e){let t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),o=[],a=s.children||[];for(let l=0,h=a.length;l<h;l++)o.push(n.getDependency("node",a[l]));let c=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(o),c]).then(function(l){let h=l[0],u=l[1],d=l[2];d!==null&&h.traverse(function(f){f.isSkinnedMesh&&f.bind(d,Wb)});for(let f=0,m=u.length;f<m;f++)h.add(u[f]);if(h.userData.pivot!==void 0&&u.length>0){let f=h.userData.pivot,m=u[0];h.pivot=new P().fromArray(f),h.position.x-=f[0],h.position.y-=f[1],h.position.z-=f[2],m.position.set(0,0,0),delete h.userData.pivot}return h})}_loadNodeShallow(e){let t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],o=r.name?s.createUniqueName(r.name):"",a=[],c=s._invokeOne(function(l){return l.createNodeMesh&&l.createNodeMesh(e)});return c&&a.push(c),r.camera!==void 0&&a.push(s.getDependency("camera",r.camera).then(function(l){return s._getNodeRef(s.cameraCache,r.camera,l)})),s._invokeAll(function(l){return l.createNodeAttachment&&l.createNodeAttachment(e)}).forEach(function(l){a.push(l)}),this.nodeCache[e]=Promise.all(a).then(function(l){let h;if(r.isBone===!0?h=new Br:l.length>1?h=new At:l.length===1?h=l[0]:h=new Ht,h!==l[0])for(let u=0,d=l.length;u<d;u++)h.add(l[u]);if(r.name&&(h.userData.name=r.name,h.name=o),Fi(h,r),r.extensions&&sr(n,h,r),r.matrix!==void 0){let u=new lt;u.fromArray(r.matrix),h.applyMatrix4(u)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);if(!s.associations.has(h))s.associations.set(h,{});else if(r.mesh!==void 0&&s.meshCache.refs[r.mesh]>1){let u=s.associations.get(h);s.associations.set(h,{...u})}return s.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],s=this,r=new At;n.name&&(r.name=s.createUniqueName(n.name)),Fi(r,n),n.extensions&&sr(t,r,n);let o=n.nodes||[],a=[];for(let c=0,l=o.length;c<l;c++)a.push(s.getDependency("node",o[c]));return Promise.all(a).then(function(c){for(let h=0,u=c.length;h<u;h++){let d=c[h];d.parent!==null?r.add(Bm(d)):r.add(d)}let l=h=>{let u=new Map;for(let[d,f]of s.associations)(d instanceof zn||d instanceof _n)&&u.set(d,f);return h.traverse(d=>{let f=s.associations.get(d);f!=null&&u.set(d,f)}),u};return s.associations=l(r),r})}_createAnimationTracks(e,t,n,s,r){let o=[],a=e.name?e.name:e.uuid,c=[];function l(f){f.morphTargetInfluences&&c.push(f.name?f.name:f.uuid)}ws[r.path]===ws.weights?(l(e),e.isGroup&&e.children.forEach(l)):c.push(a);let h;switch(ws[r.path]){case ws.weights:h=ts;break;case ws.rotation:h=ns;break;case ws.translation:case ws.scale:h=bs;break;default:n.itemSize===1?h=ts:h=bs;break}let u=s.interpolation!==void 0?Bb[s.interpolation]:ks,d=this._getArrayFromAccessor(n);for(let f=0,m=c.length;f<m;f++){let x=new h(c[f]+"."+ws[r.path],t.array,d,u);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(x),o.push(x)}return o}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=Gd(t.constructor),s=new Float32Array(t.length);for(let r=0,o=t.length;r<o;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let s=this instanceof ns?zd:$c;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function Xb(i,e,t){let n=e.attributes,s=new Xt;if(n.POSITION!==void 0){let a=t.json.accessors[n.POSITION],c=a.min,l=a.max;if(c!==void 0&&l!==void 0){if(s.set(new P(c[0],c[1],c[2]),new P(l[0],l[1],l[2])),a.normalized){let h=Gd(io[a.componentType]);s.min.multiplyScalar(h),s.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let a=new P,c=new P;for(let l=0,h=r.length;l<h;l++){let u=r[l];if(u.POSITION!==void 0){let d=t.json.accessors[u.POSITION],f=d.min,m=d.max;if(f!==void 0&&m!==void 0){if(c.setX(Math.max(Math.abs(f[0]),Math.abs(m[0]))),c.setY(Math.max(Math.abs(f[1]),Math.abs(m[1]))),c.setZ(Math.max(Math.abs(f[2]),Math.abs(m[2]))),d.normalized){let x=Gd(io[d.componentType]);c.multiplyScalar(x)}a.max(c)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(a)}i.boundingBox=s;let o=new Vn;s.getCenter(o.center),o.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=o}function Vm(i,e,t){let n=e.attributes,s=[];function r(o,a){return t.getDependency("accessor",o).then(function(c){i.setAttribute(a,c)})}for(let o in n){let a=kd[o]||o.toLowerCase();a in i.attributes||s.push(r(n[o],a))}if(e.indices!==void 0&&!i.index){let o=t.getDependency("accessor",e.indices).then(function(a){i.setIndex(a)});s.push(o)}return Mt.workingColorSpace!==Fn&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Mt.workingColorSpace}" not supported.`),Fi(i,e),Xb(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?kb(i,e.targets,t):i})}var Qc=class extends Ji{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let e=new yn;e.deleteAttribute("uv");let t=new Et({side:Rn}),n=new Et,s=new ss(16777215,900,28,2);s.position.set(.418,16.199,.3),this.add(s);let r=new at(e,t);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);let o=new Hs(e,n,6),a=new Ht;a.position.set(-10.906,2.009,1.846),a.rotation.set(0,-.195,0),a.scale.set(2.328,7.905,4.651),a.updateMatrix(),o.setMatrixAt(0,a.matrix),a.position.set(-5.607,-.754,-.758),a.rotation.set(0,.994,0),a.scale.set(1.97,1.534,3.955),a.updateMatrix(),o.setMatrixAt(1,a.matrix),a.position.set(6.167,.857,7.803),a.rotation.set(0,.561,0),a.scale.set(3.927,6.285,3.687),a.updateMatrix(),o.setMatrixAt(2,a.matrix),a.position.set(-2.017,.018,6.124),a.rotation.set(0,.333,0),a.scale.set(2.002,4.566,2.064),a.updateMatrix(),o.setMatrixAt(3,a.matrix),a.position.set(2.291,-.756,-2.621),a.rotation.set(0,-.286,0),a.scale.set(1.546,1.552,1.496),a.updateMatrix(),o.setMatrixAt(4,a.matrix),a.position.set(-2.193,-.369,-5.547),a.rotation.set(0,.516,0),a.scale.set(3.875,3.487,2.986),a.updateMatrix(),o.setMatrixAt(5,a.matrix),this.add(o);let c=new at(e,so(50));c.position.set(-16.116,14.37,8.208),c.scale.set(.1,2.428,2.739),this.add(c);let l=new at(e,so(50));l.position.set(-16.109,18.021,-8.207),l.scale.set(.1,2.425,2.751),this.add(l);let h=new at(e,so(17));h.position.set(14.904,12.198,-1.832),h.scale.set(.15,4.265,6.331),this.add(h);let u=new at(e,so(43));u.position.set(-.462,8.89,14.52),u.scale.set(4.38,5.441,.088),this.add(u);let d=new at(e,so(20));d.position.set(3.235,11.486,-12.541),d.scale.set(2.5,2,.1),this.add(d);let f=new at(e,so(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function so(i){return new sa({color:0,emissive:16777215,emissiveIntensity:i})}function Vd(i,e,t,n){let s=new Ji;s.environment=e,s.background=new Xe("#f0efe6"),s.add(new Ks(16775921,12760483,1.9));let r=new rs(16774364,2.4);r.position.set(-3,6,4),s.add(r);let o=new vi(-1,1,1,-1,.001,200),a=new Bn(t,n,{samples:2});a.texture.colorSpace=Wt;let c=new Uint8Array(t*n*4),l=document.createElement("canvas");l.width=t,l.height=n;let h=l.getContext("2d"),u=h.createImageData(t,n);function d(f,m=-.54,x=.38){s.add(f);let p=new Xt().setFromObject(f),g=p.getCenter(new P),y=Math.max(.001,p.getSize(new P).length()/2),M=new P(Math.sin(m)*Math.cos(x),Math.sin(x),Math.cos(m)*Math.cos(x));o.position.copy(g).addScaledVector(M,y*3+.03),o.lookAt(g),o.top=y*1.04,o.bottom=-o.top,o.right=o.top*t/n,o.left=-o.right,o.updateProjectionMatrix();let v=i.getRenderTarget(),E=i.clippingPlanes,A=i.shadowMap.needsUpdate;try{i.clippingPlanes=[],i.setRenderTarget(a),i.render(s,o),i.readRenderTargetPixels(a,0,0,t,n,c);let _=t*4;for(let b=0;b<n;b++)u.data.set(c.subarray(b*_,(b+1)*_),(n-b-1)*_);h.putImageData(u,0,0)}finally{i.shadowMap.needsUpdate=A,i.setRenderTarget(v),i.clippingPlanes=E,f.removeFromParent()}}return{canvas:l,draw:d,dispose:()=>a.dispose()}}function Xm(i,e){let t=Vd(i,e,112,76);return n=>{if(!n)return"";let s=n.clone(!0);return s.position.set(0,0,0),s.rotation.set(0,0,0),s.visible=!0,t.draw(s),t.canvas.toDataURL()}}function qm(i,e=!1){let t=new At,n=new Xe(i),s=[n.clone().multiplyScalar(.63),n.clone().multiplyScalar(1.14)],r=new Et({color:"#ffffff",vertexColors:!0,side:Vt,roughness:.57}),o=new Et({color:n.clone().multiplyScalar(.65),roughness:.76}),a=new Et({color:e?"#e8e5da":"#b77c60",roughness:.53}),c=new at(new qs([new oe(0,0),new oe(.19,0),new oe(.22,.02),new oe(.265,.3),new oe(.27,.32),new oe(.247,.33),new oe(.239,.3),new oe(.2,.08),new oe(0,.08)],40),a);c.name="plant-pot",t.add(c);let l=new at(new $n(.239,.239,.019,32),new Et({color:"#554434",roughness:1}));l.name="plant-soil",l.position.y=.295,t.add(l);for(let h=0;h<21;h++){let u=h*2.399963,d=h%5,f=u+.2*Math.sin(h),m=.13+d*.051,x=new P(.018*Math.cos(u),.31,.018*Math.sin(u)),p=new P(Math.cos(f)*m,.45+(4-d)*.071,Math.sin(f)*m),g=new Vs(x,new P(p.x*.18,p.y+.065,p.z*.2),p),y=new at(new ia(g,9,.006,5,!1),o);y.name="plant-stem",t.add(y);let M=.24+.075*(d%3),v=.12+.036*(h%4),E=[],A=[],_=[],b=new P(Math.cos(f),0,Math.sin(f)),U=new P(-b.z,0,b.x),I=p.clone(),C=14,k=8;for(let L=0;L<=C;L++){let N=L/C,F=Math.pow(Math.sin(Math.PI*N),.75)*(.95+.26*Math.cos(Math.PI*N));for(let H=0;H<=k;H++){let ne=2*H/k-1,q=I.clone().addScaledVector(b,M*N).addScaledVector(U,v*F*ne/2);q.y+=.14*Math.sin(N*Math.PI*.8)-.22*N*N+.055*(1-ne*ne)*F,E.push(...q.toArray());let te=s[h%2].clone().multiplyScalar(.83+.2*Math.sin(Math.PI*N)+.08*Math.sin(h*3+ne*7+N*14));if(H===k/2&&te.multiplyScalar(1.24),A.push(te.r,te.g,te.b),L<C&&H<k){let ie=L*(k+1)+H;_.push(ie,ie+1,ie+k+1,ie+1,ie+k+2,ie+k+1)}}}let V=new Pt;V.setAttribute("position",new ft(E,3)),V.setAttribute("color",new ft(A,3)),V.setIndex(_),V.computeVertexNormals(),t.add(new at(V,r.clone()))}return r.dispose(),t}function eh(i,e){let t=i.length/2,n=i.slice(0,t),s=i.slice(t).reverse();function r(o){let a=o.findIndex(u=>u[1]>=e);if(a<=0)return o[a<0?o.length-1:0][0];let c=o[a-1],l=o[a],h=(e-c[1])/Math.max(1e-4,l[1]-c[1]);return c[0]+h*(l[0]-c[0])}return[r(n),r(s)]}function Ym(i,e){let s=[],r=[];for(let a=0;a<=40;a++){let c=a/40,[l,h]=eh(i,1-c),[u,d]=eh(e,1-c);for(let f=0;f<=40;f++){let m=f/40*Math.PI*2;if(s.push((l+h-1)/2+Math.max(.001,h-l)/2*Math.cos(m),c,(u+d-1)/2+Math.max(.001,d-u)/2*Math.sin(m)),a<40&&f<40){let x=a*41+f;r.push(x,x+40+1,x+1,x+1,x+40+1,x+40+2)}}}for(let a of[0,40]){let c=a*41,l=s.length/3,[h,u]=eh(i,1-a/40),[d,f]=eh(e,1-a/40);s.push((h+u-1)/2,a/40,(d+f-1)/2);for(let m=0;m<40;m++)a===0?r.push(l,c+m,c+m+1):r.push(l,c+m+1,c+m)}let o=new Pt;return o.setAttribute("position",new ft(s,3)),o.setIndex(r),o.computeVertexNormals(),o}function Zm(i){let e=new At,t=i.color||"#bb9a77",n=m=>new Et({color:m,roughness:.68});function s(m,x,p,g,y){let M=new at(m,n(x));return M.position.set(p,g,y),e.add(M),M}let r=(m,x,p,g,y,M,v=t)=>s(new yn(m,x,p),v,g,y,M),o=(m,x,p,g,y,M,v=t)=>s(new $n(m,x,p,28),v,g,y,M),a=(m,x,p,g,y,M,v)=>{let E=s(new Ys(.5,20,14),v,g,y,M);return E.scale.set(m,x,p),E},c=(m,x=.75)=>{for(let p of[-.41,.41])for(let g of[-.4,.4])r(.065,x,.065,p,m,g,"#786754")};if(i.fixtureStyle==="trash-bin"){r(.96,.06,.96,0,.03,0,t);for(let m of[-.46,.46])r(.08,.94,1,m,.51,0,t);for(let m of[-.46,.46])r(.84,.94,.08,0,.51,m,t);for(let m of[-.42,.42])r(.08,.045,.96,m,.9775,0,"#acb1ac");for(let m of[-.43,.43])r(.86,.045,.08,0,.9775,m,"#acb1ac");r(.78,.012,.78,0,.065,0,"#616862")}else if(i.photoShape==="multi"&&i.profile?.length>=4&&i.sideProfile?.length>=4)s(Ym(i.profile,i.sideProfile),t,0,0,0);else if(i.photoShape==="roundTable"){let m=i.topThickness||.075;o(.5,.5,m,0,1-m/2,0),o(.08,.08,1-m-.05,0,(1-m+.05)/2,0,"#685748"),o(.26,.26,.05,0,.025,0)}else if(i.photoShape==="openShelf"){for(let m of[-.475,.475])r(.05,1,1,m,.5,0);for(let m of[.06,.515,1])r(1,.06,1,0,m-.03,0)}else if(i.photoShape==="stool"){for(let m of[-.38,.38])for(let x of[-.38,.38])r(.1,.88,.1,m,.44,x);r(1,.12,1,0,.94,0)}else if(i.photoShape==="round"&&i.profile?.length>=4){let m=i.profile.length/2,x=i.profile.slice(0,m).map(([g,y],M)=>new oe(Math.max(.001,(i.profile[i.profile.length-1-M][0]-g)/2),1-y)).reverse(),p=[new oe(0,x[0].y),...x,new oe(0,x.at(-1).y)];s(new qs(p,48),t,0,0,0)}else if(i.photoShape==="box")r(1,1,1,0,.5,0);else if(i.profile?.length){let m=new Ms;i.profile.forEach(([x,p],g)=>g?m.lineTo(x-.5,1-p):m.moveTo(x-.5,1-p)),m.closePath(),s(new Xs(m,{depth:.92,bevelEnabled:!0,bevelSize:.027,bevelThickness:.035,bevelSegments:2}),t,0,0,-.46)}else switch(i.type){case"table":if(i.topThickness){let m=1-i.topThickness;for(let x of[-.42,.42])for(let p of[-.41,.41])r(.07,m,.07,x,m/2,p);r(1,i.topThickness,1,0,1-i.topThickness/2,0)}else c(.44,.88),r(1,.09,1,0,.95,0);break;case"seat":c(.22,.44),r(.95,.12,.95,0,.48,0),r(.93,.49,.11,0,.75,-.39);break;case"bench":r(.96,.79,.95,0,.4,0),r(1,.18,1,0,.9,0,"#bfae98");break;case"sofa":r(.97,.26,.96,0,.22,0),r(.98,.61,.18,0,.68,-.4);for(let m of[-.45,.45])r(.1,.48,.84,m,.51,.04);for(let m of[-.21,.21])r(.4,.15,.7,m,.43,.08);break;case"bed":r(.99,.39,1,0,.22,0,"#756d61"),r(1,.26,.98,0,.52,0),r(.99,.9,.055,0,.54,-.47,"#827a70");break;case"cabinet":r(1,.97,.03,0,.49,-.45);for(let m of[-.48,.48])r(.04,.97,.9,m,.49,0);for(let m of[.035,.49,.96])r(.94,.04,.88,0,m,0);for(let m of[-.25,.25]){let x=new At;x.name=m<0?"hinge-neg-left":"hinge-pos-right",x.position.set(m*1.96,0,.46),e.add(x);let p=r(.485,.91,.04,m,.5,.48),g=r(.025,.14,.03,m*.25,.56,.51,"#615e57");x.attach(p),x.attach(g)}break;case"plant":e.add(qm(i.color||"#527847",!!i.asset));break;case"rug":r(1,.8,1,0,.4,0);for(let m of[-.46,.46])r(.018,.06,.96,m,.83,0,"#e2ccae");break;case"art":r(1,1,.75,0,.5,0,"#765d49"),r(.92,.92,.24,0,.5,.435,"#e8dac1"),a(.62,.42,.05,-.06,.43,.575,t),a(.25,.25,.06,.14,.7,.58,"#828f75");break;case"wallShelf":r(1,.26,1,0,.86,0);for(let m of[-.37,.37])r(.045,.78,.36,m,.4,-.28,"#5a5d54");break;case"mirror":r(1,1,.24,0,.5,-.2,"#ac9070"),r(.91,.94,.1,0,.5,-.01,"#abb9bc"),r(.7,.045,1,0,.025,0);break;case"deskLamp":case"floorLamp":o(.3,.36,.05,0,.025,0,"#787772"),o(.032,.032,.71,0,.38,0,"#867d70"),o(.25,.49,.3,0,.85,0);break;case"ceilingLamp":if(i.fixtureStyle==="batten"){r(1,.54,.98,0,.73,0,"#e1e1dc"),r(.97,.48,.88,0,.24,0,"#fffdf1");break}o(.49,.47,.82,0,.55,0),o(.445,.42,.17,0,.09,0,"#fff0cf");break;case"wallLamp":r(.58,.8,.18,0,.46,-.4,"#827562"),a(.85,.73,.65,0,.6,.08,t);break;default:a(.93,.99,.91,0,.5,0,t)}e.updateMatrixWorld(!0);let l=new Xt().setFromObject(e),h=l.getSize(new P),u=l.getCenter(new P);if(i.type==="plant"&&i.foot){let[m,x,p,g]=i.foot,y=e.children[0],M=u.x+m*h.x,v=u.z+x*h.z,E=p*h.x/.38,A=g*h.z/.38;for(let _ of y.children)if(["plant-pot","plant-soil"].includes(_.name))_.scale.set(E,1,A),_.position.x=M,_.position.z=v;else if(_.name==="plant-stem"){let b=_.geometry.attributes.position;for(let U=0;U<b.count;U++){let I=Math.max(0,1-(b.getY(U)-.31)/.18);b.setX(U,b.getX(U)+M*I),b.setZ(U,b.getZ(U)+v*I)}_.geometry.computeVertexNormals()}}let d=new At;d.add(e),e.position.set(-u.x,-l.min.y,-u.z);let f=new At;return f.add(d),d.scale.set(1/(h.x||1),1/(h.y||1),1/(h.z||1)),f}var rr;function Km(i,e){let t=i.geometry.getAttribute("position");if(!i.geometry.getAttribute("uv")){let n=new Float32Array(t.count*2);for(let s=0;s<t.count;s++)n[s*2]=t.getX(s)/.124,n[s*2+1]=t.getZ(s)/.124;i.geometry.setAttribute("uv",new Qt(n,2))}if(i.geometry.computeBoundingBox(),i.geometry.boundingBox.min.y>.006){i.material.color.set(e||"#c3baab");return}if(!rr){let n=document.createElement("canvas");n.width=n.height=128;let s=n.getContext("2d");s.fillStyle="#e4dfd4",s.fillRect(0,0,128,128);for(let r=0;r<128;r+=4)for(let o=0;o<128;o+=4){let a=((o>>3)+(r>>3))%2===0,c=(o+r>>2)%2===0;s.fillStyle=a?c?"#aea79b":"#c4bbac":c?"#d1c9bb":"#eae5d9",s.fillRect(o,r,c?3:4,c?4:3)}s.fillStyle="#998f80";for(let r of[0,3,64])s.fillRect(r,0,1.5,128),s.fillRect(0,r,128,1.5);rr=new vs(n),rr.colorSpace=Wt,rr.wrapS=rr.wrapT=oi,rr.anisotropy=4}i.material.map=rr,i.material.color.set(e||"#ffffff"),i.material.roughness=.97}var oo=new Map;function Kn(i,e){let t=Math.sin(i*127.1+e*311.7)*43758.5453;return t-Math.floor(t)}function th(i,e,t){let n=Math.floor(i/t),s=Math.floor(e/t),r=i/t-n,o=e/t-s;return r=r*r*(3-2*r),o=o*o*(3-2*o),(Kn(n,s)*(1-r)+Kn(n+1,s)*r)*(1-o)+(Kn(n,s+1)*(1-r)+Kn(n+1,s+1)*r)*o}function qb(i){if(oo.has(i))return oo.get(i);let e=document.createElement("canvas");e.width=e.height=192;let t=e.getContext("2d"),n=t.createImageData(192,192);for(let r=0;r<192;r++)for(let o=0;o<192;o++){let a=Kn(o,r),c=Kn(o+4,r+9),l;i==="cloth"?l=219+12*Math.cos(o*Math.PI/2)*Math.cos(r*Math.PI/2)+18*a:i==="wood"?l=224+9*Math.sin(o*.37+2*th(o,r*.18,12)+.4*Math.sin(r*.02))+10*th(o,r*.12,5)+9*a:i==="stone"?l=194+26*a+25*th(o,r,11)+15*th(o,r,3)+6*c:l=221+9*Math.sin(r*2.1)+13*Kn(1,r)+8*a;let h=(r*192+o)*4;n.data.set([l,l,l,255],h)}t.putImageData(n,0,0);let s=new vs(e);return s.colorSpace=Wt,s.wrapS=s.wrapT=oi,s.anisotropy=4,oo.set(i,s),s}function Yb(i,e,t,n){if(i.getAttribute("uv"))return;let s=i.getAttribute("position"),r=i.getAttribute("normal"),o=new Float32Array(s.count*2);for(let a=0;a<s.count;a++){let c=s.getX(a),l=s.getY(a),h=s.getZ(a),u=Math.abs(r.getX(a)),d=Math.abs(r.getY(a)),f=Math.abs(r.getZ(a)),m=u>f&&u>d?h:c,x=d>u&&d>f?h:l;o[a*2]=m/t,o[a*2+1]=x/n}i.setAttribute("uv",new Qt(o,2))}function ro(i,e,t,n,s){Yb(i.geometry,e,t,n);let r=qb(e),o=i.material;o.map=r,o.transparent||(o.bumpMap=r,o.bumpScale=s),o.needsUpdate=!0}function Zb(){if(oo.has("prints"))return oo.get("prints");let i=document.createElement("canvas");i.width=i.height=1024;let e=i.getContext("2d"),t=[["#d8caa9","#293d3e","#8e473c"],["#e5d4bd","#344f66","#c18359"],["#e4c9b2","#673b2f","#cf9b47"],["#d2d2b8","#203a30","#83834c"],["#d0d5d3","#36576e","#b77e69"],["#d8c7aa","#4d4c4c","#927251"],["#cfb9a9","#54332d","#bb8271"],["#d0dad5","#214c41","#d4b45b"]],n=["AFTERNOON","CITY LIGHTS","STILL LIFE","THE GARDEN","BLUE HOUR","ARCHIVE","PAPER MOON","WILD COAST","DISTANT ROADS","WINDOWS","SUMMER","A QUIET PLACE","STUDIO","NIGHT WALK","COLOUR STUDIES","THE OTHER SIDE"];for(let r=0;r<16;r++){let o=r%4*256,a=Math.floor(r/4)*256,[c,l,h]=t[r%8];e.save(),e.translate(o,a),e.fillStyle=c,e.fillRect(0,0,256,256),e.fillStyle=l,e.fillRect(10,10,236,212);let u=e.createLinearGradient(30,18,170,220);if(u.addColorStop(0,c),u.addColorStop(.58,h),u.addColorStop(1,l),e.fillStyle=u,e.fillRect(16,16,224,200),r%4===0){e.fillStyle=c,e.beginPath(),e.arc(175,64,22,0,Math.PI*2),e.fill();for(let d=0;d<3;d++){e.fillStyle=[h,l,"#283b35"][d],e.beginPath(),e.moveTo(16,216),e.lineTo(16,135-d*12);for(let f=0;f<9;f++)e.lineTo(16+f*28,130+d*18-38*Kn(f,r+d));e.lineTo(240,216),e.closePath(),e.fill()}}else if(r%4===1)for(let d=0;d<5;d++){let f=20+d*43,m=65+Kn(d,r)*90;e.fillStyle=d%2?h:l,e.fillRect(f,216-m,33,m);for(let x=0;x<4;x++)e.fillStyle=c,e.fillRect(f+6,216-m+9+x*17,7,8),e.fillRect(f+19,216-m+9+x*17,7,8)}else if(r%4===2)e.fillStyle=l,e.beginPath(),e.ellipse(127,128,43,60,.35,0,Math.PI*2),e.fill(),e.fillStyle=c,e.beginPath(),e.ellipse(141,88,22,30,.35,0,Math.PI*2),e.fill(),e.strokeStyle=h,e.lineWidth=9,e.beginPath(),e.moveTo(38,196),e.bezierCurveTo(96,110,175,216,223,74),e.stroke();else for(let d=0;d<32;d++){let f=18+Kn(d,r)*214,m=44+Kn(r,d)*164;e.fillStyle=d%3===0?h:l,e.beginPath(),e.ellipse(f,m,5+Kn(d,5)*12,17+Kn(d,8)*16,Kn(d,7)*2,0,Math.PI*2),e.fill()}e.fillStyle=c,e.fillRect(10,217,236,30),e.fillStyle=l,e.font="bold 15px Georgia",e.textAlign="center",e.fillText(n[r],128,236,226),e.restore()}let s=new vs(i);return s.colorSpace=Wt,s.anisotropy=4,oo.set("prints",s),s}function Kb(i){let e=i.geometry.getAttribute("position");if(!i.geometry.getAttribute("uv")){let t=new Float32Array(e.count*2);for(let n=0;n<e.count;n+=4){let s=n/4%16,r=(s%4+.025)/4,o=1-(Math.floor(s/4)+.975)/4;for(let[a,c,l]of[[0,0,0],[1,1,0],[2,1,1],[3,0,1]])t[(n+a)*2]=r+c*.95/4,t[(n+a)*2+1]=o+l*.95/4}i.geometry.setAttribute("uv",new Qt(t,2))}i.material.map=Zb(),i.material.color.set("#ffffff"),i.material.roughness=.88,i.material.needsUpdate=!0}function jm(i,e,t){let n=i.material.color,s=i.material;if(e==="bed-posters"||e==="bed-board"&&i.geometry.getAttribute("position").count===120&&n.r>n.g&&n.r<.65){t||Kb(i);return}/curtain/.test(e)||["bed-bed","living-sofa","closet-seat","bed-lamp"].includes(e)?(ro(i,"cloth",.07,.07,45e-5),s.roughness=.92):["bed-cab","living-console","fixed-7","fixed-8","fixed-13","fixed-14","fixed-15","fixed-16","fixed-17"].includes(e)&&n.r>n.g*1.2&&n.g>n.b*1.1?(ro(i,"wood",.26,.75,55e-5),s.roughness=.58):["fixed-0","fixed-1"].includes(e)&&n.r>n.g*1.5&&n.r<.5?(ro(i,"stone",.24,.24,35e-5),s.roughness=.32):s.metalness>.45?(ro(i,"metal",.17,.055,8e-5),s.roughness=Math.max(.19,Math.min(.43,s.roughness))):e==="kitchen-bin"&&s.transparent&&(s.roughness=.19,s.envMapIntensity=.8)}function nh(i,e,t,n,s,r,o,a){let c=new Et({color:a,roughness:.94}),l=new Ys(.5,32,20),h=l.attributes.position;for(let d=0;d<h.count;d++){let f=m=>Math.sign(m)*Math.pow(Math.abs(m*2),.52)*.5;h.setXYZ(d,f(h.getX(d))*e,f(h.getY(d))*t,f(h.getZ(d))*n)}l.computeVertexNormals();let u=new at(l,c);return u.position.set(s,r,o),i.add(u),ro(u,"cloth",.06,.06,45e-5),u}function Jm(i,e,t){if(e==="bed-bed"){nh(i,.43,.105,.29,-.23,.475,-.74,t||"#f4efe6"),nh(i,.43,.1,.29,.23,.473,-.74,t||"#ece4d8");let n=new Et({color:t||"#e6e3dc",roughness:.97,side:Vt}),s=new yi(1.065,1.48,36,44);s.rotateX(-Math.PI/2);let r=s.attributes.position;for(let a=0;a<r.count;a++){let c=r.getX(a),l=r.getZ(a),h=.012*Math.sin(c*30+l*3)+.013*Math.sin(l*15+c*4)*Math.exp(-((l+.48)**2)*11);r.setY(a,.435+h+.025*Math.exp(-((l+.66)**2)*38))}s.computeVertexNormals();let o=new at(s,n);o.position.z=.2,i.add(o),ro(o,"cloth",.07,.07,35e-5)}else if(e==="living-sofa"){let n=nh(i,.24,.18,.1,-.36,.43,.105,t||"#d9d4ca");n.rotation.z=-.13;let s=nh(i,.23,.17,.1,.35,.43,.11,t||"#eee4d5");s.rotation.z=.15}}var jb={"living-pc":.64,"closet-desk":.887,"bed-desk":.87,"fixed-1":.922,"fixed-2":.96},Jb=["table","cabinet","bench","wallShelf","counter","seat"];function cs(i){if(i.asset==="living-console")return[{id:"top",label:"\u684C\u9762",x:0,z:0,w:1,d:1,h:.8},{id:"shelf",label:"\u4E0A\u5C42\u6401\u677F",x:.07,z:.161,w:.74,d:.561,h:1}];if(i.faces?.length)return i.faces;if(!i.profile){let t={seat:[.54,.94,.78,.06],sofa:[.465,.8,.69,.08],bed:[.65,.98,.92,.025]}[i.type];if(t)return[{id:"top",label:"\u53F0\u9762",x:0,z:t[3],w:t[1],d:t[2],h:t[0]}]}return Jb.includes(i.type)?[{id:"top",label:"\u53F0\u9762",x:0,z:0,w:1,d:1,h:jb[i.asset]||1}]:[]}var Ca=i=>cs(i).length>0;function on(i,e){let t=cs(i),n=t.find(h=>h.id===e)||t[0];if(!n)return null;let[s,r,o]=i.size,a=i.angle*Math.PI/180,c=Math.cos(a),l=Math.sin(a);return{id:n.id,label:n.label,x:i.x+c*n.x*s+l*n.z*r,z:i.z-l*n.x*s+c*n.z*r,y:i.y+o*n.h,w:s*n.w,d:r*n.d,angle:i.angle}}function ao(i,e,t,n){let s=e.angle*Math.PI/180,r=Math.cos(s),o=Math.sin(s),a=(i.angle-e.angle)*Math.PI/180,c=Math.abs(Math.cos(a)),l=Math.abs(Math.sin(a)),[h,u,d,f]=i.foot||[0,0,i.type==="plant"?.45:1,i.type==="plant"?.45:1],m=Math.cos(a)*h*i.size[0]+Math.sin(a)*u*i.size[1],x=-Math.sin(a)*h*i.size[0]+Math.cos(a)*u*i.size[1],p=(e.w-(c*d*i.size[0]+l*f*i.size[1]))/2,g=(e.d-(l*d*i.size[0]+c*f*i.size[1]))/2;if(p<-.003||g<-.003)return null;let y=t-e.x,M=n-e.z,v=Math.max(-Math.max(0,p),Math.min(Math.max(0,p),r*y-o*M+m))-m,E=Math.max(-Math.max(0,g),Math.min(Math.max(0,g),o*y+r*M+x))-x;return{x:e.x+r*v+o*E,z:e.z-o*v+r*E}}var $m={"fixed-13":{hinge:[1.154,4.696],vector:[.6252,-.047],thick:.031,closed:85.7,opened:0,initial:!0},"fixed-14":{hinge:[1.548,-.083],vector:[-.0928,-.6605],thick:.034,closed:82,opened:0,initial:!0},"fixed-15":{hinge:[1.8139,-.0442],vector:[.2587,-.6094],thick:.038,closed:-67,opened:0,initial:!0},"fixed-16":{hinge:[.1702,2.941],vector:[.084,.7996],thick:.033,closed:84,opened:0,initial:!0},"fixed-17":{hinge:[0,2.735],vector:[0,-.857],thick:.038,closed:0,opened:-90,initial:!1},"living-iron-gate":{slide:!0,closed:-.334,opened:.52,initial:!0}},ih=i=>Object.hasOwn($m,i?.asset)?$m[i.asset]:null,hi=i=>!!ih(i),lo=i=>i.open??ih(i)?.initial??!1,eg=i=>lo(i)?"\u5173\u95E8":"\u5F00\u95E8";function sh(i,e,t){let n=t*Math.PI/180,s=Math.cos(n),r=Math.sin(n);return[s*i+r*e,-r*i+s*e]}function Pa(i,e=lo(i)?1:0){let t=ih(i);return t?{d:t,delta:t.closed+(t.opened-t.closed)*e}:null}function Qm(i,e=lo(i)?1:0,t=i){let n=Pa(i,e);if(!n)return t;let{d:s,delta:r}=n;if(s.slide)return{...t,z:t.z+r};let[o,a]=sh(t.x-s.hinge[0],t.z-s.hinge[1],r);return{...t,x:s.hinge[0]+o,z:s.hinge[1]+a,angle:(t.angle||0)+r}}function ui(i,e){if(hi(e))return Qm(e);if(e.doorMount){let t=i.items.find(n=>n.id===e.doorMount&&!n.stored);if(t&&hi(t))return Qm(t,lo(t)?1:0,e)}return e}function tg(i,e=lo(i)?1:0){let t=Pa(i,e);if(!t)return null;let{d:n,delta:s}=t;if(n.slide)return null;let[r,o]=sh(...n.vector,s);return{id:i.id,name:i.name,room:i.room,x:n.hinge[0]+r/2,z:n.hinge[1]+o/2,y:i.y,size:[Math.hypot(r,o),n.thick,i.size[2]],angle:Math.atan2(-o,r)*180/Math.PI}}var rh=["living-gate-fu","living-gate-left-paper","living-gate-right-paper"];function oh(i,e){if(e?.mount!=="wall"||!e.doorMount)return null;let t=i.items.find(n=>n.id===e.doorMount&&!n.stored&&hi(n));if(!t)return null;if(t.asset==="fixed-16"&&e.room===t.room&&e.asset==="hall-door-mirror"){let n=ih(t),s=Math.hypot(...n.vector),r=n.vector.map(o=>o/s);return{origin:n.hinge,tangent:r,normal:[r[1],-r[0]],lo:.006,hi:s-.006,bottom:t.y+.015,top:t.y+t.size[2]-.012,depth:o=>n.thick/2+o.size[1]/2+.002,angle:96}}return t.asset==="living-iron-gate"&&e.room===t.room&&e.doorPaper&&e.type==="art"?{origin:[-.1535,2.16],tangent:[0,1],normal:[-1,0],lo:0,hi:.886,bottom:1.299,top:2.042,depth:n=>n.size[1]/2,angle:-90}:null}function Wd(i,e){let t=oh(i,e);if(!t||e.size[1]>.035)return!1;let[n,s]=[e.x-t.origin[0],e.z-t.origin[1]],r=n*t.tangent[0]+s*t.tangent[1],o=n*t.normal[0]+s*t.normal[1],a=((e.angle-t.angle+180)%360+360)%360-180;return Math.abs(a)<.5&&Math.abs(o-t.depth(e))<.004&&r-e.size[0]/2>=t.lo-.003&&r+e.size[0]/2<=t.hi+.003&&e.y>=t.bottom-.003&&e.y+e.size[2]<=t.top+.003}var ng={living:[[-.062,0,1.832,.03,2.025,1.868],[-.062,0,2.727,.03,2.025,2.763],[.12,0,2.854,.16,2.025,2.968],[.98,0,2.854,1.02,2.025,2.968],[1.789,0,-.075,1.83,2.025,.039],[2.49,0,-.075,2.531,2.025,.039],[.838,1.983,-.108,1.582,2.03,.008],[1.789,1.984,-.075,2.531,2.025,.039],[-.062,1.984,1.832,.03,2.025,2.763],[0,2.35,0,.204,2.52,2.898],[2.127,.804,2.81,3.52,.842,2.978],[2.242,1.756,2.752,2.738,2.124,2.778]],bed:[[.998,1.619,-3.12,1.535,2.051,-2.964],[.844,0,-.118,.876,2,-.002],[1.544,0,-.118,1.576,2,-.002],[.838,1.983,-.108,1.582,2.03,.008],[0,2.189,-3.12,1.635,2.699,-2.92],[0,2.496,-3.12,.172,2.7,-.1]],closet:[[2.428,1.638,-3.12,2.965,2.07,-2.964],[1.789,0,-.075,1.83,2.025,.039],[2.49,0,-.075,2.531,2.025,.039],[1.735,2.4,-3.12,3.645,2.7,-2.916],[3.445,2.44,-3.12,3.645,2.7,-.1]],hall:[[.12,0,2.854,.16,2.025,2.968],[.98,0,2.854,1.02,2.025,2.968],[.148,0,4.774,.188,2.126,4.847],[.952,0,4.774,.992,2.126,4.847],[1.026,0,4.016,1.146,2.025,4.056],[1.026,0,4.7,1.146,2.025,4.74],[.148,2.086,4.774,.992,2.126,4.847]],kitchen:[[.148,0,4.774,.188,2.126,4.847],[.952,0,4.774,.992,2.126,4.847],[.148,2.086,4.774,.992,2.126,4.847],[2.492,.96,5.61,2.548,2.18,5.65],[2.492,.96,6.22,2.548,2.18,6.26]],bath:[[1.026,0,4.016,1.146,2.025,4.056],[1.026,0,4.7,1.146,2.025,4.74],[1.026,2.02,4.016,1.146,2.064,4.74],[2.621,2.294,3,2.821,2.484,4.745],[2.746,.968,3.191,2.887,.992,3.579],[2.746,1.098,3.954,2.887,1.122,4.534]]};function Xd(i,e){return i.kind!=="sample"||!Object.hasOwn(ng,e)?[]:ng[e].map(([t,n,s,r,o,a],c)=>({id:"wall-"+c,x:(t+r)/2,z:(s+a)/2,y:n,size:[r-t,a-s,o-n],angle:0,name:"\u5899\u4F53\u6216\u95E8\u6846"}))}var ah={"living-input":{origin:[3.28,.742,1.95],size:[.1,.4131,.0335],name:"\u5BA2\u5385\u952E\u76D8\u4E0E\u9F20\u6807",room:"living",parent:"living-pc",surfaceId:"face2",solids:[[0,-.08945,.1791,1,.82111,.35821]],foot:[0,-.01013,.97657,.97407],parts:[{asset:"living-input",name:"\u5BA2\u5385\u952E\u76D8",origin:[3.28,.742,1.913],size:[.1,.3392,.017],key:"keyboard"},{asset:"living-mouse",name:"\u5BA2\u5385\u9F20\u6807",origin:[3.275,.7425,2.1331],size:[.073,.047,.033],key:"mouse"}]},"closet-input":{origin:[3.29299,.7475,-.8236],size:[.34894,.9248,.0395],name:"\u5DE5\u4F5C\u684C\u952E\u9F20\u4E0E\u684C\u57AB",room:"closet",parent:"closet-desk",surfaceId:"face0",solids:[[0,0,.06329,1,1,.12658],[-.09302,-.02941,.36709,.42414,.48335,.48101],[-.10449,-.0359,.6962,.36682,.45048,.2324],[-.09302,.35294,.64557,.24932,.06055,.70886]],foot:[0,0,1,1],parts:[{asset:"closet-mat",name:"\u5DE5\u4F5C\u684C\u684C\u57AB",origin:[3.29299,.7475,-.8236],size:[.34894,.9248,.005],key:"mat"},{asset:"closet-input",name:"\u5DE5\u4F5C\u684C\u952E\u76D8",origin:[3.26053,.7525,-.8508],size:[.148,.447,.02709],key:"keyboard"},{asset:"closet-mouse",name:"\u5DE5\u4F5C\u684C\u9F20\u6807",origin:[3.26053,.759,-.4972],size:[.087,.056,.028],key:"mouse"}]}},ig=ah;function sg(i,e,t){return i==="living-input"?t>2.096?"mouse":"keyboard":i==="closet-input"?e<.75251?"mat":t>-.58?"mouse":"keyboard":null}function rg(i){if(!i.inputRevision)return i;let e=structuredClone(i);e.items=e.items.filter(t=>!Object.values(ah).some(n=>n.parts.some(s=>s.asset===t.asset)));for(let[t,n]of Object.entries(ah)){let[s,r,o]=n.origin;e.items.push({id:t,asset:t,name:n.name,room:n.room,type:"small",x:s,y:r,z:o,angle:0,size:[...n.size],solids:structuredClone(n.solids),foot:[...n.foot],mount:"top",stored:!1,parent:n.parent,surfaceId:n.surfaceId})}return e}function Ia(i){if(i.inputRevision)return i;let e=[...i.items],t=new Set(e.map(n=>n.id));for(let n of e){let s=ah[n.asset];if(!s)continue;let r=i.items.indexOf(n),o=n.size.map((u,d)=>u/s.size[d]),a=(n.angle||0)*Math.PI/180,c=u=>{if(n.id===n.asset&&!t.has(u))return t.add(u),u;let d=n.id+"-"+u.split("-").at(-1),f=2;for(;t.has(d);)d=n.id+"-"+u.split("-").at(-1)+"-"+f++;return t.add(d),d},l=s.parts.map(u=>{let d=(u.origin[0]-s.origin[0])*o[0],f=(u.origin[2]-s.origin[2])*o[1],m=u.asset===n.asset?n.id:c(u.asset),x={...n,id:m,asset:u.asset,name:u.name,x:n.x+d*Math.cos(a)+f*Math.sin(a),z:n.z-d*Math.sin(a)+f*Math.cos(a),y:n.y,size:u.size.map((p,g)=>p*o[g]),foot:[0,0,1,1]};return delete x.solids,delete x.faces,u.key==="mat"&&(x.faces=[{id:"top",label:"\u53F0\u9762",x:0,z:0,w:1,d:1,h:1}]),x}),h=l.find(u=>u.asset==="closet-mat");if(h)for(let u of l.filter(d=>d!==h))u.parent=h.id,u.surfaceId="top",u.mount="top",u.y=h.y+h.size[2]+.002;i.items.splice(r,1,...l)}return i.inputRevision=1,i}var $b=[.23446,.32301,.323],Qb=[.51731,.31237,.30348],qd=[-.00569,-.00965,.56299,.40865];function lh(i){if(i.plantRevision)return i;let e=i.items.find(t=>t.id==="kitchen-plant"&&t.asset==="kitchen-plant");if(e&&e.size.every((t,n)=>Math.abs(t-Qb[n])<5e-4)){e.size=[...$b],e.foot=[qd[0],.23108,qd[2],qd[3]],delete e.solids;let t=i.items.find(s=>s.id===e.parent&&!s.stored),n=t&&on(t,e.surfaceId);if(n){let s=ao(e,n,e.x,e.z);s&&Object.assign(e,s)}}return i.plantRevision=1,i}var co="slide-shower-left",ho="slide-shower-right",uo=[co,ho],Yd=[2.35725,.158,3.52025],eS=[.9145,1.0155,1.81],tS={[co]:[0,0,-.472],[ho]:[.393,0,0]},Zd=(i,e,t,n,s,r,o)=>({material:i,min:[e,t,n],max:[s,r,o]}),wn=(...i)=>Zd("aluminium",...i),uh=(...i)=>Zd("glass",...i),ch=(...i)=>Zd("seal",...i),og=[wn(1.9025,.158,3.0125,1.9275,1.953,3.0435),wn(2.742,.158,3.9895,2.814,1.096,4.0205),wn(2.742,1.124,3.9895,2.814,1.953,4.0205),wn(2.742,.158,3.99,2.746,1.952,4.02),wn(1.9,1.914,3.023,1.958,1.968,4.005),wn(1.915,1.914,3.967,2.81,1.968,4.02),wn(1.9,.158,3.023,1.958,.177,4.005),wn(1.91,.158,3.967,2.805,.177,4.024),ch(1.931,.176,3.043,1.934,.181,3.987),ch(1.951,.176,3.043,1.954,.181,3.987),ch(1.952,.176,3.971,2.742,.181,3.974),ch(1.952,.176,3.99,2.742,.181,3.993),uh(1.9115,.1785,3.0435,1.9185,1.9325,3.513),wn(1.906,.177,3.503,1.924,1.934,3.519),uh(2.33,.1785,4.012,2.742,1.9325,4.018),wn(2.322,.177,4.006,2.334,1.934,4.024)];function nS(i,e,t,n=.177,s=1.934){return[uh(i+.012,n+.014,t-.003,e-.012,s-.014,t+.003),wn(i,n,t-.007,i+.012,s,t+.007),wn(e-.012,n,t-.007,e,s,t+.007),wn(i,n,t-.007,e,n+.014,t+.007),wn(i,s-.014,t-.007,e,s,t+.007)]}function iS(i,e,t,n=.177,s=1.934){return[uh(t-.003,n+.014,i+.012,t+.003,s-.014,e-.012),wn(t-.007,n,i,t+.007,s,i+.012),wn(t-.007,n,e-.012,t+.007,s,e),wn(t-.007,n,i,t+.007,n+.014,e),wn(t-.007,s-.014,i,t+.007,s,e)]}var hh=(i,e,t,n)=>({material:"steel",shape:"cylinder",axis:i,center:e,radius:n,depth:t,min:e.map((s,r)=>s-(r===i?t/2:n)),max:e.map((s,r)=>s+(r===i?t/2:n))}),ag={[co]:[...iS(3.517,3.99,1.943),hh(0,[1.934,1.016,3.934],.018,.016),hh(0,[1.959,1.016,3.934],.027,.016)],[ho]:[...nS(1.95,2.343,3.981),hh(2,[2.008,1.016,3.965],.027,.016),hh(2,[2.008,1.016,3.994],.018,.016)]},lg=og,cg=ag,or=i=>i?.asset==="fixed-6";function dh(i,e){return i.doorStates?.[e]??!1}function Kd(i,e=0){let t=tS[i];return t?t.map(n=>e?n*e:0):null}function hg(i,e=[0,0,0]){let t=i.min,n=i.max,s=t.map((l,h)=>(l+n[h])/2+e[h]-Yd[h]),r=n.map((l,h)=>l-t[h]),[o,a,c]=eS;return[s[0]/o,s[2]/a,s[1]/c,r[0]/o,r[2]/a,r[1]/c]}function ug(i,e=0){return(ag[i]||[]).map(t=>hg(t,Kd(i,e)))}function dg(i,e=!1){return[...og.map(t=>hg(t)),...uo.flatMap(t=>ug(t,e?0:Number(dh(i,t))))]}var mo=i=>["deskLamp","floorLamp","ceilingLamp","wallLamp"].includes(i.type);function pg(i){return["art","wallShelf","wallLamp"].includes(i)?["wall"]:i==="mirror"?["floor","wall"]:i==="ceilingLamp"?["ceiling"]:["small","plant","deskLamp"].includes(i)?["floor","top"]:["floor"]}var mg=()=>crypto.randomUUID?.()||"i"+Date.now().toString(36)+Math.random().toString(36).slice(2),An=(i,e,t)=>Math.max(e,Math.min(t,i));function gg(i){let e=structuredClone(i);e.version=1,e.kind=i.kind||"sample",e.name="\u6211\u7684\u7B2C\u4E00\u5957\u65B9\u6848";for(let t of e.items)Object.assign(t,{asset:t.id,angle:t.angle||0,stored:!1,mount:t.parent?"top":t.mount||pg(t.type)[0]}),rh.includes(t.id)&&e.items.some(n=>n.id==="living-iron-gate")&&(t.doorMount="living-iron-gate"),t.curtain&&(t.open=t.id==="living-curtain"),mo(t)&&Object.assign(t,{on:!1,warm:!0});for(let t of e.items.filter(n=>n.parent&&!n.surfaceId)){let n=e.items.find(s=>s.id===t.parent);n?.faces?.length&&(t.surfaceId=n.faces.reduce((s,r)=>Math.abs(As(n,s.id)-t.y)<Math.abs(As(n,r.id)-t.y)?s:r).id)}for(let t of e.rooms)e.items.push(...jd(t,e.kind));return e.lightRevision=3,e.lightCenterRevision=2,e.geometryRevision=13,lh(Ia(e))}function jd(i,e){if(e==="sample"&&!["living","bed","closet","bath","kitchen"].includes(i.id))return[];let[t,n,s,r]=i.bounds,o=(n+r)/2,a=e==="sample"&&i.id==="kitchen";return[{id:"light-"+i.id,name:i.name+"\u9876\u706F",room:i.id,type:"ceilingLamp",mainLight:!0,mount:"ceiling",angle:0,x:(t+s)/2,z:o,y:i.height-(a?.052:.075),size:a?[1.04,.1,.052]:[.32,.32,.075],...a?{fixtureStyle:"batten"}:{},on:!1,warm:!1,stored:!1,color:"#eee6d2"}]}function xg(i,e){let t=i.rooms.find(c=>c.id===e.room),[n,s,r,o]=t.bounds,a={...e,x:(n+r)/2,z:(s+o)/2,y:t.height-e.size[2]};return Bi(i,a)||[a]}function _g(i){if(i.lightRevision===3)return i;if(i.kind==="sample"){let e=i.rooms.find(o=>o.id==="bed"),t=i.rooms.find(o=>o.id==="closet"),n=i.items.find(o=>o.id==="light-bed-2"&&o.type==="ceilingLamp"),s=i.items.find(o=>o.id==="light-closet");if(t&&!s&&(n||i.lightRevision!==2)){let[o]=jd(t,"sample");if(n&&["bed","closet"].includes(n.room)){let a={stored:n.stored,hidden:n.hidden,size:n.size};Object.assign(n,o,a,{y:t.height-n.size[2]})}else n||i.items.push(o)}else s&&n?.room==="bed"&&!n.stored&&(i.items=i.items.filter(o=>o!==n));let r=i.items.find(o=>o.id==="light-bed"&&o.room==="bed");if(e&&r&&!r.stored){let[o]=jd(e,"sample");Object.assign(r,{name:o.name,x:o.x,z:o.z,y:e.height-r.size[2]})}i.lightRevision!==2&&(i.items=i.items.filter(o=>!(o.id==="light-hall"&&o.room==="hall"&&!o.stored)))}for(let e of i.items.filter(mo))e.type==="ceilingLamp"&&e.id==="light-"+e.room&&(e.mainLight=!0),i.night&&(e.on=!1);return i.lightRevision=3,i}function Jd(i){let[e,t]=i.size,n=(i.angle||0)*Math.PI/180,s=Math.cos(n),r=Math.sin(n);return[[-e,-t],[e,-t],[e,t],[-e,t]].map(([o,a])=>[i.x+(s*o+r*a)/2,i.z+(-r*o+s*a)/2])}function po(i,e){let t=Jd(i),n=Jd(e);for(let s of[t,n])for(let r=0;r<2;r++){let o=s[r],a=s[r+1],c=Math.hypot(a[0]-o[0],a[1]-o[1]);if(!c)continue;let l=d=>(d[0]*(o[1]-a[1])+d[1]*(a[0]-o[0]))/c,h=t.map(l),u=n.map(l);if(Math.min(Math.max(...h),Math.max(...u))-Math.max(Math.min(...h),Math.min(...u))<=.002)return!1}return!0}function fg(i,e,t=or(i)?dg(i):i.solids){if(!t)return[{...i,y:e}];let[n,s,r]=i.size,o=(i.angle||0)*Math.PI/180;return t.map(([a,c,l,h,u,d])=>({x:i.x+a*n*Math.cos(o)+c*s*Math.sin(o),z:i.z-a*n*Math.sin(o)+c*s*Math.cos(o),y:e+(l-d/2)*r,angle:i.angle,size:[h*n,u*s,d*r]}))}function fo(i,e,t,n){if(!po(i,t))return!1;if(!i.solids&&!t.solids&&!or(i)&&!or(t))return!0;let s=fg(t,n);return fg(i,e).some(r=>s.some(o=>Math.min(r.y+r.size[2],o.y+o.size[2])-Math.max(r.y,o.y)>.006&&po(r,o)))}function $d(i,e,t=e.y+(La(i).get(e.id)||0)){if(e.fixed||e.stored||e.doorMount&&Wd(i,e)||e.asset==="living-pier-fu"&&e.room==="living"&&e.mount==="wall"&&Math.abs(e.x-1.684)<.001&&Math.abs(e.z-.03475)<.001&&e.size[0]<=.253&&e.size[1]<=.009)return"";for(let n of Xd(i,e.room))if(Math.min(t+e.size[2],n.y+n.size[2])-Math.max(t,n.y)>.006&&fo(e,t,n,n.y))return"\u78B0\u5230\u5899\u4F53\u6216\u95E8\u6846";return""}function Es(i,e){let t=new Set([e]);for(let n=0;n<i.items.length;n++){let s=t.size;for(let r of i.items)t.has(r.parent)&&t.add(r.id);if(s===t.size)break}return i.items.filter(n=>t.has(n.id))}function As(i,e){return on(i,e)?.y??i.y+i.size[2]}function La(i){let e=i.items.filter(r=>r.type==="rug"&&!r.stored&&!r.hidden),t=new Map,n=new Map(i.items.map(r=>[r.id,r]));function s(r){if(t.has(r.id))return t.get(r.id);let o=0;if(!r.stored&&!r.fixed&&r.type!=="rug"){if(r.parent&&n.has(r.parent))o=s(n.get(r.parent));else if(r.mount==="floor")for(let a of e)a.room===r.room&&po(r,a)&&(o=Math.max(o,a.y+a.size[2]-r.y))}return t.set(r.id,o),o}return i.items.forEach(s),t}function Bi(i,e,t=new Set,n=i){let s=i.rooms.find(x=>x.id===e.room);if(!s)return"\u8BF7\u9009\u62E9\u623F\u95F4";let[r,o,a,c]=s.bounds,l={...i,items:i.items.filter(x=>x.id!==e.id).concat(e)},h=La(l),u=e.y+h.get(e.id);if(e.y<-.007||u+e.size[2]>s.height+.003)return"\u9AD8\u5EA6\u8D85\u8FC7\u5730\u9762\u6216\u5929\u82B1\u677F";if(e.doorMount&&!Wd(i,e))return"\u6302\u4EF6\u8D85\u51FA\u95E8\u677F\u5B89\u88C5\u8303\u56F4";if(e.doorMount==="fixed-16"){let x=ui(i,e);for(let p of["hall","living"])for(let g of Xd(i,p))if(Math.min(x.y+x.size[2],g.y+g.size[2])-Math.max(x.y,g.y)>.006&&fo(x,x.y,g,g.y))return"\u78B0\u5230\u5899\u4F53\u6216\u95E8\u6846";for(let p of i.items.filter(g=>!g.stored&&!g.fixed&&g.id!==e.id&&g.type!=="rug"&&!g.curtain&&["hall","living"].includes(g.room))){let g=ui(i,p),y=g.y+(h.get(p.id)||0);if(Math.min(x.y+x.size[2],y+g.size[2])-Math.max(x.y,y)>.006&&fo(x,x.y,g,y))return"\u78B0\u5230"+p.name}return""}let d=Jd(e),f=e.doorPaper&&e.type==="art"&&e.mount==="wall"&&i.kind==="sample"&&e.room==="living"&&e.y>=1.299&&u+e.size[2]<=2.042&&d.every(([x,p])=>x>=-.164&&x<=-.149&&p>=2.16&&p<=3.046);if(!f&&d.some(([x,p])=>x<r-.003||x>a+.003||p<o-.003||p>c+.003))return"\u7269\u54C1\u8D85\u51FA\u623F\u95F4\u8FB9\u754C";let m=$d(i,e,u);if(m)return m;if(!e.fixed&&e.type!=="rug"&&!f)for(let x of i.items.filter(p=>hi(p)&&!p.stored)){let p=tg(x);if(!(!p||e.doorMount===x.id)&&Math.min(u+e.size[2],p.y+p.size[2])-Math.max(u,p.y)>.006&&fo(e,u,p,p.y))return"\u78B0\u5230"+x.name}if(!pg(e.type).includes(e.mount)&&!e.fixed)return"\u8FD9\u79CD\u7269\u54C1\u4E0D\u652F\u6301\u8FD9\u4E2A\u5B89\u88C5\u9762";if(e.mount==="top"){let x=i.items.find(y=>y.id===e.parent&&!y.stored&&y.room===e.room);if(!x||!Ca(x))return"\u8BF7\u9009\u62E9\u627F\u6258\u53F0\u9762";let p=on(x,e.surfaceId),g=ao(e,p,e.x,e.z);if(!g||Math.hypot(g.x-e.x,g.z-e.z)>.004)return"\u7269\u54C1\u8D85\u51FA\u53F0\u9762\u8FB9\u7F18";for(let y of cs(x)){let M=on(x,y.id);if(!(M.y<=p.y+.03||M.y>e.y+e.size[2]+.01)&&po(e,{...M,size:[M.w,M.d,.02]}))return"\u7269\u54C1\u78B0\u5230\u4E0A\u5C42\u6401\u677F"}}for(let x of i.items){if(x.id===e.id||x.id===e.parent||x.parent===e.id||t.has(x.id)||x.stored||hi(x)||x.doorMount&&!(e.doorPaper&&x.doorPaper)||x.curtain||x.room!==e.room||x.type==="rug"!=(e.type==="rug"))continue;let p=x.y+(h.get(x.id)||0);if(!(Math.min(u+e.size[2],p+x.size[2])-Math.max(u,p)<=.006)&&fo(e,u,x,p))return"\u78B0\u5230"+x.name}if(e.type==="rug"){let x=La(n);for(let p of l.items){let g=h.get(p.id);if(!(p.room!==e.room||p.stored||!g)){if(p.y+g+p.size[2]>s.height+.003)return"\u9AD8\u5EA6\u8D85\u8FC7\u5730\u9762\u6216\u5929\u82B1\u677F";if(!(g<=(x.get(p.id)||0)+.001))for(let y of l.items){if(y.room!==p.room||y.stored||y.type==="rug"||y.curtain||y===p||p.parent===y.id||y.parent===p.id||(h.get(y.id)||0)-(x.get(y.id)||0)>=g-(x.get(p.id)||0)-.001)continue;let M=v=>Math.min(p.y+(v.get(p.id)||0)+p.size[2],y.y+(v.get(y.id)||0)+y.size[2])-Math.max(p.y+(v.get(p.id)||0),y.y+(v.get(y.id)||0));if(M(x)<=.006&&M(h)>.006&&fo(p,p.y+h.get(p.id),y,y.y+h.get(y.id)))return"\u78B0\u5230"+y.name}}}}return""}function yg(i,e,t){let n=Es(i,e),s=n.find(u=>u.id===e),r=(t.angle-s.angle)*Math.PI/180,o=Math.cos(r),a=Math.sin(r),c=[t];for(let u of n.filter(d=>d!==s)){let d=u.x-s.x,f=u.z-s.z;c.push({...u,x:t.x+o*d+a*f,z:t.z-a*d+o*f,y:u.y+t.y-s.y+As({...t,y:0},u.surfaceId)-As({...s,y:0},u.surfaceId),angle:u.angle+t.angle-s.angle,room:t.room,stored:t.stored})}let l=new Map(c.map(u=>[u.id,u])),h={...i,items:i.items.map(u=>l.get(u.id)||u)};for(let u of c){let d=Bi(h,u,void 0,i);if(d)return d}return c}var vg={living:[[0,.89,1.55],[0,1.81,2.49],[2,.15,.96],[3,1.88,2.74]],bed:[[2,.89,1.55]],closet:[[2,1.81,2.49]],hall:[[0,.15,.96],[2,.16,.98],[1,4.06,4.69]],bath:[[3,4.06,4.69]],kitchen:[[0,.16,.98]]};function sS(i){let e=[];for(let t of i.rooms){let[n,s,r,o]=t.bounds;for(let a=0;a<4;a++){let d=function(x,p,g,y){p-x<=.001||y-g<=.001||e.push(c?[x,u,p,u]:[u,x,u,p],[g,y,0,0])},c=a%2===0,l=c?n:s,h=c?r:o,u=[s,r,o,n][a],f;i.kind==="sample"&&vg[t.id]?f=vg[t.id].filter(x=>x[0]===a).map(([,x,p])=>({a:x,b:p,kind:"door"})):f=(t.openings??[{side:2,t:.5,width:.78,kind:"door"}]).filter(x=>x.side===a).map(x=>{let p=Math.min(h-l,x.width)/2,g=Math.min(h-p,Math.max(l+p,l+x.t*(h-l)));return{a:g-p,b:g+p,kind:x.kind}});let m=l;for(let{a:x,b:p,kind:g}of f.sort((y,M)=>y.a-M.a))d(m,Math.min(x,h),0,t.height),d(Math.max(x,l),Math.min(p,h),g==="door"?2.03:2.1,t.height),g==="window"&&d(x,p,0,Math.min(.84,t.height*.4)),m=Math.max(m,Math.min(h,p));d(m,h,0,t.height)}}return e}var rS=`
uniform highp sampler2D roomloomWalls;
uniform int roomloomWallCount;
float wedge(vec2 a, vec2 b) { return a.x*b.y-a.y*b.x; }
bool roomloomBlocked(vec3 lightView, vec3 surfaceView) {
  vec3 a = (lightView-viewMatrix[3].xyz)*mat3(viewMatrix);
  vec3 b = (surfaceView-viewMatrix[3].xyz)*mat3(viewMatrix);
  vec2 ray = b.xz-a.xz;
  for(int k=0; k<roomloomWallCount; k++) {
    ivec2 index=ivec2((k%128)*2,k/128);
    vec4 line=texelFetch(roomloomWalls,index,0);
    vec2 edge=line.zw-line.xy;
    float det=wedge(ray,edge);
    if(abs(det)<.000001) continue;
    vec2 offset=line.xy-a.xz;
    float t=wedge(offset,edge)/det, u=wedge(offset,ray)/det;
    if(t<=.0001 || t>=.9999 || u<0. || u>1.) continue;
    vec2 h=texelFetch(roomloomWalls,index+ivec2(1,0),0).xy;
    float y=mix(a.y,b.y,t);
    if(y>=h.x && y<=h.y) return true;
  }
  return false;
}
`,Mg="getPointLightInfo( pointLight, geometryPosition, directLight );",oS=xt.lights_fragment_begin.replace(Mg,Mg+`
#if UNROLLED_LOOP_INDEX >= NUM_POINT_LIGHT_SHADOWS
if(directLight.visible && roomloomBlocked(pointLight.position,geometryPosition)) directLight.color=vec3(0.);
#endif`);function bg(){let i={value:null},e={value:0},t=new WeakSet;return{install(n){!n.isMeshStandardMaterial||t.has(n)||(t.add(n),n.onBeforeCompile=s=>{s.uniforms.roomloomWalls=i,s.uniforms.roomloomWallCount=e,s.fragmentShader=s.fragmentShader.replace("void main() {",`#if NUM_POINT_LIGHTS > NUM_POINT_LIGHT_SHADOWS
`+rS+`
#endif
void main() {`).replace("#include <lights_fragment_begin>",oS)})},update(n){let s=sS(n),r=Math.max(1,Math.ceil(s.length/256)),o=new Float32Array(256*r*4);s.forEach((a,c)=>o.set(a,c*4)),i.value?.dispose(),i.value=new _s(o,256,r,Yn,Gn),i.value.needsUpdate=!0,e.value=s.length/2}}}function fh(i,e,t,n){if(!i||i.fixed||i.stored||i.hidden||i.locked||e===2&&(t<0&&["floor","top"].includes(i.mount)||t>0&&i.mount==="ceiling"))return!1;if(i.mount==="wall"&&e===(i.size[0]<i.size[1]?0:1)){if(i.doorPaper)return t>0;if(!n)return!1;let[s,r,o,a]=n.bounds,c=[i.z-r,o-i.x,a-i.z,i.x-s],l=c.indexOf(Math.min(...c)),h=[[0,1],[-1,0],[0,-1],[1,0]][l],u=Qd(i,e,t);return u[0]*h[0]+u[2]*h[1]>.5}return!0}function Qd(i,e,t){let n=(i.angle||0)*Math.PI/180;return e===2?[0,t,0]:e===0?[t*Math.cos(n),0,-t*Math.sin(n)]:[t*Math.sin(n),0,t*Math.cos(n)]}var ph={\u8D70\u8FDB\u4F60\u7684\u5BB6:"Step into your home","\u5728\u865A\u62DF\u7A7A\u95F4\u91CC\uFF0C\u9884\u89C1\u771F\u5B9E\u751F\u6D3B\u3002":"Imagine real life in your virtual space.","\u6B63\u5728\u6253\u5F00\u7A7A\u95F4\u6A21\u578B\u2026":"Opening your home\u2026","\u6B63\u5728\u5E03\u7F6E\u5BB6\u5177\u4E0E\u6750\u8D28\u2026":"Preparing furniture and materials\u2026","\u6B63\u5728\u51C6\u5907\u5BA4\u5185\u5149\u5F71\u2026":"Preparing interior lighting\u2026",\u8DF3\u8FC7\u5F00\u573A:"Skip intro",\u91CD\u65B0\u52A0\u8F7D:"Reload","\u4ECE\u7A7A\u95F4\uFF0C\u5230\u751F\u6D3B\u3002":"From space to everyday life.",\u5168\u5C4B\u9E1F\u77B0:"Whole home",\u6B63\u5728\u8FDB\u5165\u5BA4\u5185:"Stepping inside",\u6B22\u8FCE\u56DE\u5BB6:"Welcome home",\u6BCF\u6B21\u8FDB\u5165\u64AD\u653E\u5F00\u573A\u52A8\u753B:"Play intro on every visit","\u4ECE\u5168\u5C4B\u9E1F\u77B0\u8FDB\u5165\u5BA4\u5185\u3002\u5173\u95ED\u540E\u76F4\u63A5\u8FDB\u5165\u5BA4\u5185\u4F53\u9A8C\u3002":"Fly from the whole-home view into the room. Turn off to enter directly.","\u53CC\u51FB\u9009\u62E9\uFF0C\u518D\u62D6\u52A8\u79FB\u52A8":"Double-tap to select, then drag","\u53CC\u51FB\u9009\u62E9 \xB7 \u62D6\u52A8\u5DF2\u9009\u7269\u4F53\u6216\u7A7A\u767D\u5904":"Double-click to select \xB7 drag selected objects or empty space",\u5355\u51FB\u4E92\u52A8:"Click to interact",\u7F16\u8F91:"Edit",\u5BA2\u5385\u952E\u76D8:"Living room keyboard",\u5BA2\u5385\u9F20\u6807:"Living room mouse",\u5DE5\u4F5C\u684C\u952E\u76D8:"Desk keyboard",\u5DE5\u4F5C\u684C\u9F20\u6807:"Desk mouse",\u5DE5\u4F5C\u684C\u684C\u57AB:"Desk mat","\u5355\u51FB\u4E92\u52A8 \xB7 \u53CC\u51FB\u7F16\u8F91":"Tap to interact \xB7 double-tap to edit",\u53CC\u51FB\u7F16\u8F91:"Double-click to edit","\u53CC\u51FB\u7269\u4F53\u6216\u52FE\u9009\u6E05\u5355\u53EF\u589E\u51CF\u9009\u62E9\uFF1B\u62D6\u52A8\u4EFB\u610F\u5DF2\u9009\u7269\u4F53\u5373\u53EF\u6574\u7EC4\u79FB\u52A8\u3002":"Double-click objects or use checkboxes to change selection; drag any selected object to move the group.","\u5408\u6CD5\u7F51\u683C\u6B65\u8FDB\u548C\u76F4\u89D2\u5438\u9644\u4F1A\u8F7B\u9707\uFF08\u8BBE\u5907\u652F\u6301\u65F6\uFF09":"Accepted grid steps and right-angle snaps vibrate on supported devices","\u81EA\u7531\u79FB\u52A8\u4E0D\u9707\u52A8\uFF1B\u76F4\u89D2\u5438\u9644\u4ECD\u4F1A\u8F7B\u9707":"Free movement has no vibration; right-angle snaps still vibrate",\u624B\u673A\u7AD6\u5C4F:"Phone portrait",\u624B\u673A\u6A2A\u5C4F:"Phone landscape","\u9009\u62E9\u9762\u677F\uFF0C\u518D\u9009\u62E9\u4F4D\u7F6E\u3002\u7535\u8111\u3001\u624B\u673A\u7AD6\u5C4F\u4E0E\u6A2A\u5C4F\u5206\u522B\u4FDD\u5B58\u3002":"Select a panel, then its position. Desktop, phone portrait and landscape are saved separately.",\u5DE6\u4FA7\u6DCB\u6D74\u95E8:"Left shower door",\u53F3\u4FA7\u6DCB\u6D74\u95E8:"Right shower door",\u6253\u5F00\u5DE6\u4FA7\u6DCB\u6D74\u95E8:"Open left shower door",\u5173\u4E0A\u5DE6\u4FA7\u6DCB\u6D74\u95E8:"Close left shower door",\u6253\u5F00\u53F3\u4FA7\u6DCB\u6D74\u95E8:"Open right shower door",\u5173\u4E0A\u53F3\u4FA7\u6DCB\u6D74\u95E8:"Close right shower door",\u754C\u9762\u5E03\u5C40:"Interface layout",\u5E03\u5C40:"Layout",\u7A7A\u95F4\u4E0E\u7269\u54C1\u4FA7\u680F:"Spaces and object list",\u7269\u54C1\u5C5E\u6027\u9762\u677F:"Object properties",\u7F16\u8F91\u5DE5\u5177\u680F:"Editor rail",\u89C6\u89D2\u5207\u6362:"View switch",\u9876\u90E8\u64CD\u4F5C\u6309\u94AE:"Header actions",\u624B\u673A\u9876\u90E8\u64CD\u4F5C\u680F:"Mobile navigation and actions",\u7269\u54C1\u5361\u7247\u9762\u677F:"Object card tray",\u89C6\u56FE\u4E0E\u8BBE\u7F6E\u83DC\u5355:"View and settings menu",\u56FE\u5C42\u6309\u94AE:"Layers button",\u89C6\u89D2\u5DE5\u5177\u680F:"View toolbar",\u623F\u95F4\u6807\u9898:"Room badge",\u64CD\u4F5C\u8BF4\u660E:"Control instructions","\u64A4\u9500\uFF0F\u91CD\u505A\uFF0F\u4FDD\u5B58":"Undo / redo / save",\u9009\u4E2D\u7269\u54C1\u64CD\u4F5C\u6761:"Selection bar",\u8DF3\u8DC3\u4E0E\u8E72\u4E0B:"Jump and crouch",\u79FB\u52A8\u63D0\u793A:"Movement hint",\u7CBE\u51C6\u79FB\u52A8\u8BBE\u7F6E:"Precision controls",\u4F4D\u79FB\u53CD\u9988:"Movement feedback",\u62C9\u4F38\u63D0\u793A:"Stretch instructions",\u7269\u54C1\u60AC\u505C\u63D0\u793A:"Object hover tip",\u7269\u54C1\u4EA4\u4E92\u6309\u94AE:"Object interaction button",\u901A\u77E5\u4E0E\u78B0\u649E\u63D0\u793A:"Notifications and collision warnings",\u5DE6\u4E0A:"Top left",\u4E0A\u65B9\u5C45\u4E2D:"Top centre",\u53F3\u4E0A:"Top right",\u5DE6\u4E2D:"Middle left",\u5C45\u4E2D:"Centre",\u53F3\u4E2D:"Middle right",\u5DE6\u4E0B:"Bottom left",\u4E0B\u65B9\u5C45\u4E2D:"Bottom centre",\u53F3\u4E0B:"Bottom right",\u81EA\u52A8:"Auto","\u9009\u62E9\u9762\u677F\uFF0C\u518D\u9009\u62E9\u4F4D\u7F6E\u3002\u7535\u8111\u4E0E\u624B\u673A\u5206\u522B\u4FDD\u5B58\uFF1B\u63D0\u793A\u9ED8\u8BA4\u8DDF\u968F\u7269\u54C1\u3002":"Select a panel, then its position. Desktop and mobile are saved separately; object tips follow objects by default.",\u7535\u8111:"Desktop",\u624B\u673A:"Mobile","\u540C\u4E00\u4F4D\u7F6E\u7684\u9762\u677F\u53EF\u80FD\u5728\u540C\u65F6\u51FA\u73B0\u65F6\u91CD\u53E0\uFF1A":"Panels in the same position may overlap: ",\u5DF2\u9884\u89C8\u5F53\u524D\u8BBE\u5907\u5E03\u5C40:"Previewing this device layout",\u5207\u6362\u5230\u5BF9\u5E94\u8BBE\u5907\u540E\u751F\u6548:"Applies on the corresponding device",\u6B64\u9762\u677F\u6062\u590D\u81EA\u52A8:"Reset this panel",\u6062\u590D\u6B64\u8BBE\u5907\u9ED8\u8BA4\u5E03\u5C40:"Reset this device",\u4FDD\u5B58\u5E03\u5C40:"Save layout",\u81EA\u7531\u79FB\u52A8\u65F6\u4EC5\u663E\u793A\u5398\u7C73\u6570:"Free move displays centimetres only",\u6B65\u8FDB\u8F7B\u9707:"Step vibration","\u9707\u52A8\u5DF2\u5173\u95ED\uFF1B\u4FDD\u7559\u89C6\u89C9\u53CD\u9988":"Vibration off; visual feedback stays on",\u7535\u8111\u4EC5\u663E\u793A\u89C6\u89C9\u53CD\u9988:"Desktop: visual feedback only","\u6B64\u6D4F\u89C8\u5668\u4E0D\u652F\u6301\u9707\u52A8\uFF1B\u4EC5\u89C6\u89C9\u53CD\u9988":"This browser does not support vibration; visual feedback only","\u8BBE\u5907\u652F\u6301\u9707\u52A8 API \u65F6\uFF0C\u5408\u6CD5\u7F51\u683C\u6B65\u8FDB\u4F1A\u8F7B\u9707":"On compatible devices, accepted steps request a light vibration",\u683C:"cells",\u6A2A\u5411:"Across",\u4E0A\u4E0B:"Height","\u4F4D\u7F6E\u53D7\u963B \xB7 \u4FDD\u7559\u6700\u540E\u5408\u6CD5\u4F4D\u7F6E":"Blocked \xB7 last valid position",\u7CBE\u51C6\u79FB\u52A8:"Precision move",\u5438\u9644:"Snap",\u81EA\u7531\u79FB\u52A8:"Free move",\u7F51\u683C\u6B65\u957F:"Grid step",\u76F4\u7EBF\u8F85\u52A9:"Axis assist",\u667A\u80FD\u5438\u9644:"Smart lock","\u6A2A\u5411\uFF08X\uFF09":"Horizontal (X)","\u7EB5\u5411 / \u4E0A\u4E0B":"Depth / height","\u4EE5\u62D6\u52A8\u8D77\u70B9\u4E3A\u7F51\u683C\u57FA\u51C6\uFF1B\u5899\u9762\u6302\u4EF6\u6CBF\u5B89\u88C5\u9762\u79FB\u52A8\u3002":"Grid starts at the drag origin; mounted objects move along their surface.",\u6A2A\u5411\u9501\u5B9A:"Horizontal lock",\u7EB5\u5411\u9501\u5B9A:"Depth lock",\u4E0A\u4E0B\u9501\u5B9A:"Vertical lock",\u6309\u4F4F\u5DE6\u4FA7\u79FB\u52A8:"Hold left to move",\u6302\u4EF6\u8D85\u51FA\u95E8\u677F\u5B89\u88C5\u8303\u56F4:"Item exceeds its door mounting bounds",\u62D6\u52A8\u7269\u54C1:"Drag item",\u53D6\u4E0B\u5E76\u6302\u5230\u5899\u9762:"Detach and hang on wall","\u9009\u4E2D\u540E\u6CBF\u5B89\u88C5\u9762\u4E0A\u4E0B\u5DE6\u53F3\u62D6\u52A8\uFF0C\u6216\u8F93\u5165\u5E95\u8FB9\u79BB\u5730\u9AD8\u5EA6\u3002":"Select, then drag along the mounting surface, or enter height above floor.","\u95E8\u4E0A\u6302\u4EF6\u6CBF\u95E8\u677F\u79FB\u52A8\uFF0C\u5F00\u5173\u95E8\u65F6\u968F\u95E8\u4E00\u8D77\u79FB\u52A8\u3002":"Door fittings move along the door and follow it when opened or closed.",\u5355\u9762\u62C9\u4F38:"Stretch a face",\u9000\u51FA\u5355\u9762\u62C9\u4F38:"Exit face stretching","\u5355\u9762\u62C9\u4F38\uFF1A\u9009\u62E9\u4E00\u4E2A\u9762\uFF0C\u518D\u62D6\u52A8\u7BAD\u5934":"Face stretch: select a face, then drag its arrow",\u62D6\u52A8\u79FB\u52A8:"Drag to move",\u5DE6\u4FA7\u67DC\u95E8:"Left cabinet door",\u4E2D\u95F4\u67DC\u95E8:"Middle cabinet door",\u53F3\u4FA7\u67DC\u95E8:"Right cabinet door",\u8F6C\u89D2\u67DC\u95E8:"Corner door",\u6253\u5F00\u5DE6\u4FA7\u67DC\u95E8:"Open left door",\u5173\u4E0A\u5DE6\u4FA7\u67DC\u95E8:"Close left door",\u6253\u5F00\u4E2D\u95F4\u67DC\u95E8:"Open middle door",\u5173\u4E0A\u4E2D\u95F4\u67DC\u95E8:"Close middle door",\u6253\u5F00\u53F3\u4FA7\u67DC\u95E8:"Open right door",\u5173\u4E0A\u53F3\u4FA7\u67DC\u95E8:"Close right door",\u6253\u5F00\u8F6C\u89D2\u67DC\u95E8:"Open corner door",\u5173\u4E0A\u8F6C\u89D2\u67DC\u95E8:"Close corner door",\u672A\u4FDD\u5B58\u7684\u4FEE\u6539:"Unsaved changes",\u5DF2\u4FDD\u5B58:"Saved",\u4FDD\u5B58:"Save",\u653E\u5F03\u4FEE\u6539:"Discard edits",\u5DF2\u4FDD\u5B58\u4FEE\u6539:"Changes saved",\u7F16\u8F91\u5386\u53F2\u4E0E\u4FDD\u5B58:"Edit history and save",\u5DF2\u653E\u5F03\u672A\u4FDD\u5B58\u7684\u4FEE\u6539:"Unsaved changes discarded",\u6709\u672A\u4FDD\u5B58\u7684\u4FEE\u6539:"Unsaved changes","\u5207\u6362\u65B9\u6848\u524D\uFF0C\u53EF\u4EE5\u4FDD\u5B58\u5F53\u524D\u4FEE\u6539\u6216\u653E\u5F03\u5B83\u4EEC\u3002":"Save or discard the current changes before switching layouts.",\u653E\u5F03\u540E\u7EE7\u7EED:"Discard and continue",\u4FDD\u5B58\u540E\u7EE7\u7EED:"Save and continue","\u4FDD\u5B58\u4FEE\u6539 Ctrl+S":"Save changes Ctrl+S",\u4E0D\u9508\u94A2\u955C\u67DC:"Mirrored steel cabinet",\u8D70\u5ECA\u95E8\u957F\u955C:"Hall door mirror",\u7A84\u9AD8\u5783\u573E\u6876:"Slim waste bin",\u5165\u6237\u63A8\u62C9\u94C1\u95E8:"Sliding iron gate",\u5165\u6237\u6728\u95E8:"Entry wood door",\u536B\u751F\u95F4\u95E8:"Bathroom door",\u5367\u5BA4\u95E8:"Bedroom door",\u8863\u5E3D\u95F4\u95E8:"Dressing room door",\u8D70\u5ECA\u95E8:"Hall door",\u955C\u67DC:"Mirror cabinet",\u6253\u5F00\u955C\u67DC:"Open mirror cabinet",\u5173\u4E0A\u955C\u67DC:"Close mirror cabinet",\u6253\u5F00\u4E0A\u5C42\u51B0\u7BB1\u95E8:"Open fridge upper door",\u5173\u4E0A\u4E0A\u5C42\u51B0\u7BB1\u95E8:"Close fridge upper door",\u6253\u5F00\u4E0B\u5C42\u51B0\u7BB1\u95E8:"Open fridge lower door",\u5173\u4E0A\u4E0B\u5C42\u51B0\u7BB1\u95E8:"Close fridge lower door",\u6253\u5F00\u6D17\u8863\u673A\u95E8:"Open washer door",\u5173\u4E0A\u6D17\u8863\u673A\u95E8:"Close washer door",\u6253\u5F00\u6DCB\u6D74\u73BB\u7483\u95E8:"Open shower door",\u5173\u4E0A\u6DCB\u6D74\u73BB\u7483\u95E8:"Close shower door",\u6253\u5F00\u4E0A\u5C42\u62BD\u5C49:"Open top drawer",\u5173\u4E0A\u4E0A\u5C42\u62BD\u5C49:"Close top drawer",\u6253\u5F00\u4E2D\u5C42\u62BD\u5C49:"Open middle drawer",\u5173\u4E0A\u4E2D\u5C42\u62BD\u5C49:"Close middle drawer",\u6253\u5F00\u4E0B\u5C42\u62BD\u5C49:"Open bottom drawer",\u5173\u4E0A\u4E0B\u5C42\u62BD\u5C49:"Close bottom drawer","\u6253\u5F00\u67DC\u95E8 1":"Open door 1","\u5173\u4E0A\u67DC\u95E8 1":"Close door 1","\u6253\u5F00\u67DC\u95E8 2":"Open door 2","\u5173\u4E0A\u67DC\u95E8 2":"Close door 2","\u6253\u5F00\u67DC\u95E8 3":"Open door 3","\u5173\u4E0A\u67DC\u95E8 3":"Close door 3","\u6253\u5F00\u67DC\u95E8 4":"Open door 4","\u5173\u4E0A\u67DC\u95E8 4":"Close door 4",\u78B0\u5230\u5899\u4F53\u6216\u95E8\u6846:"Intersects a wall or door frame",\u5F00\u95E8:"Open door",\u5173\u95E8:"Close door",\u8BF7\u5148\u5355\u72EC\u79FB\u52A8\u95E8\u4E0A\u6302\u4EF6:"Move the door-mounted item individually first","\u4ECE\u95E8\u4E0A\u62D6\u52A8\u5373\u53EF\u53D6\u4E0B\uFF0C\u6216\u6536\u7EB3\u540E\u79FB\u5230\u5176\u4ED6\u623F\u95F4\u7684\u5899\u9762\u3002":"Drag to detach, or store and place it onto another wall.",\u5173\u95ED\u663E\u793A\u5668:"Turn monitor off",\u6253\u5F00\u663E\u793A\u5668:"Turn monitor on",\u5DF2\u8FBE\u5230\u6446\u653E\u8FB9\u754C:"Placement limit reached.",\u65CB\u8F6C\u5E73\u9762:"Rotate plan",\u623F\u95F4\u5168\u8C8C:"Room overview",\u6536\u8D77:"Collapse",\u5C55\u5F00\u5168\u90E8:"Expand all",\u534A\u5C4F:"Half screen",\u62D6\u52A8\u8C03\u6574\u5C5E\u6027\u9762\u677F\u9AD8\u5EA6:"Drag to adjust the panel height",\u8BF7\u8F93\u5165\u6709\u6548\u6570\u503C:"Enter a valid number.",\u6B63\u9762:"Front",\u4FA7\u9762:"Side",\u80CC\u9762:"Back",\u6DFB\u52A0\u5F53\u524D\u89D2\u5EA6\u7167\u7247:"Add a photo for this angle","\u8BF7\u5148\u6DFB\u52A0\u6B63\u9762\u7167\u7247\uFF1B\u4FA7\u9762\u548C\u80CC\u9762\u53EF\u9009\u3002":"Add a front photo first. Side and back are optional.",\u53BB\u9664\u80CC\u666F:"Remove background",\u6062\u590D\u80CC\u666F:"Restore background",\u80CC\u666F\u5BB9\u5DEE:"Background tolerance","\u5DF2\u878D\u5408\u6B63\u9762\u548C\u4FA7\u9762\u8F6E\u5ED3\u3002":"Front and side outlines combined.","\u5F53\u524D\u89D2\u5EA6\u8F6E\u5ED3\u4E0D\u591F\u6E05\u6670\u3002":"This angle has an unclear outline.","\u6B63\u9762\u5FC5\u9700\uFF0C\u4FA7\u9762\u548C\u80CC\u9762\u53EF\u9009\u3002\u8F6E\u5ED3\u6A21\u578B\u4F1A\u878D\u5408\u4E0D\u540C\u89D2\u5EA6\uFF1B\u7ED3\u6784\u6A21\u677F\u6309\u5C3A\u5BF8\u548C\u7167\u7247\u8FD1\u4F3C\u3002":"Front required; side and back optional. Outline models combine views; templates approximate the structure and dimensions.",\u5706\u5F62\u5355\u67F1\u684C:"Round pedestal table",\u5F00\u653E\u5F0F\u4E09\u5C42\u6401\u67B6:"Open three-tier shelf",\u65E0\u9760\u80CC\u51F3:"Backless stool",\u88C1\u526A\u7167\u7247:"Crop photo",\u53D6\u6D88\u88C1\u526A:"Cancel crop",\u6062\u590D\u6574\u5F20\u7167\u7247:"Use full photo",\u62CD\u4E0B\u7167\u7247:"Take snapshot",\u53D6\u6D88\u62CD\u7167:"Close camera","\u65E0\u6CD5\u4F7F\u7528\u6444\u50CF\u5934\u3002\u8BF7\u5141\u8BB8\u76F8\u673A\u6743\u9650\u6216\u9009\u62E9\u56FE\u7247\u3002":"Camera unavailable. Allow camera access or choose an image.","\u5728\u7167\u7247\u4E0A\u62D6\u51FA\u4E00\u4E2A\u6846\uFF0C\u53EA\u4FDD\u7559\u8981\u5EFA\u6A21\u7684\u7269\u54C1\u3002":"Drag a rectangle over the item to crop the photo.",\u4ECE\u7167\u7247\u6DFB\u52A0\u7269\u54C1:"Add from a photo","\uFF0B \u7167\u7247\u7269\u54C1":"\uFF0B Photo item",\u62CD\u7167:"Take photo",\u9009\u62E9\u56FE\u7247:"Choose image",\u6B63\u9762\u8F6E\u5ED3:"Extrude a silhouette","\u82B1\u74F6 / \u65CB\u8F6C\u4F53":"Vase / turned object",\u76D2\u72B6\u7269\u54C1:"Box-shaped object",\u4E3B\u4F53\u989C\u8272:"Body colour","\u62CD\u7167\u3001\u9009\u56FE\u6216\u62D6\u5165\u5546\u54C1\u7167\u3002\u7167\u7247\u53EA\u5728\u672C\u673A\u5904\u7406\u3002":"Take or drop a product photo, or choose an image. Photos stay on your device.","\u70B9\u7167\u7247\u53D6\u8272\uFF0C\u62D6\u52A8\u6A21\u578B\u67E5\u770B\u4FA7\u9762\u548C\u80CC\u9762\u3002":"Tap the photo to sample a colour. Drag the model to see the sides and back.",\u653E\u8FDB\u623F\u95F4:"Place in room",\u7269\u54C1\u7C7B\u578B:"Object type","\u5DE6\u53F3\u5BBD cm":"Width (cm)","\u524D\u540E\u6DF1 cm":"Depth (cm)","\u603B\u9AD8 cm":"Height (cm)","\u5C3A\u5BF8\u6309\u6700\u5BBD\u3001\u6700\u6DF1\u3001\u6700\u9AD8\u5904\u586B\u5199\u3002\u7167\u7247\u63D0\u4F9B\u989C\u8272\u6216\u8F6E\u5ED3\uFF0C\u80CC\u9762\u6309\u6240\u9009\u7ED3\u6784\u8FD1\u4F3C\u3002":"Enter the maximum width, depth and height. The photo supplies colour or outline; the chosen shape approximates the back.","\u65CB\u8F6C\u6A21\u578B\uFF0C\u6216\u4F7F\u7528\u65B9\u5411\u952E":"Rotate model or use the arrow keys","\u672A\u53D6\u5F97\u6E05\u6670\u8F6E\u5ED3\uFF0C\u8BF7\u6362\u7EAF\u8272\u80CC\u666F\u6B63\u9762\u7167\u6216\u9009\u62E9\u7ED3\u6784\u6A21\u677F\u3002":"No clear outline found. Try a front photo on a plain background or choose a furniture template.","\u8BF7\u8F93\u5165 0.1 \u81F3 2000 \u5398\u7C73\u7684\u5C3A\u5BF8\u3002":"Enter dimensions between 0.1 and 2000 cm.","\u9884\u89C8\u4F7F\u7528\u7167\u7247\u7684\u6B63\u9762\u8F6E\u5ED3\u3002":"The preview uses the front outline from your photo.","\u9884\u89C8\u4F7F\u7528\u6240\u9009\u7ED3\u6784\u548C\u7167\u7247\u53D6\u8272\u3002":"The preview uses the chosen structure and a colour from your photo.","\u6B63\u5728\u8BFB\u53D6\u7167\u7247\u2026":"Reading photo\u2026","\u65E0\u6CD5\u89E3\u7801\u56FE\u7247\uFF0C\u8BF7\u9009\u62E9 JPG\u3001PNG \u6216 WebP\u3002":"Cannot decode this image. Choose a JPG, PNG or WebP.",\u7A97\u8FB9\u68B3\u5986\u53F0:"Window dressing table",\u68B3\u5986\u53F0\u955C\u4E0E\u5E95\u5EA7:"Vanity mirror with organiser",\u68B3\u5986\u6905:"Vanity chair",\u70B9\u51FB\u9009\u62E9:"Click to select","\u4FDD\u5B58\u8FD9\u6B21\u4FEE\u6539\uFF1F":"Save this change?","\u4FDD\u5B58\u5728\u5F53\u524D\u6D4F\u89C8\u5668\uFF0C\u4E0B\u6B21\u6253\u5F00\u53EF\u4EE5\u7EE7\u7EED\u7F16\u8F91\u3002":"Save in this browser to continue editing next time.",\u4FDD\u5B58\u4FEE\u6539:"Save change",\u653E\u5F03\u8FD9\u6B21\u4FEE\u6539:"Discard change",\u8E72\u4E0B:"Crouch",\u7AD9\u8D77:"Stand",\u8DF3\u8DC3:"Jump",\u6253\u5F00\u67DC\u95E8:"Open cabinet",\u5173\u4E0A\u67DC\u95E8:"Close cabinet","\u70B9\u51FB\u9009\u9762\uFF0C\u62D6\u52A8\u7BAD\u5934\u62C9\u4F38":"Select a face, then drag its arrow",\u6B64\u9762\u56FA\u5B9A\u5728\u5B89\u88C5\u9762\u4E0A:"This face is anchored",\u62D6\u52A8\u7BAD\u5934\u62C9\u4F38\u6B64\u9762:"Drag the arrow to resize this face","\u5411\u4E0A\u62D6\u52A8\u62C9\u957F\uFF0C\u5411\u4E0B\u62D6\u52A8\u7F29\u77ED":"Drag up to extend or down to shorten",\u623F\u95E8\u4E2D\u67F1\u798F\u5B57:"Room-door Fu sign",\u5165\u6237\u94C1\u95E8\u798F\u5B57:"Entry gate Fu sign",\u94C1\u95E8\u5DE6\u5BF9\u8054:"Left gate couplet",\u94C1\u95E8\u53F3\u5BF9\u8054:"Right gate couplet",\u53D6\u4E0B\u5E76\u6536\u7EB3:"Take down and store",\u7269\u54C1\u6E05\u5355:"Object list",\u6E05\u5355:"List",\u7F16\u8F91\u5DE5\u5177:"Editor tools",\u5207\u6362\u5230\u65E5\u95F4:"Switch to day",\u5207\u6362\u5230\u591C\u95F4:"Switch to night",\u8FDB\u5165\u5168\u5C4F:"Enter fullscreen",\u9000\u51FA\u5168\u5C4F:"Exit fullscreen",\u7269\u54C1:"Objects",\u5C5E\u6027:"Details",\u79FB\u52A8\u6447\u6746:"Movement joystick",\u6536\u8D77\u7269\u54C1:"Close object tray",\u6F2B\u6E38\u5DE5\u5177:"Walk tools",\u89C6\u56FE\u4E0E\u8BBE\u7F6E:"Views and settings",\u53D6\u6D88\u9009\u62E9:"Clear selection",\u9F20\u6807\u73AF\u89C6:"Mouse look",\u6253\u5F00\u7535\u89C6:"Turn on TV",\u5173\u95ED\u7535\u89C6:"Turn off TV","\u79FB\u52A8\u9F20\u6807\u73AF\u89C6\uFF0CEsc \u9000\u51FA":"Move the mouse to look around. Esc releases it.",\u6309\u4F4F\u753B\u9762\u62D6\u52A8\u5373\u53EF\u73AF\u89C6:"Drag the scene to look around.","WASD \u79FB\u52A8 \xB7 \u9F20\u6807\u62D6\u52A8\u73AF\u89C6":"WASD to move \xB7 drag to look around","\u8F7B\u70B9\u9009\u62E9\uFF0C\u518D\u62D6\u52A8\u79FB\u52A8":"Tap to select, then drag to move",\u56FE\u5C42:"Layers",\u623F\u95F4:"Room",\u6DFB\u52A0:"Add",\u5899\u4F53:"Walls",\u534A\u900F\u660E\u5929\u82B1\u677F:"Translucent ceilings",\u9876\u706F\u4E0E\u4E2D\u5FC3\u7EBF:"Ceiling lights and diagonals",\u6DFB\u52A0\u5438\u9876\u706F:"Add ceiling light","\uFF0B \u6DFB\u52A0\u5438\u9876\u706F":"\uFF0B Add ceiling light",\u5BF9\u9F50\u623F\u95F4\u4E2D\u5FC3:"Center in room",\u52FE\u9009:"Select",\u53EF\u89C1:"Visible",\u4FDD\u7559\u6446\u653E\u4F4D\u7F6E:"Keep placement",\u79FB\u5165\u6536\u7EB3\u7BB1:"Move to storage",\u53EF\u4EE5\u91CD\u65B0\u653E\u5165\u5176\u4ED6\u623F\u95F4:"Place it again in any room",\u5220\u9664\u7269\u54C1:"Delete object",\u6062\u590D\u539F\u8272:"Reset color",\u74F7\u767D:"Porcelain",\u6C99\u7C73:"Sand",\u6696\u6728:"Oak",\u80E1\u6843:"Walnut",\u82D4\u7EFF:"Moss",\u77F3\u58A8:"Graphite","\u52FE\u9009\u6E05\u5355\u53F3\u4FA7\u53EF\u589E\u51CF\u7269\u54C1\u3002":"Use the checkboxes to change the selection.","\u7A97\u5E18\u56FA\u5B9A\u5728\u7A97\u8F68\u4E0A\uFF0C\u8BF7\u5148\u53D6\u6D88\u52FE\u9009\u7A97\u5E18":"Deselect the fixed curtains to move the other objects.",\u6F2B\u6E38\u63A7\u5236:"Walk controls",\u8F6C\u5411:"Turn",\u79FB\u52A8:"Move",\u5411\u5DE6\u8F6C:"Turn left",\u5411\u53F3\u8F6C:"Turn right",\u5411\u5DE6\u5E73\u79FB:"Step left",\u5411\u53F3\u5E73\u79FB:"Step right","\u65B9\u5411\u952E\u79FB\u52A8 \xB7 A / D \u8F6C\u5411 \xB7 \u5411\u4E0A\u62D6\u52A8\u62AC\u5934":"Arrows to move \xB7 A / D to turn \xB7 Drag up to look up",\u62D6\u52A8\u5730\u6BEF:"Drag rug",\u5408\u4E0A\u7A97\u5E18:"Close curtain",\u62C9\u5F00\u7A97\u5E18:"Open curtain",\u5DF2\u62C9\u5F00:"Open",\u5DF2\u5408\u4E0A:"Closed",\u5BA2\u5385\u7A97\u5E18:"Living room curtain",\u5367\u5BA4\u7A97\u5E18:"Bedroom curtain",\u8863\u5E3D\u95F4\u7A97\u5E18:"Dressing room curtain",\u684C\u9762:"Tabletop",\u4E0A\u5C42\u6401\u677F:"Raised shelf",\u653E\u5230:"Place on ",\u7269\u54C1\u78B0\u5230\u4E0A\u5C42\u6401\u677F:"Object intersects the shelf above","\u91CD\u505A Ctrl+Y / Ctrl+Shift+Z":"Redo Ctrl+Y / Ctrl+Shift+Z",\u767D\u5149\u4E3B\u706F:"Main lights",\u53EA\u7559\u6696\u5149\u5C0F\u706F:"Warm lamps only",\u7A7A\u95F4:"Spaces",\u5BB6\u5C45\u5E03\u5C40\u5DE5\u4F5C\u5BA4:"Home layout studio",\u5207\u6362\u754C\u9762\u8BED\u8A00:"Switch language",\u53CC\u51FB\u4FEE\u6539\u65B9\u6848\u540D\u79F0:"Double-click to rename",\u4ECE\u6237\u578B\u56FE\u5EFA\u7ACB\u65B0\u7A7A\u95F4:"Create from a floor plan","\uFF0B \u5BFC\u5165\u6237\u578B":"\uFF0B Floor plan",\u67E5\u770B\u533A\u57DF:"Rooms",\u9009\u62E9\u623F\u95F4:"Choose a room",\u623F\u95F4\u7269\u54C1:"Room objects",\u64A4\u9500:"Undo",\u91CD\u505A:"Redo","\u64A4\u9500 Ctrl+Z":"Undo Ctrl+Z","\u91CD\u505A Ctrl+Shift+Z":"Redo Ctrl+Shift+Z","\uFF0B \u6DFB\u52A0\u7269\u54C1":"\uFF0B Add object","\uFF0B \u7269\u54C1":"\uFF0B Add","3D \u9E1F\u77B0":"3D view","2D \u5E73\u9762":"Floor plan",\u5BA4\u5185\u4F53\u9A8C:"Walkthrough",\u6D4B\u8DDD:"Measure",\u7F29\u5C0F:"Zoom out",\u653E\u5927:"Zoom in",\u5F52\u4F4D:"Recenter",\u524D\u8FDB:"Forward",\u5411\u5DE6:"Left",\u540E\u9000:"Back",\u5411\u53F3:"Right",\u706F\u5149:"Lights",\u5173\u95ED:"Close",\u8BBE\u7F6E:"Settings",\u65B9\u6848\u540D\u79F0:"Plan name",\u6211\u7684\u7B2C\u4E00\u5957\u65B9\u6848:"My first plan","\u539F\u59CB\u5E03\u5C40 \xB7 \u526F\u672C":"Original layout \xB7 Copy",\u5168\u5C4B:"Whole home",\u5BA2\u5385:"Living room",\u5367\u5BA4:"Bedroom",\u8D70\u5ECA:"Hallway",\u8863\u5E3D\u95F4:"Dressing room",\u53A8\u623F:"Kitchen",\u536B\u751F\u95F4:"Bathroom","\u2600 \u65E5\u95F4":"\u2600 Day","\u263E \u591C\u95F4":"\u263E Night",\u62D6\u52A8\u73AF\u89C6:"Drag to look around",\u957F\u6309\u7269\u54C1\u79FB\u52A8:"Hold an object to move","\u62D6\u52A8\u7269\u54C1\u79FB\u52A8 \xB7 \u62D6\u52A8\u7A7A\u767D\u5904\u65CB\u8F6C":"Drag objects to move \xB7 Drag empty space to orbit",\u5168\u90E8\u5206\u7C7B:"All categories",\u7ED3\u675F\u591A\u9009:"Done",\u5168\u9009:"Select all",\u5DF2\u9690\u85CF:"Hidden",\u5F00:"On",\u5173:"Off","\u8FD9\u4E2A\u623F\u95F4\u8FD8\u6CA1\u6709\u5BB6\u5177\u3002":"No objects in this view.",\u6536\u7EB3\u7BB1:"Storage",\u5DF2\u9009\u62E9:"Selected","\u70B9\u6E05\u5355\u4E2D\u7684\u7269\u54C1\u53EF\u589E\u51CF\u9009\u62E9\u3002":"Tap objects in the list to change your selection.",\u9690\u85CF:"Hide",\u663E\u793A:"Show",\u7EDF\u4E00\u989C\u8272:"Group colour","\u5E73\u79FB X\uFF08cm\uFF09":"Shift X (cm)","\u5E73\u79FB Z\uFF08cm\uFF09":"Shift Z (cm)",\u5E94\u7528\u5E73\u79FB:"Apply offset",\u5220\u9664\u6240\u9009:"Delete selected",\u5220\u9664\u6240\u9009\u7269\u54C1:"Delete selected objects",\u5C06\u79FB\u9664:"Remove","\u4EF6\u7269\u54C1\uFF0C\u53EF\u64A4\u9500\u3002":"objects. You can undo this.",\u53D6\u6D88:"Cancel",\u786E\u8BA4\u5220\u9664:"Confirm deletion","\u5DF2\u6536\u7EB3\uFF0C\u53EF\u4EE5\u9009\u62E9\u5176\u4ED6\u623F\u95F4\u91CD\u65B0\u52A0\u5165":"Stored. Choose a room to place it again.","\u5DF2\u79FB\u9664\uFF0C\u53EF\u64A4\u9500":"Removed. Undo is available.",\u526F\u672C:"Copy",\u81EA\u9009\u989C\u8272:"Choose colour",\u7269\u54C1\u989C\u8272:"Object colour",\u5173\u706F:"Switch off",\u5F00\u706F:"Switch on",\u6696\u5149:"Warm",\u767D\u5149:"White",\u53F0\u9762:"Surface",\u5899\u9762:"Wall",\u5730\u9762:"Floor",\u5929\u82B1\u677F:"Ceiling","\u5C3A\u5BF8\u5E94\u5728 0.1 \u81F3 2000 \u5398\u7C73\u4E4B\u95F4":"Use dimensions between 0.1 and 2,000 cm.","\u957F cm":"Length cm","\u5BBD cm":"Width cm","\u9AD8 cm":"Height cm",\u9501\u5B9A\u6BD4\u4F8B:"Lock proportions",\u6574\u4F53\u7F29\u653E:"Scale","\u65CB\u8F6C\u89D2\u5EA6 \xB0":"Rotation \xB0","\u5E95\u8FB9\u79BB\u5730 cm":"Height above floor (cm)","\u623F\u5185 X\uFF08cm\uFF09":"Room X (cm)","\u623F\u5185 Z\uFF08cm\uFF09":"Room Z (cm)",\u663E\u793A\u7269\u54C1:"Show object",\u9690\u85CF\u7269\u54C1:"Hide object",\u6240\u9009\u4F4D\u7F6E\u6CA1\u6709\u8DB3\u591F\u7A7A\u95F4:"Insufficient space at this location.",\u653E\u7F6E\u9762:"Place on",\u6536\u8D77\u6765:"Store",\u590D\u5236:"Duplicate",\u79FB\u9664:"Remove","\u623F\u95F4\u6CA1\u6709\u8DB3\u591F\u7A7A\u95F4\uFF0C\u7269\u54C1\u5DF2\u653E\u5165\u6536\u7EB3\u7BB1\uFF0C\u53EF\u8C03\u5C0F\u540E\u52A0\u5165":"No space. The item is in storage; try a smaller size.","\u6536\u8D77\u6765\u7684\u5BB6\u5177\u4F1A\u51FA\u73B0\u5728\u8FD9\u91CC\u3002\u9009\u62E9\u76EE\u6807\u623F\u95F4\u5C31\u80FD\u91CD\u65B0\u6446\u653E\u3002":"Stored objects appear here. Choose a room to place them again.",\u52A0\u5165\u65F6\u7F29\u653E\u767E\u5206\u6BD4:"Scale on placement (%)","\u8BF7\u586B\u5199 1\u2013500% \u7F29\u653E\u6BD4\u4F8B":"Enter a scale from 1 to 500%.","\u76EE\u6807\u623F\u95F4\u7A7A\u95F4\u4E0D\u8DB3\uFF0C\u53EF\u7F29\u5C0F\u6216\u9009\u62E9\u5176\u4ED6\u623F\u95F4":"Not enough space. Reduce the size or choose another room.",\u52A0\u5165:"Place",\u6DFB\u52A0\u7269\u54C1:"Add object",\u52A0\u5165\u623F\u95F4:"Destination room",\u7269\u54C1\u5206\u7C7B:"Category",\u7528\u4EA7\u54C1\u7167\u7247\u751F\u6210\u6A21\u578B:"Model from a photo",\u7167\u7247\u7269\u54C1:"Photo object","\u9009\u62E9\u6216\u62D6\u5165\u6B63\u9762\u4EA7\u54C1\u7167\u3002\u6B63\u9762\u8F6E\u5ED3\u548C\u989C\u8272\u53D6\u81EA\u7167\u7247\uFF0C\u539A\u5EA6\u6309\u8F93\u5165\u503C\u5411\u540E\u5EF6\u4F38\u3002":"Select or drop a front photo. Its outline and colour define the front; enter the depth.","\u7167\u7247\u751F\u6210\u8FD1\u4F3C 3D":"Approximate 3D from a photo",\u7269\u54C1\u540D\u79F0:"Object name",\u7528\u9014\u4E0E\u5B89\u88C5\u65B9\u5F0F:"Type and mounting","\u5355\u5F20\u7167\u7247\u770B\u4E0D\u5230\u80CC\u9762\u3002\u8BF7\u7528\u6700\u5927\u5916\u5305\u5C3A\u5BF8\u6821\u51C6\u6BD4\u4F8B\u3002":"Enter the overall dimensions to calibrate the unseen depth.",\u751F\u6210\u5E76\u52A0\u5165:"Generate and place",\u8BF7\u5148\u9009\u62E9\u4EA7\u54C1\u7167\u7247:"Choose a product photo first.",\u8BF7\u68C0\u67E5\u957F\u5BBD\u9AD8:"Check all three dimensions.",\u72EC\u7ACB\u706F\u5149:"Individual lights","\u5728\u5E73\u9762\u4E0A\u4F9D\u6B21\u70B9\u4E24\u4E2A\u4F4D\u7F6E\uFF0C\u6D4B\u91CF\u6C34\u5E73\u8DDD\u79BB":"Select two points to measure their horizontal distance.",\u6211\u7684\u6237\u578B:"My floor plan",\u65B0\u623F\u95F4:"New room",\u53F3\u4FA7:"Right",\u5DE6\u4FA7:"Left",\u4E0A\u65B9:"Above",\u4E0B\u65B9:"Below",\u8BF7\u586B\u5199\u6709\u6548\u7684\u623F\u95F4\u5C3A\u5BF8:"Enter valid room dimensions.","\u6700\u591A\u652F\u6301 60 \u4E2A\u623F\u95F4":"Up to 60 rooms are supported.",\u623F\u95F4\u8D85\u51FA\u753B\u5E03\u8303\u56F4:"The room extends outside the drawing area.","\u623F\u95F4\u91CD\u53E0\uFF0C\u8BF7\u6362\u4E00\u4FA7":"Rooms overlap. Choose another side.",\u6DFB\u52A0\u76F8\u90BB\u623F\u95F4:"Add adjacent room",\u65B0\u5EFA\u7A7A\u767D\u6237\u578B:"Start an empty plan",\u76F8\u90BB\u623F\u95F4:"Next to",\u65B9\u5411:"Side",\u623F\u95F4\u540D\u79F0:"Room name","\u5BBD\uFF08\u7C73\uFF09":"Width (m)","\u6DF1\uFF08\u7C73\uFF09":"Depth (m)","\u9AD8\uFF08\u7C73\uFF09":"Height (m)",\u5EFA\u7ACB\u623F\u95F4:"Create room","\u5BFC\u5165\u5E73\u9762\u56FE\u4F1A\u81EA\u52A8\u8BC6\u522B\u5C01\u95ED\u7684\u77E9\u5F62\u623F\u95F4\uFF0C\u4E5F\u53EF\u5728\u56FE\u4E0A\u62D6\u52A8\u6846\u9009\u3002":"Closed rectangular rooms are detected automatically. Drag to outline more rooms.",\u6846\u9009\u623F\u95F4:"Outline room",\u70B9\u5899\u6807\u95E8:"Mark a door",\u70B9\u5899\u6807\u7A97:"Mark a window",\u8BF7\u70B9\u5728\u623F\u95F4\u8FB9\u7EBF\u4E0A:"Tap a room edge.","\u5F00\u53E3\u5BBD\u5EA6\u53EF\u586B 12 \u81F3 500 \u5398\u7C73":"Opening width must be 12\u2013500 cm.",\u95E8:"D",\u7A97:"W","\u8BF7\u5728\u56FE\u4E0A\u62D6\u51FA\u6BCF\u4E2A\u623F\u95F4\u7684\u5185\u8FB9\u754C\u3002":"Drag along each room's inside edges.","\u8BF7\u6807\u51FA 1 \u5230 60 \u4E2A\u623F\u95F4":"Mark between 1 and 60 rooms.",\u8BF7\u586B\u5199\u6709\u6548\u7684\u5BBD\u5EA6\u548C\u5C42\u9AD8:"Enter a valid width and ceiling height.","\u6237\u578B\u5DF2\u751F\u6210\uFF0C\u53EF\u4EE5\u5F00\u59CB\u6DFB\u52A0\u5BB6\u5177":"Floor plan created. You can add furniture.",\u4ECE\u6237\u578B\u56FE\u751F\u6210\u7A7A\u95F4:"Generate rooms from a plan",\u753B\u56FE\u5DE5\u5177:"Drawing tool","\u95E8\u7A97\u5BBD cm":"Opening width (cm)","\u6240\u6709\u623F\u95F4\u6700\u5DE6\u5230\u6700\u53F3\u7684\u5B9E\u9645\u5BBD\u5EA6\uFF08\u7C73\uFF09":"Overall width across all rooms (m)","\u5C42\u9AD8\uFF08\u7C73\uFF09":"Ceiling height (m)","\u8981\u52A0\u95E8\u7A97\uFF0C\u9009\u5BF9\u5E94\u5DE5\u5177\u540E\u70B9\u5899\u3002\u518D\u70B9\u540C\u4E00\u5904\u53EF\u79FB\u9664\u3002\u5F02\u5F62\u623F\u95F4\u53EF\u5206\u6BB5\u6846\u9009\u3002":"Choose a door or window tool and tap a wall. Tap again to remove. Split irregular rooms into rectangles.","\u751F\u6210 3D \u6237\u578B":"Build 3D plan","\u65B9\u6848\u8F83\u5927\uFF0C\u8BF7\u5BFC\u51FA\u5907\u4EFD\u6587\u4EF6\u4F20\u7ED9\u53E6\u4E00\u53F0\u8BBE\u5907":"This plan is too large for a link. Transfer a backup file instead.",\u8DE8\u8BBE\u5907\u6253\u5F00\u6B64\u7248\u672C:"Open this version on another device","\u94FE\u63A5\u5305\u542B\u6B64\u523B\u7684\u65B9\u6848\u526F\u672C\u3002\u62FF\u5230\u94FE\u63A5\u7684\u4EBA\u53EF\u4EE5\u67E5\u770B\uFF0C\u4E4B\u540E\u7684\u4FEE\u6539\u5206\u522B\u4FDD\u5B58\u5728\u5404\u81EA\u8BBE\u5907\u3002":"The link contains a copy. Anyone with it can view the layout. Later changes stay on each device.",\u590D\u5236\u94FE\u63A5:"Copy link",\u5DF2\u590D\u5236\u65B9\u6848\u94FE\u63A5:"Link copied.","\u5DF2\u9009\u4E2D\uFF0C\u53EF\u624B\u52A8\u590D\u5236":"Selected. Copy the link manually.",\u6B64\u6D4F\u89C8\u5668\u8BF7\u4F7F\u7528\u5BFC\u51FA\u5907\u4EFD\u5728\u8BBE\u5907\u95F4\u4F20\u9012\u65B9\u6848:"Use a backup file to transfer plans in this browser.",\u65B9\u6848\u4E0E\u5206\u4EAB:"Saved plans and sharing","\u5907\u4EFD\u8D85\u8FC7 3 MB":"Backup exceeds 3 MB.","\u65E0\u6CD5\u8BC6\u522B\u8FD9\u4E2A Cozy Room \u5907\u4EFD":"Unrecognised Cozy Room backup.",\u5DF2\u5BFC\u5165\u4E3A\u72EC\u7ACB\u65B9\u6848:"Imported as a separate plan.",\u5F53\u524D:"Current",\u6253\u5F00:"Open",\u53E6\u5B58\u4E3A\u526F\u672C:"Save a copy",\u8DE8\u8BBE\u5907\u94FE\u63A5:"Share plan link",\u4ECE\u539F\u59CB\u793A\u4F8B\u65B0\u5EFA:"New from example",\u624B\u673A\u626B\u7801\u6253\u5F00\u5DE5\u4F5C\u5BA4:"Open on a phone",\u5DE5\u4F5C\u5BA4\u7F51\u5740\u4E8C\u7EF4\u7801:"Studio QR code","\u7528\u76F8\u673A\u626B\u7801\u6253\u5F00\u516C\u5F00\u793A\u4F8B\u3002\u5F53\u524D\u5E03\u5C40\u53EF\u901A\u8FC7\u300C\u8BBE\u7F6E\u300D\u91CC\u7684\u300C\u8DE8\u8BBE\u5907\u94FE\u63A5\u300D\u5206\u4EAB\u3002":"Scan to open the example. To share your changes, use Share plan link in Settings.",\u5BFC\u5165\u6237\u578B\u56FE:"Import floor plan",\u5BFC\u5165\u5907\u4EFD:"Import backup",\u5BFC\u51FA\u5907\u4EFD:"Export backup","\u5206\u4EAB\u94FE\u63A5\u65E0\u6CD5\u8BFB\u53D6\uFF0C\u5DF2\u6253\u5F00\u5F53\u524D\u65B9\u6848":"The shared link could not be read. Your current plan is open.",\u518D\u70B9\u4E00\u4E0B\u7EC8\u70B9:"Select the second point.","\u6A21\u578B\u672A\u80FD\u6253\u5F00\u3002\u8BF7\u4F7F\u7528\u652F\u6301 WebGL 2 \u7684 Safari\u3001Edge \u6216 Chrome\uFF0C\u5237\u65B0\u91CD\u8BD5\u3002":"Could not open the model. Try refreshing in a browser with WebGL 2.","\u5BB6\u5C45\u7A7A\u95F4\uFF0C\u53EF\u8F6C\u52A8\u6216\u9009\u62E9\u5BB6\u5177":"Home layout. Rotate or select furniture.",\u62D6\u52A8\u4EE5\u65CB\u8F6C\u5BB6\u5177:"Drag to rotate the object",\u62D6\u52A8\u4EE5\u7F29\u653E\u5BB6\u5177:"Drag to scale the object",\u4E66\u684C:"Desk",\u6905\u5B50:"Chair",\u6536\u7EB3\u51F3:"Storage bench",\u6C99\u53D1:"Sofa",\u5E8A:"Bed",\u6536\u7EB3\u67DC:"Cabinet",\u5730\u6BEF:"Rug",\u76C6\u683D:"Plant",\u6302\u753B:"Wall art",\u5899\u6401\u677F:"Wall shelf",\u7A7F\u8863\u955C:"Standing mirror",\u6446\u4EF6:"Ornament",\u53F0\u706F:"Table lamp",\u843D\u5730\u706F:"Floor lamp",\u5438\u9876\u706F:"Ceiling light",\u58C1\u706F:"Wall light",\u56FA\u5B9A\u8BBE\u65BD:"Fixture",\u8BF7\u9009\u62E9\u623F\u95F4:"Select a room.",\u9AD8\u5EA6\u8D85\u8FC7\u5730\u9762\u6216\u5929\u82B1\u677F:"The object extends beyond the floor or ceiling.",\u7269\u54C1\u8D85\u51FA\u623F\u95F4\u8FB9\u754C:"The object extends outside this room.",\u8FD9\u79CD\u7269\u54C1\u4E0D\u652F\u6301\u8FD9\u4E2A\u5B89\u88C5\u9762:"This mounting surface is unsuitable.",\u8BF7\u9009\u62E9\u627F\u6258\u53F0\u9762:"Select a supporting surface.",\u7269\u54C1\u8D85\u51FA\u53F0\u9762\u8FB9\u7F18:"The object extends beyond the supporting surface.",\u8BF7\u9009\u62E9\u56FE\u7247\u6587\u4EF6:"Choose an image file.","\u8BF7\u9009\u62E9\u5C0F\u4E8E 24 MB \u7684\u56FE\u7247":"Choose an image smaller than 24 MB.","\u8F6E\u5ED3\u4E0D\u6E05\u695A\uFF0C\u8BF7\u4F7F\u7528\u80CC\u666F\u5355\u7EAF\u3001\u8FB9\u7F18\u6E05\u695A\u7684\u6B63\u9762\u7167\u7247":"Use a clear front photo with a plain background.",\u5EA7\u5367:"Seating & beds",\u684C\u53F0:"Tables",\u6536\u7EB3:"Storage furniture",\u706F\u5177:"Lighting",\u7535\u5668:"Equipment",\u88C5\u9970\u4E0E\u7EC7\u7269:"Decor & textiles",\u6302\u5899\u7269\u54C1\u53EA\u80FD\u6CBF\u5899\u79FB\u52A8:"Wall-mounted objects can only move along the wall.","\u6D4F\u89C8\u5668\u4FDD\u5B58\u7A7A\u95F4\u4E0D\u8DB3\uFF0C\u8BF7\u5728\u300C\u8BBE\u7F6E\u300D\u5BFC\u51FA\u5907\u4EFD":"Storage is full. Export a backup in Settings.",\u6C34\u69FD\u67DC:"Sink cabinet",\u70F9\u996A\u53F0:"Cooktop counter",\u9ED1\u8272\u5355\u7076:"Induction hob",\u767D\u53F0\u9762\u4E0E\u62BD\u5C49:"Counter and drawers",\u6EDA\u7B52\u6D17\u8863\u673A:"Washing machine",\u77F3\u58A8\u8272\u53CC\u95E8\u51B0\u7BB1:"Graphite refrigerator",\u7EFF\u841D:"Pothos",\u6C34\u69FD\u4E0E\u6D17\u8863\u673A\u524D\u7684\u82B1\u7816\u7EB9\u57AB:"Patterned kitchen mat",\u6728\u7EB9\u540A\u67DC:"Wall cabinet",\u4E0D\u9508\u94A2\u62BD\u6CB9\u70DF\u673A:"Extractor hood",\u6D45\u7070\u6728\u7EB9\u540A\u67DC:"Grey wall cabinet",\u77ED\u540A\u67DC:"Short wall cabinet",\u95E8\u4FA7\u9519\u5C42\u6728\u6401\u677F:"Staggered wall shelves",\u53CC\u683C\u5F00\u653E\u8863\u67DC:"Open wardrobe",\u767D\u8272\u7535\u8111\u684C:"White desk",\u5F27\u9762\u5BBD\u5C4F:"Curved monitor",\u7070\u6846\u9ED1\u80CC\u5DE5\u4F5C\u6905:"Mesh office chair",\u72EC\u7ACB\u6302\u8863\u67B6:"Garment rack",\u5706\u89D2\u7A7F\u8863\u955C:"Full-length mirror",\u7A97\u4E0B\u7070\u8272\u4F4E\u5EA7:"Window bench",\u7A97\u8FB9\u7A84\u6536\u7EB3\u67B6:"Window rack",\u95E8\u4E0A\u6D45\u6728\u540A\u67DC:"Overdoor cabinet",\u5E8A\u4E0E\u6DF1\u7070\u8F6F\u5305\u5E8A\u5934:"Bed with upholstered headboard",\u95E8\u8FB9\u6DF1\u6728\u8272\u9AD8\u67DC:"Tall wood cabinet",\u7A97\u8FB9\u767D\u8272\u53F0\u9762:"Window desk",\u9ED1\u5E95\u5E03\u7F69\u53F0\u706F:"Fabric table lamp",\u684C\u4E0A\u5C0F\u98CE\u6247:"Desk fan",\u53F3\u5899\u7A84\u4E66\u67B6:"Wall bookshelf",\u7A97\u65C1\u5E26\u6846\u7167\u7247\u677F:"Framed pinboard",\u53F3\u5899\u6D77\u62A5\u62FC\u8D34:"Poster collage",\u7F16\u7EC7\u5730\u6BEF:"Woven rug",\u9ED1\u8272\u7535\u89C6\u67B6:"TV stand",\u5E73\u677F\u7535\u89C6:"Flat-screen TV",\u5BA2\u5385\u767D\u684C:"Living room desk",\u684C\u9762\u663E\u793A\u5668:"Desktop monitor",\u5BA2\u5385\u952E\u76D8\u4E0E\u9F20\u6807:"Living room keyboard and mouse",\u5DE5\u4F5C\u684C\u952E\u9F20\u4E0E\u684C\u57AB:"Workstation keyboard, mouse and mat",\u684C\u4E0B\u7535\u8111\u4E3B\u673A:"Desktop computer tower",\u7B14\u8BB0\u672C\u659C\u6258:"Laptop stand",\u58C1\u6302\u5F0F\u70ED\u6C34\u5668:"Wall-mounted water heater",\u6392\u6C14\u7A97\u65C1\u8F6C\u89D2\u540A\u67DC:"Corner cupboard beside extractor",\u7076\u4E0B\u6536\u7EB3\u7BB1:"Storage bin under hob",\u9ED1\u5C4F\u4E0E\u7A84\u67B6:"TV and stand",\u7535\u5B50\u7434:"Digital piano",\u7434\u51F3:"Piano bench",\u767D\u8272\u7535\u8111\u684C\u53CA\u663E\u793A\u5668:"Desk and monitor",\u7A97\u4E0B\u4F4E\u6C99\u53D1:"Window sofa",\u6DF1\u6728\u8272\u5706\u5934\u8FB9\u684C:"Wood console table",\u767D\u8272\u7ACB\u5F0F\u7535\u5668:"Freestanding appliance",\u767D\u7F69\u843D\u5730\u706F:"White floor lamp",\u6536\u7EB3\u67B6\u53CA\u84DD\u8272\u62BD\u76D2:"Rack with blue bins",\u7A84\u6536\u7EB3\u67B6:"Narrow rack",\u767D\u8272\u6536\u7EB3\u51F3:"White storage bench",\u8FB9\u684C\u4E0A\u7684\u7EFF\u690D:"Console plant",\u6D45\u7070\u5730\u57AB:"Grey bath mat",\u53CC\u95E8\u5730\u67DC:"Vanity cabinet",\u7070\u7816\u5730\u53F0:"Shower base",\u767D\u74F7\u9A6C\u6876:"Toilet",\u767D\u8272\u811A\u8E0F\u51F3:"Step stool",\u94DD\u6846\u73BB\u7483\u9694\u65AD:"Shower screen"},Sg="zh";try{localStorage.getItem("roomloom.language")==="en"&&(Sg="en")}catch{}function qt(i){if(Sg==="zh"||typeof i!="string"||!i)return i;if(Object.hasOwn(ph,i))return ph[i];let e=i.trim();if(ph[e])return ph[e];if(e.includes(" \xB7 "))return e.split(" \xB7 ").map(qt).join(" \xB7 ");let t=e.match(/^(.+)顶灯(?: (\d+))?$/);return t?qt(t[1])+" ceiling light"+(t[2]?" "+t[2]:""):(t=e.match(/^(\d+) 件$/))?t[1]+" items":(t=e.match(/^房间 (\d+)$/))?"Room "+t[1]:(t=e.match(/^已标出 (\d+) 个房间/))?t[1]+" rooms marked. Check the outlines or redraw them.":(t=e.match(/^第 (\d+) 和 (\d+) 个房间重叠/))?"Rooms "+t[1]+" and "+t[2]+" overlap.":(t=e.match(/^水平距离 ([\d.]+) 厘米/))?"Horizontal distance "+t[1]+" cm":(t=e.match(/^(碰到|放到|已加入|无法读取)\s*(.+)$/))?{\u78B0\u5230:"Overlaps ",\u653E\u5230:"Place on ",\u5DF2\u52A0\u5165:"Added to ",\u65E0\u6CD5\u8BFB\u53D6:"Could not load "}[t[1]]+qt(t[2]):(t=e.match(/^(.+) 副本$/))?qt(t[1])+" copy":i}function Tg(i,e,t,n,s){let r=new at(new yn,new Dn({side:Vt})),o=new at(new yi,new Dn({color:6666135,side:Vt,transparent:!0,opacity:.19,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));o.visible=!1;let a=new fa(new P(0,1,0),new P,.15,2649166);a.visible=!1,e.add(o,a);let c=document.createElement("button");c.className="faceArrow",c.type="button",c.hidden=!0,c.innerHTML='<svg viewBox="0 0 48 32" aria-hidden="true"><path d="M6 16h32m-10-9 10 9-10 9"/></svg>',i.append(c);let l,h,u=0,d,f,m,x,p=!1,g=()=>new P,y=new js;function M(){d=f=null,c.hidden=!0,o.visible=!1,a.visible=!1}function v(){return!!l&&!l.fixed&&!l.hidden&&!l.stored&&!l.locked}function E(C){let k=!!C&&v();k!==p&&(p=k,M(),s())}function A(C,k=0,V){let L=C?.id!==l?.id;h=V,l=C,u=k,(L||!v())&&E(!1)}function _(C,k=1/0){if(!p||!v())return null;let V=i.getBoundingClientRect(),L=new oe((C.clientX-V.left)/V.width*2-1,1-(C.clientY-V.top)/V.height*2);y.setFromCamera(L,t()),r.position.set(l.x,l.y+u+l.size[2]/2,l.z),r.scale.set(l.size[0],l.size[2],l.size[1]),r.rotation.y=(l.angle||0)*Math.PI/180,r.updateMatrixWorld(!0);let N=y.intersectObject(r)[0];if(!N||N.distance>k+.012)return null;let F=N.face.normal;return{axis:F.x?0:F.z?1:2,sign:Math.sign(F.x||F.z||F.y)}}function b(C){let k=C.clone().project(t());return new oe((1+k.x)*i.clientWidth/2,(1-k.y)*i.clientHeight/2)}function U(){let C=f||d;if(o.visible=p&&!!(l&&C),c.hidden=!p||!l||!d||!fh(l,d.axis,d.sign,h),a.visible=!c.hidden,!o.visible)return;function k(We){let It=g().fromArray(Qd(l,We.axis,We.sign)),Je=new P(l.x,l.y+u+l.size[2]/2,l.z).addScaledVector(It,l.size[We.axis]/2);return{normal:It,center:Je}}let{center:V,normal:L}=k(C);o.position.copy(V).addScaledVector(L,.002),o.quaternion.setFromUnitVectors(new P(0,0,1),L),C.axis===2?(o.rotation.set(-C.sign*Math.PI/2,0,0),o.rotateOnWorldAxis(new P(0,1,0),l.angle*Math.PI/180)):o.rotation.set(0,Math.atan2(L.x,L.z),0);let[N,F,H]=l.size;if(o.scale.set(C.axis===0?F:N,C.axis===2?F:H,1),c.hidden)return;let ne=k(d),q=t(),te=ne.center.clone().project(q);if(te.z<-1||te.z>1){c.hidden=!0,a.visible=!1;return}let ie=b(ne.center),Re=b(ne.center.clone().addScaledVector(ne.normal,.02)).sub(ie).multiplyScalar(50),$e=g().setFromMatrixColumn(q.matrixWorld,0),j=b(ne.center.clone().addScaledVector($e,.02)).distanceTo(ie)*50;a.position.copy(ne.center),a.setDirection(ne.normal);let pe=Math.min(.6,27/Math.max(1,j));a.setLength(pe,pe*.28,pe*.17);let Ae=Re.length()<j*.2,Ge=Ae?new oe(0,-1):Re.clone().normalize();x={direction:Ge,pixelsPerMetre:Ae?j:Math.max(j*.25,Re.length())};let ye=ie.addScaledVector(Ge,27);c.style.left=ye.x+"px",c.style.top=ye.y+"px",c.style.setProperty("--angle",Math.atan2(Ge.y,Ge.x)+"rad"),c.title=c.ariaLabel=qt(Ae?"\u5411\u4E0A\u62D6\u52A8\u62C9\u957F\uFF0C\u5411\u4E0B\u62D6\u52A8\u7F29\u77ED":"\u62D6\u52A8\u7BAD\u5934\u62C9\u4F38\u6B64\u9762"),c.dataset.axis=d.axis,c.dataset.sign=d.sign}c.onpointerdown=C=>{!p||!d||m||C.button!==0||(C.preventDefault(),m={...x,...d,id:l.id,x:C.clientX,y:C.clientY,pointer:C.pointerId},c.setPointerCapture(C.pointerId),n("begin",l.id))},c.onpointermove=C=>{if(m?.pointer!==C.pointerId)return;let k=m,V=new oe(C.clientX-k.x,C.clientY-k.y).dot(k.direction)/Math.max(1,k.pixelsPerMetre);n("face",k.id,V,k.axis,k.sign)};function I(C,k){m?.pointer===C.pointerId&&(m=null,n(k))}return c.onpointerup=C=>I(C,"end"),c.onpointercancel=c.onlostpointercapture=C=>I(C,"cancel"),{bind:A,draw:U,pick:_,clear:M,setEnabled:E,available:v,get enabled(){return p},hover(C){p&&(C?.axis!==f?.axis||C?.sign!==f?.sign)&&(f=C,s())},choose(C){p&&(d=C,f=null,s())}}}var On=(i,e)=>({key:i,label:e}),ar=(i,e)=>e.map(([t,n],s)=>On("hinge-"+t+"-"+i+"-"+n,"\u67DC\u95E8 "+(s+1))),wg={"fixed-0":ar("fixed-0",[["neg",0],["pos",1],["neg",2]]),"fixed-4":ar("fixed-4",[["neg",0],["pos",1]]),"fixed-7":ar("fixed-7",[["pos",0],["pos",1],["pos",2],["pos",3]]),"fixed-8":ar("fixed-8",[["pos",0],["neg",1],["pos",2],["neg",3]]),"fixed-9":[On("hinge-neg-fixed-9-8","\u5DE6\u4FA7\u67DC\u95E8"),On("hinge-pos-fixed-9-7","\u4E2D\u95F4\u67DC\u95E8"),On("hinge-neg-fixed-9-6","\u53F3\u4FA7\u67DC\u95E8")],"fixed-11":ar("fixed-11",[["pos",0],["neg",1],["pos",2]]),"fixed-12":ar("fixed-12",[["pos",4],["neg",5]]),"bed-cab":ar("bed-cab",[["pos",0],["neg",1]]),"kitchen-fan-cabinet":[On("hinge-neg-kitchen-fan-cabinet-1","\u8F6C\u89D2\u67DC\u95E8")],"bath-mirror-cabinet":[On("hinge-neg-bath-mirror-cabinet-0","\u955C\u67DC")],"kitchen-fridge":[On("hinge-pos-kitchen-fridge-top","\u4E0A\u5C42\u51B0\u7BB1\u95E8"),On("hinge-pos-kitchen-fridge-bottom","\u4E0B\u5C42\u51B0\u7BB1\u95E8")],"kitchen-washer":[On("hinge-pos-kitchen-washer-0","\u6D17\u8863\u673A\u95E8")],"living-bench":[On("hinge-pos-living-bench-a","\u5DE6\u4FA7\u67DC\u95E8"),On("hinge-neg-living-bench-b","\u53F3\u4FA7\u67DC\u95E8")],"fixed-2":[On("slide-drawer-2","\u4E0A\u5C42\u62BD\u5C49"),On("slide-drawer-1","\u4E2D\u5C42\u62BD\u5C49"),On("slide-drawer-0","\u4E0B\u5C42\u62BD\u5C49")],"fixed-6":[On(co,"\u5DE6\u4FA7\u6DCB\u6D74\u95E8"),On(ho,"\u53F3\u4FA7\u6DCB\u6D74\u95E8")]};function go(i){return Object.hasOwn(wg,i?.asset)?wg[i.asset]:[]}function mh(i,e){let t=go(i);return t.find(n=>n.key===e)||t[0]}function ef(i,e){return or(i)?dh(i,e):i.doorStates?.[e]??i.open??!1}function Ag(i,e,t){return e.startsWith("slide-drawer-")?[0,0,t?-.255:0]:uo.includes(e)?Kd(e,Number(t)):null}function Eg(i,e){return e?(i==="hinge-neg-bath-mirror-cabinet-0"||i.startsWith("hinge-pos")?1:-1)*Math.PI*.43:0}function Rg(i,e){let t=mh(i,e);return t?(ef(i,t.key)?"\u5173\u4E0A":"\u6253\u5F00")+t.label:""}function Cg(i){if(or(i)){let n=i.doorStates?.["slide-shower"]??i.open;(typeof n=="boolean"||Object.hasOwn(i.doorStates||{},"slide-shower"))&&(i.doorStates={[co]:!1,[ho]:!!n,...i.doorStates},delete i.doorStates["slide-shower"],delete i.open)}let e="hinge-neg-fixed-11-3",t="hinge-pos-fixed-11-2";i.asset==="fixed-11"&&Object.hasOwn(i.doorStates||{},e)&&(i.doorStates[t]=!!(i.doorStates[t]||i.doorStates[e]),delete i.doorStates[e])}function tf(i,e){return i?mo(i)?{key:"on",label:i.on?"\u5173\u706F":"\u5F00\u706F"}:hi(i)?{key:"open",label:eg(i)}:i.curtain?{key:"open",label:i.open?"\u5408\u4E0A\u7A97\u5E18":"\u62C9\u5F00\u7A97\u5E18"}:i.asset==="living-tv-screen"?{key:"powered",label:i.powered?"\u5173\u95ED\u7535\u89C6":"\u6253\u5F00\u7535\u89C6"}:["living-monitor","closet-monitor"].includes(i.asset)?{key:"powered",label:i.powered?"\u5173\u95ED\u663E\u793A\u5668":"\u6253\u5F00\u663E\u793A\u5668"}:go(i).length?{key:"doorStates",label:Rg(i,e)}:i.cabinetDoors||i.type==="cabinet"&&!i.asset&&!i.profile&&i.photoShape!=="openShelf"?{key:"open",label:i.open?"\u5173\u4E0A\u67DC\u95E8":"\u6253\u5F00\u67DC\u95E8"}:null:null}function Na(i,e){if(e.mount!=="wall"||e.fixed)return null;let t=oh(i,e),n=ui(i,e);if(t){let u=i.items.find(m=>m.id===e.doorMount),[d,f]=Pa(u)?.d.slide?t.tangent:sh(...t.tangent,Pa(u).delta);return{x:n.x,y:n.y,z:n.z,tx:d,tz:f}}let s=i.rooms.find(u=>u.id===e.room);if(!s)return null;let[r,o,a,c]=s.bounds,l=[e.z-o,a-e.x,c-e.z,e.x-r],h=l.indexOf(Math.min(...l));return{x:e.x,y:e.y,z:e.z,tx:h%2===0?1:0,tz:h%2===0?0:1}}var Da=(i,e,t)=>Math.max(e,Math.min(t,i)),aS=(i,e)=>i[0]*e[0]+i[1]*e[1];function Pg(i,e,t,n){let s=Na(i,e);if(!s||![t,n].every(Number.isFinite))return null;let r=i.rooms.find(g=>g.id===e.room),o=oh(i,e);if(o){let{origin:g,tangent:y,normal:M,lo:v,hi:E,bottom:A,top:_}=o;if(e.size[0]>E-v||e.size[2]>_-A)return null;let b=aS([e.x-g[0],e.z-g[1]],y),U=Da(b+t,v+e.size[0]/2,E-e.size[0]/2),I=o.depth(e);return{...e,x:g[0]+U*y[0]+I*M[0],z:g[1]+U*y[1]+I*M[1],y:Da(e.y+n,A,_-e.size[2])}}let a=e.angle*Math.PI/180,[c,l,h]=e.size,u=(Math.abs(Math.cos(a))*c+Math.abs(Math.sin(a))*l)/2,d=(Math.abs(Math.sin(a))*c+Math.abs(Math.cos(a))*l)/2,[f,m,x,p]=r.bounds;return h>r.height||u*2>x-f||d*2>p-m?null:{...e,x:s.tx?Da(e.x+t,f+u,x-u):e.x,z:s.tz?Da(e.z+t,m+d,p-d):e.z,y:Da(e.y+n,0,r.height-h)}}function nf(i){let e=Math.round(i*10)/10;return(e>0?"+":"")+String(e||0)}var Jw=Math.PI/8;function Ig(i,e,t){return e>=i.left&&e<i.left+i.width*.48&&t>=i.top+i.height*.48&&t<i.top+i.height}function sf(i,e,t){let n=Math.max(1,i.width),s=Math.max(1,i.height),r=.12,o=a=>a<r?-Math.min(1,(r-a)/r):a>1-r?Math.min(1,(a-1+r)/r):0;return[o((e-i.left)/n)*.32,-o((t-i.top)/s)*.19]}var Lg={living:{eye:[.65,1.55,.73],target:[2.74,.91,1.83],width:90},bed:{eye:[1.28,1.53,-.24],target:[.68,.82,-2.12],width:82},closet:{eye:[2.27,1.53,-.23],target:[2.84,.95,-1.83],width:91},hall:{eye:[.55,1.52,3.19],target:[.58,1.1,4.92],width:76},kitchen:{eye:[.49,1.51,5.36],target:[1.68,.98,5.74],width:102},bath:{eye:[1.25,1.44,4.4],target:[2,.76,3.76],width:104}};function rf(i,e,t){if(i.kind==="sample"&&e.id==="kitchen"&&t==="low-counter")return{eye:[1.4,.78,5.98],target:[1.51,.34,5.16],width:90};if(i.kind==="sample"&&Lg[e.id])return Lg[e.id];let[n,s,r,o]=e.bounds;return{eye:[n+(r-n)*.32,Math.min(1.58,e.height*.64),o-.23],target:[r-(r-n)*.28,1.04,s+.1],width:83}}function Oa(i,e){let t=2*Math.atan(Math.tan(i*Math.PI/360)/Math.max(.25,e))*180/Math.PI;return Math.max(53,Math.min(108,t))}var Ng=4500;var of=(i,e,t)=>i+(e-i)*t,gh=(i,e,t)=>i.map((n,s)=>of(n,e[s],t)),Dg=i=>(i=Math.max(0,Math.min(1,i)),i*i*(3-2*i));function Og(i,e,t,n,s){let r=Math.max(.25,n),o=Math.max(0,Math.min(1,s));if(o===1)return{position:[...t.eye],target:[...t.target],fov:Oa(t.width,r),inside:!0};let a=Math.min(...i.map(q=>q.bounds[0])),c=Math.max(...i.map(q=>q.bounds[2])),l=Math.min(...i.map(q=>q.bounds[1])),h=Math.max(...i.map(q=>q.bounds[3])),u=(a+c)/2,d=(l+h)/2,f=c-a,m=h-l,x=r<.8?57:48,p=r<1,g=-f*(p?.1:.65),y=m*(p?.18:.05),M=Math.max(.01,Math.hypot(g,y)),v=(Math.abs(y)*f+Math.abs(g)*m)/M,E=(Math.abs(g)*f+Math.abs(y)*m)/M,A=Math.max(v*.69/r,E*.69)/Math.tan(x*Math.PI/360)+Math.max(...i.map(q=>q.height))*.65,_=[u+g,A,d+y],b=[u,.35,d],[U,I,C,k]=e.bounds,V=[t.eye[0],Math.max(e.height+1.55,4.3),t.eye[2]+.13],L=[(U+C)/2,.6,(I+k)/2],N=Oa(t.width,r),F,H,ne;if(o<=.65){let q=Dg((o-.36)/.29);F=gh(_,V,q),H=gh(b,L,q),ne=of(x,Math.max(x,65),q)}else{let q=Dg((o-.65)/.35);F=gh(V,t.eye,q),H=gh(L,t.target,q),ne=of(Math.max(x,65),N,q)}return{position:F,target:H,fov:ne,inside:F[1]<e.height-.13||o===1}}function Ug(){let i=new At;i.name="fixed-6";let e={aluminium:new Et({color:new Xe(.36625,.39676,.39157),metalness:.7,roughness:.32}),glass:new Et({color:new Xe(.41254,.6105,.57112),metalness:.04,roughness:.14,transparent:!0,opacity:.21,depthWrite:!1,side:Vt}),steel:new Et({color:new Xe(.58408,.61721,.63076),metalness:.88,roughness:.16}),seal:new Et({color:"#444b48",roughness:.82})};function t(n,s){let r=s.max.map((l,h)=>l-s.min[h]),o=s.min.map((l,h)=>(l+s.max[h])/2-Yd[h]),a=s.shape==="cylinder"?new $n(s.radius,s.radius,s.depth,32):new yn(...r),c=new at(a,e[s.material]);s.shape==="cylinder"&&(s.axis===0&&(c.rotation.z=Math.PI/2),s.axis===2&&(c.rotation.x=Math.PI/2)),c.position.set(...o),n.add(c)}for(let n of lg)t(i,n);for(let[n,s]of Object.entries(cg)){let r=new At;r.name=n,i.add(r);for(let o of s)t(r,o)}return i}function Fg(i,e,t,n,s,r){let o=i&&i.id===e&&i.panel===(t||"")&&r-i.time<=440&&r>=i.time&&Math.hypot(n-i.x,s-i.y)<=28;return{intent:o?"edit":"interact",next:o?null:{id:e,panel:t||"",x:n,y:s,time:r}}}function Bg(i,e){return-Math.atan2(Math.sin(e-i),Math.cos(e-i))*180/Math.PI}function zg(){let i=new At;i.name="bed-fan";let e=new Et({color:"#dedcd0",roughness:.57}),t=new Et({color:"#b6b9b2",roughness:.48,metalness:.22}),n=new Et({color:"#e8e8df",roughness:.48,side:Vt}),s=new Et({color:"#59635e",roughness:.57}),r=(p,g,y,M,v)=>{let E=new at(p,g);return E.position.set(y,M,v),i.add(E),E},o=(p,g,y,M,v,E=e)=>r(new $n(p,p,g,32),E,y,M,v);function a(p,g,y=85e-5,M=t){let v=new P(...p),E=new P(...g),A=E.clone().sub(v),_=v.clone().add(E).multiplyScalar(.5);r(new $n(y,y,A.length(),8),M,..._.toArray()).quaternion.setFromUnitVectors(new P(0,1,0),A.normalize())}let c=o(.059,.013,0,.0065,0);c.scale.z=1.02;let l=o(.01,.066,0,.045,-.01),h=.124,u=.027,d=-.026,f=.065,m=o(.023,.036,0,h,-.035,e);m.rotation.x=Math.PI/2;let x=o(.015,.014,0,h,.007,e);x.rotation.x=Math.PI/2;for(let p=0;p<5;p++){let g=new Ms;g.moveTo(.01,-.008),g.bezierCurveTo(.023,-.018,.052,-.015,.054,.002),g.bezierCurveTo(.056,.031,.034,.048,.018,.028),g.quadraticCurveTo(.012,.014,.01,-.008);let y=r(new Xs(g,{depth:.002,bevelEnabled:!1,curveSegments:10}),n,0,h,-.006);y.rotation.z=p*Math.PI*2/5}for(let p of[d,u]){for(let y of[f,.048,.029])r(new na(y,y===f?.0021:85e-5,8,48),t,0,h,p);for(let y=0;y<24;y++){let M=y*Math.PI/12;a([Math.cos(M)*.014,h+Math.sin(M)*.014,p],[Math.cos(M)*f,h+Math.sin(M)*f,p])}let g=o(.013,.006,0,h,p+(p>0?.003:-.003),e);g.rotation.x=Math.PI/2}for(let p=0;p<12;p++){let g=p*Math.PI/6;a([Math.cos(g)*f,h+Math.sin(g)*f,d],[Math.cos(g)*f,h+Math.sin(g)*f,u],.0012)}for(let p of[-.013,0,.013]){let g=o(.004,.002,p,.014,.034,s)}return i}function kg(i,e,t){let n=i.geometry,s=n.attributes.position,r=n.attributes.normal,o=n.index;if(!s||!r)return;let a=i.matrixWorld,c=new st().getNormalMatrix(a),l=new P,h=new P,u=new Float32Array(s.count*3),d=new Float32Array(s.count*3);for(let m=0;m<s.count;m++)l.fromBufferAttribute(s,m).applyMatrix4(a).toArray(u,m*3),h.fromBufferAttribute(r,m).applyMatrix3(c).normalize().toArray(d,m*3);let f=o?.count??s.count;for(let m=0;m<f;m+=3){let x=o?o.getX(m):m,p=o?o.getX(m+1):m+1,g=o?o.getX(m+2):m+2,y=[x,p,g].map(v=>u.subarray(v*3,v*3+3)),M=e(y);t(M,[x,p,g],y,[x,p,g].map(v=>d.subarray(v*3,v*3+3)))}}function Gg(i,e,t,n){if(!t.length)return;let s=new Pt;s.setAttribute("position",new ft(t,3)),s.setAttribute("normal",new ft(n,3)),s.computeBoundingBox(),i.add(new at(s,e))}function Hg(i){for(let[e,t]of Object.entries(ig)){let n=i.get(e);if(!n)continue;n.updateMatrixWorld(!0);let s=new Map(t.parts.map(r=>{let o=new At;return o.name=r.asset,[r.key,o]}));n.traverse(r=>{if(!r.isMesh)return;let o=new Map;kg(r,a=>{let c=Math.max(...a.map(u=>u[1])),l=a.reduce((u,d)=>u+d[2],0)/3;return e==="closet-input"&&c<=.75251&&r.material.color.r<.2?"mat":sg(e,c,l)},(a,c,l,h)=>{e==="closet-input"&&a==="mat"&&(r.geometry.boundingBox||(r.geometry.computeBoundingBox(),r.geometry.boundingBox)).min.y>.0049&&(a="keyboard");let u=t.parts.find(f=>f.key===a);if(!u)return;let d=o.get(a)||{p:[],n:[]};o.set(a,d);for(let f=0;f<3;f++)d.p.push(...l[f].map((m,x)=>m-u.origin[x])),d.n.push(...h[f])});for(let[a,c]of o)Gg(s.get(a),r.material,c.p,c.n)});for(let r of t.parts)s.get(r.key).children.length&&i.set(r.asset,s.get(r.key))}}var xh={source:[2.4945,1.935,2.894],body:[.537,.432,.24],rooms:{bed:{center:[1.2665,1.835,-3.12],window:[.475,1.565],top:2.114,bottom:1.619},closet:{center:[2.6965,1.854,-3.12],window:[2.017,2.993],top:2.133,bottom:1.638}}},af={bed:[[.802,1.682,-3.223],[1.227,2.071,-2.95]],closet:[[2.307,1.679,-3.226],[2.773,2.091,-2.964]],living:[[2.225,1.718,2.737],[2.764,2.152,3.015]]},lS=(i,e)=>i.every((t,n)=>t>=e[0][n]-2e-4&&t<=e[1][n]+2e-4);function lf(i){i.updateMatrixWorld(!0);let e=i.matrixWorld.clone().invert(),t=new P,n=new P,s=[],r=[];if(i.traverse(o=>{if(!o.isMesh)return;let a=new Xt().setFromObject(o);if(!Object.values(af).some(([u,d])=>a.intersectsBox(new Xt(new P(...u),new P(...d)))))return;let c=[],l={bed:{p:[],n:[]},closet:{p:[],n:[]}},h=0;kg(o,u=>Object.keys(af).find(d=>u.every(f=>lS(f,af[d]))),(u,d,f,m)=>{if(u==="bed"||u==="closet"){h++;return}if(c.push(...d),u==="living")for(let[x,p]of Object.entries(xh.rooms)){let g=p.center,y=xh.source,M=l[x];for(let v=0;v<3;v++){let E=f[v],A=m[v];t.set(g[0]-(E[0]-y[0]),g[1]+E[1]-y[1],g[2]-(E[2]-y[2])).applyMatrix4(e),n.set(-A[0],A[1],-A[2]).transformDirection(e),M.p.push(...t.toArray()),M.n.push(...n.toArray())}}}),h&&r.push({m:o,keep:c});for(let[u,d]of Object.entries(l))d.p.length&&s.push({room:u,material:o.material,...d})}),!s.length)return{removed:0,copied:0};for(let{m:o,keep:a}of r)o.geometry=o.geometry.clone(),o.geometry.setIndex(a),o.geometry.computeBoundingBox(),o.geometry.computeBoundingSphere();for(let o of s)Gg(i,o.material,o.p,o.n);return{removed:r.length,copied:s.length}}function Vg(i){let e=xh.rooms[i.room],t=new At;t.name=i.id;let n=i.room==="bed"?"#dfded5":"#e6e7e2",s=new Et({color:n,roughness:.95,side:Vt}),r=e.center[0]-xh.body[0]/2,[o,a]=e.window,c=i.y,l=i.z,h=e.top-.025,u=e.bottom-.035;function d(x,p,g,y,M,v=0){if(g-p<.001)return;let E=12,A=Math.max(24,M*8),_=[],b=[];for(let I=0;I<=E;I++)for(let C=0;C<=A;C++){let k=C/A,V=I/E,L=p+(g-p)*k,N=l+.015+.016*Math.cos(k*M*Math.PI*2+v)*(1-.25*V);if(_.push(L-i.x,c+(y-c)*V-i.y,N-i.z),I<E&&C<A){let F=I*(A+1)+C;b.push(F,F+1,F+A+1,F+1,F+A+2,F+A+1)}}let U=new Pt;U.setAttribute("position",new ft(_,3)),U.setIndex(b),U.computeVertexNormals(),x.add(new at(U,s))}let f=new At;f.name="curtain-closed",d(f,o,r-.01,h,7),d(f,r-.01,a,u,7);let m=new At;return m.name="curtain-open",d(m,o,o+.25,h,12),t.add(f,m),m.visible=!1,t}var St=(i=0,e=0,t=0)=>new P(i,e,t);async function Wg(i,e,t,n,s,r,o,a,c,l){let h=new Xc({antialias:!0,powerPreference:"high-performance"});h.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6)),h.setSize(100,100,!1),h.toneMapping=ma,h.shadowMap.enabled=!0,h.shadowMap.autoUpdate=!1,h.shadowMap.type=Js;let u=h.domElement;u.setAttribute("aria-label","\u5BB6\u5C45\u7A7A\u95F4\uFF0C\u53EF\u8F6C\u52A8\u6216\u9009\u62E9\u5BB6\u5177"),u.tabIndex=0,i.prepend(u),u.addEventListener("contextmenu",S=>S.preventDefault()),u.addEventListener("selectstart",S=>S.preventDefault());let d=new Ji,f=new to(h),m=new Qc,x=f.fromScene(m,.05);d.environment=x.texture,f.dispose(),m.dispose();let p=new Ks(16776175,12960176,1.8),g=new rs(16773597,2.1);g.position.set(-3,11,5),Object.assign(g.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.1,far:30}),g.castShadow=!0,g.shadow.mapSize.set(1024,1024),g.shadow.normalBias=.012,g.shadow.bias=-3e-4,d.add(p,g);let y=bg(),M=Math.max(1,Math.min(8,h.capabilities.maxTextures-6)),v=new at(new yi(280,280),new Et({color:"#dddcd3",roughness:1}));y.install(v.material),v.rotation.x=-Math.PI/2,v.position.y=-.155,v.receiveShadow=!0,d.add(v);let E=new vi(-5,5,5,-5,.015,180),A=new gn(69,1,.028,80),_=E,b,U=new Map,I=new Map,C=new Map,k=new Map,V=new At,L=new At;d.add(V,L);let N="orbit",F,H="",ne="",q="",te="",ie="",Re,$e=!1,j=!1,pe=[],Ae,Ge,ye,We,It,Je={width:10,height:10},pt=83,ct=!1,ae=null,ve="",fe=null,Ee={walls:!0,ceiling:!1,lights:!1},Te=!1;function ze(){Te||(Te=!0,requestAnimationFrame(()=>{Te=!1;let S=0;for(let G of k.values()){if(!G.visible)continue;let O=S++<M;G.castShadow!==O&&(G.castShadow=O,h.shadowMap.needsUpdate=!0)}_.updateMatrixWorld(),Ze.draw(),ae&&(h.setSize(...ae,!1),ae=null),h.render(d,_),rt(),Bt(),_t()}))}let Be=document.createElement("div");Be.className="planLabels",i.append(Be);function _t(){if(Be.hidden=N!=="plan"||!!H||!F,!Be.hidden){Be.children.length!==F.rooms.length&&Be.replaceChildren(...F.rooms.map(()=>document.createElement("span")));for(let S=0;S<F.rooms.length;S++){let G=F.rooms[S],[O,X,Q,ce]=G.bounds,De=St((O+Q)/2,0,(X+ce)/2).project(_),Ie=Be.children[S];Ie.textContent=qt(G.name),Ie.hidden=Math.abs(De.x)>1||Math.abs(De.y)>1,Ie.style.left=(1+De.x)*i.clientWidth/2+"px",Ie.style.top=(1-De.y)*i.clientHeight/2+"px"}}}let ht=document.createElement("div");ht.className="sceneHandles",i.append(ht);let Ze=Tg(i,d,()=>_,t,ze),B=document.createElement("button");B.type="button",B.className="stretchStatus",B.hidden=!0,B.onclick=()=>Ze.setEnabled(!1),i.append(B);let Lt=document.createElement("div");Lt.className="sceneTip",Lt.hidden=!0;let it=document.createElement("button");it.type="button",it.className="sceneAction",it.hidden=!0,it.onclick=()=>{te&&a(te,ie)},i.append(Lt,it);function Bt(){let S=F?.items.find(Ve=>Ve.id===te),G=tf(S,ie),O=C.get(te);if(it.hidden=!G||!O?.visible||j||Ze.enabled,it.hidden)return;let X=ie&&O.getObjectByName(ie),Q=new Xt().setFromObject(X||O).getCenter(St()).project(_);if(Q.z<-1||Q.z>1||Math.abs(Q.x)>1||Math.abs(Q.y)>1){it.hidden=!0;return}it.textContent=qt(G.label);let ce=Math.min(i.clientWidth/2,Math.max(48,it.offsetWidth/2+8));it.style.left=An((1+Q.x)*i.clientWidth/2,ce,i.clientWidth-ce)+"px";let De=X?null:Qe(S),Ie=De?(1-De.minY)*i.clientHeight/2:(1-Q.y)*i.clientHeight/2+46;it.style.top=An(Ie+12,55,i.clientHeight-74)+"px"}let ue=[];for(let[S,G]of[["rotate","\u65CB\u8F6C"],["scale","\u7F29\u653E"],["stretch","\u5355\u9762\u62C9\u4F38"],["move","\u79FB\u52A8"]]){let O=document.createElement("button");if(O.type="button",O.dataset.action=S,O.title=S==="stretch"?qt("\u5355\u9762\u62C9\u4F38"):qt(S==="move"?"\u62D6\u52A8\u7269\u54C1":"\u62D6\u52A8\u4EE5"+G+"\u5BB6\u5177"),O.ariaLabel=O.title,S==="stretch"?(O.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h11v12H3z M9 6v12 M13 12h8m-3-3 3 3-3 3"/></svg>',O.setAttribute("aria-pressed","false"),O.onclick=()=>Ze.setEnabled(!Ze.enabled)):O.textContent=S==="rotate"?"\u27F3":S==="move"?"\u2725":"\u2922",ht.append(O),ue.push(O),O.style.touchAction="none",S==="stretch")continue;let X=null;O.onpointerdown=Q=>{if(!ne||Q.button!==0)return;Ze.setEnabled(!1);let ce=F.items.find(Ce=>Ce.id===ne),De=new Xt().setFromObject(C.get(ce.id)),Ie=De.getCenter(St()).project(_),Ve=u.getBoundingClientRect(),ke=Ve.left+(Ie.x+1)*Ve.width/2,Ye=Ve.top+(1-Ie.y)*Ve.height/2;X={id:ce.id,planeY:ce.y,wall:S==="move"?zt(Q,ce):null,grab:S==="move"?Ot(Q,ce.y):null,originalX:ce.x,originalZ:ce.z,cx:ke,cy:Ye,x:Q.clientX,y:Q.clientY,r:Math.max(15,Math.hypot(Q.clientX-ke,Q.clientY-Ye)),a:Math.atan2(Q.clientY-Ye,Q.clientX-ke),turn:0},O.setPointerCapture(Q.pointerId),t("begin",ce.id,Q.pointerType),Q.preventDefault()},O.onpointermove=Q=>{if(!X)return;let{id:ce,cx:De,cy:Ie,a:Ve,r:ke}=X;if(S==="move"){let et=Ct=>{if(!X)return;if(X.wall){Ut(Ct,X.wall,ce,!0);return}let Rt=Ot(Ct,X.planeY);Rt&&X.grab&&t("move",ce,X.originalX+Rt.x-X.grab.x,X.originalZ+Rt.z-X.grab.z,null)};et(Q),fi(Q,et);return}let Ye=Math.atan2(Q.clientY-Ie,Q.clientX-De);X.turn+=Bg(Ve,Ye),X.a=Ye;let Ce=X.turn,tt=An(Math.hypot(Q.clientX-De,Q.clientY-Ie)/ke,.15,5);t(S,ce,S==="rotate"?Ce:tt)},O.onpointerup=()=>{S==="move"&&jt();let Q=!!X;X=null,Q&&t("end")},O.onpointercancel=O.onlostpointercapture=()=>{S==="move"&&jt();let Q=!!X;X=null,Q&&t("cancel")}}function Kt(S,G){let O=ue[0];O.classList.toggle("quarterSnap",S),G&&(O.classList.remove("quarterPulse"),O.offsetWidth,O.classList.add("quarterPulse")),S||O.classList.remove("quarterPulse")}function Qe(S){S=ui(F,S);let[G,O,X]=S.size,Q=S.angle*Math.PI/180,ce=St(S.x,S.y+(Sn.get(S.id)||0)+X/2,S.z),De=[];for(let Ie of[-G/2,G/2])for(let Ve of[-X/2,X/2])for(let ke of[-O/2,O/2]){let Ye=St(Ie,Ve,ke).applyAxisAngle(St(0,1,0),Q).add(ce).project(_);Ye.z>=-1&&Ye.z<=1&&De.push(Ye)}return De.length?{minX:Math.min(...De.map(Ie=>Ie.x)),maxX:Math.max(...De.map(Ie=>Ie.x)),minY:Math.min(...De.map(Ie=>Ie.y)),maxY:Math.max(...De.map(Ie=>Ie.y))}:null}function rt(){let S=C.get(ne),G=F?.items.find(Ct=>Ct.id===ne),O=Ze.enabled;if(B.hidden=!O,B.textContent=qt("\u5355\u9762\u62C9\u4F38\uFF1A\u9009\u62E9\u4E00\u4E2A\u9762\uFF0C\u518D\u62D6\u52A8\u7BAD\u5934")+"  \xD7",B.ariaLabel=qt("\u9000\u51FA\u5355\u9762\u62C9\u4F38"),ht.hidden=!S||!S.visible||!G||G.fixed||j||o?.(),ht.hidden)return;let X=Qe(G);if(!X||X.maxX<-1||X.minX>1||X.maxY<-1||X.minY>1){ht.hidden=!0;return}let Q=i.clientWidth,ce=i.clientHeight,De=matchMedia("(pointer:coarse),(max-width:820px)").matches,Ie=De?Q>ce?39:45:37,Ve=An((1+X.maxX)*Q/2+16,26,Q-26);ue[0].hidden=G.mount==="wall",ue[2].hidden=!Ze.available(),ue[2].setAttribute("aria-pressed",String(O)),ue[2].title=ue[2].ariaLabel=qt(O?"\u9000\u51FA\u5355\u9762\u62C9\u4F38":"\u5355\u9762\u62C9\u4F38"),ue[3].hidden=G.type!=="rug"&&G.mount!=="wall";let ke=ue.filter(Ct=>!Ct.hidden),Ye=60,Ce=ce-85;if(De){let Ct=i.getBoundingClientRect(),Rt=document.getElementById("draftBar"),rn=document.getElementById("selectionBar");Rt?.getClientRects().length&&(Ye=Math.max(Ye,Rt.getBoundingClientRect().bottom-Ct.top+25)),rn?.getClientRects().length&&(Ce=Math.min(Ce,rn.getBoundingClientRect().top-Ct.top-24))}let tt=An((1-X.maxY)*ce/2,Ye,Math.max(Ye,Ce-Ie*(ke.length-1))),et=Ce-Ye>=Ie*(ke.length-1);ke.forEach((Ct,Rt)=>{Ct.style.left=(et?Ve:An(Ve-Ie*(ke.length-1)/2,26,Math.max(26,Q-26-Ie*(ke.length-1)))+Rt*Ie)+"px",Ct.style.top=(et?tt+Rt*Ie:An((1-X.maxY)*ce/2,Ye,Math.max(Ye,Ce)))+"px"})}function R(){b?.dispose(),b=new Kc(_,u),b.enabled=N!=="inside",b.minZoom=.35,b.maxZoom=12,b.maxPolarAngle=N==="plan"?Math.PI:Math.PI/2.03,b.enableRotate=N==="orbit",b.enablePan=N!=="inside",b.enableZoom=N!=="inside",b.touches.ONE=N==="plan"?Mi.PAN:Mi.ROTATE,b.addEventListener("change",ze)}function T(){if(!F)return;let S=i.clientWidth,G=i.clientHeight;if(S<1||G<1)return;let O=S/G,X=Math.max(Je.height,Je.width/O)*1.09;E.left=-X*O/2,E.right=X*O/2,E.top=X/2,E.bottom=-X/2,E.updateProjectionMatrix(),A.aspect=O,A.fov=Oa(pt,O),A.updateProjectionMatrix();let Q=h.getSize(new oe);ae=Q.x===S&&Q.y===G?null:[S,G],ze()}function Y(S=H,G=""){$(),Ze.setEnabled(!1),Ne(),h.shadowMap.needsUpdate=!0,H=S;let O=F.rooms.filter(ke=>!S||ke.id===S);if(!O.length)return;let X=Math.min(...O.map(ke=>ke.bounds[0])),Q=Math.min(...O.map(ke=>ke.bounds[1])),ce=Math.max(...O.map(ke=>ke.bounds[2])),De=Math.max(...O.map(ke=>ke.bounds[3])),Ie=(X+ce)/2,Ve=(Q+De)/2;h.clippingPlanes=S&&N!=="inside"?[new un(St(1,0,0),-X+.055),new un(St(-1,0,0),ce+.055),new un(St(0,0,1),-Q+.055),new un(St(0,0,-1),De+.055)]:[];for(let ke of F.items)Is(ke);if(N==="inside"){let ke=F.rooms.find(Ce=>Ce.id===S)||F.rooms[0],Ye=rf(F,ke,G);A.up.set(0,1,0),pt=Ye.width,A.position.set(...Ye.eye),_e(...Ye.target),xe=A.position.y}else{let ke=N==="plan"?0:Math.max(...O.map(Rt=>Rt.height)),Ye=_.up.clone();N==="plan"?_.up.set(ct?1:0,0,ct?0:-1):_.up.set(0,1,0),_.up.equals(Ye)||R(),b.target.set(Ie,ke*.37,Ve);let Ce=S==="living"?St(-3.5,9.9,-3.8):St(-3,12.3,5);_.position.copy(b.target).add(N==="plan"?St(0,16,1e-4):Ce),_.zoom=1,b.update(),_.updateMatrixWorld(!0);let tt=_.quaternion.clone().invert(),et=0,Ct=0;for(let Rt of[X,ce])for(let rn of[0,ke])for(let En of[Q,De]){let Zt=St(Rt,rn,En).sub(b.target).applyQuaternion(tt);et=Math.max(et,Math.abs(Zt.x)),Ct=Math.max(Ct,Math.abs(Zt.y))}Je={width:2*et+.12,height:2*Ct+.12}}T()}let le=0,re=-.12,xe=1.58,ge=!1,J=null,ee=0,me=0,D=0;function se(){let S=document.getElementById("crouch");S.setAttribute("aria-pressed",String(ge)),S.textContent=qt(ge?"\u7AD9\u8D77":"\u8E72\u4E0B")}function $(){cancelAnimationFrame(ee),ee=0,ge=!1,J=null,me=0,se()}function Me(S){if(N!=="inside")return;let G=performance.now();S==="crouch"?(ge=!ge,se()):J===null&&(J=G),ee||(D=G,ee=requestAnimationFrame(de))}function de(S){let G=ge?-.58:0,O=Math.max(0,(S-D)/1e3);D=S,me+=An(G-me,-O*2.2,O*2.2);let X=J===null?0:(S-J)/1e3,Q=Math.max(0,2.7*X-4.905*X*X);X>.55&&(J=null);let ce=F.rooms.find(De=>De.id===H)?.height||2.6;A.position.y=An(xe+me+Q,.15,Math.max(.15,ce-.12)),ze(),ee=J!==null||me!==G?requestAnimationFrame(de):0}function _e(S,G,O){let X=St(S,G,O).sub(A.position);le=Math.atan2(X.x,-X.z),re=Math.atan2(X.y,Math.hypot(X.x,X.z)),qe()}function qe(){A.rotation.order="YXZ",A.rotation.y=-le,A.rotation.x=re,ze()}function mt(S,G,O=0){if(N!=="inside")return;let X=le+O/2;le+=O,A.rotation.y=-le,A.position.x+=S*Math.cos(X)+G*Math.sin(X),A.position.z+=S*Math.sin(X)-G*Math.cos(X);let Q=F.rooms.find(ce=>{let[De,Ie,Ve,ke]=ce.bounds;return A.position.x>=De&&A.position.x<=Ve&&A.position.z>=Ie&&A.position.z<=ke});Q&&Q.id!==H&&(H=Q.id,r?.(H)),ze()}let he=async S=>{let G=await s(S);return(await new jc().parseAsync(G,"")).scene};function Ke(S){return S.traverse(G=>{G.isMesh&&(G.castShadow=!G.material.transparent,G.receiveShadow=!0,G.material.shadowSide=Vt,y.install(G.material))}),S}let ut=await he("home.glb");for(let S of[...ut.children])S.name==="shell"?(We=Ke(S),V.add(S)):S.name==="architecture"?(lf(S),It=Ke(S),V.add(S)):(U.set(S.name,S),S.removeFromParent());U.set("fixed-6",Ug()),U.set("bed-fan",zg()),Hg(U);function we(){h.shadowMap.needsUpdate=!0,We&&(We.visible=F.kind==="sample"&&(N!=="inside"||!ye)),It&&(It.visible=We.visible&&(N!=="orbit"||Ee.walls)),ye&&(ye.visible=F.kind==="sample",ye.traverse(S=>S.layers.set(N==="inside"?0:2)))}function Tt(S){S&&(S.traverse(G=>{if(G.isMesh||G.isLine){G.userData.shared||G.geometry.dispose();for(let O of Array.isArray(G.material)?G.material:[G.material])O?.dispose()}}),S.removeFromParent())}let en,Cn;function ka(){Cn&&Tt(Cn),Cn=null;let S=N==="inside"||N==="orbit"&&Ee.ceiling,G=N==="orbit"&&Ee.lights;if(!(!S&&!G)){Cn=new At;for(let O of F.rooms){let[X,Q,ce,De]=O.bounds;if(S){let Ie=N==="orbit",Ve=new at(new yn(ce-X,.045,De-Q),new Et({color:"#eeeae1",roughness:.94,transparent:Ie,opacity:Ie?.22:1,depthWrite:!Ie}));Ve.position.set((X+ce)/2,O.height+.0225,(Q+De)/2),Ve.receiveShadow=!Ie,y.install(Ve.material),Cn.add(Ve)}if(G){let Ie=O.height-.01,Ve=new _i(new Pt().setFromPoints([St(X,Ie,Q),St(ce,Ie,De),St(ce,Ie,Q),St(X,Ie,De)]),new ra({color:"#527764",dashSize:.08,gapSize:.06,transparent:!0,opacity:.7}));Ve.computeLineDistances(),Cn.add(Ve)}}V.add(Cn)}}function di(S=!1){if(S||(ka(),en&&Tt(en),en=null),!S&&Ge&&(Tt(Ge),Ge=null),F.kind!=="custom")return;let G=new At;S?en=G:Ge=G;let O=(X,Q,ce,De,Ie,Ve,ke)=>{let Ye=new at(new yn(De,Ie,Ve),new Et({color:ke}));Ye.position.set(X,Q,ce),Ye.receiveShadow=!0,Ye.castShadow=!0,y.install(Ye.material),S&&Ye.layers.set(2),G.add(Ye)};for(let X of F.rooms){let[Q,ce,De,Ie]=X.bounds,Ve=De-Q,ke=Ie-ce,Ye=S||N==="inside"?X.height:N==="plan"?.07:.5;if(O((Q+De)/2,-.04,(ce+Ie)/2,Ve,.08,ke,"#c9a988"),!S&&N==="orbit"&&!Ee.walls)continue;let Ce=X.openings??[{side:2,t:.5,kind:"door",width:.78}];for(let tt=0;tt<4;tt++){let et=tt%2===0,Ct=et?Ve:ke,Rt=(En,Zt,fn,pn,cn="#e8e4d9",mn=.055)=>{if(Zt-En<.001||pn-fn<.001)return;let Gi=(En+Zt)/2;O(et?Q+Gi:tt===1?De:Q,(pn+fn)/2,et?tt===0?ce:Ie:ce+Gi,et?Zt-En:mn,pn-fn,et?mn:Zt-En,cn)},rn=0;for(let En of Ce.filter(Zt=>Zt.side===tt).sort((Zt,fn)=>Zt.t-fn.t)){let Zt=Math.min(Ct,En.width||.8),fn=An(En.t*Ct,Zt/2,Ct-Zt/2),pn=Math.max(rn,fn-Zt/2),cn=fn+Zt/2;if(Rt(rn,pn,0,Ye),En.kind==="door")Rt(pn,cn,Math.min(2.03,Ye),Ye),Rt(pn,cn,0,.009,"#97795b");else{let mn=Math.min(.84,X.height*.4),Gi=Math.min(2.1,X.height-.08);Rt(pn,cn,0,Math.min(Ye,mn)),Rt(pn,cn,Math.min(Gi,Ye),Ye),S||N==="inside"?Rt(pn,cn,mn,Gi,"#bbd0ce",.018):Rt(pn,cn,Ye,Ye+.022,"#88a9ad")}rn=Math.max(rn,cn)}Rt(rn,Ct,0,Ye)}}V.add(G),!S&&N!=="inside"&&di(!0)}async function bh(S,G=""){Jt(),document.pointerLockElement===u&&document.exitPointerLock(),dt.clear(),Ze.setEnabled(!1),Lt.hidden=!0,S==="plan"&&N!=="plan"&&(ct=!H&&i.clientWidth>i.clientHeight*1.2),N=S,_=S==="inside"?A:E,R(),cr(),we(),di(),Y(H,G),Pe(ne)}function cr(){F.kind==="sample"&&!fe&&(fe=he("walls.glb").then(S=>{let G=S.children.find(O=>O.name==="shell");lf(G),ye=Ke(G),V.add(ye),we(),ze()}).catch(()=>{fe=null}))}async function xo(){cr(),fe&&await fe}async function zi(S,G,{signal:O,onReady:X,onProgress:Q}){if(await xo(),O.aborted)return;let ce=F.rooms.find(ke=>ke.id===S)||F.rooms[0],De=rf(F,ce,G),Ie={...Ee};Jt(),b.enabled=!1,Ze.setEnabled(!1),dt.clear(),N="orbit",_=A,H="",h.clippingPlanes=[],Object.assign(Ee,{walls:!0,ceiling:!1,lights:!1}),we(),di();for(let ke of F.items)Is(ke);A.up.set(0,1,0),T();let Ve=ke=>{let Ye=Math.max(.25,i.clientWidth/Math.max(1,i.clientHeight)),Ce=Og(F.rooms,ce,De,Ye,ke);if(Ce.inside&&N!=="inside"){N="inside",we(),di();for(let tt of F.items)Is(tt)}A.position.set(...Ce.position),A.aspect=Ye,A.fov=Ce.fov,A.updateProjectionMatrix(),_e(...Ce.target),Q?.(ke,Ce.inside)};try{if(Ve(0),await new Promise(ke=>requestAnimationFrame(()=>requestAnimationFrame(ke))),O.aborted)return;X?.(),await new Promise(ke=>{let Ye,Ce,tt=()=>{cancelAnimationFrame(Ce),O.removeEventListener("abort",tt),ke()},et=Ct=>{if(O.aborted){tt();return}Ye??(Ye=Ct);let Rt=Math.min(1,(Ct-Ye)/Ng);Ve(Rt),Rt===1?tt():Ce=requestAnimationFrame(et)};O.addEventListener("abort",tt,{once:!0}),Ce=requestAnimationFrame(et)})}finally{Object.assign(Ee,Ie),N="inside",_=A,H=ce.id,R(),we(),di(),Y(ce.id,G),Pe(ne)}}let hs=new Map,Ps=0;function _o(S){Ps=0;for(let[G,O]of hs){let X=Math.max(0,Math.min(1,(S-O.time)/260)),Q=X*X*(3-2*X);G.position.lerpVectors(O.start,O.target,Q),X>=1&&hs.delete(G)}h.shadowMap.needsUpdate=!0,ze(),hs.size&&(Ps=requestAnimationFrame(_o))}function hr(S,G){let O=S.userData.slideTarget;if(!O){S.position.copy(G),S.userData.slideTarget=G.toArray();return}G.equals(St(...O))||(S.userData.slideTarget=G.toArray(),hs.set(S,{start:S.position.clone(),target:G,time:performance.now()}),Ps||(Ps=requestAnimationFrame(_o)))}function Is(S){let G=JSON.stringify([S.asset||S.type,S.color,S.profile,S.sideProfile,S.photoShape,S.topThickness,S.fixtureStyle]),O=C.get(S.id);if(O&&I.get(S.id)!==G&&(Tt(O),C.delete(S.id),O=null),!O){let Ce=U.get(S.asset);S.curtain&&["bed-curtain","closet-curtain"].includes(S.asset)?O=Vg(S):Ce&&S.type!=="plant"?(O=Ce.clone(!0),O.traverse(tt=>{if(tt.isMesh){if(tt.material=tt.material.clone(),tt.userData.shared=!0,S.color&&tt.material.color.set(S.color),["living-tv-screen","living-monitor","closet-monitor"].includes(S.asset)){tt.geometry.computeBoundingBox();let et=tt.geometry.boundingBox;tt.userData.screen=S.asset==="living-tv-screen"?et.min.y>.129&&et.max.x-et.min.x>.7:et.max.y-et.min.y>.15&&Math.max(et.max.x-et.min.x,et.max.z-et.min.z)>.3&&Math.min(et.max.x-et.min.x,et.max.z-et.min.z)<.045}S.asset==="living-rug"?Km(tt,S.color):jm(tt,S.asset,S.color)}}),Jm(O,S.asset,S.color)):O=Zm(S),Ke(O),O.userData.item=S.id,L.add(O),C.set(S.id,O),I.set(S.id,G)}let X=S.type!=="plant"&&U.has(S.asset)?yo.get(S.asset):null,[Q,ce,De]=X?.size||[1,1,1],Ie=ui(F,S);if(O.position.set(Ie.x,Ie.y+(Sn.get(S.id)||0),Ie.z),O.rotation.y=Ie.angle*Math.PI/180,O.scale.set(S.size[0]/Q,S.size[2]/De,S.size[1]/ce),S.curtain&&["bed-curtain","closet-curtain"].includes(S.asset))O.scale.set(1,1,1),O.getObjectByName("curtain-open").visible=!!S.open,O.getObjectByName("curtain-closed").visible=!S.open;else if(S.curtain){let Ce=S.asset==="living-curtain",tt=S.open?Ce?S.size[0]:Math.min(S.size[0],.3):Ce?1.326:S.size[0],et=S.open===void 0&&Ce?S.size[0]:tt;O.scale.x=et/Q,O.position.x=S.x+(S.size[0]-et)/2}let Ve=S.fixed&&S.y>1.12&&N!=="inside",ke=S.curtain||S.doorPaper||hi(S)||S.doorMount,Ye=N==="orbit"&&!Ee.walls&&ke;if(O.visible=!S.stored&&!S.hidden&&!Ve&&!Ye&&(N==="inside"||!H||S.room===H)&&(N==="inside"||S.mount!=="ceiling"||ne===S.id||N==="orbit"&&Ee.lights),(S.cabinetDoors||!S.asset&&S.type==="cabinet"&&S.photoShape!=="openShelf")&&O.traverse(Ce=>{var tt;if(Ce.name.startsWith("hinge-")||Ce.name.startsWith("slide-")){let et=go(S),Ct=et.length?et.some(rn=>rn.key===Ce.name)&&ef(S,Ce.name):S.open,Rt=Ag(S,Ce.name,Ct);if(Rt){(tt=Ce.userData).closedPosition||(tt.closedPosition=Ce.position.toArray());let rn=St(...Ce.userData.closedPosition).add(St(...Rt));uo.includes(Ce.name)?hr(Ce,rn):Ce.position.copy(rn)}else Ce.rotation.y=Eg(Ce.name,Ct)}}),["living-tv-screen","living-monitor","closet-monitor"].includes(S.asset)&&O.traverse(Ce=>{Ce.userData.screen&&(Ce.material.emissive.set(S.powered?"#6794b5":"#000000"),Ce.material.emissiveIntensity=S.powered?1.2:0)}),mo(S)){let Ce=k.get(S.id);Ce||(Ce=new ss,Ce.castShadow=!0,Ce.shadow.mapSize.set(512,512),Ce.shadow.camera.near=.025,Ce.shadow.normalBias=.004,Ce.shadow.bias=-12e-5,Ce.shadow.camera.layers.enable(2),d.add(Ce),k.set(S.id,Ce)),Ce.visible=S.on&&!S.hidden&&!S.stored&&(N==="inside"||!H||S.room===H),Ce.color.set(S.warm?"#ffb575":"#eff6ff"),Ce.intensity=S.type==="ceilingLamp"?13:5,Ce.distance=S.type==="ceilingLamp"?5:2.8,Ce.decay=2,Ce.position.set(S.x,S.mount==="ceiling"?S.y-.09:S.y+(Sn.get(S.id)||0)+S.size[2]*.8,S.z),O.traverse(tt=>{tt.isMesh&&tt.material.emissive&&(tt.castShadow=!1,tt.material.emissive.copy(Ce.color),tt.material.emissiveIntensity=Ce.visible?.28:0)})}}let yo=new Map,Sn=new Map;function Ga(S,G){F=S,cr(),Sn=La(F),G&&(yo=new Map(G.map(X=>[X.id,X])));let O=new Set(S.items.map(X=>X.id));for(let[X,Q]of C)O.has(X)||(Tt(Q),C.delete(X),I.delete(X),k.has(X)&&(k.get(X).shadow.dispose(),k.get(X).removeFromParent(),k.delete(X)));ve!==JSON.stringify([S.kind,S.rooms])&&(ve=JSON.stringify([S.kind,S.rooms]),y.update(S),di(),we());for(let X of S.items)Is(X);Pe(ne),ze()}let ur=[];function Ha(S){(S.length||S.size)&&Ze.setEnabled(!1);for(let G of ur)G.geometry.dispose(),G.material.dispose(),G.removeFromParent();ur=[];for(let G of S){let O=C.get(G);if(O?.visible){let X=new da(O,7244117);d.add(X),ur.push(X)}}ze()}let us,vo,ei=document.getElementById("precisionFeedback"),ki;function w(){us&&Tt(us),us=null,vo=null,ze()}function z(){w(),ki?.cancel(),ki=null,ei.hidden=!0,ei.classList.remove("blocked")}function K(S,G,O,X,Q){let ce=G.axis==="x"?"\u6A2A\u5411\u9501\u5B9A":G.axis==="z"?O?"\u4E0A\u4E0B\u9501\u5B9A":"\u7EB5\u5411\u9501\u5B9A":"",De=[G.step?qt("\u5438\u9644")+" "+Math.round(G.step*100)+" cm":qt("\u81EA\u7531\u79FB\u52A8"),ce?qt(ce):""].filter(Boolean).join(" \xB7 ");ei.querySelector(".precisionFeedbackTitle").textContent=De;let Ie=O?["\u6A2A\u5411","\u4E0A\u4E0B"]:["X","Z"];S.axes.forEach((Ve,ke)=>{let Ye=ei.querySelector(ke===0?"#precisionReadingA":"#precisionReadingB");Ye.querySelector(".precisionAxisName").textContent=qt(Ie[ke]);let Ce=Ye.querySelector(".precisionGridCount");Ce.hidden=Ve.grids===null,Ce.textContent=Ve.grids===null?"":nf(Ve.grids)+" "+qt("\u683C"),Ye.querySelector(".precisionCmCount").textContent=nf(Ve.cm)+" cm"}),ei.querySelector(".precisionBlocked").hidden=!X,ei.querySelector(".precisionBlocked").textContent=qt("\u4F4D\u7F6E\u53D7\u963B \xB7 \u4FDD\u7559\u6700\u540E\u5408\u6CD5\u4F4D\u7F6E"),ei.classList.toggle("blocked",X),ei.hidden=!1,X&&(ki?.cancel(),ki=null),Q&&!X&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&typeof ei.animate=="function"&&(ki?.cancel(),ki=ei.animate([{boxShadow:"0 0 0 0 #d8f5cb00"},{boxShadow:"0 0 0 3px #d8f5cbb8"},{boxShadow:"0 0 0 0 #d8f5cb00"}],{duration:135}))}function Z(S,G,O,X){if(!O.step&&!O.axis){w();return}let Q=JSON.stringify([G.id,G.x,G.y,G.z,O.step,O.axis,X,N]);if(Q===vo)return;w(),vo=Q;let ce=X?Na(F,S):null,De=ce?St(ce.tx,0,ce.tz):St(1,0,0),Ie=X?St(0,1,0):St(0,0,1),Ve=ui(F,S),ke=ui(F,G),Ye=St(ke.x,ke.y+(X?G.size[2]/2:.009)+(Sn.get(ke.id)||0),ke.z),Ce=St(Ve.x,Ve.y+(X?S.size[2]/2:.009)+(Sn.get(Ve.id)||0),Ve.z);X||(Ce.y=Ye.y);let tt=X?Math.max(G.size[0],G.size[2]):Math.max(G.size[0],G.size[1]),et=Math.min(.75,Math.max(.24,tt*.55));us=new At;let Ct=(fn,pn,cn,mn)=>{if(!fn.length)return;let Gi=new Pt().setFromPoints(fn),gf=new _i(Gi,new Wn({color:pn,opacity:cn,transparent:!0,depthWrite:!1,depthTest:mn}));gf.renderOrder=10,us.add(gf)},Rt=Ye.clone().sub(Ce),rn=Rt.dot(De),En=Rt.dot(Ie),Zt=(fn,pn)=>Ce.clone().addScaledVector(De,fn).addScaledVector(Ie,pn);if(O.step){let fn=[],pn=[],cn=O.step;for(let mn=Math.ceil((rn-et)/cn);mn<=(rn+et)/cn;mn++)(mn%5===0?pn:fn).push(Zt(mn*cn,En-et),Zt(mn*cn,En+et));for(let mn=Math.ceil((En-et)/cn);mn<=(En+et)/cn;mn++)(mn%5===0?pn:fn).push(Zt(rn-et,mn*cn),Zt(rn+et,mn*cn));Ct(fn,6654835,.14,!1),Ct(pn,3900765,.32,!1)}if(O.axis){let fn=O.axis==="x"?[Zt(Math.min(0,rn)-et,0),Zt(Math.max(0,rn)+et,0)]:[Zt(0,Math.min(0,En)-et),Zt(0,Math.max(0,En)+et)];Ct(fn,O.axis==="x"?1474146:4032948,.9,!1)}d.add(us),ze()}let W,be;function Ne(){clearTimeout(be),W&&(Tt(W),W=null,ze())}function Se(S){Ne(),W=new At;for(let G of Array.isArray(S)?S:[S]){if(!G?.size?.every(De=>Number.isFinite(De)&&De>0)||![G.x,G.y,G.z,G.angle].every(Number.isFinite))continue;let O=new yn(G.size[0],G.size[2],G.size[1]),X=new At,Q=new at(O,new Dn({color:13583929,transparent:!0,opacity:.13,depthWrite:!1})),ce=new _i(new kr(O),new Wn({color:14369333,depthTest:!1}));ce.renderOrder=12,X.add(Q,ce),X.rotation.y=G.angle*Math.PI/180,X.position.set(G.x,G.y+(Sn.get(G.id)||0)+G.size[2]/2,G.z),W.add(X)}if(!W.children.length){W=null;return}d.add(W),be=setTimeout(Ne,3400),ze()}function Pe(S,G){S!==ne&&(Ne(),q=""),G!==void 0&&(q=G),h.shadowMap.needsUpdate=!0,ne=S;let O=F?.items.find(Q=>Q.id===S);if(q=mh(O,q)?.key||"",F)for(let Q of F.items)Q.mount==="ceiling"&&C.has(Q.id)&&(C.get(Q.id).visible=!Q.stored&&!Q.hidden&&(N==="inside"||(!H||Q.room===H)&&(S===Q.id||N==="orbit"&&Ee.lights)));Ze.bind(C.get(S)?.visible&&!O?.doorMount?O:null,Sn.get(S)||0,F?.rooms.find(Q=>Q.id===O?.room)),Re&&(Re.geometry.dispose(),Re.material.dispose(),Re.removeFromParent(),Re=null);let X=C.get(S);if(X&&X.visible){let Q=O.size,ce=new yn(Q[0],Q[2],Q[1]);Re=new _i(new kr(ce),new Wn({color:12415301})),ce.dispose(),Re.rotation.y=X.rotation.y,Re.position.set(X.position.x,X.position.y+Q[2]/2,X.position.z),d.add(Re)}ze()}function He(S){$e=S,p.intensity=S?.12:1.42,g.intensity=S?.1:1.8,d.environmentIntensity=S?.065:.48,d.background=new Xe(S?"#252e34":"#e8e8df"),v.material.color.set(S?"#343b3c":"#deded3"),ze()}let nt=new js,yt=new oe;function Ue(S,G){let O=u.getBoundingClientRect();return yt.set(2*(S.clientX-O.left)/O.width-1,1-2*(S.clientY-O.top)/O.height),nt.setFromCamera(yt,_),nt.intersectObjects(G,!0)}function vt(S){let G=Ue(S,[...C.values()].filter(O=>O.visible)).map(O=>{let X=O.object,Q;for(;X&&!X.userData.item;)(X.name.startsWith("hinge-")||X.name.startsWith("slide-"))&&(Q=X.name),X=X.parent;return{id:X?.userData.item,hinge:Q,distance:O.distance,p:O.point,up:O.face?.normal.clone().applyNormalMatrix(new st().getNormalMatrix(O.object.matrixWorld)).y||0}}).filter(O=>O.id);if(N==="plan"){for(let O of F.items.filter(X=>X.curtain)){let X=C.get(O.id);if(!X?.visible)continue;let Q=new Xt().setFromObject(X);Q.expandByVector(St(.012,0,.025));let ce=nt.ray.intersectBox(Q,St());ce&&G.push({id:O.id,p:ce,distance:nt.ray.origin.distanceTo(ce),up:0})}G.sort((O,X)=>O.distance-X.distance)}return G}function Ot(S,G){Ue(S,[]);let O=St();return nt.ray.intersectPlane(new un(St(0,1,0),-G),O)?O:null}function zt(S,G){let O=Na(F,G);if(!O)return null;let X=St(O.x,O.y,O.z),Q=new un().setFromNormalAndCoplanarPoint(St(-O.tz,0,O.tx),X);Ue(S,[]);let ce=N==="plan"?null:nt.ray.intersectPlane(Q,St());return{f:O,plane:Q,at:ce?.clone(),flat:Ot(S,O.y),startY:S.clientY,startX:S.clientX}}function Ut(S,G,O,X=!1){Ue(S,[]);let{f:Q,plane:ce,at:De,flat:Ie}=G,Ve=De&&nt.ray.intersectPlane(ce,St());if(Ve){let tt=Ve.sub(De);t("wall",O,tt.x*Q.tx+tt.z*Q.tz,tt.y);return}let ke=Ot(S,Q.y),Ye=ke&&Ie?(ke.x-Ie.x)*Q.tx+(ke.z-Ie.z)*Q.tz:0,Ce=(E.top-E.bottom)/(Math.max(1,u.clientHeight)*E.zoom);t("wall",O,Ye,X?(G.startY-S.clientY)*Ce:0)}let Dt=null,Oe=0,sn=null,wt=0,ti=null;function jt(){cancelAnimationFrame(Oe),Oe=0,sn=null,wt=0,ti=null}function Ls(S){if(Oe=0,N!=="inside"||!ti||!sn)return jt();let G=Math.max(0,Math.min(.1,(S-wt)/1e3));wt=S;let[O,X]=sf(u.getBoundingClientRect(),sn.clientX,sn.clientY);if(!O&&!X)return jt();le+=O*G,re=An(re+X*G,-1.48,1.48),qe(),A.updateMatrixWorld(),ti(sn),Oe=requestAnimationFrame(Ls)}function fi(S,G=pf){if(N!=="inside"||matchMedia("(prefers-reduced-motion: reduce)").matches)return;if(!sf(u.getBoundingClientRect(),S.clientX,S.clientY).some(Boolean))return jt();sn={clientX:S.clientX,clientY:S.clientY},ti=G,Oe||(wt=performance.now(),Oe=requestAnimationFrame(Ls))}let Fe=null,dt=new Set;function Jt(S=!0){jt(),Fe&&(Fe.drag&&S&&t("cancel"),Fe=null),b.enabled=N!=="inside"}function Hn(S){let G=vt(S)[0],O=N==="inside"?Ue(S,V.children.filter(Ve=>Ve.visible))[0]:null,X=Math.min(G?.distance??1/0,O?.distance??1/0),Q=G&&(!O||G.distance<=O.distance+.015)?G.id:null,ce=Ze.enabled&&!j&&!o?.()?Ze.pick(S,X):null,De=F.items.find(Ve=>Ve.id===Q),Ie=go(De).find(Ve=>Ve.key===G?.hinge)?.key;return{id:Q,face:ce,panel:Ie}}function Yt(S){if(S.pointerType!=="mouse"||Fe||j||!F||document.pointerLockElement)return;let G=Hn(S);Ze.hover(G.face);let O=F.items.find(ce=>ce.id===G.id),X=tf(O,G.panel),Q=O&&(X||!O.fixed)?qt(O.name)+" \xB7 "+qt(l?.(G.id)&&!O.fixed?"\u62D6\u52A8\u79FB\u52A8":O.fixed?"\u5355\u51FB\u4E92\u52A8":X?"\u5355\u51FB\u4E92\u52A8 \xB7 \u53CC\u51FB\u7F16\u8F91":"\u53CC\u51FB\u7F16\u8F91"):"";if(G.panel&&(Q=qt(mh(O,G.panel).label)+" \xB7 "+qt(X.label)),G.face){let ce=F.items.find(De=>De.id===ne);Q=qt(fh(ce,G.face.axis,G.face.sign,F.rooms.find(De=>De.id===ce?.room))?"\u70B9\u51FB\u9009\u9762\uFF0C\u62D6\u52A8\u7BAD\u5934\u62C9\u4F38":"\u6B64\u9762\u56FA\u5B9A\u5728\u5B89\u88C5\u9762\u4E0A")}if(Lt.hidden=!Q,Q){Lt.textContent=Q;let ce=i.getBoundingClientRect();Lt.style.left=An(S.clientX-ce.left+14,4,Math.max(4,ce.width-Lt.offsetWidth-4))+"px",Lt.style.top=An(S.clientY-ce.top+18,4,ce.height-Lt.offsetHeight-4)+"px"}}let $t=0,ni;function Mo(){cancelAnimationFrame($t),$t=0,Lt.hidden=!0,Ze.hover(null)}function s0(S){S.pointerType==="mouse"&&(ni=S,$t||($t=requestAnimationFrame(()=>{$t=0,Yt(ni)})))}u.addEventListener("pointerleave",Mo);function r0(S){if(Mo(),S.button!==0)return;u.focus({preventScroll:!0});let G=document.pointerLockElement===u,O=u.getBoundingClientRect(),X=G?{clientX:O.left+O.width/2,clientY:O.top+O.height/2}:S,Q=Hn(X),ce=Q.id,De=G?null:Q.face,Ie=De?ne:ce,Ve=F.items.find(Rt=>Rt.id===Ie),ke=matchMedia("(pointer:coarse),(max-width:820px)").matches,Ye=Ve&&!Ve.fixed&&l?.(Ie);if(N==="inside"&&S.pointerType==="touch"&&ke&&!G&&Ig(O,S.clientX,S.clientY)&&!j&&!Ze.enabled){if(Fe?.obj||Fe?.face||Dt)return;if(!Ye){if(!Dt&&c?.startTouch(S,u)){Dt={pid:S.pointerId,x:S.clientX,y:S.clientY,id:Ie,panel:Q.panel,moved:!1,concurrent:dt.size>0},Fe&&(Fe.concurrentWalk=!0),S.preventDefault(),S.stopImmediatePropagation();return}if(Dt)return}}if(Dt&&(Dt.concurrent=!0),dt.add(S.pointerId),dt.size>1){Jt();return}if(Fe={id:Ie,face:De,panel:Q.panel,x:S.clientX,y:S.clientY,lastX:S.clientX,lastY:S.clientY,pid:S.pointerId,concurrentWalk:!!Dt||!!c?.activeTouch?.(),drag:!1,moved:!1},N==="inside"&&(b.enabled=!1,u.setPointerCapture(S.pointerId)),j){b.enabled=!1;return}if(De){b.enabled=!1,u.setPointerCapture(S.pointerId),S.stopImmediatePropagation();return}if(Fe.concurrentWalk)return;let tt=F.items.find(Rt=>Rt.id===Ie);if(!tt||tt.fixed||G||!l?.(Ie)||Ze.enabled)return;Fe.batch=!!o?.();let et=Ot(S,tt.y+(Sn.get(tt.id)||0));Fe.obj=tt,Fe.wall=Fe.batch?null:zt(S,tt);let Ct=ui(F,tt);Fe.dx=et?Ct.x-et.x:0,Fe.dz=et?Ct.z-et.z:0,b.enabled=!1,u.setPointerCapture(S.pointerId),S.stopImmediatePropagation()}function Sh(S,G){let O=An(1.65/Math.min(u.clientWidth,u.clientHeight),.0016,.0042);le+=S*O,re=An(re-G*O,-1.48,1.48),qe()}document.addEventListener("mousemove",S=>{N==="inside"&&document.pointerLockElement===u&&Sh(S.movementX,S.movementY)}),u.addEventListener("wheel",S=>{if(N!=="inside"||S.ctrlKey||document.pointerLockElement===u)return;S.preventDefault();let G=S.deltaMode===1?12:S.deltaMode===2?160:1;Sh(S.deltaX*G*.6,S.deltaY*G*.6)},{passive:!1});function o0(S){if(Dt?.pid===S.pointerId){Math.hypot(S.clientX-Dt.x,S.clientY-Dt.y)>5&&(Dt.moved=!0),Dt.moved&&c.moveTouch(S),S.preventDefault(),S.stopImmediatePropagation();return}if(!Fe){s0(S);return}if(Fe.pid!==S.pointerId||dt.size!==1)return;let G=S.clientX-Fe.lastX,O=S.clientY-Fe.lastY;if(Fe.lastX=S.clientX,Fe.lastY=S.clientY,Math.hypot(S.clientX-Fe.x,S.clientY-Fe.y)>5&&(Fe.moved=!0),Fe.face){S.stopImmediatePropagation();return}if(Fe.moved&&Fe.obj&&!Fe.drag&&(Fe.drag=!0,bo=null,t("begin",Fe.id,S.pointerType)),!(N==="inside"&&document.pointerLockElement===u)){if(N==="inside"&&Fe.moved&&!Fe.drag){Sh(G,O);return}!Fe.drag||!Fe.moved||(S.stopImmediatePropagation(),pf(S),fi(S))}}function pf(S){if(!Fe?.obj||!Fe.drag)return;let G=Fe.obj;if(Fe.batch){let ce=Ot(S,G.y+(Sn.get(G.id)||0));ce&&t("group",G.id,ce.x+Fe.dx,ce.z+Fe.dz);return}if(Fe.wall){Ut(S,Fe.wall,G.id);return}let O=Ot(S,G.mount==="ceiling"?G.y:0),X=vt(S),Q;if(["plant","small","deskLamp"].includes(G.type))for(let ce of X){if(ce.id===G.id)continue;let De=F.items.find(Ve=>Ve.id===ce.id&&Ve.room===G.room&&!Ve.hidden);if(!De||!Ca(De)||ce.up<.8)continue;let Ie=cs(De).find(Ve=>Math.abs(on(De,Ve.id).y+(Sn.get(De.id)||0)-ce.p.y)<.035);if(Ie){Q={h:ce,face:Ie};break}}if(Q){let ce=Q.h.id===G.parent;t("move",G.id,Q.h.p.x+(ce?Fe.dx:0),Q.h.p.z+(ce?Fe.dz:0),Q.h.id,Q.face.id)}else O=Ot(S,G.y+(Sn.get(G.id)||0))||O,O&&t("move",G.id,O.x+Fe.dx,O.z+Fe.dz,null)}let bo=null;function mf(S,G,O){let X=Fg(bo,S,G,O.clientX,O.clientY,O.timeStamp);bo=X.next,e(S,X.intent,G)}function Th(S,G=!1){if(Dt?.pid!==S.pointerId)return!1;let O=Dt;return Dt=null,c.endTouch(S),G&&!O.moved&&!O.concurrent&&(O.id?mf(O.id,O.panel,S):(bo=null,Ze.setEnabled(!1),e("","dismiss"))),S.stopImmediatePropagation(),!0}function a0(S){if(!Th(S,!0)&&(dt.delete(S.pointerId),!(!Fe||Fe.pid!==S.pointerId))){if(Fe.drag)jt(),t("end"),S.pointerType==="mouse"&&S.stopImmediatePropagation();else if(!Fe.moved&&j){let G=Ot(S,0);G&&(pe.length===2&&(pe=[]),pe.push(G),n(pe),Ae&&(Ae.geometry.dispose(),Ae.material.dispose(),Ae.removeFromParent(),Ae=null),pe.length===2&&(Ae=new Ci(new Pt().setFromPoints(pe.map(O=>St(O.x,.08,O.z))),new Wn({color:"#d24f24"})),d.add(Ae),ze()))}else!Fe.moved&&Fe.face?Ze.choose(Fe.face):!Fe.moved&&!Fe.concurrentWalk&&Fe.id?mf(Fe.id,Fe.panel,S):Fe.moved||(bo=null,Ze.setEnabled(!1),e("","dismiss"));Jt(!1)}}u.addEventListener("pointerdown",r0,!0),u.addEventListener("pointermove",o0,!0),u.addEventListener("pointerup",a0,!0),u.addEventListener("pointercancel",S=>{Th(S)||(dt.delete(S.pointerId),Jt())}),u.addEventListener("lostpointercapture",S=>{Th(S)||(dt.delete(S.pointerId),Fe?.pid===S.pointerId&&Jt())}),document.addEventListener("pointerlockchange",()=>{i.classList.toggle("mouseLook",document.pointerLockElement===u),document.pointerLockElement===u&&Ze.setEnabled(!1)});let l0=Xm(h,x.texture);return new ResizeObserver(T).observe(i),R(),He(!1),{sync:Ga,photoPreview(){return Vd(h,x.texture,420,300)},preview(S){return l0(C.get(S))},mouseLook(){return u.requestPointerLock()},fit:Y,prepareInterior:xo,playIntro:zi,setMode:bh,highlight:Pe,highlightGroup:Ha,reject:Se,clearRejected:Ne,precisionGuide:Z,clearPrecisionGuide:z,precisionReadout:K,rotationGuide:Kt,setInteraction(S,G){te=S,ie=G,ze()},exitStretch(){return Ze.enabled?(Ze.setEnabled(!1),!0):!1},rotatePlan(){N==="plan"&&(ct=!ct,Y(H))},setLayers(S){Object.assign(Ee,S),di(),we(),Ga(F)},lighting:He,walk:mt,stance:Me,zoom(S){N!=="inside"&&(E.zoom=An(E.zoom*S,.35,12),E.updateProjectionMatrix(),ze())},measure(S){Ze.setEnabled(!1),j=S,pe=[],Ae&&(Ae.removeFromParent(),Ae=null),ze()},screen(S){let G=C.get(S);if(!G)return null;let O=new Xt().setFromObject(G).getCenter(St()).project(_),X=u.getBoundingClientRect();return[X.left+(O.x+1)*X.width/2,X.top+(1-O.y)*X.height/2]}}}var cS={"fixed-1":[1.50025,.003,5.086,1.0595,.512,.8005,0],"kitchen-hob":[1.485,.74,5.099,.351,.362,.04578,0],"fixed-2":[1.4955,.045,6.332,1.083,.594,.9015,0],"kitchen-washer":[1.735,.017,6.3015,.59,.628,.814,0],"kitchen-plant":[.65303,1.692,6.15822,.51731,.40517,.30348,0],"fixed-10":[1.495,1.539,5.095,.812,.494,.171,0],"closet-desk":[3.3525,.02,-.878,.541,1.36,.82158,0],"closet-monitor":[3.43318,.7485,-.9055,.22932,.88509,.4655,0],"closet-mirror":[3.14584,.022,-2.30931,.23121,.38703,1.51907,0],"closet-seat":[2.3875,.0215,-2.83321,1.235,.54242,.54651,0],"closet-curtain":[2.504,.533,-2.98219,.97,.0914,1.137,0],"bed-shelf":[1.522,.875,-2.7585,.202,.533,.248,0],"bed-board":[1.612,1.0785,-2.66954,.032,.77307,.745,0],"bed-lamp":[.2035,.89,-2.986,.212,.212,.332,0],"bed-fan":[.5405,.769,-2.927,.1358,.126,.19091,0],"bed-curtain":[1.0355,.428,-2.942,1.131,.058,1.712,0],"living-tv":[2.831,0,.37,.82593,.38093,.94344,5],"living-piano":[3.44,.0245,.985,.36,1.29,1.0615,0],"living-stool":[2.955,.025,.98,.29,.8,.481,0],"living-pc":[3.42,0,1.985,.4,.64,1.12374,0],"living-console":[1.5095,.008,2.66352,.965,.40496,.9285,0],"living-device":[1.9855,.0175,2.54,.285,.27,.5915,0],"living-lamp":[2.02,.025,2.747,.316,.316,1.41,0],"living-bench":[.202,.0175,.695,.358,.668,.4395,0],"living-plant":[1.73133,.9385,2.7,.23446,.32301,.323,0],"fixed-13":[1.4675,.0185,4.696,.627,.031,1.998,0]},cf={"living-pc":["living-monitor","living-input"],"living-tv":["living-tv-screen"],"closet-desk":["closet-input","closet-tower","closet-laptop-stand"]},Rs=(i,e)=>Math.abs(i-e)<2e-4,Xg=i=>i*Math.PI/180,qg=(i,e,t)=>[i*Math.cos(t)+e*Math.sin(t),e*Math.cos(t)-i*Math.sin(t)];function hS(i,e){return cs(i).map(n=>on(i,n.id)).reduce((n,s)=>!n||Math.abs(s.y-e)<Math.abs(n.y-e)?s:n,null)}function Yg(i,e){if(i.geometryRevision!==4)return;if(i.items.some(l=>l.asset==="kitchen-fan-cabinet")){i.geometryRevision=5;return}let t=new Map(e.items.map(l=>[l.id,l])),n=new Map(i.items.map(l=>[l.id,structuredClone(l)])),s=new Map(i.items.map(l=>[l.id,l])),r=new Map;for(let l of i.items){let h=l.asset||l.id,u=t.get(h);if(!u)continue;let d=cS[h];if(d){let f=l.size.map((m,x)=>m/d[3+x]);if(r.set(l.id,f),l.fixed&&!l.curtain)Object.assign(l,{x:u.x,y:u.y,z:u.z,angle:u.angle,size:[...u.size]});else{let m=l.room===u.room&&Rs(l.x,d[0])&&Rs(l.z,d[2])&&Rs(l.angle,d[6]);m&&Object.assign(l,{x:u.x,z:u.z}),m&&Rs(l.y,d[1])&&(l.y=u.y),l.size=u.size.map((x,p)=>x*f[p])}}for(let f of["solids","foot","faces"])u[f]?l[f]=structuredClone(u[f]):delete l[f];if(cf[h]){l.type=u.type;let f={"living-pc":"\u767D\u8272\u7535\u8111\u684C\u53CA\u663E\u793A\u5668","living-tv":"\u9ED1\u5C4F\u4E0E\u7A84\u67B6","closet-desk":"\u767D\u8272\u7535\u8111\u684C"};l.name.startsWith(f[h])&&(l.name=u.name+l.name.slice(f[h].length))}l.mainLight&&l.id==="light-kitchen"&&(l.fixtureStyle="batten",l.size.every((f,m)=>Rs(f,[.32,.32,.075][m]))&&(l.size=[...u.size],l.y+=.075-u.size[2]))}let o=new Set;function a(l){if(o.has(l.id))return;o.add(l.id);let h=s.get(l.parent);if(!h)return;a(h);let u=n.get(l.id),d=n.get(h.id);if(!h.fixed&&Rs(l.x,u.x)&&Rs(l.z,u.z)&&(l.x+=h.x-d.x,l.z+=h.z-d.z),!on(d,u.surfaceId))return;let m=hS(h,u.y);if(!m)return;let x=h.asset||h.id;cf[x]||x==="fixed-1"||u.surfaceId&&m.id!==u.surfaceId?(l.surfaceId=m.id,l.y=m.y+.002):Rs(l.y,u.y)&&(l.y+=h.y-d.y)}for(let l of i.items)a(l);let c=new Set(s.keys());for(let l of[...i.items]){let h=l.asset||l.id,u=cf[h];if(!u)continue;let d=t.get(h),f=r.get(l.id)||[1,1,1];for(let m of u){let x=structuredClone(t.get(m)),[p,g]=qg(x.x-d.x,x.z-d.z,-Xg(d.angle)),[y,M]=qg(p*f[0],g*f[1],Xg(l.angle));x.id=l.id===h&&!c.has(m)?m:mg(),c.add(x.id),Object.assign(x,{x:l.x+y,z:l.z+M,y:l.y+(x.y-d.y)*f[2],room:l.room,angle:l.angle+x.angle-d.angle,stored:l.stored,size:x.size.map((v,E)=>v*f[E])}),x.parent&&(x.parent=l.id),l.hidden&&(x.hidden=!0),l.color&&(x.color=l.color),m==="living-tv-screen"&&"powered"in l&&(x.powered=l.powered,delete l.powered),i.items.push(x)}}for(let l of["kitchen-bin","bath-heater","kitchen-fan-cabinet"])c.has(l)||i.items.push(structuredClone(t.get(l)));i.geometryRevision=5}var uS={"living-console":{x:1.4345,y:.008,z:2.66352,angle:0,size:[.965,.40496,.9285],room:"living",parent:null},"living-plant":{x:1.65633,y:.9385,z:2.7,angle:0,size:[.23446,.32301,.323],room:"living",parent:"living-console"},"bed-bed":{x:.5705,y:.0375,z:-1.784,angle:0,size:[1.099,1.928,.744],room:"bed",parent:null},"bed-desk":{x:.394,y:.0065,z:-2.9365,angle:0,size:[.738,.337,.8785],room:"bed",parent:null},"bed-lamp":{x:.2035,y:.887,z:-2.96,angle:0,size:[.212,.212,.332],room:"bed",parent:"bed-desk"},"bed-fan":{x:.5405,y:.7645,z:-2.927,angle:0,size:[.1358,.126,.19091],room:"bed",parent:"bed-desk"},"living-piano":{x:3.44,y:.0245,z:1.045,angle:0,size:[.36,1.29,.8771],room:"living",parent:null},"living-stool":{x:2.955,y:.025,z:1.04,angle:0,size:[.29,.8,.481],room:"living",parent:null},"living-pc":{x:3.42,y:0,z:2.01,angle:0,size:[.4,.64,.6985],room:"living",parent:null},"living-monitor":{x:3.464,y:.7005,z:2.01,angle:0,size:[.216,.5376,.42824],room:"living",parent:"living-pc"},"living-input":{x:3.292,y:.7005,z:2.04695,angle:0,size:[.1,.4131,.0335],room:"living",parent:"living-pc"},"living-bench":{x:.202,y:.0175,z:.747,angle:0,size:[.358,.668,.4395],room:"living",parent:null},"bath-heater":{x:2.733,y:1.34821,z:3.18736,angle:0,size:[.162,.26129,.62879],room:"bath",parent:null},"bed-vanity-mirror":{x:.408,y:.7645,z:-2.964,angle:0,size:[.122,.197,.251],room:"bed",parent:"bed-desk"}},dS=[["living-bench"],["living-console","living-plant"],["living-piano","living-stool","living-pc","living-monitor","living-input"],["bed-desk","bed-bed","bed-lamp","bed-fan","bed-vanity-mirror"],["bath-heater"]],fS=["bath-mirror-cabinet","hall-door-mirror","living-iron-gate","living-trash-bin"],hf=(i,e)=>Math.abs(i-e)<3e-4;function Zg(i,e){let t=new Map(e.items.map(s=>[s.id,s])),n=(s,r)=>s&&r&&s.asset===s.id&&s.room===r.room&&(s.parent||null)===r.parent&&!s.stored&&["x","y","z","angle"].every(o=>hf(s[o],r[o]))&&s.size.every((o,a)=>hf(o,r.size[a]));for(let s of i.items){let r=t.get(s.asset);r?.cabinetDoors&&(s.cabinetDoors=!0),hi(s)&&r&&(s.name=r.name,s.open=s.open??r.open),rh.includes(s.id)&&r&&!s.stored&&["x","y","z","angle"].every(o=>hf(s[o],r[o]))&&(s.doorMount="living-iron-gate")}for(let s of fS)!i.items.some(r=>r.id===s)&&t.has(s)&&i.items.push(structuredClone(t.get(s)));for(let s of dS){let r=new Map;for(let a of s){let c=i.items.find(h=>h.id===a),l=t.get(a);n(c,uS[a])&&l&&r.set(a,{...c,x:l.x,y:l.y,z:l.z,angle:l.angle,size:[...l.size]})}if(!r.size)continue;let o={...i,items:i.items.map(a=>r.get(a.id)||a)};for(let a of o.items.filter(c=>c.parent&&r.has(c.parent)&&!r.has(c.id))){let c=i.items.find(h=>h.id===a.parent),l=r.get(a.parent);r.set(a.id,{...a,y:a.y+As(l,a.surfaceId)-As(c,a.surfaceId)})}if(o.items=i.items.map(a=>r.get(a.id)||a),o.items.filter(a=>r.has(a.id)&&!a.fixed&&!a.stored).every(a=>!Bi(o,a)))for(let a of i.items)r.has(a.id)&&Object.assign(a,r.get(a.id))}for(let s of i.items.filter(r=>!r.fixed&&!r.stored&&!r.parent&&$d(i,r))){let r={...s},o=new Set,a=!1;for(let c=.005;c<=.5&&!a;c+=.005)for(let l=0;l<16&&!a;l++){let h=l*Math.PI/8,u={...r,x:r.x+c*Math.cos(h),z:r.z+c*Math.sin(h)},d=[u.x.toFixed(4),u.z.toFixed(4)].join(",");if(o.has(d))continue;o.add(d);let f=yg(i,s.id,u);if(Array.isArray(f)){for(let m of f)Object.assign(i.items.find(x=>x.id===m.id),m);a=!0}}}i.geometryRevision=10}function pS(i){if(i.lightCenterRevision>=1)return i;for(let e of i.rooms){let t=i.items.find(s=>s.mainLight&&!s.stored&&s.room===e.id&&(s.id==="light-"+e.id||e.id==="bed"&&s.id==="light-bed-2"));if(!t)continue;let n=xg(i,t);if(Array.isArray(n))for(let s of n)Object.assign(i.items.find(r=>r.id===s.id),s)}return i.lightCenterRevision=2,i}function mS(i,e){let t=new Map(e.items.map(n=>[n.id,n]));for(let n of i.rooms){let s=e.rooms.find(r=>r.id===n.id);s&&["hall","kitchen","bath"].includes(n.id)&&(n.bounds=[...s.bounds])}for(let n of i.items){let s=t.get(n.asset||n.id);s?.foot&&(n.foot=[...s.foot]),s?.faces&&(n.faces=structuredClone(s.faces)),n.room==="kitchen"&&(n.z+=.16),n.room==="bath"&&(n.fixed&&s?Object.assign(n,{x:s.x,z:s.z,size:[...s.size]}):n.id==="light-bath"?n.z+=.08:n.z>=3.92&&(n.z+=.16)),n.id==="living-tv"&&n.room==="living"&&Math.abs(n.x-3.01213)<2e-4&&Math.abs(n.z-.28599)<2e-4&&n.angle===0&&Object.assign(n,{x:s.x,z:s.z,angle:s.angle})}for(let n of i.items.filter(s=>s.parent&&!s.surfaceId)){let s=i.items.find(r=>r.id===n.parent);if(s)if(n.id==="living-plant"&&s.asset==="living-console"&&Math.abs(n.y-s.y-.745)<.005){let r=on(s,"shelf"),a=po(n,{...r,size:[r.w,r.d,.02]})&&ao(n,r,n.x,n.z);a?Object.assign(n,a,{surfaceId:"shelf",y:r.y+.002}):(n.surfaceId="top",n.y=on(s,"top").y+.002)}else s.faces?.length&&(n.surfaceId=s.faces.reduce((r,o)=>Math.abs(on(s,o.id).y-n.y)<Math.abs(on(s,r.id).y-n.y)?o:r).id)}for(let n of e.items.filter(s=>s.curtain))i.items.some(s=>s.id===n.id)||i.items.push(structuredClone(n));i.geometryRevision=3}var gS=["fixed-0","fixed-1","fixed-3","fixed-4","fixed-6","fixed-9","fixed-10","fixed-13"],dn=(i,e)=>Math.abs(i-e)<2e-4;function xS(i,e){let t=new Map(e.items.map(o=>[o.id,o])),n=o=>e.rooms.find(a=>a.id===o).bounds,s=n("bath")[3]-4.605;for(let o of i.rooms)["bath","kitchen","hall"].includes(o.id)&&(o.bounds=[...n(o.id)]);for(let o of gS){let a=i.items.find(l=>l.id===o&&l.fixed);if(!a)continue;let c=t.get(o);for(let l of i.items.filter(h=>h.parent===o)){let h=o==="fixed-0"?s*Math.min(1,Math.max(0,(5.34-l.z)/.5949999999999998)):c.z-a.z;for(let u of Es(i,l.id))u.x+=c.x-a.x,u.z+=h}Object.assign(a,{x:c.x,z:c.z,size:[...c.size]}),c.faces&&(a.faces=structuredClone(c.faces))}let r=i.items.find(o=>o.id==="bath-rug"&&o.room==="bath"&&!o.stored);if(r&&dn(r.size[1],.23)){let o=t.get(r.id);r.size[1]=o.size[1],dn(r.x,1.568)&&dn(r.z,3.607)&&dn(r.angle||0,0)&&(r.x=o.x,r.z=o.z)}for(let o of i.items.filter(a=>!a.fixed&&!a.parent&&!a.stored)){if(o.room!=="bath"&&o.room!=="kitchen")continue;let a=(o.angle||0)*Math.PI/180,c=(Math.abs(Math.sin(a))*o.size[0]+Math.abs(Math.cos(a))*o.size[1])/2,l=o.room==="bath"&&o.mount==="wall"&&Math.abs(o.z+c-4.605)<.025,h=o.room==="kitchen"&&["wall","floor"].includes(o.mount)&&o.z-c>=4.665&&o.z-c<n("kitchen")[1];if(l||h)for(let u of Es(i,o.id))u.z+=s;else if(o.id==="light-"+o.room&&o.mainLight){let u=t.get(o.id);u&&dn(o.x,u.x)&&dn(o.z,u.z-s/2)&&(o.z=u.z)}}i.geometryRevision=4}function _S(i,e){let t=new Map(e.items.map(r=>[r.id,r])),n={"fixed-5":[2.51925,4.305,.5805,.365,.725],"bed-curtain":[1.0355,-2.99944,1.131,.17288,1.70699]};for(let r of i.items){let o=t.get(r.asset);if(o){if(r.asset==="bed-desk"){let a=i.items.filter(l=>l.parent===r.id&&l.surfaceId),c=a.map(l=>on(r,l.surfaceId)?.y);r.faces=structuredClone(o.faces),r.name==="\u7A97\u8FB9\u767D\u8272\u53F0\u9762"&&(r.name=o.name),a.forEach((l,h)=>{let u=on(r,l.surfaceId)?.y-c[h];if(Number.isFinite(u)&&Math.abs(u)>1e-4)for(let d of Es(i,l.id))d.y+=u})}else if(n[r.asset]){let[a,c,...l]=n[r.asset];r.size.every((h,u)=>dn(h,l[u]))&&(r.size=[...o.size]),dn(r.x,a)&&dn(r.z,c)&&Object.assign(r,{x:o.x,z:o.z})}else if(r.asset==="bath-stool"){let a=on(r,"top").y;r.size.every((l,h)=>dn(l,[.298,.393,.128][h]))&&(r.size=[...o.size]),dn(r.x,2.2785)&&dn(r.z,4.305)&&(r.x=o.x),r.faces=structuredClone(o.faces);let c=on(r,"top").y-a;for(let l of Es(i,r.id))l.id!==r.id&&(l.y+=c)}else continue;r.solids=structuredClone(o.solids)}}let s=i.items.find(r=>r.id==="bed-desk"&&r.asset==="bed-desk");if(s){let r=t.get(s.asset),o=s.angle*Math.PI/180;for(let a of["bed-vanity-mirror","bed-vanity-chair"]){if(i.items.some(u=>u.id===a))continue;let c=structuredClone(t.get(a)),l=(c.x-r.x)*s.size[0]/r.size[0],h=(c.z-r.z)*s.size[1]/r.size[1];Object.assign(c,{room:s.room,angle:s.angle,stored:s.stored,x:s.x+l*Math.cos(o)+h*Math.sin(o),z:s.z+h*Math.cos(o)-l*Math.sin(o)}),c.parent&&(c.y=on(s,c.surfaceId).y+.002),s.hidden&&(c.hidden=!0),!c.stored&&Bi(i,c)&&(c.stored=!0,c.mount="floor",delete c.parent,delete c.surfaceId),i.items.push(c)}}i.geometryRevision=7}function yS(i,e){let t=e.items.find(s=>s.id==="fixed-1"),n=e.items.find(s=>s.id==="kitchen-bin");for(let s of i.items.filter(r=>r.asset==="fixed-1")){if(!dn(s.faces?.[0]?.h??0,t.faces[0].h)){let r=s.size[2]/.37556,o=(.35294-t.y)*r,a=Math.max(0,s.y-o);s.size[2]+=s.y-a,s.y=a}s.solids=structuredClone(t.solids),s.faces=structuredClone(t.faces)}for(let s of i.items.filter(r=>r.asset==="kitchen-bin")){let r=[.47,.339,.3145];if(s.room===n.room&&dn(s.x,1.51)&&dn(s.z,5.11)&&dn(s.y,.0085)&&dn(s.angle,0)&&!s.parent&&s.mount==="floor"&&s.size.every((a,c)=>dn(a,r[c]))){let a={...s,x:n.x,y:n.y,z:n.z,size:[...n.size],foot:[...n.foot]};(s.stored||!Bi(i,a))&&Object.assign(s,a)}s.foot=[...n.foot]}i.geometryRevision=8}var _h={"living-tv":{x:2.831,y:0,z:.37,angle:5,size:[.82593,.38093,.3835]},"living-tv-screen":{x:2.83277,y:.3855,z:.36984,angle:5,size:[.77384,.19498,.56294]}};function vS(i){return{...i,items:i.items.map(e=>_h[e.id]?{...e,..._h[e.id]}:e)}}function Kg(i,e){let t=new Map;for(let r of i.items){let o=_h[r.asset],a=o&&e.items.find(c=>c.id===r.asset);if(a){for(let c of["solids","faces","foot"])a[c]?r[c]=structuredClone(a[c]):delete r[c];i.kind==="sample"&&r.id===a.id&&r.room===a.room&&r.parent===a.parent&&["x","y","z","angle"].every(c=>dn(r[c],o[c]))&&r.size.every((c,l)=>dn(c,o.size[l]))&&t.set(r.id,{...r,x:a.x,y:a.y,z:a.z,angle:a.angle,size:[...a.size]})}}let n={...i,items:i.items.map(r=>t.get(r.id)||r)},s=new Set([...t.keys()].flatMap(r=>Es(n,r).map(o=>o.id)));if(n.items.filter(r=>s.has(r.id)&&!r.stored).every(r=>!Bi(n,r)))for(let r of i.items)t.has(r.id)&&Object.assign(r,t.get(r.id));i.geometryRevision=9}function jg(i,e){i.inputRevision||(e=rg(e));let t=new Set(e.items.filter(s=>s.cabinetDoors).map(s=>s.id));for(let s of i.items)t.has(s.asset)&&(s.cabinetDoors=!0),Cg(s);if(i.kind!=="sample")return!(i.geometryRevision>=9)&&i.items.some(s=>_h[s.asset])&&Kg(i,e),Ia(i);let n=i.geometryRevision>=5?e:vS(e);if(i.geometryRevision>=3||mS(i,n),i.geometryRevision===3&&xS(i,e),Yg(i,n),i.geometryRevision===5){let s=new Set(i.items.map(r=>r.id));for(let r of e.items.filter(o=>o.doorPaper))!s.has(r.id)&&i.rooms.some(o=>o.id===r.room)&&i.items.push(structuredClone(r));i.geometryRevision=6}if(i.geometryRevision===6&&_S(i,e),i.geometryRevision===7&&yS(i,e),i.geometryRevision===8&&Kg(i,e),i.geometryRevision===9&&Zg(i,e),i.geometryRevision===10){let s=i.items.find(a=>a.id==="bath-heater"&&a.asset==="bath-heater"&&a.fixed),r=e.items.find(a=>a.id==="bath-heater");s&&r&&Math.abs(s.x-2.225)<.001&&(s.x=r.x);let o=i.items.find(a=>a.id==="hall-door-mirror"&&a.doorMount==="fixed-16"&&!a.stored);if(o){let a=Pg(i,o,0,0);a&&!Bi(i,a)&&Object.assign(o,a)}i.geometryRevision=11}if(i.geometryRevision===11){let s={x:.2478432637897476,y:.342,z:3.436018466535344},r=i.items.find(l=>l.id==="hall-door-mirror"&&l.asset==="hall-door-mirror"&&l.doorMount==="fixed-16"&&!l.stored),o=e.items.find(l=>l.id==="hall-door-mirror");r&&o&&["x","y","z"].every(l=>Math.abs(r[l]-s[l])<5e-4)&&r.size.every((l,h)=>Math.abs(l-o.size[h])<5e-4)&&Object.assign(r,{x:o.x,y:o.y,z:o.z});for(let l of["fixed-3","fixed-5","fixed-6"]){let h=i.items.find(d=>d.id===l&&d.fixed),u=e.items.find(d=>d.id===l);h&&u&&(Object.assign(h,{x:u.x,y:u.y,z:u.z,size:[...u.size]}),u.solids&&(h.solids=structuredClone(u.solids)))}let a=i.items.find(l=>l.id==="bath-stool"&&!l.stored&&l.room==="bath"),c=e.items.find(l=>l.id==="bath-stool");a&&c&&Math.abs(a.x-2.28007)<5e-4&&Math.abs(a.z-4.305)<5e-4&&Math.abs(a.y-.0105)<5e-4&&a.size.every((l,h)=>Math.abs(l-c.size[h])<5e-4)&&(a.z=c.z),i.geometryRevision=12}if(i.geometryRevision===12){let s=e.items.find(o=>o.id==="fixed-6"),r=i.items.find(o=>o.id==="fixed-6"&&o.asset==="fixed-6"&&o.fixed);s&&r&&(r.solids=structuredClone(s.solids)),i.geometryRevision=13}return lh(Ia(pS(i)))}var ln=i=>document.getElementById(i),e0=matchMedia("(prefers-reduced-motion: reduce)"),lr=document.body,Cs,Ba=!1,vh=null,t0,Mh,uf,za=i=>lr.dataset.phase=i,ff=i=>ln("loadStatus").textContent=i,Ua=(i,e)=>new Promise(t=>{if(i<=0||e?.aborted||e0.matches){t();return}let n=()=>{clearTimeout(s),e?.removeEventListener("abort",n),t()},s=setTimeout(n,i);e?.addEventListener("abort",n,{once:!0})}),Fa=(i,e)=>(lr.dataset.loadStage=i,ff(e),performance.now()),Jg=(i,e,t)=>Ua(Math.max(0,e-(performance.now()-i)),t),MS="http://www.w3.org/2000/svg";function yh(i,e){let t=document.createElementNS(MS,i);for(let[n,s]of Object.entries(e))t.setAttribute(n,s);return t}function $g(i){let e=ln("roomPlan");if(e.replaceChildren(),!i?.length)return;let t=Math.min(...i.map(u=>u.bounds[0])),n=Math.max(...i.map(u=>u.bounds[2])),s=Math.min(...i.map(u=>u.bounds[1])),r=Math.max(...i.map(u=>u.bounds[3])),o=Math.min(322/(r-s),143/(n-t)),a=(420-(r-s)*o)/2,c=(290-(n-t)*o)/2,l={living:"\u5BA2\u5EF3",bed:"\u81E5\u5BA4",closet:"\u8863\u5E3D\u9593",hall:"\u8D70\u5ECA",kitchen:"\u5EDA\u623F",bath:"\u885B\u6D74"},h={living:"#eee2cf",bed:"#f0e5d6",closet:"#e1d2bf",hall:"#e6d8c4",kitchen:"#e9e0d0",bath:"#dfd9cf"};i.forEach((u,d)=>{let[f,m,x,p]=u.bounds,g=a+(m-s)*o,y=c+(f-t)*o,M=(p-m)*o,v=(x-f)*o,E=yh("g",{class:"room-plan-tile","data-room":u.id,style:"--room-delay:"+d*75+"ms"});E.append(yh("rect",{x:g+2,y:y+3,width:M,height:v,rx:1,fill:"#a78c6b",opacity:".14"})),E.append(yh("rect",{x:g,y,width:M,height:v,rx:1,fill:h[u.id]||"#eadbc6",stroke:"#aa8767","stroke-width":"1.8"}));let A=yh("text",{x:g+M/2,y:y+v/2+3.5,fill:"#75583e","font-size":Math.min(11,v*.24,M/(u.id==="closet"?3.4:2.6)),"text-anchor":"middle","font-weight":"550"});A.textContent=l[u.id]||u.name,E.append(A),e.append(E)}),ln("roomArt").classList.add("has-plan")}var Qg=async i=>{let e=await fetch(new URL("../"+i,location.href));if(!e.ok)throw Error("\u7121\u6CD5\u8F09\u5165 "+i);return e.arrayBuffer()};function bS(){ln("headline").textContent="\u6E96\u5099\u9032\u5165\u4F60\u7684\u6EAB\u99A8\u5C0F\u7AA9",ln("subline").hidden=!0,ln("subline").textContent="",lr.classList.remove("show-welcome"),clearTimeout(t0),clearTimeout(Mh),ln("skip").hidden=!1,ln("after").hidden=!0,ln("retry").hidden=!0,za("loading"),Fa("rooms","\u6B63\u5728\u6E96\u5099\u623F\u9593\u5E03\u5C40")}async function df(){await Cs.setMode("inside"),Cs.fit("living"),za("done"),ln("skip").hidden=!0,ln("after").hidden=!1,lr.classList.add("show-welcome"),t0=setTimeout(()=>lr.classList.remove("show-welcome"),2100),Ba=!1}function n0(){vh&&(vh.abort(),ln("skip").hidden=!0,clearTimeout(Mh),lr.dataset.phase==="loading"&&ff("\u8F09\u5165\u5B8C\u6210\u5F8C\u5C07\u76F4\u63A5\u9032\u5165\u5BA2\u5EF3"))}ln("skip").onclick=n0;ln("retry").onclick=()=>location.reload();ln("replay").onclick=()=>i0();window.addEventListener("keydown",i=>{i.key==="Escape"&&Ba&&n0()});async function i0({first:i=!1}={}){if(Ba)return;Ba=!0,vh=new AbortController;let e=vh.signal;bS();try{Fa("rooms","\u6B63\u5728\u6E96\u5099\u623F\u9593\u5E03\u5C40");let t,n;if(Cs)$g(uf);else{let o=JSON.parse(new TextDecoder().decode(await Qg("home.json")));uf=o.rooms,$g(uf),t=gg(o),n=jg(_g(structuredClone(t)),t)}await Ua(880,e);let s=Fa("furniture","\u6B63\u5728\u8F09\u5165\u5BB6\u5177");await Ua(90,e),Cs||(Cs=await Wg(ln("stage"),()=>{},()=>{},()=>{},Qg,()=>{},()=>!1,()=>{},null,()=>!1)),await Jg(s,960,e);let r=Fa("lighting","\u6B63\u5728\u6E96\u5099\u5BA4\u5167\u5149\u5F71");if(await Ua(80,e),n&&Cs.sync(n,t.items),await Cs.prepareInterior(),await Jg(r,480,e),Fa("ready","\u8F09\u5165\u5B8C\u6210"),e.aborted||e0.matches){await df();return}if(await Ua(320,e),e.aborted){await df();return}await Cs.playIntro("living","",{signal:e,onReady(){e.aborted||(za("opening"),Mh=setTimeout(()=>{e.aborted||za("flight")},610))}}),clearTimeout(Mh),await df()}catch(t){console.error(t),Ba=!1,za("loading"),lr.dataset.loadStage="lighting",ln("skip").hidden=!0,ln("headline").textContent="\u8F09\u5165\u672A\u5B8C\u6210",ln("subline").hidden=!1,ln("subline").textContent="\u8ACB\u91CD\u65B0\u8A66\u8A66\u3002",ff("\u9700\u8981\u652F\u63F4 WebGL 2 \u7684\u700F\u89BD\u5668"),ln("retry").hidden=!1}}i0({first:!0});})();
