/* ================= SONS GRAVADOS: tiros, explosões, desabamento, motores, passos e ambiente (amostras do ElevenLabs em src_smpd.js) ================= */
const SMP={b:{},n:0,T:{},lp:{},init:false,eOff:false,cOff:false,sn:0};
const SMPG={stepc1:.34,stepc2:.15,stepg1:.30,stepg2:.70,land:.55,boom:.78,boom2:.8,thud:1.2,reload:2.6,glass:1.2}; // acerto de volume entre amostras
function smpInit(){ if(SMP.init||!AC||typeof atob!=='function'||!AC.decodeAudioData) return; SMP.init=true;
  for(const k in SMPD){ try{ const bin=atob(SMPD[k]), u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i); const pr=AC.decodeAudioData(u.buffer,b=>{ SMP.b[k]=b; },()=>{}); if(pr&&pr.catch) pr.catch(()=>{}); }catch(e){} } }
{ const i0=initAudio; initAudio=function(){ i0.apply(this,arguments); smpInit(); }; }
/* toca uma amostra pelo "master" do momento (dentro de sndAt ela já sai com lado, distância e eco). Devolve false se a amostra ainda não existe: aí vale o som sintético antigo */
function smp(name,vol,rate,gap){ const b=SMP.b[name]; if(!b) return false; if(!AC||muted||!master||!(vol>.004)) return true; const t=AC.currentTime; if(gap){ if(t<(SMP.T[name]||0)) return true; SMP.T[name]=t+gap; } { const q=vol*(SMPG[name]||1); if(SMP.n>(q>.18||name.startsWith('step')?44:q>.07?26:16)) return true; } /* cheio de som, o fraco e distante cede lugar ao forte e aos passos */
  try{ const s=AC.createBufferSource(), g=AC.createGain(); s.buffer=b; s.playbackRate.value=rate||1; g.gain.value=Math.min(1.6,vol*(SMPG[name]||1)); s.connect(g); g.connect(master); SMP.n++; s.onended=()=>{ SMP.n--; }; s.start(t); }catch(e){} return true; }
/* laço contínuo (motor, mar, vento): a amostra tem 0,3 s a mais no fim, então o laço fecha sem estalo */
function smpLoop(name){ let L=SMP.lp[name]; if(L) return L; const b=SMP.b[name]; if(!b||!AC||!master) return null; try{ const s=AC.createBufferSource(), g=AC.createGain(); s.buffer=b; s.loop=true; s.loopStart=.1; s.loopEnd=Math.min(b.duration-.02,.1+(SMPL[name]||b.duration-.3)); g.gain.value=0; s.connect(g); g.connect(master); s.start(0,.1); L=SMP.lp[name]={s,g}; }catch(e){ L=SMP.lp[name]={dead:1}; } return L; }
function smpSet(name,gain,rate){ const L=smpLoop(name); if(!L||L.dead) return false; const t=AC.currentTime; try{ L.g.gain.setTargetAtTime(muted?0:Math.max(0,gain),t,.12); if(rate) L.s.playbackRate.setTargetAtTime(rate,t,.1); }catch(e){} return true; }
function smpShot(f,W){ const nm=W===MWEAP.sniper?'sniper':W===MWEAP.pistola?'pistol':W===MWEAP.smg?'smg':'rifle'; if(!SMP.b[nm]) return false; const me=f.isPlayer&&!f.botCtl, a=f.isPlayer?1:Math.min(1,att(f.pos)*2.2); if(a<.03) return true; const v=a*(me?1:.8); if(nm==='pistol'){ smp('pistol',.6*v,rand(.95,1.05)); smp('smg',.42*v,rand(.76,.84)); } else smp(nm,(nm==='sniper'?.95:nm==='smg'?.5:.55)*v,rand(.94,1.06)); return true; }
/* mar, vento e pássaros no lugar do chiado. O volume é refeito a cada quadro pela câmera (não fica preso quando a física da cidade está parada):
   o mar só se ouve perto da água e do chão, e some dentro de aeronave em voo; o vento é discreto e os pássaros ficam ao fundo */
function smpAmb(){ if(!SMP.b.sea||!SMP.b.wind) return false; const A=SND.amb, t=AC.currentTime; try{ A.sea.g.gain.setTargetAtTime(0,t,.3); A.wind.g.gain.setTargetAtTime(0,t,.3); }catch(e){} SND.bird=9; return true; }
function smpAmbTick(){ if(!SMP.b.sea||!SMP.b.wind) return; const now=performance.now(); if(now<(SMP.at||0)) return; SMP.at=now+200; const c=camera.position, live=R.stage==='live', on=R.phase==='play'&&!muted&&!paused, m=live?LIVE.mode[0]:'aviao', ground=Math.max(0,terrainH(c.x,c.z)), alt=Math.max(0,c.y-ground);
  const fly=m==='saltando'||((m==='aviao'||m==='passageiro'||!live)&&!(player&&player.landState))||(m==='heli'&&typeof helis!=='undefined'&&helis[0]&&!helis[0].landed);
  let coast=0; if(on&&alt<50) for(let a=0;a<6.283;a+=.785){ if(terrainH(c.x+Math.cos(a)*90,c.z+Math.sin(a)*90)<.5) coast+=.125; }
  const sea=on?Math.min(1,coast*1.5)*clamp(1-alt/42,0,1)*(fly?clamp(1-alt/14,0,1):1)*(.085+.02*Math.sin(time*.8)):0;
  const wind=on?(fly?.022+clamp(alt/400,0,1)*.03:.010+clamp((c.y-60)/420,0,1)*.035):0, night=typeof NIGHT!=='undefined'&&NIGHT.v>.5;
  smpSet('sea',sea,1); smpSet('wind',wind,.85+clamp(alt/400,0,.4)); if(SMP.b.birds) smpSet('birds',on&&!night&&!fly&&alt<45?.045*clamp(1.1-coast,.3,1):0,1); }
