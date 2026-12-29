let CLOUDM=null;
const PINEP=[]; const TREEP=[]; // [x,z,base,altura,raio] de cada árvore, preenchido no plantio
/* ================= arquipélago: ilhas, falésias, lagoas ================= */
const RED_BASE=new V3(-2600,0,300), BLUE_BASE=new V3(2650,0,-250), CITY=new V3(1150,14,250), MENU_POS=new V3(1905,175,-330);
/* cidade do alto, base aérea e a estrada da serra */
const ALTO=new V3(-230,250,1130), ALTO_R=215, BASEA={x:565,z:525,y:14,hx:150,hz:200};
const ZY=x=>x<330?ALTO.y:CITY.y;                                     // altura do chão da cidade mais próxima
const ZC=x=>x<330?ALTO:CITY;
/* área com construções da ilha (colisão existe em toda ela) */
const inZone=(x,z)=>x>-620&&x<1500&&z>-110&&z<1520;
/* chão plano: praia, base ou alto (R = folga) */
const flatY=(x,z)=>x<330?((x-ALTO.x)*(x-ALTO.x)+(z-ALTO.z)*(z-ALTO.z)<226*226?ALTO.y:null):((x-CITY.x)*(x-CITY.x)+(z-CITY.z)*(z-CITY.z)<330*330||inBase(x,z,8)?CITY.y:null);
const inBase=(x,z,m)=>Math.abs(x-BASEA.x)<BASEA.hx+(m||0)&&Math.abs(z-BASEA.z)<BASEA.hz+(m||0);
const ROAD={P:[],w:8,g:new Map(),len:0}, RDC=32;
(function(){ const C=[], ax=ALTO.x, az=ALTO.z, pol=(r,a)=>[ax+Math.cos(a)*r,az+Math.sin(a)*r], D=Math.PI/180; C.push([905,250],[860,250],[790,254],[700,262],[600,264],[500,272],[425,312],[372,390],[338,480],[312,560]);
  const arc=(r,a0,a1)=>{ const n=Math.max(3,Math.round(Math.abs(a1-a0)*r*D/40)); for(let i=0;i<=n;i++) C.push(pol(r,(a0+(a1-a0)*i/n)*D)); }, pin=(r,a,dir)=>{ /* meia-volta para dentro, raio 40 */ const c=pol(r-40,a*D), b=a*D; for(let i=1;i<6;i++){ const t=i/6*Math.PI; const ra=Math.cos(t)*40, ta=Math.sin(t)*40*dir; C.push([c[0]+Math.cos(b)*ra-Math.sin(b)*ta,c[1]+Math.sin(b)*ra+Math.cos(b)*ta]); } };
  C.push(pol(668,-42*D),pol(626,-37*D)); arc(604,-31,-10); pin(604,-7,1); arc(524,-10,-66); pin(524,-69,-1); arc(444,-65,-12); pin(444,-8,1); arc(364,-13,-64); pin(364,-69,-1); arc(284,-62,-22); C.push(pol(276,-13*D),pol(256,-5*D),[ax+222,az-4],[ax+196,az],[ax+170,az]);
  // Catmull-Rom → pontos a cada 4
  const Q=[]; for(let i=0;i<C.length-1;i++){ const a=C[Math.max(0,i-1)],b=C[i],c=C[i+1],d=C[Math.min(C.length-1,i+2)], n=Math.max(2,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/3)); for(let k=0;k<n;k++){ const t=k/n,t2=t*t,t3=t2*t; Q.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3))); } } Q.push(C[C.length-1]);
  let acc=0; const P=ROAD.P; P.push({x:Q[0][0],z:Q[0][1],s:0}); for(let i=1;i<Q.length;i++){ let [x0,z0]=Q[i-1],[x1,z1]=Q[i], L=Math.hypot(x1-x0,z1-z0), u=0; while(acc+L-u>=4){ u+=4-acc; acc=0; P.push({x:x0+(x1-x0)*u/L,z:z0+(z1-z0)*u/L,s:P.length*4}); } acc+=L-u; }
  ROAD.len=(P.length-1)*4; let s0=0, s1=ROAD.len-70; for(const p of P) if(Math.hypot(p.x-ax,p.z-az)<700){ s0=p.s; break; } ROAD.s0=s0;
  P.forEach((p,i)=>{ const a=P[Math.max(0,i-1)], b=P[Math.min(P.length-1,i+1)], l=Math.hypot(b.x-a.x,b.z-a.z); p.tx=(b.x-a.x)/l; p.tz=(b.z-a.z)/l; const t=Math.max(0,Math.min(1,(p.s-s0)/(s1-s0))), e=.03; p.y=14.45+(ALTO.y+.45-14.45)*(t<e?t*t/(2*e):t>1-e?1-e-(1-t)*(1-t)/(2*e):t-e/2)/(1-e); });
  P.forEach((p,i)=>{ let c=0; for(const k of [3,6]){ const a=P[Math.max(0,i-k)], b=P[Math.min(P.length-1,i+k)]; c+=(a.tx*b.tz-a.tz*b.tx)/(k*8); } p.k=c/2; /* curvatura com sinal */ for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++){ const k=(Math.floor(p.x/RDC)+a)*4096+Math.floor(p.z/RDC)+b; let L=ROAD.g.get(k); if(!L) ROAD.g.set(k,L=[]); L.push(i); } }); })();
const RDO={d:1e9,y:0,i:-1,l:0};
/* ponto da estrada mais perto: distância ao eixo, altura e lado */
function roadNear(x,z){ const L=ROAD.g.get(Math.floor(x/RDC)*4096+Math.floor(z/RDC)); RDO.d=1e9; RDO.i=-1; if(!L) return RDO; const P=ROAD.P; let b=-1, bd=1e9; for(let q=0;q<L.length;q++){ const p=P[L[q]], d=(p.x-x)*(p.x-x)+(p.z-z)*(p.z-z); if(d<bd){ bd=d; b=L[q]; } } const p=P[b], al=(x-p.x)*p.tx+(z-p.z)*p.tz, o=P[al>0?Math.min(P.length-1,b+1):Math.max(0,b-1)]; RDO.i=b; RDO.l=(x-p.x)*-p.tz+(z-p.z)*p.tx; RDO.d=bd>40?Math.sqrt(bd):Math.abs(RDO.l)+(b===0||b===P.length-1?Math.max(0,Math.abs(al)-2):0); if(bd>40&&Math.abs(al)<4) RDO.d=Math.abs(RDO.l); RDO.y=p.y+(o.y-p.y)*Math.min(1,Math.abs(al)/4); return RDO; }
const TS=8400, TN=421, TC=TS/(TN-1), HG=new Float32Array(TN*TN);
const sstep=(a,b,x)=>{ const t=clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); };
function hsh(ix,iz){ let n=(Math.imul(ix|0,374761393)+Math.imul(iz|0,668265263))|0; n=Math.imul(n^(n>>>13),1274126177); n^=n>>>16; return (n>>>0)/4294967295; }
function vn(x,z){ const ix=Math.floor(x), iz=Math.floor(z); let fx=x-ix, fz=z-iz; fx=fx*fx*(3-2*fx); fz=fz*fz*(3-2*fz); const a=hsh(ix,iz),b=hsh(ix+1,iz),c=hsh(ix,iz+1),d=hsh(ix+1,iz+1); return a+(b-a)*fx+(c-a)*fz+(a-b-c+d)*fx*fz; }
function fbm(x,z,o){ let s=0,a=.5,f=1,n=0; for(let i=0;i<o;i++){ s+=vn(x*f,z*f)*a; n+=a; a*=.5; f*=2.02; } return s/n; }
// [x, z, raio, altura do miolo]
const ISLES=[[1150,250,900,60],[640,-330,620,330],[-500,-500,760,470],[-760,330,520,300],[-250,1250,640,360],[620,1500,430,210],[1750,1450,520,280],[2300,900,330,150],[1650,-1300,560,340],[700,-1750,480,300],[-600,-1750,520,330],[-1700,-1350,520,300],[-1750,1500,540,320],[-2500,-900,300,140],[-2450,1500,280,150],[2700,-1500,340,190],[2900,600,240,110],[-1350,650,260,130],[80,300,250,90],[250,2250,360,190],[-1200,2350,330,170],[1700,2350,340,180],[-1100,-2450,320,170],[1500,-2450,340,190],[2050,300,210,60]];
/* ---------- anel do trem: passa AO LADO da estrada, nunca em cima dela, e liga as duas cidades ---------- */
const TRK={P:[],g:new Set(),m:new Map()};
const TRL={y:null,t:null,S:[],len:0,W:9,B:92,CUT:42,FILL:22,G:.115};  /* perfil do trilho: W = plataforma, B = saia de terra, CUT/FILL = corte e aterro que o terreno aceita */
const TRLO={d:1e9,y:0,i:-1};
function trlNear(x,z){ TRLO.d=1e9; TRLO.i=-1; if(!TRL.y) return TRLO; const L=TRK.m.get(Math.floor(x/32)*4096+Math.floor(z/32)); if(!L) return TRLO; const P=TRK.P; let b=-1,bd=1e9;
  for(let q=0;q<L.length;q++){ const k=L[q], p=P[k], d=(p.x-x)*(p.x-x)+(p.z-z)*(p.z-z); if(d<bd){ bd=d; b=k; } }
  TRLO.i=b; TRLO.d=Math.sqrt(bd); TRLO.y=TRL.y[b]; return TRLO; }
