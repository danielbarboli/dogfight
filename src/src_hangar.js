/* ================= AQUECIMENTO: hangar no próprio convés. 1) veículo  2) melhorias montadas no veículo  3) soldado montado no robô ================= */
const HNG={on:false,warm:false,step:0,t:15,el:0,yaw:.75,pit:.16,dist:11,look:new V3(0,0,-.4),cy:.75,cp:.16,cd:11,cl:new V3(),drag:null,hover:null,ghost:null,pos:null,tgt:null,idle:0,el3:0,said:0};
const HG_TX={engine:'+10% de velocidade',guns:'+25% de dano nas asas',armor:'+30% de vida em tudo',rockets:'Mais 4 foguetes',fuel:'+60% de combustível',missile:'Trava e persegue · 2 tiros',tailgun:'Atira em quem vem atrás',flare:'Despista mísseis por 3 s',nitro:'6 s de turbo infinito',smoke:'Some da mira de quem segue',medkit:'Conserta 35% na hora',flares:'3 flares em vez de 1'}, HG_TH={engine:'+12% de velocidade',guns:'+30% de dano',rockets:'22 foguetes em vez de 14'}, HG_TS={smg:'Rápida, boa correndo',fuzil:'Automático, forte e preciso',sniper:'Um tiro mata. Mira com botão direito',armor:'Tronco recebe 40% menos dano',helmet:'Protege contra tiro na cabeça',kit:'Desarma em 3 s em vez de 5'};
const HG_T=30, HG_STEPS=['VEÍCULO','MONTAR','SOLDADO'];
const HG_IC={engine:ICO.bolt,guns:ICO.target,rockets:ICO.missile,armor:ICO.shield,fuel:ICO.drop,flares:ICO.flare,helmet:ICO.shield,kit:ICO.medic};
const HG_EQ={engine:'engine',guns:'guns',rockets:'rk2',armor:'armor',fuel:'fuel'}, HG_HEQ={engine:'hengine',guns:'hguns',rockets:'hrk',armor:'harmor',flares:'hflare'};
function hgHeli(){ return LIVE.veh[0]==='heli'||(LIVE.veh[0]==='gun'&&LIVE.veh[LIVE.host[0]]==='heli'); }
function hgGunner(){ return LIVE.veh[0]==='gun'; }
function hgBody(){ const j=hgGunner()&&LIVE.host[0]!==undefined?LIVE.host[0]:0; return hgHeli()?helis[j]:planes[j]; }
const hgCan=p=>DEV_FREE||player.money>=p, hgPay=p=>{ if(DEV_FREE) return true; if(player.money<p) return false; player.money-=p; return true; }, hgBack=p=>{ if(!DEV_FREE) player.money+=p; };
/* lista de compras do passo atual: cada linha sabe comprar, vender e onde a peça aparece */
function hgList(){ const L=[], F=fighters[0], me=player, H=helis[0];
  if(HNG.step===0){ const cur=LIVE.role[0]; [['assalto','CAÇA DE ASSALTO','Só você. O mais rápido e que mais bate.',ICO.plane],['biplace','CAÇA BIPLACE','Mais lento e resistente. Um artilheiro cobre a cauda.',ICO.swords],['heli','HELICÓPTERO','Para no ar, limpa o chão e derruba casas.',ICO.heli]].forEach(r=>L.push({id:r[0],nm:r[1],tx:r[2],ic:r[3],own:cur===r[0],big:1,go(){ if(cur!==r[0]){ switchRole(r[0]); if(HNG.warm) hgPlace(); hgAim(); } }}));
    [['bi_art','ARTILHEIRO DO BIPLACE','Você atira do banco de trás; um bot pilota.'],['heli_art','ARTILHEIRO DO HELICÓPTERO','Você atira da porta; um bot pilota.']].forEach(r=>L.push({id:r[0],nm:r[1],tx:r[2],ic:ICO.target,own:cur===r[0],small:1,go(){ if(cur!==r[0]){ switchRole(r[0]); if(HNG.warm) hgPlace(); hgAim(); } }})); return L; }
  if(HNG.step===1){ if(hgGunner()) return L; if(hgHeli()){ HSHOP.forEach(it=>L.push({id:it.k,nm:it.name,tx:HG_TH[it.k]||HG_TX[it.k],pr:it.price,ic:HG_IC[it.k],eq:HG_HEQ[it.k],own:!!H.items[it.k],go(){ if(H.items[it.k]){ H.items[it.k]=false; hgBack(it.price); return 'sell'; } if(hgPay(it.price)){ H.items[it.k]=true; return 'buy'; } return 'no'; }})); return L; }
    SHOP.forEach(it=>L.push({id:it.k,nm:it.name,tx:HG_TX[it.k],pr:it.price,ic:HG_IC[it.k],eq:it.k==='rockets'&&CLASSES[me.cls].w.indexOf(W_RKT)<0?'rk1':HG_EQ[it.k],own:!!me.items[it.k],go(){ if(me.items[it.k]){ me.items[it.k]=false; hgBack(it.price); return 'sell'; } if(hgPay(it.price)){ me.items[it.k]=true; return 'buy'; } return 'no'; }}));
    UTILS.forEach(u=>{ const q=me.utils.findIndex(x=>x.k===u.k), full=q<0&&me.utils.length>=2; L.push({id:u.k,nm:u.name,tx:HG_TX[u.k],pr:u.price,ic:u.icon,eq:u.k,util:1,slot:q<0?'':q?'H':'G',own:q>=0,full,go(){ if(q>=0){ const o=me.utils[q]; hgBack(Math.round(u.price*o.n/u.uses)); me.utils.splice(q,1); return 'sell'; } if(full) return 'full'; if(hgPay(u.price)){ me.utils.push({k:u.k,n:u.uses}); return 'buy'; } return 'no'; }}); }); return L; }
  ['smg','fuzil','sniper'].forEach(k=>{ const w=MWEAP[k], own=F.buyW===k; L.push({id:k,nm:w.name,tx:HG_TS[k],pr:WPRICE[k],ic:w.icon,wp:k,own,go(){ if(own){ hgBack(WPRICE[k]); F.buyW=null; hgGun('pistola'); return 'sell'; } hgBack(WPRICE[F.buyW]||0); if(hgPay(WPRICE[k])){ F.buyW=k; hgGun(k); return 'buy'; } hgPay(WPRICE[F.buyW]||0); return 'no'; }}); });
  FSHOP.filter(it=>it.k!=='kit'||me.team==='D').forEach(it=>L.push({id:it.k,nm:it.name,tx:HG_TS[it.k],pr:it.price,ic:it.k==='armor'?ICO.shield:it.k==='helmet'?ICO.skull:ICO.medic,own:!!F.items[it.k],go(){ if(F.items[it.k]){ F.items[it.k]=false; hgBack(it.price); hgDress(); return 'sell'; } if(hgPay(it.price)){ F.items[it.k]=true; hgDress(); return 'buy'; } return 'no'; }})); return L; }
