process.env.APG='1'; const {T,step}=require('./run_real.js'); const er={}; console.error=(...a)=>{ const m=String(a[0])+' '+String(a[1]&&a[1].stack||a[1]||'').slice(0,300); er[m]=(er[m]||0)+1; }; const V3=T.THREE.Vector3;
T.LIVE.forceAuto=true; T.newMatch('A'); step(5); T.startRound(); step(60); const C=T.CITY; const fin=v=>Number.isFinite(v.x)&&Number.isFinite(v.y)&&Number.isFinite(v.z);
const all=T.city.houses.filter(h=>h.alive&&h.hx&&h.hp!==undefined&&!(h.tower&&h.x===-38&&h.z===-74)) /* a torre do ponto C só cai com a carga da missão */; const pickN=(L,n)=>L.sort(()=>Math.random()-.5).slice(0,n); const tgt=pickN(all.filter(h=>h.alto),5).concat(pickN(all.filter(h=>!h.alto&&h.tower&&!h.bas),5),pickN(all.filter(h=>!h.alto&&!h.tower),4));
const R={caiu:0,de_pe:0,colisor_fantasma:0,corpo_invalido:0,corpo_sob_o_chao:0,corpo_que_nao_para:0,cobertura_no_ar:0,pior_quadro:0}; const ex=[];
for(const h of tgt){ const cx=C.x+h.x, cz=C.z+h.z, gy=T.ZY(cx); for(let k=0;k<7&&h.alive;k++){ const a=k*1.1; T.explode(new V3(cx+Math.cos(a)*(h.hx+1),gy+3,cz+Math.sin(a)*(h.hz+1)),1.4); T.damageHousesAt(new V3(cx+Math.cos(a)*(h.hx+1),gy+3,cz+Math.sin(a)*(h.hz+1)),12,26,null); for(let i=0;i<50;i++){ const t0=process.hrtime.bigint(); step(1); const d=Number(process.hrtime.bigint()-t0)/1e6; if(d>R.pior_quadro) R.pior_quadro=+d.toFixed(1); } }
  for(let i=0;i<420;i++){ const t0=process.hrtime.bigint(); step(1); const d=Number(process.hrtime.bigint()-t0)/1e6; if(d>R.pior_quadro) R.pior_quadro=+d.toFixed(1); }
  if(h.alive){ R.de_pe++; continue; } R.caiu++;
  const gh=T.COL.filter(o=>o.house===h&&!o.stub); for(const o of gh){ const p=new V3(o.x,gy+2,o.z); if(T.boxAt(p,0)===o){ R.colisor_fantasma++; ex.push(['fantasma',h.x|0,h.z|0,h.alto?'alto':'praia']); break; } }
  for(const b of T.WB||[]){ if(!fin(b.p)){ R.corpo_invalido++; continue; } if(b.p.y<T.terrainH(b.p.x,b.p.z)-3) R.corpo_sob_o_chao++; }
}
step(600); for(const b of T.WB||[]){ if(fin(b.p)&&b.v&&b.v.length()>4&&b.p.y<T.ZY(b.p.x)+3) R.corpo_que_nao_para++; }
for(const o of T.COL){ if(!o.stub||o.r) continue; const g=T.mGroundY(o.x,o.z,o.y0+.5); if(o.y0>T.ZY(o.x)+2.5) { R.cobertura_no_ar++; } }
const bad=R.de_pe+R.colisor_fantasma+R.corpo_invalido+R.corpo_sob_o_chao+R.corpo_que_nao_para+R.cobertura_no_ar+Object.keys(er).length; console.log(bad?'  ✗ demolição em série com defeito':'OK 1 · falhas 0 ·',JSON.stringify(R),'corpos vivos',(T.WB||[]).length,JSON.stringify(ex.slice(0,5)),'erros',JSON.stringify(er).slice(0,500));