(function(){ const W=[[1380,326],[1270,326],[1150,326],[1030,326],[930,326],[839,315],[773,278],[697,171],[589,156],[445,178],[222,109],[24,109],[-134,249],[-286,441],[-420,720],[-470,800],[-520,900],[-545,1000],[-545,1100],[-520,1190],[-470,1255],[-400,1295],[-345,1306],[-230,1306],[-120,1304],[-30,1282],[60,1268],[219,1230],[395,1148],[438,981],[564,834],[808,868],[1022,931],[1212,832],[1400,682],[1521,534],[1496,392],[1450,334]], n=W.length;
  for(let i=0;i<n;i++){ const a=W[(i+n-1)%n], b=W[i], c=W[(i+1)%n], d=W[(i+2)%n], m=Math.max(2,Math.floor(Math.hypot(c[0]-b[0],c[1]-b[1])/3)); for(let k=0;k<m;k++){ const t=k/m, q=[0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)); TRK.P.push({x:q[0],z:q[1]}); } }
  for(const p of TRK.P) for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++) TRK.g.add((Math.floor(p.x/16)+a)*4096+Math.floor(p.z/16)+b);
  /* grade com o índice dos pontos: dá para achar o eixo mais perto e a altura do trilho ali */
  TRK.P.forEach((p,i)=>{ for(let a=-3;a<=3;a++) for(let b=-3;b<=3;b++){ const k=(Math.floor(p.x/32)+a)*4096+Math.floor(p.z/32)+b; let L=TRK.m.get(k); if(!L) TRK.m.set(k,L=[]); L.push(i); } }); })();
const trkNear=(x,z)=>TRK.g.has(Math.floor(x/16)*4096+Math.floor(z/16));
function rawH(x,z){
  const u=x/1000, v=z/1000; const wx=x+(fbm(u*2.1+7.3,v*2.1+3.1,3)-.5)*420, wz=z+(fbm(u*2.1+41.3,v*2.1+13.1,3)-.5)*420;
  let f=-3, H=0, W=0; for(const s of ISLES){ const d=Math.hypot(wx-s[0],wz-s[1]), q=1-d/s[2]; if(q>f) f=q; if(q>-.2){ const w=(q+.2)*(q+.2); H+=s[3]*w; W+=w; } } H=W>0?H/W:0;
  f+=(fbm(u*4.7+2.2,v*4.7+8.8,4)-.5)*.42;
  let h; if(f<0) h=f>-.13?f*42:-5.5+(f+.13)*105; else {
    let r=0,a=1,k=1.5; for(let o=0;o<4;o++){ let n=vn(u*k+31.7,v*k+17.2); n=1-Math.abs(2*n-1); r+=n*n*a; a*=.5; k*=2.07; } r/=1.9;
    const beach=Math.min(f,.045)*70, low=sstep(.05,.20,f)*(7+16*fbm(u*5+3,v*5+1,3)); let m=sstep(.16,.62,f)*H*(.20+1.05*r);
    const st=52, q=m/st, fl=Math.floor(q), te=(fl+sstep(.55,.98,q-fl))*st; m=lerp(m,te,.66*sstep(.35,.6,vn(u*1.7+60,v*1.7+4)));   // degraus de falésia
    h=beach+low+m; }
  h=Math.max(h,-46);
  const dc=Math.hypot(x-CITY.x,z-CITY.z); h=lerp(CITY.y,h,sstep(330,560,dc));
  { const bx=Math.max(0,Math.abs(x-BASEA.x)-BASEA.hx-16), bz=Math.max(0,Math.abs(z-BASEA.z)-BASEA.hz-16), db=Math.hypot(bx,bz); if(db<150) h=lerp(BASEA.y,h,sstep(0,150,db)); }
  { const dx=x-ALTO.x, dz=z-ALTO.z, d=Math.hypot(dx,dz); if(d<900){ const an=Math.atan2(dz,dx), n=fbm(u*6+5,v*6+9,4)-.5, n2=vn(u*22+3,v*22+7)-.5; const E=Math.max(0,1-Math.abs(an-.40)/.27), S=Math.max(0,1-Math.abs(an-1.65)/.95), nd=d+n*70*sstep(240,420,d);
      let m=ALTO.y-Math.max(0,nd-232)*.60; const cl=sstep(0,.45,E)*sstep(233,262,d); m-=cl*110*(1-sstep(300,560,d)); /* penhasco da cachoeira grande */ m+=n2*16*sstep(250,330,d); const back=sstep(0,.35,S)*(sstep(238,262,d)*(62+n*50)+sstep(262,420,d)*70); /* paredão atrás da cidade */
      const cap=lerp(ALTO.y-6,900,sstep(300,520,d)); h=Math.max(Math.min(h,cap),m); if(back>0) h=Math.max(h,lerp(ALTO.y+back,h,sstep(400,600,d))); h=lerp(ALTO.y,h,sstep(ALTO_R+14,ALTO_R+30,d)); if(h<2&&d<700&&dx+dz*-.8>200) h=lerp(4,h,sstep(560,700,d)); } }
  { const q=roadNear(x,z), t=q.i<0?1:sstep(25,46,q.d); if(t<1) h=lerp(q.y-.75,h,t); }
  /* leito do trem escavado no terreno: corte no morro, aterro no vale. Onde o vão passa do limite não enche nada — ali é ponte mesmo.
     Não mexe na água (o lago fica) nem perto da estrada (o cruzamento é por cima). */
  if(TRL.y&&h>1.2&&flatY(x,z)===null){ const q=trlNear(x,z); if(q.i>=0&&q.d<TRL.B&&roadNear(x,z).d>30){ const dy=q.y-h, lim=dy>0?1-sstep(TRL.FILL,TRL.FILL+9,dy):1-sstep(TRL.CUT,TRL.CUT+12,-dy);
      /* saia proporcional à altura: aterro 1:3, corte 1:2 — encosta que parece terra movida, não parede */
      if(lim>.001){ const B=Math.min(TRL.B,Math.max(26,Math.abs(dy)*(dy>0?3:2))), t=sstep(TRL.W,B,q.d); if(t<1) h=lerp(h,lerp(q.y-.9,h,t),lim); } } }
  for(const b of [RED_BASE,BLUE_BASE]){ const db=Math.hypot(x-b.x,z-b.z); h=Math.min(h,lerp(-46,h,sstep(430,820,db))); }
  const e=Math.max(Math.abs(x)/4050,Math.abs(z)/3300); return lerp(h,-46,sstep(.86,1.0,e));
}
/* ---------- perfil do trilho: a linha mais baixa que respeita a rampa e o corte que o terreno aceita ---------- */
(function trlProfile(){ const P=TRK.P, n=P.length, S=[], ds=[]; let acc=0;
  for(let i=0;i<n;i++){ S[i]=acc; const q=P[(i+1)%n]; ds[i]=Math.hypot(q.x-P[i].x,q.z-P[i].z); acc+=ds[i]; }
  TRL.S=S; TRL.len=acc;
  const t=P.map(p=>rawH(p.x,p.z));                                           /* terreno cru: o corte do trem ainda não existe */
  /* rampa permitida acompanha o terreno: 9% no plano, até 32% onde o chão é paredão (assim a linha sobe colada em vez de sair voando) */
  const G=[]; for(let i=0;i<n;i++){ let mx=0; for(let k=-6;k<=6;k++){ const a1=(i+k+n)%n, b1=(i+k+1+n)%n, d=ds[a1]||1; mx=Math.max(mx,Math.abs(t[b1]-t[a1])/d); } G[i]=Math.max(TRL.G,Math.min(.32,mx*.82)); }
  /* onde o chão já é plano de cidade (praia ou platô do alto) o trilho fica nele: nada de vala cortando o bairro */
  const pin=new Map(); P.forEach((p,i)=>{ const f=flatY(p.x,p.z); if(f!==null) pin.set(i,f+.25); });
  /* o trilho persegue o terreno: relaxa a rampa até caber, respeitando o corte máximo e a água */
  const fl=P.map((p,i)=>pin.has(i)?pin.get(i):(t[i]<1.2?2.2:t[i]-TRL.CUT));
  let Y=t.map((v,i)=>pin.has(i)?pin.get(i):Math.max(v,fl[i]));
  for(let it=0;it<500;it++){
    for(let k=0;k<n;k++){ const a=k, b=(k+1)%n;
      /* longe do chão vale a rampa máxima: é assim que a linha volta a pousar em vez de seguir voando pela planície */
      const hi=(Y[a]-t[a]>7||Y[b]-t[b]>7)?.32:Math.min(G[a],G[b]), lim=hi*ds[a], d=Y[b]-Y[a];
      if(d>lim){ const e=(d-lim)*.5; if(!pin.has(a)) Y[a]+=e; if(!pin.has(b)) Y[b]-=e; }
      else if(d<-lim){ const e=(-d-lim)*.5; if(!pin.has(a)) Y[a]-=e; if(!pin.has(b)) Y[b]+=e; } }
    if(it%4===3) for(let i=0;i<n;i++){ if(!pin.has(i)&&Y[i]<fl[i]) Y[i]=fl[i]; } }
  const LIM=(a,b)=>((Y[a]-t[a]>7||Y[b]-t[b]>7)?.32:Math.min(G[a],G[b]));
  for(let k=0;k<3;k++){ for(let i=0;i<2*n;i++){ const a=i%n, b=(i+1)%n, lim=LIM(a,b)*ds[a]; if(!pin.has(b)) Y[b]=Math.max(Y[a]-lim,Math.min(Y[a]+lim,Y[b])); }
    for(let i=2*n;i>0;i--){ const a=i%n, b=(i-1+n)%n, lim=LIM(a,b)*ds[b]; if(!pin.has(b)) Y[b]=Math.max(Y[a]-lim,Math.min(Y[a]+lim,Y[b])); } }
  TRL.y=Y; TRL.t=t; })();
