// PAREDES INVISÍVEIS: todo colisor que barra o boneco precisa ter desenho na frente dele
const MODE=process.env.MODE||'apg'; if(MODE==='apg') process.env.APG='1'; const {T,step}=require('./run_real.js'); const V=T.THREE.Vector3;
T.newMatch('A',MODE==='apg'?undefined:'chao'); step(5); T.startRound(); step(20);
if(process.env.BOOM){ if(MODE==='apg'){ for(const s of T.APGS) T.explode(T.sitePos(s),null,1); T.siteBoomAll(); } step(60*14); }
const pts=[], G=new Map(), K=(x,z)=>Math.floor(x/8)*8192+Math.floor(z/8); const boxes=[];
for(const o of T.COL){ if(o.dyn||o.house&&!o.house.alive) continue; const cx=o.x, cz=o.z; let hx=o.hx, hz=o.hz, c=1, s=0; if(o.ob){ hx=o.ob.hx; hz=o.ob.hz; c=o.ob.c; s=o.ob.s; }
  const gy=Math.max(o.y0, T.mGroundY(cx+(hx+1.5), cz, o.y0+1)-.4); if(o.y1-gy<=2.4||o.y0>gy+5) continue; const B={o,pts:[],gy}; boxes.push(B);
  const ys=[gy+1.2, Math.min(o.y1-.3,gy+3.6)];
  const add=(lx,lz)=>{ const x=cx+(o.ob?lx*c+lz*s:lx), z=cz+(o.ob?-lx*s+lz*c:lz); for(const y of ys){ const p={x,y,z,ok:false,hi:y>gy+2}; B.pts.push(p); pts.push(p); const k=K(x,z); let L=G.get(k); if(!L) G.set(k,L=[]); L.push(p); } };
  if(o.r){ const n=Math.max(8,Math.round(o.r*6.28/1.5)); for(let i=0;i<n;i++) add(Math.cos(i/n*6.283)*o.r,Math.sin(i/n*6.283)*o.r); }
  else { for(let x=-hx;x<=hx+.01;x+=Math.min(1.5,hx*2)){ add(x,-hz); add(x,hz); } for(let z=-hz+1.5;z<hz-.5;z+=1.5){ add(-hx,z); add(hx,z); } } }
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
const frac=(B,h)=>{ const L=B.pts.filter(p=>p.hi===h); return L.length?L.filter(p=>!p.ok).length/L.length:0; }; const bad=boxes.map(B=>({B,lo:frac(B,false),hi:frac(B,true),f:Math.max(frac(B,false),frac(B,true))})).filter(r=>r.f>.34).sort((a,b)=>b.f*(b.B.o.hx+b.B.o.hz)-a.f*(a.B.o.hx+a.B.o.hz));
console.log(MODE,'colisores',boxes.length,'triângulos',nt,'sem desenho',bad.length);
const sum={}; for(const {B,lo,hi} of bad){ const k=Object.keys(B.o).filter(k=>!['x','z','hx','hz','y0','y1','rs','vq'].includes(k)).join()+(lo>.34?' BAIXO':' só alto'); sum[k]=(sum[k]||0)+1; } console.log(sum); for(const {B,lo,hi} of bad.filter(r=>r.lo>.34).slice(0,+(process.env.N||40))){ const o=B.o; console.log((lo*100|0)+'/'+(hi*100|0),(o.x).toFixed(1),(o.z).toFixed(1),'meia',o.hx.toFixed(1),o.hz.toFixed(1),'y',o.y0.toFixed(1),o.y1.toFixed(1),Object.keys(o).filter(k=>!['x','z','hx','hz','y0','y1','rs','vq'].includes(k)).join(), o.tree?'árvore':o.house?'casa':''); }
