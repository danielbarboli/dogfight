// PAREDES INVISÍVEIS: todo colisor que barra o boneco precisa ter desenho na frente dele
const MODE=process.env.MODE||'apg'; if(MODE==='apg') process.env.APG='1'; const {T,step,key}=require('./run_real.js'); const V=T.THREE.Vector3;
T.newMatch('A',MODE==='apg'?undefined:'chao'); step(5); T.startRound(); step(20);
const RUNS=+(process.env.RUNS||2500), rnd=(()=>{let a=7;return()=>(a=(a*16807)%2147483647)/2147483647;})(); const F=T.fighters[0]; T.planes.forEach((p,i)=>{ if(i) T.LIVE.bd[i]=1e9; });
const far=()=>T.fighters.forEach((f,i)=>{ if(i){ f.hp=100; if(T.LIVE.mode[i]==='chao') f.pos.set(2600,14,-240); } });
T.setMode(0,'chao',{pos:new V(520,14.3,560)}); step(3);
const zones= MODE==='apg'?[[1130,250,230],[1130,250,230],[-230,1130,200],[-230,1130,200],[565,525,190],[565,525,190]]:[[1130,250,246]];
const R=T.ROAD; const block=[]; let tried=0;
for(let n=0;n<RUNS;n++){ let x,z,y; if(MODE==='apg'&&n%7===0){ const p=R.P[(rnd()*R.P.length)|0]; x=p.x+(rnd()-.5)*10; z=p.z+(rnd()-.5)*10; y=p.y; } else { const Z=zones[(rnd()*zones.length)|0], a=rnd()*6.283, r=Math.sqrt(rnd())*Z[2]; x=Z[0]+Math.cos(a)*r; z=Z[1]+Math.sin(a)*r; y=T.ZY(x); }
  const g=T.mGroundY(x,z,y+1); F.pos.set(x,g,z); F.vel.set(0,0,0); F.vy=0; F.dn=F.gu=null; F.hp=100; F.ld=F.zp=null; const yaw=rnd()*6.283; T.TPC.yaw=yaw; T.TPC.init=F.g; F.yaw=yaw; if(!F.alive||T.LIVE.mode[0]!=='chao'){ T.setMode(0,'chao',{pos:F.pos.clone()}); }
  far(); step(1); const sx=F.pos.x, sz=F.pos.z; if(Math.hypot(sx-x,sz-z)>3) continue; // começou dentro de algo
  key('KeyW'); for(let i=0;i<22;i++){ far(); T.TPC.yaw=yaw; step(1); } const m1=Math.hypot(F.pos.x-sx,F.pos.z-sz), px=F.pos.x, pz=F.pos.z; for(let i=0;i<14;i++){ far(); T.TPC.yaw=yaw; step(1); } const m2=(F.pos.x-px)*Math.sin(yaw)+(F.pos.z-pz)*Math.cos(yaw); key('KeyW',false); tried++;
  if(m2<.8&&F.alive&&!F.dn&&!F.gu) block.push({x:F.pos.x,y:F.pos.y,z:F.pos.z,yaw,m1}); }
const pts=[], G=new Map(), K=(x,z)=>Math.floor(x/8)*8192+Math.floor(z/8);
for(const b of block){ b.pts=[]; for(const d of [1.2,2.2]) for(const side of [-.6,.6]) for(const h of [1,2.6,4.2]){ const p={x:b.x+Math.sin(b.yaw)*d+Math.cos(b.yaw)*side,y:b.y+h,z:b.z+Math.cos(b.yaw)*d-Math.sin(b.yaw)*side,ok:false}; b.pts.push(p); pts.push(p); const k=K(p.x,p.z); let L=G.get(k); if(!L) G.set(k,L=[]); L.push(p); } }
const TOL=+(process.env.TOL||1.3);
function distTri(p,a,b,c){ const t=new T.THREE.Triangle(a,b,c), q=new V(); t.closestPointToPoint(p,q); return q.distanceTo(p); }
const A=new V(), Bv=new V(), Cv=new V(), PV=new V(), tri=new T.THREE.Triangle(), Q=new V(), M=new T.THREE.Matrix4();
T.scene.updateMatrixWorld(true);
const skip=new Set(); for(const L of [T.fighters,T.civs,T.GUARDS]) for(const f of L) if(f.g) f.g.traverse(o=>skip.add(o));
let nt=0; T.scene.traverse(m=>{ if(!m.isMesh||skip.has(m)) return; for(let q=m;q;q=q.parent) if(!q.visible) return; const mat=Array.isArray(m.material)?m.material[0]:m.material; if(!mat||mat.visible===false||mat.opacity<.15&&mat.transparent) return; const g=m.geometry, P=g.attributes.position; if(!P) return; const I=g.index; const n=(I?I.count:P.count)/3|0;
  const inst=m.isInstancedMesh?m.count:1; for(let k=0;k<inst;k++){ if(m.isInstancedMesh){ m.getMatrixAt(k,M); M.premultiply(m.matrixWorld); } else M.copy(m.matrixWorld);
    for(let i=0;i<n;i++){ const ia=I?I.getX(i*3):i*3, ib=I?I.getX(i*3+1):i*3+1, ic=I?I.getX(i*3+2):i*3+2; A.fromBufferAttribute(P,ia).applyMatrix4(M); Bv.fromBufferAttribute(P,ib).applyMatrix4(M); Cv.fromBufferAttribute(P,ic).applyMatrix4(M); nt++;
      const x0=Math.min(A.x,Bv.x,Cv.x)-TOL, x1=Math.max(A.x,Bv.x,Cv.x)+TOL, z0=Math.min(A.z,Bv.z,Cv.z)-TOL, z1=Math.max(A.z,Bv.z,Cv.z)+TOL, y0=Math.min(A.y,Bv.y,Cv.y)-TOL, y1=Math.max(A.y,Bv.y,Cv.y)+TOL; if(x1-x0>400||z1-z0>400) continue;
      for(let ix=Math.floor(x0/8);ix<=Math.floor(x1/8);ix++) for(let iz=Math.floor(z0/8);iz<=Math.floor(z1/8);iz++){ const L=G.get(ix*8192+iz); if(!L) continue; for(const p of L){ if(p.ok||p.x<x0||p.x>x1||p.z<z0||p.z>z1||p.y<y0||p.y>y1) continue; PV.set(p.x,p.y,p.z); tri.set(A,Bv,Cv); tri.closestPointToPoint(PV,Q); if(Q.distanceToSquared(PV)<TOL*TOL) p.ok=true; } } } } });
