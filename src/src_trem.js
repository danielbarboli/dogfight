/* ================= TREM DE POUSO: roda que desce, sobe, roda no chão e quebra =================
   Z abaixa e levanta. Com roda, o avião toca 1,45 m mais alto, rola em vez de arrastar a barriga e dá para parar e decolar de novo.
   Sem roda, continua o pouso de barriga de sempre. Rápido demais com a roda para fora, ela arrebenta. */
const TPZ={VMAX:78,VRIP:104,el:null,V:Array.from({length:3},()=>new V3())};
/* gw = quanto a roda está para fora (0 recolhida, 1 travada embaixo); gwT = para onde está indo */
function tpzSet(p,v,quiet){
  if(!p||!p.alive||p.gearGone) return false;
  if(p.gwT===v) return false; p.gwT=v;
  if(p.isPlayer&&!LIVE.auto&&!quiet){ alertMsg(v?'TREM DE POUSO <b>DESCENDO</b>':'TREM DE POUSO <b>RECOLHENDO</b>'); if(AC&&!muted) noise(.16,v?.9:.8,v?420:620,.5,'lowpass',v?700:900); }
  return true; }
function tpzTick(p,dt){
  if(p.gw===undefined){ p.gw=p.landState||p.tko?1:0; p.gwT=p.gw; }
  if(p.gearGone){ p.gw=0; p.gwT=0; }
  else if(p.landState||p.tko){ p.gw=1; p.gwT=1; } /* no convés e no pátio a roda está sempre embaixo */
  const t=p.gwT||0; if(p.gw!==t){ const sp=dt/2.1; p.gw=t>p.gw?Math.min(t,p.gw+sp):Math.max(t,p.gw-sp); }
  const g=p.parts&&p.parts.body&&p.parts.body.gear;
  if(g){ const on=p.gw>.03&&!p.gearGone; if(g.visible!==on) g.visible=on;
    if(on){ g.rotation.x=-(1-p.gw)*1.5; g.position.z=(1-p.gw)*.55; g.scale.setScalar(.45+.55*p.gw); } }
  if(p.gw>.25&&!p.landState&&!p.tko&&p.alive&&!(p.gnd>0)){ /* no chão o pneu rola: o arrasto da roda é coisa do ar */
    /* arrasto da roda: ela segura o avião — é o que deixa descer sem ganhar velocidade */
    p.speed=Math.max(0,p.speed-p.gw*(2.6+p.speed*.055)*dt); if(p.vel&&p.vel.lengthSq()>1) p.vel.multiplyScalar(Math.max(0,1-p.gw*.055*dt));
    const v=p.speed;
    if(v>TPZ.VMAX){ p.gHurt=(p.gHurt||0)+(v-TPZ.VMAX)*dt;
      if(p.isPlayer&&!LIVE.auto&&time-(p.gWarn||-9)>3){ p.gWarn=time; alertMsg('<span class="bigcall">RÁPIDO DEMAIS COM O TREM</span><br>reduza para '+Math.round(TPZ.VMAX*3.6)+' km/h ou recolha (<b>Z</b>)'); shake=Math.max(shake,.12); }
      if(Math.random()<dt*9) pSpark(p.pos.x+rand(-2,2),p.pos.y-1.2,p.pos.z+rand(-2,2),16);
      if(v>TPZ.VRIP||p.gHurt>26) tpzRip(p); }
    else p.gHurt=Math.max(0,(p.gHurt||0)-dt*3); }
}
function tpzRip(p){ if(p.gearGone) return; p.gearGone=true; p.gw=0; p.gwT=0; const g=p.parts&&p.parts.body&&p.parts.body.gear; if(g) g.visible=false;
  for(let i=0;i<14;i++) pSpark(p.pos.x+rand(-2,2),p.pos.y-1.2,p.pos.z+rand(-2,2),26);
  explode&&pSmoke&&pSmoke(p.pos.x,p.pos.y-1,p.pos.z,false,1); if(sfx.crunch) sfx.crunch(p.pos);
  if(p.isPlayer&&!LIVE.auto){ shake+=.5; alertMsg('<span class="bigcall">O TREM DE POUSO ARREBENTOU</span><br>só resta pousar de barriga'); } }
/* quanto o contato sobe por causa da roda (o pneu encosta antes da barriga) */
function tpzOff(p){ return p.gearGone||!p.gw?0:1.45*p.gw; }

