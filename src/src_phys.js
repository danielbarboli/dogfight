/* ================= FÍSICA =================
   1) consulta do mundo (terreno, convés, casas, navio, árvores)  2) corpo rígido (destroços, tambores, caixas)
   3) pedaços pequenos instanciados  4) onda de choque  5) voo com sustentação/arrasto/estol  6) contato do avião com o mundo */
const PV=Array.from({length:14},()=>new V3()), PQ=new Q(), PQ2=new Q(), PMX=new THREE.Matrix4(), UPY=new V3(0,1,0);
const GR=24;                    // gravidade de objetos soltos (mesma escala de antes)
let TRNHI=null, TRLTOP=null;   /* o trem preenche */                 // o trem preenche: diz onde o viaduto sobe muito (o avião consulta o mundo mesmo longe do chão)
/* ---------- 1. mundo ---------- */
const CGR={n:-1,m:new Map()}, CGS=24;
/* a grade cresce de pouco em pouco: antes refazia as 2000+ caixas toda vez que a lista mudava, e isso comia um quadro inteiro */
function cgrPut(o){ if(o.dyn) return; const x0=Math.floor((o.x-o.hx)/CGS),x1=Math.floor((o.x+o.hx)/CGS),z0=Math.floor((o.z-o.hz)/CGS),z1=Math.floor((o.z+o.hz)/CGS);
  for(let i=x0;i<=x1;i++) for(let j=z0;j<=z1;j++){ const k=i*4096+j; let L=CGR.m.get(k); if(!L) CGR.m.set(k,L=[]); L.push(o); } }
function colNear(x,z){ if(!inZone(x,z)||!COL.length) return null;
  if(CGR.n!==COL.length){ if(CGR.n>=0&&COL.length>CGR.n){ for(let i=CGR.n;i<COL.length;i++) cgrPut(COL[i]); } else { CGR.m.clear(); for(const o of COL) cgrPut(o); } CGR.n=COL.length; }
  return CGR.m.get(Math.floor(x/CGS)*4096+Math.floor(z/CGS))||null; }
// caixas do navio em coordenadas do convés [x, z, meia-largura, meio-comprimento, y0, y1] (altura contada a partir da base do navio)
const SHIPB=[[24,30,4.8,23,12,21.5],[24,26,4.4,15,21,29],[24,22,5,11,29,40],[24,43,3.8,6.6,21,37],[24,20,1.1,1.1,40,60],[-25,-40,1.4,1.4,12,17]];
const shipHullW=z=>z<-190?26.5*(1-Math.pow(clamp((-190-z)/154,0,1),2.2)*.8):27.5;
function shipBox(p){ if(!DECKS.length) return null; for(const D of DECKS){ const B=D.B; if(Math.abs(p.x-B.pos.x)>360||Math.abs(p.z-B.pos.z)>360) continue; deckLocalXZ(B,p.x,p.z,_dk); const x=_dk.x, z=_dk.z, y=p.y-(B.deckY-12.2);
    for(const b of SHIPB) if(y>b[4]&&y<b[5]&&Math.abs(x-b[0])<b[2]&&Math.abs(z-b[1])<b[3]) return {ship:B,top:B.deckY-12.2+b[5]};
    if(y>-9&&y<11.2&&z>-344&&z<108&&Math.abs(x)<shipHullW(z)) return {ship:B,hull:true,top:B.deckY}; } return null; }
function boxAt(p,r){ const L=colNear(p.x,p.z); if(L) for(let i=0;i<L.length;i++){ const o=L[i]; if(o.house&&!o.house.alive) continue; if(p.y<o.y1&&p.y>o.y0-1&&Math.abs(p.x-o.x)<o.hx+(r||0)&&Math.abs(p.z-o.z)<o.hz+(r||0)){ if(o.ob&&!inOb(o,p.x,p.z,r||0)||o.r&&Math.hypot(p.x-o.x,p.z-o.z)>o.r+(r||0)) continue; if(wOpen(o.house)&&!cellAt(o.house.W,p,(r||0)+.25)) continue; return o; } } return null; }
const PGx={terr:true};           // o último piso consultado é terreno (tem inclinação) ou laje/convés (plano)?
function pGround(x,z,y){ PGx.terr=true; let h=terrainH(x,z); if(inZone(x,z)){ const fy=flatY(x,z); if(fy!==null&&h>fy-3&&h<fy+GROUND_OFF) h=fy+GROUND_OFF; const L=colNear(x,z);
    if(L) for(let i=0;i<L.length;i++){ const o=L[i]; if(o.y1>h&&o.y1<=y+1.1&&!(o.house&&!o.house.alive)&&Math.abs(x-o.x)<o.hx&&Math.abs(z-o.z)<o.hz){ h=o.y1; PGx.terr=false; } }
    for(let i=0;i<RAMPS.length;i++){ const r=RAMPS[i]; if(Math.abs(x-r.x)>r.hx||Math.abs(z-r.z)>r.hz) continue; const t=clamp((r.ax==='x'?(x-r.x)*r.sgn+r.hx:(z-r.z)*r.sgn+r.hz)/(r.ax==='x'?r.hx*2:r.hz*2),0,1), q=r.y0+(r.y1-r.y0)*t; if(q>h&&q<=y+2.5){ h=q; PGx.terr=false; } } }
  else if(DECKS.length&&h<4){ const D=deckAt(x,z); if(D&&y>D.B.deckY-4){ h=D.B.deckY; PGx.terr=false; } }
  return h; }
function pNormal(x,z,out){ const e=3, h=terrainH(x,z); return out.set(h-terrainH(x+e,z),e,h-terrainH(x,z+e)).normalize(); }
// árvores: src_land guarda posição e altura; grade de 60 m
const TGR=new Map(); let TGN=0;
function treesNear(x,z){ if(!TGN){ TGN=1; for(const t of TREEP){ const k=Math.floor(t[0]/60)*4096+Math.floor(t[1]/60); let L=TGR.get(k); if(!L) TGR.set(k,L=[]); L.push(t); } } return TGR.get(Math.floor(x/60)*4096+Math.floor(z/60))||null; }

/* ---------- 2. corpo rígido: pontos de contato com impulso, atrito, rolamento, repouso, flutuação ---------- */
function rbNew(pos,q,pts,o){ let r=0; pts.forEach(p=>{ r=Math.max(r,p.length()); }); return Object.assign({p:pos,q,pts,r,v:new V3(),w:new V3(),im:1,ii:1/(.42*r*r+.02),e:.28,mu:.6,cd:.004,flat:0,fl:3,st:0,sleep:false,wet:false,hit:0,air:0},o||{}); }
const boxPts=(x,y,z)=>{ const L=[]; for(let i=0;i<8;i++) L.push(new V3(i&1?x:-x,i&2?y:-y,i&4?z:-z)); return L; };
const drumPts=(r,h)=>{ const L=[]; for(let i=0;i<8;i++){ const a=i*Math.PI/4; L.push(new V3(Math.cos(a)*r,h,Math.sin(a)*r),new V3(Math.cos(a)*r,-h,Math.sin(a)*r)); } return L; };
function rbStep(b,dt){ if(b.sleep) return; const sp0=b.v.length(), n=sp0*dt>1.2||b.w.length()*dt>.35?2:1; b.hit=0; for(let i=0;i<n;i++) rbSub(b,dt/n); }
function rbSub(b,h){
  const v=b.v, w=b.w, p=b.p, nn=PV[0], r=PV[1], rn=PV[2], vc=PV[3], t=PV[4], rt=PV[5];
  v.y-=GR*h; const sp=v.length();
  if(b.flat>0&&sp>4){ // chapa/asa: o ar segura de lado e deixa passar de fio, então ela plana, cai de folha e gira
    nn.set(0,1,0).applyQuaternion(b.q); const vn=v.dot(nn), k=Math.min(.9,b.flat*Math.abs(vn)*h); v.addScaledVector(nn,-vn*k);
    t.copy(v).multiplyScalar(1/sp); rn.crossVectors(nn,t); w.addScaledVector(rn,Math.sign(vn)*Math.min(26,b.flat*sp*sp*.012)*h); }
  v.multiplyScalar(Math.max(0,1-b.cd*sp*h)); w.multiplyScalar(Math.max(0,1-(.25+.02*sp)*h)); const wl=w.length(); if(wl>22) w.multiplyScalar(22/wl);
  p.addScaledVector(v,h);
  if(wl>1e-4){ PQ.setFromAxisAngle(t.copy(w).multiplyScalar(1/w.length()),w.length()*h); b.q.premultiply(PQ).normalize(); }
  const g0=pGround(p.x,p.z,p.y+b.r*.3), terr=PGx.terr;
  if(g0<0){ const wv=Math.sin(p.x*.06+time*1.3)*.55+Math.sin(p.z*.09-time*1.7)*.35; if(p.y<b.r*.5+wv){ // água: empuxo proporcional ao afundamento, arrasto forte, depois faz água e afunda
    const dep=clamp((b.r*.4+wv-p.y)/(b.r*.8),0,1); if(dep>0){ if(!b.wet){ b.wet=true; b.wt=0; b.imp=sp; pSplash(p.x,p.z,clamp(b.r*.35+sp*.012,.4,3.4)); if(b.onWater) b.onWater(sp); }
      b.wt+=h; const buoy=b.wt<b.fl?1.9:Math.max(.55,1.9-(b.wt-b.fl)*.7); v.y+=GR*buoy*dep*h; const k=Math.max(0,1-(2.4+sp*.03)*dep*h); v.multiplyScalar(k); w.multiplyScalar(k); w.x+=Math.cos(p.z*.09-time*1.7)*.5*h; w.z+=Math.cos(p.x*.06+time*1.3)*.5*h; b.air=0; if(p.y<-8) b.gone=true; }
    return; } return; }
  // parede (casa, muro, contêiner, navio): sai pela face mais próxima e perde velocidade nela
  if(b.sph) rbBoxes(b,h); const L=b.sph?null:colNear(p.x,p.z); if(L) for(let i=0;i<L.length;i++){ const o=L[i], rr=b.r*.55; if(o.house&&(!o.house.alive||o.house===b.own)) continue; if(p.y>=o.y1-.05||p.y<o.y0-2) continue; const dx=p.x-o.x, dz=p.z-o.z, px=o.hx+rr-Math.abs(dx), pz=o.hz+rr-Math.abs(dz); if(px<=0||pz<=0) continue;
    const pt=o.y1-p.y; if(pt<Math.min(px,pz)&&pt<b.r*.6) continue; // quase no topo: o contato de piso resolve
    let im; if(px<pz){ const s=Math.sign(dx||1); p.x+=s*px; im=-v.x*s; if(im>0){ v.x*=-b.e; v.z*=.8; w.z+=s*im*.25/b.r; } } else { const s=Math.sign(dz||1); p.z+=s*pz; im=-v.z*s; if(im>0){ v.z*=-b.e; v.x*=.8; w.x-=s*im*.25/b.r; } }
    if(im>b.hit) b.hit=im; if(o.wl&&im>13&&b.im<.9&&!b.wlb) wallHit(p,2.6,im*.22,im*.35); if(o.house&&im>18&&b.im<.9&&!b.hh){ b.hh=true; if(!b.own) damageHousesAt(p,3,4); else if(im>24) damageHousesAt(p,5,2.1); } }
  if(p.y-b.r>g0+(terr?2:0)){ b.st=0; b.air+=h; return; }
  // contato: cada ponto que afundou recebe impulso normal + atrito, aplicado fora do centro (é isso que faz tombar e rolar)
  if(terr&&Math.abs(p.x-CITY.x)+Math.abs(p.z-CITY.z)>300) pNormal(p.x,p.z,nn); else nn.copy(UPY);
  let pen=0, touch=0; const N=b.pts.length;
  for(let i=0;i<N;i++){ r.copy(b.pts[i]).applyQuaternion(b.q); const wx=p.x+r.x, wy=p.y+r.y, wz=p.z+r.z, gy=nn.y>.999?pGround(wx,wz,b.sph?wy-.6:Math.max(wy,p.y)):g0-((wx-p.x)*nn.x+(wz-p.z)*nn.z)/nn.y, d=(gy-wy)*nn.y; if(d<=-.02) continue; touch++; if(d>pen) pen=d;
    vc.crossVectors(w,r).add(v); const vn=vc.dot(nn); if(vn>=0) continue; if(-vn>b.hit) b.hit=-vn;
    rn.crossVectors(r,nn); const kn=b.im+rn.lengthSq()*b.ii*b.im, j=-(1+(vn<-3?b.e:0))*vn/kn; v.addScaledVector(nn,j*b.im); w.addScaledVector(rn,j*b.ii*b.im);
    t.copy(vc).addScaledVector(nn,-vn); const tl=t.length(); if(tl>.01){ t.multiplyScalar(1/tl); rt.crossVectors(r,t); const kt=b.im+rt.lengthSq()*b.ii*b.im, jt=Math.min(b.mu*j,tl/kt); v.addScaledVector(t,-jt*b.im); w.addScaledVector(rt,-jt*b.ii*b.im); } }
  if(pen>0) p.addScaledVector(nn,Math.min(pen,2)*.9);
  if(touch){ b.air=0; b.gr=true; const k=Math.max(0,1-1.6*h); w.multiplyScalar(k); if(v.lengthSq()<.5&&w.lengthSq()<.3&&nn.y>.75){ b.st+=h; if(touch<3&&b.st>.15&&(b.nu=(b.nu||0)+1)<9){ w.x+=rand(-1,1)*1.6; w.z+=rand(-1,1)*1.6; b.st=0; } /* equilibrado numa quina: desequilibra */ if(b.st>.3){ b.sleep=true; v.set(0,0,0); w.set(0,0,0); } } else b.st=0; } else b.st=0;
}
function rbKick(b,dx,dy,dz,spin){ b.nu=0; b.gt=0; b.bst=0; b.sleep=false; b.st=0; b.v.x+=dx; b.v.y+=dy; b.v.z+=dz; const s=spin||0; b.w.x+=dz*s+rand(-1,1)*s*2; b.w.z+=-dx*s+rand(-1,1)*s*2; b.w.y+=rand(-1,1)*s*3; }

