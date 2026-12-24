process.env.APG='1'; const {T,step}=require('./run_real.js'); const V=T.THREE.Vector3;
T.LIVE.forceAuto=true; T.newMatch('A'); step(5); T.startRound();
const seen={}; let n=0, lastB=[];
const pb=T.physBlast;
for(let t=0;t<340&&T.R.phase==='play';t+=.25){ step(15);
  for(const b of T.DYN){ if(!b.car||b.gone) continue; const g=T.ZY(b.p.x), h=b.p.y-Math.max(g,T.terrainH?T.terrainH(b.p.x,b.p.z):g); const id=T.DYN.indexOf(b);
    if((h>9||b.v.y>20)&&!(seen[id]>t-8)){ seen[id]=t; n++; const hs=T.helis.map((q,i)=>q.alive?[i,T.LIVE.mode[i],Math.round(q.pos.distanceTo(b.p)),Math.round(q.pos.y-b.p.y)]:null).filter(x=>x&&x[2]<80);
      console.log('t',t.toFixed(1),'car',id,'h',h.toFixed(1),'vy',b.v.y.toFixed(1),'pos',b.p.x.toFixed(0),b.p.z.toFixed(0),'hook',T.HOOK.on,T.HOOK.o&&T.HOOK.o.b===b,'helis',JSON.stringify(hs),'chp',b.chp,'burn',b.burnT,'keys',Object.keys(b).filter(k=>typeof b[k]!=='object'&&typeof b[k]!=='function'&&b[k]).join()); } } }
console.log('n',n,'t',T.R.phase);
