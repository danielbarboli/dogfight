/* ================= RODADA 1: TIROTEIO NA CIDADE (estilo Counter-Strike) — bomba armada, corrida contra o relógio ================= */
const MWEAP={
  fuzil:{name:'FUZIL AK',icon:ICO.target,see:125,dmg:25,rate:10.8,mag:30,reserve:90,reload:2.5,fall:[100,300,.75],spread:.0035,move:.055,recoil:.016,auto:true,range:1200,big:true,txt:'Automático, forte e preciso parado. Puxa para cima no spray'},
  smg:{name:'SUBMETRALHADORA',icon:ICO.bolt,see:85,dmg:20,rate:14.2,mag:30,reserve:120,reload:2.1,fall:[38,110,.55],spread:.006,move:.02,recoil:.011,auto:true,range:700,txt:'Rápida e boa correndo, fraca de longe'},
  sniper:{name:'SNIPER',icon:ICO.target,see:260,dmg:115,rate:.55,mag:5,reserve:20,reload:4.8,fall:[300,900,.8],pen:.9,spread:.0004,move:.09,recoil:.07,auto:false,range:2400,big:true,scope:true,txt:'Um tiro no peito derruba. Botão direito aperta a mira. Recarga lenta'},
  pistola:{name:'PISTOLA',icon:ICO.target,see:70,dmg:25,rate:5.8,mag:12,reserve:36,reload:1.8,fall:[40,120,.65],spread:.005,move:.03,recoil:.03,auto:false,range:800,txt:'Arma secundária (tecla 2). Semiautomática'}
};
const MPART={head:{label:'Cabeça',hp:100},torso:{label:'Tronco',hp:100},armL:{label:'Braço esq.',hp:100},armR:{label:'Braço dir.',hp:100},legL:{label:'Perna esq.',hp:100},legR:{label:'Perna dir.',hp:100}};
const PMUL={head:4,torso:1,armL:.75,armR:.75,legL:.7,legR:.7};
const FS=3.7*PSC, ARENA={x:-150,z:120,hw:44,hh:26};
/* velocidades na medida humana: correr 5,5 m/s, andar mirando 3, agachado 2 (× 1,9 u/m) */
const RUN=M(5.5), WALK=M(3), CROUCH=M(2), GROUND_OFF=.25*PSC, EYE=M(1.62);
const fighters=[], gore=[], pools=[], _ka=new V3(), _kb=new V3(), _kc=new V3(), _kd=new V3(), _ro=new V3(), _rd=new V3();
const BL0=[.5,0,0], BL1=[.22,0,0], DUST0=[.45,.38,.28], DUST1=[.5,.45,.36];
const mcam={fp:true};
let MG=null, MT=null;
/* ---------- geometria orgânica ---------- */
function prof(list,seg){ return new THREE.LatheGeometry(list.map(p=>new THREE.Vector2(p[1],p[0])),seg||20); }
function limb(rs,len,seg){
  const pts=[], n=rs.length-1, cap=5, rb=rs[n], rt=rs[0];
  const rAt=t=>{ const f=t*n, i=Math.min(n-1,Math.floor(f)), u=f-i, e=u*u*(3-2*u); return rs[i]+(rs[i+1]-rs[i])*e; };
  for(let i=0;i<=cap;i++){ const a=-Math.PI/2+i/cap*Math.PI/2; pts.push(new THREE.Vector2(Math.cos(a)*rb,-len+Math.sin(a)*rb*.8)); }
  for(let i=1;i<10;i++){ const t=1-i/10; pts.push(new THREE.Vector2(rAt(t),-len*t)); }
  for(let i=0;i<=cap;i++){ const a=i/cap*Math.PI/2; pts.push(new THREE.Vector2(Math.cos(a)*rt,Math.sin(a)*rt*.8)); }
  return new THREE.LatheGeometry(pts,seg||16);
}
function mgeo(){
  if(MG) return MG;
  MG={
    pelvis:prof([[-.13,0],[-.12,.08],[-.08,.13],[0,.15],[.06,.15],[.09,0]]),
    abd:prof([[-.03,0],[0,.14],[.1,.132],[.2,.14],[.26,0]]),
    chest:prof([[-.06,0],[-.05,.14],[.04,.16],[.12,.18],[.2,.176],[.26,.142],[.3,.08],[.315,0]],24),
    neck:limb([.052,.047,.056],.13,12), skull:new THREE.SphereGeometry(.105,24,18), jaw:new THREE.SphereGeometry(.08,18,12),
    nose:new THREE.ConeGeometry(.019,.05,5).rotateX(Math.PI/2), ear:new THREE.SphereGeometry(.03,10,8), eye:new THREE.SphereGeometry(.014,10,8), iris:new THREE.SphereGeometry(.0085,8,6),
    brow:new THREE.BoxGeometry(.042,.01,.012), mouth:new THREE.BoxGeometry(.036,.007,.006),
    hair:new THREE.SphereGeometry(.113,22,12,0,Math.PI*2,0,Math.PI*.52), beard:new THREE.SphereGeometry(.088,16,10,0,Math.PI,Math.PI*.42,Math.PI*.5),
    delt:new THREE.SphereGeometry(.066,16,12), upper:limb([.06,.058,.05,.044],.29), fore:limb([.046,.051,.042,.033],.27),
    palm:new THREE.SphereGeometry(.046,14,10), curl:new THREE.TorusGeometry(.024,.019,8,12,Math.PI*1.3), thumb:limb([.015,.013],.045,8), cuff:new THREE.CylinderGeometry(.04,.036,.04,12),
    thigh:limb([.09,.086,.072,.058],.43,18), knee:new THREE.SphereGeometry(.058,14,10), shin:limb([.058,.056,.049],.22), boot:limb([.055,.053,.05],.25), foot:new THREE.SphereGeometry(.055,14,10), sole:new THREE.BoxGeometry(.1,.025,.25),
    belt:new THREE.CylinderGeometry(.153,.153,.052,26,1,true), buckle:new THREE.BoxGeometry(.055,.042,.016), trap:new THREE.SphereGeometry(.1,14,10),
    vest:new THREE.BoxGeometry(.36,.3,.07), pouch:new THREE.BoxGeometry(.075,.09,.045), helmet:new THREE.SphereGeometry(.127,22,12,0,Math.PI*2,0,Math.PI*.55), band:new THREE.CylinderGeometry(.064,.064,.06,14,1,true),
    hole:new THREE.CircleGeometry(.016,8), drip:new THREE.BoxGeometry(.012,.05,.012),
    flesh:new THREE.CylinderGeometry(1,1,.025,16), bone:new THREE.CylinderGeometry(.3,.36,1,10).translate(0,.5,0),
    pool:new THREE.CircleGeometry(1,24).rotateX(-Math.PI/2)};
  return MG;
}
function cloth(seed,amt,weave){
  const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'); const r=mulberry(seed);
  g.fillStyle='#e4e4e4'; g.fillRect(0,0,128,128);
  for(let i=0;i<1500;i++){ const v=r(); g.fillStyle=v>.5?'rgba(255,255,255,'+(amt*r()).toFixed(3)+')':'rgba(0,0,0,'+(amt*r()).toFixed(3)+')'; g.fillRect(r()*128,r()*128,1+r()*2,1+r()*2); }
  if(weave){ g.fillStyle='rgba(0,0,0,.09)'; for(let y=0;y<128;y+=3) g.fillRect(0,y,128,1); for(let x=0;x<128;x+=3) g.fillRect(x,0,1,128); }
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.encoding=THREE.sRGBEncoding; t.repeat.set(2,2); return t;
}
function blobTex(){
  const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'); const r=mulberry(99);
  for(let i=0;i<14;i++){ const a=r()*6.28, d=r()*34, x=64+Math.cos(a)*d, y=64+Math.sin(a)*d, rad=16+r()*26; const gr=g.createRadialGradient(x,y,1,x,y,rad); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.7,'rgba(255,255,255,.9)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.beginPath(); g.arc(x,y,rad,0,7); g.fill(); }
  return new THREE.CanvasTexture(c);
}
function camoTex(){ const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'); const r=mulberry(61); g.fillStyle='#d8d8d8'; g.fillRect(0,0,128,128);
  // manchas grandes (padrão base do camuflado)
  for(let i=0;i<34;i++){ g.fillStyle='rgba(0,0,0,'+(.09+r()*.13).toFixed(2)+')'; g.beginPath(); g.ellipse(r()*128,r()*128,10+r()*20,7+r()*14,r()*3,0,7); g.fill(); }
  // manchas médias por cima (dá a textura "digital"/multicam em vez de só borrão)
  for(let i=0;i<60;i++){ g.fillStyle='rgba(0,0,0,'+(.05+r()*.12).toFixed(2)+')'; g.beginPath(); g.ellipse(r()*128,r()*128,6+r()*16,4+r()*10,r()*3,0,7); g.fill(); }
  for(let i=0;i<70;i++){ g.fillStyle='rgba(255,255,255,'+(.04+r()*.08).toFixed(2)+')'; g.beginPath(); g.ellipse(r()*128,r()*128,3+r()*7,2+r()*5,r()*3,0,7); g.fill(); } // realces claros entre as manchas
  for(let i=0;i<900;i++){ g.fillStyle='rgba(0,0,0,'+(r()*.1).toFixed(2)+')'; g.fillRect(r()*128,r()*128,1,2); }
  // sujeira/desgaste de uso: riscos escuros e poeira concentrada perto das bordas
  for(let i=0;i<16;i++){ g.fillStyle='rgba(30,25,18,'+(.08+r()*.16).toFixed(2)+')'; g.fillRect(r()*128,r()*128,1+r()*1.6,5+r()*16); }
  const vg=g.createRadialGradient(64,64,30,64,64,90); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,.14)'); g.fillStyle=vg; g.fillRect(0,0,128,128);
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.encoding=THREE.sRGBEncoding; t.repeat.set(2,2); return t; }
function mtex(){ if(!MT) MT={cloth:cloth(11,.16,true),leather:cloth(23,.28,false),skin:cloth(37,.05,false),blob:blobTex(),camo:camoTex()}; return MT; }
const SKINS=[0xe9c6a8,0xdcab83,0xc48a60,0x9b6a46,0x6f4732], HAIRS=[0x1c130e,0x3a2517,0x6a4828,0x0d0d0d,0x8c6b3b], PANTS=[0x3b3428,0x2b2e35,0x4a3d2b,0x2f3a2c];
const UNIF={A:{shirt:0x6b4a35,pants:0x4a4234,vest:0x3d3a2e,band:0xc0392b},D:{shirt:0x34404f,pants:0x2b313a,vest:0x22272e,band:0x2f7de1}};
const steelM=new THREE.MeshStandardMaterial({color:0xdfe3e8,metalness:.92,roughness:.2});
function gunMetalTex(){ return texCanvas(128,128,(g,r)=>{
  g.fillStyle='#2b2e32'; g.fillRect(0,0,128,128);
  for(let y=0;y<128;y++){ const k=.86+r()*.26; g.fillStyle='rgba('+Math.floor(38*k)+','+Math.floor(42*k)+','+Math.floor(47*k)+',.55)'; g.fillRect(0,y,128,1); }
  for(let i=0;i<110;i++){ g.strokeStyle='rgba(185,190,196,'+(.03+r()*.1).toFixed(2)+')'; g.lineWidth=.5+r()*.9; const y=r()*128; g.beginPath(); g.moveTo(r()*50,y); g.lineTo(r()*40+50+r()*70,y+(r()-.5)*2); g.stroke(); }
  for(let i=0;i<46;i++){ g.fillStyle='rgba(0,0,0,'+(.1+r()*.2).toFixed(2)+')'; g.beginPath(); g.ellipse(r()*128,r()*128,2+r()*5,1+r()*2,r()*3,0,7); g.fill(); }
  for(let i=0;i<16;i++){ g.fillStyle='rgba(215,220,225,'+(.08+r()*.16).toFixed(2)+')'; g.fillRect(r()*128,r()*128,.5+r()*9,.6); }
  const vg=g.createRadialGradient(64,64,18,64,64,92); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,.4)'); g.fillStyle=vg; g.fillRect(0,0,128,128);
}); }
function gunWoodTex(){ return texCanvas(128,128,(g,r)=>{
  g.fillStyle='#7a4a24'; g.fillRect(0,0,128,128);
  for(let y=0;y<128;y+=2){ const k=.78+r()*.4; g.fillStyle='rgba('+Math.floor(72*k)+','+Math.floor(44*k)+','+Math.floor(21*k)+',.55)'; g.fillRect(0,y,128,2); }
  for(let i=0;i<11;i++){ g.strokeStyle='rgba(38,21,9,'+(.1+r()*.18).toFixed(2)+')'; g.lineWidth=.6+r()*1.2; let y=r()*128; g.beginPath(); g.moveTo(0,y); for(let x=0;x<128;x+=16){ y+=(r()-.5)*5; g.lineTo(x,y); } g.stroke(); }
  const vg=g.createRadialGradient(64,64,18,64,64,92); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,.3)'); g.fillStyle=vg; g.fillRect(0,0,128,128);
}); }
const gunM=new THREE.MeshStandardMaterial({color:0xffffff,map:gunMetalTex(),metalness:.78,roughness:.42}), gunLens=new THREE.MeshStandardMaterial({color:0x2a5f9a,roughness:.05,metalness:.6,emissive:0x0a2a55}), gunWood=new THREE.MeshStandardMaterial({color:0xffffff,map:gunWoodTex(),roughness:.55,metalness:.05}), gunPoly=new THREE.MeshStandardMaterial({color:0xffffff,map:gunMetalTex(),roughness:.78,metalness:.18});
const bloodM=new THREE.MeshStandardMaterial({color:0x4a0000,roughness:.25,metalness:.1}), fleshM=new THREE.MeshStandardMaterial({color:0x9a1612,roughness:.45}), boneM=new THREE.MeshStandardMaterial({color:0xece3cc,roughness:.55});
let poolM=null;
const ease=t=>t*t*(3-2*t);
function sm(o,x,y,z,k){ const r=o.rotation; r.x+=(x-r.x)*k; r.y+=(y-r.y)*k; r.z+=(z-r.z)*k; }
/* ---------- otimização: junta as malhas de cada osso por material e libera memória ao reconstruir ---------- */
const SHARED_M=new Set([steelM,gunM,gunWood,gunPoly,bloodM,fleshM,boneM]);
function disposeTree(root){ const sg=new Set(Object.values(mgeo())); root.traverse(o=>{ if(!o.isMesh) return; if(o.geometry&&!sg.has(o.geometry)&&o.geometry!==nadeGeo&&o.geometry.dispose) o.geometry.dispose(); const ms=Array.isArray(o.material)?o.material:[o.material]; ms.forEach(mt=>{ if(mt&&!SHARED_M.has(mt)&&mt!==poolM&&mt!==CSM&&mt.dispose) mt.dispose(); }); }); }
function mergeJointMeshes(root){
  try{ const sg=new Set(Object.values(mgeo())), groups=[]; root.traverse(o=>{ if(!o.isMesh) groups.push(o); });
    for(const G of groups){ const by=new Map(); for(const c of G.children){ if(c.isMesh&&!Array.isArray(c.material)&&c.children.length===0&&c.geometry&&c.geometry.attributes&&c.geometry.attributes.normal){ if(!by.has(c.material)) by.set(c.material,[]); by.get(c.material).push(c); } }
      by.forEach((list,mat)=>{ if(list.length<2) return; const parts=[]; let n=0;
        for(const ms of list){ ms.updateMatrix(); const gg=ms.geometry.index?ms.geometry.toNonIndexed():ms.geometry.clone(); gg.applyMatrix4(ms.matrix); parts.push(gg); n+=gg.attributes.position.count; }
        const pos=new Float32Array(n*3), nor=new Float32Array(n*3), uv=new Float32Array(n*2); let o=0;
        for(const gg of parts){ const c=gg.attributes.position.count; pos.set(gg.attributes.position.array.subarray(0,c*3),o*3); nor.set(gg.attributes.normal.array.subarray(0,c*3),o*3); if(gg.attributes.uv) uv.set(gg.attributes.uv.array.subarray(0,c*2),o*2); o+=c; gg.dispose(); }
        const mg=new THREE.BufferGeometry(); mg.setAttribute('position',new THREE.BufferAttribute(pos,3)); mg.setAttribute('normal',new THREE.BufferAttribute(nor,3)); mg.setAttribute('uv',new THREE.BufferAttribute(uv,2));
        const mesh=new THREE.Mesh(mg,mat); mesh.castShadow=list.some(x=>x.castShadow); for(const ms of list){ G.remove(ms); if(!sg.has(ms.geometry)) ms.geometry.dispose(); } G.add(mesh); }); }
  }catch(e){ /* se algo falhar, o boneco fica como estava */ } }
/* ---------- modelos de armas (mundo e primeira pessoa) ---------- */
function gunModel(w,big){
  const g=new THREE.Group(), s=big?1:1, B=(x,y,z,sx,sy,sz,m)=>{ const o=new THREE.Mesh(new THREE.BoxGeometry(sx*s,sy*s,sz*s),m||gunM); o.position.set(x*s,y*s,z*s); o.castShadow=true; g.add(o); return o; }, C=(x,y,z,r,l,m,seg)=>{ const o=new THREE.Mesh(new THREE.CylinderGeometry(r*s,r*s,l*s,seg||10).rotateX(Math.PI/2),m||gunM); o.position.set(x*s,y*s,z*s); o.castShadow=true; g.add(o); return o; };
  let tip=.6;
  if(w==='pistola'){ B(0,.02,.06,.03,.035,.19); B(0,-.04,0,.028,.09,.045,gunPoly).rotation.x=.25; B(0,.042,.06,.032,.01,.17); tip=.16; }
  else if(w==='smg'){ B(0,0,.08,.045,.07,.36); C(0,.005,.33,.013,.18); B(0,-.08,.12,.03,.12,.04).rotation.x=-.1; B(0,-.06,-.02,.03,.08,.04,gunPoly).rotation.x=.3; B(0,.01,-.2,.03,.05,.2,gunPoly); B(0,.05,.06,.012,.02,.12); tip=.42; }
  else if(w==='sniper'){ // ferrolho: coronha de madeira com vão para o polegar, cano flutuante com freio de boca, luneta com torres, bipé dobrado
    B(0,.004,.06,.044,.056,.40); C(0,.014,.26,.021,.10); C(0,.014,.52,.0145,.52,null,12); C(0,.014,.80,.024,.085,null,12); [-.018,.0,.018].forEach(o=>B(0,.014,.80+o,.056,.012,.008));
    B(0,-.026,.20,.052,.050,.44,gunWood); B(0,-.030,-.02,.050,.056,.12,gunWood); B(0,-.085,-.085,.036,.105,.050,gunWood).rotation.x=.38; B(0,-.030,-.27,.044,.050,.30,gunWood); B(0,-.085,-.36,.044,.075,.13,gunWood); B(0,.018,-.30,.046,.036,.17,gunPoly); B(0,-.055,-.432,.048,.135,.022,gunPoly);
    B(0,-.075,.10,.034,.060,.085); B(0,-.062,-.005,.010,.008,.075); B(0,-.045,.03,.010,.034,.008);
    C(0,.092,.06,.022,.26,gunPoly,16); C(0,.092,.225,.034,.10,gunPoly,16); C(0,.092,-.085,.029,.075,gunPoly,16); C(0,.092,.277,.030,.006,gunLens,16); C(0,.092,-.124,.025,.006,gunLens,16); B(0,.122,.06,.022,.022,.026); B(.030,.092,.06,.022,.022,.026); [-.02,.14].forEach(z=>B(0,.054,z,.030,.050,.024));
    B(.040,.012,-.045,.050,.012,.012).rotation.z=-.5; { const kb=new THREE.Mesh(new THREE.SphereGeometry(.013*s,10,8),gunM); kb.position.set(.066*s,-.004*s,-.045*s); g.add(kb); }
    [-1,1].forEach(q=>B(q*.020,-.058,.34,.010,.010,.20)); tip=.86; }
  else { B(0,0,.08,.05,.075,.46); C(0,.018,.44,.014,.42); C(0,.045,.36,.008,.3); C(0,-.01,.34,.022,.2,gunWood); B(0,-.07,.17,.034,.09,.05).rotation.x=-.2; B(0,-.135,.2,.034,.08,.048).rotation.x=-.55; C(0,.018,.67,.022,.06); B(0,.055,.6,.008,.04,.01); B(0,-.06,-.04,.032,.09,.045,gunWood).rotation.x=.3; B(0,-.015,-.3,.045,.09,.3,gunWood); B(0,.045,.36,.006,.03,.01); B(0,.04,.02,.03,.02,.06);
    { const tg=new THREE.Mesh(new THREE.TorusGeometry(.055*s,.009*s,6,12),gunM); tg.position.set(0,-.045*s,.135*s); tg.rotation.y=Math.PI/2; tg.castShadow=true; g.add(tg); }
    { const fs=new THREE.Mesh(new THREE.CylinderGeometry(.006*s,.006*s,.05*s,6),gunM); fs.position.set(0,.052*s,.665*s); fs.castShadow=true; g.add(fs); const fsr=new THREE.Mesh(new THREE.TorusGeometry(.016*s,.0035*s,5,10),gunM); fsr.position.set(0,.064*s,.665*s); fsr.rotation.x=Math.PI/2; fsr.castShadow=true; g.add(fsr); }
    tip=.66; }
  mergeStatic(g); g.userData.tip=tip*s; return g;
}
/* ---------- colisão da cidade (casas, igreja, celeiro, obstáculos) ---------- */
const COL=[], PLAT=[], RAMPS=[], STEPUP=2.4*PSC;
const inOb=(o,x,z,m)=>{ const dx=x-o.x, dz=z-o.z, b=o.ob; return Math.abs(dx*b.c-dz*b.s)<=b.hx+m&&Math.abs(dx*b.s+dz*b.c)<=b.hz+m; };
/* pisos em grade de 20 m; os que se mexem (carro, caixa) ficam numa lista à parte */
const PGRD={n:-1,m:new Map(),dyn:[]};
function pgrPut(p){ if(p.dynp){ PGRD.dyn.push(p); return; } const x0=Math.floor((p.x-p.hx)/20),x1=Math.floor((p.x+p.hx)/20),z0=Math.floor((p.z-p.hz)/20),z1=Math.floor((p.z+p.hz)/20); for(let i=x0;i<=x1;i++) for(let j=z0;j<=z1;j++){ const k=i*8192+j; let L=PGRD.m.get(k); if(!L) PGRD.m.set(k,L=[]); L.push(p); } }
function platNear(x,z){ if(PGRD.n!==PLAT.length){ if(PGRD.n>=0&&PLAT.length>PGRD.n){ for(let i=PGRD.n;i<PLAT.length;i++) pgrPut(PLAT[i]); } else { PGRD.m.clear(); PGRD.dyn.length=0; for(const p of PLAT) pgrPut(p); } PGRD.n=PLAT.length; } return PGRD.m.get(Math.floor(x/20)*8192+Math.floor(z/20)); }
function mGroundY(x,z,feet){
  if(DECKS.length&&(Math.abs(x-CITY.x)>600)){ const D=deckAt(x,z); if(D) return D.B.deckY; }
  const base=(x>800&&(x-CITY.x)*(x-CITY.x)+(z-CITY.z)*(z-CITY.z)<352*352?Math.max(CITY.y,terrainH(x,z)):Math.max(-.4,terrainH(x,z)))+GROUND_OFF, lim=feet+STEPUP; // piso segue a montanha fora do planalto: quem pousa de paraquedas na encosta fica em cima do terreno, não atravessa o mapa
  // a rampa manda: enquanto estiver na rampa, os terraços não "puxam" ninguém para cima
  let rh=-1e9, onRamp=false;
  for(let i=0;i<RAMPS.length;i++){ const r=RAMPS[i]; if(Math.abs(x-r.x)>r.hx||Math.abs(z-r.z)>r.hz) continue;
    const t=clamp((r.ax==='x'?(x-r.x)*r.sgn+r.hx:(z-r.z)*r.sgn+r.hz)/(r.ax==='x'?r.hx*2:r.hz*2),0,1), h=r.y0+(r.y1-r.y0)*t;
    if(h>rh){ rh=h; onRamp=true; } }
  if(onRamp&&rh<=lim) return Math.max(base,rh);
  let g=base;
  const Lp=platNear(x,z); if(Lp) for(let i=0;i<Lp.length;i++){ const p=Lp[i]; if(p.y1>g&&p.y1<=lim&&Math.abs(x-p.x)<=p.hx&&Math.abs(z-p.z)<=p.hz&&(!p.ob||inOb(p,x,z,0))&&(!p.r||(x-p.x)*(x-p.x)+(z-p.z)*(z-p.z)<p.r*p.r)) g=p.y1; }
  for(let i=0;i<PGRD.dyn.length;i++){ const p=PGRD.dyn[i]; if(p.y1>g&&p.y1<=lim&&Math.abs(x-p.x)<=p.hx&&Math.abs(z-p.z)<=p.hz&&(!p.ob||inOb(p,x,z,0))&&(!p.r||(x-p.x)*(x-p.x)+(z-p.z)*(z-p.z)<p.r*p.r)) g=p.y1; }
  if(onRamp&&rh>g&&rh<=lim) g=rh;
  return g;
}
function buildCol(){
  if(COL.length) return;
  city.houses.forEach(h=>{ if(h.hx) COL.push({x:CITY.x+h.x,z:CITY.z+h.z,hx:h.hx,hz:h.hz,y0:ZY(CITY.x+h.x),y1:ZY(CITY.x+h.x)+h.h,house:h}); });
  COL.push({x:CITY.x+70,z:CITY.z-100,hx:4.8,hz:4.8,y0:ZY(CITY.x+70),y1:ZY(CITY.x+70)+42});
  COL.push({x:CITY.x+PASTURE.x+28,z:CITY.z+PASTURE.z-30,hx:8.3,hz:6.3,y0:ZY(CITY.x+PASTURE.x+28),y1:ZY(CITY.x+PASTURE.x+28)+15});
  { const c=(r,h)=>{ const o={x:CITY.x,z:CITY.z,hx:r,hz:r,r,y0:CITY.y,y1:CITY.y+h}; COL.push(o); PLAT.push({x:o.x,z:o.z,hx:r,hz:r,r,y1:o.y1}); }; c(7.7,2.3); c(1.3,6.2); }
  buildArenaProps(); mergeStatic(arenaProps); COL.slice().forEach(o=>{ if(!o.house&&!o.dyn&&!PLAT.some(p=>p.x===o.x&&p.z===o.z&&Math.abs(p.y1-o.y1)<.01)) PLAT.push({x:o.x,z:o.z,hx:o.hx,hz:o.hz,y1:o.y1,ob:o.ob,r:o.r}); });
  (city.trunks||[]).forEach(t=>COL.push(t.col={x:CITY.x+t[0],z:CITY.z+t[1],hx:t[2],hz:t[2],r:t[2],y0:ZY(CITY.x+t[0]),y1:ZY(CITY.x+t[0])+t[3],tree:t}));
  XCOL.forEach(o=>{ COL.push(o); if(o.plat) PLAT.push({x:o.x,z:o.z,hx:o.hx,hz:o.hz,y1:o.y1,ob:o.ob,r:o.r}); });
  if(typeof altoProps==='function') altoProps(); makeDyn(); OBST.forEach(o=>COL.push({x:o.x,z:o.z,hx:o.hx,hz:o.hz,y0:ZY(o.x),y1:ZY(o.x)+(o.h||4)})); cityGrass();
}
function colPush(f,rad){ mvPush(f,rad); return; for(const o of COL){ if(o.house&&!o.house.alive) continue; if(o.y1<=f.pos.y+STEPUP) continue; const dx=f.pos.x-o.x, dz=f.pos.z-o.z, px=o.hx+rad-Math.abs(dx), pz=o.hz+rad-Math.abs(dz); if(px>0&&pz>0&&f.pos.y<o.y1){ if(px<pz){ f.pos.x+=Math.sign(dx||1)*px; f.vel.x*=.2; } else { f.pos.z+=Math.sign(dz||1)*pz; f.vel.z*=.2; } } } }
function rayBox(o,d,b,maxT){ let t0=0,t1=maxT, ox=o.x-b.x, oz=o.z-b.z, dx=d.x, dz=d.z, hx=b.hx, hz=b.hz, q, ta, tb; if(b.ob){ const u=b.ob, x=ox, z=oz; ox=x*u.c-z*u.s; oz=x*u.s+z*u.c; dx=d.x*u.c-d.z*u.s; dz=d.x*u.s+d.z*u.c; hx=u.hx; hz=u.hz; }
  if(dx<1e-8&&dx>-1e-8){ if(ox<-hx||ox>hx) return -1; } else { ta=(-hx-ox)/dx; tb=(hx-ox)/dx; if(ta>tb){ q=ta; ta=tb; tb=q; } if(ta>t0) t0=ta; if(tb<t1) t1=tb; if(t0>t1) return -1; }
  if(dz<1e-8&&dz>-1e-8){ if(oz<-hz||oz>hz) return -1; } else { ta=(-hz-oz)/dz; tb=(hz-oz)/dz; if(ta>tb){ q=ta; ta=tb; tb=q; } if(ta>t0) t0=ta; if(tb<t1) t1=tb; if(t0>t1) return -1; }
  if(d.y<1e-8&&d.y>-1e-8){ if(o.y<b.y0||o.y>b.y1) return -1; } else { ta=(b.y0-o.y)/d.y; tb=(b.y1-o.y)/d.y; if(ta>tb){ q=ta; ta=tb; tb=q; } if(ta>t0) t0=ta; if(tb<t1) t1=tb; if(t0>t1) return -1; }
  return t0; }
