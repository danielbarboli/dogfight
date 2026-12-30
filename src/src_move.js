/* ================= MOVIMENTO E COLISÃO DO SOLDADO =================
   O corpo é um cilindro contra caixas (que podem estar giradas), troncos e laterais de rampa. Ele desliza na parede em vez de travar,
   sobe degrau de forma contínua e passa por cima de mureta, caixa, carro, muro e contêiner (salto de apoio ou escalada). */
const BODY_R=1.75*PSC, BODY_H=M(1.8), VLOW=4.7*PSC, VMAX=8.4*PSC;
const MGR={n:-1,m:new Map()}, MHIT={nx:0,nz:0,d:0}, MWALL={o:null,nx:0,nz:0,top:0,th:0};
function mvNear(x,z){ if(MGR.n!==COL.length){ MGR.n=COL.length; MGR.m.clear(); for(const o of COL){ if(o.dyn) continue; const p=2.6, x0=Math.floor((o.x-o.hx-p)/20),x1=Math.floor((o.x+o.hx+p)/20),z0=Math.floor((o.z-o.hz-p)/20),z1=Math.floor((o.z+o.hz+p)/20); for(let i=x0;i<=x1;i++) for(let j=z0;j<=z1;j++){ const k=i*8192+j; let L=MGR.m.get(k); if(!L) MGR.m.set(k,L=[]); L.push(o); } } } return MGR.m.get(Math.floor(x/20)*8192+Math.floor(z/20)); }
/* círculo contra retângulo girado: devolve normal e quanto entrou */
function mvBox(x,z,r,o){ let dx=x-o.x, dz=z-o.z, c=1, s=0, hx=o.hx, hz=o.hz; if(o.r){ const l=Math.hypot(dx,dz), d=o.r+r-l; if(d<=0) return false; MHIT.nx=l>1e-4?dx/l:1; MHIT.nz=l>1e-4?dz/l:0; MHIT.d=d; return true; }
  if(o.ob){ c=o.ob.c; s=o.ob.s; hx=o.ob.hx; hz=o.ob.hz; } const lx=dx*c-dz*s, lz=dx*s+dz*c, qx=clamp(lx,-hx,hx), qz=clamp(lz,-hz,hz); let nx=lx-qx, nz=lz-qz, d2=nx*nx+nz*nz, d;
  if(d2>1e-8){ if(d2>=r*r) return false; const l=Math.sqrt(d2); nx/=l; nz/=l; d=r-l; } else { const px=hx-Math.abs(lx), pz=hz-Math.abs(lz); if(px<pz){ nx=Math.sign(lx||1); nz=0; d=px+r; } else { nx=0; nz=Math.sign(lz||1); d=pz+r; } }
  MHIT.nx=nx*c+nz*s; MHIT.nz=-nx*s+nz*c; MHIT.d=d; return true; }
