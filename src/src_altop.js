/* ================= CIDADE DO ALTO: caixas e barris soltos nas calçadas (mesma física da praia) ================= */
function altoProps(){ if(!DYS.crates.length||!DYS.drums.length||altoProps.done) return; altoProps.done=true;
  const r=mulberry(9917), cm=DYS.crates[0].mat, dm=DYS.drums[0].mat, put=[];
  const free=(x,z,e)=>{ const y=ZY(x); if(trkNear(x,z)) return false; if(mGroundY(x,z,y+2.5)>y+1.2) return false;
    for(const o of COL){ if(o.y1<y+.9||o.y0>y+6) continue; if(Math.abs(o.x-x)<o.hx+e&&Math.abs(o.z-z)<o.hz+e) return false; }
    for(const s of ASTR){ if(Math.abs(x-ALTO.x-s[0])<s[2]/2+1.2&&Math.abs(z-ALTO.z-s[1])<s[3]/2+1.2) return false; }
    for(const c of CARS){ if(Math.hypot(CITY.x+c.x-x,CITY.z+c.z-z)<7) return false; }
    for(const p of put){ if(Math.hypot(p[0]-x,p[1]-z)<(e>2?10:1.9)) return false; } /* grupos a pelo menos 10 m um do outro: a calçada respira */
    if(Math.hypot(x-ALTO.x-RADAR.x,z-ALTO.z-RADAR.z)<30||Math.hypot(x-ALTO.x,z-ALTO.z)<16) return false;
    return true; };
  const box=(L,x,z,hx,h,o)=>{ const gy=ZY(x)+GROUND_OFF, c={x,z,hx,hz:hx,y0:gy,y1:gy+h}, p={x,z,hx,hz:hx,y1:gy+h}; COL.push(c); PLAT.push(p); L.push(Object.assign({x,z,col:c,plat:p},o(gy))); put.push([x,z]); };
  const crate=(x,z,sz,st)=>{ const ry=r()*6; box(DYS.crates,x,z,sz/2+.1,sz,gy=>({y:gy+sz/2,ry,mat:cm,sz})); if(st){ const s2=sz*.85; box(DYS.crates,x+(r()-.5)*.5,z+(r()-.5)*.5,s2/2+.1,sz+s2,gy=>({y:gy+sz+s2/2,ry:ry+(r()-.5)*.8,mat:cm,sz:s2})); } };
  const drum=(x,z)=>box(DYS.drums,x,z,1,2.9,gy=>({y:gy+1.45,ry:r()*6,mat:dm,sz:0}));
  let nc=0, nd=0;
  for(const s of ASTR){ const Hz=s[2]>s[3], L=(Hz?s[2]:s[3])/2, W=(Hz?s[3]:s[2])/2;
    for(const side of [-1,1]) for(let t=-L+8;t<L-8;t+=9.5){ if(r()>.46) continue; const u=t+(r()-.5)*4, v=side*(W+2.7+r()*.8), x=ALTO.x+s[0]+(Hz?u:v), z=ALTO.z+s[1]+(Hz?v:u); if(!free(x,z,2.6)) continue; const k=r();
      if(k<.34){ drum(x,z); nd++; const a=r()*6; for(let i=0;i<(r()<.5?1:2);i++){ const x2=x+Math.cos(a+i*2.1)*2.4, z2=z+Math.sin(a+i*2.1)*2.4; if(free(x2,z2,1.3)||true){ if(mGroundY(x2,z2,ZY(x2)+2.5)<ZY(x2)+1.2&&!COL.some(o=>!o.dyn&&o.y1>ZY(x2)+.9&&o.y0<ZY(x2)+6&&Math.abs(o.x-x2)<o.hx+1.2&&Math.abs(o.z-z2)<o.hz+1.2&&o.x!==x)){ drum(x2,z2); nd++; } } } }
      else if(k<.82){ crate(x,z,3.0+r()*.6,r()<.4); nc++; }
      else { crate(x,z,3.2,false); nc++; const x2=x+(Hz?3.4:0), z2=z+(Hz?0:3.4); if(free(x2,z2,1.4)){ drum(x2,z2); nd++; } } } }
  altoProps.n=[nc,nd]; }
