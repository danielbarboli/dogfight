/* ================= EQUIPAMENTO VISÍVEL: tudo que se compra aparece montado no avião, no helicóptero e no robô ================= */
/* ---------- robô mais bonito: normais suaves (com quina viva onde o ângulo é forte) ---------- */
function smoothGeo(g,deg){ const cr=Math.cos(deg*Math.PI/180); g=g.index?g.toNonIndexed():g; const p=g.attributes.position, n=p.count, fn=[], map=new Map(), key=[]; const A=new V3(),B=new V3(),C=new V3();
  for(let i=0;i<n;i+=3){ A.fromBufferAttribute(p,i); B.fromBufferAttribute(p,i+1); C.fromBufferAttribute(p,i+2); B.sub(A); C.sub(A); const f=new V3().crossVectors(B,C); const ar=f.length(); if(ar>0) f.multiplyScalar(1/ar); f.ar=ar; for(let k=0;k<3;k++){ fn.push(f); const s=Math.round(p.getX(i+k)*3e3)+'_'+Math.round(p.getY(i+k)*3e3)+'_'+Math.round(p.getZ(i+k)*3e3); key.push(s); let L=map.get(s); if(!L) map.set(s,L=[]); L.push(f); } }
  const N=new Float32Array(n*3); for(let i=0;i<n;i++){ const f=fn[i]; let x=0,y=0,z=0; for(const o of map.get(key[i])) if(o.dot(f)>=cr){ x+=o.x*o.ar; y+=o.y*o.ar; z+=o.z*o.ar; } const l=Math.hypot(x,y,z)||1; N[i*3]=x/l; N[i*3+1]=y/l; N[i*3+2]=z/l; } g.setAttribute('normal',new THREE.BufferAttribute(N,3)); return g; }

/* peças do robô desenhadas numa escala em que ele mede 1,5: servem no que anda, no piloto e no artilheiro */
const RG={};
function shellBand(r0,r1,y0,y1,a0,a1,th,c,bul){ // casca curva (colete, capacete): a=0 é a frente (+z)
  const n=16, m=5, O=[], I=[]; const at=(u,v,off)=>{ const a=a0+(a1-a0)*u, y=y0+(y1-y0)*v, r=r0+(r1-r0)*v+(bul||0)*Math.sin(v*Math.PI)+off; return [Math.sin(a)*r,y,Math.cos(a)*r]; };
  for(let j=0;j<=m;j++){ const L=[], K=[]; for(let i=0;i<=n;i++){ L.push(at(i/n,j/m,th)); K.push(at(i/n,j/m,0)); } O.push(L); I.push(K); }
  const parts=[loft(O)]; const edge=(P,Q)=>parts.push(loft([P,Q])); edge(I[m],O[m]); edge(O[0],I[0]); edge(O.map(l=>l[0]),I.map(l=>l[0])); edge(I.map(l=>l[n]),O.map(l=>l[n]));
  return parts.map(g=>vpaint(g,c)); }
function robotGearGeo(k,team){ const id=k+team; if(RG[id]) return RG[id]; const L=[], P=Math.PI, D2=0x33383e, T=team==='A'?{c:0x4a4034,d:0x2c2620,t:0xc4382c}:{c:0x2b3646,d:0x1a212c,t:0x3b82e6}, K=0x15171a, M=0x8a9198;
  if(k==='vest'){
    L.push(...shellBand(.392,.372,.45,.80,-.95,.95,.045,T.c,.018),...shellBand(.392,.372,.45,.80,P-.95,P+.95,.045,T.c,.018));
    L.push(...shellBand(.392,.394,.47,.62,.92,P-.92,.028,T.d,.01),...shellBand(.392,.394,.47,.62,P+.92,2*P-.92,.028,T.d,.01));
    [-1,1].forEach(s=>{ L.push(vbox(.085,.05,.40,s*.20,.835,.0,T.c,0,0,s*-.35)); });
    // três porta-carregadores na frente, rádio, faca e placa com a cor do time
    [-.17,0,.17].forEach(x=>{ const z=Math.sqrt(.445*.445-x*x)+.022; L.push(vbox(.125,.155,.075,x,.545,z,T.d,0,x*2.4),vbox(.13,.05,.085,x,.615,z+.002,T.c,0,x*2.4),vbox(.03,.05,.012,x,.60,z+.046,M,0,x*2.4)); });
    L.push(vbox(.20,.055,.02,0,.725,.437,T.t),vbox(.24,.075,.012,0,.725,.430,K));
    L.push(vbox(.085,.16,.06,-.30,.68,.345,K,0,-.7),vrod([-.32,.75,.33],[-.36,.98,.30],.008,K,6));
    L.push(vbox(.30,.24,.10,0,.64,-.455,T.d),vbox(.26,.05,.11,0,.745,-.46,T.c),vbox(.20,.06,.02,0,.62,-.512,T.t)); [-.36,.36].forEach(x=>L.push(vbox(.05,.12,.12,x*1.12,.545,-.05,K)));
  } else if(k==='helmet'){
    const C=.925, R=(r,sy,a,b,c)=>vpaint(new THREE.SphereGeometry(r,40,20,0,P*2,a,b).scale(1,sy,1).translate(-.012,C,-.012),c), at=(r,ph,th)=>[-.012+Math.sin(th)*Math.sin(ph)*r,C+Math.cos(ph)*r*.915,-.012+Math.cos(th)*Math.sin(ph)*r];
    L.push(R(.606,.915,0,P*.395,T.c),vpaint(new THREE.TorusGeometry(.577,.017,8,48).rotateX(P/2).translate(-.012,1.108,-.012),T.d));
    // faixa da cor do time, trilhos, lanternas, suporte e bateria atrás
    L.push(...shellBand(.590,.560,1.135,1.20,-P,P,.018,T.t,.006));
    { const a=at(.63,.62,0); L.push(vbox(.13,.03,.13,a[0],a[1]-.02,a[2]-.02,K,.62)); [-.052,.052].forEach(o=>{ const y=a[1]+.055, z=a[2]+.035; L.push(vpaint(new THREE.CylinderGeometry(.036,.040,.15,14).rotateX(P/2-.55).translate(a[0]+o,y,z),K),vpaint(new THREE.CylinderGeometry(.031,.031,.012,14).rotateX(P/2-.55).translate(a[0]+o,y+.041,z+.066),0x2fae6a)); }); L.push(vbox(.075,.022,.05,a[0],a[1]+.05,a[2]+.03,D2)); }
    [-1,1].forEach(s=>{ L.push(vbox(.045,.07,.36,s*.585-.012,1.17,-.02,K,0,0,s*.35),vcyl(.040,.040,.15,12,'z',s*.622-.012,1.19,.17,K),vcyl(.032,.032,.01,12,'z',s*.622-.012,1.19,.25,0xfff2c0)); L.push(...shellBand(.600,.606,.93,1.10,s>0?.95:-1.55,s>0?1.55:-.95,.018,T.d)); });
    L.push(vbox(.24,.11,.07,-.012,1.17,-.592,K,.2)); for(let i=0;i<5;i++){ const q=at(.607,.28+i*.0,i*1.2566+.6); L.push(vbox(.09,.012,.035,q[0],q[1],q[2],T.d,0,i*1.2566+.6)); }
  } else if(k==='kit'){
    L.push(vbox(.16,.19,.11,-.40,.46,-.16,0xe0a828,0,.9),vbox(.17,.03,.12,-.40,.50,-.16,K,0,.9),vrod([-.44,.56,-.24],[-.47,.70,-.27],.014,0xd23a2a,6),vrod([-.40,.56,-.27],[-.42,.70,-.31],.014,0xd23a2a,6));
  }
  return RG[id]=vmerge(L); }
