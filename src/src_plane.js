/* ================= modelo do avião: caça naval de motor radial ================= */
const PART_DEFS={body:{label:'Fuselagem',hp:180},engine:{label:'Motor',hp:100},cockpit:{label:'Cabine',hp:45},wingL:{label:'Asa esq.',hp:90},wingR:{label:'Asa dir.',hp:90},tail:{label:'Cauda',hp:70}};
const HIT_ORDER=['cockpit','engine','wingL','wingR','tail','body'];
const BURN=new THREE.Color(0x141414);
const G={};
if(!THREE.BufferGeometry.prototype.applyQuaternion) THREE.BufferGeometry.prototype.applyQuaternion=function(q){ return this.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(q)); };
// pinta vértices e junta peças pequenas numa malha só: muito detalhe, poucas chamadas de desenho
const _pc=new THREE.Color();
function vpaint(g,hex){ g=g.index?g.toNonIndexed():g; _pc.setHex(hex); const n=g.attributes.position.count, c=new Float32Array(n*3); for(let i=0;i<n;i++){ c[i*3]=_pc.r; c[i*3+1]=_pc.g; c[i*3+2]=_pc.b; } g.setAttribute('color',new THREE.BufferAttribute(c,3)); return g; }
function vmerge(L){ let n=0; L.forEach(g=>n+=g.attributes.position.count); const p=new Float32Array(n*3), q=new Float32Array(n*3), c=new Float32Array(n*3); let o=0; L.forEach(g=>{ p.set(g.attributes.position.array,o); q.set(g.attributes.normal.array,o); c.set(g.attributes.color.array,o); o+=g.attributes.position.array.length; g.dispose(); }); const r=new THREE.BufferGeometry(); r.setAttribute('position',new THREE.BufferAttribute(p,3)); r.setAttribute('normal',new THREE.BufferAttribute(q,3)); r.setAttribute('color',new THREE.BufferAttribute(c,3)); return r; }
const vbox=(w,h,d,x,y,z,c,rx,ry,rz)=>{ const g=new THREE.BoxGeometry(w,h,d); if(rz) g.rotateZ(rz); if(rx) g.rotateX(rx); if(ry) g.rotateY(ry); return vpaint(g.translate(x,y,z),c); };
const TMIXW=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),t).getHex();
const vcyl=(r0,r1,l,s,ax,x,y,z,c)=>{ const g=new THREE.CylinderGeometry(r0,r1,l,s); if(ax==='z') g.rotateX(Math.PI/2); else if(ax==='x') g.rotateZ(Math.PI/2); return vpaint(g.translate(x,y,z),c); };
const vrod=(a,b,r,c,s)=>{ const A=new V3(a[0],a[1],a[2]), B=new V3(b[0],b[1],b[2]), d=B.clone().sub(A), g=new THREE.CylinderGeometry(r,r,d.length(),s||6); g.applyQuaternion(new Q().setFromUnitVectors(AY,d.clone().normalize())); const m=A.add(B).multiplyScalar(.5); return vpaint(g.translate(m.x,m.y,m.z),c); };
function loft(rows,cl,uv){ // rows: [[ [x,y,z],... ],...] -> malha lisa
  const n=rows[0].length, P=[],U=[],I=[]; rows.forEach((R,i)=>R.forEach((v,j)=>{ P.push(v[0],v[1],v[2]); const q=uv?uv(v,i/(rows.length-1),j/(n-1)):[j/(n-1),i/(rows.length-1)]; U.push(q[0],q[1]); }));
  for(let i=0;i<rows.length-1;i++) for(let j=0;j<n-1;j++){ const a=i*n+j,b=a+1,c=a+n,d=c+1; I.push(a,c,b,b,c,d); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(I); g.computeVertexNormals();
  if(cl){ const N=g.attributes.normal; for(let i=0;i<rows.length;i++){ const a=i*n,b=a+n-1; const x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1; N.setXYZ(a,x/l,y/l,z/l); N.setXYZ(b,x/l,y/l,z/l); } }
  return g; }
const FUS=[[-2.36,.955,.955,-.955],[-1.6,.955,.985,-.97],[-.95,.915,1.02,-.97],[-.3,.85,1.05,-.93],[.45,.76,1.12,-.85],[1.2,.63,1.0,-.70],[2.0,.47,.82,-.50],[2.8,.31,.66,-.27],[3.45,.18,.54,-.06],[3.92,.06,.45,.12]];
function fusAt(z){ let i=0; while(i<FUS.length-2&&z>FUS[i+1][0]) i++; const a=FUS[i],b=FUS[i+1], t=clamp((z-a[0])/(b[0]-a[0]),0,1), s=t*t*(3-2*t)*.5+t*.5; return [1,2,3].map(k=>a[k]+(b[k]-a[k])*s); }
const FZ0=-2.36, FZ1=3.92;
// asa/leme com perfil aerodinâmico; f(s) -> [bordo de ataque, corda, espessura, deslocamento]
function foil(s0,s1,ns,f,pos,uv){ const rows=[], K=9; for(let i=0;i<=ns;i++){ const s=s0+(s1-s0)*i/ns, q=f(s), R=[]; const y=t=>5*(.2969*Math.sqrt(t)-.126*t-.3516*t*t+.2843*t*t*t-.1036*t*t*t*t); for(let j=0;j<=K*2;j++){ const u=j<=K?1-j/K:(j-K)/K, t=u*u*(j===0||j===K*2?1:1), sg=j<=K?1:-1; R.push(pos(s,q[0]+q[1]*t,sg*y(t)*q[2]*(sg<0?.72:1),q[3])); } rows.push(R); } return loft(rows,false,uv); }
const WG=s=>{ const r=s>.84?Math.sqrt(Math.max(.012,1-Math.pow((s-.84)/.162,2))):1, c=(2.32-.92*s)*(.35+.65*r); return [-1.30+.34*s+(1-r)*.42,c,.36*(1-.52*s)*r,s*.26]; };
const WX=s=>.45+5.35*s, wuv=v=>[(Math.abs(v[0])-.45)/5.35,1-(v[2]+1.45)/2.6];
(function(){
  { const rows=[], nz=46, na=44; for(let i=0;i<=nz;i++){ const z=FZ0+(FZ1-FZ0)*i/nz, [w,t,b]=fusAt(z), cy=(t+b)/2, hh=(t-b)/2, R=[]; for(let j=0;j<=na;j++){ const a=-Math.PI/2+j/na*Math.PI*2, ca=Math.cos(a), sa=Math.sin(a), e=.86; let x=Math.sign(ca)*Math.pow(Math.abs(ca),e)*w, y=cy+Math.sign(sa)*Math.pow(Math.abs(sa),e)*hh; if(z>-.86&&z<.24&&y>.70&&Math.abs(x)<.56){ y=.22; x*=.86; } R.push([x,y,z]); } rows.push(R); } G.body=loft(rows,true,(v,i,j)=>[i,j]); }
  // carenagem do motor: boca arredondada e oca
  { const pr=[[.70,-3.16],[.72,-3.60],[.76,-3.76],[.84,-3.84],[.93,-3.80],[1.0,-3.66],[1.045,-3.36],[1.05,-2.95],[1.03,-2.55],[1.0,-2.34],[.95,-2.30]], rows=pr.map(p=>{ const R=[]; for(let j=0;j<=40;j++){ const a=-Math.PI/2+j/40*Math.PI*2; R.push([Math.cos(a)*p[0],Math.sin(a)*p[0],p[1]]); } return R; }); G.cowl=loft(rows,true,(v,i,j)=>[(v[2]+3.85)/1.55,j]); }
  { const L=[], n=9; L.push(vpaint(new THREE.CircleGeometry(.95,28).rotateY(Math.PI).translate(0,0,-3.12),0x0b0c0d)); for(let k=0;k<n;k++){ const a=k/n*6.283+.17, q=new Q().setFromAxisAngle(AZ,a-Math.PI/2); for(let r=0;r<6;r++) L.push(vpaint(new THREE.CylinderGeometry(r%2?.125:.150,r%2?.125:.150,.055,10).translate(0,.36+r*.055,0).applyQuaternion(q).translate(0,0,-3.42),r%2?0x141516:0x3c3f42)); L.push(vpaint(new THREE.BoxGeometry(.20,.07,.22).translate(0,.70,0).applyQuaternion(q).translate(0,0,-3.42),0x2a2c2f)); [-.05,.05].forEach(o=>L.push(vpaint(new THREE.CylinderGeometry(.014,.014,.42,5).translate(o,.47,-.17).applyQuaternion(q).translate(0,0,-3.42),0x6d7276))); }
    L.push(vpaint(new THREE.SphereGeometry(.30,16,12).scale(1,1,.8).translate(0,0,-3.46),0x3f454a)); L.push(vpaint(new THREE.TorusGeometry(.27,.03,6,20).translate(0,0,-3.58),0x9aa0a5)); G.radial=vmerge(L); }
  G.spinner=new THREE.SphereGeometry(.17,18,12).scale(1,1,1.5).translate(0,0,-.10);
  { const L=[]; for(let b=0;b<3;b++){ const mk=(r0,r1,c)=>{ const rows=[]; for(let i=0;i<=9;i++){ const u=i/9, r=r0+(r1-r0)*u, k=(r-.12)/2.0, w=.075+.17*Math.pow(Math.sin(Math.min(1,k*.86+.12)*3.0),.8)*(k>.93?Math.sqrt(Math.max(.02,1-Math.pow((k-.93)/.075,2))):1), tw=1.05-.78*k, ct=Math.cos(tw), st=Math.sin(tw), th=.05*(1-k*.7), R=[]; [[-1,0],[-.4,1],[.4,1],[1,0],[.4,-1],[-.4,-1],[-1,0]].forEach(q=>{ const X=q[0]*w,Z=q[1]*th; R.push([X*ct-Z*st,r,X*st+Z*ct]); }); rows.push(R); } return vpaint(loft(rows).rotateZ(b*2.0944),c); }; L.push(mk(.10,1.84,0x17191b),mk(1.84,2.12,0xf2b51d)); }
    L.push(vcyl(.15,.17,.34,14,'z',0,0,.06,0x8d9398)); G.prop=vmerge(L); }
  G.disc=new THREE.CircleGeometry(2.12,40);
  const wing=(sd,a,b,n)=>{ const g=foil(a,b,n,WG,(s,z,y,o)=>[sd*WX(s),-.24+o+y,z],wuv); if(sd<0){ const I=g.index.array; for(let i=0;i<I.length;i+=3){ const t=I[i]; I[i]=I[i+1]; I[i+1]=t; } g.computeVertexNormals(); } return g; };
  G.wingR=wing(1,0,.74,10); G.wingL=wing(-1,0,.74,10); G.tipR=wing(1,.74,1,9); G.tipL=wing(-1,.74,1,9);
  const SG=s=>{ const r=s>.78?Math.sqrt(Math.max(.02,1-Math.pow((s-.78)/.222,2))):1; return [2.78+.40*s+(1-r)*.2,(1.22-.46*s)*(.4+.6*r),.19*(1-.4*s)*r,0]; }, suv=v=>[clamp((v[2]-2.7)/1.35,0,1)*.5+.5,clamp(Math.abs(v[0])/2.5,0,1)];
  const stab=sd=>{ const g=foil(0,1,10,SG,(s,z,y)=>[sd*(.10+2.32*s),.42+y,z],suv); if(sd<0){ const I=g.index.array; for(let i=0;i<I.length;i+=3){ const t=I[i]; I[i]=I[i+1]; I[i+1]=t; } g.computeVertexNormals(); } return g; }; G.stabR=stab(1); G.stabL=stab(-1);
  G.fin=(function(){ const g=foil(0,1,12,s=>{ const r=s>.72?Math.sqrt(Math.max(.02,1-Math.pow((s-.72)/.282,2))):1; return [2.05+1.12*Math.pow(s,.62)+(1-r)*.32,(1.98-1.10*Math.pow(s,.62))*(.42+.58*r),.17*(1-.45*s)*r,0]; },(s,z,y)=>[y,.42+1.62*s,z],v=>[clamp((v[2]-2.0)/2.1,0,1)*.5,clamp((v[1]-.4)/1.7,0,1)]); const I=g.index.array; for(let i=0;i<I.length;i+=3){ const t=I[i]; I[i]=I[i+1]; I[i+1]=t; } g.computeVertexNormals(); return g; })();
  G.barrel=(function(){ const L=[]; [-.26,0,.26].forEach((o,i)=>{ L.push(vcyl(.045,.045,.95,8,'z',o,0,-.35+i*.03,0x17191b),vcyl(.062,.062,.26,8,'z',o,0,-.02,0x3a3e42)); }); return vmerge(L); })();
  G.rocket=(function(){ const L=[]; [-.42,.42].forEach(o=>{ L.push(vcyl(.085,.085,1.25,10,'z',o,-.30,0,0x5c6650),vpaint(new THREE.ConeGeometry(.085,.30,10).rotateX(-Math.PI/2).translate(o,-.30,-.77),0xd8b13a),vbox(.03,.34,.24,o,-.30,.55,0x5c6650),vbox(.34,.03,.24,o,-.30,.55,0x5c6650),vbox(.05,.2,.5,o,-.17,0,0x2a2e33)); }); return vmerge(L); })();
  G.bullet=new THREE.BoxGeometry(1,1,1);
  G.stack=(function(){ const L=[]; for(let i=0;i<4;i++) L.push(vcyl(.055,.05,.34,8,'z',0,-i*.12,i*.05,0x4a3a30)); return vmerge(L); })();
  G.nav=new THREE.SphereGeometry(.075,8,6); G.helmet=new THREE.SphereGeometry(.285,16,10,0,Math.PI*2,0,Math.PI*.58);
  // vidro: para-brisa na frente, capota corrida para trás (a cabine fica aberta, o piloto aparece inteiro)
  const arch=(z,w,h,y,n)=>{ const R=[]; for(let j=0;j<=n;j++){ const a=j/n*Math.PI, ca=Math.cos(a), sa=Math.sin(a); R.push([Math.sign(ca)*Math.pow(Math.abs(ca),.75)*w,y+Math.pow(sa,.75)*h,z]); } return R; };
  G.wind=loft([arch(-1.30,.36,.10,.96,12),arch(-1.04,.44,.42,.96,12),arch(-.80,.50,.66,.94,12)]);
  G.canopy=loft([arch(.26,.52,.70,.94,14),arch(.62,.50,.66,.96,14),arch(1.05,.42,.48,.98,14),arch(1.38,.30,.24,.97,14)]);
  const frame=(z,w,h,y,r,c)=>{ const R=arch(z,w,h,y,14), L=[]; for(let i=0;i<14;i++) L.push(vrod(R[i],R[i+1],r,c,5)); return L; };
  { const L=[], F=0x23262a; L.push(...frame(-.80,.50,.66,.94,.028,F),...frame(-1.30,.36,.10,.96,.022,F),...frame(.26,.52,.70,.94,.030,F),...frame(.72,.49,.63,.96,.022,F),...frame(1.38,.30,.24,.97,.022,F)); [.32,.5,.68].forEach(k=>{ const a=arch(-1.30,.36,.10,.96,50), b=arch(-.80,.50,.66,.94,50), i=Math.round(k*50); L.push(vrod(a[i],b[i],.02,F,5)); }); L.push(vrod([.0,1.64,.26],[0,1.62,.62],.02,F),vrod([0,1.62,.62],[0,1.21,1.38],.02,F));
    const rim=new THREE.TorusGeometry(1,.075,8,36).rotateX(Math.PI/2).scale(.56,.9,.62).translate(0,.99,-.30); L.push(vpaint(rim,0x3a2417)); L.push(vbox(.62,.70,.12,0,.92,.16,0x4b3020),vbox(.42,.26,.12,0,1.34,.18,0x5a3a26)); L.push(vbox(.66,.24,.10,0,.93,-.80,0x15171a)); L.push(vrod([0,1.18,-.92],[0,1.30,-.92],.012,0x111111),vbox(.13,.08,.05,0,1.17,-.92,0x1b1d20)); G.cpFrame=vmerge(L); }
  { const L=[], K=0x24272b; L.push(vrod([0,1.02,1.62],[0,1.72,1.70],.022,K),vrod([0,1.70,1.70],[0,2.0,3.35],.007,0x111111,4)); L.push(vrod([0,-.22,3.0],[0,-.42,4.05],.03,0xe8e2d0),vbox(.16,.07,.09,0,-.42,4.05,K)); G.bodyDet=vmerge(L); }
  { const L=[], W=0x101112, S=0xb9bfc4; [-1.55,1.55].forEach(x=>{ L.push(vrod([x,-.35,-.62],[x,-1.42,-.72],.065,S),vrod([x,-.55,-.05],[x,-1.05,-.68],.035,S),vcyl(.36,.36,.20,18,'x',x,-1.52,-.72,W),vcyl(.19,.19,.23,14,'x',x,-1.52,-.72,0xc9ced2),vbox(.05,.86,.58,x+(x>0?.17:-.17),-.88,-.66,0x8f979e)); }); L.push(vrod([0,.0,3.35],[0,-.66,3.62],.04,S),vcyl(.15,.15,.11,12,'x',0,-.70,3.62,W)); G.gear=vmerge(L); }
  G.stump=new THREE.IcosahedronGeometry(1,1);
  { const pa=G.stump.attributes.position; for(let i=0;i<pa.count;i++){ const x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i); const n=Math.sin(x*91.7+y*47.3+z*63.1)*43758.5453; const k=1+((n-Math.floor(n))-.5)*.6; pa.setXYZ(i,x*k,y*k,z*k); } G.stump.computeVertexNormals(); }
})();

