/* ================= MORADORES: gente de verdade correndo em pânico (estilo GTA) e falando com voz ================= */
const civs=[];
const CIV_SHIRTS=[0xd9d4c7,0x8a2b2b,0x2d4a6b,0xc9a227,0x3f6b3a,0x6b4a8a,0xe8e2d0,0x9a5a2a,0x2a2a2a,0xb85c7a,0x4f8fbf,0xd96f32];
const VOZ={
  panic:['Socorro! Tem uns malucos se matando no campinho!','Puta que pariu, cortaram o braço do cara!','Corre, Zé, corre!','Eu só vim comprar pão, caralho!','Alguém chama a polícia, porra!','Mãe! Tem sangue na minha havaiana!','Larga essa espada, seu desgraçado!','Ai meu Deus, ai meu Deus, ai meu Deus!','Minha pressão! Minha pressão!','Quem foi o animal que trouxe machado pra pelada?','Vai pra puta que pariu com essa faca!','Não olha, não olha! Ai, olhei!','Eu tenho três filhos e um cachorro!','Sai da frente, velho!','Aaaaaaaaah!','Isso não é jeito de resolver o placar, cacete!','Meu Deus do céu, a cabeça saiu rolando!'],
  fight:['Dá-lhe! Arranca a perna dele!','Ih, rapaz, esse aí não volta mais!','Eu aposto dez conto no vermelho!','Porra, que golpe!','Filma, filma, filma!','Ô juiz, cadê o cartão vermelho?','Caralho, esse sangue não sai da roupa nunca mais!','Isso aqui tá melhor que a novela!'],
  bomb:['Que avião é esse, caralho?!','Vai cair bomba! Vai cair bomba!','Esconde o gato!','Salva a televisão!','É o fim do mundo, porra!','Ô piloto filho da mãe!','Eu nem terminei de pagar o carnê!','Minha casa não, desgraçado!','Abaixa todo mundo!'],
  hurt:['Ai! Tá maluco?!','Porra, eu sou morador!','Eu nem tô no jogo, caralho!','Ai, meu braço!','Vou te processar, seu desgraçado!','Filho da mãe! Isso dói!','Olha onde passa essa espada, cacete!'],
  die:['Aaaargh!','Diz pra minha mãe que eu...','Morri e nem comi o churrasco.','Puta merda...','Isso que dá sair de casa.'],
  idle:['Bom dia, vizinho!','Esse calor tá de matar.','Alguém viu meu chinelo?','Vai ter churrasco hoje?','O meu time perdeu de novo, porra.','Essa cidade é muito tranquila.'],
  cry:['Pra cima deles!','Vem, seu covarde!','Hoje alguém perde a cabeça!','Por Deus e pelo time!','Aaaaaaah, vem!','Segura essa, desgraçado!'],
  kill:['Morre, desgraçado!','Próximo!','Volta pro banco, perna de pau!','Essa cabeça é minha!','Chora agora, porra!','Mais um pro cemitério!'],
  party:['Uhuu! É campeão!','Valeu, azul!','Churrasco hoje!','Chupa, vermelho!','A gente tá vivo, porra!']
};
let civVoices=[], talkT=0;
function loadVoices(){ try{ const all=window.speechSynthesis.getVoices(); civVoices=all.filter(v=>/^pt/i.test(v.lang)); if(!civVoices.length) civVoices=all.filter(v=>/pt|bra/i.test(v.lang+v.name)); }catch(e){} }
if(typeof window.speechSynthesis!=='undefined'){ loadVoices(); try{ window.speechSynthesis.onvoiceschanged=loadVoices; }catch(e){} }
function say(c,cat,force){
  return false; // vozes desligadas a pedido
  if(muted||typeof window.speechSynthesis==='undefined'||typeof window.SpeechSynthesisUtterance==='undefined') return false;
  const d=c.pos.distanceTo(camera.position); if(d>(force?320:240)) return false;
  try{
    if(!force&&(talkT>0||window.speechSynthesis.speaking)) return false;
    if(force&&window.speechSynthesis.speaking) window.speechSynthesis.cancel();
    const u=new window.SpeechSynthesisUtterance(pick(VOZ[cat])); u.lang='pt-BR'; if(civVoices.length) u.voice=civVoices[c.vIdx%civVoices.length];
    u.pitch=c.vPitch; u.rate=c.vRate*(cat==='panic'||cat==='bomb'||cat==='hurt'?1.2:1); u.volume=clamp(1.2-d/280,.15,1);
    window.speechSynthesis.speak(u); talkT=rand(.5,1.4); return true;
  }catch(e){ return false; }
}
function buildCivs(){
  if(civs.length) return;
  const r=mulberry(4242);
  for(let i=0;i<10;i++){
    const c=new Fighter('morador',false,'C'); c.civ=true; c.shirtCol=CIV_SHIRTS[i%CIV_SHIRTS.length]; c.longHair=r()<.4; c.kid=r()<.18; c.weapon='socos'; c.seed=i*31+5;
    c.vIdx=i; c.vPitch=c.kid?1.6+r()*.4:.6+r()*.9; c.vRate=1+r()*.35; c.sz=c.kid?.62:.92+r()*.13; civs.push(c);
  }
}
function civSpot(){ let hx,hz,ok=false; for(let n=0;n<40&&!ok;n++){ const a=Math.random()*6.283, d=45+Math.random()*190; hx=Math.cos(a)*d; hz=Math.sin(a)*d; ok=!city.houses.some(h=>Math.hypot(h.x-hx,h.z-hz)<11)&&Math.hypot(hx-PASTURE.x,hz-PASTURE.z)>PASTURE.r+5; } return [hx,hz]; }
function spawnCivs(){
  buildCivs();
  civs.forEach(c=>{ const s=civSpot(); c.spawn(CITY.x+s[0],CITY.z+s[1],rand(0,6.28)); c.g.scale.setScalar(FS*c.sz); c.fly=null; c.panic=false; c.wp=null; c.wT=0; c.scaredT=0; c.scaredFrom=new V3(); c.mood=null;
    const G=mgeo(), big=[G.chest,G.pelvis,G.thigh,G.abd,G.skull]; c.g.traverse(m=>{ if(m.isMesh) m.castShadow=big.indexOf(m.geometry)>=0; }); });
}
function civHurt(c,by){ c.scaredT=8; if(by) c.scaredFrom.copy(by.pos); say(c,'hurt',true); }
function civDied(c,by){
  say(c,'die',true);
  if(by&&by.isPlayer){ popup('MORADOR!',c.center(new V3())); feed('Você acertou um morador inocente','e'); }
  // quem está perto entra em pânico
  civs.forEach(o=>{ if(o!==c&&o.alive&&o.pos.distanceTo(c.pos)<90){ o.scaredT=10; o.scaredFrom.copy(c.pos); } });
}
function civFlyAll(blast){
  civs.forEach(c=>{ if(!c.alive) return; const dx=c.pos.x-blast.x, dz=c.pos.z-blast.z, d=Math.hypot(dx,dz)||1, k=clamp(1.3-d/320,.35,1.3);
    c.fly={vx:dx/d*rand(18,40)*k,vz:dz/d*rand(18,40)*k,vy:rand(26,55)*k,sx:rand(-9,9),sz:rand(-9,9)}; c.panic=true; });
}
function civUpdate(dt){
  if(talkT>0) talkT-=dt;
  if(!civs.length||!civs[0].j) return;
  if(R.stage==='melee'&&R.phase!=='menu'&&R.phase!=='over'){ civs.forEach(c=>{ c.g.visible=false; if(c.cshadow) c.cshadow.visible=false; }); return; } // moradores evacuados durante o tiroteio
  const camD=camera.position.distanceTo(CITY), near=camD<1300;
  const melee=R.stage==='melee'&&R.phase==='play', air=!melee&&cityDanger(), party=R.phase==='end'&&R.lastWin==='D'&&city.alive;
  let talkers=0;
  for(const c of civs){
    c.g.visible=near||!!c.fly;
    if(c.fly){ const F=c.fly; F.vy-=30*dt; c.pos.x+=F.vx*dt; c.pos.z+=F.vz*dt; c.pos.y+=F.vy*dt; c.g.rotation.x+=F.sx*dt; c.g.rotation.z+=F.sz*dt; c.panic=true; c.animate(dt,2);
      if(c.pos.y<=CITY.y+GROUND_OFF&&F.vy<0){ c.pos.y=CITY.y+GROUND_OFF; c.fly=null; c.hitDirV.set(F.vx,0,F.vz).normalize(); c.vel.set(F.vx*.3,0,F.vz*.3); blood(c.center(_cc),30,10); pool(c.pos,2); c.die(null,'bomba'); } continue; }
    if(!near) continue;
    if(!c.alive){ c.update(dt); continue; }
    // de onde vem o perigo
    let src=null, dd=1e9;
    if(c.scaredT>0){ c.scaredT-=dt; src=c.scaredFrom; dd=Math.hypot(src.x-c.pos.x,src.z-c.pos.z); }
    if(melee){ for(const f of fighters){ if(!f.alive) continue; const d=Math.hypot(f.pos.x-c.pos.x,f.pos.z-c.pos.z); if(d<dd){ dd=d; src=f.pos; } } }
    const mood=air?'bomb':src&&dd<110?'panic':src&&dd<170?'fight':party?'party':'calm';
    c.mood=mood; c.panic=mood==='panic'||mood==='bomb';
    c.wT-=dt;
    let wantYaw=c.yaw, go=0, run=false;
    if(mood==='panic'||mood==='bomb'){
      if(c.wT<=0){ c.wT=rand(.5,1.4); c.jit=rand(-.9,.9); }
      const ang=mood==='panic'&&src?Math.atan2(c.pos.x-src.x,c.pos.z-src.z):c.yaw+(c.jit||0)*.5;
      wantYaw=ang+(c.jit||0); go=1; run=true;
    } else if(mood==='fight'){ // fica olhando a briga de longe, xingando
      wantYaw=Math.atan2(src.x-c.pos.x,src.z-c.pos.z); go=0; c.panic=Math.sin(time*2+c.seed)>.6;
    } else {
      if(!c.wp||c.wT<=0||Math.hypot(c.wp[0]-(c.pos.x-CITY.x),c.wp[1]-(c.pos.z-CITY.z))<4){ c.wp=civSpot(); c.wT=rand(6,14); c.pause=Math.random()<.35?rand(1,4):0; }
      if(c.pause>0){ c.pause-=dt; go=0; } else { wantYaw=Math.atan2(c.wp[0]-(c.pos.x-CITY.x),c.wp[1]-(c.pos.z-CITY.z)); go=party?.0:.3; }
      if(party){ c.panic=true; if(c.grounded()&&Math.random()<dt*1.5) c.vy=10; }
    }
    let dy=wantYaw-c.yaw; while(dy>Math.PI) dy-=Math.PI*2; while(dy<-Math.PI) dy+=Math.PI*2; c.yaw+=clamp(dy,-5*dt,5*dt);
    c.in.x=0; c.in.z=go*(Math.abs(dy)>1.6?.4:1); c.in.sprint=run;
    c.update(dt);
    // limites da cidade e casas
    const lx=c.pos.x-CITY.x, lz=c.pos.z-CITY.z, d=Math.hypot(lx,lz);
    if(d>250){ c.pos.x=CITY.x+lx*250/d; c.pos.z=CITY.z+lz*250/d; c.jit=(c.jit||0)+Math.PI*.6; }
    for(const h of city.houses){ if(!h.alive) continue; const hx=lx-h.x, hz=lz-h.z, hd=Math.hypot(hx,hz); if(hd<8&&hd>.01){ c.pos.x+=hx/hd*(8-hd); c.pos.z+=hz/hd*(8-hd); } }
    // fala (com voz) e grito
    if(mood!=='calm'&&Math.random()<dt*(mood==='party'?.25:.35)&&talkers<1){ if(say(c,mood)) talkers++;  }
    else if(mood==='calm'&&camera.position.distanceTo(c.pos)<70&&Math.random()<dt*.04) say(c,'idle');
  }
}