/* ---------- 3. pedacinhos: lascas, entulho e cápsulas numa malha instanciada só (uma chamada de desenho para todos) ---------- */
const FLN=460, FL={m:null,a:[],i:0,top:0,n:0}; const FCOL=new THREE.Color();
function flakeInit(){ if(FL.m) return; const m=FL.m=new THREE.InstancedMesh(GBOX,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.65,metalness:.22}),FLN); m.frustumCulled=false; m.castShadow=true; m.receiveShadow=true; PMX.makeScale(0,0,0); FCOL.setHex(0xffffff); for(let i=0;i<FLN;i++){ m.setMatrixAt(i,PMX); m.setColorAt(i,FCOL); FL.a.push({on:false,p:new V3(),v:new V3(),q:new Q(),ax:new V3(0,1,0),w:0,s:new V3(),r:0,t:0,life:0,burn:0,rest:0,thin:0,e:.3,a1:0,wt:0}); } m.count=0; scene.add(m); }
function flake(x,y,z,vx,vy,vz,sx,sy,sz,col,life,thin,burn,e){ flakeInit(); const k=FL.i; FL.i=(k+1)%FLN; const f=FL.a[k]; f.on=true; f.p.set(x,y,z); f.v.set(vx,vy,vz); f.q.set(rand(-1,1),rand(-1,1),rand(-1,1),rand(-1,1)).normalize(); f.ax.set(rand(-1,1),rand(-1,1),rand(-1,1)).normalize(); f.w=rand(6,20); f.s.set(sx,sy,sz); f.r=Math.min(sx,sy,sz)*.5; f.t=0; f.life=life; f.burn=burn||0; f.rest=0; f.thin=thin||0; f.e=e||.3; f.a1=0; f.wt=0; if(col.isColor) FL.m.setColorAt(k,col); else FL.m.setColorAt(k,FCOL.setHex(col)); FL.m.instanceColor.needsUpdate=true; if(k+1>FL.top) FL.top=k+1; return f; }
function flakesTick(dt){ if(!FL.m||!FL.top) return; const ax=PV[6]; let top=0; FL.n=0; if(dt<=0) return;
  for(let i=0;i<FL.top;i++){ const f=FL.a[i]; if(!f.on) continue; f.t+=dt; const p=f.p, v=f.v; let k=1;
    if(!f.rest&&!f.wt){ const sp=v.length(); v.y-=GR*dt; v.multiplyScalar(Math.max(0,1-(f.thin*sp+.08)*dt)); if(f.thin&&sp>3){ const c=Math.sin(f.t*5+i)*f.thin*60*dt; v.x+=c; v.z+=Math.cos(f.t*4.3+i*2)*f.thin*60*dt; }
      const ox=p.x, oz=p.z; p.addScaledVector(v,dt); f.q.multiply(PQ.setFromAxisAngle(f.ax,f.w*dt));
      const g=pGround(p.x,p.z,p.y+sp*dt+.4);
      if(g<0&&p.y<0){ f.wt=.01; p.y=0; if(f.s.x>.5||sp>40) pSplash(p.x,p.z,.35+f.s.x*.2); }
      else if(p.y<g+f.r){ p.y=g+f.r; const vn=-v.y; if(vn>4||sp>9){ v.y=vn*f.e*rand(.6,1.2); const m=rand(.45,.75); v.x=v.x*m+rand(-1,1)*vn*.12; v.z=v.z*m+rand(-1,1)*vn*.12; f.w*=.6; f.ax.set(rand(-1,1),rand(-.3,.3),rand(-1,1)).normalize(); if(f.brass&&vn>5&&AC&&!muted&&Math.random()<.35){ const a=Math.min(.05,att(p)*.2); if(a>.006) noise(a,.05,rand(4200,6800),5,'bandpass'); } }
        else { f.rest=.001; PQ2.copy(f.q); ax.set(0,1,0).applyQuaternion(f.q); if(ax.y<0) ax.negate(); f.q.premultiply(PQ.setFromUnitVectors(ax,UPY)); } }
      else { const o=boxAt(p,.05); if(o&&p.y<o.y1-.4){ p.x=ox; p.z=oz; if(Math.abs(ox-o.x)>=o.hx) v.x*=-.35; else v.z*=-.35; } }
      if(f.burn){ f.a1+=dt*(f.t<2.2?14:4); while(f.a1>=1){ f.a1-=1; pSmoke(p.x,p.y,p.z,true,.9); if(f.t<2.4) pFire(p.x,p.y,p.z,.8,1.4); } } }
    else if(f.wt){ f.wt+=dt; p.y=f.wt<2.5?Math.sin(time*1.8+i)*.12:-(f.wt-2.5)*.9; p.x+=v.x*.02*dt; if(f.wt>5) f.life=0; }
    else f.rest+=dt;
    const left=f.life-f.t; if(left<=0){ f.on=false; k=0; } else { if(left<.7) k=left/.7; top=i+1; FL.n++; }
    FL.m.setMatrixAt(i,PMX.compose(p,f.q,ax.copy(f.s).multiplyScalar(Math.max(k,1e-4)))); }
  FL.top=top; FL.m.count=Math.max(top,0); FL.m.instanceMatrix.needsUpdate=true; }
function flakesClear(){ if(!FL.m) return; FL.a.forEach(f=>{ f.on=false; }); FL.top=0; FL.m.count=0; }
chunks=function(p,col,n,spd,burn,base){ const near=camera.position.distanceToSquared(p)<900*900; if(!near) n=Math.ceil(n*.4);
  for(let i=0;i<n;i++){ const v=PV[7].set(rand(-1,1),rand(-.3,1),rand(-1,1)).normalize().multiplyScalar(rand(.4,1)*spd); if(base) v.add(base); const sz=rand(.25,.9)*(burn?1.4:1);
    flake(p.x+rand(-.4,.4),p.y+rand(-.3,.3),p.z+rand(-.4,.4),v.x,v.y,v.z,sz,rand(.05,.13),sz*rand(.7,1.4),col||0x888888,rand(6,10),.012,burn&&i%2===0); } };
function rubble(p,col,n,rx,rz,h){ const c=new THREE.Color(col), B=new THREE.Color(0x8d5a3c), S=new THREE.Color(0xb9aa90), W=new THREE.Color(0x5b3a20);
  for(let i=0;i<n;i++){ const a=rand(0,6.28), d=Math.sqrt(Math.random()), x=Math.cos(a)*d*rx, z=Math.sin(a)*d*rz, wood=i%6===5, sz=rand(.5,1.7)*(i%9===0?1.6:1), k=i%4===0?B:i%4===1?S:c;
    flake(p.x+x,p.y+rand(-.4,.5)*h,p.z+z,x*rand(.5,1.8)+rand(-4,4),rand(2,15),z*rand(.5,1.8)+rand(-4,4),wood?rand(2.4,4.6):sz,wood?.28:sz*rand(.35,.8),wood?.34:sz*rand(.6,1.1),wood?W:k,rand(16,26),0,false,.18); } }
/* cápsulas ejetadas */
function brass(p,vx,vy,vz,s){ const f=flake(p.x,p.y,p.z,vx,vy,vz,.13*s,.13*s,.42*s,0xd9a53a,3.2,0,false,.42); f.brass=true; f.w=rand(14,30); return f; }

/* ---------- destroços grandes: asa plana, fuselagem capota, motor rola; soltam faísca, param e queimam no lugar ---------- */
const _pb=new THREE.Box3(), _pb2=new THREE.Box3();
function debrisBody(d){ const o=d.obj; o.updateMatrixWorld(true); PMX.copy(o.matrixWorld).invert(); const M=new THREE.Matrix4(); _pb.makeEmpty();
  o.traverse(m=>{ if(!m.isMesh||!m.visible||!m.geometry||m.isSkinnedMesh) return; if(!m.geometry.boundingBox) m.geometry.computeBoundingBox(); _pb2.copy(m.geometry.boundingBox).applyMatrix4(M.multiplyMatrices(PMX,m.matrixWorld)); _pb.union(_pb2); });
  const s=o.scale, c=new V3(), e=new V3(.5,.2,.5); if(!_pb.isEmpty()){ _pb.getCenter(c); _pb.getSize(e).multiplyScalar(.5); } c.multiply(s); e.multiply(s); e.x=Math.max(.12,Math.min(e.x*.9,9)); e.y=Math.max(.12,Math.min(e.y*.85,3)); e.z=Math.max(.12,Math.min(e.z*.9,9));
  // origem do objeto pode não ser o centro de massa: os pontos ficam relativos à origem, com o centro recentrado
  const pts=boxPts(e.x,e.y,e.z), wing=d.name==='wingL'||d.name==='wingR'||d.name==='rotor', big=d.big||d.name==='body';
  const b=rbNew(o.position.clone().add(c.clone().applyQuaternion(o.quaternion)),o.quaternion.clone(),pts,{im:d.name==='sub'||d.name==='prop'?1:big?.2:.5,e:big?.12:.24,mu:big?.42:.5,cd:big?.0009:wing?.0014:.0025,flat:wing?.035:d.name==='tail'?.02:d.name==='sub'?.012:0,fl:big?1.6:d.name==='engine'?.2:4});
  b.v.copy(d.vel); b.w.copy(d.ang).multiplyScalar(big?.25:wing?.55:.8); b.c=c; d.rb=b; return b; }
