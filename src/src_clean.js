/* ================= TELA LIMPA (padrão) =================
   Regra, igual à do Counter-Strike: na tela só fica o que muda a próxima decisão. Vida, munição, relógio, quem está vivo e a mira.
   · inimigo não tem caixa, nome, distância nem barra: quem quer achar tem que olhar;
   · nada de palavra no meio do tiroteio: o acerto se lê na mira e no som;
   · objetivo aparece quando muda e some em 5 s;
   · segurar TAB mostra o resto (missão, controles, dinheiro, abates, habilidades). Tecla O → Tela: Completa volta ao de antes. */
const CLN={on:true,tab:false,el:null,obj:'',objT:0,k:{},alT:0,mon:-1,monT:0,tabOk:0}; try{ CLN.tabOk=+localStorage.getItem('dogfight_tab')||0; }catch(e){}
{ const st=document.createElement('style'); st.textContent=`
body.clean #lvsteps,body.clean #tut,body.clean #hint,body.clean #ihint,body.clean #topL,body.clean #sb,body.clean #abil,body.clean #utils,body.clean #bubs,body.clean .pop{display:none!important}
body.clean #hud[data-stage=melee] #stp,body.clean #hud[data-stage=melee]~#inst,body.clean #hud[data-stage=melee]~#radar{display:none!important}
body.clean.cfoot #inst,body.clean.cfoot #radar,body.clean.cfoot #stp,body.clean.cfoot #topR,body.clean.cfoot #dmg{display:none!important}
body.clean.ctab #lvsteps{display:block!important;top:70px!important;opacity:.92}
body.clean.ctab #abil,body.clean.ctab #utils{display:block!important}
body.clean #vgn{opacity:.35}
body.clean .cplay-hide{display:none!important}
body.clean #obj{top:42px!important;background:none!important;backdrop-filter:none!important;padding:0!important;font-size:12px!important;color:#fff!important;opacity:0;transition:opacity .5s;text-shadow:0 1px 4px rgba(0,0,0,.9)}
body.clean.cobj #obj{opacity:.9}
body.clean.cnew #obj::after{content:"segure TAB: missão e controles";display:block;font-size:11px;font-weight:600;opacity:.75}
body.clean #alert{top:17%!important;background:none!important;border:0!important;padding:0!important;font-size:15px!important;letter-spacing:.04em!important;font-weight:700!important;text-shadow:0 1px 5px rgba(0,0,0,.9)!important}
body.clean #alert .bigcall{font-size:22px!important;text-shadow:0 1px 6px rgba(0,0,0,.9)!important}
body.clean #feed{top:14px;right:16px;font-size:11.5px}
body.clean #feed div{background:rgba(6,10,16,.42)!important;backdrop-filter:none;border-left:0!important;border-radius:4px;padding:1px 8px;margin-top:3px}
body.clean #lockhint{font-size:12px!important;opacity:.7;background:none!important;top:auto!important;bottom:auto!important;top:62%!important}
body.clean #mmap{background:rgba(8,14,20,.5)!important;width:150px!important;height:150px!important;left:14px!important;top:14px!important;opacity:.82;border-width:1px!important}
body.clean #radar{width:130px!important;height:130px!important;left:14px!important;right:auto!important;top:14px!important;bottom:auto!important;opacity:.7}
body.clean #dmg{background:radial-gradient(closest-side,rgba(6,10,16,.55),rgba(6,10,16,0))!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;left:10px!important;bottom:8px!important}
body.clean #inst{background:none!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;bottom:6px!important;transform:translateX(-50%) scale(.8);transform-origin:50% 100%;text-shadow:0 1px 4px rgba(0,0,0,.9)}
body.clean #topR{background:none!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;top:auto!important;bottom:14px!important;right:18px!important;text-align:right;text-shadow:0 1px 4px rgba(0,0,0,.9)}
body.clean #topR b{font-size:12px;color:#fff!important}
body.clean #demo{background:none!important;box-shadow:none!important;border:0!important;right:14px!important;bottom:74px!important;padding:0!important;font-size:11px!important;opacity:.85;text-shadow:0 1px 4px rgba(0,0,0,.9)}
body.clean .mk .lab{display:none}
body.clean .mk.obj .lab{display:block;font-size:11px!important;color:#fff!important;opacity:.85}
body.clean .mk.obj .ring{width:14px;height:14px;left:-7px;top:-7px;border-width:2px;box-shadow:none}
body.clean .mk .hpb{display:none!important}
body.clean .mk.al .chev{opacity:.5;font-size:9px}
body.clean .mk.al .arr{display:none!important}
body.clean.cfoot .mk.en{display:none!important}
body.clean .mk.en .brk{border:0!important;background:none!important;box-shadow:none!important;width:0!important;height:0!important}
body.clean .mk.en .brk::before,body.clean .mk.en .brk::after{display:none!important}
body.clean .mk.en .brk *{display:none!important}
body.clean .mk.en::after{content:"";position:absolute;left:-3px;top:-20px;width:6px;height:6px;background:#ff4a3d;transform:rotate(45deg);opacity:.85;box-shadow:0 0 2px #000}
body.clean .mk.en.edge::after{display:none}
#cln{position:fixed;inset:0;z-index:6;pointer-events:none;display:none;font-family:Inter,"Segoe UI",system-ui,sans-serif;color:#fff;font-variant-numeric:tabular-nums;text-shadow:0 1px 4px rgba(0,0,0,.85)}
#cln .top{position:absolute;left:50%;top:10px;transform:translateX(-50%);display:flex;align-items:center;gap:12px;font-weight:800;font-size:17px}
#cln .top .c{font-size:19px;min-width:58px;text-align:center}#cln .top .c.hot{color:#ff5a4a}
#cln .top .a{color:#ff7a6c}#cln .top .d{color:#7db8ff}#cln .top u{text-decoration:none;opacity:.55;border-bottom:0}
#cln .top .me{border-bottom:2px solid currentColor;line-height:1.05}
#cln .top .s{width:9px;height:9px;border-radius:2px;background:#fff;opacity:.75;box-shadow:0 0 3px #000}#cln .top .s.arm{background:#ff4a3d;opacity:1;animation:clnb .5s infinite alternate}#cln .top .s.out{background:none;border:2px solid rgba(255,255,255,.5);width:5px;height:5px}
@keyframes clnb{to{opacity:.25}}
#cln .hp{position:absolute;left:20px;bottom:14px;font-weight:800;font-size:30px;line-height:1;display:flex;align-items:baseline;gap:8px}#cln .hp small{font-size:11px;opacity:.65;font-weight:700}#cln .hp.low{color:#ff5a4a}
#cln .am{position:absolute;right:20px;bottom:14px;text-align:right;font-weight:800;font-size:30px;line-height:1}#cln .am small{font-size:15px;opacity:.6;font-weight:700}#cln .am i{display:block;font:700 11px Inter,system-ui,sans-serif;opacity:.6;margin-bottom:4px;letter-spacing:.02em}#cln .am.low b{color:#ff5a4a}
#cln .mo{position:absolute;left:20px;bottom:52px;font-weight:700;font-size:14px;color:#9be08a;opacity:0;transition:opacity .4s}#cln .mo.on{opacity:1}
#cln .kc{position:absolute;right:18px;top:300px;display:none;font-size:12px;line-height:1.75;font-weight:600;text-align:right;opacity:.9}body.ctab #cln .kc{display:block}#cln .kc b{color:#ffd66b;margin-right:6px}
`; document.head.appendChild(st); }
function clnSet(k,v){ const e=CLN.k[k]; if(e&&e._v!==v){ e._v=v; e.innerHTML=v; } }
function clnCls(e,c,on){ if(e&&e.classList.contains(c)!==!!on) e.classList.toggle(c,!!on); }
function clnTick(){ const B=document.body; if(!B||!B.classList) return; const live=R.stage==='live', play=CLN.on&&live&&R.phase==='play'&&!LIVE.auto; clnCls(B,'clean',CLN.on&&live&&!LIVE.auto);
  if(!CLN.el){ const d=CLN.el=document.createElement('div'); d.id='cln'; d.innerHTML='<div class="top"></div><div class="hp"></div><div class="mo"></div><div class="am"></div><div class="kc"></div>'; B.appendChild(d); for(const k of ['top','hp','mo','am','kc']) CLN.k[k]=d.querySelector('.'+k); }
  const show=play&&!LIVE.board&&!LIVE.panel, w=show?'block':'none'; if(CLN.el.style.display!==w) CLN.el.style.display=w; const m=LIVE.mode[0], foot=play&&m!=='aviao'&&m!=='heli'&&m!=='passageiro'; clnCls(B,'cfoot',foot); CLN.tab=play&&!!keys.Tab; clnCls(B,'ctab',CLN.tab); if(CLN.tab&&!CLN.tabOk){ CLN.tabOk=1; try{ localStorage.setItem('dogfight_tab','1'); }catch(e){} } clnCls(B,'cnew',play&&!CLN.tabOk); if(!show) return;
  /* topo: vivos · relógio · vivos, e os dois alvos como quadradinhos (cheio de pé, vermelho piscando com bomba, vazado destruído) */
  const n=t=>{ let c=0; for(let i=0;i<planes.length;i++) if(planes[i].team===t&&personAlive(i)) c++; return c; }, me=player.team, arm=typeof armedS==='function'&&APG.on?armedS():[], left=arm.length?Math.min(...arm.map(s=>s.t)):0, ck=$('clock')?$('clock').textContent:''; const sq=typeof APGS!=='undefined'&&APG.on?APGS.map(s=>'<span class="s'+(siteDone(s)?' out':arm.some(q=>q.site===s)?' arm':'')+'"></span>'):['',''];
  clnSet('top',(sq[0]||'')+'<span class="a'+(me==='A'?' me':'')+'">'+n('A')+'</span><span class="c'+(arm.length?' hot':'')+'">'+(arm.length?Math.floor(left/60)+':'+String(Math.floor(left%60)).padStart(2,'0'):ck)+'</span><span class="d'+(me==='D'?' me':'')+'">'+n('D')+'</span>'+(sq[1]||''));
  const f=fighters[0], alive=foot&&m!=='navio'&&m!=='morto'&&f.alive; if(alive){ const h=Math.max(0,Math.ceil(f.hp||0)), W=MWEAP[f.weapon], a=f.ammo&&f.ammo[f.weapon]; clnSet('hp',h+(f.items&&f.items.armor?'<small>+ colete</small>':'')); clnCls(CLN.k.hp,'low',h<30); clnSet('am','<i>'+(f.reloadT>0?'recarregando':W.name.toLowerCase())+'</i><b>'+(a?a.mag:0)+'</b> <small>'+(a?a.res:0)+'</small>'); clnCls(CLN.k.am,'low',a&&a.mag<=W.mag*.2); } else { clnSet('hp',''); clnSet('am',''); }
  /* dinheiro só quando muda (3 s) ou no TAB */
  const $$=player.money|0; if($$!==CLN.mon){ if(CLN.mon>=0) CLN.monT=time+3; CLN.mon=$$; clnSet('mo','$'+$$); } clnCls(CLN.k.mo,'on',time<CLN.monT||CLN.tab);
  /* objetivo: aparece quando o texto muda (distância não conta) */
  const o=$('obj')?$('obj').textContent.replace(/[\d.,]+/g,''):''; if(o!==CLN.obj){ CLN.obj=o; CLN.objT=time+5; } clnCls(B,'cobj',time<CLN.objT||CLN.tab);
  if(CLN.tab){ const T=typeof TUT!=='undefined'&&TUT[pMode()==='plane'&&player.landState==='apg'&&player.tko?'tko':pMode()]; clnSet('kc','<div>abates '+(($('k')&&$('k').textContent)||0)+'</div>'+(T?T[1].map(r=>'<div><b>'+r[0]+'</b>'+r[1]+'</div>').join(''):'')); }
  const oh=CLN.opt||(CLN.opt=[...B.children].find(e=>e.textContent==='O · opções')); if(oh) clnCls(oh,'cplay-hide',true); }
