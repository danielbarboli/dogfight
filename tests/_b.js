process.env.APG='1'; const {T,step}=require('./run_real.js'); const er=[]; console.error=(...a)=>er.push(String(a[0])+String(a[1]&&a[1].stack||'').slice(0,300)); const V3=T.THREE.Vector3;
T.newMatch('A'); step(5); T.startRound(); step(10);
for(const alto of [true,false]){ const H=T.city.houses.filter(h=>h.alive&&h.hx&&!!h.alto===alto&&h.hp!==undefined).sort((a,b)=>(b.h||0)-(a.h||0)); console.log(alto?'ALTO':'PRAIA',H.length,'casas; com malha de destruição:',H.filter(h=>!!T.wreckBuild(h)).length, 'torres',H.filter(h=>h.tower).length);
 const h=H[alto?6:2]; const cx=T.CITY.x+h.x, cz=T.CITY.z+h.z, gy=T.ZY(cx); let n=0;
 for(const o of [-.6,0,.6]) n+=T.wreckHit(h,new V3(cx+h.hx-1,gy+3,cz+o*h.hz),3.6,17,13); for(const o of [-.6,0,.6]) n+=T.wreckHit(h,new V3(cx+o*h.hx,gy+3,cz+h.hz-1),3.6,17,13);
 console.log('  blocos arrancados',n,'h',h.h,'hp',h.hp); for(const t of [60,200,400]){ step(t); console.log('  +',t,'alive',h.alive); } }
console.log('erros',er.length,er[0]||'');
