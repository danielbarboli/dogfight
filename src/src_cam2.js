/* ================= CÂMERA: ombro, tremor e cano bloqueado =================
   Trocar de ombro (X) tira a esquina da frente da mira. O tremor tem quatro níveis e a abertura
   de visão na corrida pode ser reduzida — tudo no painel de opções (tecla O).
   E quando a mira vê o alvo mas o cano está contra a parede, a tela avisa em vez de comer o tiro. */
const CAM2={lado:1,k:1,trem:2,trK:1,fovK:1,bloq:false,el:null,TR:[0,.5,1,1.6],FV:[0,.5,1]};
function cam2Lado(){ CAM2.lado=-CAM2.lado; alertMsg(CAM2.lado>0?'OMBRO DIREITO':'OMBRO ESQUERDO'); cam2Save(); }
function cam2Save(){ try{ const o=JSON.parse(localStorage.getItem('dogfight_opt')||'{}'); o.ombro=CAM2.lado; o.tremor=CAM2.trem; o.visao=CAM2.fovK===0?0:(CAM2.fovK<.9?1:2); localStorage.setItem('dogfight_opt',JSON.stringify(o)); }catch(e){} }
function cam2Load(){ try{ const s=JSON.parse(localStorage.getItem('dogfight_opt')||'null'); if(!s) return;
  if(s.ombro===-1||s.ombro===1) CAM2.lado=s.ombro;
  if(s.tremor>=0&&s.tremor<=3){ CAM2.trem=s.tremor; CAM2.trK=CAM2.TR[s.tremor]; }
  if(s.visao>=0&&s.visao<=2) CAM2.fovK=CAM2.FV[s.visao]; }catch(e){} }
/* ---------- cano bloqueado: o olho atira, então encostar na parede come o tiro ---------- */
function cam2BloqInit(){ if(CAM2.el||typeof document==='undefined'||!document.body||!document.body.appendChild) return;
  try{ const d=document.createElement('div'); d.id='canoblo';
    d.style.cssText='position:fixed;left:50%;top:50%;width:26px;height:26px;margin:-13px 0 0 -13px;border:2px solid #ff5a4e;border-radius:50%;pointer-events:none;z-index:28;opacity:0;transition:opacity .08s';
    const b=document.createElement('i'); b.style.cssText='position:absolute;left:50%;top:50%;width:26px;height:2px;margin:-1px 0 0 -13px;background:#ff5a4e;transform:rotate(45deg)';
    d.appendChild(b); document.body.appendChild(d); CAM2.el=d; }catch(e){ CAM2.el=null; } }
function cam2Bloq(){
  const me=fighters[0]; let bl=false;
  if(me&&me.alive&&!me.botCtl&&R.stage==='live'&&R.phase==='play'&&!me.car&&!me.jumping&&MWEAP[me.weapon]){
    me.eye(_tc1); camera.getWorldDirection(_tc4);
    const w=rayWorld(_tc1,_tc4,1.45);
    bl=!!(w.hit&&w.hit!=='ground'&&w.t<1.4);
  }
  CAM2.bloq=bl; cam2BloqInit(); if(CAM2.el) CAM2.el.style.opacity=bl?.92:0;
}
{ const k0=meleeKey; meleeKey=function(code){ const f=fighters[0];
    if(code==='KeyX'&&f&&f.alive&&!f.car&&R.stage==='live'&&!mcam.fp){ cam2Lado(); return; }
    return k0.apply(this,arguments); }; }
{ const t0=physTick; physTick=function(dt){ t0(dt);
    CAM2.k+=(CAM2.lado-CAM2.k)*Math.min(1,dt*8); // a troca de ombro é um movimento, não um salto
    if(!paused) try{ cam2Bloq(); }catch(e){ if(!CAM2.err){ CAM2.err=1; console.error('camera 2',e); } } }; }
/* ---------- opções (tecla O): ombro, tremor e abertura de visão ---------- */
{ const s0=optSave; optSave=function(){ s0(); cam2Save(); };
  setTimeout(cam2Load,0);
  const b0=optBuild; optBuild=function(){ const was=OPT.el, d=b0.apply(this,arguments); if(was||!d) return d;
    const q=d.querySelector('#oQ'), ref=q&&q.closest('.o'); if(!ref) return d;
    const linha=(nome,botoes,pega,poe)=>{ const r=document.createElement('div'); r.className='o';
      r.innerHTML='<span>'+nome+'</span><div class="q">'+botoes.map(b=>'<button data-v="'+b[1]+'">'+b[0]+'</button>').join('')+'</div>';
      ref.after(r); const sh=()=>r.querySelectorAll('button').forEach(b=>b.classList.toggle('on',String(pega())===b.dataset.v)); sh();
      r.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; poe(b.dataset.v); optSave(); sh(); }); return r; };
    linha('Tremor',[['Desligado',0],['Leve',1],['Normal',2],['Forte',3]],()=>CAM2.trem,v=>{ CAM2.trem=+v; CAM2.trK=CAM2.TR[+v]; });
    linha('Visão na corrida',[['Normal',2],['Reduzida',1],['Desligada',0]],()=>CAM2.fovK===0?0:(CAM2.fovK<.9?1:2),v=>{ CAM2.fovK=CAM2.FV[+v]; });
    linha('Ombro',[['Direito',1],['Esquerdo',-1]],()=>CAM2.lado,v=>{ CAM2.lado=+v; });
    return d; }; }