/* pintura: chapas, rebites, desgaste, fuligem, insígnia e número — e a versão danificada */
const LIV={D:{base:'#22406f',dark:'#182e52',light:'#35588c',mark:'#f3f1ea',disc:'#16294a',stripe:'#f3f1ea',num:'87'},A:{base:'#b7271f',dark:'#8a1a15',light:'#d1443a',mark:'#f6efdf',disc:'#5f100d',stripe:'#f6efdf',num:'13'}};
const texCache={};
function star(g,x,y,r,rot,mir){ g.beginPath(); for(let k=0;k<10;k++){ const a=rot+k*Math.PI/5-Math.PI/2, q=k%2?r*.40:r; g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q); } g.closePath(); g.fill(); }
function insig(g,x,y,r,team,sx,sy){ const L=LIV[team]; g.save(); g.translate(x,y); g.scale(sx||1,sy||1); if(team==='D'){ g.fillStyle=L.mark; g.fillRect(-r*2.02,-r*.34,r*4.04,r*.68); g.strokeStyle=L.disc; g.lineWidth=r*.09; g.strokeRect(-r*2.02,-r*.34,r*4.04,r*.68); g.fillStyle=L.disc; g.beginPath(); g.arc(0,0,r*1.1,0,7); g.fill(); g.fillStyle=L.mark; star(g,0,0,r*1.02,0); }
  else { g.fillStyle=L.mark; g.beginPath(); g.arc(0,0,r*1.15,0,7); g.fill(); g.fillStyle=L.disc; g.beginPath(); g.arc(0,0,r*.93,0,7); g.fill(); g.fillStyle=L.mark; for(let k=0;k<3;k++){ g.save(); g.rotate(k*2.0944); g.beginPath(); g.moveTo(0,-r*.84); g.lineTo(r*.26,-r*.12); g.lineTo(0,-r*.26); g.lineTo(-r*.26,-r*.12); g.fill(); g.restore(); } g.beginPath(); g.arc(0,0,r*.13,0,7); g.fill(); } g.restore(); }
