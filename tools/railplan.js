// traça o anel do trem: caminho mais curto que o terreno aguenta sem passar da rampa do trem.
// Se a rampa do chão nunca passa do limite, o trilho pode seguir o chão — é isso que tira as pontes.
const {T}=require('../tests/run_real.js'); const fs=require('fs');
T.TRL.y=null;                                   // planeja no terreno cru, sem o corte do trilho atual
const CITY=T.CITY, ALTO=T.ALTO, BASEA=T.BASEA;
const C=20, X0=-760, X1=1620, Z0=-180, Z1=1540;
const NX=Math.round((X1-X0)/C)+1, NZ=Math.round((Z1-Z0)/C)+1, N=NX*NZ;
const gx=i=>X0+i*C, gz=j=>Z0+j*C, id=(i,j)=>j*NX+i, cell=(x,z)=>[Math.round((x-X0)/C),Math.round((z-Z0)/C)];
const h0=new Float32Array(N), hs=new Float32Array(N), rd=new Float32Array(N);
for(let j=0;j<NZ;j++) for(let i=0;i<NX;i++){ h0[id(i,j)]=T.rawH(gx(i),gz(j)); rd[id(i,j)]=T.roadNear(gx(i),gz(j)).d; }
for(let j=0;j<NZ;j++) for(let i=0;i<NX;i++){ let s=0,n=0; for(let b=-2;b<=2;b++) for(let a=-2;a<=2;a++){ const u=i+a,v=j+b; if(u<0||v<0||u>=NX||v>=NZ) continue; s+=h0[id(u,v)]; n++; } hs[id(i,j)]=s/n; }
const GMAX=+(process.env.G||0.095), OPEN=[[-345,1215,150],[60,1268,130],[840,330,70],[1450,334,70]];
function blocked(i,j){ const x=gx(i), z=gz(j), h=h0[id(i,j)];
  for(const o of OPEN) if(Math.hypot(x-o[0],z-o[1])<o[2]) return h<1.6;
  if(h<1.6) return true;
  if(Math.hypot(x-CITY.x,z-CITY.z)<300||Math.hypot(x-ALTO.x,z-ALTO.z)<250) return true;
  if(Math.abs(x-BASEA.x)<BASEA.hx+40&&Math.abs(z-BASEA.z)<BASEA.hz+40) return true;
  if(rd[id(i,j)]<28) return true; return false; }
function astar(a,b,avoid){ const g=new Float32Array(N).fill(1e18), f=new Float32Array(N).fill(1e18), pv=new Int32Array(N).fill(-1), seen=new Uint8Array(N), inq=new Uint8Array(N);
  const hx=(i,j)=>Math.hypot((i-b[0])*C,(j-b[1])*C), s=id(a[0],a[1]), e=id(b[0],b[1]); g[s]=0; f[s]=hx(a[0],a[1]); const Q=[s]; inq[s]=1;
  while(Q.length){ let q=0; for(let k=1;k<Q.length;k++) if(f[Q[k]]<f[Q[q]]) q=k; const cur=Q.splice(q,1)[0]; inq[cur]=0; if(cur===e) break; if(seen[cur]) continue; seen[cur]=1;
    const ci=cur%NX, cj=(cur/NX)|0;
    for(let dj=-2;dj<=2;dj++) for(let di=-2;di<=2;di++){ if((!di&&!dj)||(Math.abs(di)===2&&Math.abs(dj)===2)||(Math.abs(di)===2&&!dj)||(!di&&Math.abs(dj)===2)) continue;
      const ni=ci+di, nj=cj+dj; if(ni<0||nj<0||ni>=NX||nj>=NZ) continue; const nk=id(ni,nj); if(seen[nk]||(blocked(ni,nj)&&nk!==e)) continue;
      const d=Math.hypot(di*C,dj*C), dh=Math.abs(hs[nk]-hs[cur])/d; if(dh>GMAX) continue;        /* ladeira que o trem não sobe */
      let k=1+Math.max(0,dh-GMAX*.6)*4; const r=rd[nk]; if(r<80) k+=(80-r)/80*1.2;
      if(avoid&&avoid[nk]) k+=avoid[nk];
      const ng=g[cur]+d*k; if(ng>=g[nk]) continue; g[nk]=ng; pv[nk]=cur; f[nk]=ng+hx(ni,nj); if(!inq[nk]){ Q.push(nk); inq[nk]=1; } } }
  if(pv[e]<0) return null; const P=[]; for(let k=e;k>=0;k=pv[k]) P.push([gx(k%NX),gz((k/NX)|0)]); return P.reverse(); }