let RGM=null; const RBONE={vest:'Torso',helmet:'Head',kit:'Torso'};
function robotBone(m,n){ let r=null; m.traverse(o=>{ if(!r&&!o.isMesh&&o.name===n) r=o; }); return r; }
const _rm=new THREE.Matrix4(), _rm2=new THREE.Matrix4();
/* m precisa estar na pose de descanso; prende a peça no osso certo mantendo o encaixe */
function robotGearAdd(m,k,team){ const b=robotBone(m,RBONE[k]); if(!b) return null; RGM=RGM||robotWear(new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.72,metalness:.12}),1); m.updateWorldMatrix(true,true);
  const me=new THREE.Mesh(robotGearGeo(k,team),RGM); const s=ROBOT.h/1.5; _rm.copy(b.matrixWorld).invert().multiply(m.matrixWorld).multiply(_rm2.makeScale(s,s,s)); _rm.decompose(me.position,me.quaternion,me.scale); me.userData.s0=me.scale.clone(); me.castShadow=me.receiveShadow=true; me.frustumCulled=false; b.add(me); return me; }
/* liga/desliga colete, capacete e kit conforme o que a pessoa tem; com animação se for na loja */
function dressRobot(F,anim){ if(!F.robo||!F.gear||!F.robot) return; const it=F.items||{}; for(const k in F.gear){ const on=!!it[k==='vest'?'armor':k], e=F.gear[k]; if(!e) continue; if(on!==e.userData.on){ e.userData.on=on; e.visible=on; e.userData.t=on&&anim?0:1; if(on&&anim) clankFx(e); if(!e.userData.t0) e.scale.copy(e.userData.s0); } } }
function gearTick(F,dt){ if(!F.gear) return; for(const k in F.gear){ const e=F.gear[k]; if(!e||e.userData.t>=1) continue; e.userData.t=Math.min(1,e.userData.t+dt/.45); const u=backOut(e.userData.t); e.scale.copy(e.userData.s0).multiplyScalar(1+(1-u)*.9); } }
const backOut=t=>{ const c=1.9; return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2); };
const _ck=new V3();
function clankFx(o){ setTimeout(()=>{ try{ o.getWorldPosition(_ck); if(o.geometry&&o.geometry.boundingSphere) _ck.copy(o.geometry.boundingSphere.center).applyMatrix4(o.matrixWorld); for(let i=0;i<14;i++) pSpark(_ck.x,_ck.y,_ck.z,9); }catch(e){} if(AC&&!muted){ noise(.5,.07,3200,1.6,'bandpass',1500); tone(1250,620,.16,'triangle',.11); tone(210,90,.12,'triangle',.22); } },300); }

/* ---------- braços de verdade segurando a arma: dois ossos por braço, resolvidos por cinemática inversa ---------- */
const _h1=new V3(),_h2=new V3(),_h3=new V3(),_h4=new V3(),_h5=new V3(),_h6=new V3(),_hq1=new Q(),_hq2=new Q(),_hq3=new Q(),_hs=new V3();
function boneAim(b,from,to){ // gira o osso para levar a direção "from" (mundo) em "to" (mundo)
  _hq1.setFromUnitVectors(from,to); b.parent.matrixWorld.decompose(_hs,_hq2,_hs); b.matrixWorld.decompose(_hs,_hq3,_hs); _hq3.premultiply(_hq1); b.quaternion.copy(_hq2.invert().multiply(_hq3)); b.updateWorldMatrix(false,false); }
function reachArm(A,T,pole){ const U=A.up,Lo=A.lo,E=A.end; U.updateWorldMatrix(true,false); Lo.updateWorldMatrix(false,false); E.updateWorldMatrix(false,false);
  const pU=_h1.setFromMatrixPosition(U.matrixWorld), pL=_h2.setFromMatrixPosition(Lo.matrixWorld), pE=_h3.setFromMatrixPosition(E.matrixWorld), L1=pU.distanceTo(pL), L2=pL.distanceTo(pE);
  const D=_h4.subVectors(T,pU); let d=D.length(); if(d<1e-3) return; D.multiplyScalar(1/d); d=Math.min(d,(L1+L2)*.996); d=Math.max(d,Math.abs(L1-L2)*1.02);
  const ca=clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1), sa=Math.sqrt(1-ca*ca); const P=_h5.copy(pole).addScaledVector(D,-pole.dot(D)); if(P.lengthSq()<1e-6) P.set(0,-1,0); P.normalize();
  const el=_h6.copy(D).multiplyScalar(ca).addScaledVector(P,sa).normalize();
  boneAim(U,pL.sub(pU).normalize(),el); Lo.updateWorldMatrix(false,false); E.updateWorldMatrix(false,false);
  pL.setFromMatrixPosition(Lo.matrixWorld); pE.setFromMatrixPosition(E.matrixWorld).sub(pL).normalize(); const w=_h4.copy(T).sub(pL).normalize(); boneAim(Lo,pE,w); }
function robotArms(m){ const g=n=>robotBone(m,n), a={R:{up:g('UpperArmR'),lo:g('LowerArmR'),end:g('Palm2R')},L:{up:g('UpperArmL'),lo:g('LowerArmL'),end:g('Palm2L')},torso:g('Torso_1')}; return a.R.up&&a.L.up&&a.R.end&&a.L.end?a:null; }
const GRIP={pistola:{r:[0,-.05,-.03],l:[.03,-.055,.0],s:1.5},smg:{r:[0,-.07,-.03],l:[0,-.06,.17],s:1.35},fuzil:{r:[0,-.07,-.06],l:[0,-.02,.26],s:1.25},sniper:{r:[0,-.06,-.06],l:[0,-.03,.24],s:1.25}};
const _g1=new V3(),_g2=new V3(),_g3=new V3(),_ge=new THREE.Euler(0,0,0,'YXZ');
function holdGun(F,dt){ const G=F.gunG, A=F.arms; if(!G||!A||!G.visible||!F.alive||F.jumping||F.brdClip||F.vt||F.carry) return;
  const w=F.weapon, g=GRIP[w]||GRIP.fuzil, pist=w==='pistola', hot=F.trig||F.scoped||(F.ai&&F.ai.see&&!F.isPlayer)||(F.isPlayer&&!F.botCtl&&(mouse.right||mouse.down))||time-(F.shotT||-9)<1;
  F.aimW=(F.aimW||0)+((hot?1:0)-(F.aimW||0))*Math.min(1,dt*(hot?16:6)); const k=F.aimW, rl=F.reloadT>0?Math.sin(Math.min(1,(MWEAP[w].reload-F.reloadT)/MWEAP[w].reload)*Math.PI):0;
  const run=Math.min(1,Math.hypot(F.vel.x,F.vel.z)/RUN), ph=F.walk||0, by=Math.abs(Math.sin(ph))*.03*run, bx=Math.sin(ph)*.02*run, kk=F.kick||0;
  // pronto-baixo (cano para o chão, cruzado no peito) -> mirando (na altura do ombro, na direção do tiro)
  const ax=pist?-.10:-.15, ay=pist?.66:.63, az=pist?.50:.34, lx=pist?-.16:-.13, ly=pist?.50:.52, lz=pist?.46:.43;
  G.position.set(lx+(ax-lx)*k+bx,ly+(ay-ly)*k+by-rl*.08,lz+(az-lz)*k-kk*.06); const pit=clamp(F.pitch||0,-1.1,1.1);
  _ge.set((pist?.55:w==='sniper'?.16:.26)*(1-k)-pit*k-kk*.09+rl*.5,(pist?.31:w==='sniper'?.98:.82)*(1-k),rl*.5); /* arma comprida fica atravessada no peito, sem o cano bater no pé */ G.quaternion.setFromEuler(_ge); G.scale.setScalar(g.s);
  if(F.showOff){ // vitrine: arma comprida atravessada na altura da barriga, cano para fora do corpo, sem cruzar o rosto nem a perna
    if(pist){ G.position.set(-.06,.55,.47); _ge.set(-.75,.95,-.25,'YXZ'); } else { G.position.set(-.13,.50,.47); _ge.set(-.16,1.22,.10,'YXZ'); } G.quaternion.setFromEuler(_ge); }
  if(pit&&k>.01&&!F.showOff){ const c=Math.cos(pit*k), s=Math.sin(pit*k), dy=G.position.y-.66, dz=G.position.z; G.position.y=.66+dy*c+dz*s; G.position.z=dz*c-dy*s; }
  G.updateWorldMatrix(true,true); const c=Math.cos(F.g.rotation.y), s=Math.sin(F.g.rotation.y);
  G.localToWorld(_g1.set(g.r[0],g.r[1],g.r[2])); G.localToWorld(_g2.set(g.l[0],g.l[1]-rl*.10,g.l[2]-rl*.1));
  reachArm(A.R,_g1,_g3.set(-c*.75-s*.35,-.75,s*.75-c*.35)); reachArm(A.L,_g2,_g3.set(c*.8-s*.2,-.8,-s*.8-c*.2)); }