function panelTex(kind,damaged,team){
  team=LIV[team]?team:'D'; const key=kind+(damaged?'D':'C')+team; if(texCache[key]) return texCache[key];
  const W=1024,H=512, c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d'), L=LIV[team], r=mulberry(kind.charCodeAt(0)*17+kind.length);
  g.fillStyle=L.base; g.fillRect(0,0,W,H);
  const cols={fuse:9,wing:9,cowl:5,tail:6}[kind], rows={fuse:12,wing:5,cowl:14,tail:4}[kind], pw=W/cols, ph=H/rows;
  for(let i=0;i<cols;i++) for(let j=0;j<rows;j++){ const v=r(); g.globalAlpha=.10+r()*.16; g.fillStyle=v>.5?L.light:L.dark; g.fillRect(i*pw,j*ph,pw,ph); } g.globalAlpha=1;
  // desbotado do sol e sujeira
  for(let i=0;i<60;i++){ const x=r()*W,y=r()*H,q=30+r()*110, gr=g.createRadialGradient(x,y,1,x,y,q); const a=(.03+r()*.07).toFixed(3); gr.addColorStop(0,r()>.45?'rgba(255,255,255,'+a+')':'rgba(0,0,0,'+a+')'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(x-q,y-q,q*2,q*2); }
  if(kind==='fuse'){ // u = nariz->cauda, v = volta (embaixo, direita, topo, esquerda)
    [.25,.75].forEach((v,k)=>{ const y=H*(1-v); insig(g,W*(team==='D'?.700:.690),y,H*.074,team,(k?1:-1)*1.22,k?-1:1); g.save(); g.translate(W*.535,y); g.scale((k?1:-1)*1.15,k?-1:1); g.fillStyle=L.mark; g.font='900 '+Math.round(H*.165)+'px Arial'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(L.num,0,H*.006); g.restore(); });
    g.fillStyle=L.stripe; g.fillRect(W*.800,0,W*.020,H); g.fillRect(W*.832,0,W*.020,H);
    [.25,.75].forEach(v=>{ const y=H*(1-v)+(v<.5?1:-1)*H*.035, gr=g.createLinearGradient(0,0,W*.36,0); gr.addColorStop(0,'rgba(12,10,9,.62)'); gr.addColorStop(1,'rgba(12,10,9,0)'); g.fillStyle=gr; g.beginPath(); g.moveTo(0,y-9); g.lineTo(W*.36,y-24); g.lineTo(W*.36,y+24); g.lineTo(0,y+9); g.fill(); });
    g.fillStyle='rgba(12,14,18,.85)'; g.fillRect(0,H*.455,W*.235,H*.09);                                     // antirreflexo à frente do piloto
    g.fillStyle='#0a0a0b'; g.fillRect(W*.232,H*.405,W*.19,H*.19);
  } else if(kind==='wing'){ insig(g,W*.60,H*.50,H*.150,team,1,1.62*.66*1.0); g.fillStyle=L.stripe; if(team==='A'){ g.fillRect(W*.845,0,W*.022,H); g.fillRect(W*.885,0,W*.115,H); } else { g.fillRect(W*.075,0,W*.030,H); g.fillRect(W*.125,0,W*.030,H); }
    g.fillStyle='rgba(14,15,17,.75)'; g.fillRect(0,0,W*.05,H); g.strokeStyle='rgba(6,10,18,.75)'; g.lineWidth=4; g.strokeRect(W*.46,H*.745,W*.40,H*.4); g.strokeRect(W*.03,H*.72,W*.41,H*.5); g.lineWidth=2; g.strokeRect(W*.245,H*.30,W*.12,H*.24);
    [[.10,.050,.95,.50],[.374,.020,.62,.42]].forEach(q=>{ const gr=g.createLinearGradient(0,H*.10,0,H*q[2]); gr.addColorStop(0,'rgba(12,10,9,'+q[3]/3+')'); gr.addColorStop(1,'rgba(12,10,9,0)'); g.fillStyle=gr; for(let k=1;k<5;k++) g.fillRect(W*(q[0]-q[1]*k/4),H*.10,W*q[1]*k/2,H*(q[2]-.10)); }); }
  else if(kind==='cowl'){ g.fillStyle=team==='A'?L.stripe:'#e0a828'; g.fillRect(0,0,W*.115,H); g.fillStyle='rgba(8,9,11,.55)'; g.fillRect(W*.93,0,W*.07,H); }
  else if(kind==='tail'){ g.fillStyle=L.stripe; g.fillRect(0,H*.0,W*.5,H*.07); g.fillStyle=L.mark; g.save(); g.translate(W*.265,H*.53); g.fillStyle=L.mark; g.font='900 150px Arial'; g.textAlign='center'; g.textBaseline='middle'; g.scale(.8,1); if(team==='D') star(g,0,0,74,0); else insig(g,0,0,62,'A'); g.restore(); g.strokeStyle='rgba(6,10,18,.8)'; g.lineWidth=5; g.beginPath(); g.moveTo(W*.375,0); g.lineTo(W*.375,H); g.moveTo(W*.80,0); g.lineTo(W*.80,H); g.stroke(); }
  // chapas e rebites por cima de tudo
  const seam=(x,y,w,h)=>{ g.fillStyle='rgba(5,9,16,.55)'; g.fillRect(x,y,w,h); g.fillStyle='rgba(255,255,255,.13)'; g.fillRect(x+(w<h?2:0),y+(w<h?0:2),w<h?1.4:w,w<h?h:1.4); };
  for(let i=0;i<=cols;i++) seam(i*pw-1,0,2.2,H); for(let j=0;j<=rows;j++) seam(0,j*ph-1,W,2.2);
  g.fillStyle='rgba(6,10,16,.42)'; for(let i=0;i<=cols;i++) for(let y=6;y<H;y+=13){ g.fillRect(i*pw+7,y,2.2,2.2); g.fillRect(i*pw-9,y,2.2,2.2); } for(let j=0;j<=rows;j++) for(let x=6;x<W;x+=13) g.fillRect(x,j*ph+6,2.2,2.2);
  // tinta gasta mostrando alumínio nas quinas
  for(let i=0;i<150;i++){ const e=r()<.7, x=e?Math.round(r()*cols)*pw+(r()-.5)*16:r()*W, y=e?r()*H:Math.round(r()*rows)*ph+(r()-.5)*12; g.fillStyle='rgba(196,203,210,'+(.18+r()*.42).toFixed(2)+')'; g.beginPath(); const s=1+r()*4.5; for(let k=0;k<5;k++){ const a=k/5*6.28; g.lineTo(x+Math.cos(a)*s*(.4+r()),y+Math.sin(a)*s*(.4+r())); } g.fill(); }
  for(let i=0;i<70;i++){ const x=r()*W,y=r()*H,l=8+r()*40; g.strokeStyle=r()>.5?'rgba(255,255,255,.13)':'rgba(0,0,0,.16)'; g.lineWidth=1; g.beginPath(); g.moveTo(x,y); g.lineTo(x+l*(kind==='wing'?.2:1),y+(kind==='wing'?l:r()*4)); g.stroke(); }
  if(damaged){
    for(let i=0;i<13;i++){ const x=r()*W,y=r()*H,q=40+r()*100, gr=g.createRadialGradient(x,y,2,x,y,q); gr.addColorStop(0,'rgba(10,8,7,.88)'); gr.addColorStop(1,'rgba(10,8,7,0)'); g.fillStyle=gr; g.fillRect(x-q,y-q,q*2,q*2); }
    for(let i=0;i<26;i++){ const x=r()*W,y=r()*H,s=5+r()*13; g.fillStyle='rgba(188,194,200,.95)'; g.beginPath(); for(let k=0;k<9;k++){ const a=k/9*6.28,d=s*(.7+r()*.9); g.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d); } g.fill(); g.fillStyle='#050505'; g.beginPath(); for(let k=0;k<8;k++){ const a=k/8*6.28,d=s*(.45+r()*.35); g.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d); } g.fill(); }
  }
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.encoding=THREE.sRGBEncoding; t.anisotropy=renderer.capabilities.getMaxAnisotropy(); return texCache[key]=t;
}
let DISCT=null; function discTex(){ if(DISCT) return DISCT; const c=document.createElement('canvas'); c.width=c.height=256; const g=c.getContext('2d'), im=g.createImageData&&g.createImageData(256,256); if(im&&im.data) { for(let y=0;y<256;y++) for(let x=0;x<256;x++){ const dx=(x-127.5)/127.5, dy=(y-127.5)/127.5, d=Math.hypot(dx,dy), a=Math.atan2(dy,dx), k=(y*256+x)*4; const bl=Math.pow(.5+.5*Math.cos(a*3+d*1.2),5); const tip=d>.87&&d<.985; im.data[k]=tip?242:150; im.data[k+1]=tip?181:158; im.data[k+2]=tip?40:164; im.data[k+3]=d>.985?0:(tip?26:22)+bl*(tip?70:60); } g.putImageData(im,0,0); } DISCT=new THREE.CanvasTexture(c); DISCT.encoding=THREE.sRGBEncoding; return DISCT; }

