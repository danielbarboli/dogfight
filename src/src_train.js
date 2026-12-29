/* ================= TREM: anel pela ilha, estações nas duas cidades, piso que anda junto e descarrilamento ================= */
const TRN={L:[],S:[],y:[],len:0,built:false,st:[],V:30,grp:null}, TRV=Array.from({length:8},()=>new V3()), TCAR_GAP=15, TCAR_N=5, T_FLOOR=1.55;
/* perfil: vem pronto do terreno (src_land calcula o traçado e esculpe o chão junto) */
function trnProfile(){ TRN.S=TRL.S; TRN.len=TRL.len; TRN.y=TRL.y; TRN.T=TRL.t; }
/* ponto do trilho na distância s */
function trnAt(s,out){ const P=TRK.P, S=TRN.S, n=P.length, L=TRN.len; s=((s%L)+L)%L; let a=0, b=n-1; while(a<b){ const m=(a+b+1)>>1; if(S[m]<=s) a=m; else b=m-1; } const j=(a+1)%n, l=(j?S[j]:L)-S[a], t=l>0?(s-S[a])/l:0; return out.set(lerp(P[a].x,P[j].x,t),lerp(TRN.y[a],TRN.y[j],t),lerp(P[a].z,P[j].z,t)); }
/* junta caixas com cor própria numa malha só (poucas chamadas de desenho) */
function trnBag(){ const P=[],N=[],C=[], base=new THREE.BoxGeometry(1,1,1).toNonIndexed(), bp=base.attributes.position.array, bn=base.attributes.normal.array, m=new THREE.Matrix4(), q=new Q(), e=new THREE.Euler(0,0,0,'YXZ'), nm=new THREE.Matrix3(), v=new V3(), c=new THREE.Color();
  const add=(g,x,y,z,sx,sy,sz,col,ry,rx,rz)=>{ const gp=g?g.attributes.position.array:bp, gn=g?g.attributes.normal.array:bn; q.setFromEuler(e.set(rx||0,ry||0,rz||0)); m.compose(TRV[6].set(x,y,z),q,TRV[7].set(sx,sy,sz)); nm.getNormalMatrix(m); c.set(col); for(let i=0;i<gp.length;i+=3){ v.set(gp[i],gp[i+1],gp[i+2]).applyMatrix4(m); P.push(v.x,v.y,v.z); v.set(gn[i],gn[i+1],gn[i+2]).applyMatrix3(nm).normalize(); N.push(v.x,v.y,v.z); C.push(c.r,c.g,c.b); } };
  const tri=(a,b,d,col)=>{ const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2], wx=d[0]-a[0],wy=d[1]-a[1],wz=d[2]-a[2]; v.set(uy*wz-uz*wy,uz*wx-ux*wz,ux*wy-uy*wx).normalize(); c.set(col); for(const p of [a,b,d]){ P.push(p[0],p[1],p[2]); N.push(v.x,v.y,v.z); C.push(c.r,c.g,c.b); } };
  return { quad:(a,b,d,e,col)=>{ tri(a,b,d,col); tri(a,d,e,col); }, box:(x,y,z,sx,sy,sz,col,ry,rx,rz)=>add(null,x,y,z,sx,sy,sz,col,ry,rx,rz), geo:add, mesh:(mat,cast)=>{ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); g.computeBoundingSphere(); const o=new THREE.Mesh(g,mat); o.castShadow=cast!==false; o.receiveShadow=true; return o; } }; }
const TRM=()=>TRN.mat||(TRN.mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.18,envMapIntensity:.7}));
const TRMC=()=>TRN.matc||(TRN.matc=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.52,metalness:.34,envMapIntensity:.95}));
const TRMG=()=>TRN.matg||(TRN.matg=new THREE.MeshBasicMaterial({vertexColors:true})); /* farol e lanterna: brilham de dia e de noite */ /* pintura do material rodante: reflete mais que a pedra do viaduto */
function trnTrack(){ const a=new V3(), b=new V3(), L=TRN.len, CH=24, BG=[]; for(let c=0;c<CH;c++) BG.push(trnBag());
  const n=Math.ceil(L/3), h=L/n, AIR=[];
  /* vãos destrutíveis: onde o trilho voa alto, cada vão ganha malha, pilar e caixa próprios */
  VD.spans.length=0;
  { const ALT=[]; for(let i=0;i<n;i++){ trnAt(i*h,a); trnAt(i*h+h,b); const mx=(a.x+b.x)/2, mz=(a.z+b.z)/2; ALT.push((a.y+b.y)/2-Math.max(terrainH(mx,mz),0)); }
    let i=0; while(i<n){ if(ALT[i]<=14){ i++; continue; } let j=i; while(j<n&&ALT[j]>14) j++;
      const len=(j-i)*h; if(len>=45){ const nb=Math.max(1,Math.round(len/34)), bay=len/nb;
        for(let k=0;k<nb;k++){ const s0=i*h+k*bay, mid=new V3(); trnAt(s0+bay/2,mid);
          VD.spans.push({s0,s1:s0+bay,mid,hp:VD.HP,dead:false,pousou:0,cols:[],bag:trnBag()}); } }
      i=j; } }
  const bag=s=>{ const V=VD.at(s); return V?V.bag:BG[Math.floor((((s%L)+L)%L)/L*CH)%CH]; };
  for(let i=0;i<n;i++){ const s=i*h, B=bag(s); trnAt(s,a); trnAt(s+h,b); const dx=b.x-a.x, dy=b.y-a.y, dz=b.z-a.z, l=Math.hypot(dx,dz), ry=Math.atan2(dx,dz), rx=-Math.atan2(dy,l), mx=(a.x+b.x)/2, my=(a.y+b.y)/2, mz=(a.z+b.z)/2, sx=Math.cos(ry), sz=-Math.sin(ry), len=Math.hypot(l,dy)+.08;
    const T=Math.max(terrainH(mx,mz),0), air=my-T>2.6; AIR.push(air);
    for(const e of [-.95,.95]) B.box(mx+sx*e,my+.32,mz+sz*e,.14,.18,len,0xaab0b6,ry,rx);
    for(let k=0;k<3;k++){ const t=(k+.5)/3; B.box(a.x+dx*t,a.y+dy*t+.17,a.z+dz*t,2.9,.14,.42,0x5a4030,ry,rx); }
    if(air){ B.box(mx,my-.3,mz,4.6,.66,len,0xcfc6b0,ry,rx); B.box(mx,my-.68,mz,4.24,.16,len,0x9c917c,ry,rx);   /* sombra sob o tabuleiro */
      for(const e of [-2.22,2.22]){ B.box(mx+sx*e,my+.38,mz+sz*e,.26,.68,len,0xb9ae96,ry,rx); B.box(mx+sx*e,my+.8,mz+sz*e,.44,.16,len,0xe0d8c4,ry,rx); B.box(mx+sx*e,my+.1,mz+sz*e,.4,.16,len,0xc9bfa7,ry,rx);
        if(i%3===0) B.box(mx+sx*e,my+.4,mz+sz*e,.42,.9,.52,0xc6bba3,ry,rx); } }   /* pilaretes do guarda-corpo */
    else { /* aterro de verdade: núcleo de balastro e saia que desce até encostar no chão dos dois lados (antes era uma caixa solta que ficava boiando na encosta) */
      B.box(mx,my-.42,mz,3.7,1.1,len,0x8a8172,ry,rx);
      const gy=(u,v)=>Math.max(terrainH(u,v),-1.2), SH=1.85;
      for(const e of [-1,1]){ const oA=a.x+sx*e*SH, oAz=a.z+sz*e*SH, oB=b.x+sx*e*SH, oBz=b.z+sz*e*SH,
          hA=gy(oA,oAz), hB=gy(oB,oBz), dA=a.y-.95-hA, dB=b.y-.95-hB;
        if(dA<.25&&dB<.25) continue;                                   /* em corte o próprio terreno faz a parede */
        const rA=Math.min(15,Math.max(.7,dA*1.7)), rB=Math.min(15,Math.max(.7,dB*1.7)),
          tAx=a.x+sx*e*(SH+rA), tAz=a.z+sz*e*(SH+rA), tBx=b.x+sx*e*(SH+rB), tBz=b.z+sz*e*(SH+rB),
          sA=[oA,a.y-.9,oAz], sB=[oB,b.y-.9,oBz], tA=[tAx,gy(tAx,tAz)-.35,tAz], tB=[tBx,gy(tBx,tBz)-.35,tBz];
        if(e>0) B.quad(sA,sB,tB,tA,0x7d6f52); else B.quad(sB,sA,tA,tB,0x7d6f52); } } }
  /* trechos no ar: pilares de pedra e arcos */
  let i0=AIR.indexOf(false); if(i0<0) return;
  for(let k=0;k<n;){ const i=(i0+k)%n; if(!AIR[i]){ k++; continue; } let m=0; while(m<n-k&&AIR[(i0+k+m)%n]) m++; trnViaduct(bag,i*h,m*h); k+=m; }
  /* corpo sólido da linha: aterro e tabuleiro entram no mundo, então avião, bala, corpo e gente batem e pisam de verdade.
     No cruzamento com rua e estrada fica passagem de nível (sem caixa) para o carro não tropeçar num degrau. */
  const cross=(x,z)=>{ if(roadNear(x,z).d<7) return true; const lx=x-CITY.x, lz=z-CITY.z; return Math.abs(lx)<300&&Math.abs(lz)<300&&STREETS.some(s=>Math.abs(lx-s[0])<s[2]/2+4&&Math.abs(lz-s[1])<s[3]/2+4); };
  for(let s=0;s<L-2;s+=15){ const l=Math.min(15,L-s); trnAt(s,a); trnAt(s+l,b); const mx=(a.x+b.x)/2, mz=(a.z+b.z)/2, my=Math.max(a.y,b.y), lo=Math.min(a.y,b.y), ry=Math.atan2(b.x-a.x,b.z-a.z), T=Math.max(terrainH(mx,mz),0), air=my-T>2.6;
    if(air&&my-T>12) for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++){ const k=(Math.floor(mx/32)+i)*4096+Math.floor(mz/32)+j, q=THI.get(k); if(q===undefined||my>q) THI.set(k,my); }
    if(!air&&cross(mx,mz)) continue; const cx=xbox(mx,mz,2.15,l/2+.5,air?lo-1.4:Math.min(T,lo)-1.6,my+.42,{ang:ry}); cx.rail=1;
    { const V=VD.at(s+l/2); if(V){ cx.vd=V; cx._y0=cx.y0; cx._y1=cx.y1; V.cols.push(cx); } } }  /* em rampa a caixa desce até a ponta baixa do trecho */
  for(const B of BG) TRN.grp.add(B.mesh(TRM()));
  for(const V of VD.spans){ const m=V.bag.mesh(TRM()); m.position.set(-V.mid.x,-V.mid.y,-V.mid.z);
    V.grp=new THREE.Group(); V.grp.position.copy(V.mid); V.grp.add(m); TRN.grp.add(V.grp); V.mesh=m; } }