/* ================= AVIÃO: peças compráveis ================= */
const EQG={};
function eqGeo(k,s){ const id=k+(s||0); if(EQG[id]) return EQG[id]; const L=[], K=0x17191c, D=0x33383e, S=0x8d959c, H=0xc9d0d6, Y=0xe0a828, O=0x59634c, R=0xc4382c, P=Math.PI;
  const tube=(x,y,z,r,l,c,n)=>vcyl(r,r,l,n||12,'z',x,y,z,c), nose=(x,y,z,r,l,c)=>vpaint(new THREE.ConeGeometry(r,l,14).rotateX(-P/2).translate(x,y,z),c), ball=(x,y,z,r,c,sx,sy,sz)=>vpaint(new THREE.SphereGeometry(r,16,10).scale(sx||1,sy||1,sz||1).translate(x,y,z),c);
  const mg=(x,y,z,l,r)=>{ L.push(tube(x,y,z-l/2,r,l,K,10)); for(let i=0;i<6;i++) L.push(tube(x,y,z-l*.18-i*l*.085,r*1.45,l*.045,D,10)); L.push(tube(x,y,z-l-.03,r*1.55,.12,S,10),tube(x,y,z-l-.092,r*.75,.01,0x000000,10)); };
  if(k==='mg0'){ mg(0,0,.15,1.05,.045); L.push(vbox(.16,.14,.42,0,0,.2,D)); }
  else if(k==='guns'){ // duas metralhadoras pesadas por asa, com carenagem e fita de munição
    [-.40,.40].forEach(o=>{ mg(s*2.45+o,-.13,-1.02,1.35,.066); L.push(ball(s*2.45+o,-.03,-.55,.17,D,1,.75,3.2)); });
    L.push(vbox(1.16,.10,.62,s*2.45,.03,-.18,D),vbox(1.0,.04,.50,s*2.45,.09,-.18,S)); for(let i=0;i<9;i++) L.push(vcyl(.03,.03,.20,8,'z',s*2.45-.40+i*.10,.13,-.18,Y)); }
  else if(k==='rk1'||k==='rk2'){ const y=k==='rk1'?-.50:-.80; [-.34,.34].forEach(o=>{ const x=s*3.62+o; L.push(tube(x,y,0,.10,1.45,O),nose(x,y,-.90,.10,.36,Y),tube(x,y,-.55,.106,.09,R),tube(x,y,.70,.075,.12,K)); for(let i=0;i<4;i++){ const a=i*P/2+P/4; L.push(vpaint(new THREE.BoxGeometry(.02,.22,.26).translate(0,.16,0).rotateZ(a).translate(x,y,.56),D)); } if(k==='rk1') L.push(vbox(.06,.24,.75,x,-.32,0,K)); else L.push(vbox(.05,.14,.5,x,-.65,0,K)); }); }
  else if(k==='missile'){ const x=s*4.72, y=-.36; L.push(vbox(.09,.24,1.0,x,-.17,.1,D),tube(x,y,-.05,.135,2.5,0xe9edf0,16),ball(x,y,-1.32,.133,0x1d2733,1,1,1.7),tube(x,y,-1.22,.137,.10,R,16),tube(x,y,.55,.138,.08,Y,16),tube(x,y,1.24,.10,.14,K,14)); [[-.75,.30,.30],[.98,.44,.50]].forEach(f=>{ for(let i=0;i<4;i++){ const a=i*P/2+P/4, h=f[1]; const g=new THREE.CylinderGeometry(.5,.5,.022,3,1).scale(f[2]*1.1,1,h*1.15).rotateX(P/2).rotateY(P/2); L.push(vpaint(g.translate(0,h*.5,0).rotateZ(a).translate(x,y,f[0]),S)); } }); }
  else if(k==='engine'){ // compressor no queixo + tomadas laterais cromadas + coletores
    L.push(vpaint(new THREE.CylinderGeometry(.34,.42,1.35,22,1,true).rotateX(P/2).scale(1.25,.85,1).translate(0,-1.13,-2.72),H),vpaint(new THREE.TorusGeometry(.345,.05,10,26).scale(1.25,.85,1).translate(0,-1.13,-3.40),Y),vpaint(new THREE.CircleGeometry(.34,22).rotateY(P).scale(1.25,.85,1).translate(0,-1.13,-3.22),0x08090a)); for(let i=0;i<9;i++) L.push(vpaint(new THREE.BoxGeometry(.05,.30,.05).translate(0,.17,0).rotateZ(i/9*P*2).scale(1.25,.85,1).translate(0,-1.13,-3.27),S));
    [-1,1].forEach(q=>{ L.push(vpaint(new THREE.TorusGeometry(.26,.10,12,24).rotateY(P/2).translate(q*1.04,-.02,-2.62),H),vcyl(.13,.13,.24,14,'x',q*1.10,-.02,-2.62,D),vrod([q*1.04,-.27,-2.55],[q*1.02,-.35,-1.55],.085,S,10),vrod([q*1.02,-.35,-1.55],[q*1.08,-.42,-1.15],.10,0x6a4a34,10)); for(let i=0;i<5;i++) L.push(vcyl(.055,.045,.32,8,'z',q*1.0,.26+i*.12,-2.35+i*.03,H)); }); }
  else if(k==='armor'){ // chapas aparafusadas na cabine e no nariz
    [-1,1].forEach(q=>{ const pl=(z,y,w,h,x,ry)=>{ L.push(vbox(.055,h,w,q*x,y,z,D,0,q*(ry||0),q*-.10)); [[-1,-1],[-1,1],[1,-1],[1,1]].forEach(b=>L.push(vcyl(.03,.03,.05,6,'x',q*(x+.03),y+b[1]*(h/2-.07),z+b[0]*(w/2-.07),H))); }; pl(-.35,.55,1.15,.62,.93); pl(-1.62,.30,1.0,.72,.99); pl(-.35,-.10,1.15,.45,.98); pl(.88,.42,.95,.60,.80,-.14); L.push(vbox(.065,.07,1.15,q*.945,.90,-.35,Y,0,0,q*-.1)); });
    L.push(vbox(.86,.05,1.15,0,1.06,-1.72,D,.05),vbox(.90,.62,.07,0,1.33,.33,D),vbox(.92,.05,.08,0,1.65,.33,Y)); [-.34,.34].forEach(x=>[-2.2,-1.24].forEach(z=>L.push(vcyl(.03,.03,.05,6,'y',x,1.09,z,H)))); }
  else if(k==='fuel'){ L.push(tube(0,-1.30,-.35,.26,1.5,H,20),ball(0,-1.30,-1.10,.26,H,1,1,2.1),ball(0,-1.30,.40,.26,H,1,1,2.6),vbox(.11,.30,.6,0,-1.02,-.35,D),tube(0,-1.30,-.75,.265,.10,R,20),tube(0,-1.30,.10,.265,.10,R,20)); [-1,1].forEach(q=>L.push(vbox(.34,.02,.26,q*.26,-1.30,.86,S))); }
  else if(k==='tailgun'){ L.push(ball(0,.34,3.98,.26,D),vpaint(new THREE.TorusGeometry(.25,.035,8,22).translate(0,.34,3.90),Y)); [-.09,.09].forEach(x=>{ L.push(tube(x,.36,4.45,.038,.85,K,10)); for(let i=0;i<4;i++) L.push(tube(x,.36,4.30+i*.12,.054,.05,D,10)); L.push(tube(x,.36,4.88,.056,.08,S,10)); }); }
  else if(k==='rear'){ // posto do artilheiro: poço aberto com borda acolchoada, trilho circular, encosto e caixas de munição
    const z=RSEAT.z, y=.86, ring=(r,t,yy,c,sz)=>L.push(vpaint(new THREE.TorusGeometry(r,t,10,34).rotateX(P/2).scale(.92,1,sz||1.18).translate(0,yy,z),c));
    L.push(vpaint(new THREE.CylinderGeometry(.43,.40,.30,30,1,true).scale(.92,1,1.18).translate(0,y-.05,z),D),vpaint(new THREE.CircleGeometry(.41,30).rotateX(-P/2).scale(.92,1,1.18).translate(0,y+.02,z),0x0a0b0d)); ring(.43,.050,y+.10,0x5a3a24); ring(.50,.022,y+.04,S); ring(.50,.014,y+.085,K);
    for(let i=0;i<14;i++){ const a=i/14*P*2; L.push(vcyl(.018,.018,.05,6,'y',Math.sin(a)*.46,y+.06,z+Math.cos(a)*.59,H)); }
    L.push(vbox(.46,.46,.07,0,y+.28,z-.44,0x5a3a24,.12),vbox(.50,.05,.09,0,y+.52,z-.47,K,.12),vbox(.42,.05,.02,0,y+.30,z-.395,Y,.12)); [-1,1].forEach(q=>{ L.push(vbox(.13,.20,.30,q*.52,y-.02,z+.02,O),vbox(.135,.03,.31,q*.52,y+.09,z+.02,D),vbox(.02,.34,.42,q*.44,y+.30,z-.22,0x9fc4d8,0,0,q*.10),vrod([q*.44,y+.10,z-.43],[q*.41,y+.49,z-.43],.016,K,6),vrod([q*.44,y+.10,z-.01],[q*.41,y+.49,z-.01],.016,K,6),vrod([q*.41,y+.49,z-.43],[q*.41,y+.49,z-.01],.016,K,6)); for(let i=0;i<5;i++) L.push(vcyl(.018,.018,.10,6,'x',q*.47,y+.13+i*.012,z+.10+i*.045,Y)); });
    L.push(vbox(.16,.03,.10,.52,.18,z-.35,D),vbox(.16,.03,.10,-.52,.18,z-.35,D)); }
  else if(k==='rearg'){ // metralhadora dupla recolhida, esperando o artilheiro
    const z=RSEAT.z+.42, y=1.16; L.push(vcyl(.035,.05,.34,10,'y',0,y-.16,z,D)); [-.09,.09].forEach(x=>{ L.push(vcyl(.036,.036,1.15,10,'z',x,y+.02,z+.62,K)); for(let i=0;i<7;i++) L.push(vcyl(.052,.052,.05,10,'z',x,y+.02,z+.22+i*.12,D)); L.push(vbox(.11,.16,.5,x,y+.02,z-.05,D),vcyl(.05,.05,.09,10,'z',x,y+.02,z+1.2,S)); }); L.push(vbox(.34,.34,.03,0,y+.08,z+.20,O),vbox(.13,.20,.28,.24,y,z-.02,O)); }
  else if(k==='flare'){ [-1,1].forEach(q=>{ L.push(vbox(.16,.34,.62,q*.62,.12,1.75,D,0,0,q*-.12)); for(let i=0;i<3;i++) for(let j=0;j<2;j++) L.push(vcyl(.055,.055,.05,10,'x',q*.715,.05+j*.15,1.55+i*.19,(i+j)%2?R:0xf0e4cc)); }); }
  else if(k==='nitro'){ [-1,1].forEach(q=>{ L.push(tube(q*.86,.62,.95,.115,.85,0x2f8fe0,16),ball(q*.86,.62,.52,.115,0x2f8fe0),tube(q*.86,.62,1.44,.05,.14,H),vbox(.27,.05,.07,q*.80,.62,.72,D),vbox(.27,.05,.07,q*.80,.62,1.16,D),tube(q*.86,.62,.95,.119,.12,0xf4f7fa,16),vrod([q*.86,.62,1.50],[q*.60,.38,2.05],.03,H,8)); }); }
  else if(k==='smoke'){ L.push(tube(0,-.36,2.15,.13,.72,0xd8dde2,14),tube(0,-.36,2.0,.134,.09,Y,14),tube(0,-.36,2.3,.134,.09,Y,14),vbox(.05,.14,.4,0,-.24,2.15,D),tube(0,-.36,2.56,.07,.12,K)); }
  else if(k==='medkit'){ [-1,1].forEach(q=>{ L.push(vbox(.10,.30,.36,q*.66,.66,1.55,0xf2f4f5,0,0,q*.12),vbox(.012,.20,.07,q*.718,.66,1.55,R,0,0,q*.12),vbox(.012,.07,.20,q*.718,.66,1.55,R,0,0,q*.12)); }); }
  // helicóptero
  else if(k==='hguns'){ [-1,1].forEach(q=>{ const x=q*1.62; for(let i=0;i<6;i++){ const a=i/6*P*2; L.push(tube(x+Math.cos(a)*.085,-.40+Math.sin(a)*.085,-1.75,.032,1.3,K,8)); } L.push(tube(x,-.40,-2.32,.13,.06,S,14),tube(x,-.40,-1.45,.135,.06,S,14),tube(x,-.40,-.95,.18,.55,D,16),vbox(.16,.30,.40,x,-.40,-.62,D),vbox(.30,.12,.22,q*1.5,-.40,-.8,D)); for(let i=0;i<6;i++) L.push(vbox(.10,.035,.045,q*(1.52),-.25+i*.05,-.62+i*.03,Y)); }); }
  else if(k==='hrk'){ [-1,1].forEach(q=>{ const x=q*2.98; L.push(vbox(.62,.10,.6,q*2.62,-.55,.1,D),tube(x,-.78,0,.27,1.6,O,16),tube(x,-.78,-.76,.28,.09,Y,16)); for(let i=0;i<7;i++){ const a=i/6*P*2,r=i<6?.165:0; L.push(tube(x+Math.cos(a)*r,-.78+Math.sin(a)*r,-.82,.058,.10,0x070707,8),nose(x+Math.cos(a)*r,-.78+Math.sin(a)*r,-.92,.045,.14,R)); } }); }
  else if(k==='harmor'){ [-1,1].forEach(q=>{ const pl=(z,y,w,h,x)=>{ L.push(vbox(.07,h,w,q*x,y,z,D,0,0,q*-.02)); [[-1,-1],[-1,1],[1,-1],[1,1]].forEach(b=>L.push(vcyl(.035,.035,.06,6,'x',q*(x+.04),y+b[1]*(h/2-.09),z+b[0]*(w/2-.09),H))); }; pl(-1.1,-.42,.95,.78,1.40); pl(.35,-.42,1.7,.78,1.44); pl(1.55,.10,.55,.9,1.34); L.push(vbox(.08,.08,2.7,q*1.46,.02,-.15,Y)); }); L.push(vbox(1.5,.5,.07,0,-.55,-3.32,D,.45),vbox(1.55,.06,.09,0,-.33,-3.36,Y,.45)); }
  else if(k==='hflare'){ [-1,1].forEach(q=>{ L.push(vbox(.20,.42,.85,q*.52,.42,3.7,D)); for(let i=0;i<4;i++) for(let j=0;j<2;j++) L.push(vcyl(.065,.065,.05,10,'x',q*.635,.32+j*.19,3.42+i*.19,(i+j)%2?R:0xf0e4cc)); }); }
  else if(k==='hengine'){ [-1,1].forEach(q=>{ L.push(vpaint(new THREE.TorusGeometry(.42,.085,10,26).translate(q*.86,1.60,-.60),Y),vpaint(new THREE.CylinderGeometry(.44,.52,.7,20,1,true).rotateX(P/2).translate(q*.86,1.60,-.28),H),vpaint(new THREE.CylinderGeometry(.33,.42,1.1,16,1,true).rotateX(P/2).rotateY(q*.45).translate(q*1.12,1.62,2.35),H)); for(let i=0;i<5;i++) L.push(vpaint(new THREE.TorusGeometry(.47,.022,6,22).translate(q*.86,1.60,.15+i*.24),H)); }); L.push(vbox(.5,.24,1.3,0,2.22,.75,H)); }
  return EQG[id]=vmerge(L); }
