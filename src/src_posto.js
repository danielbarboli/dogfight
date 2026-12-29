/* ================= POSTO DE GASOLINA: pega fogo, explode em cadeia e deixa cratera =================
   Quatro bombas, cobertura, loja e o tanque enterrado. Um tiro numa bomba vaza e acende; o fogo corre pelo
   chão até a bomba do lado; a cobertura desaba; no fim o tanque leva tudo. */
const PST={L:[],built:false,hit:null,mat:null,V:Array.from({length:4},()=>new V3())};
const pstMat=()=>PST.mat||(PST.mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.18}));
const pstPerto=(x,z)=>PST.L.some(S=>Math.abs(S.x-x)<46&&Math.abs(S.z-z)<46);
const pstGY=(x,z)=>{ const f=flatY(x,z); return f!==null?f:Math.max(0,terrainH(x,z)); };

/* ---------- onde cabe um posto: beira da estrada, na saída da cidade (posto não é coisa de quarteirão) ---------- */
function pstSpot(usados,alvo){
  let melhor=null, md=1e9; const P=ROAD.P; if(!P||!P.length) return null;
  for(let i=0;i<P.length;i+=3){ const p=P[i], d=Math.hypot(p.x-CITY.x,p.z-CITY.z);
    if(d<245||d>620) continue;
    for(const sg of [1,-1]){ const x=p.x-p.tz*sg*21, z=p.z+p.tx*sg*21, h0=terrainH(x,z);
      if(h0<3) continue;
      let ok=true;
      for(let a=0;a<6.28&&ok;a+=.6) for(const r of [9,16]) if(Math.abs(terrainH(x+Math.cos(a)*r,z+Math.sin(a)*r)-h0)>2.2){ ok=false; break; }
      if(!ok||roadNear(x,z).d<13) continue;
      for(const o of XCOL){ if(o.dyn) continue; if(Math.abs(o.x-x)<o.hx+17&&Math.abs(o.z-z)<o.hz+17&&o.y1>h0+.8){ ok=false; break; } }
      if(!ok) continue;
      for(const h of city.houses){ if(Math.abs(CITY.x+h.x-x)<(h.hx||6)+22&&Math.abs(CITY.z+h.z-z)<(h.hz||6)+22){ ok=false; break; } }
      if(!ok) continue;
      for(const t of (city.trunks||[])){ if(Math.abs(CITY.x+t[0]-x)<16&&Math.abs(CITY.z+t[1]-z)<16){ ok=false; break; } }
      if(!ok) continue;
      if(usados.some(u=>Math.hypot(u[0]-x,u[1]-z)<200)) continue;
      const nota=Math.abs(d-(alvo||300)); if(nota<md){ md=nota; melhor=[x,z,Math.atan2(p.x-x,p.z-z)]; } } }
  return melhor; }

