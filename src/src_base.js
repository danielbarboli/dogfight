(function(){
'use strict';
const BOOT={js:performance.now()};
const $=id=>document.getElementById(id);
if(typeof THREE==='undefined'){ document.body.insertAdjacentHTML('beforeend','<p style="position:fixed;left:20px;top:20px">Não consegui carregar o Three.js.</p>'); return; }

/* ================= base ================= */
// toda cor escrita em hexadecimal é sRGB; a conta de luz é linear
(function(){ const sh=THREE.Color.prototype.setHex; THREE.Color.prototype.setHex=function(h){ sh.call(this,h); return this.convertSRGBToLinear(); }; })();
const V3=THREE.Vector3, Q=THREE.Quaternion, clamp=THREE.MathUtils.clamp, lerp=THREE.MathUtils.lerp;
const AX=new V3(1,0,0), AY=new V3(0,1,0), AZ=new V3(0,0,1);
const _q1=new Q(), _qi=new Q(), _v1=new V3(), _v2=new V3(), _v3=new V3(), _v4=new V3(), _cc=new V3(), _s=new V3(), _c1=new V3(), _p0=new V3(), _o=new V3(), _t=new V3(), _l=new V3();
const rand=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
function mulberry(seed){ return function(){ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }

let renderer;
try{
  renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance',stencil:false});
}catch(e){ document.body.insertAdjacentHTML('beforeend','<p style="position:fixed;left:20px;top:20px">Seu navegador não conseguiu iniciar o WebGL.</p>'); return; }
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.NoToneMapping;          // quem converte HDR -> tela é a passada final (postFX)
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
$('stage').appendChild(renderer.domElement);

const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(66,1,0.5,16000);
scene.fog=new THREE.Fog(0xb9d6ea,1600,7500);

/* ================= luz do dia: uma só receita para céu, névoa, mar e reflexos ================= */
const skyU={sunDir:{value:new V3(.58,.50,.40).normalize()}};
const SD=skyU.sunDir.value.clone(), MD=new V3(-.42,.56,-.50).normalize(), NIGHT={v:0,to:0}, f3=v=>v.x.toFixed(5)+','+v.y.toFixed(5)+','+v.z.toFixed(5);
const SKY_GLSL=`
#ifndef SKYFN
#define SKYFN
#ifndef NT
#ifdef USE_FOG
#define NT fogNear
#define SUN fogColor
#else
#define NT 0.
#define SUN SUN0
#endif
#endif
const vec3 SUN0=vec3(${f3(SD)}); const vec3 MOON=vec3(${f3(MD)});
float hs2(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453); }
// tinta geral da luz para o que não usa as lâmpadas da cena: dia -> pôr do sol -> luar
vec3 dayTint(){ vec3 c=mix(vec3(1.),vec3(1.,.56,.34)*.78,smoothstep(.04,.40,NT)); return mix(c,vec3(.085,.125,.215),smoothstep(.44,.80,NT)); }
vec3 skyNight(vec3 d){ float h=max(d.y,1e-4), s=max(dot(d,MOON),1e-4); vec3 c=mix(vec3(.030,.052,.105),vec3(.0045,.0085,.026),1.-exp(-h*3.2)); c+=vec3(.55,.68,1.)*(pow(s,7.)*.030+pow(s,60.)*.10); return c; }
vec3 skyDusk(vec3 d){ float h=max(d.y,1e-4), s=max(dot(d,normalize(vec3(SUN0.x,.035,SUN0.z))),1e-4); vec3 c=mix(vec3(.62,.34,.30),vec3(.055,.075,.20),1.-exp(-h*2.7)); c=mix(c,vec3(1.15,.46,.13),exp(-h*7.)*(.25+.75*pow(s,1.6))); c+=vec3(1.,.48,.16)*(pow(s,6.)*.35+pow(s,60.)*.9); return c; }
vec3 skyDay(vec3 d){
  float h=max(d.y,1e-4), s=max(dot(d,SUN0),1e-4);
  vec3 c=mix(vec3(.50,.745,.93),vec3(.022,.125,.45),1.-exp(-h*3.4));
  c=mix(c,vec3(.80,.87,.90),exp(-h*13.)*.62);
  c+=vec3(1.,.70,.38)*(pow(s,5.)*.13+pow(s,40.)*.30)*(1.-.5*h);
  return c; }
vec3 skyCol(vec3 d){ if(NT<.004) return skyDay(d); if(NT>.82) return skyNight(d); vec3 c=mix(skyDay(d),skyDusk(d),smoothstep(.04,.40,NT)); return mix(c,skyNight(d),smoothstep(.44,.80,NT)); }
vec3 hazeCol(vec3 d){ vec3 q=normalize(vec3(d.x,.12,d.z)); float s=max(dot(q,SUN),1e-4); vec3 c=vec3(.38,.60,.82)+vec3(.62,.42,.20)*pow(s,4.)*.75; if(NT<.004) return c; c=mix(c,vec3(.50,.32,.31)+vec3(.75,.30,.05)*pow(s,3.),smoothstep(.04,.40,NT)); return mix(c,vec3(.024,.040,.080)+vec3(.05,.065,.10)*pow(s,6.),smoothstep(.44,.80,NT)); }
// luz e reflexo do ambiente direto do céu (sem textura): em cima o céu, embaixo mar/areia
vec3 envIrr(vec3 n){ float s=max(dot(n,SUN),0.); vec3 u=vec3(.36,.52,.74)+vec3(.30,.22,.12)*s, g=vec3(.23,.25,.20); vec3 e=mix(g,u,smoothstep(-1.,1.,n.y)); if(NT<.004) return e; e=mix(e,mix(vec3(.17,.13,.12),vec3(.34,.27,.34)+vec3(.45,.20,.05)*s,smoothstep(-1.,1.,n.y)),smoothstep(.04,.40,NT)); return mix(e,mix(vec3(.030,.036,.052),vec3(.070,.100,.170),smoothstep(-1.,1.,n.y)),smoothstep(.44,.80,NT)); }
vec3 envRad(vec3 r,float ro){ float w=ro*ro; vec3 u=mix(skyCol(normalize(vec3(r.x,abs(r.y)+.02,r.z))),envIrr(vec3(r.x,abs(r.y),r.z)),clamp(w*1.3,0.,1.)); vec3 g=mix(vec3(.07,.17,.20),vec3(.40,.50,.54),exp(-abs(r.y)*6.))*dayTint(); return mix(g,u,smoothstep(-.03-w,.03+w,r.y)); }
#endif
`;
const T0=performance.now(), gU={t:{value:0},noi:{value:null},hm:{value:null},hs:{value:8400}};
// névoa atmosférica: azulada longe, dourada na direção do sol, mais rala com a altitude
THREE.ShaderChunk.fog_pars_vertex='#ifdef USE_FOG\nvarying vec3 vFW;\n#endif';
THREE.ShaderChunk.fog_vertex='#ifdef USE_FOG\nvFW=mvPosition.xyz*mat3(viewMatrix);\n#endif';
THREE.ShaderChunk.fog_pars_fragment='#ifdef USE_FOG\nvarying vec3 vFW; uniform vec3 fogColor; uniform float fogNear; uniform float fogFar;\n'+SKY_GLSL+`
float fogAmt(vec3 w,float cy){ float d=length(w); float m=cy+w.y*.5; return 1.-exp(-pow(d/(fogFar*.92),1.45)*mix(1.,.45,clamp(m/900.,0.,1.))); }
#endif`;
THREE.ShaderChunk.fog_fragment='#ifdef USE_FOG\ngl_FragColor.rgb=mix(gl_FragColor.rgb,hazeCol(normalize(vFW)),fogAmt(vFW,cameraPosition.y));\n#endif';

const skyMat=new THREE.ShaderMaterial({uniforms:{disk:{value:1},nt:{value:0},sd:{value:SD.clone()}},side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z=gl_Position.w*.9999995; }',
  fragmentShader:'uniform float nt; uniform vec3 sd;\n#define NT nt\n#define SUN sd\n'+SKY_GLSL+`varying vec3 vD; uniform float disk; void main(){ vec3 d=normalize(vD); vec3 c=skyCol(d); float s=max(dot(d,SUN),1e-4);
   if(disk>.5){ float mo=step(.5,NT)*smoothstep(.5,.62,NT); if(NT<.5){ float dk=smoothstep(.1,.4,NT); c+=mix(vec3(1.,.90,.70),vec3(1.,.42,.12),dk)*(smoothstep(mix(.99965,.9992,dk),mix(.99985,.9996,dk),s)*mix(30.,16.,dk)+pow(s,900.)*2.5)*(1.-smoothstep(.40,.5,NT)); }
     if(mo>0.){ vec2 mp=vec2(dot(d,normalize(cross(MOON,vec3(0.,1.,0.)))),dot(d,normalize(cross(cross(MOON,vec3(0.,1.,0.)),MOON)))); float cr=hs2(floor(mp*260.))*.12+smoothstep(.006,.0,length(mp-vec2(.006,.004)))*.25+smoothstep(.005,.0,length(mp+vec2(.007,-.002)))*.2; c+=vec3(.86,.93,1.)*smoothstep(.99962,.99972,s)*(3.4-cr*5.)*mo; }
     float st=smoothstep(.46,.8,NT); if(st>0.&&d.y>0.){ vec3 a=abs(d); vec2 q=(a.y>a.x&&a.y>a.z?d.xz/a.y:a.x>a.z?d.yz/a.x:d.xy/a.z)*95.; vec2 g=floor(q), f=fract(q)-.5; float r=hs2(g); vec2 o=(vec2(hs2(g+7.1),hs2(g+3.7))-.5)*.6; float b=step(.80,r)*smoothstep(.13,.0,length(f-o))*(.25+2.2*pow(fract(r*57.),4.)); c+=mix(vec3(.75,.85,1.),vec3(1.,.86,.68),fract(r*91.))*b*st*smoothstep(0.,.16,d.y)*(1.-smoothstep(.9994,.9997,s)); } }
   else if(d.y<0.) c=mix(vec3(.10,.24,.27),vec3(.36,.52,.60),exp(d.y*5.))*dayTint();
   gl_FragColor=vec4(c,1.); }`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(9000,32,20),skyMat); sky.frustumCulled=false; sky.renderOrder=4; scene.add(sky);
THREE.ShaderChunk.lights_pars_begin='#ifdef STANDARD\n'+SKY_GLSL+'\n#endif\n'+THREE.ShaderChunk.lights_pars_begin;
THREE.ShaderChunk.lights_fragment_maps=THREE.ShaderChunk.lights_fragment_maps+`
#if defined( STANDARD ) && defined( RE_IndirectDiffuse )
 iblIrradiance+=envIrr(inverseTransformDirection(geometry.normal,viewMatrix))*PI*.98;
#endif
#if defined( STANDARD ) && defined( RE_IndirectSpecular )
 radiance+=envRad(inverseTransformDirection(reflect(-geometry.viewDir,geometry.normal),viewMatrix),material.specularRoughness);
#endif
`;
const hemi=new THREE.HemisphereLight(0xb8dcff,0x8a7a55,.10); scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe4c0,3.25); scene.add(sun); scene.add(sun.target);
sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-110,right:110,top:110,bottom:-110,near:1,far:500}); sun.shadow.camera.updateProjectionMatrix();
sun.shadow.bias=-0.0006; sun.shadow.normalBias=0.06;
/* ---------- sombra ao longe: o mapa do sol só cobre 55 m a pé e 110 m voando; dali para fora nada fazia sombra e a cidade parecia chapada.
   sunFar é uma segunda luz de intensidade zero que só empresta o mapa dela (840 m de lado). A conta de luz continua sendo uma só: no shader, a sombra
   de perto vale dentro da caixa de perto e a de longe assume na borda. O mapa de longe só é refeito quando o foco anda 90 m, a luz gira ou a cada 3 s,
   e só com quem ficou parado entre duas conferências (carro e avião andando deixariam sombra fantasma) ---------- */