function hgDress(){ const F=fighters[0]; F.pose=null; dressRobot(F,true); }
function hgGun(k){ const F=fighters[0]; F.setWeapon(k); F.primary=F.buyW||null; F.showT=time; if(F.gunG){ F.gunG.visible=true; } clankFx(F.gunMesh&&F.gunMesh.children[0]?F.gunMesh.children[0]:F.g); }
/* números que mudam com o que foi montado */
function hgStats(ex){ const F=fighters[0], it=Object.assign({},hgHeli()?helis[0].items:player.items), ut=player.utils.map(u=>u.k); if(ex&&ex.eq&&!ex.own){ if(ex.util) ut.push(ex.id); else it[ex.id]=true; }
  if(HNG.step===2){ const k=ex&&ex.wp?ex.id:(F.buyW||'pistola'), w=MWEAP[k], fi=Object.assign({},F.items); if(ex&&!ex.wp&&ex.id) fi[ex.id]=true; return [['DANO',w.dmg/115],['CADÊNCIA',w.rate/13],['PRECISÃO',1-w.spread*120],['PROTEÇÃO',.08+(fi.armor?.55:0)+(fi.helmet?.37:0)]]; }
  if(hgHeli()) return [['VELOCIDADE',.52*(it.engine?1.18:1)],['RESISTÊNCIA',.62*(it.armor?1.3:1)],['PODER DE FOGO',.5+(it.guns?.2:0)+(it.rockets?.16:0)],['DEFESA',.25+(it.flares?.45:0)]];
  const b=LIVE.role[0]==='biplace'||LIVE.role[0]==='bi_art'; return [['VELOCIDADE',(b?.66:.82)*(it.engine?1.12:1)+(ut.includes('nitro')?.06:0)],['RESISTÊNCIA',(b?.72:.45)*(it.armor?1.3:1)+(ut.includes('medkit')?.06:0)],['PODER DE FOGO',(b?.5:.46)+(it.guns?.16:0)+(it.rockets?.12:0)+(ut.includes('missile')?.22:0)+(ut.includes('tailgun')?.05:0)],['AUTONOMIA',it.fuel?.95:.6]]; }
