/* ================= RITMO DO ROUND: batalha aérea de verdade, três cargas, reforços de paraquedas e caixas de suprimento =================
   Antes a 1ª bomba desarmada encerrava tudo aos 90 s, sem combate. Agora:
   · os caças brigam no ar antes de saltar;  · quem morre volta de paraquedas enquanto o time tiver reforços;
   · os terroristas têm 3 cargas: desarmar uma não acaba o round, só gasta a carga;  · suprimentos caem no meio da cidade e viram disputa */
const RVN={A:15,D:11}, CHG=3, RND={rv:{A:RVN.A,D:RVN.D},ch:CHG,next:0,rt:[],air:[],sup:[],supT:60,saved:0,hot:0,ov:0};
function roundInit(){ RND.rv={A:RVN.A,D:RVN.D}; RND.ch=CHG; RND.next=0; RND.rt=[]; RND.saved=0; RND.last=null; RND.supT=rand(70,85); RND.air=planes.map((p,i)=>(i===BOMB.holder||crewOf(i).indexOf(BOMB.holder)>=0)?rand(104,114):rand(80,118)); supClear(); }
const airTime=i=>LIVE.start==='navio'&&LIVE.t<(RND.air[i]||0);
function respawnIn(i){ return LIVE.mode[i]==='morto'&&RND.rv[planes[i].team]>0&&RND.rt[i]?Math.max(0,RND.rt[i]-LIVE.t):-1; }
/* volta num salto a partir da borda da cidade, do lado do próprio time */
function reinforce(i){ const t=planes[i].team, F=fighters[i], a=(t==='A'?Math.PI*.15:Math.PI*1.15)+rand(-.55,.55), r=rand(330,410), pos=new V3(CITY.x+Math.cos(a)*r,ZY(CITY.x+Math.cos(a)*r)+rand(230,280),CITY.z+Math.sin(a)*r), v=new V3(CITY.x-pos.x,0,CITY.z-pos.z).normalize().multiplyScalar(55);
  RND.rv[t]--; RND.rt[i]=0; F.items=F.items||{}; if(i>0||LIVE.auto){ if(F.weapon==='pistola'||!F.buyW){ F.weapon=pick(['smg','fuzil','fuzil']); F.buyW=F.weapon; } } else if(!F.buyW){ F.buyW='smg'; }
  setMode(i,'saltando',{pos,vel:v,hp:100,why:'reforço'}); if(fighters[i].jumping) fighters[i].jumping.rv=true; if(i===0){ R.deathT=0; if(!LIVE.auto) alertMsg('<span class="bigcall">DE VOLTA!</span><br>REFORÇO DE PARAQUEDAS · restam '+RND.rv[t]); } }
function roundTick(dt){ if(R.phase!=='play'||R.stage!=='live') return;
  if(!RND.hot){ RND.hot=1; roundInit(); }
  for(let i=0;i<planes.length;i++){ if(LIVE.mode[i]!=='morto'){ RND.rt[i]=0; continue; } const t=planes[i].team; if(!RND.rt[i]) RND.rt[i]=LIVE.t+(i===0?6:rand(7,11)); else if(RND.rv[t]>0&&LIVE.t>=RND.rt[i]&&(R.timer>8||C4.state==='armed')) reinforce(i); }
  // próxima carga: depois de um desarme há uma pausa, e a bomba vai para um terrorista vivo
  if(RND.next>0){ RND.next-=dt; if(RND.next<=0){ if(!giveCharge()) RND.next=1.5; } }
  // bomba esquecida no chão: depois de 22 s um terrorista vivo recebe outra, para o round não morrer
  if(BOMB.state==='dropped'){ RND.dT=(RND.dT||0)+dt; if(RND.dT>22){ RND.dT=0; if(LIVE.beam) LIVE.beam.visible=false; giveCharge(); } } else RND.dT=0;
  supTick(dt); }
