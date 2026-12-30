// FÍSICA SEM TELETRANSPORTE: ninguém é puxado, nem no chão, nem pousando de paraquedas, nem longe da cidade
const {T,step,key}=require('./run_real.js'); const errs=[]; console.error=(...a)=>errs.push(String(a[0])+' '+String(a[1]&&a[1].stack||a[1]||'').slice(0,400));
let ok=0,bad=0; const chk=(n,c,e)=>{ console.log((c?'  ✓ ':'  ✗ ')+n+(e!==undefined?' — '+e:'')); c?ok++:bad++; };
const V=T.THREE.Vector3, C=T.CITY, B=T.BASEA;
T.LIVE.start='solo'; T.newMatch('A','chao'); step(20); T.startRound(); step(20);
const F=T.fighters[0]; T.BOMB.state='none'; T.BOMB.holder=-1;
const solo=()=>{ T.fighters.forEach((f,i)=>{ if(i){ f.alive=false; f.spawned=false; f.g.visible=false; } }); if(T.GUARDS) T.GUARDS.forEach(g=>{ g.alive=false; g.spawned=false; }); };
const cd=p=>Math.hypot(p.x-C.x,p.z-C.z);
const put=(x,z)=>{ F.dn=F.gu=F.dv=F.sl=F.rl=F.vt=F.rag=F.ld=F.zp=F.car=F.bur=null; F.alive=true; F.hp=100; F.jumping=null; F.deck=null; F.sea=0; F.seaT=0;
  F.pos.set(x,T.mGroundY(x,z,T.terrainH(x,z)+40)+.4,z); F.vel.set(0,0,0); F.vy=0; T.LIVE.mode[0]='chao'; };

// um quadro é teletransporte quando o corpo anda muito mais do que a própria velocidade levaria
function anda(seg,yaw){ let pior=0, onde=null, p0=F.pos.clone();
  T.TPC.yaw=yaw; F.yaw=yaw; key('KeyW');
  for(let i=0;i<seg*60;i++){ const a=F.pos.clone(), v=F.vel.length()+Math.abs(F.vy); solo(); step(1);
    const d=F.pos.distanceTo(a), lim=v/60+1.0; if(d-lim>pior){ pior=d-lim; onde=a.clone(); } }
  key('KeyW',false); return {pior,onde,p0,andou:Math.hypot(F.pos.x-p0.x,F.pos.z-p0.z)}; }

console.log('--- a pé pela ilha, 8 s em cada ponto');
{ // entre a base aérea e a cidade baixa: foi aqui que o jogador foi teletransportado
  const pts=[['entre a base e a cidade',(B.x+C.x)/2,(B.z+C.z)/2],['borda leste da cidade',C.x+300,C.z],['fora do antigo muro (400 m)',C.x+400,C.z+120],
             ['pátio da base aérea',B.x,B.z],['campo a oeste',C.x-500,C.z+300],['beira do lago',-230,900]];
  let piorG=0, ruim=0;
  for(const [nome,x,z] of pts){ let pior=0;
    for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){ put(x,z); const r=anda(2,yaw); pior=Math.max(pior,r.pior); }
    if(pior>1.5){ ruim++; console.log('      ! '+nome+' pulo de '+pior.toFixed(1)+' m'); }
    piorG=Math.max(piorG,pior); }
  chk('andar pela ilha não dá pulo de posição',ruim===0,'pior salto '+piorG.toFixed(2)+' m além da velocidade');
}

console.log('--- parede invisível');
{ put(C.x+240,C.z); const r=anda(14,Math.PI/2); // andando para leste, saindo da cidade
  chk('não existe muro em 326 m',cd(F.pos)>380,'parou a '+Math.round(cd(F.pos))+' m do centro (andou '+Math.round(r.andou)+' m)');
  chk('a saída foi contínua',r.pior<1.5,'pior salto '+r.pior.toFixed(2)+' m'); }

