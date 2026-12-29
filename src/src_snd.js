/* ================= SOM COM ESPAÇO: direção, distância, eco, compressor, bala passando, passos por piso e ambiente ================= */
const SND={on:false,in:null,verb:null,wet:null,amb:null,t:0,bird:0,wh:0};
function sndInit(){ if(SND.on||!AC||!master) return; SND.on=true;
  try{ const comp=AC.createDynamicsCompressor(); comp.threshold.value=-16; comp.knee.value=12; comp.ratio.value=5; comp.attack.value=.004; comp.release.value=.22;
    SND.comp=comp; master.disconnect(); master.connect(comp); comp.connect(AC.destination);
    // eco curto de cidade: ruído que morre em 1,4 s, com reflexos no começo
    const sr=AC.sampleRate, len=Math.floor(sr*1.4), b=AC.createBuffer(2,len,sr); for(let c=0;c<2;c++){ const d=b.getChannelData(c); for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2)*.6; for(const [t,a] of [[.021,.8],[.047,.55],[.083,.4],[.14,.3]]){ const k=Math.floor((t+c*.004)*sr); if(k<len) d[k]+=a; } }
    const v=AC.createConvolver(); v.buffer=b; const w=AC.createGain(); w.gain.value=.16; v.connect(w); w.connect(master); SND.verb=v; SND.wet=w;
  }catch(e){} }
{ const i0=initAudio; initAudio=function(){ i0.apply(this,arguments); sndInit(); }; }
/* toca fn() como se viesse do ponto p: lado, abafado pela distância, atrasado e com mais eco quanto mais longe */
const _sdr=new V3(), _sdv=new V3();
const _sdo=new V3();
function sndWall(p,d){ if(d<6||d>260) return false; _sdo.copy(p); _sdo.y+=3; _sdo.sub(camera.position); const L=_sdo.length(); if(L<6) return false; _sdo.multiplyScalar(1/L); const c0=CAMR; CAMR=true; try{ const w=rayWorld(camera.position,_sdo,L-3); return !!w.hit&&!w.hit.dyn; } finally{ CAMR=c0; } }
function sndAt(p,fn,wetK){ if(!AC||muted||!SND.on||!p){ fn(); return; }
  const d=camera.position.distanceTo(p); if(d<14&&!wetK){ fn(); return; }
  const m0=master;
  try{ _sdr.set(1,0,0).applyQuaternion(camera.quaternion); _sdv.subVectors(p,camera.position); const side=d>1?clamp(_sdv.dot(_sdr)/d,-1,1):0;
    const g=AC.createGain(), lp=AC.createBiquadFilter(); lp.type='lowpass'; const oc=!(wetK>1)&&sndWall(p,d), fq=clamp(16000/(1+d/55),700,16000); /* atrás de parede: abafado */ lp.frequency.value=oc?Math.max(520,fq*.16):fq; if(oc) g.gain.value=.62; let out=lp;
    g.connect(lp); if(AC.createStereoPanner){ const pn=AC.createStereoPanner(); pn.pan.value=side*.85*Math.min(1,d/25); lp.connect(pn); out=pn; }
    const lag=Math.min(.7,d/900); if(lag>.03&&AC.createDelay){ const dl=AC.createDelay(1); dl.delayTime.value=lag; out.connect(dl); out=dl; }
    out.connect(m0); if(SND.verb){ const s=AC.createGain(); s.gain.value=clamp(.25+d/260,.25,1.4)*(wetK||1); out.connect(s); s.connect(SND.verb); }
    master=g; fn(); }catch(e){ fn(); } finally{ master=m0; } }
{ const s0=shotSfx; shotSfx=function(f,W){ if(!AC||muted) return; const fn=()=>{ if(!smpShot(f,W)) s0(f,W); }; if(f.isPlayer&&!f.botCtl) sndAt(f.pos,fn,.8); else sndAt(f.pos,fn); }; }
/* ---------- som da interface: clique de verdade no lugar do bip de onda quadrada ---------- */
function uiSnd(k,v){ if(!AC||muted) return; const V=v===undefined?.85:v;
  if(k==='sel'){ if(!smp(Math.random()<.5?'uiSel1':'uiSel2',.62*V,rand(.94,1.07))) tone(430,300,.05,'triangle',.03*V); return; }
  if(k==='tick'){ if(!smp('uiTick',.5*V,rand(.9,1.12))) tone(1200,900,.02,'sine',.012*V); return; }
  if(k==='buy'){ if(!smp('uiBuy',.75*V,rand(.97,1.04))) { tone(190,150,.12,'triangle',.05*V); tone(1180,900,.10,'sine',.02*V,.02); } return; }
  if(k==='err'){ if(!smp('uiErr',.7*V,rand(.96,1.05))) tone(120,80,.18,'triangle',.05*V); return; }
  if(k==='done'){ if(!smp('uiDone',.7*V,rand(.99,1.02))) { tone(523,523,.18,'sine',.05*V); tone(784,784,.3,'sine',.04*V,.13); } return; } }