updateDebris=function(dt){
  for(let i=debris.length-1;i>=0;i--){ const d=debris[i], o=d.obj, b=d.rb||debrisBody(d); d.t=(d.t||0)+dt;
    if(dt>0) rbStep(b,dt); o.quaternion.copy(b.q); o.position.copy(b.p).sub(PV[8].copy(b.c).applyQuaternion(b.q));
    const p=b.p, rest=b.sleep?(d.rest=(d.rest||0)+dt):0, gr=b.gr?(d.gT=(d.gT||0)+dt):0, cool=gr?Math.max(0,1-gr/9):1;
    const sm=(d.flake?(d.burn?16:0):d.big?55:d.name==='cockpit'?8:34)*(b.wet?.1:gr?.15+.55*cool:1), fr=(d.flake?(d.burn?9:0):d.name==='cockpit'?0:d.big?24:14)*(b.wet?0:cool);
    if(d.t<30&&!(d.flake&&d.t>4)){ d.a1+=sm*dt; while(d.a1>=1){ d.a1-=1; pSmoke(p.x,p.y,p.z,true,d.big?1.7:1.1); } d.a2+=fr*dt; while(d.a2>=1){ d.a2-=1; pFire(p.x+rand(-.3,.3)*b.r,p.y,p.z+rand(-.3,.3)*b.r,d.big?1.7:1,2); } }
    if(b.hit>7){ if(b.hit>9&&!d.flake&&!d.boom&&!b.wet){ d.boom=true; if(d.name!=='cockpit') explode(p.clone(),d.big?.7:.3); } const n=Math.min(9,b.hit*.25); for(let k=0;k<n;k++) pSpark(p.x+rand(-.4,.4)*b.r,p.y-b.r*.2,p.z+rand(-.4,.4)*b.r,14+b.hit*.5);
      if(!d.flake) smokeS.add(p.x,p.y-b.r*.2,p.z,rand(-3,3),rand(2,6),rand(-3,3),rand(.7,1.4),2,b.r*1.8,DUST0,DUST1,.45,-1,.8); if(b.hit>12&&(!d.snd||time-d.snd>.25)){ d.snd=time; if(AC&&!muted) noise(Math.min(.3,att(p)*b.hit*.02),.14,rand(500,1100),1.2,'bandpass',220); } }
    else if(b.gr&&!b.sleep&&!b.wet&&b.v.lengthSq()>60&&Math.random()<dt*40) pSpark(p.x+rand(-.5,.5)*b.r,p.y-b.r*.3,p.z+rand(-.5,.5)*b.r,16); // raspando no chão
    const lim=d.flake?6:d.big?14:11, end=rest>lim||d.t>(d.flake?14:34)||b.gone; if(!end&&rest>lim-1.4) o.position.y-=(rest-lim+1.4)*b.r*.7; // afunda no chão em vez de sumir de repente
    if(end){ scene.remove(o); if(!d.flake) o.traverse(m=>{ if(m.isMesh&&m.material&&!Array.isArray(m.material)) m.material.dispose(); }); if(d.owner&&d.owner.wreck===o) d.owner.wreck=null; debris.splice(i,1); } }
  physTick(dt); };

/* ---------- objetos soltos da cidade: tambores e caixas que tombam, rolam e voam ---------- */
const DYN=[]; const DYS={drums:[],crates:[]}, CAR_E=[1.95,1.62,4.1];
function carGeo(){ /* jipe de capota aberta: banheira baixa, para-brisa de quadro, santo-antônio, bancos à mostra e estepe atrás */
  const L=[], W=0xffffff, G=0x26353f, T=0x141517, C=0xb9c0c6, S=0x2a2622, K=0x1b1d20; const bx=(...a)=>L.push(vbox(...a));
  bx(3.7,1.05,8.0,0,-.42,0,W); bx(3.5,.34,2.7,0,.2,-2.6,W,.03); bx(3.3,.06,2.2,0,.39,-2.6,K); bx(3.5,.24,1.5,0,.18,3.2,W);
  /* portas baixas e painel */ [-1,1].forEach(s=>{ bx(.2,.62,3.3,s*1.75,.40,.55,W); bx(.24,.1,3.3,s*1.75,.74,.55,C); }); bx(3.3,.5,.3,0,.38,-1.2,K); L.push(vcyl(.36,.36,.07,14,'z',-.85,.78,-.86,T));
  /* para-brisa: quadro e vidro */ [-1,1].forEach(s=>bx(.13,1.18,.13,s*1.62,1.0,-1.42,C,.12)); bx(3.37,.13,.13,0,1.56,-1.35,C); bx(3.1,1.0,.05,0,1.0,-1.42,G,.12);
  /* bancos */ [-1,1].forEach(s=>{ bx(1.15,.26,1.1,s*.85,.22,.05,S); bx(1.15,1.0,.26,s*.85,.72,.62,S,-.12); }); bx(2.9,.26,1.0,0,.22,1.75,S); bx(2.9,.85,.24,0,.66,2.28,S,-.1);
  /* santo-antônio */ [-1,1].forEach(s=>{ bx(.15,1.5,.15,s*1.62,.95,1.05,K); bx(.13,.13,1.6,s*1.62,1.3,1.85,K,-.5); }); bx(3.39,.15,.15,0,1.68,1.05,K);
  /* frente: grade e faróis redondos; traseira: lanternas e estepe */ bx(2.0,.6,.1,0,-.2,-4.02,K); for(let k=-3;k<=3;k++) bx(.1,.5,.12,k*.26,-.2,-4.04,C); [-1,1].forEach(s=>{ L.push(vcyl(.32,.32,.14,14,'z',s*1.35,-.14,-4.03,0xfff2c8)); bx(.42,.3,.12,s*1.4,-.22,4.02,0xc8281e); bx(.08,.10,7.4,s*1.87,-.20,0,C); bx(.3,.22,.2,s*1.98,.62,-1.3,C);
    [-2.5,2.45].forEach(z=>{ L.push(vcyl(.86,.86,.6,18,'x',s*1.68,-.82,z,T),vcyl(.42,.42,.64,12,'x',s*1.7,-.82,z,C)); bx(.2,.2,2.1,s*1.87,-.06,z,W); }); });
  L.push(vcyl(.8,.8,.42,16,'z',0,.12,4.26,T),vcyl(.36,.36,.46,10,'z',0,.12,4.27,C)); bx(3.8,.36,.32,0,-.8,-4.04,C); bx(3.8,.36,.32,0,-.8,4.04,C); return vmerge(L); }
function makeDyn(){ // chamado uma vez, no fim da montagem da cidade
  const sh=m=>{ m.castShadow=m.receiveShadow=true; m.frustumCulled=false; scene.add(m); return m; }, D=DYS.drums, C=DYS.crates;
  if(D.length){ const rg=vmerge([-1.1,0,1.1].map(y=>vpaint(new THREE.TorusGeometry(1.01,.06,5,20).rotateX(Math.PI/2).translate(0,y,0),0x5a3a24))); DYS.dm=sh(new THREE.InstancedMesh(new THREE.CylinderGeometry(1,1,2.9,16),D[0].mat,D.length)); DYS.dr=sh(new THREE.InstancedMesh(rg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,metalness:.4}),D.length)); }
  if(C.length) DYS.cm=sh(new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),C[0].mat,C.length));
  if(CARS.length&&!DYS.car){ DYS.car=sh(new THREE.InstancedMesh(carBody(),carMat(),CARS.length)); const e=CAR_E; CARS.forEach((s,k)=>{ const y=(s.y!==undefined?s.y:ZY(CITY.x+s.x)+.45)+e[1], b=rbNew(new V3(CITY.x+s.x,y,CITY.z+s.z),new Q().setFromAxisAngle(UPY,s.ry),boxPts(e[0]*.96,e[1],e[2]*.98),{e:.12,mu:.7,im:.24,fl:5,cd:.002,sleep:true}); const o={x:b.p.x,z:b.p.z,hx:1,hz:1,y0:ZY(b.p.x),y1:y+e[1]}, pl={x:b.p.x,z:b.p.z,hx:1,hz:1,y1:y+e[1],dynp:true}; COL.push(o); PLAT.push(pl); Object.assign(b,{car:true,k,sz:5.6,ext:e,col:o,plat:pl,p0:b.p.clone(),q0:b.q.clone(),h0:e[1]}); o.dyn=b; DYN.push(b); dynPut(b); dynCol(b); carCol(b,s.c); }); /* carro de longe: mesma silhueta com ~1/6 dos triângulos. Divide material e cor por instância com o de perto, então pintura de dano e queimado continuam valendo para os dois sem mexer em quem chama setColorAt */ DYS.carL=sh(new THREE.InstancedMesh(carBody(1),DYS.car.material,CARS.length)); DYS.carL.setColorAt(0,FCOL.setHex(0xffffff)); DYS.carL.count=0; }
  const mk=(s,drum,k)=>{ const b=rbNew(new V3(s.x,s.y,s.z),new Q().setFromAxisAngle(UPY,s.ry),drum?drumPts(1,1.45):boxPts(s.sz/2,s.sz/2,s.sz/2),{e:drum?.34:.18,mu:drum?.45:.6,im:drum?1:.55,fl:9,cd:.002,sleep:true}); b.ky=drum?.62:.4; Object.assign(b,{drum,k,sz:s.sz||0,col:s.col,plat:s.plat,p0:b.p.clone(),q0:b.q.clone(),h0:drum?1.45:s.sz/2}); if(s.col) s.col.dyn=b; if(s.plat) s.plat.dynp=true; DYN.push(b); dynPut(b); };
  D.forEach((s,k)=>mk(s,true,k)); C.forEach((s,k)=>mk(s,false,k)); for(const b of DYN) if(!b.car&&!b.drum) b.sup=DYN.find(c=>c!==b&&!c.car&&!c.drum&&c.p.y<b.p.y-1&&b.p.y-c.p.y<(b.sz+c.sz)*.55&&Math.hypot(b.p.x-c.p.x,b.p.z-c.p.z)<1)||null; CGR.n=MGR.n=PGRD.n=-1; }
/* Um carro vive em duas malhas (perto e longe). Encolher a cópia do outro nível a zero não adiantaria: a placa processa
   todas as cópias de um InstancedMesh, então cada carro ocupa uma VAGA na malha do seu nível e a contagem de cada malha
   é só o que ela tem de verdade. b.sl é a vaga; a cor por instância segue a vaga, por isso passa por carCol */