let CAMR=false;
let RST=0, RWB=0, RWN=null; function rayOne(o,d,b){ if(b.rs===RST) return; b.rs=RST; if(b.house&&!b.house.alive||CAMR&&b.r||b.y1<-1e8) return; let t=rayBox(o,d,b,RWB); if(t>=0&&b.house&&wOpen(b.house)) t=rayCells(o,d,b.house.W,RWB); if(t>=0&&t<RWB){ RWB=t; RWN=b; } }
/* anda pela grade na direção do raio e para no primeiro obstáculo */
function rayWorld(o,d,maxT){ RST++; RWB=maxT; RWN=null; const L0=mvNear(o.x,o.z); void L0; let t=0, tE=maxT; { // recorta o raio no retângulo da ilha com construções
    let u=d.x>0?-620:1500, w=d.x>0?1500:-620; if(d.x<1e-9&&d.x>-1e-9){ if(o.x<-620||o.x>1500) tE=-1; } else { t=Math.max(t,(u-o.x)/d.x); tE=Math.min(tE,(w-o.x)/d.x); } u=d.z>0?-110:1520; w=d.z>0?1520:-110; if(d.z<1e-9&&d.z>-1e-9){ if(o.z<-110||o.z>1520) tE=-1; } else { t=Math.max(t,(u-o.z)/d.z); tE=Math.min(tE,(w-o.z)/d.z); }
    if(t>0&&d.y<-1e-4&&o.y+d.y*tE>330) tE=-1; }
  if(tE>t){ for(let i=0;i<DYN.length;i++) if(DYN[i].col) rayOne(o,d,DYN[i].col); let ix=Math.floor((o.x+d.x*t)/20), iz=Math.floor((o.z+d.z*t)/20); const sx=d.x>0?1:-1, sz=d.z>0?1:-1, ax=Math.abs(d.x)>1e-9?1/Math.abs(d.x)*20:1e18, az=Math.abs(d.z)>1e-9?1/Math.abs(d.z)*20:1e18; let nx=ax>1e17?1e18:((ix+(sx>0?1:0))*20-o.x)/d.x, nz=az>1e17?1e18:((iz+(sz>0?1:0))*20-o.z)/d.z;
    for(let g=0;g<90;g++){ const L=MGR.m.get(ix*8192+iz); if(L) for(let i=0;i<L.length;i++) rayOne(o,d,L[i]); const tn=Math.min(nx,nz); if(RWB<=tn||tn>tE) break; if(nx<nz){ ix+=sx; nx+=ax; } else { iz+=sz; nz+=az; } } }
  rayGround(o,d); return {t:RWB,hit:RWN}; }
/* chão: plano nas cidades e na base; na montanha, o raio caminha pelo relevo */
function rayGround(o,d){ const f0=flatY(o.x,o.z); if(!APG.on||f0!==null){ const gy=(APG.on?f0:CITY.y)+.4; let u=1e9; if(d.y<-1e-4) u=(gy-o.y)/d.y; if(!APG.on){ if(u>0&&u<RWB){ RWB=u; RWN='ground'; } return; } const L=Math.min(u>0?u:1e9,RWB), x=o.x+d.x*L, z=o.z+d.z*L; if(L<1e8&&flatY(x,z)===f0){ if(u>0&&u<RWB){ RWB=u; RWN='ground'; } return; } }
  const M=Math.min(RWB,900); let a=0; const st=d.y>.35?14:7; if(o.y>460&&d.y>=0) return; for(let u=1.5;u<M;u+=st+u*.02){ const y=o.y+d.y*u, h=terrainH(o.x+d.x*u,o.z+d.z*u); if(y<h+.2){ let lo=a, hi=u; for(let k=0;k<6;k++){ const m=(lo+hi)/2; if(o.y+d.y*m<terrainH(o.x+d.x*m,o.z+d.z*m)+.2) hi=m; else lo=m; } if(hi<RWB){ RWB=hi; RWN='ground'; } return; } a=u; if(y>470&&d.y>0) return; } if(d.y<-1e-4){ const u=(.2-o.y)/d.y; if(u>0&&u<RWB){ RWB=u; RWN='ground'; } } }
let SBND=false; function segBlocked(a,b,pad,floor){ const mx=(a.x+b.x)/2, mz=(a.z+b.z)/2, ex=Math.abs(a.x-b.x)/2+pad, ez=Math.abs(a.z-b.z)/2+pad; for(let i=0;i<COL.length;i++){ const o=COL[i]; if(SBND&&o.dyn) continue; if(Math.abs(o.x-mx)>o.hx+ex||Math.abs(o.z-mz)>o.hz+ez||o.y1<=floor+STEPUP||o.y1-o.y0<=STEPUP||o.y0>floor+BODY_H||o.house&&!o.house.alive) continue; let hx=o.hx+pad, hz=o.hz+pad, x=a.x-o.x, z=a.z-o.z, dx=b.x-a.x, dz=b.z-a.z; if(o.ob){ const q=o.ob, x0=x, d0=dx; hx=q.hx+pad; hz=q.hz+pad; x=x0*q.c-z*q.s; z=x0*q.s+z*q.c; dx=d0*q.c-dz*q.s; dz=d0*q.s+dz*q.c; }
  let t0=0, t1=1, u, v, w; if(dx<1e-6&&dx>-1e-6){ if(x<-hx||x>hx) continue; } else { u=(-hx-x)/dx; v=(hx-x)/dx; if(u>v){ w=u; u=v; v=w; } if(u>t0) t0=u; if(v<t1) t1=v; if(t0>t1) continue; } if(dz<1e-6&&dz>-1e-6){ if(z<-hz||z>hz) continue; } else { u=(-hz-z)/dz; v=(hz-z)/dz; if(u>v){ w=u; u=v; v=w; } if(u>t0) t0=u; if(v<t1) t1=v; if(t0>t1) continue; } return true; } return false; }
const SMOKES=[];
function smokeBlocks(a,b){ if(!SMOKES.length) return false;
  for(let i=0;i<SMOKES.length;i++){ const s=SMOKES[i]; if(s.up<.35) continue; const r=s.r*Math.min(1,s.up);
    _kc.subVectors(b,a); const L2=_kc.lengthSq(); if(L2<1e-6) continue; _kd.subVectors(s.p,a);
    let t=_kd.dot(_kc)/L2; t=t<0?0:t>1?1:t; _kd.subVectors(s.p,a).addScaledVector(_kc,-t);
    if(_kd.lengthSq()<r*r) return true; }
  return false; }
function losClear(a,b){ if(smokeBlocks(a,b)) return false; _ro.copy(a); _rd.subVectors(b,a); const L=_rd.length(); _rd.multiplyScalar(1/L); return rayWorld(_ro,_rd,L-.5).hit===null; }
function segHitsCol(a,b,pad){ for(const o of COL){ if(o.house&&!o.house.alive) continue; const hx=o.hx+pad, hz=o.hz+pad; let t0=0,t1=1; const dx=b.x-a.x, dz=b.z-a.z;
  const clip=(p,q)=>{ if(Math.abs(p)<1e-6) return q>=0; const r=q/p; if(p<0){ if(r>t1) return false; if(r>t0) t0=r; } else { if(r<t0) return false; if(r<t1) t1=r; } return true; };
  if(clip(-dx,a.x-(o.x-hx))&&clip(dx,(o.x+hx)-a.x)&&clip(-dz,a.z-(o.z-hz))&&clip(dz,(o.z+hz)-a.z)) return true; } return false; }
/* ---------- grafo de navegação pelas ruas ---------- */
const NAV=[];
function buildNav(){
  if(NAV.length) return; buildCol();
  const HI=CITY.y+300, nearSite=(gx,gz)=>SITES.some(st=>Math.hypot(gx-st.x,gz-st.z)<34);
  for(let gx=-246;gx<=246;gx+=12) for(let gz=-246;gz<=246;gz+=12){ if(Math.hypot(gx,gz)>245) continue; if(nearSite(gx,gz)) continue; const x=CITY.x+gx, z=CITY.z+gz;
    const y=mGroundY(x,z,HI);
    if(COL.some(o=>o.y1>y+STEPUP&&o.y1-o.y0>STEPUP&&o.y0<y+BODY_H&&Math.abs(x-o.x)<o.hx+2.2&&Math.abs(z-o.z)<o.hz+2.2&&(!o.ob||inOb(o,x,z,2.2)))) continue;
    NAV.push({x,z,y,n:[]}); }
  // grade fina perto da bomba (morro/plataforma): nós mais próximos uns dos outros erram menos nas subidas
  SITES.forEach(st=>{ for(let gx=-34;gx<=34;gx+=6) for(let gz=-34;gz<=34;gz+=6){ if(Math.hypot(gx,gz)>34) continue; const x=CITY.x+st.x+gx, z=CITY.z+st.z+gz;
    const y=mGroundY(x,z,HI);
    if(COL.some(o=>o.y1>y+STEPUP&&o.y1-o.y0>STEPUP&&o.y0<y+BODY_H&&Math.abs(x-o.x)<o.hx+1.6&&Math.abs(z-o.z)<o.hz+1.6&&(!o.ob||inOb(o,x,z,1.6)))) continue;
    NAV.push({x,z,y,n:[]}); } });
  // cidade do alto, base, pátio da usina e a estrada
  const node=(x,z,pad)=>{ const y=mGroundY(x,z,ZY(x)+1); if(!COL.some(o=>o.y1>y+STEPUP&&o.y1-o.y0>STEPUP&&o.y0<y+BODY_H&&Math.abs(x-o.x)<o.hx+pad&&Math.abs(z-o.z)<o.hz+pad&&(!o.ob||inOb(o,x,z,pad)))) NAV.push({x,z,y,n:[]}); };
  for(let gx=-222;gx<=222;gx+=12) for(let gz=-222;gz<=222;gz+=12) if(gx*gx+gz*gz<222*222) node(ALTO.x+gx,ALTO.z+gz,2.2);
  for(let gx=-162;gx<=162;gx+=12) for(let gz=-210;gz<=210;gz+=12) node(BASEA.x+gx,BASEA.z+gz,2.2);
  for(let gx=-104;gx<=20;gx+=8) for(let gz=-312;gz<=-234;gz+=8) node(CITY.x+gx,CITY.z+gz,1.8);
  for(let i=0;i<ROAD.P.length;i+=3){ const q=ROAD.P[i]; if(inBase(q.x,q.z,4)||(q.x-ALTO.x)**2+(q.z-ALTO.z)**2<222*222) continue; NAV.push({x:q.x-q.tz*4.5,z:q.z+q.tx*4.5,y:q.y,n:[],road:true}); } for(let z=276;z<325;z+=12) node(565,z,1.5); for(let x=378;x<416;x+=12) node(x,480,1.5);
  const NB=new Map(), nk=(x,z)=>Math.floor(x/18)*4096+Math.floor(z/18); NAV.forEach((n,i)=>{ const k=nk(n.x,n.z); let L=NB.get(k); if(!L) NB.set(k,L=[]); L.push(i); }); NAV.bk=NB;
  const A=new V3(), B=new V3();
  for(let i=0;i<NAV.length;i++) for(let u=-1;u<=1;u++) for(let w=-1;w<=1;w++){ const L=NB.get((Math.floor(NAV[i].x/18)+u)*4096+Math.floor(NAV[i].z/18)+w); if(L) for(const k of L) if(k>i) navLink(i,k,A,B); } }
function navLink(i,k,A,B){ { const a=NAV[i], b=NAV[k], d=Math.hypot(a.x-b.x,a.z-b.z); if(d>17) return;
    if(Math.abs(a.y-b.y)>4.6) return; A.set(a.x,0,a.z); B.set(b.x,0,b.z); SBND=!!(a.road||b.road); const bl=segBlocked(A,B,1.3,Math.min(a.y,b.y)); SBND=false; if(bl) return; a.n.push(k); b.n.push(i); }
}
function navNear(p){ let bi=0,bd=1e18; if(NAV.bk){ const gx=Math.floor(p.x/18), gz=Math.floor(p.z/18); let hit=0; for(let r=0;r<6;r++){ for(let u=-r;u<=r;u++) for(let w=-r;w<=r;w++){ if(Math.max(Math.abs(u),Math.abs(w))!==r) continue; const L=NAV.bk.get((gx+u)*4096+gz+w); if(L) for(const i of L){ const n=NAV[i], dy=Math.abs(n.y-p.y), d=(n.x-p.x)**2+(n.z-p.z)**2+(dy>4.5?1e7+dy*1e3:dy*dy*6)+(n.n.length?0:5e6); if(d<bd){ bd=d; bi=i; } } } if(bd<1e6&&++hit>1) return bi; } bd=1e18; } for(let i=0;i<NAV.length;i++){ const n=NAV[i], dy=Math.abs(n.y-p.y); const d=(n.x-p.x)**2+(n.z-p.z)**2+(dy>4.5?1e7+dy*1e3:dy*dy*6)+(n.n.length?0:5e6); if(d<bd){ bd=d; bi=i; } } return bi; }
function navPath(from,to){ const s=navNear(from), g=navNear(to); const prev=new Int32Array(NAV.length).fill(-1), seen=new Uint8Array(NAV.length); const q=[s]; seen[s]=1;
  while(q.length){ const c=q.shift(); if(c===g) break; for(const n of NAV[c].n) if(!seen[n]){ seen[n]=1; prev[n]=c; q.push(n); } }
  let end=g;
  if(!seen[g]){ let bd=1e9; for(let i=0;i<NAV.length;i++){ if(!seen[i]) continue; const d=(NAV[i].x-to.x)**2+(NAV[i].z-to.z)**2+(NAV[i].y-to.y)**2*3; if(d<bd){ bd=d; end=i; } } if(!seen[end]) return [to.clone()]; }
  const path=[]; let c=end; while(c!==-1&&c!==s){ path.unshift(new V3(NAV[c].x,NAV[c].y,NAV[c].z)); c=prev[c]; }
  if(seen[g]) path.push(to.clone()); else if(path.length) path.push(path[path.length-1].clone());
  return path.length?path:[to.clone()]; }
/* ---------- a bomba ---------- */
const SITES=[{name:'A · USINA',x:USINA.x-10,z:USINA.z+14,y:0,flat:true},{name:'B · PLATAFORMA',x:125,z:-20,y:9}]; /* o ponto A do modo de rounds agora é o pátio da usina (o morro de terraços saiu do mapa) */
const C4={on:false,pos:new V3(),t:0,site:null,mesh:null,led:null,beepT:0,prog:0,by:null,state:''};
const C4_TIME=135, DEFUSE_T=5;
function c4Mesh(){ if(C4.mesh) return C4.mesh; const g=new THREE.Group(); const b=new THREE.Mesh(new THREE.BoxGeometry(1.6,.55,1.1),new THREE.MeshStandardMaterial({color:0x6b6450,roughness:.8})); b.position.y=.28; b.castShadow=true; g.add(b);
  for(let i=-1;i<=1;i++){ const s=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,1.65,10).rotateZ(Math.PI/2),new THREE.MeshStandardMaterial({color:0xb9ad8a,roughness:.7})); s.position.set(0,.62,i*.35); g.add(s); }
  const pad=new THREE.Mesh(new THREE.BoxGeometry(.7,.12,.5),new THREE.MeshStandardMaterial({color:0x1c1c1c,roughness:.5})); pad.position.set(0,.85,0); g.add(pad);
  const led=new THREE.Mesh(new THREE.SphereGeometry(.08,8,6),new THREE.MeshBasicMaterial({color:0xff2010})); led.position.set(.25,.95,0); g.add(led);
  [0xd23a2a,0x2a5ad2,0xe8c23a].forEach((c,i)=>{ const wv=new THREE.Mesh(new THREE.TorusGeometry(.4,.025,5,14,Math.PI),new THREE.MeshStandardMaterial({color:c})); wv.position.set(-.2+i*.12,.65,0); wv.rotation.y=Math.PI/2; g.add(wv); });
  g.scale.setScalar(1.6); scene.add(g); C4.mesh=g; C4.led=led; return g; }