/* ---------- tela ---------- */
function hgDom(){ let e=document.getElementById('hg'); if(e&&e._ok) return e; if(!e){ e=document.createElement('div'); e.id='hg'; document.body.appendChild(e); } e._ok=true;
  const st=document.createElement('style'); st.textContent=`
#hg{position:fixed;inset:0;z-index:30;display:none;color:#eef3f8;user-select:none;cursor:grab;font-family:Inter,"Segoe UI",system-ui,-apple-system,Roboto,sans-serif}
#hg.on{display:block}#hg.dr{cursor:grabbing}
#hg .shade{position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(5,12,24,.80),rgba(5,12,24,.42) 330px,rgba(5,12,24,0) 470px),linear-gradient(270deg,rgba(5,12,24,.62),rgba(5,12,24,0) 360px),linear-gradient(180deg,rgba(5,12,24,.62),rgba(5,12,24,0) 150px)}
#hg .top{position:absolute;left:0;right:0;top:18px;display:flex;justify-content:center;pointer-events:none}
#hg .steps{display:flex;gap:6px;pointer-events:auto}
#hg .steps button{all:unset;cursor:pointer;display:flex;align-items:center;gap:10px;padding:9px 18px 9px 10px;background:rgba(8,18,34,.62);border-bottom:3px solid rgba(255,255,255,.14);font-weight:800;font-size:14px;color:rgba(238,243,248,.62)}
#hg .steps button i{font-style:normal;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.12);font-size:13px}
#hg .steps button.on{color:#fff;border-color:#ffc53d;background:rgba(14,32,58,.82)}#hg .steps button.on i{background:#ffc53d;color:#14202f}
#hg .steps button.done i{background:#37c978;color:#06210f}
#hg .steps button:focus-visible,#hg .row:focus-visible,#hg .go:focus-visible,#hg .bk:focus-visible{outline:2px solid #ffc53d;outline-offset:2px}
#hg .tt{position:absolute;left:28px;top:22px;pointer-events:none}#hg .tt b{display:block;font-size:26px;font-weight:900;line-height:1.05}#hg .tt span{font-size:13px;opacity:.78}
#hg .cl{position:absolute;right:28px;top:14px;text-align:right;pointer-events:none}#hg .cl b{display:block;font-size:52px;font-weight:900;line-height:1;font-variant-numeric:tabular-nums}#hg .cl span{font-size:13px;opacity:.8}#hg .cl.hot b{color:#ff6a4d}
#hg .list{position:absolute;left:28px;top:84px;bottom:92px;width:330px;display:flex;flex-direction:column;gap:4px;overflow:auto;scrollbar-width:none;cursor:default}
#hg .row{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:22px 34px 1fr auto;gap:10px;align-items:center;padding:4px 12px 5px 10px;background:rgba(10,22,40,.72);border-left:4px solid rgba(255,255,255,.12);transition:background .12s,border-color .12s,transform .12s}
#hg .row:hover{background:rgba(22,46,80,.9);transform:translateX(4px)}#hg .row.own{border-color:#37c978;background:rgba(18,58,48,.80)}#hg .row.no{opacity:.45}
#hg .row .k{font-size:12px;font-weight:800;opacity:.55;text-align:center}#hg .row .ico{width:26px;height:26px;color:#ffc53d}#hg .row.own .ico{color:#6be8a0}
#hg .row b{display:block;font-size:14px;font-weight:800;line-height:1.2}#hg .row p{margin:1px 0 0;font-size:12px;line-height:1.25;opacity:.76}#hg .row:not(.big) .ico{width:22px;height:22px}
#hg .row .p{font-size:14px;font-weight:800;white-space:nowrap;text-align:right;color:#ffd77a}#hg .row.own .p{color:#6be8a0;font-size:12px}
#hg .row.big{padding:14px 14px 14px 10px}#hg .row.big b{font-size:17px}#hg .row.big .ico{width:32px;height:32px}
#hg .h{font-size:13px;font-weight:700;opacity:.8;margin:6px 0 1px 2px}
#hg .stt{position:absolute;right:28px;top:118px;width:220px;pointer-events:none}#hg .stt h4{margin:0 0 10px;font-size:18px;font-weight:900}
#hg .stt div{margin-bottom:11px;font-size:12px;font-weight:700}#hg .stt u{display:block;text-decoration:none;height:7px;margin-top:5px;background:rgba(255,255,255,.16);position:relative;overflow:hidden}#hg .stt u i{position:absolute;left:0;top:0;bottom:0;background:#fff;transition:width .3s}#hg .stt u em{position:absolute;top:0;bottom:0;background:#37c978}
#hg .mn{position:absolute;right:28px;bottom:104px;text-align:right;font-size:13px;pointer-events:none}#hg .mn b{display:block;font-size:26px;font-weight:900;color:#ffd77a}
#hg .ft{position:absolute;left:28px;right:28px;bottom:26px;display:flex;justify-content:space-between;align-items:center;gap:20px;pointer-events:none}#hg .ft>*{pointer-events:auto}#hg .ft p{margin:0;font-size:13px;opacity:.82;text-align:center;pointer-events:none;text-shadow:0 1px 4px rgba(0,0,0,.8)}
#hg .go{margin-right:46px}#hg .go,#hg .bk{all:unset;cursor:pointer;font-weight:900;font-size:18px;padding:15px 30px;background:#ffc53d;color:#14202f}#hg .go:hover{background:#ffd566}#hg .bk{background:rgba(10,22,40,.78);color:#fff;font-size:15px}#hg .bk:hover{background:rgba(22,46,80,.95)}#hg .bk[hidden]{visibility:hidden;display:block}
#hgMt{position:absolute;transform:translate(-50%,-100%);text-align:center;font-size:12px;padding:5px 11px;background:rgba(8,18,34,.78);pointer-events:none;white-space:nowrap}#hgMt b{display:block;font-size:14px;color:#ffd77a}
#hg kbd{font:inherit;font-size:.8em;opacity:.7;margin-left:8px}
#hg .msg{position:absolute;left:50%;bottom:104px;transform:translateX(-50%);font-weight:800;font-size:16px;padding:9px 18px;background:rgba(8,18,34,.82);opacity:0;transition:opacity .2s;pointer-events:none}
@media (max-width:980px){#hg .tt span,#hg .stt{display:none}#hg .list{width:260px}#hg .steps button{padding:7px 10px;font-size:12px}}
@media (max-height:640px){#hg .row p{display:none}}
`; document.head.appendChild(st);
  e.innerHTML='<div class="shade"></div><div class="tt"><b id="hgT"></b><span id="hgS"></span></div><div class="top"><div class="steps" id="hgN"></div></div><div class="cl" id="hgC"><b id="hgK"></b><span id="hgKs"></span></div><div class="list" id="hgL"></div><div class="stt" id="hgB"></div><div class="mn" id="hgM"></div><div class="msg" id="hgX"></div><div class="ft"><button class="bk" id="hgBk"></button><p id="hgP"></p><button class="go" id="hgGo"></button></div>';
  e.addEventListener('click',ev=>{ const c=q=>ev.target&&ev.target.closest?ev.target.closest(q):null; const r=c('[data-i]'), n=c('[data-n]'); if(r) hgPick(+r.dataset.i); else if(n) hgStep(+n.dataset.n); else if(c('#hgGo')) hgNext(); else if(c('#hgBk')) hgStep(HNG.step-1); });
  e.addEventListener('mouseover',ev=>{ const r=ev.target&&ev.target.closest?ev.target.closest('[data-i]'):null; hgHover(r?+r.dataset.i:-1); });
  e.addEventListener('mousedown',ev=>{ if(ev.target&&ev.target.closest&&ev.target.closest('button,.list')) return; HNG.drag={x:ev.clientX,y:ev.clientY}; HNG.idle=0; e.classList.add('dr'); });
  addEventListener('mousemove',ev=>{ if(!HNG.on||!HNG.drag) return; HNG.yaw-=(ev.clientX-HNG.drag.x)*.008; HNG.pit=clamp(HNG.pit+(ev.clientY-HNG.drag.y)*.005,-.02,.95); HNG.drag={x:ev.clientX,y:ev.clientY}; HNG.idle=0; });
  addEventListener('mouseup',()=>{ HNG.drag=null; e.classList.remove('dr'); });
  e.addEventListener('wheel',ev=>{ if(ev.target.closest&&ev.target.closest('.list')) return; HNG.dist=clamp(HNG.dist*(1+Math.sign(ev.deltaY)*.1),HNG.step===2?4.5:6,HNG.step===2?13:19); HNG.idle=0; },{passive:true});
  return e; }
