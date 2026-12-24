/* ================= MORADORES ARMADOS: gente da cidade com pistola nos telhados e sacadas, do lado da polícia =================
   Atiram em quem veio plantar a bomba. Miram pior, alcançam menos e ferem menos que os soldados, mas não deixam ninguém parado no ponto.
   Quando uma bomba é armada, os moradores caídos voltam em outros telhados em volta daquele ponto. */
const MOR={L:[],seen:[],t:0,used:[],hot:[]};
const MOR_N=['SEU ZÉ','DONA CIDA','PADEIRO','TIO BETO','VOVÓ LURDES','BARBEIRO','SÍNDICO','ZELADORA','DONA NENA','SEU JOCA','CARTEIRO','FEIRANTE'];
/* pontos em cima de casas vivas em volta de c, do mais perto para o mais longe, de preferência com vista para o ponto */
function morSpots(c,n,r0,r1){ const out=[], eye=new V3(), tg=new V3(), T5=[[0,0],[5,0],[-5,0],[0,5],[0,-5]];
  for(const h of city.houses){ if(!h.alive||h.hp===undefined) continue; const cx=CITY.x+h.x, cz=CITY.z+h.z, d=Math.hypot(cx-c.x,cz-c.z); if(d<r0||d>r1||Math.abs(ZY(cx)-ZY(c.x))>1) continue; const sx=Math.sign(c.x-cx)||1, sz=Math.sign(c.z-cz)||1, ex=Math.max(0,h.hx-1.9)/h.hx, ez=Math.max(0,h.hz-1.9)/h.hz; let best=null;
    if(!h.hx||!h.hz) continue; /* caixa-d'água e afins não têm medida: sem isso a posição saía inválida */
    /* esquinas no chão, coladas na parede: é de onde morador atira de verdade */
    for(const [ex2,ez2] of [[1,1],[1,-1],[-1,1],[-1,-1]]){ const x=cx+ex2*(h.hx+2.3), z=cz+ez2*(h.hz+2.3), y=mGroundY(x,z,ZY(x)+2.5); if(y>ZY(x)+1.4||onStreet(x-CITY.x,z-CITY.z,-.6)||MOR.used.some(q=>Math.hypot(q[0]-x,q[1]-z)<12)||out.some(q=>Math.hypot(q.x-x,q.z-z)<12)) continue; const dd=Math.hypot(x-c.x,z-c.z); if(dd<r0+8||dd>Math.min(r1,95)) continue; if(COL.some(o=>!o.house&&Math.abs(o.x-x)<o.hx+.8&&Math.abs(o.z-z)<o.hz+.8&&o.y1>y+.6&&o.y0<y+4)) continue; eye.set(x,y+EYE*.8,z); let sc=0; for(const o of T5) if(losClear(eye,tg.set(c.x+o[0],c.y+4.5,c.z+o[1]))) sc++; if(sc<2) continue; out.push({x,z,y,d:dd,sc,up:0,ground:true,k:(sc>=4?0:1)}); break; }
    if(h.alto||!h.tower||h.bas) continue; /* telhado só de prédio de laje (dá para subir pela escada); em cima de telhado inclinado de casa não */
    for(const [fx,fz] of (h.alto?[[0,0],[.45*sx,0],[0,.45*sz],[.8*sx,.8*sz]]:[[Math.abs(c.x-cx)>Math.abs(c.z-cz)?ex*sx:0,Math.abs(c.x-cx)>Math.abs(c.z-cz)?0:ez*sz],[ex*sx,ez*sz],[0,0]])){ const x=cx+fx*h.hx, z=cz+fz*h.hz, y=mGroundY(x,z,ZY(x)+80), up=y-ZY(x); if(up<6.5||up>50) continue; if(MOR.used.some(q=>Math.hypot(q[0]-x,q[1]-z)<9)) continue; eye.set(x,y+EYE*.8,z); let sc=0; for(const o of T5) if(losClear(eye,tg.set(c.x+o[0],c.y+4.5,c.z+o[1]))) sc++; if(!best||sc>best.sc) best={x,z,y,d,sc,up}; if(sc>=4) break; }
    if(best&&best.up<=34){ best.k=(best.sc>=3?1:best.sc>0?2:4)+(best.up>24?1:0); out.push(best); } }
  out.sort((a,b)=>a.k-b.k||a.d-b.d); const Gd=out.filter(q=>q.ground), Rf=out.filter(q=>!q.ground), mix=[]; while(mix.length<n&&(Gd.length||Rf.length)){ if(Gd.length) mix.push(Gd.shift()); if(mix.length<n&&Rf.length) mix.push(Rf.shift()); } return mix; }
