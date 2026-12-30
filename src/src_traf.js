/* ================= TRÂNSITO: carro de morador rodando na estrada de verdade =================
   Não é enfeite nem trilho: é o mesmo carro com suspensão, marcha e dano do resto do jogo, dirigido por
   um morador. Ele segura a faixa, freia na curva, respeita o carro da frente, buzina, foge do tiroteio e,
   no susto, encosta e sai correndo. Levar tiro, explodir, capotar e atropelar funciona como em qualquer carro. */
const TRF={L:[],N:7,posto:false,alarm:-99,aPos:new V3(),V:Array.from({length:6},()=>new V3()),err:0};
const trfOn=()=>R.stage==='live'&&R.phase==='play'&&TRF.L.length>0;
/* ponto do eixo da estrada a uma distância s, com a faixa da direita */
const trfRef=s=>{ const P=ROAD.P; let i=Math.round(s/4); if(i<0) i=0; if(i>P.length-1) i=P.length-1; return P[i]; };
function trfPt(s,dir,out){ const p=trfRef(s); out.set(p.x-p.tz*M(2.2)*dir,p.y,p.z+p.tx*M(2.2)*dir); return out; }
/* raio da curva na posição s (metros); reto devolve um número grande */
function trfRaio(s,dir){ const a=trfRef(s-26), m=trfRef(s), c=trfRef(s+26);
  if(!a||!m||!c) return 400;
  const ang=Math.abs(angTo(Math.atan2(c.x-m.x,c.z-m.z)-Math.atan2(m.x-a.x,m.z-a.z)));
  return ang>.02?Math.min(400,26/ang):400; }
const trfS=b=>{ const r=roadNear(b.p.x,b.p.z); return r.i>=0?ROAD.P[r.i].s:-1; };
/* ---------- nascimento: os carros entram na lista de carros do mundo antes da montagem ---------- */
const TRF_COR=[0xc8402f,0x2f6fb0,0xf0ead8,0xe0a828,0x3f8a5a,0x6b7780,0x8c3f6a,0x3aa0a8];
/* a vaga só serve se o ponto da faixa estiver limpo: no nível da pista, longe de carro estacionado e de parede */
function trfVaga(s,dir){
  const ref=trfRef(s); if(!ref) return null;
  const p=trfPt(s,dir,TRF.V[0]);
  if(Math.abs(terrainH(p.x,p.z)-ref.y)>1.6) return null;
  if(roadNear(p.x,p.z).d>6) return null;
  for(const c of CARS){ if(Math.hypot(CITY.x+c.x-p.x,CITY.z+c.z-p.z)<14) return null; }
  for(const o of XCOL){ if(o.dyn) continue; if(Math.abs(o.x-p.x)<o.hx+3&&Math.abs(o.z-p.z)<o.hz+3&&o.y1>ref.y+.6) return null; }
  return {p:p.clone(),ref};
}
function trfPlace(){
  if(TRF.posto||!ROAD.P.length) return; TRF.posto=true;
  const L=ROAD.len, ini=ROAD.P[0].s+70, fim=L-150, pass=(fim-ini)/TRF.N;
  for(let k=0;k<TRF.N;k++){
    const dir=k%2?1:-1; let v=null, s=0;
    for(let tent=0;tent<26&&!v;tent++){ s=ini+pass*k+(tent?(tent%2?1:-1)*Math.ceil(tent/2)*14:0); if(s<ini||s>fim) continue; v=trfVaga(s,dir); }
    if(!v) continue;
    const ry=Math.atan2(-v.ref.tx*dir,-v.ref.tz*dir);
    CARS.push({x:v.p.x-CITY.x,z:v.p.z-CITY.z,y:v.ref.y+.05,ry,c:TRF_COR[k%TRF_COR.length],trf:TRF.L.length});
    TRF.L.push({k:TRF.L.length,dir,civ:null,b:null,s,alvo:16,pan:0,bail:0,stuck:0,horn:0,turn:0,s0:s}); }
}
/* ---------- quem dirige ---------- */
function trfSeat(){
  if(!TRF.L.length||!civs.length) return;
  for(const t of TRF.L){
    if(t.b&&t.b.gone) { t.b=null; }
    if(!t.b){ t.b=DYN.find(b=>b.car&&b.trf===t.k&&!b.gone)||null; if(!t.b) continue; }
    if(t.civ&&t.civ.car===t.b) continue;
    if(t.civ) continue;                       /* já saiu correndo: o carro fica parado onde está */
    const c=civs.find(c=>c.alive&&!c.car&&!c.fly&&!c.dn&&!c.trfUsed);
    if(!c) return;
    c.trfUsed=1; c.pos.set(t.b.p.x,t.b.p.y,t.b.p.z);
    if(carIn(c,t.b)){ t.civ=c; c.bd={th:0,st:0,hb:false}; c.botCtl=true; } else c.trfUsed=0; }
}
/* ---------- susto ---------- */
function trfAlarm(p,forca){ TRF.alarm=time; TRF.aPos.copy(p); TRF.aF=forca||1;
  for(const t of TRF.L){ if(!t.civ||!t.b) continue; const d=Math.hypot(t.b.p.x-p.x,t.b.p.z-p.z);
    if(d<120*(forca||1)){ t.pan=Math.max(t.pan,rand(5,11)); if(d<46&&!t.quer&&Math.random()<.5){ t.quer=1; t.bailT=time+rand(.3,1.8); } } } }
