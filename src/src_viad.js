/* ================= VIADUTO DESTRUTÍVEL: o vão cai, o trilho fica cortado e o trem despenca =================
   Cada vão do viaduto alto tem malha, pilar e caixa próprios. Explosão forte derruba o vão:
   a estrutura cai de verdade até o chão, o buraco fica até o fim do round e quem chegar nele vai junto. */
const VD={spans:[],HP:100,V:Array.from({length:4},()=>new V3()),avisou:0};
VD.at=s=>{ if(!VD.spans.length) return null; const L=TRN.len||1, q=((s%L)+L)%L;
  for(let i=0;i<VD.spans.length;i++){ const V=VD.spans[i]; if(q>=V.s0&&q<V.s1) return V; } return null; };
VD.corte=s=>{ const V=VD.at(s); return !!(V&&V.dead); };
/* ---------- dano ---------- */
function vdHurt(V,dmg,at,by){
  if(!V||V.dead) return; V.hp-=dmg;
  if(at){ for(let k=0;k<7;k++) pSpark(at.x+rand(-3,3),at.y+rand(-2,2),at.z+rand(-3,3),18);
    for(let k=0;k<4;k++) smokeS.add(at.x+rand(-4,4),at.y+rand(-3,1),at.z+rand(-4,4),rand(-3,3),rand(1,5),rand(-3,3),rand(1.4,2.6),2.2,7,DUST0,DUST1,.6,-1,1.4);
    for(let k=0;k<5;k++) flake(at.x+rand(-3,3),at.y,at.z+rand(-3,3),rand(-9,9),rand(3,11),rand(-9,9),rand(.4,.9),rand(.3,.6),rand(.4,.9),0xc4b89e,rand(4,8),0,false,.3); }
  if(V.hp<=0) vdDrop(V,by);
  else if(V.hp<VD.HP*.5&&!V.rach){ V.rach=1; if(camera.position.distanceTo(V.mid)<700) alertMsg('O VIADUTO ESTÁ RACHANDO'); } }
function vdDrop(V,by){
  if(V.dead) return; V.dead=true; V.t=0; V.by=by||null;
  V.cols.forEach(o=>{ o.y0=-1e9; o.y1=-1e9; });
  V.vy=0; V.vr=rand(-.35,.35); V.vp=rand(.12,.4)*(Math.random()<.5?-1:1);
  const p=V.mid;
  trnBoom?trnBoom(p.clone(),1.5):explode(p.clone(),1.5);
  for(let k=0;k<34;k++) smokeS.add(p.x+rand(-10,10),p.y+rand(-6,4),p.z+rand(-10,10),rand(-6,6),rand(2,9),rand(-6,6),rand(2.6,4.6),3,13,DUST0,DUST1,.75,-1,2);
  for(let k=0;k<22;k++) flake(p.x+rand(-8,8),p.y+rand(-3,2),p.z+rand(-8,8),rand(-16,16),rand(2,15),rand(-16,16),rand(.6,1.5),rand(.4,1),rand(.6,1.5),0xc4b89e,rand(5,10),0,false,.4);
  if(sfx.crunch) sfx.crunch(p); shake+=Math.max(.3,1.4-camera.position.distanceTo(p)/900);
  alertMsg('<span class="bigcall">O VIADUTO CAIU</span><br>a linha do trem está cortada');
  /* quem estava em cima do vão vai junto */
  for(const L of [fighters,GUARDS,civs]) if(L) for(const f of L){ if(!f||!f.alive||f.deck) continue;
    if(Math.abs(f.pos.x-p.x)>22||Math.abs(f.pos.z-p.z)>22||Math.abs(f.pos.y-p.y)>7) continue;
    if(typeof knock==='function') knock(f,rand(-7,7),rand(2,6),rand(-7,7),null,1.6,16); } }
/* ---------- queda ---------- */
function vdTick(dt){
  for(const V of VD.spans){ if(!V.dead||V.pousou||!V.grp) continue;
    V.t+=dt; V.vy-=26*dt; V.grp.position.y+=V.vy*dt;
    V.grp.rotation.z+=V.vr*dt; V.grp.rotation.x+=V.vp*dt;
    const p=V.grp.position, chao=Math.max(0,terrainH(p.x,p.z));
    if(Math.random()<dt*26) smokeS.add(p.x+rand(-9,9),p.y+rand(-4,4),p.z+rand(-9,9),rand(-3,3),rand(0,3),rand(-3,3),rand(2,3.4),2.6,9,DUST0,DUST1,.6,-1,1.6);
    if(p.y<=chao+1.6){ p.y=chao+1.6; V.pousou=1;
      V.grp.rotation.z=clamp(V.grp.rotation.z,-.5,.5); V.grp.rotation.x=clamp(V.grp.rotation.x,-.4,.4);
      for(let k=0;k<40;k++) smokeS.add(p.x+rand(-16,16),chao+rand(0,4),p.z+rand(-16,16),rand(-9,9),rand(1,6),rand(-9,9),rand(3,5),3.2,14,DUST0,DUST1,.8,-.6,2.2);
      if(sfx.crunch) sfx.crunch(p); shake+=Math.max(.15,.9-camera.position.distanceTo(p)/900);
      /* o entulho é sólido: dá para subir nele e se esconder atrás */
      /* entra no mundo agora: o buildCol já passou, então vai direto para a lista e para a grade */
      V.ent={x:p.x,z:p.z,hx:9,hz:13,y0:chao-1,y1:chao+3.4,rail:1,plat:true};
      COL.push(V.ent); PLAT.push({x:p.x,z:p.z,hx:9,hz:13,y1:chao+3.4}); if(typeof cgrPut==='function') cgrPut(V.ent);
      if(typeof fireAdd==='function'&&Math.random()<.5) fireAdd(p.x,p.z,2.6); } } }
/* ---------- ligações ---------- */
{ /* explosão derruba: foguete tira metade, bomba e C4 levam o vão inteiro */
  const pb0=physBlast; physBlast=function(p,sc,by){ const r=pb0.apply(this,arguments);
    if(VD.spans.length&&sc>=.25&&R.stage==='live') for(const V of VD.spans){ if(V.dead) continue;
      const d=V.mid.distanceTo(p); if(d>18+26*sc) continue;
      vdHurt(V,(150*sc)*Math.max(.25,1-d/(18+26*sc)),p,by||null); }
    return r; };
  /* trem chegando no buraco cai junto */
  const t0=trnTick; trnTick=function(dt){ t0(dt);
    if(!TRN.built||!VD.spans.length) return;
    try{ vdTick(Math.min(dt,.05));
      for(const T of TRN.L){ if(T.der) continue; const V=VD.at(T.s+7)||VD.at(T.s); if(V&&V.dead){ const p=T.C[0].p.clone(); trnDerail(T,0,p); trnSay&&trnSay('A PONTE SUMIU!'); } }
    }catch(e){ if(!VD.err){ VD.err=1; console.error('viaduto',e); } } };
  /* round novo: viaduto de pé outra vez */
  const r0=physReset; physReset=function(){ r0();
    for(const V of VD.spans){ if(!V.dead) continue; V.dead=false; V.pousou=0; V.hp=VD.HP; V.rach=0; V.t=0;
      if(V.grp){ V.grp.position.copy(V.mid); V.grp.rotation.set(0,0,0); }
      V.cols.forEach(o=>{ o.y0=o._y0; o.y1=o._y1; });
      if(V.ent){ V.ent.y1=-1e9; V.ent=null; } } };
}