const rampH=(r,x,z)=>r.y0+(r.y1-r.y0)*clamp((r.ax==='x'?(x-r.x)*r.sgn+r.hx:(z-r.z)*r.sgn+r.hz)/(r.ax==='x'?r.hx*2:r.hz*2),0,1);
function mvSolid(o,feet){ return !(o.house&&!o.house.alive)&&o.y1>feet+STEPUP&&o.y0<feet+BODY_H; }
function mvPush(f,r){ let hit=false; const feet=f.pos.y; for(let it=0;it<3;it++){ let any=false; const L=mvNear(f.pos.x,f.pos.z);
    const one=(o,top)=>{ if(!mvBox(f.pos.x,f.pos.z,o.house&&wOpen(o.house)?Math.min(r,1.3):r,o)) return; const {nx,nz,d}=MHIT; f.pos.x+=nx*d; f.pos.z+=nz*d; const vn=f.vel.x*nx+f.vel.z*nz; if(vn<0){ f.vel.x-=vn*nx; f.vel.z-=vn*nz; } any=hit=true; if(!MWALL.o||top<MWALL.top||MWALL.o===o){ MWALL.o=o; MWALL.nx=nx; MWALL.nz=nz; MWALL.top=top; } };
    if(L) for(let i=0;i<L.length;i++){ const o=L[i]; if(!mvSolid(o,feet)) continue; if(wOpen(o.house)){ if(!o.sub) for(const c of o.house.W.C){ if(c.st||!c.wall) continue; const b=cellBox(c); if(b.y1>feet+1.6&&b.y0<feet+4&&mvBox(f.pos.x,f.pos.z,Math.min(r,1.3),b)){ one({x:b.x,z:b.z,hx:b.hx,hz:b.hz,house:o.house},o.y1); } } } else one(o,o.y1); }
    for(let i=0;i<DYN.length;i++){ const o=DYN[i].col; if(o&&o.y1>-1e8&&Math.abs(o.x-f.pos.x)<9&&Math.abs(o.z-f.pos.z)<9&&mvSolid(o,feet)) one(o,o.y1); }
    for(let i=0;i<RAMPS.length;i++){ const o=RAMPS[i]; if(Math.abs(f.pos.x-o.x)>o.hx+r||Math.abs(f.pos.z-o.z)>o.hz+r) continue; const cx=clamp(f.pos.x,o.x-o.hx,o.x+o.hx), cz=clamp(f.pos.z,o.z-o.hz,o.z+o.hz), h=rampH(o,cx,cz); if(h<=feet+STEPUP) continue; // lateral da rampa é barranco: empurra para fora pelo lado mais perto (nunca pela ponta baixa)
      const X=o.ax==='x', a=X?f.pos.z-o.z:f.pos.x-o.x, ha=X?o.hz:o.hx, b=(X?f.pos.x-o.x:f.pos.z-o.z)*o.sgn, hb=X?o.hx:o.hz, d1=ha+r-Math.abs(a), d2=hb+r-b; let nx=0,nz=0,d; if(d1<=d2){ d=d1; if(X) nz=Math.sign(a||1); else nx=Math.sign(a||1); } else { d=d2; if(X) nx=o.sgn; else nz=o.sgn; } if(d<=0) continue; f.pos.x+=nx*d; f.pos.z+=nz*d; const vn=f.vel.x*nx+f.vel.z*nz; if(vn<0){ f.vel.x-=vn*nx; f.vel.z-=vn*nz; } any=hit=true; if(!MWALL.o||h<MWALL.top){ MWALL.o=o; MWALL.nx=nx; MWALL.nz=nz; MWALL.top=h; } }
    if(!any) break; } return hit; }