console.log('--- paraquedas longe da cidade');
{ solo(); const x=(B.x+C.x)/2, z=B.z-60; F.deck=null; F.alive=true; F.hp=100; T.LIVE.mode[0]='saltando';
  T.startJump(0,new V(x,430,z),new V(0,0,0),0,{kind:'chute'}); T.openChute(F); F.hp=100;
  key('KeyW'); // mão no comando: a ajuda de aproximação some e vale a física pura
  let ar=null, pior=0;
  for(let i=0;i<60*60&&T.LIVE.mode[0]==='saltando';i++){ const a=F.pos.clone(), v=F.vel.length(); solo(); step(1);
    const d=F.pos.distanceTo(a); if(d-(v/60+1.2)>pior) pior=d-(v/60+1.2); if(T.LIVE.mode[0]==='saltando') ar=a.clone(); }
  key('KeyW',false);
  const tocou=F.pos.clone(), desvio=ar?Math.hypot(tocou.x-ar.x,tocou.z-ar.z):999;
  chk('pousa onde caiu, sem puxão para a cidade',desvio<4,'desviou '+desvio.toFixed(1)+' m no toque');
  chk('pilotando, ele pousa fora do raio antigo da cidade',cd(tocou)>238,'a '+Math.round(cd(tocou))+' m do centro');
  chk('a descida inteira foi contínua',pior<2,'pior salto '+pior.toFixed(2)+' m');
  chk('os pés ficaram no chão de verdade',Math.abs(tocou.y-T.mGroundY(tocou.x,tocou.z,tocou.y+3))<1.2,'pé em '+tocou.y.toFixed(1)+' · chão '+T.mGroundY(tocou.x,tocou.z,tocou.y+3).toFixed(1));
}

console.log('--- o chão fora da cidade é o terreno');
{ let ruim=0, pior=0, n=0;
  for(let x=-1200;x<=1800;x+=300) for(let z=-600;z<=1400;z+=400){ const t=T.terrainH(x,z); if(t<2) continue; n++;
    const g=T.mGroundY(x,z,t+40), d=Math.abs(g-t); if(d>2.5&&!(x>798&&Math.hypot(x-C.x,z-C.z)<352)){ ruim++; pior=Math.max(pior,d); } }
  chk('piso bate com o relevo em toda a ilha',ruim===0,ruim+'/'+n+' pontos fora, pior '+pior.toFixed(1)+' m'); }

console.log('--- o mar');
{ // procura uma praia: ponto com terra de um lado e água fundo do outro
  let praia=null;
  for(let a=0;a<6.28&&!praia;a+=.22){ const dx=Math.cos(a), dz=Math.sin(a);
    for(let r=600;r<2600;r+=40){ const x=C.x+dx*r, z=C.z+dz*r;
      if(T.terrainH(x,z)>1.5&&T.terrainH(x+dx*90,z+dz*90)<-6){ praia=[x,z,dx,dz]; break; } } }
  if(!praia) chk('achou uma praia para testar',false);
  else { const [x,z,dx,dz]=praia; put(x,z); const y0=F.pos.y;
    const r=anda(9,Math.atan2(dx,dz)); const fundo=T.terrainH(F.pos.x,F.pos.z);
    chk('entrou no mar sem pulo',r.pior<1.5,'pior salto '+r.pior.toFixed(2)+' m · andou '+Math.round(r.andou)+' m');
    chk('boia na linha d\'água em vez de andar por cima',!(fundo<-2)||(F.pos.y<-.8&&F.pos.y>-2.2),'fundo '+fundo.toFixed(0)+' m · corpo em '+F.pos.y.toFixed(2));
    chk('o jogo marca que está nadando',!(fundo<-2)||!!F.nado,'nado='+(F.nado||0));
    const r2=anda(14,Math.atan2(-dx,-dz)); // volta para a praia
    chk('sai do mar andando, sem resgate mágico',T.terrainH(F.pos.x,F.pos.z)>-.5&&r2.pior<1.5,'fundo '+T.terrainH(F.pos.x,F.pos.z).toFixed(1)+' · pior salto '+r2.pior.toFixed(2)); } }

console.log('--- carro longe da cidade');
{ // o carro era puxado de volta ao passar de 248 m do centro; agora a ilha inteira é dirigível
  const t=(T.TRF&&T.TRF.L||[]).find(q=>q.b&&!q.b.gone&&Math.hypot(q.b.p.x-C.x,q.b.p.z-C.z)>320);
  if(!t) chk('achou carro de trânsito longe da cidade',false);
  else { const b=t.b; let pior=0, longe=0;
    for(let i=0;i<60*12;i++){ const a=b.p.clone(), v=b.v.length(); solo(); step(1);
      const d=b.p.distanceTo(a), lim=v/60+.8; if(d-lim>pior) pior=d-lim;
      longe=Math.max(longe,Math.hypot(b.p.x-C.x,b.p.z-C.z)); }
    chk('o carro roda longe da cidade sem ser puxado',pior<1.5,'pior salto '+pior.toFixed(2)+' m');
    chk('e continua lá fora',Math.hypot(b.p.x-C.x,b.p.z-C.z)>300,'a '+Math.round(Math.hypot(b.p.x-C.x,b.p.z-C.z))+' m (máx '+Math.round(longe)+')'); } }

console.log('OK',ok,'· falhas',bad,'· erros',errs.length,errs.slice(0,2)); process.exit(bad||errs.length?1:0);
