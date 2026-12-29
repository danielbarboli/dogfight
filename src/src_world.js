/* ================= fusão de malhas estáticas (menos chamadas de desenho) ================= */
function bake(root,keep){
  const P=[],N=[],C=[],rm=[];
  (function walk(o,pm){
    const ch=o.children.slice();
    for(let i=0;i<ch.length;i++){ const c=ch[i]; if(keep&&keep.indexOf(c)>=0) continue;
      c.updateMatrix(); const m=new THREE.Matrix4().multiplyMatrices(pm,c.matrix);
      const mt=c.material;
      if(c.isMesh&&!c.isInstancedMesh&&c.visible&&mt&&mt.type==='MeshStandardMaterial'&&!mt.map&&!mt.transparent&&!mt.vertexColors&&!mt.userData.nobake&&c.geometry&&c.geometry.attributes&&c.geometry.attributes.position){
        const g=c.geometry.index?c.geometry.toNonIndexed():c.geometry.clone(); g.applyMatrix4(m); if(!g.attributes.normal) g.computeVertexNormals();
        const p=g.attributes.position.array, n=g.attributes.normal.array, cl=mt.color, em=mt.emissive||{r:0,g:0,b:0}, ei=mt.emissiveIntensity||0;
        for(let k=0;k<p.length;k+=3){ P.push(p[k],p[k+1],p[k+2]); N.push(n[k],n[k+1],n[k+2]); C.push(Math.min(1,cl.r+em.r*ei),Math.min(1,cl.g+em.g*ei),Math.min(1,cl.b+em.b*ei)); }
        rm.push(c); g.dispose();
      }
      walk(c,m);
    }
  })(root,new THREE.Matrix4());
  rm.forEach(c=>{ if(c.parent) c.parent.remove(c); });
  if(!P.length) return null;
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); geo.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  const mesh=new THREE.Mesh(geo,BAKE_MAT); mesh.castShadow=true; mesh.receiveShadow=true; root.add(mesh); return mesh;
}
const BAKE_MAT=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,metalness:.12});

/* ================= bonequinhos (moradores e tripulação) ================= */
let PG=null, PM=null;
function personKit(){
  if(PG) return;
  PG={body:new THREE.CylinderGeometry(.42,.5,1.3,8), head:new THREE.SphereGeometry(.5,12,10), eye:new THREE.SphereGeometry(.08,6,5), leg:new THREE.BoxGeometry(.7,.9,.38),
    skirt:new THREE.ConeGeometry(.78,1.15,10), arm:new THREE.BoxGeometry(.2,1.0,.2).translate(0,-.45,0), hand:new THREE.SphereGeometry(.15,6,5).translate(0,-1.02,0),
    hair:new THREE.SphereGeometry(.54,12,8,0,Math.PI*2,0,Math.PI*.55), brim:new THREE.CylinderGeometry(1,1,.06,14), crown:new THREE.CylinderGeometry(.42,.5,.42,12),
    visor:new THREE.BoxGeometry(.55,.06,.5), shoe:new THREE.BoxGeometry(.3,.16,.5), mouth:new THREE.BoxGeometry(.22,.05,.04)};
  const M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.8});
  PM={skin:[0xf1c27d,0xc68642,0x8d5524,0xe0ac69,0xffdbac].map(M), shirts:[0xe63946,0x1d3557,0xffb703,0x2a9d8f,0x8338ec,0xfb5607,0xffffff,0x06d6a0,0xff70a6].map(M),
    pants:[0x2b2d42,0x3d5a80,0x6b4f3a,0x264653].map(M), skirts:[0xd62828,0x7209b7,0xf77f00,0x1982c4].map(M), hair:[0x2b1d0e,0x5a3a22,0x111111,0xd9b26f,0x8a3b12,0xbbbbbb].map(M),
    hat:[0xe3c16f,0xe63946,0x1d3557,0xffffff].map(M), eye:M(0x111111), shoe:M(0x222222)};
}
function makePerson(r,shirt){
  personKit(); const g=PG, M=PM, p=new THREE.Group();
  const sm=shirt||M.shirts[Math.floor(r()*M.shirts.length)], sk=M.skin[Math.floor(r()*M.skin.length)];
  if(!shirt&&r()<.35){ const s=new THREE.Mesh(g.skirt,M.skirts[Math.floor(r()*M.skirts.length)]); s.position.y=.82; p.add(s); }
  else { const l=new THREE.Mesh(g.leg,M.pants[Math.floor(r()*M.pants.length)]); l.position.y=.45; p.add(l); }
  const s1=new THREE.Mesh(g.shoe,M.shoe); s1.position.set(-.2,.08,.06); p.add(s1); const s2=s1.clone(); s2.position.x=.2; p.add(s2);
  const b=new THREE.Mesh(g.body,sm); b.position.y=1.55; b.castShadow=true; p.add(b);
  const h=new THREE.Mesh(g.head,sk); h.position.y=2.65; p.add(h);
  const e1=new THREE.Mesh(g.eye,M.eye); e1.position.set(-.18,2.74,.45); p.add(e1); const e2=e1.clone(); e2.position.x=.18; p.add(e2);
  const mo=new THREE.Mesh(g.mouth,M.eye); mo.position.set(0,2.47,.48); p.add(mo);
  const hr=r();
  if(hr<.22){ const hm=M.hat[0]; const br=new THREE.Mesh(g.brim,hm); br.position.y=3.0; p.add(br); const cr=new THREE.Mesh(g.crown,hm); cr.position.y=3.22; p.add(cr); }
  else if(hr<.42){ const hm=M.hat[1+Math.floor(r()*3)]; const cp=new THREE.Mesh(g.hair,hm); cp.position.y=2.68; p.add(cp); const vi=new THREE.Mesh(g.visor,hm); vi.position.set(0,2.92,.5); p.add(vi); }
  else { const hm=new THREE.Mesh(g.hair,M.hair[Math.floor(r()*M.hair.length)]); hm.position.y=2.7; hm.rotation.x=-.25; p.add(hm); }
  const aL=new THREE.Group(); aL.position.set(-.56,2.1,0); aL.add(new THREE.Mesh(g.arm,sm)); aL.add(new THREE.Mesh(g.hand,sk)); p.add(aL);
  const aR=new THREE.Group(); aR.position.set(.56,2.1,0); aR.add(new THREE.Mesh(g.arm,sm)); aR.add(new THREE.Mesh(g.hand,sk)); p.add(aR);
  bake(p,[aL,aR]); bake(aL); bake(aR);
  p.scale.setScalar(2.4); return {g:p,aL,aR,mouth:mo};
}

/* ================= bases: porta-aviões com convés de pouso ================= */
const BASES={};
function deckTex(team){
  const W=512,H=4096, c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'), r=mulberry(team==='A'?5:9), mz=z=>(z+328)/436*H, mx=v=>(v+29)/58*W; // metros do convés -> pixels
  x.fillStyle='#4b5157'; x.fillRect(0,0,W,H);
  for(let y=0;y<H;y+=11){ x.fillStyle='rgba('+(r()<.5?'255,255,255,':'0,0,0,')+(r()*.06).toFixed(3)+')'; x.fillRect(0,y,W,11); x.fillStyle='rgba(0,0,0,.16)'; x.fillRect(0,y,W,1); }
  for(let i=0;i<2600;i++){ x.fillStyle='rgba('+(r()<.5?'235,240,245,':'10,12,14,')+(r()*.07).toFixed(3)+')'; x.fillRect(r()*W,r()*H,2+r()*26,1+r()*3); }
  for(let i=0;i<90;i++){ const X=r()*W,Y=r()*H,q=20+r()*90,g=x.createRadialGradient(X,Y,1,X,Y,q); g.addColorStop(0,'rgba(12,13,15,'+(.08+r()*.16).toFixed(2)+')'); g.addColorStop(1,'rgba(12,13,15,0)'); x.fillStyle=g; x.fillRect(X-q,Y-q,q*2,q*2); }
  // marcas de pneu na zona de toque
  for(let i=0;i<70;i++){ const X=mx((r()-.5)*15+(r()<.5?-2.5:2.5)), Y=mz(20+r()*70); x.strokeStyle='rgba(10,10,11,'+(.15+r()*.3).toFixed(2)+')'; x.lineWidth=2+r()*3; x.beginPath(); x.moveTo(X,Y); x.lineTo(X+(r()-.5)*8,Y-80-r()*420); x.stroke(); }
  const wt='rgba(238,238,230,.88)', yl='rgba(236,184,44,.9)';
  x.fillStyle=wt; x.fillRect(mx(-14),mz(-322),4,mz(104)-mz(-322)); x.fillRect(mx(14)-4,mz(-322),4,mz(104)-mz(-322)); for(let z=-300;z<96;z+=14) x.fillRect(mx(0)-3,mz(z),6,mz(z+8)-mz(z));
  for(let k=0;k<9;k++) x.fillRect(mx(-12.6+k*2.9),mz(80),mx(-11.1)-mx(-12.6),mz(102)-mz(80));
  x.fillStyle=yl; for(let z=-326;z<106;z+=6){ x.fillRect(mx(-28.4),mz(z),5,mz(3)-mz(0)); x.fillRect(mx(28.4)-5,mz(z),5,mz(3)-mz(0)); } x.fillRect(mx(-28),mz(-327),W*.965,9); x.fillRect(mx(-28),mz(106),W*.965,9);
  // elevadores e trilhos de catapulta
  x.strokeStyle='rgba(8,9,11,.8)'; x.lineWidth=4; [[-9,-20,18,22],[-9,-205,18,22]].forEach(e=>{ x.strokeRect(mx(e[0]),mz(e[1]),mx(e[0]+e[2])-mx(e[0]),mz(e[1]+e[3])-mz(e[1])); }); [-7,7].forEach(q=>{ x.fillStyle='rgba(8,9,11,.8)'; x.fillRect(mx(q)-3,mz(-322),6,mz(-240)-mz(-322)); x.fillStyle='rgba(200,206,212,.5)'; x.fillRect(mx(q)-1,mz(-322),2,mz(-240)-mz(-322)); });
  x.fillStyle='rgba(8,9,11,.7)'; for(let k=0;k<5;k++) x.fillRect(mx(-22),mz(30+k*11),mx(22)-mx(-22),3);
  // número grande na proa e na popa
  x.save(); x.translate(mx(0),mz(-286)); x.scale(1,.98*(H/436)/(W/58)); x.fillStyle=wt; x.font='900 190px Arial'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(team==='A'?'13':'87',0,0); x.restore();
  x.save(); x.translate(mx(0),mz(-160)); x.scale(1,(H/436)/(W/58)); insig(x,0,0,58,team); x.restore();
  const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=renderer.capabilities.getMaxAnisotropy(); return t;
}
function hullTex(team){ const W=2048,H=256,c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'), r=mulberry(77); x.fillStyle='#6d7a85'; x.fillRect(0,0,W,H);
  for(let i=0;i<34;i++) for(let j=0;j<6;j++){ x.fillStyle='rgba('+(r()<.5?'255,255,255,':'0,0,0,')+(r()*.07).toFixed(3)+')'; x.fillRect(i*61,j*43,61,43); } x.fillStyle='rgba(0,0,0,.22)'; for(let i=0;i<34;i++) x.fillRect(i*61,0,1.5,H); for(let j=0;j<6;j++) x.fillRect(0,j*43,W,1.5);
  for(let i=0;i<120;i++){ const X=r()*W,Y=r()*H*.6,l=20+r()*90,g=x.createLinearGradient(0,Y,0,Y+l); g.addColorStop(0,'rgba(112,62,34,'+(.12+r()*.3).toFixed(2)+')'); g.addColorStop(1,'rgba(112,62,34,0)'); x.fillStyle=g; x.fillRect(X,Y,1.5+r()*5,l); }
  x.fillStyle='rgba(10,13,16,.92)'; for(let i=0;i<13;i++) if(i%4!==3) x.fillRect(150+i*122,18,84,34); x.fillStyle='rgba(14,18,22,.9)'; for(let k=0;k<2;k++) for(let i=0;i<110;i++){ if(r()<.2) continue; x.beginPath(); x.arc(60+i*17.5,86+k*28,2.6,0,7); x.fill(); }
  const w=x.createLinearGradient(0,H*.60,0,H*.70); w.addColorStop(0,'rgba(20,22,24,0)'); w.addColorStop(1,'rgba(20,22,24,.9)'); x.fillStyle=w; x.fillRect(0,H*.6,W,H*.1); x.fillStyle='#1c1f22'; x.fillRect(0,H*.69,W,H*.05); x.fillStyle='#6b2a22'; x.fillRect(0,H*.74,W,H*.26);
  const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=8; return t; }