function giveCharge(){ const site=SITES.filter(q=>!siteDone(q)); if(!site.length) return false; const nx=site.find(q=>q!==RND.last)||site[0]; LIVE.site=nx; const np=sitePos(nx); let best=-1,bd=1e9;
  for(let i=0;i<planes.length;i++){ if(planes[i].team!=='A'||!personAlive(i)||LIVE.mode[i]==='heli'||LIVE.mode[i]==='passageiro') continue; const b=bodyOf(i), d=(b&&b.pos?b.pos.distanceTo(np):5000)+(LIVE.mode[i]==='chao'?0:LIVE.mode[i]==='saltando'?250:3000); if(d<bd){ bd=d; best=i; } } if(best<0) return false;
  C4.on=false; C4.state=''; C4.keep=false; C4.by=null; C4.prog=0; if(C4.mesh) C4.mesh.visible=false; BOMB.state='carried'; BOMB.holder=best; BOMB.prog=0; const T=player.team==='A';
  alertMsg('<span class="bigcall">'+(RND.ch===1?'ÚLTIMA CARGA':'NOVA CARGA')+'</span><br>'+(T?(best===0?'A BOMBA ESTÁ COM VOCÊ — PONTO '+nx.name:planes[best].name+' LEVA A BOMBA AO PONTO '+nx.name):'ELES VÃO AO PONTO '+nx.name)); alertT=4; sfx.horn&&sfx.horn(); return true; }
/* desarme: gasta uma carga; acabou o estoque, acabou o round */
function chargeDefused(){ RND.ch--; RND.last=C4.site; R.timer=Math.max(RND.saved,95); C4.on=false; C4.state='gasta'; C4.by=null; C4.prog=0; BOMB.state='none'; BOMB.holder=-1; if(RND.ch<=0) return true; RND.next=9;
  const T=player.team==='A'; alertMsg('<span class="bigcall">BOMBA DESARMADA!</span><br>'+(T?'AINDA TEMOS ':'ELES AINDA TÊM ')+RND.ch+(RND.ch===1?' CARGA':' CARGAS')); alertT=4; feed(ICO.bomb+' Carga gasta · restam '+RND.ch,T?'e':'p'); return false; }
function roundCheck(){ const one=LIVE.boom.length>0, nm=one?'PONTO '+LIVE.boom[0].name.split(' ')[0]+' DESTRUÍDO':'', out=(a,d)=>endRound('D',one?'A POLÍCIA SALVOU O OUTRO PONTO'+(a?' — '+a:''):d); // regra única: terrorista precisa destruir os DOIS pontos; a polícia precisa salvar um
  if(C4.state==='exploded'&&!C4.handled){ C4.handled=true; RND.ch--; RND.last=C4.site; siteBoom(C4.site); if(R.phase!=='play') return; if(RND.ch<=0) return out('ACABARAM AS CARGAS',''); R.timer=Math.max(RND.saved,110); return; }
  if(C4.state==='defused'){ if(chargeDefused()) return out('A ÚLTIMA CARGA FOI DESARMADA','AS '+CHG+' BOMBAS FORAM DESARMADAS!'); return; }
  const armed=C4.on&&C4.state==='armed', gone=t=>teamAlive(t)===0&&RND.rv[t]<=0;
  if(gone('D')) return endRound('A','A POLÍCIA FICOU SEM REFORÇOS'); if(armed) return;
  if(gone('A')) return out('TERRORISTAS SEM REFORÇOS','TERRORISTAS ELIMINADOS, SEM REFORÇOS');
  if(R.timer<=0&&!(BOMB.prog>0)) return out('O TEMPO ACABOU',RND.ch<CHG?'TEMPO ESGOTADO — A CIDADE RESISTIU':'TEMPO ESGOTADO — A BOMBA NÃO FOI PLANTADA'); }