/* onde cada peça vai, de que lado chega voando, e de onde a câmera olha (volta, altura, distância) */
const EQP={
  rear:{p:['body'],from:[0,1.6,0],cam:[2.2,.35,8.2,0,.6,1.6]}, rearg:{p:['body'],from:[0,1.8,.6],cam:[2.2,.35,8.2,0,.6,1.6]},
  guns:{p:['wingL','wingR'],from:[0,0,-2.6],cam:[.55,.16,8.2,2.2,-.1,-.8]}, rk1:{p:['wingL','wingR'],from:[0,-1.7,0]}, rk2:{p:['wingL','wingR'],from:[0,-1.9,-.6],cam:[.75,-.02,8.4,3.0,-.4,0]},
  missile:{p:['wingL','wingR'],from:[0,-1.6,-1.6],cam:[.9,.02,8.6,3.9,-.3,0]}, engine:{p:['engine'],from:[0,-.4,-2.6],cam:[.5,.05,8.0,0,-.4,-2.6]}, armor:{p:['body'],from:[0,1.6,0],cam:[1.1,.25,8.2,0,.4,-.8]},
  fuel:{p:['body'],from:[0,-1.2,2.4],cam:[1.25,-.05,8.6,0,-.9,-.3]}, tailgun:{p:['tail'],from:[0,.4,2.4],cam:[2.5,.22,8.4,0,.4,3.6]}, flare:{p:['body'],from:[0,1.2,1.2],cam:[1.9,.2,8,0,.2,1.8]}, nitro:{p:['body'],from:[0,1.6,.6],cam:[1.7,.35,7.8,0,.5,1.0]},
  smoke:{p:['body'],from:[0,-1.4,1.4],cam:[1.9,.0,8.4,0,-.3,2.2]}, medkit:{p:['body'],from:[0,1.4,.8],cam:[1.7,.3,7.8,0,.6,1.5]}};