function plantC4(){ C4.tMax=C4_TIME; if(!C4.keep||!C4.site) C4.site=pick(SITES); C4.keep=true; const s=C4.site; C4.pos.set(CITY.x+s.x,ZY(CITY.x+s.x)+(s.y||0)+.45,CITY.z+s.z); C4.on=true; C4.t=C4_TIME; C4.beepT=0; C4.prog=0; C4.by=null; C4.state='armed'; const m=c4Mesh(); m.visible=true; m.position.copy(C4.pos); m.rotation.y=rand(0,6); }
function c4Update(dt){
  if(!C4.on||C4.state!=='armed') return;
  C4.t-=dt; R.timer=Math.max(0,C4.t);
  const iv=clamp(.12+C4.t/(C4.tMax||C4_TIME)*.9,.12,1.05); C4.beepT-=dt; if(C4.beepT<=0){ C4.beepT=iv; C4.led.material.color.setHex(0xff3020); if(AC&&!muted){ const a=Math.max(.02,att(C4.pos)*.22); sndAt(C4.pos,()=>tone(2350,0,.06,'sine',a),1.1); } } else if(C4.beepT<iv-.07) C4.led.material.color.setHex(0x330800);
  // desarme
  let d=null; for(const f of fighters){ if(f.alive&&f.team==='D'&&f.defusing&&f.pos.distanceTo(C4.pos)<6.5) { d=f; break; } }
  if(d&&d===C4.by){ C4.prog+=dt; } else { C4.by=d; C4.prog=0; if(d&&(d.isPlayer||d===fighters[0])) sfx.buy(); }
  const need=R.stage==='live'?(d&&d.items&&d.items.kit?DEF_KIT:DEF_LIVE):(d&&d.items&&d.items.kit?3:DEFUSE_T);
  if(d&&C4.prog>=need){ if(d===fighters[0]&&R.stage==='live'&&LIVE.jour) LIVE.jour.desarmou=true; giveMoney(d,300); C4.state='defused'; C4.led.material.color.setHex(0x20ff40); feed(d.name+' desarmou a bomba!',d.team===player.team?'p':'e'); sfx.heal&&sfx.heal(); return; }
  if(C4.t<=0){ C4.state='exploded'; C4.mesh.visible=false; explode(C4.pos.clone().setY(C4.pos.y+6),3); explode(C4.pos.clone().add(new V3(12,4,-8)),1.5); shake+=1.5; slowT=Math.max(slowT,.8);
    for(const f of fighters.concat(civs,R.stage==='live'?GUARDS:[])){ if(!f.alive) continue; const dd=f.pos.distanceTo(C4.pos); if(dd<75){ f.hitDirV.subVectors(f.pos,C4.pos).setY(0).normalize(); f.vel.addScaledVector(f.hitDirV,40*(1-dd/75)); blood(f.center(_cc),60,14); if(dd<60) { f.hp=0; f.die(null,'bomba'); } } } }
}
/* ---------- o soldado ---------- */
/* spray fixo: passo de cada tiro em múltiplos de W.recoil (x = direita, y = cima). Sobe 9 tiros, vai à esquerda, volta à direita: dá para aprender e compensar */
const SPR_X=n=>n<4?0:n<9?.1:n<16?-.38:n<24?.42:-.35, SPR_Y=n=>n<9?.55:.07;
class Fighter{
  constructor(name,isPlayer,team){ this.name=name; this.isPlayer=isPlayer; this.team=team; this.alive=false; this.weapon='fuzil'; this.items={}; this.kills=0; this.g=new THREE.Group(); this.g.rotation.order='YXZ'; this.g.visible=false; scene.add(this.g); this.pos=this.g.position; this.seed=Math.floor(Math.random()*1000); }
  build(){
    const G=mgeo(), T=mtex(), g=this.g; if(this.robot&&this.robot.parent) this.robot.parent.remove(this.robot); this.robo=false; disposeTree(g); while(g.children.length) g.remove(g.children[0]);
    const r=mulberry(this.seed+7), pk=a=>a[Math.floor(r()*a.length)], U=UNIF[this.team]||null, soldier=!this.civ;
    const skin=new THREE.MeshStandardMaterial({color:pk(SKINS),roughness:.62,metalness:0,map:T.skin});
    const hair=new THREE.MeshStandardMaterial({color:pk(HAIRS),roughness:.9});
    const shirt=new THREE.MeshStandardMaterial({color:this.shirtCol!==undefined?this.shirtCol:U.shirt,roughness:.9,map:soldier?T.camo:T.cloth,bumpMap:T.cloth,bumpScale:.35});
    const pants=new THREE.MeshStandardMaterial({color:soldier?U.pants:pk(PANTS),roughness:.93,map:soldier?T.camo:T.cloth,bumpMap:T.cloth,bumpScale:.35});
    const leather=new THREE.MeshStandardMaterial({color:0x3a2a1e,roughness:.68,map:T.leather,bumpMap:T.leather,bumpScale:.3}), boots=new THREE.MeshStandardMaterial({color:0x221a14,roughness:.62,map:T.leather,bumpMap:T.leather,bumpScale:.3});
    const dark=new THREE.MeshStandardMaterial({color:0x141010,roughness:.9}), white=new THREE.MeshStandardMaterial({color:0xf2eee6,roughness:.3}), lip=new THREE.MeshStandardMaterial({color:0x6a2a24,roughness:.6});
    const glove=soldier?new THREE.MeshStandardMaterial({color:0x1e1e1e,roughness:.7,map:T.leather}):skin;
    this.clothM=[shirt,pants,skin];
    const M=(geo,mat,parent,x,y,z,sx,sy,sz)=>{ const m=new THREE.Mesh(geo,mat); m.position.set(x||0,y||0,z||0); if(sx) m.scale.set(sx,sy||sx,sz||sx); m.castShadow=true; parent.add(m); return m; };
    const J=(parent,x,y,z,order)=>{ const j=new THREE.Group(); j.position.set(x,y,z); if(order) j.rotation.order=order; parent.add(j); return j; };
    const hips=J(g,0,.95,0,'YXZ'); M(G.pelvis,pants,hips,0,0,0,1.07,1,.86); M(G.belt,leather,hips,0,.065,0,1.09,1,.87); M(G.buckle,steelM,hips,0,.065,.135);
    const abd=J(hips,0,.06,0,'YXZ'); M(G.abd,shirt,abd,0,0,0,1.06,1,.82);
    const spine=J(abd,0,.22,0,'YXZ'); M(G.chest,shirt,spine,0,0,0,1.15,1,.8); M(G.trap,shirt,spine,0,.265,-.01,1.35,.42,.7);
    if(soldier){ const vm=new THREE.MeshStandardMaterial({color:U.vest,roughness:.85,map:T.cloth,bumpMap:T.cloth,bumpScale:.5}); M(G.vest,vm,spine,0,.12,.115); M(G.vest,vm,spine,0,.12,-.115);
      [-.11,0,.11].forEach(x=>M(G.pouch,vm,spine,x,.04,.165)); if(this.items.armor) M(G.vest,vm,spine,0,.0,.125,1,.5,1.1);
      if(this.team==='D'){ const rd=M(new THREE.BoxGeometry(.04,.08,.03),dark,spine,.13,.2,.16); M(new THREE.CylinderGeometry(.005,.005,.09,4),dark,spine,.14,.27,.16); rd.rotation.z=.1; }
      else { const bp=new THREE.MeshStandardMaterial({color:0x4a4232,roughness:.9,map:T.cloth}); M(new THREE.BoxGeometry(.26,.32,.13),bp,spine,0,.1,-.2); M(new THREE.BoxGeometry(.2,.1,.06),bp,spine,0,.02,-.28); } }
    const neck=J(spine,0,.31,0,'YXZ'); M(G.neck,skin,neck,0,.13,0);
    const hy=.19; M(G.skull,skin,neck,0,hy,0,.88,1.02,1); M(G.jaw,skin,neck,0,hy-.055,.022,.85,.75,1); M(G.nose,skin,neck,0,hy-.02,.1);
    [-1,1].forEach(s=>{ M(G.ear,skin,neck,s*.09,hy-.01,0,.4,1,.7); M(G.eye,white,neck,s*.034,hy+.005,.084); M(G.iris,dark,neck,s*.034,hy+.005,.096); M(G.brow,hair,neck,s*.035,hy+.024,.093).rotation.z=-s*.12; });
    M(G.mouth,lip,neck,0,hy-.062,.094);
    const hr=M(G.hair,hair,neck,0,hy+.003,-.008,.92,1.02,1.05); hr.rotation.x=-.3;
    if(this.longHair){ M(G.skull,hair,neck,0,hy-.06,-.04,.95,1.25,.8); } else if(r()<.5) M(G.beard,hair,neck,0,hy-.04,.012,.95,.95,1.08);
    if(soldier&&(this.items.helmet||this.team==='D')){ const hm=new THREE.MeshStandardMaterial({color:U.vest,roughness:.7,map:T.cloth}); const h=M(G.helmet,hm,neck,0,hy+.012,-.005); h.scale.set(.98,1.05,1.08);
      if(this.team==='D'){ const gm=new THREE.MeshStandardMaterial({color:0x101418,roughness:.1,metalness:.6}); M(new THREE.BoxGeometry(.15,.04,.03),gm,neck,0,hy+.085,.1).rotation.x=-.4; M(new THREE.TorusGeometry(.118,.008,4,24),dark,neck,0,hy+.06,0).rotation.x=Math.PI/2-.2; } }
    else if(soldier&&r()<.5){ const bal=new THREE.MeshStandardMaterial({color:0x1a1a1a,roughness:.95,map:T.cloth}); M(G.skull,bal,neck,0,hy+.005,0,.92,1.06,1.04); M(G.jaw,bal,neck,0,hy-.055,.024,.88,.8,1.03); }
    else if(soldier){ const bn=new THREE.MeshStandardMaterial({color:U.band,roughness:.9,map:T.cloth}); const b=M(G.hair,bn,neck,0,hy+.01,-.01,.97,.9,1.07); b.rotation.x=-.2; }
    const mkArm=(s)=>{ const sh=J(spine,s*.19,.22,0,'YXZ'); M(G.delt,shirt,sh,0,-.01,0,1.05,1.15,1); M(G.upper,shirt,sh);
      if(soldier){ const bm=new THREE.MeshStandardMaterial({color:U.band,roughness:.85}); M(G.band,bm,sh,0,-.12,0,1.02,1,1.02); }
      const el=J(sh,0,-.29,0); M(G.knee,shirt,el,0,0,0,.85,.85,.85); M(G.fore,soldier?shirt:skin,el); const wr=J(el,0,-.27,0,'XZY'); const hd=J(wr,0,-.02,0);
      M(G.palm,glove,hd,0,-.045,0,.62,1,1); const fg=M(G.curl,glove,hd,0,-.083,.012); fg.rotation.z=Math.PI/2; const th=M(G.thumb,glove,hd,0,-.035,.035); th.rotation.set(-1.1,0,0); M(G.cuff,glove,hd,0,.005,0); return {sh,el,wr,hd}; };
    const mkLeg=(s)=>{ const hp=J(hips,s*.095,-.06,0,'YXZ'); M(G.thigh,pants,hp); const kn=J(hp,0,-.43,0); M(G.knee,soldier?new THREE.MeshStandardMaterial({color:0x1d1f22,roughness:.6}):pants,kn,0,0,.02,1.1,1,1.15); M(G.shin,pants,kn); M(G.boot,boots,kn,0,-.18,0); const an=J(kn,0,-.43,0); M(G.foot,boots,an,0,-.045,.07,.9,.75,2.1); M(G.sole,dark,an,0,-.085,.055); return {hp,kn,an}; };
    const aR=mkArm(-1), aL=mkArm(1), lR=mkLeg(-1), lL=mkLeg(1);
    const toon=R.stage==='live'; neck.scale.setScalar(toon?1.32:1.2); [aL,aR].forEach(a=>a.hd.scale.setScalar(toon?1.55:1.22)); [lL,lR].forEach(l=>l.an.scale.setScalar(toon?1.45:1.14));
    this.j={hips,abd,spine,neck,aL,aR,lL,lR};
    if(R.stage==='live'){ if(!(typeof robotify==='function'&&robotify(this))&&typeof dogify==='function') dogify(this); }
    // arma no corpo (terceira pessoa)
    this.gunG=null; if(soldier){ const gg=new THREE.Group(); const handR=this.robo&&this.rparts&&this.rparts.armR&&this.rparts.armR[2];
      if(this.robo&&this.arms){ g.add(gg); } else if(handR){ gg.position.set(.02,-.04,.06); gg.rotation.set(0,Math.PI/2,-Math.PI/2); gg.scale.setScalar(1.28); handR.add(gg); } // arma um pouco maior/mais presente na mão (pedido antigo: "armas pequenininhas")
      else { if(this.robo){ gg.position.set(-.22,.02,.36); gg.scale.setScalar(1.45); } else gg.position.set(-.07,.17,.16); spine.add(gg); }
      this.gunG=gg; this.setWeapon(this.weapon); }
    const S=(obj,x,y,z,r)=>({obj,c:new V3(x,y,z),r});
    this.parts={
      head:{name:'head',obj:neck,sph:[S(neck,0,.17,0,.125)]}, torso:{name:'torso',obj:abd,sph:[S(spine,0,.14,0,.18),S(abd,0,.12,0,.16),S(hips,0,0,0,.15)]},
      armL:{name:'armL',obj:aL.sh,sph:[S(aL.sh,0,-.14,0,.065),S(aL.el,0,-.13,0,.055)]}, armR:{name:'armR',obj:aR.sh,sph:[S(aR.sh,0,-.14,0,.065),S(aR.el,0,-.13,0,.055)]},
      legL:{name:'legL',obj:lL.hp,sph:[S(lL.hp,0,-.2,0,.09),S(lL.kn,0,-.2,0,.07)]}, legR:{name:'legR',obj:lR.hp,sph:[S(lR.hp,0,-.2,0,.09),S(lR.kn,0,-.2,0,.07)]}
    };
    for(const k in this.parts){ const p=this.parts[k]; p.max=100; p.hp=100; p.alive=true; }
    mergeJointMeshes(hips);
    g.scale.setScalar(FS);
  }
  setWeapon(w){
    if(!this.gunG) { this.weapon=w; return; }
    while(this.gunG.children.length){ disposeTree(this.gunG.children[0]); this.gunG.remove(this.gunG.children[0]); }
    this.weapon=w; const m=gunModel(w); m.scale.setScalar(1/1); this.gunG.add(m); this.gunMesh=m;
  }
  spawn(x,z,yaw){
    this.build(); this.vt=null; this.psh=0; this.stp=false; this.alive=true; this.spawned=true; this.g.visible=true; this.g.rotation.set(0,yaw,0); this.pos.set(x,mGroundY(x,z,ZY(x)+80),z); this.yaw=yaw; this.pitch=0;
    this.limp=false; this.legsCut=0; this.armsCut=0; this.g.rotation.z=0;
    Object.assign(this,{hp:100,vel:new V3(),vy:0,react:0,reactSide:0,bleed:0,walk:0,lastAtt:null,lastHitT:-9,deathT:0,wounds:0,target:null,stumpsL:[],dead:null,hitDirV:new V3(),crouch:0,defusing:false,recoil:0,kP:0,kY:0,fireT:0,reloadT:0,shots:0,kick:0,trig:false,scoped:false,stam:100});
    this.ammo={}; for(const k in MWEAP){ this.ammo[k]={mag:MWEAP[k].mag,res:MWEAP[k].reserve}; }
    if(R.stage==='live'&&!this.civ){ if(this.guard) this.primary=this.weapon; else { this.primary=this.buyW||(this.weapon==='pistola'?null:this.weapon); if(this.buyW&&this.weapon!==this.buyW) this.setWeapon(this.buyW); } } else this.primary=this.weapon==='pistola'?'fuzil':this.weapon;
    this.ai={t:rand(.3,1),strafe:Math.random()<.5?-1:1,path:null,pi:0,goal:null,repath:0,see:null,seeT:0,react:rand(.4,.7),err:new V3(),think:0,burst:0,hold:null,skill:rand(.55,.8),heard:null,heardT:0};
    this.in={x:0,z:0,sprint:false,walk:false}; this.downT=0; this.nades=1; this.smokes=1; this.stepN=0;
    if(APG.on){ this.ai.skill=Math.min(.95,this.ai.skill+.12); this.ai.react*=.78; } else if(this.team==='D'){ this.ai.skill=Math.min(.95,this.ai.skill+.25); this.ai.react*=.55; }
  }
  center(out){ return this.j.spine.localToWorld(out.set(0,.1,0)); }
  eye(out){ return out.set(this.pos.x,this.pos.y+EYE*(this.sz||1)-this.crouch*1.6,this.pos.z); }
  legsAlive(){ return 2; }
  fwd(out){ return out.set(Math.sin(this.yaw),0,Math.cos(this.yaw)); }
  aimDir(out){ const cp=Math.cos(this.pitch); return out.set(Math.sin(this.yaw)*cp,Math.sin(this.pitch),Math.cos(this.yaw)*cp); }
  grounded(){ return this.pos.y<=mGroundY(this.pos.x,this.pos.z,this.pos.y)+.06; }
  hit(part,dmg,by,pt,dir){
    if(this.jumping&&R.stage==='live'&&!HUNT) dmg*=.4; // descendo de paraquedas é difícil de acertar em cheio
    if(!this.alive) return;
    if(this.civ) civHurt(this,by);
    let mul=PMUL[part.name]||1; if(part.name==='head'&&this.items.helmet) mul*=.55; if(part.name==='torso'&&this.items.armor) mul*=dmg>=100?1:.84;
    let d=dmg*mul; if(this.isPlayer&&by&&!by.isPlayer) d*=.5; this.hp-=d; part.hp=Math.max(0,part.hp-d*1.4);
    this.lastAtt=by; this.lastHitT=time; this.react=.28; this.reactSide=Math.random()<.5?-1:1; this.defusing=false;
    if(dir) this.hitDirV.copy(dir).setY(0).normalize();
    this.bleed+=d*.012; this.vel.addScaledVector(this.hitDirV,Math.min(6,d*.06)*(time-(this.brT||-9)<.3?.1:1));
    // sangue: entrada, saída e respingo atrás
    blood(pt,Math.min(70,14+d*.8),6+d*.08); _v2.copy(this.hitDirV).multiplyScalar(14+d*.2); blood(pt,Math.min(50,10+d*.5),5,_v2);
    if(Math.random()<.8) pool(_v3.copy(pt).addScaledVector(this.hitDirV,rand(3,10)),.4+d/90);
    if(this.wounds<24){ this.wounds++; const G=mgeo(); const lo=part.obj.worldToLocal(pt.clone()).multiplyScalar(.95); const wm=new THREE.Mesh(G.hole,bloodM); wm.position.copy(lo); wm.lookAt(part.obj.worldToLocal(_v3.copy(pt).sub(this.hitDirV))); part.obj.add(wm); const dr=new THREE.Mesh(G.drip,bloodM); dr.position.copy(lo).add(_v3.set(0,-.03,0)); dr.scale.y=.6+Math.random(); part.obj.add(dr); }
    if(this.clothM&&d>5) this.clothM.forEach((cm,i)=>{ const q=Math.min(.1,d/(i===2?900:500)); cm.color.r+=(.1-cm.color.r)*q; cm.color.g+=(.1-cm.color.g)*q; cm.color.b+=(.11-cm.color.b)*q; });
    if(this.isPlayer){ vigT=Math.max(vigT,.6); shake+=.1; if(this.hp<45) bloodScreen(.2+d/200); dmgFrom(by); }
    else if(by&&by.isPlayer){ hitMark(part.name==='head'); this.hitGlow=.12; }
    // membro destruído sai voando: braço, perna ou cabeça
    if(R.stage==='live'&&part.alive&&part.hp<=0&&part.name!=='torso'){ this.sever(part,by);
      if(part.name==='head'){ this.hp=0; } else if(part.name==='legL'||part.name==='legR'){ this.limp=true; this.legsCut=(this.legsCut||0)+1; if(this.isPlayer||this===fighters[0]) alertMsg('PERDEU A PERNA! AGORA VOCÊ MANCA'); } else { this.armsCut=(this.armsCut||0)+1; if(this===fighters[0]&&!LIVE.auto) alertMsg(this.armsCut>1?'SEM OS DOIS BRAÇOS!':'PERDEU UM BRAÇO — A MIRA FICOU RUIM'); } }
    if(this.hp<=0){ if(part.name==='head'&&(dmg>=100||d>=150)) this.sever(part,by); this.die(by,part.name==='head'?'cabeça':'tiro'); }
  }
  sever(part,by){
    if(!part.alive) return; part.alive=false; part.hp=0; if(this.robo) robotSever(this,part);
    const o=part.obj, par=o.parent, wp=o.getWorldPosition(new V3()), rr=.05;
    o.add(meatCap(rr)); const st=meatCap(rr); st.position.copy(o.position); st.quaternion.copy(o.quaternion); st.rotateX(Math.PI); par.add(st); this.stumpsL.push({m:st,t:0});
    scene.attach(o); _v1.copy(this.hitDirV).multiplyScalar(rand(10,16)).add(new V3(rand(-3,3),rand(10,14),rand(-3,3)));
    gore.push({obj:o,vel:_v1.clone(),ang:new V3(rand(-7,7),rand(-7,7),rand(-7,7)),life:40,bleed:3});
    blood(wp,140,24); pool(wp,2.6); slowT=Math.max(slowT,by&&by.isPlayer?.3:0); sfx.crunch(wp); if(by&&by.isPlayer) popup(part.name==='head'?'HEADSHOT!':part.name.indexOf('leg')===0?'PERNA FORA!':'BRAÇO FORA!',wp);
  }
  die(by,why){
    if(!this.alive) return; this.alive=false; this.deathT=0; this.defusing=false;
    if(!by&&this.lastAtt&&time-this.lastHitT<10) by=this.lastAtt;
    if(this.civ){ civDied(this,by); }
    else if(by&&by!==this){ by.kills++; const hs=why==='cabeça'?' '+ICO.target:''; if(by.isPlayer){ feed('Você '+ICO.target+' '+this.name+(why==='cabeça'?' (na cabeça)':''),'p'); popup(why==='cabeça'?'NA CABEÇA!':'ABATIDO!',this.center(new V3())); } else feed(by.name+' '+ICO.target+' '+this.name+(this.isPlayer?' (você)':'')+(hs?' · cabeça':''),by.team===player.team?'p':'e'); giveMoney(by,300); }
    else if(!this.civ&&!this.guard) feed(this.name+' morreu'+(why==='bomba'?' na explosão':''),this.team===player.team?'e':'p');
    if(this.isPlayer){ alertMsg(why==='cabeça'?'TIRO NA CABEÇA':'VOCÊ MORREU'); R.deathT=3; R.spec=null; }
    const fr=this.hitDirV.dot(this.fwd(_v1));
    this.dead={fall:fr>.2?1:-1,side:rand(-.35,.35),r:[rand(-.6,.6),rand(-.6,.6),rand(-.6,.6),rand(-.6,.6)]};
    if(this.gunG&&this.gunMesh){ const gm=this.gunMesh; scene.attach(gm); gore.push({obj:gm,vel:new V3(rand(-3,3),rand(4,8),rand(-3,3)),ang:new V3(rand(-4,4),rand(-4,4),rand(-4,4)),life:30,bleed:0}); this.gunMesh=null; }
    this.neckVis(true); pool(this.pos,3.2);
  }
  neckVis(v){ if(this.j&&this.parts.head.alive) this.j.neck.visible=v; }
  deathAnim(dt){
    const j=this.j, D=this.dead; this.deathT+=dt; const t=this.deathT;
    const kb=ease(Math.min(1,t/.3)), tp=ease(clamp((t-.18)/.6,0,1)), k=Math.min(1,dt*12);
    this.pos.x+=this.vel.x*dt; this.pos.z+=this.vel.z*dt; if(D.bh===undefined){ D.bh=Math.max(0,this.pos.y-mGroundY(this.pos.x,this.pos.z,this.pos.y)); D.bv=this.vy||0; D.sp=0; }
    if(D.bv>0||D.bh>0){ D.bv-=30*dt; D.bh+=D.bv*dt; if(D.bh>.4) D.sp+=dt*(2+Math.abs(D.bv)*.12); if(D.bh<=0){ const v=-D.bv; D.bh=0; D.bv=v>7?v*.28:0; if(v>9&&typeof smokeS!=='undefined') smokeS.add(this.pos.x,this.pos.y+.5,this.pos.z,0,2,0,.8,1.5,5,DUST0,DUST1,.45,-1,.8); } } // corpo cai, quica e rola
    this.vel.multiplyScalar(Math.max(0,1-dt*(D.bh>.1?.5:4)));
    if(COL.length) colPush(this,1);
    this.g.rotation.set(D.fall*1.45*tp,this.yaw,D.side*tp);
    const dgy=mGroundY(this.pos.x,this.pos.z,this.pos.y+2);
    this.pos.y=dgy+D.bh-.3*kb*(1-tp)-.05*tp+Math.sin(clamp((t-.72)/.28,0,1)*Math.PI)*.4; if(D.bh>.05||D.sp){ const full=Math.round(D.sp/6.283)*6.283; if(D.bh<=.05) D.sp+=(full-D.sp)*Math.min(1,dt*9); this.g.rotation.x+=D.sp*D.fall; } this.g.rotation.x+=Math.sin(clamp((t-.72)/.28,0,1)*Math.PI)*-.08*D.fall; const fl=Math.sin(t*15)*(1-tp)*.5;
    j.hips.position.y=.95-.4*kb*(1-tp*.6);
    sm(j.hips,(-.9*kb)*(1-tp),0,0,k); sm(j.abd,.3*kb,0,0,k); sm(j.spine,.35*kb-.2*tp*D.fall,0,0,k); sm(j.neck,-.5*tp*D.fall+.4*kb,D.r[0],0,k);
    [j.lL,j.lR].forEach((l,i)=>{ sm(l.hp,-1.1*kb*(1-tp)+.1,0,(i?-1:1)*.15,k); sm(l.kn,1.6*kb*(1-tp)+.2,0,0,k); });
    [j.aL,j.aR].forEach((a,i)=>{ sm(a.sh,-.4-1.8*tp*(D.fall<0?1:.4)+D.r[i+1]+fl*(i?1:-1),0,(i?-1:1)*(.3+.6*tp+Math.abs(fl)),k); sm(a.el,-.3+D.r[3]*.5-Math.abs(fl),0,0,k); });
    this.tickStumps(dt);
    if(this.bleed>0&&Math.random()<dt*6){ this.center(_cc); blood(_cc,3,3); }
    if(this.cshadow) this.cshadow.visible=this.g.visible;
  }
  tickStumps(dt){
    for(const s of this.stumpsL){ s.t+=dt; if(s.t>9) continue; const beat=Math.max(0,Math.sin(s.t*7.5)); if(Math.random()<dt*40*beat){ s.m.localToWorld(_kc.set(0,0,0)); s.m.localToWorld(_kd.set(0,.1,0)); _kd.sub(_kc).normalize().multiplyScalar(rand(9,16)*(1-s.t/10)); for(let n=0;n<2;n++) smokeS.add(_kc.x,_kc.y,_kc.z,_kd.x*rand(.8,1.1)+rand(-1,1),_kd.y+rand(0,2),_kd.z*rand(.8,1.1)+rand(-1,1),rand(.5,.9),rand(.4,.7),rand(.15,.3),BL0,BL1,.95,-40,.15); } if(Math.random()<dt*1.2){ s.m.localToWorld(_kc.set(0,0,0)); pool(_kc,.7); } }
  }
  update(dt){
    if(!this.alive){ this.deathAnim(dt); return; }
    if(this.pose&&R.phase==='end'){ this.in.x=0; this.in.z=0; this.in.crouch=false; this.trig=false; this.planting=this.defusing=false; }
    if(this.hitGlow>0){ this.hitGlow-=dt; const on=this.hitGlow>0; if(this.clothM) this.clothM.forEach(cm=>{ if(cm.emissive) cm.emissive.setRGB(on?.5:0,on?.08:0,on?.05:0); }); }
    if(this.defusing||this.planting) this.brT=time; // firme no lugar enquanto mexe na bomba
    if(this.react>0) this.react-=dt; if(this.fireT>0) this.fireT-=dt; if(this.kick>0) this.kick=Math.max(0,this.kick-dt*6);
    if(this.recoil>0) this.recoil=Math.max(0,this.recoil-dt*(this.trig?.6:2.2));
    if(Math.abs(time-(this.shotT||-9))>.16){ this.shots=Math.max(0,this.shots-dt*Math.max(10,this.shots*6));
      if(this.kP||this.kY){ const q=1-Math.exp(-9*dt), a=this.kP*q, b=this.kY*q; this.kP-=a; this.kY-=b; if(R.stage==='live'&&!mcam.fp){ TPC.p-=a; TPC.yaw-=b; } else { this.pitch-=a; this.yaw-=b; } } }
    if(this.reloadT>0){ this.reloadT-=dt; if(this.reloadT<=0) this.finishReload(); }
    // sangramento leve
    if(this.bleed>0){ this.hp-=this.bleed*dt*.6; this.bleed=Math.max(0,this.bleed-dt*.3); if(Math.random()<dt*this.bleed*4){ this.center(_cc); blood(_cc,3,3); if(Math.random()<.3) pool(this.pos,.4+Math.random()*.6); } if(this.hp<=0){ this.die(null,'sangue'); return; } }
    this.tickStumps(dt);
    const cr=this.in.crouch?1:0; this.crouch+=(cr-this.crouch)*Math.min(1,dt*10);
    const legF=Math.min(this.parts.legL.hp,this.parts.legR.hp)/100;
    const base=(this.deck?.74:1)*(this.civ?(this.in.sprint?SPRINT_CIV:RUN*.55):this.in.crouch?CROUCH:this.in.walk?WALK:RUN)*(this.legsCut?(this.legsCut>1?.25:.5):1);
    const dirK=this.in.z<-.1?.8:1;
    const sp=base*dirK*(.6+.4*legF)*(this.defusing?0:1)*(this.scoped?.55:1);
    _v1.set(this.in.x,0,this.in.z); if(_v1.lengthSq()>1) _v1.normalize();
    const c=Math.cos(this.yaw), s=Math.sin(this.yaw); const wx=_v1.x*c+_v1.z*s, wz=-_v1.x*s+_v1.z*c;
    const wasAir=!this.grounded2, landV=this.vy||0, dir=this.in.wd; // a direção vem da tecla (mundo), não de para onde o corpo está virado
    if(this.vt){ mvVaultStep(this,dt); this.sprinting=false; this.g.rotation.set(this.vt?.30:0,this.yaw,0); this.animate(dt); return; }
    if(!mvStep(this,dir?dir[0]:wx,dir?dir[1]:wz,sp,dt)) return;
    if(R.stage==='live'&&this.grounded2){ this.lastG=time; if(this.jumpBuf&&time-this.jumpBuf<.16){ this.jumpBuf=0; jJump(this); } else if(wasAir&&landV<-9) liveLandFx(this,landV); }
    if(this.deck) deckClamp(this); else if(!(this.isPlayer&&!this.botCtl)){ const lx=this.pos.x-CITY.x, lz=this.pos.z-CITY.z, dc=Math.hypot(lx,lz); if(dc>326&&!APG.on){ this.pos.x=CITY.x+lx*326/dc; this.pos.z=CITY.z+lz*326/dc; } }
    this.sprinting=!this.in.walk&&!this.in.crouch&&Math.hypot(this.vel.x,this.vel.z)>RUN*.7;
    if(!this.civ&&!(this.isPlayer&&!this.botCtl)&&this.sprinting&&this.grounded()){ const st=Math.floor(this.walk/Math.PI); if(st!==this.stepN){ this.stepN=st; /* passo de bot: bem mais baixo, no máximo um a cada 0,14 s no total (dez correndo juntos no convés viravam uma metralhadora de bipes) e com o som gravado de passo */ if(AC&&!muted){ /* passo do inimigo tem lado, distância e piso; o do aliado é baixo e tem relógio próprio */ const en=this.team!==fighters[0].team, sk=en?'stE':'stF', sr=en?130:70, sd=camera.position.distanceTo(this.pos); if(sd<sr&&Math.abs(time-(Fighter[sk]||-9))>(en?(sd<50?0:.1):.2)){ Fighter[sk]=time; const k=(en?1:.3)*Math.pow(1-sd/sr,1.3); sndAt(this.pos,()=>sndStep(this,k),.5); } } } }
    this.g.rotation.set(0,this.yaw,0);
    // longe da câmera anima menos vezes (economiza CPU sem ninguém perceber)
    const cd2=this.pos.distanceToSquared(camera.position); if(cd2<90000||this===fighters[0]){ this.animT=0; this.animate(dt); } else { this.animT=(this.animT||0)+dt; if(this.animT>=(cd2>640000?.2:.066)){ this.animate(this.animT); this.animT=0; } }
  }
  /* ---------- tiro ---------- */
  spreadNow(){ const W=MWEAP[this.weapon], spd=Math.hypot(this.vel.x,this.vel.z); let s=(this.armsCut?W.spread*2.5+.02:0)+W.spread+W.move*Math.min(1,spd/RUN)+(this.grounded()?0:.12)+Math.min(.012,this.shots*.0012);
    if(this.crouch>.5) s*=.65; if(W.scope&&!this.scoped) s+=.06; if(this.isPlayer) s*=.5; return s; }
  canShoot(){ const a=this.ammo[this.weapon]; return this.alive&&!this.deck&&!this.jumping&&this.fireT<=0&&this.reloadT<=0&&a.mag>0&&!this.defusing&&meleePrep<=0; }
  shoot(){
    const W=MWEAP[this.weapon], a=this.ammo[this.weapon];
    if(this.reloadT>0||this.fireT>0) return false;
    if(a.mag<=0){ this.reload(); if(this.isPlayer&&!smp('uiSel2',.4,1.75)) tone(620,0,.04,'triangle',.03); this.fireT=.2; return false; }
    if(!this.canShoot()) return false;
    a.mag--; this.shotT=time; this.fireT=1/W.rate; this.shots++; this.kick=1;
    this.eye(_ro); this.aimDir(_rd); const tpv=this.isPlayer&&!this.botCtl&&R.stage==='live'&&!mcam.fp, mine=this.isPlayer&&!this.botCtl; if(tpv) camAim(_ro,_rd);
    // recuo: o tiro vai um pouco acima da mira conforme o spray
    const rp=this.recoil, sp=this.spreadNow(); const r1=rand(-1,1)*sp, r2=rand(-1,1)*sp;
    _v4.set(Math.cos(this.yaw),0,-Math.sin(this.yaw)); /* no jogador o recuo move a própria câmera e a bala segue a mira; o bot corrige só parte do mesmo spray */
    const n=Math.max(0,Math.floor(this.shots-1)); let bx=0, by=0; if(!mine){ const k=W.recoil*(1-(this.ai&&this.ai.skill||.6)); for(let i=0;i<n;i++){ bx+=SPR_X(i)*k; by+=SPR_Y(i)*k; } }
    _rd.y+=(mine&&!tpv?rp*.5:0)+by+r2; _rd.addScaledVector(_v4,r1*(mine?1:.7)-bx); _rd.normalize();
    this.recoil=Math.min(.22,this.recoil+W.recoil*(this.isPlayer?.6:1)); if(mine){ const ck=W.recoil*(this.crouch>.5?.75:1), p0=tpv?TPC.p:this.pitch, p1=Math.min(tpv?.75:1.35,p0+SPR_Y(n)*ck), dy=-SPR_X(n)*ck; if(tpv){ TPC.p=p1; TPC.yaw+=dy; } else { this.pitch=p1; this.yaw+=dy; } this.kP+=p1-p0; this.kY+=dy; }
    if(this.isPlayer&&!this.botCtl){ let bt=null,ba=.045; for(const e of fighters){ if(!e.alive||e.team===this.team) continue; e.center(_kc); _kd.subVectors(_kc,_ro); const L=_kd.length(); if(L>W.range) continue; _kd.multiplyScalar(1/L); const an=Math.acos(clamp(_kd.dot(_rd),-1,1)); if(an<ba&&losClear(_ro,_kc)){ ba=an; bt=_v3.copy(_kd); } } if(bt) _rd.lerp(bt,.55).normalize(); }
    fireRay(this,_ro,_rd,W);
    shotSfx(this,W);
    muzzle(this);
    civs.forEach(c=>{ if(c.alive&&c.pos.distanceTo(this.pos)<150){ c.scaredT=8; c.scaredFrom.copy(this.pos); } });
    fighters.forEach(f=>{ if(f.alive&&f.team!==this.team&&f.pos.distanceTo(this.pos)<220){ f.ai.heard=this.pos.clone(); f.ai.heardT=3; } });
    if(a.mag===0) this.reload();
    return true;
  }
  reload(){ const W=MWEAP[this.weapon], a=this.ammo[this.weapon]; if(this.reloadT>0||a.mag>=W.mag||a.res<=0) return; this.reloadT=W.reload; this.scoped=false; this.magEjT=W.reload*.32;  ejectMag(this); }
  finishReload(){ const W=MWEAP[this.weapon], a=this.ammo[this.weapon], n=Math.min(W.mag-a.mag,a.res); a.mag+=n; a.res-=n;  }
  switchTo(w){ if(!w){ if(this.isPlayer) alertMsg('VOCÊ SÓ TEM A PISTOLA — COMPRE UMA ARMA NO AQUECIMENTO'); return; } if(this.weapon===w||!this.alive) return; this.reloadT=0; this.scoped=false; this.setWeapon(w); this.fireT=.45; }
  /* ---------- animação ---------- */
  animate(dt){
    const j=this.j, T=time+this.seed, k=1-Math.exp(-14*dt), kf=1-Math.exp(-22*dt);
    const c=Math.cos(this.yaw), s=Math.sin(this.yaw), spd=Math.hypot(this.vel.x,this.vel.z);
    const fv=(this.vel.x*s+this.vel.z*c)/RUN, sv=(-this.vel.x*c+this.vel.z*s)/RUN, mv=Math.min(1.3,spd/RUN), run=Math.min(1,mv);
    const air=!this.grounded(), civ=!!this.civ;
    // dinâmica do corpo: aceleração, velocidade de giro e impacto do pouso
    if(!this.an) this.an={vx:fv,vz:sv,ax:0,az:0,yaw:this.yaw,yr:0,land:0,wasAir:false};
    const A=this.an, idt=1/Math.max(dt,1e-3), kd=Math.min(1,dt*8);
    A.ax+=(clamp((fv-A.vx)*idt,-6,6)-A.ax)*kd; A.az+=(clamp((sv-A.vz)*idt,-6,6)-A.az)*kd; A.vx=fv; A.vz=sv;
    let dyw=this.yaw-A.yaw; while(dyw>Math.PI) dyw-=Math.PI*2; while(dyw<-Math.PI) dyw+=Math.PI*2; A.yaw=this.yaw; A.yr+=(clamp(dyw*idt,-8,8)-A.yr)*Math.min(1,dt*10);
    if(A.wasAir&&!air) A.land=1; A.wasAir=air; A.land=Math.max(0,A.land-dt*4.5);
    const still=mv<.12, turnStep=still?Math.min(1,Math.abs(A.yr)*.3):0;
    this.walk+=spd*dt*(1.05-.35*run)+(still?Math.abs(A.yr)*dt*1.1:0);
    const ph=this.walk, amp=Math.max(run,turnStep*.45);
    const fN=mv>.05?fv/Math.max(.2,mv):0, sN=mv>.05?sv/Math.max(.2,mv):0;
    const cr=this.crouch, aimP=civ?0:this.pitch;
    const idleK=still?1:0, sway=Math.sin(T*.7)*.035*idleK;
    let crouch=cr*.32+A.land*.1, bend=run*.27*fN+clamp(A.ax*.04,-.14,.18)+cr*.2+A.land*.12, side=-sv*.1+clamp(-A.az*.035,-.12,.12)+clamp(-A.yr*.025*run,-.14,.14)+sway;
    const rk=this.react>0?Math.min(1,this.react/.28):0; bend-=.3*rk; side+=this.reactSide*.25*rk;
    const br=Math.sin(T*2.1)*.022, tw=Math.sin(ph)*.24*run*fN, bob=(Math.cos(ph*2)*.5+.5)*.085*amp;
    // pernas: passada com joelho alto na ida, perna esticando atrás e pé rolando
    const swing=(.58+.46*run)*Math.min(1,mv*1.5);
    const legSet=(l,phase,base,baseZ)=>{ const sp=Math.sin(phase), lift=Math.max(0,Math.cos(phase));
      const hx=base-sp*swing*fN-lift*.28*run*Math.max(0,fN)-(air?.55:0)-cr*.9-A.land*.3, hz=baseZ+sp*swing*sN*.6-lift*.1*amp*Math.abs(sN)*Math.sign(baseZ);
      const kn=.1+crouch*3.2+lift*(.62+1.05*run)*amp+Math.max(0,-sp)*.34*run+(air?1:0)+A.land*.7;
      sm(l.hp,hx,0,hz,kf); sm(l.kn,kn,0,0,kf); sm(l.an,-.08-lift*.4*amp+Math.max(0,sp)*.25*run+cr*.4,0,0,kf); };
    legSet(j.lL,ph,civ?0:-.12,.06); legSet(j.lR,ph+Math.PI,civ?0:.12,-.06);
    j.hips.position.set(Math.sin(ph)*.035*run+sway*.5,.95-crouch*.85-bob+br*.25,-.02);
    if(!this.fly) this.g.rotation.z=clamp(-A.yr*.018*run,-.12,.12);
    if(civ){
      sm(j.hips,0,tw,side*.5+Math.sin(ph)*.07*run,kf); sm(j.abd,bend*.45+br,-tw*.8,side*.5,kf); sm(j.spine,bend*.45,-tw*.9,side*.4-Math.sin(ph)*.05*run,kf); sm(j.neck,-bend*.6,tw*.7+Math.sin(T*.4)*.25*idleK,-side*.5,kf);
      const pan=this.panic; [j.aL,j.aR].forEach((ar,i)=>{ const sgn=i?-1:1, sw=Math.sin(ph+(i?0:Math.PI));
        if(pan) sm(ar.sh,-2.7+Math.sin(T*17+i*2)*.5,0,sgn*(.35+Math.sin(T*13+i)*.25),kf); else sm(ar.sh,sw*(.25+.65*run),0,sgn*.12,k); sm(ar.el,pan?-.4:-.25-1.1*run,0,0,k); });
    } else {
      // soldado: tronco segue a mira, braços seguram a arma
      const hipYaw=-.25;
      const look=(!this.isPlayer&&idleK&&!(this.ai&&this.ai.see))?Math.sin(T*.45)*.3+Math.sin(T*1.1)*.08:0;
      sm(j.hips,0,hipYaw+tw,side*.4+Math.sin(ph)*.1*run,kf); sm(j.abd,bend*.42-aimP*.25+br,.1-tw*.65,side*.4-Math.sin(ph)*.04*run,kf); sm(j.spine,bend*.36-aimP*.35-this.kick*.05+Math.abs(Math.sin(ph))*.04*run,.15-tw*.6,side*.3-Math.sin(ph)*.08*run,kf);
      sm(j.neck,-bend*.75-aimP*.35+this.kick*.03,look,-side*.5,kf);
      const rl=this.reloadT>0?Math.sin(Math.min(1,(MWEAP[this.weapon].reload-this.reloadT)/MWEAP[this.weapon].reload)*Math.PI):0, low=this.sprinting?1:0, kk=this.kick;
      const pist=this.weapon==='pistola';
      // arma no ombro; as mãos agarram o punho e o guarda-mão por cinemática inversa
      if(this.gunG&&!this.robo){ const G=this.gunG; G.scale.setScalar(.85);
        const gb=Math.cos(ph*2)*.022*run, gs=Math.sin(ph)*.022*run+clamp(A.yr*.006,-.03,.03);
        if(pist) G.position.set(-.03+gs,.2-low*.1-rl*.05+gb,.44-low*.12-kk*.03); else G.position.set(-.065+gs,.2-low*.07-rl*.05+gb,.3-kk*.03);
        G.rotation.set(-aimP*.4+low*.55+rl*.45-kk*.06,low*.25,rl*.5);
        const gr=pist?_kc.set(0,-.05,0):this.weapon==='smg'?_kc.set(0,-.07,-.02):_kc.set(0,-.075,-.04);
        const gl=pist?_kd.set(.03,-.06,.01):this.weapon==='smg'?_kd.set(0,-.07,.13):this.weapon==='sniper'?_kd.set(0,-.05,.2):_kd.set(0,-.03,.24);
        if(rl>0&&!pist) gl.set(0,-.1-rl*.12,.15-rl*.08);
        gr.multiplyScalar(.85).applyQuaternion(G.quaternion).add(G.position); gl.multiplyScalar(.85).applyQuaternion(G.quaternion).add(G.position);
        armIK(j.aR,gr,-1,kf); armIK(j.aL,gl,1,kf); }
    }
    if(false&&!air&&mv>.6&&Math.random()<dt*mv*5&&camera.position.distanceTo(this.pos)<140) smokeS.add(this.pos.x+rand(-1,1),this.pos.y+.4,this.pos.z+rand(-1,1),rand(-1.5,1.5),rand(.5,2),rand(-1.5,1.5),rand(.6,1.1),rand(.8,1.4),rand(2.2,3.6),DUST0,DUST1,.25,-1,.8);
    if(!this.cshadow){ this.cshadow=new THREE.Mesh(mgeo().pool,cshadowM()); this.cshadow.renderOrder=1; scene.add(this.cshadow); }
    this.cshadow.visible=this.g.visible; this.cshadow.position.set(this.pos.x,Math.max(this.deck?-99:-1,mGroundY(this.pos.x,this.pos.z,this.pos.y)+.35),this.pos.z); this.cshadow.scale.setScalar(FS*(this.sz||1)*.42);
  }
}
const SPRINT_CIV=13;
const _iq=new THREE.Quaternion(), _iq2=new THREE.Quaternion(), _iD=new V3(), _iP=new V3(), _iU=new V3(), _iE=new V3(), _iT=new V3(), I_DOWN=new V3(0,-1,0);
function armIK(arm,T,side,k){ // T no espaço do tronco
  const S=arm.sh.position, L1=.29, L2=.33; _iD.subVectors(T,S); let d=_iD.length(); if(d<1e-4) return; _iD.multiplyScalar(1/d); d=Math.min(d,(L1+L2)*.995);
  const a=Math.acos(clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1));
  _iP.set(side*.7,-1,-.3); _iP.addScaledVector(_iD,-_iP.dot(_iD)); if(_iP.lengthSq()<1e-6) _iP.set(side,0,0); _iP.normalize();
  _iU.copy(_iD).multiplyScalar(Math.cos(a)).addScaledVector(_iP,Math.sin(a)).normalize();
  _iq.setFromUnitVectors(I_DOWN,_iU); arm.sh.quaternion.slerp(_iq,k);
  _iE.copy(S).addScaledVector(_iU,L1); _iT.subVectors(T,_iE).normalize();
  _iq2.copy(arm.sh.quaternion).invert(); _iT.applyQuaternion(_iq2); _iq.setFromUnitVectors(I_DOWN,_iT); arm.el.quaternion.slerp(_iq,k); arm.wr.rotation.set(0,0,0);
}
let CSM=null; function cshadowM(){ if(!CSM){ const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'); const gr=g.createRadialGradient(32,32,2,32,32,31); gr.addColorStop(0,'rgba(0,0,0,.55)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); CSM=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}); } return CSM; }
function shotSfx(f,W){ if(!AC||muted) return; const a=f.isPlayer?1:Math.min(1,att(f.pos)*2.2); if(a<.03) return; const sn=W===MWEAP.sniper, pi=W===MWEAP.pistola, sm2=W===MWEAP.smg, pk=f.isPlayer?1.15:1;
  // tiro automático dispara 10-13x por segundo: baixei um pouco o volume geral e troquei as duas camadas
  // extras do próprio jogador de onda quadrada ('square', mais estridente/digital) por triangular (mais macia),
  // porque empilhadas rapidinho elas somavam um chiado agudo e cansativo no ouvido
  noise((sn?.9:pi?.48:.54)*a*pk,sn?.08:.045,sn?2200:pi?2800:2500,.7,'highpass');                 // estalo
  noise((sn?1:.7)*a*pk,sn?.3:sm2?.1:.15,sn?650:sm2?1300:950,.8,'bandpass',sn?130:240);     // corpo do tiro
  tone(sn?112:pi?180:140,sn?36:50,sn?.3:.14,'triangle',(sn?.5:.32)*a*pk);                        // soco grave
  noise((sn?.4:.16)*a,sn?1:.42,850,.5,'lowpass',170);                                           // eco na rua
  if(f.isPlayer){ tone(1400,800,.035,'triangle',.013,.05); if(!sn) tone(520,320,.05,'triangle',.014,.04); } }