/* motores: avião do jogador, helicóptero (o seu ou o mais perto) e carro */
function smpTick(){ if(!AC||!SMP.init||!master||typeof SND==='undefined'||!SND.on) return; smpAmbTick();
  if(SMP.b.plane&&engA){ if(!SMP.eOff){ SMP.eOff=true; try{ engA.g.disconnect(); }catch(e){} }
    const on=inFlight()&&pMode()==='plane'&&player.alive&&!paused, ea=player.parts?player.parts.engine.alive&&player.fuel>0:false, rp=player.landState&&R.stage==='live'?(GSTATES[player.landState]?(player.rpm||0):1):1;
    const g=on?(ea?(.05+.05*player.throttle+(player.turboOn?.03:0))*rp:.012):(R.phase==='menu'&&player.alive?.03:0), f=on?(40+player.throttle*60+player.speed*.12)*(.35+.65*rp):70; smpSet('plane',g*3.2,clamp(f/92,.5,1.7)); }
  if(SMP.b.heli){ let g=0, r=1; if(R.stage==='live'&&R.phase==='play'&&!paused&&typeof helis!=='undefined'){ const me=helis[0]; if(me&&me.alive&&LIVE.mode[0]==='heli'){ const w=clamp((me.rotW||0)/28,0,1); g=.08+.26*w; r=.72+.36*w; } else { let bd=420; for(let i=1;i<helis.length;i++){ const h=helis[i]; if(!h.alive||LIVE.mode[i]!=='heli'||h.landed) continue; const d=camera.position.distanceTo(h.pos); if(d<bd) bd=d; } if(bd<420) g=.30*Math.pow(1-bd/420,2); } } smpSet('heli',g,r); } }
{ const u0=updateCamera; updateCamera=function(dt){ u0.apply(this,arguments); smpTick(); }; }
{ const e0=engTick; engTick=function(){ e0(); if(!SMP.b.car||!AC||!master) return; const E=ENG.o; if(E&&!E.dead&&!SMP.cOff){ SMP.cOff=true; try{ E.g.disconnect(); if(E.sg) E.sg.disconnect(); }catch(e){} }
    let b=null, bd=150; for(const q of DYN) if(q.car&&q.drv&&!q.gone){ const d=q.drv===fighters[0]&&!LIVE.auto?0:camera.position.distanceTo(q.p); if(d<bd){ bd=d; b=q; } }
    const on=b&&!muted&&!paused&&R.phase==='play', k=on?(bd<1?1:Math.pow(1-bd/150,2)*.7):0, r=on?b.rpm||.2:.2; smpSet('car',k*(.15+.22*r+(on&&b.thr>.1?.09:0)),(.62+r*.95)*(on&&b.shT>0?.9:1)); if(SMP.b.skid) smpSet('skid',on&&b.slip&&b.skd>time-.2?k*.28:0,1); }; }
/* o que não passava por sfx: bazuca, míssil, desabamento, vidro, água e recarga */
{ const r0=rktFire; rktFire=function(f,d){ const r=r0.apply(this,arguments); if(AC&&!muted&&f&&f.pos) sndAt(f.pos,()=>{ smp('rocket',.8*(f.isPlayer?1:Math.min(1,att(f.pos)*2)),rand(.94,1.06),.05); },.8); return r; };
  const m0=sfx.missile; sfx.missile=function(p){ sndAt(p,()=>{ if(!smp('missile',.75*att(p),rand(.95,1.05),.08)) m0(p); }); };
  const c0=collapseHouse; collapseHouse=function(h){ const was=h&&h.alive; c0.apply(this,arguments); if(was&&!h.alive&&AC&&!muted){ const p=new V3(CITY.x+h.x,ZY(CITY.x+h.x)+8,CITY.z+h.z); sndAt(p,()=>{ smp('collapse',Math.min(1.4,2.2*att(p)),rand(.85,1.0),.3); },1.4); } };
  const g0=wGlass; wGlass=function(p,n,d){ g0.apply(this,arguments); if(AC&&!muted&&p) sndAt(p,()=>{ smp('glass',.5*att(p),rand(.9,1.15),.16); }); };
  const s0=pSplash; pSplash=function(x,z,s){ s0.apply(this,arguments); if(AC&&!muted&&(s||1)>=1.5){ const p=new V3(x,1,z); sndAt(p,()=>{ smp('splash',.6*att(p)*Math.min(1.5,(s||1)/1.6),rand(.9,1.1),.2); }); } };
  const l0=Fighter.prototype.reload; Fighter.prototype.reload=function(){ const t0=this.reloadT; const r=l0.apply(this,arguments); if(this.reloadT>0&&!(t0>0)&&AC&&!muted){ const me=this.isPlayer&&!this.botCtl, W=MWEAP[this.weapon]; if(me) smp('reload',.42,clamp(1.9/(W&&W.reload||2.5),.7,1.25)); else sndAt(this.pos,()=>{ smp('reload',.3*att(this.pos),1,.3); }); } return r; }; }
