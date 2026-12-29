// VIADUTO DESTRUTÍVEL: o vão existe, aguenta tiro miúdo, cai com explosão forte, corta a linha e o trem despenca
const {T,step}=require('./run_real.js'); const er=[]; console.error=(...a)=>er.push(String(a[0])+' '+String(a[1]&&a[1].stack||a[1]||'').slice(0,400));
let ok=0,bad=0; const chk=(n,c,x)=>{ console.log((c?'  ✓ ':'  ✗ ')+n+(x!==undefined?' — '+x:'')); c?ok++:bad++; };
const V=T.THREE.Vector3;
T.LIVE.start='solo'; T.newMatch('A','chao'); step(20); T.startRound(); step(20);
const VD=T.VD;
chk('o viaduto foi dividido em vãos',VD&&VD.spans.length>=3,(VD?VD.spans.length:0)+' vãos');
if(!VD||!VD.spans.length){ console.log('OK',ok,'· falhas',bad+1); process.exit(1); }
const alt=VD.spans.map(S=>Math.round(S.mid.y-Math.max(0,T.terrainH(S.mid.x,S.mid.z))));
console.log('   altura de cada vão:',alt.join(' / '),'m');
chk('os vãos estão mesmo no alto',alt.every(a=>a>12),'menor '+Math.min(...alt)+' m');
{ const S=VD.spans[0];
  chk('o vão tem malha própria',!!S.grp&&!!S.mesh);
  chk('o vão é sólido antes de cair',S.cols.length>=1&&!!T.boxAt(new V(S.mid.x,S.mid.y,S.mid.z),1.5),S.cols.length+' caixas');
  const hp0=S.hp; T.physBlast(new V(S.mid.x+40,S.mid.y,S.mid.z+40),1);
  chk('explosão longe não machuca',S.hp===hp0&&!S.dead);
  T.physBlast(new V(S.mid.x,S.mid.y-1,S.mid.z),.4);   // foguete de avião
  chk('um foguete racha mas não derruba',S.hp<hp0&&!S.dead,'vida '+Math.round(S.hp)+'/'+hp0);
  T.physBlast(new V(S.mid.x,S.mid.y-1,S.mid.z),.4);
  chk('o segundo foguete derruba o vão',S.dead);
  const y0=S.grp.position.y; let t=0; while(!S.pousou&&t<60*12){ step(1); t++; }
  chk('a estrutura cai até o chão',S.pousou&&S.grp.position.y<y0-10,'desceu '+Math.round(y0-S.grp.position.y)+' m em '+(t/60).toFixed(1)+' s');
  chk('o buraco é buraco mesmo',!T.boxAt(new V(S.mid.x,S.mid.y,S.mid.z),1.5));
  chk('o entulho no chão é sólido',!!S.ent&&!!T.boxAt(new V(S.grp.position.x,S.grp.position.y,S.grp.position.z),1.5));
  chk('a linha ficou marcada como cortada',VD.corte((S.s0+S.s1)/2)); }
{ // trem que chega no buraco despenca
  const S=VD.spans.find(q=>q.dead)||VD.spans[0], Tr=T.TRN.L[0];
  Tr.der=null; Tr.wait=0; Tr.v=22; Tr.s=S.s0-120; T.trnPose(Tr); step(2);
  const y0=Tr.C[0].p.y; let t=0; while(!Tr.der&&t<60*25){ step(1); t++; }
  chk('o trem descarrila ao chegar no vão derrubado',!!Tr.der,(t/60).toFixed(1)+' s');
  let t2=0; while(t2<60*7&&Tr.C[0].p.y>y0-25){ step(1); t2++; }
  chk('e cai do viaduto',Tr.C[0].p.y<y0-25,'desceu '+Math.round(y0-Tr.C[0].p.y)+' m'); }
{ // round novo devolve o viaduto
  T.newMatch('A','chao'); step(20); T.startRound(); step(20);
  const S=VD.spans[0];
  chk('round novo levanta o viaduto de novo',!S.dead&&S.hp===VD.HP&&Math.abs(S.grp.position.y-S.mid.y)<.01&&!!T.boxAt(new V(S.mid.x,S.mid.y,S.mid.z),1.5)); }
console.log('OK',ok,'· falhas',bad,'· erros',er.length,er.slice(0,2)); process.exit(bad||er.length?1:0);