/* ---------- desenho ---------- */
function pstBuild(){
  if(PST.built||!city||!city.houses||!city.houses.length) return; PST.built=true;
  const usados=[];
  for(let n=0;n<2;n++){
    const sp=pstSpot(usados,n?470:300); if(!sp) break; usados.push(sp);
    const x=sp[0], z=sp[1], ang=sp[2], gy=pstGY(x,z);
    const S={x,z,gy,ang,pumps:[],boom:0,t:0,dead:false,tankFuse:0,cob:null,cobT:0,loja:null,g:new THREE.Group()};
    S.g.position.set(x,gy,z); S.g.rotation.y=ang; scene.add(S.g);
    const L=[], bx=(...a)=>L.push(vbox(...a)), CZ=0xcdc9c0, VD=0x1d6b4f, BR=0xd8d4cc;
    bx(26,2.6,20,0,-1.05,0,0x8d8880); bx(27,.5,21,0,.25,0,0x6d6a66); bx(27.5,.22,21.5,0,.09,0,0xb4b0a8);   // asfalto do pátio com meio-fio claro
    for(const px of [-3.5,0,3.5]) bx(.22,.06,13,px,.53,2.4,0xe8e4d8);    // faixas pintadas
    bx(26,.06,.3,0,.53,-9.6,0xe0b23a);
    bx(6,.26,.6,-10.5,.6,10.4,CZ); bx(6,.26,.6,10.5,.6,10.4,CZ);    // meio-fio com entrada no meio
    bx(27,.26,.6,0,.6,-10.4,CZ); bx(.6,.26,21,13.4,.6,0,CZ);
    bx(15,.5,10,0,.25,15,0x6d6a66); bx(15,2.2,10,0,-.9,15,0x8d8880);  // entrada até a pista
    /* loja */
    const lw=10.5, lh=4.2, ld=7;
    bx(lw,lh,ld,0,.62+lh/2,-7.6,BR); bx(lw+.9,.45,ld+.9,0,.62+lh+.2,-7.6,VD);
    bx(lw-1.6,2.3,.25,0,.62+1.9,-4.2,0x2a4a5e); bx(1.3,2.6,.3,-3.6,.62+1.3,-4.15,0x8a8c90);
    /* cobertura */
    const cob=[], cbx=(...a)=>cob.push(vbox(...a));
    cbx(20,.62,13,0,6.3,3.4,0xf2efe8); cbx(20.2,.34,13.2,0,5.86,3.4,VD); cbx(19.4,.12,12.4,0,5.66,3.4,0xfbf9f2);
    for(const px of [-8.2,8.2]) for(const pz of [-1.6,8.4]) cob.push(vcyl(.46,.46,5.3,10,'y',px,3.25,pz,CZ));
    /* bombas */
    const PX=[-5.2,-1.8,1.8,5.2];
    PX.forEach((px,i)=>{
      bx(2.8,.32,4.6,px,.78,3.4,0x8f8b84);
      bx(1.15,2.0,1.35,px,1.94,3.4,0xe9e6e0); bx(1.2,.5,1.4,px,2.69,3.4,VD); bx(1.25,.18,1.45,px,.98,3.4,0x3b3e43);
      bx(.8,.52,.12,px,2.34,4.08,0x15202a); bx(.18,.95,.18,px+.74,2.1,3.4,0x3a3d42); bx(.1,.1,.75,px+.74,2.5,3.9,0x23262a);
      S.pumps.push({i,lx:px,lz:3.4,hp:55,fire:0,dead:false,
        col:xbox(x+Math.cos(ang)*px-Math.sin(ang)*3.4,z+Math.sin(ang)*px+Math.cos(ang)*3.4,1.15,1.15,gy,gy+2.3,{noplat:true})});
      S.pumps[i].col.pst=S; S.pumps[i].col.pump=i; });
    /* placa de preço */
    cob.length&&0; L.push(vcyl(.3,.3,8,8,'y',-11.6,4.3,9.6,0x6e727a));
    bx(4.4,2.8,.4,-11.6,9.2,9.6,BR); bx(3.8,1.2,.54,-11.6,9.6,9.6,VD); bx(3.2,.8,.54,-11.6,8.4,9.6,0x1d2127);
    /* tampa do tanque */
    L.push(vcyl(.78,.78,.18,14,'y',8.5,.72,-2,0xe0b23a), vcyl(.78,.78,.18,14,'y',10.6,.72,-2,0xe0b23a));
    const m=new THREE.Mesh(vmerge(L),pstMat()); m.castShadow=m.receiveShadow=true; S.g.add(m); S.base=m;
    const mc=new THREE.Mesh(vmerge(cob),pstMat()); mc.castShadow=mc.receiveShadow=true; S.g.add(mc); S.cob=mc;
    /* paredes sólidas: loja, colunas e placa */
    const rot=(px,pz)=>[x+Math.cos(ang)*px-Math.sin(ang)*pz,z+Math.sin(ang)*px+Math.cos(ang)*pz];
    { const [cx,cz]=rot(0,-7.6); S.lojaCol=xbox(cx,cz,lw/2,ld/2,gy,gy+lh+.62,{ang}); S.lojaCol.pst=S; }
    S.colCols=[]; for(const px of [-8.2,8.2]) for(const pz of [-1.6,8.4]){ const [cx,cz]=rot(px,pz); const o=xbox(cx,cz,.58,.58,gy,gy+5.9,{noplat:true}); o.pst=S; S.colCols.push(o); }
    { const [cx,cz]=rot(0,3.4); S.cobCol=xbox(cx,cz,10,6.5,gy+5.9,gy+7.1,{ang}); S.cobCol.pst=S; }
    { const [cx,cz]=rot(0,0); S.patio=xbox(cx,cz,15.5,12,gy,gy+.62,{ang}); }
    S.tank={x:x+Math.cos(ang)*9.5-Math.sin(ang)*(-2),z:z+Math.sin(ang)*9.5+Math.cos(ang)*(-2)};
    PST.L.push(S); }
}
/* ---------- consulta e dano ---------- */
function pstAt(p,r){ for(const S of PST.L){ if(S.dead) continue; if(Math.abs(p.x-S.x)>26||Math.abs(p.z-S.z)>26) continue; } return null; }
function pstPumpPos(S,q,out){ const c=Math.cos(S.ang), s=Math.sin(S.ang); return out.set(S.x+c*q.lx-s*q.lz,S.gy+1.9,S.z+s*q.lx+c*q.lz); }
function pstHurt(S,i,dmg,at,by){
  const q=S.pumps[i]; if(!q||q.dead||S.dead) return;
  if(at) for(let k=0;k<3;k++) pSpark(at.x,at.y,at.z,18);
  if(q.fire) return; q.hp-=dmg; if(q.hp>0) return; pstLight(S,i,rand(.6,1.1),by); }