function carPut(b,sx,sz){ const A=b.lo&&DYS.carL?DYS.carL:DYS.car; if(b.sl===undefined) b.sl=b.k; A.setMatrixAt(b.sl,PMX.compose(b.p,b.q,PV[9].set(sx||1,1,sz||1))); A.instanceMatrix.needsUpdate=true; }
function carCol(b,c){ b.cc=(c&&c.isColor)?c.clone():FCOL.clone().setHex(c); const A=b.lo&&DYS.carL?DYS.carL:DYS.car; if(b.sl===undefined) b.sl=b.k; A.setColorAt(b.sl,b.cc); A.instanceColor.needsUpdate=true; }
/* refaz as vagas quando algum carro muda de nível: cada malha recebe só os seus, em sequência, e a contagem acompanha */
function carSlots(){ if(!DYS.carL) return; let nh=0,nl=0; for(const b of DYN){ if(!b.car) continue; b.sl=b.lo?nl++:nh++; } DYS.car.count=nh; DYS.carL.count=nl; for(const b of DYN){ if(!b.car) continue; carPut(b,b.dx||1,b.dz||1); if(b.cc) carCol(b,b.cc); } }
function dynPut(b){ if(b.car){ carPut(b); return; } const s=b.drum?PV[9].set(1,1,1):PV[9].set(b.sz,b.sz,b.sz); PMX.compose(b.p,b.q,s); if(b.drum){ DYS.dm.setMatrixAt(b.k,PMX); DYS.dr.setMatrixAt(b.k,PMX); DYS.dm.instanceMatrix.needsUpdate=DYS.dr.instanceMatrix.needsUpdate=true; } else { DYS.cm.setMatrixAt(b.k,PMX); DYS.cm.instanceMatrix.needsUpdate=true; } }
function dynCol(b){ const c=b.col, u=PV[9].set(0,1,0).applyQuaternion(b.q); let hx,hz,hy; if(b.drum){ const s=k=>Math.sqrt(Math.max(0,1-k*k)); hy=Math.abs(u.y)*1.45+s(u.y); hx=Math.abs(u.x)*1.45+s(u.x); hz=Math.abs(u.z)*1.45+s(u.z); } else if(b.ext){ hx=hy=hz=0; [[1,0,0],[0,1,0],[0,0,1]].forEach((a,i)=>{ const w=PV[9].set(a[0],a[1],a[2]).applyQuaternion(b.q), e=b.ext[i]; hx+=Math.abs(w.x)*e; hy+=Math.abs(w.y)*e; hz+=Math.abs(w.z)*e; }); } else hx=hz=hy=b.sz/2+.1;
  const g=pGround(b.p.x,b.p.z,b.p.y), up=b.p.y-hy>g+1.2; for(const o of [c,b.plat]){ if(!o) continue; o.x=b.p.x; o.z=b.p.z; o.hx=hx; o.hz=hz; o.y1=up||b.gone?-1e9:b.p.y+hy; if(o.y0!==undefined) o.y0=b.p.y-hy; } }
function dynReset(){ for(const b of DYN){ if(b.sleep&&!b.moved) continue; b.p.copy(b.p0); b.q.copy(b.q0); b.v.set(0,0,0); b.w.set(0,0,0); b.sleep=true; b.moved=b.gone=b.wet=false; b.burnT=0; if(b.car&&b.hurt){ b.hurt=0; carCol(b,CARS[b.k].c); } dynPut(b); dynCol(b); } }
function dynTick(dt){ if(!DYN.length) return;
  for(const f of fighters){ if(!f.alive||f.deck||f.jumping) continue; const sp=Math.hypot(f.vel.x,f.vel.z); if(sp<6) continue; // robô correndo empurra tambor; caixa pesada não sai do lugar
    for(const b of DYN){ if(!b.drum||b.gone) continue; const dx=b.p.x-f.pos.x, dz=b.p.z-f.pos.z, d=dx*dx+dz*dz; if(d>7.8||Math.abs(b.p.y-f.pos.y-1.4)>2.6||(b.pT||0)>time) continue; const l=Math.sqrt(d)||1, k=(f.vel.x*dx+f.vel.z*dz)/l; if(k>4){ b.pT=time+.22; b.moved=true; rbKick(b,dx/l*k*.42,1,dz/l*k*.42,.16); } } }
  for(let i=0;i<DYN.length;i++){ const b=DYN[i]; if(b.burnT>0){ b.burnT-=dt; if(Math.random()<dt*16){ pFire(b.p.x+rand(-1.2,1.2),b.p.y+1,b.p.z+rand(-1.2,1.2),1.7,3); if(Math.random()<.7) pSmoke(b.p.x,b.p.y+2,b.p.z,true,1.8); } } const S=b.sup; if(S&&b.sleep&&!b.moved&&!b.held&&(S.gone||S.held||Math.hypot(S.p.x-b.p.x,S.p.z-b.p.z)>S.sz*.5)){ /* tiraram a de baixo: a de cima cai */ b.sleep=false; b.st=0; if(S.held){ b.by=S.held; b.byT=time; } } if(b.sleep||b.gone) continue; b.moved=true; rbStep(b,dt);
    for(let j=0;j<DYN.length;j++){ if(j===i) continue; const c=DYN[j], R=(b.drum?1.2:b.sz*.55)+(c.drum?1.2:c.sz*.55); const d=PV[10].subVectors(c.p,b.p), l2=d.lengthSq(); if(l2>R*R||l2<1e-6) continue; const l=Math.sqrt(l2); d.multiplyScalar(1/l); const vr=PV[11].subVectors(b.v,c.v).dot(d); b.p.addScaledVector(d,-(R-l)*.5); if(vr>1){ const im=vr*1.25/(b.im+c.im); b.v.addScaledVector(d,-im*b.im); c.sleep=false; c.st=0; c.moved=true; c.v.addScaledVector(d,im*c.im); c.w.x+=d.z*vr*.3; c.w.z-=d.x*vr*.3; } }
    if(b.hit>5&&(!b.sT||time-b.sT>.12)){ b.sT=time; if(AC&&!muted){ const a=Math.min(.22,att(b.p)*b.hit*.03); if(a>.01) noise(a,b.drum?.16:.1,b.drum?rand(420,640):rand(240,380),b.drum?5:1.4,'bandpass'); } if(b.hit>9) smokeS.add(b.p.x,b.p.y-1,b.p.z,rand(-2,2),2,rand(-2,2),.8,1.5,4,DUST0,DUST1,.4,-1,.8); }
    const lx=b.p.x-CITY.x, lz=b.p.z-CITY.z; if(b.p.y<-6) b.gone=true; dynPut(b); dynCol(b); } }
function dynShot(b,p,d,k){ b.moved=true; const r=PV[10].subVectors(p,b.p), j=(b.drum?5.5:b.car?.5:2.2)*(k||1); b.sleep=false; b.st=0; b.v.addScaledVector(d,j); b.v.y+=b.car?.1:1.2; b.w.add(PV[11].crossVectors(r,d).multiplyScalar(j*b.ii*1.6)); if(b.drum&&AC&&!muted) noise(Math.min(.14,att(p)*.5),.14,rand(900,1300),7,'bandpass'); }

/* ---------- 4. onda de choque ---------- */
let _blN=0;
function physBlast(p,sc){ const Rr=20+20*sc, R2=Rr*Rr, k0=34*Math.min(1.7,sc+.25);
  const push=(q,o)=>{ const d=PV[12].subVectors(q,p), l2=d.lengthSq(); if(l2>R2*o) return 0; const l=Math.sqrt(l2)||.1; d.multiplyScalar(1/l); return Math.pow(1-l/(Rr*Math.sqrt(o)),1.2); };
  for(const b of DYN){ if(b.gone) continue; const k=push(b.p,1); if(k>.04){ b.moved=true; const d=PV[12], s=k0*k*(b.drum?.5:b.car?.34:.3); rbKick(b,d.x*s,Math.abs(d.y)*s*.6+s*(b.car?.5:.75),d.z*s,b.car?.15:.22); if(b.car&&b.v.y>13) b.v.y=13; if(b.car){ b.hurt=(b.hurt||0)+k; if(k>.45&&!(b.burnT>0)){ b.burnT=rand(12,18); carCol(b,0x3a3430); } } } }
  for(const d of debris){ const b=d.rb; if(!b||b.gone||!b.gr) continue; const k=push(b.p,1); if(k>.05){ const n=PV[12], s=k0*k*b.im; d.rest=0; rbKick(b,n.x*s,s*.7,n.z*s,.12); } }
  if(FL.m) for(let i=0;i<FL.top;i++){ const f=FL.a[i]; if(!f.on||f.t<.15||f.wt) continue; const k=push(f.p,.7); if(k>.05){ const n=PV[12], s=k0*k*.9; f.rest=0; f.v.x+=n.x*s; f.v.y+=s*.6; f.v.z+=n.z*s; f.w=rand(6,18); } }
  for(const f of fighters){ if(!f.g||!f.spawned||f.deck) continue; const k=push(f.pos,.75); if(k<=.05) continue; const n=PV[12], s=k0*k*.62*(time-(f.brT||-9)<.3?.12:1); if(f.alive){ if(f.jumping){ f.vel.x+=n.x*s; f.vel.z+=n.z*s; f.vel.y+=s*.4; } else { f.vel.x+=n.x*s; f.vel.z+=n.z*s; f.vy=Math.min(17,Math.max(f.vy||0,s*.62)); f.kbT=Math.max(f.kbT||0,.35+k*.5); } } else if(f.dead){ f.vel.x+=n.x*s*1.3; f.vel.z+=n.z*s*1.3; f.dead.bv=Math.min(24,Math.max(f.dead.bv||0,s*1.05)); } }
  for(const a of ALLU){ if(!a.alive||a.landState||a.landed) continue; const k=push(a.pos,3); if(k<=.03) continue; const n=PV[12], s=k*13*Math.min(1.5,sc+.3); a.vel.x+=n.x*s; a.vel.y+=n.y*s; a.vel.z+=n.z*s; a.kr=(a.kr||0)+rand(-1,1)*k*3.2*sc; a.kp=(a.kp||0)+rand(-.5,1)*k*1.2*sc; } }
{ const e0=explode; explode=function(p,sc){ e0(p,sc); physBlast(p,sc); }; }

/* ---------- casas: desabam (afundam tortas, levantam poeira) e deixam entulho ---------- */
const FALLS=[], RUIN={m:null,n:0};
// monte de entulho que fica no lugar da casa (uma malha instanciada para a cidade toda)
function ruinAdd(h){ if(!h.hx) return -1; if(!RUIN.m){ const r=mulberry(77), L=[], C=[0xb9b2a6,0x8f897f,0x6f6a62,0x8c5038,0x55524e]; const bx=(w,H,d,x,y,z,c,rx,ry,rz)=>L.push(vpaint(new THREE.BoxGeometry(w,H,d).rotateX(rx).rotateZ(rz).rotateY(ry).translate(x,y,z),c));
      for(let i=0;i<64;i++){ const a=r()*6.283, d=Math.pow(r(),.62), H=(1-d*.86)*2.3; bx(.8+r()*2.2,.35+r()*.9,.6+r()*1.5,Math.cos(a)*d*8.4,H*(.3+r()*.7),Math.sin(a)*d*8.4,C[i%5],r()*1.2-.6,r()*3.1,r()*1.2-.6); }
      for(let i=0;i<9;i++){ const a=r()*6.283, d=r()*5; bx(.34,.34,5+r()*3,Math.cos(a)*d,1.2+r()*1.3,Math.sin(a)*d,0x4a2f1b,r()*.8-.4,r()*3.1,0); }
      for(let i=0;i<26;i++){ const a=r()*6.283, d=.25+r()*.75; bx(1.3,.12,.9,Math.cos(a)*d*8.6,.35+(1-d)*2,Math.sin(a)*d*8.6,0xc4502c,r()*.9-.45,r()*3.1,r()*.9-.45); }
      [[-1,0],[1,0],[0,-1],[0,1]].forEach((q,i)=>{ for(let k=0;k<3;k++){ const t=(k-1)*4.6+r()*1.4, H=.9+r()*2.6; if(q[0]) bx(.6,H,2.6+r()*2,q[0]*8.1,H/2,t,k?0xc9c2b4:0x8a847a,0,0,q[0]*-.06); else bx(2.6+r()*2,H,.6,t,H/2,q[1]*8.1,k?0xc9c2b4:0x8a847a,q[1]*.06,0,0); } });
      RUIN.m=new THREE.InstancedMesh(vmerge(L),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0}),city.houses.length+4); RUIN.m.frustumCulled=false; RUIN.m.castShadow=RUIN.m.receiveShadow=true; RUIN.m.count=0; scene.add(RUIN.m); }
  const k=RUIN.n++; RUIN.m.count=RUIN.n; ruinPut(k,h,0); RUIN.m.setColorAt(k,FCOL.set(h.col).lerp(PCW,.25)); RUIN.m.instanceColor.needsUpdate=true; return k; }
