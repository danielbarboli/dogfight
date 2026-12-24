/* ================= RODADA 3: HELICÓPTEROS ================= */
const helis=[], HCAM={fp:false,p:null};
const _hq=new THREE.Quaternion();
const HPARTS={cockpit:{label:'Cabine',hp:50},rotor:{label:'Rotor',hp:90},tail:{label:'Cauda',hp:80},engine:{label:'Motor',hp:110},body:{label:'Fuselagem',hp:220}};
const H_ORDER=['cockpit','rotor','tail','engine','body'];
const HW_GUN={name:'METRALHADORA',rate:12,dmg:8,speed:420,spread:.006,col:0xfff0b0,len:9,th:.1};
const HW_GROUND={range:750,dmg:26};
const HW_RKT={name:'FOGUETES',dmg:70,speed:230,col:0xffe2a0};
function dashTex(){ const c=document.createElement('canvas'); c.width=256; c.height=96; const x=c.getContext('2d'); x.fillStyle='#16191d'; x.fillRect(0,0,256,96);
  [[8,8],[92,8],[176,8]].forEach((p,i)=>{ x.fillStyle='#0a1a10'; x.fillRect(p[0],p[1],72,72); x.strokeStyle='#3dff7a'; x.lineWidth=2; x.strokeRect(p[0]+2,p[1]+2,68,68);
    if(i===0){ x.beginPath(); x.moveTo(p[0]+6,p[1]+40); x.lineTo(p[0]+66,p[1]+32); x.stroke(); } else if(i===1){ x.beginPath(); x.arc(p[0]+36,p[1]+36,26,0,6.3); x.stroke(); x.beginPath(); x.moveTo(p[0]+36,p[1]+36); x.lineTo(p[0]+52,p[1]+20); x.stroke(); } else { for(let k=0;k<6;k++){ x.fillStyle='#3dff7a'; x.fillRect(p[0]+10,p[1]+10+k*10,20+Math.random()*40,4); } } });
  x.fillStyle='#ffb400'; x.fillRect(8,86,240,4); const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; return t; }
let DASH=null, HGLASS=null;
// helicóptero utilitário armado: fuselagem única que afina na cauda, vidros moldados na forma, foguetes, esquis, rotor de 4 pás
const HF=[[-3.55,.10,-.18,-.52],[-3.38,.48,.10,-.86],[-2.95,.88,.42,-1.16],[-2.30,1.16,.94,-1.34],[-1.55,1.34,1.32,-1.44],[-.4,1.40,1.42,-1.46],[.9,1.38,1.42,-1.42],[1.9,1.14,1.30,-1.12],[2.8,.70,1.02,-.42],[3.8,.44,.86,.0],[6.2,.28,.76,.24],[8.6,.17,.72,.42]];
function hfAt(z){ let i=0; while(i<HF.length-2&&z>HF[i+1][0]) i++; const a=HF[i],b=HF[i+1],t=clamp((z-a[0])/(b[0]-a[0]),0,1), s=(t*t*(3-2*t)+t)/2; return [1,2,3].map(k=>a[k]+(b[k]-a[k])*s); }
function hfPt(z,a,o){ const [w,t,b]=hfAt(z), e=z<2.4?.66:.9, ca=Math.cos(a), sa=Math.sin(a), cy=(t+b)/2, hh=(t-b)/2; return [Math.sign(ca)*Math.pow(Math.abs(ca),e)*(w+(o||0)),cy+Math.sign(sa)*Math.pow(Math.abs(sa),e)*(hh+(o||0)),z]; }
function hfPatch(z0,z1,a0,a1,o,sk){ const R=[]; for(let i=0;i<=14;i++){ const L=[]; for(let j=0;j<=12;j++){ const a=a0+(a1-a0)*j/12; L.push(hfPt(z0+(z1-z0)*i/14+(sk?sk*(j/12-.5):0),a,o)); } R.push(L); } return loft(R).toNonIndexed(); }
const HTEX={}; function heliTex(T){ if(HTEX[T]) return HTEX[T]; const W=1024,H=512,c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d'), r=mulberry(61), L=LIV[T]; g.fillStyle=T==='A'?'#5d4a30':'#4c5a3c'; g.fillRect(0,0,W,H);
  for(let i=0;i<46;i++){ g.fillStyle=(T==='A'?['#3f3222','#75603f','#4a3b27']:['#37442c','#5f6e4a','#2f3a2a'])[i%3]; g.globalAlpha=.75; const x=r()*W,y=r()*H,s=30+r()*70; g.beginPath(); for(let k=0;k<11;k++){ const a=k/11*6.283, d=s*(.6+r()*.7); g.lineTo(x+Math.cos(a)*d*1.7,y+Math.sin(a)*d); } g.fill(); } g.globalAlpha=1;
  const X=z=>(z+3.55)/12.15*W; g.fillStyle=L.base; g.fillRect(X(4.4),0,X(5.1)-X(4.4),H); g.fillStyle=L.mark; g.fillRect(X(4.28),0,4,H); g.fillRect(X(5.18),0,4,H);
  [.25,.75].forEach((v,k)=>insig(g,X(1.72),H*(1-v)+(k?-1:1)*4,27,T,(k?1:-1)*1.05,k?-1:1));
  g.fillStyle='rgba(6,9,8,.5)'; for(let i=0;i<=16;i++) g.fillRect(i*W/16,0,1.8,H); for(let j=0;j<=12;j++) g.fillRect(0,j*H/12,W,1.6); g.fillStyle='rgba(6,9,8,.38)'; for(let i=0;i<=16;i++) for(let y=5;y<H;y+=11) g.fillRect(i*W/16+6,y,2,2);
  g.strokeStyle='rgba(6,9,8,.85)'; g.lineWidth=3.5; [.25,.75].forEach(v=>{ g.strokeRect(X(-.35),H*(1-v)-62,X(1.05)-X(-.35),124); g.strokeRect(X(-1.75),H*(1-v)-62,X(-.55)-X(-1.75),124); });
  for(let i=0;i<120;i++){ g.fillStyle='rgba(180,186,180,'+(.1+r()*.3).toFixed(2)+')'; g.fillRect(r()*W,r()*H,1+r()*4,1+r()*2); } for(let i=0;i<24;i++){ const x=r()*W,y=r()*H,q=30+r()*80,gr=g.createRadialGradient(x,y,1,x,y,q); gr.addColorStop(0,'rgba(10,9,7,.22)'); gr.addColorStop(1,'rgba(10,9,7,0)'); g.fillStyle=gr; g.fillRect(x-q,y-q,q*2,q*2); }
  const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=8; return HTEX[T]=t; }