const SFAR={R:420,on:true,t:0,due:true,sig:new WeakMap(),off:[],n:0,ms:0,c:new V3(1e9,0,0),d:new V3(),f:new V3(),x:new V3(),y:new V3()};
const sunFar=new THREE.DirectionalLight(0xffffff,0); scene.add(sunFar); scene.add(sunFar.target); sunFar.castShadow=true; sunFar.shadow.mapSize.set(2048,2048);
Object.assign(sunFar.shadow.camera,{left:-SFAR.R,right:SFAR.R,top:SFAR.R,bottom:-SFAR.R,near:1,far:1500}); sunFar.shadow.camera.updateProjectionMatrix(); sunFar.shadow.bias=-.0007; sunFar.shadow.normalBias=.35;
THREE.ShaderChunk.shadowmap_pars_fragment+=`
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1
float sunShade(){ vec4 c=vDirectionalShadowCoord[0]; vec2 q=abs(c.xy-.5)*2.; float k=smoothstep(.86,.98,max(q.x,q.y)); if(c.z>.995||c.z<.0) k=1.; float a=1., b=1.;
  if(k<1.) a=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,c);
  if(k>0.){ vec4 f=vDirectionalShadowCoord[1]; vec2 g=abs(f.xy-.5)*2.; float e=smoothstep(.84,.99,max(g.x,g.y)); if(e<1.) b=mix(getShadow(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,directionalLightShadows[1].shadowBias,directionalLightShadows[1].shadowRadius,f),1.,e); }
  return mix(a,b,k); }
#endif
`;
{ const C=THREE.ShaderChunk, o=C.lights_fragment_begin, i=o.indexOf('NUM_DIR_LIGHTS; i ++'), j=o.indexOf('#pragma unroll_loop_end',i); let b=o.slice(i,j);
  b=b.replace('#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )','#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1 && UNROLLED_LOOP_INDEX == 0\n directLight.color *= receiveShadow ? sunShade() : 1.0;\n #elif defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )')
     .replace('RE_Direct( directLight, geometry, material, reflectedLight );','#if ! ( defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1 && UNROLLED_LOOP_INDEX == 1 )\n RE_Direct( directLight, geometry, material, reflectedLight );\n #endif');
  C.lights_fragment_begin=o.slice(0,i)+b+o.slice(j); }
