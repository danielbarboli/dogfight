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
  /* o taxi batia em avião que estava decolando, mas atravessava helicóptero parado e avião frio no convés: era o que passava asa dentro de asa */
  for(const h of helis){ if(!h||!h.root||!h.root.visible||h===helis[0]&&pMode&&false) continue; const hp=h.root.position; if(Math.abs(hp.y-y)>6) continue; if(Math.hypot(hp.x-x,hp.z-z)<13) return 'BATEU NUM HELICÓPTERO'; }
  for(let j=0;j<planes.length;j++){ const q=planes[j]; if(q===p||!q.root||!q.root.visible||q.landState!=='cold') continue; if(Math.hypot(q.pos.x-x,q.pos.z-z)<12) return 'BATEU NUM AVIÃO PARADO'; }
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
  plane:['VOANDO',[['MOUSE','aponta: o avião segue a mira'],['W S','nariz para cima e para baixo'],['A D','rolar'],['Q E','leme'],['R X','motor'],['SHIFT','turbo'],['CLIQUE','atirar'],['Z','trem de pouso: desce e sobe'],['T','mouse ou só teclado'],['V','câmera']]],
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

/* ================= HANGARES DESTRUTÍVEIS: explosão e tiro de aeronave gastam a chapa; no fim o arco desaba, pega fogo e leva os aviões de dentro ================= */
const HGD={burn:[],V:new V3()};
function hangHit(H,d,by){ if(!H.alive||R.stage!=='live') return; H.hp-=d; if(H.hp<=130&&!H.smk){ H.smk=true; feed('🔥 Hangar '+(H.k+1)+' em chamas',by&&by.team===player.team?'p':'e'); HGD.burn.push({H,t:0,T:1e9,a:0}); } if(H.hp<=0) hangFall(H,by); }
function hangRuin(H){ if(H.ruin) return H.ruin; const L=[], r=mulberry(77+H.k), c=H.col, dk=new THREE.Color(c).multiplyScalar(.5).getHex(); for(let i=0;i<26;i++){ const x=H.x+(r()-.5)*H.hx*2.1, z=H.z+(r()-.5)*H.hz*2.1, w=4+r()*7, d=3+r()*6; L.push(vbox(w,.22,d,x,CITY.y+.5+r()*2.2,z,i%3?c:dk,(r()-.5)*.9,r()*6,(r()-.5)*.9)); } for(const e of [-1,1]) for(let i=0;i<5;i++){ const h=1.5+r()*4.5; L.push(vbox(7.6,h,.5,H.x-H.hx+4+i*8,CITY.y+h/2+.3,H.z+e*(H.hz-.6),dk,0,0,(r()-.5)*.12)); } for(let i=0;i<6;i++){ const h=2+r()*5; L.push(vbox(.5,h,7.4,H.x-H.hx+.5,CITY.y+h/2+.3,H.z-H.hz+4+i*8,dk)); } for(let i=0;i<9;i++) L.push(vbox(.3,.3,5+r()*8,H.x+(r()-.5)*H.hx*1.8,CITY.y+1+r()*3,H.z+(r()-.5)*H.hz*1.6,0x2a2d31,(r()-.5)*1.2,r()*6,0));
  const m=new THREE.Mesh(vmerge(L),AMAT.det); m.castShadow=m.receiveShadow=true; scene.add(m); return H.ruin=m; }
