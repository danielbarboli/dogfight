// CARRO: números de dirigibilidade numa reta plana (pista da base)
process.env.APG='1'; const {T,step,key}=require('./run_real.js'); const V=T.THREE.Vector3, F=T.fighters[0];
T.newMatch('A'); step(5); T.startRound(); step(5); T.planes.forEach((p,i)=>{ if(i) T.LIVE.bd[i]=1e9; });
const far=()=>T.fighters.forEach((f,i)=>{ if(i){ f.hp=100; if(T.LIVE.mode[i]==='chao') f.pos.set(2600,14,-240); } });
T.setMode(0,'chao',{pos:new V(660,14.3,360)}); const b=T.DYN.find(b=>b.car&&!b.gone&&!b.drv);
const put=(x,z,yaw)=>{ if(F.car) T.carOut(F,{}); b.p.set(x,T.mGroundY(x,z,16)+1.7,z); b.q.setFromAxisAngle(new V(0,1,0),yaw+Math.PI); b.v.set(0,0,0); b.w.set(0,0,0); b.chp=100; b.flat4=null; b.gea=0; F.dn=F.gu=null; F.pos.copy(b.p); T.carIn(F,b); for(let i=0;i<40;i++){ far(); step(1); } };
const run=(n,cb)=>{ for(let i=0;i<n;i++){ far(); b.chp=100; step(1); if(cb&&cb(i)===false) return i; } return n; };
const sp=()=>Math.hypot(b.v.x,b.v.z);
put(660,350,0); key('KeyW'); let t40=0,t80=0,max=0; const x0=b.p.x; run(60*6,i=>{ const k=sp()*2.6; if(!t40&&k>=40) t40=(i+1)/60; if(!t80&&k>=80) t80=(i+1)/60; max=Math.max(max,k); return b.p.z<690; }); key('KeyW',false);
console.log('0-40',t40.toFixed(2),'s  0-80',t80.toFixed(2),'s  máx na pista',max.toFixed(0),'km/h  desvio lateral',(b.p.x-x0).toFixed(2),'m');
put(660,350,0); key('KeyW'); run(60*6,()=>sp()*2.6<80); key('KeyW',false); const z0=b.p.z; key('KeyS'); const tb=run(400,()=>sp()>1); key('KeyS',false); console.log('freada de 80:',(b.p.z-z0).toFixed(0),'m em',(tb/60).toFixed(1),'s');
for(const v of [25,50,80]){ put(560,470,0); key('KeyW'); run(400,()=>sp()*2.6<v); const h0=Math.atan2(b.v.x,b.v.z); key('KeyA'); let prev=h0, acc=0, dist=0, lx=b.p.x, lz=b.p.z, vs=0; run(75,()=>{ const h=Math.atan2(b.v.x,b.v.z); let d=h-prev; while(d>3.14) d-=6.283; while(d<-3.14) d+=6.283; acc+=d; prev=h; dist+=Math.hypot(b.p.x-lx,b.p.z-lz); lx=b.p.x; lz=b.p.z; vs+=sp(); if(sp()*2.6>v+6) key('KeyW',false); else if(sp()*2.6<v-3) key('KeyW'); }); key('KeyA',false); key('KeyW',false); const up=new V(0,1,0).applyQuaternion(b.q).y; console.log('curva a',v,'km/h: raio',(dist/Math.abs(acc)).toFixed(0),'m, gira',(Math.abs(acc)/1.25*57.3).toFixed(0),'°/s, velocidade média',(vs/75*2.6).toFixed(0),'inclinação up.y',up.toFixed(2)); }