function morPut(g,P,c,ck){ g.ck=ck; g.team='D'; g.weapon='pistola'; g.items={}; g.spawn(P.x,P.z,Math.atan2(c.x-P.x,c.z-P.z)); if(P.ground){ g.pos.y=P.y; g.vy=0; } g.hp=28; g.post=new V3(P.x,g.pos.y,P.z); g.ammo.pistola.res=999; g.gai={t:rand(0,.4),tgt:null,seeT:0,bt:rand(.4,1.2),fire:false,err:new V3(),scan:rand(0,6)}; MOR.used.push([P.x,P.z]); }
function morCenters(){ return (typeof apgLive==='function'&&APG.on?APGS:SITES).map(s=>sitePos(s)); }
function morSpawn(){ MOR.used.length=0; MOR.seen.length=0; MOR.hot.length=0; if(!city||!city.houses) return; const C=morCenters(), per=APG.on?4:2, want=Math.min(MOR_N.length,C.length*per);
  while(MOR.L.length<want){ const g=new Fighter(MOR_N[MOR.L.length%MOR_N.length],false,'D'); g.guard=true; g.mor=true; MOR.L.push(g); GUARDS.push(g); }
  let k=0; MOR.L.forEach(g=>{ g.alive=false; g.spawned=false; if(g.g) g.g.visible=false; });
  C.forEach((c,ck)=>{ const S=morSpots(c,per,14,175); for(const P of S){ const g=MOR.L[k++]; if(!g) return; morPut(g,P,c,ck); } }); }
function morAI(g,dt){ const A=g.gai; g.in.x=0; g.in.z=0; g.in.walk=true; g.in.crouch=false; g.trig=false; g.defusing=false; if(R.phase!=='play'||!g.alive||!A) return;
  A.t-=dt; if(A.t<=0){ A.t=g._culled?.9:.45; let best=null, bd=MOR.hot[g.ck]?80:42; /* antes da bomba só reagem a quem chega perto; bomba armada, a rua inteira reage */ _gv1.set(g.pos.x,g.pos.y+EYE*.8,g.pos.z); /* procura de pé, mesmo abaixado */ for(let i=0;i<fighters.length;i++){ const e=fighters[i]; if(!e.alive||e.team!=='A'||e.jumping||e.deck||!e.spawned) continue; const d=e.pos.distanceTo(g.pos); if(d>=bd) continue; if(!losClear(_gv1,_gv2.set(e.pos.x,e.pos.y+EYE*.75,e.pos.z))) continue; best=e; bd=d; }
    if(best!==A.tgt){ A.tgt=best; A.seeT=0; A.err.set(rand(-1,1),rand(-.3,.8),rand(-1,1)).multiplyScalar(5); } }
  const e=A.tgt&&A.tgt.alive?A.tgt:null;
  if(e){ A.seeT+=dt; const d=e.pos.distanceTo(g.pos), tp=_gv2.set(e.pos.x,e.pos.y+EYE*.6,e.pos.z); tp.addScaledVector(A.err,Math.max(.7,2-A.seeT*.3)*(1+d/45)); g.eye(_gv1); const wy=Math.atan2(tp.x-_gv1.x,tp.z-_gv1.z), wp=Math.atan2(tp.y-_gv1.y,Math.hypot(tp.x-_gv1.x,tp.z-_gv1.z)); g.yaw+=clamp(angTo(wy-g.yaw),-3.2*dt,3.2*dt); g.pitch+=(wp-g.pitch)*Math.min(1,dt*4);
    A.bt-=dt; if(A.bt<=0){ A.bt=rand(.5,1.25); A.err.set(rand(-1,1),rand(-.3,.8),rand(-1,1)).multiplyScalar(4); if(A.seeT>1.1&&Math.abs(angTo(wy-g.yaw))<.3) g.trig=true; } return; }
  /* ninguém à vista: abaixa atrás da mureta e espia */ g.in.crouch=true; A.scan+=dt*.3; g.yaw+=Math.sin(A.scan)*.5*dt; g.pitch*=.95; }
/* bomba armada: quem caiu volta em outro telhado em volta daquele ponto */
function morTick(dt){ if((MOR.t-=dt)>0||R.stage!=='live'||R.phase!=='play'||!MOR.L.length) return; MOR.t=1; const L=[]; if(APG.on){ for(const s of armedS()) L.push([s,sitePos(s.site)]); } else if(C4.state==='armed'&&C4.site) L.push([C4.site,sitePos(C4.site)]);
  for(const [key,c] of L){ if(MOR.seen.indexOf(key)>=0) continue; MOR.seen.push(key); const ck=morCenters().reduce((b,q,i,A)=>q.distanceTo(c)<A[b].distanceTo(c)?i:b,0); MOR.hot[ck]=true; MOR.used=MOR.L.filter(g=>g.alive&&g.spawned).map(g=>[g.post.x,g.post.z]); const dead=MOR.L.filter(g=>!g.alive), S=morSpots(c,Math.min(2,dead.length),14,175); S.forEach((P,i)=>morPut(dead[i],P,c,ck)); const me=fighters[0]; if(me&&me.team==='A'&&!LIVE.auto&&me.alive&&me.pos.distanceTo(c)<160) alertMsg('<span class="bigcall">MORADORES ARMADOS</span><br>ESTÃO ATIRANDO DOS TELHADOS'); } }
{ const s0=spawnGuards; spawnGuards=function(){ s0(); try{ morSpawn(); }catch(e){ console.error(e); } };
  const a0=guardAI; guardAI=function(g,dt){ if(!g.mor) return a0(g,dt); if(g.dn||g.gu){ g.in.x=g.in.z=0; g.trig=false; return; } morAI(g,dt); };
  const u0=guardsUpdate; guardsUpdate=function(dt){ u0(dt); morTick(dt); }; }