function hangFall(H,by){ H.alive=false; H.hp=0; H.m.visible=false; if(H.sign) H.sign.visible=false; hangRuin(H).visible=true; for(const q of H.C){ q.c.y1=q.c.y0-1; } for(const p of PLAT){ if(Math.abs(p.x-H.x)<H.hx+2&&Math.abs(p.z-H.z)<H.hz+2&&p.y1>CITY.y+6){ p.hgY=p.y1; p.y1=-999; } } CGR.n=-1;
  for(let i=0;i<5;i++) explode(new V3(H.x+rand(-1,1)*H.hx*.8,CITY.y+4+rand(0,10),H.z+rand(-1,1)*H.hz*.8),i?1:1.8); for(let i=0;i<34;i++) flake(H.x+rand(-1,1)*H.hx,CITY.y+6+rand(0,12),H.z+rand(-1,1)*H.hz,rand(-20,20),rand(4,26),rand(-20,20),rand(2,6),.16,rand(1.5,4),i%2?H.col:0x4a4f55,16,.3,false,.35); for(let i=0;i<10;i++) wDust(H.x+rand(-1,1)*H.hx,CITY.y+3,H.z+rand(-1,1)*H.hz,4,7,4);
  BSLOT.forEach((s,k)=>{ if(Math.abs(s[0]-H.x)<H.hx+2&&Math.abs(s[1]-H.z)<H.hz) gatParkHit(k,999,by); }); blastHurt(HGD.V.set(H.x,CITY.y+3,H.z),H.hz+4,70,by||null); const b=HGD.burn.find(q=>q.H===H); if(b){ b.t=0; b.T=70; } else HGD.burn.push({H,t:0,T:70,a:0});
  shake+=Math.min(1.2,400/(1+camera.position.distanceTo(HGD.V))); alertMsg('<span class="bigcall">HANGAR '+(H.k+1)+' DESTRUÍDO</span>'); alertT=3; feed('✖ Hangar '+(H.k+1)+' veio abaixo',by&&by.team===player.team?'p':'e'); if(by&&typeof giveMoney==='function') giveMoney(by,300); }
function hangTick(dt){ for(let i=HGD.burn.length-1;i>=0;i--){ const b=HGD.burn[i], H=b.H; b.t+=dt; if(b.t>b.T){ HGD.burn.splice(i,1); continue; } const near=camera.position.distanceToSquared(HGD.V.set(H.x,CITY.y,H.z))<700*700, k=H.alive?.5:Math.max(.25,1-b.t/b.T); b.a+=dt*(near?26:5)*k; while(b.a>=1){ b.a-=1; const x=H.x+rand(-1,1)*H.hx*.8, z=H.z+rand(-1,1)*H.hz*.8, y=CITY.y+(H.alive?rand(8,17):rand(.5,3)); fireS.add(x,y,z,WIND.x*.25+rand(-1,1),rand(5,10),WIND.z*.25+rand(-1,1),rand(.5,1),rand(2.6,4.6)*k,.8,FIRE0,FIRE1,.85,3,.9); if(Math.random()<.45) smokeS.add(x,y+3,z,WIND.x*.6,rand(7,12),WIND.z*.6,rand(3,5),4,16,[.11,.10,.10],[.3,.29,.28],.6,1.5,.4); } } }
function hangReset(){ HGD.burn.length=0; for(const H of HANG){ H.alive=true; H.hp=260; H.smk=false; H.m.visible=true; if(H.sign) H.sign.visible=true; if(H.ruin) H.ruin.visible=false; for(const q of H.C){ q.c.y0=q.y0; q.c.y1=q.y1; } } for(const p of PLAT) if(p.hgY!==undefined){ p.y1=p.hgY; p.hgY=undefined; } CGR.n=-1; }
const hangAt=(x,z,m)=>HANG.find(H=>H.alive&&Math.abs(x-H.x)<H.hx+m&&Math.abs(z-H.z)<H.hz+m);
{ const e2=explode; explode=function(p,sc){ e2(p,sc); if(R.stage!=='live'||HGD.in||sc<.5||p.y>CITY.y+40) return; const H=hangAt(p.x,p.z,9*Math.min(1.6,sc)); if(H){ HGD.in=true; try{ hangHit(H,42*sc,null); }catch(e){ console.error('hangar',e); } HGD.in=false; } };
  const g0=gatBullet; gatBullet=function(b,p0){ if(g0(b,p0)) return true; const p=b.pos; if(R.stage==='live'&&p.y<CITY.y+22&&inBase(p.x,p.z,0)){ const H=hangAt(p.x,p.z,0); if(H&&p.y<CITY.y+.78*Math.sqrt(Math.max(0,H.hz*H.hz-(p.z-H.z)*(p.z-H.z)))+1.5){ hangHit(H,b.dmg*(b.rk?4:.45),fighters[personIdx(b.owner)]||null); for(let n=0;n<4;n++) pSpark(p.x,p.y,p.z,26); return true; } } return false; };
  const s2=liveSetupRound; liveSetupRound=function(){ try{ hangReset(); }catch(e){ console.error('hangar: reset',e); } return s2.apply(this,arguments); };
  const u3=liveUpdate; liveUpdate=function(dt){ u3(dt); if(HGD.burn.length) hangTick(dt); }; }

