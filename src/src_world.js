/* ================= terreno: montanhas, vales e mar ================= */
const RED_BASE=new V3(-2600,0,300), BLUE_BASE=new V3(2650,0,-250), CITY=new V3(1150,14,250), MENU_POS=new V3(1150,150,-150);
const TS=8400, TN=321, TC=TS/(TN-1), HG=new Float32Array(TN*TN);
const sstep=(a,b,x)=>{ const t=clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); };
function hsh(ix,iz){ let n=(Math.imul(ix|0,374761393)+Math.imul(iz|0,668265263))|0; n=Math.imul(n^(n>>>13),1274126177); n^=n>>>16; return (n>>>0)/4294967295; }
function vn(x,z){ const ix=Math.floor(x), iz=Math.floor(z); let fx=x-ix, fz=z-iz; fx=fx*fx*(3-2*fx); fz=fz*fz*(3-2*fz); const a=hsh(ix,iz),b=hsh(ix+1,iz),c=hsh(ix,iz+1),d=hsh(ix+1,iz+1); return a+(b-a)*fx+(c-a)*fz+(a-b-c+d)*fx*fz; }
function fbm(x,z,o){ let s=0,a=.5,f=1,n=0; for(let i=0;i<o;i++){ s+=vn(x*f,z*f)*a; n+=a; a*=.5; f*=2.02; } return s/n; }
function rawH(x,z){
  const u=x/1000, v=z/1000;
  let h=(fbm(u*1.2+7.3,v*1.2+3.1,4)-.42)*190;
  let r=0,a=1,f=.85; for(let o=0;o<5;o++){ let n=vn(u*f+31.7,v*f+17.2); n=1-Math.abs(2*n-1); r+=n*n*a; a*=.5; f*=2.03; }
  const band=Math.exp(-Math.pow((x+450)/1000,2))*(.75+.25*vn(v*.8,4.4));
  const scat=sstep(.58,.86,vn(u*.55+90,v*.55+40))*.8;
  h+=Math.max(band,scat)*r*440;
  const dc=Math.hypot(x-CITY.x,z-CITY.z); h=lerp(CITY.y,h,sstep(330,620,dc));
  for(const b of [RED_BASE,BLUE_BASE]){ const db=Math.hypot(x-b.x,z-b.z); h=Math.min(h,lerp(-45,h,sstep(450,950,db))); }
  const e=Math.max(Math.abs(x)/4000,Math.abs(z)/3300); h=lerp(h,-45,sstep(.86,1.02,e));
  return h;
}
for(let j=0;j<TN;j++) for(let i=0;i<TN;i++) HG[j*TN+i]=rawH(-TS/2+i*TC,-TS/2+j*TC);
function terrainH(x,z){
  const fx=(x+TS/2)/TC, fz=(z+TS/2)/TC; if(!(fx>=0&&fz>=0&&fx<TN-1&&fz<TN-1)) return -45;
  const i=fx|0, j=fz|0, tx=fx-i, tz=fz-j, k=j*TN+i; const a=HG[k],b=HG[k+1],c=HG[k+TN],d=HG[k+TN+1];
  return a+(b-a)*tx+(c-a)*tz+(a-b-c+d)*tx*tz;
}
function detailTex(){
  const c=document.createElement('canvas'); c.width=c.height=256; const x=c.getContext('2d'); const r=mulberry(77);
  x.fillStyle='#e6e6e6'; x.fillRect(0,0,256,256);
  for(let i=0;i<5000;i++){ const v=170+Math.floor(r()*85); x.fillStyle='rgb('+v+','+v+','+v+')'; const px=r()*256, py=r()*256; x.fillRect(px,py,1+r()*2.5,1+r()*2.5); }
  for(let i=0;i<900;i++){ const v=150+Math.floor(r()*60); x.strokeStyle='rgba('+v+','+v+','+v+',.55)'; x.lineWidth=1; const px=r()*256, py=r()*256; x.beginPath(); x.moveTo(px,py); x.lineTo(px+(r()-.5)*3,py-2-r()*5); x.stroke(); }
  for(let i=0;i<40;i++){ const v=200+Math.floor(r()*55); x.fillStyle='rgba('+v+','+v+','+v+',.35)'; x.beginPath(); x.arc(r()*256,r()*256,4+r()*14,0,6.3); x.fill(); }
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.encoding=THREE.sRGBEncoding; t.repeat.set(TS/45,TS/45); t.anisotropy=renderer.capabilities.getMaxAnisotropy(); return t;
}
(function(){
  const geo=new THREE.PlaneGeometry(TS,TS,TN-1,TN-1); geo.rotateX(-Math.PI/2);
  const pos=geo.attributes.position, col=new Float32Array(pos.count*3);
  const cSand=new THREE.Color(0xd4c496), cWet=new THREE.Color(0xb9a676), cShal=new THREE.Color(0x7fc7c0), cDeep=new THREE.Color(0x1f5f7a), cG1=new THREE.Color(0x6f8f45), cG2=new THREE.Color(0x4d6e36), cF=new THREE.Color(0x34502c), cDry=new THREE.Color(0x9c9460), cR=new THREE.Color(0x938c80), cR2=new THREE.Color(0x6c675f), cS=new THREE.Color(0xf6f9fc), tmp=new THREE.Color();
  for(let k=0;k<pos.count;k++){
    const x=pos.getX(k), z=pos.getZ(k); const i=clamp(Math.round((x+TS/2)/TC),0,TN-1), j=clamp(Math.round((z+TS/2)/TC),0,TN-1); const h=HG[j*TN+i]; pos.setY(k,h);
    const hx=HG[j*TN+Math.min(TN-1,i+1)]-HG[j*TN+Math.max(0,i-1)], hz=HG[Math.min(TN-1,j+1)*TN+i]-HG[Math.max(0,j-1)*TN+i]; const slope=Math.hypot(hx,hz)/(2*TC);
    const n=vn(x/60,z/60), n2=vn(x/400+5,z/400+9), n3=vn(x/900+11,z/900+3);
    if(h<-1.5) tmp.copy(cShal).lerp(cDeep,sstep(-2,-38,h)); else if(h<1.5) tmp.copy(cWet); else if(h<7) tmp.copy(cSand);
    else {
      tmp.copy(cG1).lerp(cG2,n2); if(n3>.62) tmp.lerp(cDry,(n3-.62)*2); if(n>.6) tmp.lerp(cF,.45);
      tmp.lerp(cG2,sstep(60,200,h)*.4);
      const rk=sstep(.55,1.0,slope)+sstep(230,380,h); if(rk>0) tmp.lerp(n>.5?cR:cR2,Math.min(1,rk));
      if(h>430+n*70) tmp.copy(cS).lerp(cR,sstep(.85,1.5,slope));
    }
    tmp.offsetHSL(0,0,(n-.5)*.06); col[k*3]=tmp.r; col[k*3+1]=tmp.g; col[k*3+2]=tmp.b;
  }
  geo.setAttribute('color',new THREE.BufferAttribute(col,3)); geo.computeVertexNormals();
  { const dt=detailTex(); const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,map:dt,bumpMap:dt,bumpScale:.25,roughness:.95,metalness:0,envMapIntensity:.4})); m.receiveShadow=true; scene.add(m); }
})();
// vegetação e pedras (cada tipo é um único objeto instanciado)
(function(){
  const r=mulberry(4242), M=new THREE.Matrix4(), Qt=new Q(), S=new V3(), P=new V3(), colr=new THREE.Color();
  const jag=(g,amt,seed)=>{ const pa=g.attributes.position, rr=mulberry(seed); for(let i=0;i<pa.count;i++){ const x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i), d=Math.hypot(x,z); if(d<1e-3) continue; const n=Math.sin(x*12.9+z*78.2+y*37.7)*43758.5; const k=1+((n-Math.floor(n))-.5)*amt; pa.setXYZ(i,x*k,y+(d>.3?-(n-Math.floor(n))*amt*.25:0),z*k); } g.computeVertexNormals(); return g; };
  const merge=list=>{ const arrs=list.map(g=>(g.index?g.toNonIndexed():g).attributes.position.array); let n=0; arrs.forEach(a=>n+=a.length); const out=new Float32Array(n); let o=0; arrs.forEach(a=>{ out.set(a,o); o+=a.length; }); const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(out,3)); g.computeVertexNormals(); return g; };
  const pine=merge([jag(new THREE.ConeGeometry(1,.62,11,2,true).translate(0,.42,0),.35,1),jag(new THREE.ConeGeometry(.84,.56,11,2,true).translate(0,.78,0),.35,2)]);
  const pine2=merge([jag(new THREE.ConeGeometry(.66,.52,10,2,true).translate(0,1.1,0),.35,3)]); const pine3=merge([jag(new THREE.ConeGeometry(.46,.5,9,2,true).translate(0,1.42,0),.3,4),jag(new THREE.ConeGeometry(.25,.4,8,1,true).translate(0,1.72,0),.25,5)]);
  const blob=(x,y,z,s,sd)=>{ const g=new THREE.IcosahedronGeometry(s,2); const pa=g.attributes.position, rr=mulberry(sd); for(let i=0;i<pa.count;i++){ const vx=pa.getX(i),vy=pa.getY(i),vz=pa.getZ(i); const n=Math.sin(vx*5.1+vy*7.3+vz*3.7+sd)*.5+Math.sin(vx*11+vz*9+sd)*.25; const k=1+n*.16; pa.setXYZ(i,vx*k+x,vy*k*.85+y,vz*k+z); } return g; };
  const round=merge([blob(0,1.55,0,.9,1),blob(.55,1.3,.2,.6,2),blob(-.5,1.35,-.25,.62,3),blob(.1,1.95,-.3,.55,4),blob(-.2,1.2,.5,.5,5)]);
  const trunk=new THREE.CylinderGeometry(.12,.18,1,5); trunk.translate(0,.5,0);
  const rock=new THREE.DodecahedronGeometry(1,0);
  const mk=(geo,col,n,cast)=>{ const mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.92,flatShading:geo===rock,side:geo===round||geo===trunk||geo===rock?THREE.FrontSide:THREE.DoubleSide}); const im=new THREE.InstancedMesh(geo,mat,n); im.n=0; im.castShadow=!!cast; im.receiveShadow=true; im.hasCol=typeof im.setColorAt==='function'; if(!im.hasCol) mat.color.setHex(col); scene.add(im); return im; };
  const iPine=mk(pine,0x2d5a2a,2200,1), iPine2=mk(pine2,0x2d5a2a,2200,1), iPine3=mk(pine3,0x2d5a2a,2200,1), iRound=mk(round,0x4f8a3a,1700,1), iTrunk=mk(trunk,0x6b4a2f,3900,0), iRock=mk(rock,0x8a857c,900,1);
  const put=(im,c)=>{ im.setMatrixAt(im.n,M); if(im.hasCol&&c) im.setColorAt(im.n,c); im.n++; };
  const slopeAt=(x,z)=>Math.abs(terrainH(x+8,z)-terrainH(x-8,z))+Math.abs(terrainH(x,z+8)-terrainH(x,z-8));
  for(let t=0;t<40000&&(iPine.n<2200||iRound.n<1700);t++){
    const x=(r()-.5)*7600, z=(r()-.5)*6200; const h=terrainH(x,z); if(h<9||h>340) continue; if(vn(x/350+2,z/350+7)<.42) continue;
    if(Math.hypot(x-CITY.x,z-CITY.z)<340) continue; if(slopeAt(x,z)>14) continue;
    const isPine=h>110||vn(x/220,z/220)>.62;
    if(isPine&&iPine.n<2200){ const s=6+r()*8; S.set(s*.42,s*(1.8+r()*.7),s*.42); P.set(x,h-1,z); Qt.setFromAxisAngle(AY,r()*6); M.compose(P,Qt,S); colr.setHSL(.3+r()*.06,.5,.16+r()*.08); put(iPine,colr); colr.offsetHSL(0,0,.03); put(iPine2,colr); colr.offsetHSL(0,0,.03); put(iPine3,colr); S.set(s,s*.5,s); M.compose(P,Qt,S); put(iTrunk,null); }
    else if(!isPine&&iRound.n<1700){ const s=4+r()*4; S.set(s,s*(.8+r()*.4),s); P.set(x,h-.5,z); Qt.setFromAxisAngle(AY,r()*6); M.compose(P,Qt,S); colr.setHSL(.2+r()*.12,.55,.22+r()*.12); put(iRound,colr); S.set(s,s*1.8,s); M.compose(P,Qt,S); put(iTrunk,null); }
  }
  if(iTrunk.hasCol){ colr.setHex(0x5a3d26); for(let i=0;i<iTrunk.n;i++) iTrunk.setColorAt(i,colr); }
  for(let t=0;t<20000&&iRock.n<900;t++){
    const x=(r()-.5)*7600, z=(r()-.5)*6200; const h=terrainH(x,z); if(h<3) continue; const sl=slopeAt(x,z); if(sl<10&&h<200&&r()<.9) continue; if(Math.hypot(x-CITY.x,z-CITY.z)<340) continue;
    const s=3+r()*(h>200?14:7); S.set(s*(.8+r()*.6),s*(.5+r()*.5),s*(.8+r()*.6)); P.set(x,h-s*.2,z); Qt.setFromAxisAngle(_v1.set(r()-.5,1,r()-.5).normalize(),r()*6); M.compose(P,Qt,S); colr.setHSL(.08,.07,.3+r()*.16); put(iRock,colr);
  }
  [iPine,iPine2,iPine3,iRound,iTrunk,iRock].forEach(im=>{ im.count=im.n; if(im.instanceColor) im.instanceColor.needsUpdate=true; if(im.instanceMatrix) im.instanceMatrix.needsUpdate=true; });
})();