function hgRender(){ const e=hgDom(), L=HNG.L=hgList(), T=player.team==='A', $i=id=>document.getElementById(id), last=HNG.step===2||false;
  $i('hgT').textContent=['Escolha o veículo',hgGunner()?'Você é o artilheiro':'Monte o seu '+(hgHeli()?'helicóptero':'avião'),'Equipe o soldado'][HNG.step]; $i('hgS').textContent=(HNG.warm?'Round '+(R.ally+R.enemy+1)+' · ':'')+(T?'Terroristas':'Polícia')+' · placar '+R.ally+' × '+R.enemy;
  $i('hgN').innerHTML=HG_STEPS.map((s,i)=>'<button data-n="'+i+'" class="'+(i===HNG.step?'on':i<HNG.step?'done':'')+'"><i>'+(i<HNG.step?'✓':i+1)+'</i>'+s+'</button>').join('');
  let h=''; L.forEach((r,i)=>{ if(HNG.step===0&&i===3) h+='<div class="h">Ou deixe um bot pilotar</div>'; if(HNG.step===1&&r.util&&!L[i-1].util) h+='<div class="h">Especiais · até 2, teclas G e H</div>'; if(HNG.step===2&&i===0) h+='<div class="h">Arma principal</div>'; if(HNG.step===2&&i===3) h+='<div class="h">Proteção</div>';
    const can=r.own||r.pr===undefined||(hgCan(r.pr)&&!r.full); h+='<button class="row'+(r.own?' own':'')+(r.big?' big':'')+(can?'':' no')+'" data-i="'+i+'"><span class="k">'+(i<9?i+1:i===9?0:i===10?'-':'')+'</span>'+r.ic+'<span><b>'+r.nm+'</b><p>'+r.tx+'</p></span><span class="p">'+(r.own?(r.pr===undefined?'ESCOLHIDO':r.slot?'TECLA '+r.slot:'MONTADO'):r.pr===undefined?'':r.full?'CHEIO':'$'+r.pr)+'</span></button>'; });
  if(HNG.step===1&&hgGunner()) h='<div class="row own" style="cursor:default;grid-template-columns:34px 1fr">'+ICO.target+'<span><b>A metralhadora do posto já vem pronta</b><p>Quem monta o veículo é o piloto. Siga para o soldado.</p></span></div>';
  if(HNG.step===2) h+='<div class="row own" style="cursor:default"><span class="k"></span>'+MWEAP.pistola.icon+'<span><b>Pistola</b><p>Sempre com você, tecla 2.</p></span><span class="p">DE SÉRIE</span></div>';
  $i('hgL').innerHTML=h; $i('hgM').innerHTML='<b>'+(DEV_FREE?'∞':'$'+player.money)+'</b>'+(DEV_FREE?'dinheiro liberado para teste':'seu dinheiro'); hgBars(null);
  $i('hgBk').innerHTML='‹ Voltar'; if(HNG.step===0) $i('hgBk').hidden=true; else $i('hgBk').hidden=false;
  $i('hgGo').innerHTML=(HNG.warm?(HNG.step<2?'Próximo: '+(HNG.step===0?'montar':'soldado'):'Entrar em combate'):'Fechar')+'<kbd>Enter</kbd>';
  $i('hgP').innerHTML='Arraste para girar · roda do mouse aproxima · números compram'; void last; }