function trnViaduct(bag,s0,len){ const a=new V3(), nb=Math.max(1,Math.round(len/30)), bay=len/nb, stone=0xc4b89e, dark=0x9c917c, trim=0xded5bf;
  const info=s=>{ trnAt(s,a); const x=a.x, y=a.y, z=a.z; trnAt(s+2,a); const l=Math.hypot(a.x-x,a.z-z)||1, tx=(a.x-x)/l, tz=(a.z-z)/l; return {s,x,y,z,tx,tz,nx:tz,nz:-tx}; };
  const P=[]; for(let i=0;i<=nb;i++){ const p=info(s0+i*bay); p.g=Math.min(terrainH(p.x,p.z),p.y-1)-2.5; p.H=p.y-p.g; p.wl=2.6+Math.min(3.6,p.H*.022); p.wt=4.3+Math.min(5,p.H*.032); p.road=roadNear(p.x,p.z).d<7+p.wt/2; if(!p.road) P.push(p); }
  if(!P.length) return;
  for(const p of P){ const B=bag(p.s), ry=Math.atan2(p.tx,p.tz), top=p.y-.6; if(p.H<1.5) continue;
    /* cada pilar com seu tom de pedra, para o viaduto não virar um bloco só de cor chapada */
    const vr=((Math.abs(Math.round(p.x*.37+p.z*.21))%5)/5-.5)*.26, st=TMIX(stone,vr<0?0xa8a08c:0xe6dfcd,Math.abs(vr)), crs=TMIX(st,0x8a8270,.2);
    /* fuste afunilado em lances: base larga, topo fino */
    const nl=Math.max(1,Math.ceil(p.H/38)); for(let k=0;k<nl;k++){ const y0=p.g+(top-p.g)*k/nl, y1=p.g+(top-p.g)*(k+1)/nl, f=1+(nl-1-k)*.11; B.box(p.x,(y0+y1)/2,p.z,p.wt*f,y1-y0,p.wl*f,st,ry); B.box(p.x,y1-.35,p.z,p.wt*f+.7,.7,p.wl*f+.7,trim,ry); }
    /* fiadas de pedra: sombra horizontal que dá escala ao pilar */
    for(let y=p.g+3.2;y<top-1.4;y+=3.4){ const t=(y-p.g)/Math.max(1,top-p.g), k=Math.min(nl-1,Math.floor(t*nl)), f=1+(nl-1-k)*.11; B.box(p.x,y,p.z,p.wt*f+.05,.18,p.wl*f+.05,crs,ry); if(y+1.7<top-1.4) B.box(p.x,y+1.7,p.z,p.wt*f+.03,.09,p.wl*f+.03,TMIX(st,0xffffff,.08),ry); }
    B.box(p.x,p.g+2.2,p.z,p.wt*(1+nl*.11)+1,4.4,p.wl*(1+nl*.11)+1,dark,ry);
    { const cp=xbox(p.x,p.z,p.wt/2,p.wl/2,p.g,top,{noplat:1,ang:ry}); cp.rail=1; const V=VD.at(p.s+1); if(V){ cp.vd=V; cp._y0=cp.y0; cp._y1=cp.y1; V.cols.push(cp); } } }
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
    xbox(cx,z,hl,1.55,y-.5,top,{}).rail=1; for(const e of [-1,1]) RAMPS.push({x:cx+e*(hl+2.25),z,hx:2.25,hz:1.55,ax:'x',sgn:-e,y0:y,y1:top,stn:1}); TRN.st.push({x:cx,z:cz,y}); } }
