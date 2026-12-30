/* ================= ENTRADA: escolher como começar, com entrada rápida como padrão =================
   Parte 3 do plano: a pessoa tem que estar atirando em menos de 45 s. O caminho completo
   (porta-aviões, preparação, taxi, decolagem) vira opção, não obrigação. */
const ENT={on:'ar',kit:'assalto',el:null,B:null,KB:null};
/* três kits prontos: ninguém precisa passar pela loja para entrar na briga */
const ENT_KIT=[['assalto','Assalto','Fuzil, colete e granada'],
               ['choque','Choque','Submetralhadora, colete e capacete'],
               ['atirador','Atirador','Rifle de mira e pistola']];
function entAplicaKit(){ const F=fighters[0], P=planes[0]; if(!F||!P) return;
  F.items=F.items||{};
  /* o kit é o padrão de graça, não um carimbo: quem comprou na loja fica com o que comprou */
  if(F.buyW&&F.buyW!=='pistola') return;
  if(F.weapon&&F.weapon!=='pistola'&&F.weapon!=='socos') return;
  if(ENT.kit==='assalto'){ F.weapon='fuzil'; F.buyW='fuzil'; F.items.armor=true; F.nades=Math.max(F.nades||0,1); }
  else if(ENT.kit==='choque'){ F.weapon='smg'; F.buyW='smg'; F.items.armor=true; F.items.helmet=true; }
  else { F.weapon='sniper'; F.buyW='sniper'; F.items.armor=true; }
  if(F.setWeapon) try{ F.setWeapon(F.weapon); }catch(e){} }
const ENT_OPT=[['ar','Rápida','Já voando perto da cidade'],
               ['chao','A pé','No chão, na beirada da cidade'],
               ['navio','Completa','Porta-aviões, preparação e decolagem']];
{ const st=document.createElement('style');
  st.textContent='#ent{display:flex;gap:9px;justify-content:center;margin:0 0 12px;max-width:396px}'
   +'#ent button{flex:1;text-align:left!important;padding:9px 12px!important;border-radius:4px;border:1px solid rgba(255,255,255,.24)!important;background:rgba(8,18,34,.55)!important;color:#c9d4e2!important;cursor:pointer;font:500 11.5px/1.35 Inter,system-ui,sans-serif!important;letter-spacing:0!important;text-transform:none!important}'
   +'#ent button b{display:block;font-size:14px;font-weight:800;margin-bottom:2px;color:#eaf1f8}'
   +'#ent button.on{border-color:#ffc94a!important;background:rgba(58,44,8,.6)!important}'
   +'#ent .lab{align-self:center;font-size:10px;letter-spacing:.14em;color:#8ea0b4;margin-right:2px}';
  document.head&&document.head.appendChild(st); }