/* ---------- raio do tiro, rastro, impacto ---------- */
const TRC=[]; let trcI=0; const trcM=new THREE.MeshBasicMaterial({color:new THREE.Color(3,1.9,.8),transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false});
const DEC=[]; let decI=0; let decM=null;
function tracer(a,b){ let m=TRC[trcI]; if(!m){ m=new THREE.Mesh(new THREE.BoxGeometry(.13,.13,1),trcM); m.frustumCulled=false; scene.add(m); TRC[trcI]=m; } trcI=(trcI+1)%24; const q=m.userData, L=Math.max(.1,a.distanceTo(b)); m.visible=true; q.a=(q.a||new V3()).copy(a); q.d=(q.d||new V3()).subVectors(b,a).multiplyScalar(1/L); q.L=L; q.s=0; q.nw=true; m.position.copy(a); m.lookAt(b); tracerPut(m); }
function tracerPut(m){ const q=m.userData, h=Math.min(q.L,q.s+26); m.position.copy(q.a).addScaledVector(q.d,(q.s+h)/2); m.scale.set(1,1,Math.max(.1,h-q.s)); }
function bulletHole(p,n){ if(!decM){ const c=document.createElement('canvas'); c.width=c.height=32; const g=c.getContext('2d'); const gr=g.createRadialGradient(16,16,1,16,16,15); gr.addColorStop(0,'rgba(0,0,0,.95)'); gr.addColorStop(.35,'rgba(30,25,20,.8)'); gr.addColorStop(1,'rgba(60,50,40,0)'); g.fillStyle=gr; g.fillRect(0,0,32,32); decM=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}); }
  let m=DEC[decI]; if(!m){ m=new THREE.Mesh(new THREE.PlaneGeometry(.55,.55),decM); scene.add(m); DEC[decI]=m; } decI=(decI+1)%90; m.visible=true; m.position.copy(p).addScaledVector(n,.05); m.lookAt(_kd.copy(p).add(n)); }
function fireRay(sh,o,d,W){
  let best=W.range, hitF=null, hitP=null;
  const w=rayWorld(o,d,best); best=w.t;
  const NF=fighters.length, NC=NF+civs.length, NT=NC+(R.stage==='live'?GUARDS.length:0);
  for(let i=0;i<NT;i++){ const f=i<NF?fighters[i]:i<NC?civs[i-NF]:GUARDS[i-NC]; if(f===sh||!f.alive) continue; if(f.team===sh.team&&!f.civ) continue;
    _kc.subVectors(f.pos,o); const along=_kc.dot(d); if(along<0||along>best+10) continue;
    for(const k in f.parts){ const p=f.parts[k]; if(!p.alive) continue; for(const s of p.sph){ s.obj.localToWorld(_kc.copy(s.c)); const rr=s.r*FS*(f.sz||1)*(sh.isPlayer?1.4:1); _kd.subVectors(_kc,o); const tc=_kd.dot(d); if(tc<0) continue; const d2=_kd.lengthSq()-tc*tc; if(d2>rr*rr) continue; const th=tc-Math.sqrt(rr*rr-d2); if(th<best){ best=th; hitF=f; hitP=p; } } } }
  let end=o.clone().addScaledVector(d,best);
  let hitH=null, hitHP=null; if(R.stage==='live'){ for(const h of ALLU){ if(!h.alive||h.team===sh.team||h===sh||!h.parts||_kc.subVectors(h.pos,o).cross(d).lengthSq()>900) continue; const sc=h.root.scale.x; for(const k in h.parts){ const pp=h.parts[k]; if(!pp.alive) continue; for(const sp of pp.spheres){ h.root.localToWorld(_kc.copy(sp.c)); const rr=sp.r*sc; _kd.subVectors(_kc,o); const tc=_kd.dot(d); if(tc<0) continue; const d2=_kd.lengthSq()-tc*tc; if(d2>rr*rr) continue; const th=tc-Math.sqrt(rr*rr-d2); if(th<best){ best=th; hitH=h; hitHP=pp; hitF=null; } } } } }
  if(hitH){ end=o.clone().addScaledVector(d,best); hitH.hit(hitHP,W.dmg*(hitH instanceof Heli?.35:.2),sh,end); for(let i=0;i<8;i++) pSpark(end.x,end.y,end.z,30); if(sh.isPlayer){ hitMark(false); } }
  _ka.copy(o).addScaledVector(d,2.5); if(sh.isPlayer&&mcam.fp&&VM.g&&sh instanceof Fighter){ VM.tip(_ka); } else if(sh.gunMesh){ sh.gunMesh.localToWorld(_ka.set(0,.01,sh.gunMesh.userData.tip||.6)); }
  if(sh.isPlayer||Math.random()<.3||W===MWEAP.sniper) tracer(_ka,end);
  if(hitF){ const dm=R.stage==='live'?(sh.mor?.14:sh.guard?.12:sh.isPlayer&&!sh.botCtl?1:.8):1; const fl=W.fall, fk=fl?1-(1-fl[2])*clamp((best-fl[0])/(fl[1]-fl[0]),0,1):1-Math.min(.35,best/W.range*.35), pk=W.pen&&hitP.name==='torso'&&hitF.items&&hitF.items.armor?W.pen/.6:1; hitF.hit(hitP,W.dmg*dm*fk*pk,sh,end,d); sfx.hit(end); }
  else if(w.hit&&!hitH){ const n=w.hit==='ground'?_kb.set(0,1,0):boxNormal(w.hit,end); bulletHole(end,n.clone()); if(camera.position.distanceToSquared(end)<62500){ const gd=w.hit==='ground', mt=!gd&&METAL(w.hit), wd=!gd&&!mt&&w.hit.dyn, D0=gd||wd?DUST0:[.6,.57,.52], D1=gd||wd?DUST1:[.68,.66,.62]; for(let i=0,k=mt?9:gd||wd?0:3;i<k;i++) starFx(end.x,end.y,end.z,n.x*rand(4,16)+rand(-9,9),n.y*rand(4,16)+rand(-3,8),n.z*rand(4,16)+rand(-9,9),rand(.12,.35),rand(.2,.5)); for(let i=0,k=mt?1:3;i<k;i++) smokeS.add(end.x,end.y,end.z,n.x*rand(2,9)+rand(-1.5,1.5),n.y*rand(2,9)+rand(0,2),n.z*rand(2,9)+rand(-1.5,1.5),rand(.35,.8),.35,rand(1.4,2.6),D0,D1,.42,-3,2.2); if(!mt&&camera.position.distanceToSquared(end)<8100) flake(end.x+n.x*.2,end.y+n.y*.2,end.z+n.z*.2,n.x*rand(4,9)+rand(-3,3),n.y*rand(4,9)+rand(1,5),n.z*rand(4,9)+rand(-3,3),rand(.08,.2),rand(.05,.1),rand(.08,.2),gd?0x5a5045:wd?0xa87a48:0xb9b0a0,1,0,false,.25); } if(camera.position.distanceTo(end)<120) sfx.hit(end);
    if(w.hit!=='ground'&&w.hit.house) hitHouseWall(w.hit.house,end); if(w.hit.dyn) dynShot(w.hit.dyn,end,d); if(w.hit.wl) wallShot(w.hit.wl,end,W.dmg,d);
    if(typeof shotHit==='function') shotHit(w.hit,end,W,sh,d); }
}
/* ---------- parede da casa racha e desmorona em pedaços conforme leva tiro ---------- */
function hitHouseWall(house,end,k){
  if(!house.alive||house.hp==null) return;
  chunks(end,new THREE.Color(house.col),2,9,false,null); if(Math.random()<.3) wGlass(end,2);
  house.wp=end.clone(); wreckHit(house,end,1.1,.42*(k||1),4);
}
function boxNormal(b,p){ if(b.ob){ const o=b.ob, x=p.x-b.x, z=p.z-b.z, lx=x*o.c-z*o.s, lz=x*o.s+z*o.c, ax=Math.abs(lx)/o.hx, az=Math.abs(lz)/o.hz, dy=(p.y-(b.y0+b.y1)/2)/((b.y1-b.y0)/2); if(Math.abs(dy)>ax&&Math.abs(dy)>az) return _kb.set(0,Math.sign(dy),0); const nx=ax>az?Math.sign(lx):0, nz=ax>az?0:Math.sign(lz); return _kb.set(nx*o.c+nz*o.s,0,-nx*o.s+nz*o.c); } const dx=(p.x-b.x)/b.hx, dz=(p.z-b.z)/b.hz, dy=(p.y-(b.y0+b.y1)/2)/((b.y1-b.y0)/2); const ax=Math.abs(dx), az=Math.abs(dz), ay=Math.abs(dy); return ay>ax&&ay>az?_kb.set(0,Math.sign(dy),0):ax>az?_kb.set(Math.sign(dx),0,0):_kb.set(0,0,Math.sign(dz)); }
/* em 3ª pessoa a câmera fica de lado: o tiro sai do cano e vai exatamente para o que está no centro da tela */
const _qa=new V3(), _qb=new V3(), _qc=new V3();
function camAim(o,d){ camera.getWorldDirection(_qa); const c=camera.position, s0=Math.max(0,_qb.subVectors(o,c).dot(_qa)); _qc.copy(c).addScaledVector(_qa,s0); let t=s0+rayWorld(_qc,_qa,MWEAP.sniper.range).t; const chk=(p,r)=>{ _qb.subVectors(p,c); const al=_qb.dot(_qa); if(al<8||al>t) return; if(_qb.lengthSq()-al*al<r*r) t=al; };
  for(const L of [fighters,GUARDS]) for(const f of L){ if(!f.alive||f.isPlayer||f.team===player.team) continue; f.center(_kc); chk(_kc,3); } for(const h of ALLU) if(h.alive&&h.team!==player.team) chk(h.pos,6); t=Math.max(t,s0+3); _qb.copy(c).addScaledVector(_qa,t).sub(o); if(_qb.dot(_qa)>1) d.copy(_qb).normalize(); }