/* nada nasce encaixado: caixa ou barril que caiu dentro da planta de uma casa sai para a calçada, e o que nasceu debaixo de um carro vai para o lado */
function dynDeclutter(){ let n=0; const mv=(b,dx,dz)=>{ for(const p of [b.p,b.p0]){ p.x+=dx; p.z+=dz; } dynPut(b); dynCol(b); n++; };
  for(const b of DYN){ if(b.car||b.gone) continue; const r=b.drum?1:b.sz/2;
    for(let it=0;it<4;it++){ let hit=false; const L=mvNear(b.p.x,b.p.z)||[]; for(const o of L){ if(o.dyn||o.sub||o===b.col||o.house&&!o.house.alive||!o.house&&!o.ctn&&Math.max(o.hx,o.hz)>12) continue; if(b.p.y-r>o.y1-.4||b.p.y+r<o.y0+.2) continue; if(!mvBox(b.p.x,b.p.z,r*.92,o)) continue; const d=MHIT.d+.35; mv(b,MHIT.nx*d,MHIT.nz*d); hit=true; break; } if(!hit) break; } }
  for(const c of DYN){ if(!c.car||c.gone) continue; for(const b of DYN){ if(b.car||b.gone||Math.abs(b.p.y-c.p.y)>3) continue; const dx=b.p.x-c.p.x, dz=b.p.z-c.p.z, d=Math.hypot(dx,dz), need=(b.drum?1:b.sz/2)+2.9; if(d<need){ const k=(need-d+.3)/(d||1); mv(b,(dx||1)*k,dz*k); } } }
  /* carro que nasceu dentro de contêiner ou muro anda pela rua até um trecho livre */
  const blocked=(x,z,y)=>{ const L=mvNear(x,z)||[]; for(const o of L){ if(o.dyn||o.tree||o.y1<y+.6||o.y0>y+2.5||!o.ctn&&!o.house&&Math.max(o.hx,o.hz)>12) continue; if(o.house&&!o.house.alive) continue; if(mvBox(x,z,2.6,o)) return true; } return false; };
  for(const c of DYN){ if(!c.car||c.gone||!blocked(c.p.x,c.p.z,c.p.y-1.4)) continue; let ok=false; for(let d=4;d<=32&&!ok;d+=4) for(const [ux,uz] of [[1,0],[-1,0],[0,1],[0,-1]]){ const x=c.p.x+ux*d, z=c.p.z+uz*d; if(blocked(x,z,c.p.y-1.4)||DYN.some(q=>q!==c&&!q.gone&&Math.hypot(q.p.x-x,q.p.z-z)<(q.car?7:4))) continue; mv(c,ux*d,uz*d); ok=true; break; } }
  for(let it=0;it<2;it++) for(let i=0;i<DYN.length;i++){ const a=DYN[i]; if(a.car||a.gone) continue; for(let j=i+1;j<DYN.length;j++){ const q=DYN[j]; if(q.car||q.gone||Math.abs(q.p.y-a.p.y)>1.2) continue; const dx=q.p.x-a.p.x, dz=q.p.z-a.p.z, d=Math.hypot(dx,dz), need=(a.drum?1:a.sz*.62)+(q.drum?1:q.sz*.62)+.05; if(d<need-.25){ const k=(need-d)/(d||1); mv(q,(dx||.7)*k,(dz||.7)*k); } } }
  if(n){ CGR.n=MGR.n=PGRD.n=-1; } return n; }