function buildBase(team,pos){
  const toC=new V3(CITY.x-pos.x,0,CITY.z-pos.z).normalize();
  const g=new THREE.Group(); g.position.copy(pos); g.rotation.y=Math.atan2(-toC.x,-toC.z);   // proa para as ilhas: decola já de frente para a batalha
  const gray=new THREE.MeshStandardMaterial({color:0x6d7a85,roughness:.7,metalness:.25}), dark=new THREE.MeshStandardMaterial({color:0x2c3036,roughness:.8,metalness:.3});
  const add=(geo,mat,x,y,z)=>{ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; g.add(m); return m; };
  { const rows=[], n=40; for(let i=0;i<=n;i++){ const u=i/n, z=108-u*452, b=clamp((u-.66)/.34,0,1), st=clamp(1-u/.05,0,1), hw=(26.5-3*st)*(1-Math.pow(b,2.2)*.80), ww=(21-5*st)*(1-Math.pow(b,1.35)*.985), rk=b*b*7, R=[]; const P5=[[1,10.2,0],[.98,7,.1],[.92,3,.45],[.86,0,.8],[.80,-4,1],[.55,-9,1]]; const q=k=>{ const w=P5[k], W=hw+(ww-hw)*w[2]; return [W*w[0],w[1],z+rk*w[2]]; }; for(let k=0;k<6;k++){ const v=q(k); R.push([-v[0],v[1],v[2]]); } for(let k=5;k>=0;k--) R.push(q(k)); rows.push(R); }
    const hg=loft(rows,false,(v,i)=>[i,clamp((v[1]+9)/19.2,0,1)]), ix=hg.index.array; for(let i=0;i<ix.length;i+=3){ const t=ix[i]; ix[i]=ix[i+1]; ix[i+1]=t; } hg.computeVertexNormals(); add(hg,new THREE.MeshStandardMaterial({map:hullTex(team),roughness:.65,metalness:.2,side:THREE.DoubleSide}),0,0,0); add(new THREE.BoxGeometry(46,18,.6),gray,0,1.2,107.8); }
  { const dt=deckTex(team), dm=new THREE.MeshStandardMaterial({map:dt,roughness:.82,metalness:.1}), sm=new THREE.MeshStandardMaterial({color:0x3e454c,roughness:.8}); add(new THREE.BoxGeometry(58,2,436),[sm,sm,dm,sm,sm,sm],0,11,-110); }
  const D=[], C1=0x6d7a85, C2=0x59646e, C3=0x2b3036, C4=0x8b98a3, TC=team==='A'?0xa3261e:0x24466f, B=(w,h,d,x,y,z,c,a,b,e)=>D.push(vbox(w,h,d,x,y,z,c,a,b,e)), Y=(r0,r1,l,x,y,z,c,ax,sg)=>D.push(vcyl(r0,r1,l,sg||12,ax||'y',x,y,z,c));
  // passarelas, redes e nichos de artilharia nas bordas
  [-1,1].forEach(s=>{ for(let k=0;k<11;k++){ const z=88-k*37; if(s>0&&z<58&&z>2) continue; B(5,.6,20,s*30.4,9.6,z,C2); for(let q=0;q<6;q++) B(.14,1.5,.14,s*32.8,10.6,z-9+q*3.6,C3); B(.1,.1,20,s*32.8,11.3,z,C3); D.push(vrod([s*28,3,z],[s*32,9.4,z],.4,C2),vrod([s*28,3,z-8],[s*32,9.4,z-8],.4,C2));
      if(k%2){ Y(1.7,1.9,1.1,s*31,10.4,z,C1); D.push(vpaint(new THREE.SphereGeometry(1.4,12,8,0,6.3,0,1.6).translate(s*31,10.9,z),C4)); [-.45,.45].forEach(o=>D.push(vrod([s*31,11.6,z+o],[s*36.2,14.2,z+o*1.2],.15,C3))); } else { B(1.5,1.2,2.4,s*30.6,10.5,z,0x8a5a2c); B(1.3,1.3,1.3,s*30.6,10.6,z+3.6,0x55613f); } } });
  // ilha de comando
  const ix=24; B(9.5,9,46,ix,16.5,30,C1); B(8.6,6.5,30,ix,24,26,C1); B(10.4,.7,33,ix,27.5,26,C2); B(8,6,20,ix,30.8,22,C1); B(11,.7,23,ix,34,22,C2); B(6.4,4.6,11,ix,36.6,20,C1); B(7.6,.6,13,ix,39.2,20,C2);
  for(let q=0;q<11;q++){ B(8.2,1.7,1.5,ix,31.9,13+q*1.82,0x101a22); } for(let q=0;q<7;q++) B(6.6,1.5,1.0,ix,37.3,15.4+q*1.5,0x101a22); for(let q=0;q<14;q++) for(let w=0;w<2;w++) B(9.7,.7,.7,ix,15+w*4,10+q*3,0x141c22); for(let q=0;q<6;q++) B(1.0,1.6,.15,ix-3.6+q*1.45,31.9,11.95,0x101a22);
  [[4.9,33],[5.3,23]].forEach((f,l)=>{ for(let q=0;q<Math.round(f[1]/2);q++) [-1,1].forEach(s=>B(.1,1.1,.1,ix+s*f[0],l?34.9:28.4,(l?22:26)-f[1]/2+q*2+1,C4)); [-1,1].forEach(s=>B(.1,.1,f[1],ix+s*f[0],l?35.4:28.9,l?22:26,C4)); });
  B(7.4,13,13,ix,29,43,C2,-.08); B(6.2,1.6,11,ix,36,43.6,0x15181b,-.08); [-3,0,3].forEach(o=>Y(1.1,1.2,3,ix,37,43.6+o,0x0d0f11));                     // chaminé
  [[-1.5,-1.5],[1.5,-1.5],[-1.5,1.5],[1.5,1.5]].forEach(o=>D.push(vrod([ix+o[0],39,20+o[1]],[ix+o[0]*.3,57,20+o[1]*.3],.20,C3))); for(let q=0;q<7;q++){ const h=41+q*2.3,w=1.5*(1-.7*(h-39)/18); B(w*2,.14,.14,ix,h,20-w,C3); B(w*2,.14,.14,ix,h,20+w,C3); B(.14,.14,w*2,ix-w,h,20,C3); B(.14,.14,w*2,ix+w,h,20,C3); }
  Y(.16,.16,9,ix,61,20,C3); B(10,.2,.2,ix,56,20,C3); B(5,.3,5,ix,50,20,C2); D.push(vpaint(new THREE.SphereGeometry(1.8,16,12).translate(ix,53,20),0xe6e9ea),vpaint(new THREE.SphereGeometry(1.5,16,12).translate(ix-2.5,41,29),0xe6e9ea)); B(.14,6,.14,ix+2.6,42,31,C3); D.push(vpaint(new THREE.TorusGeometry(2.2,.2,6,18,3.4).rotateZ(1.4).translate(ix-3.2,42,14),C4));
  B(4.6,3,.12,ix+2.4,58.6,20,TC,0,.2); B(1.6,1.1,.14,ix+2.4,58.6,20,0xf3efe4,0,.2);
  B(9.7,2.2,46.2,ix,19.8,30,TC);                                                                                                                        // faixa do time
  // guindaste, tratores e carrinhos de bomba no convés
  Y(1.2,1.4,5,-25,14.5,-40,C1); D.push(vrod([-25,17,-40],[-25,24,-58],.45,0xd9a628),vrod([-25,16,-39],[-25,24,-58],.15,C3)); [[-26,-20],[26,-14],[20,-196]].forEach((q,k)=>{ B(2.4,1.2,4,q[0],13,q[1],0xd9a628); B(1.5,1,1.2,q[0],14,q[1]+1.1,0x2a2d30); [-1,1].forEach(s=>[-1.2,1.2].forEach(w=>Y(.55,.55,.4,q[0]+s*1.2,12.55,q[1]+w,0x111111,'x'))); for(let b=0;b<3;b++) Y(.36,.36,2.4,q[0]-1+b,12.9,q[1]+5,0x55613f,'z',10); });
  { const m=new THREE.Mesh(vmerge(D),grimeMat(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.22}),.8)); m.castShadow=m.receiveShadow=true; g.add(m); m.userData.keep=1; }
  const rad=add(new THREE.BoxGeometry(9,1.6,.5),dark,ix,47.8,20); g.userData.radar=rad;
  { const cv=document.createElement('canvas'); cv.width=cv.height=128; const x=cv.getContext('2d'); x.fillStyle='#f4f1ea'; x.font='900 104px Arial'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(team==='A'?'13':'87',64,70); const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding; const nm=new THREE.MeshBasicMaterial({map:t,transparent:true,color:0xcfd4d8}); [-1,1].forEach(s=>{ const n=new THREE.Mesh(new THREE.PlaneGeometry(7,7),nm); n.position.set(ix+s*4.42,24.2,30); n.rotation.y=s*Math.PI/2; g.add(n); }); }
  // luzes do convés, faixa de toque e boias de aproximação (instanciadas)
  const lg=new THREE.SphereGeometry(.13,10,6,0,Math.PI*2,0,Math.PI/2), M4=new THREE.Matrix4(), qI=new Q(), sI=new V3(1,1,1), pI=new V3();
  const edge=new THREE.InstancedMesh(lg,new THREE.MeshBasicMaterial({color:0xfff2b8,fog:false}),88);
  for(let i=0;i<44;i++){ edge.setMatrixAt(i*2,M4.compose(pI.set(-28.6,12.22,106-i*10),qI,sI)); edge.setMatrixAt(i*2+1,M4.compose(pI.set(28.6,12.22,106-i*10),qI,sI)); } g.add(edge);
  const tdz=new THREE.InstancedMesh(lg,new THREE.MeshBasicMaterial({color:0x3dff7a,fog:false}),14);
  for(let i=0;i<7;i++){ tdz.setMatrixAt(i*2,M4.compose(pI.set(-21+i*7,12.22,107.5),qI,sI)); tdz.setMatrixAt(i*2+1,M4.compose(pI.set(-21+i*7,12.22,40),qI,sI)); } g.add(tdz);
  const buoy=new THREE.InstancedMesh(vmerge([vpaint(new THREE.CylinderGeometry(1.5,1.7,.8,16).translate(0,-1.2,0),0xe0662a),vpaint(new THREE.CylinderGeometry(.35,1.05,2.4,14).translate(0,.4,0),0xf2f0ea),vpaint(new THREE.CylinderGeometry(.62,.80,.7,14).translate(0,.3,0),0xe0662a),vpaint(new THREE.SphereGeometry(.42,12,8).translate(0,1.9,0),0xffd23a)]),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55}),24);
  for(let i=0;i<8;i++){ const z=150+i*110; buoy.setMatrixAt(i*3,M4.compose(pI.set(0,1.5,z),qI,sI)); buoy.setMatrixAt(i*3+1,M4.compose(pI.set(-26,1.5,z),qI,sI)); buoy.setMatrixAt(i*3+2,M4.compose(pI.set(26,1.5,z),qI,sI)); } g.add(buoy);
  // espelho de pouso (meatball): antes era só uma caixa + bola laranja boiando em x=-31,y=15, sem apoio nenhum
  // (o "botão amarelo flutuando"). Agora fica numa plataforma presa na borda do convés, apoiada de verdade.
  add(new THREE.BoxGeometry(6,.4,5),gray,-30,11.9,60);                 // plataforma saindo da borda, no nível do convés
  add(new THREE.BoxGeometry(.5,3,.5),dark,-29.2,13.9,58); add(new THREE.BoxGeometry(.5,3,.5),dark,-29.2,13.9,62); // pernas de apoio
  const lens=add(new THREE.BoxGeometry(3,3,1),dark,-31,14,60);         // caixa do espelho, assentada na plataforma
  const ball=new THREE.Mesh(new THREE.SphereGeometry(.5,14,10),new THREE.MeshBasicMaterial({color:0xffa020,fog:false})); ball.position.set(-31,14,60.7); g.add(ball);
  [-2,2].forEach(dz=>{ const dl=new THREE.Mesh(new THREE.SphereGeometry(.2,8,6),new THREE.MeshBasicMaterial({color:0x3dff7a,fog:false})); dl.position.set(-31,14,60.7+dz); g.add(dl); }); // luzes verdes de referência ao lado
  scene.add(g); g.updateMatrixWorld(true);
  const L=v=>g.localToWorld(v), o=L(new V3());
  const dir=L(new V3(0,0,-1)).sub(o).normalize(), side=L(new V3(1,0,0)).sub(o).normalize();
  const deckY=pos.y+12.2;
  wakes[team==='A'?0:1].set(pos.x,pos.z,dir.x,dir.z);
  BASES[team]={g,pos:pos.clone(),deckY,dir,side,td:L(new V3(0,12.2,74)),tdP:L(new V3(0,12.2+1.85,74)),app:L(new V3(0,120,760)),qDeck:new Q().setFromAxisAngle(AY,Math.atan2(-dir.x,-dir.z)),crew:[],radar:rad};
}
buildBase('A',RED_BASE); buildBase('D',BLUE_BASE);

/* ================= a cidade e seus moradores ================= */
const CARS=[];
const cityG=h=>CITY.x+h.x<330?city.g2:city.g;
const city={g:new THREE.Group(),g2:new THREE.Group(),houses:[],people:[],alive:true,queue:[],burn:[]};
const PASTURE={x:195,z:175,r:52};
/* As casas pequenas eram caixa + telhado, com janela e porta só pintadas na textura: de perto a parede lia como adesivo.
   Aqui entra o relevo por cima do que a textura já desenha — as janelas estão em posição fixa (58 e 366 em x, 150 e 300 em y,
   de 512, com 88x104), então moldura, peitoril e veneziana caem exatamente sobre elas. Tudo numa malha só por casa,
   com cor por vértice, para o lote da cidade continuar fundindo e a demolição continuar levando junto. */
const HDM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:.05});
const HWIN=[[.199,.395],[.801,.395],[.199,.688],[.801,.688]];
function houseDetail(hg,w,h,dd,r){ const L=[], CRM=0xf6f0e2, PED=0xcfc6b4, WD=[0x2f7f86,0x3f6fa8,0x4d8a57,0xa8483a,0x8a6a42][Math.floor(r()*5)];
  const B=(sx,sy,sz,x,y,z,c)=>L.push(vbox(sx,sy,sz,x,y,z,c));
  const ww=.172, wh=.203, off=.055;
  const face=(ax,sgn,span,depth,full)=>{ /* ax 0 = parede virada para z, ax 1 = virada para x */
    const fw=span*ww, fh=h*wh;
    for(const [u,vt] of HWIN){ const a1=(u-.5)*span, y=(1-vt)*h, d=sgn*(depth/2+off);
      const put=(sw,sh,sd,da,dy,dd2,c)=>{ if(ax) B(sd,sh,sw,d+dd2*sgn,y+dy,a1+da,c); else B(sw,sh,sd,a1+da,y+dy,d+dd2*sgn,c); };
      put(fw+.42,.16,.12,0,fh/2+.16,0,CRM); put(fw+.42,.16,.12,0,-fh/2-.16,0,CRM);
      put(.16,fh+.3,.12,-(fw/2+.13),0,0,CRM); put(.16,fh+.3,.12,fw/2+.13,0,0,CRM);
      put(fw+.7,.14,.34,0,-fh/2-.3,.11,CRM);
      if(full){ put(.3,fh,.09,-(fw/2+.34),0,.05,WD); put(.3,fh,.09,fw/2+.34,0,.05,WD); } } };
  face(0,1,w,dd,true); face(0,-1,w,dd,false); face(1,1,dd,w,false); face(1,-1,dd,w,false);
  /* porta: a textura desenha um arco no centro, entre 0,105h e 0,43h */
  { const dz=dd/2+off, dh=h*.33, dy=h*.105+dh/2, dw=w*.205;
    B(dw+.34,.16,.14,0,dy+dh/2+.1,dz,CRM); B(.16,dh+.2,.14,-(dw/2+.12),dy,dz,CRM); B(.16,dh+.2,.14,dw/2+.12,dy,dz,CRM);
    B(dw+.9,.18,.8,0,h*.105-.09,dz-.3,PED); B(dw+1.1,.14,.7,0,dy+dh/2+.34,dz+.16,WD); }
  /* cornija sob o telhado e embasamento de pedra */
  B(w+.5,.3,dd+.5,0,h-.15,0,CRM); B(w+.34,.5,dd+.34,0,.25,0,PED);
  const m=new THREE.Mesh(vmerge(L),HDM); m.castShadow=m.receiveShadow=true; hg.add(m); }