/* palavra pulando na tela (ABATIDO!, +$300, BRAÇO FORA!) não existe na tela limpa */
{ const p0=popup; popup=function(){ if(CLN.on&&R.stage==='live'&&!LIVE.auto) return; return p0.apply(this,arguments); };
  /* aviso no centro: uma linha só e a mesma frase não repete em 6 s */
  const a0=alertMsg; alertMsg=function(t){ if(!CLN.on||R.stage!=='live'||LIVE.auto) return a0.apply(this,arguments);
    /* a tela de morte é a única que passa inteira: quem, com quê, a que distância e de que lado é o que o jogador mais precisa saber */
    if(/VOC\u00ca MORREU|TIRO NA CABE\u00c7A/.test(String(t))){ CLN.al=''; CLN.alT=time; const rm=a0.call(this,t); alertT=Math.max(alertT,3.2); return rm; }
    const s=String(t).split(/<br\s*\/?>/i)[0]; if(s===CLN.al&&time-CLN.alT<6&&time>=CLN.alT) return; CLN.al=s; CLN.alT=time; const r=a0.call(this,s); alertT=Math.min(alertT,1.8); return r; };
  /* canto direito: só queda de gente e bomba; dica de tecla fica no TAB */
  const f0=feed; feed=function(t){ if(CLN.on&&R.stage==='live'&&!LIVE.auto&&/^[A-Z]: |^<b>[A-Z]<\/b>/.test(String(t))) return; return f0.apply(this,arguments); };
  const e0=placeEl; placeEl=function(el,wp,txt,edge){ if(CLN.on&&R.stage==='live'&&!LIVE.auto&&txt){ const q=String(txt).match(/\d[\d.]*\s?m\b/); txt=q?q[0]:''; } return e0.call(this,el,wp,txt,edge); };
  const h0=hud; hud=function(){ const r=h0.apply(this,arguments); try{ clnTick(); }catch(e){ if(!CLN.err){ CLN.err=1; console.error('tela limpa',e); } } return r; }; }
/* opção no painel (tecla O) */
{ const s0=optSave; optSave=function(){ s0(); try{ const o=JSON.parse(localStorage.getItem('dogfight_opt')||'{}'); o.tela=CLN.on?1:0; localStorage.setItem('dogfight_opt',JSON.stringify(o)); }catch(e){} };
  setTimeout(()=>{ try{ const s=JSON.parse(localStorage.getItem('dogfight_opt')||'null'); if(s&&s.tela===0) CLN.on=false; }catch(e){} },0);
  const b0=optBuild; optBuild=function(){ const was=OPT.el, d=b0.apply(this,arguments); if(was||!d) return d; const q=d.querySelector('#oQ'), ref=q&&q.closest('.o'); if(!ref) return d; const r=document.createElement('div'); r.className='o'; r.innerHTML='<span>Tela</span><div class="q"><button data-v="1">Limpa</button><button data-v="0">Completa</button></div>'; ref.after(r); const sh=()=>r.querySelectorAll('button').forEach(b=>b.classList.toggle('on',(b.dataset.v==='1')===CLN.on)); sh(); r.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; CLN.on=b.dataset.v==='1'; optSave(); sh(); }); return d; }; }