/* ---------- opções (tecla O): volume, sensibilidade do mouse, eixo invertido e qualidade (automática ou fixa); guarda no navegador ---------- */
const OPT={vol:1,sens:1,inv:false,q:-1,open:false,el:null};
function optSave(){ try{ localStorage.setItem('dogfight_opt',JSON.stringify({vol:OPT.vol,sens:OPT.sens,inv:OPT.inv,q:OPT.q})); }catch(e){} }
function optApply(){ mouse.sens=OPT.sens; invert=OPT.inv; if(master&&AC){ try{ master.gain.value=muted?0:.55*OPT.vol; }catch(e){} } }
setTimeout(()=>{ try{ const s=JSON.parse(localStorage.getItem('dogfight_opt')||'null'); if(s){ if(s.vol>=0&&s.vol<=1.5) OPT.vol=s.vol; if(s.sens>=.3&&s.sens<=3) OPT.sens=s.sens; OPT.inv=!!s.inv; if(s.q>=-1&&s.q<=2) OPT.q=s.q|0; } }catch(e){} optApply();
  /* qualidade fixa: alta = nível 0, média = 3, baixa = 6; automática deixa o jogo decidir pelo FPS */
  const d0=dqLevel; dqLevel=function(n){ return d0(OPT.q<0?n:[0,3,6][OPT.q]); }; if(OPT.q>=0){ try{ dqLevel(0); }catch(e){} }  try{ const t=document.createElement('div'); t.textContent='O · opções'; t.style.cssText='position:fixed;right:12px;bottom:10px;z-index:5;font:700 10.5px Inter,system-ui,sans-serif;letter-spacing:.08em;color:#fff;opacity:.45;pointer-events:none'; document.body.appendChild(t); }catch(e){} },0);