let HRMT=null; /* só o vidro reflete: máscara de brilho igual para todas as casas */ function houseRM(){ if(HRMT) return HRMT; const c=document.createElement('canvas'); c.width=c.height=512; const x=c.getContext('2d'); x.fillStyle='rgb(0,225,0)'; x.fillRect(0,0,512,512); x.fillStyle='rgb(0,38,120)'; [[58,150],[366,150],[58,300],[366,300],[212,120]].forEach(q=>x.fillRect(q[0],q[1],88,104)); HRMT=new THREE.CanvasTexture(c); HRMT.wrapS=HRMT.wrapT=THREE.RepeatWrapping; HRMT.anisotropy=8; return HRMT; }
function houseTex(hex,variant){ // fachada mediterrânea: reboco claro, venezianas, floreiras, barrado de pedra
  const S=512,c=document.createElement('canvas'); c.width=c.height=S; const x=c.getContext('2d'), r=mulberry((hex+(variant||0)*104729)%99991);
  x.fillStyle='#'+hex.toString(16).padStart(6,'0'); x.fillRect(0,0,S,S);
  for(let i=0;i<70;i++){ const X=r()*S,Y=r()*S,q=20+r()*80,g=x.createRadialGradient(X,Y,1,X,Y,q), a=(.03+r()*.07).toFixed(3); g.addColorStop(0,r()<.5?'rgba(255,250,235,'+a+')':'rgba(120,80,50,'+a+')'); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g; x.fillRect(X-q,Y-q,q*2,q*2); }
  for(let i=0;i<3000;i++){ x.fillStyle=r()>.5?'rgba(255,255,255,.05)':'rgba(70,45,25,.05)'; x.fillRect(r()*S,r()*S,1+r()*3,1+r()*2); }
  const e=x.createLinearGradient(0,0,0,70); e.addColorStop(0,'rgba(60,35,25,.50)'); e.addColorStop(1,'rgba(60,35,25,0)'); x.fillStyle=e; x.fillRect(0,0,S,70);
  // pedra na base e nas quinas
  const st=(X,Y,w,h)=>{ const v=168+r()*50; x.fillStyle='rgb('+(v|0)+','+((v*.93)|0)+','+((v*.82)|0)+')'; x.fillRect(X+1,Y+1,w-2,h-2); x.fillStyle='rgba(255,255,255,.18)'; x.fillRect(X+1,Y+1,w-2,2); x.fillStyle='rgba(50,35,25,.35)'; x.fillRect(X+1,Y+h-3,w-2,2); };
  for(let q=0;q<3;q++) for(let X=-((q%2)*20);X<S;X+=42) st(X,S-54+q*18,42,18); for(let Y=0,k=0;Y<S-54;Y+=23,k++){ const w=k%2?26:16; st(0,Y,w,23); st(S-w,Y,w,23); }
  const sh=['#2f7f86','#3f6fa8','#4d8a57','#a8483a','#e9e4d6'][Math.floor(r()*5)];
  // porta em arco
  { x.fillStyle='#efe7d6'; x.beginPath(); x.moveTo(204,S-54); x.lineTo(204,318); x.arc(256,318,52,Math.PI,0); x.lineTo(308,S-54); x.fill(); x.fillStyle=sh==='#e9e4d6'?'#7a5236':sh; x.beginPath(); x.moveTo(214,S-54); x.lineTo(214,318); x.arc(256,318,42,Math.PI,0); x.lineTo(298,S-54); x.fill(); x.fillStyle='rgba(0,0,0,.25)'; for(let k=0;k<4;k++) x.fillRect(214+k*21,290,2,168); x.fillRect(214,372,84,3); x.fillStyle='#e6c25a'; x.fillRect(286,385,6,9); }
  // janelas
  [[58,150],[366,150],[58,300],[366,300],[212,120]].forEach((w,i)=>{ if(i===2) r(); const X=w[0],Y=w[1],W=88,H=104; x.fillStyle='#f6f0e2'; x.fillRect(X-9,Y-9,W+18,H+18); x.fillStyle='rgba(60,40,30,.35)'; x.fillRect(X-9,Y+H+9,W+18,4); const g=x.createLinearGradient(X,Y,X+W,Y+H); g.addColorStop(0,'#8fc3dc'); g.addColorStop(.45,'#2b4a5c'); g.addColorStop(1,'#16262f'); x.fillStyle=g; x.fillRect(X,Y,W,H); x.fillStyle='rgba(255,255,255,.30)'; x.beginPath(); x.moveTo(X+8,Y+H*.55); x.lineTo(X+W*.5,Y+4); x.lineTo(X+W*.68,Y+4); x.lineTo(X+8,Y+H*.8); x.fill(); x.fillStyle='#f6f0e2'; x.fillRect(X+W/2-3,Y,6,H); x.fillRect(X,Y+H*.42,W,5);
    if(i<4) [-1,1].forEach(s=>{ const sx=s<0?X-38:X+W+10; x.fillStyle=sh; x.fillRect(sx,Y-7,28,H+14); x.fillStyle='rgba(0,0,0,.22)'; for(let k=0;k<13;k++) x.fillRect(sx+4,Y+k*8.4-1,20,3); x.fillStyle='rgba(255,255,255,.18)'; x.fillRect(sx,Y-7,3,H+14); });
    if(r()<.6){ x.fillStyle='#8a5a3a'; x.fillRect(X-4,Y+H+2,W+8,13); for(let k=0;k<34;k++){ x.fillStyle=['#3f7d3a','#58a04a','#e2453f','#f08bb0','#ffd35a','#3f7d3a'][Math.floor(r()*6)]; x.beginPath(); x.arc(X+r()*W,Y+H-2+r()*13,3+r()*4,0,7); x.fill(); } } });
  const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=8; return t;
}
function roofTex(hex,variant){ // telha canal
  const S=256,c=document.createElement('canvas'); c.width=c.height=S; const x=c.getContext('2d'), r=mulberry((hex+(variant||0)*52361)%79999), R=(hex>>16)&255,G=(hex>>8)&255,B=hex&255;
  for(let j=0;j<8;j++) for(let i=0;i<12;i++){ const k=.80+r()*.38, X=i*S/12, Y=j*32, w=S/12, g=x.createLinearGradient(X,0,X+w,0), f=(m)=>'rgb('+Math.min(255,R*k*m|0)+','+Math.min(255,G*k*m|0)+','+Math.min(255,B*k*m|0)+')'; g.addColorStop(0,f(.50)); g.addColorStop(.35,f(1.18)); g.addColorStop(.65,f(1.0)); g.addColorStop(1,f(.45)); x.fillStyle=g; x.fillRect(X,Y,w+.5,32); x.fillStyle='rgba(40,15,8,.45)'; x.fillRect(X,Y+28,w,4); x.fillStyle='rgba(255,225,190,.20)'; x.fillRect(X+4,Y,w-8,3); }
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(1,1); t.encoding=THREE.sRGBEncoding; t.anisotropy=8; return t;
}
/* ================= CENTRO DA CIDADE: prédios altos nas avenidas (fachada com UV por andar + peças de verdade em volta) ================= */
const FLH=7, BLDS=[]; let BLDM=null;
function facadeTex(kind,seed){ // 4 vãos × 4 andares; devolve cor e mapa de rugosidade/metal (vidro reflete o céu)
  const S=1024, Q=S/4, c=document.createElement('canvas'), d=document.createElement('canvas'); c.width=c.height=d.width=d.height=S; const x=c.getContext('2d'), m=d.getContext('2d'), r=mulberry(seed);
  const wall=['#f4efe6','#dfe5e8','#efe2d2','#d9d2c8'][kind]; x.fillStyle=wall; x.fillRect(0,0,S,S); m.fillStyle='rgb(0,225,0)'; m.fillRect(0,0,S,S);
  for(let i=0;i<9000;i++){ x.fillStyle=r()>.5?'rgba(255,255,255,.05)':'rgba(60,45,30,.05)'; x.fillRect(r()*S,r()*S,1+r()*3,1+r()*2); }
  if(kind===3) for(let j=0;j<64;j++) for(let i=0;i<33;i++){ const v=r(); x.fillStyle='rgba('+(150+v*60|0)+','+(78+v*34|0)+','+(56+v*24|0)+',.92)'; x.fillRect(i*32-(j%2)*16+1,j*16+1,30,14); }
  const glass=(X,Y,W,H)=>{ const g=x.createLinearGradient(X,Y,X+W*.6,Y+H); const k=r(); g.addColorStop(0,k<.5?'#9cc6da':'#86b4cc'); g.addColorStop(.42,'#3a5c70'); g.addColorStop(1,'#1b2c38'); x.fillStyle=g; x.fillRect(X,Y,W,H);
    if(r()<.5){ x.fillStyle=['rgba(240,228,205,.72)','rgba(214,196,170,.66)','rgba(190,206,214,.6)'][Math.floor(r()*3)]; const w=W*(.16+r()*.22); x.fillRect(X,Y,w,H); x.fillRect(X+W-w,Y,w,H); for(let q=0;q<5;q++){ x.fillStyle='rgba(0,0,0,.10)'; x.fillRect(X+q*w/5,Y,2,H); x.fillRect(X+W-w+q*w/5,Y,2,H); } }
    if(r()<.22){ x.fillStyle='rgba(255,214,140,.55)'; x.fillRect(X,Y,W,H); } x.fillStyle='rgba(255,255,255,.20)'; x.beginPath(); x.moveTo(X+W*.08,Y+H*.7); x.lineTo(X+W*.5,Y); x.lineTo(X+W*.66,Y); x.lineTo(X+W*.08,Y+H*.95); x.fill(); m.fillStyle='rgb(0,38,120)'; m.fillRect(X,Y,W,H); };
  const frame=(X,Y,W,H,col,t)=>{ x.fillStyle='rgba(30,22,16,.35)'; x.fillRect(X-t,Y-t,W+t*2,t+5); x.strokeStyle=col; x.lineWidth=t; x.strokeRect(X-t/2,Y-t/2,W+t,H+t); };
  for(let j=0;j<4;j++) for(let i=0;i<4;i++){ const X=i*Q, Y=j*Q;
    if(kind===1){ // torre de vidro: pele contínua, montantes finos e faixa opaca entre andares
      glass(X+4,Y+30,Q-8,Q-34); x.fillStyle='#5f7482'; x.fillRect(X,Y,Q,28); x.fillStyle='rgba(255,255,255,.22)'; x.fillRect(X,Y,Q,4); x.fillStyle='#e7edf0'; [0,Q/2-3,Q-6].forEach(o=>x.fillRect(X+o,Y+28,6,Q-28)); x.fillRect(X,Y+Q*.62,Q,5); m.fillStyle='rgb(0,120,90)'; m.fillRect(X,Y,Q,28); }
    else if(kind===0){ // residencial: porta-janela larga e janela estreita, moldura branca
      frame(X+30,Y+66,118,Q-74,'#ffffff',9); glass(X+30,Y+66,118,Q-74); x.fillStyle='#fff'; x.fillRect(X+86,Y+66,6,Q-74); frame(X+182,Y+82,46,104,'#ffffff',8); glass(X+182,Y+82,46,104); x.fillStyle='rgba(70,50,35,.16)'; x.fillRect(X,Y,Q,10); if(r()<.3){ x.fillStyle='#e8eaec'; x.fillRect(X+184,Y+200,44,28); x.fillStyle='rgba(0,0,0,.35)'; for(let q=0;q<5;q++) x.fillRect(X+188,Y+205+q*4.4,36,2); } }
    else if(kind===2){ // art déco: pilastras, janelas verticais e peitoril desenhado
      x.fillStyle='rgba(255,255,255,.35)'; x.fillRect(X,Y,20,Q); x.fillStyle='rgba(60,40,25,.20)'; x.fillRect(X+20,Y,5,Q); [[48,78],[146,78]].forEach(w=>{ frame(X+w[0],Y+52,w[1],Q-104,'#8a5a42',6); glass(X+w[0],Y+52,w[1],Q-104); x.fillStyle='#8a5a42'; x.fillRect(X+w[0]+w[1]/2-3,Y+52,6,Q-104); x.fillRect(X+w[0],Y+112,w[1],5); }); x.fillStyle='rgba(150,88,60,.55)'; for(let q=0;q<9;q++){ x.beginPath(); x.moveTo(X+44+q*21,Y+Q-14); x.lineTo(X+54+q*21,Y+Q-34); x.lineTo(X+64+q*21,Y+Q-14); x.fill(); } }
    else { // tijolo: vão em arco com vergas claras
      [[28,86],[142,86]].forEach(w=>{ x.fillStyle='#e9e0cf'; x.beginPath(); x.moveTo(X+w[0]-9,Y+Q-46); x.lineTo(X+w[0]-9,Y+92); x.arc(X+w[0]+w[1]/2,Y+92,w[1]/2+9,Math.PI,0); x.lineTo(X+w[0]+w[1]+9,Y+Q-46); x.fill(); glass(X+w[0],Y+88,w[1],Q-140); x.fillStyle='#20303a'; x.beginPath(); x.arc(X+w[0]+w[1]/2,Y+90,w[1]/2,Math.PI,0); x.fill(); x.fillStyle='#efe8da'; x.fillRect(X+w[0]+w[1]/2-3,Y+50,6,Q-102); x.fillRect(X+w[0],Y+132,w[1],5); x.fillRect(X+w[0]-14,Y+Q-52,w[1]+28,11); x.fillStyle='rgba(0,0,0,.3)'; x.fillRect(X+w[0]-14,Y+Q-41,w[1]+28,4); }); }
    const e=x.createLinearGradient(0,Y+Q-40,0,Y+Q); e.addColorStop(0,'rgba(50,35,25,0)'); e.addColorStop(1,'rgba(50,35,25,.14)'); x.fillStyle=e; x.fillRect(X,Y+Q-40,Q,40); }
  const mk=(cv,enc)=>{ const t=new THREE.CanvasTexture(cv); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=8; if(enc) t.encoding=THREE.sRGBEncoding; return t; }; /* relevo sem geometria: o vidro fica recuado na parede (mapa de normais tirado do próprio desenho de vidro/parede) */
  let nt=null; try{ const b=document.createElement('canvas'); b.width=b.height=S; const bx=b.getContext('2d'); bx.filter='blur(2.2px)'; bx.drawImage(d,0,0); bx.filter='none'; const I=bx.getImageData(0,0,S,S).data, n=document.createElement('canvas'); n.width=n.height=S; const nx=n.getContext('2d'), O=nx.createImageData(S,S), o=O.data, H=(X,Y)=>I[(((Y+S)%S)*S+((X+S)%S))*4+1]/255, K=5.5;
    for(let Y=0;Y<S;Y++) for(let X=0;X<S;X++){ const gx=(H(X-1,Y)-H(X+1,Y))*K, gy=(H(X,Y+1)-H(X,Y-1))*K, l=1/Math.sqrt(gx*gx+gy*gy+1), q=(Y*S+X)*4; o[q]=(gx*l*.5+.5)*255; o[q+1]=(gy*l*.5+.5)*255; o[q+2]=(l*.5+.5)*255; o[q+3]=255; } nx.putImageData(O,0,0); nt=mk(n); }catch(e){ nt=null; }
  return [mk(c,1),mk(d),nt]; }
