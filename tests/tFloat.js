/* nada pode ficar parado no ar: derruba casas vizinhas em série (praia, vila e base) e procura bloco, entulho ou enfeite flutuando */
process.env.APG='1'; const {T,step}=require('./run_real.js'); const er={}; console.error=(...a)=>{ const m=String(a[0])+' '+String(a[1]&&a[1].stack||a[1]||'').slice(0,300); er[m]=(er[m]||0)+1; }; const V3=T.THREE.Vector3;
T.LIVE.forceAuto=true; T.newMatch('A'); step(5); T.startRound(); step(60); const C=T.CITY;
const all=T.city.houses.filter(h=>h.alive&&h.hx&&h.hp!==undefined&&h!==T.USINA.h&&h!==T.RADAR.h);
const near=(L,n)=>{ const s=L[Math.floor(Math.random()*L.length)]; return L.slice().sort((a,b)=>Math.hypot(a.x-s.x,a.z-s.z)-Math.hypot(b.x-s.x,b.z-s.z)).slice(0,n); };
const tgt=near(all.filter(h=>h.alto),7).concat(near(all.filter(h=>!h.alto&&!h.bas&&h.tower),6),near(all.filter(h=>!h.alto&&!h.bas&&!h.tower),5));
const R={alvo:tgt.length,caiu:0,bloco_solto_de_pe:0,tombo_que_nao_acaba:0,entulho_no_ar:0,enfeite_no_ar:0,toldo_no_ar:0,acordou:0}; const ex=[];
const scan=()=>{ let n=0; for(const W of T.WRK){ if(!W.on) continue; for(const c of W.C){ if(c.st!==2||!(c.py>-1e8)) continue; if(T.WB.some(b=>b.c===c)) continue; const g=Math.max(T.pGround(c.px,c.pz,c.py+.5),T.PILE.get(T.pileK(c.px,c.pz))||-1e9); if(c.py-c.r-2.2>g){ n++; if(ex.length<6) ex.push(['entulho',(c.px-C.x)|0,(c.pz-C.z)|0,+(c.py-g).toFixed(1),W.h.alto?'alto':'praia']); } } } return n; };
for(const h of tgt){ const cx=C.x+h.x, cz=C.z+h.z, gy=T.ZY(cx); const w0=T.WHI.length;
  /* primeiro só machuca (deixa a casa meio de pé), depois derruba */
  for(let k=0;k<9&&h.alive;k++){ const a=k*1.3, p=new V3(cx+Math.cos(a)*(h.hx+1),gy+3+(k%3)*5,cz+Math.sin(a)*(h.hz+1)); T.explode(p,1.3); T.damageHousesAt(p,12,k<2?9:26,null); step(45); }
  step(500); if(!h.alive) R.caiu++; }
step(900);
for(const W of T.WRK){ if(!W.on) continue; const h=W.h; if(W.G.some(G=>G.t>8)){ R.tombo_que_nao_acaba+=W.G.length; for(const G of W.G) ex.push(['tombo',h.x|0,h.z|0,'t',+G.t.toFixed(1),'y',+G.y.toFixed(1),'vy',+G.vy.toFixed(1),'th',+G.th.toFixed(2),'n',G.L.length,'pan',G.pan,'whole',G.whole,'viva',h.alive,'pivY',+(G.piv.y-T.ZY(G.piv.x)).toFixed(1),G.L.slice(0,3).map(c=>[c.j,+c.c.y.toFixed(1),+c.e[1].toFixed(1)])]); }
  const Q=W.C.filter(c=>!c.st&&c.j===0), ok=new Set(Q); while(Q.length){ const c=Q.pop(); for(const n of c.nb) if(!n.st&&!ok.has(n)){ ok.add(n); Q.push(n); } } const f=W.C.filter(c=>!c.st&&!ok.has(c)).length; if(f){ R.bloco_solto_de_pe+=f; ex.push(['solto',h.x|0,h.z|0,f,'viva',h.alive,'dirty',W.dirty,'top',W.top,'nj',W.nj,W.C.filter(c=>!c.st&&!ok.has(c)).slice(0,3).map(c=>[c.i,c.j,c.k,c.wall,c.nb.map(n=>n.st).join('')]),'j0',W.C.filter(c=>!c.st&&c.j===0).length,'st0',W.C.filter(c=>!c.st).length]); } }
R.entulho_no_ar=scan(); { let hi=0,n=0; for(const W of T.WRK) if(W.on) for(const c of W.C) if(c.st===2&&c.py>-1e8){ n++; const d=c.py-c.r-T.pGround(c.px,c.pz,c.py+.5); if(d>1.5) hi++; } R.em_cima_de_monte=hi; R.blocos_no_chao=n; }
for(const h of T.HEX.L) if(!h.alive&&!h.extOff) R.enfeite_no_ar++;
for(const a of T.AWN) if(!a.h.alive&&!a.gone) R.toldo_no_ar++;
const bad=R.bloco_solto_de_pe+R.tombo_que_nao_acaba+R.entulho_no_ar+R.enfeite_no_ar+R.toldo_no_ar+Object.keys(er).length+(R.caiu<8?1:0);
console.log(bad?'  ✗ coisa parada no ar':'OK 1 · falhas 0 ·',JSON.stringify(R),JSON.stringify(ex),'erros',JSON.stringify(er).slice(0,400));