function sfarAim(){ const S=SFAR, d=skyU.sunDir.value, now=performance.now(); if(now-S.t<450) return; const mv=S.c.distanceToSquared(S.f)>8100||S.d.distanceToSquared(d)>1e-5; if(!mv&&now-S.t<3000) return;
  S.t=now; S.due=true; S.c.copy(S.f); S.d.copy(d); /* centro preso à grade do próprio mapa: sem isso a borda da sombra treme a cada renovação */
  const st=2*S.R/2048; S.x.set(0,1,0).cross(d).normalize(); S.y.copy(d).cross(S.x); const u=S.f.dot(S.x), v=S.f.dot(S.y); sunFar.target.position.copy(S.f).addScaledVector(S.x,Math.round(u/st)*st-u).addScaledVector(S.y,Math.round(v/st)*st-v);
  sunFar.position.copy(sunFar.target.position).addScaledVector(d,700); sunFar.updateMatrixWorld(); sunFar.target.updateMatrixWorld(); }
{ const sm=renderer.shadowMap, r0=sm.render; sm.render=function(L,sc,cam){ const i=L.indexOf(sunFar); if(i<0) return r0.call(sm,L,sc,cam); r0.call(sm,L.filter(l=>l!==sunFar),sc,cam);
    if(!(SFAR.due||!sunFar.shadow.map)||!sm.enabled) return; SFAR.due=false; const t0=performance.now(), off=SFAR.off; off.length=0;
    const dy=typeof DYS!=='undefined'?new Set(Object.values(DYS).filter(o=>o&&o.isInstancedMesh)):null;
    sc.traverseVisible(o=>{ if(!o.isMesh||!o.castShadow) return; const e=o.matrixWorld.elements, s=e[12]+e[13]*1.7+e[14]*.9+e[0]*50+e[5]*50+e[8]*50; let bad=o.isSkinnedMesh||dy&&dy.has(o)&&o!==DYS.car&&o!==DYS.carL; const p=SFAR.sig.get(o); if(p===undefined||Math.abs(p-s)>.02) bad=bad||p!==undefined; SFAR.sig.set(o,s); if(bad){ o.castShadow=false; off.push(o); } });
    const au=sm.autoUpdate; sm.autoUpdate=true; r0.call(sm,[sunFar],sc,cam); sm.autoUpdate=au; for(const o of off) o.castShadow=true; SFAR.n++; SFAR.ms+=performance.now()-t0; }; }
const flash=new THREE.PointLight(0xffa850,0,600,2); scene.add(flash); let flashT=0;

