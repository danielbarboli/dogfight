process.env.APG='1'; const {T,step}=require('./run_real.js'); T.LIVE.forceAuto=true; T.newMatch('A'); step(5); T.startRound(); step(5);
const A=T.ALTO, C=T.CITY; const inA=(x,z)=>Math.hypot(x-A.x,z-A.z)<230;
console.log('houses',T.city.houses.length,'alto houses',T.city.houses.filter(h=>inA(C.x+h.x,C.z+h.z)).length,'tower',T.city.houses.filter(h=>h.tower).length);
console.log('COL alto',T.COL.filter(o=>inA(o.x,o.z)).length,'house cols',T.COL.filter(o=>inA(o.x,o.z)&&o.house).length);
console.log('DYN alto',T.DYN.filter(b=>inA(b.p.x,b.p.z)).length,'cars',T.DYN.filter(b=>b.car&&inA(b.p.x,b.p.z)).length,'drum',T.DYN.filter(b=>b.drum&&inA(b.p.x,b.p.z)).length,'DYN praia',T.DYN.filter(b=>Math.hypot(b.p.x-C.x,b.p.z-C.z)<240).length,'total',T.DYN.length);
console.log('HYD',T.HYD.length,'LAD alto',T.LAD.filter(l=>inA(l.x,l.z)).length,'AWN alto',T.AWN.filter(a=>inA(a.x,a.z)).length,'trees alto',T.TREEP?T.TREEP.length:0);
const ks={}; T.COL.filter(o=>inA(o.x,o.z)).forEach(o=>{ const k=Object.keys(o).filter(k=>!['x','z','hx','hz','y0','y1'].includes(k)).join(); ks[k]=(ks[k]||0)+1; }); console.log(ks);