function hgBars(ex){ const a=hgStats(null), b=ex?hgStats(ex):a, e=document.getElementById('hgB'); if(!e) return; const nm=HNG.step===2?'Seu soldado':hgHeli()?'Helicóptero':LIVE.role[0]==='biplace'||LIVE.role[0]==='bi_art'?'Caça biplace':'Caça de assalto';
  e.innerHTML='<h4>'+nm+'</h4>'+a.map((s,i)=>{ const v=clamp(s[1],0,1)*100, w=clamp(b[i][1],0,1)*100; return '<div>'+s[0]+'<u><i style="width:'+Math.min(v,w)+'%"></i>'+(Math.abs(w-v)>.5?'<em style="left:'+Math.min(v,w)+'%;width:'+Math.abs(w-v)+'%;background:'+(w>v?'#37c978':'#ff6a4d')+'"></em>':'')+'</u></div>'; }).join(''); }
function hgSay(t){ const e=document.getElementById('hgX'); if(!e) return; e.textContent=t; e.style.opacity=1; HNG.said=1.6; }
/* passar o mouse mostra a peça como holograma no lugar onde ela vai entrar */
function hgClearGhost(){ if(HNG.ghost){ HNG.ghost.forEach(m=>{ if(m.parent) m.parent.remove(m); }); HNG.ghost=null; } }
function hgHover(i){ if(HNG.hover===i) return; HNG.hover=i; hgClearGhost(); const r=HNG.L&&HNG.L[i]; hgBars(r&&!r.own?r:null); if(HNG.step===1&&r&&r.eq&&!r.own&&!r.full){ const V=hgBody(); if(V&&V.parts) HNG.ghost=eqMake(V,r.eq,ghostMat()); } }
function hgFocus(eq){ const c=eq&&((EQP[eq]&&EQP[eq].cam)||(HEQP[eq]&&HEQP[eq].cam)); if(!c) return; let y=c[0]; const s=Math.sin(HNG.cy); void s; HNG.yaw=y; HNG.pit=c[1]+.08; HNG.dist=c[2]; HNG.look.set(c[3],c[4],c[5]); HNG.idle=-2.2; }
function hgPick(i){ const r=HNG.L&&HNG.L[i]; if(!r) return; const res=r.go(); HNG.hover=null; hgClearGhost();
  if(res==='no'){ hgSay('Dinheiro insuficiente'); tone(180,120,.15,'triangle',.06); } else if(res==='full'){ hgSay('Só cabem 2 especiais. Clique em um montado para trocar'); tone(180,120,.15,'triangle',.06); } else if(res==='buy'){ if(HNG.step===1) hgFocus(r.eq); } else if(res==='sell') tone(520,300,.12,'triangle',.08); else sfx.buy();
  hgRender(); }