function optBuild(){ if(OPT.el) return OPT.el; const st=document.createElement('style'); st.textContent='#opts{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:60;width:380px;padding:20px 22px 16px;border-radius:14px;background:linear-gradient(180deg,rgba(14,20,30,.96),rgba(9,13,20,.96));border:1px solid rgba(255,255,255,.14);box-shadow:0 20px 60px rgba(0,0,0,.55);color:#e9eef5;font:600 13px Inter,"Segoe UI",system-ui,sans-serif;display:none}#opts h3{margin:0 0 14px;font-size:12px;letter-spacing:.2em;color:#ffc94a;display:flex;justify-content:space-between}#opts h3 i{font-style:normal;opacity:.5;color:#fff;letter-spacing:.04em;font-size:10.5px}#opts .o{display:grid;grid-template-columns:118px 1fr 44px;gap:10px;align-items:center;margin:11px 0}#opts .o span:last-child{text-align:right;font-variant-numeric:tabular-nums;color:#ffc94a}#opts input[type=range]{width:100%;accent-color:#ffc94a}#opts .q{display:flex;gap:6px;grid-column:2/4}#opts .q button{flex:1;padding:7px 0;border-radius:7px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#e9eef5;font:700 11px Inter,system-ui,sans-serif;cursor:pointer}#opts .q button.on{background:#ffc94a;color:#1a1408;border-color:#ffc94a}#opts .x{margin-top:14px;font-size:11px;opacity:.6;line-height:1.5}'; document.head.appendChild(st);
  const d=document.createElement('div'); d.id='opts'; d.innerHTML='<h3>OPÇÕES <i>O ou Esc fecha</i></h3><div class="o"><span>Volume</span><input type="range" id="oVol" min="0" max="150" step="5"><span id="oVolV"></span></div><div class="o"><span>Sensibilidade</span><input type="range" id="oSen" min="3" max="30" step="1"><span id="oSenV"></span></div><div class="o"><span>Eixo vertical</span><div class="q" id="oInv"><button data-v="0">Normal</button><button data-v="1">Invertido</button></div></div><div class="o"><span>Qualidade</span><div class="q" id="oQ"><button data-v="-1">Auto</button><button data-v="0">Alta</button><button data-v="1">Média</button><button data-v="2">Baixa</button></div></div><div class="x">Auto ajusta nitidez, sombra e vegetação para segurar o FPS. M silencia · [ e ] também mudam a sensibilidade · F3 mostra o FPS.</div>'; document.body.appendChild(d); OPT.el=d;
  const $o=id=>d.querySelector('#'+id), sync=()=>{ $o('oVol').value=Math.round(OPT.vol*100); $o('oVolV').textContent=Math.round(OPT.vol*100)+'%'; $o('oSen').value=Math.round(OPT.sens*10); $o('oSenV').textContent=OPT.sens.toFixed(1); d.querySelectorAll('#oInv button').forEach(b=>b.classList.toggle('on',(b.dataset.v==='1')===OPT.inv)); d.querySelectorAll('#oQ button').forEach(b=>b.classList.toggle('on',+b.dataset.v===OPT.q)); }; OPT.sync=sync;
  $o('oVol').addEventListener('input',e=>{ OPT.vol=+e.target.value/100; optApply(); optSave(); sync(); }); $o('oSen').addEventListener('input',e=>{ OPT.sens=+e.target.value/10; optApply(); optSave(); sync(); });
  $o('oInv').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; OPT.inv=b.dataset.v==='1'; optApply(); optSave(); sync(); });
  $o('oQ').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; OPT.q=+b.dataset.v; try{ dqLevel(OPT.q<0?(DQ.lv||0):0); }catch(er){} optSave(); sync(); });
  for(const ev of ['mousedown','mouseup','click','keydown']) d.addEventListener(ev,e=>e.stopPropagation()); return d; }
function optToggle(on){ const d=optBuild(); OPT.open=on===undefined?!OPT.open:on; d.style.display=OPT.open?'block':'none'; if(OPT.open){ OPT.sens=mouse.sens; OPT.inv=invert; OPT.sync(); try{ if(document.pointerLockElement) document.exitPointerLock(); }catch(e){} } }
addEventListener('keydown',e=>{ if(e.code==='KeyO'&&!e.repeat&&!(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))) optToggle(); else if(e.code==='Escape'&&OPT.open) optToggle(false); else if(e.code==='BracketLeft'||e.code==='BracketRight'||e.code==='KeyM') setTimeout(()=>{ OPT.sens=mouse.sens; if(e.code==='KeyM') optApply(); else optSave(); },0); });

/* a linha de controles do painel de voo aparece e some: dica serve na primeira decolagem, depois é texto ocupando tela */
{ const IH={t:0}; const u6=liveUpdate; liveUpdate=function(dt){ u6(dt); const e=document.getElementById('ihint'); if(!e) return;
    if(pMode()==='plane'){ IH.t+=dt; e.classList.toggle('off',IH.t>14);
      /* dentro do avião o cartão de controles do boneco não serve para nada e é o maior bloco de texto da tela */
      const h=document.getElementById('hint'); if(h&&h.style.opacity!=='0'&&/WASD|anda/.test(h.innerHTML)) h.style.opacity=0;
    } else { IH.t=0; e.classList.remove('off'); } }; }