/* ---------- rolagem no chão: freio, leme e nova decolagem ---------- */
function tpzGround(p,dt){
  if(!p.alive||p.landState||p.tko||!(p.gw>.5)||!(p.gnd>0)) { if(p.rollT&&!(p.gnd>0)) p.rollT=0; return; }
  const me=p.isPlayer&&!LIVE.auto, v=p.speed;
  if(!p.rollT){ p.rollT=time; p.vel.y=Math.max(p.vel.y,0);
    for(let i=0;i<10;i++) smokeS.add(p.pos.x+rand(-2,2),p.pos.y-1.3,p.pos.z+rand(-2,2),rand(-3,3),rand(1,4),rand(-3,3),rand(.5,1),1.1,3.5,[.75,.72,.68],[.6,.58,.55],.5,-1,.6);
    if(sfx.crunch&&v>18) sfx.crunch(p.pos);
    if(me) alertMsg(v>62?'TOCOU RÁPIDO — <b>S</b> ou <b>ESPAÇO</b> freia':'<span class="bigcall">TOCOU NO CHÃO</span><br><b>S</b> freia · <b>R</b> acelera para decolar'); }
  const brake=me&&(keys.KeyS||keys.Space||keys.ArrowDown)?1:0, st=me?((keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)):0;
  /* o pneu rola: atrito baixo, freio forte, leme só enquanto a roda tem apoio */
  p.vel.multiplyScalar(Math.max(0,1-(brake?30:1.1)*dt/Math.max(v,3)));
  if(brake&&v<2.6){ p.vel.x=0; p.vel.z=0; } /* freio segura o avião parado contra a marcha lenta */
  if(v>.6&&Math.abs(st)>0){ const r=-st*1.25/(1+v/22)*dt; const q=TPZ.V[0]; _q1.setFromAxisAngle(AY,r); p.q.premultiply(_q1); q.copy(p.vel); const c=Math.cos(r), s=Math.sin(r); p.vel.set(q.x*c+q.z*s,q.y,-q.x*s+q.z*c); }
  if(brake&&v>6&&Math.random()<dt*14) smokeS.add(p.pos.x+rand(-2,2),p.pos.y-1.3,p.pos.z+rand(-2,2),0,rand(.5,2),0,.6,.9,2.4,[.7,.68,.66],[.55,.54,.52],.45,-.6,.5);
  if(me) shake=Math.max(shake,Math.min(.1,v/700));
  /* peso na roda: o avião não levita sozinho. Só sai do chão puxando o nariz com velocidade de decolagem */
  const VR=(typeof TKO!=='undefined'&&TKO.VR)||56, puxa=me&&(keys.KeyW||keys.ArrowUp)&&v>VR*.88;
  if(puxa){ if(!p.tiraT){ p.tiraT=time; if(me) alertMsg('<span class="bigcall">NO AR!</span><br><b>Z</b> recolhe o trem'); } if(time-p.tiraT>.25){ p.gnd=0; p.rollT=0; p.tiraT=0; return; } }
  else { p.tiraT=0; const gy=Math.max(0,(typeof pGround==='function'?pGround(p.pos.x,p.pos.z,p.pos.y+3):terrainH(p.pos.x,p.pos.z))), alvo=gy+1.45;
    if(p.vel.y>0) p.vel.y=0; if(p.pos.y>alvo+.2) p.pos.y=Math.max(alvo,p.pos.y-16*dt); if(p.root) p.root.position.copy(p.pos); }
  p.speed=p._sp=Math.max(0,p.vel.length());
  if(me&&p.speed<1.2&&!p.pousou){ p.pousou=1; alertMsg('<span class="bigcall">AVIÃO PARADO</span><br><b>R</b> acelera e <b>W</b> levanta o nariz para voltar ao ar'); }
  if(p.speed>2) p.pousou=0;
}
/* ---------- painel de aproximação: só aparece com a roda para fora ---------- */
function tpzHud(){ const p=player; let el=TPZ.el;
  if(!p||!p.alive||LIVE.auto||pMode()!=='plane'||p.tko||p.landState){ if(el&&el.style.display!=='none') el.style.display='none'; return; }
  const gy0=Math.max(0,typeof pGround==='function'?pGround(p.pos.x,p.pos.z,p.pos.y+3):terrainH(p.pos.x,p.pos.z));
  const on=p.gw>.05||(p.pos.y-gy0<260&&p.speed<92);
  if(!on){ if(el&&el.style.display!=='none') el.style.display='none'; return; }
  if(!el){ el=TPZ.el=document.createElement('div'); el.id='gearhud'; document.body.appendChild(el); } el.style.display='block';
  const gy=Math.max(0,pGround?pGround(p.pos.x,p.pos.z,p.pos.y):terrainH(p.pos.x,p.pos.z)), alt=Math.max(0,p.pos.y-gy-1.5), vs=p.vel.y, kmh=Math.round(p.speed*3.6);
  const up=TPZ.V[1].set(0,1,0).applyQuaternion(p.q), nivel=up.y, pista=(typeof RWY!=='undefined'&&RWY)?Math.hypot(p.pos.x-RWY.x,p.pos.z-(RWY.z0+RWY.z1)/2):1e9;
  const cor=c=>c?'#46ff8c':'#ff6a5a';
  const ok=[p.speed<66,vs>-7,nivel>.86,alt<400];
  const linha=(l,t,c)=>'<div class="r"><span>'+l+'</span><b style="color:'+c+'">'+t+'</b></div>';
  let dica=p.gw<.02?'APERTE <b>Z</b> PARA POUSAR':p.gw<.98?'RODA DESCENDO…':p.speed>TPZ.VMAX?'REDUZA':alt>160?'DESÇA':ok[0]&&ok[1]&&ok[2]?'PODE TOCAR':!ok[2]?'NIVELE AS ASAS':!ok[1]?'SUAVIZE A DESCIDA':'REDUZA';
  if(pista<700&&alt<200) dica='PISTA A '+Math.round(pista)+' m · '+dica;
  const html='<div class="h"><span>TREM DE POUSO · <b>Z</b></span><span style="color:'+(p.gearGone?'#ff6a5a':p.gw>.98?'#46ff8c':'#ffc94a')+'">'+(p.gearGone?'ARREBENTADO':p.gw>.98?'EMBAIXO':p.gw>.05?'EM CURSO':'RECOLHIDO')+'</span></div>'
    +linha('ALTURA',Math.round(alt)+' m',cor(alt<400))+linha('VELOCIDADE',kmh+' km/h',cor(ok[0]))
    +linha('DESCIDA',(vs<0?'':'+')+vs.toFixed(1)+' m/s',cor(ok[1]))+linha('ASAS',nivel>.97?'niveladas':nivel>.86?'quase':'tortas',cor(ok[2]))
    +'<div class="d">'+dica+'</div>';
  if(el._h!==html){ el._h=html; el.innerHTML=html; } }