function hgPlace(){ const F=fighters[0], B=F.deck; if(!B||LIVE.mode[0]!=='navio') return; const q=nearVeh(B); if(!q) return; const w=deckPoint(B,q[0],q[1]); F.pos.x=w.x; F.pos.z=w.z; }
function hgStep(n){ if(n<0||n>2) return; HNG.step=n; HNG.hover=null; hgClearGhost(); if(HNG.warm&&HNG.first) HNG.t=HG_T; hgAim(); hgRender(); tone(700,900,.07,'triangle',.06); }
function hgNext(){ if(!HNG.warm){ closePanel(); return; } if(HNG.step<2) hgStep(HNG.step+1); else startRound(); }
function hgAim(){ HNG.idle=0; const h=hgHeli(); if(HNG.step===2){ HNG.yaw=-.42; HNG.pit=.10; HNG.dist=7.2; HNG.look.set(0,1.75,0); } else { HNG.yaw=HNG.step===0?.95:.72; HNG.pit=.20; HNG.dist=h?14.5:12.4; HNG.look.set(0,h?.2:.05,h?.8:-.3); } }
function hangarOpen(warm){ HNG.on=true; HNG.warm=warm; HNG.first=warm&&R.round<=1; HNG.step=warm?0:1; HNG.t=HG_T; HNG.el=0; HNG.hover=null; HNG.pos=null; HNG.lastS=99; hgAim(); hgDom().classList.add('on'); hgRender(); HNG.cy=HNG.yaw-.9; HNG.cp=HNG.pit+.25; HNG.cd=HNG.dist*1.7; HNG.cl.copy(HNG.look); if(!warm) camBlend(.8); const F=fighters[0]; F.showOff=false; }
function hangarClose(){ if(!HNG.on) return; HNG.on=false; hgClearGhost(); hgDom().classList.remove('on'); for(const t in BASES) (BASES[t].robots||[]).forEach(c=>c.g.scale.setScalar(FS*DECK_SZ*.94)); const F=fighters[0]; for(let i=0;i<planes.length;i++){ const f=fighters[i]; if(f.deck&&f.alive&&LIVE.mode[i]==='navio') f.g.visible=true; } F.showOff=false; F.pose=null; const v=vehPos(0); if(v&&HNG.warm){ F.yaw=Math.atan2(v.x-F.pos.x,v.z-F.pos.z); TPC.yaw=F.yaw; TPC.init=F.g; TPC.p=-.16; TPC.pos=null; } HNG.pos=null; }
function hangarKey(c){ if(c==='Enter'||c==='NumpadEnter'){ hgNext(); return true; } if(!HNG.warm&&(c==='KeyE'||c==='Escape')){ closePanel(); return true; } if(c==='Backspace'||c==='Escape'){ hgStep(HNG.step-1); return true; }
  const d=/^(?:Digit|Numpad)(\d)$/.exec(c); if(d){ hgPick(+d[1]?+d[1]-1:9); return true; } if(c==='Minus'){ hgPick(10); return true; } return HNG.warm; }
