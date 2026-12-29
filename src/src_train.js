/* ================= TREM: anel pela ilha, estações nas duas cidades, piso que anda junto e descarrilamento ================= */
const TRN={L:[],S:[],y:[],len:0,built:false,st:[],V:30,grp:null}, TRV=Array.from({length:8},()=>new V3()), TCAR_GAP=15, TCAR_N=5, T_FLOOR=1.55;
/* perfil: segue o chão, preso nas duas estações, rampa de no máximo 10% — onde o chão foge, vira viaduto */
function trnProfile(){ const P=TRK.P, n=P.length, S=TRN.S, G=.14; let acc=0; const ds=[]; for(let i=0;i<n;i++){ S[i]=acc; const q=P[(i+1)%n]; ds[i]=Math.hypot(q.x-P[i].x,q.z-P[i].z); acc+=ds[i]; } TRN.len=acc;
  const T=P.map(p=>Math.max(terrainH(p.x,p.z),3)), pin=[]; P.forEach((p,i)=>{ if(Math.abs(p.z-326)<6&&p.x>930&&p.x<1360) pin.push([i,CITY.y+GROUND_OFF]); else if(Math.abs(p.z-1306)<10&&p.x>-340&&p.x<-110) pin.push([i,ALTO.y+GROUND_OFF]); });
  const lo=P.map((p,i)=>{ let a=-1e9; for(const [j,h] of pin){ let d=Math.abs(S[i]-S[j]); d=Math.min(d,acc-d); a=Math.max(a,h-G*d); } return a; });
  let Y=T.map((t,i)=>Math.max(t+.3,lo[i])); for(const [i,h] of pin) Y[i]=h;
  /* envelope: sobe antes do morro em vez de cortar por dentro dele */
  for(let k=0;k<2;k++){ for(let i=1;i<2*n;i++){ const a=i%n, b=(i-1)%n; Y[a]=Math.max(Y[a],Y[b]-G*ds[b]); } for(let i=2*n-2;i>=0;i--){ const a=i%n, b=(i+1)%n; Y[a]=Math.max(Y[a],Y[b]-G*ds[a]); } }
  const fix=new Map(pin);
  for(let k=0;k<6;k++){ const Z=Y.slice(); for(let i=0;i<n;i++){ if(fix.has(i)){ Z[i]=fix.get(i); continue; } let t=0; for(let d=-10;d<=10;d++) t+=Y[(i+d+n)%n]; Z[i]=Math.max(t/21,T[i]+.2); } Y=Z; }
  for(let i=1;i<2*n;i++){ const k=i%n, b=(i-1)%n; Y[k]=Math.max(Y[k],Y[b]-G*ds[b]); } for(let i=2*n-2;i>=0;i--){ const k=i%n, b=(i+1)%n; Y[k]=Math.max(Y[k],Y[b]-G*ds[k]); } for(const [i,h] of pin) Y[i]=h;
  TRN.y=Y; TRN.T=T; }
