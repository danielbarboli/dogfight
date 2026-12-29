/* ================= SENSAÇÃO: de onde veio o tiro, e o ouvido depois da explosão ================= */
/* ---------- seta de dano na borda da tela: com uma vida só, saber de onde veio é meio caminho ---------- */
const DMGI={el:null,L:[]};
function dmgInit(){ if(DMGI.el||typeof document==='undefined'||!document.body||!document.body.appendChild) return;
  const d=document.createElement('div'); d.id='dmgdir'; d.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:28;overflow:hidden';
  try{ document.body.appendChild(d); DMGI.el=d; }catch(e){} }
function dmgHit(ang,k){ dmgInit(); if(!DMGI.el) return; let s=null;
  for(const q of DMGI.L) if(q.t<=0){ s=q; break; }
  if(!s){ if(DMGI.L.length>=4) return; const e=document.createElement('div');
    e.style.cssText='position:absolute;left:50%;top:50%;width:0;height:0;border-left:30px solid transparent;border-right:30px solid transparent;border-bottom:38px solid rgba(255,70,45,.9);opacity:0;filter:drop-shadow(0 0 7px rgba(0,0,0,.55))';
    try{ DMGI.el.appendChild(e); }catch(x){ return; } s={e,t:0,ang:0,k:1}; DMGI.L.push(s); }
  s.t=1.25; s.ang=ang; s.k=Math.max(.35,Math.min(1,k)); }
function dmgTick(dt){ if(!DMGI.el) return;
  for(const s of DMGI.L){ if(s.t<=0) continue; s.t-=dt; const r=Math.min(innerWidth,innerHeight)*.30, o=Math.max(0,Math.min(1,s.t*1.5))*(.45+.55*s.k);
    s.e.style.opacity=o; s.e.style.transform='translate(-50%,-50%) rotate('+(s.ang*180/Math.PI).toFixed(1)+'deg) translateY(-'+r.toFixed(0)+'px)'; if(s.t<=0) s.e.style.opacity=0; } }
/* ângulo do que me acertou, em relação a para onde eu estou olhando */
function dmgAngTo(x,z){ const me=fighters[0]; if(!me) return 0; const dx=x-me.pos.x, dz=z-me.pos.z, l=Math.hypot(dx,dz)||1;
  const c=typeof TPC!=='undefined'&&TPC?TPC.yaw:me.yaw, fx=Math.sin(c), fz=Math.cos(c);
  return Math.atan2((dx/l)*fz-(dz/l)*fx, (dx/l)*fx+(dz/l)*fz); }
{ const h0=Fighter.prototype.hit; Fighter.prototype.hit=function(part,dmg,by,pt,dir){ const was=this.hp, al=this.alive, r=h0.apply(this,arguments);
    if(al&&this===fighters[0]&&!this.botCtl&&this.hp<was&&R.phase==='play'){
      let a=null; if(by&&by.pos) a=dmgAngTo(by.pos.x,by.pos.z); else if(pt&&pt.x!==undefined) a=dmgAngTo(pt.x,pt.z);
      else if(this.hitDirV&&this.hitDirV.lengthSq()>.1) a=dmgAngTo(this.pos.x-this.hitDirV.x*10,this.pos.z-this.hitDirV.z*10);
      if(a!==null) dmgHit(a,(was-this.hp)/38); }
    return r; }; }
/* ---------- zumbido no ouvido: explosão perto abafa o mundo por alguns segundos ---------- */
const EAR={t:0,k:0,base:0};
function earBlast(p,sc){ if(!AC||muted||!master||typeof camera==='undefined') return;
  const d=camera.position.distanceTo(p), k=Math.min(1,(sc||1)*1.15*(1-d/32));
  if(!(k>.14)) return;
  if(EAR.t<=0) EAR.base=master.gain.value||.55;
  EAR.t=Math.max(EAR.t,1.3+k*3.2); EAR.k=Math.max(EAR.k,k);
  try{ const now=AC.currentTime, g=master.gain; g.cancelScheduledValues(now); g.setValueAtTime(g.value,now);
    g.linearRampToValueAtTime(EAR.base*(1-k*.7),now+.04); g.linearRampToValueAtTime(EAR.base,now+EAR.t); }catch(e){}
  tone(4150,3850,1.2+k*2.4,'sine',.055*k); tone(6250,6050,.9+k*1.5,'sine',.022*k,.04); }
function earTick(dt){ if(EAR.t>0){ EAR.t-=dt; if(EAR.t<=0){ EAR.k=0; if(AC&&master&&EAR.base) try{ master.gain.setTargetAtTime(muted?0:EAR.base,AC.currentTime,.15); }catch(e){} } } }
{ const b0=physBlast; physBlast=function(p,sc){ b0(p,sc); if(R.phase==='play'&&!paused) earBlast(p,sc); }; }
/* segurança: round novo ou pausa devolvem o volume, para o jogo nunca ficar surdo por acidente */
function earClear(){ EAR.t=0; EAR.k=0; if(AC&&master&&EAR.base) try{ master.gain.cancelScheduledValues(AC.currentTime); master.gain.setValueAtTime(muted?0:EAR.base,AC.currentTime); }catch(e){} }
{ const s0=startRound; startRound=function(){ earClear(); return s0.apply(this,arguments); }; }
{ const u0=updateCamera; updateCamera=function(dt){ u0.apply(this,arguments); const d=Math.min(dt||0,.05); if(d>0){ dmgTick(d); earTick(d); } }; }