/* alisa o traçado sem deixar a rampa estourar */
function smooth(P,n){ for(let it=0;it<n;it++){ const Q=P.map(p=>p.slice()); for(let i=1;i<P.length-1;i++){ const x=(P[i-1][0]+P[i+1][0]+P[i][0]*2)/4, z=(P[i-1][1]+P[i+1][1]+P[i][1]*2)/4;
      const a=T.rawH(x,z), b=T.rawH(P[i-1][0],P[i-1][1]), d=Math.hypot(x-P[i-1][0],z-P[i-1][1])||1; if(Math.abs(a-b)/d<GMAX*1.25&&a>1.6) Q[i]=[x,z]; } P=Q; } return P; }
function dp(P,tol){ if(P.length<3) return P; let bi=0,bd=0; const a=P[0], b=P[P.length-1], dx=b[0]-a[0], dz=b[1]-a[1], L=Math.hypot(dx,dz)||1;
  for(let i=1;i<P.length-1;i++){ const d=Math.abs((P[i][0]-a[0])*dz-(P[i][1]-a[1])*dx)/L; if(d>bd){ bd=d; bi=i; } }
  if(bd<=tol) return [a,b]; return dp(P.slice(0,bi+1),tol).slice(0,-1).concat(dp(P.slice(bi),tol)); }
const R=p=>[Math.round(p[0]),Math.round(p[1])];
const t0=Date.now();
if(process.env.LEG){ const g=process.env.LEG.split(',').map(Number); const pp=astar(cell(g[0],g[1]),cell(g[2],g[3]));
  if(!pp){ console.log('sem caminho para',process.env.LEG,'com rampa',GMAX); process.exit(1); }
  const Q=dp(smooth(pp,40),11).map(R); let L=0,gm=0; for(let i=1;i<Q.length;i++){ const d=Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]); L+=d; gm=Math.max(gm,Math.abs(T.rawH(Q[i][0],Q[i][1])-T.rawH(Q[i-1][0],Q[i-1][1]))/d); }
  console.log('trecho',Q.length,'pontos,',L.toFixed(0),'m, rampa do chão máx',(gm*100).toFixed(1)+'%'); console.log(JSON.stringify(Q)); process.exit(0); }
const pw=astar(cell(840,330),cell(-345,1215)); if(!pw) { console.log('sem caminho oeste com rampa',GMAX); process.exit(1); }
const av=new Float32Array(N); for(const p of pw){ const [i,j]=cell(p[0],p[1]); for(let b=-8;b<=8;b++) for(let a=-8;a<=8;a++){ const u=i+a,v=j+b; if(u<0||v<0||u>=NX||v>=NZ) continue; const d=Math.hypot(a,b)*C; if(d<170) av[id(u,v)]=Math.max(av[id(u,v)],(1-d/170)*6); } }
const pe=astar(cell(60,1268),cell(1450,334),av); if(!pe){ console.log('sem caminho leste'); process.exit(1); }
const W=dp(smooth(pw,60),11).map(R), E=dp(smooth(pe,60),11).map(R);
const st=(P,nm)=>{ let L=0,g=0; for(let i=1;i<P.length;i++){ const d=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]); L+=d; g=Math.max(g,Math.abs(T.rawH(P[i][0],P[i][1])-T.rawH(P[i-1][0],P[i-1][1]))/d); }
  console.log(nm,P.length,'pontos,',L.toFixed(0),'m, rampa do chão máx',(g*100).toFixed(1)+'%'); };
console.log('A* em',((Date.now()-t0)/1000).toFixed(1),'s, rampa limite',(GMAX*100).toFixed(1)+'%'); st(W,'oeste'); st(E,'leste');
console.log('OESTE='+JSON.stringify(W)); console.log('LESTE='+JSON.stringify(E));
fs.writeFileSync(process.argv[2]||'/tmp/rail.json',JSON.stringify({west:W,east:E,rawW:pw.map(R),rawE:pe.map(R)}));
process.exit(0);