/* ponto do trilho na distância s */
function trnAt(s,out){ const P=TRK.P, S=TRN.S, n=P.length, L=TRN.len; s=((s%L)+L)%L; let a=0, b=n-1; while(a<b){ const m=(a+b+1)>>1; if(S[m]<=s) a=m; else b=m-1; } const j=(a+1)%n, l=(j?S[j]:L)-S[a], t=l>0?(s-S[a])/l:0; return out.set(lerp(P[a].x,P[j].x,t),lerp(TRN.y[a],TRN.y[j],t),lerp(P[a].z,P[j].z,t)); }
/* junta caixas com cor própria numa malha só (poucas chamadas de desenho) */
function trnBag(){ const P=[],N=[],C=[], base=new THREE.BoxGeometry(1,1,1).toNonIndexed(), bp=base.attributes.position.array, bn=base.attributes.normal.array, m=new THREE.Matrix4(), q=new Q(), e=new THREE.Euler(0,0,0,'YXZ'), nm=new THREE.Matrix3(), v=new V3(), c=new THREE.Color();
  const add=(g,x,y,z,sx,sy,sz,col,ry,rx,rz)=>{ const gp=g?g.attributes.position.array:bp, gn=g?g.attributes.normal.array:bn; q.setFromEuler(e.set(rx||0,ry||0,rz||0)); m.compose(TRV[6].set(x,y,z),q,TRV[7].set(sx,sy,sz)); nm.getNormalMatrix(m); c.set(col); for(let i=0;i<gp.length;i+=3){ v.set(gp[i],gp[i+1],gp[i+2]).applyMatrix4(m); P.push(v.x,v.y,v.z); v.set(gn[i],gn[i+1],gn[i+2]).applyMatrix3(nm).normalize(); N.push(v.x,v.y,v.z); C.push(c.r,c.g,c.b); } };
  const tri=(a,b,d,col)=>{ const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2], wx=d[0]-a[0],wy=d[1]-a[1],wz=d[2]-a[2]; v.set(uy*wz-uz*wy,uz*wx-ux*wz,ux*wy-uy*wx).normalize(); c.set(col); for(const p of [a,b,d]){ P.push(p[0],p[1],p[2]); N.push(v.x,v.y,v.z); C.push(c.r,c.g,c.b); } };
  return { quad:(a,b,d,e,col)=>{ tri(a,b,d,col); tri(a,d,e,col); }, box:(x,y,z,sx,sy,sz,col,ry,rx,rz)=>add(null,x,y,z,sx,sy,sz,col,ry,rx,rz), geo:add, mesh:(mat,cast)=>{ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); g.computeBoundingSphere(); const o=new THREE.Mesh(g,mat); o.castShadow=cast!==false; o.receiveShadow=true; return o; } }; }
const TRM=()=>TRN.mat||(TRN.mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.18,envMapIntensity:.7}));
function trnTrack(){ const a=new V3(), b=new V3(), L=TRN.len, CH=24, BG=[]; for(let c=0;c<CH;c++) BG.push(trnBag()); const bag=s=>BG[Math.floor((((s%L)+L)%L)/L*CH)%CH];
  const n=Math.ceil(L/3), h=L/n, AIR=[];
  for(let i=0;i<n;i++){ const s=i*h, B=bag(s); trnAt(s,a); trnAt(s+h,b); const dx=b.x-a.x, dy=b.y-a.y, dz=b.z-a.z, l=Math.hypot(dx,dz), ry=Math.atan2(dx,dz), rx=-Math.atan2(dy,l), mx=(a.x+b.x)/2, my=(a.y+b.y)/2, mz=(a.z+b.z)/2, sx=Math.cos(ry), sz=-Math.sin(ry), len=Math.hypot(l,dy)+.08;
    const T=Math.max(terrainH(mx,mz),0), air=my-T>2.6; AIR.push(air);
    for(const e of [-.95,.95]) B.box(mx+sx*e,my+.32,mz+sz*e,.14,.18,len,0xaab0b6,ry,rx);
    for(let k=0;k<3;k++){ const t=(k+.5)/3; B.box(a.x+dx*t,a.y+dy*t+.17,a.z+dz*t,2.9,.14,.42,0x5a4030,ry,rx); }
    if(air){ B.box(mx,my-.3,mz,4.6,.66,len,0xcfc6b0,ry,rx); for(const e of [-2.22,2.22]){ B.box(mx+sx*e,my+.38,mz+sz*e,.3,.7,len,0xb9ae96,ry,rx); B.box(mx+sx*e,my+.8,mz+sz*e,.44,.16,len,0xe0d8c4,ry,rx); } }
    else { const g=Math.min(T,my)-1.6; B.box(mx,(my+.08+g)/2,mz,3.6,my+.08-g,len,0x857d70,ry,rx); if(my-T>.8) for(const e of [-2.5,2.5]) B.box(mx+sx*e,my-1.3,mz+sz*e,1.9,.5,len,0x756d60,ry,rx,e>0?-.6:.6); } }
  /* trechos no ar: pilares de pedra e arcos */
  let i0=AIR.indexOf(false); if(i0<0) return;
  for(let k=0;k<n;){ const i=(i0+k)%n; if(!AIR[i]){ k++; continue; } let m=0; while(m<n-k&&AIR[(i0+k+m)%n]) m++; trnViaduct(bag,i*h,m*h); k+=m; }
  for(const B of BG) TRN.grp.add(B.mesh(TRM())); }