for(let j=0;j<TN;j++) for(let i=0;i<TN;i++) HG[j*TN+i]=rawH(-TS/2+i*TC,-TS/2+j*TC);
function gridH(x,z){
  const fx=(x+TS/2)/TC, fz=(z+TS/2)/TC; if(!(fx>=0&&fz>=0&&fx<TN-1&&fz<TN-1)) return -46;
  const i=fx|0, j=fz|0, tx=fx-i, tz=fz-j, k=j*TN+i; const a=HG[k],b=HG[k+1],c=HG[k+TN],d=HG[k+TN+1];
  return a+(b-a)*tx+(c-a)*tz+(a-b-c+d)*tx*tz;
}
/* rochedos que saem do mar: entram na altura do mundo, então avião e bot batem/desviam deles de verdade */
const STACKS=[], STG=new Map(), STC=160;
(function(){ const r=mulberry(909); let t=0; while(STACKS.length<86&&t++<9000){ const x=(r()-.5)*7000, z=(r()-.5)*5600, h=gridH(x,z); if(h>-1||h<-34) continue; if(Math.hypot(x-CITY.x,z-CITY.z)<430) continue; if([RED_BASE,BLUE_BASE].some(b=>Math.hypot(x-b.x,z-b.z)<900)) continue;
    if(Math.abs(z-(300-(x+2600)*.105))<150) continue;                        // corredor de voo base -> cidade fica livre
    const big=r()<.3, R=(big?34:14)+r()*(big?26:16), Hh=R*(1.5+r()*1.9); if(STACKS.some(s=>Math.hypot(s.x-x,s.z-z)<(s.R+R)*(r()<.45?.95:2.2))) continue; STACKS.push({x,z,R,H:Hh,v:Math.floor(r()*4),ry:r()*6.283}); }
  STACKS.forEach(s=>{ for(let a=Math.floor((s.x-s.R)/STC);a<=Math.floor((s.x+s.R)/STC);a++) for(let b=Math.floor((s.z-s.R)/STC);b<=Math.floor((s.z+s.R)/STC);b++){ const k=a*1000+b; if(!STG.has(k)) STG.set(k,[]); STG.get(k).push(s); } }); })();
function terrainH(x,z){ let h=gridH(x,z); if(x>-200&&x<920&&z>220&&z<1240){ const q=roadNear(x,z); if(q.d<13) h=q.d<8.6?q.y:lerp(q.y,h,(q.d-8.6)/4.4); }
  /* leito do trem: a grade de altura tem célula de 20 m e o chão espetava dentro do vagão. Aqui a altura é refinada
     rente ao eixo, do mesmo jeito que a estrada faz, e só onde o corte/aterro de fato existe (ponte fica de fora). */
  if(TRL.y&&h>1&&trkNear(x,z)&&flatY(x,z)===null){ const q=trlNear(x,z); if(q.i>=0&&q.d<15&&Math.abs(q.y-h)<13){ const y=q.y-.8; h=q.d<8?y:lerp(y,h,(q.d-8)/7); } } const L=STG.get(Math.floor(x/STC)*1000+Math.floor(z/STC)); if(L) for(let i=0;i<L.length;i++){ const s=L[i], d=Math.hypot(x-s.x,z-s.z)/s.R; if(d<1) h=Math.max(h,s.H*(d<.72?1:1-(d-.72)*2.6)); } return h; }

/* sombra do sol e oclusão do relevo, calculadas uma vez: montanha escurece vale, mata e mar sem custo por quadro */
const HV=new Float32Array(TN*TN), HA=new Float32Array(TN*TN);
(function(){ const L=Math.hypot(SD.x,SD.z), dx=SD.x/L, dz=SD.z/L, sl=SD.y/L;
  for(let j=0;j<TN;j++) for(let i=0;i<TN;i++){ const k=j*TN+i, x=-TS/2+i*TC, z=-TS/2+j*TC, h=Math.max(HG[k],0)+1.5; let v=1; for(let n=1;n<34;n++){ const s=n*(14+n*.9), g=terrainH(x+dx*s,z+dz*s)-(h+sl*s); if(g>0){ v=Math.min(v,1-clamp(g/(4+s*.05),0,1)); if(v<=0) break; } } HV[k]=v;
    const g=(a,b)=>HG[clamp(j+b,0,TN-1)*TN+clamp(i+a,0,TN-1)]; const m=(g(-2,0)+g(2,0)+g(0,-2)+g(0,2)+g(4,0)+g(-4,0)+g(0,4)+g(0,-4))/8-HG[k]; HA[k]=clamp(1-m/70,.45,1.12); }
  const d=new Uint16Array(TN*TN*4), F=THREE.DataUtils.toHalfFloat.bind(THREE.DataUtils); for(let k=0;k<TN*TN;k++){ d[k*4]=F(HG[k]); d[k*4+1]=F(HV[k]); d[k*4+2]=F(HA[k]); d[k*4+3]=F(1); }
  const t=new THREE.DataTexture(d,TN,TN,THREE.RGBAFormat,THREE.HalfFloatType); t.minFilter=t.magFilter=THREE.LinearFilter; t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping; t.needsUpdate=true; gU.hm.value=t; gU.hs.value=TS+TC; })();
function sunVis(x,z){ const i=clamp(Math.round((x+TS/2)/TC),0,TN-1), j=clamp(Math.round((z+TS/2)/TC),0,TN-1); return HV[j*TN+i]; }