const HEQP={hguns:{p:'body',from:[0,-.6,-2.6],cam:[.7,.10,9.6,0,-.2,-1.2]},hrk:{p:'body',from:[0,-2,0],cam:[.85,.05,10,0,-.4,0]},harmor:{p:'body',from:[0,-.4,-2],cam:[1.0,.14,9.8,0,0,-.6]},hflare:{p:'tail',from:[0,1.8,0],cam:[2.0,.2,10,0,.4,3.2]},hengine:{p:'engine',from:[0,2.2,0],cam:[.8,.42,9.6,0,1.3,.5]}};
let EQM=null, GHM=null;
function ghostMat(){ if(!GHM){ GHM=new THREE.MeshBasicMaterial({color:0x5cd6ff,transparent:true,opacity:.42,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}); GHM.userData.nobake=true; } return GHM; }
function eqWant(pl){ const it=pl.items||{}, w={}; const full=R.phase==='menu'&&pl===player; if(full) return {guns:1,rk1:1,missile:1,fuel:1};
  if(R.stage==='live'&&LIVE.role&&LIVE.start==='navio'){ const j=planes.indexOf(pl); if(LIVE.role[j]==='biplace'){ w.rear=1; if(!crewOf(j).some(g=>LIVE.mode[g]==='passageiro')) w.rearg=1; } }
  if(it.guns) w.guns=1; if(it.engine) w.engine=1; if(it.armor) w.armor=1; if(it.fuel) w.fuel=1;
  const cl=CLASSES[pl.cls]||CLASSES.assalto, hasR=cl.w.indexOf(W_RKT)>=0, parked=!pl.alive; const rk=parked?(hasR?cl.rk:0)+(it.rockets?4:0):(pl.ammo?pl.ammo.rk:0);
  if(parked?(hasR||it.rockets):rk>0) w.rk1=1; if(parked?!!it.rockets&&hasR:rk>4) w.rk2=1;
  (pl.utils||[]).forEach(u=>{ if(u.n>0) w[u.k]=1; }); return w; }
function heliWant(h){ const it=h.items||{}, w={}; if(it.guns) w.hguns=1; if(it.engine) w.hengine=1; if(it.armor) w.harmor=1; if(it.flares) w.hflare=1; if(it.rockets&&(!h.alive||h.rockets>0)) w.hrk=1; return w; }
function eqMake(pl,k,mat){ const heli=!!HEQP[k], d=heli?HEQP[k]:EQP[k], out=[]; const add=(pn,s)=>{ const p=pl.parts[pn]; if(!p||!p.alive) return; let m=mat; if(!m){ if(!p.eqMat){ p.eqMat=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.42,metalness:.45}); p.mats.push({m:p.eqMat,base:p.eqMat.color.clone(),dark:false,panel:null}); } m=p.eqMat; }
    const me=new THREE.Mesh(eqGeo(k,s),m); me.castShadow=!mat; me.receiveShadow=!mat; if(p.pivot) me.position.copy(p.pivot).negate(); me.userData.p0=me.position.clone(); me.userData.from=d.from; p.group.add(me); out.push(me); };
  if(heli) add(d.p,0); else d.p.forEach(n=>add(n,n==='wingL'?-1:n==='wingR'?1:0)); return out; }
function fitEquip(pl,want,anim){ if(!pl.parts) return; if(pl.eqFor!==pl.parts){ pl.eqFor=pl.parts; pl.eqM={}; } let sig=''; for(const k in want) sig+=k+','; if(pl.eqSig===sig&&pl.eqSigFor===pl.parts) return; const first=pl.eqSigFor!==pl.parts; pl.eqSig=sig; pl.eqSigFor=pl.parts;
  for(const k in pl.eqM) if(!want[k]){ pl.eqM[k].forEach(m=>{ if(m.parent) m.parent.remove(m); }); delete pl.eqM[k]; }
  for(const k in want) if(!pl.eqM[k]){ const L=eqMake(pl,k); pl.eqM[k]=L; if(anim&&!first) L.forEach((m,i)=>{ m.userData.t=-i*.12; m.position.copy(m.userData.p0); EQA.push(m); if(!i) clankFx(m); }); } }