let mspI=0; const MSP=[];
function muzzleSpark(p,W){ // faísca bem visível na ponta do cano, sempre, não importa o ângulo da câmera
  let m=MSP[mspI]; if(!m){ m=new THREE.Sprite(new THREE.SpriteMaterial({map:blobSpriteTex(),color:0xffcf7a,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})); m.frustumCulled=false; scene.add(m); MSP[mspI]=m; }
  mspI=(mspI+1)%10; const big=W&&W.big?1.35:1; m.visible=true; m.position.copy(p); m.scale.setScalar(.5*big); m.material.rotation=Math.random()*6; m.userData.t=.045; }
let blobSprT=null; function blobSpriteTex(){ if(blobSprT) return blobSprT; const c=document.createElement('canvas'); c.width=c.height=32; const g=c.getContext('2d'); const gr=g.createRadialGradient(16,16,0,16,16,16); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.35,'rgba(255,210,140,.9)'); gr.addColorStop(1,'rgba(255,180,80,0)'); g.fillStyle=gr; g.fillRect(0,0,32,32); blobSprT=new THREE.CanvasTexture(c); return blobSprT; }
function updateMuzzleSparks(dt){ for(const m of MSP){ if(m&&m.visible){ m.userData.t-=dt; if(m.userData.t<=0) m.visible=false; else m.scale.setScalar(m.scale.x+dt*2.2); } } }
function muzzle(f){ if(f.isPlayer&&mcam.fp&&VM.g){ VM.flashT=.07; VM.tip(_kc); } else if(f.gunMesh) f.gunMesh.localToWorld(_kc.set(0,.01,(f.gunMesh.userData.tip||.6)+.05)); else f.eye(_kc);
  muzzleSpark(_kc,MWEAP[f.weapon]);
  flash.position.copy(_kc); flash.intensity=Math.max(flash.intensity,f.isPlayer?2.4:1.6); flash.distance=46; flashT=.08;
  if(f.isPlayer&&mcam.fp){ camera.fov+=f.weapon==='sniper'?4:1.1; shake+=f.weapon==='sniper'?.12:.025; }
  { const c=Math.cos(f.yaw), s=Math.sin(f.yaw), ex=_kc.x-s*1.2, ez=_kc.z-c*1.2; fireS.add(ex,_kc.y,ez,-c*rand(5,9)+rand(-1,1),rand(4,8),s*rand(5,9)+rand(-1,1),.7,.22,.18,[1,.8,.35],[.7,.5,.2],1,-38,.1); }
  for(let i=0;i<2;i++) smokeS.add(_kc.x,_kc.y,_kc.z,rand(-1,1),rand(.5,2),rand(-1,1),rand(.3,.6),.3,1.4,[.75,.75,.75],[.6,.6,.6],.22,1,1.5); for(let i=0;i<3;i++) fireS.add(_kc.x,_kc.y,_kc.z,rand(-2,2),rand(-2,2),rand(-2,2),.05,.9,.3,[1,.85,.5],[1,.5,.2],1,0,0); }
/* ---------- arma em primeira pessoa (com braços) ---------- */
const VM={g:null,gun:null,w:'',bob:0,flashT:0,fl:null,
  tip(out){ return this.gun.localToWorld(out.set(0,.012,this.gun.userData.tip+.02)); }};