/* ================= ruído repetível (um só arquivo serve terreno, rocha, mar e sombras de nuvem) ================= */
// R: manchas largas · G: grão fino · B: estrias de rocha · A: células (folhagem/espuma)
(function(){ const N=256, d=new Uint8Array(N*N*4), P=(seed)=>{ const r=mulberry(seed), a=new Float32Array(4096); for(let i=0;i<4096;i++) a[i]=r(); return (x,y,p)=>{ const xi=Math.floor(x), yi=Math.floor(y); let u=x-xi, v=y-yi; u=u*u*(3-2*u); v=v*v*(3-2*v); const g=(i,j)=>a[(((i%p+p)%p)*61+((j%p+p)%p)*977)&4095]; const q=g(xi,yi),w=g(xi+1,yi),e=g(xi,yi+1),t=g(xi+1,yi+1); return q+(w-q)*u+(e-q)*v+(q-w-e+t)*u*v; }; };
  const n1=P(3),n2=P(7),n3=P(19), r=mulberry(41), cells=[]; for(let i=0;i<150;i++) cells.push([r()*N,r()*N]);
  const f=(n,x,y,p,o)=>{ let s=0,a=.5,t=0; for(let i=0;i<o;i++){ s+=n(x*p/N,y*p/N,p)*a; t+=a; a*=.55; p*=2; } return s/t; };
  const G=16, gs=N/G, grid=Array.from({length:G*G},()=>[]); cells.forEach(c=>grid[Math.floor(c[1]/gs)*G+Math.floor(c[0]/gs)].push(c));
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const k=(y*N+x)*4; d[k]=clamp((f(n1,x,y,4,5)-.5)*1.9+.5,0,1)*255; d[k+1]=clamp((f(n2,x,y,32,3)-.5)*1.7+.5,0,1)*255;
    const st=f(n3,x+n1(x/16,y/16,16)*12,y*.25,32,3); d[k+2]=clamp((st-.5)*2.+.5,0,1)*255;
    let m=1e9; const gx=Math.floor(x/gs), gy=Math.floor(y/gs); for(let a=-2;a<=2;a++) for(let b=-2;b<=2;b++){ const L=grid[((gy+a+G)%G)*G+(gx+b+G)%G]; for(const c of L){ let dx=Math.abs(c[0]-x), dy=Math.abs(c[1]-y); if(dx>N/2) dx=N-dx; if(dy>N/2) dy=N-dy; const q=dx*dx+dy*dy; if(q<m) m=q; } } d[k+3]=clamp(Math.sqrt(m)/17,0,1)*255; }
  const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearMipmapLinearFilter; t.generateMipmaps=true; t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy()); t.needsUpdate=true; gU.noi.value=t; })();
const CSH_GLSL=`float cloudSh(vec2 p,float t){ float n=texture2D(noi,p*.00042+vec2(t*.0011,t*.0006)).r; return 1.-.42*smoothstep(.56,.74,n); }`;

/* ================= mar ================= */
const TILE=70, WSIZE=17000;
const waterNor=(function(){ const S=256, H=new Float32Array(S*S), r=mulberry(11), im=new Uint8Array(S*S*4), W=[];
  for(let i=0;i<46;i++){ const a=(r()-.5)*2.3, k=2+Math.pow(r(),1.6)*30; const kx=Math.round(Math.cos(a)*k), ky=Math.round(Math.sin(a)*k); const m=Math.hypot(kx,ky)||1; W.push([kx,ky,r()*6.283,1/Math.pow(m,1.15)]); }
  for(let j=0;j<S;j++) for(let i=0;i<S;i++){ let h=0; for(const w of W){ const s=Math.sin((i*w[0]+j*w[1])*6.28318/S+w[2]); h+=(1-Math.abs(s))*w[3]; } H[j*S+i]=h; }
  for(let j=0;j<S;j++) for(let i=0;i<S;i++){ const dx=(H[j*S+(i+1)%S]-H[j*S+(i+S-1)%S])*3.2, dy=(H[((j+1)%S)*S+i]-H[((j+S-1)%S)*S+i])*3.2, l=Math.hypot(dx,dy,1), k=(j*S+i)*4; im[k]=(-dx/l*.5+.5)*255; im[k+1]=(-dy/l*.5+.5)*255; im[k+2]=255/l; im[k+3]=clamp(H[j*S+i]/7,0,1)*255; }
  const t=new THREE.DataTexture(im,S,S,THREE.RGBAFormat); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearMipmapLinearFilter; t.generateMipmaps=true; t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy()); t.needsUpdate=true; return t; })();