/* malha da fachada: uma caixa por volume, UV contado em vãos e andares, cor de tinta no vértice */
function facadeGeo(V){ const P=[],N=[],U=[],C=[], col=new THREE.Color(); V.forEach(v=>{ const [w,h,d,x,y,z,hex]=v; col.setHex(hex).convertSRGBToLinear(); const X0=x-w/2,X1=x+w/2,Z0=z-d/2,Z1=z+d/2,Y1=y+h, fl=h/FLH/4, f=(a,b,c2,d2,n,L)=>{ const u=Math.max(1,Math.round(L/6))/4; [[a,0,0],[b,u,0],[c2,u,fl],[a,0,0],[c2,u,fl],[d2,0,fl]].forEach(q=>{ P.push(...q[0]); N.push(...n); U.push(q[1],q[2]); C.push(col.r,col.g,col.b); }); };
    f([X0,y,Z1],[X1,y,Z1],[X1,Y1,Z1],[X0,Y1,Z1],[0,0,1],w); f([X1,y,Z0],[X0,y,Z0],[X0,Y1,Z0],[X1,Y1,Z0],[0,0,-1],w); f([X1,y,Z1],[X1,y,Z0],[X1,Y1,Z0],[X1,Y1,Z1],[1,0,0],d); f([X0,y,Z0],[X0,y,Z1],[X0,Y1,Z1],[X0,Y1,Z0],[-1,0,0],d); });
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); return g; }
function signMat(t,bg,fg){ const c=document.createElement('canvas'); c.width=512; c.height=128; const x=c.getContext('2d'); x.fillStyle=bg; x.fillRect(0,0,512,128); x.strokeStyle=fg; x.lineWidth=6; x.strokeRect(9,9,494,110); x.fillStyle=fg; x.font='900 '+(t.length>11?58:74)+'px Arial'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(t,256,68,460); const q=new THREE.CanvasTexture(c); q.encoding=THREE.sRGBEncoding; q.anisotropy=4; return new THREE.MeshStandardMaterial({map:q,emissive:0xffffff,emissiveMap:q,emissiveIntensity:.35,roughness:.5}); }
/* lugares: quarteirões das duas avenidas e um segundo anel, longe das bombas, helipontos, igreja, caixa-d'água e pasto. [x, z, largura, fundo, andares, estilo] */
const BPLAN=[[38,57,24,22,7,1],[-38,58,22,22,6,0],[36,-72,20,22,6,2],[-38,-74,24,24,8,1],[40,112,20,24,5,3],[-34,116,20,20,5,2],[-34,-118,20,24,5,0],[74,36,24,22,5,0],[-74,-36,24,22,6,2],[78,58,22,20,4,3],[-78,-72,20,20,5,3],[112,54,22,22,5,1],[40,152,22,22,6,0],[-40,158,22,24,7,1],[34,-160,22,22,5,3],[-46,-160,24,22,6,2],[112,-118,24,22,5,0],[78,-150,20,22,4,2],[150,58,24,20,6,2],[-126,-64,22,22,5,1],[-160,-44,22,22,5,0],[84,112,22,22,99,9],[164,-88,22,22,5,3],[-84,176,22,22,4,0]];
function buildTowers(g){ const T=['HOTEL ATLÂNTICO','CINE BRASIL','BANCO DO MAR','PORTO REAL','RÁDIO ILHA','GAZETA'], SM=[['#14233d','#ffd35a'],['#8e1f1f','#fff1d8'],['#0f4a4a','#ffffff'],['#f2ead8','#a5301f'],['#20242c','#59d0ff'],['#f7f3e8','#1f2a3a']].map((q,i)=>signMat(T[i],q[0],q[1]));
  const tx=[0,1,2,3].map(k=>facadeTex(k,41+k*17)); BLDM=tx.map((t,k)=>new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,map:t[0],roughnessMap:t[1],metalnessMap:t[1],normalMap:t[2]||null,normalScale:new THREE.Vector2(1.1,1.1),roughness:1,metalness:1,envMapIntensity:k===1?1.25:.9})); const dm=grimeMat(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:.08}),.85); dm.userData.nobake=true;
  const PAINT=[[0xf6e9d2,0xf2cfa4,0xd9e6e2,0xf4d9cf],[0xffffff,0xdfeef4,0xf2f4ee],[0xf5dcb8,0xf0c9b4,0xe4ebd6,0xf7ecd4],[0xffffff,0xf0e2d6]], W=0xf3eee3, K=0x2b2f34, M=0x8c949b, S=0xc9c4b8, GR=0x4d8a34; let si=0;
  BPLAN.forEach((b,bi)=>{ const r=mulberry(900+bi*37), [px,pz,w,d,fl,st]=b, L=[], V=[], H=new THREE.Group(); H.position.set(px,0,pz); const bx=(...a)=>L.push(vbox(...a)), P0=7.6; let h;
    bx(w+5,.5,d+5,0,.25,0,0xb5ada0); // calçada do quarteirão
    if(st===9){ // prédio em construção: esqueleto, andaime, tapume e grua
      const n=6; h=n*FLH; for(let k=0;k<=n;k++) bx(w,.7,d,0,k*FLH+.4,0,k===n?0x9b978e:0xaaa59b); for(let k=0;k<n;k++) for(let i=0;i<3;i++) for(let j=0;j<3;j++) bx(1.3,FLH,1.3,(i-1)*(w/2-1),k*FLH+FLH/2,(j-1)*(d/2-1),0x8f8b82);
      for(let k=0;k<n-2;k++){ bx(w*.45,FLH-.7,.5,-w*.2,k*FLH+FLH/2+.3,d/2-.6,0xb5643f); if(k%2) bx(.5,FLH-.7,d*.5,w/2-.6,k*FLH+FLH/2+.3,0,0xb5643f); } for(let i=0;i<8;i++) L.push(vcyl(.09,.09,2.6,5,'y',(i-3.5)*2.6,h+1.9,(i%3-1)*6,0x7a4a30));
      for(let i=0;i<5;i++){ L.push(vcyl(.16,.16,h+2,6,'y',-w/2-1.6,h/2+1,(i-2)*4.6,0xd9a628)); } for(let k=1;k<=n;k++) bx(1.6,.18,d,-w/2-1.5,k*FLH-2.2,0,0x9c7a50);
      const cx=w/2+3, ch=h+20; H.userData.crane=[cx,ch]; H.userData.skel=[w,d,n,FLH]; [[-.9,-.9],[.9,-.9],[-.9,.9],[.9,.9]].forEach(q=>bx(.3,ch,.3,cx+q[0],ch/2,q[1],0xf0b428)); for(let k=0;k<ch/3;k++) [[-1],[1]].forEach(q=>{ L.push(vrod([cx-.9,k*3,q[0]*.9],[cx+.9,k*3+3,q[0]*.9],.09,0xf0b428,4),vrod([cx+q[0]*.9,k*3,-.9],[cx+q[0]*.9,k*3+3,.9],.09,0xf0b428,4)); });
      bx(2.4,2.2,2.4,cx,ch+1,0,0xe8e2d4); bx(44,.4,.4,cx-13,ch+2.6,.8,0xf0b428); bx(44,.4,.4,cx-13,ch+2.6,-.8,0xf0b428); bx(44,.3,.3,cx-13,ch+4.4,0,0xf0b428); for(let k=0;k<14;k++) [-.8,.8].forEach(q=>L.push(vrod([cx+8-k*3,ch+2.6,q],[cx+6.5-k*3,ch+4.4,0],.08,0xf0b428,4),vrod([cx+6.5-k*3,ch+4.4,0],[cx+5-k*3,ch+2.6,q],.08,0xf0b428,4))); bx(3.4,3,2.6,cx+7.5,ch+1.4,0,0x77736b); L.push(vcyl(.06,.06,17,5,'y',cx-26,ch-6,0,K)); bx(3.4,.5,2.4,cx-26,ch-14.6,0,0x9c7a50); }
    else { h=P0+fl*FLH; const tint=PAINT[st][Math.floor(r()*PAINT[st].length)], set=fl>=6&&st!==0, w2=set?w*.74:w, d2=set?d*.74:d, hs=set?P0+Math.ceil(fl*.62)*FLH:h;
      V.push([w,hs-P0,d,0,P0,0,tint]); if(set) H.userData.tier=[w2,d2,hs]; if(set) V.push([w2,h-hs,d2,0,hs,0,tint]);
      // térreo: pilares, vitrines recuadas, marquise, toldos e entrada
      const pc=st===3?0x8a4a34:st===1?0x59666f:0xd8cfbf; const nb=Math.max(2,Math.round(w/6)), nd=Math.max(2,Math.round(d/6)); { const sm=new THREE.Mesh(shopGeo(w-1.6,P0,d-1.6,0,bi*5,nb,nd),shopMat()); sm.castShadow=sm.receiveShadow=true; H.add(sm); } for(let i=0;i<=nb;i++) [-1,1].forEach(q=>bx(1.2,P0,1.2,-w/2+.6+i*(w-1.2)/nb,P0/2,q*(d/2-.6),pc)); for(let i=1;i<nd;i++) [-1,1].forEach(q=>bx(1.2,P0,1.2,q*(w/2-.6),P0/2,-d/2+.6+i*(d-1.2)/nd,pc));
      bx(w+1,1.1,d+1,0,P0-.1,0,W); bx(w+.5,.6,d+.5,0,.7,0,0x77736b); const ac=[0xc8402f,0x2f7f86,0xe0a828,0x3f6fa8,0x3f8a4d];
      for(let i=0;i<nb;i++) [-1,1].forEach(q=>{ const X=-w/2+.6+(i+.5)*(w-1.2)/nb, c=ac[Math.floor(r()*5)]; if(r()<.72){ (H.userData.awn||(H.userData.awn=[])).push([X,q*(d/2+1.3),(w-1.2)/nb*.43,P0-1.5,c]); } });
      // lajes marcando cada andar (sombra de verdade na fachada)
      for(let k=0;k<=fl;k++){ const y=P0+k*FLH, s=set&&y>hs-1&&k*FLH+P0>hs, ww=s?w2:w, dd=s?d2:d; if(st===1&&k!==fl&&Math.abs(y-hs)>1) continue; bx(ww+.7,st===2?.7:.42,dd+.7,0,y,0,st===3?0xe9e0cf:W); }
      if(st===2||st===1){ const n=Math.max(2,Math.round(w/6)); for(let i=0;i<=n;i++) [-1,1].forEach(q=>bx(st===1?.22:.8,hs-P0,st===1?.5:.5,-w/2+i*w/n,P0+(hs-P0)/2,q*(d/2+.15),st===1?0xdfe6ea:W)); const m=Math.max(2,Math.round(d/6)); for(let i=0;i<=m;i++) [-1,1].forEach(q=>bx(.5,hs-P0,st===1?.22:.8,q*(w/2+.15),P0+(hs-P0)/2,-d/2+i*d/m,st===1?0xdfe6ea:W)); }
      // sacadas com guarda-corpo, vasos e roupa no varal
      if(st===0||st===3) for(let k=0;k<fl;k++){ const n=Math.max(1,Math.round(w/6)); for(let i=0;i<n;i++) [-1,1].forEach(q=>{ if(st===3&&(i+k)%2) return; const X=-w/2+(i+.5)*w/n-(st===0?.9:0)*q, y=P0+k*FLH+.35, z=q*(d/2+.95); bx(4.4,.3,1.9,X,y,z,W); if(st===0){ bx(4.4,1.7,.10,X,y+1.05,z+q*.9,0xbfd6de); bx(4.5,.14,.2,X,y+1.95,z+q*.9,0xf7f3ea); [-1,1].forEach(e=>bx(.10,1.8,1.8,X+e*2.15,y+1.05,z,0xbfd6de)); } else { for(let e=0;e<8;e++) bx(.09,1.8,.09,X-2.1+e*.6,y+1,z+q*.88,K); bx(4.4,.12,.12,X,y+1.95,z+q*.88,K); [-1,1].forEach(e=>bx(.1,.12,1.8,X+e*2.15,y+1.95,z,K)); }
          const f=r(); if(f<.35){ bx(1.3,.55,.6,X-1.1,y+.45,z+q*.35,0x9c5a36); L.push(vpaint(new THREE.IcosahedronGeometry(.62,0).scale(1.2,.85,.8).translate(X-1.1,y+1.1,z+q*.35),GR)); } else if(f<.5) for(let e=0;e<3;e++) bx(.7,1.0,.05,X-.9+e*.95,y+2.6,z+q*.3,ac[Math.floor(r()*5)]); }); }
      // cobertura: platibanda, casa de máquinas, caixa-d'água, ar-condicionado, antena, horta
      const rf=(ww,dd,y)=>{ [[0,1],[0,-1]].forEach(q=>bx(ww+.4,1.5,.5,0,y+.75,q[1]*(dd/2),st===3?0x8a4a34:W)); [[1],[-1]].forEach(q=>bx(.5,1.5,dd+.4,q[0]*(ww/2),y+.75,0,st===3?0x8a4a34:W)); bx(ww-.6,.2,dd-.6,0,y+.12,0,0x8f8a80); roofBits(L,r,ww,dd,y,bi); }; rf(w,d,hs); if(set){ rf(w2,d2,h); for(let i=0;i<6;i++){ const a=i/6*6.28, X=Math.cos(a)*w*.44, Z=Math.sin(a)*d*.44; bx(1.6,.8,1.6,X,hs+.6,Z,0x9c5a36); L.push(vpaint(new THREE.IcosahedronGeometry(1.1,1).translate(X,hs+1.9,Z),GR)); } }
      H.userData.roof=[[-w2*.18,-d2*.14,w2*.18,d2*.17,h,h+4.2],[-w2*.18,-d2*.14,1.9,1.9,h+4.2,h+8]]; bx(w2*.36,4.2,d2*.34,-w2*.18,h+2.1,-d2*.14,pc); { const tc=[0x4f86b5,0xb4bac0,0xd6d0c0,0x4f8a6e,0x9c6a4a][Math.floor(r()*5)]; L.push(vcyl(1.9,1.9,3,18,'y',-w2*.18,h+5.9,-d2*.14,tc),vcyl(.1,1.95,.8,18,'y',-w2*.18,h+7.8,-d2*.14,TMIXW(tc,0x000000,.25)),vcyl(2.02,2.02,.22,18,'y',-w2*.18,h+4.55,-d2*.14,0x8e949a)); for(let q2=0;q2<4;q2++){ const a3=q2*1.5708+.78; bx(.18,1.5,.18,-w2*.18+Math.cos(a3)*1.6,h+4.9,-d2*.14+Math.sin(a3)*1.6,0x8e949a); } } for(let i=0;i<3;i++){ const X=w2*.12+i*2.3*(w2/20), Z=d2*.26; bx(1.9,1.2,1.6,X,h+.95,Z,0xd4d8da); bx(1.7,.35,1.4,X,h+.4,Z,0x8c949b); L.push(vcyl(.62,.62,.06,18,'y',X,h+1.57,Z,0x2b2f34),vcyl(.14,.14,.1,8,'y',X,h+1.62,Z,0xaab0b5)); for(let k=0;k<5;k++) L.push(vbox(1.1,.03,.14,X,h+1.60,Z,0x8c949b,0).translate(-X,0,-Z).rotateY(k*1.2566).translate(X,0,Z)); for(let k=0;k<4;k++){ bx(1.5,.05,.06,X,h+.62+k*.22,Z+.82,0x9aa1a6); bx(1.5,.05,.06,X,h+.62+k*.22,Z-.82,0x9aa1a6); } }
      if(st===1||fl>=6){ L.push(vcyl(.10,.18,9,6,'y',w2*.28,h+4.5,-d2*.28,0xd23a2a)); [5,7].forEach(q=>bx(2.2,.1,.1,w2*.28,h+q,-d2*.28,M)); L.push(vpaint(new THREE.SphereGeometry(.28,8,6).translate(w2*.28,h+9.2,-d2*.28),0xff5038)); }
      if(st!==1&&si<T.length&&r()<.75||st===1&&si<3){ const sm=SM[si++%SM.length]; [-1,1].forEach(q=>H.userData.roof.push([0,q*(d2/2-.75),w*.41,.4,h+2.2,h+w*.21+2.5])); [-1,1].forEach(q=>{ const s=new THREE.Mesh(new THREE.PlaneGeometry(w*.8,w*.2),sm); s.position.set(0,h+w*.1+2.4,q*(d2/2-.4)); if(q<0) s.rotation.y=Math.PI; H.add(s); }); bx(w*.82,w*.21,.5,0,h+w*.1+2.4,d2/2-.75,K); bx(w*.82,w*.21,.5,0,h+w*.1+2.4,-d2/2+.75,K); [-.3,0,.3].forEach(q=>[-1,1].forEach(e=>bx(.25,3,.25,w*q,h+1.4,e*(d2/2-.8),K))); }
      const fm=new THREE.Mesh(facadeGeo(V),BLDM[st]); { const u=fm.geometry.attributes.uv, k=bi*8+8; for(let i=0;i<u.count;i++) u.setX(i,u.getX(i)+k); } /* cada prédio acende janelas diferentes */ fm.castShadow=fm.receiveShadow=true; H.add(fm); }
    // escada de incêndio até a cobertura (em dois lances quando o prédio tem recuo)
    { const Ld=H.userData.lad=[], ladder=(x,z,y0,y1,nx,nz)=>{ Ld.push([x,z,y0,y1,nx,nz]); const tx=nz?1:0, tz=nx?1:0, c=0xb23a2a; for(const q of [-.85,.85]) bx(tx?.16:.2,y1-y0+2.6,tz?.16:.2,x+tx*q,(y0+y1)/2+1.3,z+tz*q,c); for(let y=y0+.8;y<y1+.4;y+=1.05) bx(tx?1.7:.13,.13,tz?1.7:.13,x,y,z,0xd9d2c4); for(let y=y0+4;y<y1;y+=8) for(const q of [-.85,.85]) bx(nx?.9:.12,.12,nz?.9:.12,x+tx*q-nx*.45,y,z+tz*q-nz*.45,c); };
      const t=H.userData.tier; if(st===9) ladder(-w*.32,-(d/2+.6),.5,h,0,-1); else if(t){ ladder(w/2+.75,-d*.1,.5,t[2],1,0); ladder(t[0]/2+.75,t[1]*.05,t[2]+.3,h,1,0); } else ladder(w/2+.75,-d*.1,.5,h,1,0); }
    const dg=vmerge(L), de=new THREE.Mesh(dg,dm); de.castShadow=de.receiveShadow=true; H.add(de); g.add(H);
    const o={g:H,x:px,z:pz,alive:true,col:st===3?0xa3654a:0xd9d2c4,hx:w/2+.6,hz:d/2+.6,h,hp:22+fl%50,hpMax:22+fl%50,tower:true}; if(st===9) o.hp=o.hpMax=26; BLDS.push(o); city.houses.push(o); }); }