/* ---------- suprimento: caixa de paraquedas que balança, bate no chão, tomba e vira disputa ---------- */
const SUP_K={cura:['KIT MÉDICO',0x3fd07a,'Vida cheia e colete'],arma:['ARMAMENTO',0xffb02e,'Fuzil, granadas e munição'],grana:['DINHEIRO',0x6fe0ff,'+$1500']};
let SUPM=null; function supMat(){ return SUPM||(SUPM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75,metalness:.08,side:THREE.DoubleSide})); }
const SUPG={}; function supGeo(k){ if(SUPG[k]) return SUPG[k]; const c=SUP_K[k][1], L=[vbox(2.6,2.6,2.6,0,0,0,0x5d6b4a)]; [-1,1].forEach(a=>{ [-1,1].forEach(b=>{ L.push(vbox(.3,2.75,.3,a*1.25,0,b*1.25,0x2c3326),vbox(2.75,.3,.3,0,a*1.25,b*1.25,0x2c3326),vbox(.3,.3,2.75,a*1.25,b*1.25,0,0x2c3326)); }); L.push(vbox(.08,1.1,1.1,a*1.32,0,0,c),vbox(1.1,1.1,.08,0,0,a*1.32,c),vbox(1.1,.08,1.1,0,a*1.32,0,c)); }); return SUPG[k]=vmerge(L); }
let SUPC=null; function supChute(){ if(SUPC) return SUPC; const L=[], cs=[0xf4efe2,0xe2742e]; for(let i=0;i<12;i++){ const a0=i/12*6.283,a1=(i+1)/12*6.283, rows=[]; for(let j=0;j<=6;j++){ const u=j/6*1.35, r=Math.sin(u)*6, y=Math.cos(u)*4.6+6, R=[]; for(let k=0;k<=3;k++){ const a=a0+(a1-a0)*k/3, b=1+Math.sin(k/3*Math.PI)*.05*j/6; R.push([Math.cos(a)*r*b,y,Math.sin(a)*r*b]); } rows.push(R); } L.push(vpaint(loft(rows),cs[i%2]),vrod([Math.cos(a0)*5.85,7,Math.sin(a0)*5.85],[Math.cos(a0)*.9,1.4,Math.sin(a0)*.9],.035,0xe9e4d8,4)); } return SUPC=vmerge(L); }
function supDrop(){ let x=0,z=0; for(let n=0;n<60;n++){ const a=rand(0,6.283), d=rand(25,130); x=CITY.x+Math.cos(a)*d; z=CITY.z+Math.sin(a)*d; if(!COL.some(o=>!(o.house&&!o.house.alive)&&Math.abs(x-o.x)<o.hx+5&&Math.abs(z-o.z)<o.hz+5)&&!RAMPS.some(o=>Math.abs(x-o.x)<o.hx+4&&Math.abs(z-o.z)<o.hz+4)) break; }
  const k=pick(['cura','arma','arma','grana']), g=new THREE.Group(), bx=new THREE.Mesh(supGeo(k),supMat()), ch=new THREE.Mesh(supChute(),supMat()); bx.castShadow=ch.castShadow=true; g.add(bx,ch); scene.add(g); const b=rbNew(new V3(x,ZY(x)+150,z),new Q(),boxPts(1.3,1.3,1.3),{e:.22,mu:.55,im:.6,fl:30});
  RND.sup.push({k,g,bx,ch,b,air:true,t:0,sw:0,sv:0,x,z}); feed(ICO.kit?ICO.kit+' ':''+'Suprimento caindo no centro: '+SUP_K[k][0],'p'); if(!LIVE.auto&&LIVE.mode[0]==='chao') alertMsg('SUPRIMENTO CAINDO: '+SUP_K[k][0]); }
function supTake(s,f){ const it=f.items||(f.items={}); if(s.k==='cura'){ f.hp=100; f.bleed=0; it.armor=true; dressRobot(f,true); } else if(s.k==='arma'){ f.buyW='fuzil'; if(f.weapon!=='sniper') f.setWeapon('fuzil'); f.primary=f.weapon==='pistola'?'fuzil':f.weapon; for(const q in f.ammo) f.ammo[q]={mag:MWEAP[q].mag,res:MWEAP[q].reserve}; f.nades=(f.nades||0)+3; f.smokes=(f.smokes||0)+1; it.helmet=true; dressRobot(f,true); } else giveMoney(f,1500);
  feed(f.name+' pegou '+SUP_K[s.k][0].toLowerCase(),f.team===player.team?'p':'e'); if(f===fighters[0]&&!LIVE.auto) alertMsg('<span class="bigcall">'+SUP_K[s.k][0]+'</span><br>'+SUP_K[s.k][2]); sfx.heal&&sfx.heal(); for(let i=0;i<16;i++) pSpark(s.b.p.x,s.b.p.y+1,s.b.p.z,20); }
