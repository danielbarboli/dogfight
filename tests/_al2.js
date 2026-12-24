process.env.APG='1'; const {T,step}=require('./run_real.js'); T.LIVE.start='solo'; T.newMatch('A','chao'); step(10); T.startRound(); step(10);
const A=T.ALTO, C=T.CITY, V=T.THREE.Vector3; const F=T.fighters[0];
const H=T.city.houses.filter(h=>Math.hypot(C.x+h.x-A.x,C.z+h.z-A.z)<230);
console.log('alto', H.length, 'tower',H.filter(h=>h.tower).length,'rf',H.filter(h=>h.rf).length,'W',H.filter(h=>h.W).length,'hp',[...new Set(H.map(h=>h.hpMax))].join(), 'keys',Object.keys(H[0]).join());
const B=T.city.houses.filter(h=>!H.includes(h)); console.log('praia', B.length,'tower',B.filter(h=>h.tower).length,'W',B.filter(h=>h.W).length,'hp',[...new Set(B.map(h=>h.hpMax))].join());
const h=H[0], cx=C.x+h.x, cz=C.z+h.z, gy=T.ZY(cx); console.log('house',h.x-(A.x-C.x),h.z-(A.z-C.z),h.hx,h.hz,h.h,'hp',h.hp);
for(let i=0;i<6;i++){ T.explode(new V(cx+h.hx+1,gy+4,cz+(i-3)*2),1.2); step(30); console.log(i,'hp',h.hp&&h.hp.toFixed(2),'alive',h.alive,'W',!!h.W,h.W&&h.W.on,h.W&&h.W.C&&h.W.C.filter(c=>c.st).length+'/'+(h.W&&h.W.C&&h.W.C.length)); }