const EQA=[];
function eqAnim(dt){ for(let i=EQA.length-1;i>=0;i--){ const m=EQA[i], u=m.userData; u.t+=dt/.42; const t=clamp(u.t,0,1), k=1-(t<1?1-Math.pow(1-t,3):1), b=t<1?0:0; m.visible=u.t>0; m.position.set(u.p0.x+u.from[0]*k,u.p0.y+u.from[1]*k,u.p0.z+u.from[2]*k); void b; if(u.t>=1){ m.position.copy(u.p0); EQA.splice(i,1); } } }
/* roda todo quadro: barato, só mexe quando algo mudou (compra, foguete gasto, míssil disparado) */
function equipTick(dt){ eqAnim(dt); const live=R.stage==='live', warm=typeof HNG!=='undefined'&&HNG.on;
  for(let i=0;i<planes.length;i++){ const p=planes[i]; if(!p.parts||!p.root.visible) continue; const late=warm&&i>0&&HNG.warm&&HNG.el<(i*.9%9)+1.2; fitEquip(p,late?{}:eqWant(p),warm&&(i===0?true:HNG.warm)); }
  if(live) for(let i=0;i<helis.length;i++){ const h=helis[i]; if(!h.parts||!h.root.visible) continue; if(h.parts.rotor.disc) h.parts.rotor.disc.visible=h.alive&&h.rotW>9; const late=warm&&i>0&&HNG.warm&&HNG.el<(i*.9%9)+1.2; fitEquip(h,late?{}:heliWant(h),warm&&(i===0?true:HNG.warm)); } }

/* do piloto só aparece da cintura para cima: pernas e pés não são desenhados, e de longe fica só a cabeça */
function pilotLod(cp,d){ if(cp.one) return; const m=cp.robot; if(!cp.lodL){ cp.lodL=[]; m.traverse(o=>{ if(!o.isMesh) return; let k=0, q=o; while(q&&q!==m){ if(/Leg|Foot/.test(q.name)) k=2; else if(/Arm|Shoulder|Torso_[23]|Hand/.test(q.name)&&k<1&&!/Head/.test(o.name)&&!/Head/.test(q.name)) k=1; if(q.name==='Head_1'||q.name==='Head'){ k=0; break; } q=q.parent; } o.castShadow=false; cp.lodL.push([o,k]); }); } const L=d>140*140?1:0; if(cp.lod!==L){ cp.lod=L; cp.lodL.forEach(e=>{ e[0].visible=e[1]===0||(e[1]===1&&!L); }); } }
/* ---------- quem está de verdade na cabine ---------- */
function pilotsTick(dt){ if(!ROBOT.ready) return; const live=R.stage==='live'&&R.phase!=='menu';
  for(let i=0;i<planes.length;i++){ const pl=planes[i]; if(!pl.parts||!pl.root.visible) continue; planeRobotPilot(pl); const cp=pl.parts.cockpit; if(!cp.robot) continue; cp.robot.visible=!live||(LIVE.mode[i]==='aviao'&&!pl.unmanned); { const en=pl.parts.engine; if(en&&en.alive&&en.disc&&!en.propGone&&(GSTATES[pl.landState]||!pl.alive)) en.disc.visible=pl.alive&&(pl.rpm||0)>.4; if(en&&en.blades) en.blades.visible=!(en.disc&&en.disc.visible&&(!GSTATES[pl.landState]||(pl.rpm||0)>.75)); if(i===0&&cp.needles&&pl.alive){ const nd=(k,v)=>{ cp.needles[k].rotation.z=(135-270*clamp(v,0,1))*Math.PI/180; }; nd(0,pl.speed*3.6/600); nd(1,pl.pos.y/600); nd(2,GSTATES[pl.landState]?(pl.rpm||0)*(.35+.5*pl.throttle):.35+.5*pl.throttle+(pl.turboOn?.12:0)); } }
    if(cp.robot.visible) pilotLod(cp,pl.pos.distanceToSquared(camera.position));
    // o piloto olha para onde a curva vai
    if(cp.headBone&&cp.robot.visible){ const S=pl.sm||{r:0,p:0}, w=pl.alive&&!pl.landState?1:0, id=Math.sin(time*.9+i*2)*.12; cp.lookY=(cp.lookY||0)+((-S.r*.55*w+id)-(cp.lookY||0))*Math.min(1,dt*4); cp.lookP=(cp.lookP||0)+((-S.p*.30*w)-(cp.lookP||0))*Math.min(1,dt*4); cp.headBone.quaternion.copy(cp.headQ); _ge.set(cp.lookP,cp.lookY,0); _hq1.setFromEuler(_ge); cp.headBone.quaternion.multiply(_hq1); } } }
/* robô sentado atrás de uma metralhadora dupla (banco de trás do biplace e porta do helicóptero) */
function gunnerRobot(team){ const g=new THREE.Group(); if(!ROBOT.ready) return null; const m=THREE.SkeletonUtils.clone(ROBOT.scene); m.scale.setScalar(1.62/ROBOT.h); m.rotation.y=Math.PI; paintRobot(m,ROBO_COL[team]||ROBO_COL.A); m.position.y=-.55; g.add(m); robotHelm(g,m,team); g.userData.bot=m; g.userData.arms=robotArms(m);
  const gun=new THREE.Group(); gun.position.set(0,.30,0); const L=[], K=0x17191c, D=0x33383e; [-.09,.09].forEach(x=>{ L.push(vcyl(.035,.035,1.15,10,'z',x,0,-1.05,K)); for(let i=0;i<7;i++) L.push(vcyl(.052,.052,.05,10,'z',x,0,-.65-i*.12,D)); L.push(vbox(.11,.16,.55,x,0,-.35,D)); }); L.push(vbox(.05,.05,.30,-.10,-.06,-.02,K),vbox(.05,.05,.30,.10,-.06,-.02,K),vbox(.34,.40,.03,0,.05,-.58,D),vbox(.12,.22,.30,-.25,-.02,-.35,0x59634c)); EQM=EQM||new THREE.MeshStandardMaterial({vertexColors:true,roughness:.45,metalness:.45});
  const me=new THREE.Mesh(vmerge(L),EQM); me.castShadow=true; gun.add(me); g.add(gun); g.userData.gun=gun; return g; }
function gunnerArms(g){ const A=g.userData.arms, gun=g.userData.gun; if(!A||!gun) return; gun.updateWorldMatrix(true,false); gun.localToWorld(_g1.set(-.10,-.06,.06)); gun.localToWorld(_g2.set(.10,-.06,.06)); const b=g.userData.bot; b.updateWorldMatrix(true,true); _g3.set(0,-1,0); reachArm(A.R,_g2,_g3); _g3.set(0,-1,0); reachArm(A.L,_g1,_g3); }

