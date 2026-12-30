/* ================= RESPOSTA DO TIRO: quatro sinais e quatro sons =================
   corpo, colete, cabeça e eliminação. Quem atira precisa saber o que aconteceu sem ler nada. */
const RESP={el:null,t:0,k:'body',dado:0,levado:0,alvo:new Map()};
function respInit(){ if(RESP.el||typeof document==='undefined'||!document.body||!document.body.appendChild) return;
  try{
    const st=document.createElement('style');
    st.textContent='#hitk{position:fixed;left:50%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;pointer-events:none;z-index:29;opacity:0;transition:opacity .06s}'
      +'#hitk i{position:absolute;left:50%;top:50%;width:15px;height:2px;margin:-1px 0 0 -7.5px;background:#fff;box-shadow:0 0 2px #000}'
      +'#hitk i.a{transform:rotate(45deg)}#hitk i.b{transform:rotate(-45deg)}'
      +'#hitk u{position:absolute;left:50%;top:50%;width:30px;height:30px;margin:-15px 0 0 -15px;border:2px solid #fff;border-radius:50%;opacity:0;box-shadow:0 0 2px #000}';
    document.head.appendChild(st);
    const d=document.createElement('div'); d.id='hitk'; d.innerHTML='<i class="a"></i><i class="b"></i><u></u>';
    document.body.appendChild(d); RESP.el=d;
  }catch(e){}
}
/* som próprio de cada caso: o ouvido separa os quatro sem pensar */
function respSom(k){
  if(k==='vest'){ tone(430,300,.055,'square',.030); tone(1500,900,.028,'triangle',.012,.02); }       // chapa: baque curto e seco
  else if(k==='head'){ tone(2150,1500,.040,'square',.030); tone(3100,2600,.030,'triangle',.016,.03); } // cabeça: estalo agudo
  else if(k==='kill'){ tone(1750,1100,.055,'square',.034); tone(900,520,.090,'triangle',.026,.055); }  // eliminação: dois tempos descendo
  else tone(1200,980,.035,'square',.024);                                                             // corpo: clique limpo
}
function respMark(k){ respInit(); RESP.k=k||'body'; RESP.t=k==='kill'?.42:.20;
  if(RESP.el){ const c=k==='head'?'#ff5a4e':k==='kill'?'#ff3b2f':k==='vest'?'#bfd4e6':'#ffffff';
    const w=k==='kill'?19:k==='head'?17:15, h=k==='kill'?3:2;
    RESP.el.querySelectorAll('i').forEach(e=>{ e.style.background=c; e.style.width=w+'px'; e.style.height=h+'px'; e.style.margin=(-h/2)+'px 0 0 '+(-w/2)+'px'; });
    const u=RESP.el.querySelector('u'); if(u){ u.style.borderColor=c; u.style.opacity=k==='kill'?.9:0; }
    RESP.el.style.opacity=1; }
  respSom(k);
}
function respTick(dt){ if(RESP.t>0){ RESP.t-=dt; if(RESP.t<=0&&RESP.el) RESP.el.style.opacity=0; } }
/* lê o que aconteceu comparando antes e depois: parte atingida, colete no caminho e se caiu */
{ const h0=Fighter.prototype.hit;
  Fighter.prototype.hit=function(part,dmg,by,pt,dir){
    const vivo=this.alive, hp0=this.hp, r=h0.apply(this,arguments);
    const d=hp0-this.hp;
    if(d>0){
      if(this.isPlayer&&!this.botCtl) RESP.levado+=d;
      else if(by&&by.isPlayer&&!by.botCtl&&!this.civ){
        RESP.dado+=d; RESP.alvo.set(this,(RESP.alvo.get(this)||0)+d);
        if(vivo&&!this.alive) respMark('kill');
        else if(vivo) respMark(part.name==='head'?'head':(part.name==='torso'&&this.items&&this.items.armor?'vest':'body'));
      }
    }
    return r; };
}
{ const s0=startRound; startRound=function(){ RESP.dado=0; RESP.levado=0; RESP.alvo=new Map(); RESP.t=0; if(RESP.el) RESP.el.style.opacity=0; return s0.apply(this,arguments); }; }
{ const t0=physTick; physTick=function(dt){ t0(dt); if(!paused) respTick(dt); }; }