function supClear(){ RND.sup.forEach(s=>{ scene.remove(s.g); if(s.mk) s.mk.style.display='none'; }); RND.sup.length=0; }
function supTick(dt){ if(LIVE.t>70){ RND.supT-=dt; if(RND.supT<=0&&RND.sup.length<2){ RND.supT=rand(38,52); supDrop(); } }
  for(let i=RND.sup.length-1;i>=0;i--){ const s=RND.sup[i], b=s.b; s.t+=dt;
    if(s.air){ b.p.y-=15*dt; b.p.x+=Math.sin(s.t*.7+s.x)*1.6*dt; b.p.z+=Math.cos(s.t*.55+s.z)*1.6*dt; s.sv+=(-s.sw*5-s.sv*.35+Math.sin(s.t*1.3)*.5)*dt; s.sw=clamp(s.sw+s.sv*dt,-.4,.4); b.q.setFromAxisAngle(PV[10].set(Math.cos(s.x),0,Math.sin(s.x)),s.sw); if(b.p.y-1.5<pGround(b.p.x,b.p.z,b.p.y)){ s.air=false; s.fold=0; b.v.set(s.sv*6,-13,s.sv*4); b.w.set(rand(-2,2),rand(-1,1),rand(-2,2)); s.cp=b.p.clone(); smokeS.add(b.p.x,b.p.y-1,b.p.z,0,3,0,1.4,3,10,DUST0,DUST1,.5,-1,.9); if(AC&&!muted) noise(Math.min(.3,att(b.p)),.2,180,.8,'lowpass',70); } }
    else rbStep(b,dt);
    s.g.position.copy(b.p); s.bx.quaternion.copy(b.q); if(s.air) s.ch.quaternion.copy(b.q); else if(s.ch.visible){ s.fold+=dt/2.2; const f=Math.min(1,s.fold); s.ch.position.set(f*7,-f*8.5,f*3); s.ch.scale.set(1+f*.15,Math.max(.03,1-f),1+f*.15); if(f>=1) s.ch.visible=false; }
    if(R.phase==='play'){ for(const f of fighters){ if(!f.alive||f.jumping||f.deck||!f.spawned) continue; if(f.pos.distanceToSquared(b.p)<17){ supTake(s,f); s.dead=true; break; } } } if(b.gone||s.t>75) s.dead=true;
    if(!s.mk) s.mk=mkMarker('obj','<div class="ring"></div><div class="arr">➤</div><div class="lab"></div>'); const see=!LIVE.auto&&(LIVE.mode[0]==='chao'||LIVE.mode[0]==='saltando')&&!s.dead; if(see){ const me=fighters[0]; placeEl(s.mk,PV[11].copy(b.p).setY(b.p.y+4),SUP_K[s.k][0]+' · '+Math.round(me.pos.distanceTo(b.p))+' m',false); } else s.mk.style.display='none';
    if(s.dead){ scene.remove(s.g); s.mk.remove&&s.mk.remove(); RND.sup.splice(i,1); } } }
/* bot perto de uma caixa desvia para pegar */
function supGoal(f){ if(!RND.sup.length||BOMB.holder===fighters.indexOf(f)) return null; for(const s of RND.sup){ if(s.air&&s.b.p.y>ZY(s.b.p.x)+45) continue; const d=Math.hypot(s.b.p.x-f.pos.x,s.b.p.z-f.pos.z); if(d<62) return PV[12].set(s.b.p.x,mGroundY(s.b.p.x,s.b.p.z,ZY(s.b.p.x)+3),s.b.p.z); } return null; }

/* ---------- placar extra: reforços, cargas e a contagem de quem caiu ---------- */
function roundHud(){ let e=document.getElementById('rvb'); if(!e){ const st=document.createElement('style'); st.textContent='#rvb{display:none;align-items:center;justify-content:space-between;gap:18px;margin-top:5px;font-size:12px;font-weight:700}#rvb span b{font-size:15px;margin:0 3px}#rvb .c i{display:inline-block;width:11px;height:11px;margin:0 2px;border-radius:3px;background:#ffb02e}#rvb .c i.x{background:rgba(255,255,255,.18)}#rvw{position:fixed;left:50%;top:34%;transform:translateX(-50%);z-index:7;text-align:center;color:#fff;font-weight:800;font-size:16px;text-shadow:0 2px 8px #000;pointer-events:none;display:none}#rvw b{display:block;font-size:64px;line-height:1;color:#ffc53d;font-variant-numeric:tabular-nums}'; document.head.appendChild(st); e=document.createElement('div'); e.id='rvb'; const sb=$('sb'); if(sb) sb.appendChild(e); const w=document.createElement('div'); w.id='rvw'; document.body.appendChild(w); }
  const w=document.getElementById('rvw'); const on=R.stage==='live'&&R.phase==='play'&&RND.hot; e.style.display=on?'flex':'none'; if(!on){ w.style.display='none'; return; }
  const me=player.team, fo=me==='A'?'D':'A'; let c=''; for(let i=0;i<CHG;i++) c+='<i class="'+(i<RND.ch?'':'x')+'"></i>'; setH('rvb','<span>Reforços <b>'+RND.rv[me]+'</b></span><span class="c">Bombas '+c+'</span><span><b>'+RND.rv[fo]+'</b> Reforços</span>');
  if(LIVE.auto||LIVE.mode[0]!=='morto'){ w.style.display='none'; return; } w.style.display='block'; const s=respawnIn(0); setH('rvw',s>=0?'<b>'+Math.ceil(s)+'</b>Você volta de paraquedas · '+RND.rv[me]+' reforços do time':'Sem reforços: você assiste até o fim do round'); }