/* ---------- direção ---------- */
function trfDrive(t,dt){
  const b=t.b, c=t.civ; if(!b||!c||!c.car) return;
  const yaw=carYaw(b), fw=TRF.V[1].set(0,0,-1).applyQuaternion(b.q), sp=b.v.dot(fw);
  const rn=roadNear(b.p.x,b.p.z), fora=rn.d>10;
  let s=rn.i>=0?ROAD.P[rn.i].s:t.s; t.s=s;
  /* chegou na ponta: manobra e volta */
  if(!t.turn&&(s>ROAD.len-70&&t.dir>0||s<ROAD.P[0].s+70&&t.dir<0)) t.turn=1;
  if(t.turn){ t.turn+=dt; const nd=-t.dir;
    if(t.turnS===undefined) t.turnS=s;
    /* retorno na ponta da estrada: freia, vira para a faixa contrária e segue. Manobra devagar e sempre
       mirando a pista — assim ele não sai rodando pelo mato como fazia antes. */
    const alvo=trfPt(t.turnS+nd*42,nd,TRF.V[2]);
    const dfT=angTo(Math.atan2(alvo.x-b.p.x,alvo.z-b.p.z)-yaw), ok=Math.abs(dfT)<.45;
    if(t.turn<1.1){ c.bd.th=sp>1.5?-.4:0; c.bd.hb=sp>3; c.bd.st=clamp(dfT,-1,1); }
    else if(!ok&&sp<.4&&t.turn>3.5&&(t.rev||0)<1.4){ t.rev=(t.rev||0)+dt; c.bd.th=-.5; c.bd.st=-clamp(dfT,-1,1); c.bd.hb=false; }
    else { c.bd.th=sp<4.5?.45:0; c.bd.st=clamp(dfT*2.2,-1,1); c.bd.hb=false; if((t.rev||0)>=1.4&&sp>1) t.rev=0; }
    if((ok&&sp>2&&t.turn>1.4)||t.turn>16){ t.turn=0; t.turnS=undefined; t.rev=0; t.dir=nd; }
    return; }
  /* raio da curva à frente, de verdade: três pontos da estrada dão o arco */
  const raio=trfRaio(s+t.dir*26,t.dir);
  /* mira à frente, mas em curva fechada olha mais perto, senão corta o canto e sobe na guia */
  const ad=clamp(7+Math.abs(sp)*.72,6,9+raio*.22), alvo=trfPt(s+t.dir*ad,t.dir,TRF.V[2]);
  const df=angTo(Math.atan2(alvo.x-b.p.x,alvo.z-b.p.z)-yaw);
  /* e corrige o quanto está fora da faixa */
  const faixa=trfPt(s,t.dir,TRF.V[4]), rx=-trfRef(s).tz*t.dir, rz=trfRef(s).tx*t.dir;
  const lat=(b.p.x-faixa.x)*rx+(b.p.z-faixa.z)*rz, latv=b.v.x*rx+b.v.z*rz;
  /* volta para a faixa com amortecimento: o termo da velocidade lateral evita ficar serpenteando */
  c.bd.st=clamp(df*(1.5+Math.min(1.4,Math.abs(sp)*.03))+clamp(lat*.17+latv*.22,-.75,.75),-1,1);
  /* velocidade: o que a curva aguenta (6 m/s² de lado), carro da frente segura, susto acelera */
  let want=Math.min(t.pan>0?25:16,Math.sqrt(6*raio));
  if(fora) want=Math.min(want,7);
  for(const o of TRF.L){ if(o===t||!o.b||o.b.gone) continue; const dx=o.b.p.x-b.p.x, dz=o.b.p.z-b.p.z, dd=Math.hypot(dx,dz);
    if(dd>34) continue; if((dx*fw.x+dz*fw.z)<2) continue;             /* só quem está à frente */
    const lat=Math.abs(dx*fw.z-dz*fw.x); if(lat>3.4) continue;
    const ov=Math.max(0,o.b.v.dot(fw)); want=Math.min(want,dd<6?0:Math.max(1.5,ov+(dd-11)*.9));
    if(dd<13&&time-t.horn>3.5){ t.horn=time; if(sfx.horn) sfx.horn(); } }
  /* gente na frente: buzina e freia. Se ela não sair em 2,5 s, o carro segue devagar — e atropela. */
  let bloq=0;
  for(const L of [fighters,civs]) for(const f of L){ if(!f||!f.alive||f.car||f.deck) continue;
    const dx=f.pos.x-b.p.x, dz=f.pos.z-b.p.z, al=dx*fw.x+dz*fw.z; if(al<1||al>18) continue;
    if(Math.abs(dx*fw.z-dz*fw.x)>2.6) continue;
    bloq=Math.max(bloq,1); if(al<10) bloq=2;
    if(f.civ&&typeof civFlee==='function') try{ civFlee(f,b.p); }catch(e){}
    else if(f.civ){ f.panic=true; f.wT=0; f.wp=null; }
    if(time-t.horn>2.2){ t.horn=time; if(sfx.horn) sfx.horn(); } }
  if(bloq){ t.espera=(t.espera||0)+dt; want=t.pan>0?want:(t.espera>2.5?4:(bloq>1?0:6)); } else t.espera=0;
  if(t.quer&&time>=(t.bailT||0)){ want=0; }
  const er=want-sp;
  c.bd.th=er>1.2?Math.min(1,.35+er*.12):er<-1.2?Math.max(-1,er*.18):0;
  c.bd.hb=er<-7;
  /* travou (bateu, subiu na guia, capotou): o morador abandona o carro */
  if(Math.abs(sp)<1.2&&!t.bail&&!t.turn) t.stuck+=dt; else t.stuck=0;
  if(t.stuck>6||b.chp<40||b.burnT>0||(b.q&&TRF.V[3].set(0,1,0).applyQuaternion(b.q).y<.5)){ t.quer=1; t.bailT=Math.min(t.bailT||1e9,time); }
  if(t.quer&&time>=(t.bailT||0)){ c.bd.hb=Math.abs(sp)>4; if(Math.abs(sp)<3.4){ trfBail(t); return; } }
  if(t.pan>0) t.pan-=dt;
}
function trfBail(t){
  const c=t.civ, b=t.b; if(!c) return;
  carOut(c,{}); c.bd=null; c.botCtl=false; c.panic=true; c.wT=0;
  if(typeof civSay==='function') try{ civSay(c,'panic'); }catch(e){}
  t.civ=null; t.bail=0; t.quer=0; t.bailT=0; t.stuck=0;
  if(b&&!b.gone&&sfx.horn&&Math.random()<.5) sfx.horn();
}
/* ---------- atropelamento: carro andando que encosta em gente machuca de verdade ---------- */
const ATR={V:Array.from({length:3},()=>new V3())};
function carRun(dt){
  for(const b of DYN){ if(!b.car||b.gone) continue;
    const vx=b.v.x, vz=b.v.z, sp=Math.hypot(vx,vz); if(sp<1.2) continue;
    const fw=ATR.V[0].set(0,0,-1).applyQuaternion(b.q), rt=ATR.V[1].set(1,0,0).applyQuaternion(b.q);
    for(const L of [fighters,civs,GUARDS]) if(L) for(const f of L){
      if(!f||!f.alive||f.car||f.deck||f.jumping||f.spawned===false||(f.atrT||0)>time) continue;
      const dx=f.pos.x-b.p.x, dy=f.pos.y-b.p.y, dz=f.pos.z-b.p.z;
      if(dx>7||dx<-7||dz>7||dz<-7||dy>2.6||dy<-2.4) continue;
      const u=dx*rt.x+dz*rt.z, w=dx*fw.x+dz*fw.z;
      if(Math.abs(u)>1.5||w>3.1||w<-2.2) continue;                  /* tem que estar no caminho do carro */
      const bate=(vx*fw.x+vz*fw.z)>0?w>0:w<0; if(!bate&&Math.abs(w)>1.6) continue;
      f.atrT=time+.6;
      if(sp<4.2){ /* devagar: o carro empurra em vez de atropelar */ f.atrT=time+.25; f.vel.x+=vx*.55+rt.x*(u>0?1.6:-1.6); f.vel.z+=vz*.55+rt.z*(u>0?1.6:-1.6); b.v.x*=.97; b.v.z*=.97; continue; }
      const dano=sp<7?6:sp<12?22:sp<18?55:120, k=Math.min(1.6,sp/14);
      if(f===fighters[0]&&!LIVE.auto) { shake=Math.max(shake,.5); if(dano<55) alertMsg('ATROPELADO!'); }
      if(sfx.crunch) sfx.crunch(f.pos);
      for(let q=0;q<4;q++) pSpark(f.pos.x,f.pos.y+1,f.pos.z,18);
      knock(f,vx*.85+rt.x*rand(-3,3),6+k*5,vz*.85+rt.z*rand(-3,3),b.drv&&b.drv!==f?b.drv:null,1.2,dano);
      b.v.x*=.93; b.v.z*=.93; b.moved=true;
      if(b.drv&&b.drv.civ&&!b.drv.isPlayer){ const t=TRF.L.find(q=>q.b===b); if(t){ t.pan=Math.max(t.pan,4); } } } } }