const PCW=new THREE.Color(0xb8b0a2);
function ruinPut(k,h,u){ PMX.compose(PV[8].set(CITY.x+h.x,ZY(CITY.x+h.x)+.15-(1-u)*3.2,CITY.z+h.z),PQ.setFromAxisAngle(UPY,(k*2.399)%6.283),PV[9].set((h.hx+h.hz)/17.2,.62,(h.hx+h.hz)/17.2)); RUIN.m.setMatrixAt(k,PMX); RUIN.m.instanceMatrix.needsUpdate=true; }
function houseFall(h,quiet){ const g=h.g; if(!g.userData.p0){ g.userData.p0=g.position.clone(); g.userData.r0=g.rotation.clone(); } houseBatch(h,false); g.visible=true; FALLS.push({h,g,t:0,T:h.tower?2.8:quiet?1.1:1.5,tx:rand(-.22,.22)*(h.tower?.5:1),tz:rand(-.22,.22)*(h.tower?.5:1),H:(h.h||9)+3,k:ruinAdd(h)}); const n=quiet?7:20; rubble(PV[13].set(CITY.x+h.x,ZY(CITY.x+h.x)+(h.h||8)*.45,CITY.z+h.z),h.col,n,(h.hx||6)*.9,(h.hz||6)*.9,(h.h||8)*.6); }
function fallsTick(dt){ for(let i=FALLS.length-1;i>=0;i--){ const f=FALLS[i], g=f.g, p0=g.userData.p0, r0=g.userData.r0; f.t+=dt; const u=Math.min(1,f.t/f.T), e=u*u; g.position.set(p0.x+rand(-.12,.12)*(1-u),p0.y-e*f.H,p0.z+rand(-.12,.12)*(1-u)); g.rotation.set(r0.x+f.tx*e,r0.y,r0.z+f.tz*e); if(f.k>=0&&f.k<RUIN.n) ruinPut(f.k,f.h,clamp(u*1.6-.6,0,1));
    if(Math.random()<dt*34){ const a=rand(0,6.28), hx=(f.h.hx||6), hz=(f.h.hz||6); smokeS.add(CITY.x+f.h.x+Math.cos(a)*hx,ZY(CITY.x+f.h.x+Math.cos(a)*hx)+rand(.5,3),CITY.z+f.h.z+Math.sin(a)*hz,Math.cos(a)*rand(5,13),rand(1,6),Math.sin(a)*rand(5,13),rand(1.6,3),4,15,DUST0,DUST1,.55,-1,.9); }
    if(u>=1){ g.visible=false; g.position.copy(p0); g.rotation.copy(r0); FALLS.splice(i,1); } } }
function physReset(){ FALLS.forEach(f=>{ f.g.position.copy(f.g.userData.p0); f.g.rotation.copy(f.g.userData.r0); }); FALLS.length=0; RUIN.n=0; if(RUIN.m) RUIN.m.count=0; dynReset(); flakesClear(); }
function physTick(dt){ if(dt<=0) return; flakesTick(dt); dynTick(dt); fallsTick(dt); }

/* ---------- 5. voo ----------
   A velocidade é um vetor de verdade: o nariz aponta, a asa faz força (k·V²·ângulo de ataque) e a trajetória vai atrás.
   Sai disso: derrapagem, inércia, curva apertada gasta energia, subida perde velocidade, devagar demais estola,
   asa quebrada levanta menos daquele lado. O limitador (fly-by-wire) impede estol por comando, não por falta de velocidade. */
const AIR={k:.074,kb:.05,st:.30,g:14};
Plane.prototype.fly=function(dt){
  const P=this.parts, I=this.in, tail=P.tail, eng=P.engine, A=AIR;
  const auth=(tail.alive?.45+.55*tail.hp/tail.max:.2)*(1-.12*(this.stabLost||0));
  const lL=P.wingL.alive?.45+.55*P.wingL.hp/P.wingL.max-(this.tipL?.1:0):0, lR=P.wingR.alive?.45+.55*P.wingR.hp/P.wingR.max-(this.tipR?.1:0):0, lift=(lL+lR)/2;
  const k=Math.min(1,9*dt), S=this.sm;
  let rollIn=I.roll, pitchIn=I.pitch;
  if(this.assist&&lift>.4&&tail.alive){
    _v1.set(1,0,0).applyQuaternion(this.q); _v2.set(0,1,0).applyQuaternion(this.q); _v3.set(0,0,-1).applyQuaternion(this.q);
    const bank=-Math.asin(clamp(_v1.y,-1,1)); let rc=I.roll, pc=I.pitch, locked=false;
    if(this.isPlayer){ let bt=null,bs=.2;
      for(let i=0;i<planes.length;i++){ const t=planes[i]; if(!t.alive||t.team===this.team) continue; _v4.subVectors(t.pos,this.pos); const dd=_v4.length(); if(dd>(this.cls==='sniper'?1400:900)||dd<15) continue; _v4.normalize(); const an=Math.acos(clamp(_v4.dot(_v3),-1,1)); if(an<bs){ bs=an; bt=t; } }
      this.lockW+=((bt?1:0)-this.lockW)*Math.min(1,2.5*dt); if(bt){ _qi.copy(this.q).invert(); const lc=_v4.subVectors(bt.pos,this.pos).applyQuaternion(_qi); const ex=Math.atan2(lc.x,-lc.z), ey=Math.atan2(lc.y,-lc.z); if(I.roll*ex>=-.01) rc+=clamp(ex*1.1,-.25,.25)*this.lockW; if(Math.abs(I.pitch)<.3){ pc+=clamp(ey*1.1,-.22,.22)*this.lockW; locked=true; } } }
    rollIn=(_v2.y<-.1&&Math.abs(I.roll)<.1&&this.np>.9)?(_v1.y>0?1:-1):clamp((clamp(rc,-1,1)*1.25-bank)*2.2,-1,1);
    this.np=Math.abs(I.pitch)<.08?this.np+dt:0; if(!locked&&this.np>.3&&_v2.y>.3) pc=clamp(-_v3.y*.6,-.3,.3)*Math.min(1,(this.np-.3)*2.5);
    pitchIn=pc;
    if((this.pos.y-Math.max(0,terrainH(this.pos.x,this.pos.z))<45||Math.max(terrainH(this.pos.x+_v3.x*110,this.pos.z+_v3.z*110),TRLTOP?TRLTOP(this.pos.x+_v3.x*110,this.pos.z+_v3.z*110)+6:-1e9)>this.pos.y-30||(TRLTOP&&TRLTOP(this.pos.x+_v3.x*190,this.pos.z+_v3.z*190)+6>this.pos.y-40))&&_v3.y<.4&&!nearOwnDeck(this,1300)) pitchIn=Math.max(pitchIn,.7); }
  if((this.flipT||0)>0) rollIn=0;
  const wA=(P.wingL.alive?1:0)+(P.wingR.alive?1:0);
  S.p+=(pitchIn*auth-S.p)*k; S.r+=(rollIn*(.3+.7*lift)*(wA>=2?1:.5)-S.r)*k; S.y+=(I.yaw*auth-S.y)*k;
  // alguém de fora mudou a velocidade (nitro, decolagem, freio)? reescala o vetor; vindo do convés ou recém-criado, ele nasce no rumo do nariz
  const fwd=_v2.set(0,0,-1).applyQuaternion(this.q); let V=this.vel.length();
  if(this._sp===undefined||V<1||this._fr===undefined||time-this._fr>.25){ this.vel.copy(fwd).multiplyScalar(this.speed); V=this.speed; } else if(Math.abs(this.speed-this._sp)>1e-3){ const s=this.speed/Math.max(1,V); this.vel.multiplyScalar(s); V*=s; }
  this._fr=time; V=Math.max(V,1);
  const qn=clamp(V*V/3600,.08,1.3), ca=clamp(.18+.82*Math.pow(V/56,1.5),.2,1); // pressão dinâmica: devagar os comandos ficam moles
  let pb=0; if(!tail.alive) pb-=.45; if(lift<.3) pb-=(.3-lift)*2; if(this.pos.y>1800) pb-=1;
  const rb=(lL-lR)*2.6*Math.max(.4,qn)+(lift<.05?Math.sin(time*3+this.aiT)*1.2:0);
  _v1.set(1,0,0).applyQuaternion(this.q);
  let pr=S.p*(this.assist||this.mouseAim?1.6:.8)*ca, yr=_v1.y*(this.assist||this.mouseAim?1.45:.6)*Math.min(1,lift*1.2)*ca;
  const wmax=A.k*V*A.st*Math.max(.3,lift)*.96, dem=Math.abs(pr)+Math.abs(yr)*.8; if(dem>wmax){ const s=wmax/dem; pr*=s; yr*=s; }
  this.kr=(this.kr||0)*Math.max(0,1-2.6*dt); this.kp=(this.kp||0)*Math.max(0,1-2.6*dt);
  _q1.setFromAxisAngle(AX,(pr+pb+this.kp)*dt); this.q.multiply(_q1);
  _q1.setFromAxisAngle(AZ,-(S.r*2.6*ca+rb+this.kr)*dt); this.q.multiply(_q1);
  if((this.flipT||0)>0){ this.flipT-=dt; _q1.setFromAxisAngle(AZ,-this.flip*(Math.PI*2/.75)*dt); this.q.multiply(_q1); }
  if((this.flipCd||0)>0) this.flipCd-=dt;
  _q1.setFromAxisAngle(AY,(-S.y*(this.mouseAim?.9:.4)*ca+(lR-lL)*.28*qn)*dt); this.q.multiply(_q1); // asa faltando também puxa o nariz (arrasto só de um lado)
  _q1.setFromAxisAngle(AY,yr*dt); this.q.premultiply(_q1);
  const hd=Math.hypot(this.pos.x,this.pos.z)||1; this.oob=Math.abs(this.pos.x)>3900||Math.abs(this.pos.z)>2800;
  if(this.oob){ fwd.set(0,0,-1).applyQuaternion(this.q); const tx=-this.pos.x/hd, tz=-this.pos.z/hd, s=fwd.z*tx-fwd.x*tz; _q1.setFromAxisAngle(AY,(s>0?1:-1)*1.1*dt); this.q.premultiply(_q1); }
  this.q.normalize(); fwd.set(0,0,-1).applyQuaternion(this.q);
  const up=PV[0].set(0,1,0).applyQuaternion(this.q), rt=PV[1].set(1,0,0).applyQuaternion(this.q), vd=PV[2].copy(this.vel).multiplyScalar(1/V);
  // forças
  const vf=vd.dot(fwd), al=Math.atan2(-vd.dot(up),vf), be=Math.atan2(vd.dot(rt),Math.max(.05,Math.abs(vf))), aa=Math.abs(al), q2=A.k*V*V;
  const stalled=aa>A.st, cl=stalled?A.st*Math.max(.22,1-(aa-A.st)*1.7):aa;
  const ld=PV[3].copy(up).addScaledVector(vd,-up.dot(vd)); if(ld.lengthSq()>1e-6) ld.normalize();
  const sd=PV[4].copy(rt).addScaledVector(vd,-rt.dot(vd)); if(sd.lengthSq()>1e-6) sd.normalize();
  const trim=stalled?0:clamp(A.g*ld.y,0,q2*A.st*.62)*Math.min(1,lift*1.35), aL=Math.min(q2*cl,V/Math.max(dt,.001)*.7)*Math.sign(al)*(.25+.75*lift);
  const aS=Math.min(A.kb*V*V*Math.min(Math.abs(be),.5),V/Math.max(dt,.001)*.6)*Math.sign(be);
  const cap=this.nitroT>0?150:this.turboOn?140:118;
  const er=eng.alive?eng.hp/eng.max:0, fu=this.fuel>0&&!this.propOut, load=1+.05*Math.min(1,this.fuel/100)+(this.hasBomb?.1:0)+(this.items&&this.items.armor?.05:0);
  const target=eng.alive&&fu?(R.stage==='live'?1.18:1)*(34+this.throttle*52)*this.spdMul*(this.hasBomb?.85:1)*(this.turboOn?1.34:1)*(.65+.35*Math.min(1,er*1.6))*(er<.35&&Math.sin(time*11+this.aiT)>.75?.75:1):0;
  let aF=0, aD=0; if(target>0){ if(V<target) aF=Math.min(24,.36*(target*target-V*V)/target)/load; else aD=.62*(V-target); } else aD=.0015*V*V;
  aD+=Math.abs(aL)*aa*.42+Math.abs(aS)*Math.abs(be)*.6; if(V>cap) aD+=3*(V-cap); aD+=(1-lift)*2.2*qn;
  const a=PV[5].set(0,-A.g,0).addScaledVector(ld,aL+trim).addScaledVector(sd,-aS).addScaledVector(fwd,aF).addScaledVector(vd,-Math.min(aD,V/Math.max(dt,.001)*.5));
  this.gl=(this.gl||1)+(((aL+trim)/A.g)-(this.gl||1))*Math.min(1,8*dt); this.al=al; this.be=be;
  this.vel.addScaledVector(a,dt); V=this.vel.length();
  // estabilidade: em estol o peso do nariz ganha, ele cai na direção do vento, uma asa afunda e a célula treme
  const slow=clamp((30-V)/14,0,1), sx=Math.max(stalled?clamp((aa-A.st)*2.4,.12,1.5):0,slow*(aa>.12?1:.2));
  if(sx>0&&dt>0&&V>2){ const ax=PV[6].crossVectors(fwd,vd), s=ax.length(); if(s>1e-3){ ax.multiplyScalar(1/s); _q1.setFromAxisAngle(ax,Math.min(Math.asin(Math.min(1,s)),sx*1.3*dt)); this.q.premultiply(_q1); }
    if(!this.stl) this.stl=Math.sin(this.aiT*7+time)>0?1:-1; _q1.setFromAxisAngle(AZ,(this.stl*sx*.55+Math.sin(time*23)*.35*sx)*dt); this.q.multiply(_q1);
    this.stT=(this.stT||0)+dt; if(this.isPlayer&&!this.unmanned&&!(R.stage==='live'&&LIVE.mode[0]!=='aviao')&&this.stT>.35){ shake=Math.max(shake,.10*sx); if(time-(this.stW||-9)>2.4){ this.stW=time; alertMsg('ESTOL! BAIXE O NARIZ E ACELERE'); } } } else { this.stT=0; this.stl=0; }
  this.speed=this._sp=Math.max(4,V);
  if(dt>0&&eng.alive) this.fuel=Math.max(0,this.fuel-dt*(this.throttle*.45+.25)*(this.turboOn?2.6:1)*1.2);
  if(this.turboOn&&dt>0){ this.root.localToWorld(_cc.set(0,0,3.4)); pFire(_cc.x,_cc.y,_cc.z,1.3,1); pFire(_cc.x,_cc.y,_cc.z,.8,1); }
  this.pos.addScaledVector(this.vel,dt); planeFlex(this,clamp((this.gl-1)*.011,-.05,.10),dt); this.root.updateMatrixWorld(true);
  if(dt>0&&V>50){ const ws=[P.wingL,P.wingR]; // asa ferida cede sob carga: agora conta a força G de verdade, além do rolamento
    for(let i=0;i<2;i++){ const w=ws[i]; if(!w.alive) continue; const r=w.hp/w.max;
      if(r<.55&&(Math.abs(S.r)>.75||this.gl>6)){ w.hp-=(.55-r)*40*dt+4*dt; this.shade(w); if(this.isPlayer&&time-this.warnT>2.5){ this.warnT=time; alertMsg('ASA CEDENDO — SOLTE A CURVA'); } if(w.hp<=0){ this.breakPart(w,false); break; } } } }
  if(dt>0&&this.gl>5.5&&V>62&&this.isPlayer) shake=Math.max(shake,Math.min(.05,(this.gl-5.5)*.012));
  const wt=eng.alive&&fu?(45+this.throttle*45):Math.min(30,V*.28); this.propW+=(wt-this.propW)*Math.min(1,(eng.alive?4:1.2)*dt); this.propA+=this.propW*dt; if(!eng.propGone) eng.prop.rotation.z=this.propA; // motor parado: a hélice gira de cata-vento
  if(eng.alive) eng.disc.visible=!eng.propGone&&this.propW>32;
  if(dt>0) planeContact(this,dt);
};
/* asa flexiona com a carga (mola amortecida) */
function planeFlex(p,tg,dt){ if(dt<=0) return; const h=Math.min(dt,.033); p.fxV=(p.fxV||0)+((tg-(p.fx||0))*260-(p.fxV||0)*15)*h; p.fx=clamp((p.fx||0)+p.fxV*h,-.08,.13); const L=p.parts;
  for(const s of [-1,1]){ const w=s<0?L.wingL:L.wingR; if(!w||!w.alive) continue; const a=p.fx*s, c=Math.cos(a), n=Math.sin(a), px=w.pivot.x-s*.85, py=w.pivot.y; w.group.rotation.z=a; w.group.position.set(s*.85+px*c-py*n,px*n+py*c,w.pivot.z); } }