const wakes=[new THREE.Vector4(0,0,0,1),new THREE.Vector4(0,0,0,1)];   // rastro de espuma dos porta-aviões: x,z,dirx,dirz
const waterMat=new THREE.ShaderMaterial({fog:true,uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),{t:gU.t,noi:gU.noi,hm:gU.hm,hs:gU.hs,wn:{value:waterNor},wk:{value:wakes}}),
  vertexShader:'varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vec4 mvPosition=viewMatrix*w; gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader:'varying vec3 vW; uniform float t,hs; uniform sampler2D noi,hm,wn; uniform vec4 wk[2];\n#include <fog_pars_fragment>\n'+CSH_GLSL+`
  void main(){
    vec2 p=vW.xz; vec3 V=cameraPosition-vW; float dist=length(V); V/=dist;
    vec2 uv=p/hs+.5; vec4 hx=texture2D(hm,uv); float inside=step(abs(uv.x-.5),.5)*step(abs(uv.y-.5),.5);
    vec4 nz=texture2D(noi,p*.0037), nb=texture2D(noi,p*.00062+.37);
    float dep=mix(45.,-hx.r,inside)+(nz.r-.5)*3.4*inside; dep=max(dep,0.);
    float vis=mix(1.,hx.g,inside)*cloudSh(p,t);
    vec2 a=texture2D(wn,p*.011+t*vec2(.013,.007)).xy-.5, b=texture2D(wn,p.yx*.027+t*vec2(-.021,.016)).xy-.5, c=texture2D(wn,p*.0021+t*vec2(.0022,.0013)).xy-.5, e=texture2D(wn,p*.09+t*vec2(.05,-.04)).xy-.5;
    float nr=1./(1.+dist*.0011);
    vec2 sl=(a*.55*mix(.45,1.,nr)+b*.42*nr+c*.55+e*.35*exp(-dist*.006))*mix(.45,1.,smoothstep(0.,9.,dep));
    vec3 N=normalize(vec3(sl.x,1.,sl.y));
    // cor pela profundidade: areia clara -> turquesa -> azul-marinho, com manchas de recife
    vec3 col=mix(vec3(.50,.60,.42),vec3(.050,.50,.46),smoothstep(0.,3.4,dep));
    col=mix(col,vec3(.018,.23,.27),smoothstep(3.,13.,dep)); col=mix(col,vec3(.014,.090,.158),smoothstep(10.,34.,dep));
    float reef=smoothstep(.50,.66,nz.r*.6+texture2D(noi,p*.013).r*.4)*smoothstep(1.6,4.,dep)*(1.-smoothstep(9.,19.,dep)); col=mix(col,vec3(.012,.135,.13),reef*.72);
    col*=.86+.28*nb.r;
    float ndl=max(dot(N,SUN),0.); vec3 dt=dayTint(); vec3 lit=col*(vec3(1.55,1.36,1.08)*ndl*vis+vec3(.34,.42,.50))*dt;
    lit+=vec3(.012,.060,.055)*max(dot(-V,SUN)*.5+.5,0.)*max(sl.x+sl.y+.1,0.)*2.2*vis*dt;
    float nv=max(dot(N,V),0.), F=.02+.98*pow(1.-nv,5.); F*=mix(1.,.62,smoothstep(400.,3500.,dist));
    vec3 R=reflect(-V,N); R.y=abs(R.y); vec3 rc=skyCol(normalize(R+vec3(0.,.05,0.)));
    vec3 o=mix(lit,rc,F);
    vec3 Hh=normalize(V+SUN); float nh=max(dot(N,Hh),0.); o+=(NT<.5?vec3(1.,.82,.55)*mix(1.,.8,NT*2.):vec3(.62,.76,1.)*.30*smoothstep(.5,.7,NT))*(pow(nh,420.)*9.*nr+pow(nh,70.)*.32)*vis;
    // espuma: ondas quebrando na praia + carneirinhos ao largo + rastro dos navios
    float fn=texture2D(noi,p*.022+t*.006).a, fn2=texture2D(noi,p*.061-t*.009).a;
    float br=sin(dep*1.75+t*.85+nz.r*7.); float shore=smoothstep(.35,.95,br)*(1.-smoothstep(.6,4.6,dep))+(1.-smoothstep(.05,.6,dep))*.7; shore*=smoothstep(.12,.55,fn*.6+fn2*.6)*inside;
    float cap=smoothstep(.31,.37,texture2D(wn,p*.0093+t*vec2(.013,.006)).a)*smoothstep(.50,.74,nz.r*.62+nb.r*.38)*smoothstep(.55,.90,fn2*.6+fn*.4)*smoothstep(9.,24.,dep)*.7;
    vec4 wq=distance(p,wk[0].xy)<distance(p,wk[1].xy)?wk[0]:wk[1]; vec2 q=p-wq.xy, dr=wq.zw;
    float al=-dot(q,dr), sd=dot(q,vec2(-dr.y,dr.x)), la=abs(sd), ln=max(al+345.,0.), s2=max(al-100.,0.);
    vec2 fu=vec2(al-t*5.,sd); vec4 wa=texture2D(noi,fu*vec2(.007,.013)), wb=texture2D(noi,fu*vec2(.024,.037)+.3);
    float hw=5.+22.*(1.-pow(1.-min(ln/154.,1.),2.2)), mc=la-hw-2.-max(ln-70.,0.)*.11+(wa.r-.5)*(3.+ln*.05);
    float arm=exp(-pow(abs(mc)/(3.+ln*.022),2.))*exp(-ln*.0022)*step(.5,ln);
    float tail=exp(-pow(abs((la+(wa.r-.5)*18.)/(21.+s2*.035)),2.))*smoothstep(92.,112.,al)*exp(-s2*.0022);
    float wm=clamp(arm*1.1+tail,0.,1.), wf=wm*smoothstep(.80-.72*wm,1.18-.72*wm,wa.a*.5+wb.a*.5+.12);
    o=mix(o,vec3(.075,.215,.235)*(.62*vis+.42)*dt,wm*.55);
    float foam=clamp(shore+cap+wf,0.,1.); o=mix(o,vec3(1.02,1.02,.98)*(.62*vis+.42)*dt,foam*.93);
    gl_FragColor=vec4(o,1.);
    #include <fog_fragment>
  }`});
const water=new THREE.Mesh(new THREE.PlaneGeometry(WSIZE,WSIZE,8,8).rotateX(-Math.PI/2),waterMat); water.frustumCulled=false; water.renderOrder=2; scene.add(water);
const wtex={offset:{x:0,y:0}};

/* ================= passada final: HDR + brilho + raios de sol + tonemap ================= */
const FX=(function(){
  const cap=renderer.capabilities, ext=renderer.extensions;
  let ok=false; try{ ok=!!(cap.isWebGL2&&ext&&(ext.get('EXT_color_buffer_float')||ext.get('EXT_color_buffer_half_float'))&&THREE.WebGLMultisampleRenderTarget); }catch(e){}
  if(!ok){ renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=.62; return {ok:false,resize(){},render(){ renderer.render(scene,camera); }}; }
  const o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,type:THREE.HalfFloatType,stencilBuffer:false};
  const main=new THREE.WebGLMultisampleRenderTarget(4,4,Object.assign({},o,{stencilBuffer:true}));  // stencil junto = profundidade de 24 bits (sem falhas na beira d'água) main.samples=4;
  /* a profundidade volta junto na resolução do MSAA: dá para calcular oclusão de ambiente sem desenhar a cena de novo */
  main.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedInt248Type); main.depthTexture.format=THREE.DepthStencilFormat; main.depthTexture.minFilter=main.depthTexture.magFilter=THREE.NearestFilter;
  const AO=[0,1].map(()=>new THREE.WebGLRenderTarget(4,4,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:false,stencilBuffer:false}));
  const L=[0,1,2,3].map(()=>new THREE.WebGLRenderTarget(4,4,Object.assign({depthBuffer:false},o)));
  const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1), quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)), qs=new THREE.Scene(); quad.frustumCulled=false; qs.add(quad);
  const vs='varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }';
  const mk=(u,fs,x)=>new THREE.ShaderMaterial(Object.assign({uniforms:u,vertexShader:vs,fragmentShader:fs,depthTest:false,depthWrite:false,fog:false,toneMapped:false},x||{}));
  const bright=mk({t:{value:null},px:{value:new THREE.Vector2()}},`varying vec2 vU; uniform sampler2D t; uniform vec2 px; vec3 g(vec2 o){ vec3 c=min(texture2D(t,vU+o*px).rgb,vec3(24.)); float l=max(c.r,max(c.g,c.b)); return c*smoothstep(1.7,3.6,l)/(1.+l*.12); }
    void main(){ gl_FragColor=vec4((g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.25,1.); }`);
  const down=mk({t:{value:null},px:{value:new THREE.Vector2()}},`varying vec2 vU; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=texture2D(t,vU).rgb*4.; c+=texture2D(t,vU+px).rgb+texture2D(t,vU-px).rgb+texture2D(t,vU+vec2(px.x,-px.y)).rgb+texture2D(t,vU+vec2(-px.x,px.y)).rgb; gl_FragColor=vec4(c/8.,1.); }`);
  const up=mk({t:{value:null},px:{value:new THREE.Vector2()}},`varying vec2 vU; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++) c+=texture2D(t,vU+vec2(float(i),float(j))*px*1.4).rgb*(i==0?2.:1.)*(j==0?2.:1.); gl_FragColor=vec4(c/16.*.85,1.); }`,{blending:THREE.AdditiveBlending,transparent:true});
  /* oclusão de ambiente em tela: escurece o encontro das coisas com o chão e entre si — é o que dá peso ao desenho */
  const ssao=mk({tD:{value:null},uP:{value:new THREE.Matrix4()},uPI:{value:new THREE.Matrix4()},px:{value:new THREE.Vector2()},rad:{value:1.35}},`varying vec2 vU; uniform sampler2D tD; uniform mat4 uP,uPI; uniform vec2 px; uniform float rad;
    vec3 vp(vec2 uv,float d){ vec4 p=uPI*vec4(uv*2.-1.,d*2.-1.,1.); return p.xyz/p.w; }
    void main(){ float d=texture2D(tD,vU).x; if(d>=.99995){ gl_FragColor=vec4(1.); return; }
      vec3 P=vp(vU,d); float dist=-P.z; if(dist>190.){ gl_FragColor=vec4(1.); return; }
      vec3 N=normalize(cross(dFdx(P),dFdy(P))); if(N.z<0.) N=-N;
      float r=rad*clamp(1.+dist*.035,1.,5.), ao=0., ang=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831;
      for(int i=0;i<10;i++){ float a=ang+float(i)*2.39996, rr=r*sqrt((float(i)+.6)/10.);
        vec3 s=P+(vec3(cos(a),sin(a),0.)*.78+N*.62)*rr; vec4 sp=uP*vec4(s,1.); sp.xyz/=sp.w; vec2 su=sp.xy*.5+.5;
        if(su.x<0.||su.x>1.||su.y<0.||su.y>1.) continue;
        float sd=texture2D(tD,su).x; if(sd>=.99995) continue; vec3 Q=vp(su,sd);
        float dz=Q.z-s.z;                                   /* cena na frente da amostra = oclusão */
        ao+=smoothstep(.05,.22,dz)*smoothstep(0.,1.,r/max(.02,abs(Q.z-P.z))); }
      ao=1.-.86*ao/10.; gl_FragColor=vec4(mix(1.,ao,smoothstep(190.,120.,dist)),0.,0.,1.); }`);
  const aobl=mk({t:{value:null},tD:{value:null},px:{value:new THREE.Vector2()},dir:{value:new THREE.Vector2(1,0)}},`varying vec2 vU; uniform sampler2D t,tD; uniform vec2 px,dir;
    void main(){ float c=texture2D(t,vU).r, d=texture2D(tD,vU).x, w=1., s=c;
      for(int i=-3;i<=3;i++){ if(i==0) continue; vec2 o=dir*float(i)*px; float dd=texture2D(tD,vU+o).x, k=exp(-abs(dd-d)*11000.)*(4.-abs(float(i)))*.25; s+=texture2D(t,vU+o).r*k; w+=k; }
      gl_FragColor=vec4(s/w,0.,0.,1.); }`);
  const fin=mk({t:{value:null},b:{value:null},ao:{value:null},aoK:{value:1},sp:{value:new V3()},as:{value:1.6},ex:{value:.80},hurt:{value:0},ni:{value:0},zc:{value:new V3(1,1,1)},zs:{value:1.06}},`varying vec2 vU; uniform sampler2D t,b,ao; uniform vec3 sp,zc; uniform float as,ex,hurt,ni,zs,aoK;
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
    void main(){ vec3 c=min(texture2D(t,vU).rgb,vec3(40.)), bl=texture2D(b,vU).rgb;
      if(aoK>1.5){ float a1=texture2D(ao,vU).r; gl_FragColor=vec4(vec3(a1),1.); return; }   /* depuração: só a oclusão */
      if(aoK>.01){ float a0=texture2D(ao,vU).r; float l=dot(c,vec3(.2126,.7152,.0722)); c*=mix(1.,mix(a0,1.,clamp(l*.10,0.,.34)),aoK); }   /* escurece sombra de contato, poupa o que está no sol */
      c+=bl*.26;
      if(sp.z>.01){ vec2 d=(sp.xy-vU)/14.; vec2 q=vU; vec3 r=vec3(0.); float w=1.; for(int i=0;i<12;i++){ q+=d; r+=texture2D(b,q).rgb*w; w*=.9; } c+=r*vec3(1.,.84,.60)*.018*sp.z; }
      c*=ex*zc; float l0=max(dot(c,vec3(.2126,.7152,.0722)),1e-4); vec3 a=aces(c), k=c/l0*aces(vec3(l0)); c=mix(a,min(k,vec3(1.)),.38);
      float l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,zs),0.); { float gr=smoothstep(.02,.24,c.g-c.r*.92)*smoothstep(.02,.30,c.g-c.b); c=mix(c,vec3(c.r*.80,c.g*.90,c.b*1.10+.012),gr*(1.-ni)*.85); } c=mix(c,mix(vec3(l)*vec3(.80,.93,1.22),c,.62),ni*(1.-smoothstep(.30,.75,l))); c=mix(c,c*c*(3.-2.*c),.30); c*=mix(vec3(.965,.995,1.05),vec3(1.03,1.005,.955),smoothstep(.05,.7,l));
      vec2 v=(vU-.5)*vec2(min(as,1.8)/1.6,1.); c*=1.-dot(v,v)*.34;
      c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
      c=clamp((c-.5)*1.06+.5,0.,1.); c=clamp(mix(vec3(dot(c,vec3(.213,.715,.072))),c,1.15),0.,1.);
      c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.; gl_FragColor=vec4(c,1.); }`);
  const pass=(m,to)=>{ quad.material=m; renderer.setRenderTarget(to||null); renderer.render(qs,cam); };
  const _sv=new V3(), _fw=new V3(); let bloom=true;
  return {ok:true,main,ao:true,set quality(q){ bloom=q>0; const s=q>1?4:q>0?2:0; if(main.samples!==s){ main.samples=s; main.dispose(); } }, fin,
    resize(){ const v=renderer.getDrawingBufferSize(new THREE.Vector2()); main.setSize(v.x,v.y); L.forEach((r,i)=>r.setSize(Math.max(2,v.x>>(i+2)),Math.max(2,v.y>>(i+2)))); AO.forEach(r=>r.setSize(Math.max(2,v.x>>1),Math.max(2,v.y>>1))); fin.uniforms.as.value=v.x/v.y; },
    render(){
      const ac=renderer.autoClear; renderer.setRenderTarget(main); renderer.render(scene,camera); const inf=Object.assign({},renderer.info.render); FX.info=inf;
      const sh=renderer.shadowMap.enabled; renderer.shadowMap.enabled=false;
      if(FX.ao){ ssao.uniforms.tD.value=main.depthTexture; ssao.uniforms.uP.value.copy(camera.projectionMatrix); ssao.uniforms.uPI.value.copy(camera.projectionMatrixInverse); ssao.uniforms.px.value.set(1/AO[0].width,1/AO[0].height); pass(ssao,AO[0]);
        aobl.uniforms.tD.value=main.depthTexture; aobl.uniforms.px.value.set(1/AO[0].width,1/AO[0].height);
        aobl.uniforms.t.value=AO[0].texture; aobl.uniforms.dir.value.set(1,0); pass(aobl,AO[1]);
        aobl.uniforms.t.value=AO[1].texture; aobl.uniforms.dir.value.set(0,1); pass(aobl,AO[0]);
        fin.uniforms.ao.value=AO[0].texture; }
      fin.uniforms.aoK.value=FX.aoDbg?2:FX.ao?1:0;
      if(bloom){ bright.uniforms.t.value=main.texture; bright.uniforms.px.value.set(1/main.width,1/main.height); pass(bright,L[0]);
        for(let i=1;i<4;i++){ down.uniforms.t.value=L[i-1].texture; down.uniforms.px.value.set(1/L[i-1].width,1/L[i-1].height); pass(down,L[i]); }
        renderer.autoClear=false; for(let i=3;i>0;i--){ up.uniforms.t.value=L[i].texture; up.uniforms.px.value.set(1/L[i].width,1/L[i].height); pass(up,L[i-1]); } renderer.autoClear=ac; }
      const SV=skyU.sunDir.value; _sv.copy(camera.position).addScaledVector(SV,4000).project(camera); camera.getWorldDirection(_fw); const face=_fw.dot(SV)*(NIGHT.v>.46?.0:1), on=face>0?clamp(1.5-Math.max(Math.abs(_sv.x),Math.abs(_sv.y)),0,1)*clamp(face*2,0,1):0;
      fin.uniforms.sp.value.set(_sv.x*.5+.5,_sv.y*.5+.5,bloom?on:0); fin.uniforms.t.value=main.texture; fin.uniforms.b.value=L[0].texture; pass(fin,null);
      renderer.shadowMap.enabled=sh; }};
})();
let shN=0;
function renderScene(){ stallTick(); const sm=renderer.shadowMap; if(sm&&FX.ok){ sm.autoUpdate=false; const al=camera.position.y-(typeof terrainH==='function'?Math.max(0,terrainH(camera.position.x,camera.position.z)):0), n=al>170?4:al>70?3:2; /* voando alto a sombra é um pontinho: renova 1 quadro em 3 ou 4 */ sm.needsUpdate=!(shN++%n)||!sun.shadow.map; } /* sombra a 30 por segundo: ninguém percebe e sobra tempo */  gU.t.value=(performance.now()-T0)/1000; if(typeof cloudTick==='function') cloudTick(); if(typeof vegTick==='function') vegTick(); gpuT(0); FX.render(); gpuT(1); if(!BOOT.f1){ BOOT.f1=performance.now(); } else if(!BOOT.f2) BOOT.f2=performance.now(); statTick(); }
/* tempo de placa (só com o F2 aberto): separa quadro com e sem mapa de sombra */
const GQ={e:undefined,q:[],on:false,a:[0,0],n:0}; function gpuMs(){ const a=GQ.a[0], b=GQ.a[1]; return a&&b?(a+b)/2:a||b; } function gpuT(end){ if(!FX.ok) return; const gl=renderer.getContext(); if(GQ.e===undefined) GQ.e=gl.getExtension('EXT_disjoint_timer_query_webgl2'); if(!GQ.e) return; if(!end){ if(++GQ.n%7||GQ.q.length>4) return; const q=gl.createQuery(); gl.beginQuery(GQ.e.TIME_ELAPSED_EXT,q); GQ.on=true; GQ.q.push([q,renderer.shadowMap.needsUpdate?1:0]); } else { if(GQ.on){ gl.endQuery(GQ.e.TIME_ELAPSED_EXT); GQ.on=false; } while(GQ.q.length&&gl.getQueryParameter(GQ.q[0][0],gl.QUERY_RESULT_AVAILABLE)){ const [q,s]=GQ.q.shift(), t=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6; gl.deleteQuery(q); if(!gl.getParameter(GQ.e.GPU_DISJOINT_EXT)) GQ.a[s]=GQ.a[s]?GQ.a[s]*.85+t*.15:t; } } }
/* medidor de desempenho: tecla F2 liga/desliga */
let STAT=null, stN=0, stT=0, stW=0; const STK={l:0,n:0,L:[],pr:0,h:new Float32Array(1800),hl:new Float32Array(1800),hi:0,hn:0};
function stallTick(){ const n=performance.now(), d=n-STK.l, pr=renderer.info&&renderer.info.programs?renderer.info.programs.length:0; if(STK.l&&d>100&&d<3000&&!document.hidden&&BOOT.f2&&n-BOOT.f2>1500){ STK.n++; STK.L.push(d.toFixed(0)+'ms '+R.phase+(R.stage==='live'?' '+LIVE.t.toFixed(0)+'s':'')+' cpu'+(STK.c||0).toFixed(0)+(pr!==STK.pr?' +'+(pr-STK.pr)+'prog':'')); if(STK.L.length>6) STK.L.shift(); } if(STK.l&&d<1000){ STK.h[STK.hi]=d; STK.hl[STK.hi]=STK.c||0; STK.hi=(STK.hi+1)%1800; if(STK.hn<1800) STK.hn++; } STK.l=n; STK.pr=pr; }
/* resumo dos últimos 30 s: um print não atrapalha a conta */
function stallSum(){ const n=STK.hn; if(n<60) return ''; const L=Array.from(STK.h.subarray(0,n)).sort((a,b)=>a-b), av=L.reduce((a,b)=>a+b,0)/n, lg=STK.hl.subarray(0,n).reduce((a,b)=>a+b,0)/n; return '\nplaca: '+GQ.a[0].toFixed(1)+' ms sem sombra · '+GQ.a[1].toFixed(1)+' ms com sombra · tela '+renderer.domElement.width+'x'+renderer.domElement.height+'\núltimos '+Math.round(av*n/1000)+' s: média '+(1000/av).toFixed(1)+' FPS · mediana '+L[n>>1].toFixed(1)+' ms · 1% pior '+L[Math.floor(n*.99)].toFixed(0)+' ms · lógica '+lg.toFixed(1)+' ms · >25ms '+L.filter(x=>x>25).length; }
function statTick(){ if(!STAT) return; const n=performance.now(); stN++; stW=Math.max(stW,n-(statTick.l||n)); statTick.l=n; if(n-stT<700) return; const i=FX.info||renderer.info.render; let g=''; try{ const x=renderer.getContext(), e=x.getExtension('WEBGL_debug_renderer_info'); g=e?String(x.getParameter(e.UNMASKED_RENDERER_WEBGL)).slice(0,70):''; }catch(e){}
  STAT.textContent=Math.round(stN*1000/(n-stT))+' FPS  (pior quadro '+stW.toFixed(0)+' ms)\n'+i.calls+' desenhos · '+(i.triangles/1e6).toFixed(2)+' M triângulos · resolução x'+renderer.getPixelRatio().toFixed(2)+' · nível '+(DQ.lv||0)+' · cpu '+(DQ.cpu*1000).toFixed(1)+' ms'+'\ncarregar: script '+(BOOT.js/1000).toFixed(1)+' s · mundo '+(BOOT.end/1000).toFixed(1)+' s · materiais '+(BOOT.np||0)+' em '+((BOOT.warm||0)/1000).toFixed(1)+' s · 1º quadro '+(BOOT.f1/1000).toFixed(1)+' s · 2º '+(BOOT.f2/1000).toFixed(1)+' s\ntravadas '+STK.n+(STK.L.length?': '+STK.L.slice(-3).join(' | '):'')+stallSum()+'\n'+g; stN=0; stW=0; stT=n; }
addEventListener('keydown',e=>{ if(e.code!=='F2') return; if(e.preventDefault) e.preventDefault(); if(STAT){ STAT.remove(); STAT=null; return; } STAT=document.createElement('div'); STAT.style.cssText='position:fixed;right:10px;top:10px;z-index:120;font:600 12px/1.5 ui-monospace,monospace;color:#d8ffe0;background:rgba(0,0,0,.62);padding:8px 12px;border-radius:8px;white-space:pre;pointer-events:none'; document.body.appendChild(STAT); stN=0; stT=performance.now(); });
