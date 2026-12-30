/* ================= RITMO DA PARTIDA: nunca mais de 20 s parados =================
   A rodada tem momentos com perguntas diferentes (entrada, disputa, fuga, cidade, virada, prorrogação).
   Um relógio conta o tempo desde a última coisa que aconteceu: tiro, dano, explosão, bomba ou troca de
   veículo. Passou de 20 s sem nada, o jogo move o mundo em vez de esperar o jogador procurar. */
const RITMO={t0:-999,fase:-1,acao:-999,interv:-999,n:0,on:true,
  F:[[0,'ENTRADA','Por onde ataco?'],
     [45,'DISPUTA DA BASE','Luto no céu ou desço?'],
     [150,'FUGA COM A BOMBA','Praia ou alto?'],
     [270,'PRIMEIRA CIDADE','Defendo ou busco outra?'],
     [390,'VIRADA','Como uso o que foi destruído?'],
     [510,'PRORROGAÇÃO','Salvo ou derrubo a última?']]};
function ritmoAcao(){ RITMO.acao=time; }
function ritmoIdade(){ return time-RITMO.acao; }
function ritmoFaseDe(t){ let k=0; for(let i=0;i<RITMO.F.length;i++) if(t>=RITMO.F[i][0]) k=i; return k; }
/* bússola curta, do jeito que a pessoa pensa olhando a tela */
function ritmoLado(x,z){ const me=fighters[0]; if(!me) return ''; const dx=x-me.pos.x, dz=z-me.pos.z;
  const a=Math.atan2(dx,dz)*180/Math.PI, q=['NORTE','NORDESTE','LESTE','SUDESTE','SUL','SUDOESTE','OESTE','NOROESTE'];
  return q[(Math.round(a/45)+8)%8]; }
/* o empurrão: os dois inimigos mais perto vêm atrás de você, e você fica sabendo de onde */
function ritmoEmpurra(){
  const me=fighters[0]; if(!me||!me.alive) return false;
  const vivos=[]; for(const f of fighters){ if(f===me||!f.alive||f.team===me.team||f.jumping) continue; vivos.push(f); }
  if(!vivos.length) return false;
  vivos.sort((a,b)=>a.pos.distanceToSquared(me.pos)-b.pos.distanceToSquared(me.pos));
  const perto=vivos.slice(0,2);
  for(const f of perto){ if(f.ai){ f.ai.heard=me.pos.clone(); f.ai.heardT=4.5; } }
  const p=perto[0], d=Math.round(p.pos.distanceTo(me.pos));
  alertMsg('INIMIGO VINDO · '+ritmoLado(p.pos.x,p.pos.z)+' · '+d+' m');
  RITMO.n++; return true;
}
/* bomba largada é a melhor pergunta que o jogo tem: aponta e deixa a pessoa escolher */
function ritmoBomba(){
  if(typeof BOMB==='undefined'||BOMB.state!=='dropped'||!BOMB.pos) return false;
  const me=fighters[0]; if(!me||!me.alive) return false;
  alertMsg('A BOMBA ESTÁ SOZINHA · '+ritmoLado(BOMB.pos.x,BOMB.pos.z)+' · '+Math.round(BOMB.pos.distanceTo(me.pos))+' m');
  RITMO.n++; return true;
}
function ritmoTick(dt){
  if(R.stage!=='live'||R.phase!=='play'||LIVE.auto||!RITMO.on) return;
  const t=time-RITMO.t0;
  const k=ritmoFaseDe(t);
  if(k!==RITMO.fase){ RITMO.fase=k; if(t>2) alertMsg(RITMO.F[k][1]+' — '+RITMO.F[k][2]); }
  if(ritmoIdade()>20&&time-RITMO.interv>22){ RITMO.interv=time; if(!ritmoBomba()) ritmoEmpurra(); RITMO.acao=time-12; }
}
/* o que conta como "aconteceu alguma coisa" */
{ const f0=fireRay; fireRay=function(sh,o,d,W){ if(sh&&(sh.isPlayer||sh.team)) ritmoAcao(); return f0.apply(this,arguments); }; }
{ const h0=Fighter.prototype.hit; Fighter.prototype.hit=function(){ ritmoAcao(); return h0.apply(this,arguments); }; }
{ const b0=physBlast; physBlast=function(){ ritmoAcao(); return b0.apply(this,arguments); }; }
{ const s0=setMode; setMode=function(i,m,o){ if(i===0) ritmoAcao(); return s0.apply(this,arguments); }; }
{ const r0=startRound; startRound=function(){ const r=r0.apply(this,arguments); RITMO.t0=time; RITMO.fase=-1; RITMO.acao=time; RITMO.interv=time-10; RITMO.n=0; return r; }; }
{ const t0=physTick; physTick=function(dt){ t0(dt); if(!paused) try{ ritmoTick(dt); }catch(e){ if(!RITMO.err){ RITMO.err=1; console.error('ritmo',e); } } }; }
