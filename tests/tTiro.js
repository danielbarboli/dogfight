// TIRO DE SOLDADO: a bala tem que acertar trem, bomba de posto e viaduto — do jeito que o jogador atira
const {T,step,key}=require('./run_real.js'); const er=[]; console.error=(...a)=>er.push(String(a[0])+' '+String(a[1]&&a[1].stack||a[1]||'').slice(0,400));
let ok=0,bad=0; const chk=(n,c,x)=>{ console.log((c?'  ✓ ':'  ✗ ')+n+(x!==undefined?' — '+x:'')); c?ok++:bad++; };
const V=T.THREE.Vector3;
T.LIVE.start='solo'; T.newMatch('A','chao'); step(20); T.startRound(); step(20);
const F=T.fighters[0]; T.BOMB.state='none'; T.BOMB.holder=-1;
T.fighters.forEach((f,i)=>{ if(i){ f.alive=false; f.spawned=false; } });
const W=T.MWEAP.rifle||T.MWEAP.smg;
console.log('   arma de teste: dano',W.dmg,'· alcance',W.range);
/* atira igual ao jogo: raio do cano até o alvo */
function atira(de,para,n,arma){ const d=new V().subVectors(para,de).normalize(); let c=0;
  for(let i=0;i<n;i++){ T.fireRay(F,de.clone(),d.clone(),arma||W); c++; } return c; }

console.log('--- trem');
{ const Tr=T.TRN.L[0]; Tr.wait=999; Tr.v=0; T.trnPose(Tr); step(2);
  const alvoC=Tr.C[2], alvo=new V(alvoC.p.x,alvoC.p.y+2,alvoC.p.z), de=new V(alvoC.p.x+34,alvoC.p.y+2.4,alvoC.p.z+6);
  const r=T.rayWorld(de,new V().subVectors(alvo,de).normalize(),120);
  chk('o raio do mundo enxerga o vagão',!!r.hit&&r.hit.trn===1,'bateu em '+(r.hit==='ground'?'chão':r.hit?(r.hit.trn?'vagão':'outra caixa'):'nada'));
  const C=r.hit&&r.hit.C||alvoC;
  atira(de,alvo,12);
  chk('tiro de fuzil tira vida do vagão',C.hp!==undefined&&C.hp<190,'vida do vagão '+C.i+': '+(C.hp===undefined?'intacta':Math.round(C.hp)));
  let n=12; while(!C.dead&&n<120){ atira(de,alvo,4); step(1); n+=4; }
  chk('insistindo, o vagão explode',!!C.dead,n+' tiros');
  step(30); chk('o estrago aparece (fogo, fumaça ou descarrilamento)',!!C.dead||!!Tr.der); }

console.log('--- posto');
{ T.newMatch('A','chao'); step(20); T.startRound(); step(20); T.fighters.forEach((f,i)=>{ if(i){ f.alive=false; f.spawned=false; } });
  const S=T.PST.L[0], c=Math.cos(S.ang), s=Math.sin(S.ang), q=S.pumps[1];
  const alvo=new V(S.x+c*q.lx-s*q.lz,S.gy+1.9,S.z+s*q.lx+c*q.lz), de=new V(alvo.x-s*9,S.gy+2.3,alvo.z+9*c);
  for(const t of (T.TRF&&T.TRF.L||[])) if(t.b&&Math.hypot(t.b.p.x-S.x,t.b.p.z-S.z)<60){ t.b.p.x+=600; t.b.sleep=true; }  // tira o trânsito da linha de tiro
  const r=T.rayWorld(de,new V().subVectors(alvo,de).normalize(),80);
  chk('o raio enxerga a bomba de combustível',!!r.hit&&r.hit.pump!==undefined,r.hit==='ground'?'chão':(r.hit?'caixa sem bomba':'nada'));
  let n=0; while(!q.fire&&n<40){ atira(de,alvo,2); step(1); n+=2; }
  chk('tiro de fuzil fura a bomba e vaza',!!q.fire,n+' tiros');
  let t=0; while(!S.dead&&t<60*20){ step(1); t++; }
  chk('e o posto vai inteiro para o alto',S.dead,(t/60).toFixed(1)+' s'); }

console.log('--- viaduto');
{ const Vd=T.VD.spans[2], mid=Vd.mid;
  const de=new V(mid.x+30,mid.y+1,mid.z+30), alvo=new V(mid.x,mid.y,mid.z);
  const r=T.rayWorld(de,new V().subVectors(alvo,de).normalize(),90);
  chk('o raio enxerga o viaduto',!!r.hit&&r.hit!=='ground','bateu em '+(r.hit==='ground'?'chão':r.hit?(r.hit.vd?'vão do viaduto':'outra caixa'):'nada'));
  const hp0=Vd.hp; atira(de,alvo,20);
  chk('bala só lasca a pedra, não derruba',Vd.hp<hp0&&!Vd.dead,'vida '+Math.round(Vd.hp)+'/'+hp0+' depois de 20 tiros'); }

console.log('OK',ok,'· falhas',bad,'· erros',er.length,er.slice(0,2)); process.exit(bad||er.length?1:0);
