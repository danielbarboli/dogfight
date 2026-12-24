// MIRA: a bala tem que passar pelo que está no centro da tela
process.env.APG='1'; const {T,step,key}=require('./run_real.js'); const errs=[]; console.error=(...a)=>errs.push(String(a[0])+' '+String(a[1]&&a[1].stack||a[1]||'').slice(0,300));
let ok=0,bad=0; const chk=(n,c,e)=>{ console.log((c?'  ✓ ':'  ✗ ')+n+(e!==undefined?' — '+e:'')); c?ok++:bad++; }; const V=T.THREE.Vector3, F=T.fighters[0], cam=globalThis.__cam;
T.newMatch('A'); step(5); T.startRound(); step(5); T.planes.forEach((p,i)=>{ if(i) T.LIVE.bd[i]=1e9; });
const quiet=()=>T.fighters.forEach((f,i)=>{ if(i&&T.LIVE.mode[i]==='chao'){ f.pos.set(2600,14,-240); } if(i) f.hp=100; });
T.setMode(0,'chao',{pos:new V(560,14.3,480)}); F.pos.set(560,14.3,480); for(let i=0;i<10;i++){ quiet(); step(1); }
const rnd=Math.random; 
function shot(yaw,p){ T.TPC.yaw=yaw; T.TPC.p=p; F.recoil=0; for(let i=0;i<50;i++){ quiet(); T.TPC.yaw=yaw; T.TPC.p=p; T.mouse.right=true; step(1); }
  const dir=cam.getWorldDirection(new V()), s0=F.eye(new V()).sub(cam.position).dot(dir), st=cam.position.clone().addScaledVector(dir,s0), w=T.rayWorld(st,dir,900), tgt=st.addScaledVector(dir,w.t);
  globalThis.__RAY=null; F.fireT=0; F.reloadT=0; F.ammo[F.weapon].mag=20; Math.random=()=>.5; F.shoot(); Math.random=rnd; const R=globalThis.__RAY; if(!R) return null;
  const to=tgt.clone().sub(R.o), along=to.dot(R.d), miss=Math.sqrt(Math.max(0,to.lengthSq()-along*along)); if(process.env.DBG) console.log('dir',dir.toArray().map(v=>v.toFixed(3)).join(),'d',R.d.toArray().map(v=>v.toFixed(3)).join(),'o-c',R.o.clone().sub(cam.position).toArray().map(v=>v.toFixed(1)).join(),'w',w.hit&&(w.hit==='ground'?'ground':'box'),F.weapon,T.MWEAP.sniper.range,mcamfp()); return {miss,dist:w.t,ang:Math.atan2(miss,along)}; }
function mcamfp(){ return ''; }
for(const [n,yaw,p] of [['para o chão',0,-.35],['reto',1.2,-.05],['para cima',2.4,.25],['longe',-1.6,-.08]]){ const r=shot(yaw,p); chk('a pé, '+n,r&&r.ang<.006,r?'erro '+r.miss.toFixed(2)+' m a '+r.dist.toFixed(0)+' m':'não atirou'); }
T.mouse.right=false;
{ const x=document.getElementById('xhair'); chk('mira desenhada no centro',x.style.left==='50%'&&x.style.top==='50%',x.style.left+' '+x.style.top); }
{ // rajada: a câmera sobe junto com o recuo e a bala continua na mira
  let worst=0; T.TPC.yaw=0; T.TPC.p=-.1; for(let i=0;i<40;i++){ quiet(); step(1); } const p0=T.TPC.p;
  for(let k=0;k<12;k++){ for(let i=0;i<6;i++){ quiet(); T.mouse.right=true; step(1); } const dir=cam.getWorldDirection(new V()), s0=F.eye(new V()).sub(cam.position).dot(dir), st=cam.position.clone().addScaledVector(dir,s0), tgt=st.addScaledVector(dir,T.rayWorld(st,dir,900).t); globalThis.__RAY=null; F.fireT=0; F.reloadT=0; F.ammo[F.weapon].mag=20; F.shoot(); const R=globalThis.__RAY; if(!R) continue; const to=tgt.clone().sub(R.o), al=to.dot(R.d); worst=Math.max(worst,Math.atan2(Math.sqrt(Math.max(0,to.lengthSq()-al*al)),al)); }
  T.mouse.right=false; chk('rajada de 12 tiros fica perto da mira',worst<.06,(worst*57.3).toFixed(1)+'°'); chk('recuo levanta a câmera',T.TPC.p>p0+.01,(T.TPC.p-p0).toFixed(3)); }
// foguete da bazuca em 3ª pessoa
{ T.TPC.yaw=1.2; for(let i=0;i<40;i++){ quiet(); T.TPC.yaw=1.2; T.TPC.p=-.05; T.mouse.right=true; step(1); }
  const dir=cam.getWorldDirection(new V()), s0=F.eye(new V()).sub(cam.position).dot(dir), st=cam.position.clone().addScaledVector(dir,s0), tgt=st.addScaledVector(dir,T.rayWorld(st,dir,900).t);
  const n=T.RKT.length; T.rktFire(F); const k=T.RKT[n]; const to=tgt.clone().sub(F.eye(new V())).normalize(); chk('foguete vai para a mira',k&&k.d.angleTo(to)<.01,k&&(k.d.angleTo(to)*57.3).toFixed(1)+'°'); T.RKT.length=n; T.mouse.right=false; }
// helicóptero visto de fora: o cano converge para o centro da tela
{ T.setMode(0,'heli',{pad:0}); const h=T.helis[0]; h.pos.set(560,70,480); if(h.vel) h.vel.set(0,0,0); for(let i=0;i<90;i++){ quiet(); h.pos.set(560,70,480); h.vel.set(0,0,0); h.hp=100; step(1); }
  const dir=cam.getWorldDirection(new V()), st=cam.position.clone().addScaledVector(dir,20), tgt=st.clone().addScaledVector(dir,T.rayWorld(st,dir,700).t);
  globalThis.__RAY=null; const n=T.bullets.length; T.mouse.down=true; Math.random=()=>.5; for(let i=0;i<8;i++){ quiet(); h.pos.set(560,70,480); h.vel.set(0,0,0); step(1); } Math.random=rnd; T.mouse.down=false; const b=T.bullets.slice(n).find(b=>b.owner===h&&!b.rk);
  if(!b) chk('helicóptero atira',false,T.LIVE.mode[0]+' alive '+h.alive+' fire '+(h.in&&h.in.fire)+' n '+(T.bullets.length-n)+' '+T.R.phase); else { const d=b.vel.clone().sub(h.vel).normalize(), to=tgt.clone().sub(b.pos); const al=to.dot(d), miss=Math.sqrt(Math.max(0,to.lengthSq()-al*al)); chk('metralhadora do helicóptero passa na mira',Math.atan2(miss,al)<.012,(Math.atan2(miss,al)*57.3).toFixed(2)+'° a '+al.toFixed(0)+' m'); } }
console.log('OK',ok,'· falhas',bad,'· erros',errs.length,JSON.stringify([...new Set(errs)].slice(0,3)));