/* ================= EMBARQUE DE VERDADE: corre até a asa, sobe, anda na asa, entra na cabine, senta e põe o capacete ================= */
const BRD_T=[0,.34,.62,.80,1]; // frações do tempo depois da corrida: pulo na asa, passos na asa, passa a perna, senta
const DECK_SZ=.62, PILOT_K=1.62*1.6/1.5, RSEAT={y:.40,z:2.02,s:1.42};
function setSz(F,s){ F.sz=s; if(F.g) F.g.scale.setScalar(FS*s); }
function startBoard(i){ const F=fighters[i], gun=LIVE.veh[i]==='gun', h=gun?LIVE.host[i]:i; if(h===undefined) return false; const heli=LIVE.veh[h]==='heli', V=heli?helis[h]:planes[h], B=BASES[planes[i].team]; let base,q,sc;
  if(heli){ if(!V.deckPos) return false; base=V.deckPos.clone(); q=new Q().setFromAxisAngle(AY,V.deckYaw); sc=HELI_SC; } else { base=(V.parkPos?V.parkPos.clone():deckPoint(B,0,LINEUP_Z)); base.y=B.tdP.y; q=B.qDeck.clone(); sc=V.root.scale.x; }
  const at=(x,y,z)=>new V3(x,y,z).multiplyScalar(sc).applyQuaternion(q).add(base), gy=B.deckY;
  // o lado mais perto de quem chega
  const lc=F.pos.clone().sub(base).applyQuaternion(q.clone().invert()), s=gun&&heli?1:lc.x>=0?1:-1; const b={i,s,heli,gun,V,t:0,q,sc,base,from:F.pos.clone(),cur:F.pos.clone(),yaw0:F.yaw,fwd:Math.atan2(-Math.sin(0),0)};
  const f=new V3(0,0,-1).applyQuaternion(q), side=new V3(-s,0,0).applyQuaternion(q); b.yF=Math.atan2(f.x,f.z); b.yS=Math.atan2(side.x,side.z);
  if(gun&&heli) b.P=[at(3.1,0,.3).setY(gy),at(1.75,-1.30,.2),at(1.5,-1.2,.15),at(1.36,-1.12,.15),at(1.32,-1.10,.15)];
  else if(gun) b.P=[at(s*1.65,0,3.0).setY(gy),at(s*1.12,-.02,.95),at(s*.80,.30,1.62),at(s*.10,1.02,RSEAT.z),at(0,RSEAT.y,RSEAT.z)]; // artilheiro: asa, estribo na fuselagem, banco de trás
  else if(heli) b.P=[at(s*2.7,0,-2.5).setY(gy),at(s*1.45,-1.30,-1.5),at(s*.75,-1.1,-1.4),at(s*.1,-1.0,-1.2),at(0,-1.0,-1.2)]; else b.P=[at(s*1.55,0,2.15).setY(gy),at(s*1.22,-.02,.62),at(s*1.02,.0,-.22),at(s*.12,.62,-.26),at(0,.12,-.27)];
  const d=Math.hypot(b.P[0].x-F.pos.x,b.P[0].z-F.pos.z); b.t0=clamp(d/13,.12,1.1); b.dur=b.t0+(heli?.95:2.15);
  F.yaw=F.yaw||0; F.jumping=null; F.vel&&F.vel.set(0,0,0); if(F.gunG) F.gunG.visible=false; if(i===0){ LIVE.board=b; LIVE.eHold=0; LIVE.boardCamPos=null; } else (LIVE.brd||(LIVE.brd={}))[i]=b; return true; }
const ease2=k=>k*k*(3-2*k);
function boardStep(b,dt){ const F=fighters[b.i], P=b.P; if(!F.alive||LIVE.mode[b.i]!=='navio'){ F.brdClip=null; return true; }
  b.t+=dt; if(b.gun&&b.V.alive&&!b.heli&&(b.V.landState!=='cold'&&b.V.landState!=='warm')){ F.brdClip=null; setMode(b.i,'passageiro',{why:'embarcou',deck:true}); return true; } const pk=b.gun?RSEAT.s*1.6/1.5:PILOT_K, back=b.gun?(b.heli?b.yS+Math.PI:b.yF+Math.PI):b.yF; const lerpP=(A,B,k,h)=>{ F.pos.lerpVectors(A,B,k); if(h) F.pos.y+=Math.sin(k*Math.PI)*h; }; const turn=y=>{ F.yaw+=clamp(angTo(y-F.yaw),-11*dt,11*dt); };
  let sz=FS*DECK_SZ;
  if(b.t<b.t0){ const k=b.t/b.t0; lerpP(b.from,P[0],k); F.brdClip='Running'; turn(Math.atan2(P[0].x-b.from.x,P[0].z-b.from.z)); }
  else { const u=(b.t-b.t0)/(b.dur-b.t0);
    if(b.heli){ if(u<.42){ const k=ease2(u/.42); lerpP(P[0],P[1],k,1.1); F.brdClip='Jump'; turn(b.yS); } else { const k=ease2((u-.42)/.58); lerpP(P[1],P[3],k); F.brdClip='Walking'; turn(b.yS); } }
    else if(u<BRD_T[1]){ const k=u/BRD_T[1]; if(k<.18){ lerpP(P[0],P[0],0); F.brdClip='Idle'; turn(Math.atan2(P[1].x-P[0].x,P[1].z-P[0].z)); } else { lerpP(P[0],P[1],ease2((k-.18)/.82),2.1); F.brdClip='Jump'; turn(b.yF); } }
    else if(u<BRD_T[2]){ const k=(u-BRD_T[1])/(BRD_T[2]-BRD_T[1]); lerpP(P[1],P[2],ease2(k),.0); F.pos.y+=Math.abs(Math.sin(k*Math.PI*3))*.12; F.brdClip='Walking'; turn(k<.6?b.yF:b.yS); }
    else if(u<BRD_T[3]){ const k=ease2((u-BRD_T[2])/(BRD_T[3]-BRD_T[2])); lerpP(P[2],P[3],k,1.25); F.brdClip='Jump'; turn(b.yF); sz+=(pk-sz)*k; }
    else { const k=ease2((u-BRD_T[3])/(1-BRD_T[3])); lerpP(P[3],P[4],k); F.brdClip='Idle'; sz=pk; if(b.gun) turn(back); else F.yaw=b.yF; } }
  F.g.scale.setScalar(sz); b.cur.copy(F.pos); if(F.vel) F.vel.set(0,0,0); F.vy=0; F.g.rotation.set(0,F.yaw,0); if(F.cshadow) F.cshadow.visible=b.t<b.t0;
  if(b.t>=b.dur){ F.brdClip=null; if(b.i===0){ closePanel(); camBlend(.9); } setMode(b.i,b.gun?'passageiro':b.heli?'heli':'aviao',{why:'embarcou',deck:true}); if(!b.heli&&planes[b.i].pos.distanceTo(camera.position)<120&&AC&&!muted) noise(b.i===0?.35:.1,.12,900,1,'bandpass',300); return true; }
  return false; }
function boardTick(dt){ if(LIVE.board&&boardStep(LIVE.board,dt)){ LIVE.board=null; } const L=LIVE.brd; if(L) for(const k in L) if(boardStep(L[k],dt)) delete L[k]; }
/* câmera de cinema: acompanha de trás na corrida, sobe para o lado da cabine quando ele entra */
function boardCamera(dt){ const b=LIVE.board; if(!b) return player.pos; const u=clamp((b.t-b.t0)/(b.dur-b.t0),0,1), k=ease2(u), s=b.s, sc=b.sc; const want=_bd3.set(s*(b.heli?5.4-k*.6:6.4-k*2.6),(b.heli?-.6+k*.5:2.0+k*1.1),(b.heli?-6.2:5.2-k*7.4)).multiplyScalar(sc).applyQuaternion(b.q).add(b.base);
  if(!LIVE.boardCamPos){ LIVE.boardCamPos=camera.position.clone(); LIVE.boardLook=b.cur.clone().setY(b.cur.y+2); } LIVE.boardCamPos.lerp(want,1-Math.exp(-3.2*dt)); LIVE.boardLook.lerp(_bd2.set(b.cur.x,b.cur.y+1.9-.6*k,b.cur.z),1-Math.exp(-9*dt));
  const gy=BASES[planes[b.i].team].deckY+1.2; if(LIVE.boardCamPos.y<gy) LIVE.boardCamPos.y=gy; camera.position.copy(LIVE.boardCamPos); camera.lookAt(LIVE.boardLook); camera.fov+=(48-camera.fov)*Math.min(1,4*dt); return b.cur; }
