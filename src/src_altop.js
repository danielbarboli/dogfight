/* ================= CIDADE DO ALTO: caixas e barris soltos nas calçadas (mesma física da praia) ================= */
function altoProps(){ if(!DYS.crates.length||!DYS.drums.length||altoProps.done) return; altoProps.done=true;
  const r=mulberry(9917), cm=DYS.crates[0].mat, dm=DYS.drums[0].mat, put=[];
  const free=(x,z,e)=>{ const y=ZY(x); if(mGroundY(x,z,y+2.5)>y+1.2) return false;
    for(const o of COL){ if(o.y1<y+.9||o.y0>y+6) continue; if(Math.abs(o.x-x)<o.hx+e&&Math.abs(o.z-z)<o.hz+e) return false; }
    for(const s of ASTR){ if(Math.abs(x-ALTO.x-s[0])<s[2]/2+1.2&&Math.abs(z-ALTO.z-s[1])<s[3]/2+1.2) return false; }
    for(const c of CARS){ if(Math.hypot(CITY.x+c.x-x,CITY.z+c.z-z)<7) return false; }
    for(const p of put){ if(Math.hypot(p[0]-x,p[1]-z)<5.5) return false; }
    if(Math.hypot(x-ALTO.x-RADAR.x,z-ALTO.z-RADAR.z)<30||Math.hypot(x-ALTO.x,z-ALTO.z)<16) return false;
    return true; };
  const box=(L,x,z,hx,h,o)=>{ const gy=ZY(x)+GROUND_OFF, c={x,z,hx,hz:hx,y0:gy,y1:gy+h}, p={x,z,hx,hz:hx,y1:gy+h}; COL.push(c); PLAT.push(p); L.push(Object.assign({x,z,col:c,plat:p},o(gy))); put.push([x,z]); };
  const crate=(x,z,sz,st)=>{ const ry=r()*6; box(DYS.crates,x,z,sz/2+.1,sz,gy=>({y:gy+sz/2,ry,mat:cm,sz})); if(st){ const s2=sz*.85; box(DYS.crates,x+(r()-.5)*.5,z+(r()-.5)*.5,s2/2+.1,sz+s2,gy=>({y:gy+sz+s2/2,ry:ry+(r()-.5)*.8,mat:cm,sz:s2})); } };
  const drum=(x,z)=>box(DYS.drums,x,z,1,2.9,gy=>({y:gy+1.45,ry:r()*6,mat:dm,sz:0}));
  let nc=0, nd=0;
  for(const s of ASTR){ const Hz=s[2]>s[3], L=(Hz?s[2]:s[3])/2, W=(Hz?s[3]:s[2])/2;
    for(const side of [-1,1]) for(let t=-L+8;t<L-8;t+=8.5){ if(r()>.55) continue; const u=t+(r()-.5)*4, v=side*(W+2.7+r()*.8), x=ALTO.x+s[0]+(Hz?u:v), z=ALTO.z+s[1]+(Hz?v:u); if(!free(x,z,2.6)) continue; const k=r();
      if(k<.34){ drum(x,z); nd++; const a=r()*6; for(let i=0;i<(r()<.5?1:2);i++){ const x2=x+Math.cos(a+i*2.1)*2.4, z2=z+Math.sin(a+i*2.1)*2.4; if(free(x2,z2,1.3)||true){ if(mGroundY(x2,z2,ZY(x2)+2.5)<ZY(x2)+1.2&&!COL.some(o=>!o.dyn&&o.y1>ZY(x2)+.9&&o.y0<ZY(x2)+6&&Math.abs(o.x-x2)<o.hx+1.2&&Math.abs(o.z-z2)<o.hz+1.2&&o.x!==x)){ drum(x2,z2); nd++; } } } }
      else if(k<.82){ crate(x,z,3.0+r()*.6,r()<.4); nc++; }
      else { crate(x,z,3.2,false); nc++; const x2=x+(Hz?3.4:0), z2=z+(Hz?0:3.4); if(free(x2,z2,1.4)){ drum(x2,z2); nd++; } } } }
  altoProps.n=[nc,nd]; }