/* material do chão: areia, grama e rocha decididos por pixel (altura + inclinação + ruído), com relevo fino */
const LAND_GLSL=`uniform sampler2D noi,hm; uniform float t,hs; varying vec3 vWP; varying vec3 vWN;
`+CSH_GLSL+`
float lVis;
vec3 lG; // inclinação fina do relevo (mundo)
vec3 landCol(vec3 p,vec3 n,float dist){
  vec4 a=texture2D(noi,p.xz*.0011), b=texture2D(noi,p.xz*.0083), c=texture2D(noi,p.xz*.052), d=texture2D(noi,p.xz*.31), c2=texture2D(noi,vec2(p.x*.79-p.z*.61,p.x*.61+p.z*.79)*.0231+vec2(.37,.11));
  float near=exp(-dist*.0035), sl=1.-n.y;
  vec3 g=mix(vec3(.058,.116,.034),vec3(.112,.168,.050),smoothstep(.30,.72,a.r*.6+b.r*.4)); g=mix(g,vec3(.040,.088,.028),smoothstep(.55,.80,b.r*.62+c2.r*.38)*.75); g=mix(g,vec3(.235,.205,.095),smoothstep(.62,.85,a.r)*.4);
  g*=.68+.58*(c.g*.42+c2.g*.58)+(d.g-.5)*.95*near; g=mix(g,vec3(.200,.180,.080),smoothstep(.50,.92,d.g*.55+c2.g*.45)*.45*near);
  vec2 q=abs(n.x)>abs(n.z)?p.zy:p.xy; float wq=smoothstep(.30,.70,abs(n.x)/(abs(n.x)+abs(n.z)+.0001)); /* as duas faces se misturam na quina: sem emenda nem textura esticada */
  vec4 rq1=mix(texture2D(noi,vec2(p.x*.034,p.y*.013)),texture2D(noi,vec2(p.z*.034,p.y*.013)),wq), rq2=texture2D(noi,q*.0045+.3), rq3=texture2D(noi,vec2(q.x*.12,q.y*.05));
  vec3 rk=mix(vec3(.135,.108,.088),vec3(.56,.48,.375),rq1.g*.55+rq2.r*.6-.08); rk*=.46+.88*rq1.r+(rq3.g-.5)*.6*(.4+.6*near);
  { /* camadas da rocha: faixas horizontais de alturas e tons diferentes, onduladas, com sombra de degrau entre elas; pedra mais cinza e clara no alto */
    float wv=(rq2.r-.5)*30.+(rq1.g-.5)*9., sy=(p.y+wv)*.062, bi=floor(sy), bf=fract(sy), h1=fract(sin(bi*12.9898)*43758.5453), h2=fract(sin(bi*78.233+2.1)*24634.6345);
    float ed=smoothstep(0.,.10,bf)*(1.-.5*smoothstep(.86,1.,bf)); vec3 tint=mix(vec3(1.10,.96,.80),vec3(.90,.97,1.08),h2);
    rk*=tint*(.70+.62*h1)*(.62+.38*ed); rk=mix(rk,vec3(dot(rk,vec3(.33)))*vec3(.96,.99,1.06)*1.15,smoothstep(120.,380.,p.y)*.45);
    rk*=mix(.78,1.10,smoothstep(-.15,.55,n.y+(rq1.r-.5)*.3)); /* reentrância mais escura, saliência mais clara */ }
  rk=mix(rk,vec3(.09,.13,.035),smoothstep(.60,.80,rq2.r+n.y*.25)*.6);
  vec3 sd=mix(vec3(.60,.49,.33),vec3(.47,.37,.235),b.r)*(.82+.36*c2.g+(d.g-.5)*.45*near); sd=mix(vec3(.31,.25,.155),sd,smoothstep(.0,2.2,p.y));
  { float rf=texture2D(noi,q*vec2(.42,.30)).g; rk*=1.+(rf-.5)*1.1*exp(-dist*.006); rk*=1.+smoothstep(.45,.80,n.y)*((c.g-.5)*.55+(d.g-.5)*.6*near); }
  float ks=1.-smoothstep(4.1,5.5,p.y+(b.r-.5)*5.+(c.r-.5)*2.+(c.g-.5)*1.6+(d.g-.5)*1.8*near), kr=smoothstep(.29,.43,sl+(b.g-.5)*.22+(c.r-.5)*.16+(c.g-.5)*.10+(d.g-.5)*.12*near); /* borda capim/pedra quebrada por ruído: sem os dentes retos da malha */ kr=max(kr,smoothstep(300.,400.,p.y+(b.r-.5)*140.)*.8);
  vec3 o=mix(g,sd,ks*(1.-kr)); o=mix(o,rk,kr); o=mix(o,vec3(.150,.112,.064)*(.8+.4*c.g),kr*(1.-kr)*4.*.42*(1.-ks)); /* faixa de terra onde o capim encontra a pedra */

  // relevo fino por diferença de amostras (liso, sem serrilhado)
  float e=.6, fade=exp(-dist*.0045); float h0=c.r; float hx=texture2D(noi,(p.xz+vec2(e,0.))*.052).r-h0, hz=texture2D(noi,(p.xz+vec2(0.,e))*.052).r-h0;
  float k0=texture2D(noi,vec2(q.x*.034,q.y*.013)).r, ku=texture2D(noi,vec2((q.x+1.2)*.034,q.y*.013)).r-k0, kv=texture2D(noi,vec2(q.x*.034,(q.y+1.6)*.013)).r-k0, m0=rq3.g, mu=texture2D(noi,vec2((q.x+.5)*.12,q.y*.05)).g-m0;
  vec3 ax=abs(n.x)>abs(n.z)?vec3(0.,0.,1.):vec3(1.,0.,0.);
  lG=mix(vec3(hx,0.,hz)*4.2*fade*(1.-ks*.7),ax*(ku*2.6+mu*1.2*fade)+vec3(0.,kv*2.2,0.),kr);
  return o; }`;
function landPatch(m,inst){ m.onBeforeCompile=s=>{ s.uniforms.noi=gU.noi; s.uniforms.hm=gU.hm; s.uniforms.t=gU.t; s.uniforms.hs=gU.hs;
    s.vertexShader='varying vec3 vWP; varying vec3 vWN;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{ vec4 wp=vec4(transformed,1.); vec3 wn=objectNormal;\n#ifdef USE_INSTANCING\n wp=instanceMatrix*wp; wn=mat3(instanceMatrix)*wn;\n#endif\n vWP=(modelMatrix*wp).xyz; vWN=normalize(mat3(modelMatrix)*wn); }');
    s.fragmentShader=s.fragmentShader.replace('void main() {',LAND_GLSL+'\nvoid main() {')
     .replace('#include <map_fragment>','vec3 lN=normalize(vWN); float lD=length(cameraPosition-vWP); vec4 lH=texture2D(hm,vWP.xz/hs+.5); lVis='+(inst?'mix(1.,lH.g,.0)':'lH.g')+'*cloudSh(vWP.xz,t); diffuseColor.rgb=landCol(vWP,lN,lD);')
     .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(normalize(lN-lG),0.)).xyz);')
     .replace('#include <aomap_fragment>','reflectedLight.directDiffuse*=lVis; reflectedLight.directSpecular*=lVis*.4; reflectedLight.indirectDiffuse*='+(inst?'.95':'lH.b')+';'); };
  m.userData.nobake=true; m.customProgramCacheKey=()=>'land'+(inst?1:0); return m; }
(function(){ // malha do terreno em quadros, para a placa pular o que está fora da tela
  const NQ=5, S=(TN-1)/NQ, mat=landPatch(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.96,metalness:0,envMapIntensity:.55}));
  const nor=(i,j)=>{ const g=(a,b)=>HG[clamp(b,0,TN-1)*TN+clamp(a,0,TN-1)]; const x=g(i-1,j)-g(i+1,j), z=g(i,j-1)-g(i,j+1), l=Math.hypot(x,2*TC,z); return [x/l,2*TC/l,z/l]; };
  for(let qj=0;qj<NQ;qj++) for(let qi=0;qi<NQ;qi++){ const P=new Float32Array((S+1)*(S+1)*3), N=new Float32Array(P.length), I=[]; let mx=-99, o=0;
    for(let j=0;j<=S;j++) for(let i=0;i<=S;i++){ const a=qi*S+i, b=qj*S+j, h=HG[b*TN+a], n=nor(a,b); if(h>mx) mx=h; P[o]=-TS/2+a*TC; P[o+1]=h; P[o+2]=-TS/2+b*TC; N[o]=n[0]; N[o+1]=n[1]; N[o+2]=n[2]; o+=3; }
    if(mx<-12) continue; for(let j=0;j<S;j++) for(let i=0;i<S;i++){ const k=j*(S+1)+i; I.push(k,k+S+1,k+1,k+1,k+S+1,k+S+2); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(P,3)); g.setAttribute('normal',new THREE.BufferAttribute(N,3)); g.setIndex(I); const m=new THREE.Mesh(g,mat); m.receiveShadow=true; m.renderOrder=1; /* depois do que está na frente */ scene.add(m); }
})();