/* mais espaço na cidade da praia: nada solto na pista nem colado nela, e os montes muito cheios perdem uma parte */
function dynThin(){ let n=0; const road=(x,z,m)=>STREETS.some(s=>Math.abs(x-CITY.x-s[0])<s[2]/2+m&&Math.abs(z-CITY.z-s[1])<s[3]/2+m), all=()=>DYS.crates.concat(DYS.drums), kill=new Set();
  for(const e of all()){ if(e.x<330) continue; if(road(e.x,e.z,.9)){ kill.add(e); continue; } const near=all().filter(q=>q!==e&&q.x>330&&Math.hypot(q.x-e.x,q.z-e.z)<6.5).length, h=Math.abs(Math.sin(e.x*12.9898+e.z*78.233)*43758.5453)%1; if(near>=4&&h<.34&&e.y<ZY(e.x)+2.2) kill.add(e); }
  for(const e of all()){ if(kill.has(e)) continue; for(const k of kill) if(Math.hypot(k.x-e.x,k.z-e.z)<1.5&&e.y>k.y+.8){ kill.add(e); break; } } /* o que estava empilhado em cima sai junto */
  for(const L of [DYS.crates,DYS.drums]) for(let i=L.length-1;i>=0;i--){ const e=L[i]; if(!kill.has(e)||L.length<2) continue; L.splice(i,1); let k=COL.indexOf(e.col); if(k>=0) COL.splice(k,1); k=PLAT.indexOf(e.plat); if(k>=0) PLAT.splice(k,1); n++; } return n; }
{ const m0=makeDyn; makeDyn=function(){ try{ dynThin(); }catch(e){ console.error(e); } m0.apply(this,arguments); try{ dynDeclutter(); dynDeclutter(); dynDeclutter(); }catch(e){ console.error(e); } }; }

/* ---------- entradas das casas: caminho de saibro de cada casa solta até a rua mais próxima (praia) ---------- */
function cityPaths(){ if(city.paths) return; const L=[], N=4; for(const h of city.houses){ if(h.alto||h.bas||h.tower||!h.hx||h.hp!==5) continue; let best=null, bd=1e9; const C=STREETS.slice(0,8).map(s=>[s[0],s[1],s[2]/2,s[3]/2]).concat([[0,0,7.5,270],[0,0,270,7.5]]); for(const s of C){ const x=clamp(h.x,s[0]-s[2],s[0]+s[2]), z=clamp(h.z,s[1]-s[3],s[1]+s[3]), d=Math.hypot(x-h.x,z-h.z); if(d<bd){ bd=d; best=[x,z]; } }
    if(!best||bd<h.hx+3||bd>95) continue; const dx=best[0]-h.x, dz=best[1]-h.z, l=Math.hypot(dx,dz), ux=dx/l, uz=dz/l, s0=Math.min(h.hx,h.hz)+.5, len=l-s0+1.5; if(len<3) continue; const mx=h.x+ux*(s0+len/2), mz=h.z+uz*(s0+len/2);
    if(city.houses.some(o=>o!==h&&o.hx&&!o.alto&&Math.abs(o.x-mx)<o.hx+Math.abs(ux)*len/2+1.5&&Math.abs(o.z-mz)<o.hz+Math.abs(uz)*len/2+1.5)) continue;
    const g=new THREE.PlaneGeometry(2.7,len,1,Math.max(1,Math.round(len/6))).rotateX(-Math.PI/2).rotateY(Math.atan2(ux,uz)).translate(mx,.31,mz); const k=.9+.1*Math.sin(h.x*.7+h.z); L.push(vpaint(g,new THREE.Color(.74*k,.66*k,.5*k).getHex())); }
  if(!L.length) return; const m=new THREE.Mesh(vmerge(L),new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,polygonOffset:true,polygonOffsetFactor:-1})); m.receiveShadow=true; city.g.add(m); city.paths=m; }
try{ cityPaths(); }catch(e){ console.error('caminhos',e); }

/* ---------- mobiliário de rua da cidade da praia: banco, lixeira, floreira, bicicletário, orelhão, caixa de correio, mesa de café, cavalete, ponto de ônibus, banca, semáforo, placa de rua, frades, bueiros ----------
   tudo em quatro malhas (uma por quadrante) com cor por vértice; o que é grande ganha colisor */