/* um carro: locomotiva ou vagão aberto (dá para subir, andar e atirar de cima) */
const TMIX=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),t).getHex();
let TGEO=null; function trnGeo(){ if(TGEO) return TGEO; const wh=new THREE.CylinderGeometry(.56,.56,.26,16).toNonIndexed(); wh.rotateZ(Math.PI/2); wh.computeVertexNormals();
  const hub=new THREE.CylinderGeometry(.19,.19,.34,10).toNonIndexed(); hub.rotateZ(Math.PI/2); hub.computeVertexNormals();
  const barrel=new THREE.CylinderGeometry(1,1,1,16,1,false,Math.PI/2,Math.PI).toNonIndexed(); barrel.rotateX(Math.PI/2); barrel.computeVertexNormals();
  const pipe=new THREE.CylinderGeometry(1,1,1,12).toNonIndexed(); pipe.computeVertexNormals();
  const lamp=new THREE.CylinderGeometry(1,1,1,12).toNonIndexed(); lamp.rotateX(Math.PI/2); lamp.computeVertexNormals();
  return TGEO={wh,hub,barrel,pipe,lamp}; }
/* rodeiro: longarina, molas, eixos e roda com cubo */
function trnBogie(B,z,n,fr,stl){ const G=trnGeo(), sp=1.5, L=(n-1)*sp;
  B.box(0,1.04,z,2.2,.44,L+.9,fr);
  for(const x of [-1.06,1.06]){ B.box(x,.99,z,.18,.66,L+1.5,stl); B.box(x,1.37,z,.26,.12,L+1.5,TMIX(stl,0xffffff,.18));
    for(let k=0;k<n;k++){ const zz=z+k*sp-L/2; B.geo(G.wh,x,.95,zz,1,1,1,0x2b2f35); B.geo(G.hub,x*1.12,.95,zz,1,1,1,0x6e737a);
      if(k<n-1) for(let q=0;q<3;q++) B.box(x,1.44+q*.1,zz+sp/2,.3,.06,.86,0x5d636a); } }
  for(let k=0;k<n;k++){ const zz=z+k*sp-L/2; B.box(0,.95,zz,2.1,.15,.15,0x44484e); B.box(0,1.5,zz,1.1,.5,.46,0x383c42); } }
/* estrado, engates e para-choques */
function trnFrame(B,fr){ B.box(0,1.36,0,4.26,.36,13.9,fr); B.box(0,1.2,0,3.3,.46,8.6,TMIX(fr,0x000000,.25));
  for(const z of [7.02,-7.02]){ B.box(0,1.28,z,4.3,.52,.5,TMIX(fr,0xffffff,.1)); B.box(0,1.2,z+(z>0?.52:-.52),.5,.42,.62,0x3c4147); B.box(0,1.2,z+(z>0?.86:-.86),.74,.32,.3,0x30343a);
    for(const x of [-1.46,1.46]) B.box(x,1.28,z+(z>0?.3:-.3),.44,.44,.26,0x58493a); B.box(.9,.98,z+(z>0?.4:-.4),.1,.5,.1,0x6a5a3a); } }
