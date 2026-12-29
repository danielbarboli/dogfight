/* ================= ÁGUA DE VERDADE: o mar deixa de ser piso invisível =================
   Onde o terreno está abaixo da linha d'água, o corpo afunda até o peito, nada devagar e sai andando na praia.
   Nada de teletransporte: a saída é pela margem, subindo junto com o fundo. */
const NAD={V:new V3(),avisou:0};
function nadoFundo(x,z){ return terrainH(x,z); }
function nadoStep(f,dt){
  if(!f||!f.alive||f.deck||f.sea||f.jumping||f.car||f.zp||f.ld) { if(f&&f.nado){ f.nado=0; f.nadoT=0; } return; }
  const fx=f.pos.x, fz=f.pos.z, fundo=nadoFundo(fx,fz);
  if(fundo>-.42){ if(f.nado){ f.nado=0; if(f===fighters[0]&&!LIVE.auto) alertMsg('DE VOLTA À TERRA FIRME'); } return; }
  const pl=f===fighters[0]&&!LIVE.auto&&!f.botCtl;
  if(!f.nado){ f.nado=1; f.nadoT=time; f.nadoY=f.pos.y; pSplash(fx,fz,2.4);
    if(pl&&time-(NAD.avisou||0)>20){ NAD.avisou=time; alertMsg('NA ÁGUA<br><small>Você nada devagar — volte para a margem</small>'); }
    if(AC&&!muted&&camera.position.distanceTo(f.pos)<220) noise(.3,.45,520,.6,'lowpass',180); }
  /* flutua: em mar aberto só a cabeça fica fora; perto da praia sobe junto com o fundo, por isso a saída é contínua */
  const alvo=Math.max(fundo,-1.5)+Math.sin(time*1.6+fx*.09)*.09;
  /* a altura do nado é nossa: o passo do andar reempurra o corpo para o piso falso a cada quadro */
  if(f.nadoY===undefined) f.nadoY=f.pos.y; f.nadoY+=(alvo-f.nadoY)*Math.min(1,dt*5); f.pos.y=f.nadoY; f.vy=0; f.grounded2=false;
  const v=Math.hypot(f.vel.x,f.vel.z), max=f.in&&f.in.walk?1.5:2.7;
  if(v>max){ const k=max/v; f.vel.x*=k; f.vel.z*=k; }
  f.sprinting=false; f.jumpBuf=0;
  /* braçada: o corpo deita na direção do movimento e balança */
  if(f.g){ const mv=Math.min(1,v/2.2); f.g.rotation.x=lerp(f.g.rotation.x||0,.34*mv,Math.min(1,dt*4)); f.g.rotation.z=Math.sin(time*4.4)*.12*mv; }
  if(v>.8&&Math.random()<dt*7&&camera.position.distanceTo(f.pos)<180) pSplash(fx+rand(-.5,.5),fz+rand(-.5,.5),.5);
}
{ const m0=Fighter.prototype.update; Fighter.prototype.update=function(dt){ m0.call(this,dt); try{ nadoStep(this,dt); }catch(e){ if(!NAD.err){ NAD.err=1; console.error('nado',e); } } }; }