const HGEO={}; function heliGeo(T){ if(HGEO[T]) return HGEO[T]; const o=HGEO[T]={}, K=0x23272b, S=0x3a4046, Lm=0x9aa1a7;
  const shell=(z0,z1,n)=>{ const R=[]; for(let i=0;i<=n;i++){ const z=z0+(z1-z0)*i/n, L=[]; for(let j=0;j<=40;j++) L.push(hfPt(z,-Math.PI/2+j/40*Math.PI*2)); R.push(L); } const g=loft(R,true,(v,i,j)=>[(v[2]+3.55)/12.15,j]), I=g.index.array; for(let i=0;i<I.length;i+=3){ const t=I[i]; I[i]=I[i+1]; I[i+1]=t; } const N=g.attributes.normal.array; for(let i=0;i<N.length;i++) N[i]=-N[i]; return g; }; o.body=shell(-3.55,3.0,40); o.tail=shell(2.9,8.6,16);
  const P=Math.PI, gl=[hfPatch(-2.98,-1.72,P*.10,P*.47,.014,-.35),hfPatch(-2.98,-1.72,P*.53,P*.90,.014,.35),hfPatch(-3.2,-2.55,-P*.20,P*.02,.014),hfPatch(-3.2,-2.55,P*.98,P*1.20,.014),hfPatch(-1.58,-.62,P*.03,P*.25,.014),hfPatch(-1.58,-.62,P*.75,P*.97,.014),hfPatch(-.2,.9,P*.04,P*.22,.014),hfPatch(-.2,.9,P*.78,P*.96,.014)]; { let n=0; gl.forEach(g=>n+=g.attributes.position.array.length); const p=new Float32Array(n), q=new Float32Array(n); let k=0; gl.forEach(g=>{ p.set(g.attributes.position.array,k); q.set(g.attributes.normal.array,k); k+=g.attributes.position.array.length; }); o.glass=new THREE.BufferGeometry(); o.glass.setAttribute('position',new THREE.BufferAttribute(p,3)); o.glass.setAttribute('normal',new THREE.BufferAttribute(q,3)); }
  { const L=[]; [-1,1].forEach(s=>{ L.push(vrod([s*1.42,-2.12,-2.0],[s*1.42,-2.12,1.9],.075,S,8),vrod([s*1.42,-2.12,-2.0],[s*1.40,-1.82,-2.5],.07,S,8),vrod([s*.8,-1.3,-1.1],[s*1.42,-2.1,-1.2],.065,S),vrod([s*.8,-1.3,1.1],[s*1.42,-2.1,1.2],.065,S)); L.push(vbox(1.25,.12,.7,s*1.75,-.55,.1,S)); L.push(vcyl(.33,.33,1.75,16,'z',s*2.2,-.78,.0,0x474f3c),vcyl(.345,.345,.10,16,'z',s*2.2,-.78,-.84,K)); for(let k=0;k<7;k++){ const a=k/6*6.283, r=k<6?.20:0; L.push(vcyl(.072,.072,.10,8,'z',s*2.2+Math.cos(a)*r,-.78+Math.sin(a)*r,-.90,0x070707)); } L.push(vbox(.05,.05,1.3,s*1.44,.42,.35,K),vrod([s*1.42,.25,-.5],[s*1.42,-.3,-.5],.03,Lm)); });
    L.push(vpaint(new THREE.SphereGeometry(.30,16,12).translate(0,-1.0,-3.12),K),vpaint(new THREE.CircleGeometry(.17,16).rotateY(Math.PI).translate(0,-1.0,-3.425),0x3f86c8)); L.push(vrod([.3,1.4,2.2],[.3,2.3,2.9],.018,K),vrod([-.3,-1.2,2.4],[-.3,-1.6,2.9],.02,K),vbox(.4,.12,.8,0,-1.5,.4,K)); [-1,1].forEach(s=>L.push(vrod([s*.5,1.33,-1.62],[s*.44,.78,-2.52],.022,K))); o.bodyDet=vmerge(L); }
  { const L=[]; L.push(vbox(1.6,.22,.6,0,-.62,-2.35,K),vbox(.6,.7,.6,.45,-.75,-1.1,S),vbox(.6,.7,.6,-.45,-.75,-1.1,S),vrod([.45,-.9,-1.6],[.45,-.35,-1.7],.03,K)); [.5].forEach(()=>L.push(vrod([0,1.36,-1.5],[0,.50,-2.92],.035,K))); o.cockpitDet=vmerge(L); }
  { const L=[]; L.push(vbox(1.5,.62,2.5,0,1.62,.75,T==='A'?0x4c3c28:0x3f4c33),vbox(1.2,.3,1.7,0,1.98,.6,T==='A'?0x4c3c28:0x3f4c33)); [-1,1].forEach(s=>{ L.push(vcyl(.40,.46,2.5,18,'z',s*.86,1.60,.7,0x4b5259),vpaint(new THREE.TorusGeometry(.40,.05,8,22).translate(s*.86,1.60,-.55),Lm),vpaint(new THREE.CircleGeometry(.38,18).rotateY(Math.PI).translate(s*.86,1.60,-.50),0x08090a),vpaint(new THREE.CylinderGeometry(.25,.34,.9,14,1,true).rotateX(Math.PI/2).rotateY(s*.45).translate(s*1.06,1.62,2.25),0x2a211b)); for(let k=0;k<5;k++) L.push(vbox(.02,.34,.08,s*1.30,1.60,.1+k*.28,K)); }); o.engine=vmerge(L); }
  { const L=[]; L.push(vcyl(.16,.20,.75,12,'y',0,-.32,0,K),vcyl(.40,.46,.16,18,'y',0,0,0,S),vcyl(.20,.24,.24,14,'y',0,.14,0,Lm)); for(let k=0;k<4;k++){ const a=k*Math.PI/2; const bl=(r0,r1,c)=>{ const R=[]; for(let i=0;i<=5;i++){ const u=i/5,r=r0+(r1-r0)*u,tw=.16-.10*(r/7.2),d=-.0045*r*r; R.push([[-.21,0],[-.08,.035],[.12,.03],[.23,0],[.12,-.02],[-.08,-.022],[-.21,0]].map(q=>[q[0]*Math.cos(tw)-q[1]*Math.sin(tw),q[0]*Math.sin(tw)+q[1]+d+.02,r])); } return vpaint(loft(R).rotateY(a),c); }; L.push(bl(.95,6.75,0x1a1c1e),bl(6.75,7.2,0xe9b32a)); L.push(vpaint(new THREE.BoxGeometry(.16,.12,1.0).translate(0,.01,.65).rotateY(a),S)); } o.rotor=vmerge(L); o.disc=new THREE.CircleGeometry(7.2,48).rotateX(-Math.PI/2); }
  { const L=[], C=T==='A'?0x4c3c28:0x3f4c33, TC=T==='A'?0xb7271f:0x24466f; const f=foil(0,1,6,s=>[7.55+.95*s,1.35-.50*s,.14,0],(s,z,y)=>[y,.62+1.95*s,z]); L.push(vpaint(f,C)); const f2=foil(.72,1,3,s=>[7.55+.95*s,1.36-.50*s,.15,0],(s,z,y)=>[y,.62+1.95*s,z]); L.push(vpaint(f2,TC)); [-1,1].forEach(s=>L.push(vpaint(foil(0,1,5,q=>[6.55+.15*q,.75-.12*q,.09,0],(q,z,y)=>[s*(.15+1.35*q),.56+y,z]),C),vbox(.05,.62,.62,s*1.5,.60,7.0,TC))); L.push(vrod([0,.40,8.4],[0,-.10,8.75],.035,K)); o.tailDet=vmerge(L); const M=[vcyl(.09,.09,.22,10,'x',0,0,0,S)]; for(let k=0;k<3;k++){ const g=new THREE.BoxGeometry(.035,1.02,.17).translate(0,.55,0).rotateX(k*2.0944); M.push(vpaint(g,0x1a1c1e)); const g2=new THREE.BoxGeometry(.038,.13,.172).translate(0,1.0,0).rotateX(k*2.0944); M.push(vpaint(g2,0xe9b32a)); } o.trot=vmerge(M); }
  o.tailDet.computeBoundingSphere(); o.nav=new THREE.SphereGeometry(.08,8,6); return o; }