function trnViaduct(bag,s0,len){ const a=new V3(), nb=Math.max(1,Math.round(len/30)), bay=len/nb, stone=0xc4b89e, dark=0x9c917c, trim=0xded5bf;
  const info=s=>{ trnAt(s,a); const x=a.x, y=a.y, z=a.z; trnAt(s+2,a); const l=Math.hypot(a.x-x,a.z-z)||1, tx=(a.x-x)/l, tz=(a.z-z)/l; return {s,x,y,z,tx,tz,nx:tz,nz:-tx}; };
  const P=[]; for(let i=0;i<=nb;i++){ const p=info(s0+i*bay); p.g=Math.min(terrainH(p.x,p.z),p.y-1)-2.5; p.H=p.y-p.g; p.wl=2.6+Math.min(3.6,p.H*.022); p.wt=4.3+Math.min(5,p.H*.032); p.road=roadNear(p.x,p.z).d<7+p.wt/2; if(!p.road) P.push(p); }
  if(!P.length) return;
  for(const p of P){ const B=bag(p.s), ry=Math.atan2(p.tx,p.tz), top=p.y-.6; if(p.H<1.5) continue;
    /* fuste afunilado em lances: base larga, topo fino */
    const nl=Math.max(1,Math.ceil(p.H/38)); for(let k=0;k<nl;k++){ const y0=p.g+(top-p.g)*k/nl, y1=p.g+(top-p.g)*(k+1)/nl, f=1+(nl-1-k)*.11; B.box(p.x,(y0+y1)/2,p.z,p.wt*f,y1-y0,p.wl*f,stone,ry); B.box(p.x,y1-.35,p.z,p.wt*f+.7,.7,p.wl*f+.7,trim,ry); }
    B.box(p.x,p.g+2.2,p.z,p.wt*(1+nl*.11)+1,4.4,p.wl*(1+nl*.11)+1,dark,ry);
    if(cityDist(p)<380) xbox(p.x,p.z,p.wt/2,p.wl/2,p.g,top,{noplat:1,ang:-ry}); }
  for(let i=0;i+1<P.length;i++){ const A=P[i], C=P[i+1], span=C.s-A.s; if(span>100) continue; const low=Math.min(A.H,C.H), half=(span-(A.wl+C.wl)/2)/2, x0=A.s+A.wl/2;
    const tiers=low>70?[0,Math.min(low*.45,half+14)]:[0];
    for(const drop of tiers){ const R=Math.min(half,drop?half:Math.max(1.2,low*.72-1.5)), w=(drop?3.2:4.2)+Math.min(2.4,low*.012), N=14; let prev=null;
      for(let k=0;k<=N;k++){ const u=k/N*2-1, p=info(x0+half*(1+u)), deck=p.y-.55-drop, q={p,hi:deck,lo:deck-(drop?1.1:.5)-R*(1-Math.sqrt(Math.max(0,1-u*u)))};
        if(prev){ const B=bag(p.s), o=prev.p, L=(v,e,y)=>[v.x+v.nx*e*w/2,y,v.z+v.nz*e*w/2];
          B.quad(L(o,1,prev.lo),L(p,1,q.lo),L(p,1,q.hi),L(o,1,prev.hi),stone); B.quad(L(p,-1,q.lo),L(o,-1,prev.lo),L(o,-1,prev.hi),L(p,-1,q.hi),stone);
          B.quad(L(o,-1,prev.lo),L(p,-1,q.lo),L(p,1,q.lo),L(o,1,prev.lo),dark); if(drop) B.quad(L(o,1,prev.hi),L(p,1,q.hi),L(p,-1,q.hi),L(o,-1,prev.hi),trim);
          /* aduelas claras contornando o arco */
          for(const e of [1.04,-1.04]) { const f=[L(o,e,prev.lo),L(p,e,q.lo),L(p,e,q.lo+.55),L(o,e,prev.lo+.55)]; if(e>0) B.quad(f[0],f[1],f[2],f[3],trim); else B.quad(f[1],f[0],f[3],f[2],trim); } }
        prev=q; } } } }