// ruas transversais do centro: [x, z, comprimento em x, comprimento em z]
const STREETS=[[0,91,407,13],[-96,-96,204,13],[56,99,10,198],[-56,-99,10,198], /* as quatro ruas internas agora vão até a avenida de contorno ou até a principal: nenhuma termina no nada */ /* avenida de contorno: dá endereço às casas de fora */ [0,-198,407,11],[0,198,407,11],[-198,0,11,385],[198,0,11,385]];
/* faixa do trem (coordenada da cidade): casas, árvores e objetos não nascem nela */
const inRail=(x,z,m)=>Math.abs(z-76)<5+m&&Math.abs(x)<262;
const onStreet=(x,z,m)=>inRail(x,z,m)||STREETS.some(s=>Math.abs(x-s[0])<s[2]/2+m&&Math.abs(z-s[1])<s[3]/2+m);
const nearTower=(x,z,m)=>BLDS.some(b=>Math.abs(b.x-x)<b.hx+m&&Math.abs(b.z-z)<b.hz+m);
function cowTex(){
  const c=document.createElement('canvas'); c.width=128; c.height=64; const x=c.getContext('2d'); x.fillStyle='#f4f1ea'; x.fillRect(0,0,128,64);
  x.fillStyle='#1d1d1d'; for(let i=0;i<9;i++){ x.beginPath(); x.ellipse(Math.random()*128,Math.random()*64,6+Math.random()*12,5+Math.random()*9,Math.random()*3,0,6.3); x.fill(); }
  const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; return t;
}
(function(){
  const r=mulberry(1971), g=city.g; g.position.copy(CITY); scene.add(g); city.g2.position.set(CITY.x,ALTO.y,CITY.z); scene.add(city.g2);
  const wallC=[0xf3ead8,0xf0d3a2,0xe8b193,0xb9d6d4,0xf6f2ea,0xe6c3b2,0xd8e2c6,0xf0c079], WVAR=2, wm=[];
  wallC.forEach(c=>{ for(let v=0;v<WVAR;v++){ const t=houseTex(c,v); wm.push(grimeMat(new THREE.MeshStandardMaterial({color:0xffffff,map:t,roughnessMap:houseRM(),metalnessMap:houseRM(),roughness:1,metalness:1}),.6)); wm[wm.length-1].userData.win=1; } });
  const roofC=[0xc65a3a,0xb34a30,0xd07048,0xa24a38], RVAR=2, roofMs=[];
  roofC.forEach(c=>{ for(let v=0;v<RVAR;v++){ const t=roofTex(c,v); roofMs.push(grimeMat(new THREE.MeshStandardMaterial({color:0xffffff,map:t,roughness:.85}),.7)); } });
  const box=new THREE.BoxGeometry(1,1,1); box.translate(0,.5,0); const boxP=box.clone(); { const u=boxP.attributes.uv; for(let i=0;i<u.count;i++) u.setXY(i,.07+u.getX(i)*.86,.79+u.getY(i)*.065); } const roof=(function(){ // quatro águas com cumeeira e beiral
    const e=.57,k=.20,P=[],U=[],N=[]; const q=(a,b,c2,d2)=>{ [[a,0,0],[b,3,0],[c2,3-(b[0]-c2[0]||b[2]-c2[2]?.8:0),1.6],[a,0,0],[c2,3-.8,1.6],[d2,.8,1.6]].forEach(v=>{ P.push(...v[0]); U.push(v[1],v[2]); }); };
    q([-e,0,e],[e,0,e],[k,1,0],[-k,1,0]); q([e,0,-e],[-e,0,-e],[-k,1,0],[k,1,0]); [[[e,0,e],[e,0,-e],[k,1,0]],[[-e,0,-e],[-e,0,e],[-k,1,0]]].forEach(t=>t.forEach((v,i)=>{ P.push(...v); U.push([0,3,1.5][i],[0,0,1.6][i]); }));
    [[-e,0,-e],[e,0,-e],[e,0,e],[-e,0,-e],[e,0,e],[-e,0,e]].forEach(v=>{ P.push(v[0],-.02,v[2]); U.push(.02,.9); });
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.computeVertexNormals(); return g; })();
  const gtex=(base,n,seed,rep,dark)=>{ const c=document.createElement('canvas'); c.width=c.height=256; const x=c.getContext('2d'); const rr=mulberry(seed); x.fillStyle=base; x.fillRect(0,0,256,256);
    for(let i=0;i<n;i++){ const px=rr()*256, py=rr()*256, l=rr(); x.fillStyle=l>.5?'rgba(255,255,230,'+(.05+rr()*.1).toFixed(3)+')':'rgba(0,'+(dark?0:20)+',0,'+(.06+rr()*.14).toFixed(3)+')'; if(dark) x.fillRect(px,py,1+rr()*2,1+rr()*2); else { x.save(); x.translate(px,py); x.rotate((rr()-.5)*.8); x.fillRect(0,0,1,3+rr()*5); x.restore(); } }
    for(let i=0;i<14;i++){ const px=rr()*256, py=rr()*256, rad=20+rr()*50; const gr=x.createRadialGradient(px,py,1,px,py,rad); gr.addColorStop(0,dark?'rgba(0,0,0,.08)':'rgba(120,100,40,.12)'); gr.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=gr; x.fillRect(0,0,256,256); }
    const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rep,rep); t.encoding=THREE.sRGBEncoding; t.anisotropy=8; return t; };
  const ground=new THREE.Mesh(new THREE.CircleGeometry(352,72),landPatch(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.96,metalness:0}))); ground.rotation.x=-Math.PI/2; ground.position.y=.25; ground.receiveShadow=true; g.add(ground);
  const roadT=roadTex2(), road=new THREE.MeshStandardMaterial({color:0xffffff,map:roadT,userData:{wet:1},roughness:.95}), line=new THREE.MeshStandardMaterial({color:0xe9e4d2,roughness:.8}), walkT=walkTex2(), walk=(w,d)=>{ const t=walkT.clone(); t.needsUpdate=true; t.repeat.set(w/9,d/9); return new THREE.MeshStandardMaterial({color:0xffffff,map:t,userData:{wet:1},roughness:.95}); };
  [[560,14],[14,560]].forEach(a=>{ const rt=road.map.clone(); rt.needsUpdate=true; rt.repeat.set(a[0]/27,a[1]/27); const rdm=road.clone(); rdm.map=rt; const s=new THREE.Mesh(new THREE.PlaneGeometry(a[0]+6,a[1]+6),walk(a[0]+6,a[1]+6)); s.rotation.x=-Math.PI/2; s.position.y=.38; s.receiveShadow=true; g.add(s); const m=new THREE.Mesh(new THREE.PlaneGeometry(a[0],a[1]),rdm); m.rotation.x=-Math.PI/2; m.position.y=.45; m.receiveShadow=true; g.add(m); });
  // ruas do centro com calçada, faixa tracejada e faixas de pedestre nos cruzamentos
  STREETS.forEach((q,k)=>{ const H=q[2]>q[3], rt=road.map.clone(); rt.needsUpdate=true; rt.repeat.set(q[2]/27,q[3]/27); const rm=road.clone(); rm.map=rt; const F=(w,d,x,y,z,m)=>{ const p=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m); p.rotation.x=-Math.PI/2; p.position.set(x,y,z); p.receiveShadow=true; g.add(p); }; F(q[2]+(H?0:5),q[3]+(H?5:0),q[0],.36+k*.004,q[1],walk(q[2]+(H?0:5),q[3]+(H?5:0))); F(q[2],q[3],q[0],.41+k*.006,q[1],rm);
    const L=H?q[2]:q[3]; for(let i=-L/2+6;i<L/2;i+=11){ const x=q[0]+(H?i:0), z=q[1]+(H?0:i); if(Math.abs(x)<12||Math.abs(z)<12||STREETS.some((s,j)=>j!==k&&Math.abs(x-s[0])<s[2]/2+3&&Math.abs(z-s[1])<s[3]/2+3)) continue; F(H?5:.45,H?.45:5,x,.47,z,line); } });
  STREETS.slice(0,2).forEach(q=>{ [-1,1].forEach(s=>{ for(let i=0;i<7;i++){ const a=new THREE.Mesh(new THREE.PlaneGeometry(1.1,4.6),line); a.rotation.x=-Math.PI/2; a.position.set(-5.4+i*1.8,.50,q[1]+s*10.4); g.add(a); const b=new THREE.Mesh(new THREE.PlaneGeometry(4.6,1.0),line); b.rotation.x=-Math.PI/2; b.position.set(s*10.6,.50,q[1]-5+i*1.66); g.add(b); } }); });
  for(let i=-260;i<=260;i+=22){ if(Math.abs(i)<40) continue; const a=new THREE.Mesh(new THREE.PlaneGeometry(8,.6),line); a.rotation.x=-Math.PI/2; a.position.set(i,.5,0); g.add(a); const b=new THREE.Mesh(new THREE.PlaneGeometry(.6,8),line); b.rotation.x=-Math.PI/2; b.position.set(0,.5,i); g.add(b); }
  streetBits(g);
  const plazaT=(function(){ const c=document.createElement('canvas'); c.width=c.height=1024; const x=c.getContext('2d'), rr=mulberry(3); x.fillStyle='#8c7a60'; x.fillRect(0,0,1024,1024); for(let q=0;q<26;q++){ const R0=q*19.7+4, n=Math.max(6,Math.round(R0*6.283/30)); for(let k=0;k<n;k++){ const v=(q%6===5?.62:1)*(.82+rr()*.28); x.fillStyle='rgb('+(186*v|0)+','+(164*v|0)+','+(130*v|0)+')'; x.beginPath(); const a0=(k+.04)/n*6.283+q, a1=(k+.96)/n*6.283+q; x.arc(512,512,R0+18,a0,a1); x.arc(512,512,R0+1.5,a1,a0,true); x.fill(); } } const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=8; return t; })();
  const plaza=new THREE.Mesh(new THREE.CircleGeometry(36,48),new THREE.MeshStandardMaterial({map:plazaT,userData:{wet:1},roughness:.95})); plaza.receiveShadow=true; plaza.rotation.x=-Math.PI/2; plaza.position.y=.55; g.add(plaza);
  const fount=new THREE.Mesh(new THREE.CylinderGeometry(7,8,2,18),new THREE.MeshStandardMaterial({color:0x9aa0a6})); fount.position.y=1.2; g.add(fount);
  const fw=new THREE.Mesh(new THREE.CylinderGeometry(6.3,6.3,.3,18),fountWater()); fw.position.y=2.1; g.add(fw);
  const fs=new THREE.Mesh(new THREE.CylinderGeometry(.8,1.2,5,10),new THREE.MeshStandardMaterial({color:0xb8bec4})); fs.position.y=3.5; g.add(fs);
  { const blade=new THREE.ConeGeometry(.12,1,3); blade.translate(0,.5,0); const gm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9}); const N=9000; const im=new THREE.InstancedMesh(blade,gm,N); im.receiveShadow=true; const Mx=new THREE.Matrix4(), Pp=new V3(), Sc=new V3(), Qq=new THREE.Quaternion(), Cc=new THREE.Color(), gr=mulberry(31); let n=0;
    for(let t=0;t<60000&&n<N;t++){ const px=(gr()-.5)*620, pz=(gr()-.5)*620, d=Math.hypot(px,pz); if(d>310||d<38) continue; if(Math.abs(px)<12||Math.abs(pz)<12||onStreet(px,pz,3)||nearTower(px,pz,3)) continue; const inField=Math.abs(px+150)<48&&Math.abs(pz-120)<30; if(inField&&gr()<.7) continue;
      const cl=1+Math.floor(gr()*3); for(let k=0;k<cl&&n<N;k++){ const s=inField?.16+gr()*.1:.2+gr()*.22; Pp.set(px+(gr()-.5)*1.2,.05,pz+(gr()-.5)*1.2); Qq.setFromEuler(new THREE.Euler((gr()-.5)*.26,gr()*6.28,(gr()-.5)*.26)); Sc.set(s,s*(1.1+gr()*.6),s); Mx.compose(Pp,Qq,Sc); im.setMatrixAt(n,Mx); if(im.setColorAt){ { const w=.8+gr()*.5; Cc.setRGB(.16*w+.06*gr(),.27*w,.035*w); }; im.setColorAt(n,Cc); } n++; } }
    im.count=n; if(im.instanceColor) im.instanceColor.needsUpdate=true; g.add(im); }
  // igreja
  const ch=new THREE.Group(); ch.position.set(70,0,-80);
  const wch=new THREE.MeshStandardMaterial({color:0xffffff,map:houseTex(0xf3efe6),roughness:.8}), roofM=roofMs[0]; wch.userData.win=1;
  const c1=new THREE.Mesh(box,wch); c1.scale.set(18,14,32); ch.add(c1); const c2=new THREE.Mesh(roof,roofM); c2.scale.set(18,8,32); c2.position.y=14; ch.add(c2);
  const tw=new THREE.Mesh(box,wch); tw.scale.set(9,30,9); tw.position.z=-20; ch.add(tw); const tr=new THREE.Mesh(roof,roofM); tr.scale.set(10,12,10); tr.position.set(0,30,-20); ch.add(tr);
  const bellM=new THREE.MeshStandardMaterial({color:0xd9c27a,metalness:.7,roughness:.3}); const bell=new THREE.Mesh(new THREE.SphereGeometry(1.6,10,8,0,6.3,0,1.7),bellM); bell.position.set(0,24,-24.6); ch.add(bell);
  const cr1=new THREE.Mesh(box,bellM); cr1.scale.set(.8,7,.8); cr1.position.set(0,41,-20); ch.add(cr1); const cr2=cr1.clone(); cr2.scale.set(4,.8,.8); cr2.position.set(0,45.5,-20); ch.add(cr2);
  ch.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=true; } }); g.add(ch); city.houses.push({g:ch,x:70,z:-80,alive:true,col:0xf3efe6,hx:9.5,hz:16.5,h:22,hp:9,hpMax:9});
  // caixa d'água
  const wt=new THREE.Group(); wt.position.set(-90,0,-120);
  for(let i=0;i<4;i++){ const l=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,26,6),new THREE.MeshStandardMaterial({color:0x777d84})); l.position.set(i<2?-5:5,13,i%2?-5:5); wt.add(l); }
  const tk=new THREE.Mesh(new THREE.CylinderGeometry(9,9,10,16),new THREE.MeshStandardMaterial({color:0x4f9fd8,roughness:.6})); tk.position.y=31; wt.add(tk);
  const tkr=new THREE.Mesh(new THREE.ConeGeometry(9.5,4,16),new THREE.MeshStandardMaterial({color:0x3a7cb0})); tkr.position.y=38; wt.add(tkr);
  wt.traverse(m=>{ if(m.isMesh) m.castShadow=true; }); g.add(wt); city.houses.push({g:wt,x:-90,z:-120,alive:true,col:0x4f9fd8});
  buildTowers(g);
  // casas
  for(let gx=-250;gx<=250;gx+=36) for(let gz=-250;gz<=250;gz+=36){
    const px=gx+(r()-.5)*10, pz=gz+(r()-.5)*10; const d=Math.hypot(px,pz);
    if(d>270||d<50||Math.abs(px)<22||Math.abs(pz)<22||nearTower(px,pz,13)||onStreet(px,pz,10)) continue;
    if(Math.hypot(px-70,pz+80)<38||Math.hypot(px+90,pz+120)<22||Math.hypot(px-PASTURE.x,pz-PASTURE.z)<PASTURE.r+16) continue;
    if(Math.hypot(px+115,pz-60)<78||Math.hypot(px-125,pz+20)<70) continue; // nunca nascer perto das plataformas dos pontos de bomba (A/B): evita casas/telhados grudando no jogador
    if(r()<.3) continue;
    const w=10+r()*8, dd=10+r()*8, ci=Math.floor(r()*wm.length), wmat=wm[ci], rmat=roofMs[Math.floor(r()*roofMs.length)];
    const hg=new THREE.Group(); hg.position.set(px,0,pz); hg.rotation.y=Math.round(r()*3)*Math.PI/2+(r()-.5)*.15;
    // vários FORMATOS de casa (antes era sempre caixa + telhado de pirâmide, por isso "tudo igual"):
    // clássica (duas águas), prédio de laje (teto plano, mais alto), em L, e com alpendre.
    const addWall=(sx,sy,sz,ox,oz)=>{ const m=new THREE.Mesh(box,wmat); m.scale.set(sx,sy,sz); m.position.set(ox||0,0,oz||0); m.castShadow=m.receiveShadow=true; hg.add(m); return m; };
    const addPyr=(sx,sy,sz,oy,ox,oz)=>{ const m=new THREE.Mesh(roof,rmat); m.scale.set(sx,sy,sz); m.position.set(ox||0,oy,oz||0); m.castShadow=true; hg.add(m); };
    const slab=(sx,sz,oy,ox,oz)=>{ const m=new THREE.Mesh(box,rmat); m.scale.set(sx,1.1,sz); m.position.set(ox||0,oy,oz||0); m.castShadow=true; hg.add(m); };
    const arch=r(); let h, bw=w;
    if(arch<.40){ h=(r()<.25?11:6)+r()*4; addWall(w,h,dd); addPyr(w*1.08,4+r()*2.5,dd*1.08,h);
      if(r()<.35){ const chm=new THREE.Mesh(box,roofMs[2*RVAR]); chm.scale.set(1.5,4,1.5); chm.position.set(w*.25,h+1.5,dd*.2); hg.add(chm); } }
    else if(arch<.64){ h=13+r()*11; addWall(w,h,dd); slab(w*1.05,dd*1.05,h); // prédio de laje
      if(r()<.6){ const t=addWall(w*.5,2.4,dd*.5,-w*.1,-dd*.1); t.geometry=boxP; t.position.y=h+1.1; } } // caixa d'água no topo
    else if(arch<.84){ h=(r()<.3?10:6)+r()*3; addWall(w,h,dd); addPyr(w*1.08,3.5+r()*2,dd*1.08,h); // casa em L
      const w2=w*.62, d2=dd*.6, off=w*.5+w2*.5-1; addWall(w2,h*.92,d2,off,dd*.18); addPyr(w2*1.12,3+r()*1.5,d2*1.12,h*.92,off,dd*.18); bw=w+w2; }
    else { h=(r()<.25?11:6)+r()*3.5; addWall(w,h,dd); addPyr(w*1.08,4+r()*2,dd*1.08,h); // casa com alpendre
      const pc=new THREE.Mesh(box,rmat); pc.scale.set(w*1.12,.7,dd*.5); pc.position.set(0,h*.6,dd*.6); pc.castShadow=true; hg.add(pc);
      [[-w*.42,dd*.58],[w*.42,dd*.58]].forEach(pp=>{ const cl=new THREE.Mesh(boxP,wmat); cl.scale.set(.8,h*.6,.8); cl.position.set(pp[0],0,pp[1]); cl.castShadow=true; hg.add(cl); }); }
    houseDetail(hg,w,h,dd,r);
    g.add(hg); { const odd=Math.round(hg.rotation.y/(Math.PI/2))%2!==0; city.houses.push({g:hg,x:px,z:pz,alive:true,col:wallC[Math.floor(ci/WVAR)],hx:(odd?dd:bw)/2+.5,hz:(odd?bw:dd)/2+.5,h:h+3,hp:5,hpMax:5}); }
  }
  // terreno da usina, no fim da avenida norte
  for(let i=city.houses.length-1;i>=0;i--){ const h=city.houses[i]; if(h.x>-100&&h.x<-10&&h.z<-218){ g.remove(h.g); city.houses.splice(i,1); } }
  // palmeiras, árvores e arbustos (as mesmas da ilha), postes e carros
  const greens=[]; { const rr=mulberry(66), M=new THREE.Matrix4(), qq=new Q(), cc=new THREE.Color(), P=[],T=[],B=[]; const free=(x,z,d)=>!onStreet(x,z,d*.5)&&!(x>-98&&x<-8&&z<-222)&&!city.houses.some(h=>Math.abs(h.x-x)<(h.hx||10)+d&&Math.abs(h.z-z)<(h.hz||10)+d)&&Math.hypot(x+115,z-60)>58&&Math.hypot(x-125,z+20)>52&&Math.hypot(x-PASTURE.x,z-PASTURE.z)>PASTURE.r+4;
    city.trunks=city.trunks||[]; const add=(L,x,z,k,sx)=>{ let tk=null; if(x*x+z*z<250*250&&L!==B) { tk=[x,z,L===P?Math.max(.55,k*.036):k*.055,k*(L===P?.9:.55)]; city.trunks.push(tk); } const w=.85+rr()*.4; L.push([M.compose(new V3(x,.3-k*.03,z),qq.setFromAxisAngle(AY,rr()*6.28),new V3(k*(sx||1),k,k*(sx||1))).clone(),cc.setRGB(w*1.05,w,w).clone(),tk]); };
    [[30,30],[-30,30],[30,-30],[-30,-30],[48,0],[-48,0],[0,48],[0,-48]].forEach(p=>add(P,p[0]*1.0+(p[0]?0:9),p[1]*1.0+(p[1]?0:9),17+rr()*4,1.05)); for(let i=-255;i<=255;i+=34){ if(Math.abs(i)<62) continue; if(free(i,13,1)) add(P,i,13.5,15+rr()*5,1.05); if(free(-13,i,1)) add(P,-13.5,i,15+rr()*5,1.05); }
    for(let t=0;t<2600&&T.length<120;t++){ const x=(rr()-.5)*640,z=(rr()-.5)*640,d=Math.hypot(x,z); if(d>330||d<44||Math.abs(x)<17||Math.abs(z)<17||!free(x,z,3)) continue; if(d<245&&rr()<.45) continue; if(rr()<.35) add(P,x,z,13+rr()*8,1.05); else add(T,x,z,7+rr()*5); }
    for(let t=0;t<4000&&B.length<230;t++){ const x=(rr()-.5)*600,z=(rr()-.5)*600,d=Math.hypot(x,z); if(d>318||d<40||Math.abs(x)<12||Math.abs(z)<12||!free(x,z,.3)) continue; add(B,x,z,1.6+rr()*1.8,1.3); }
    [[P,VEG.palmHi],[T,VEG.treeHi],[B,VEG.bushHi]].forEach(q=>{ const im=new THREE.InstancedMesh(q[1],VEG.mat,q[0].length); q[0].forEach((e,i)=>{ im.setMatrixAt(i,e[0]); im.setColorAt(i,e[1]); if(e[2]) e[2].ref=[im,null,i,q[0]===P]; }); im.castShadow=im.receiveShadow=true; im.frustumCulled=false; g.add(im); greens.push(im); }); city.greens=greens; }
  const poleM=new THREE.MeshStandardMaterial({color:0x3b3f45,metalness:.6}), lampM=new THREE.MeshBasicMaterial({color:0xfff1c1});
  for(let i=-240;i<=240;i+=60){ if(Math.abs(i)<45) continue; [[i,10],[10,i]].forEach(pp=>{ const p=new THREE.Mesh(new THREE.CylinderGeometry(.2,.3,8,6),poleM); p.position.set(pp[0],4,pp[1]); g.add(p); const l=new THREE.Mesh(new THREE.BoxGeometry(1.2,.5,1.2),lampM); l.position.set(pp[0],8.2,pp[1]); g.add(l); }); }
  // carros estacionados: corpos físicos (src_phys monta a malha), levam tiro, capotam e pegam fogo
  { const carC=[0xc8402f,0x2f6fb0,0xf0ead8,0xe0a828,0x3f8a5a,0x6b7780,0x8c3f6a,0x3aa0a8]; const spots=[[5.2,62,0],[-5.2,-66,0],[5.2,128,0],[-5.2,-140,0],[-5.2,104,0],[-66,5.2,1],[70,-5.2,1],[-148,-5.2,1],[152,5.2,1],[176,-5.2,1],[20,95.3,1],[74,86.8,1],[-80,-91.8,1],[-26,-100.2,1],[52.6,140,0],[-52.4,-140,0]]; spots.forEach((q,k)=>CARS.push({x:q[0]+(q[2]?(r()-.5)*8:0),z:q[1]+(q[2]?0:(r()-.5)*8),ry:(q[2]?Math.PI/2:0)+(r()<.5?Math.PI:0)+(r()-.5)*.06,c:carC[k%carC.length]})); }
  // pasto com cerca
  const postM=new THREE.MeshStandardMaterial({color:0x7a5a3a,roughness:.9});
  for(let i=0;i<0;i++){ const a=i/26*Math.PI*2; const p=new THREE.Mesh(new THREE.BoxGeometry(.5,3.4,.5),postM); p.position.set(PASTURE.x+Math.cos(a)*PASTURE.r,1.7,PASTURE.z+Math.sin(a)*PASTURE.r); g.add(p); }
  [].forEach(y=>{ const rl=new THREE.Mesh(new THREE.TorusGeometry(PASTURE.r,.15,4,40),postM); rl.rotation.x=Math.PI/2; rl.position.set(PASTURE.x,y,PASTURE.z); g.add(rl); });
  const barn=new THREE.Group(); barn.position.set(PASTURE.x+28,0,PASTURE.z-30); const bw=new THREE.Mesh(box,new THREE.MeshStandardMaterial({color:0xa4161a,roughness:.8})); bw.scale.set(16,10,12); bw.castShadow=true; barn.add(bw); const brf=new THREE.Mesh(roof,roofMs[2*RVAR]); brf.scale.set(17,6,13); brf.position.y=10; barn.add(brf); g.add(barn); city.houses.push({g:barn,x:PASTURE.x+28,z:PASTURE.z-30,alive:true,col:0xa4161a});
  // moradores
  for(let i=0;i<0;i++){
    const pp=makePerson(r);
    let hx,hz; do{ const a=r()*6.283, d=40+r()*200; hx=Math.cos(a)*d; hz=Math.sin(a)*d; if(r()<.5){ if(r()<.5) hx=(r()-.5)*12; else hz=(r()-.5)*12; } }while(Math.hypot(hx,hz)<38||Math.hypot(hx-PASTURE.x,hz-PASTURE.z)<PASTURE.r+4);
    g.add(pp.g); city.people.push({g:pp.g,aL:pp.aL,aR:pp.aR,x:hx,z:hz,y:.3,vx:0,vz:0,vy:0,mode:'walk',t:r()*10,tt:0,ph:r()*6,hx,hz,sx:0,sz:0});
  }
  // vacas
  const cowM=new THREE.MeshStandardMaterial({color:0xffffff,map:cowTex(),roughness:.85}), pink=new THREE.MeshStandardMaterial({color:0xf2a0a8,roughness:.8}), hornM=new THREE.MeshStandardMaterial({color:0xeee6d0}), blk=new THREE.MeshStandardMaterial({color:0x111111});
  const legG=new THREE.CylinderGeometry(.16,.13,1,6); legG.translate(0,-.5,0);
  for(let i=0;i<7;i++){
    const c=new THREE.Group(); const body=new THREE.Mesh(new THREE.BoxGeometry(1.25,1.15,2.5),cowM); body.position.y=1.45; body.castShadow=true; c.add(body);
    const head=new THREE.Mesh(new THREE.BoxGeometry(.8,.8,.85),cowM); head.position.set(0,2,1.5); c.add(head);
    const snout=new THREE.Mesh(new THREE.BoxGeometry(.7,.45,.3),pink); snout.position.set(0,1.82,1.98); c.add(snout);
    [-1,1].forEach(s=>{ const h=new THREE.Mesh(new THREE.ConeGeometry(.08,.4,5),hornM); h.position.set(s*.3,2.5,1.45); h.rotation.z=-s*.5; c.add(h); const e=new THREE.Mesh(new THREE.SphereGeometry(.07,5,4),blk); e.position.set(s*.22,2.15,1.93); c.add(e); });
    const legs=[]; [[-.4,.9],[.4,.9],[-.4,-.9],[.4,-.9]].forEach(l=>{ const lg=new THREE.Mesh(legG,cowM); lg.position.set(l[0],.95,l[1]); c.add(lg); legs.push(lg); });
    const tail=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1,4),cowM); tail.position.set(0,1.6,-1.4); tail.rotation.x=.4; c.add(tail);
    bake(c,legs);
    c.scale.setScalar(2.2);
    const a=r()*6.283, d=r()*PASTURE.r*.7, hx=PASTURE.x+Math.cos(a)*d, hz=PASTURE.z+Math.sin(a)*d;
    c.position.set(hx,.3,hz); c.rotation.y=r()*6.28; g.add(c); city.people.push({g:c,cow:true,legs,x:hx,z:hz,y:.3,vx:0,vz:0,vy:0,mode:'walk',t:r()*10,tt:0,ph:r()*6,hx,hz,sx:0,sz:0});
  }
  city.houses.forEach(h=>bake(h.g));
  bake(g,city.houses.map(h=>h.g).concat(city.people.map(q=>q.g),greens));
})();
function resetCity(){
  city.alive=true; city.queue.length=0; city.burn.length=0; physReset();
  city.houses.forEach(h=>{ h.alive=true; h.g.visible=!h.segs; houseBatch(h,true); });
  if(typeof spawnCivs==='function') spawnCivs();
  city.people.forEach(q=>{ q.x=q.hx; q.z=q.hz; q.y=.3; q.vx=q.vz=q.vy=0; q.mode='walk'; q.g.rotation.set(0,0,0); q.g.position.set(q.x,q.y,q.z); });
}
/* casas inteiras moram em malhas únicas por material; quando uma cai, o pedaço dela some do lote e a casa solta assume a queda */
function batchCity(){ aoBuild(); for(const [G,F,C] of [[city.g,h=>cityG(h)===city.g&&!h.bas,[0,20,0,310]],[city.g,h=>cityG(h)===city.g&&h.bas,[BASEA.x-CITY.x,15,BASEA.z-CITY.z,260]],[city.g2,h=>cityG(h)===city.g2,[ALTO.x-CITY.x,20,ALTO.z-CITY.z,260]]]) batchZone(G,city.houses.filter(F),C); city.houses.forEach(h=>{ h.on=true; h.g.visible=false; }); houseTight(); AOV.g=null; /* 44 MB que só serviam para assar */ }
/* ================= oclusão de ambiente assada (custo zero em jogo) =================
   A cidade é geometria estática fundida, então dá para calcular UMA VEZ, no carregamento, o escurecimento de quina e
   de base e guardar na cor do vértice. Em jogo não custa nada: a conta de luz é a mesma de sempre, só que a cor já
   chega escura onde a parede encosta em outra parede ou no chão. É o que faltava nos prints: tudo tinha a mesma luz.
   Grade de ocupação de 2,5 m, encolhida 1,8 m para dentro de cada casa (senão a própria parede se tapa), e cinco
   raios curtos por vértice no hemisfério da normal. */