function pstLight(S,i,fuse,by){
  const q=S.pumps[i]; if(!q||q.dead||q.fire||S.dead) return;
  q.fire=time; q.fuse=fuse; q.by=by||null;
  const p=pstPumpPos(S,q,PST.V[0]); fireAdd&&fireAdd(p.x,p.z,2.2);
  if(AC&&!muted) noise(Math.min(.2,att(p)*.7),.5,900,.7,'lowpass',1200);
  if(!S.aviso&&camera.position.distanceTo(p)<420){ S.aviso=1; alertMsg('<span class="bigcall">VAZAMENTO NO POSTO</span><br>vai explodir'); } }
function pstBoom(S,i){
  const q=S.pumps[i]; if(!q||q.dead) return; q.dead=true; q.fire=0; S.boom++;
  const p=pstPumpPos(S,q,PST.V[0]); q.col.y1=-1e9;
  explode(p.clone(),.95); physBlast(p,.8); if(blastHurt) blastHurt(p,13,55,q.by);
  for(let k=0;k<16;k++) fireS.add(p.x,p.y,p.z,rand(-13,13),rand(4,19),rand(-13,13),rand(.7,1.5),1.5,2.6,[1,.95,.6],[1,.4,.1],.9,-3,1.2);
  fireAdd&&fireAdd(p.x,p.z,3);
  /* a poça corre para o lado: a bomba vizinha pega em seguida */
  for(const o of S.pumps){ if(o.dead||o.fire) continue; const d=Math.abs(o.lx-q.lx); if(d<4.2) pstLight(S,o.i,rand(.7,1.3)+d*.12,q.by); }
  if(S.boom>=2&&!S.cobT) S.cobT=time;                       // cobertura começa a ceder
  if(S.boom>=3&&!S.tankFuse) S.tankFuse=time+rand(1.2,2.2); // o tanque é o fim
  if(S.pumps.every(o=>o.dead)&&!S.tankFuse) S.tankFuse=time+rand(.8,1.6); }
function pstTank(S){
  if(S.dead) return; S.dead=true; const p=new V3(S.tank.x,S.gy+.6,S.tank.z);
  explode(p.clone(),2.4); physBlast(p,2.1); if(blastHurt) blastHurt(p,34,160,null);
  if(typeof crater==='function') crater(p.x,p.z,9);
  for(let k=0;k<70;k++) fireS.add(p.x,p.y+1,p.z,rand(-30,30),rand(6,44),rand(-30,30),rand(1,2.4),2.4,4.2,[1,.96,.68],[.9,.3,.08],.95,-4,1.6);
  for(let k=0;k<26;k++) smokeS.add(p.x+rand(-7,7),p.y+rand(0,7),p.z+rand(-7,7),rand(-7,7),rand(6,18),rand(-7,7),rand(2,4),3.4,16,[.22,.2,.19],[.42,.4,.38],.85,-1.2,2.4);
  for(let a=0;a<6.28;a+=.78) fireAdd&&fireAdd(p.x+Math.cos(a)*rand(4,11),p.z+Math.sin(a)*rand(4,11),3.2);
  /* loja e cobertura viram escombro */
  if(S.loja!==null){ S.lojaCol.y1=-1e9; } S.colCols.forEach(o=>o.y1=-1e9); S.cobCol.y1=-1e9;
  S.pumps.forEach(o=>{ o.dead=true; o.col.y1=-1e9; });
  S.cobT=S.cobT||time; S.queda=1;
  shake+=1.1; if(camera.position.distanceTo(p)<700) alertMsg('<span class="bigcall">O POSTO EXPLODIU</span>'); }
/* ---------- bala: o trajeto do projétil é testado contra a bomba antes de ele se mexer ---------- */
function pstBalas(dt){
  if(!PST.L.length||typeof bullets==='undefined'||!bullets.length) return;
  const d=PST.V[2];
  for(const b of bullets){ if(!b||!b.pos||!b.vel) continue; const sp=b.vel.length(); if(sp<1) continue;
    for(const S of PST.L){ if(S.dead) continue;
      if(Math.abs(b.pos.x-S.x)>60||Math.abs(b.pos.z-S.z)>60||b.pos.y>S.gy+14) continue;
      d.copy(b.vel).multiplyScalar(1/sp);
      for(const q of S.pumps){ if(q.dead||q.fire) continue;
        const t=rayBox(b.pos,d,q.col,sp*dt+.6);
        if(t>=0){ PST.V[3].copy(b.pos).addScaledVector(d,t); pstHurt(S,q.i,Math.max(3,(b.dmg||5)*(b.rk?6:1)),PST.V[3],b.owner); break; } } } } }