function mvHead(x,z,y,r){ const L=mvNear(x,z); if(L) for(const o of L){ if(o.house&&!o.house.alive) continue; if(o.y0<y+BODY_H-.3&&o.y1>y+STEPUP&&mvBox(x,z,r,o)) return true; } for(const b of DYN){ const o=b.col; if(o&&o.y1>y+STEPUP&&o.y0<y+BODY_H-.3&&Math.abs(o.x-x)<9&&Math.abs(o.z-z)<9&&mvBox(x,z,r,o)) return true; } return false; }
/* tenta passar por cima do que está na frente */
function mvVault(f,ix,iz,max){ const W=MWALL, feet=f.pos.y; if(W.o&&W.o.house&&W.o.house.rf&&!W.o.sub&&!W.o.house.tower){ const t=roofAt(f.pos.x-W.nx*(BODY_R+1),f.pos.z-W.nz*(BODY_R+1),feet+max); if(t>feet+1) W.top=t; else return false; } const h=W.top-feet; if(!W.o||W.o.r||W.o.house&&(W.o.house.tower||!W.o.house.rf||W.o.sub)||h<=STEPUP||h>max||f.vt||f.legsCut||time-(f.vtE||-9)<.12) return false; const dn=-(ix*W.nx+iz*W.nz); if(dn<.45) return false;
  const nx=-W.nx, nz=-W.nz, tx=f.pos.x+nx*(BODY_R+1.0), tz=f.pos.z+nz*(BODY_R+1.0), top=mGroundY(tx,tz,W.top);
  /* toco de parede de prédio caído: tem altura mas não tem piso em cima. Passa por cima e desce do outro lado (antes o boneco ficava preso de frente para ele) */
  if(W.o.stub&&top<W.top-1.2){ for(let k=2.4;k<=9;k+=.5){ const x=f.pos.x+nx*(BODY_R+k), z=f.pos.z+nz*(BODY_R+k), g=mGroundY(x,z,W.top+.2); if(mvHead(x,z,W.top,BODY_R*.8)) return false; /* tem coisa mais alta que o toco no caminho: não atravessa */ if(g>W.top+.2||mvHead(x,z,g,BODY_R*.8)) continue; f.vt={t:0,T:.34+h*.06+k*.02,x0:f.pos.x,z0:f.pos.z,y0:feet,top:W.top,x1:x,z1:z,end:[x,z,g],nx,nz,h,low:true,wx:f.pos.x+nx*BODY_R,wz:f.pos.z+nz*BODY_R}; f.vy=0; return true; } return false; }
  if(Math.abs(top-W.top)>1.2) return false; if(mvHead(tx,tz,top,.7)) return false;
  // mureta fina: passa direto para o outro lado
  let end=null; if(h<=VLOW+1.2){ for(let k=2.6;k<=5.2;k+=.5){ const x=f.pos.x+nx*(BODY_R+k), z=f.pos.z+nz*(BODY_R+k), g=mGroundY(x,z,W.top+.2); if(g<W.top-1.6){ const x2=x+nx*1.3, z2=z+nz*1.3; if(!mvHead(x2,z2,Math.max(g,W.top-2.4),BODY_R*.8)) end=[x2,z2,g]; break; } } }
  const low=h<=VLOW, T=end&&low?.44:low?.40:.30+h*.062; f.vt={t:0,T,x0:f.pos.x,z0:f.pos.z,y0:feet,top,x1:tx,z1:tz,end:low?end:null,nx,nz,h,low,wx:f.pos.x+nx*BODY_R,wz:f.pos.z+nz*BODY_R}; f.vy=0; f.reloadT=f.reloadT; if(AC&&!muted){ const a=f.isPlayer?.12:Math.min(.12,att(f.pos)*.6); if(a>.015){ noise(a,.12,380,1,'lowpass',140); noise(a*.5,.22,1400,.9,'bandpass',500); } } return true; }
function mvVaultStep(f,dt){ const V=f.vt; V.t+=dt; const u=Math.min(1,V.t/V.T), e=u*u*(3-2*u);
  if(V.end){ const [x,z]=V.end, k=u; f.pos.x=V.x0+(x-V.x0)*k; f.pos.z=V.z0+(z-V.z0)*k; const up=Math.min(1,u/.42), dn=Math.max(0,(u-.62)/.38); f.pos.y=V.y0+(V.top+.15-V.y0)*Math.sin(up*Math.PI/2)-dn*dn*1.6; }
  else { const up=Math.min(1,u/.66), fw=clamp((u-.42)/.58,0,1), uy=1-Math.pow(1-up,V.low?2:1.5); f.pos.y=V.y0+(V.top+.05-V.y0)*uy; const q=fw*fw*(3-2*fw); const bk=.75*Math.sin(Math.min(1,u/.5)*Math.PI)*(u<.5?1:0); f.pos.x=V.x0+(V.x1-V.x0)*q-V.nx*bk; f.pos.z=V.z0+(V.z1-V.z0)*q-V.nz*bk; }
  const wy=Math.atan2(V.nx,V.nz); if(!f.isPlayer||!(mouse.down||mouse.right)) f.yaw+=clamp(angTo(wy-f.yaw),-14*dt,14*dt); f.walk+=dt*9;
  if(u>=1){ f.vt=null; f.vtE=time; const s=V.low?17:9; f.vel.set(V.nx*s,0,V.nz*s); f.vy=V.end?-6:0; f.vy0=0; f.grounded2=!V.end; f.lastG=time; if(!V.end){ f.pos.y=V.top; mvPush(f,BODY_R); } if(f.an) f.an.land=.35; } else { f.vel.set((V.x1-V.x0)/V.T*.8,0,(V.z1-V.z0)/V.T*.8); f.grounded2=false; } }