const AOV={cs:2.5,g:null,nx:0,ny:0,nz:0,x0:0,y0:0,z0:0,ms:0,nv:0};
function aoBuild(){
  const HS=city.houses.filter(h=>h.hx>0&&h.hz>0&&h.h>0); if(!HS.length) return false;
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,y1=-1e9;
  for(const h of HS){ const X=CITY.x+h.x, Z=CITY.z+h.z;
    if(X-h.hx<x0) x0=X-h.hx; if(X+h.hx>x1) x1=X+h.hx; if(Z-h.hz<z0) z0=Z-h.hz; if(Z+h.hz>z1) z1=Z+h.hz; if(ZY(X)+h.h>y1) y1=ZY(X)+h.h; }
  const cs=AOV.cs; x0-=6; z0-=6; x1+=6; z1+=6; const y0=Math.min(ALTO.y,CITY.y)-3;
  const nx=AOV.nx=Math.ceil((x1-x0)/cs), nz=AOV.nz=Math.ceil((z1-z0)/cs), ny=AOV.ny=Math.ceil((y1+5-y0)/cs);
  AOV.x0=x0; AOV.y0=y0; AOV.z0=z0; const g=AOV.g=new Uint8Array(nx*ny*nz);
  for(const h of HS){ const X=CITY.x+h.x, Z=CITY.z+h.z, gy=ZY(X), ix=Math.max(h.hx-1.8,h.hx*.35), iz=Math.max(h.hz-1.8,h.hz*.35);
    const i0=Math.max(0,Math.ceil((X-ix-x0)/cs)), i1=Math.min(nx-1,Math.floor((X+ix-x0)/cs)),
          k0=Math.max(0,Math.ceil((Z-iz-z0)/cs)), k1=Math.min(nz-1,Math.floor((Z+iz-z0)/cs)),
          j0=Math.max(0,Math.ceil((gy-y0)/cs)),    j1=Math.min(ny-1,Math.floor((gy+h.h-1.2-y0)/cs));
    for(let j=j0;j<=j1;j++) for(let k=k0;k<=k1;k++){ const o=(j*nz+k)*nx; for(let i=i0;i<=i1;i++) g[o+i]=1; } }
  return true;
}
const AOD=[[0,1,0],[.72,.70,0],[-.72,.70,0],[0,.70,.72],[0,.70,-.72]], AOT=[1.6,3.6,6.4], AOW=[1,.58,.26];
function aoSolid(x,y,z){ if(y<ZY(x)+.3) return 1;
  const i=(x-AOV.x0)/AOV.cs|0, j=(y-AOV.y0)/AOV.cs|0, k=(z-AOV.z0)/AOV.cs|0;
  if(i<0||j<0||k<0||i>=AOV.nx||j>=AOV.ny||k>=AOV.nz) return 0;
  return AOV.g[(j*AOV.nz+k)*AOV.nx+i]; }