function trnCarMesh(loco,col,kind){ const B=trnBag(), BL=loco?trnBag():null, G=trnGeo(), fr=0x20242a, stl=0x3b4148, cream=0xeae1cc, body=TMIX(col,0x2a2018,.09), dark=TMIX(col,0x101418,.5), grime=TMIX(col,0x2a241c,.66);
  trnFrame(B,fr);
  if(loco){ trnBogie(B,-4.5,3,fr,stl); trnBogie(B,4.5,3,fr,stl);
    B.box(0,T_FLOOR-.03,0,4.22,.08,13.5,0x454b52); for(const x of [-1.95,1.95]) B.box(x,T_FLOOR+.02,0,.3,.07,13.5,0x5c636a);  /* passadiço */
    /* capô comprido com faixa, friso e saia suja */
    B.box(0,2.52,.9,2.82,1.96,9.4,body); B.geo(G.barrel,0,3.5,.9,1.41,1.02,9.4,TMIX(body,0x000000,.18));
    B.box(0,2.46,.9,2.94,.4,9.44,cream); B.box(0,2.72,.9,2.97,.07,9.46,0xd8b23a); B.box(0,2.2,.9,2.97,.07,9.46,0xd8b23a);
    B.box(0,1.78,.9,2.88,.44,9.42,grime);
    /* grade do radiador e tomadas de ar */
    B.box(0,3.1,5.3,2.86,1.5,.5,0x23272c); for(let k=0;k<9;k++) B.box(0,3.1,5.56-k*.0,2.9,1.34-k*0,.0,0x000000);
    for(let k=0;k<8;k++) B.box(0,2.62+k*.17,5.58,2.88,.1,.1,TMIX(stl,0xffffff,.1));
    for(const x of [-1.44,1.44]) for(let k=0;k<4;k++) B.box(x,2.86,2.6+k*.5,.07,.9,.34,0x2a2e33);
    /* painéis e portas do capô */
    for(const z of [-1.2,.6,2.4]) for(const x of [-1.42,1.42]) B.box(x,3.08,z,.04,.78,1.5,TMIX(body,0xffffff,.08));
    for(const z of [-2.1,-.3,1.5,3.3]) for(const x of [-1.43,1.43]) B.box(x,2.5,z,.05,1.86,.07,dark);
    /* cabine: janelas com caixilho, porta, pala e teto */
    B.box(0,3.3,-4.6,3.44,3.5,3.2,body); B.box(0,2.46,-4.6,3.5,.4,3.26,cream); B.box(0,2.72,-4.6,3.53,.07,3.3,0xd8b23a); B.box(0,2.2,-4.6,3.53,.07,3.3,0xd8b23a); B.box(0,1.78,-4.6,3.46,.44,3.24,grime); B.geo(G.barrel,0,5.02,-4.6,1.82,.52,3.44,0x23272c);
    B.box(0,5.22,-4.6,3.6,.12,3.56,0x2d3238);
    for(const x of [-1.74,1.74]){ B.box(x,4.0,-4.0,.06,1.18,1.5,0x101c26); B.box(x,4.0,-4.78,.06,1.12,.06,cream); B.box(x,4.62,-4.0,.07,.12,1.6,cream); B.box(x,3.38,-4.0,.07,.12,1.6,cream);
      B.box(x,3.1,-5.4,.07,2.1,1.1,TMIX(col,0x000000,.2)); B.box(x,3.1,-5.4,.1,.1,1.16,cream); B.box(x,3.1,-4.86,.11,.26,.07,0xcfd4d8); }
    B.box(0,4.08,-3.0,2.84,1.24,.07,0x101c26); B.box(0,4.76,-3.02,2.9,.14,.16,cream); B.box(0,4.9,-2.92,3.0,.1,.42,0x2d3238);
    B.box(0,4.08,-6.2,2.6,1.1,.07,0x101c26); B.box(0,4.72,-6.22,2.7,.14,.14,cream);
    /* nariz, faróis e placa */
    B.box(0,2.5,6.0,2.5,1.9,1.5,body); B.box(0,2.46,6.0,2.62,.4,1.56,cream); B.box(0,2.72,6.0,2.64,.07,1.58,0xd8b23a); B.box(0,2.2,6.0,2.64,.07,1.58,0xd8b23a); B.geo(G.barrel,0,3.44,6.0,1.25,.9,1.5,TMIX(body,0x000000,.18));
    B.box(0,3.3,6.78,1.0,.4,.12,0xf2ead6); B.box(0,3.3,6.84,.86,.28,.06,0x24282d);
    for(const x of [-.72,.72]){ B.geo(G.lamp,x,2.6,6.76,.33,.33,.12,0x2b3036); BL.geo(G.lamp,x,2.6,6.86,.26,.26,.1,0xfff6dc); }
    for(const x of [-.86,.86]) BL.geo(G.lamp,x,2.0,-6.4,.13,.13,.08,0xff3c28);  /* lanterna de cauda */
    BL.box(0,3.3,6.84,.92,.34,.06,0xf6efd8);
    B.box(0,1.86,6.9,2.7,.5,.3,0xd8b23a,0,-.42); B.box(0,1.5,6.86,2.9,.26,.2,0x24282d);
    /* corrimão, escada e chaminé */
    for(const x of [-1.55,1.55]){ B.box(x,2.0,.9,.07,.07,9.4,0xdcd6c4); for(const z of [-3.4,-.6,2.2,4.8]) B.box(x,1.78,z,.07,.5,.07,0xdcd6c4);
      for(const z of [6.3,-6.3]){ B.box(x*.74,1.9,z,.07,.07,1.3,0xdcd6c4); for(let k=0;k<3;k++) B.box(x*.74,.86+k*.26,z,.44,.06,.1,0x4a4f55); } }
    B.geo(G.pipe,.0,4.42,3.6,.3,.5,.3,0x1b1f23); B.geo(G.pipe,.0,4.66,3.6,.37,.14,.37,0x2e3339);
    B.box(.62,5.36,-4.0,.42,.3,.5,0x2b3036); B.geo(G.pipe,-.62,5.5,-4.2,.05,.6,.05,0x2b3036);
    B.box(0,4.3,1.0,.6,.5,.7,0x33383e); }
  else { const k=kind%3, wood=0x6a5138, met=TMIX(col,0x000000,.3);
    trnBogie(B,-4.6,2,fr,stl); trnBogie(B,4.6,2,fr,stl);
    B.box(0,T_FLOOR-.03,0,4.2,.08,13.5,wood); for(let i=0;i<9;i++) B.box(0,T_FLOOR+.005,-6+i*1.5,4.22,.07,.1,TMIX(wood,0x000000,.3));
    /* soleira e cantoneiras comuns */
    for(const x of [-2.09,2.09]) B.box(x,1.5,0,.1,.3,13.6,met); for(const z of [6.85,-6.85]) B.box(0,1.5,z,4.2,.3,.1,met);
    for(const x of [-2.04,2.04]) B.box(x,1.62,0,.07,.3,13.3,TMIX(col,0x241c14,.7));
    for(const x of [-2.02,2.02]) for(const z of [-6.4,6.4]){ B.box(x,T_FLOOR+.55,z,.12,1.1,.5,stl); for(let q=0;q<3;q++) B.box(x*1.06,1.9+q*.46,z,.42,.07,.1,0xb9b2a2); }
    if(k===0){ /* gôndola de bordas altas com reforços e carga */
      for(const x of [-2.02,2.02]){ B.box(x,T_FLOOR+.78,0,.14,1.56,13.4,col); B.box(x,T_FLOOR+1.56,0,.22,.14,13.46,met);
        for(let i=0;i<7;i++) B.box(x*1.04,T_FLOOR+.78,-6+i*2,.1,1.5,.26,met); }
      for(const z of [-6.86,6.86]){ B.box(0,T_FLOOR+.78,z,4.16,1.56,.14,col); B.box(0,T_FLOOR+1.56,z,4.2,.14,.22,met); }
      B.box(0,T_FLOOR+.5,0,3.6,1,9.4,0x7d6a4e); for(let i=0;i<4;i++) B.box(rand(-1,1),T_FLOOR+1.2,-4.5+i*3,rand(1.2,1.8),.8,rand(1.2,1.8),i%2?0x8a6a3e:0x9a7a46,rand(-.3,.3)); }
    else if(k===1){ /* plataforma com estacas, engradados e lona */
      for(const x of [-2.04,2.04]) for(const z of [-5.4,-2.6,.2,3,5.8]) B.box(x,T_FLOOR+.62,z,.16,1.24,.3,stl);
      B.box(1.0,T_FLOOR+.62,-3.4,1.9,1.24,3.6,0x8a6a3e); B.box(1.0,T_FLOOR+1.26,-3.4,2,.12,3.7,0x6d5430);
      B.box(-.9,T_FLOOR+.5,2.6,1.7,1,4.2,0x7a6a52); B.box(-.9,T_FLOOR+1.06,2.6,1.84,.14,4.3,0x4d5a63);
      for(const z of [-5.9,6.2]) B.box(0,T_FLOOR+.3,z,2.4,.6,.9,0x8a6a3e,rand(-.2,.2)); }
    else { /* vagão coberto: pórtico, telhado arqueado e caixaria */
      for(const x of [-1.98,1.98]) for(const z of [-6.2,-3.1,0,3.1,6.2]) B.box(x,T_FLOOR+1.64,z,.15,3.2,.17,stl);
      for(const x of [-1.98,1.98]) B.box(x,T_FLOOR+3.16,0,.2,.2,13.2,stl);
      B.box(0,T_FLOOR+3.3,0,4.34,.16,13.6,0x4b5159); B.geo(G.barrel,0,T_FLOOR+3.34,0,2.2,.66,13.6,0xcfc7b2);
      for(let i=0;i<7;i++) B.geo(G.barrel,0,T_FLOOR+3.34,-6+i*2,2.24,.7,.13,0x8d8574);
      for(const x of [-2.0,2.0]) B.box(x,T_FLOOR+.66,0,.12,1.3,13.4,col);
      for(const z of [-4.2,4.2]) B.box(-.9,T_FLOOR+.5,z,1.5,1,1.5,0x8a6a3e); B.box(1.1,T_FLOOR+.42,0,1.4,.85,2.6,0x7a6a52); }
    /* placa de número e volante de freio */
    B.box(2.1,2.2,-5.6,.04,.5,.9,0xe8e2d2); B.geo(G.pipe,-2.0,T_FLOOR+1.1,6.6,.34,.06,.34,0x9a3c2c,0,Math.PI/2); }
  if(!BL) return B.mesh(TRMC());
  const g=new THREE.Group(); g.add(B.mesh(TRMC())); const lm=BL.mesh(TRMG(),false); lm.castShadow=false; lm.receiveShadow=false; g.add(lm); return g; }
