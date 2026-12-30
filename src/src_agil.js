/* ================= AGILIDADE: pulo perdoado e fôlego =================
   O pulo vale um pouco antes do chão e um pouco depois da beirada (a beirada já existia em jSpace).
   Deslize, esquiva e salto de parede gastam fôlego: dá para encadear, não dá para repetir sem parar. */
const AGI={buf:.12};
const FOL={gasto:{deslize:.34,esquiva:.30,parede:.22}, volta:.42, espera:.55, el:null};
function folGet(f){ if(f.fol===undefined){ f.fol=1; f.folT=-9; } return f.fol; }
function folTem(f,k){ return folGet(f)>=FOL.gasto[k]-1e-6; }
function folGasta(f,k){ f.fol=Math.max(0,folGet(f)-FOL.gasto[k]); f.folT=time; }
function folTick(dt){
  for(const f of fighters){ if(f.fol===undefined) continue;
    if(time-(f.folT||-9)>FOL.espera&&f.fol<1) f.fol=Math.min(1,f.fol+FOL.volta*dt); }
}
/* barra fina embaixo da mira, só aparece quando falta fôlego */
function folHud(){
  if(typeof document==='undefined'||!document.body||!document.body.appendChild) return;
  if(!FOL.el){ try{ const d=document.createElement('div'); d.id='folego';
      d.style.cssText='position:fixed;left:50%;top:50%;margin:34px 0 0 -31px;width:62px;height:3px;background:rgba(0,0,0,.45);border-radius:2px;overflow:hidden;pointer-events:none;z-index:27;opacity:0;transition:opacity .25s';
      const b=document.createElement('i'); b.style.cssText='display:block;height:100%;width:100%;background:#9fe8ff;transform-origin:left center';
      d.appendChild(b); document.body.appendChild(d); FOL.el=d; FOL.bar=b; }catch(e){ FOL.el=null; return; } }
  const me=fighters[0], k=me?folGet(me):1, mostra=!!(me&&me.alive&&!me.botCtl&&R.phase==='play'&&k<.995);
  FOL.el.style.opacity=mostra?1:0;
  if(mostra&&FOL.bar){ FOL.bar.style.transform='scaleX('+k.toFixed(3)+')'; FOL.bar.style.background=k<.34?'#ff9a6a':'#9fe8ff'; }
}
/* gasto nas três jogadas */
{ const s0=jSlide; jSlide=function(f){ if(!folTem(f,'deslize')) return false; const r=s0.apply(this,arguments); if(r!==false&&f.sl) folGasta(f,'deslize'); return r; }; }
{ const d0=jDive;  jDive =function(f){ if(!folTem(f,'esquiva')) return false; const r=d0.apply(this,arguments); if(f.dv) folGasta(f,'esquiva'); return r; }; }
{ const w0=jWall;  jWall =function(f){ if(!folTem(f,'parede')) return false; const r=w0.apply(this,arguments); if(r!==false) folGasta(f,'parede'); return r; }; }
/* pulo pedido um instante antes de encostar: o jogo já guarda o pedido (jumpBuf) e já perdoa a beirada (lastG),
   mas acima de 0,9 m o Space virava esquiva no ar e o pedido se perdia. Caindo e quase no chão, o pedido vale. */
{ const s0=jSpace; jSpace=function(f){
    if(f&&f.alive&&R.stage==='live'&&!f.deck&&!f.dn&&!f.gu&&!f.vt&&!f.sl&&!f.dv&&!f.grounded()&&!f.grounded2&&(f.vy||0)<-.5){
      const h=jH(f); if(h>0&&h<=(-(f.vy||0))*AGI.buf+.06){ f.jumpBuf=time; return; } }
    return s0.apply(this,arguments); }; }
function agiTick(dt){
  folTick(dt);
  folHud();
}
{ const t0=physTick; physTick=function(dt){ t0(dt); if(!paused) try{ agiTick(dt); }catch(e){ if(!AGI.err){ AGI.err=1; console.error('agilidade',e); } } }; }
{ const s0=startRound; startRound=function(){ for(const f of fighters){ f.fol=1; f.folT=-9; } return s0.apply(this,arguments); }; }
