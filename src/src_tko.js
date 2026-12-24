/* ================= DECOLAGEM DE VERDADE NA BASE AÉREA (só o jogador; bot segue no trilho) =================
   O avião sai parado no pátio, de motor ligando. Acelerar, taxiar até a pista, alinhar, dar potência, segurar a reta e puxar na velocidade certa
   é com o jogador. Bater em hangar, avião estacionado, cerca ou outro avião na pista destrói o avião. */
const TKO={VR:56,el:null,V:Array.from({length:6},()=>new V3()),Q:new Q()};
{ const b0=boardPlane; boardPlane=function(i){ const k=APG.slot; b0(i); if(!(APG.on&&k>=0)||i!==0||LIVE.auto||TKO.off) return; const p=planes[0], s=BSLOT[k], y0=CITY.y+.4+BPH;
    p.tko={yaw:-Math.PI/2,rot:0,t:0,slip:0,bump:0,k}; p.pos.set(606,y0,s[1]+14); p.speed=0; p.vel.set(0,0,0); p.throttle=0; p.rpm=.05; p.q.setFromAxisAngle(UPY,p.tko.yaw); p.root.position.copy(p.pos); p.root.quaternion.copy(p.q); p.root.updateMatrixWorld(true); camQ.copy(p.q); syncAim(player); mouse.aimMode=true;
    alertMsg('<span class="bigcall">VOCÊ É O PILOTO</span><br><b>R</b> ou <b>SHIFT</b> acelera · <b>A/D</b> vira · <b>S</b> freia<br><small>TAXIE ATÉ A PISTA, ALINHE E DECOLE</small>'); alertT=5; };
  const l0=landTick; landTick=function(p,dt){ if(p.landState==='apg'&&p.tko){ tkoTick(p,dt); return; } if(p.tko&&p.landState!=='apg') p.tko=null; return l0(p,dt); }; }
function tkoCrash(p,v,why){ const i=planes.indexOf(p), q=p.pos.clone(); explode(q.clone(),v>25?1:.6); shake+=.6; p.tko=null; p.unmanned=true; p.landState=null; const hp=Math.round(100-Math.min(95,v*1.5)); alertMsg('<span class="bigcall">'+why+'</span><br>'+(hp>5?'VOCÊ SAIU DOS DESTROÇOS':'')); alertT=4; q.y=CITY.y+1; setMode(i,'chao',{pos:q,hp:Math.max(1,hp),why:'bateu na decolagem'}); p.alive=false; p.root.visible=false; if(hp<=5&&fighters[i].alive) fighters[i].die(null,'acidente'); }
function tkoHit(p){ const x=p.pos.x, z=p.pos.z, y=CITY.y; if(!inBase(x,z,-3)) return 'SAIU DA BASE';
  for(const o of COL){ if(o.dyn||o.y1<y+1.6||o.y0>y+5) continue; if(Math.abs(o.x-x)<o.hx+3.6&&Math.abs(o.z-z)<o.hz+3.6) return 'BATEU!'; }
  for(let k=0;k<BSLOT.length;k++){ if(APG.taken[k]>=0) continue; if(Math.hypot(BSLOT[k][0]-x,BSLOT[k][1]-z)<8.2) return 'BATEU NUM AVIÃO ESTACIONADO'; }
  for(const b of DYN){ if(b.gone) continue; if(Math.abs(b.p.y-y-2)<4&&Math.hypot(b.p.x-x,b.p.z-z)<(b.car?5.4:4)) return b.car?'BATEU NUM CARRO':'BATEU NUMA CAIXA'; }
  for(let j=1;j<planes.length;j++){ const q=planes[j]; if(!q.alive||LIVE.mode[j]!=='aviao'||!(q.landState==='apg'||q.landState==='apgland')) continue; if(Math.hypot(q.pos.x-x,q.pos.z-z)<9){ try{ explode(q.pos.clone(),.8); q.alive=false; q.root.visible=false; q.landState=null; setMode(j,'chao',{pos:q.pos.clone().setY(y+1),hp:40,why:'colisão na pista'}); }catch(e){} return 'COLISÃO NA PISTA!'; } }
  return null; }