/* ---------- tique ---------- */
function pstTick(dt){
  if(PST.hook&&!PST.hooked) PST.hook();
  if(!PST.L.length) return;
  for(const S of PST.L){
    for(const q of S.pumps){ if(!q.fire||q.dead) continue;
      const p=pstPumpPos(S,q,PST.V[0]);
      if(Math.random()<dt*34) pFire(p.x+rand(-.6,.6),p.y+rand(0,1.4),p.z+rand(-.6,.6),rand(.8,1.5),5);
      if(Math.random()<dt*10) smokeS.add(p.x,p.y+1.6,p.z,rand(-1,1),rand(3,7),rand(-1,1),rand(.8,1.5),1.8,7,[.3,.28,.27],[.5,.48,.46],.7,-1,1.3);
      q.fuse-=dt; if(q.fuse<=0) pstBoom(S,q.i); }
    /* cobertura desabando */
    if(S.cobT&&S.cob){ const t=Math.min(1,(time-S.cobT)/1.5);
      S.cob.position.y=-t*4.6; S.cob.rotation.z=t*.26; S.cob.rotation.x=t*.1;
      if(t<1&&Math.random()<dt*22) smokeS.add(S.x+rand(-9,9),S.gy+rand(0,4),S.z+rand(-7,7),rand(-2,2),rand(1,4),rand(-2,2),rand(1,2),2,7,[.62,.6,.57],[.75,.73,.7],.5,-1,1.1);
      if(t>=1&&!S.cobOk){ S.cobOk=1; S.cobCol.y1=-1e9; if(sfx.crunch) sfx.crunch(new V3(S.x,S.gy,S.z)); } }
    if(S.tankFuse&&time>=S.tankFuse) pstTank(S);
    if(S.dead&&S.queda){ S.queda=0; if(S.base){ /* a loja cai junto */ } } }
}
/* ---------- ligações ---------- */
{ const b0=buildCol; buildCol=function(){ if(!COL.length) try{ pstBuild(); }catch(e){ if(!PST.err){ PST.err=1; console.error('posto',e); } } b0(); }; /* antes do buildCol: é lá que o XCOL vira parede */
  const t0=physTick; physTick=function(dt){ if(dt>0&&R.stage==='live') try{ pstBalas(Math.min(dt,.05)); }catch(e){ if(!PST.err3){ PST.err3=1; console.error('posto bala',e); } } t0(dt); if(dt>0&&R.stage==='live') try{ pstTick(Math.min(dt,.05)); }catch(e){ if(!PST.err2){ PST.err2=1; console.error('posto tique',e); } } };
  /* explosão perto: acende as bombas que pegou */
  const pb0=physBlast; physBlast=function(p,sc,by){ const r=pb0.apply(this,arguments); if(!(sc>=.25)) return r;
    for(const S of PST.L){ if(S.dead) continue; if(Math.abs(p.x-S.x)>40||Math.abs(p.z-S.z)>40) continue;
      for(const q of S.pumps){ if(q.dead||q.fire) continue; const w=pstPumpPos(S,q,PST.V[1]), d=w.distanceTo(p);
        if(d<9*sc+4) pstHurt(S,q.i,120*sc,null,by||null); }
      if(!S.tankFuse&&sc>=.9&&Math.hypot(p.x-S.tank.x,p.z-S.tank.z)<8) S.tankFuse=time+rand(.4,1); }
    return r; };
  /* round novo: posto inteiro de novo */
  const r0=physReset; physReset=function(){ r0(); for(const S of PST.L){
    S.dead=false; S.boom=0; S.tankFuse=0; S.cobT=0; S.cobOk=0; S.aviso=0; S.queda=0;
    if(S.cob){ S.cob.position.y=0; S.cob.rotation.set(0,0,0); }
    S.lojaCol.y1=S.gy+4.82; S.cobCol.y1=S.gy+7.1; S.colCols.forEach(o=>o.y1=S.gy+5.9);
    S.pumps.forEach(q=>{ q.dead=false; q.fire=0; q.hp=55; q.fuse=0; q.col.y1=S.gy+2.9; }); } };
}
