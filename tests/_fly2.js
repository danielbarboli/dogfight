process.env.APG='1'; const {T,step}=require('./run_real.js');
for(let m=0;m<3;m++){ T.LIVE.forceAuto=true; T.newMatch(m%2?'D':'A'); step(5); T.startRound(); const seen={}; let n=0;
for(let t=0;t<330&&T.R.phase==='play';t+=.1){ step(6);
  for(const b of T.DYN){ if(!b.car||b.gone) continue; const g=Math.max(T.ZY(b.p.x),T.terrainH(b.p.x,b.p.z)), h=b.p.y-g; const id=T.DYN.indexOf(b); const hk=T.HOOK.o&&T.HOOK.o.b===b;
    if(h>14&&!hk&&b.v.y>2&&!(seen[id]>t-5)){ seen[id]=t; n++; const hs=T.helis.map((q,i)=>q.alive?[i,T.LIVE.mode[i],Math.round(Math.hypot(q.pos.x-b.p.x,q.pos.z-b.p.z)),Math.round(q.pos.y-b.p.y),q.landed?'L':'']:null).filter(x=>x&&x[2]<60); const ps=T.planes.map((q,i)=>q.alive&&T.LIVE.mode[i]==='aviao'?[i,Math.round(q.pos.distanceTo(b.p))]:null).filter(x=>x&&x[1]<60);
      console.log('m',m,'t',t.toFixed(1),'car',id,'h',h.toFixed(1),'v',b.v.x.toFixed(1),b.v.y.toFixed(1),b.v.z.toFixed(1),'pos',b.p.x.toFixed(0),b.p.z.toFixed(0),'HOOK',T.HOOK.on,!!T.HOOK.o,'helis',JSON.stringify(hs),'pl',JSON.stringify(ps),'drv',!!b.drv,'sleep',b.sleep,'exd',b.exd,'chp',b.chp,'hkT',b.hkT,'air',b.air); } } }
console.log('match',m,'n',n,T.R.phase); T.R.phase='menu'; }
