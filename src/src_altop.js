/* ================= CIDADE DO ALTO: caixas e barris soltos nas calçadas (mesma física da praia) ================= */
function altoProps(){ if(!DYS.crates.length||!DYS.drums.length||altoProps.done) return; altoProps.done=true;
  const r=mulberry(9917), cm=DYS.crates[0].mat, dm=DYS.drums[0].mat, put=[];
  const free=(x,z,e)=>{ const y=ZY(x); if(mGroundY(x,z,y+2.5)>y+1.2) return false;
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