function tkoTick(p,dt){ const T=p.tko, y0=CITY.y+.4+BPH, st=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0), V=TKO.V; T.t+=dt;
  p.rpm=Math.min(1,(p.rpm||0)+dt/2.6); if(keys.KeyR||keys.ShiftLeft||keys.ShiftRight) p.throttle=Math.min(1,p.throttle+.55*dt); if(keys.KeyX) p.throttle=Math.max(0,p.throttle-.8*dt);
  const brake=keys.KeyS||keys.ArrowDown||keys.Space?1:0, eng=p.parts.engine, pw=eng&&eng.alive&&p.rpm>.6?p.throttle:0, paved=baseSurf(p.pos.x,p.pos.z); let v=p.speed;
  /* puxar: W, seta para cima ou a mira do mouse acima do horizonte */ let pull=keys.KeyW||keys.ArrowUp?1:0; if(!pull&&mouse.aimMode&&mouse.locked){ aimDir(V[0]); if(V[0].y>.13) pull=1; }
  const VR=TKO.VR, early=v<VR-9; T.rot=clamp(T.rot+(pull?(early?.5:1.5):-1.6)*dt,0,early?.38:1);
  const acc=pw*15.5-.0017*v*v-(v>.2?.45:0)-brake*15-(paved?0:5.5)-(early?T.rot*3.2:0); v=Math.max(0,v+acc*dt);
  /* leme: quanto mais rápido, menos vira; o motor puxa para a esquerda na aceleração */
  const grip=v<1?(pw>.12?.3:0):Math.min(1,v/8), rate=-st*grip*1.3/(1+v/24)+pw*.055*clamp(v/18,0,1)*clamp(1.25-v/60,0,1)+Math.sin(time*.7)*.006*Math.min(1,v/30); T.yaw+=rate*dt;
  const lat=Math.abs(rate)*v; if(lat>21&&v>24){ T.slip+=dt; v=Math.max(0,v-26*dt); shake=Math.max(shake,.12); if(Math.random()<dt*30) pSpark(p.pos.x,CITY.y+.8,p.pos.z,20); if(!(T.sT>time)){ T.sT=time+3; alertMsg('CAVALO DE PAU! LEME MAIS SUAVE EM ALTA VELOCIDADE'); } if(T.slip>.9){ p.speed=v; return tkoCrash(p,v,'RODOU NA PISTA'); } } else T.slip=Math.max(0,T.slip-dt*.5);
  const fx=-Math.sin(T.yaw), fz=-Math.cos(T.yaw); p.pos.x+=fx*v*dt; p.pos.z+=fz*v*dt; p.pos.y=y0+Math.sin(time*31)*.03*Math.min(1,v/30)+(paved?0:Math.sin(time*47)*.07*Math.min(1,v/12)); p.speed=v; p.vel.set(fx*v,0,fz*v);
  p.q.setFromAxisAngle(UPY,T.yaw).multiply(TKO.Q.setFromAxisAngle(V[1].set(1,0,0),T.rot*.17)); shake=Math.max(shake,Math.min(.06,v/900)+(paved?0:Math.min(.08,v/200)));
  const why=tkoHit(p); if(why){ if(v>8) return tkoCrash(p,v,why); p.pos.x-=fx*1.2; p.pos.z-=fz*1.2; p.speed=0; if(!(T.bT>time)){ T.bT=time+2.5; shake+=.25; alertMsg(why+' — VIRE COM <b>A/D</b> E UM POUCO DE MOTOR'); if(AC&&!muted) sfx.crunch&&sfx.crunch(p.pos); } }
  if(v>=VR&&T.rot>.72){ p.tko=null; liftOff(p,BASES[p.team],'NO AR! RECOLHENDO O TREM'); p.speed=v; p.vel.set(fx*v,7,fz*v); camQ.copy(p.q); syncAim(player); return; }
  if(early&&pull&&v>20&&!(T.eT>time)){ T.eT=time+4; alertMsg('CEDO DEMAIS: ESPERE '+Math.round(VR*3.6)+' km/h PARA PUXAR'); }
  if(eng&&eng.alive&&eng.prop&&!eng.propGone){ p.propA=(p.propA||0)+(8+62*Math.max(p.rpm*.25,pw))*dt; eng.prop.rotation.z=p.propA; } if(p.parts.body.gear) p.parts.body.gear.visible=true; p.root.position.copy(p.pos); p.root.quaternion.copy(p.q); p.root.updateMatrixWorld(true); }
