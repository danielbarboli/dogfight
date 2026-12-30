// TRÂNSITO: carro de morador rodando na estrada, com faixa, distância, susto e abandono
const {T,step}=require('./run_real.js'); const er=[]; console.error=(...a)=>er.push(String(a[0])+' '+String(a[1]&&a[1].stack||a[1]||'').slice(0,400));
let ok=0,bad=0; const chk=(n,c,x)=>{ console.log((c?'  ✓ ':'  ✗ ')+n+(x!==undefined?' — '+x:'')); c?ok++:bad++; };
const V=T.THREE.Vector3;
T.LIVE.start='solo'; T.newMatch('A','chao'); step(20); T.startRound(); step(60);
const TRF=T.TRF;
chk('os carros do trânsito nasceram',TRF&&TRF.L.length>=5,(TRF?TRF.L.length:0)+' carros');
if(!TRF||!TRF.L.length){ console.log('OK',ok,'· falhas',bad+1); process.exit(1); }
chk('cada um tem carro de verdade no mundo',TRF.L.every(t=>!!t.b&&t.b.car),TRF.L.filter(t=>t.b).length+'/'+TRF.L.length);
step(120);
chk('tem morador no volante',TRF.L.filter(t=>t.civ&&t.civ.car===t.b).length>=4,TRF.L.filter(t=>t.civ).length+' motoristas');

console.log('--- 20 s rodando');
const p0=TRF.L.map(t=>t.b.p.clone());
let foraMax=0, maxV=0, bateu=0;
for(let i=0;i<60*20;i++){ step(1);
  if(i%10===0) for(const t of TRF.L){ if(!t.b||t.b.gone||!t.civ) continue;
    const r=T.roadNear(t.b.p.x,t.b.p.z); if(r.d>foraMax) foraMax=r.d;
    const v=Math.hypot(t.b.v.x,t.b.v.z); if(v>maxV) maxV=v;
    if(t.b.chp<100) bateu++; } }
const andou=TRF.L.map((t,i)=>t.b?t.b.p.distanceTo(p0[i]):0);
chk('os carros andaram mesmo',andou.filter(d=>d>60).length>=4,andou.map(d=>Math.round(d)).join('/')+' m');
chk('ficaram na estrada (manobra de retorno inclusa)',foraMax<16,'pior saída do eixo: '+foraMax.toFixed(1)+' m');
chk('em velocidade de estrada',maxV>9&&maxV<34,'máxima '+maxV.toFixed(1)+' m/s');
chk('não ficaram se batendo',TRF.L.every(t=>!t.b||t.b.gone||t.b.chp>75),'vidas '+TRF.L.map(t=>t.b?Math.round(t.b.chp||0):'-').join('/'));
{ let perto=0; for(let a=0;a<TRF.L.length;a++) for(let b=a+1;b<TRF.L.length;b++){ const A=TRF.L[a].b, B=TRF.L[b].b; if(A&&B&&!A.gone&&!B.gone&&A.p.distanceTo(B.p)<5.5) perto++; }
  chk('mantêm distância entre si',perto===0,perto+' pares colados'); }

console.log('--- susto');
{ const t=TRF.L.find(q=>q.civ&&q.b)||TRF.L[0];
  const antes=t.pan;
  for(let k=0;k<8&&!t.quer;k++) T.trfAlarm(new V(t.b.p.x+8,t.b.p.y,t.b.p.z+8),1.4);
  chk('tiro perto assusta o motorista',t.pan>antes,'pânico '+t.pan.toFixed(1)+' s');
  let n=0; while(t.civ&&n<60*25){ step(1); n++; }
  chk('no susto ele encosta e sai correndo',!t.civ,'abandonou em '+(n/60).toFixed(1)+' s');
  const c=T.civs.find(q=>q.panic&&!q.car);
  chk('o morador que saiu está em pânico, a pé',!!c); }

console.log('--- atropelamento');
{ /* carro sem motorista: aqui é a física do atropelamento, não a decisão do motorista (que freia) */
  const b=T.DYN.find(q=>q.car&&!q.gone&&q.trf===undefined)||TRF.L[0].b;
  const F=T.fighters[0]; F.alive=true; F.hp=100; F.dn=F.gu=F.car=null; T.LIVE.mode[0]='chao';
  const fw=new V(0,0,-1).applyQuaternion(b.q); b.sleep=false; b.moved=true;
  F.pos.set(b.p.x+fw.x*7,b.p.y-.8,b.p.z+fw.z*7); F.vel.set(0,0,0); F.vy=0; F.atrT=0;
  const hp0=F.hp; let n=0; while(F.hp===hp0&&n<60*3){ b.v.set(fw.x*16,0,fw.z*16); b.sleep=false; b.moved=true; step(1); n++; }
  chk('carro em cima do jogador atropela',F.hp<hp0||!F.alive,'vida '+Math.round(F.hp)+' em '+(n/60).toFixed(1)+' s');
  chk('e joga o corpo (não atravessa)',!!F.dn||!F.alive||Math.hypot(F.vel.x,F.vel.z)>3||F.vy>1,'dn='+!!F.dn); }

console.log('--- explosão e round novo');
{ const t=TRF.L.find(q=>q.b&&!q.b.gone);
  T.physBlast(new V(t.b.p.x,t.b.p.y+.5,t.b.p.z),1.4); step(60);
  chk('explosão em cima amassa ou destrói o carro',t.b.gone||t.b.chp<100||t.b.burnT>0,'vida '+Math.round(t.b.chp||0));
  T.newMatch('A','chao'); step(20); T.startRound(); step(90);
  const vivos=TRF.L.filter(q=>q.b&&!q.b.gone&&q.civ).length;
  chk('round novo devolve o trânsito',vivos>=4,vivos+' carros com motorista');
  const fora=TRF.L.filter(q=>q.b&&!q.b.gone&&T.roadNear(q.b.p.x,q.b.p.z).d>12).length;
  chk('e todos voltam para a estrada',fora===0,fora+' fora do eixo'); }
console.log('OK',ok,'· falhas',bad,'· erros',er.length,er.slice(0,2)); process.exit(bad||er.length?1:0);
