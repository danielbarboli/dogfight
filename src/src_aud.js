/* ================= SOM DO LUGAR E DE QUEM JOGA =================
   · avião dos outros passa a ter motor, com lado, distância e efeito Doppler (antes só o seu avião tinha som);
   · eco muda com o lugar: rua, dentro de casa, montanha, céu aberto;
   · explosão colada abafa o ouvido e deixa um zumbido que passa;
   · volumes separados de armas, motores e ambiente no painel de opções (tecla O). */
const AUD={v:{arma:1,motor:1,amb:1},lp:null,deaf:0,t:0,room:'rua',fly:[],last:0};
const AUDCAT={plane:'motor',heli:'motor',car:'motor',skid:'motor',sea:'amb',wind:'amb',birds:'amb',rifle:'arma',smg:'arma',sniper:'arma',pistol:'arma',mg:'arma',rocket:'arma',missile:'arma',boom:'arma',boom2:'arma'};
const audK=n=>{ const c=AUDCAT[n]; return c?AUD.v[c]:1; };
{ const s0=smp; smp=function(n,v,r,g){ return s0(n,v*audK(n),r,g); }; const l0=smpSet; smpSet=function(n,g,r){ return l0(n,g*audK(n),r); }; }
/* filtro do ouvido: entra entre o volume geral e a saída, então vale para tudo */
{ const i0=sndInit; sndInit=function(){ const was=SND.on; i0.apply(this,arguments); if(was||!SND.on||AUD.lp||!AC||!master) return; try{ const f=AC.createBiquadFilter(); f.type='lowpass'; f.frequency.value=20000; f.Q.value=.4; if(!SND.comp) return; master.disconnect(); master.connect(f); f.connect(SND.comp); AUD.lp=f; }catch(e){} }; }
{ const b0=sfx.boom; sfx.boom=function(p,sc){ b0.apply(this,arguments); if(!AC||muted||!p||R.phase!=='play'||LIVE.auto) return; const m=R.stage==='live'?LIVE.mode[0]:'', d=camera.position.distanceTo(p), k=(1-d/26)*Math.min(1.2,sc||1); if(m!=='chao'||k<.25) return; if(k>AUD.deaf+.15) tone(3900,3700,.9+k*1.4,'sine',.022*k); AUD.deaf=Math.max(AUD.deaf,Math.min(1,k)); }; }
/* onde o ouvido está */
function audRoom(){ const c=camera.position; if(c.y-Math.max(0,terrainH(c.x,c.z))>70) return 'ceu'; for(const h of city.houses) if(h.alive&&h.hx&&h.h&&Math.abs(c.x-CITY.x-h.x)<h.hx-.6&&Math.abs(c.z-CITY.z-h.z)<h.hz-.6&&c.y<ZY(c.x)+h.h-.5) return 'casa';
  const g=terrainH(c.x,c.z); let up=0; for(let a=0;a<6.283;a+=1.047) if(terrainH(c.x+Math.cos(a)*170,c.z+Math.sin(a)*170)>g+35) up++; return up>1?'serra':Math.abs(c.x-CITY.x)<330&&Math.abs(c.z-CITY.z)<330?'rua':'campo'; }