/* painel de pré-voo */
function tkoHud(){ let el=TKO.el; const p=player, on=R.stage==='live'&&R.phase==='play'&&!LIVE.auto&&LIVE.mode[0]==='aviao'&&p.alive&&p.landState==='apg'&&p.tko; if(!on){ if(el&&el.style.display!=='none') el.style.display='none'; return; }
  if(!el){ el=TKO.el=document.createElement('div'); el.id='tkohud'; document.body.appendChild(el); } el.style.display='block'; { const h=$('hint'); if(h&&h.style.opacity!=='0') h.style.opacity=0; const l=$('land'); if(l) l.style.display='none'; } const T=p.tko, v=p.speed, VR=TKO.VR, kmh=Math.round(v*3.6), fx=-Math.sin(T.yaw), fz=-Math.cos(T.yaw), onR=Math.abs(p.pos.x-RWY.x)<RWY.w-2&&p.pos.z>RWY.z0-6&&p.pos.z<RWY.z1+6, al=Math.abs(fx)<.16, left=onR&&al?Math.max(0,Math.round(fz>0?RWY.z1-p.pos.z:p.pos.z-RWY.z0)):null;
  const need=Math.round((VR*VR-v*v)/(2*11)), msg=p.rpm<.6?'Motor ligando…':v>=VR?'<em>RODAR AGORA</em> · <b>W</b> ou mouse para cima':v>=VR-9?'Quase… segure a reta':!onR?(v<1&&p.throttle<.05?'<b>R</b> ou <b>SHIFT</b> acelera aos poucos · <b>X</b> reduz · <b>S</b> freia':'Taxie devagar até a pista (faixa escura à frente) · <b>A/D</b> vira'):!al?'Na pista: vire até alinhar o nariz com a faixa central':left!==null&&left<need+25&&v<VR-9?'<em>POUCA PISTA</em> desse lado: freie, dê a volta e use o outro sentido':p.throttle<.95?'Alinhado. Potência máxima: segure <b>R</b> ou <b>SHIFT</b>':'Acelerando · corrija com toques de <b>A/D</b> · o motor puxa para a esquerda';
  const bar=(l,f,c,txt,mk)=>'<div class="r"><span>'+l+'</span><div class="b"><i style="width:'+Math.round(clamp(f,0,1)*100)+'%;background:'+c+'"></i>'+(mk?'<u style="left:'+mk+'%"></u>':'')+'</div><b>'+txt+'</b></div>';
  const html='<div class="h"><span>PRÉ-VOO · BASE AÉREA</span><span>'+(left!==null?'PISTA '+left+' m':onR?'DESALINHADO':'NO PÁTIO')+'</span></div>'+bar('MOTOR',p.rpm||0,p.rpm<.6?'#ff9a3c':'#46ff8c',Math.round((p.rpm||0)*100)+'%')+bar('ACELERADOR',p.throttle,'#ffc83a',Math.round(p.throttle*100)+'%')+bar('VELOCIDADE',v/(VR*1.5),v>=VR?'#46ff8c':'#46a8ff',kmh+' km/h',66.6)+'<div class="m">'+msg+'</div>';
  if(el._h!==html){ el._h=html; el.innerHTML=html; } }
{ const u2=updateCamera; updateCamera=function(dt){ u2.apply(this,arguments); try{ tkoHud(); hudNice(); }catch(e){ if(!TKO.err){ TKO.err=1; console.error('decolagem/painel',e); } } }; }