/* ---------- 6. contato do avião com o mundo ---------- */
const CPT=[['nose',0,-.35,-4],['belly',0,-1,-.6],['tail',0,-.1,4],['wingL',-5.5,-.1,-.1],['wingR',5.5,-.1,-.1],['wingL',-1.9,-.1,-.1],['wingL',-3.7,-.1,-.1],['wingR',1.9,-.1,-.1],['wingR',3.7,-.1,-.1]];
function planeKick(p,r,q){ p.kr=clamp((p.kr||0)+r,-5,5); p.kp=clamp((p.kp||0)+q,-2.5,2.5); }
function planeContact(p,dt){
  const x=p.pos.x, z=p.pos.z, g0=Math.max(0,terrainH(x,z)), agl=p.pos.y-g0, city=flatY(x,z)!==null;
  const GOF=g0>.3?tpzOff(p):0; /* com o trem embaixo o pneu encosta antes da barriga */
  let ship=false; for(const D of DECKS) if(Math.abs(x-D.B.pos.x)<380&&Math.abs(z-D.B.pos.z)<380&&p.pos.y<D.B.deckY+60) ship=true;
  // rasante: o vácuo do avião levanta uma esteira de água ou de poeira
  if(agl<13&&p.speed>45&&camera.position.distanceToSquared(p.pos)<700*700){ const wt=terrainH(x,z)<0, k=1-agl/13; p.lwA=(p.lwA||0)+dt*(wt?130:46)*k; while(p.lwA>=1){ p.lwA-=1; const sd=Math.random()<.5?-1:1, w=PV[8]; p.root.localToWorld(w.set(sd*rand(1.5,4.5),0,rand(3,7))); const rt=PV[7].set(1,0,0).applyQuaternion(p.q); if(wt) smokeS.add(w.x,.4,w.z,rt.x*sd*rand(3,9)+p.vel.x*.12,rand(3,11)*k+1,rt.z*sd*rand(3,9)+p.vel.z*.12,rand(.6,1.5),2.2,rand(6,10),[.96,.98,1],[.80,.90,.97],.20*k+.05,-10,.8); else smokeS.add(w.x,g0+.5,w.z,rt.x*sd*rand(3,8)+p.vel.x*.1,rand(2,6)*k+1,rt.z*sd*rand(3,8)+p.vel.z*.1,rand(1,2),1.8,9,DUST0,DUST1,.34*k+.06,-1,.9); } }
  if(agl<34&&agl>0) planeTrees(p,dt,city); if(!p.alive) return;
  if(agl>(city?84:26)&&!ship&&!(TRNHI&&TRNHI(x,z,p.pos.y))){ p.gnd=0; return; } /* viaduto alto no vale também precisa ser consultado */
  const n=PV[7], w=PV[8]; let deep=0, nx=0, ny=1, nz=0, kind=0, bodyHit=false;
  for(let i=0;i<CPT.length;i++){ const c=CPT[i], wing=i>2, part=wing?p.parts[c[0]]:null; if(wing&&!part.alive) continue; if(i===2&&!p.parts.tail.alive) continue;
    p.root.localToWorld(w.set(c[1],c[2],c[3])); let o=boxAt(w,.2)||(ship&&i<5?shipBox(w):null); if(o&&(o.dyn||o.tree)) o=null;
    if(o&&o.hull&&p.liftT!==undefined&&time-p.liftT<2.5) o=null;
    if(o){ if(o.tree) treeFell(o.tree,p.vel.x,p.vel.z,2); if(o.wl) wallHit(w,wing?3:5,12,p.speed*.25,PV[9].copy(p.vel).normalize()); if(o.house){ const q=o.house; if(q.tower&&(q.hp-=wing?5:15)>0){ wreckHit(q,w,wing?3.2:6.5,wing?9:16,10); } else { q.hp=0; q.wp=w.clone(); collapseHouse(q); } }
      if(wing){ p.breakPart(part,false); p.vel.multiplyScalar(.8); planeKick(p,(c[1]<0?-1:1)*3.4,0); _q1.setFromAxisAngle(AY,(c[1]<0?1:-1)*.28); p.q.multiply(_q1); if(p.isPlayer) shake+=.7; if(!p.alive) return; continue; }
      if(!p.alive) return; if(i===2&&p.parts.tail.alive){ p.breakPart(p.parts.tail,false); p.vel.multiplyScalar(.8); continue; } p.kill(null,'crash'); return; }
    if(i>4) continue; let gy=pGround(w.x,w.z,w.y+3); const terr=PGx.terr, wat=gy<0; if(wat) gy=0; const d=gy+(wing||wat?0:GOF)-w.y; if(d<=0) continue;
    if(wat) n.set(0,1,0); else if(terr&&!city) pNormal(w.x,w.z,n); else n.set(0,1,0);
    if(wing){ // ponta da asa raspa: solta faísca/espuma, puxa o nariz e desgasta; muito fundo, arranca
      if(wat) for(let q=0;q<2;q++) smokeS.add(w.x,.4,w.z,rand(-3,3),rand(6,15),rand(-3,3),rand(.5,1),1.2,4,[1,1,1],[.85,.93,1],.7,-22,.4); else { for(let q=0;q<2;q++) pSpark(w.x,gy+.2,w.z,26); if(Math.random()<.5) smokeS.add(w.x,gy+.4,w.z,rand(-3,3),rand(2,6),rand(-3,3),rand(.7,1.3),1.5,6,DUST0,DUST1,.5,-1,.8); }
      const s=i===3?-1:1; planeKick(p,-s*7*dt*Math.min(3,1+d),0); _q1.setFromAxisAngle(AY,-s*1.1*dt); p.q.multiply(_q1); p.vel.multiplyScalar(1-.35*dt); part.hp-=(26+d*38)*dt*(p.speed/60); p.shade(part); if(p.isPlayer) shake=Math.max(shake,.14);
      if(part.hp<=0||d>(wat?2.6:3.2)){ p.breakPart(part,false); planeKick(p,s*2.6,0); if(!p.alive) return; } continue; }
    bodyHit=true; if(d>deep){ deep=d; nx=n.x; ny=n.y; nz=n.z; kind=wat?2:1; } }
  if(!bodyHit){ p.gnd=Math.max(0,(p.gnd||0)-dt*.5); if(p.pos.y<g0-2) p.crash(g0>2.8?'land':'water',g0); return; }
  n.set(nx,ny,nz); const vn=p.vel.dot(n), fw=PV[9].set(0,0,-1).applyQuaternion(p.q), up=PV[10].set(0,1,0).applyQuaternion(p.q), dive=-fw.dot(n), wings=(p.parts.wingL.alive?1:0)+(p.parts.wingR.alive?1:0);
  // batida de verdade (mergulho, de lado, capotado ou rápido demais contra o plano) explode; raso e nivelado raspa, quica e desliza de barriga
  if(GOF&&vn<-8.6&&kind!==2) tpzRip(p); /* pancada forte demais para o pneu aguentar */
  if(vn<(kind===2?-15:-17)||dive>.42||up.dot(n)<.5||!wings||(kind===2&&(p.skips||0)>4)){ p.crash(kind===2?'water':'land',g0); return; }
  const rodando=GOF>0&&!p.gearGone&&kind!==2&&dive<.34&&up.dot(n)>.72; /* pousou de roda: rola, não arrasta */
  const hard=Math.max(0,-vn); p.pos.addScaledVector(n,deep+.02); if(vn<0) p.vel.addScaledVector(n,-vn*(1+(hard>3?.32:0)));
  if(hard>2.5&&time-(p.bT||-9)>.25&&!rodando){ p.bT=time; const b=p.parts.body; b.hp-=hard*(kind===2?2.2:3.2); p.shade(b); if(p.isPlayer){ shake+=Math.min(.8,hard*.07); alertMsg(kind===2?'QUICOU NA ÁGUA!':'BARRIGA NO CHÃO!'); } sfx.crunch(p.pos); if(kind===2){ p.skips=(p.skips||0)+1; pSplash(p.pos.x,p.pos.z,1.8); p.vel.multiplyScalar(.86); } else { chunks(p.pos,partCol(b),5,14,false,p.vel); smokeS.add(p.pos.x,p.pos.y,p.pos.z,0,4,0,1.6,3,12,DUST0,DUST1,.55,-1,.9); }
    if(hard>6&&!p.parts.engine.propGone&&p.parts.engine.alive){ p.detachProp(); p.propOut=true; if(p.isPlayer) alertMsg('A HÉLICE BATEU! SEM MOTOR'); } if(b.hp<=0){ p.breakPart(b,false); return; } }
  // atrito e alinhamento com o piso
  const V=p.vel.length(), fr=(rodando?.5:kind===2?20:g0<9&&!city?21:13)*dt; /* areia da praia freia mais */ p.vel.multiplyScalar(Math.max(0,1-fr/Math.max(V,.5))); const ax=PV[11].crossVectors(up,n), s=ax.length(); if(s>1e-3){ ax.multiplyScalar(1/s); _q1.setFromAxisAngle(ax,Math.min(Math.asin(Math.min(1,s)),2.6*dt)); p.q.premultiply(_q1); }
  p.speed=p._sp=Math.max(rodando?0:4,p.vel.length()); p.gnd=(p.gnd||0)+dt; if(!rodando) p.parts.body.hp-=dt*4*(V/50); if(p.isPlayer) shake=Math.max(shake,.05+.1*Math.min(1,V/60));
  if(kind===2){ for(let q=0;q<3;q++) smokeS.add(p.pos.x+rand(-3,3),.4,p.pos.z+rand(-3,3),rand(-5,5),rand(6,16),rand(-5,5),rand(.6,1.2),1.4,6,[1,1,1],[.85,.93,1],.7,-22,.4); } else if(!rodando){ for(let q=0;q<3;q++) pSpark(p.pos.x+rand(-1.5,1.5),p.pos.y-1.4,p.pos.z+rand(-1.5,1.5),24); if(Math.random()<.6) smokeS.add(p.pos.x,p.pos.y-1,p.pos.z,rand(-4,4),rand(2,7),rand(-4,4),rand(1,2),2,9,DUST0,DUST1,.5,-1,.9); }
  if((V<11&&!rodando)||p.parts.body.hp<=0){ p.stopT=(p.stopT||0)+dt; if(p.stopT>(kind===2?.9:1.1)||p.parts.body.hp<=0){ if(kind===1&&p.parts.body.hp>0&&emergStop(p)) return; p.crash(kind===2?'water':'land',g0); } } else p.stopT=0;
  p.root.updateMatrixWorld(true); }