const AUDWET={rua:.17,casa:.42,serra:.30,campo:.08,ceu:.035};
/* dois motores de passagem: os aviões mais perto, sem contar o seu */
function audFly(dt){ const b=SMP.b.plane; if(!b) return; const F=AUD.fly; if(!F.length){ for(let i=0;i<2;i++){ try{ const s=AC.createBufferSource(), g=AC.createGain(), f=AC.createBiquadFilter(), pn=AC.createStereoPanner?AC.createStereoPanner():null; s.buffer=b; s.loop=true; s.loopStart=.1; s.loopEnd=b.duration-.2; g.gain.value=0; f.type='lowpass'; f.frequency.value=8000; s.connect(f); f.connect(g); if(pn){ g.connect(pn); pn.connect(master); } else g.connect(master); s.start(0,.1+i*.7); F.push({s,g,f,pn,who:null,d:0,dv:0}); }catch(e){ F.push({dead:1}); } } }
  const on=R.phase==='play'&&!muted&&!paused, c=camera.position, L=[]; if(on) planes.forEach((p,i)=>{ if(!p.alive||p.landState||p.root&&!p.root.visible||(i===0&&!LIVE.auto&&LIVE.mode[0]==='aviao')) return; const d=c.distanceTo(p.pos); if(d<700) L.push([d,p]); }); L.sort((a,b)=>a[0]-b[0]);
  const near=L.slice(0,2).map(e=>e[1]), t=AC.currentTime, own=R.stage!=='live'||LIVE.mode[0]!=='chao'?.55:1;
  /* quem já tocava continua no mesmo canal; trocar de canal cortaria o som no meio da passagem */
  for(const q of F) if(q.who&&near.indexOf(q.who)<0) q.who=null; for(const p of near) if(!F.some(q=>q.who===p)){ const q=F.find(q=>!q.who&&!q.dead); if(q){ q.who=p; q.d=c.distanceTo(p.pos); q.dv=0; } }
  for(const q of F){ if(q.dead) continue; try{ const p=q.who; if(!p){ q.g.gain.setTargetAtTime(0,t,.15); continue; } const d=c.distanceTo(p.pos), v=clamp((d-q.d)/Math.max(.008,dt),-170,170); q.d=d; q.dv+=(v-q.dv)*Math.min(1,dt*7); const k=Math.pow(1-Math.min(1,d/700),2.2);
    q.g.gain.setTargetAtTime(.42*k*own*AUD.v.motor,t,.06); q.s.playbackRate.setTargetAtTime(clamp(.72+(p.throttle||.5)*.42,.6,1.2)*clamp(340/(340+q.dv),.68,1.6),t,.05); q.f.frequency.setTargetAtTime(clamp(11000/(1+d/90),900,11000),t,.1);
    if(q.pn){ _sdr.set(1,0,0).applyQuaternion(camera.quaternion); q.pn.pan.setTargetAtTime(clamp(_sdv.subVectors(p.pos,c).dot(_sdr)/Math.max(d,1),-1,1)*.85,t,.05); } }catch(e){} } }
{ const u0=updateCamera; updateCamera=function(dt){ u0.apply(this,arguments); if(!AC||!SND.on||!master) return; const n=performance.now(), rd=clamp((n-AUD.last)/1000,.004,.1); AUD.last=n; audFly(rd); AUD.deaf=Math.max(0,AUD.deaf-rd*.42);
    if(AUD.lp){ try{ const t=AC.currentTime; AUD.lp.frequency.setTargetAtTime(AUD.deaf>.02?Math.max(420,20000*Math.pow(1-AUD.deaf,3.2)):20000,t,.05); }catch(e){} }
    if(n>AUD.t){ AUD.t=n+300; AUD.room=audRoom(); if(SND.wet) try{ SND.wet.gain.setTargetAtTime(AUDWET[AUD.room],AC.currentTime,.35); }catch(e){} } }; }
/* aba escondida: o quadro para, então o som também tem que parar (senão o motor fica tocando no último volume) */
if(document.addEventListener) document.addEventListener('visibilitychange',()=>{ if(!AC) return; try{ const p=document.hidden?AC.suspend():AC.resume(); if(p&&p.catch) p.catch(()=>{}); }catch(e){} });
/* três volumes no painel de opções */
{ const s0=optSave; optSave=function(){ s0(); try{ const o=JSON.parse(localStorage.getItem('dogfight_opt')||'{}'); o.aud=AUD.v; localStorage.setItem('dogfight_opt',JSON.stringify(o)); }catch(e){} };
  setTimeout(()=>{ try{ const s=JSON.parse(localStorage.getItem('dogfight_opt')||'null'); if(s&&s.aud) for(const k in AUD.v) if(s.aud[k]>=0&&s.aud[k]<=1.5) AUD.v[k]=s.aud[k]; }catch(e){} },0);
  const b0=optBuild; optBuild=function(){ const was=OPT.el, d=b0.apply(this,arguments); if(was||!d) return d; const vol=d.querySelector('#oVol'); let ref=vol&&vol.closest('.o'); if(!ref) return d; const L=[['arma','· Armas'],['motor','· Motores'],['amb','· Ambiente']], I=[];
    L.forEach(([k,n])=>{ const r=document.createElement('div'); r.className='o'; r.innerHTML='<span>'+n+'</span><input type="range" min="0" max="150" step="5"><span></span>'; ref.after(r); ref=r; const i=r.querySelector('input'), v=r.lastElementChild, sh=()=>{ i.value=Math.round(AUD.v[k]*100); v.textContent=i.value+'%'; }; I.push(sh); sh(); i.addEventListener('input',()=>{ AUD.v[k]=+i.value/100; optSave(); sh(); }); });
    const y0=OPT.sync; OPT.sync=()=>{ if(y0) y0(); I.forEach(f=>f()); }; return d; }; }