function hangarTick(dt){ if(!HNG.on) return; if(R.stage!=='live'||(HNG.warm&&R.phase!=='buy')||(!HNG.warm&&!LIVE.panel)){ hangarClose(); return; }
  HNG.el+=dt; HNG.idle+=dt; if(HNG.said>0){ HNG.said-=dt; if(HNG.said<=0) document.getElementById('hgX').style.opacity=0; } if(HNG.ghost) ghostMat().opacity=.30+.18*Math.sin(time*7);
  const K=document.getElementById('hgK'), F=fighters[0];
  if(HNG.warm){ HNG.t-=dt; const s=Math.max(0,Math.ceil(HNG.t)); if(s!==HNG.lastS){ HNG.lastS=s; K.textContent=s; document.getElementById('hgKs').textContent=HNG.first?'segundos neste passo':'segundos de aquecimento'; document.getElementById('hgC').className='cl'+(s<=5?' hot':''); if(s<=3&&s>0) tone(660,660,.09,'square',.05); }
    if(HNG.t<=0){ if(HNG.first&&HNG.step<2) hgStep(HNG.step+1); else { startRound(); return; } }
    // ninguém joga ainda, mas o convés está vivo: os robôs respiram, olham e seguram as armas
    for(let i=0;i<planes.length;i++){ const f=fighters[i]; if(LIVE.mode[i]!=='navio'||!f.alive||planes[i].team!==player.team) continue; f.animate(dt); robotTick(f,dt); } }
  else { K.textContent=''; document.getElementById('hgKs').textContent=''; }
  hgHide(); hgMateTick();
  if(F.alive&&HNG.step===2){ F.showOff=!F.pose; const B=BASES[player.team]; const v=vehPos(0); let y=v?Math.atan2(F.pos.x-v.x,F.pos.z-v.z):F.yaw; y+=.5; void B; F.yaw+=clamp(angTo(y-F.yaw),-6*dt,6*dt); F.g.rotation.y=F.yaw; HNG.fy=y; } }
/* o artilheiro do biplace espera ao lado da asa, com o nome dele, até a hora de embarcar */
function hgMate(){ if(!HNG.warm||LIVE.role[0]!=='biplace') return -1; const g=crewOf(0)[0]; return g===undefined||LIVE.mode[g]!=='navio'?-1:g; }
function hgMateTick(){ const g=hgMate(); let e=document.getElementById('hgMt'); if(!e){ e=document.createElement('div'); e.id='hgMt'; hgDom().appendChild(e); } if(g<0||HNG.step===2){ e.style.display='none'; if(g>=0){ fighters[g].g.visible=false; if(fighters[g].cshadow) fighters[g].cshadow.visible=false; } return; }
  const V=planes[0], F=fighters[g], sc=V.root.scale.x; _hc3.set(HGM[0],0,HGM[1]).multiplyScalar(sc).applyQuaternion(V.root.quaternion).add(V.root.position); F.pos.x=_hc3.x; F.pos.z=_hc3.z; F.pos.y=BASES[player.team].deckY; F.g.position.copy(F.pos); const y=HNG.pos?Math.atan2(HNG.pos.x-F.pos.x,HNG.pos.z-F.pos.z):0; F.yaw=y; F.g.rotation.y=y; F.g.visible=true; if(F.cshadow) F.cshadow.visible=true;
  _hc3.set(F.pos.x,F.pos.y+5.2,F.pos.z).project(camera); e.style.display='block'; e.style.left=((_hc3.x*.5+.5)*100).toFixed(2)+'%'; e.style.top=((-_hc3.y*.5+.5)*100).toFixed(2)+'%'; setH('hgMt','<b>'+planes[g].name+'</b>seu artilheiro (bot)'); }