function streetKit(){ if(city.kit) return; city.kit=[]; let sd=4242; const r=()=>{ sd=(sd*1664525+1013904223)>>>0; return sd/4294967296; }, pk=a=>a[Math.floor(r()*a.length)];
  const Y0=.4, CS=110, CN=4; city.kitTri={};
  /* o kit vai para células de 110 m e em duas camadas. Em quatro malhas gigantes nada era descartado pela visão nem pela distância:
     eram 0,25 M de triângulos desenhados sempre, inclusive voando. Miúdo (lixeira, bicicleta, bueiro…) some de longe; grande fica. */
  const CELL=new Map(), MIUDO=new Set(['bike','bin','mail','board','phone','cafe','frade','drain','grate']);
  /* miúdo em célula pequena, porque some por distância e precisa de granularidade; grande em célula do dobro,
     porque nunca some e célula pequena aí só somaria desenho */
  const put=(G,x,z,ry,nm)=>{ const mi=nm&&MIUDO.has(nm)?1:0, cs=mi?CS:CS*2, cn=mi?CN:CN/2;
    const ix=Math.max(0,Math.min(cn-1,Math.floor((x+cs*cn/2)/cs))), iz=Math.max(0,Math.min(cn-1,Math.floor((z+cs*cn/2)/cs)));
    const k=ix+'_'+iz+'_'+mi; let L=CELL.get(k); if(!L){ L={g:[],mi,x:(ix+.5)*cs-cs*cn/2,z:(iz+.5)*cs-cs*cn/2}; CELL.set(k,L); }
    let t=0; for(const g of G){ if(ry) g.rotateY(ry); g.translate(x,Y0,z); L.g.push(g); const P=g.attributes.position; t+=(g.index?g.index.count:P.count)/3; } if(nm) city.kitTri[nm]=(city.kitTri[nm]||0)+t; };
  const B=(w,h,d,x,y,z,c,rx,ry,rz)=>vbox(w,h,d,x,y,z,c,rx,ry,rz),
    /* teto de 8 lados em tudo que é redondo: a 3 m uma lixeira de 8 lados e uma de 14 são a mesma coisa na tela, e o kit todo é estático e sempre desenhado */
    C=(r0,r1,l,s,ax,x,y,z,c)=>vcyl(r0,r1,l,Math.min(s,8),ax,x,y,z,c), S=(rad,x,y,z,c,d)=>vpaint(new THREE.IcosahedronGeometry(rad,d===undefined?1:d).translate(x,y,z),c);
  const IR=0x2a3138, WD=0xb97a3f, WD2=0x9a6230, CON=0xc9c4b8;
  const M={
    bench(){ const G=[]; for(const e of [-1,1]){ G.push(B(.07,.46,.07,e*.82,.23,.2,IR),B(.07,.9,.07,e*.82,.45,-.24,IR,-.12),B(.07,.07,.52,e*.82,.46,-.02,IR),B(.09,.05,.5,e*.82,.66,-.02,IR),B(.07,.2,.07,e*.82,.56,.21,IR)); } for(let i=0;i<5;i++) G.push(B(1.8,.045,.085,0,.5,.2-i*.105,i%2?WD:WD2)); for(let i=0;i<3;i++) G.push(B(1.8,.085,.04,0,.64+i*.115,-.265-i*.014,i%2?WD2:WD)); return G; },
    bin(){ const c=pk([0x2f7f55,0x2c6da8,0xd0872a]); const G=[C(.05,.05,1.05,8,'y',0,.52,-.26,IR),C(.24,.2,.6,14,'y',0,.62,0,c),C(.255,.255,.05,14,'y',0,.9,0,IR),C(.255,.255,.04,14,'y',0,.5,0,IR),C(.2,.24,.1,14,'y',0,1,0,IR),B(.3,.16,.02,0,.68,.235,0xf3efe2)]; return G; },
    planter(){ const G=[B(1.7,.5,.72,0,.25,0,CON),B(1.8,.08,.82,0,.52,0,0xb5afa2),B(1.56,.06,.58,0,.55,0,0x5a3d28)]; for(let i=0;i<3;i++){ G.push(S(.3+r()*.1,-.55+i*.55,.78,r()*.1-.05,pk([0x3f9d4c,0x57b55e,0x2f8246]))); for(let k=0;k<2;k++) G.push(S(.07,-.6+i*.55+r()*.3,.98+r()*.12,r()*.4-.2,pk([0xff5a7a,0xffd23f,0xffffff,0xff8c42]),0)); } return G; },
    bike(){ const G=[]; for(let i=0;i<3;i++){ const x=-.7+i*.7; G.push(vpaint(new THREE.TorusGeometry(.36,.028,4,9,Math.PI).translate(x,.36,0),0x9aa1a6)); G.push(C(.028,.028,.36,6,'y',x-.36,.18,0,0x9aa1a6),C(.028,.028,.36,6,'y',x+.36,.18,0,0x9aa1a6)); }
      for(const x of [-.52,.2]){ if(r()<.25) continue; const c=pk([0xd23a2a,0x2c6da8,0xf2b01e,0x2f8f6f,0x1f2428]); for(const z of [-.52,.52]){ G.push(vpaint(new THREE.TorusGeometry(.32,.028,4,10).rotateY(Math.PI/2).translate(x,.34,z),0x1c1f22)); G.push(C(.03,.03,.07,8,'x',x,.34,z,0xb9bfc4)); } G.push(B(.035,.035,.66,x,.6,-.1,c,.5),B(.035,.035,.6,x,.52,.22,c,-.62),B(.035,.035,.62,x,.74,.03,c),B(.035,.5,.035,x,.62,-.3,c,.25),B(.035,.5,.035,x,.6,.42,c,-.3),B(.1,.05,.24,x,.9,-.34,0x1c1f22),B(.42,.03,.03,x,.86,.47,0x1c1f22),C(.07,.07,.03,8,'x',x,.38,-.1,0xb9bfc4)); } return G; },
    phone(){ const c=pk([0xf08a1c,0x2c7fb8]); const G=[C(.06,.07,1.5,8,'y',0,.75,0,IR),C(.22,.26,.06,10,'y',0,.03,0,IR)]; G.push(vpaint(new THREE.SphereGeometry(.55,8,5,0,Math.PI*2,0,Math.PI*.55).scale(1,1.15,.9).translate(0,1.55,.12),c)); G.push(B(.3,.42,.12,0,1.45,.0,0x23282d),B(.2,.2,.02,0,1.5,.07,0xb9bfc4),B(.07,.24,.07,-.2,1.45,.1,0x1c1f22)); return G; },
    mail(){ return [C(.05,.05,.9,8,'y',0,.45,0,IR),B(.42,.56,.34,0,1.08,0,0xf2c21a),B(.46,.06,.38,0,1.38,0,0xd9a80f),B(.3,.03,.02,0,1.22,.175,0x23282d),B(.3,.14,.02,0,1.0,.175,0x2c6da8)]; },
    cafe(){ const G=[], c=pk([0xd23a2a,0x2f7f86,0xf2b01e,0xffffff]); G.push(C(.04,.04,.72,8,'y',0,.36,0,IR),C(.22,.22,.03,12,'y',0,.02,0,IR),C(.42,.42,.04,16,'y',0,.74,0,0xf3efe2)); G.push(C(.025,.025,2.3,6,'y',0,1.15,0,0xe9e4d8)); G.push(vpaint(new THREE.ConeGeometry(1.15,.42,6).translate(0,2.2,0),c)); G.push(C(1.15,1.15,.05,8,'y',0,1.97,0,0xf3efe2));
      for(const [x,z,a] of [[-.72,0,Math.PI/2],[.72,0,-Math.PI/2]]){ const H=[B(.4,.04,.4,0,.45,0,c),B(.4,.42,.04,0,.68,-.19,c)]; for(const [u,v] of [[-.17,-.17],[.17,-.17],[-.17,.17],[.17,.17]]) H.push(C(.018,.018,.45,6,'y',u,.225,v,IR)); H.forEach(g=>{ g.rotateY(a); g.translate(x,0,z); G.push(g); }); } G.push(C(.05,.04,.12,8,'y',.12,.82,.08,0xffffff),C(.05,.04,.12,8,'y',-.14,.82,-.05,0xd23a2a)); return G; },
    board(){ const c=pk([0x1f2a44,0x8a2f2f,0x23503a,0x2b2f34]); return [B(.6,.95,.04,0,.47,.17,c,-.3),B(.6,.95,.04,0,.47,-.17,c,.3),B(.5,.5,.01,0,.56,.205,0xf3efe2,-.3),B(.36,.05,.012,0,.66,.24,0xd23a2a,-.3),B(.3,.05,.012,0,.52,.2,0x2c6da8,-.3),B(.4,.05,.012,0,.4,.16,0xf2b01e,-.3)]; },
    bus(){ const G=[], gl=0xa9cbd6; for(const x of [-1.9,1.9]) for(const z of [-.55,.55]) G.push(C(.05,.05,2.5,8,'y',x,1.25,z,IR)); G.push(B(4.3,.08,1.6,0,2.54,0,0x2f7f86),B(4.3,.05,1.5,0,2.62,-.03,0xe9e4d8,.06),B(3.8,1.5,.04,0,1.45,-.55,gl),B(3.8,.06,.06,0,2.2,-.55,IR),B(3.8,.06,.06,0,.7,-.55,IR),B(.04,1.5,1.05,-1.9,1.45,0,gl)); G.push(B(1.1,1.7,.1,1.9,1.3,0,0x23282d,0,Math.PI/2),B(.98,1.5,.02,1.84,1.32,0,pk([0xf2674e,0xf6b93b,0x2fa7a0]),0,Math.PI/2),B(.6,.3,.025,1.83,1.6,0,0xffffff,0,Math.PI/2));
      for(let i=0;i<3;i++) G.push(B(2.6,.05,.1,-.3,.5,-.3+i*.12,WD)); for(const x of [-1.4,.8]) G.push(B(.06,.5,.4,x,.25,-.18,IR)); G.push(C(.04,.04,2.9,8,'y',-2.5,1.45,.5,IR),B(.5,.5,.04,-2.5,2.65,.5,0x2c6da8),B(.34,.2,.045,-2.5,2.7,.5,0xffffff),B(.5,.22,.04,-2.5,2.25,.5,0xf2c21a)); return G; },
    kiosk(){ const G=[], c=pk([0x2f7f55,0x2c5f8a,0x8a2f2f]); G.push(B(2.6,2.2,1.7,0,1.1,-.2,c),B(3.2,.14,2.7,0,2.3,.15,0xe9e4d8),B(3.1,.3,.06,0,2.12,1.47,c),B(2.2,1.0,.08,0,1.45,.66,0x2a2f33),B(2.5,.08,.5,0,.92,.9,0xd9d2c4),B(2.5,.9,.06,0,.46,.68,c)); for(let j=0;j<2;j++) for(let i=0;i<7;i++) G.push(B(.26,.34,.03,-.93+i*.31,1.2+j*.42,.71,pk([0xf2674e,0xf6b93b,0xffffff,0x4f86c6,0xe9518a,0x8fcf6a]),-.15)); for(let i=0;i<8;i++) G.push(B(.24,.03,.34,-1.05+i*.3,.98,.92,pk([0xffffff,0xf6b93b,0xd23a2a,0x4f86c6]),0,r()*.3)); for(const e of [-1,1]){ G.push(B(.05,1.5,.8,e*1.36,1.2,1.0,IR)); for(let j=0;j<3;j++) for(let i=0;i<2;i++) G.push(B(.03,.3,.24,e*1.4,.75+j*.42,.82+i*.3,pk([0xf2674e,0xffffff,0x2fa7a0,0xf6b93b]))); } return G; },
    light(len){ const G=[C(.09,.12,5.6,10,'y',0,2.8,0,IR),C(.2,.24,.5,10,'y',0,.25,0,0xf2c21a),B(.1,.1,len,0,5.5,len/2,IR),B(.06,.06,len*.7,0,5.1,len*.35,IR,-.55*0)]; const head=(x,y,z,ped)=>{ G.push(B(.34,ped?.62:.98,.3,x,y,z,0x16191c)); const cs=ped?[0xe2352b,0x3ddc5a]:[0xe2352b,0xf2b01e,0x3ddc5a]; cs.forEach((c,i)=>{ const yy=y+(ped?.15:.3)-i*.3; G.push(C(.1,.1,.04,12,'x',x+.17,yy,z,c),C(.1,.1,.04,12,'x',x-.17,yy,z,i===0?c:new THREE.Color(c).multiplyScalar(.35).getHex()),B(.02,.16,.3,x+.26,yy+.1,z,0x16191c,0,0,.5)); }); }; head(0,5.0,len-.3); head(0,5.0,len*.45); head(0,2.6,.26,true); G.push(B(.2,.26,.14,0,1.25,.14,0xf2c21a),C(.04,.04,.03,8,'z',0,1.25,.22,0xb9bfc4)); return G; },
    sign(){ const G=[C(.04,.04,3.3,8,'y',0,1.65,0,0x9aa1a6)]; G.push(B(1.15,.26,.03,0,3.05,0,0x1f4f9c),B(1.05,.06,.035,0,2.97,0,0xffffff),B(.03,.26,1.15,0,2.75,0,0x1f4f9c),B(.035,.06,1.05,0,2.67,0,0xffffff)); if(r()<.5) G.push(C(.3,.3,.03,16,'z',0,2.1,.04,0xd23a2a),C(.22,.22,.035,16,'z',0,2.1,.045,0xffffff)); return G; },
    frade(){ return [C(.1,.12,.8,10,'y',0,.4,0,0xf2c21a),C(.105,.105,.12,10,'y',0,.62,0,0x23282d),S(.11,0,.82,0,0xf2c21a,0)]; },
    drain(){ return [C(.42,.42,.03,14,'y',0,.045,0,0x3a3d42),C(.3,.3,.035,14,'y',0,.047,0,0x4a4e54),B(.5,.036,.05,0,.05,0,0x2a2c30),B(.05,.036,.5,0,.05,0,0x2a2c30)]; },
    grate(){ const G=[B(.9,.03,.34,0,.045,0,0x2a2c30)]; for(let i=0;i<6;i++) G.push(B(.06,.034,.28,-.34+i*.136,.048,0,0x5a5f66)); return G; } };
  const blk=(x,z,m)=>city.houses.some(h=>h.hx&&!h.alto&&!h.bas&&Math.abs(h.x-x)<h.hx+m&&Math.abs(h.z-z)<h.hz+m)||Math.hypot(x-USINA.x,z-USINA.z)<30;
  const other=(x,z,k,m)=>Math.abs(x)<7.5+m||Math.abs(z)<7.5+m||STREETS.some((s,i)=>i!==k&&i<8&&Math.abs(x-s[0])<s[2]/2+m&&Math.abs(z-s[1])<s[3]/2+m);
  const col=(x,z,hx,hz,h,ry)=>{ const a=Math.abs(Math.sin(ry||0))>.5; xbox(CITY.x+x,CITY.z+z,a?hz:hx,a?hx:hz,ZY(CITY.x+x),ZY(CITY.x+x)+h,{noplat:true}); };
  const SEQ=['bench','planter','bin','bike','cafe','board','phone','planter','bench','mail','cafe','bin','board','bus','planter','bike','kiosk','bench'];
  STREETS.slice(0,8).forEach((q,k)=>{ const Hz=q[2]>q[3], len=Hz?q[2]:q[3], hw=(Hz?q[3]:q[2])/2; let n=k*5;
    for(const s of [-1,1]) for(let t=-len/2+6;t<len/2-5;t+=6.5+r()*3){ const off=hw+1.35, x=Hz?q[0]+t:q[0]+s*off, z=Hz?q[1]+s*off:q[1]+t, ry=Hz?(s>0?Math.PI:0):-s*Math.PI/2; n++;
      if(other(x,z,k,3.2)||blk(x,z,1.3)) continue; let it=SEQ[n%SEQ.length]; if(r()<.22) continue;
      if((it==='bus'||it==='kiosk')&&(other(x,z,k,9)||blk(x,z,2.6))) it='planter';
      put(M[it](),x,z,ry,it); city.kit.push([it,x,z]);
      if(it==='bench') col(x,z,.95,.35,.9,ry); else if(it==='planter') col(x,z,.9,.42,.95,ry); else if(it==='bus') col(x,z,2.1,.75,2.6,ry); else if(it==='kiosk') col(x,z,1.45,1.0,2.3,ry); else if(it==='cafe') col(x,z,.5,.5,.8,ry); else if(it==='phone') col(x,z,.3,.3,1.9,ry); else if(it==='bike') col(x,z,.95,.5,.75,ry); else if(it==='bin') col(x,z,.26,.26,1.05,ry); else if(it==='mail') col(x,z,.23,.2,1.4,ry); else if(it==='board') col(x,z,.32,.3,.95,ry); }
    /* bueiros e bocas de lobo no asfalto */
    for(let t=-len/2+14;t<len/2-10;t+=24+r()*14){ const u=(r()-.5)*hw*.9, x=Hz?q[0]+t:q[0]+u, z=Hz?q[1]+u:q[1]+t; if(!other(x,z,k,1)) put(M.drain(),x,z,0,'drain'); const e=pk([-1,1]), gx=Hz?q[0]+t+7:q[0]+e*(hw-.35), gz=Hz?q[1]+e*(hw-.35):q[1]+t+7; if(!other(gx,gz,k,1)) put(M.grate(),gx,gz,Hz?0:Math.PI/2,'grate'); } });
  /* cruzamentos: semáforo, placa com o nome das ruas e frades na esquina */
  const HS=STREETS.slice(0,8).map((s,i)=>[s,i]).filter(a=>a[0][2]>a[0][3]).concat([[[0,0,540,15],-1]]), VS=STREETS.slice(0,8).map((s,i)=>[s,i]).filter(a=>a[0][2]<=a[0][3]).concat([[[0,0,15,540],-2]]);
  for(const [h] of HS) for(const [v] of VS){ if(Math.abs(v[0]-h[0])>h[2]/2+1||Math.abs(h[1]-v[1])>v[3]/2+1) continue; const hx=v[2]/2, hz=h[3]/2; let c=0;
    for(const [sx,sz] of [[1,1],[-1,-1],[1,-1],[-1,1]]){ const x=v[0]+sx*(hx+1.1), z=h[1]+sz*(hz+1.1); if(Math.abs(x-h[0])>h[2]/2+3||Math.abs(z-v[1])>v[3]/2+3||blk(x,z,.6)) continue; c++;
      if(c<=2){ put(M.light(Math.min(5.5,hz+1.2)),x,z,sz>0?Math.PI:0,'light'); col(x,z,.16,.16,5.6,0); } else { put(M.sign(),x+sx*.2,z+sz*.2,0,'sign'); col(x+sx*.2,z+sz*.2,.1,.1,3.3,0); }
      put(M.frade(),x-sx*.55,z+sz*.9,0,'frade'); put(M.frade(),x+sx*.9,z-sz*.55,0,'frade'); } }
  const mt=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.12}); city.kitM=[];
  for(const L of CELL.values()){ if(!L.g.length) continue; const m=new THREE.Mesh(vmerge(L.g),mt); m.castShadow=m.receiveShadow=true; m.userData.lote=true; m.userData.kit=true;
    city.g.add(m); city.kitM.push({m,mi:L.mi,x:CITY.x+L.x,z:CITY.z+L.z}); } }
/* miúdo some quando a célula está longe; o grande fica sempre, para a silhueta da rua não mudar */
function kitLodTick(){ if(!city.kitM) return; const z=Math.tan(camera.fov*Math.PI/360)/.70, c=camera.position, h=55;
  /* distância até a BORDA da célula, não até o centro: pelo centro, uma célula de 110 m sumiria inteira enquanto a peça mais
     próxima dela ainda estava a 95 m, e isso pisca na tela. Pela borda, só some quando a célula inteira já está longe */
  if(city.detM){ const alto=c.y-ZY(c.x)>58, longe=Math.hypot(c.x-CITY.x,c.z-CITY.z)>300, on=!alto&&!longe;
    for(const m of city.detM) if(m.visible!==on) m.visible=on; }
  for(const e of city.kitM){ if(!e.mi) continue; const dx=Math.max(0,Math.abs(e.x-c.x)-h), dz=Math.max(0,Math.abs(e.z-c.z)-h);
    const d=Math.sqrt(dx*dx+dz*dz+(c.y-10)*(c.y-10)*.25)*z, on=d<(e.m.visible?150:138); if(on!==e.m.visible) e.m.visible=on; } }
try{ streetKit(); }catch(e){ console.error('mobiliário de rua',e); }