/* ================= PAINEL: instrumentos do avião, vida do soldado e cartão de controles ================= */
const HNC={ok:false,tut:null,mode:'',t:0,seen:{},thr:-1};
const TUT={
  melee:['NO CHÃO',[['W A S D','andar'],['MOUSE','olhar'],['CLIQUE','atirar'],['BOTÃO DIR.','mirar'],['ESPAÇO','pular'],['C','agachar · correndo, desliza'],['SHIFT','andar devagar'],['R','recarregar'],['E','entrar · pegar · plantar'],['G','granada'],['N','sinalizador de ataque aéreo']]],
  tko:['DECOLAGEM',[['R / SHIFT','acelerar aos poucos'],['X','reduzir'],['A D','virar no chão'],['S','freio'],['W','puxar a '+Math.round(TKO.VR*3.6)+' km/h']]],
  plane:['VOANDO',[['MOUSE','aponta: o avião segue a mira'],['W S','nariz para cima e para baixo'],['A D','rolar'],['Q E','leme'],['R X','motor'],['SHIFT','turbo'],['CLIQUE','atirar'],['T','mouse ou só teclado'],['V','câmera']]],
  heli:['HELICÓPTERO',[['W S','frente e trás'],['A D','lados'],['ESPAÇO / X','subir e descer'],['MOUSE','virar e mirar'],['CLIQUE','metralhadora'],['BOTÃO DIR.','foguetes'],['G','flares']]],
  jump:['NO AR',[['MOUSE / W A S D','direção'],['ESPAÇO','abrir o paraquedas']]]};
function hudNice(){ if(!HNC.ok){ HNC.ok=true; const t=HNC.tut=document.createElement('div'); t.id='tut'; document.body.appendChild(t); addEventListener('keydown',e=>{ if(e.code==='F1'){ e.preventDefault(); HNC.pin=!HNC.pin; HNC.t=HNC.pin?1e9:0; } }); }
  if(R.stage!=='live'||R.phase!=='play'||LIVE.auto){ if(HNC.tut.style.display!=='none') HNC.tut.style.display='none'; return; }
  const p=player, th=Math.round((p.throttle||0)*100); if(th!==HNC.thr){ HNC.thr=th; const e=$('thrp'); if(e) e.textContent=th+'%'; }
  /* cartão de controles: aparece quando muda o que você está pilotando, some sozinho; F1 fixa */
  let m=pMode(); if(m==='plane'&&p.landState==='apg'&&p.tko) m='tko'; if(m==='gun'||m==='dead'||!TUT[m]) m='';
  if(m!==HNC.mode){ HNC.mode=m; if(m&&!HNC.pin){ HNC.seen[m]=(HNC.seen[m]||0)+1; HNC.t=HNC.seen[m]<=2?16:HNC.seen[m]<=4?7:0; } if(m){ const T=TUT[m]; HNC.tut.innerHTML='<div class="h"><span>'+T[0]+'</span><i>F1 fixa</i></div>'+T[1].map(r=>'<div class="r"><b>'+r[0]+'</b><span>'+r[1]+'</span></div>').join(''); } }
  if(HNC.t>0&&!HNC.pin) HNC.t-=1/60; const show=m&&HNC.t>0; const d=show?'block':'none'; if(HNC.tut.style.display!==d) HNC.tut.style.display=d; if(show){ const o=HNC.pin?1:Math.min(1,HNC.t*1.5); HNC.tut.style.opacity=o; } }