/* estações: plataforma na altura do piso do vagão, escada-rampa nas pontas, cobertura e placa */
function trnStations(){ for(const [cx,cz,y,name,hl] of [[1153,326,CITY.y+GROUND_OFF,'ESTAÇÃO PRAIA',24],[-230,1306,ALTO.y+GROUND_OFF,'ESTAÇÃO DO ALTO',28]]){ const B=trnBag(), z=cz-3.85, top=y+T_FLOOR;
    B.box(cx,y+T_FLOOR/2-.2,z,hl*2,T_FLOOR+.4,3.1,0xb7ae9c); B.box(cx,top-.05,z+1.46,hl*2,.12,.22,0xe8b923);
    for(let x=cx-hl+3;x<=cx+hl-3;x+=(hl*2-6)/6){ B.box(x,top+1.7,z-1.2,.24,3.4,.24,0x2f3a44); B.box(x,top+3.35,z-.2,.2,.18,2.3,0x2f3a44); }
    B.box(cx,top+3.55,z-.15,hl*2-4,.16,3.4,0xa8392c,0,.07); B.box(cx,top+3.45,z+1.5,hl*2-4,.34,.1,0xf1ead8);
    for(const x of [cx-hl*.55,cx+hl*.55]){ B.box(x,top+.45,z-.9,2.4,.12,.55,0x6b4a2c); B.box(x,top+.85,z-1.16,2.4,.55,.09,0x6b4a2c); }
    for(const e of [-1,1]) for(let k=0;k<6;k++){ const h=T_FLOOR*(6-k)/7; B.box(cx+e*(hl+.35+k*.7),y+h/2,z,.72,h,3.1,0x9d9484); }
    TRN.grp.add(B.mesh(TRM()));
    const c=document.createElement('canvas'); c.width=512; c.height=96; const g=c.getContext('2d'); g.fillStyle='#16324a'; g.fillRect(0,0,512,96); g.strokeStyle='#f1ead8'; g.lineWidth=6; g.strokeRect(6,6,500,84); g.fillStyle='#f1ead8'; g.font='bold 46px sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(name,256,50);
    const tx=new THREE.CanvasTexture(c); tx.encoding=THREE.sRGBEncoding; const sg=new THREE.Mesh(new THREE.PlaneGeometry(9,1.7),new THREE.MeshBasicMaterial({map:tx,side:THREE.DoubleSide})); sg.position.set(cx,top+4.6,z); TRN.grp.add(sg);
    xbox(cx,z,hl,1.55,y-.5,top,{}); for(const e of [-1,1]) RAMPS.push({x:cx+e*(hl+2.25),z,hx:2.25,hz:1.55,ax:'x',sgn:-e,y0:y,y1:top,stn:1}); TRN.st.push({x:cx,z:cz,y}); } }