const HGM=[5.1,-2.1];
function hgHide(){ const T=hgBody(), step=HNG.step; for(let i=0;i<planes.length;i++){ const f=fighters[i]; if(!f.deck||LIVE.mode[i]!=='navio') continue; let v=true; if(i===0) v=step===2; else if(HNG.pos){ const d=f.pos.distanceTo(HNG.pos); v=d>(step===2?6:9); if(v&&step<2&&T){ const ax=T.root.position.x-HNG.pos.x, az=T.root.position.z-HNG.pos.z, bx=f.pos.x-HNG.pos.x, bz=f.pos.z-HNG.pos.z, L=Math.hypot(ax,az), t=(bx*ax+bz*az)/L; if(t<L&&Math.abs(bx*az-bz*ax)/L<11) v=false; } } f.g.visible=v; if(f.cshadow) f.cshadow.visible=v; } const rb=BASES[player.team].robots; if(rb&&HNG.pos) rb.forEach(c=>{ const dx=c.w.x-HNG.pos.x, dz=c.w.z-HNG.pos.z; c.g.scale.setScalar(dx*dx+dz*dz<100?.0001:FS*DECK_SZ*.94); }); }
/* câmera que gira em volta do que está sendo montado */
const _hc1=new V3(), _hc2=new V3(), _hc3=new V3();
function hangarCamera(dt){ const k=1-Math.exp(-4.2*dt), auto=HNG.idle>1.2&&!HNG.drag?Math.sin((HNG.idle-1.2)*.32)*.34:0; HNG.cy+=angTo(HNG.yaw+auto-HNG.cy)*k; HNG.cp+=(HNG.pit-HNG.cp)*k; HNG.cd+=(HNG.dist-HNG.cd)*k; HNG.cl.lerp(HNG.look,k);
  const s=Math.sin(HNG.cy)*Math.cos(HNG.cp)*HNG.cd, u=Math.sin(HNG.cp)*HNG.cd, c=-Math.cos(HNG.cy)*Math.cos(HNG.cp)*HNG.cd; let base,q,sc, deck=BASES[player.team].deckY;
  if(HNG.step===2){ const F=fighters[0]; base=F.pos; _hq1.setFromAxisAngle(AY,(HNG.fy===undefined?F.yaw:HNG.fy)+Math.PI); q=_hq1; sc=1; } else { const V=hgBody(); base=V.root.position; q=V.root.quaternion; sc=V.root.scale.x; }
  _hc1.copy(HNG.cl).multiplyScalar(sc).applyQuaternion(q).add(base); _hc2.set(s,u,c).multiplyScalar(sc).applyQuaternion(q).add(_hc1); if(_hc2.y<deck+.8) _hc2.y=deck+.8;
  if(!HNG.pos){ HNG.pos=_hc2.clone(); HNG.tgt=_hc1.clone(); } const kk=1-Math.exp(-7*dt); HNG.pos.lerp(_hc2,kk); HNG.tgt.lerp(_hc1,kk); if(HNG.pos.y<deck+.8) HNG.pos.y=deck+.8;
  camera.position.copy(HNG.pos); camera.lookAt(HNG.tgt); flash.position.copy(HNG.pos); flash.position.y+=3; flash.distance=60; flashT=.2; flash.intensity=HNG.step===2?.75:.5; const f=HNG.step===2?38:46; camera.fov+=(f-camera.fov)*Math.min(1,6*dt); setNear(.25); return base; }