/* P, N em coordenadas do mundo; C é multiplicado no lugar */
function aoBake(P,N,C,n,O){ const t0=performance.now(), Ox=O?O.x:0, Oy=O?O.y:0, Oz=O?O.z:0;
  let ux,uy,uz,tx,ty,tz,bx,by,bz;
  for(let v=0;v<n;v++){ const d=v*3, px=P[d]+Ox,py=P[d+1]+Oy,pz=P[d+2]+Oz, nx=N[d],ny=N[d+1],nz=N[d+2];
    if(Math.abs(ny)>.9){ ux=1; uy=0; uz=0; } else { ux=0; uy=1; uz=0; }
    tx=ny*uz-nz*uy; ty=nz*ux-nx*uz; tz=nx*uy-ny*ux; const tl=Math.hypot(tx,ty,tz)||1; tx/=tl; ty/=tl; tz/=tl;
    bx=ny*tz-nz*ty; by=nz*tx-nx*tz; bz=nx*ty-ny*tx;
    let occ=0;
    for(let r=0;r<5;r++){ const a=AOD[r][0], b=AOD[r][1], c=AOD[r][2],
        dx=nx*b+tx*a+bx*c, dy=ny*b+ty*a+by*c, dz=nz*b+tz*a+bz*c;
      for(let s=0;s<3;s++){ const t=AOT[s]; if(aoSolid(px+dx*t,py+dy*t+.05,pz+dz*t)){ occ+=AOW[s]; break; } } }
    const gy=ZY(px), base=.60+.40*Math.min(1,Math.max(0,(py-gy)/3.4)), ao=base*(1-occ*.115);
    C[d]*=ao; C[d+1]*=ao; C[d+2]*=ao; }
  AOV.ms+=performance.now()-t0; AOV.nv+=n; }