/* um carro: locomotiva ou vagão aberto (dá para subir, andar e atirar de cima) */
function trnCarMesh(loco,col){ const B=trnBag(), dk=0x24282d, wh=new THREE.CylinderGeometry(.55,.55,.24,12).toNonIndexed(), barrel=new THREE.CylinderGeometry(1,1,1,14,1,false,Math.PI/2,Math.PI).toNonIndexed(); barrel.rotateX(Math.PI/2); barrel.computeVertexNormals(); const _u=0;
   wh.rotateZ(Math.PI/2); wh.computeVertexNormals();
  for(const z of [-5.2,-3.7,3.7,5.2]){ for(const x of [-.95,.95]) B.geo(wh,x,.95,z,1,1,1,0x33373d); B.box(0,.95,z,1.9,.16,.16,dk); }
  for(const z of [-4.45,4.45]) B.box(0,1.02,z,1.7,.34,2.7,dk);
  B.box(0,1.36,0,4.3,.38,13.6,dk); B.box(0,T_FLOOR-.03,0,4.2,.06,13.4,loco?0x3a4047:0x6a5138); B.box(0,1.3,7.05,.5,.3,.7,dk); B.box(0,1.3,-7.05,.5,.3,.7,dk);
  if(loco){ B.box(0,2.35,1.1,2.7,1.6,8.6,col); B.geo(barrel,0,3.15,1.1,1.35,1.15,8.6,col); for(let z=-1.6;z<=3.4;z+=2.4) B.geo(barrel,0,3.15,z,1.39,1.19,.22,0x2a2f35);
    B.box(0,3.25,-4.5,3.5,3.4,3.1,col); B.geo(barrel,0,4.95,-4.5,1.86,.55,3.5,0x1f2327); for(const x of [-1.77,1.77]) B.box(x,3.7,-4.5,.04,1.1,2.3,0x0e1a24); B.box(0,3.7,-2.93,2.9,1.1,.04,0x0e1a24); B.box(0,3.7,-6.07,2.9,1.1,.04,0x0e1a24);
    B.box(0,2.45,5.9,2.9,1.8,1,0xe8b923); B.box(0,3.1,6.42,.7,.45,.1,0xfff6d0); for(const x of [-.9,.9]) B.box(x,2.1,6.42,.42,.3,.1,0xfff6d0); B.box(0,.95,6.8,3.4,.7,.35,0xe8b923,0,-.5);
    for(const x of [-1.37,1.37]) B.box(x,2.2,1.1,.05,.35,8.6,0xf1ead8); B.box(.55,4.9,3.4,.45,1.1,.45,dk); }
  else { for(const x of [-2.04,2.04]){ for(const z of [-5.2,0,5.2]) B.box(x,T_FLOOR+.55,z,.14,1.1,2.9,col); for(const z of [-6.55,-3.55,-1.6,1.6,3.55,6.55]) B.box(x,T_FLOOR+1.5,z,.12,3,.12,0x2b3036); }
    B.box(0,T_FLOOR+3.02,0,4.3,.12,13.5,0x2a2f35); B.geo(barrel,0,T_FLOOR+3.06,0,2.17,.62,13.5,col); for(const z of [-6.6,6.6]) for(const x of [-1.35,1.35]) B.box(x,T_FLOOR+.55,z,1.3,1.1,.12,col);
    for(const z of [-3.2,3.2]){ B.box(-1.1,T_FLOOR+.4,z,1.1,.8,1.1,0x8a6a3e); } }
  return B.mesh(TRM()); }
