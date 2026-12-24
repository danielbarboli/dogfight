// CARRO: explode uma vez só, não sobe feito foguete, e casa do Alto quebra com explosão
process.env.APG='1'; const {T,step}=require('./run_real.js'); const errs=[]; console.error=(...a)=>errs.push(String(a[0]));
let ok=0,bad=0; const chk=(n,c,e)=>{ console.log((c?'  ✓ ':'  ✗ ')+n+(e!==undefined?' — '+e:'')); c?ok++:bad++; };
const V=T.THREE.Vector3; T.LIVE.start='solo'; T.newMatch('A','chao'); step(10); T.startRound(); step(10); const C=T.CITY, A=T.ALTO;
T.fighters.forEach((f,i)=>{ if(i){ f.alive=false; f.spawned=false; } });
{ const b=T.DYN.find(b=>b.car&&!b.gone&&Math.hypot(b.p.x-C.x,b.p.z-C.z)<200); const g0=b.p.y; let booms=0, mx=0, vy=0; const e0=T.explode; 
  T.physBlast(b.p.clone().add(new V(2,0,0)),1.4); T.physBlast(b.p.clone().add(new V(-2,0,0)),1.4);
  let last=b.boomT||0; for(let i=0;i<60*40;i++){ step(1); if(last>0&&!(b.boomT>0)) booms++; last=b.boomT||0; mx=Math.max(mx,b.p.y-g0); vy=Math.max(vy,b.v.y); }
  chk('carro atingido explode',booms>=1&&b.exd===true,'explosões '+booms); chk('explode uma vez só em 40 s',booms===1,booms); chk('não sobe mais que 9 m',mx<9,mx.toFixed(1)+' m, vy máx '+vy.toFixed(1));
  for(let i=0;i<12;i++) T.dynShot(b,b.p.clone(),new V(0,-.2,1)); let again=0; last=b.boomT||0; for(let i=0;i<60*6;i++){ step(1); if(b.boomT>0) again++; } chk('carcaça baleada não explode de novo',again===0,again); }
{ const H=T.city.houses.filter(h=>h.alive&&Math.hypot(C.x+h.x-A.x,C.z+h.z-A.z)<200), h=H[3], cx=C.x+h.x, cz=C.z+h.z, gy=T.ZY(cx), hp0=h.hp; for(let i=0;i<3;i++){ T.explode(new V(cx+h.hx+1,gy+4,cz+(i-1)*3),1.2); step(20); }
  chk('explosão racha casa da cidade do Alto',h.hp<hp0-5&&h.W&&h.W.C.some(c=>c.st),hp0+' → '+h.hp.toFixed(1)); for(let i=0;i<8&&h.alive;i++){ T.explode(new V(cx+h.hx+1,gy+4,cz),1.3); step(30); } step(200); chk('casa do Alto desaba',!h.alive); }
{ const d=T.DYN.filter(b=>!b.car&&Math.hypot(b.p.x-A.x,b.p.z-A.z)<230); chk('Alto tem caixas e barris soltos',d.length>60&&d.some(b=>b.drum),d.length); const b=d.find(b=>b.drum), y0=b.p.y; T.physBlast(b.p.clone().add(new V(1.5,0,0)),1); step(40); chk('barril do Alto reage à explosão',b.gone||b.p.distanceTo(b.p0)>1||b.p.y>y0+.5); }
chk('sem erros',errs.length===0,errs[0]); console.log('OK',ok,'· falhas',bad,'· erros',errs.length);