const AOMAT=new Map();
function aoMat(m){ let c=AOMAT.get(m); if(!c){ c=m.clone(); c.onBeforeCompile=m.onBeforeCompile; c.customProgramCacheKey=m.customProgramCacheKey; /* clone() do three não leva o shader próprio: sem isto somem vitrine, janela acesa e apagão */ c.vertexColors=true; c.userData=Object.assign({},m.userData); AOMAT.set(m,c); } return c; }
function batchZone(G0,HS,CS){ G0.updateMatrixWorld(true); const by=new Map(), inv=new THREE.Matrix4().copy(G0.matrixWorld).invert(), M=new THREE.Matrix4(), nm=new THREE.Matrix3(), v=new V3();
  HS.forEach(h=>{ h.segs=[]; h.g.updateMatrixWorld(true); h.g.traverse(o=>{ if(!o.isMesh||!o.visible||!o.geometry.attributes.position||Array.isArray(o.material)) return; let b=by.get(o.material); if(!b) by.set(o.material,b={L:[],n:0}); const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry; b.L.push({h,g,m:M.multiplyMatrices(inv,o.matrixWorld).clone(),o:b.n}); b.n+=g.attributes.position.count; }); });
  by.forEach((b,mat)=>{ const n=b.n, P=new Float32Array(n*3), N=new Float32Array(n*3), U=mat.map?new Float32Array(n*2):null, C=new Float32Array(n*3).fill(1), geo=new THREE.BufferGeometry(); b.L.forEach(e=>{ const a=e.g.attributes, c=a.position.count; nm.getNormalMatrix(e.m); for(let i=0;i<c;i++){ const d=(e.o+i)*3; v.fromBufferAttribute(a.position,i).applyMatrix4(e.m); P[d]=v.x; P[d+1]=v.y; P[d+2]=v.z; v.fromBufferAttribute(a.normal,i).applyMatrix3(nm).normalize(); N[d]=v.x; N[d+1]=v.y; N[d+2]=v.z; } if(U&&a.uv) for(let i=0;i<c;i++){ U[(e.o+i)*2]=a.uv.getX(i); U[(e.o+i)*2+1]=a.uv.getY(i); } if(C&&a.color) for(let i=0;i<c;i++){ C[(e.o+i)*3]=a.color.getX(i); C[(e.o+i)*3+1]=a.color.getY(i); C[(e.o+i)*3+2]=a.color.getZ(i); } else if(U&&mat!==SHOPM){ const q=Math.abs(Math.sin(e.h.x*12.9898+e.h.z*78.233)*43758.5453)%1, k=.82+.20*q, t=((q*7.3)%1-.5)*.10; for(let i=0;i<c;i++){ const d=(e.o+i)*3; C[d]=k*(1+t); C[d+1]=k; C[d+2]=k*(1-t); } }
      e.h.segs.push({geo,mat:mat.vertexColors?mat:aoMat(mat),a:e.o*3,b:(e.o+c)*3,src:P.slice(e.o*3,(e.o+c)*3)}); });
    if(AOV.g) aoBake(P,N,C,n,G0.position); if(!mat.vertexColors) mat=aoMat(mat);
    geo.setAttribute('position',new THREE.BufferAttribute(P,3)); geo.setAttribute('normal',new THREE.BufferAttribute(N,3)); if(U) geo.setAttribute('uv',new THREE.BufferAttribute(U,2)); if(C) geo.setAttribute('color',new THREE.BufferAttribute(C,3)); geo.boundingSphere=new THREE.Sphere(new V3(CS[0],CS[1],CS[2]),CS[3]); const me=new THREE.Mesh(geo,mat); me.userData.lote=true; /* lote de casas: nunca pode ser refundido por flatCity, senão o pedaço da casa caída continua desenhado na cópia */ me.castShadow=me.receiveShadow=true; G0.add(me); me.updateMatrixWorld(true);
    if(mat===HDM){ (city.detM||(city.detM=[])).push(me); } /* o relevo das casas é só para quem está perto e no chão: de cima não se vê e custava 2% dos triângulos */ });
}
function houseBatch(h,on){ if(!h.segs||h.on===on) return; h.on=on; h.segs.forEach(s=>{ const p=s.geo.attributes.position; if(on) p.array.set(s.src,s.a); else p.array.fill(0,s.a,s.b); /* manda para a placa só o trecho desta casa (antes reenviava a cidade inteira a cada prédio atingido: era a travada da destruição) */ /* o trecho pendente só some quando a placa recebeu de fato (o three zera count para -1). Se a malha estava fora da tela, o envio ainda não aconteceu: junta com o pedido anterior em vez de trocar — sem isso o prédio caído fora de vista ficava de pé como fantasma */ const ur=p.updateRange; let lo=s.a, hi=s.b; if(ur.count>=0){ lo=Math.min(lo,ur.offset); hi=Math.max(hi,ur.offset+ur.count); } ur.offset=lo; ur.count=hi-lo; p.needsUpdate=true; }); }
const BUB_PANIC=['AAAAAH!','SOCORRO!','MINHA VACA!!','CORRE, ZÉ!','O AVIÃO VERMELHO!','EU SÓ VIM COMPRAR PÃO!','ESCONDE O GATO!','NÃO NA MINHA HORTA!','MÃÃÃE!','CHAMA OS AZUIS!','AI MEU DEUS!','DEIXA EU TERMINAR O CAFÉ!','QUEM PEDIU ISSO?!','MEU CHINELO!','FOI O VIZINHO!','SALVEM O BOLO!','AAAAAAAAAH!','A NOVELA VAI COMEÇAR!','CADÊ MEU DOG?!'];
const BUB_PARTY=['UHUUL!','VALEU, AZUL!','SALVOS!','É CAMPEÃO!','CHURRASCO HOJE!','EU SABIA!','VOLTA SEMPRE!','OLÊ OLÊ OLÊ!'];
const BUB_DOWN=['ai...','minha casa...','tô bem!','alguém viu meu chinelo?','de novo não...','e agora?','vou processar!','meu bolo...'];
const BUB_COW=['MUUU!','MUUUUUU!!','MÚÚÚ?!','MU.'];
const bubEls=[]; let bubT=0;
function cityDanger(){
  if(!city.alive||R.phase!=='play') return false; if(bombs.length) return true; if(R.stage==='melee') return true;
  for(let i=0;i<planes.length;i++){ const p=planes[i]; if(p.alive&&p.team==='A'&&Math.hypot(p.pos.x-CITY.x,p.pos.z-CITY.z)<1000) return true; }
  return false;
}
function destroyCity(p){
  if(!city.alive) return; city.alive=false;
  const lx=p.x-CITY.x, lz=p.z-CITY.z;
  explode(new V3(p.x,ZY(p.x)+12,p.z),3); explode(new V3(p.x+30,ZY(p.x+30)+8,p.z-20),2);
  city.houses.forEach(h=>{ const d=Math.hypot(h.x-lx,h.z-lz); city.queue.push({t:d/240+rand(0,.25),h}); });
  city.people.forEach(q=>{ const dx=q.x-lx, dz=q.z-lz, d=Math.hypot(dx,dz)||1; const k=clamp(1.3-d/320,.35,1.3); q.mode='fly'; q.vx=dx/d*rand(18,40)*k; q.vz=dz/d*rand(18,40)*k; q.vy=rand(26,55)*k; q.sx=rand(-9,9); q.sz=rand(-9,9); });
  civFlyAll(p);
  slowT=Math.max(slowT,1.1); shake+=1.2;
}
// ---- dano em casa individual: o avião (metralhadora, foguete, bomba) ou uma queda derruba casas isoladas,
// sem precisar da bomba final que arrasa a cidade inteira. As casas já tinham hp (frágeis), só não havia nada
// tirando esse hp fora da destruição total. Isso é colateral/espetáculo: NÃO vence o round nem zera a cidade.
let _houseBoom=false; // trava: a explosão de uma casa caindo não derruba as vizinhas em cascata descontrolada
function collapseHouse(h){
  if(!h.alive) return; h.alive=false; houseFall(h);
  if(city.burn.length<9&&Math.random()<.4) city.burn.push(new V3(CITY.x+h.x,ZY(CITY.x+h.x)+1.5,CITY.z+h.z));
}
function damageHousesAt(wp,rad,dmg,by){
  if(_houseBoom||typeof city==='undefined'||!city.alive||(typeof R!=='undefined'&&R.phase==='buy')) return;
  const alto=wp.y>ZY(wp.x)+30; if(wp.y>ZY(wp.x)+66) return;                                  // só explosões perto do chão derrubam casa
  const lx=wp.x-CITY.x, lz=wp.z-CITY.z; if(Math.hypot(lx,lz)>300&&Math.hypot(wp.x-ALTO.x,wp.z-ALTO.z)>300) return; // fora das duas cidades
  for(const h of city.houses){ if(!h.alive||alto&&!h.tower) continue;
    if(h.hp===undefined){ h.hp=h.hpMax=10; } // torre d'água / celeiro não tinham hp: dá um padrão pra serem destrutíveis também
    const reach=rad+(h.hx||6)*.5, d=Math.hypot(h.x-lx,h.z-lz); if(d>reach) continue; const gun=dmg<2; h.wp=wp.clone?wp.clone():new V3(wp.x,wp.y,wp.z); if(by) h.by=by;
    if(gun&&d>(h.hx||6)+(h.hz||6)) continue; h.hp-=gun?dmg*.05:dmg*(1-d/reach*.85)*(h.alto&&(h.hpMax||99)<=30?1.5:1); // bala só lasca o ponto atingido; explosão abala a casa toda
    if(h.hp>0) wreckHit(h,h.wp,gun?1.3:rad*.27,gun?dmg*.8:dmg*1.5,gun?5:9+rad*.35);
    if(h.hp<=0) collapseHouse(h);
  }
}
function cityUpdate(dt){
  civUpdate(dt);
  // explosões em cadeia
  for(let i=city.queue.length-1;i>=0;i--){ const e=city.queue[i]; e.t-=dt; if(e.t<=0){ city.queue.splice(i,1); const h=e.h; if(!h.alive) continue; h.alive=false; houseFall(h,true); const wp=new V3(CITY.x+h.x,ZY(CITY.x+h.x)+5,CITY.z+h.z); if(i%3===0) explode(wp,.7); else { for(let n=0;n<4;n++) pFire(wp.x,wp.y,wp.z,2.4,6); } city.burn.push(wp); } }
  if(city.burn.length){ for(let i=0;i<city.burn.length;i+=2){ const b=city.burn[i]; if(Math.random()<dt*6) pSmoke(b.x+rand(-4,4),b.y+4,b.z+rand(-4,4),true,2.4); if(Math.random()<dt*8) pFire(b.x+rand(-5,5),b.y+1,b.z+rand(-5,5),2,3); } }
  const camD=camera.position.distanceTo(CITY); if(camD>2600) { hideBubbles(); return; }
  const danger=cityDanger(), party=R.phase==='end'&&R.lastWin==='D'&&city.alive;
  for(let i=0;i<(R.stage==='live'?0:city.people.length);i++){
    const q=city.people[i]; q.t+=dt;
    if(q.mode==='fly'){
      q.vy-=30*dt; q.x+=q.vx*dt; q.z+=q.vz*dt; q.y+=q.vy*dt; q.g.rotation.x+=q.sx*dt; q.g.rotation.z+=q.sz*dt;
      if(q.aL){ q.aL.rotation.z=-2.6-Math.sin(q.t*25)*.6; q.aR.rotation.z=2.6+Math.sin(q.t*25)*.6; } else q.legs.forEach((l,k)=>{ l.rotation.x=Math.sin(q.t*30+k)*.8; });
      if(q.y<=.3&&q.vy<0){ q.y=.3; q.mode='down'; if(q.cow) q.g.rotation.set(0,rand(0,6.28),Math.PI/2); else q.g.rotation.set(-Math.PI/2,0,rand(0,6.28)); }
    } else if(q.mode==='down'){
      if(q.aL) q.aL.rotation.z=-.4-Math.max(0,Math.sin(q.t*2.5))*1.6; else q.legs.forEach((l,k)=>{ l.rotation.x=Math.sin(q.t*3+k)*.3; });
    } else {
      q.tt-=dt;
      if(danger){
        if(q.tt<=0){ q.tt=rand(.4,1.2); const a=rand(0,6.283); q.vx=Math.cos(a)*rand(8,12); q.vz=Math.sin(a)*rand(8,12); }
        if(q.aL){ q.aL.rotation.set(0,0,-2.7-Math.sin(q.t*18+q.ph)*.45); q.aR.rotation.set(0,0,2.7+Math.sin(q.t*18+q.ph+1)*.45); } q.y=.3+Math.abs(Math.sin(q.t*13+q.ph))*.7;
      } else if(party){
        q.vx*=.9; q.vz*=.9; q.y=.3+Math.abs(Math.sin(q.t*6+q.ph))*2.6; if(q.aL){ q.aL.rotation.set(0,0,-2.5-Math.sin(q.t*12)*.4); q.aR.rotation.set(0,0,2.5+Math.sin(q.t*12)*.4); }
      } else {
        if(q.tt<=0){ q.tt=rand(2,5); const a=rand(0,6.283), s=Math.random()<.35?0:rand(1.2,2.2); q.vx=Math.cos(a)*s; q.vz=Math.sin(a)*s; }
        const mv=(q.vx||q.vz)?1:0; if(q.aL){ q.aL.rotation.set(Math.sin(q.t*6)*.5*mv,0,-.12); q.aR.rotation.set(-Math.sin(q.t*6)*.5*mv,0,.12); } q.y=.3;
        if(q.cow){ q.vx*=.5; q.vz*=.5; const dx=q.x-PASTURE.x, dz=q.z-PASTURE.z, dp=Math.hypot(dx,dz); if(dp>PASTURE.r-6){ q.x=PASTURE.x+dx/dp*(PASTURE.r-6); q.z=PASTURE.z+dz/dp*(PASTURE.r-6); q.vx=-q.vx; q.vz=-q.vz; } }
      }
      if(q.legs){ const sp=Math.hypot(q.vx,q.vz); q.legs.forEach((l,k)=>{ l.rotation.x=Math.sin(q.t*sp*2.2+(k%2?0:Math.PI))*Math.min(.6,sp*.12); }); }
      q.x+=q.vx*dt; q.z+=q.vz*dt; const d=Math.hypot(q.x,q.z);
      if(d>255){ q.x*=255/d; q.z*=255/d; q.vx=-q.vx; q.vz=-q.vz; }
      if(d<30&&d>0){ q.x*=30/d; q.z*=30/d; }
      if(Math.abs(q.vx)+Math.abs(q.vz)>.01) q.g.rotation.y=Math.atan2(q.vx,q.vz);
    }
    q.g.position.set(q.x,q.y,q.z);
  }
  // balões de fala
  bubT-=dt;
  const talk=camD<1500&&(danger||party||(!city.alive&&R.phase!=='buy'));
  if(talk&&bubT<=0){
    bubT=danger?rand(.22,.5):rand(.5,1.1);
    const fr=city.people.length&&R.stage!=='live'?bubEls.find(b=>b.t<=0):null;
    if(fr){
      const q=pick(city.people); fr.q=q; fr.t=1.9;
      // sem mugidos nem gritos de fundo
    }
  }
  for(let i=0;i<bubEls.length;i++){
    const b=bubEls[i];
    if(b.t>0&&b.q){ b.t-=dt; _v1.set(CITY.x+b.q.x,ZY(CITY.x+b.q.x)+b.q.y+(b.q.mode==='down'?3:b.q.cow?6.5:8.5),CITY.z+b.q.z); toScreen(_v1,_sc);
      if(true){ b.el.style.opacity=0; } else { b.el.style.opacity=Math.min(1,b.t*2); b.el.style.transform='translate('+_sc.x+'px,'+_sc.y+'px) translate(-50%,-100%)'; } }
    else b.el.style.opacity=0;
  }
}
function hideBubbles(){ for(let i=0;i<bubEls.length;i++){ bubEls[i].t=0; bubEls[i].el.style.opacity=0; } }

/* faixas, calçadas, postes e placas soltas da cidade: uma malha por material */
function flatCity(){ const G=new THREE.Group(), hs=new Set(city.houses.map(h=>h.g)), pp=new Set(city.people.map(p=>p.g)); const L=city.g.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!o.userData.lote&&!hs.has(o)&&!pp.has(o)&&!Array.isArray(o.material)&&!o.material.transparent&&o.visible&&o.geometry.attributes.normal&&o.geometry.attributes.position.count<20000), by=new Map(); L.forEach(o=>{ const k=o.material.uuid; by.set(k,(by.get(k)||0)+1); }); const M=L.filter(o=>by.get(o.material.uuid)>1); if(!M.length) return; city.g.add(G); M.forEach(o=>G.add(o)); mergeStatic(G); }