const frac=(B,h)=>{ const L=B.pts.filter(p=>p.hi===h); return L.length?L.filter(p=>!p.ok).length/L.length:0; }; const inv=block.filter(b=>!b.pts.some(p=>p.ok)&&T.terrainH(b.x+Math.sin(b.yaw)*3,b.z+Math.cos(b.yaw)*3)<b.y+1.5);
console.log(MODE,'corridas',tried,'travadas',block.length,'travadas sem nada na frente',inv.length);
/* mapa de TODAS as travadas, não só as sem desenho na frente: diz se as travadas estão espalhadas (defeito de movimentação)
   ou concentradas em poucos pontos (defeito de disposição, que se conserta movendo o objeto) */
{ const M=new Map(); for(const b of block){ const k=Math.round(b.x/10)*10+','+Math.round(b.z/10)*10; if(!M.has(k)) M.set(k,0); M.set(k,M.get(k)+1); }
  const L=[...M].sort((a,b)=>b[1]-a[1]); const top=L.slice(0,10), soma=top.reduce((a,b)=>a+b[1],0);
  console.log('MAPA travadas em '+M.size+' pontos distintos; as 10 piores somam '+soma+' de '+block.length+' ('+Math.round(soma/Math.max(1,block.length)*100)+'%)');
  const cnt=(L,x,z)=>L?L.filter(o=>Math.abs(x-(o.x||0))<6&&Math.abs(z-(o.z||0))<6).length:0;
  for(const [k,n] of top){ const [x,z]=k.split(',').map(Number); const g=T.terrainH(x,z);
    let mx=0; for(const [dx,dz] of [[2,0],[-2,0],[0,2],[0,-2]]) mx=Math.max(mx,Math.abs(T.terrainH(x+dx,z+dz)-g));
    const dyn=T.DYN?T.DYN.filter(o=>o.p&&Math.abs(x-o.p.x)<6&&Math.abs(z-o.p.z)<6).length:0;
    const casa=T.city&&T.city.houses?T.city.houses.filter(h=>h.alive&&h.hx&&Math.abs(x-(T.CITY.x+h.x))<h.hx+6&&Math.abs(z-(T.CITY.z+h.z))<h.hz+6).length:0;
    console.log('MAPA  '+String(n).padStart(3)+'x em '+k+'  COL '+cnt(T.COL,x,z)+' PLAT '+cnt(T.PLAT,x,z)+' XCOL '+cnt(T.XCOL,x,z)+' corpos '+dyn+' casas '+casa+'  altura '+g.toFixed(1)+' desnivel '+mx.toFixed(2)); } }
const C=new Map(); for(const b of inv){ const k=Math.round(b.x/12)+','+Math.round(b.z/12); if(!C.has(k)) C.set(k,[]); C.get(k).push(b); }
for(const [k,L] of [...C].sort((a,b)=>b[1].length-a[1].length).slice(0,25)){ const b=L[0], ax=b.x+Math.sin(b.yaw)*1.6, az=b.z+Math.cos(b.yaw)*1.6; const hit=T.COL.filter(o=>Math.abs(ax-o.x)<o.hx+1.2&&Math.abs(az-o.z)<o.hz+1.2&&o.y1>b.y+2.4&&o.y0<b.y+6).map(o=>(o.house?'casa':o.dyn?'dinâmico':o.tree?'árvore':o.wl?'muro':o.rail?'rail':'fixo')+' '+o.hx.toFixed(1)+'x'+o.hz.toFixed(1)+' y'+(o.y0-b.y).toFixed(1)+'..'+(o.y1-b.y).toFixed(1)); console.log(L.length+'x',b.x.toFixed(0),b.y.toFixed(1),b.z.toFixed(0),'dir',b.yaw.toFixed(1),hit.slice(0,3).join(' | ')||'(sem colisor) chão à frente '+(T.terrainH(ax,az)-b.y).toFixed(1)); }