function trnMake(s,col){ const T={s,v:0,wait:6,next:0,der:null,C:[]}; for(let i=0;i<TCAR_N;i++){ const m=trnCarMesh(i===0,i===0?col:[0x2f6d8c,0xa8392c,0x3f7a4a,0xb9822e][i-1]); TRN.grp.add(m); T.C.push({m,p:new V3(),q:new Q(),yaw:0,i}); } trnPose(T); return T; }
function trnPose(T){ const a=TRV[0], b=TRV[1]; for(const C of T.C){ const s=T.s-C.i*TCAR_GAP; trnAt(s+4.6,a); trnAt(s-4.6,b); C.p.addVectors(a,b).multiplyScalar(.5); C.p.y+=0; const dx=a.x-b.x, dy=a.y-b.y, dz=a.z-b.z; C.yaw=Math.atan2(dx,dz); C.m.rotation.order='YXZ'; C.m.rotation.set(-Math.atan2(dy,Math.hypot(dx,dz)),C.yaw,0); C.m.position.copy(C.p); C.q.copy(C.m.quaternion); C.py=dy/Math.hypot(dx,dz); } }
/* de mundo para o piso do carro (u = lado, w = comprimento) */
function trnLocal(C,x,z,o){ const c=Math.cos(C.yaw), s=Math.sin(C.yaw), dx=x-C.p.x, dz=z-C.p.z; o.u=dx*c-dz*s; o.w=dx*s+dz*c; return o; }
const TLO={u:0,w:0};
function trnFloor(x,z,feet){ for(const T of TRN.L){ if(T.der) continue; if(Math.abs(x-T.C[2].p.x)>50||Math.abs(z-T.C[2].p.z)>50) continue; for(const C of T.C){ trnLocal(C,x,z,TLO); if(Math.abs(TLO.u)<(C.i?2.2:1.9)&&Math.abs(TLO.w)<7.5){ const y=C.p.y+T_FLOOR+C.py*TLO.w; if(y<=feet+STEPUP+.15) return {y,C,T,u:TLO.u,w:TLO.w}; } } } return null; }
{ const g0=mGroundY; mGroundY=function(x,z,feet){ const g=g0(x,z,feet); if(!TRN.built) return g; const f=trnFloor(x,z,feet); return f&&f.y>g?f.y:g; }; }
/* ---------- andar, parar, levar quem está em cima ---------- */
function trnList(){ return [fighters,GUARDS]; }
function trnTick(dt){ if(!TRN.built) return; const R2=[];
  for(const L of trnList()) for(const f of L){ if(!f.alive||f.car||f.hk||f.deck) continue; const hit=trnFloor(f.pos.x,f.pos.z,f.pos.y+.3); if(hit&&f.pos.y>hit.y-.7&&f.pos.y<hit.y+(f.trc===hit.C?4.5:1.2)){ f.trc=hit.C; R2.push([f,hit.C,hit.u,hit.w,f.pos.y-hit.y,hit.C.yaw]); } else f.trc=null; }
  for(const T of TRN.L){ if(T.der){ trnWreck(T,dt); continue; }
    if(T.wait>0){ T.wait-=dt; T.v=0; }
    else { const L=TRN.len, st=TRN.stop[T.next]; let d=((st-T.s)%L+L)%L; const vmax=Math.min(TRN.V,Math.sqrt(2*3.2*d)+.8); T.v=Math.min(vmax,T.v+4*dt); if(d<=Math.max(.6,T.v*dt)){ T.s=st; T.v=0; T.wait=9; T.next=(T.next+1)%TRN.stop.length; if(AC&&!muted&&SFX.horn&&camera.position.distanceTo(T.C[0].p)<260) SFX.horn(); } else T.s=(T.s+T.v*dt)%L; }
    trnPose(T); if(T.v>6) trnRun(T); if(T.v>1) trnShove(T); }
  for(const [f,C,u,w,dy,y0] of R2){ const c=Math.cos(C.yaw), s=Math.sin(C.yaw); f.pos.x=C.p.x+u*c+w*s; f.pos.z=C.p.z-u*s+w*c; f.pos.y=C.p.y+T_FLOOR+C.py*w+Math.max(0,dy); const d=angTo(C.yaw-y0); if(d){ f.yaw+=d; if(f===fighters[0]&&typeof TPC!=='undefined') TPC.yaw+=d; } } }
/* atropela quem está no trilho */
function trnRun(T){ const C=T.C[0]; for(const L of [fighters,GUARDS,civs]) for(const f of L){ if(!f.alive||f.deck||f.car||f.hk||f.trc) continue; if(Math.abs(f.pos.x-C.p.x)>14||Math.abs(f.pos.z-C.p.z)>14) continue; trnLocal(C,f.pos.x,f.pos.z,TLO); if(Math.abs(TLO.u)<1.9&&TLO.w>5&&TLO.w<9.5&&f.pos.y>C.p.y-1&&f.pos.y<C.p.y+3){ if(f.die){ f.die(null,'trem'); if(f===fighters[0]) alertMsg('O TREM TE PEGOU!'); } } } }
/* joga longe carro e caixa que estiverem na linha */
function trnShove(T){ const C=T.C[0]; for(const b of DYN){ if(b.gone||b.held||Math.abs(b.p.x-C.p.x)>10||Math.abs(b.p.z-C.p.z)>10) continue; trnLocal(C,b.p.x,b.p.z,TLO); if(Math.abs(TLO.u)<2.8&&TLO.w>3&&TLO.w<10&&Math.abs(b.p.y-C.p.y-1.5)<3){ const s=Math.sin(C.yaw), c=Math.cos(C.yaw), side=TLO.u<0?-1:1; b.sleep=false; b.moved=true; rbKick(b,s*T.v*.8+c*side*9,7,c*T.v*.8-s*side*9,.3); } } }
/* ---------- descarrilamento: cada carro vira um corpo pesado que escorrega, gira, bate e derruba ---------- */
function trnDerail(T,at,p){ if(T.der) return; const v=Math.max(T.v,14); T.der={t:0,boom:0};
  for(const C of T.C){ const s=Math.sin(C.yaw), c=Math.cos(C.yaw), side=(C.i%2?1:-1)*(Math.random()<.8?1:-1), near=Math.max(0,1-Math.abs(C.i-at)/3), lat=side*(3+rand(0,5)+near*9);
    C.v=new V3(s*v+c*lat,near*rand(5,11)+rand(0,2),c*v-s*lat); C.wy=side*(rand(.3,1)+near); C.wr=side*(rand(.2,.9)+near*1.3); C.roll=0; C.pit=C.m.rotation.x; C.wp=rand(-.3,.3)*(near+.3); C.cd=0; }
  trnSay('O TREM DESCARRILOU!'); }
