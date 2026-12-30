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
    /* medidas em metros (M() converte): pátio 16 x 12, cobertura com 4,7 m de vão, loja de 3,6 m de pé-direito */
    const PAT=M(16), PAD=M(12), PY=M(.33), COBY=M(4.7);
    bx(PAT-M(.6),M(1.4),PAD-M(.6),0,-M(.55),0,0x8d8880); bx(PAT,PY,PAD,0,PY/2,0,0x6d6a66); bx(PAT+M(.3),M(.12),PAD+M(.3),0,M(.05),0,0xb4b0a8);
    for(const px of [-M(2.1),0,M(2.1)]) bx(M(.12),M(.03),M(7.5),px,PY+M(.02),M(1.4),0xe8e4d8);
    bx(PAT-M(.6),M(.03),M(.16),0,PY+M(.02),-M(5.6),0xe0b23a);
    bx(M(3.4),M(.14),M(.34),-M(6.1),PY+M(.07),M(6),CZ); bx(M(3.4),M(.14),M(.34),M(6.1),PY+M(.07),M(6),CZ);
    bx(PAT,M(.14),M(.34),0,PY+M(.07),-M(6),CZ); bx(M(.34),M(.14),PAD,M(7.8),PY+M(.07),0,CZ);
    bx(M(8),PY,M(6),0,PY/2,M(8.6),0x6d6a66); bx(M(8),M(1.2),M(6),0,-M(.5),M(8.6),0x8d8880);
    /* loja: 9 x 7 m, pé-direito 3,6 m */
    const lw=M(9), lh=M(3.6), ld=M(7);
    bx(lw,lh,ld,0,PY+lh/2,-M(4.4),BR); bx(lw+M(.5),M(.25),ld+M(.5),0,PY+lh+M(.1),-M(4.4),VD);
    bx(lw-M(.9),M(2.1),M(.14),0,PY+M(1.25),-M(2.45),0x2a4a5e); bx(M(1.1),M(2.3),M(.16),-M(2.1),PY+M(1.15),-M(2.4),0x8a8c90);
    /* cobertura: 4,7 m de vão livre */
    const cob=[], cbx=(...a)=>cob.push(vbox(...a));
    cbx(M(11),M(.34),M(7.4),0,COBY+M(.3),M(2),0xf2efe8); cbx(M(11.2),M(.2),M(7.6),0,COBY+M(.07),M(2),VD); cbx(M(10.6),M(.07),M(7),0,COBY-M(.04),M(2),0xfbf9f2);
    for(const px of [-M(4.6),M(4.6)]) for(const pz of [-M(.9),M(4.9)]) cob.push(vcyl(M(.26),M(.26),COBY,10,'y',px,PY+COBY/2,pz,CZ));
    /* bombas: 1,8 m */
    const PX=[-M(3),-M(1),M(1),M(3)], PZ=M(2);
    PX.forEach((px,i)=>{
      bx(M(1.5),M(.18),M(2.6),px,PY+M(.09),PZ,0x8f8b84);
      bx(M(.62),M(1.45),M(.72),px,PY+M(.9),PZ,0xe9e6e0); bx(M(.66),M(.3),M(.76),px,PY+M(1.78),PZ,VD);
      bx(M(.45),M(.3),M(.07),px,PY+M(1.25),PZ+M(.4),0x15202a); bx(M(.1),M(.55),M(.1),px+M(.4),PY+M(1.1),PZ,0x3a3d42); bx(M(.06),M(.06),M(.42),px+M(.4),PY+M(1.35),PZ+M(.3),0x23262a);
      S.pumps.push({i,lx:px,lz:PZ,hp:55,fire:0,dead:false,
        col:xbox(x+Math.cos(ang)*px-Math.sin(ang)*PZ,z+Math.sin(ang)*px+Math.cos(ang)*PZ,M(.6),M(.6),gy,gy+PY+M(1.8),{noplat:true})});
      S.pumps[i].col.pst=S; S.pumps[i].col.pump=i; });
    /* placa de preço */
    cob.length&&0; L.push(vcyl(M(.16),M(.16),M(6),8,'y',-M(6.3),M(3.2),M(5.4),0x6e727a));
    bx(M(2.4),M(1.5),M(.22),-M(6.3),M(6.6),M(5.4),BR); bx(M(2),M(.62),M(.3),-M(6.3),M(6.9),M(5.4),VD); bx(M(1.7),M(.42),M(.3),-M(6.3),M(6.25),M(5.4),0x1d2127);
    /* tampa do tanque */
    L.push(vcyl(M(.4),M(.4),M(.1),14,'y',M(4.6),M(.36),-M(1),0xe0b23a), vcyl(M(.4),M(.4),M(.1),14,'y',M(5.7),M(.36),-M(1),0xe0b23a));
    const m=new THREE.Mesh(vmerge(L),pstMat()); m.castShadow=m.receiveShadow=true; S.g.add(m); S.base=m;
    const mc=new THREE.Mesh(vmerge(cob),pstMat()); mc.castShadow=mc.receiveShadow=true; S.g.add(mc); S.cob=mc;
    /* paredes sólidas: loja, colunas e placa */
    const rot=(px,pz)=>[x+Math.cos(ang)*px-Math.sin(ang)*pz,z+Math.sin(ang)*px+Math.cos(ang)*pz];
    { const [cx,cz]=rot(0,-M(4.4)); S.lojaCol=xbox(cx,cz,lw/2,ld/2,gy,gy+PY+lh,{ang}); S.lojaCol.pst=S; }
    S.colCols=[]; for(const px of [-M(4.6),M(4.6)]) for(const pz of [-M(.9),M(4.9)]){ const [cx,cz]=rot(px,pz); const o=xbox(cx,cz,M(.3),M(.3),gy,gy+PY+COBY,{noplat:true}); o.pst=S; S.colCols.push(o); }
    { const [cx,cz]=rot(0,M(2)); S.cobCol=xbox(cx,cz,M(5.5),M(3.7),gy+PY+COBY,gy+PY+COBY+M(.6),{ang}); S.cobCol.pst=S; }
    { const [cx,cz]=rot(0,0); S.patio=xbox(cx,cz,PAT/2,PAD/2,gy,gy+PY,{ang}); }
    S.tank={x:x+Math.cos(ang)*M(5.1)-Math.sin(ang)*(-M(1)),z:z+Math.sin(ang)*M(5.1)+Math.cos(ang)*(-M(1))};
    PST.L.push(S); }
}
/* ---------- consulta e dano ---------- */
function pstAt(p,r){ for(const S of PST.L){ if(S.dead) continue; if(Math.abs(p.x-S.x)>26||Math.abs(p.z-S.z)>26) continue; } return null; }
function pstPumpPos(S,q,out){ const c=Math.cos(S.ang), s=Math.sin(S.ang); return out.set(S.x+c*q.lx-s*q.lz,S.gy+M(1.1),S.z+s*q.lx+c*q.lz); }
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
    S.lojaCol.y1=S.gy+M(3.93); S.cobCol.y1=S.gy+M(5.63); S.colCols.forEach(o=>o.y1=S.gy+M(5.03));
    S.pumps.forEach(q=>{ q.dead=false; q.fire=0; q.hp=55; q.fuse=0; q.col.y1=S.gy+M(2.13); }); } };
}