function trnMake(s,col){ const T={s,v:0,wait:6,next:0,der:null,C:[]}; for(let i=0;i<TCAR_N;i++){ const m=trnCarMesh(i===0,i===0?col:[0x2f6d8c,0x9c4030,0x44765a,0xa8822e][i-1],i); TRN.grp.add(m); T.C.push({m,p:new V3(),q:new Q(),yaw:0,i}); } trnPose(T); return T; }
function trnPose(T){ const a=TRV[0], b=TRV[1]; for(const C of T.C){ const s=T.s-C.i*TCAR_GAP; trnAt(s+4.6,a); trnAt(s-4.6,b); C.p.addVectors(a,b).multiplyScalar(.5); C.p.y+=0; const dx=a.x-b.x, dy=a.y-b.y, dz=a.z-b.z; C.yaw=Math.atan2(dx,dz); C.m.rotation.order='YXZ'; C.m.rotation.set(-Math.atan2(dy,Math.hypot(dx,dz))+(C.pit2||0),C.yaw,C.lean||0); C.m.position.copy(C.p); C.q.copy(C.m.quaternion); C.py=dy/Math.hypot(dx,dz); } trnBB(T); }
/* caixa que cobre o trem todo: recusa num golpe só as consultas longe dele */
function trnBB(T){ let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9; for(const C of T.C){ if(C.p.x<x0) x0=C.p.x; if(C.p.x>x1) x1=C.p.x; if(C.p.z<z0) z0=C.p.z; if(C.p.z>z1) z1=C.p.z; } T.x0=x0-12; T.x1=x1+12; T.z0=z0-12; T.z1=z1+12; }
/* de mundo para o piso do carro (u = lado, w = comprimento) */
function trnLocal(C,x,z,o){ const c=Math.cos(C.yaw), s=Math.sin(C.yaw), dx=x-C.p.x, dz=z-C.p.z; o.u=dx*c-dz*s; o.w=dx*s+dz*c; return o; }
const TLO={u:0,w:0};
function trnFloor(x,z,feet){ for(const T of TRN.L){ if(T.der) continue; if(Math.abs(x-T.C[2].p.x)>50||Math.abs(z-T.C[2].p.z)>50) continue; for(const C of T.C){ trnLocal(C,x,z,TLO); if(Math.abs(TLO.u)<(C.i?2.2:1.9)&&Math.abs(TLO.w)<7.5){ const y=C.p.y+T_FLOOR+C.py*TLO.w; if(y<=feet+STEPUP+.15) return {y,C,T,u:TLO.u,w:TLO.w}; } } } return null; }
{ const g0=mGroundY; mGroundY=function(x,z,feet){ const g=g0(x,z,feet); if(!TRN.built) return g; const f=trnFloor(x,z,feet); return f&&f.y>g?f.y:g; }; }
/* ---------- andar, parar, levar quem está em cima ---------- */
const TLST=[], TLS3=[], TR2=[];   /* listas fixas: antes eram arrays novos a cada quadro (lixo para o coletor) */
function trnList(){ if(!TLST.length) TLST.push(fighters,GUARDS); return TLST; }
function trnAll(){ if(!TLS3.length) TLS3.push(fighters,GUARDS,civs); return TLS3; }
function trnTick(dt){ if(!TRN.built) return; const R2=TR2; R2.length=0;
  for(const L of trnList()) for(const f of L){ if(!f.alive||f.car||f.hk||f.deck) continue; const hit=trnFloor(f.pos.x,f.pos.z,f.pos.y+.3); if(hit&&f.pos.y>hit.y-.7&&f.pos.y<hit.y+(f.trc===hit.C?4.5:1.2)){ f.trc=hit.C; R2.push([f,hit.C,hit.u,hit.w,f.pos.y-hit.y,hit.C.yaw]); } else f.trc=null; }
  for(const T of TRN.L){ if(T.der){ trnWreck(T,dt); continue; }
    if(T.wait>0){ T.wait-=dt; T.v=0; }
    else { const L=TRN.len, st=TRN.stop[T.next]; let d=((st-T.s)%L+L)%L; const sl=T.C[0].py||0, vmax=Math.min(TRN.V*clamp(1-sl*2.1,.34,1.18),Math.sqrt(2*3.2*d)+.8), v0=T.v;   /* ladeira pesa: sobe devagar, desce solto */ T.v=Math.min(vmax,T.v+4*dt); T.acc=dt>0?(T.v-v0)/dt:0;
      if(T.acc<-3&&Math.random()<dt*2.2) trnScreech(T.C[0].p,.5);
      if(d<=Math.max(.6,T.v*dt)){ T.s=st; T.v=0; T.wait=9; T.next=(T.next+1)%TRN.stop.length; trnHorn(T.C[0].p); } else T.s=(T.s+T.v*dt)%L; }
    trnPose(T); trnFeel(T,dt); trnBurn(T,dt); if(T.v>6) trnRun(T); if(T.v>1) trnShove(T); }
  /* dois trens na mesma linha: encostou, os dois descarrilam */
  if(TRN.L.length>1){ const A=TRN.L[0], B=TRN.L[1]; if(!A.der&&!B.der&&!(A.x1<B.x0||B.x1<A.x0||A.z1<B.z0||B.z1<A.z0)) for(const a of A.C){ let bad=null; for(const b of B.C) if(Math.abs(a.p.x-b.p.x)<9&&Math.abs(a.p.z-b.p.z)<9&&Math.abs(a.p.y-b.p.y)<6){ bad=b; break; } if(bad){ const p=TRV[5].addVectors(a.p,bad.p).multiplyScalar(.5); trnBoom(p.clone(),1); trnDerail(A,a.i,p); trnDerail(B,bad.i,p); break; } } }
  for(const [f,C,u,w,dy,y0] of R2){ const c=Math.cos(C.yaw), s=Math.sin(C.yaw); f.pos.x=C.p.x+u*c+w*s; f.pos.z=C.p.z-u*s+w*c; f.pos.y=C.p.y+T_FLOOR+C.py*w+Math.max(0,dy); const d=angTo(C.yaw-y0); if(d){ f.yaw+=d; if(f===fighters[0]&&typeof TPC!=='undefined') TPC.yaw+=d; } } }
/* jeito de trem pesado: inclina na curva, cabeceia ao frear, bate nas juntas do trilho e solta fumaça do escape */
function trnFeel(T,dt){ const C0=T.C[0];
  for(const C of T.C){ const dy=angTo(C.yaw-(C.yw0===undefined?C.yaw:C.yw0)); C.yw0=C.yaw; const w=dt>0?dy/dt:0, tgt=clamp(-w*T.v*.034,-.12,.12);
    C.lnS=(C.lnS||0)+(tgt-(C.lnS||0))*Math.min(1,dt*4.5); C.lean=C.lnS+Math.sin(T.s*.21+C.i*2.1)*.0035; C.pit2=(C.pit2||0)+(clamp(-(T.acc||0)*.004,-.018,.018)-(C.pit2||0))*Math.min(1,dt*3); }
  if(T.v>3){ T.clk=(T.clk||0)+T.v*dt; if(T.clk>12.5){ T.clk-=12.5; trnClack(C0.p,T.v); } }
  if(T.v>2&&camera.position.distanceToSquared(C0.p)<340*340&&Math.random()<dt*(5+T.v*.35)) smokeS.add(C0.p.x+Math.sin(C0.yaw)*3.2,C0.p.y+5.4,C0.p.z+Math.cos(C0.yaw)*3.2,rand(-1,1)-Math.sin(C0.yaw)*T.v*.1,rand(3,6),rand(-1,1)-Math.cos(C0.yaw)*T.v*.1,rand(.9,1.6),2,8,SB0,SB1,.3,2.2,.55); }
/* atropela quem está no trilho */
function trnRun(T){ const C=T.C[0], s=Math.sin(C.yaw), c=Math.cos(C.yaw);
  for(const L of trnAll()) for(const f of L){ if(!f.alive||f.deck||f.car||f.hk||f.trc) continue; if(Math.abs(f.pos.x-C.p.x)>16||Math.abs(f.pos.z-C.p.z)>16) continue; trnLocal(C,f.pos.x,f.pos.z,TLO);
    if(f.pos.y<C.p.y-1.2||f.pos.y>C.p.y+3.6) continue;
    if(Math.abs(TLO.u)<2&&TLO.w>5&&TLO.w<9.6){ if(!f.die) continue; if(f===fighters[0]&&!LIVE.auto) alertMsg('O TREM TE PEGOU!'); sfx.crunch(f.pos); for(let k=0;k<6;k++) pSpark(f.pos.x,f.pos.y+1,f.pos.z,24); f.die(null,'trem');
      const G=f.rag; if(G&&G.b){ G.b.sleep=false; G.b.moved=true; G.b.v.set(s*T.v*1.05+rand(-4,4),rand(7,14),c*T.v*1.05+rand(-4,4)); G.b.w.set(rand(-6,6),rand(-6,6),rand(-6,6)); } }
    /* passar rente derruba quem está na beira da linha */
    else if(Math.abs(TLO.u)<4.2&&TLO.w>2&&TLO.w<9&&T.v>14&&!(f.brT>time)) knock(f,(TLO.u<0?-1:1)*c*7+s*T.v*.3,5,(TLO.u<0?1:-1)*s*7+c*T.v*.3,null,.9,4); } }