/* ---------- o estado do avião é o próprio avião, em 3D, no canto da tela ----------
   Um desenho chapado não lê como avião. Aqui roda um segundo renderizador pequeno (126x106), com um modelo
   próprio feito pela mesma fábrica do avião de verdade: materiais separados, então dá para pintar a parte
   machucada sem encostar no avião que o jogador pilota. O modelo copia a inclinação real, então o painel
   serve de horizonte artificial e de estado de dano ao mesmo tempo. */
const PVU={ok:0,t:0,R:null,S:null,C:null,g:null,P:null,team:'',e:new THREE.Euler(),q:new THREE.Quaternion(),c:new THREE.Color(),st:{},sm:[],shk:0,n:0,last:0,v:new THREE.Vector3()};
const PVW=172, PVH=132;
function pvBuild(team){ const g=PVU.g; while(g.children.length) g.remove(g.children[0]); const P=buildParts(TEAMCOL[team]); PVU.st={}; for(const k in P){ g.add(P[k].group); PVU.st[k]={p0:P[k].group.position.clone(),f:1,hit:0,out:0,vx:0}; } PVU.P=P; PVU.team=team; }
function pvInit(){ const cv=document.getElementById('pcv'); if(!cv||typeof buildParts!=='function') return false;
  const R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'low-power'});
  R.setPixelRatio(Math.min(2,Math.max(1.5,devicePixelRatio||1))); R.setSize(PVW,PVH,false); R.outputEncoding=THREE.sRGBEncoding; R.toneMapping=THREE.ACESFilmicToneMapping; R.toneMappingExposure=1.05;
  const S=new THREE.Scene(), C=new THREE.PerspectiveCamera(28,PVW/PVH,1,120);
  C.position.set(0,6.6,18.4); C.lookAt(0,.1,-.2);
  /* luz de estúdio: principal quente de cima, contraluz fria forte que recorta a silhueta contra a cidade */
  S.add(new THREE.HemisphereLight(0xdcecff,0x2a2622,.8));
  const d=new THREE.DirectionalLight(0xfff0d4,1.7); d.position.set(5,9,7); S.add(d);
  const d2=new THREE.DirectionalLight(0x9cc8ff,1.05); d2.position.set(-6,4,-9); S.add(d2);
  const g=PVU.g=new THREE.Group(); g.scale.setScalar(.9); g.position.set(0,.2,.4); S.add(g);
  { const c=document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d'), G=x.createRadialGradient(32,32,2,32,32,31); G.addColorStop(0,'rgba(255,255,255,.85)'); G.addColorStop(.5,'rgba(255,255,255,.38)'); G.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=G; x.fillRect(0,0,64,64); const t=new THREE.CanvasTexture(c);
    for(let i=0;i<14;i++){ const m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,opacity:0})); m.visible=false; S.add(m); PVU.sm.push({m,t:9,x:0,y:0,z:0,k:0}); } }
  PVU.R=R; PVU.S=S; PVU.C=C; PVU.ok=1; return true; }