addEventListener('keydown',e=>{ if(e.code!=='KeyZ'||e.repeat||(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))) return;
  const p=player; if(!p||!p.alive||LIVE.auto||pMode()!=='plane') return;
  if(p.gearGone){ alertMsg('O TREM DE POUSO ARREBENTOU'); return; }
  if(p.landState||p.tko){ alertMsg('O TREM JÁ ESTÁ NO CHÃO'); return; }
  tpzSet(p,p.gwT?0:1); });
{ const u0=updateCamera; updateCamera=function(dt){ u0.apply(this,arguments); try{ tpzHud(); }catch(e){ if(!TPZ.err){ TPZ.err=1; console.error('trem de pouso',e); } } }; }
{ const l0=liftOff; liftOff=function(p,B,why){ const r=l0.apply(this,arguments); if(p&&!p.gearGone){ p.gw=1; p.gwT=0; p.pousou=0; } return r; }; }
/* rolando no chão, S é freio e A/D é leme: o manche não pode mais cravar o nariz nem rolar a asa */
const TPZK=['KeyS','ArrowDown','KeyA','KeyD','ArrowLeft','ArrowRight','Space'];
{ const s0=planeStep; planeStep=function(p,dt){
  const rol=p&&p.alive&&p.gw>.5&&p.gnd>0&&!p.landState&&!p.tko&&p.isPlayer&&!LIVE.auto&&!p.gearGone; let sv=null;
  if(rol){ sv=TPZK.map(k=>keys[k]); for(const k of TPZK) keys[k]=false; }
  const r=s0.apply(this,arguments);
  if(sv) TPZK.forEach((k,i)=>keys[k]=sv[i]);
  try{ tpzTick(p,dt); tpzGround(p,dt); }catch(e){ if(!TPZ.err2){ TPZ.err2=1; console.error('trem',e); } } return r; }; }

/* a pista da base só aceita quem está com a roda embaixo — sem roda, é barriga */
if(typeof touchDown==='function'){ const t0=touchDown; touchDown=function(p){ const r=t0.apply(this,arguments);
  if(r&&p&&!(p.gw>.6)){ if(p.isPlayer&&!LIVE.auto&&time-(p.gTd||-9)>4){ p.gTd=time; alertMsg('<span class="bigcall">SEM TREM DE POUSO</span><br>abaixe com <b>Z</b> antes de tocar'); shake=Math.max(shake,.2); } return false; }
  return r; }; }
/* lembrete uma vez por aproximação: baixo e devagar, com a roda recolhida */
function tpzLembra(){ const p=player; if(!p||!p.alive||LIVE.auto||pMode()!=='plane'||p.landState||p.tko||p.gearGone||p.gw>.05) return;
  const gy=Math.max(0,typeof pGround==='function'?pGround(p.pos.x,p.pos.z,p.pos.y+3):terrainH(p.pos.x,p.pos.z));
  const agl=p.pos.y-gy;
  if(agl<120&&p.speed<86&&p.vel.y<1&&time-(TPZ.lem||-99)>(agl<55?5:14)){ TPZ.lem=time;
    alertMsg(agl<55?'<span class="bigcall">SEM TREM DE POUSO</span><br>aperte <b>Z</b> antes de tocar':'<b>Z</b> ABAIXA O TREM DE POUSO'); } }
{ const h0=tpzHud; tpzHud=function(){ h0(); tpzLembra(); }; }
