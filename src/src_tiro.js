/* ================= TIRO DE VERDADE EM TUDO =================
   O tiro de arma de mão é um raio (não é projétil), e o raio só enxergava o mundo estático.
   Resultado: bala atravessava o trem e não furava a bomba do posto nem o viaduto. Aqui o raio passa a
   enxergar o trem, e o acerto vira dano em quem tem vida: vagão, bomba de combustível e vão do viaduto. */
const TIR={box:[],V:new V3(),bb:{x:0,z:0,hx:0,hz:0,y0:0,y1:0}};
function tirTrnBox(C,T,k){
  const b=TIR.box[k]||(TIR.box[k]={ob:{c:1,s:0,hx:2.3,hz:7.2},trn:1});
  const c=Math.cos(C.yaw), s=Math.sin(C.yaw);
  b.x=C.p.x; b.z=C.p.z; b.y0=C.p.y+.4; b.y1=C.p.y+(T.der?3.3:C.i?T_FLOOR+3.3:5.2);
  b.ob.c=c; b.ob.s=s; b.ob.hx=2.3; b.ob.hz=7.2;
  b.hx=Math.abs(c)*2.3+Math.abs(s)*7.2; b.hz=Math.abs(s)*2.3+Math.abs(c)*7.2;
  b.C=C; b.T=T; b.y=(b.y0+b.y1)/2; return b; }
/* o que o acerto faz em cada coisa com vida */
function shotHit(hit,end,W,sh,d){
  TIR.n=(TIR.n||0)+1; TIR.last=hit&&hit!=='ground'?(hit.trn?'trn':hit.pump!==undefined?'pump':hit.vd?'vd':'outro'):'chao';
  if(!hit||hit==='ground') return;
  const dmg=(W&&W.dmg)||6;
  try{
    if(hit.trn&&hit.C&&typeof trnShot==="function"){ trnShot(hit.T,hit.C,{dmg:dmg*.55,pos:end,owner:sh}); return; } /* chapa de vagão aguenta mais que gente */
    if(hit.pst&&hit.pump!==undefined&&typeof pstHurt==='function'){ pstHurt(hit.pst,hit.pump,dmg,end,sh); return; }
    /* pedra do viaduto: bala lasca mas nunca derruba — isso é serviço de explosivo */
    if(hit.vd&&typeof vdHurt==='function'){ vdHurt(hit.vd,Math.min(dmg*.12,Math.max(0,hit.vd.hp-32)),end,sh); return; }
  }catch(e){ if(!TIR.err){ TIR.err=1; console.error('tiro',e); } } }
/* o raio do mundo passa a enxergar os vagões (antes a bala atravessava o trem inteiro) */
{ const r0=rayWorld; rayWorld=function(o,d,maxT){
    const r=r0(o,d,maxT);
    if(typeof TRN==='undefined'||!TRN.built||CAMR) return r;
    let bt=r.t, bo=r.hit, k=0, achou=false;
    for(const T of TRN.L){ if(!T||!T.C||!T.C.length) continue;
      /* primeiro a caixa do trem inteiro: um teste só descarta o raio que nem passa perto */
      let y0=1e9, y1=-1e9; for(const C of T.C){ if(C.p.y<y0) y0=C.p.y; if(C.p.y>y1) y1=C.p.y; }
      TIR.bb.x=(T.x0+T.x1)/2; TIR.bb.z=(T.z0+T.z1)/2; TIR.bb.hx=(T.x1-T.x0)/2+2; TIR.bb.hz=(T.z1-T.z0)/2+2; TIR.bb.y0=y0-1; TIR.bb.y1=y1+6;
      if(rayBox(o,d,TIR.bb,bt)<0){ k+=T.C.length; continue; }
      for(const C of T.C){ const b=tirTrnBox(C,T,k++);
        const t=rayBox(o,d,b,bt); if(t>=0&&t<bt){ bt=t; bo=b; achou=true; } } }
    return achou?{t:bt,hit:bo}:r; }; }