/* fumaça ou fogo saindo da parte ferida: a mesma leitura de quem olha o avião de verdade */
function pvPuff(k,fire){ const q=PVU.sm.find(q=>q.t>=1); if(!q) return; const v=PVU.v.set(k==='wingL'?-3.4:k==='wingR'?3.4:0,.3,k==='engine'?-2.6:k==='tail'?4:0).applyQuaternion(PVU.g.quaternion).multiplyScalar(.9).add(PVU.g.position); q.t=0; q.x=v.x+(Math.random()-.5)*.4; q.y=v.y; q.z=v.z; q.k=fire?1:0; }
function pvTick(me){ if(!PVU.ok&&!pvInit()) { PVU.ok=-1; return; } if(PVU.ok<0) return;
  const now=performance.now(), dt=Math.min(.06,(now-PVU.last)/1000); if(dt<.028) return; PVU.last=now; /* 30 por segundo basta neste tamanho */
  const team=me.team==='D'?'D':'A'; if(PVU.team!==team) pvBuild(team); const P=PVU.P;
  for(const k in P){ const r=me.parts[k], s=PVU.st[k]; if(!r) continue; const f=r.alive?Math.max(0,r.hp/r.max):0, g=P[k].group;
    if(f<s.f-.004){ s.hit=1; PVU.shk=Math.min(1,PVU.shk+.35+(s.f-f)*2); } if(r.alive&&s.f<=0){ s.out=0; g.position.copy(s.p0); g.rotation.set(0,0,0); g.scale.setScalar(1); } s.f=r.alive?f:0; s.hit=Math.max(0,s.hit-dt*3.2);
    /* parte arrancada: solta, gira e cai para fora do quadro em vez de sumir de uma vez */
    if(!r.alive){ if(s.out===0){ s.out=.001; s.vx=(k==='wingL'?-1:k==='wingR'?1:Math.random()-.5)*3; PVU.shk=1; } s.out+=dt; if(s.out<1.5){ g.visible=true; g.position.x=s.p0.x+s.vx*s.out; g.position.y=s.p0.y+1.4*s.out-6*s.out*s.out; g.rotation.z=-s.vx*s.out*.8; g.rotation.x=s.out*1.6; g.scale.setScalar(Math.max(.05,1-s.out*.45)); } else g.visible=false; }
    else g.visible=true;
    /* escurece como queimado (vermelho sobre avião vermelho não lia nada); no acerto acende por um instante */
    const c=PVU.c.setHex(0x0b0807), k2=f>.9?0:Math.min(.9,(1-f)*1.15);
    for(const q of P[k].mats){ if(!q||!q.m) continue; q.m.color.copy(q.base||WHITE1).lerp(c,k2); if(q.m.emissive){ const low=r.alive&&f<.6?Math.max(0,Math.sin(time*(f<.35?9:5)))*(f<.35?.85:.4):0; /* pisca amarelo: vermelho sobre avião vermelho não aparece */ if(s.hit>0){ q.m.emissive.setHex(0xffb060); q.m.emissiveIntensity=s.hit*.9; } else { q.m.emissive.setHex(low?0xffc400:0x000000); q.m.emissiveIntensity=low; } } }
    if(r.alive&&f<.55&&Math.random()<dt*(f<.3?11:5)) pvPuff(k,f<.3&&Math.random()<.5); }
  for(const q of PVU.sm){ if(q.t>=1){ q.m.visible=false; continue; } q.t+=dt*1.15; q.y+=dt*1.5; q.z+=dt*3; const u=q.t, m=q.m; m.visible=true; m.position.set(q.x,q.y,q.z); m.scale.setScalar(.7+u*2.4); m.material.opacity=(1-u)*(q.k?.85:.5); m.material.color.setHex(q.k&&u<.4?0xff8a2a:0x4a4744); }
  /* inclinação real sem o rumo: horizonte artificial. Segue com uma pequena inércia, e treme quando leva tiro */
  PVU.shk=Math.max(0,PVU.shk-dt*2.6); PVU.e.setFromQuaternion(me.q,'YXZ'); PVU.e.y=0; const h=PVU.shk*PVU.shk*.16; PVU.e.x+=(Math.random()-.5)*h; PVU.e.z+=(Math.random()-.5)*h*2; PVU.q.setFromEuler(PVU.e); PVU.g.quaternion.slerp(PVU.q,1-Math.exp(-14*dt));
  const pr=P.engine&&P.engine.prop; if(pr) pr.rotation.z+=(me.rpm||0)*1.6+.16;
  PVU.R.render(PVU.S,PVU.C); }
const WHITE1=new THREE.Color(0xffffff);