function planeTrees(p,dt,cz){ const L=cz?city.trunks:treesNear(p.pos.x,p.pos.z); if(!L) return; const rt=PV[7].set(1,0,0).applyQuaternion(p.q);
  for(let i=0;i<L.length;i++){ const t=L[i], tx=cz?CITY.x+t[0]:t[0], tz=cz?CITY.z+t[1]:t[1], dx=tx-p.pos.x, dz=tz-p.pos.z, d2=dx*dx+dz*dz; if(d2>110||t.dead||p.trT===t) continue; const ty=cz?ZY(tx):t[2], tr=cz?t[2]:t[4]; if(p.pos.y>ty+t[3]*1.15) continue; const s=dx*rt.x+dz*rt.z, along=Math.sqrt(Math.max(0,d2-s*s)); if(along>3+tr) continue;
    p.trT=t; treeFell(t,p.vel.x,p.vel.z,2); const yy=clamp(p.pos.y,ty+t[3]*.4,ty+t[3]); if(t.lamp===undefined) for(let k=0;k<14;k++) flake(tx+rand(-2,2),yy+rand(-2,2),tz+rand(-2,2),p.vel.x*rand(.1,.5)+rand(-9,9),rand(-2,10),p.vel.z*rand(.1,.5)+rand(-9,9),rand(.4,.9),.05,rand(.3,.7),k%4?0x4d7a26:0x5b3a20,rand(4,7),.05,false,.1);
    p.vel.multiplyScalar(.9); const wing=Math.abs(s)>2.2, w=p.parts[s<0?'wingL':'wingR']; planeKick(p,wing?(s<0?-1:1)*2.4:0,.3); if(p.isPlayer){ shake+=.35; } sfx.crunch(p.pos);
    if(wing&&w.alive) p.hit(w,24,p.lastAtt||null,null); else p.hit(p.parts.engine.alive?p.parts.engine:p.parts.body,26,p.lastAtt||null,null); if(!p.alive) return; } }
/* dois aviões se tocando: de frente explode os dois; de raspão arranca a asa que bateu e joga cada um para um lado */
function planeBump(a,b){ const d=a.pos.distanceTo(b.pos), Rm=7*Math.max(a.root.scale.x,b.root.scale.x); if(d>=Rm||(a.bmT||0)>time) return false; const vr=PV[10].subVectors(a.vel,b.vel).length();
  if(d<5.2||vr>120&&d<8){ a.kill(b,'colisão'); b.kill(a,'colisão'); return true; }
  a.bmT=b.bmT=time+1.2; const n=PV[11].subVectors(a.pos,b.pos).normalize();
  [[a,b,1],[b,a,-1]].forEach(q=>{ const p=q[0], o=q[1], l=PV[12].copy(o.pos); p.root.worldToLocal(l); const w=p.parts[l.x<0?'wingL':'wingR']; p.lastAtt=o; p.lastHitT=time; p.vel.addScaledVector(n,q[2]*13); planeKick(p,(l.x<0?-1:1)*3,rand(-1,1)); if(Math.abs(l.x)>1.6&&w.alive) p.breakPart(w,false); else p.hit(p.parts.body,46,o,null); if(p.isPlayer&&p.alive){ shake+=.8; alertMsg('BATIDA NO AR!'); } }); return true; }

/* ---------- suspensão no convés: o avião abaixa o nariz ao frear, senta na cauda ao acelerar e sacode nas emendas ---------- */
{ const l0=landTick; landTick=function(p,dt){ const st0=p.landState, r=l0(p,dt), st=p.landState; if(!p.alive||!p.parts) return r;
    if(st==='cold'||st==='warm'||st==='service') planeFlex(p,0,dt);
    if(dt>0&&(st==='taxi'||st==='hold'||st==='roll')&&R.stage==='live'){ const a=clamp((p.speed-(p.sV||0))/dt,-40,40); p.sV=p.speed; const h=Math.min(dt,.033), eng=st==='hold'?-p.throttle*.018:0;
      p.suV=(p.suV||0)+((a*.0011+eng-(p.su||0))*150-(p.suV||0)*9)*h+(p.speed>8&&Math.random()<dt*p.speed*.16?rand(-.09,.09):0); p.su=clamp((p.su||0)+p.suV*h,-.05,.05);
      p.srV=(p.srV||0)+((-(p.latV||0)*.006-(p.sr||0))*130-(p.srV||0)*8)*h+(p.speed>8&&Math.random()<dt*p.speed*.12?rand(-.08,.08):0); p.sr=clamp((p.sr||0)+p.srV*h,-.05,.05);
      _q1.setFromAxisAngle(AX,p.su); p.q.multiply(_q1); _q1.setFromAxisAngle(AZ,p.sr); p.q.multiply(_q1); planeFlex(p,p.speed*.0004+Math.abs(p.suV)*.02,dt); p.root.updateMatrixWorld(true); }
    else if(!st0||st!=='taxi') p.sV=p.speed;
    if(st) { p.skips=0; p.stopT=0; p.propOut=false; }
    return r; }; }
/* bala do avião/helicóptero contra casa, muro e navio; no chão raso ricocheteia */
function bulletWorld(b,p0){ const p=b.pos; if(p.y<70&&DECKS.length&&shipBox(p)){ for(let n=0;n<5;n++) pSpark(p.x,p.y,p.z,30); return true; }
  if(p.y<ZY(p.x)+72&&inZone(p.x,p.z)){ const q=PV[9]; for(let i=1;i<=8;i++){ q.lerpVectors(p0,p,i/8); const o=boxAt(q,0); if(!o) continue; p.copy(q); for(let n=0;n<4;n++) pSpark(q.x,q.y,q.z,24); smokeS.add(q.x,q.y,q.z,rand(-3,3),rand(1,5),rand(-3,3),rand(.5,.9),.8,3,DUST0,DUST1,.5,-2,.7);
        if(Math.random()<.5) flake(q.x,q.y,q.z,rand(-8,8),rand(3,12),rand(-8,8),rand(.2,.5),rand(.15,.3),rand(.2,.5),0xc9bda6,rand(4,7),0,false,.25); if(!b.rk) damageHousesAt(q,6,1.6); if(o.wl) wallShot(o.wl,q,90,PV[10].copy(b.vel).normalize()); return true; }
    for(const d of DYN){ if(d.gone||d.p.distanceToSquared(p)>9) continue; dynShot(d,p,PV[10].copy(b.vel).normalize(),1.6); return true; } }
  return false; }