/* ================= fusão de malhas estáticas (menos chamadas de desenho) ================= */
function bake(root,keep){
  const P=[],N=[],C=[],rm=[];
  (function walk(o,pm){
    const ch=o.children.slice();
    for(let i=0;i<ch.length;i++){ const c=ch[i]; if(keep&&keep.indexOf(c)>=0) continue;
      c.updateMatrix(); const m=new THREE.Matrix4().multiplyMatrices(pm,c.matrix);
      const mt=c.material;
      if(c.isMesh&&!c.isInstancedMesh&&c.visible&&mt&&mt.type==='MeshStandardMaterial'&&!mt.map&&!mt.transparent&&c.geometry&&c.geometry.attributes&&c.geometry.attributes.position){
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
  const c=document.createElement('canvas'); c.width=128; c.height=512; const x=c.getContext('2d');
  x.fillStyle='#3b3f45'; x.fillRect(0,0,128,512);
  for(let i=0;i<700;i++){ x.fillStyle='rgba(255,255,255,'+(Math.random()*.05).toFixed(3)+')'; x.fillRect(Math.random()*128,Math.random()*512,2+Math.random()*8,1); }
  x.fillStyle='#e9e9e2'; for(let y=70;y<440;y+=30) x.fillRect(62,y,4,16);
  x.fillStyle='#f2c230'; x.fillRect(12,0,3,512); x.fillRect(113,0,3,512);
  x.fillStyle='#e9e9e2'; for(let i=0;i<7;i++){ x.fillRect(19+i*14,6,8,46); x.fillRect(19+i*14,460,8,46); }
  x.fillStyle='#16181b'; for(let i=0;i<4;i++){ x.fillRect(8,400-i*14,112,2); x.fillRect(8,98+i*14,112,2); }
  x.fillStyle=team==='A'?'#d8453a':'#4a8cf0'; x.fillRect(40,236,48,40); x.fillStyle='#fff'; x.font='bold 30px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(team==='A'?'V':'A',64,257);
  const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=8; return t;
}
function buildBase(team,pos){
  const toC=new V3(CITY.x-pos.x,0,CITY.z-pos.z).normalize();
  const g=new THREE.Group(); g.position.copy(pos); g.rotation.y=Math.atan2(toC.x,toC.z);
  const gray=new THREE.MeshStandardMaterial({color:0x5f666e,roughness:.7,metalness:.4}), dark=new THREE.MeshStandardMaterial({color:0x2c3036,roughness:.8,metalness:.3}), tc=new THREE.MeshStandardMaterial({color:team==='A'?0xc8372b:0x2f6fd6,roughness:.6}), red=new THREE.MeshStandardMaterial({color:0x7a2a24,roughness:.9});
  const add=(geo,mat,x,y,z)=>{ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; g.add(m); return m; };
  add(new THREE.BoxGeometry(44,14,400),gray,0,3,-100); add(new THREE.BoxGeometry(44.4,3,400.4),red,0,-3,-100);
  add(new THREE.BoxGeometry(30,13,34),gray,0,3.5,-314); add(new THREE.BoxGeometry(14,11,20),gray,0,4,-336);
  { const dt=deckTex(team); add(new THREE.BoxGeometry(58,2,436),new THREE.MeshStandardMaterial({map:dt,bumpMap:dt,bumpScale:.12,roughness:.85,metalness:.15}),0,11,-110); }
  { const cl=new THREE.InstancedMesh(new THREE.BoxGeometry(.9,.08,7),new THREE.MeshBasicMaterial({color:0xf4f0e0}),30), M5=new THREE.Matrix4(); for(let i=0;i<30;i++) cl.setMatrixAt(i,M5.makeTranslation(0,12.06,14-i*11)); g.add(cl);
    const rl=new THREE.InstancedMesh(new THREE.SphereGeometry(.45,6,4),new THREE.MeshBasicMaterial({color:0x7dffb0,fog:false}),60); for(let i=0;i<30;i++){ rl.setMatrixAt(i*2,M5.makeTranslation(-9,12.3,14-i*11)); rl.setMatrixAt(i*2+1,M5.makeTranslation(9,12.3,14-i*11)); } g.add(rl); }
  add(new THREE.BoxGeometry(12,24,40),gray,24,24,30); add(new THREE.BoxGeometry(13,6,22),tc,24,39,30); add(new THREE.BoxGeometry(14,2,14),dark,24,43,26);
  add(new THREE.CylinderGeometry(.5,.5,20,6),dark,24,52,24); const rad=add(new THREE.BoxGeometry(9,.6,1.2),dark,24,58,24); g.userData.radar=rad;
  add(new THREE.BoxGeometry(12.4,1.2,40.4),new THREE.MeshBasicMaterial({color:0x9fd8ff}),24,31,30);
  for(let i=0;i<5;i++){ add(new THREE.CylinderGeometry(2.5,3,4,8),gray,-24,14,-250+i*70); const b=add(new THREE.CylinderGeometry(.5,.5,8,6),dark,-24,17,-254+i*70); b.rotation.x=-.8; }
  // luzes do convés, faixa de toque e boias de aproximação (instanciadas)
  const lg=new THREE.SphereGeometry(.7,6,4), M4=new THREE.Matrix4(), qI=new Q(), sI=new V3(1,1,1), pI=new V3();
  const edge=new THREE.InstancedMesh(lg,new THREE.MeshBasicMaterial({color:0xfff2b8,fog:false}),88);
  for(let i=0;i<44;i++){ edge.setMatrixAt(i*2,M4.compose(pI.set(-28.6,12.4,106-i*10),qI,sI)); edge.setMatrixAt(i*2+1,M4.compose(pI.set(28.6,12.4,106-i*10),qI,sI)); } g.add(edge);
  const tdz=new THREE.InstancedMesh(lg,new THREE.MeshBasicMaterial({color:0x3dff7a,fog:false}),14);
  for(let i=0;i<7;i++){ tdz.setMatrixAt(i*2,M4.compose(pI.set(-21+i*7,12.4,107.5),qI,sI)); tdz.setMatrixAt(i*2+1,M4.compose(pI.set(-21+i*7,12.4,40),qI,sI)); } g.add(tdz);
  const buoy=new THREE.InstancedMesh(new THREE.SphereGeometry(1.6,8,6),new THREE.MeshBasicMaterial({color:0xffd06a,fog:false}),24);
  for(let i=0;i<8;i++){ const z=150+i*110; buoy.setMatrixAt(i*3,M4.compose(pI.set(0,1.5,z),qI,sI)); buoy.setMatrixAt(i*3+1,M4.compose(pI.set(-26,1.5,z),qI,sI)); buoy.setMatrixAt(i*3+2,M4.compose(pI.set(26,1.5,z),qI,sI)); } g.add(buoy);
  // espelho de pouso (meatball): antes era só uma caixa + bola laranja boiando em x=-31,y=15, sem apoio nenhum
  // (o "botão amarelo flutuando"). Agora fica numa plataforma presa na borda do convés, apoiada de verdade.
  add(new THREE.BoxGeometry(6,.4,5),gray,-30,12.2,60);                 // plataforma saindo da borda, no nível do convés
  add(new THREE.BoxGeometry(.5,3,.5),dark,-29.2,13.9,58); add(new THREE.BoxGeometry(.5,3,.5),dark,-29.2,13.9,62); // pernas de apoio
  const lens=add(new THREE.BoxGeometry(3,3,1),dark,-31,14,60);         // caixa do espelho, assentada na plataforma
  const ball=new THREE.Mesh(new THREE.SphereGeometry(1.1,10,8),new THREE.MeshBasicMaterial({color:0xffa020,fog:false})); ball.position.set(-31,14,60.7); g.add(ball);
  [-2,2].forEach(dz=>{ const dl=new THREE.Mesh(new THREE.SphereGeometry(.4,8,6),new THREE.MeshBasicMaterial({color:0x3dff7a,fog:false})); dl.position.set(-31,14,60.7+dz); g.add(dl); }); // luzes verdes de referência ao lado
  scene.add(g); g.updateMatrixWorld(true);
  const L=v=>g.localToWorld(v), o=L(new V3());
  const dir=L(new V3(0,0,-1)).sub(o).normalize(), side=L(new V3(1,0,0)).sub(o).normalize();
  const deckY=pos.y+12.2;
  BASES[team]={g,pos:pos.clone(),deckY,dir,side,td:L(new V3(0,12.2,74)),tdP:L(new V3(0,12.2+1.85,74)),app:L(new V3(0,140,1000)),qDeck:new Q().setFromAxisAngle(AY,Math.atan2(-dir.x,-dir.z)),crew:[],radar:rad};
}
buildBase('A',RED_BASE); buildBase('D',BLUE_BASE);

/* ================= a cidade e seus moradores ================= */
const city={g:new THREE.Group(),houses:[],people:[],alive:true,queue:[],burn:[]};
const PASTURE={x:195,z:175,r:52};
function houseTex(hex,variant){
  const c=document.createElement('canvas'); c.width=c.height=512; const x=c.getContext('2d'); const r=mulberry((hex+(variant||0)*104729)%99991);
  const col='#'+hex.toString(16).padStart(6,'0'); x.fillStyle=col; x.fillRect(0,0,512,512);
  // reboco: manchas, sujeira, escorridos de chuva
  for(let i=0;i<5000;i++){ const v=r(); x.fillStyle=v>.5?'rgba(255,250,240,'+(r()*.06).toFixed(3)+')':'rgba(40,30,20,'+(r()*.07).toFixed(3)+')'; x.fillRect(r()*512,r()*512,1+r()*4,1+r()*4); }
  for(let i=0;i<10;i++){ const px=r()*512,py=r()*512,rad=30+r()*90; const gr=x.createRadialGradient(px,py,2,px,py,rad); gr.addColorStop(0,'rgba(60,50,35,'+(.05+r()*.1).toFixed(2)+')'); gr.addColorStop(1,'rgba(60,50,35,0)'); x.fillStyle=gr; x.fillRect(px-rad,py-rad,rad*2,rad*2); }
  const g2=x.createLinearGradient(0,330,0,512); g2.addColorStop(0,'rgba(50,40,25,0)'); g2.addColorStop(1,'rgba(50,40,25,.35)'); x.fillStyle=g2; x.fillRect(0,330,512,182);
  for(let i=0;i<40;i++){ const px=r()*512; x.fillStyle='rgba(40,35,30,'+(r()*.08).toFixed(3)+')'; x.fillRect(px,r()*120,1+r()*3,80+r()*300); }
  // rachaduras
  x.strokeStyle='rgba(30,25,20,.45)'; x.lineWidth=1.2; for(let i=0;i<5;i++){ let px=r()*512,py=r()*400; x.beginPath(); x.moveTo(px,py); for(let k=0;k<7;k++){ px+=(r()-.5)*26; py+=r()*18; x.lineTo(px,py); } x.stroke(); }
  // base de pedra com musgo
  for(let y=448;y<512;y+=16) for(let xx=-(y/16%2)*20;xx<512;xx+=40){ const v=95+Math.floor(r()*45); x.fillStyle='rgb('+v+','+(v-4)+','+(v-12)+')'; x.fillRect(xx+2,y+2,36,13); }
  for(let i=0;i<120;i++){ x.fillStyle='rgba(60,85,40,'+(r()*.35).toFixed(2)+')'; x.fillRect(r()*512,490+r()*22,3+r()*6,2+r()*3); }
  // porta de tábuas
  x.fillStyle='#4a3020'; x.fillRect(206,262,100,186); for(let k=0;k<5;k++){ x.fillStyle=k%2?'#563824':'#4f3322'; x.fillRect(210+k*19,266,17,182); x.fillStyle='rgba(0,0,0,.35)'; x.fillRect(227+k*19,266,2,182); }
  x.fillStyle='#2a2a2a'; x.fillRect(214,300,86,5); x.fillRect(214,400,86,5); x.fillStyle='#b8a060'; x.fillRect(288,350,6,6);
  x.fillStyle='rgba(0,0,0,.4)'; x.fillRect(200,256,112,7);
  // janelas com moldura, vidro escuro com reflexo, venezianas e escorrido do peitoril
  [[56,140],[360,140],[56,300],[360,300]].forEach((wp,i)=>{ if(i>1&&r()<.5) return; const ww=96,wh=104;
    x.fillStyle='#e8e2d4'; x.fillRect(wp[0]-8,wp[1]-8,ww+16,wh+16);
    const gl=x.createLinearGradient(wp[0],wp[1],wp[0]+ww,wp[1]+wh); gl.addColorStop(0,'#55626c'); gl.addColorStop(.45,'#1c2329'); gl.addColorStop(.55,'#2c3740'); gl.addColorStop(1,'#14191d'); x.fillStyle=gl; x.fillRect(wp[0],wp[1],ww,wh);
    x.fillStyle='#e8e2d4'; x.fillRect(wp[0]+ww/2-3,wp[1],6,wh); x.fillRect(wp[0],wp[1]+wh/2-3,ww,6);
    x.fillStyle='rgba(255,255,255,.12)'; x.beginPath(); x.moveTo(wp[0],wp[1]+wh*.7); x.lineTo(wp[0]+ww*.4,wp[1]); x.lineTo(wp[0]+ww*.55,wp[1]); x.lineTo(wp[0],wp[1]+wh); x.fill();
    if(r()<.6){ const sc=r()<.5?'#4b5a3e':'#5a3a2a'; [-38,ww+8].forEach(ox=>{ x.fillStyle=sc; x.fillRect(wp[0]+ox,wp[1]-6,30,wh+12); x.fillStyle='rgba(0,0,0,.25)'; for(let k=0;k<8;k++) x.fillRect(wp[0]+ox+2,wp[1]+k*14,26,3); }); }
    x.fillStyle='#bdb3a0'; x.fillRect(wp[0]-12,wp[1]+wh+8,ww+24,8); x.fillStyle='rgba(40,30,20,.18)'; x.fillRect(wp[0]+10,wp[1]+wh+16,ww-20,60); });
  x.fillStyle='rgba(0,0,0,.25)'; x.fillRect(0,0,512,10);
  const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=8; return t;
}
function roofTex(hex,variant){
  const c=document.createElement('canvas'); c.width=c.height=256; const x=c.getContext('2d'); const r=mulberry((hex+(variant||0)*52361)%79999);
  const R=(hex>>16)&255,G=(hex>>8)&255,B=hex&255; x.fillStyle='rgb('+R+','+G+','+B+')'; x.fillRect(0,0,256,256);
  for(let y=0;y<256;y+=16){ for(let xx=-(y/16%2)*8;xx<256;xx+=16){ const k=.75+r()*.4; x.fillStyle='rgb('+Math.floor(R*k)+','+Math.floor(G*k)+','+Math.floor(B*k)+')'; x.beginPath(); x.moveTo(xx,y); x.lineTo(xx+16,y); x.lineTo(xx+16,y+12); x.quadraticCurveTo(xx+8,y+17,xx,y+12); x.fill(); x.fillStyle='rgba(0,0,0,.35)'; x.fillRect(xx,y+12,16,2); } }
  for(let i=0;i<30;i++){ x.fillStyle='rgba('+(r()<.5?'40,50,30':'20,18,15')+','+(r()*.25).toFixed(2)+')'; x.beginPath(); x.arc(r()*256,r()*256,4+r()*16,0,7); x.fill(); }
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(2,2); t.encoding=THREE.sRGBEncoding; t.anisotropy=8; return t;
}
function cowTex(){
  const c=document.createElement('canvas'); c.width=128; c.height=64; const x=c.getContext('2d'); x.fillStyle='#f4f1ea'; x.fillRect(0,0,128,64);
  x.fillStyle='#1d1d1d'; for(let i=0;i<9;i++){ x.beginPath(); x.ellipse(Math.random()*128,Math.random()*64,6+Math.random()*12,5+Math.random()*9,Math.random()*3,0,6.3); x.fill(); }
  const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; return t;
}
(function(){
  const r=mulberry(1971), g=city.g; g.position.copy(CITY); scene.add(g);
  const wallC=[0xd9cfbd,0xc9b99a,0xb8a888,0xa89f92,0xcbb79a,0x9c8f7d,0xd4c6ab,0xb09a7a], WVAR=4, wm=[];
  wallC.forEach(c=>{ for(let v=0;v<WVAR;v++){ const t=houseTex(c,v); wm.push(new THREE.MeshStandardMaterial({color:0xffffff,map:t,bumpMap:t,bumpScale:.35,roughness:.85})); } });
  const roofC=[0x8a4a34,0x74402e,0x5a4c44,0x6e5546], RVAR=3, roofMs=[];
  roofC.forEach(c=>{ for(let v=0;v<RVAR;v++){ const t=roofTex(c,v); roofMs.push(new THREE.MeshStandardMaterial({color:0xffffff,map:t,bumpMap:t,bumpScale:.5,roughness:.85})); } });
  const box=new THREE.BoxGeometry(1,1,1); box.translate(0,.5,0); const roof=new THREE.ConeGeometry(.75,1,4); roof.rotateY(Math.PI/4); roof.translate(0,.5,0);
  const gtex=(base,n,seed,rep,dark)=>{ const c=document.createElement('canvas'); c.width=c.height=256; const x=c.getContext('2d'); const rr=mulberry(seed); x.fillStyle=base; x.fillRect(0,0,256,256);
    for(let i=0;i<n;i++){ const px=rr()*256, py=rr()*256, l=rr(); x.fillStyle=l>.5?'rgba(255,255,230,'+(.05+rr()*.1).toFixed(3)+')':'rgba(0,'+(dark?0:20)+',0,'+(.06+rr()*.14).toFixed(3)+')'; if(dark) x.fillRect(px,py,1+rr()*2,1+rr()*2); else { x.save(); x.translate(px,py); x.rotate((rr()-.5)*.8); x.fillRect(0,0,1,3+rr()*5); x.restore(); } }
    for(let i=0;i<14;i++){ const px=rr()*256, py=rr()*256, rad=20+rr()*50; const gr=x.createRadialGradient(px,py,1,px,py,rad); gr.addColorStop(0,dark?'rgba(0,0,0,.08)':'rgba(120,100,40,.12)'); gr.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=gr; x.fillRect(0,0,256,256); }
    const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rep,rep); t.encoding=THREE.sRGBEncoding; t.anisotropy=8; return t; };
  const groundT=gtex('#66783f',9000,5,48); const ground=new THREE.Mesh(new THREE.CircleGeometry(320,48),new THREE.MeshStandardMaterial({color:0xffffff,map:groundT,bumpMap:groundT,bumpScale:.18,roughness:1})); ground.rotation.x=-Math.PI/2; ground.position.y=.25; ground.receiveShadow=true; g.add(ground);
  const roadT=gtex('#55565a',6000,9,1,true), road=new THREE.MeshStandardMaterial({color:0xffffff,map:roadT,bumpMap:roadT,bumpScale:.1,roughness:.95}), line=new THREE.MeshBasicMaterial({color:0xe8e2c8}), walkT=gtex('#bfb6a3',4000,13,22), walk=new THREE.MeshStandardMaterial({color:0xffffff,map:walkT,bumpMap:walkT,bumpScale:.12,roughness:1});
  [[560,14],[14,560]].forEach(a=>{ const rt=road.map.clone(); rt.needsUpdate=true; rt.repeat.set(a[0]/14,a[1]/14); const rdm=road.clone(); rdm.map=rt; const s=new THREE.Mesh(new THREE.PlaneGeometry(a[0]+6,a[1]+6),walk); s.rotation.x=-Math.PI/2; s.position.y=.38; s.receiveShadow=true; g.add(s); const m=new THREE.Mesh(new THREE.PlaneGeometry(a[0],a[1]),rdm); m.rotation.x=-Math.PI/2; m.position.y=.45; m.receiveShadow=true; g.add(m); });
  for(let i=-260;i<=260;i+=22){ if(Math.abs(i)<40) continue; const a=new THREE.Mesh(new THREE.PlaneGeometry(8,.6),line); a.rotation.x=-Math.PI/2; a.position.set(i,.5,0); g.add(a); const b=new THREE.Mesh(new THREE.PlaneGeometry(.6,8),line); b.rotation.x=-Math.PI/2; b.position.set(0,.5,i); g.add(b); }
  const plaza=new THREE.Mesh(new THREE.CircleGeometry(36,28),new THREE.MeshStandardMaterial({color:0xd8ccb0,roughness:1})); plaza.rotation.x=-Math.PI/2; plaza.position.y=.55; g.add(plaza);
  const fount=new THREE.Mesh(new THREE.CylinderGeometry(7,8,2,18),new THREE.MeshStandardMaterial({color:0x9aa0a6})); fount.position.y=1.2; g.add(fount);
  const fw=new THREE.Mesh(new THREE.CylinderGeometry(6.3,6.3,.3,18),new THREE.MeshStandardMaterial({color:0x4fa8e0,roughness:.2,metalness:.3})); fw.position.y=2.1; g.add(fw);
  const fs=new THREE.Mesh(new THREE.CylinderGeometry(.8,1.2,5,10),new THREE.MeshStandardMaterial({color:0xb8bec4})); fs.position.y=3.5; g.add(fs);
  { const blade=new THREE.ConeGeometry(.12,1,3); blade.translate(0,.5,0); const gm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9}); const N=9000; const im=new THREE.InstancedMesh(blade,gm,N); im.receiveShadow=true; const Mx=new THREE.Matrix4(), Pp=new V3(), Sc=new V3(), Qq=new THREE.Quaternion(), Cc=new THREE.Color(), gr=mulberry(31); let n=0;
    for(let t=0;t<60000&&n<N;t++){ const px=(gr()-.5)*620, pz=(gr()-.5)*620, d=Math.hypot(px,pz); if(d>310||d<38) continue; if(Math.abs(px)<12||Math.abs(pz)<12) continue; const inField=Math.abs(px+150)<48&&Math.abs(pz-120)<30; if(inField&&gr()<.7) continue;
      const cl=1+Math.floor(gr()*3); for(let k=0;k<cl&&n<N;k++){ const s=inField?.16+gr()*.1:.2+gr()*.22; Pp.set(px+(gr()-.5)*1.2,.05,pz+(gr()-.5)*1.2); Qq.setFromEuler(new THREE.Euler((gr()-.5)*.26,gr()*6.28,(gr()-.5)*.26)); Sc.set(s,s*(1.1+gr()*.6),s); Mx.compose(Pp,Qq,Sc); im.setMatrixAt(n,Mx); if(im.setColorAt){ Cc.setHSL(.2+gr()*.07,.3+gr()*.15,.17+gr()*.12); im.setColorAt(n,Cc); } n++; } }
    im.count=n; if(im.instanceColor) im.instanceColor.needsUpdate=true; g.add(im); }
  // igreja
  const ch=new THREE.Group(); ch.position.set(70,0,-80);
  const wch=new THREE.MeshStandardMaterial({color:0xffffff,map:houseTex(0xf3efe6),roughness:.8}), roofM=roofMs[0];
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
  // casas
  for(let gx=-250;gx<=250;gx+=36) for(let gz=-250;gz<=250;gz+=36){
    const px=gx+(r()-.5)*10, pz=gz+(r()-.5)*10; const d=Math.hypot(px,pz);
    if(d>270||d<50||Math.abs(px)<22||Math.abs(pz)<22) continue;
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
      if(r()<.6){ addWall(w*.5,2.4,dd*.5,-w*.1,-dd*.1).position.y=h+1.1; } } // caixa d'água no topo
    else if(arch<.84){ h=(r()<.3?10:6)+r()*3; addWall(w,h,dd); addPyr(w*1.08,3.5+r()*2,dd*1.08,h); // casa em L
      const w2=w*.62, d2=dd*.6, off=w*.5+w2*.5-1; addWall(w2,h*.92,d2,off,dd*.18); addPyr(w2*1.12,3+r()*1.5,d2*1.12,h*.92,off,dd*.18); bw=w+w2; }
    else { h=(r()<.25?11:6)+r()*3.5; addWall(w,h,dd); addPyr(w*1.08,4+r()*2,dd*1.08,h); // casa com alpendre
      const pc=new THREE.Mesh(box,rmat); pc.scale.set(w*1.12,.7,dd*.5); pc.position.set(0,h*.6,dd*.6); pc.castShadow=true; hg.add(pc);
      [[-w*.42,dd*.58],[w*.42,dd*.58]].forEach(pp=>{ const cl=new THREE.Mesh(box,wmat); cl.scale.set(.8,h*.6,.8); cl.position.set(pp[0],0,pp[1]); cl.castShadow=true; hg.add(cl); }); }
    g.add(hg); { const odd=Math.round(hg.rotation.y/(Math.PI/2))%2!==0; city.houses.push({g:hg,x:px,z:pz,alive:true,col:wallC[Math.floor(ci/WVAR)],hx:(odd?dd:bw)/2+.5,hz:(odd?bw:dd)/2+.5,h:h+3,hp:5,hpMax:5}); }
  }
  // palmeiras, postes e carros
  const trunkM=new THREE.MeshStandardMaterial({color:0x8a6a45,roughness:.9}), leafM=new THREE.MeshStandardMaterial({color:0x3e8f3a,roughness:.8,side:THREE.DoubleSide,flatShading:true}), cocoM=new THREE.MeshStandardMaterial({color:0x5a3d1e});
  const leafG=new THREE.ConeGeometry(1.2,7,4); leafG.translate(0,3.5,0); leafG.rotateX(Math.PI/2-.35); leafG.scale(1,.25,1);
  [[30,30],[-30,30],[30,-30],[-30,-30],[48,0],[-48,0],[0,48],[0,-48],[110,24],[-110,-24],[24,-150],[-24,160]].forEach(pp=>{
    const p=new THREE.Group(); p.position.set(pp[0],0,pp[1]); const tr=new THREE.Mesh(new THREE.CylinderGeometry(.45,.75,13,7),trunkM); tr.position.y=6.5; tr.rotation.z=(r()-.5)*.2; tr.castShadow=true; p.add(tr);
    for(let i=0;i<6;i++){ const lf=new THREE.Mesh(leafG,leafM); lf.position.y=13; lf.rotation.y=i/6*Math.PI*2+r()*.3; lf.castShadow=true; p.add(lf); }
    for(let i=0;i<3;i++){ const cc=new THREE.Mesh(new THREE.SphereGeometry(.45,6,5),cocoM); cc.position.set(Math.cos(i*2)*.6,12.3,Math.sin(i*2)*.6); p.add(cc); }
    g.add(p);
  });
  const poleM=new THREE.MeshStandardMaterial({color:0x3b3f45,metalness:.6}), lampM=new THREE.MeshBasicMaterial({color:0xfff1c1});
  for(let i=-240;i<=240;i+=60){ if(Math.abs(i)<45) continue; [[i,10],[10,i]].forEach(pp=>{ const p=new THREE.Mesh(new THREE.CylinderGeometry(.2,.3,8,6),poleM); p.position.set(pp[0],4,pp[1]); g.add(p); const l=new THREE.Mesh(new THREE.BoxGeometry(1.2,.5,1.2),lampM); l.position.set(pp[0],8.2,pp[1]); g.add(l); }); }
  const carC=[0x6b2a24,0x2d3a46,0x8a8a82,0xc8c2b4,0x3f4a3a,0x4a3d36], glassM=new THREE.MeshStandardMaterial({color:0x223344,roughness:.1,metalness:.6}), tireM=new THREE.MeshStandardMaterial({color:0x151515}); const wheelG=new THREE.CylinderGeometry(.55,.55,.4,10); wheelG.rotateZ(Math.PI/2);
  for(let i=0;i<10;i++){ const c=new THREE.Group(); const along=(r()<.5?-1:1)*(60+r()*180), alongX=r()<.5; c.position.set(alongX?along:(r()<.5?-11:11),0,alongX?(r()<.5?-11:11):along); c.rotation.y=alongX?Math.PI/2:0;
    const bm=new THREE.MeshStandardMaterial({color:carC[i%carC.length],roughness:.35,metalness:.5}); const b1=new THREE.Mesh(new THREE.BoxGeometry(2.2,1,4.6),bm); b1.position.y=1.05; b1.castShadow=true; c.add(b1); const b2=new THREE.Mesh(new THREE.BoxGeometry(2,1,2.4),glassM); b2.position.set(0,1.95,-.2); c.add(b2);
    [[-1.1,1.4],[1.1,1.4],[-1.1,-1.4],[1.1,-1.4]].forEach(w=>{ const wh=new THREE.Mesh(wheelG,tireM); wh.position.set(w[0],.55,w[1]); c.add(wh); }); g.add(c); }
  // pasto com cerca
  const postM=new THREE.MeshStandardMaterial({color:0x7a5a3a,roughness:.9});
  for(let i=0;i<26;i++){ const a=i/26*Math.PI*2; const p=new THREE.Mesh(new THREE.BoxGeometry(.5,3.4,.5),postM); p.position.set(PASTURE.x+Math.cos(a)*PASTURE.r,1.7,PASTURE.z+Math.sin(a)*PASTURE.r); g.add(p); }
  [1.6,2.9].forEach(y=>{ const rl=new THREE.Mesh(new THREE.TorusGeometry(PASTURE.r,.15,4,40),postM); rl.rotation.x=Math.PI/2; rl.position.set(PASTURE.x,y,PASTURE.z); g.add(rl); });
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
    g.add(c); city.people.push({g:c,cow:true,legs,x:hx,z:hz,y:.3,vx:0,vz:0,vy:0,mode:'walk',t:r()*10,tt:0,ph:r()*6,hx,hz,sx:0,sz:0});
  }
  city.houses.forEach(h=>bake(h.g));
  bake(g,city.houses.map(h=>h.g).concat(city.people.map(q=>q.g)));
})();
function resetCity(){
  city.alive=true; city.queue.length=0; city.burn.length=0;
  city.houses.forEach(h=>{ h.alive=true; h.g.visible=true; });
  if(typeof spawnCivs==='function') spawnCivs();
  city.people.forEach(q=>{ q.x=q.hx; q.z=q.hz; q.y=.3; q.vx=q.vz=q.vy=0; q.mode='walk'; q.g.rotation.set(0,0,0); q.g.position.set(q.x,q.y,q.z); });
}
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
  explode(new V3(p.x,CITY.y+12,p.z),3); explode(new V3(p.x+30,CITY.y+8,p.z-20),2);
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
  if(!h.alive) return; h.alive=false; h.g.visible=false;
  const wp=new V3(CITY.x+h.x,CITY.y+((h.h||8)*.45),CITY.z+h.z);
  _houseBoom=true; explode(wp,.9); _houseBoom=false;
  chunks(wp,new THREE.Color(h.col),12,32,true,null);
  for(let n=0;n<5;n++) pFire(wp.x,wp.y,wp.z,2.2,5);
  city.burn.push(wp);
}
function damageHousesAt(wp,rad,dmg){
  if(_houseBoom||typeof city==='undefined'||!city.alive||(typeof R!=='undefined'&&R.phase==='buy')) return;
  if(wp.y>CITY.y+30) return;                                  // só explosões perto do chão derrubam casa
  const lx=wp.x-CITY.x, lz=wp.z-CITY.z; if(Math.hypot(lx,lz)>300) return; // fora da cidade
  for(const h of city.houses){ if(!h.alive) continue;
    if(h.hp===undefined){ h.hp=h.hpMax=10; } // torre d'água / celeiro não tinham hp: dá um padrão pra serem destrutíveis também
    const reach=rad+(h.hx||6)*.5, d=Math.hypot(h.x-lx,h.z-lz); if(d>reach) continue;
    h.hp-=dmg*(1-d/reach*.5);
    if(h.hp<=0) collapseHouse(h);
    else pSmoke(CITY.x+h.x,CITY.y+(h.h||8)*.6,CITY.z+h.z,false,1.5);
  }
}
function cityUpdate(dt){
  civUpdate(dt);
  // explosões em cadeia
  for(let i=city.queue.length-1;i>=0;i--){ const e=city.queue[i]; e.t-=dt; if(e.t<=0){ city.queue.splice(i,1); const h=e.h; if(!h.alive) continue; h.alive=false; h.g.visible=false; const wp=new V3(CITY.x+h.x,CITY.y+5,CITY.z+h.z); if(i%3===0) explode(wp,.7); else { for(let n=0;n<4;n++) pFire(wp.x,wp.y,wp.z,2.4,6); } chunks(wp,new THREE.Color(h.col),6,26,true,null); city.burn.push(wp); } }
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
    if(b.t>0&&b.q){ b.t-=dt; _v1.set(CITY.x+b.q.x,CITY.y+b.q.y+(b.q.mode==='down'?3:b.q.cow?6.5:8.5),CITY.z+b.q.z); toScreen(_v1,_sc);
      if(true){ b.el.style.opacity=0; } else { b.el.style.opacity=Math.min(1,b.t*2); b.el.style.transform='translate('+_sc.x+'px,'+_sc.y+'px) translate(-50%,-100%)'; } }
    else b.el.style.opacity=0;
  }
}
function hideBubbles(){ for(let i=0;i<bubEls.length;i++){ bubEls[i].t=0; bubEls[i].el.style.opacity=0; } }