/* mãos na borda enquanto sobe */
function vaultArms(F){ const V=F.vt, A=F.arms; const lx=V.nz, lz=-V.nx, y=V.top+.1; _g1.set(V.wx-lx*1.1+V.nx*.5,y,V.wz-lz*1.1+V.nz*.5); _g2.set(V.wx+lx*1.1+V.nx*.5,y,V.wz+lz*1.1+V.nz*.5); reachArm(A.R,_g1,_g3.set(0,-1,0)); reachArm(A.L,_g2,_g3.set(0,-1,0)); }
/* um quadro de deslocamento no chão/ar */
function mvStep(f,wx,wz,sp,dt){ const live=R.stage==='live', gr=f.grounded2||f.grounded(), tx=wx*sp, tz=wz*sp, dx=tx-f.vel.x, dz=tz-f.vel.z, l=Math.hypot(dx,dz); if(f.kbT>0) f.kbT-=dt;
  // aceleração constante: arranca e freia firme, vira sem patinar; no ar controla pouco
  const mov=Math.abs(wx)+Math.abs(wz)>.05, a=f.kbT>0?18:f.mvA||(!gr?46:mov?(live?150:90):170), k=l>1e-4?Math.min(1,a*dt/l):0; f.vel.x+=dx*k; f.vel.z+=dz*k;
  f.vy-=(f.mvG||42)*dt; const sv=Math.hypot(f.vel.x,f.vel.z), n=Math.max(1,Math.ceil(sv*dt/.8)), h=dt/n; MWALL.o=null; let hit=false;
  for(let i=0;i<n;i++){ f.pos.x+=f.vel.x*h; f.pos.z+=f.vel.z*h; if(COL.length&&!f.deck&&!f.sea) hit=mvPush(f,f.civ?1.2:BODY_R)||hit; }
  f.pos.y+=f.vy*dt; const gy=f.sea?-99:mGroundY(f.pos.x,f.pos.z,f.pos.y), was=f.grounded2;
  if(f.pos.y<gy){ if(f.vy<-26&&!f.civ){ const d=Math.min(42,(-f.vy-26)*1.4); f.hp-=d; if(f.isPlayer&&d>4){ shake+=.3; alertMsg('QUEDA!'); } if(f.hp<=0){ f.die(null,'queda'); return false; } }
    // degrau: sobe rápido mas contínuo, sem teleporte
    const up=gy-f.pos.y; f.pos.y=was&&up>.12&&up<=STEPUP+.1?Math.min(gy,f.pos.y+Math.max(up*Math.min(1,dt*17),dt*7)):gy; f.stp=f.pos.y<gy-.02; f.vy=0; }
  else { f.stp=false; if(was&&f.vy<=0&&f.pos.y-gy<1.7&&!(f.kbT>0)){ const dn=f.pos.y-gy; f.pos.y=dn<.05?gy:Math.max(gy,f.pos.y-Math.max(dn*Math.min(1,dt*20),dt*9)); f.vy=0; f.stp=f.pos.y>gy+.02; } }
  f.grounded2=f.stp||f.pos.y<=gy+.03;
  /* caindo ao lado de muro ou poste: a altura muda depois do empurrão, então ele passava um quadro com o corpo dentro da peça */
  if(!f.grounded2&&f.vy<-4&&COL.length&&!f.deck&&!f.sea) mvPush(f,f.civ?1.2:BODY_R);
  if(hit&&live&&!f.civ&&!f.planting&&!f.defusing&&MWALL.o&&mov){ f.psh=(f.psh||0)+dt; const h2=MWALL.top-f.pos.y, pl=f.isPlayer&&!f.botCtl, need=pl?(h2<=VLOW?.03:.14):h2<=VLOW?.12:.45; if(!f.in.crouch&&!(pl&&f.in.walk)&&f.psh>need&&mvVault(f,wx,wz,pl?VMAX:7.7)) f.psh=0; } else f.psh=0;
  return true; }