/* ================= rochedos e vegetação ================= */
const VEG=[], VEGS=[];   // células com versão perto/longe
let VGEO=1; /* 1 = mata em detalhe cheio; a qualidade automática baixa isto em máquina fraca */
function vegTick(){ const c=camera.position, low=c.y<CITY.y+75&&(c.x-CITY.x)*(c.x-CITY.x)+(c.z-CITY.z)*(c.z-CITY.z)<300*300, lk=low?.60:1; /* no chão, entre prédios: floresta distante em detalhe médio e sombra só da mata encostada */ for(let i=0;i<VEG.length;i++){ const v=VEG[i], d=Math.hypot(v.x-c.x,v.z-c.z,c.y*.6); if(v.hi) { const nr=v.lo||v.near>=900?v.near*lk*VGEO:v.near; v.hi.visible=d<nr; if(v.cs===undefined) v.cs=v.hi.castShadow; if(v.cs) v.hi.castShadow=d<(low?330:420)*VGEO; v.nr=nr; } if(v.lo) v.lo.visible=d>=(v.nr||v.near)&&d<(low?Math.min(v.far,2300):v.far); } for(let i=0;i<VEGS.length;i++){ const S=VEGS[i], L=S.L; let all=true; for(let k=0;k<L.length;k++) if(!L[k].lo.visible){ all=false; break; } S.im.visible=all; if(all) for(let k=0;k<L.length;k++) L[k].lo.visible=false; } }
(function(){
  const r=mulberry(4242), M=new THREE.Matrix4(), Qt=new Q(), S=new V3(), P=new V3(), Cc=new THREE.Color();
  const merge=L=>{ let n=0; L.forEach(g=>n+=g.p.length); const p=new Float32Array(n), nn=new Float32Array(n), c=new Float32Array(n), uv=new Float32Array(n/3*2).fill(-1); let o=0; L.forEach(g=>{ if(g.u) uv.set(g.u,o/3*2); p.set(g.p,o); nn.set(g.n,o); c.set(g.c,o); o+=g.p.length; }); const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(p,3)); g.setAttribute('normal',new THREE.BufferAttribute(nn,3)); g.setAttribute('color',new THREE.BufferAttribute(c,3)); g.setAttribute('uv',new THREE.BufferAttribute(uv,2)); return g; };
  const flat=(g,col)=>{ g=g.index?g.toNonIndexed():g; const p=g.attributes.position.array, n=g.attributes.normal.array, c=new Float32Array(p.length); for(let i=0;i<p.length;i+=3){ const k=typeof col==='function'?col(p[i],p[i+1],p[i+2],n[i+1]):col; c[i]=k[0]; c[i+1]=k[1]; c[i+2]=k[2]; } return {p,n,c}; };
  // rochedo: coluna erodida com sulcos verticais, base mais fina e capa de mata
  const stack=(sd,seg,ry)=>{ const g=new THREE.CylinderGeometry(1,1,1,seg,ry,false), p=g.attributes.position; for(let i=0;i<p.count;i++){ let x=p.getX(i),y=p.getY(i)+.5,z=p.getZ(i); const d=Math.hypot(x,z), a=Math.atan2(z,x), cx=Math.cos(a), cz=Math.sin(a); const n=fbm(cx*1.7+sd*9,cz*1.7+y*1.3+sd*5,3), n2=fbm(cx*5+sd*3,cz*5+y*2.2,3);
        let k=.74+.20*Math.sin(y*2.6+.35)+(n-.5)*.62+(n2-.5)*.34; { const tp=Math.max(0,(y-.80)/.20); k*=1-tp*tp*.42; } k-=Math.max(0,.10-y)*.5; if(d<.01) k=0; const top=y>.999?(1-d*k)*.16+(fbm(x*2+sd,z*2,2)-.5)*.16:0; p.setXYZ(i,cx*d*k,(y+top)*1.03-.03,cz*d*k); }
        // normais lisas: junta vértices iguais (emenda e borda do topo) antes de calcular
        g.computeVertexNormals(); const N=g.attributes.normal, mp=new Map(); for(let i=0;i<p.count;i++){ const q=(p.getX(i)*500|0)+','+(p.getY(i)*500|0)+','+(p.getZ(i)*500|0); let e=mp.get(q); if(!e) mp.set(q,e=[0,0,0,[]]); e[0]+=N.getX(i); e[1]+=N.getY(i); e[2]+=N.getZ(i); e[3].push(i); } mp.forEach(e=>{ const l=Math.hypot(e[0],e[1],e[2])||1; e[3].forEach(i=>N.setXYZ(i,e[0]/l,e[1]/l,e[2]/l)); }); return g; };
  const rockM=landPatch(new THREE.MeshStandardMaterial({roughness:.95,metalness:0,envMapIntensity:.55}),true);
  const sgeo=[1,2,3,4].map(s=>stack(s,40,24)); sgeo.forEach((g,v)=>{ /* rochedos em grupos por região, cada um com sua esfera: fora da câmera (e da sombra) não são desenhados */ const GR=new Map(); STACKS.filter(s=>s.v===v).forEach(s=>{ const k=Math.floor((s.x+4200)/1400)*10+Math.floor((s.z+4200)/1400); if(!GR.has(k)) GR.set(k,[]); GR.get(k).push(s); });
    GR.forEach(L=>{ const gg=new THREE.BufferGeometry(); for(const a in g.attributes) gg.setAttribute(a,g.attributes[a]); if(g.index) gg.setIndex(g.index); const im=new THREE.InstancedMesh(gg,rockM,L.length); let cx=0,cz=0,hm=0; L.forEach((s,i)=>{ Qt.setFromAxisAngle(AY,s.ry); im.setMatrixAt(i,M.compose(P.set(s.x,-14,s.z),Qt,S.set(s.R*1.08,s.H+14,s.R*1.08))); cx+=s.x/L.length; cz+=s.z/L.length; hm=Math.max(hm,s.H); }); let rr=0; L.forEach(s=>{ rr=Math.max(rr,Math.hypot(s.x-cx,s.z-cz)+s.R*1.6); }); gg.boundingSphere=new THREE.Sphere(new V3(cx,hm*.4,cz),Math.hypot(rr,hm*.7+14)); im.castShadow=im.receiveShadow=true; im.frustumCulled=true; scene.add(im); }); });
  // blocos de pedra soltos na praia e no pé das falésias
  const bg=new THREE.IcosahedronGeometry(1,2), bp=bg.attributes.position; for(let i=0;i<bp.count;i++){ const x=bp.getX(i),y=bp.getY(i),z=bp.getZ(i), k=.72+.55*fbm(x*1.6+5,z*1.6+y*1.9+9,3); bp.setXYZ(i,x*k,y*k*.8,z*k); } bg.computeVertexNormals();
  const put=(cells,key,m,c)=>{ let q=cells.get(key); if(!q) cells.set(key,q=[]); q.push([m.clone(),c.clone()]); if(cells===trees||cells===palms){ const e=m.elements, sy=Math.hypot(e[4],e[5],e[6]); TREEP.push([e[12],e[14],e[13],sy*(cells===trees?1.25:1.1),Math.hypot(e[0],e[1],e[2])*.4]); q[q.length-1].push(TREEP[TREEP.length-1]); } }; // posição/altura para a colisão
  const CL=600, ck=(x,z)=>Math.floor((x+4200)/CL)*100+Math.floor((z+4200)/CL);
  const slopeAt=(x,z)=>Math.hypot(gridH(x+14,z)-gridH(x-14,z),gridH(x,z+14)-gridH(x,z-14))/28;
  const rocks=new Map(), palms=new Map(), trees=new Map(), bushes=new Map();
  for(let t=0,n=0;t<60000&&n<1250;t++){ const x=(r()-.5)*7800, z=(r()-.5)*6300, h=gridH(x,z); if(h<-5||h>300) continue; if(Math.hypot(x-CITY.x,z-CITY.z)<340||inBase(x,z,20)||Math.hypot(x-ALTO.x,z-ALTO.z)<ALTO_R+24||roadNear(x,z).d<22||trkNear(x,z)) continue; const s=slopeAt(x,z); if(!(h<5?r()<.45:s>.35&&s<.8&&r()<.25)) continue; const k=(h<5?2.2:4)+Math.pow(r(),3)*(h<5?9:16); M.compose(P.set(x,h-k*.32,z),Qt.setFromAxisAngle(_v1.set(r()-.5,1.4,r()-.5).normalize(),r()*6.28),S.set(k*(.8+r()*.6),k*(.6+r()*.7),k*(.8+r()*.6))); put(rocks,ck(x,z),M,Cc.setRGB(1,1,1)); n++; }
  // palmeira: tronco curvo + 11 folhas dobradas, com folíolos recortados na borda
  const palm=(seg,nf)=>{ const L=[], tr=[]; const cv=y=>[.16*y*y,y,0]; const R=5; for(let i=0;i<seg;i++){ const y0=i/seg,y1=(i+1)/seg,r0=.032*(1-.45*y0)+(i===0?.012:0),r1=.032*(1-.45*y1); const a=cv(y0),b=cv(y1); for(let k=0;k<R;k++){ const t0=k/R*6.283,t1=(k+1)/R*6.283; const q=(c,r,t)=>[c[0]+Math.cos(t)*r,c[1],c[2]+Math.sin(t)*r]; const A=q(a,r0,t0),B=q(a,r0,t1),C=q(b,r1,t0),D=q(b,r1,t1); tr.push(A,C,B,B,C,D); } }
      { const p=[],n=[],c=[]; tr.forEach((v,i)=>{ p.push(...v); const a=cv(v[1]); const l=Math.hypot(v[0]-a[0],v[2])||1; n.push((v[0]-a[0])/l,.1,v[2]/l); const s=.8+.4*((Math.floor(v[1]*22))%2); c.push(.27*s,.185*s,.115*s); }); L.push({p,n,c}); }
      const p=[],n=[],c=[],uu=[], top=cv(1), rr=mulberry(5); for(let f=0;f<nf;f++){ const a=f/nf*6.283+rr()*.4, up=.55-.75*(f%3)/2+rr()*.2, len=.46+rr()*.12, ca=Math.cos(a), sa=Math.sin(a), K=6; let pr=null; for(let i=0;i<=K;i++){ const u=i/K, d=len*u, y=up*d-1.55*d*d, w=.115*Math.pow(Math.sin(Math.min(1,u*1.02+.10)*3.05),.7)*(1-u*.25)*1.0, dr=-w*.62; const m=[top[0]+ca*d,top[1]+y,top[2]+sa*d], l=[m[0]-sa*w,m[1]+dr,m[2]+ca*w], q=[m[0]+sa*w,m[1]+dr,m[2]-ca*w]; if(pr){ const sh=.55+.7*u; [[pr.l,l,pr.m],[pr.m,l,m],[pr.m,m,pr.q],[pr.q,m,q]].forEach((T3,ti)=>T3.forEach((v,vi)=>{ p.push(...v); uu.push(2+((v===pr.l||v===pr.m||v===pr.q)?(i-1)/K:u),(v===m||v===pr.m)?0:1); const sd=ti<2?1:-1; const nx=-sa*sd*.45+ca*u*.5, nz=ca*sd*.45+sa*u*.5, l2=Math.hypot(nx,.8,nz); n.push(nx/l2,.8/l2,nz/l2); c.push(.075*sh+.03*u,.175*sh,.028*sh); })); } pr={m,l,q}; } }
      L.push({p,n,c,u:uu}); return merge(L); };
  // árvore de mata: miolo escuro + tufos de folhas recortadas com normal de esfera (copa cheia, macia, nada de "batata")
  const tree=(tufts,bl,core)=>{ const L=[], rr=mulberry(17), B=[]; for(let b=0;b<bl;b++){ const a=b*2.4, d=b?.44:0, s=b?.36+rr()*.16:.56; B.push([Math.cos(a)*d,b?.60+rr()*.36:.90,Math.sin(a)*d,s]); }
      B.forEach(b=>{ const q=new THREE.IcosahedronGeometry(b[3]*core,core>.95?0:1), /* de longe o miolo pode ter um quarto dos triângulos */ g=q.index?q.toNonIndexed():q, p=g.attributes.position.array, n=g.attributes.normal.array, c=new Float32Array(p.length), u=new Float32Array(p.length/3*2); for(let i=0;i<p.length;i+=3){ p[i]+=b[0]; p[i+1]=p[i+1]*.8+b[1]; p[i+2]+=b[2]; const o=clamp(.14+(p[i+1]-.4)*.30,.08,.5)*(core>.95?1.9:1); c[i]=.085*o; c[i+1]=.175*o; c[i+2]=.026*o; { const t=i-i%9, A=[0,1,2].map(k=>Math.abs(n[t+k]+n[t+3+k]+n[t+6+k])), ax=A.indexOf(Math.max(...A)); u[i/3*2]=-4+p[i+(ax?0:2)]*.85; u[i/3*2+1]=p[i+(ax===1?2:1)]*.85; } } L.push({p,n,c,u}); });
      const p=[],n=[],c=[],u=[]; for(let i=0;i<tufts;i++){ const b=B[i%bl]; const y=1-2*((i+.5)/tufts), ph=i*2.39996+rr()*.5; const uy=clamp(y*1.05+.18,-.72,1), q=Math.sqrt(Math.max(0,1-uy*uy)), N=[Math.cos(ph)*q,uy,Math.sin(ph)*q]; const C=[b[0]+N[0]*b[3]*.93,b[1]+N[1]*b[3]*.78,b[2]+N[2]*b[3]*.93], s=b[3]*(.50+rr()*.24);
        // cartão meio de frente para fora, meio em pé
        const T=[-Math.sin(ph),0,Math.cos(ph)], t2=rr()*6.28, U0=[N[1]*T[2]-N[2]*T[1],N[2]*T[0]-N[0]*T[2],N[0]*T[1]-N[1]*T[0]], ct=Math.cos(t2), st=Math.sin(t2), tl=.45; const X=T.map((v,k)=>v*ct+U0[k]*st+N[k]*tl*(rr()-.5)), Y=T.map((v,k)=>-v*st+U0[k]*ct+N[k]*tl*(rr()-.5)); const V=(a,d)=>[C[0]+(X[0]*a+Y[0]*d)*s,C[1]+(X[1]*a+Y[1]*d)*s,C[2]+(X[2]*a+Y[2]*d)*s];
        const cell=Math.floor(rr()*4), cu=(cell&1)*.5, cv=(cell>>1)*.5, o=clamp(.50+(C[1]-.45)*.60,.30,1.15)*(.85+rr()*.35), w=rr()*.045; [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]].forEach(e=>{ const v=V(e[0],e[1]); p.push(...v); const nx=N[0]*.8+v[0]*.7,ny=N[1]*.8+(v[1]-.5)*.7+.22,nz=N[2]*.8+v[2]*.7,l=Math.hypot(nx,ny,nz)||1; n.push(nx/l,ny/l,nz/l); c.push((.098+w)*o,.225*o,.030*o); u.push(cu+(e[0]*.5+.5)*.5,cv+(e[1]*.5+.5)*.5); }); }
      L.push({p,n,c,u}); { const t=flat(new THREE.CylinderGeometry(.045,.075,.7,core<.95?5:3,1,core>.95).translate(0,.3,0),[.12,.085,.055]); t.u=new Float32Array(t.p.length/3*2).fill(-1); L.push(t); } return merge(L); };
  const palmHi=palm(5,11), palmLo=palm(2,6), treeHi=tree(84,5,.62), treeLo=tree(10,5,1.0), bushHi=tree(34,2,.50);
  const busy=(x,z,m)=>{ if(inBase(x,z,14)||Math.abs(x-565)<17&&z>255&&z<330||x>355&&x<420&&Math.abs(z-480)<15||Math.hypot(x-ALTO.x,z-ALTO.z)<ALTO_R+24) return true; return trkNear(x,z)||roadNear(x,z).d<11+(m||0); };
  const lush=(x,z)=>fbm(x/420+3,z/420+8,3);
  for(let t=0,n=0;t<90000&&n<8200;t++){ const x=(r()-.5)*7700, z=(r()-.5)*6200, h=gridH(x,z); if(h<6.5||h>330) continue; if(Math.hypot(x-CITY.x,z-CITY.z)<336||busy(x,z,4)) continue; const s=slopeAt(x,z); if(s>.75) continue; if(lush(x,z)<.44+r()*.12) continue; const k=(9+r()*9)*(1-clamp(h/900,0,.3)); M.compose(P.set(x,h-k*.10,z),Qt.setFromAxisAngle(AY,r()*6.28),S.set(k*(.85+r()*.4),k*(.75+r()*.5),k*(.85+r()*.4))); const v=.40+.60*sunVis(x,z), w=r(); Cc.setRGB((.85+w*.75)*v,(.85+w*.35)*v,(.8+r()*.5)*v); { const fl=Math.abs(Math.sin(x*12.9898+z*78.233)*43758.5453)%1; if(fl<.075){ const f=[[5.2,2.3,.5],[5.4,1.05,3.4],[3.3,.85,5.6],[6.0,3.4,2.4]][Math.floor(fl/.075*4)]; Cc.setRGB(f[0]*v*.9,f[1]*v*.9,f[2]*v*.9); } } if(h>120&&Math.hypot(x-ALTO.x,z-ALTO.z)<980) PINEP.push([x,z,h,k]); else put(trees,ck(x,z),M,Cc); n++; }
  for(let t=0,n=0;t<90000&&n<2300;t++){ const x=(r()-.5)*7700, z=(r()-.5)*6200, h=gridH(x,z); if(h<2.6||h>26) continue; const dc=Math.hypot(x-CITY.x,z-CITY.z); if(dc<336) continue; if(slopeAt(x,z)>.4) continue; if(h>9&&r()<.7) continue; const g=1+Math.floor(r()*4); for(let q=0;q<g;q++){ const X=x+(r()-.5)*26, Z=z+(r()-.5)*26, H=gridH(X,Z); if(H<2||Math.hypot(X-CITY.x,Z-CITY.z)<336||busy(X,Z,3)) continue; const k=15+r()*10; Qt.setFromAxisAngle(AY,r()*6.28); M.compose(P.set(X,H-.4,Z),Qt,S.set(k*1.1,k,k*1.1)); const v=.45+.55*sunVis(X,Z), w=.85+r()*.4; Cc.setRGB(w*v*(1+r()*.3),w*v,w*v); put(palms,ck(X,Z),M,Cc); n++; } }
  STACKS.forEach(s=>{ const n=s.R>30?9:4; for(let i=0;i<n;i++){ const a=r()*6.283, d=Math.sqrt(r())*s.R*.36, x=s.x+Math.cos(a)*d, z=s.z+Math.sin(a)*d, pal=r()<.35, k=pal?11+r()*7:6+r()*s.R*.14; M.compose(P.set(x,s.H*1.06-k*.10,z),Qt.setFromAxisAngle(AY,r()*6.28),S.set(k*1.15,k*(pal?1:.8),k*1.15)); const w=.85+r()*.5; Cc.setRGB(w*1.15,w,w); put(pal?palms:trees,ck(x,z),M,Cc); } });
  for(let t=0,n=0;t<60000&&n<3600;t++){ const x=(r()-.5)*7700, z=(r()-.5)*6200, h=gridH(x,z); if(h<4.5||h>200) continue; if(Math.hypot(x-CITY.x,z-CITY.z)<336||busy(x,z)) continue; if(slopeAt(x,z)>.95) continue; const k=2.5+r()*4.5; M.compose(P.set(x,h-k*.45,z),Qt.setFromAxisAngle(AY,r()*6.28),S.set(k*1.3,k,k*1.3)); const v=.4+.6*sunVis(x,z), w=.9+r()*.6; Cc.setRGB(w*v*1.2,w*v,w*v); put(bushes,ck(x,z),M,Cc); n++; }
  const leafT=(function(){ const c=document.createElement('canvas'); c.width=c.height=512; const g=c.getContext('2d'), rr=mulberry(8); for(let q=0;q<4;q++){ const ox=(q&1)*256, oy=(q>>1)*256; for(let i=0;i<64;i++){ const a=rr()*6.283, d=Math.pow(rr(),.65)*92, x=ox+128+Math.cos(a)*d, y=oy+128+Math.sin(a)*d, L=15+rr()*15, w=L*(.36+rr()*.14), an=a+(rr()-.5)*1.5, v=Math.floor(150+rr()*105*(.55+i/140)); g.save(); g.translate(x,y); g.rotate(an); g.fillStyle='rgb('+v+','+v+','+Math.floor(v*.86)+')'; g.beginPath(); g.moveTo(-L,0); g.quadraticCurveTo(0,-w*1.5,L,0); g.quadraticCurveTo(0,w*1.5,-L,0); g.fill(); g.strokeStyle='rgba(60,70,40,.35)'; g.lineWidth=1.4; g.beginPath(); g.moveTo(-L*.9,0); g.lineTo(L*.85,0); g.stroke(); g.restore(); } } const t=new THREE.CanvasTexture(c); t.anisotropy=4; t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; })();
  const vm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:0,envMapIntensity:.65,side:THREE.DoubleSide});
  vm.onBeforeCompile=s=>{ s.uniforms.t=gU.t; s.uniforms.lf={value:leafT}; s.vertexShader='uniform float t; varying vec2 vLU;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLU=uv;').replace('#include <color_vertex>','#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nif(uv.x<-.5&&uv.x>-1.5) vColor.rgb=color*min(instanceColor.g,1.);\n#endif').replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\n{ float ph=instanceMatrix[3].x*.05+instanceMatrix[3].z*.07; transformed.x+=sin(t*1.3+ph+position.y*2.)*.020*position.y*position.y; transformed.z+=cos(t*1.1+ph)*.014*position.y*position.y; }\n#endif');
    // folha contra a luz deixa passar um verde claro; o verso não fica preto
    s.fragmentShader='varying vec2 vLU; uniform sampler2D lf;\n'+s.fragmentShader.replace('#include <map_fragment>','{ float cd=length(vViewPosition), cr=length(vViewPosition.xy)/max(vViewPosition.z,.01), kp=smoothstep(5.,13.,cd)*step(4.,cd); if(cd<12.5) kp=min(kp,max(smoothstep(.22,.62,cr),.10*step(9.,cd))); if(cd<13.&&fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>=kp) discard; } if(vLU.x>1.5){ float a=abs(vLU.y), k=fract((vLU.x-2.)*17.-a*1.1), w=.06+.62*a*a, e=max(fwidth(k),.001); float far=smoothstep(.25,.6,fwidth((vLU.x-2.)*17.)); if(abs(k-.5)*2.>mix(1.-w,1.,far)&&a>.10) discard; diffuseColor.rgb*=.80+.45*(1.-abs(k-.5)*2.)*(1.-far); } else if(vLU.x>=0.){ vec4 q=texture2D(lf,vLU); float al=q.a; al=(al-.42)/max(fwidth(al),.0001)+.5; if(al<.5) discard; diffuseColor.rgb*=q.rgb*q.rgb*1.7+.12; } else if(vLU.x<-1.5){ vec4 q=texture2D(lf,vLU); diffuseColor.rgb*=mix(.55,2.3,q.a*q.g); }').replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);').replace('#include <aomap_fragment>','{ vec3 sv=normalize((viewMatrix*vec4(SUN,0.)).xyz); float bk=max(dot(-normal,sv),0.)*.5+pow(max(dot(normalize(-vViewPosition)*-1.,-sv),0.),1.)*0.; reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.95,.45)*bk*.55*step(-.5,vLU.x)*dayTint(); }'); };
  /* sombra com o mesmo recorte e o mesmo vento da folha (antes era o cartão inteiro: borrão preto embaixo da árvore) */
  const vdm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});
  vdm.onBeforeCompile=s=>{ s.uniforms.t=gU.t; s.uniforms.lf={value:leafT}; s.vertexShader='uniform float t; varying vec2 vLU;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLU=uv;\n#ifdef USE_INSTANCING\n{ float ph=instanceMatrix[3].x*.05+instanceMatrix[3].z*.07; transformed.x+=sin(t*1.3+ph+position.y*2.)*.020*position.y*position.y; transformed.z+=cos(t*1.1+ph)*.014*position.y*position.y; }\n#endif');
    s.fragmentShader='varying vec2 vLU; uniform sampler2D lf;\n'+s.fragmentShader.replace('#include <map_fragment>','if(vLU.x>1.5){ float a=abs(vLU.y), k=fract((vLU.x-2.)*17.-a*1.1); if(abs(k-.5)*2.>.94-.62*a*a&&a>.10) discard; } else if(vLU.x>=0.){ if(texture2D(lf,vLU).a<.42) discard; }'); };
  const cells=(map,hi,lo,near,far,cast,mat)=>map.forEach((L,key)=>{ const cx=(Math.floor(key/100)+.5)*CL-4200, cz=(key%100+.5)*CL-4200; const mk=g=>{ const im=new THREE.InstancedMesh(g,mat||vm,L.length); L.forEach((q,i)=>{ im.setMatrixAt(i,q[0]); im.setColorAt(i,q[1]); }); im.receiveShadow=!!cast; im.castShadow=!!cast; im.frustumCulled=true; g.computeBoundingSphere();
      // caixa da célula inteira para o corte por câmera funcionar com instâncias
      const gg=new THREE.BufferGeometry(); for(const a in g.attributes) gg.setAttribute(a,g.attributes[a]); if(g.index) gg.setIndex(g.index); gg.boundingSphere=new THREE.Sphere(new V3(cx,90,cz),CL*.86); im.geometry=gg; scene.add(im); return im; };
    const h=mk(hi), l=lo?mk(lo):null; if(l) l.castShadow=l.receiveShadow=false; VEG.push({x:cx,z:cz,hi:h,lo:l,near,far}); L.forEach((q,i)=>{ if(q[2]) q[2].ref=[h,l,i,map===palms]; }); });
  cells(trees,treeHi,treeLo,760,1e9,true); cells(palms,palmHi,palmLo,700,4200,true); cells(bushes,bushHi,null,1000,0,false); cells(rocks,bg,null,2100,0,true,rockM);
  // longe, cada 9 blocos de mata viram um desenho só
  { const G=new Map(), m4=new THREE.Matrix4(), col=new THREE.Color(); VEG.forEach(v=>{ if(!v.lo) return; const k=(v.near===760?'t':'p')+Math.floor((v.x+4200)/(CL*3))+'_'+Math.floor((v.z+4200)/(CL*3)); let g=G.get(k); if(!g) G.set(k,g=[]); g.push(v); }); G.forEach(L=>{ if(L.length<2) return; let n=0; L.forEach(v=>n+=v.lo.count); const im=new THREE.InstancedMesh(new THREE.BufferGeometry(),L[0].lo.material,n), g0=L[0].lo.geometry; for(const a in g0.attributes) im.geometry.setAttribute(a,g0.attributes[a]); if(g0.index) im.geometry.setIndex(g0.index); let o=0,x=0,z=0; L.forEach(v=>{ x+=v.x/L.length; z+=v.z/L.length; for(let i=0;i<v.lo.count;i++){ v.lo.getMatrixAt(i,m4); im.setMatrixAt(o,m4); v.lo.getColorAt(i,col); im.setColorAt(o++,col); } }); let R=0; L.forEach(v=>{ R=Math.max(R,Math.sqrt((v.x-x)**2+(v.z-z)**2)+CL*.86); }); im.geometry.boundingSphere=new THREE.Sphere(new V3(x,90,z),R); im.castShadow=im.receiveShadow=false; im.visible=false; scene.add(im); VEGS.push({im,L}); }); }
  VEG.cells=cells; VEG.palmHi=palmHi; VEG.treeHi=treeHi; VEG.treeLo=treeLo; VEG.bushHi=bushHi; VEG.mat=vm; VEG.rock=bg; VEG.rockM=rockM;
})();