/* joga longe carro, caixa e tambor que estiverem na linha; carro amassa, pega fogo e pode explodir em cadeia */
function trnShove(T){ const C=T.C[0], s=Math.sin(C.yaw), c=Math.cos(C.yaw);
  for(const b of DYN){ if(b.gone||b.held) continue; const dx=b.p.x-C.p.x, dz=b.p.z-C.p.z; if(dx>13||dx<-13||dz>13||dz<-13) continue; trnLocal(C,b.p.x,b.p.z,TLO);
    if(Math.abs(TLO.u)>3.1||TLO.w<3||TLO.w>10.2||Math.abs(b.p.y-C.p.y-1.5)>3.2) continue;
    if(b.hitT>time) continue; b.hitT=time+.5;
    const side=TLO.u<0?-1:1, lat=9+T.v*.34, fw=T.v*(b.car?1.2:1.6); b.sleep=false; b.moved=true; rbKick(b,s*fw+c*side*lat,7+T.v*.28,c*fw-s*side*lat,.36); for(let k=0;k<10;k++) pSpark(b.p.x+rand(-1,1),b.p.y+1,b.p.z+rand(-1,1),30); sfx.crunch(b.p); shake+=Math.max(0,.45-camera.position.distanceTo(b.p)/520);
    if(b.car) carCrash(b,Math.min(46,18+T.v*.95),null); else if(b.drum&&typeof drumLight==='function') drumLight(b,rand(.3,.8)); } }
/* ---------- descarrilamento: cada carro vira um corpo pesado que escorrega, gira, bate e derruba ---------- */
function trnDerail(T,at,p){ if(T.der) return; const v=Math.max(T.v,14); T.der={t:0,boom:0}; T.hp=undefined;
  /* quem estava em cima vai junto, voando */
  for(const L of trnList()) for(const f of L){ if(!f.alive||!f.trc||T.C.indexOf(f.trc)<0) continue; const C=f.trc; f.trc=null; knock(f,Math.sin(C.yaw)*v*.8+rand(-6,6),rand(7,13),Math.cos(C.yaw)*v*.8+rand(-6,6),null,1.5,14); }
  for(const C of T.C){ const s=Math.sin(C.yaw), c=Math.cos(C.yaw), side=(C.i%2?1:-1)*(Math.random()<.8?1:-1), near=Math.max(0,1-Math.abs(C.i-at)/3), lat=side*(3+rand(0,5)+near*9);
    C.v=new V3(s*v+c*lat,near*rand(5,11)+rand(0,2),c*v-s*lat); C.wy=side*(rand(.3,1)+near); C.wr=side*(rand(.2,.9)+near*1.3); C.roll=0; C.pit=C.m.rotation.x; C.wp=rand(-.3,.3)*(near+.3); C.cd=0; C.lean=C.lnS=C.pit2=0;
    /* carga do vagão aberto espalha pelo chão */
    if(C.i&&camera.position.distanceToSquared(C.p)<420*420) for(let k=0;k<4;k++) flake(C.p.x+rand(-2,2),C.p.y+2.6,C.p.z+rand(-6,6),C.v.x*.55+rand(-10,10),rand(5,13),C.v.z*.55+rand(-10,10),rand(.7,1.2),rand(.5,.9),rand(.7,1.2),k%2?0x8a6a3e:0x6a5138,rand(8,13),0,false,.34);
    for(let k=0;k<5;k++) pSpark(C.p.x+rand(-2,2),C.p.y+.6,C.p.z+rand(-6,6),30); }
  trnScreech(T.C[0].p,1.4); trnSay('O TREM DESCARRILOU!'); }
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
      if(sp>12&&Math.random()<h*2.2) trnScreech(C.p,.7);
      /* ferro raspando cava o chão: cratera onde a locomotiva arou e fogo no que sobrou */
      if(C.i===0&&!D.cr&&imp2>12&&typeof crater==='function'){ D.cr=1; crater(C.p.x,C.p.z,rand(4.5,6.5)); }
      if(sp<1.2){ if(!C.rest&&C.i===0&&typeof fireAdd==='function') fireAdd(C.p.x,C.p.z,3.2); C.rest=(C.rest||0)+h; } }
    /* derruba árvore que estiver no caminho */
    if(C.v.lengthSq()>90){ const TL=treesNear(C.p.x,C.p.z); if(TL) for(const t of TL){ if(t.dead) continue; const dx=t[0]-C.p.x, dz=t[1]-C.p.z; if(dx*dx+dz*dz>64) continue; trnLocal(C,t[0],t[1],TLO); if(Math.abs(TLO.u)<3&&Math.abs(TLO.w)<7.6) treeFell(t,C.v.x,C.v.z,2); } }
    /* atropela carro e caixa no caminho do destroço */
    if(C.v.lengthSq()>120) for(const b of DYN){ if(b.gone||b.held||b.hitT>time) continue; const dx=b.p.x-C.p.x, dz=b.p.z-C.p.z; if(dx>10||dx<-10||dz>10||dz<-10) continue; trnLocal(C,b.p.x,b.p.z,TLO); if(Math.abs(TLO.u)>3.2||Math.abs(TLO.w)>7.8||Math.abs(b.p.y-C.p.y-1.4)>3.4) continue;
      b.hitT=time+.5; b.sleep=false; b.moved=true; rbKick(b,C.v.x*.9+rand(-4,4),8,C.v.z*.9+rand(-4,4),.4); sfx.crunch(b.p); if(b.car) carCrash(b,30,null); else if(b.drum&&typeof drumLight==='function') drumLight(b,rand(.2,.6)); }
    /* bate em prédio: derruba, perde embalo e desvia */
    for(const e of [6.6,0,-6.6]){ pt.set(C.p.x+s*e,C.p.y+2,C.p.z+c*e); const o=boxAt(pt,1.2); if(!o||o.trn) continue; /* o.trn seria o próprio vagão */ const sp=Math.hypot(C.v.x,C.v.z); if(sp<4) { C.v.x*=.5; C.v.z*=.5; break; }
      if(o.house&&C.cd<=0){ C.cd=.6; damageHousesAt(pt,6,Math.min(46,sp*1.5),null); if(D.boom<6&&sp>16){ D.boom++; trnBoom(pt,.8); } shake+=.25; }
      const nx=(pt.x-o.x)/(o.hx||1), nz=(pt.z-o.z)/(o.hz||1); if(Math.abs(nx)>Math.abs(nz)){ C.v.x=Math.abs(C.v.x)*Math.sign(nx||1)*.3; C.p.x+=Math.sign(nx||1)*.25; C.v.z*=.7; } else { C.v.z=Math.abs(C.v.z)*Math.sign(nz||1)*.3; C.p.z+=Math.sign(nz||1)*.25; C.v.x*=.7; } C.wy+=Math.sign(e||1)*rand(.2,.7); break; }
    for(const L of trnAll()) for(const f of L){ if(!f.alive||f.deck||C.v.lengthSq()<60) continue; if(Math.abs(f.pos.x-C.p.x)>8||Math.abs(f.pos.z-C.p.z)>8) continue; trnLocal(C,f.pos.x,f.pos.z,TLO); if(Math.abs(TLO.u)<2.6&&Math.abs(TLO.w)<7.4&&Math.abs(f.pos.y-C.p.y)<4&&f.die){ if(f===fighters[0]&&!LIVE.auto) alertMsg('O VAGÃO TE ACERTOU!'); f.die(null,'trem'); const G=f.rag; if(G&&G.b){ G.b.sleep=false; G.b.moved=true; G.b.v.set(C.v.x*.85+rand(-4,4),rand(6,12),C.v.z*.85+rand(-4,4)); G.b.w.set(rand(-7,7),rand(-7,7),rand(-7,7)); } } } }
  /* vagão empurra vagão (engate e sanfona) */
  for(let i=1;i<T.C.length;i++){ const a=T.C[i-1], b=T.C[i], d=TRV[3].subVectors(a.p,b.p), l=d.length()||1; let k=0; if(l<10) k=(10-l); else if(l>16&&D.t<1.4) k=-(l-16); if(!k) continue; d.multiplyScalar(k/l); if(!(a.rest>1.2)){ a.p.addScaledVector(d,.5); a.v.addScaledVector(d,2.2); } if(!(b.rest>1.2)){ b.p.addScaledVector(d,-.5); b.v.addScaledVector(d,-2.2); } }
  trnBB(T);
  for(const C of T.C){ C.m.position.copy(C.p); C.m.rotation.set(C.pit,C.yaw,C.roll); if(D.t<20&&C.i===0&&Math.random()<h*14) smokeS.add(C.p.x+rand(-1,1),C.p.y+3,C.p.z+rand(-1,1),rand(-1,1),rand(5,9),rand(-1,1),rand(2.5,4),3,14,SB0,SB1,.7,2,.5); } }