function bulletRico(b){ if(b.rk||b.ric||b.pierce) return false; const s=b.vel.length(); if(Math.abs(b.vel.y)>s*.3||Math.random()>.4) return false; b.ric=true; b.pos.y=Math.max(b.pos.y,terrainH(b.pos.x,b.pos.z)+.4); b.vel.multiplyScalar(rand(.3,.5)); b.vel.y=Math.abs(b.vel.y)*.8+s*rand(.03,.14); b.vel.x+=rand(-.06,.06)*s; b.vel.z+=rand(-.06,.06)*s; b.dmg*=.25; b.life=Math.min(b.life,rand(.35,.7)); if(AC&&!muted&&Math.random()<.3){ const a=Math.min(.08,att(b.pos)*.4); if(a>.01) tone(rand(1900,2600),rand(600,900),.25,'sine',a); } return true; }

/* ---------- helicóptero ---------- */
function heliFlat(h){ return flatY(h.pos.x,h.pos.z)!==null||!!deckAt(h.pos.x,h.pos.z); }
function heliFloor(h){ return Math.max(0,pGround(h.pos.x,h.pos.z,h.pos.y)); }
const HPT=[[0,.2,-3.2],[0,.6,5.6],[-3.4,2.2,0],[3.4,2.2,0],[0,-1.2,0]];
/* casas, muros, torre do navio e árvores: encostão devagar empurra e fere o rotor; rápido demais derruba */
function heliContact(h,dt){ if(dt<=0||h.landed) return false; const city=inZone(h.pos.x,h.pos.z)&&h.pos.y<ZY(h.pos.x)+78, w=PV[8]; let ship=false; for(const D of DECKS) if(Math.abs(h.pos.x-D.B.pos.x)<100&&Math.abs(h.pos.z-D.B.pos.z)<200&&h.pos.y<D.B.deckY+55) ship=true;
  if(city||ship) for(const c of HPT){ h.root.localToWorld(w.set(c[0],c[1],c[2])); let o=city?boxAt(w,.1):null; if(o&&(o.dyn||w.y>o.y1-1.2&&c[1]<0)) o=null; if(!o&&ship){ o=shipBox(w); if(o&&o.hull) o=null; } if(!o) continue;
      const dx=o.ship?h.pos.x-w.x:h.pos.x-o.x, dz=o.ship?h.pos.z-w.z:h.pos.z-o.z, l=Math.hypot(dx,dz)||1, nx=dx/l, nz=dz/l, vn=-(h.vel.x*nx+h.vel.z*nz); 
      if(vn>26||h.vel.y<-16){ if(o.house){ o.house.hp=0; collapseHouse(o.house); } h.kill(null,'crash'); return true; }
      h.pos.x+=nx*.6; h.pos.z+=nz*.6; if(vn>0){ h.vel.x+=nx*(vn*1.5+3); h.vel.z+=nz*(vn*1.5+3); } h.vel.y=Math.max(h.vel.y,2); if(!(h.bmT>time)){ h.bmT=time+.5; h.kr=(h.kr||0)+rand(-1.4,1.4); h.kp=(h.kp||0)+rand(-.8,.8); for(let k=0;k<14;k++) pSpark(w.x,w.y,w.z,32); sfx.crunch(w); chunks(w,null,3,16,false,h.vel); if(h.parts.rotor.alive) h.hit(h.parts.rotor,Math.min(40,6+vn),h.lastAtt||null,null); if(h.isPlayer){ shake+=.4; alertMsg('CUIDADO: ROTOR NA PAREDE!'); } } break; }
  if(!city){ const L=treesNear(h.pos.x,h.pos.z); if(L) for(const t of L){ if(t.dead||h.pos.y-1>t[2]+t[3]) continue; const dx=h.pos.x-t[0], dz=h.pos.z-t[1], d=dx*dx+dz*dz; if(d>42) continue; if(h.trT!==t){ h.trT=t; if(d<20||h.speed>25) treeFell(t,-dx,-dz,1); for(let k=0;k<12;k++) flake(t[0]+rand(-2,2),h.pos.y+rand(0,4),t[1]+rand(-2,2),rand(-16,16),rand(2,12),rand(-16,16),rand(.4,.9),.05,rand(.3,.7),0x4d7a26,rand(4,7),.05,false,.1); if(h.parts.rotor.alive) h.hit(h.parts.rotor,12,h.lastAtt||null,null); h.kr=(h.kr||0)+rand(-1,1); if(h.isPlayer) shake+=.3; } const l=Math.sqrt(d)||1; h.vel.x+=dx/l*30*dt; h.vel.z+=dz/l*30*dt; h.vel.y+=14*dt; } }
  return !h.alive; }
/* vento do rotor: anel de poeira no chão, névoa na água, e empurra o que estiver solto embaixo */
function rotorWash(h,dt,agl,water){ if(dt<=0||agl>26||h.rotW<12||camera.position.distanceToSquared(h.pos)>420*420) return; const k=(1-agl/26)*h.rotW/28, gy=h.pos.y-2.15*(h.sc||1)-agl; if(gy<-1) return; h.wsA=(h.wsA||0)+dt*(water?110:46)*k; const dk=!!deckAt(h.pos.x,h.pos.z); // convés limpo: sem poeira
  while(h.wsA>=1){ h.wsA-=1; const a=rand(0,6.283), r=rand(4,8), c=Math.cos(a), s=Math.sin(a), v=rand(14,26)*k+4; if(dk) break; if(water) smokeS.add(h.pos.x+c*r,.5,h.pos.z+s*r,c*v,rand(.5,3)*k,s*v,rand(.8,1.6),2.4,rand(8,13),[.96,.98,1],[.80,.90,.97],.17*k+.04,-2,1.1); else smokeS.add(h.pos.x+c*r,gy+.5,h.pos.z+s*r,c*v,rand(1,3.5),s*v,rand(.9,1.8),1.6,8,DUST0,DUST1,.34*k+.06,-1,1.1); }
  if(FL.m) for(let i=0;i<FL.top;i++){ const f=FL.a[i]; if(!f.on||!f.rest||f.s.x>1) continue; const dx=f.p.x-h.pos.x, dz=f.p.z-h.pos.z, d=dx*dx+dz*dz; if(d<150&&Math.random()<dt*4*k){ const l=Math.sqrt(d)||1; f.rest=0; f.v.set(dx/l*12*k,rand(2,6)*k,dz/l*12*k); } } }

/* ---------- salto: pêndulo do paraquedas, vento e telhados ---------- */
{ const j0=jumpUpdate; jumpUpdate=function(i,dt){ const F=fighters[i], J=F.jumping; if(!J||!F.alive||dt<=0){ j0(i,dt); return; }
    const y0=F.pos.y, vx=F.vel.x, vz=F.vel.z, yw=F.yaw; j0(i,dt); if(!F.jumping) return; const wing=J.kind==='wing';
    if(F.pos.y<ZY(F.pos.x)+72){ const L=colNear(F.pos.x,F.pos.z); if(L) for(const o of L){ if(!o.house||!o.house.alive||o.house.rf&&!o.sub&&roofAt(F.pos.x,F.pos.z,y0)>=Math.min(y0,F.pos.y)-3) continue; const dx=F.pos.x-o.x, dz=F.pos.z-o.z, px=o.hx+1.2-Math.abs(dx), pz=o.hz+1.2-Math.abs(dz); if(px<=0||pz<=0||F.pos.y>=o.y1) continue;
          const ax=px<pz, s=Math.sign((ax?dx:dz)||1); if(y0>=o.y1-2.5){ F.pos.y=o.y1; F.vel.y=Math.max(F.vel.y,-1); if(ax){ F.pos.x+=s*11*dt; F.vel.x=s*11; } else { F.pos.z+=s*11*dt; F.vel.z=s*11; } } // caiu no telhado: escorrega para a beirada
          else { const im=Math.abs(ax?vx:vz); if(ax){ F.pos.x+=s*px; F.vel.x=s*im*.3; } else { F.pos.z+=s*pz; F.vel.z=s*im*.3; } if(im>30&&!(J.hitT>time)){ J.hitT=time+1; F.hp-=Math.min(45,(im-30)*1.1); sfx.crunch(F.pos); if(i===0&&!LIVE.auto){ shake+=.6; alertMsg('BATEU NA PAREDE!'); } if(F.hp<=0){ F.die(null,'queda'); return; } if(wing) openChute(F); } } } }
    // balanço: o corpo atrasa em relação ao velame (chute) ou à curva (wingsuit) e volta como pêndulo
    const c=Math.cos(F.yaw), s=Math.sin(F.yaw), ax=(F.vel.x-vx)/dt+Math.sin(time*.8+i)*2.2, az=(F.vel.z-vz)/dt+Math.cos(time*.63+i*2)*1.6, af=clamp(ax*s+az*c,-40,40), al=clamp(ax*c-az*s,-40,40), h=Math.min(dt,.033), w2=wing?30:9, dm=wing?7:1.5;
    J.swX=J.swX||0; J.swZ=J.swZ||0; J.svX=(J.svX||0)+((wing?-af*.002:af*.022)-J.swX)*w2*h-(J.svX||0)*dm*h; J.svZ=(J.svZ||0)+((wing?-al*.004:al*.03)-J.swZ)*w2*h-(J.svZ||0)*dm*h; J.swX=clamp(J.swX+J.svX*h,-.55,.55); J.swZ=clamp(J.swZ+J.svZ*h,-.55,.55);
    if(wing) F.g.rotation.x+=Math.sin(time*21+i)*.006*Math.min(2,F.vel.length()/60); F.g.rotation.x+=J.swX; F.g.rotation.z+=J.swZ; }; }
/* cápsulas do fuzil e do helicóptero */
{ const s0=Fighter.prototype.shoot; Fighter.prototype.shoot=function(){ const a=this.ammo[this.weapon], m=a?a.mag:0, r=s0.apply(this,arguments); if(a&&a.mag<m&&camera.position.distanceToSquared(this.pos)<110*110){ const c=Math.cos(this.yaw), s=Math.sin(this.yaw), p=PV[13]; this.center(p); p.x+=s*1.5-c*.7; p.y+=.9; p.z+=c*1.5+s*.7; const e=rand(6,10); brass(p,this.vel.x-c*e+s*rand(-1,1),rand(5,9),this.vel.z+s*e+c*rand(-1,1),1.15); } return r; }; }
{ const h0=heliShoot; heliShoot=function(h){ h0(h); if(camera.position.distanceToSquared(h.pos)<160*160){ const p=h.root.localToWorld(PV[13].set(1.1,-.6,-1.6)), c=Math.cos(h.yaw), s=Math.sin(h.yaw); brass(p,h.vel.x+c*rand(4,8),h.vel.y+rand(-1,2),h.vel.z-s*rand(4,8),1.7); } }; }