Object.assign(sfx,{ui:uiSnd, buy(){ uiSnd('sel'); }, uiBuy(){ uiSnd('buy'); }, uiErr(){ uiSnd('err'); }, uiDone(){ uiSnd('done'); }});
{ const b0=sfx.boom, h0=sfx.hit, c0=sfx.crunch, g0=sfx.gun;
  sfx.boom=function(p,sc){ sndAt(p,()=>{ const a=attB(p)*Math.min(1.5,sc||1); if(smp((sc||1)>=.85?'boom':'boom2',Math.min(1.5,1.3*a),clamp(1.12-(sc||1)*.12,.72,1.15)*rand(.95,1.05),.05)){ tone(60,24,.6,'sine',.3*a); return; } b0(p,sc); tone(72,24,.7,'sine',.5*a); noise(.3*a,2.1,260,.6,'lowpass',45); },1.3); };
  sfx.hit=function(p){ sndAt(p,()=>{ if(!smp(Math.random()<.6?'thud':'ric',.42*att(p),rand(.9,1.15),.035)) h0(p); }); }; sfx.crunch=function(p){ sndAt(p,()=>{ if(!smp('crash',.75*att(p),rand(.85,1.1),.07)) c0(p); }); }; sfx.gun=function(p,big){ sndAt(p,()=>g0(p,big)); }; } // metralhadora de avião e helicóptero: o som sintético de antes (a amostra gravada ficou feia)
