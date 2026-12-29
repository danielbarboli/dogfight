/* dominó: derruba cada prédio alto na direção do vizinho mais perto e vê o que acontece com o vizinho */
process.chdir(__dirname+'/..'); process.env.APG='1'; const {T,step}=require('../tests/run_real.js'); const V=T.THREE.Vector3,C=T.CITY;
T.newMatch('A','chao'); step(5); T.startRound(); step(5); T.LIVE.auto=false;
const TW=T.city.houses.filter(h=>h.tower&&!h.alto&&!h.bas&&h.hx).slice(0,40).filter(h=>h!==T.cTower()); const gap=(a,b)=>Math.max(Math.abs(a.x-b.x)-a.hx-b.hx,Math.abs(a.z-b.z)-a.hz-b.hz);
const R=[]; const used=new Set();
for(const h of TW){ if(!h.alive||used.has(h)) continue; const L=TW.filter(o=>o!==h&&o.alive&&Math.min(Math.abs(o.x-h.x)-h.hx-o.hx,Math.abs(o.z-h.z)-h.hz-o.hz)<-6&&gap(h,o)<23).map(o=>[gap(h,o),o]).sort((a,b)=>a[0]-b[0]); if(!L.length) continue; const [g,o]=L[0]; used.add(h); used.add(o);
 const dx=o.x-h.x,dz=o.z-h.z,ax=Math.abs(dx)-h.hx-o.hx>Math.abs(dz)-h.hz-o.hz, s=ax?[Math.sign(dx),0]:[0,Math.sign(dz)];
 const W=T.wreckBuild(h), W2=T.wreckBuild(o); const hp0=o.hp; const cnt=w=>w&&w.B?w.B.filter(b=>b.on!==false&&!b.gone).length:-1; const n0=cnt(W2);
 for(let k=0;k<8&&h.alive;k++){ for(const q of [-.7,0,.7]) T.wreckHit(h,new V(C.x+h.x+s[0]*(h.hx-1.1)+(s[0]?0:q*h.hx),C.y+3,C.z+h.z+s[1]*(h.hz-1.1)+(s[1]?0:q*h.hz)),5.2,16,13); step(2); }
 for(let i=0;i<600;i++) step(1);
 R.push([h.x|0,h.z|0,'h'+(h.h|0),'vão '+g.toFixed(0),h.alive?'NAO CAIU':'caiu',o.alive?'vizinho de pé':'VIZINHO CAIU','hp '+hp0+'→'+(+o.hp).toFixed(0),n0+'→'+cnt(o.wr||W2)].join(' ')); if(R.length>=9) break; }
console.log(R.join('\n')); process.exit();