/* pintura com vida: brilho irregular, alumínio exposto que reflete o céu e fuligem fosca (lê o próprio desenho; 1 programa para todos) */
function paintWear(m){ m.customProgramCacheKey=()=>'lataria'; m.onBeforeCompile=s=>{ s.uniforms.tGr={value:grimeTex()}; s.fragmentShader='uniform sampler2D tGr;\n'+s.fragmentShader.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n { vec3 c=diffuseColor.rgb; float mx=max(c.r,max(c.g,c.b)), mn=min(c.r,min(c.g,c.b)), g=texture2D(tGr,vUv*vec2(3.,2.)).r*.55+texture2D(tGr,vUv*vec2(9.,5.)).r*.45, al=smoothstep(.06,.25,mn)*(1.-smoothstep(.38,.48,mn)), so=1.-smoothstep(.008,.045,mx); diffuseColor.rgb*=.45+g*.78; roughnessFactor=clamp(mix(mix(roughnessFactor+(.70-g)*1.1,.32,al),.92,so),.2,1.); metalnessFactor=mix(mix(metalnessFactor,.8,al),0.,so); }'); }; return m; }
function buildParts(cols){
  const parts={}, team=cols===TEAMCOL.A?'A':'D';
  function mk(name,pivot,mount){ const d=PART_DEFS[name]; const g=new THREE.Group(); g.name=name; const p={name,label:d.label,max:d.hp,hp:d.hp,alive:true,group:g,mats:[],spheres:[],pivot:new V3(pivot[0],pivot[1],pivot[2]),mount:new V3(mount[0],mount[1],mount[2]),a1:0,a2:0,col:new THREE.Color(cols.body)}; parts[name]=p; return p; }
  function put(p,geo,m,x,y,z,cast){ const mesh=new THREE.Mesh(geo,m); mesh.position.set(x||0,y||0,z||0); mesh.castShadow=cast!==false; mesh.receiveShadow=true; p.group.add(mesh); return mesh; }
  function skin(p,k,o){ const m=paintWear(new THREE.MeshStandardMaterial(Object.assign({color:team==='A'?0xdcdcdc:0xffffff,map:panelTex(k,false,team),roughness:.60,metalness:.10},o||{}))); p.mats.push({m,base:m.color.clone(),dark:true,panel:{k,team}}); return m; }
  function metal(p,o){ const m=new THREE.MeshStandardMaterial(Object.assign({color:0xffffff,vertexColors:true,roughness:.45,metalness:.45},o||{})); p.mats.push({m,base:m.color.clone(),dark:false,panel:null}); return m; }
  const sph=(p,x,y,z,r)=>p.spheres.push({c:new V3(x,y,z),r:r});
  let p=mk('body',[0,0,.6],[0,0,.6]);
  put(p,G.body,skin(p,'fuse',{side:THREE.DoubleSide})); put(p,G.bodyDet,metal(p));
  p.stumps={}; const stump=(key,sx,sy,sz,x,y,z)=>{ const m=new THREE.MeshStandardMaterial({color:0x2b2623,roughness:.9,metalness:.2,flatShading:true,emissive:0xff4a10,emissiveIntensity:1.4}); p.mats.push({m,base:m.color.clone(),dark:false}); const e=put(p,G.stump,m,x,y,z); e.scale.set(sx,sy,sz); e.visible=false; p.stumps[key]=e; };
  stump('wingL',.42,.32,.9,-.88,-.2,-.25); stump('wingR',.42,.32,.9,.88,-.2,-.25); stump('tail',.38,.42,.4,0,.25,3.05); stump('engine',.86,.86,.3,0,0,-2.42);
  sph(p,0,0,-1.4,1.15); sph(p,0,0,.6,1.1); sph(p,0,0,2.5,.95);
  { const gr=new THREE.Group(); const gm=new THREE.Mesh(G.gear,GEAR_M||(GEAR_M=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.4}))); gm.castShadow=true; gr.add(gm); gr.visible=false; p.group.add(gr); p.gear=gr; }

  p=mk('engine',[0,0,-3.2],[0,0,-2.9]);
  put(p,G.cowl,skin(p,'cowl',{side:THREE.DoubleSide,roughness:.34})); const em=metal(p,{metalness:.6}); put(p,G.radial,em,0,0,0,false);
  const prop=new THREE.Group(); prop.position.set(0,0,-3.98); p.group.add(prop); p.prop=prop; p.blades=put({group:prop},G.prop,metal(p,{roughness:.35}));
  const spinM=put({group:prop},G.spinner,new THREE.MeshStandardMaterial({color:team==='A'?0xf0e6d2:0xc9cfd4,roughness:.25,metalness:.7})); p.subs={spinner:spinM,stacks:[]};
  const sm=metal(p,{emissive:0xff5010,emissiveIntensity:.10}); [-1,1].forEach(s=>{ const m=put(p,G.stack,sm,s*.985,-.28,-2.22); m.rotation.y=s*.12; p.subs.stacks.push(m); });
  const disc=new THREE.Mesh(G.disc,DISC_M||(DISC_M=new THREE.MeshBasicMaterial({map:discTex(),transparent:true,opacity:.75,side:THREE.DoubleSide,depthWrite:false}))); prop.add(disc); p.disc=disc;
  sph(p,0,0,-3.25,1.25);

  p=mk('cockpit',[0,1.25,-.3],[0,1.25,-.3]);
  put(p,G.cpFrame,metal(p,{roughness:.6,metalness:.2}));
  const gl=GLASS_M||(GLASS_M=new THREE.MeshStandardMaterial({color:0x9fc4d8,roughness:.05,metalness:.0,transparent:true,opacity:.20,side:THREE.DoubleSide,depthWrite:false}));
  put(p,G.dash,DASHM||(DASHM=new THREE.MeshStandardMaterial({map:dialTex(),roughness:.45,emissive:0xffffff,emissiveMap:dialTex(),emissiveIntensity:.22})),0,0,0,false);
  p.needles=[-.2,0,.2].map(o=>{ const n=put(p,G.needle,NEEDM||(NEEDM=new THREE.MeshBasicMaterial({color:0xffb52e})),o,.95,-.738,false); return n; });
  put(p,G.wind,gl,0,0,0,false); const cn=put(p,G.canopy,gl,0,0,0,false); p.subs={canopy:cn}; p.pilot=[]; sph(p,0,1.35,-.3,.9);

  [['wingL',-1,G.wingL,G.tipL,0xff3030],['wingR',1,G.wingR,G.tipR,0x30ff60]].forEach(w=>{ const s=w[1]; p=mk(w[0],[s*3,-.2,-.2],[s*.9,-.2,-.1]);
    const wm=skin(p,'wing',{side:THREE.DoubleSide}); put(p,w[2],wm); const tip=put(p,w[3],wm); const det=metal(p); const ba=put(p,eqGeo('mg0'),det,s*2.45,-.13,-1.10);
    const nm=new THREE.MeshStandardMaterial({color:w[4],emissive:w[4],emissiveIntensity:3}); const nv=put(p,G.nav,nm,s*5.72,.02,-.55,false); tip.userData.nav=nv; p.subs={tip,barrel:ba};
    sph(p,s*1.6,-.2,-.1,1.0); sph(p,s*3.0,-.2,-.1,1.0); sph(p,s*4.4,-.1,-.05,.95); });

  p=mk('tail',[0,.5,3.4],[0,.3,3.0]); const tm=skin(p,'tail',{side:THREE.DoubleSide});
  put(p,G.fin,tm); p.subs={stabR:put(p,G.stabR,tm),stabL:put(p,G.stabL,tm)};
  sph(p,0,1.0,3.5,.95); sph(p,0,.2,3.6,.7); sph(p,1.2,.35,3.5,.8); sph(p,-1.2,.35,3.5,.8);
  Object.keys(parts).forEach(k=>{ const q=parts[k]; q.group.children.forEach(ch=>ch.position.sub(q.pivot)); q.group.position.copy(q.pivot); });
  return parts;
}
let DASHM=null, NEEDM=null, DIALT=null;
G.dash=new THREE.PlaneGeometry(.64,.22).translate(0,.95,-.7445); G.needle=new THREE.BoxGeometry(.007,.056,.002).translate(0,.022,0);
function dialTex(){ if(DIALT) return DIALT; const c=document.createElement('canvas'); c.width=768; c.height=264; const g=c.getContext('2d'); g.fillStyle='#17191c'; g.fillRect(0,0,768,264); g.fillStyle='#24272b'; for(let i=0;i<60;i++) g.fillRect(i*13,0,1,264);
  [['km/h',0,8,'0'],['alt',4,10,''],['rpm',2,6,'']].forEach((d,i)=>{ const x=144+i*240,y=132,r=98; g.fillStyle='#0b0c0e'; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); g.lineWidth=9; g.strokeStyle='#6d747b'; g.beginPath(); g.arc(x,y,r-3,0,7); g.stroke(); g.fillStyle='#e9eedd'; g.strokeStyle='#e9eedd';
    for(let k=0;k<=24;k++){ const a=(-225+k/24*270)*Math.PI/180, b=k%4===0; g.lineWidth=b?6:2.5; g.beginPath(); g.moveTo(x+Math.cos(a)*(r-12),y+Math.sin(a)*(r-12)); g.lineTo(x+Math.cos(a)*(r-(b?32:24)),y+Math.sin(a)*(r-(b?32:24))); g.stroke(); if(b){ g.font='bold 20px Arial'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(String(k/4),x+Math.cos(a)*(r-46),y+Math.sin(a)*(r-46)); } }
    g.lineWidth=6; g.strokeStyle='#e2452f'; g.beginPath(); g.arc(x,y,r-13,.45,.78); g.stroke(); g.font='bold 18px Arial'; g.fillText(d[0],x,y+46); [[-108,-104],[108,-104],[-108,104],[108,104]].forEach(q=>{ g.fillStyle='#4a5057'; g.beginPath(); g.arc(x+q[0],y+q[1],7,0,7); g.fill(); g.fillStyle='#e9eedd'; }); });
  DIALT=new THREE.CanvasTexture(c); DIALT.encoding=THREE.sRGBEncoding; DIALT.anisotropy=8; return DIALT; }
let GEAR_M=null, DISC_M=null, GLASS_M=null;