function trnSay(t){ if(!LIVE.auto) alertMsg('<span class="bigcall">'+t+'</span>'); }
function trnBoom(p,sc){ if(TRN.inb) return; TRN.inb=true; try{ explode(p.clone(),sc); }finally{ TRN.inb=false; } }
function trnWreck(T,dt){ const D=T.der; D.t+=dt; if(D.t>26){ trnReset(T); return; }
  const h=Math.min(dt,.04), pt=TRV[2];
  for(const C of T.C){ if(C.rest>1.2) continue; C.cd-=h; C.v.y-=26*h; C.p.addScaledVector(C.v,h); C.yaw+=C.wy*h; C.roll+=C.wr*h; C.pit+=C.wp*h;
    const s=Math.sin(C.yaw), c=Math.cos(C.yaw), gy=Math.max(-1,terrainH(C.p.x,C.p.z), Math.abs(C.p.x-CITY.x)<340&&Math.abs(C.p.z-CITY.z)<340?CITY.y:-1), half=Math.abs(Math.sin(C.roll))*2;
    if(C.p.y+half*.2<gy+half){ const imp2=-C.v.y; C.p.y=gy+half; if(imp2>9&&C.cd<=0){ C.cd=.7; if(D.boom<3){ D.boom++; trnBoom(C.p,C.i===0?1.1:.7); } shake+=Math.max(0,.5-camera.position.distanceTo(C.p)/600); } C.v.y=imp2>6?imp2*.22:0;
      const k=Math.pow(.42,h); C.v.x*=k; C.v.z*=k; C.wy*=Math.pow(.4,h); C.wp*=Math.pow(.05,h); C.pit*=Math.pow(.1,h);
      /* tomba de lado e assenta */ const tgt=Math.abs(C.roll)>.7?Math.sign(C.roll)*1.5708:0; C.wr+=(tgt-C.roll)*9*h; C.wr*=Math.pow(.08,h);
      const sp=Math.hypot(C.v.x,C.v.z); if(sp>7&&Math.random()<h*30){ pSpark(C.p.x+rand(-2,2),gy+.3,C.p.z+rand(-6,6),14); smokeS.add(C.p.x+rand(-3,3),gy+.5,C.p.z+rand(-3,3),rand(-3,3),rand(2,6),rand(-3,3),rand(1,2),3,9,DUST0,DUST1,.5,-1,.8); }
      if(sp<1.2){ C.rest=(C.rest||0)+h; } }
    /* bate em prédio: derruba, perde embalo e desvia */
    for(const e of [6.6,0,-6.6]){ pt.set(C.p.x+s*e,C.p.y+2,C.p.z+c*e); const o=boxAt(pt,1.2); if(!o) continue; const sp=Math.hypot(C.v.x,C.v.z); if(sp<4) { C.v.x*=.5; C.v.z*=.5; break; }
      if(o.house&&C.cd<=0){ C.cd=.6; damageHousesAt(pt,6,Math.min(46,sp*1.5),null); if(D.boom<6&&sp>16){ D.boom++; trnBoom(pt,.8); } shake+=.25; }
      const nx=(pt.x-o.x)/(o.hx||1), nz=(pt.z-o.z)/(o.hz||1); if(Math.abs(nx)>Math.abs(nz)){ C.v.x=Math.abs(C.v.x)*Math.sign(nx||1)*.3; C.p.x+=Math.sign(nx||1)*.25; C.v.z*=.7; } else { C.v.z=Math.abs(C.v.z)*Math.sign(nz||1)*.3; C.p.z+=Math.sign(nz||1)*.25; C.v.x*=.7; } C.wy+=Math.sign(e||1)*rand(.2,.7); break; }
    for(const L of [fighters,GUARDS,civs]) for(const f of L){ if(!f.alive||f.deck||C.v.lengthSq()<60) continue; if(Math.abs(f.pos.x-C.p.x)>8||Math.abs(f.pos.z-C.p.z)>8) continue; trnLocal(C,f.pos.x,f.pos.z,TLO); if(Math.abs(TLO.u)<2.6&&Math.abs(TLO.w)<7.4&&Math.abs(f.pos.y-C.p.y)<4&&f.die) f.die(null,'trem'); } }
  /* vagão empurra vagão (engate e sanfona) */
  for(let i=1;i<T.C.length;i++){ const a=T.C[i-1], b=T.C[i], d=TRV[3].subVectors(a.p,b.p), l=d.length()||1; let k=0; if(l<10) k=(10-l); else if(l>16&&D.t<1.4) k=-(l-16); if(!k) continue; d.multiplyScalar(k/l); if(!(a.rest>1.2)){ a.p.addScaledVector(d,.5); a.v.addScaledVector(d,2.2); } if(!(b.rest>1.2)){ b.p.addScaledVector(d,-.5); b.v.addScaledVector(d,-2.2); } }
  for(const C of T.C){ C.m.position.copy(C.p); C.m.rotation.set(C.pit,C.yaw,C.roll); if(D.t<20&&C.i===0&&Math.random()<h*14) smokeS.add(C.p.x+rand(-1,1),C.p.y+3,C.p.z+rand(-1,1),rand(-1,1),rand(5,9),rand(-1,1),rand(2.5,4),3,14,SB0,SB1,.7,2,.5); } }