/* ================= ATAQUE AO SOLO: a metralhadora do avião e do helicóptero agora acerta gente, arranca parede e destrói avião parado na base ================= */
const GAT={hp:[],hT:new Map(),V:Array.from({length:4},()=>new V3())};
function gatParkHit(k,d,by){ if(!APG.on||APG.taken[k]>=0) return; GAT.hp[k]=(GAT.hp[k]===undefined?70:GAT.hp[k])-d; const q=BSLOT[k], p=new V3(q[0],CITY.y+2.5,q[1]); if(GAT.hp[k]>0){ if(Math.random()<.3) pFire(p.x+rand(-3,3),p.y,p.z+rand(-3,3),1.2,2); return; } GAT.hp[k]=undefined; APG.taken[k]=99; baseShow(); explode(p,1.2); try{ if(fireAdd) fireAdd(p.x,p.z,3); }catch(e){} for(let i=0;i<9;i++) flake(p.x,p.y,p.z,rand(-22,22),rand(10,28),rand(-22,22),rand(.8,2.4),.2,rand(.6,1.6),i%2?0x2f4f8a:0x9aa3ab,14,.2,false,.3); feed('✖ Um avião estacionado na base foi destruído',by&&by.team===player.team?'p':'e'); if(by&&typeof giveMoney==='function') giveMoney(by,150); }
function gatBullet(b,p0){ const p=b.pos, o=b.owner; if(R.stage!=='live'||!o) return false; const gy=terrainH(p.x,p.z); if(p.y>gy+60) return false; const V=GAT.V;
  /* gente no chão: passa a menos de 2,4 m do corpo */
  for(const L of [fighters,GUARDS,civs]) for(let i=0;i<L.length;i++){ const f=L[i]; if(!f.alive||f.spawned===false||f.jumping||f.deck||!f.parts||f.team===o.team) continue; if(L===fighters&&LIVE.mode[i]!=='chao') continue; const dx=f.pos.x-p.x, dz=f.pos.z-p.z; if(dx*dx+dz*dz>900) continue; f.center(V[0]); if(segDist(V[0],p0,p)>(f.car?3.2:2.4)) continue;
      const by=fighters[personIdx(o)]||null; f.hitDirV.copy(b.vel).setY(0).normalize(); f.hit(f.parts.torso,b.dmg*(b.rk?7:4)*(f.car?.6:1),by,V[0].clone(),f.hitDirV); for(let n=0;n<4;n++) pSpark(V[0].x,V[0].y,V[0].z,22); if(o.isPlayer&&!LIVE.auto){ hitFlash=1; sfx.hit(p); } return true; }
  /* avião estacionado */ if(APG.on&&inBase(p.x,p.z,4)&&p.y<CITY.y+9) for(let k=0;k<BSLOT.length;k++){ if(APG.taken[k]>=0) continue; if(Math.hypot(BSLOT[k][0]-p.x,BSLOT[k][1]-p.z)<6.5){ gatParkHit(k,b.dmg*(b.rk?5:1),fighters[personIdx(o)]||null); for(let n=0;n<5;n++) pSpark(p.x,p.y,p.z,28); return true; } }
  return false; }
{ const w0=bulletWorld; bulletWorld=function(b,p0){ try{ if(gatBullet(b,p0)) return true; }catch(e){ if(!GAT.err){ GAT.err=1; console.error('ataque ao solo',e); } } 
    /* parede: cada tiro de aeronave tira lasca de verdade do bloco onde bate */
    if(R.stage==='live'&&!b.rk&&b.pos.y<ZY(b.pos.x)+72&&inZone(b.pos.x,b.pos.z)){ const V=GAT.V; for(let i=1;i<=4;i++){ V[1].lerpVectors(p0,b.pos,i/4); const o=boxAt(V[1],0); if(!o) continue; const h=o.house; if(h&&h.alive&&h.hp!==undefined&&!(GAT.hT.get(h)>time)){ GAT.hT.set(h,time+.07); try{ wreckHit(h,V[1],2.3,b.dmg*.75,5); }catch(e){} } break; } }
    return w0(b,p0); };
  const e1=explode; explode=function(p,sc){ e1(p,sc); if(APG.on&&R.stage==='live'&&sc>=.8&&inBase(p.x,p.z,10)&&!GAT.in){ GAT.in=true; try{ for(let k=0;k<BSLOT.length;k++){ if(APG.taken[k]>=0) continue; const d=Math.hypot(BSLOT[k][0]-p.x,BSLOT[k][1]-p.z); if(d<13*Math.min(1.5,sc)) gatParkHit(k,90*sc*(1-d/22),null); } }catch(e){} GAT.in=false; } };
  const s1=liveSetupRound; liveSetupRound=function(){ GAT.hp.length=0; GAT.hT.clear(); return s1.apply(this,arguments); }; }