/* volta à linha, longe de quem está olhando */
function trnReset(T){ T.der=null; let best=0, bd=-1; for(let i=0;i<TRN.stop.length;i++){ const s=TRN.stop[i], p=trnAt(s,TRV[4]), other=TRN.L.some(o=>o!==T&&!o.der&&Math.abs(o.s-s)<120); const d=other?0:camera.position.distanceTo(p); if(d>bd){ bd=d; best=i; } } T.s=TRN.stop[best]; T.next=(best+1)%TRN.stop.length; T.v=0; T.wait=4; for(const C of T.C){ C.rest=0; C.hp=undefined; C.dead=0; C.fire=0; C.v=null; C.m.rotation.set(0,0,0); } trnPose(T); }
function trnBuild(){ if(TRN.built) return; trnProfile(); TRN.grp=new THREE.Group(); scene.add(TRN.grp); trnStations(); trnTrack();
  TRN.stop=TRN.st.map(st=>{ let b=0, bd=1e9; for(let i=0;i<TRK.P.length;i++){ const d=Math.hypot(TRK.P[i].x-st.x,TRK.P[i].z-st.z); if(d<bd){ bd=d; b=i; } } return (TRN.S[b]+TCAR_GAP*2)%TRN.len; });
  TRN.L=[trnMake(TRN.stop[0],0xb8321f),trnMake(TRN.stop[1],0x1f4f8a)]; TRN.L[0].next=1; TRN.L[1].next=0; TRN.built=true; }
/* ---------- o trem é sólido: avião, bala, corpo e gente batem nele ---------- */
const TCB={x:0,z:0,hx:0,hz:0,y0:0,y1:0,ob:{c:1,s:0,hx:2.3,hz:7.2},trn:1,C:null,T:null}, TRN_HP=620, THI=new Map();
function trnCarBox(p,r){ const m=r||0;
  for(let i=0;i<TRN.L.length;i++){ const T=TRN.L[i]; if(p.x<T.x0||p.x>T.x1||p.z<T.z0||p.z>T.z1) continue;
    for(const C of T.C){ const dx=p.x-C.p.x, dz=p.z-C.p.z; if(dx>11||dx<-11||dz>11||dz<-11) continue;
      const y0=C.p.y+.4, y1=C.p.y+(T.der?3.3:C.i?T_FLOOR+3.3:5.2); if(p.y>y1+m||p.y<y0-1.3-m) continue;
      const c=Math.cos(C.yaw), s=Math.sin(C.yaw), u=dx*c-dz*s, w=dx*s+dz*c, hu=2.3+m, hw=7.2+m; if(u>hu||u<-hu||w>hw||w<-hw) continue;
      TCB.x=C.p.x; TCB.z=C.p.z; TCB.y0=y0; TCB.y1=y1; TCB.ob.c=c; TCB.ob.s=s; TCB.ob.hx=2.3; TCB.ob.hz=7.2; TCB.hx=Math.abs(c)*2.3+Math.abs(s)*7.2; TCB.hz=Math.abs(s)*2.3+Math.abs(c)*7.2; TCB.C=C; TCB.T=T; TRN.hit=TCB; return TCB; } } return null; }
/* viaduto alto: o avião só consulta o mundo perto do chão, então avisa onde a estrutura sobe muito */
function trnHi(x,z,y){ const t=THI.get(Math.floor(x/32)*4096+Math.floor(z/32)); return t!==undefined&&y<t+9; }
/* altura do viaduto naquele ponto (para o avião dos bots não voar reto contra ele) */
function trlTop(x,z){ const t=THI.get(Math.floor(x/32)*4096+Math.floor(z/32)); return t===undefined?-1e9:t; }
TRLTOP=trlTop;
TRNHI=trnHi;
/* ---------- tiro no trem: faísca, vazamento e, no fim, explosão e descarrilamento ---------- */
/* dano por vagão: cada carro tem a sua vida, solta fumaça, pega fogo e explode. Quem atira precisa VER que está acertando. */
const TCAR_HP=[300,190,190,190,190];
function trnHurt(T,C,dmg,p,by){ if(T.der||R.stage!=='live') return; if(C.hp===undefined) C.hp=TCAR_HP[C.i]||190; if(C.hp<=0) return;
  const was=C.hp; C.hp-=dmg;
  if(p){ for(let k=0;k<3;k++) pSpark(p.x+rand(-.6,.6),p.y+rand(-.4,.4),p.z+rand(-.6,.6),26); }
  const max=TCAR_HP[C.i]||190;
  if(was>max*.7&&C.hp<=max*.7&&C.i===0&&!LIVE.auto&&by&&by.isPlayer) alertMsg('LOCOMOTIVA DANIFICADA');
  if(was>max*.3&&C.hp<=max*.3){ C.fire=1; if(!LIVE.auto&&by&&by.isPlayer) alertMsg('<span class="bigcall">O TREM ESTÁ PEGANDO FOGO!</span>'); }
  if(C.hp<=0){ C.dead=1; const q=C.p.clone(); q.y+=2; trnBoom(q,C.i?.9:1.25);
    if(typeof fireAdd==='function') fireAdd(C.p.x,C.p.z,3.4);
    for(let k=0;k<6;k++) flake(C.p.x+rand(-2,2),C.p.y+3,C.p.z+rand(-6,6),rand(-12,12),rand(6,16),rand(-12,12),rand(.6,1.2),rand(.5,.9),rand(.6,1.2),k%2?0x8a6a3e:0x6a5138,rand(8,13),0,false,.34);
    const mortos=T.C.filter(c=>c.dead).length;
    if(C.i===0||mortos>=2) trnDerail(T,C.i,q); } }
function trnShot(T,C,b){ trnHurt(T,C,Math.max(2,(b&&b.dmg||4))*(C.i?1:.8),b&&b.pos,b&&b.owner);
  if(b&&b.owner&&b.owner.isPlayer&&typeof hitMark==='function') hitMark(false); }