/* bala passando rente: estalo e assovio do lado certo */
{ const r0=fireRay; fireRay=function(sh,o,d,W){ const me=fighters[0]; if(AC&&!muted&&me&&me.alive&&sh!==me&&!sh.isPlayer&&time>SND.wh){ const e=me.eye(_sdv); const along=(e.x-o.x)*d.x+(e.y-o.y)*d.y+(e.z-o.z)*d.z; if(along>12&&along<600){ const q=new V3(o.x+d.x*along,o.y+d.y*along,o.z+d.z*along), miss=q.distanceTo(e); if(miss<7&&miss>1.2){ SND.wh=time+.09; const k=1-miss/7; const near=camera.position.clone().addScaledVector(_sdr.set(1,0,0).applyQuaternion(camera.quaternion),(q.clone().sub(e).dot(_sdr)>0?1:-1)*16); sndAt(near,()=>{ if(smp('whiz',.6*k,rand(.9,1.25))) return; noise(.22*k,.035,4200,1.2,'highpass'); noise(.14*k,.16,2600,1.4,'bandpass',700); }); } } } return r0.apply(this,arguments); }; }
/* resposta ao acertar e ao eliminar */
{ const h0=hitMark; hitMark=function(head){ h0(head); if(!AC||muted) return; if(!smp('uiTick',head?.9:.55,head?1.55:1.25)&&head) tone(2600,2300,.09,'triangle',.05,.02); }; }
{ const d0=Fighter.prototype.die; Fighter.prototype.die=function(by){ const was=this.alive, r=d0.apply(this,arguments); if(was&&!this.alive&&by&&by===fighters[0]&&!by.botCtl&&this!==by){ if(!smp('uiBuy',.6,1.18)){ tone(880,880,.07,'triangle',.07); tone(1320,1320,.12,'triangle',.07,.07); } } return r; }; }
/* passos e aterrissagem do jogador, com o som do piso */
const SND_STEP=[[330,'lowpass',.09],[1500,'bandpass',.05],[2400,'bandpass',.075],[760,'lowpass',.085]];
function sndStep(f,k){ const x=f.pos.x-CITY.x, z=f.pos.z-CITY.z, y=f.pos.y-ZY(f.pos.x); let t=0; if(f.pos.x<330) t=1; else if(y>5.5) t=2; else if(y<1.2&&!(Math.abs(x)<7.5||Math.abs(z)<7.5)&&!inBase(f.pos.x,f.pos.z)) t=3; { const nm=(t===3?'stepg':'stepc')+((SND.sn=(SND.sn||0)+1)%2?1:2); if(smp(nm,Math.min(.95,.42*k),rand(.92,1.1))){ if(k>2) smp('land',.6,rand(.9,1.05)); return; } } const S=SND_STEP[t]; noise(S[2]*k,.075,S[0]*rand(.85,1.2),.9,S[1],S[0]*.45); }
/* ambiente: mar, vento, passarinhos de dia e grilos à noite */
function sndAmbInit(){ if(SND.amb||!AC||!noiseBuf||!master) return; try{ const mk=(type,f,q)=>{ const s=AC.createBufferSource(); s.buffer=noiseBuf; s.loop=true; s.playbackRate.value=rand(.6,.9); const fl=AC.createBiquadFilter(); fl.type=type; fl.frequency.value=f; fl.Q.value=q; const g=AC.createGain(); g.gain.value=0; s.connect(fl); fl.connect(g); g.connect(master); s.start(); return {g,f:fl}; }; SND.amb={sea:mk('lowpass',480,.5),wind:mk('bandpass',340,.8)}; }catch(e){ SND.amb={dead:1}; } }
{ const p0=physTick; physTick=function(dt){ p0(dt); if(!AC||!master||!SND.on) return;
  const f=fighters[0], foot=f&&f.alive&&LIVE.mode[0]==='chao'&&!f.car&&!f.jumping;
  if(foot&&R.phase==='play'&&!muted&&!paused){ const sp=Math.hypot(f.vel.x,f.vel.z), gr=f.grounded(); if(gr&&sp>3&&!f.sprinting){ SND.walk=(SND.walk||0)+sp*dt; if(SND.walk>5.2){ SND.walk=0; sndStep(f,sp>9?1:.55); } } else if(gr&&f.sprinting){ const st=Math.floor(f.walk/Math.PI); if(st!==SND.sst){ SND.sst=st; sndStep(f,.6); } } if(gr&&SND.air>.35){ sndStep(f,2.2); tone(120,50,.14,'sine',Math.min(.3,SND.air*.2)); } SND.air=gr?0:(SND.air||0)+dt; }
  if((SND.t-=dt)>0) return; SND.t=.25; sndAmbInit(); const A=SND.amb; if(!A||A.dead) return; const c=camera.position, on=R.phase==='play'&&!muted&&!paused, t=AC.currentTime, ground=Math.max(0,terrainH(c.x,c.z)), alt=Math.max(0,c.y-ground);
  let coast=0; for(let a=0;a<6.283;a+=.785){ if(terrainH(c.x+Math.cos(a)*120,c.z+Math.sin(a)*120)<.5) coast+=.125; }
  const sea=on?Math.min(1,coast*1.6)*clamp(1-alt/160,0,1)*(.055+.025*Math.sin(time*.8)):0, wind=on?.008+clamp((c.y-60)/420,0,1)*.07+clamp(alt/300,0,1)*.03:0;
  if(smpAmb()) return; try{ A.sea.g.gain.setTargetAtTime(sea,t,.4); A.wind.g.gain.setTargetAtTime(wind*(1+.35*Math.sin(time*.43)),t,.5); A.wind.f.frequency.setTargetAtTime(300+180*Math.sin(time*.21),t,.6); }catch(e){}
  if(on&&alt<60&&(SND.bird-=.25)<=0){ const night=typeof NIGHT!=='undefined'&&NIGHT.v>.5; SND.bird=night?rand(.35,.9):rand(2.5,8); if(night){ for(let i=0;i<3;i++) tone(4300,4200,.035,'sine',.012,i*.06); } else if(coast<.5){ const b=rand(2200,3400); tone(b,b*1.35,.09,'sine',.022); tone(b*1.2,b*.9,.11,'sine',.018,.13); if(Math.random()<.5) tone(b*1.3,b*1.5,.07,'sine',.016,.29); } } }; }
