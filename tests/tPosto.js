// POSTO: existe no mapa, é sólido, pega fogo com tiro, explode em cadeia e o tanque leva tudo
const {T,step,key}=require('./run_real.js'); const er=[]; console.error=(...a)=>er.push(String(a[0])+' '+String(a[1]&&a[1].stack||a[1]||'').slice(0,400));
let ok=0,bad=0; const chk=(n,c,x)=>{ console.log((c?'  ✓ ':'  ✗ ')+n+(x!==undefined?' — '+x:'')); c?ok++:bad++; };
const V=T.THREE.Vector3;
T.LIVE.start='solo'; T.newMatch('A','chao'); step(20); T.startRound(); step(20);
const P=T.PST, C=T.CITY;
chk('o posto foi construído',P&&P.L.length>=1,(P?P.L.length:0)+' posto(s)');
if(!P||!P.L.length){ console.log('OK',ok,'· falhas',bad+1); process.exit(1); }
const S=P.L[0];
console.log('   posto em',Math.round(S.x-C.x),'/',Math.round(S.z-C.z),'· chão',S.gy.toFixed(1));
chk('tem quatro bombas',S.pumps.length===4);
chk('não nasceu em cima da rua',!T.onStreet(S.x-C.x,S.z-C.z,15));
chk('não nasceu dentro de um prédio',!T.city.houses.some(h=>Math.abs(h.x-(S.x-C.x))<h.hx+8&&Math.abs(h.z-(S.z-C.z))<h.hz+8));
{ // sólido: a parede da loja e as colunas barram
  const c=Math.cos(S.ang), s=Math.sin(S.ang), lx=S.x+c*0-s*(-7.6), lz=S.z+s*0+c*(-7.6);
  chk('a loja é sólida',!!T.boxAt(new V(lx,S.gy+2,lz),.2));
  chk('a cobertura fica no alto, não no caminho',!T.boxAt(new V(S.x+c*0-s*3.4,S.gy+3,S.z+s*0+c*3.4),.2)); }
{ // tiro numa bomba acende
  const q=S.pumps[1], w=new V(0,0,0); T.PST.V&&0;
  const c=Math.cos(S.ang), s=Math.sin(S.ang); w.set(S.x+c*q.lx-s*q.lz,S.gy+1.3,S.z+s*q.lx+c*q.lz);
  // bala de verdade passando pela bomba: entra na lista e o passo da física faz o resto
  let n=0; while(!q.fire&&n<20){ const dir=new V(0,0,1), from=w.clone().add(new V(0,0,-6));
    T.bullets.push({pos:from,vel:dir.clone().multiplyScalar(420),dmg:9,owner:T.fighters[0],alive:true,t:0,life:2});
    T.physTick(1/60); T.bullets.pop(); step(1); n++; }
  chk('tiro na bomba faz vazar e acender',!!q.fire,n+' tiros');
  let t=0; while(!q.dead&&t<60*6){ step(1); t++; }
  chk('a bomba acesa explode sozinha',q.dead,(t/60).toFixed(1)+' s');
  let t2=0; while(S.pumps.filter(o=>o.dead).length<2&&t2<60*8){ step(1); t2++; }
  chk('o fogo corre para a bomba do lado',S.pumps.filter(o=>o.dead).length>=2,S.pumps.filter(o=>o.dead).length+' bombas em '+(t2/60).toFixed(1)+' s');
  let t3=0; while(!S.dead&&t3<60*25){ step(1); t3++; }
  chk('no fim o tanque explode',S.dead,(t3/60).toFixed(1)+' s');
  step(120);
  chk('a cobertura desabou',S.cob.position.y<-3,'desceu '+S.cob.position.y.toFixed(1)+' m');
  chk('deixou fogo no chão',T.FR.some(f=>Math.hypot(f.x-S.x,f.z-S.z)<22),T.FR.length+' focos');
  chk('a loja deixou de ser sólida',!T.boxAt(new V(S.x,S.gy+2,S.z),.2)); }
{ // foguete também acende, e round novo devolve o posto
  T.newMatch('A','chao'); step(20); T.startRound(); step(20);
  const S2=P.L[P.L.length-1];
  chk('round novo devolve o posto inteiro',!S2.dead&&S2.pumps.every(q=>!q.dead&&!q.fire)&&S2.cob.position.y===0);
  const c=Math.cos(S2.ang), s=Math.sin(S2.ang), q=S2.pumps[0];
  T.physBlast(new V(S2.x+c*q.lx-s*q.lz,S2.gy+1.2,S2.z+s*q.lx+c*q.lz),.9);
  chk('explosão perto acende a bomba',!!S2.pumps[0].fire||S2.pumps[0].dead);
  let t=0; while(!S2.dead&&t<60*30){ step(1); t++; }
  chk('um foguete derruba o posto inteiro',S2.dead,(t/60).toFixed(1)+' s'); }
console.log('OK',ok,'· falhas',bad,'· erros',er.length,er.slice(0,2)); process.exit(bad||er.length?1:0);