/* fumaça e fogo de quem está machucado */
function trnBurn(T,dt){ if(camera.position.distanceToSquared(T.C[2].p)>420*420) return;
  for(const C of T.C){ if(C.hp===undefined) continue; const max=TCAR_HP[C.i]||190, f=C.hp/max;
    if(C.dead){ if(Math.random()<dt*22) smokeS.add(C.p.x+rand(-2,2),C.p.y+2.6,C.p.z+rand(-5,5),rand(-1,1),rand(4,8),rand(-1,1),rand(1.6,2.6),2.6,12,SB0,SB1,.6,2.4,.5);
      if(Math.random()<dt*26) pFire(C.p.x+rand(-1.6,1.6),C.p.y+2.2,C.p.z+rand(-5,5),1.3,5); continue; }
    if(f<.3&&Math.random()<dt*14) pFire(C.p.x+rand(-1.2,1.2),C.p.y+3,C.p.z+rand(-4,4),.9,4);
    if(f<.7&&Math.random()<dt*(f<.3?16:7)) smokeS.add(C.p.x+rand(-1.4,1.4),C.p.y+(C.i?3.4:4.6),C.p.z+rand(-4,4),rand(-1,1),rand(3,6),rand(-1,1),rand(1,1.8),2.2,9,SB0,SB1,f<.3?.5:.32,2.2,.55); } }
/* ---------- som: buzina de dois tons, junta de trilho, guincho de freio e arrasto ---------- */
function trnHorn(p){ if(!AC||muted||camera.position.distanceTo(p)>520) return; const a=Math.max(.05,att(p))*.9; sndAt(p,()=>{ for(const [f,g] of [[196,.26],[262,.3],[392,.14]]){ tone(f,f*.985,1.3,'sawtooth',g*a); tone(f*1.006,f*.99,1.25,'triangle',g*a*.5); } noise(.05*a,1.1,480,1.2,'bandpass',240); },1.3); }
function trnClack(p,v){ if(!AC||muted||camera.position.distanceTo(p)>300) return; const a=Math.max(0,att(p))*Math.min(1,v/30); if(a<.015) return; sndAt(p,()=>{ noise(.3*a,.05,rand(300,480),1.4,'bandpass',rand(140,220)); tone(rand(80,110),rand(55,70),.08,'sine',.18*a); },.9); }
function trnScreech(p,k){ if(!AC||muted||camera.position.distanceTo(p)>340) return; const a=Math.max(0,att(p))*(k||1); if(a<.02) return; sndAt(p,()=>{ noise(.4*a,.8,2300,7,'bandpass',3200); noise(.2*a,.9,900,3,'bandpass',600); },1.2); }
/* ---------- bot pega o trem para atravessar a ilha ---------- */
const TBG=new V3();
function trnStIdx(x,z){ let b=-1,bd=1e9; for(let i=0;i<TRN.st.length;i++){ const s=TRN.st[i], d=Math.hypot(s.x-x,s.z-z); if(d<bd){ bd=d; b=i; } } return b; }
function trnBotGoal(f,goal){ const A=f.ai; if(!A||f.car||f.hk||f.deck||f.jumping||TRN.st.length<2) return null;
  const gi=trnStIdx(goal.x,goal.z);
  if(f.trc){ const T=TRN.L.find(t=>t.C.indexOf(f.trc)>=0); if(!T||T.der) return null; const C=f.trc, si=trnStIdx(C.p.x,C.p.z);
    if(si===gi&&T.v<1&&Math.hypot(TRN.st[si].x-C.p.x,TRN.st[si].z-C.p.z)<44) return null;     /* chegou: desce e segue a pé */
    return TBG.set(C.p.x,C.p.y+T_FLOOR+.2,C.p.z); }                                            /* viagem: fica no vagão */
  const ni=trnStIdx(f.pos.x,f.pos.z), S=TRN.st[ni]; if(ni<0||ni===gi) { A.trW=0; return null; }
  if(Math.hypot(S.x-f.pos.x,S.z-f.pos.z)>160||Math.hypot(goal.x-f.pos.x,goal.z-f.pos.z)<430){ A.trW=0; return null; }
  if((A.trW=(A.trW||0)+(f._dt||.016))>34) return null;                                         /* esperou demais: vai a pé */
  const k=Math.max(0,fighters.indexOf(f));
  for(const T of TRN.L){ if(T.der||T.v>.6) continue; const C=T.C[1+k%(TCAR_N-1)]; if(Math.hypot(C.p.x-S.x,C.p.z-S.z)>36) continue; return TBG.set(C.p.x,C.p.y+T_FLOOR+.2,C.p.z); }
  return TBG.set(S.x+((k%7)-3)*4.6,S.y+T_FLOOR,S.z-3.85); }                                    /* espera na plataforma */
{ const g0=liveGoal; liveGoal=function(f){ const L=g0(f); if(!TRN.built||R.stage!=='live'||!L||!L.goal||C4.on&&C4.state==='armed') return L; const t=trnBotGoal(f,L.goal); return t?{goal:t,run:false,trn:1}:L; };
  const a0=meleeAI; meleeAI=function(f,dt){ a0(f,dt); if(f.trc&&f.alive&&!f.dn&&!f.gu&&R.stage==='live'){ const T=TRN.L.find(t=>t.C.indexOf(f.trc)>=0); if(T&&!T.der&&T.v>1){ f.in.x=0; f.in.z=0; f.in.sprint=false; } } }; }
/* ---------- ligações ---------- */
{ const b0=buildCol; buildCol=function(){ if(!COL.length) trnBuild(); b0(); };
  const t0=physTick; physTick=function(dt){ t0(dt); if(dt>0) trnTick(Math.min(dt,.05)); };
  const r0=physReset; physReset=function(){ r0(); if(TRN.built) TRN.L.forEach((T,i)=>{ T.der=null; T.hp=undefined; T.s=TRN.stop[i]; T.next=(i+1)%2; T.v=0; T.acc=0; T.wait=8; for(const C of T.C){ C.rest=0; C.hp=undefined; C.dead=0; C.fire=0; C.lean=C.lnS=C.pit2=0; C.yw0=undefined; C.m.rotation.set(0,0,0); } trnPose(T); }); };
  /* o trem entra na consulta do mundo: avião, bala, corpo e paraquedas batem nele */
  const bx0=boxAt; boxAt=function(p,r){ const o=bx0(p,r); return o||(TRN.built?trnCarBox(p,r):null); };
  const bw0=bulletWorld; bulletWorld=function(b,p0){ TRN.hit=null; const r=bw0(b,p0), h=TRN.hit; TRN.hit=null; if(r&&h&&h.T) trnShot(h.T,h.C,b); return r; };
  /* explosão perto do trem machuca; em cima dele descarrila na hora (o foguete do avião explode com escala .4 e antes não fazia nada) */
  const x0=physBlast; physBlast=function(p,sc){ x0(p,sc); if(!TRN.built||R.stage!=='live'||TRN.inb||!(sc>=.25)) return;
    for(const T of TRN.L){ if(T.der) continue; if(p.x<T.x0-24||p.x>T.x1+24||p.z<T.z0-24||p.z>T.z1+24) continue;
      const R0=9+11*sc;
      for(const C of T.C){ const d=Math.hypot(p.x-C.p.x,p.z-C.p.z); if(d>R0||Math.abs(p.y-C.p.y-2)>9) continue;
        if(d<7.5&&sc>=.33){ trnHurt(T,C,240*sc,p,null); if(!T.der) trnDerail(T,C.i,p); break; }
        trnHurt(T,C,200*sc*(1-d/R0),p,null); if(T.der) break; } } }; }