/* ---------- tique ---------- */
function trfTick(dt){
  if(R.stage!=='live') return;
  trfSeat();
  for(const t of TRF.L){
    if(!t.b||t.b.gone){ if(t.civ){ t.civ.bd=null; t.civ.botCtl=false; t.civ=null; } continue; }
    if(!t.civ||!t.civ.alive||t.civ.car!==t.b){ if(t.civ&&t.civ.car!==t.b){ t.civ=null; } continue; }
    trfDrive(t,dt);
    if(t.civ&&t.civ.car===t.b) carDrive(t.civ,dt); }
}
/* ---------- ligações ---------- */
{ const b0=buildCol; buildCol=function(){ if(!COL.length) try{ trfPlace(); }catch(e){ if(!TRF.err){ TRF.err=1; console.error('trânsito',e); } } b0(); };
  /* o carro do trânsito conhece a sua vaga */
  const m0=makeDyn; makeDyn=function(){ m0(); let k=0; for(const b of DYN){ if(!b.car) continue; const s=CARS[k++]; if(s&&s.trf!==undefined){ b.trf=s.trf; const t=TRF.L[s.trf]; if(t) t.b=b; } } };
  const t0=physTick; physTick=function(dt){ t0(dt); if(dt>0&&R.stage==='live'&&R.phase==='play') try{ carRun(Math.min(dt,.05)); }catch(e){ if(!TRF.err3){ TRF.err3=1; console.error('atropelamento',e); } } if(dt>0&&trfOn()) try{ trfTick(Math.min(dt,.05)); }catch(e){ if(!TRF.err2){ TRF.err2=1; console.error('trânsito tique',e); } } };
  /* tiro e explosão espalham o trânsito */
  const pb0=physBlast; physBlast=function(p,sc,by){ const r=pb0.apply(this,arguments); if(TRF.L.length&&sc>=.3) try{ trfAlarm(p,Math.min(2,sc)); }catch(e){} return r; };
  const fr0=fireRay; fireRay=function(sh,o,d,W){ const r=fr0.apply(this,arguments); if(TRF.L.length&&R.stage==='live') try{ trfAlarm(o,.55); }catch(e){} return r; };
  /* round novo: carro de volta na vaga, morador de volta ao volante */
  const r0=physReset; physReset=function(){ r0();
    for(const t of TRF.L){ if(t.civ){ if(t.civ.car) try{ carOut(t.civ,{}); }catch(e){} t.civ.bd=null; t.civ.botCtl=false; t.civ.trfUsed=0; t.civ=null; }
      t.pan=0; t.bail=0; t.quer=0; t.bailT=0; t.espera=0; t.stuck=0; t.turn=0; t.turnS=undefined; t.rev=0; t.s=t.s0; t.dir=t.k%2?1:-1;
      const b=t.b; if(b&&!b.gone){ const p=trfPt(t.s0,t.dir,TRF.V[0]), ref=trfRef(t.s0);
        b.p.set(p.x,p.y+1.1,p.z); b.v.set(0,0,0); b.w.set(0,0,0); b.q.setFromAxisAngle(UPY,Math.atan2(-ref.tx*t.dir,-ref.tz*t.dir)); b.sleep=false; b.moved=true; } }
    for(const c of civs) c.trfUsed=0; };
}