class Heli{
  constructor(name,isPlayer,team){ this.name=name; this.isPlayer=isPlayer; this.team=team; this.alive=false; this.items={}; this.kills=0; this.money=800; this.hitOrder=H_ORDER; this.bigR=13;
    this.root=new THREE.Group(); this.root.visible=false; scene.add(this.root); this.pos=this.root.position; this.q=this.root.quaternion; this.vel=new V3(); }
  build(){
    const r=this.root; while(r.children.length) r.remove(r.children[0]);
    const col=TEAMCOL[this.team], P={};
    const mk=(n)=>{ const g=new THREE.Group(); r.add(g); P[n]={name:n,group:g,mats:[],spheres:[],alive:true}; return P[n]; };
    const add=(p,geo,c,opt,x,y,z)=>{ const o=Object.assign({color:c,roughness:.5,metalness:.35},opt||{}); const m=new THREE.MeshStandardMaterial(o); p.mats.push({m,base:m.color.clone()}); const me=new THREE.Mesh(geo,m); me.position.set(x||0,y||0,z||0); me.castShadow=true; p.group.add(me); return me; };
    const sph=(p,x,y,z,rr)=>p.spheres.push({c:new V3(x,y,z),r:rr});
    const dark=0x2a2e33, T=this.team; const det=(p,L,o)=>{ const m=new THREE.MeshStandardMaterial(Object.assign({color:0xffffff,vertexColors:true,roughness:.5,metalness:.4},o||{})); p.mats.push({m,base:m.color.clone()}); const me=new THREE.Mesh(L.isBufferGeometry?L:vmerge(L),m); me.castShadow=me.receiveShadow=true; p.group.add(me); return me; };
    const skin=(p,geo)=>{ const m=new THREE.MeshStandardMaterial({color:0xffffff,map:heliTex(T),roughness:.55,metalness:.2}); p.mats.push({m,base:m.color.clone()}); const me=new THREE.Mesh(geo,m); me.castShadow=me.receiveShadow=true; p.group.add(me); return me; };
    const HG=heliGeo(T); let p;
    p=mk('body'); p.col=new THREE.Color(col.body); skin(p,HG.body); det(p,HG.bodyDet);
    [-1,1].forEach(s=>add(p,HG.nav,s<0?0xff2a2a:0x2aff5a,{emissive:s<0?0xff2020:0x20ff50,emissiveIntensity:3},s*1.52,.2,.6));
    sph(p,0,0,0,1.65); sph(p,0,0,1.8,1.35);
    p=mk('cockpit'); p.col=new THREE.Color(0x8fb6c8); const gl=new THREE.Mesh(HG.glass,HGLASS||(HGLASS=new THREE.MeshStandardMaterial({color:0x0f2430,roughness:.06,metalness:.35,side:THREE.DoubleSide}))); p.group.add(gl); p.glass=gl;
    if(!DASH) DASH=dashTex(); const dsh=new THREE.Mesh(new THREE.BoxGeometry(1.5,.42,.12),new THREE.MeshBasicMaterial({map:DASH,color:0x9a9a9a})); dsh.position.set(0,-.34,-2.35); dsh.rotation.x=-.45; p.group.add(dsh); this.dash=dsh; det(p,HG.cockpitDet);
    sph(p,0,.2,-2,1.05);
    p=mk('engine'); p.col=new THREE.Color(0x454b53); det(p,HG.engine); sph(p,0,1.15,.7,.95);
    p=mk('rotor'); p.col=new THREE.Color(0x1f2124); const hub=new THREE.Group(); hub.position.set(0,2.12,0); p.group.add(hub); { const m=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.5,metalness:.3}); p.mats.push({m,base:m.color.clone()}); const b=new THREE.Mesh(HG.rotor,m); b.castShadow=true; hub.add(b); }
    const disc=new THREE.Mesh(HG.disc,new THREE.MeshBasicMaterial({color:0x8a9299,transparent:true,opacity:.12,depthWrite:false,side:THREE.DoubleSide})); disc.position.y=2.14; p.group.add(disc); P.rotor.hub=hub; P.rotor.disc=disc; sph(p,0,1.9,0,1.3);
    p=mk('tail'); p.col=new THREE.Color(col.body); skin(p,HG.tail); det(p,HG.tailDet); add(p,HG.nav,0xff3020,{emissive:0xff2010,emissiveIntensity:3},0,2.62,8.75);
    const tr=new THREE.Group(); tr.position.set(.30,1.75,8.25); p.group.add(tr); { const b=new THREE.Mesh(HG.trot,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5})); tr.add(b); } P.tail.trot=tr;
    sph(p,0,.35,4,.7); sph(p,0,.6,7.5,.95);
    // metralhadora de queixo
    const gun=new THREE.Group(); gun.position.set(0,-1.2,-2.6); P.body.group.add(gun); const gb=new THREE.Mesh(new THREE.SphereGeometry(.28,10,8),new THREE.MeshStandardMaterial({color:dark,metalness:.6})); gun.add(gb); const br=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,1.2,8).rotateX(Math.PI/2).translate(0,0,-.6),new THREE.MeshStandardMaterial({color:0x15171a,metalness:.7})); gun.add(br); this.gun=gun;
    const hm=(this.isPlayer?1.3:1)*(this.items.armor?1.3:1);
    for(const k in P){ P[k].max=HPARTS[k].hp*hm; P[k].hp=P[k].max; P[k].a1=0; }
    this.parts=P; 
  }
  spawn(pos,yaw){ this.build(); this.alive=true; this.root.visible=true; this.pos.copy(pos); this.yaw=yaw; this.look=0; this.tiltP=0; this.tiltR=0; this.vel.set(0,0,0); this.in={fwd:0,side:0,up:0,yaw:0,fire:false,rkt:false};
    this.cool=0; this.heat=0; this.over=false; this.rockets=14+(this.items.rockets?8:0); this.rcd=0; this.flares=this.items.flares?3:1; this.flareT=0; this.camoT=0; this.markT=0; this.spin=0; this.rotW=28; this.rotA=0; this.landed=true; this.lastAtt=null; this.lastHitT=-9; this.grace=0; this.fireClock=1; this.firing=false; this.speed=0; this.fa=0;
    this.updateQ(); this.root.updateMatrixWorld(true); }
  center(out){ return this.root.localToWorld(out.set(0,0,.4)); }
  updateQ(){ _q1.setFromAxisAngle(AY,this.yaw); this.q.copy(_q1); _q1.setFromAxisAngle(AX,this.tiltP); this.q.multiply(_q1); _q1.setFromAxisAngle(AZ,this.tiltR); this.q.multiply(_q1); if(this.spin) { _q1.setFromAxisAngle(AX,this.spin*.6); this.q.multiply(_q1); } }
  aimDir(out){ out.set(0,0,-1); _q1.setFromAxisAngle(AX,this.look); out.applyQuaternion(_q1); _q1.setFromAxisAngle(AY,this.yaw); return out.applyQuaternion(_q1); }
  shade(p){ const t=1-p.hp/p.max; p.mats.forEach(e=>{ e.m.color.copy(e.base).lerp(BURN,Math.min(1,t*.65)); }); }
  hit(part,dmg,by,pt){
    if(!this.alive||!part.alive) return; if(R.stage==='live'&&this.landed&&this.fromDeck&&cityDist(this.pos)>CITY_R+400) return;
    this.lastAtt=by; this.lastHitT=time; part.hp=Math.max(0,part.hp-dmg); this.shade(part);
    if(pt) chunks(pt,partCol(part),2,12,false,this.vel);
    if(this.isPlayer){ vigT=Math.max(vigT,.5); shake+=.08; } else if(by&&by.isPlayer) hitFlash=1;
    if(part.hp<=0) this.breakPart(part,by);
  }
  breakPart(part,by){
    if(!part.alive) return; part.alive=false; const wp=part.group.getWorldPosition(new V3());
    if(part.name==='cockpit'||part.name==='body'){ this.kill(by,part.name==='cockpit'?'piloto':'fuselagem'); return; }
    if(part.name==='engine'){ this.onFire=true; for(let i=0;i<4;i++) pFire(wp.x,wp.y+1,wp.z,2,5); if(this.isPlayer) alertMsg('MOTOR DESTRUÍDO — AUTORROTAÇÃO, DESÇA!'); }
    else { const g=part.group; scene.attach(g); const v=this.vel.clone().add(new V3(rand(-8,8),rand(6,14),rand(-8,8))); debris.push({obj:g,vel:v,ang:new V3(rand(-4,4),rand(-9,9),rand(-4,4)),life:9,name:part.name,owner:null,a1:0,a2:0,big:false});
      if(this.isPlayer) alertMsg(part.name==='rotor'?'ROTOR ARRANCADO!':'CAUDA PERDIDA — VOCÊ VAI GIRAR!'); else if(by&&by.isPlayer){ popup(part.name==='rotor'?'ROTOR!':'CAUDA!',wp); slowT=Math.max(slowT,.2); } }
    for(let i=0;i<14;i++) pSpark(wp.x,wp.y,wp.z,40); sfx.crunch(wp); explode(wp,.4);
  }
  kill(by,why){
    if(!this.alive) return; this.alive=false;
    if(!by&&this.lastAtt&&time-this.lastHitT<10) by=this.lastAtt;
    explode(this.center(new V3()),1.3); chunks(this.center(new V3()),new THREE.Color(TEAMCOL[this.team].body),14,30,true,this.vel);
    debris.push({obj:this.root,vel:this.vel.clone().add(new V3(0,4,0)),ang:new V3(rand(-1,1),rand(-3,3),rand(-1,1)),life:12,name:'body',big:true,owner:this,a1:0,a2:0});
    this.wreck=this.root;
    if(by&&by!==this&&by.team!==this.team){ by.kills++; if(by.isPlayer){ feed('Você abateu o helicóptero de '+this.name,'p'); const c=(time-lastKillT<14)?++combo:(combo=1); lastKillT=time;
      addScore(130*c,c>=3?'ÁS DO AR! · x'+c:'HELI ABATIDO!'+(c>1?' · x'+c:''),this.pos); slowT=Math.max(slowT,.5);
      if(typeof giveMoney==='function'&&typeof R!=='undefined'&&R.stage==='live') giveMoney(by,160); } else feed(by.name+' ➜ '+this.name+(this.isPlayer?' (você)':''),by.team===player.team?'p':'e'); }
    if(this.isPlayer) alertMsg(why==='crash'?'VOCÊ CAIU':'HELICÓPTERO DESTRUÍDO');
    onDeath(this,by,why);
    this.root=new THREE.Group(); this.root.visible=false; scene.add(this.root); this.pos=this.root.position; this.q=this.root.quaternion;
  }
  update(dt){
    const P=this.parts, I=this.in, rot=P.rotor.alive, eng=P.engine.alive, tail=P.tail.alive;
    const spool=clamp(this.rotW/28,0,1), lift=rot?(eng?1:.45)*(.55+.45*P.rotor.hp/P.rotor.max)*(this.landed?spool*spool:1):0;
    if(!tail){ this.spinY=(this.spinY||0)+dt*1.5; this.yaw+=Math.min(3,this.spinY)*dt; /* sem cauda: gira, solta fumaça pelo toco e vai perdendo altura */ if(!this.landed){ this.vel.y-=(this.isPlayer?2.2:5.5)*dt; if(Math.random()<dt*22){ const bx=this.pos.x+Math.sin(this.yaw)*4, bz=this.pos.z+Math.cos(this.yaw)*4; smokeS.add(bx,this.pos.y+.6,bz,rand(-2,2),rand(1,4),rand(-2,2),rand(1.2,2.2),1.4,6,[.13,.12,.11],[.3,.29,.28],.6,.6,.5); } } } this.yaw+=I.yaw*(tail?1.6:.4)*dt;
    const c=Math.cos(this.yaw), s=Math.sin(this.yaw); const fx=-s, fz=-c, rx=c, rz=-s;
    // velocidade de cruzeiro: longe da cidade e sem inimigo perto, o helicóptero viaja bem mais rápido
    this.cruT=(this.cruT||0)-dt; if(this.cruT<=0){ this.cruT=.5; let near=false; if(R.stage==='live'&&cityDist(this.pos)>650){ for(const t of ALLU){ if(t.alive&&t.team!==this.team&&t.pos.distanceTo(this.pos)<550){ near=true; break; } } this.cruise=!near; } else this.cruise=false; }
    const cz=this.cruise&&I.fwd>.6?1.9:1;
    const eg=this.items&&this.items.engine?1.12:1, tf=I.fwd*(I.fwd>0?(R.stage==='live'?74:58):22)*lift*cz*eg, ts=I.side*26*lift;
    const tvx=fx*tf+rx*ts, tvz=fz*tf+rz*ts, k=Math.min(1,(this.landed?3:I.fwd||I.side?1.9:2.4)*dt); /* responde mais rápido e freia sozinho quando solta */
    // o rotor só empurra para onde o disco inclina: a aceleração tem limite, então a máquina tem peso, embala e precisa frear
    let ax=(tvx-this.vel.x)*k, az=(tvz-this.vel.z)*k; { const am=(this.landed?60:this.cruise?52:46)*dt, l=Math.hypot(ax,az); if(l>am){ ax*=am/l; az*=am/l; } } this.vel.x+=ax; this.vel.z+=az;
    const af=dt>0?(ax*fx+az*fz)/dt:0, as=dt>0?(ax*rx+az*rz)/dt:0; this.kr=(this.kr||0)*Math.max(0,1-2.4*dt); this.kp=(this.kp||0)*Math.max(0,1-2.4*dt);
    const agl=this.pos.y-heliFloor(this)-2.15*(this.sc||1); let tvy=(I.up*15*eg)*lift-(1-lift)*14; if(!rot) tvy=-60;
    if(rot&&!this.landed){ const tk=Math.min(1,Math.hypot(this.tiltP,this.tiltR)); tvy-=tk*tk*7*lift; // inclinado, sobra menos força para segurar o peso
      if(agl<11&&tvy<0) tvy*=.45+.55*clamp(agl/11,0,1); tvy+=Math.sin(time*1.3+this.pos.x*.01)*.35; } // efeito solo: o colchão de ar amortece a descida
    this.vel.y+=(tvy-this.vel.y)*Math.min(1,(rot?3:.6)*dt);
    if(this.onFire&&Math.random()<dt*30){ this.root.localToWorld(_cc.set(0,1.2,1.5)); pFire(_cc.x,_cc.y,_cc.z,1.6,3); pSmoke(_cc.x,_cc.y+1,_cc.z,true,1.6); }
    this.pos.addScaledVector(this.vel,dt);
    const lvz=this.vel.x*fx+this.vel.z*fz, lvx=this.vel.x*rx+this.vel.z*rz;
    { let tp=-lvz/58*.17-af*.0072, tr=-lvx/26*.12-as*.0085-I.yaw*Math.min(1,Math.abs(lvz)/60)*.16; if(this.landed){ tp=tr=0; if(agl<1&&!this.fromDeckNow){ const hx=terrainH(this.pos.x+fx*4,this.pos.z+fz*4)-terrainH(this.pos.x-fx*4,this.pos.z-fz*4), hr=terrainH(this.pos.x+rx*4,this.pos.z+rz*4)-terrainH(this.pos.x-rx*4,this.pos.z-rz*4); if(Math.abs(hx)<5&&Math.abs(hr)<5&&!heliFlat(this)){ tp=Math.atan2(hx,8); tr=Math.atan2(hr,8); } } }
      // corpo pendurado no rotor: inclina com mola e passa um pouco do ponto antes de assentar
      const hh=Math.min(dt,.033); this.tpV=(this.tpV||0)+((tp-this.tiltP)*22-(this.tpV||0)*6.4)*hh; this.trV=(this.trV||0)+((tr-this.tiltR)*22-(this.trV||0)*6.4)*hh; this.tiltP=clamp(this.tiltP+(this.tpV+this.kp)*hh,-.6,.6); this.tiltR=clamp(this.tiltR+(this.trV+this.kr)*hh,-.6,.6); }
    if(!rot) this.spin+=dt*1.2;
    this.updateQ();
    this.rotW+=((rot?(eng?28:18):0)-this.rotW)*Math.min(1,dt); this.rotA+=this.rotW*dt; if(rot) P.rotor.hub.rotation.y=this.rotA; if(tail) P.tail.trot.rotation.x=this.rotA*2.2; if(rot) P.rotor.disc.material.opacity=.08+.06*Math.min(1,this.rotW/28);
    this.speed=Math.hypot(this.vel.x,this.vel.z);
    // chão, água e convés
    let gh=terrainH(this.pos.x,this.pos.z), water=gh<0; gh=Math.max(0,gh);
    for(const t in BASES){ const B=BASES[t]; deckLocal(B,this.pos,_dl); if(Math.abs(_dl.lat)<29&&_dl.along>-38&&_dl.along<405){ gh=Math.max(gh,B.deckY); water=false; } }
    const hb=2.15*(this.sc||1), bottom=this.pos.y-hb;
    if(bottom<gh){
      const soft=this.vel.y>-10&&this.speed<16&&rot&&!water;
      if(soft){ this.pos.y=gh+hb; this.vel.y=Math.max(0,this.vel.y); this.vel.x*=.9; this.vel.z*=.9; this.landed=true; }
      else { if(water) pSplash(this.pos.x,this.pos.z,3); this.kill(null,'crash'); return; }
    } else if(bottom>gh+.5) this.landed=false;
    if(heliContact(this,dt)) return; rotorWash(this,dt,bottom-gh,water);
    if(Math.abs(this.pos.x)>3500||Math.abs(this.pos.z)>2800){ this.vel.x-=Math.sign(this.pos.x)*20*dt*(Math.abs(this.pos.x)>3500?1:0); this.vel.z-=Math.sign(this.pos.z)*20*dt*(Math.abs(this.pos.z)>2800?1:0); this.oob=true; } else this.oob=false;
    if(this.pos.y>900) this.vel.y=Math.min(this.vel.y,0);
    this.root.updateMatrixWorld(true);
    // armas
    if(this.flareT>0){ this.flareT-=dt; this.center(_cc); if(Math.random()<dt*18) fireS.add(_cc.x,_cc.y-1,_cc.z,rand(-25,25),rand(-14,4),rand(-25,25),rand(1.2,2),4.5,1.5,FL0,FL1,1,-12,.4); }
    this.cool-=dt; this.rcd-=dt;
    if(this.isPlayer){ if(this.over&&this.heat<35) this.over=false; if(this.heat>=100) this.over=true; }
    if(I.fire&&!this.over&&R.phase==='play'){ while(this.cool<=0){ heliShoot(this); this.cool+=1/(this.isPlayer?HW_GUN.rate:5); if(this.isPlayer) this.heat+=1.15; } } else { if(this.cool<0) this.cool=0; if(this.isPlayer) this.heat=Math.max(0,this.heat-22*dt); }
    if(I.rkt&&this.rockets>0&&this.rcd<=0&&R.phase==='play'){ heliRocket(this); this.rcd=.22; this.rockets--; }
    // fumaça de dano
    for(const k in P){ const p=P[k]; if(!p.alive) continue; const r=p.hp/p.max; if(r<.5){ p.a1+=(.5-r)*40*dt; while(p.a1>=1){ p.a1-=1; p.group.children[0]&&p.group.children[0].getWorldPosition(_cc); pSmoke(_cc.x,_cc.y,_cc.z,r<.25,1.2); } } }
  }
}
/* o que está no centro da tela é para onde o cano aponta */
const _hf=new V3(), _hp=new V3();
function heliConverge(h,muz,dir){ if(!h.isPlayer||LIVE.auto) return; camera.getWorldDirection(_hf); if(_hf.dot(dir)<.8) return; const s0=Math.max(0,_hp.subVectors(muz,camera.position).dot(_hf))+6; _hp.copy(camera.position).addScaledVector(_hf,s0); let t=Math.min(520,rayWorld(_hp,_hf,700).t); _hp.addScaledVector(_hf,Math.max(20,t)); dir.subVectors(_hp,muz).normalize(); }
function heliShoot(h){
  let muz=h.gun.localToWorld(new V3(0,0,-1.3)); const dir=h.aimDir(new V3()); if(h.items&&h.items.guns){ h.mn=(h.mn||0)+1; if(h.mn%3) muz=h.root.localToWorld(new V3(h.mn%3===1?1.62:-1.62,-.40,-2.45)); }
  heliConverge(h,muz,dir);
  const sp=HW_GUN.spread*(h.isPlayer?1:2.5);
  if(h.isPlayer){ let best=null,bs=.07; for(const t of ALLU){ if(!t.alive||t.team===h.team) continue; _v3.subVectors(t.pos,muz); const d=_v3.length(); if(d>900) continue; const a=Math.acos(clamp(_v3.dot(dir)/d,-1,1)); if(a<bs){ bs=a; best=t; } } if(best){ _v3.subVectors(best.pos,muz); const d0=_v3.length(); _v3.addScaledVector(_v4.subVectors(best.vel,h.vel),d0/HW_GUN.speed); _v3.normalize(); dir.lerp(_v3,.5).normalize(); } }
  else if(h.aiTgt&&h.aiTgt.alive&&(h.aiTgt.flareT||0)<=0){ _v3.subVectors(h.aiTgt.pos,muz); const d0=_v3.length(); _v3.addScaledVector(_v4.subVectors(h.aiTgt.vel,h.vel),d0/HW_GUN.speed); _v3.normalize(); if(Math.acos(clamp(_v3.dot(dir),-1,1))<.3) dir.lerp(_v3,.85).normalize(); }
  dir.x+=rand(-sp,sp); dir.y+=rand(-sp,sp); dir.z+=rand(-sp,sp); dir.normalize();
  h.gun.lookAt(_v1.copy(muz).add(dir)); h.gun.rotateY(Math.PI);
  const vel=dir.clone().multiplyScalar(HW_GUN.speed).add(h.vel); h.shots=(h.shots||0)+1; let mesh=null;
  if(h.shots%2===0){ mesh=new THREE.Mesh(G.bullet,tracerMat(HW_GUN.col)); mesh.scale.set(HW_GUN.th,HW_GUN.th,HW_GUN.len); mesh.position.copy(muz); scene.add(mesh); }
  bullets.push({mesh,tr:!!mesh,pos:muz,vel,life:2.4,owner:h,dmg:HW_GUN.dmg*(h.items&&h.items.guns?1.3:1)});
  if(R.stage==='live'&&fighters.some(f=>f.alive&&f.team!==h.team&&f.pos.distanceTo(muz)<750)) fireRay(h,muz.clone(),dir.clone(),HW_GROUND);
  pFire(muz.x,muz.y,muz.z,.9,1); sfx.gun(muz,false);
}
function heliRocket(h){
  h.side=(h.side||1)*-1; const muz=h.root.localToWorld(new V3(h.side*2.25,-.6,-1)); const dir=h.aimDir(new V3()); heliConverge(h,muz,dir);
  if(!h.isPlayer&&h.aiTgt&&h.aiTgt.alive){ _v3.subVectors(h.aiTgt.pos,muz).normalize(); if(Math.acos(clamp(_v3.dot(dir),-1,1))<.25) dir.lerp(_v3,.7).normalize(); }
  const s=.012; dir.x+=rand(-s,s); dir.y+=rand(-s,s); dir.normalize();
  const vel=dir.clone().multiplyScalar(HW_RKT.speed).add(h.vel);
  const mesh=new THREE.Mesh(G.bullet,tracerMat(HW_RKT.col)); mesh.scale.set(.3,.3,2.6); mesh.position.copy(muz); scene.add(mesh);
  bullets.push({mesh,tr:true,rk:true,pos:muz,vel,life:4,owner:h,dmg:HW_RKT.dmg});
  pFire(muz.x,muz.y,muz.z,1.6,2); pSmoke(muz.x,muz.y,muz.z,false,1); sfx.gun(muz,true);
}
function heliAI(h,dt){
  const I=h.in; I.fire=false; I.rkt=false; I.yaw=0; I.fwd=0; I.side=0; I.up=0; if(h.grace>0) h.grace-=dt;
  let tgt=null,bd=1e9; for(const t of ALLU){ if(!t.alive||t.team===h.team||t.landState) continue; if(t.flareT>0&&t.pos.distanceTo(h.pos)>200) continue; const d=t.pos.distanceTo(h.pos); if(d<bd){ bd=d; tgt=t; } }
  if(R.stage==='live'&&(!tgt||bd>900)){ for(const f of fighters){ if(!f.alive||f.team===h.team||f.deck) continue; const d=f.pos.distanceTo(h.pos); if(d<700&&d<bd){ bd=d; tgt=f; } }
    if(h.team==='A'){ for(const g of GUARDS){ if(!g.alive) continue; const d=g.pos.distanceTo(h.pos)-120; if(d<700&&d<bd){ bd=d; tgt=g; } }
      // sem ninguém por perto: derruba as casas em volta do próximo ponto para abrir caminho
      if(!tgt||bd>650){ const sp=sitePos(LIVE.site||SITES[0]); let hb=null,hd=1e9; for(const hs of city.houses){ if(!hs.alive||hs.hp==null) continue; const d=Math.hypot(CITY.x+hs.x-sp.x,CITY.z+hs.z-sp.z); if(d<140&&d<hd){ hd=d; hb=hs; } }
        if(hb){ if(!h.hTgt||h.hTgt.h!==hb) h.hTgt={h:hb,alive:true,team:'X',vel:new V3(),pos:new V3(CITY.x+hb.x,ZY(CITY.x+hb.x)+(hb.h||8)*.5,CITY.z+hb.z)}; h.hTgt.alive=hb.alive; tgt=h.hTgt; bd=tgt.pos.distanceTo(h.pos); } } } } h.aiTgt=tgt;
  const gh=Math.max(0,terrainH(h.pos.x,h.pos.z)); let ahead=gh; for(let k=1;k<=3;k++) ahead=Math.max(ahead,terrainH(h.pos.x+h.vel.x*k*1.2,h.pos.z+h.vel.z*k*1.2));
  let wantY=Math.max(ahead+60,gh+60); if(cityDist(h.pos)<215) wantY=Math.max(wantY,ZY(h.pos.x)+74); // acima dos prédios
  if(tgt){
    _v1.subVectors(h.pos,tgt.pos); _v1.y=0; if(_v1.lengthSq()<1) _v1.set(1,0,0); _v1.normalize();
    _v1.applyAxisAngle?_v1.applyAxisAngle(AY,h.orb||.4):0;
    const goal=_v2.copy(tgt.pos).addScaledVector(_v1,h.isSniper?420:260); wantY=Math.max(wantY,tgt.pos.y+15);
    _v3.subVectors(goal,h.pos); const c=Math.cos(h.yaw), s=Math.sin(h.yaw); const lz=-(_v3.x*-s+_v3.z*-c)*-1, lx=_v3.x*c+_v3.z*-s;
    I.fwd=clamp(( _v3.x*-s+_v3.z*-c)/90,-1,1); I.side=clamp(lx/90,-1,1);
    const want=Math.atan2(-(tgt.pos.x-h.pos.x),-(tgt.pos.z-h.pos.z)); let dy=want-h.yaw; while(dy>Math.PI) dy-=Math.PI*2; while(dy<-Math.PI) dy+=Math.PI*2; I.yaw=clamp(dy*2.2,-1,1);
    const dh=Math.hypot(tgt.pos.x-h.pos.x,tgt.pos.z-h.pos.z); h.look=clamp(Math.atan2(tgt.pos.y-h.pos.y,dh),-.9,.5);
    h.fireClock-=dt; if(h.fireClock<=0){ h.firing=!h.firing; h.fireClock=h.firing?rand(1.2,2.2):rand(.6,1.4); }
    if(R.phase==='play'&&h.grace<=0&&Math.abs(dy)<.18&&bd<650&&(h.firing||!tgt.isPlayer)&&(tgt.flareT||0)<=0) I.fire=true;
    if(R.phase==='play'&&h.grace<=0&&Math.abs(dy)<.08&&bd>120&&bd<520&&Math.random()<dt*1.2) h.salvo=4;
    if(h.salvo>0){ I.rkt=true; if(h.rcd<=0) h.salvo--; }
    if(Math.random()<dt*.3) h.orb=rand(-.8,.8);
    if(h.flares>0&&tgt&&time-h.lastHitT<.2&&Math.random()<.04){ h.flares--; h.flareT=3; }
  }
  if(!tgt&&R.stage==='live'){ const sp=sitePos(LIVE.site||SITES[0]); const dx=sp.x-h.pos.x, dz=sp.z-h.pos.z, dd=Math.hypot(dx,dz);
    if(h.landed&&(h.rotW<24||(h.fromDeck&&LIVE.t<45&&crewOf(helis.indexOf(h)).some(g=>LIVE.mode[g]==='navio')))){ I.fwd=0; wantY=h.pos.y; }
    else if(h.fromDeck&&h.pos.y<60){ I.fwd=0; I.side=0; wantY=95; }
    else if(dd>140){ const want=Math.atan2(-dx,-dz); let dy=angTo(want-h.yaw); I.yaw=clamp(dy*2,-1,1); I.fwd=Math.abs(dy)<.6?1:.2; wantY=Math.max(wantY,Math.max(ahead,gh)+(h.pos.y-gh<25?40:120)); }
    else { h.orbA=(h.orbA||0)+dt*.25; const gx=sp.x+Math.cos(h.orbA)*110-h.pos.x, gz=sp.z+Math.sin(h.orbA)*110-h.pos.z; const want=Math.atan2(-gx,-gz); let dy=angTo(want-h.yaw); I.yaw=clamp(dy*2,-1,1); I.fwd=.5; wantY=Math.max(wantY,gh+90); } }
  if(R.stage==='live'&&h.fromDeck){ const wait=h.landed&&(h.rotW<24||(LIVE.t<45&&crewOf(helis.indexOf(h)).some(g=>LIVE.mode[g]==='navio'))); if(wait){ I.fwd=0; I.side=0; I.yaw=0; I.fire=false; I.rkt=false; wantY=h.pos.y; } else if(h.pos.y<60&&cityDist(h.pos)>CITY_R){ I.fwd=0; I.side=0; wantY=Math.max(wantY,95); } }
  if(wantY-h.pos.y>14) I.fwd=Math.min(I.fwd,wantY-h.pos.y>40?0:.3); // não avança contra o morro: sobe primeiro
  I.up=clamp((wantY-h.pos.y)/18,-1,1);
  for(const o of helis){ if(o===h||!o.alive||o.team!==h.team) continue; _v1.subVectors(h.pos,o.pos); const d=_v1.length(); if(d<45&&d>.1){ const c=Math.cos(h.yaw), s=Math.sin(h.yaw); I.side=clamp(I.side+(_v1.x*c+_v1.z*-s)/d*1.2,-1,1); I.fwd=clamp(I.fwd+(_v1.x*-s+_v1.z*-c)/d*1.2,-1,1); I.up=clamp(I.up+(_v1.y>=0?.6:-.6),-1,1); } }
}
function heliUpdate(dt){
  const me=helis[0];
  if(me.alive) readHeliInput(me,dt); else if(R.deathT>0&&pMode()==='heli') R.deathT-=dt;
  for(let i=1;i<helis.length;i++){ const h=helis[i]; if(h.alive) heliAI(h,dt); }
  for(const h of helis) if(h.alive) h.update(dt);
  for(let i=0;i<helis.length;i++) for(let k=i+1;k<helis.length;k++){ const a=helis[i], b=helis[k]; if(a.alive&&b.alive&&a.team!==b.team&&a.pos.distanceTo(b.pos)<10){ a.kill(b,'colisão'); b.kill(a,'colisão'); } }
  baseDefense(dt);
}
function readHeliInput(h,dt){
  const I=h.in; I.fwd=(keys.KeyW?1:0)-(keys.KeyS?1:0); I.side=(keys.KeyD?1:0)-(keys.KeyA?1:0); I.up=(keys.Space?1:0)-(keys.KeyX||keys.ControlLeft?1:0);
  I.yaw=(keys.KeyQ?1:0)-(keys.KeyE?1:0);
  if(!mouse.locked&&mouse.px!==undefined){ const nx=mouse.px/innerWidth*2-1, ny=mouse.py/innerHeight*2-1; if(Math.abs(nx)>.1) I.yaw-=Math.sign(nx)*(Math.abs(nx)-.1)*1.4; h.look+=(clamp(-ny*.9,-.9,.5)-h.look)*Math.min(1,4*dt); }
  I.yaw=clamp(I.yaw,-1.2,1.2);
  I.fire=!!mouse.down; I.rkt=!!mouse.right;
}
function spawnHelis(){
  const list=helis.filter(h=>h.team==='D');
  list.forEach((h,i)=>{ const a=i/list.length*6.283, p=new V3(CITY.x+Math.cos(a)*260,0,CITY.z+Math.sin(a)*260); p.y=Math.max(0,terrainH(p.x,p.z))+130+i*10; h.spawn(p,Math.atan2(-(RED_BASE.x-p.x),-(RED_BASE.z-p.z))); h.landed=false; h.grace=3; });
}
function clearHelis(){ helis.forEach(h=>{ h.alive=false; h.root.visible=false; }); }
let heliCam=0;
function heliCamera(dt){
  let h=helis[0];
  if(!h.alive&&R.deathT<=0){ if(!R.spec||!R.spec.alive||!(R.spec instanceof Heli)) R.spec=helis.find(x=>x.alive&&x.team===player.team)||helis.find(x=>x.alive)||h; h=R.spec; }
  if(h===helis[0]&&h.alive&&HCAM.fp&&!LIVE.auto){
    // câmera estável: posição suavizada e orientação montada a partir do RUMO (yaw) com pitch/roll amortecidos,
    // em vez de copiar a atitude do heli direto — assim não treme junto com o rotor/inclinação.
    if(h.parts.cockpit.glass) h.parts.cockpit.glass.visible=false; // esconde a cúpula de vidro na visão de dentro — senão ela cobre a tela de azul
    const tp=h.root.localToWorld(_o.set(0,.45,-1.3));
    camera.position.lerp(tp,1-Math.exp(-20*dt));
    _hq.setFromAxisAngle(AY,h.yaw);
    _q1.setFromAxisAngle(AX,h.look-h.tiltP*.5); _hq.multiply(_q1);
    _q1.setFromAxisAngle(AZ,h.tiltR*.4); _hq.multiply(_q1);
    camera.quaternion.slerp(_hq,1-Math.exp(-14*dt));
    camera.fov+=(74-camera.fov)*Math.min(1,5*dt); h.parts.rotor.disc.visible=true;
  } else {
    if(helis[0]&&helis[0].parts&&helis[0].parts.cockpit&&helis[0].parts.cockpit.glass) helis[0].parts.cockpit.glass.visible=true; // 3ª pessoa: cúpula de volta
    if(h.alive&&!h.isPlayer===false&&!LIVE.auto){ // por fora, mas mirando de verdade: a câmera olha para onde os tiros vão
      const hk=h.sc||1, d=h.aimDir(_o), fy=_v2.set(-Math.sin(h.yaw),0,-Math.cos(h.yaw)); HCAM.p=HCAM.p||new V3(); _v1.copy(h.pos).addScaledVector(d,-11*hk).addScaledVector(fy,-5*hk); _v1.y=h.pos.y+(5.4-h.look*3)*hk-d.y*5*hk; const gy=Math.max(0,terrainH(_v1.x,_v1.z))+2; if(_v1.y<gy) _v1.y=gy;
      if(HCAM.p.distanceTo(_v1)>60) HCAM.p.copy(_v1); HCAM.p.lerp(_v1,1-Math.exp(-11*dt)); camera.position.copy(HCAM.p); _hq.setFromAxisAngle(AY,h.yaw); _q1.setFromAxisAngle(AX,h.look-.05); _hq.multiply(_q1); camera.quaternion.slerp(_hq,1-Math.exp(-16*dt)); camera.fov+=(66-camera.fov)*Math.min(1,4*dt); return h.pos; }
    const c=Math.cos(h.yaw), s=Math.sin(h.yaw), hk=h.sc||1; _v1.set(h.pos.x+s*24*hk,h.pos.y+8*hk,h.pos.z+c*24*hk);
    if(!h.alive&&h.wreck) _v1.copy(h.wreck.position).add(_o.set(20,12,20));
    camera.position.lerp(_v1,1-Math.exp(-6*dt)); camera.lookAt(h.alive?_v2.set(h.pos.x-s*20*hk,h.pos.y+2*hk,h.pos.z-c*20*hk):(h.wreck?h.wreck.position:h.pos)); camera.fov+=(66-camera.fov)*Math.min(1,4*dt);
  }
  return h.alive?h.pos:(h.wreck?h.wreck.position:h.pos);
}