/* volta à linha, longe de quem está olhando */
function trnReset(T){ T.der=null; let best=0, bd=-1; for(let i=0;i<TRN.stop.length;i++){ const s=TRN.stop[i], p=trnAt(s,TRV[4]), other=TRN.L.some(o=>o!==T&&!o.der&&Math.abs(o.s-s)<120); const d=other?0:camera.position.distanceTo(p); if(d>bd){ bd=d; best=i; } } T.s=TRN.stop[best]; T.next=(best+1)%TRN.stop.length; T.v=0; T.wait=4; for(const C of T.C){ C.rest=0; C.v=null; C.m.rotation.set(0,0,0); } trnPose(T); }
function trnBuild(){ if(TRN.built) return; trnProfile(); TRN.grp=new THREE.Group(); scene.add(TRN.grp); trnStations(); trnTrack();
  TRN.stop=TRN.st.map(st=>{ let b=0, bd=1e9; for(let i=0;i<TRK.P.length;i++){ const d=Math.hypot(TRK.P[i].x-st.x,TRK.P[i].z-st.z); if(d<bd){ bd=d; b=i; } } return (TRN.S[b]+TCAR_GAP*2)%TRN.len; });
  TRN.L=[trnMake(TRN.stop[0],0xb8321f),trnMake(TRN.stop[1],0x1f4f8a)]; TRN.L[0].next=1; TRN.L[1].next=0; TRN.built=true; }
/* ---------- ligações ---------- */
{ const b0=buildCol; buildCol=function(){ if(!COL.length) trnBuild(); b0(); };
  const t0=physTick; physTick=function(dt){ t0(dt); if(dt>0) trnTick(Math.min(dt,.05)); };
  const r0=physReset; physReset=function(){ r0(); if(TRN.built) TRN.L.forEach((T,i)=>{ T.der=null; T.s=TRN.stop[i]; T.next=(i+1)%2; T.v=0; T.wait=8; for(const C of T.C){ C.rest=0; C.m.rotation.set(0,0,0); } trnPose(T); }); };
  const x0=physBlast; physBlast=function(p,sc){ x0(p,sc); if(!TRN.built||R.stage!=='live'||TRN.inb||!(sc>=.7)) return; for(const T of TRN.L){ if(T.der) continue; for(const C of T.C){ if(Math.hypot(p.x-C.p.x,p.z-C.p.z)<6+4*sc&&Math.abs(p.y-C.p.y-2)<6){ trnDerail(T,C.i,p); break; } } } }; }
