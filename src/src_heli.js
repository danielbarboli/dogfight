/* ================= RODADA 3: HELICÓPTEROS ================= */
const helis=[];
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
let DASH=null;
class Heli{
  constructor(name,isPlayer,team){ this.name=name; this.isPlayer=isPlayer; this.team=team; this.alive=false; this.items={}; this.kills=0; this.money=800; this.hitOrder=H_ORDER; this.bigR=13;
    this.root=new THREE.Group(); this.root.visible=false; scene.add(this.root); this.pos=this.root.position; this.q=this.root.quaternion; this.vel=new V3(); }
  build(){
    const r=this.root; while(r.children.length) r.remove(r.children[0]);
    const col=TEAMCOL[this.team], P={};
    const mk=(n)=>{ const g=new THREE.Group(); r.add(g); P[n]={name:n,group:g,mats:[],spheres:[],alive:true}; return P[n]; };
    const add=(p,geo,c,opt,x,y,z)=>{ const o=Object.assign({color:c,roughness:.5,metalness:.35},opt||{}); const m=new THREE.MeshStandardMaterial(o); p.mats.push({m,base:m.color.clone()}); const me=new THREE.Mesh(geo,m); me.position.set(x||0,y||0,z||0); me.castShadow=true; p.group.add(me); return me; };
    const sph=(p,x,y,z,rr)=>p.spheres.push({c:new V3(x,y,z),r:rr});
    const dark=0x2a2e33, glass={color:0x9fd8ff,roughness:.05,metalness:.1,transparent:true,opacity:.35,depthWrite:false};
    let p=mk('body');
    { const pr=[[3.35,0],[3.2,.42],[2.85,.82],[2.2,1.22],[1.2,1.5],[0,1.58],[-1.2,1.52],[-2.2,1.25],[-2.9,.85],[-3.3,.48],[-3.42,0]].map(q=>new THREE.Vector2(q[1],q[0]));
      const fg=new THREE.LatheGeometry(pr,32).rotateX(-Math.PI/2); const fu=add(p,fg,col.body,{metalness:.45,roughness:.42},0,-.1,-.2); fu.scale.set(.86,.92,1);
      if(typeof panelTex==='function'){ const fm=fu.material; fm.map=panelTex('body',false,2,1); fm.bumpMap=fm.map; fm.bumpScale=.15; }
      add(p,new THREE.BoxGeometry(1.5,.12,3.4),0x1d2024,{metalness:.5},0,-1.38,-.3);
      [-1,1].forEach(s=>{ add(p,new THREE.BoxGeometry(.06,.9,.06),0x1d2024,{metalness:.6},s*1.38,-.2,-.6); add(p,new THREE.SphereGeometry(.09,8,6),s<0?0xff2a2a:0x2aff5a,{emissive:s<0?0xff2020:0x20ff50,emissiveIntensity:2.2},s*2.45,-.3,.3); });
      add(p,new THREE.SphereGeometry(.34,14,10),0x15171a,{metalness:.8,roughness:.15},0,-.65,-3.05); add(p,new THREE.CircleGeometry(.2,14),0x3a6bd8,{emissive:0x1a3a90,emissiveIntensity:.8,metalness:.9,roughness:.05},0,-.65,-3.4).rotation.y=Math.PI;
      add(p,new THREE.CylinderGeometry(.03,.03,1.1,5),0x1d2024,{},0,1.45,2.4).rotation.x=-.5; }
    { const ws=new THREE.Shape(); ws.moveTo(0,-.65); ws.lineTo(2.5,-.4); ws.lineTo(2.5,.35); ws.lineTo(0,.55); ws.lineTo(0,-.65); [-1,1].forEach(s=>{ const wg=new THREE.ExtrudeGeometry(ws,{depth:.14,bevelEnabled:false}).rotateX(Math.PI/2); const wm=add(p,wg,col.body,{metalness:.45,roughness:.45,side:THREE.DoubleSide},0,-.28,.3); wm.scale.x=s; wm.rotation.z=s*-.08; }); }
    [-1,1].forEach(s=>{ const pod=add(p,new THREE.CylinderGeometry(.32,.32,1.7,12).rotateX(Math.PI/2),dark,{metalness:.6},s*2.25,-.6,.2); for(let k=0;k<6;k++){ const a=k/6*6.283; add(p,new THREE.CircleGeometry(.08,8),0x111111,{},s*2.25+Math.cos(a)*.18,-.6+Math.sin(a)*.18,-.66); }
      add(p,new THREE.CylinderGeometry(.08,.08,4.6,8).rotateX(Math.PI/2),dark,{metalness:.6},s*1.35,-2.05,.1); add(p,new THREE.CylinderGeometry(.06,.06,.8,6),dark,{},s*1.25,-1.65,-1.2); add(p,new THREE.CylinderGeometry(.06,.06,.8,6),dark,{},s*1.25,-1.65,1.3); });
    add(p,new THREE.BoxGeometry(.9,.25,2.6),col.accent,{},0,.95,1.6);
    sph(p,0,0,0,1.65); sph(p,0,0,1.8,1.35);
    p=mk('cockpit');
    const gl=new THREE.Mesh(new THREE.SphereGeometry(1.35,22,16,0,Math.PI*2,0,Math.PI*.62),new THREE.MeshStandardMaterial(glass)); gl.scale.set(.95,.9,1.25); gl.position.set(0,.05,-1.85); p.group.add(gl); p.glass=gl;
    [[-.3,.95],[-.95,.8]].forEach(z=>{ const fr=add(p,new THREE.TorusGeometry(1.25,.04,6,24,Math.PI),dark,{},0,.05,-1.85+z[0]*1.2); fr.scale.set(.95*z[1],.9*z[1],1); });
    add(p,new THREE.BoxGeometry(.05,.05,2.6),dark,{},0,1.28,-1.7);
    if(!DASH) DASH=dashTex();
    const dsh=new THREE.Mesh(new THREE.BoxGeometry(1.5,.5,.12),new THREE.MeshBasicMaterial({map:DASH})); dsh.position.set(0,.05,-2.55); dsh.rotation.x=-.45; p.group.add(dsh);
    add(p,new THREE.BoxGeometry(1.7,.35,.6),0x1a1d21,{},0,-.25,-2.45);
    add(p,new THREE.BoxGeometry(.6,.7,.6),0x3a3f46,{},0,-.35,-.9); add(p,new THREE.CylinderGeometry(.03,.03,.7,6),dark,{},0,-.2,-1.55).rotation.x=.5;
    sph(p,0,.2,-2,1.05);
    p=mk('engine'); [-1,1].forEach(s=>{ add(p,new THREE.CylinderGeometry(.5,.56,2.4,18).rotateX(Math.PI/2),0x454b53,{metalness:.65,roughness:.35},s*.72,1.2,.6); add(p,new THREE.CircleGeometry(.42,18),0x0c0d0f,{},s*.72,1.2,-.61).rotation.y=Math.PI; add(p,new THREE.TorusGeometry(.46,.05,6,20),0x8a9099,{metalness:.9,roughness:.2},s*.72,1.2,-.6); add(p,new THREE.CylinderGeometry(.3,.38,.7,12).rotateZ(s*Math.PI/2.6),0x1a1a1a,{emissive:0xff4010,emissiveIntensity:.4,metalness:.7},s*1.25,1.15,1.75); }); add(p,new THREE.BoxGeometry(1.1,.5,2.6),col.accent,{metalness:.4},0,1.05,.7); sph(p,0,1.15,.7,.95);
    p=mk('rotor'); const hub=new THREE.Group(); hub.position.set(0,1.95,0); p.group.add(hub); add(p,new THREE.CylinderGeometry(.15,.15,.8,8),dark,{},0,1.6,0);
    add(p,new THREE.CylinderGeometry(.42,.42,.18,16),0x2c3035,{metalness:.8,roughness:.3},0,1.85,0); for(let k=0;k<4;k++){ const bs=new THREE.Shape(); bs.moveTo(-.2,0); bs.lineTo(-.2,7.0); bs.lineTo(-.05,7.25); bs.lineTo(.2,7.1); bs.lineTo(.2,0); bs.lineTo(-.2,0); const bg=new THREE.ExtrudeGeometry(bs,{depth:.05,bevelEnabled:false}).rotateX(Math.PI/2); const b=new THREE.Mesh(bg,new THREE.MeshStandardMaterial({color:0x1f2124,roughness:.55,metalness:.3})); b.rotation.y=k*Math.PI/2; b.castShadow=true; hub.add(b); }
    const disc=new THREE.Mesh(new THREE.CircleGeometry(7.3,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x9aa3aa,transparent:true,opacity:.12,depthWrite:false,side:THREE.DoubleSide})); disc.position.y=1.98; p.group.add(disc);
    P.rotor.hub=hub; P.rotor.disc=disc; sph(p,0,1.9,0,1.3);
    p=mk('tail'); add(p,new THREE.CylinderGeometry(.32,.16,6.5,12).rotateX(Math.PI/2),col.body,{},0,.35,4.9); { const fs=new THREE.Shape(); fs.moveTo(0,0); fs.lineTo(1.3,0); fs.lineTo(1.6,2.0); fs.lineTo(.9,2.0); fs.lineTo(0,0); const fgeo=new THREE.ExtrudeGeometry(fs,{depth:.12,bevelEnabled:false}).rotateY(-Math.PI/2).translate(.06,0,0); add(p,fgeo,col.accent,{metalness:.4},0,.3,7.1); add(p,new THREE.SphereGeometry(.1,8,6),0xff3020,{emissive:0xff2010,emissiveIntensity:2.5},0,2.35,8.7); } add(p,new THREE.BoxGeometry(2.2,.08,.6),col.body,{},0,.35,7.4);
    const tr=new THREE.Group(); tr.position.set(.22,1.1,8.1); p.group.add(tr); for(let k=0;k<2;k++){ const b=new THREE.Mesh(new THREE.BoxGeometry(.05,1.6,.18),new THREE.MeshStandardMaterial({color:0x222428})); b.rotation.x=k*Math.PI/2; tr.add(b); } P.tail.trot=tr;
    sph(p,0,.35,4,.7); sph(p,0,.6,7.5,.95);
    // metralhadora de queixo
    const gun=new THREE.Group(); gun.position.set(0,-1.2,-2.6); P.body.group.add(gun); const gb=new THREE.Mesh(new THREE.SphereGeometry(.28,10,8),new THREE.MeshStandardMaterial({color:dark,metalness:.6})); gun.add(gb); const br=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,1.2,8).rotateX(Math.PI/2).translate(0,0,-.6),new THREE.MeshStandardMaterial({color:0x15171a,metalness:.7})); gun.add(br); this.gun=gun;
    const hm=(this.isPlayer?1.3:1)*(this.items.armor?1.3:1);
    for(const k in P){ P[k].max=HPARTS[k].hp*hm; P[k].hp=P[k].max; P[k].a1=0; }
    this.parts=P; if(typeof woodRoot==='function') woodRoot(r); try{ r.updateMatrixWorld(true); mergeJointMeshes(r); }catch(e){}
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
    if(!tail){ this.spinY=(this.spinY||0)+dt*1.5; this.yaw+=Math.min(3,this.spinY)*dt; } this.yaw+=I.yaw*(tail?1.6:.4)*dt;
    const c=Math.cos(this.yaw), s=Math.sin(this.yaw); const fx=-s, fz=-c, rx=c, rz=-s;
    // velocidade de cruzeiro: longe da cidade e sem inimigo perto, o helicóptero viaja bem mais rápido
    this.cruT=(this.cruT||0)-dt; if(this.cruT<=0){ this.cruT=.5; let near=false; if(R.stage==='live'&&cityDist(this.pos)>650){ for(const t of ALLU){ if(t.alive&&t.team!==this.team&&t.pos.distanceTo(this.pos)<550){ near=true; break; } } this.cruise=!near; } else this.cruise=false; }
    const cz=this.cruise&&I.fwd>.6?1.9:1;
    const tf=I.fwd*(I.fwd>0?(R.stage==='live'?74:58):22)*lift*cz, ts=I.side*26*lift;
    const tvx=fx*tf+rx*ts, tvz=fz*tf+rz*ts, k=Math.min(1,(this.landed?3:1.5)*dt);
    this.vel.x+=(tvx-this.vel.x)*k; this.vel.z+=(tvz-this.vel.z)*k;
    let tvy=(I.up*15)*lift-(1-lift)*14; if(!rot) tvy=-60;
    this.vel.y+=(tvy-this.vel.y)*Math.min(1,(rot?2.2:.6)*dt);
    if(this.onFire&&Math.random()<dt*30){ this.root.localToWorld(_cc.set(0,1.2,1.5)); pFire(_cc.x,_cc.y,_cc.z,1.6,3); pSmoke(_cc.x,_cc.y+1,_cc.z,true,1.6); }
    this.pos.addScaledVector(this.vel,dt);
    const lvz=this.vel.x*fx+this.vel.z*fz, lvx=this.vel.x*rx+this.vel.z*rz;
    this.tiltP+=((-lvz/58)*.32-I.fwd*.12-this.tiltP)*Math.min(1,3*dt); this.tiltR+=((-lvx/26)*.3-this.tiltR)*Math.min(1,3*dt);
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
function heliShoot(h){
  const muz=h.gun.localToWorld(new V3(0,0,-1.3)); const dir=h.aimDir(new V3());
  const sp=HW_GUN.spread*(h.isPlayer?1:2.5);
  if(h.isPlayer){ let best=null,bs=.07; for(const t of ALLU){ if(!t.alive||t.team===h.team) continue; _v3.subVectors(t.pos,muz); const d=_v3.length(); if(d>900) continue; const a=Math.acos(clamp(_v3.dot(dir)/d,-1,1)); if(a<bs){ bs=a; best=t; } } if(best){ _v3.subVectors(best.pos,muz); const d0=_v3.length(); _v3.addScaledVector(_v4.subVectors(best.vel,h.vel),d0/HW_GUN.speed); _v3.normalize(); dir.lerp(_v3,.5).normalize(); } }
  else if(h.aiTgt&&h.aiTgt.alive&&(h.aiTgt.flareT||0)<=0){ _v3.subVectors(h.aiTgt.pos,muz); const d0=_v3.length(); _v3.addScaledVector(_v4.subVectors(h.aiTgt.vel,h.vel),d0/HW_GUN.speed); _v3.normalize(); if(Math.acos(clamp(_v3.dot(dir),-1,1))<.3) dir.lerp(_v3,.85).normalize(); }
  dir.x+=rand(-sp,sp); dir.y+=rand(-sp,sp); dir.z+=rand(-sp,sp); dir.normalize();
  h.gun.lookAt(_v1.copy(muz).add(dir)); h.gun.rotateY(Math.PI);
  const vel=dir.clone().multiplyScalar(HW_GUN.speed).add(h.vel); h.shots=(h.shots||0)+1; let mesh=null;
  if(h.shots%2===0){ mesh=new THREE.Mesh(G.bullet,tracerMat(HW_GUN.col)); mesh.scale.set(HW_GUN.th,HW_GUN.th,HW_GUN.len); mesh.position.copy(muz); scene.add(mesh); }
  bullets.push({mesh,tr:!!mesh,pos:muz,vel,life:2.4,owner:h,dmg:HW_GUN.dmg});
  if(R.stage==='live'&&fighters.some(f=>f.alive&&f.team!==h.team&&f.pos.distanceTo(muz)<750)) fireRay(h,muz.clone(),dir.clone(),HW_GROUND);
  pFire(muz.x,muz.y,muz.z,.9,1); sfx.gun(muz,false);
}
function heliRocket(h){
  h.side=(h.side||1)*-1; const muz=h.root.localToWorld(new V3(h.side*2.25,-.6,-1)); const dir=h.aimDir(new V3());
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
        if(hb){ if(!h.hTgt||h.hTgt.h!==hb) h.hTgt={h:hb,alive:true,team:'X',pos:new V3(CITY.x+hb.x,CITY.y+(hb.h||8)*.5,CITY.z+hb.z)}; h.hTgt.alive=hb.alive; tgt=h.hTgt; bd=tgt.pos.distanceTo(h.pos); } } } } h.aiTgt=tgt;
  const gh=Math.max(0,terrainH(h.pos.x,h.pos.z)); let ahead=gh; for(let k=1;k<=3;k++) ahead=Math.max(ahead,terrainH(h.pos.x+h.vel.x*k*1.2,h.pos.z+h.vel.z*k*1.2));
  let wantY=Math.max(ahead+60,gh+60);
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
  if(h===helis[0]&&h.alive&&camMode===0){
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
    const c=Math.cos(h.yaw), s=Math.sin(h.yaw), hk=h.sc||1; _v1.set(h.pos.x+s*24*hk,h.pos.y+8*hk,h.pos.z+c*24*hk);
    if(!h.alive&&h.wreck) _v1.copy(h.wreck.position).add(_o.set(20,12,20));
    camera.position.lerp(_v1,1-Math.exp(-6*dt)); camera.lookAt(h.alive?_v2.set(h.pos.x-s*20*hk,h.pos.y+2*hk,h.pos.z-c*20*hk):(h.wreck?h.wreck.position:h.pos)); camera.fov+=(66-camera.fov)*Math.min(1,4*dt);
  }
  return h.alive?h.pos:(h.wreck?h.wreck.position:h.pos);
}