function buildVM(w){
  if(!VM.g){ VM.g=new THREE.Group(); scene.add(VM.g); VM.g.renderOrder=10; }
  while(VM.g.children.length){ disposeTree(VM.g.children[0]); VM.g.remove(VM.g.children[0]); }
  const gun=gunModel(w); gun.traverse(o=>{ if(o.isMesh){ o.castShadow=false; } }); VM.g.add(gun); VM.gun=gun; VM.w=w;
  const U=UNIF[fighters[0].team], sl=new THREE.MeshStandardMaterial({color:U.shirt,roughness:.9,map:mtex().camo}), gl=new THREE.MeshStandardMaterial({color:0x1c1c1c,roughness:.7});
  const pist=w==='pistola';
  const arm=(x,y,z,rx,rz,len)=>{ const a=new THREE.Group(); a.position.set(x,y,z); a.rotation.set(rx,0,rz); const sl2=new THREE.Mesh(new THREE.CylinderGeometry(.036,.045,len,12).translate(0,-len/2-.03,0),sl); a.add(sl2); const h=new THREE.Mesh(new THREE.SphereGeometry(.04,12,8),gl); h.scale.set(1,1.25,.85); a.add(h); gun.add(a); return a; };
  arm(.005,-.07,-.03,1.12,-.08,.55);
  arm(pist?.02:.01,pist?-.08:-.035,pist?-.01:.3,pist?1.15:1.0,pist?.25:.5,.6);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(.22,.22),new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
  fl.position.set(0,.012,gun.userData.tip+.07); fl.visible=false; gun.add(fl); VM.fl=fl;
  VM.g.traverse(o=>{ if(o.isMesh){ o.frustumCulled=false; o.renderOrder=10; } });
}
function updateVM(f,dt){
  const show=f&&f.alive&&mcam.fp&&f===fighters[0]&&(R.phase==='play'||R.phase==='end'); if(!VM.g){ if(!show) return; buildVM(f.weapon); } VM.g.visible=!!show; if(!show) return;
  if(VM.w!==f.weapon) buildVM(f.weapon);
  const spd=Math.hypot(f.vel.x,f.vel.z)/RUN; VM.bob+=dt*spd*9;
  const W=MWEAP[f.weapon], rl=f.reloadT>0?Math.sin(Math.min(1,(W.reload-f.reloadT)/W.reload)*Math.PI):0, low=f.sprinting?1:0;
  VM.g.position.copy(camera.position); VM.g.quaternion.copy(camera.quaternion); VM.g.scale.setScalar(FS);
  const pist=f.weapon==='pistola';
  VM.gun.position.set((pist?.14:.165)+Math.sin(VM.bob)*.012*spd+low*.05+Math.sin(Math.min(1,rl)*6.283)*.03,-.165-Math.abs(Math.cos(VM.bob))*.012*spd-rl*.24-low*.05,-(pist?.24:.31)+f.kick*.05-rl*.08);
  VM.gun.rotation.set(f.kick*.07+rl*1.05+low*.35,Math.PI+low*.5+rl*.22,rl*.8);
  VM.gun.scale.setScalar(pist?1.2:1.32);
  VM.g.children.forEach((o,i)=>{ if(o!==VM.gun){ o.position.x+=0; } });
  if(VM.flashT>0){ VM.flashT-=dt; VM.fl.visible=true; VM.fl.rotation.z=Math.random()*6; } else VM.fl.visible=false;
}
/* ---------- gore e poças ---------- */
function meatCap(r){ const G=mgeo(), g=new THREE.Group(); const f=new THREE.Mesh(G.flesh,fleshM); f.scale.set(r,1,r); g.add(f); const b=new THREE.Mesh(G.bone,boneM); b.scale.set(r*.9,r*.6,r*.9); g.add(b); const ring=new THREE.Mesh(G.flesh,bloodM); ring.scale.set(r*1.08,.6,r*1.08); ring.position.y=-.004; g.add(ring); return g; }
function blood(p,n,spd,dir){ n=Math.round(n*1.3); for(let i=0;i<n;i++) smokeS.add(p.x,p.y,p.z,rand(-1,1)*spd+(dir?dir.x*rand(.3,1.2):0),rand(0,1.2)*spd+(dir?Math.abs(dir.y):0),rand(-1,1)*spd+(dir?dir.z*rand(.3,1.2):0),rand(.5,1.1),rand(.35,.9),rand(.15,.35),BL0,BL1,.95,-45,.2); }
function pool(p,r){
  if(!poolM) poolM=new THREE.MeshStandardMaterial({color:0x3e0000,roughness:.12,metalness:.15,transparent:true,opacity:.92,alphaMap:mtex().blob,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  let m; if(pools.length<100){ m=new THREE.Mesh(mgeo().pool,poolM); m.receiveShadow=true; scene.add(m); pools.push(m); } else { m=pools.shift(); pools.push(m); }
  m.visible=true; const px=p.x+rand(-1,1), pz=p.z+rand(-1,1); m.position.set(px,Math.max(ZY(px)+.62,mGroundY(px,pz,p.y+1)+.3)+Math.random()*.02,pz); m.userData.tg=r*rand(.7,1.3)*1.6; m.scale.setScalar(m.userData.tg*.25); m.rotation.y=rand(0,6);
}
/* ---------- pente ejetado ao recarregar (efeito rápido, sem fogo/fumaça pesada) ---------- */
const MAGS=[]; let magGeo=null, magM=null;
function ejectMag(f){
  if(!magGeo){ magGeo=new THREE.BoxGeometry(.09,.26,.055); magM=new THREE.MeshStandardMaterial({color:0x2a2a28,roughness:.55,metalness:.4}); }
  if(MAGS.length>18){ const old2=MAGS.shift(); scene.remove(old2.obj); }
  const o=new THREE.Mesh(magGeo,magM); o.castShadow=true;
  const tipPos=_kc; if(f.isPlayer&&mcam.fp&&VM.g&&VM.gun) VM.gun.localToWorld(tipPos.set(0,-.14,.12)); else if(f.gunMesh) f.gunMesh.localToWorld(tipPos.set(0,-.1,.1)); else f.eye(tipPos);
  o.position.copy(tipPos); o.quaternion.copy(f.g?f.g.quaternion:camera.quaternion); scene.add(o);
  const side=f.g?new V3(1,0,0).applyQuaternion(f.g.quaternion):new V3(1,0,0).applyQuaternion(camera.quaternion);
  MAGS.push({obj:o,vel:new V3(side.x*rand(.6,1.3)+rand(-.3,.3),rand(.3,1),side.z*rand(.6,1.3)+rand(-.3,.3)),ang:new V3(rand(-9,9),rand(-9,9),rand(-9,9)),rest:false,life:4.5});
}
function updateMags(dt){
  for(let i=MAGS.length-1;i>=0;i--){ const d=MAGS[i], o=d.obj; d.life-=dt; if(d.life<=0){ scene.remove(o); MAGS.splice(i,1); continue; }
    if(!d.rest){ d.vel.y-=28*dt; o.position.addScaledVector(d.vel,dt); o.rotation.x+=d.ang.x*dt; o.rotation.y+=d.ang.y*dt; o.rotation.z+=d.ang.z*dt;
      const gy=mGroundY(o.position.x,o.position.z,o.position.y)+.04; if(o.position.y<gy){ o.position.y=gy; d.vel.set(0,0,0); d.ang.set(0,0,0); d.rest=true; d.life=Math.min(d.life,2.2); } }
  }
}
let hitMarkT=0, hitHead=false, splat=0, dmgDirT=0, dmgDirA=0;
function hitMark(head){ hitMarkT=.16; hitHead=!!head; tone(head?1800:1200,0,.035,'square',.025); }
function dmgFrom(by){ if(!by) return; const me=fighters[0]; const a=Math.atan2(by.pos.x-me.pos.x,by.pos.z-me.pos.z)-(R.stage==='live'&&!mcam.fp?TPC.yaw:me.yaw); dmgDirA=a; dmgDirT=1.2; }
function bloodScreen(k){ splat=Math.min(1,Math.max(splat,k)); const el=$('bsplat'); if(el&&!el.dataset.ok){ el.dataset.ok=1; try{ const c=document.createElement('canvas'); c.width=512; c.height=320; const g=c.getContext('2d'); const r=mulberry(5);
  for(let i=0;i<46;i++){ const edge=r()<.75; const x=edge?(r()<.5?r()*120:392+r()*120):r()*512, y=edge?r()*320:(r()<.5?r()*70:250+r()*70), rad=6+r()*34; const gr=g.createRadialGradient(x,y,1,x,y,rad); gr.addColorStop(0,'rgba(120,0,0,.95)'); gr.addColorStop(.6,'rgba(90,0,0,.8)'); gr.addColorStop(1,'rgba(60,0,0,0)'); g.fillStyle=gr; g.beginPath(); g.arc(x,y,rad,0,7); g.fill();
    for(let k=0;k<5;k++){ g.fillStyle='rgba(110,0,0,.85)'; g.beginPath(); g.arc(x+(r()-.5)*rad*3,y+(r()-.5)*rad*3,1+r()*4,0,7); g.fill(); } if(r()<.4){ g.fillStyle='rgba(100,0,0,.7)'; g.fillRect(x-1.5,y,3,20+r()*60); } }
  el.style.backgroundImage='url('+c.toDataURL()+')'; }catch(e){} } }
function clearMelee(){ fighters.forEach(f=>{ if(f.cshadow) f.cshadow.visible=false; if(f.jumping) endJumpFx(f); f.alive=false; f.spawned=false; f.jumping=null; f.deck=null; f.g.visible=false; }); splat=0; gore.forEach(g=>{ disposeTree(g.obj); scene.remove(g.obj); }); gore.length=0; pools.forEach(m=>m.visible=false); if(C4.mesh) C4.mesh.visible=false; C4.on=false; C4.keep=false; NADES.forEach(n=>scene.remove(n.o)); NADES.length=0; SMOKES.length=0; if(VM.g) VM.g.visible=false; TRC.forEach(m=>m.visible=false); DEC.forEach(m=>m.visible=false); MAGS.forEach(m=>scene.remove(m.obj)); MAGS.length=0; }
function updateGore(dt){
  for(let i=gore.length-1;i>=0;i--){ const d=gore[i], o=d.obj; d.life-=dt;
    if(!d.rest){ d.vel.y-=35*dt; o.position.addScaledVector(d.vel,dt); o.rotation.x+=d.ang.x*dt; o.rotation.y+=d.ang.y*dt; o.rotation.z+=d.ang.z*dt;
      const ggy=mGroundY(o.position.x,o.position.z,o.position.y)+.5; if(o.position.y<ggy){ o.position.y=ggy; if(Math.abs(d.vel.y)>6){ d.vel.y*=-.3; d.vel.x*=.5; d.vel.z*=.5; d.ang.multiplyScalar(.5); } else { d.rest=true; if(d.bleed) pool(o.position,1.4); } } }
    if(d.bleed>0){ d.bleed-=dt; if(Math.random()<dt*20) blood(o.position,1,4); }
  }
  for(const m of pools){ if(!m.visible) continue; const tg=m.userData.tg||1; if(m.scale.x<tg) m.scale.setScalar(Math.min(tg,m.scale.x+dt*tg*.35)); }
  for(const m of TRC){ if(m.visible){ const q=m.userData; if(q.nw){ q.nw=false; continue; } q.s+=1800*dt; if(q.s>=q.L) m.visible=false; else tracerPut(m); } }
}
/* ---------- IA tática ---------- */
function nearestFoe(f){ let t=null,bd=1e9; for(const e of fighters){ if(!e.alive||e.team===f.team) continue; const d=e.pos.distanceTo(f.pos); if(d<bd){ bd=d; t=e; } } return t; }
function canSee(f,e){ const d=f.pos.distanceTo(e.pos); if(d>(MWEAP[f.weapon].see||120)) return false; _v1.subVectors(e.pos,f.pos); const ang=Math.atan2(_v1.x,_v1.z)-f.yaw; const a=Math.atan2(Math.sin(ang),Math.cos(ang)); if(Math.abs(a)>1.15&&d>25&&!(f.lastAtt===e&&time-f.lastHitT<3)) return false; return losClear(f.eye(_v2),e.eye(_v3).setY(e.pos.y+EYE*.7)); }
function pathWP(f,goal,dt){
  const A=f.ai; A.repath-=dt;
  if(!A.goal||A.goal.distanceTo(goal)>6){ A.bestD=1e9; A.bestAt=time; }
  if(!A.path||A.repath<=0||!A.goal||A.goal.distanceTo(goal)>6){ A.path=navPath(f.pos,goal); A.pi=0; A.repath=2.2; A.goal=goal.clone(); }
  let wp=A.path[A.pi];
  while(wp&&Math.hypot(wp.x-f.pos.x,wp.z-f.pos.z)<6&&Math.abs(wp.y-f.pos.y)<4&&A.pi<A.path.length-1){ A.pi++; wp=A.path[A.pi]; }
  // atalho: segue direto para o ponto mais adiantado do caminho que dá para alcançar em linha reta
  A.scT=(A.scT||0)-dt; if(A.scT<=0&&A.path.length){ A.scT=.25; for(let k=Math.min(A.path.length-1,A.pi+10);k>A.pi;k--){ const n=A.path[k]; if(Math.hypot(n.x-f.pos.x,n.z-f.pos.z)<(APG.on?44:140)&&Math.abs(n.y-f.pos.y)<2.2&&!segBlocked(f.pos,n,2.6,f.pos.y)){ A.pi=k; wp=n; break; } } }
  // sem chegar mais perto do objetivo há 6 s: avança até o próximo trecho do caminho (destrava borda de rampa, escada e quina)
  { const dg=f.pos.distanceTo(goal); if(dg<(A.bestD||1e9)-3){ A.bestD=dg; A.bestAt=time; }
    else if(time-(A.bestAt||time)>4&&!(APG.on&&Math.hypot(f.vel.x,f.vel.z)>7)&&A.path.length&&!(f.isPlayer&&!f.botCtl)&&A.path[Math.min(A.path.length-1,A.pi+2)].distanceTo(f.pos)<32){ const k=Math.min(A.path.length-1,A.pi+2), n=A.path[k]; f.pos.set(n.x,mGroundY(n.x,n.z,n.y+3),n.z); f.vy=0; f.vel.set(0,0,0); A.pi=k; wp=A.path[Math.min(A.path.length-1,k+1)]; A.bestAt=time; A.bestD=f.pos.distanceTo(goal); A.jink=0; A.stT=0; } }
  return wp||null;
}
function unstick(f,dt){ const A=f.ai; A.stT=(A.stT||0)+dt;
  if(A.stT>1.6){ A.stT=0; if(A.stP&&f.pos.distanceTo(A.stP)<2.5){ A.repath=0; A.jink=rand(.5,1.1)*(Math.random()<.5?1:-1); if(f.grounded()&&Math.random()<.4) f.vy=12; } if(!A.stP) A.stP=f.pos.clone(); else A.stP.copy(f.pos); }
  if(A.jink>0){ A.jink=Math.max(0,A.jink-dt); f.in.x=Math.sign(A.jink)*.9; f.in.z=.5; return true; } if(A.jink<0){ A.jink=Math.min(0,A.jink+dt); f.in.x=-.9; f.in.z=.5; return true; } return false; }
function moveTo(f,wp,run){
  if(!wp) return; let dw=angTo(Math.atan2(wp.x-f.pos.x,wp.z-f.pos.z)-f.yaw);
  // sem inimigo à vista: vira o corpo para onde vai e anda reto (nada de andar de lado)
  if(R.stage==='live'&&f.ai&&!(f.ai.see&&f.ai.see.alive)&&!f.isPlayer){ const k=Math.min(1,7*(f._dt||.016)); f.yaw+=clamp(dw,-k,k); dw=angTo(Math.atan2(wp.x-f.pos.x,wp.z-f.pos.z)-f.yaw); f.pitch*=.9;
    f.in.z=Math.abs(dw)<.9?1:.25; f.in.x=-clamp(dw,-1,1)*.25; f.in.walk=!run; return; }
  const c=Math.cos(dw), s=Math.sin(dw); f.in.z=c; f.in.x=-s; f.in.walk=!run;
}
function meleeAI(f,dt){
  const A=f.ai; f._dt=dt; f.in.x=0; f.in.z=0; f.in.sprint=false; f.in.walk=false; f.in.crouch=false; f.trig=false; f.planting=false;
  if(f.deck){ deckAI(f,dt); return; }
  if(R.phase!=='play'||meleePrep>0) return;
  const armed=C4.on&&C4.state==='armed', CT=f.team==='D';
  // utilidades do CT na retomada
  if(CT&&armed&&f.smokes>0){ const dc=f.pos.distanceTo(C4.pos);
    if(dc>30&&dc<86&&Math.random()<dt*1.2){ const mid=.45+Math.random()*.28, mx=f.pos.x+(C4.pos.x-f.pos.x)*mid, mz=f.pos.z+(C4.pos.z-f.pos.z)*mid;
      f.yaw=Math.atan2(C4.pos.x-f.pos.x,C4.pos.z-f.pos.z); const dd2=Math.hypot(mx-f.pos.x,mz-f.pos.z);
      f.pitch=clamp(Math.atan2(mGroundY(mx,mz,ZY(mx)+80)+9-f.pos.y-EYE,dd2)+.3,0,.95); throwNade(f,true); return; } }
  if(CT&&armed&&f.nades>0){ const dc=f.pos.distanceTo(C4.pos);
    if(dc>24&&dc<60&&Math.random()<dt*.9){ f.yaw=Math.atan2(C4.pos.x-f.pos.x,C4.pos.z-f.pos.z); f.pitch=clamp(Math.atan2(C4.pos.y+7-f.pos.y-EYE,dc)+.3,0,.95); throwNade(f); return; } }
  // o que ele vê
  A.think-=dt; if(A.think<=0){ A.think=f._culled?.5:.15; let best=null,bd=1e9; for(const e2 of fighters){ if(!e2.alive||e2.team===f.team) continue; if(!canSee(f,e2)) continue; const d2=e2.pos.distanceTo(f.pos); if(d2<bd){ bd=d2; best=e2; } }
    if(R.stage==='live'&&!CT) for(const e2 of GUARDS){ if(!e2.alive) continue; if(!canSee(f,e2)) continue; const d2=e2.pos.distanceTo(f.pos)+15; if(d2<bd){ bd=d2; best=e2; } }
    if(!CT&&armed&&C4.by&&C4.by.alive&&C4.by.team!==f.team&&C4.by.pos.distanceTo(f.pos)<110&&losClear(f.eye(_v2),C4.by.eye(_v3))){ best=C4.by; bd=0; }
    if(best!==A.see){ A.see=best; A.seeT=0; A.err.set(rand(-1,1),rand(-.5,1),rand(-1,1)).multiplyScalar(2.5); } }
  const e=A.see&&A.see.alive?A.see:null;
  if(e){
    A.seeT+=dt; f.target=e;
    const tgt=e.center(_v1); if(Math.random()<.18*A.skill) tgt.y+=1.8;
    const errK=Math.max(.25,1.8-A.seeT*A.skill*1.3);
    tgt.addScaledVector(A.err,errK*(1+Math.pow(e.pos.distanceTo(f.pos)/70,1.7)));
    f.eye(_v2); const dx=tgt.x-_v2.x, dy2=tgt.y-_v2.y, dz=tgt.z-_v2.z, wy=Math.atan2(dx,dz), wp2=Math.atan2(dy2,Math.hypot(dx,dz));
    let dyaw=wy-f.yaw; while(dyaw>Math.PI) dyaw-=Math.PI*2; while(dyaw<-Math.PI) dyaw+=Math.PI*2;
    f.yaw+=clamp(dyaw,-7*dt,7*dt); f.pitch+=(wp2-f.pitch+f.recoil*-.8)*Math.min(1,dt*8);
    const W=MWEAP[f.weapon], d=e.pos.distanceTo(f.pos);
    A.t-=dt; if(A.t<=0){ A.t=rand(.6,1.6); A.strafe=Math.random()<.5?-1:Math.random()<.5?1:0; A.crouch=Math.random()<.35; }
    f.in.x=A.strafe*.7; f.in.walk=true; f.in.crouch=A.crouch&&A.strafe===0;
    // quem leva a bomba não larga o objetivo: no ponto planta, fora dele segue andando enquanto atira
    if(R.stage==='live'&&!CT&&armed&&f.pos.distanceTo(C4.pos)>11){ const L=liveGoal(f); if(L.goal){ const wp=pathWP(f,L.goal,dt); if(wp){ moveTo(f,wp,false); f.in.crouch=false; } } }
    else if(R.stage==='live'&&BOMB.state==='carried'&&BOMB.holder===fighters.indexOf(f)){ const L=liveGoal(f); if(L.stop) return; if(L.plant){ f.planting=true; f.in.x=0; f.in.z=0; f.in.crouch=true; f.trig=false; return; } if(L.goal){ const wp=pathWP(f,L.goal,dt); if(wp){ // quem leva a bomba corre de frente para o caminho (de lado cai da rampa)
      const wy=Math.atan2(wp.x-f.pos.x,wp.z-f.pos.z); f.yaw+=clamp(angTo(wy-f.yaw),-10*dt,10*dt); f.in.z=Math.abs(angTo(wy-f.yaw))<.6?1:.2; f.in.x=0; f.in.walk=false; f.in.crouch=false; f.trig=false; return; } } }
    // o CT nunca para de avançar para a bomba: segue o caminho mesmo atirando
    if(CT&&armed){ const dc=f.pos.distanceTo(C4.pos);
      // avança em arranques: corre, para, atira (parado acerta muito mais)
      A.pushT=(A.pushT||0)-dt; if(A.pushT<=0){ A.pushing=!A.pushing; A.pushT=A.pushing?rand(1.3,2):rand(.3,.6); }
      const urgent=C4.t<45||d>70;
      if(dc>10&&(A.pushing||urgent)){ const wp=pathWP(f,C4.pos,dt); if(wp){ moveTo(f,wp,!(dc<26&&d<34&&C4.t>50)); f.in.crouch=false; } }
      else if(dc>10){ f.in.x=0; f.in.z=0; f.in.crouch=d<70&&A.skill>.6; } }
    if(f.ammo[f.weapon].mag===0&&f.ammo.pistola.mag>0&&d<60&&f.weapon!=='pistola') f.switchTo('pistola');
    if(A.seeT>A.react&&Math.abs(dyaw)<.12){
      if(W.auto){ A.burst-=dt; if(A.burst<=0){ A.burst=d>90?rand(.2,.45):rand(.5,1.1); A.pause=rand(.2,.5); } if(A.burst>0&&(A.pause||0)<=0){ f.trig=true; f.shoot(); } else A.pause-=dt; }
      else if(f.fireT<=0&&Math.random()<dt*(W.scope?1.5:4)){ f.scoped=!!W.scope; f.shoot(); }
    }
    if(f.ammo[f.weapon].mag<=3&&!f.trig&&d>80) f.reload();
    return;
  }
  f.scoped=false; f.defusing=false;
  if(f.ammo[f.weapon].mag<MWEAP[f.weapon].mag*.4) f.reload();
  if(f.weapon==='pistola'&&f.ammo[f.primary]&&f.ammo[f.primary].mag+f.ammo[f.primary].res>0) f.switchTo(f.primary);
  if(R.stage==='live'&&LIVE.heliBot[f.team]===fighters.indexOf(f)&&!(armed&&CT&&C4.t<25)){ const L=liveGoal(f); if(L.stop) return; if(L.heliGo){ if(unstick(f,dt)) return; const wp=pathWP(f,L.goal,dt); if(wp){ const dy6=angTo(Math.atan2(wp.x-f.pos.x,wp.z-f.pos.z)-f.yaw); f.yaw+=clamp(dy6,-5*dt,5*dt); f.in.z=Math.cos(dy6); f.in.x=-Math.sin(dy6)*.9; } else moveTo(f,L.goal,true); return; } }
  // objetivo
  let goal=null, run=true;
  if(R.stage==='live'&&!(armed&&C4.t<30)){ const sg=supGoal(f); if(sg){ if(unstick(f,dt)) return; const wp=pathWP(f,sg,dt)||sg; moveTo(f,wp,true); f.in.walk=false; return; } }
  if(armed){
    if(CT){ const dd=f.pos.distanceTo(C4.pos);
      if(dd<5.5){ f.defusing=true; f.in.crouch=true; f.yaw+=(Math.atan2(C4.pos.x-f.pos.x,C4.pos.z-f.pos.z)-f.yaw)*Math.min(1,dt*4); return; }
      if(A.lane===undefined) A.lane=(f.seed%3)-1;
      if(dd>34&&A.lane!==0&&!A.flankDone){ const a2=C4.dAng+A.lane*1.7; if(!A.flank) A.flank=new V3(C4.pos.x+Math.cos(a2)*36,mGroundY(C4.pos.x+Math.cos(a2)*36,C4.pos.z+Math.sin(a2)*36,ZY(C4.pos.x+Math.cos(a2)*36)+80),C4.pos.z+Math.sin(a2)*36);
        if(f.pos.distanceTo(A.flank)<16) A.flankDone=true; else goal=A.flank; }
      if(!goal) goal=C4.pos;
    } else {
      if(A.low===undefined) A.low=!!f.holdLow;
      if(!A.hold||A.holdT<=0){ const a=C4.dAng+rand(-1.3,1.3), r=A.low?rand(28,46):rand(6,15); A.hold=new V3(C4.pos.x+Math.cos(a)*r,0,C4.pos.z+Math.sin(a)*r); A.holdT=rand(18,30); }
      A.holdT-=dt; goal=A.hold; run=false;
      if(f.pos.distanceTo(A.hold)<6){ A.watch=(A.watch||0)-dt; if(A.watch<=0){ A.watch=rand(1.5,4); A.wy=C4.dAng2+rand(-.9,.9); }
        let dy3=A.wy-f.yaw; while(dy3>Math.PI) dy3-=Math.PI*2; while(dy3<-Math.PI) dy3+=Math.PI*2; f.yaw+=clamp(dy3,-3*dt,3*dt); f.in.crouch=A.skill>.62; f.pitch*=.9; return; } }
  } else if(R.stage==='live'){ const L=liveGoal(f); if(L.stop) return; if(L.plant){ f.planting=true; f.in.crouch=true; return; } goal=L.goal; run=L.run; } else goal=C4.pos;
  if(A.heardT>0){ A.heardT-=dt; if(!CT||A.heardT>2.5){ const wy2=Math.atan2(A.heard.x-f.pos.x,A.heard.z-f.pos.z); let dy4=wy2-f.yaw; while(dy4>Math.PI) dy4-=Math.PI*2; while(dy4<-Math.PI) dy4+=Math.PI*2; f.yaw+=clamp(dy4,-4*dt,4*dt); } }
  if(!goal) return;
  if(unstick(f,dt)) return;
  const wp=pathWP(f,goal,dt);
  if(!wp) return;
  const dist=Math.hypot(wp.x-f.pos.x,wp.z-f.pos.z);
  if(A.pi>=A.path.length-1&&dist<4) return;
  const wy3=Math.atan2(wp.x-f.pos.x,wp.z-f.pos.z); let dy5=wy3-f.yaw; while(dy5>Math.PI) dy5-=Math.PI*2; while(dy5<-Math.PI) dy5+=Math.PI*2;
  if(A.heardT<=0) f.yaw+=clamp(dy5,-7*dt,7*dt); f.pitch*=.9;
  if(R.stage==='live'&&A.heardT<=0){ f.in.z=Math.abs(dy5)<.9?1:.3; f.in.x=-clamp(dy5,-1,1)*.3; } else { f.in.z=Math.cos(dy5); f.in.x=-Math.sin(dy5)*.9; } f.in.walk=R.stage==='live'?false:(!run||(!CT&&A.pi>=A.path.length-2));
}
/* ---------- jogador ---------- */
function meleeMouse(dx,dy){
  { const m=fighters[0]; if(m&&(m.kP||m.kY)){ const g=.0024*(mouse.sens||1)*(m.scoped?.5:1), a=dy*g, b=-dx*g; if(a>0) m.kP=Math.max(0,m.kP-a); if(b*m.kY<0) m.kY=Math.abs(b)>=Math.abs(m.kY)?0:m.kY+b; } } // o que a mão já compensou não volta sozinho
  if(R.stage==='live'&&!mcam.fp){ liveMouse(dx,dy); return; }
  const me=fighters[0]; if(!me||!me.alive) return; const zoom=me.scoped?.5:1;
  me.yaw-=dx*.0022*(mouse.sens||1)*zoom; me.pitch=clamp(me.pitch-dy*.0022*(mouse.sens||1)*zoom,-1.35,1.35);
}
function readMeleeInput(me,dt){ me.in.wd=null;
  me.in.x=-((keys.KeyD?1:0)-(keys.KeyA?1:0)); me.in.z=(keys.KeyW?1:0)-(keys.KeyS?1:0); me.in.walk=!!(keys.ShiftLeft||keys.ShiftRight); me.in.crouch=!!(keys.ControlLeft||keys.KeyC);
  if(meleePrep>0||(R.stage==='live'&&LIVE.panel)){ me.in.x=0; me.in.z=0; }
  if(R.stage==='live'&&!mcam.fp) liveMoveInput(me,dt);
  else if(!mouse.locked&&mouse.px!==undefined){ const nx=mouse.px/innerWidth*2-1, ny=mouse.py/innerHeight*2-1; if(Math.abs(nx)>.15) me.yaw-=Math.sign(nx)*(Math.abs(nx)-.15)*3.2*dt; me.pitch+=(-ny*.6-me.pitch)*Math.min(1,dt*3); }
  me.target=nearestFoe(me);
  const W=MWEAP[me.weapon];
  me.scoped=!!(W.scope&&mouse.right&&me.reloadT<=0);
  me.trig=!!mouse.down;
  if(mouse.down){ if(W.auto||!me.clkHeld) me.shoot(); me.clkHeld=true; } else me.clkHeld=false;
  me.defusing=me.team==='D'&&!!keys.KeyE&&C4.on&&C4.state==='armed'&&me.pos.distanceTo(C4.pos)<6.5;
}
function meleeKey(code){
  const f=fighters[0]; if(!f.alive) return;
  if(code==='Digit1') f.switchTo(f.primary);
  if(code==='Digit2') f.switchTo('pistola');
  if(code==='KeyQ') f.switchTo(f.weapon==='pistola'?f.primary:'pistola');
  if(code==='KeyR') f.reload();
  if(code==='KeyV'){ mcam.fp=!mcam.fp; alertMsg(mcam.fp?'PRIMEIRA PESSOA':'TERCEIRA PESSOA'); }
  if(code==='Space'){ if(f.grounded()||(R.stage==='live'&&time-(f.lastG||-9)<.13&&f.vy<=0)){ f.vy=Math.sqrt(2*42*M(1.1)); f.lastG=-9; if(R.stage==='live') liveJumpFx(f); } else f.jumpBuf=time; }
  if(code==='KeyG') throwNade(f);
  if(code==='KeyH') throwNade(f,true);
}
let meleePrep=0, prepShown=-1;
/* ---- granada (G) ---- */
const NADES=[]; let nadeGeo=null, frameN=0;
function throwNade(f,smoke){ if(!f.alive||meleePrep>0||f.deck||f.jumping) return; if(smoke){ if(f.smokes<=0) return; f.smokes--; } else { if(f.nades<=0) return; f.nades--; } if(!nadeGeo) nadeGeo=new THREE.SphereGeometry(.38,10,8);
  const o=new THREE.Mesh(nadeGeo,new THREE.MeshStandardMaterial({color:0x2f3a24,roughness:.6,metalness:.3})); o.castShadow=true; if(f.isPlayer&&!f.botCtl&&R.stage==='live'&&!mcam.fp){ f.yaw=TPC.yaw; TPC.fireT=time; } /* sai para onde a câmera olha, não para onde o corpo anda */ f.eye(o.position); f.aimDir(_v1); o.position.addScaledVector(_v1,clamp(rayWorld(o.position,_v1,2.5).t-.5,0,2)); scene.add(o);
  if(smoke){ o.material=o.material.clone(); o.material.color.setHex(0x9aa0a6); o.material.metalness=.6; }
  NADES.push({o,v:_v1.clone().multiplyScalar(smoke?40:46).add(new V3(f.vel.x,9,f.vel.z)),t:smoke?1.6:2,by:f,smoke:!!smoke}); if(f.isPlayer) alertMsg(smoke?'FUMAÇA!':'GRANADA!'); noise(.12,.08,1200,.8,'bandpass'); }
function smokeUpdate(dt){
  for(let i=SMOKES.length-1;i>=0;i--){ const s=SMOKES[i]; s.t-=dt; s.up=Math.min(1,s.up+dt*1.1); if(s.t<2) s.up=Math.min(s.up,s.t/2);
    if(s.t<=0){ SMOKES.splice(i,1); continue; }
    const n=camera.position.distanceTo(s.p)<420?7:2;
    for(let k=0;k<n;k++){ const a=Math.random()*6.283, rr=Math.sqrt(Math.random())*s.r*Math.min(1,s.up);
      smokeS.add(s.p.x+Math.cos(a)*rr,s.p.y+rand(-6.5,5.5),s.p.z+Math.sin(a)*rr,rand(-1.2,1.2),rand(-.4,.9),rand(-1.2,1.2),rand(1.1,1.9),rand(9,15),rand(13,20),s.c?s.c[0]:[.82,.83,.85],s.c?s.c[1]:[.66,.67,.7],.62,.4,.9); }
  }
}
const NDV=[new V3(),new V3()];
/* parede exata: caixa girada, casa furada, carro, caixa e barril */
function nadeWall(p,d,L,N){ const w=rayWorld(p,d,L+.35), b=w.hit; if(!b||b==='ground'||w.t<1e-4) return -1; let q=b; if(wOpen(b.house)) for(const c of b.house.W.C) if(!c.st&&rayBox(p,d,cellBox(c),w.t+.02)>=0){ q=CBX; break; }
  const u=q.ob, x=p.x+d.x*w.t-q.x, z=p.z+d.z*w.t-q.z, y=p.y+d.y*w.t, lx=u?x*u.c-z*u.s:x, lz=u?x*u.s+z*u.c:z, ex=Math.abs(Math.abs(lx)-(u?u.hx:q.hx)), ez=Math.abs(Math.abs(lz)-(u?u.hz:q.hz)), ey=Math.min(Math.abs(y-q.y0),Math.abs(y-q.y1));
  if(ey<ex&&ey<ez) N.set(0,Math.abs(y-q.y1)<Math.abs(y-q.y0)?1:-1,0); else { const nx=ex<ez?Math.sign(lx)||1:0, nz=ex<ez?0:Math.sign(lz)||1; if(u) N.set(nx*u.c+nz*u.s,0,nz*u.c-nx*u.s); else N.set(nx,0,nz); } return Math.max(0,w.t-.35); }
/* quica com a normal de verdade e rola em ladeira; antes perdia 40% da velocidade por quadro encostada no chão */
function nadeStep(n,h){ const p=n.o.position, v=n.v, D=NDV[0], N=NDV[1], y0=p.y; let left=h, hit=0; v.y-=38*h;
  for(let k=0;k<3&&left>1e-5;k++){ const sp=v.length(); if(sp<.01) break; D.copy(v).multiplyScalar(1/sp); const t=nadeWall(p,D,sp*left,N); if(t<0){ p.addScaledVector(v,left); break; } p.addScaledVector(D,t); left-=t/sp; const vn=v.dot(N); if(vn>=0) break; hit=Math.max(hit,-vn); v.addScaledVector(N,-(N.y>.5?1.38:1.45)*vn); }
  const f=Math.max(y0,p.y)-STEPUP+.6, g=mGroundY(p.x,p.z,f)+.4; if(p.y<g){ p.y=g; const e=.6; let a=mGroundY(p.x+e,p.z,f)-mGroundY(p.x-e,p.z,f), b=mGroundY(p.x,p.z+e,f)-mGroundY(p.x,p.z-e,f); if(Math.abs(a)>1.4) a=0; if(Math.abs(b)>1.4) b=0; N.set(-a/(2*e),1,-b/(2*e)).normalize(); const vn=v.dot(N);
    if(vn<-4){ hit=Math.max(hit,-vn); v.addScaledVector(N,-vn).multiplyScalar(.6).addScaledVector(N,-.38*vn); } else { if(vn<0) v.addScaledVector(N,-vn); const s=v.length(); v.multiplyScalar(s>12*h?1-12*h/s:0); } }
  return hit; }
function nadeUpdate(dt){ for(let i=NADES.length-1;i>=0;i--){ const n=NADES[i], p=n.o.position; n.t-=dt; const sp=n.v.length(), m=clamp(Math.ceil(sp*dt/.8),1,6); let hit=0; for(let k=0;k<m;k++) hit=Math.max(hit,nadeStep(n,dt/m)); n.o.rotation.x+=dt*Math.min(12,sp*.5); n.o.rotation.z+=dt*Math.min(8,sp*.3); if(hit>4&&AC&&!muted) noise(Math.min(.15,att(p)*.5),.04,1800,.8,'bandpass');
    if(n.t<=0&&n.smoke){ scene.remove(n.o); NADES.splice(i,1); SMOKES.push({p:p.clone().setY(mGroundY(p.x,p.z,p.y)+7),r:17,t:15,up:0}); if(AC&&!muted) noise(Math.min(.2,att(p)*.8),.9,700,.6,'lowpass',400); continue; }
    if(n.t<=0){ scene.remove(n.o); NADES.splice(i,1); explode(p.clone().setY(p.y+2),1.1); shake+=Math.max(0,.9-camera.position.distanceTo(p)/90);
      for(const f of fighters){ if(!f.alive) continue; const d=f.pos.distanceTo(p); if(d>30) continue; f.center(_cc); if(d>6&&!losClear(_ka.copy(p).setY(p.y+2),_cc)) continue; f.hitDirV.subVectors(f.pos,p).setY(0).normalize(); const dmg=(f.team===n.by.team&&f!==n.by?.35:1)*130*Math.pow(1-d/30,1.4); f.hit(f.parts.torso,dmg/((f.items.armor?.6:1)),n.by,_cc.clone(),f.hitDirV); f.vel.addScaledVector(f.hitDirV,26*(1-d/30)); } } } }
/* ---- radar do tiroteio (gira com o jogador) ---- */
function meleeRadar(me){ const cv=$('mmap'); if(!cv||!cv.getContext) return; const g=cv.getContext('2d'); if(!g||!g.save) return; const R0=95, sc=R0/150; g.clearRect(0,0,190,190); g.save(); g.beginPath(); g.arc(R0,R0,R0-1,0,7); g.clip(); g.translate(R0,R0); g.rotate(me.yaw+Math.PI); 
  const X=x=>-(x-me.pos.x)*sc, Z=z=>(z-me.pos.z)*sc;
  g.fillStyle='rgba(120,125,130,.28)'; g.fillRect(X(CITY.x+280),Z(CITY.z)-7*sc,560*sc,14*sc); g.fillRect(X(CITY.x)-7*sc,Z(CITY.z-280),14*sc,560*sc);
  g.fillStyle='rgba(205,195,170,.42)'; for(const b of COL){ if(!b.house&&b.hx<4&&b.hz<4) continue; /* no mapa só casa, prédio, muro comprido e contêiner: poste e lixeira viravam ruído */ if(Math.abs(b.x-me.pos.x)>190||Math.abs(b.z-me.pos.z)>190) continue; g.fillRect(X(b.x+b.hx),Z(b.z-b.hz),b.hx*2*sc,b.hz*2*sc); }
  if(C4.on&&C4.state==='armed'){ let bx=X(C4.pos.x), bz=Z(C4.pos.z); const d=Math.hypot(bx,bz); if(d>R0-10){ bx*=(R0-10)/d; bz*=(R0-10)/d; } g.fillStyle=(time*4%1)<.5?'#ff3b30':'#ffb400'; g.beginPath(); g.arc(bx,bz,5.5,0,7); g.fill(); g.strokeStyle='#fff'; g.lineWidth=1.2; g.stroke(); }
  for(const f of fighters){ if(f===me||!f.alive) continue; const ally=f.team===me.team; if(!ally&&!(f.fireT>0||canSee(me,f))) continue; let px=X(f.pos.x), pz=Z(f.pos.z); const d=Math.hypot(px,pz); if(d>R0-6){ px*=(R0-6)/d; pz*=(R0-6)/d; } g.fillStyle=ally?'#59b0ff':'#ff4a3d'; g.beginPath(); g.arc(px,pz,4,0,7); g.fill(); }
  g.restore(); g.fillStyle='#fff'; g.beginPath(); g.moveTo(R0,R0-8); g.lineTo(R0+5,R0+5); g.lineTo(R0-5,R0+5); g.fill(); }
function meleeUpdate(dt){
  const me=fighters[0];
  if(meleePrep>0&&R.phase==='play'){ meleePrep-=dt; const s=Math.ceil(meleePrep); if(s!==prepShown){ prepShown=s; if(meleePrep<=0){ alertMsg(me.team==='D'?'<span class="bigcall">VAI!</span><br>DESARME A BOMBA':'<span class="bigcall">VAI!</span><br>PROTEJA A BOMBA'); sfx.horn&&sfx.horn(); } else alertMsg('A BOMBA ESTÁ ARMADA NO PONTO '+C4.site.name+' · '+s); } }
  if(me.alive&&!me.botCtl&&!me.jumping) readMeleeInput(me,dt); else if(!me.alive&&R.deathT>0) R.deathT-=dt;
  for(let i=me.botCtl?0:1;i<fighters.length;i++){ const f=fighters[i]; if(f.alive&&!f.jumping) meleeAI(f,dt); }
  for(const f of fighters){ if(!f.spawned||f.jumping||!f.j) continue; f.update(dt); }
  guardsUpdate(dt);
  for(let i=0;i<fighters.length;i++) for(let k=i+1;k<fighters.length;k++){ const a=fighters[i], b=fighters[k]; if(!a.alive||!b.alive||a.jumping||b.jumping||a.dn||b.dn||a.gu||b.gu||a.car||b.car||a.hk||b.hk) continue; _v1.subVectors(a.pos,b.pos); _v1.y=0; const d=_v1.length(), m=(R.stage==='live'?.92:.66)*FS*(a.sz||1); if(d<m&&d>1e-3&&Math.abs(a.pos.y-b.pos.y)<(R.stage==='live'?4.4:6)){ const fa=time-(a.brT||-9)<.3, fb=time-(b.brT||-9)<.3, w=fa===fb?.5:fa?0:1; _v1.multiplyScalar((m-d)/d); a.pos.addScaledVector(_v1,w); b.pos.addScaledVector(_v1,w-1); /* quem mexe na bomba não é empurrado pelos outros */ } }
  if(R.phase==='play'&&meleePrep<=0) c4Update(dt);
  nadeUpdate(dt); smokeUpdate(dt); if(me.alive&&!me.jumping&&(frameN++%3===0)) meleeRadar(me);
  if(C4.mesh&&C4.mesh.visible&&C4.state!=='armed'&&C4.state!=='defused'&&C4.state!=='dropped') C4.mesh.visible=false;
  updateGore(dt); updateMags(dt); updateMuzzleSparks(dt);
  if(hitMarkT>0) hitMarkT-=dt; if(dmgDirT>0) dmgDirT-=dt;
  if(splat>0) splat=Math.max(0,splat-dt*.35); const bs=$('bsplat'); if(bs) bs.style.opacity=(splat*.9).toFixed(3);
  // mira dinâmica e indicador de dano
  const ch=$('xhair'); if(ch){ const on=me.alive&&R.phase==='play'&&(mcam.fp||R.stage==='live'); ch.style.display=on?'block':'none'; if(on){ if(mcam.fp&&ch.style.left){ ch.style.left=''; ch.style.top=''; ch.style.opacity=1; } if(ch._ads!==me.scoped){ ch._ads=me.scoped; ch.classList.toggle('ads',!!me.scoped); } const gap=Math.max(4,me.spreadNow()*innerHeight/2/Math.tan(camera.fov*Math.PI/360)); /* a abertura da mira é o espalhamento de verdade, em qualquer tela e zoom */ if(ch.style.setProperty) ch.style.setProperty('--gap',Math.min(innerHeight*.16,gap).toFixed(1)+'px'); ch.className=(me.scoped?'ads ':'')+(hitMarkT>0?(hitHead?'hit head':'hit'):''); } }
  const sc=$('scope2'); if(sc) sc.style.display='none';
  const dd=$('dmgdir'); if(dd){ dd.style.opacity=dmgDirT>0?Math.min(1,dmgDirT):0; dd.style.transform='translate(-50%,-50%) rotate('+(-dmgDirA)+'rad)'; }
  const mc=$('mcross'); if(mc) mc.style.display='none';
  const st=$('stance'); if(st) st.style.display='none';
}
let XTRA=null; // bot extra de quem defende o ponto (time A): 4 contra 3, só nesta fase
function spawnFighters(){
  buildCol(); buildNav(); plantC4(); meleePrep=10; prepShown=-1;
  fighters.length=6; // tira qualquer bot extra de uma rodada anterior antes de recriar
  fighters.forEach(f=>{ f.alive=false; });
  if(!XTRA) XTRA=new Fighter('CABO MENDES',false,'A');
  XTRA.team='A'; XTRA.items={armor:Math.random()<.65,helmet:Math.random()<.45,kit:false}; XTRA.weapon=pick(['fuzil','fuzil','smg','sniper']);
  fighters.push(XTRA);
  const s=C4.site, sx=CITY.x+s.x, sz=CITY.z+s.z;
  let ang=rand(0,6.283); const far=new V3(), _eye=new V3(), _bp=new V3();
  let bestScore=-1, bestAng=ang;
  for(let n=0;n<30;n++){ const a=rand(0,6.283), d=98+Math.random()*28; far.set(sx+Math.cos(a)*d,0,sz+Math.sin(a)*d);
    if(Math.hypot(far.x-CITY.x,far.z-CITY.z)>232) continue;
    _eye.set(far.x,mGroundY(far.x,far.z,ZY(far.x)+80)+EYE,far.z); _bp.copy(C4.pos).setY(C4.pos.y+3);
    const hidden=losClear(_eye,_bp)?0:1, score=hidden*10+Math.random();
    if(score>bestScore){ bestScore=score; bestAng=a; far.set(sx+Math.cos(a)*d,0,sz+Math.sin(a)*d); if(hidden) break; } }
  ang=bestAng; if(bestScore<0) far.set(sx+Math.cos(ang)*106,0,sz+Math.sin(ang)*106);
  C4.dAng=Math.atan2(far.z-sz,far.x-sx); C4.dAng2=Math.atan2(far.x-sx,far.z-sz);
  const LA=fighters.filter(f=>f.team==='A'), LD=fighters.filter(f=>f.team==='D');
  const safe=(x,z)=>{ for(let n=0;n<30;n++){ if(!COL.some(o=>o.y1>mGroundY(x,z,ZY(x)+80)+1.5&&Math.abs(x-o.x)<o.hx+2&&Math.abs(z-o.z)<o.hz+2)) return [x,z]; x+=rand(-8,8); z+=rand(-8,8); } return [x,z]; };
  // terroristas defendem o alto do ponto
  const TOPS=[[0,-9],[-12,6],[11,7]];
  LA.forEach((f,i)=>{ f.holdLow=i>0;
    if(!f.holdLow){ const o=TOPS[0], p=safe(sx+o[0]+rand(-3,3),sz+o[1]+rand(-3,3)); f.spawn(p[0],p[1],Math.atan2(far.x-p[0],far.z-p[1])); }
    else { const a2=ang+(i%2?1:-1)*rand(.5,1.15)*(1+Math.floor(i/2)*.4), r2=rand(44,62), p=safe(sx+Math.cos(a2)*r2,sz+Math.sin(a2)*r2); f.spawn(p[0],p[1],Math.atan2(far.x-p[0],far.z-p[1])); } });
  // CTs chegam de longe e precisam subir
  LD.forEach((f,i)=>{ const p=safe(far.x+(i-1)*11,far.z+rand(-6,6)); f.spawn(p[0],p[1],Math.atan2(sx-p[0],sz-p[1])); });
  fighters.forEach(f=>{ if(f.items.kit&&f.team!=='D') f.items.kit=false; });
}
function setNear(n){ if(camera.near!==n){ camera.near=n; camera.updateProjectionMatrix(); } }
function meleeCamera(dt){
  let f=fighters[0];
  if(!f.alive&&R.deathT<=0){ if(!R.spec||!R.spec.alive||!(R.spec instanceof Fighter)) R.spec=fighters.find(x=>x.alive&&x.team===player.team)||fighters.find(x=>x.alive)||f; f=R.spec; }
  fighters.forEach(x=>{ if(x.alive){ x.neckVis(true); x.g.visible=true; } });
  const yaw=f.yaw, p=f.pitch||0, c=Math.cos(yaw), s=Math.sin(yaw);
  const fp=mcam.fp&&f.alive&&f===fighters[0]; // só o próprio jogador vê em 1ª pessoa; assistindo um aliado é sempre em 3ª pessoa (senão a arma dele fica colada na câmera)
  if(fp){
    f.neckVis(false); setNear(.08); if(f===fighters[0]) f.g.visible=false;
    f.eye(_v1); if(!mcam.eye||mcam.eye.distanceTo(_v1)>6) mcam.eye=_v1.clone(); mcam.eye.lerp(_v1,1-Math.exp(-30*dt));
    camera.position.copy(mcam.eye);
    const rp=p+f.recoil*.5; _v2.set(s*Math.cos(rp),Math.sin(rp),c*Math.cos(rp)).multiplyScalar(20).add(mcam.eye); camera.lookAt(_v2);
    camera.fov+=((f.scoped?34:74)-camera.fov)*Math.min(1,(f.scoped?14:8)*dt);
    updateVM(f,dt);
    return f.pos;
  }
  if(VM.g) VM.g.visible=false;
  setNear(.3);
  if(R.stage==='live') return liveTPCamera(f,dt);
  const cp=Math.cos(p), rx=-c, rz=s, sideO=f.alive?1.5:0, back=f.alive?10.5:18;
  _v3.set(f.pos.x,f.pos.y+6.3,f.pos.z);
  _v1.set(_v3.x-s*cp*back+rx*sideO,_v3.y-Math.sin(p)*back+1.2,_v3.z-c*cp*back+rz*sideO); if(_v1.y<ZY(_v1.x)+1.2) _v1.y=ZY(_v1.x)+1.2;
  if(!mcam.tp||mcam.tp.distanceTo(_v1)>25) mcam.tp=_v1.clone(); mcam.tp.lerp(_v1,1-Math.exp(-16*dt)); camera.position.copy(mcam.tp);
  // olha a partir da própria posição (já suavizada) da câmera, não do pivô bruto do personagem —
  // evita a mira tremer enquanto a câmera ainda está alcançando seu lugar
  _v2.set(mcam.tp.x+s*cp*20+rx*sideO,mcam.tp.y+Math.sin(p)*20,mcam.tp.z+c*cp*20+rz*sideO); camera.lookAt(_v2);
  camera.fov+=(64-camera.fov)*Math.min(1,4*dt);
  return f.pos;
}
/* ---- painel ---- */
function mPartCol(p){ if(!p||!p.alive) return '#3a3f47'; const f=p.hp/p.max; return f>.66?'#3ddc84':f>.33?'#ffb400':'#ff4a3d'; }
function bodySvg(f,label){
  if(!f||!f.parts) return '';
  const P=f.parts, c=k=>mPartCol(P[k]), dead=!f.alive;
  return '<div class="body'+(dead?' dead':'')+'"><svg viewBox="0 0 60 120" width="46" height="92">'+
    '<circle cx="30" cy="13" r="9" fill="'+c('head')+'"/><rect x="19" y="25" width="22" height="38" rx="7" fill="'+c('torso')+'"/>'+
    '<rect x="8" y="26" width="9" height="36" rx="4.5" fill="'+c('armR')+'"/><rect x="43" y="26" width="9" height="36" rx="4.5" fill="'+c('armL')+'"/>'+
    '<rect x="19.5" y="65" width="9.5" height="46" rx="4.75" fill="'+c('legR')+'"/><rect x="31" y="65" width="9.5" height="46" rx="4.75" fill="'+c('legL')+'"/></svg><div class="bl">'+label+'</div></div>';
}
/* ---- obstáculos do campinho (servem de cobertura) ---- */
const OBST=[]; let arenaProps=null;
function texCanvas(w,h,fn){ const c=document.createElement('canvas'); c.width=w; c.height=h; fn(c.getContext('2d'),mulberry(w+h)); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.encoding=THREE.sRGBEncoding; t.anisotropy=8; return t; }
/* junta malhas paradas que usam o mesmo material: centenas de caixas e sacos de areia viram poucas chamadas de desenho */
function mergeStatic(root){ root.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(), by=new Map(), M=new THREE.Matrix4(); const L=[]; root.traverse(o=>{ if(o!==root&&o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!Array.isArray(o.material)&&!o.material.transparent&&o.geometry.attributes.normal) L.push(o); });
  L.forEach(o=>{ let g=o.geometry; g=g.index?g.toNonIndexed():g.clone(); M.multiplyMatrices(inv,o.matrixWorld); g.applyMatrix4(M); const uv=!!g.attributes.uv, vc=!!g.attributes.color, k=o.material.uuid+uv+vc+o.castShadow; let b=by.get(k); if(!b) by.set(k,b={m:o.material,cs:o.castShadow,uv,vc,g:[]}); b.g.push(g); });
  L.forEach(o=>{ if(o.parent) o.parent.remove(o); }); by.forEach(b=>{ let n=0; b.g.forEach(g=>n+=g.attributes.position.count); const G2=new THREE.BufferGeometry(); [['position',3],['normal',3],b.uv?['uv',2]:0,b.vc?['color',3]:0].forEach(a=>{ if(!a) return; const A=new Float32Array(n*a[1]); let o=0; b.g.forEach(g=>{ const q=g.attributes[a[0]]; if(q){ A.set(q.array.subarray(0,q.count*a[1]),o); } o+=g.attributes.position.count*a[1]; }); G2.setAttribute(a[0],new THREE.BufferAttribute(A,a[1])); }); b.g.forEach(g=>g.dispose()); const me=new THREE.Mesh(G2,b.m); me.castShadow=b.cs; me.receiveShadow=true; root.add(me); }); }
/* textura em tamanho de mundo: a pedra tem o mesmo tamanho em toda parede, sem esticar */
function worldUV(g,S){ if(g.index){ const q=g.toNonIndexed(); g.index=null; for(const k in q.attributes) g.setAttribute(k,q.attributes[k]); g.clearGroups(); } g.computeVertexNormals(); const p=g.attributes.position, n=g.attributes.normal, u=new Float32Array(p.count*2); for(let i=0;i<p.count;i++){ const ax=Math.abs(n.getX(i)), ay=Math.abs(n.getY(i)), az=Math.abs(n.getZ(i)); let a,b; if(ay>ax&&ay>az){ a=p.getX(i); b=p.getZ(i); } else if(ax>az){ a=p.getZ(i); b=p.getY(i); } else { a=p.getX(i); b=p.getY(i); } u[i*2]=a/S; u[i*2+1]=b/S; } g.setAttribute('uv',new THREE.BufferAttribute(u,2)); return g; }
function buildArenaProps(){
  if(arenaProps) return; arenaProps=new THREE.Group(); scene.add(arenaProps);
  const gy=CITY.y+GROUND_OFF;
  const woodT=texCanvas(256,256,(g,r)=>{ g.fillStyle='#7d5a36'; g.fillRect(0,0,256,256); for(let y=0;y<256;y+=42){ g.fillStyle='rgba(0,0,0,.5)'; g.fillRect(0,y,256,3); for(let k=0;k<80;k++){ g.fillStyle='rgba('+(r()<.5?'255,220,170':'40,20,5')+','+(r()*.2).toFixed(2)+')'; g.fillRect(r()*256,y+4+r()*36,10+r()*40,1); } }
    g.strokeStyle='rgba(30,15,5,.8)'; g.lineWidth=10; g.strokeRect(5,5,246,246); g.lineWidth=7; g.beginPath(); g.moveTo(8,8); g.lineTo(248,248); g.stroke();
    g.fillStyle='rgba(20,20,20,.75)'; g.font='bold 40px sans-serif'; g.textAlign='center'; g.fillText('FRÁGIL',128,108); g.font='bold 22px sans-serif'; g.fillText('▲ ▲',128,150); });
  // tudo pintado por cima de cor sólida, sem relevo falso (o bump em escala de prédio virava riscos claros)
  const spots=(g,r,n,S,cols,a0,a1,q0,q1)=>{ for(let i=0;i<n;i++){ const x=r()*S,y=r()*S,rd=q0+r()*q1, c=cols[Math.floor(r()*cols.length)]; for(const ox of [0,S,-S]) for(const oy of [0,S,-S]){ if(x+ox<-rd||x+ox>S+rd||y+oy<-rd||y+oy>S+rd) continue; const gr=g.createRadialGradient(x+ox,y+oy,1,x+ox,y+oy,rd); gr.addColorStop(0,'rgba('+c+','+(a0+(i%7)/7*a1).toFixed(3)+')'); gr.addColorStop(1,'rgba('+c+',0)'); g.fillStyle=gr; g.fillRect(x+ox-rd,y+oy-rd,rd*2,rd*2); } } };
  // pedras encaixadas: fileiras de altura variada, cada pedra com luz em cima e sombra embaixo
  const masonry=(g,r,S,mortar,tones,rows,wmin,wmax,round)=>{ g.fillStyle=mortar; g.fillRect(0,0,S,S); const H=S/rows; for(let j=0;j<rows;j++){ const L=[]; let x=0; while(x<S-1){ let w=S*(wmin+r()*(wmax-wmin)); if(S-x-w<S*wmin) w=S-x; L.push([x,w]); x+=w; } const sh=(j%2)*S*.13; L.forEach(q=>{ const t=tones[Math.floor(r()*tones.length)], v=(r()-.5)*22, col=k=>'rgb('+t.map(c=>Math.max(0,Math.min(255,Math.round(c+v+k)))).join(',')+')'; for(const o of [0,-S]){ const x0=q[0]+sh+o+3, y0=j*H+3, w=q[1]-6, h=H-6, rr=round; if(x0>S||x0+w<0) continue; const path=(d)=>{ g.beginPath(); g.moveTo(x0+rr+d,y0+d); g.lineTo(x0+w-rr-d,y0+d); g.quadraticCurveTo(x0+w-d,y0+d,x0+w-d,y0+rr+d); g.lineTo(x0+w-d,y0+h-rr-d); g.quadraticCurveTo(x0+w-d,y0+h-d,x0+w-rr-d,y0+h-d); g.lineTo(x0+rr+d,y0+h-d); g.quadraticCurveTo(x0+d,y0+h-d,x0+d,y0+h-rr-d); g.lineTo(x0+d,y0+rr+d); g.quadraticCurveTo(x0+d,y0+d,x0+rr+d,y0+d); g.fill(); };
      g.fillStyle=col(-42); path(0); g.fillStyle=col(20); g.save(); g.translate(0,-1.5); path(2.5); g.restore(); g.fillStyle=col(0); path(5); } }); }
    for(let i=0;i<S*5;i++){ g.fillStyle=r()<.5?'rgba(255,250,235,.10)':'rgba(50,38,24,.11)'; g.fillRect(r()*S,r()*S,1+r()*2.4,1+r()*2); } };
  const sandT=texCanvas(128,128,(g,r)=>{ g.fillStyle='#b99f6d'; g.fillRect(0,0,128,128); for(let y=0;y<128;y+=4) for(let x=0;x<128;x+=4){ g.fillStyle=(x/4+y/4)%2?'rgba(255,240,205,.13)':'rgba(70,50,24,.13)'; g.fillRect(x,y,4,4); } g.fillStyle='rgba(60,42,20,.35)'; g.fillRect(0,60,128,3); spots(g,r,14,128,['70,50,26','250,230,190'],.08,.14,10,26); });
  const drumT=texCanvas(128,128,(g,r)=>{ g.fillStyle='#5a6b4a'; g.fillRect(0,0,128,128); for(let i=0;i<40;i++){ const x=r()*128,y=r()*128,rd=4+r()*18; const gr=g.createRadialGradient(x,y,1,x,y,rd); gr.addColorStop(0,'rgba(120,60,20,.7)'); gr.addColorStop(1,'rgba(120,60,20,0)'); g.fillStyle=gr; g.fillRect(x-rd,y-rd,rd*2,rd*2); } g.fillStyle='rgba(0,0,0,.4)'; [30,64,98].forEach(y=>g.fillRect(0,y,128,4)); });
  // terra batida: manchas largas, cascalho miúdo do mesmo tom, trincas finas e capim nas bordas (nada de bolinha clara)
  const dirtT=texCanvas(512,512,(g,r)=>{ g.fillStyle='#836b49'; g.fillRect(0,0,512,512); spots(g,r,60,512,['70,54,34','150,124,84','92,102,54','160,134,94'],.08,.20,30,96); for(let i=0;i<900;i++){ const x=r()*512,y=r()*512,q=.8+r()*r()*3.4, v=92+r()*52; g.fillStyle='rgba(46,34,20,.40)'; g.beginPath(); g.ellipse(x+.8,y+1.1,q,q*.7,0,0,7); g.fill(); g.fillStyle='rgba('+[v*1.06,v*.90,v*.68].map(Math.round).join(',')+',.85)'; g.beginPath(); g.ellipse(x,y,q,q*.72,r()*3,0,7); g.fill(); }
    g.lineCap='round'; for(let i=0;i<26;i++){ let x=r()*512,y=r()*512,a=r()*6.28; g.strokeStyle='rgba(48,35,20,.38)'; g.lineWidth=.8+r()*1.2; g.beginPath(); g.moveTo(x,y); for(let k=0;k<7;k++){ a+=(r()-.5)*1.3; x+=Math.cos(a)*(6+r()*12); y+=Math.sin(a)*(6+r()*12); g.lineTo(x,y); } g.stroke(); } for(let i=0;i<9000;i++){ g.fillStyle=r()<.5?'rgba(205,178,132,.13)':'rgba(48,34,18,.15)'; g.fillRect(r()*512,r()*512,1+r(),1+r()); } });
  const rockT=texCanvas(512,512,(g,r)=>{ masonry(g,r,512,'#6d6250',[[164,150,126],[178,163,136],[150,138,118],[186,172,146],[158,140,112]],7,.10,.24,13); spots(g,r,16,512,['82,104,48','60,50,36'],.10,.22,24,60); });
  const concT=texCanvas(512,512,(g,r)=>{ masonry(g,r,512,'#a08c69',[[214,196,160],[222,205,170],[206,186,148],[228,212,180]],6,.22,.40,5); spots(g,r,14,512,['120,96,60','250,238,208','104,116,64'],.08,.16,30,80); for(let i=0;i<20;i++){ const x=r()*512,l=40+r()*120,gr=g.createLinearGradient(0,0,0,l); gr.addColorStop(0,'rgba(92,72,44,.26)'); gr.addColorStop(1,'rgba(92,72,44,0)'); g.fillStyle=gr; g.fillRect(x,0,3+r()*8,l); } });
  const rep=(t,a,b)=>{ const q=t.clone(); q.needsUpdate=true; q.repeat.set(a,b); return q; };
  const woodM=new THREE.MeshStandardMaterial({map:woodT,roughness:.85}), sandM=new THREE.MeshStandardMaterial({map:sandT,roughness:1}),
        drumM=new THREE.MeshStandardMaterial({map:drumT,roughness:.6,metalness:.5}), burnt=new THREE.MeshStandardMaterial({color:0x1c1916,roughness:.95,metalness:.3}),
        rust=new THREE.MeshStandardMaterial({color:0x5a3a24,roughness:.9,metalness:.4}), palletM=new THREE.MeshStandardMaterial({color:0x9c7a50,roughness:.9}),
        dirtM=new THREE.MeshStandardMaterial({map:dirtT,roughness:1}),
        rockM=new THREE.MeshStandardMaterial({map:rockT,roughness:.95}),
        concM=new THREE.MeshStandardMaterial({map:concT,roughness:.9}),
        // os contêineres eram cor chapada (um THREE.MeshStandardMaterial só com "color", sem "map") — por isso pareciam
        // caixas lisas de plástico. Agora cada cor tem sua própria textura (ondulação corrugada + ferrugem/sujeira
        // escorrida + uma tarja de identificação tipo stencil), igual foi feito com o concreto/madeira/terra acima.
        contT=hx=>texCanvas(256,128,(g,r)=>{ const col=new THREE.Color(hx), base='#'+col.getHexString();
          g.fillStyle=base; g.fillRect(0,0,256,128);
          for(let x=0;x<256;x+=8){ g.fillStyle='rgba(0,0,0,.2)'; g.fillRect(x,0,3,128); g.fillStyle='rgba(255,255,255,.1)'; g.fillRect(x+4,0,2,128); }
          for(let i=0;i<46;i++){ const x=r()*256,len=16+r()*74; g.fillStyle='rgba(55,32,14,'+(.08+r()*.2).toFixed(2)+')'; g.fillRect(x,0,1.2+r()*2,len); }
          for(let i=0;i<16;i++){ const x=r()*256,y=r()*128,rd=4+r()*15; const gr=g.createRadialGradient(x,y,1,x,y,rd); gr.addColorStop(0,'rgba(90,50,20,.4)'); gr.addColorStop(1,'rgba(90,50,20,0)'); g.fillStyle=gr; g.fillRect(x-rd,y-rd,rd*2,rd*2); }
          g.fillStyle='rgba(0,0,0,.3)'; g.fillRect(8,96,180,22);
          g.fillStyle='rgba(255,255,255,.7)'; g.font='bold 15px sans-serif'; g.textAlign='left'; g.fillText('CTNR '+(100000+Math.floor(r()*899999)),14,113); }),
        contM=[0xc2603a,0x3a6d8c,0x6f7a52,0xb8a13a].map(c=>{ const q=contT(c); q.repeat.set(3,1); q.needsUpdate=true;
          return new THREE.MeshStandardMaterial({map:q,roughness:.62,metalness:.10}); });
  dirtM.userData.ws=14; rockM.userData.ws=11; concM.userData.ws=10;
  const add=(geo,mat,x,y,z,ry)=>{ if(mat.userData.ws) worldUV(geo,mat.userData.ws); const o=new THREE.Mesh(geo,mat); o.position.set(x,gy+y,z); o.rotation.y=ry||0; o.castShadow=true; o.receiveShadow=true; arenaProps.add(o); return o; };
  const solid=(x,z,hx,hz,h,mat,inset)=>{ add(new THREE.BoxGeometry(hx*2,h,hz*2),mat,x,h/2,z); COL.push({x,z,hx,hz,y0:gy,y1:gy+h}); PLAT.push({x,z,hx:hx-(inset||0),hz:hz-(inset||0),y1:gy+h}); };
  const deck=(x,z,hx,hz,h,mat)=>{ add(new THREE.BoxGeometry(hx*2,1.1,hz*2),mat,x,h,z); COL.push({x,z,hx,hz,y0:gy+h-.55,y1:gy+h+.55}); PLAT.push({x,z,hx,hz,y1:gy+h+.55}); };
  const col=(x,z,hx,hz,h,walk)=>{ COL.push({x,z,hx,hz,y0:gy,y1:gy+h}); if(walk) PLAT.push({x,z,hx,hz,y1:gy+h}); };
  const colR=(x,z,a,b,ry,y0,h,extra)=>{ const c=Math.cos(ry), s=Math.sin(ry), o={x,z,hx:Math.abs(c)*a+Math.abs(s)*b,hz:Math.abs(s)*a+Math.abs(c)*b,ob:{c,s,hx:a,hz:b}}; COL.push(Object.assign({y0:gy+y0,y1:gy+h},o)); PLAT.push(Object.assign({y1:gy+h},o)); };
  // rampa de terra: cunha sólida que sobe ao longo de um eixo
  const ramp=(x,z,ax,sgn,len,wid,y0,y1,mat)=>{
    const dh=y1-y0, sh=new THREE.Shape(); sh.moveTo(-len/2,-1.2); sh.lineTo(len/2,-1.2); sh.lineTo(len/2,dh); sh.lineTo(-len/2,0); sh.lineTo(-len/2,-1.2);
    const g2=new THREE.ExtrudeGeometry(sh,{depth:wid,bevelEnabled:false}).translate(0,0,-wid/2);
    if(ax==='x'){ if(sgn<0) g2.rotateY(Math.PI); } else { g2.rotateY(sgn>0?-Math.PI/2:Math.PI/2); }
    worldUV(g2,14); const o=new THREE.Mesh(g2,mat||dirtM); o.position.set(x,gy+y0,z); o.castShadow=o.receiveShadow=true; arenaProps.add(o);
    RAMPS.push({x,z,ax,sgn,hx:ax==='x'?len/2:wid/2,hz:ax==='x'?wid/2:len/2,y0:gy+y0,y1:gy+y1});
  };
  const stairs=(x,z,ax,sgn,n,rise,run,wid)=>{ for(let i=0;i<n;i++){ const h=(i+1)*rise, off=(i-(n-1)/2)*run*sgn;
      const px=ax==='x'?x+off:x, pz=ax==='x'?z:z+off, hx=ax==='x'?run/2:wid/2, hz=ax==='x'?wid/2:run/2;
      add(new THREE.BoxGeometry(hx*2,h,hz*2),concM,px,h/2,pz); COL.push({x:px,z:pz,hx,hz,y0:gy,y1:gy+h}); PLAT.push({x:px,z:pz,hx,hz,y1:gy+h}); } };
  const sandB=(x,y,z,ry)=>sandAdd(x,gy+y,z,ry||0);
  // caixas e tambores soltos viram corpos físicos (src_phys): tombam, rolam e voam com explosão
  const dyn=(L,x,y,z,ry,mat,sz,hx,h)=>{ col(x,z,hx,hx,h,true); L.push({x,y:gy+y,z,ry,mat,sz,col:COL[COL.length-1],plat:PLAT[PLAT.length-1]}); };
  const crate=(x,z,sz,ry,stack)=>{ dyn(DYS.crates,x,sz/2,z,ry,woodM,sz,sz/2+.1,sz); if(stack){ const s2=sz*.85; dyn(DYS.crates,x+rand(-.3,.3),sz+s2/2,z+rand(-.3,.3),ry+rand(-.4,.4),woodM,s2,s2/2+.1,sz+s2); } };
  const drum=(x,z)=>dyn(DYS.drums,x,1.45,z,rand(0,6),drumM,0,1,2.9);
  const pallet=(x,z,ry)=>{ for(let k=0;k<5;k++) add(new THREE.BoxGeometry(4,.12,.55),palletM,x+Math.sin(ry)*(k-2)*.8,.42,z+Math.cos(ry)*(k-2)*.8,ry); [-1.6,0,1.6].forEach(o=>add(new THREE.BoxGeometry(.4,.36,4),palletM,x+Math.cos(ry)*o,.18,z-Math.sin(ry)*o,ry)); };
  const car=(x,z,ry)=>{ const g3=new THREE.Group(); g3.position.set(x,gy,z); g3.rotation.y=ry; const b=new THREE.Mesh(new THREE.BoxGeometry(4.6,1.4,9.4),burnt); b.position.y=1.5; g3.add(b); const t=new THREE.Mesh(new THREE.BoxGeometry(4,1.3,4.6),burnt); t.position.set(0,2.8,-.5); g3.add(t);
    [[-2.2,3],[2.2,3],[-2.2,-3],[2.2,-3]].forEach(w=>{ const wh=new THREE.Mesh(new THREE.CylinderGeometry(.85,.85,.6,12).rotateZ(Math.PI/2),rust); wh.position.set(w[0],.85,w[1]); g3.add(wh); });
    g3.traverse(o=>{ if(o.isMesh){ o.castShadow=o.receiveShadow=true; } }); arenaProps.add(g3); colR(x,z,2.35,4.75,ry,0,2.25); colR(x-Math.sin(ry)*.5,z-Math.cos(ry)*.5,2.05,2.35,ry,0,3.45); };
  const container=(x,z,ry,up)=>{ const L=M(12.2),W=M(2.44),H=M(2.59), m2=contM[Math.floor(Math.random()*contM.length)];
    const c=Math.abs(Math.cos(ry)), s=Math.abs(Math.sin(ry));
    void c; void s; colR(x,z,L/2,W/2,ry,up||0,H+(up||0)); contAdd(x,gy+H/2+(up||0),z,ry,contM.indexOf(m2),COL[COL.length-1],PLAT[PLAT.length-1]); return H+(up||0); };
  const wall=(x,z,len,ax,h,gap)=>{ const n=gap?2:1;
    for(let i=0;i<n;i++){ let sub=gap?(len-gap)/2:len, off=gap?(i?1:-1)*(gap+sub)/2:0;
      { /* o muro não pode nascer dentro de casa: fica só com o maior trecho livre, e some se sobrar menos de 5 m */ const fr=t=>{ const wx=(ax==='x'?x+t:x)-CITY.x, wz=(ax==='x'?z:z+t)-CITY.z; return !inRail(wx,wz,1.5)&&!city.houses.some(h=>h.hx&&h.hz&&(wx+CITY.x<330)===(h.x+CITY.x<330)&&Math.abs(wx-h.x)<h.hx+1.7&&Math.abs(wz-h.z)<h.hz+1.7); }; let b0=0,b1=0,s0=null; for(let t=off-sub/2;t<=off+sub/2+.01;t+=.5){ if(fr(t)){ if(s0===null) s0=t; if(t-s0>b1-b0){ b0=s0; b1=t; } } else s0=null; } if(b1-b0<sub-.6){ if(b1-b0<5) continue; sub=b1-b0; off=(b0+b1)/2; } }
      const px=ax==='x'?x+off:x, pz=ax==='x'?z:z+off, hx=ax==='x'?sub/2:1.1, hz=ax==='x'?1.1:sub/2;
      col(px,pz,hx+.12,hz+.12,h+.45,true); WLIST.push({x:px,z:pz,hx,hz,h,ax,gy,o:COL[COL.length-1],p:PLAT[PLAT.length-1]}); } }; const WLIST=[];
  const tower=(x,z)=>{ // andaime de dois níveis para sniper
    const leg=new THREE.BoxGeometry(.5,15,.5); [[-4,-4],[4,-4],[-4,4],[4,4]].forEach(p=>add(leg,rust,x+p[0],7.5,z+p[1]));
    for(const h of [7.5,14.2]){ for(let i=0;i<4;i++){ const a=i*Math.PI/2; add(new THREE.BoxGeometry(8.6,.3,.3),rust,x+Math.cos(a)*4,h-3.5,z+Math.sin(a)*4,a); } }
    deck(x,z,4.6,4.6,14.2,palletM); add(new THREE.BoxGeometry(9.6,1.4,.4),rust,x,15.5,z-4.4); add(new THREE.BoxGeometry(.4,1.4,9.6),rust,x-4.4,15.5,z);
    stairs(x+8.5,z,'x',-1,11,1.32,2.1,6); };
  const sandAt=(x,z,len,rot,rows)=>{ const yy=mGroundY(x,z,ZY(x)+80)-gy, c=Math.cos(rot), s=Math.sin(rot), n=Math.max(2,Math.round(len/1.9));
    for(let row=0;row<(rows||2);row++) for(let i=0;i<n-(row%2);i++){ const t=(i-(n-1)/2+(row%2)*.5)*1.9; const px=x+c*t, pz=z-s*t;
      sandB(px,mGroundY(px,pz,ZY(px)+80)-gy+.45+row*.82,pz,rot+rand(-.1,.1)); }
    COL.push({x,z,hx:Math.abs(c)*len/2+Math.abs(s)*.9,hz:Math.abs(s)*len/2+Math.abs(c)*.9,y0:gy+yy,y1:gy+yy+.82*(rows||2)}); };
  const crateAt=(x,z,sz)=>{ const yy=mGroundY(x,z,ZY(x)+80)-gy; add(new THREE.BoxGeometry(sz,sz,sz),woodM,x,yy+sz/2,z,rand(0,6)); COL.push({x,z,hx:sz/2+.1,hz:sz/2+.1,y0:gy+yy,y1:gy+yy+sz}); PLAT.push({x,z,hx:sz/2,hz:sz/2,y1:gy+yy+sz}); };
  // ---------------- o morro: terraços, rampas e escada ----------------
  const hill=(cx,cz,top,tiers,ramps)=>{
    for(let i=0;i<tiers.length;i++){ const t=tiers[i]; solid(cx+(t[4]||0),cz+(t[5]||0),t[0],t[1],top*t[2],i===tiers.length-1?dirtM:rockM,.6); }
    ramps.forEach(r=>ramp(cx+r[0],cz+r[1],r[2],r[3],r[4],r[5],0,top*(r[6]||1)));
    for(let i=0;i<14;i++){ const a=i/14*6.283, rr=tiers[0][0]*1.08; const s2=1.4+Math.random()*2.4; add(new THREE.IcosahedronGeometry(s2,0),rockM,cx+Math.cos(a)*rr+rand(-3,3),s2*.5,cz+Math.sin(a)*(tiers[0][1]*1.08)+rand(-3,3),rand(0,6)); }
  };
  SITES.forEach((st,si)=>{ if(LIVE.mission==='apg'||st.flat) return; /* na Operação Apagão não existem o morro de terraços nem a plataforma: no lugar do morro fica a usina */ const X=CITY.x+st.x, Z=CITY.z+st.z, TOP=st.y;
    if(si===0){
      hill(X,Z,TOP,[[34,30,.3],[27,24,.62],[20,17,1]],[[-46,6,'x',1,56,13],[46,-8,'x',-1,56,13],[4,40,'z',-1,50,11]]);
      stairs(X-4,Z-28,'z',1,10,TOP/10,2.4,9);
      // cobertura nas subidas
      [[-28,12],[-14,2],[30,-14],[18,-2],[6,30],[4,18]].forEach((q,qi)=>sandAt(X+q[0],Z+q[1],qi%2?8:11,qi%2?0:Math.PI/2,2));
      [[-24,-4],[26,8],[-6,26]].forEach(q=>crateAt(X+q[0],Z+q[1],3.4));
      [[13,2,9,Math.PI/2],[-12,-6,8,Math.PI/2+.3],[2,13,10,0]].forEach(q=>{ const bx=X+q[0], bz=Z+q[1]; const c=Math.cos(q[3]), s=Math.sin(q[3]);
        for(let row=0;row<2;row++) for(let i=0;i<Math.round(q[2]/1.9)-(row%2);i++){ const t=(i-(Math.round(q[2]/1.9)-1)/2+(row%2)*.5)*1.9; sandB(bx+c*t,TOP+.45+row*.82,bz-s*t,q[3]+rand(-.1,.1)); }
        COL.push({x:bx,z:bz,hx:Math.abs(c)*q[2]/2+Math.abs(s)*.8,hz:Math.abs(s)*q[2]/2+Math.abs(c)*.8,y0:gy+TOP,y1:gy+TOP+1.64}); });
      [[-9,9],[10,-11]].forEach(q=>{ add(new THREE.BoxGeometry(3.4,3.4,3.4),woodM,X+q[0],TOP+1.7,Z+q[1],rand(-.3,.3)); col(X+q[0],Z+q[1],1.8,1.8,TOP+3.4,true); });
      container(X+30,Z+26,.5); container(X+30,Z+26,.5,M(2.59));
      wall(X-30,Z+26,40,'x',6.5,9); drum(X-24,Z+16); drum(X-22,Z+18.4); car(X+40,Z-26,-.4); pallet(X-18,Z-24,.4);
    } else {
      // plataforma de concreto com escada, rampa e andaime
      solid(X,Z,17,14,TOP,concM,.5);
      stairs(X+22,Z,'x',-1,8,TOP/8,2.6,8); ramp(X-41,Z+4,'x',1,52,13,0,TOP);
      [[-16,10],[-26,4],[22,-7]].forEach((q,qi)=>sandAt(X+q[0],Z+q[1],qi===1?9:8,qi?Math.PI/2:0,2));
      crateAt(X-12,Z+4,3.2);
      [[0,12,16,0],[-15,0,12,Math.PI/2]].forEach(q=>{ const bx=X+q[0], bz=Z+q[1], c=Math.cos(q[3]), s=Math.sin(q[3]);
        for(let i=0;i<Math.round(q[2]/1.9);i++){ const t=(i-(Math.round(q[2]/1.9)-1)/2)*1.9; sandB(bx+c*t,TOP+.45,bz-s*t,q[3]); }
        COL.push({x:bx,z:bz,hx:Math.abs(c)*q[2]/2+Math.abs(s)*.8,hz:Math.abs(s)*q[2]/2+Math.abs(c)*.8,y0:gy+TOP,y1:gy+TOP+.82}); });
      crate(X+6,Z-8,3.4,.2,false); crate(X-7,Z-9,3.4,-.3,false);
      tower(X-34,Z-20); container(X+26,Z+22,1.2); wall(X+4,Z+30,44,'x',6.5,10);
      drum(X+14,Z+10); drum(X+16,Z+12.4); car(X-30,Z+24,.7); pallet(X+20,Z-16,.1);
    }
    { const lt=texCanvas(256,256,(g)=>{ g.clearRect(0,0,256,256); g.strokeStyle='rgba(255,210,60,.85)'; g.lineWidth=10; g.setLineDash([26,14]); g.strokeRect(14,14,228,228); g.setLineDash([]); g.fillStyle='rgba(255,210,60,.9)'; g.font='bold 170px sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(si?'B':'A',128,138); });
      const dm=new THREE.Mesh(new THREE.PlaneGeometry(24,24),new THREE.MeshBasicMaterial({map:lt,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3})); dm.rotation.x=-Math.PI/2; dm.position.set(X,gy+TOP+.62,Z); arenaProps.add(dm); }
  });
  // anel de cobertura para quem ataca o alto
  SITES.forEach((st,si)=>{ const X=CITY.x+st.x, Z=CITY.z+st.z, seed=si*17+3;
    for(let i=0;i<48;i++){ const a=(i/48)*6.283+seed, d=36+((i*37)%6)*9+((i*13)%7)*3;
      const x=X+Math.cos(a)*d, z=Z+Math.sin(a)*d;
      if(Math.hypot(x-CITY.x,z-CITY.z)>240) continue; if(Math.abs(x-CITY.x-USINA.x+4)<52&&Math.abs(z-CITY.z-USINA.z-3)<43) continue; if(onStreet(x-CITY.x,z-CITY.z,2.5)) continue; /* nada no meio da rua */ /* nada de saco de areia e caixa dentro do pátio da usina */
      if(COL.some(o=>o.y1>gy+2&&Math.abs(x-o.x)<o.hx+5&&Math.abs(z-o.z)<o.hz+5)) continue;
      if(RAMPS.some(r2=>Math.abs(x-r2.x)<r2.hx+7&&Math.abs(z-r2.z)<r2.hz+7)) continue;
      if(SITES.some(s2=>Math.hypot(x-CITY.x-s2.x,z-CITY.z-s2.z)<30)) continue;
      const kind=i%4;
      if(kind===0){ for(let row=0;row<2;row++) for(let k=0;k<5-(row%2);k++){ const t=(k-2+(row%2)*.5)*1.9; sandB(x+Math.cos(a+1.57)*t,.45+row*.82,z-Math.sin(a+1.57)*t,a+1.57); } col(x,z,4.8,4.8,1.64); }
      else if(kind===1) crate(x,z,3.4,a,i%3===0);
      else if(kind===2){ drum(x,z); drum(x+2.2,z+1.4); drum(x+1,z+3); }
      else wall(x,z,16,Math.abs(Math.cos(a))>.5?'z':'x',5.2,0);
    }
    // uma cobertura logo na base de cada rampa/escada, fora do caminho, pra quem chega não ficar exposto parado
    RAMPS.forEach(r=>{ if(Math.hypot(r.x-X,r.z-Z)>95) return; const bx=r.x+(r.x>X?10:-10), bz=r.z+(r.z>Z?10:-10); if(!COL.some(o=>Math.hypot(bx-o.x,bz-o.z)<o.hx+6)) drum(bx,bz); });
  });
  // cidade mais fechada: segundo anel de contêineres e muros altos em volta de cada ponto e uma rua cheia de cobertura entre os dois
  const freeBig=(x,z,m)=>Math.hypot(x-CITY.x,z-CITY.z)<232&&!COL.some(o=>o.y1>gy+1.5&&Math.abs(x-o.x)<o.hx+m&&Math.abs(z-o.z)<o.hz+m)&&!RAMPS.some(r2=>Math.abs(x-r2.x)<r2.hx+10&&Math.abs(z-r2.z)<r2.hz+10)&&!SITES.some(s2=>Math.hypot(x-CITY.x-s2.x,z-CITY.z-s2.z)<40);
  if(R.stage==='live') SITES.forEach((st,si)=>{ const X=CITY.x+st.x, Z=CITY.z+st.z;
    for(let i=0;i<26;i++){ const a=(i/26)*6.283+si*.7, d=72+(i%4)*13, x=X+Math.cos(a)*d, z=Z+Math.sin(a)*d; if(!freeBig(x,z,9)) continue; if(Math.abs(x-CITY.x-USINA.x+4)<56&&Math.abs(z-CITY.z-USINA.z-3)<47) continue; if(onStreet(x-CITY.x,z-CITY.z,9)) continue;
      if(i%2===0) container(x,z,a+1.57); else wall(x,z,22,Math.abs(Math.cos(a))>.5?'z':'x',6.8,i%4===1?6:0); } });
  if(R.stage==='live'){ const A=SITES[0], B=SITES[1]; for(let k=1;k<9;k++){ const t=k/9, x=CITY.x+A.x+(B.x-A.x)*t, z=CITY.z+A.z+(B.z-A.z)*t, nx=-(B.z-A.z), nz=(B.x-A.x), L=Math.hypot(nx,nz), side=(k%2?1:-1)*rand(12,22);
      const px=x+nx/L*side, pz=z+nz/L*side; if(!freeBig(px,pz,7)) continue; if(Math.abs(px-CITY.x-USINA.x+4)<56&&Math.abs(pz-CITY.z-USINA.z-3)<47) continue; if(onStreet(px-CITY.x,pz-CITY.z,6)) continue; if(k%3===0) container(px,pz,Math.atan2(B.x-A.x,B.z-A.z)); else if(k%3===1) wall(px,pz,14,Math.abs(nx)>Math.abs(nz)?'z':'x',5.6,0); else { crate(px,pz,3.6,rand(0,6),true); crate(px+4,pz+1,3.2,rand(0,6),false); } } }
  // trincheiras e muros no caminho entre os pontos
  const freeSpot=(x,z)=>!RAMPS.some(r2=>Math.abs(x-r2.x)<r2.hx+8&&Math.abs(z-r2.z)<r2.hz+8)&&!SITES.some(s2=>Math.hypot(x-CITY.x-s2.x,z-CITY.z-s2.z)<34);
  if(freeSpot(CITY.x+44,CITY.z-32)) wall(CITY.x+44,CITY.z-32,34,'z',6.5,8);
  if(freeSpot(CITY.x-26,CITY.z-44)) wall(CITY.x-26,CITY.z-44,30,'x',6.5,7);
  [[-60,16,.3],[96,-78,1.9],[20,54,-.6]].forEach((q,i)=>{ if(!freeSpot(CITY.x+q[0],CITY.z+q[1])) return; container(CITY.x+q[0],CITY.z+q[1],q[2]);
    if(i===0) container(CITY.x+q[0],CITY.z+q[1],q[2]+.12,M(2.59)); });  /* uma pilha de dois: cobertura alta e subida */
  for(let i=0;i<12;i++){ const a=i/12*6.283+.4, d=108+Math.random()*68; const x=CITY.x+Math.cos(a)*d, z=CITY.z+Math.sin(a)*d; if(Math.abs(x-CITY.x)<14&&Math.abs(z-CITY.z)<14) continue;
    if(RAMPS.some(r2=>Math.abs(x-r2.x)<r2.hx+7&&Math.abs(z-r2.z)<r2.hz+7)) continue; if(Math.abs(x-CITY.x-USINA.x+4)<56&&Math.abs(z-CITY.z-USINA.z-3)<47) continue; if(onStreet(x-CITY.x,z-CITY.z,4)) continue; crate(x,z,3.4,rand(0,6),Math.random()<.5); if(Math.random()<.6){ drum(x+5,z+2); drum(x+6.6,z+4); } }
  setTimeout(contactShade,0);
  // centenas de peças paradas viram poucas malhas (uma por material): muito menos chamadas de desenho
  arenaProps.updateMatrixWorld(true); mergeJointMeshes(arenaProps); wallBuild(WLIST,concM); sandBuild(sandM); contBuild(contM);
}

/* ---------- capim e flores no chão da cidade: tufos instanciados por célula, balançam com o vento e somem suavemente de longe ---------- */
let CGRASS=null;
function cityGrass(){ if(CGRASS||typeof vpaint!=='function') return; CGRASS=[]; const r=mulberry(4242), L=[];
  const blade=(a,h,w,lean,c0,c1)=>{ const g=new THREE.BufferGeometry(), ca=Math.cos(a), sa=Math.sin(a), px=-sa*w, pz=ca*w, dx=ca*lean, dz=sa*lean, ox=ca*.10, oz=sa*.10; const P=[ox-px,-.1,oz-pz, ox+px,-.1,oz+pz, ox+dx*.45+px*.6,h*.6,oz+dz*.45+pz*.6,  ox-px,-.1,oz-pz, ox+dx*.45+px*.6,h*.6,oz+dz*.45+pz*.6, ox+dx*.45-px*.6,h*.6,oz+dz*.45-pz*.6, ox+dx*.45-px*.6,h*.6,oz+dz*.45-pz*.6, ox+dx*.45+px*.6,h*.6,oz+dz*.45+pz*.6, ox+dx,h,oz+dz]; const A=new THREE.Color(c0), B=new THREE.Color(c1), C=[]; [0,0,.6,0,.6,.6,.6,.6,1].forEach(t=>{ C.push(A.r+(B.r-A.r)*t,A.g+(B.g-A.g)*t,A.b+(B.b-A.b)*t); }); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(new Array(27).fill(0).map((_,i)=>i%3===1?1:0),3)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); return g; };
  for(let i=0;i<8;i++) L.push(blade(i*2.399,.75+r()*.75,.075+r()*.035,.22+r()*.40,0x4a6c28,i%3?0x83a048:0xa6a862)); const tuft=vmerge(L);
  const F=[]; for(let i=0;i<4;i++) F.push(blade(i*2.399+.4,.9+r()*.5,.035,.18+r()*.2,0x3f6a1c,0x7fae32)); const flower=c=>{ const Q=F.map(g=>g.clone()); for(let i=0;i<3;i++){ const a=i*2.1,x=Math.cos(a)*.28,z=Math.sin(a)*.28,h=.95+i*.18; for(let k=0;k<5;k++){ const b=k*1.2566; Q.push(vpaint(new THREE.SphereGeometry(.085,5,4).scale(1,.4,1).translate(x+Math.cos(b)*.10,h,z+Math.sin(b)*.10),c)); } Q.push(vpaint(new THREE.SphereGeometry(.06,5,4).translate(x,h+.03,z),0xf4c531)); } return vmerge(Q); };
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,side:THREE.DoubleSide}); mat.onBeforeCompile=sh=>{ sh.uniforms.gT=gU.t; sh.vertexShader='uniform float gT;\n'+sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position; { vec3 wp0=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz; float gd=distance(wp0,cameraPosition); transformed*=1.-smoothstep(95.,150.,gd); float gw=sin(gT*1.9+wp0.x*.16+wp0.z*.11)*.10+sin(gT*4.3+wp0.x*.7)*.035; transformed.x+=gw*position.y*position.y; }'); }; mat.customProgramCacheKey=()=>'cgrass';
  const types=[tuft,flower(0xf7f3ea),flower(0xe8503a),flower(0xf2c230),flower(0x9a78e0)], cells=new Map(), M=new THREE.Matrix4(), q=new Q(), S=new V3(), P=new V3();
  const free=(x,z)=>{ const lx=x-CITY.x, lz=z-CITY.z; if(Math.abs(lx)<10.5||Math.abs(lz)<10.5||lx*lx+lz*lz<52*52||onStreet(lx,lz,2.6)) return false; for(const o of COL) if(Math.abs(x-o.x)<o.hx+.5&&Math.abs(z-o.z)<o.hz+.5) return false; for(const o of RAMPS) if(Math.abs(x-o.x)<o.hx+.5&&Math.abs(z-o.z)<o.hz+.5) return false; return true; };
  const put=(x,z,t,s)=>{ if(!free(x,z)) return; const cs=t?240:120, k=Math.floor((x-CITY.x+240)/cs)+'_'+Math.floor((z-CITY.z+240)/cs)+'_'+t; let c=cells.get(k); if(!c) cells.set(k,c={t,L:[],x:0,z:0}); c.L.push([x,z,s,r()*6.28]); };
  const N=5600; for(let i=0;i<N;i++){ const a=r()*6.283, d=Math.sqrt(r())*236, x=CITY.x+Math.cos(a)*d, z=CITY.z+Math.sin(a)*d, n=3+Math.floor(r()*6), sp=1.2+r()*3.2, fl=r()<.10?1+Math.floor(r()*4):0; for(let k=0;k<n;k++){ const b=r()*6.283, e=Math.sqrt(r())*sp; put(x+Math.cos(b)*e,z+Math.sin(b)*e,fl&&k%2?fl:0,.75+r()*.75); } }
  // moitas encostadas nos muros e caixas
  COL.forEach(o=>{ const per=Math.min(26,Math.floor((o.hx+o.hz)*.9)); for(let i=0;i<per;i++){ const s=Math.floor(r()*4), u=r()*2-1, e=.55+r()*.7; const x=s<2?o.x+(s?1:-1)*(o.hx+e):o.x+u*o.hx, z=s<2?o.z+u*o.hz:o.z+(s===2?1:-1)*(o.hz+e); if(Math.hypot(x-CITY.x,z-CITY.z)<236) put(x,z,0,.8+r()*.9); } });
  cells.forEach(c=>{ const m=new THREE.InstancedMesh(types[c.t],mat,c.L.length); let sx=0,sz=0; c.L.forEach((e,i)=>{ P.set(e[0],Math.max(ZY(e[0]),terrainH(e[0],e[1]))+.55,e[1]); sx+=e[0]; sz+=e[1]; q.setFromAxisAngle(AY,e[3]); S.set(e[2]*.80,e[2]*(c.t?.80:.58),e[2]*.80); m.setMatrixAt(i,M.compose(P,q,S)); }); m.receiveShadow=true; m.frustumCulled=false; scene.add(m); CGRASS.push(m); VEG.push({x:sx/c.L.length,z:sz/c.L.length,hi:m,lo:null,near:c.t?325:240,far:0}); }); }

/* sombra de contato: escurece o chão encostado em prédio, muro, contêiner e caixa — sem ela tudo parece colado por cima do gramado */
let CSHD=null; function clearGreens(){ if(!city.greens) return; const M=new THREE.Matrix4(), Z=new THREE.Matrix4().makeScale(0,0,0); city.greens.forEach((im,q)=>{ const r=q===0?.6:q===1?2.4:1.6; let ch=false; for(let i=0;i<im.count;i++){ im.getMatrixAt(i,M); const x=CITY.x+M.elements[12], z=CITY.z+M.elements[14]; if(COL.some(o=>!o.house&&!o.dyn&&!o.r&&o.y0<ZY(o.x)+2&&o.y1>ZY(o.x)+1.5&&Math.abs(x-o.x)<o.hx+r&&Math.abs(z-o.z)<o.hz+r&&mvBox(x,z,r,o))||RAMPS.some(o=>Math.abs(x-o.x)<o.hx+r&&Math.abs(z-o.z)<o.hz+r)){ im.setMatrixAt(i,Z); ch=true; for(let k=COL.length-1;k>=0;k--) if(COL[k].r&&Math.hypot(COL[k].x-x,COL[k].z-z)<.3) COL.splice(k,1); } } if(ch) im.instanceMatrix.needsUpdate=true; }); CGR.n=-1; MGR.n=-1; }
function contactShade(){ if(CSHD) return; clearGreens(); const P=[],C=[], y0=CITY.y+.60; const ring=(x,z,c,s,hx,hz,w,a)=>{ const wp=(lx,lz)=>[x+lx*c+lz*s,y0,z-lx*s+lz*c], I=[[-hx,-hz],[hx,-hz],[hx,hz],[-hx,hz]], O=[[-hx-w,-hz-w],[hx+w,-hz-w],[hx+w,hz+w],[-hx-w,hz+w]]; for(let i=0;i<4;i++){ const j=(i+1)%4, a0=wp(...I[i]),a1=wp(...I[j]),b0=wp(...O[i]),b1=wp(...O[j]); [[a0,a],[b0,0],[b1,0],[a0,a],[b1,0],[a1,a]].forEach(q=>{ P.push(...q[0]); C.push(0,0,0,q[1]); }); } };
  for(const o of COL){ if(o.dyn||o.stub||o.y0>ZY(o.x)+1.5||o.y1<ZY(o.x)+1.4) continue; const b=o.ob; ring(o.x,o.z,b?b.c:1,b?b.s:0,(b?b.hx:o.hx)-.15,(b?b.hz:o.hz)-.15,o.house?(o.house.tower?5:3.4):o.r?1.1:2.2,o.house?.62:.55); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,4)); CSHD=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x000000,vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,fog:false})); CSHD.renderOrder=1; CSHD.frustumCulled=false; scene.add(CSHD); }