/* troca suave de câmera: guarda de onde veio e mistura com a nova por um instante */
const CB={t:0,d:1,p:new V3(),q:new Q(),f:60};
function camBlend(d){ CB.d=CB.t=d; CB.p.copy(camera.position); CB.q.copy(camera.quaternion); CB.f=camera.fov; }
function camBlendTick(dt){ if(CB.t<=0) return; CB.t-=dt; if(CB.t<=0||CB.p.distanceTo(camera.position)>160) { CB.t=0; return; } const k=ease2(1-CB.t/CB.d); camera.position.lerpVectors(CB.p,camera.position,k); _hq1.copy(camera.quaternion); camera.quaternion.copy(CB.q).slerp(_hq1,k); }

/* ---------- equipe do convés: os mesmos robôs, com colete da função (amarelo orienta, verde catapulta, vermelho arma, roxo abastece) ---------- */
const CREW_AT=[[-25.5,88,1.6,0],[25,92,-1.6,2],[-26,44,1.3,3],[25,46,-1.2,1],[-16.5,2,.4,0],[24,-34,-1.4,2],[-26,-44,1.7,1]], CREW_C=[0xf2b430,0x3aa65c,0xc8402f,0x7a56c4];
let CREWM=null;
function crewTick(dt){ if(!ROBOT.ready) return; for(const t in BASES){ const B=BASES[t]; if(!B.robots){ B.crew.forEach(c=>{ c.g.visible=false; }); B.robots=CREW_AT.map((a,i)=>{ const g=new THREE.Group(), m=THREE.SkeletonUtils.clone(ROBOT.scene); m.scale.setScalar(1.5/ROBOT.h); paintRobot(m,[0xd9dee2,0x59626b]); g.add(m); g.scale.setScalar(FS*DECK_SZ*.94); g.position.set(a[0],12.2,a[1]); g.rotation.y=a[2];
        const f={robot:m}; ['vest','helmet'].forEach(k=>{ const e=robotGearAdd(m,k,'D'); if(!e) return; const q=e.geometry.clone(), c=q.attributes.color, C=new THREE.Color(CREW_C[a[3]]), dk=C.clone().multiplyScalar(.45); for(let v=0;v<c.count;v++){ const lum=c.getX(v)+c.getY(v)+c.getZ(v), h=lum>.5?null:lum>.02?C:dk; if(h) c.setXYZ(v,h.r,h.g,h.b); } e.geometry=q; });
        B.g.add(g); const mix=new THREE.AnimationMixer(m), act={}; ['Idle','Wave','ThumbsUp','Yes'].forEach(n=>{ if(ROBOT.clips[n]) act[n]=mix.clipAction(ROBOT.clips[n]); }); if(act.Idle){ act.Idle.play(); act.Idle.time=i*.7; } return {g,mix,act,cur:'Idle',t:i,i,w:new V3()}; }); B.g.updateMatrixWorld(true); }
    const near=Math.hypot(camera.position.x-B.pos.x,camera.position.z-B.pos.z)<520; for(const c of B.robots){ c.g.visible=near; if(!near) continue; c.g.getWorldPosition(c.w); const d=c.w.distanceToSquared(camera.position); c.ac=(c.ac||0)+dt; if(d>40000&&c.ac<.08) continue; c.mix.update(c.ac); c.t-=c.ac; c.ac=0; if(c.t<=0){ c.t=rand(3,6); const run=planes.some(p=>p.team===t&&p.alive&&(p.landState==='hold'||p.landState==='roll'||p.landState==='taxi')); const n=run?(c.i%2?'ThumbsUp':'Wave'):pick(['Idle','Idle','Yes','Wave']); if(n!==c.cur&&c.act[n]){ const o=c.act[c.cur]; c.act[n].reset().play(); if(o) o.crossFadeTo(c.act[n],.3,false); c.cur=n; } } } } }

/* no ar: braços abertos na asa do macacão, ou segurando os tirantes do paraquedas; pernas para trás */
function jumpArms(F){ const w=F.jumping.kind==='wing', A=F.arms, g=F.g; g.updateWorldMatrix(true,false); const sw=Math.sin(time*3+F.seed)*.02; const L=F.legB||(F.legB=['UpperLegL','UpperLegR'].map(n=>robotBone(F.robot,n)));
  if(w){ g.localToWorld(_g1.set(-.84,.80+sw,-.02)); g.localToWorld(_g2.set(.84,.80-sw,-.02)); } else { g.localToWorld(_g1.set(-.62,1.26+sw,.08)); g.localToWorld(_g2.set(.62,1.26-sw,.08)); }
  reachArm(A.R,_g1,_g3.set(0,-1,0)); reachArm(A.L,_g2,_g3.set(0,-1,0)); void L; }

/* ================= FIM DO ROUND: quem venceu dança, a câmera gira em volta e aparece quem mais derrubou ================= */
function victoryPose(w){ const L=[]; for(let i=0;i<planes.length;i++){ const F=fighters[i]; if(F.alive&&F.robo&&!F.jumping&&!F.deck&&LIVE.mode[i]==='chao'&&planes[i].team===w){ F.pose='Dance'; if(F.gunG) F.gunG.visible=false; L.push(F); } } LIVE.hero=L.indexOf(fighters[0])>=0?fighters[0]:LIVE.spec>0&&L.indexOf(fighters[LIVE.spec])>=0?fighters[LIVE.spec]:L[0]||null; if(LIVE.hero){ LIVE.heroT=0; LIVE.heroP=null; const a=LIVE.hero.yaw; let best=a,bs=-1; for(let k=0;k<12;k++){ const b=a+k*Math.PI/6, o=_h1.set(LIVE.hero.pos.x,LIVE.hero.pos.y+4,LIVE.hero.pos.z), t=rayWorld(o,_h2.set(Math.sin(b),.12,Math.cos(b)),22).t; if(t>bs+.5){ bs=t; best=b; } } LIVE.heroA=best; LIVE.heroD=Math.min(14,Math.max(7,bs-1.5)); LIVE.hero.yaw=best; camBlend(.7); } }
function heroCamera(dt){ const F=LIVE.hero; LIVE.heroT+=dt; const a=LIVE.heroA+Math.sin(LIVE.heroT*.5)*.5-.2, d=LIVE.heroD; camera.position.set(F.pos.x+Math.sin(a)*d,F.pos.y+4.6,F.pos.z+Math.cos(a)*d); const gy=mGroundY(camera.position.x,camera.position.z,F.pos.y+4)+1.2; if(camera.position.y<gy) camera.position.y=gy; camera.lookAt(F.pos.x,F.pos.y+3.6,F.pos.z); camera.fov+=(50-camera.fov)*Math.min(1,6*dt); return F.pos; }
function podiumHtml(){ const k0=LIVE.k0||[], L=planes.map((p,i)=>({n:p.name,t:p.team,me:i===0&&!LIVE.auto,k:(p.kills||0)+(fighters[i].kills||0)+(helis[i].kills||0)-(k0[i]||0)})).filter(x=>x.k>0||x.me).sort((a,b)=>b.k-a.k); const top=L.slice(0,4); const me=L.find(x=>x.me); if(me&&top.indexOf(me)<0) top.push(me); if(!top.length) return ''; return '<div class="pod"><div class="ph">Mais abates no round</div>'+top.map(x=>'<div class="pr2 '+x.t+(x.me?' me':'')+'"><span>'+x.n+'</span><b>'+x.k+'</b></div>').join('')+'</div>'; }