function entBuild(){
  if(ENT.el||typeof $!=='function') return;
  const go=$('goA'), box=go&&go.parentNode; if(!box||!box.parentNode||!box.parentNode.insertBefore) return;
  const d=document.createElement('div'); d.id='ent';
  ENT.B=ENT_OPT.map(q=>{ const b=document.createElement('button'); b.innerHTML='<b>'+q[1]+'</b>'+q[2];
    b.className=ENT.on===q[0]?'on':'';
    b.addEventListener&&b.addEventListener('click',()=>{ ENT.on=q[0]; ENT.B.forEach((e,i)=>e.className=ENT_OPT[i][0]===q[0]?'on':''); if(sfx.ui) sfx.ui('sel'); entTexto(); });
    d.appendChild(b); return b; });
  box.parentNode.insertBefore(d,box); ENT.el=d;
  const k=document.createElement('div'); k.id='ent'; k.style.marginBottom='13px';
  ENT.KB=ENT_KIT.map(q=>{ const b=document.createElement('button'); b.innerHTML='<b>'+q[1]+'</b>'+q[2];
    b.className=ENT.kit===q[0]?'on':'';
    b.addEventListener&&b.addEventListener('click',()=>{ ENT.kit=q[0]; ENT.KB.forEach((e,i)=>e.className=ENT_KIT[i][0]===q[0]?'on':''); if(sfx.ui) sfx.ui('sel'); });
    k.appendChild(b); return b; });
  box.parentNode.insertBefore(k,box); entTexto();
  /* marca que a partida veio do menu (captura: roda antes do clique que chama newMatch) */
  ['goA','goD'].forEach(id=>{ const b=$(id); if(b&&b.addEventListener) b.addEventListener('click',()=>{ ENT.click=1; },true); });
}
function entTexto(){ const t=$('ovText'); if(!t) return;
  t.textContent=ENT.on==='ar'?'Você entra já no ar, perto da cidade: escolha o lado e vá direto para a briga.'
    :ENT.on==='chao'?'Você entra a pé na beirada da cidade, com a arma na mão.'
    :'Caminho completo: porta-aviões, preparação do avião, decolagem e só depois o combate.'; }
{ /* o menu monta tarde (depende do apg); tenta até existir */
  let n=0; const tentar=()=>{ try{ entBuild(); }catch(e){} if(!ENT.el&&n++<60) setTimeout(tentar,250); };
  if(typeof setTimeout==='function') setTimeout(tentar,120);
  /* o modo de entrada só vale quando a partida começa pelo menu: chamada direta de newMatch segue o padrão de sempre */
  const n0=newMatch; newMatch=function(side,si){ let st=si;
    if(typeof st!=='string'&&ENT.click){ st=ENT.on; } ENT.click=0;
    const r=typeof st==='string'?n0.call(this,side,st):n0.call(this,side); try{ if(!LIVE.auto) entAplicaKit(); }catch(e){} return r; };
  /* o kit volta a cada round: a pessoa não precisa comprar para jogar */
  /* o kit entra quando a rodada começa de verdade: quem passou pela loja já escolheu, quem não passou não fica de pistola */
  const sp0=setPhase; setPhase=function(f){ const r=sp0.apply(this,arguments); try{ if(f==='play'&&R.stage==='live'&&!LIVE.auto) entAplicaKit(); }catch(e){} return r; };
}

/* ---------- fim de jogo: placar curto e DE NOVO sem passar pelo menu ---------- */
{ const g0=gameOver; gameOver=function(){ const lado=R.side; const r=g0.apply(this,arguments);
  try{
    const card=$('card')||($('ov')&&$('ov').querySelector('#card')); if(!card) return r;
    let box=$('denovo');
    if(!box){ box=document.createElement('div'); box.id='denovo'; box.style.cssText='display:flex;gap:10px;align-items:center;margin:2px 0 14px';
      const b=document.createElement('button'); b.id='bDeNovo'; b.textContent='DE NOVO';
      b.style.cssText='flex:0 0 auto;padding:13px 26px;border-radius:5px;border:1px solid #ffc94a;background:#ffc94a;color:#201a06;font:800 16px Inter,system-ui,sans-serif;letter-spacing:.06em;cursor:pointer';
      const s=document.createElement('span'); s.id='sDeNovo'; s.style.cssText='font:500 12px/1.4 Inter,system-ui,sans-serif;color:#b9c6d6';
      box.appendChild(b); box.appendChild(s);
      const h=$('ovTitle'); if(h&&h.parentNode===card&&h.nextSibling) card.insertBefore(box,h.nextSibling); else card.insertBefore(box,card.firstChild);
      b.addEventListener&&b.addEventListener('click',()=>{ box.style.display='none'; newMatch(ENT.lado||lado); }); }
    ENT.lado=lado; box.style.display='flex';
    /* placar curto: quem mais fez e o momento que virou */
    const L=planes.map((p,i)=>({n:p.name,t:p.team,k:(p.kills||0)+(fighters[i].kills||0)+((helis[i]&&helis[i].kills)||0),me:i===0&&!LIVE.auto})).sort((a,b)=>b.k-a.k);
    const top=L[0], meu=L.find(q=>q.me);
    const S=$('sDeNovo'); if(S) S.innerHTML='<b>'+R.mA+' × '+R.mE+'</b> em partidas'+(top&&top.k?' · melhor da mesa: <b>'+top.n+'</b> com '+top.k+' abate'+(top.k>1?'s':''):'')+(meu?' · você: '+meu.k:'');
  }catch(e){ if(!ENT.err){ ENT.err=1; console.error('fim de jogo',e); } }
  return r; }; }