/* ================= nuvens ================= */
let cloudTick=null;
(function(){
  // quatro cúmulos pintados: união de esferas -> normal -> luz do sol; vira uma folha de imagens
  const S=256, AT=S*2, d=new Uint8Array(AT*AT*4), r=mulberry(99), sx=.52, sy=.78, sz=.35;
  for(let q=0;q<4;q++){ const B=[], add=(x,y,rad,n)=>{ B.push([x,y,rad]); if(n>0) for(let i=0;i<6;i++){ const a=r()*Math.PI*1.25-.4, k=rad*(.72+r()*.2); add(x+Math.cos(a)*k*1.05,y+Math.sin(a)*k*.8,rad*(.36+r()*.28),n-1); } };
    const w=.17+q*.018; add(.5,.36,.17,2); add(.5-w,.33,.115,2); add(.5+w,.32,.125,2); if(q>1) add(.5+(r()-.5)*.1,.52,.12,2);
    const Zb=new Float32Array(S*S), Nx=new Float32Array(S*S), Ny=new Float32Array(S*S), A=new Float32Array(S*S);
    for(const b of B){ const R=b[2]*S, X=b[0]*S, Y=b[1]*S; for(let y=Math.max(0,Y-R|0);y<Math.min(S,Y+R);y++) for(let x=Math.max(0,X-R|0);x<Math.min(S,X+R);x++){ const u=(x-X)/R, v=(y-Y)/R, m=1-u*u-v*v; if(m<=0) continue; const z=Math.sqrt(m), k=y*S+x, h=z*R; A[k]=1-(1-A[k])*(1-Math.min(1,m*1.6)); if(h>Zb[k]){ Zb[k]=h; Nx[k]=u; Ny[k]=v; } } }
    for(let y=0;y<S;y++) for(let x=0;x<S;x++){ const k=y*S+x, n=fbm(x/22+q*30,y/22,4), n2=fbm(x/7+q*30,y/7,3); let nx=Nx[k]+(n2-.5)*.7, ny=Ny[k]+(n-.5)*.7, nz=Math.sqrt(Math.max(.05,1-Math.min(.95,Nx[k]*Nx[k]+Ny[k]*Ny[k]))); const l=Math.hypot(nx,ny,nz); const li=clamp((nx*sx+ny*sy+nz*sz)/l*.62+.42,0,1), yy=y/S, amb=clamp(.30+yy*1.15+(n-.5)*.35,.15,1);
      const base=sstep(.14+(n-.5)*.10,.25+(n-.5)*.08,yy); const a=clamp((A[k]*1.25-(1-A[k])*.0+(n-.62)*.9+(n2-.5)*.45),0,1)*base*(A[k]>0?1:0); const o=((q>>1)*S+y)*AT*4+((q&1)*S+x)*4; d[o]=li*clamp(.35+yy*1.5,0,1)*255; d[o+1]=amb*255; d[o+2]=0; d[o+3]=sstep(.08,.75,a)*255; } }
  const tx=new THREE.DataTexture(d,AT,AT,THREE.RGBAFormat); tx.magFilter=THREE.LinearFilter; tx.minFilter=THREE.LinearMipmapLinearFilter; tx.generateMipmaps=true; tx.needsUpdate=true;
  const C=[]; for(let i=0;i<120;i++){ const far=i>=46, a=r()*6.283, d0=far?5200+r()*3600:Math.sqrt(r())*3900+300; const s=far?1100+r()*1500:300+r()*430; C.push({x:Math.cos(a)*d0,y:far?380+r()*520:560+r()*420,z:Math.sin(a)*d0,s,k:Math.floor(r()*4),f:r()<.5?1:-1,far}); }
  // mar de nuvens abaixo da vila do alto (some de perto e não cobre a estrada)
  for(let i=0;i<40&&C.length<146;i++){ const a=r()*6.283, d=340+r()*330, x=ALTO.x+Math.cos(a)*d, z=ALTO.z+Math.sin(a)*d, y=150+r()*55; if(a>5&&a<6.25||a<.7&&r()<.7||gridH(x,z)>y-24) continue; C.push({x,y,z,s:150+r()*170,k:Math.floor(r()*4),f:r()<.5?1:-1,fix:true,ph:r()*6}); }
  const n=C.length, g=new THREE.InstancedBufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)); g.setIndex([0,1,2,0,2,3]); const ip=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4), iq=new THREE.InstancedBufferAttribute(new Float32Array(n*2),2); ip.setUsage(THREE.DynamicDrawUsage); iq.setUsage(THREE.DynamicDrawUsage); g.setAttribute('ip',ip); g.setAttribute('iq',iq); g.instanceCount=n;
  const m=CLOUDM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{mp:{value:tx},ff:{value:7500},nt:{value:0},sd:{value:SD.clone()}},vertexShader:`attribute vec4 ip; attribute vec2 iq; varying vec2 vU; varying float vNear; varying vec3 vR; void main(){ vec3 to=ip.xyz-cameraPosition; float dl=length(to); vec3 f=to/dl; vec3 r=normalize(cross(f,vec3(0.,1.,0.))+vec3(1e-5,0.,0.)), u=cross(r,f); vec3 w=ip.xyz+r*position.x*ip.w+u*position.y*ip.w*.72; vR=w-cameraPosition; vNear=smoothstep(ip.w*.35,ip.w*1.3,dl); vec2 q=position.xy*.5*.985+.5; if(iq.y<0.) q.x=1.-q.x; vU=(q+vec2(mod(iq.x,2.),floor(iq.x/2.)))*.5; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader:'uniform float nt; uniform vec3 sd;\n#define NT nt\n#define SUN sd\n'+SKY_GLSL+`varying vec2 vU; varying float vNear; varying vec3 vR; uniform sampler2D mp; void main(){ vec4 c=texture2D(mp,vU); vec3 d=normalize(vR); float s=max(dot(d,SUN),1e-4), l=length(vR); vec3 o=vec3(1.62,1.46,1.22)*c.r+vec3(.40,.50,.64)*c.g*.95; o*=dayTint(); o+=(NT<.5?mix(vec3(1.,.72,.42),vec3(1.5,.55,.18),smoothstep(.05,.4,NT)):vec3(.10,.13,.20))*pow(s,8.)*(1.-c.a)*1.6; o=mix(o,hazeCol(d),clamp(1.-exp(-pow(l/8200.,1.5)),0.,.86)); gl_FragColor=vec4(o,c.a*vNear); if(gl_FragColor.a<.004) discard; }`});
  const mesh=new THREE.Mesh(g,m); mesh.frustumCulled=false; mesh.renderOrder=3; scene.add(mesh);
  let ct=0; cloudTick=function(){ if(ct++%12) return; const c=camera.position, dr=gU.t.value*2.2; for(const k of C){ k.wx=k.fix?k.x+Math.sin(gU.t.value*.02+k.ph)*26:k.far?k.x+c.x:((k.x+dr+4600)%9200+9200)%9200-4600; k.wz=k.far?k.z+c.z:k.z; k.d=(k.wx-c.x)**2+(k.y-c.y)**2+(k.wz-c.z)**2; } C.sort((a,b)=>b.d-a.d); C.forEach((k,i)=>{ ip.setXYZW(i,k.wx,k.y,k.wz,k.s*.5); iq.setXY(i,k.k,k.f); }); ip.needsUpdate=iq.needsUpdate=true; };
})();
