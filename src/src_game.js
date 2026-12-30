/* ================= bomba ================= */
const bombs=[], BOMBG=26, ARM_R=650, ARM_T=7;
const bombGeo=new THREE.SphereGeometry(1,10,8), bombMat=new THREE.MeshStandardMaterial({color:0x2a2d31,metalness:.6,roughness:.5});
function dropBomb(p){
  if(R.stage==='live'||!p||!p.alive||!p.hasBomb||(R.phase!=='play'&&R.phase!=='end')) return;
  if((p.arm||0)<1){ if(p.isPlayer) alertMsg('ARME A BOMBA PRIMEIRO: VOE PERTO DA CIDADE'); return; }
  p.hasBomb=false;
  const m=new THREE.Mesh(bombGeo,bombMat); m.scale.set(.9,.9,2.4); m.castShadow=true;
  m.position.copy(p.root.localToWorld(new V3(0,-1.4,.6))); scene.add(m);
  bombs.push({m,vel:p.vel.clone().add(new V3(0,-4,0)),owner:p,a:0});
  if(p.isPlayer) alertMsg('BOMBA LIBERADA!'); else feed(''+ICO.bomb+' '+p.name+' soltou a bomba!',p.team===player.team?'p':'e');
  sfx.whistle(m.position);
}
function bombImpact(p){
  const gh=Math.max(0,terrainH(p.x,p.z));
  if(gh<1) pSplash(p.x,p.z,3);
  for(let k=0;k<planes.length;k++){ const q=planes[k]; if(q.alive&&q.team==='D'&&q.center(_c1).distanceTo(p)<60) q.hit(q.parts.body,120,null,p); }
  if(city.alive&&Math.hypot(p.x-CITY.x,p.z-CITY.z)<175){ destroyCity(p); return true; }
  explode(p.clone(),1.3);
  return false;
}
function updateBombs(dt){
  for(let i=bombs.length-1;i>=0;i--){
    const b=bombs[i]; b.vel.y-=BOMBG*dt; b.m.position.addScaledVector(b.vel,dt); _v1.copy(b.m.position).add(b.vel); b.m.lookAt(_v1);
    b.a+=dt*30; while(b.a>=1){ b.a-=1; pSmoke(b.m.position.x,b.m.position.y,b.m.position.z,false,.5); }
    const p=b.m.position, gh=Math.max(0,terrainH(p.x,p.z));
    if(p.y<gh+1){
      const ok=bombImpact(p.clone());
      if(!ok&&R.phase==='play'){ feed('A bomba errou a cidade! Nova bomba em 8 s',b.owner.team===player.team?'e':'p'); if(b.owner.isPlayer) alertMsg('ERROU! NOVA BOMBA EM 8 s'); R.bombT=8; R.bombOwner=b.owner; }
      scene.remove(b.m); bombs.splice(i,1);
    }
  }
}
function armTick(p,dt){
  if(!p.hasBomb||R.stage==='live'){ p.arm=0; return; }
  const inZ=Math.hypot(p.pos.x-CITY.x,p.pos.z-CITY.z)<ARM_R&&p.pos.y<ZY(p.pos.x)+700, a0=p.arm||0;
  p.arm=inZ?Math.min(1,a0+dt/ARM_T):Math.max(0,a0-dt/3);
  if(a0===0&&p.arm>0){ if(p.isPlayer) alertMsg('ARMANDO A BOMBA... FIQUE PERTO DA CIDADE'); else if(p.team!==player.team) feed(''+ICO.warn+' '+p.name+' está armando a bomba!','e'); else feed(p.name+' está armando a bomba','p'); }
  if(a0<1&&p.arm>=1){ if(p.isPlayer){ alertMsg('BOMBA ARMADA! SOLTE COM [B] SOBRE A CIDADE'); sfx.buy(); } else if(p.team!==player.team) feed(''+ICO.warn+' BOMBA ARMADA — derrube '+p.name+'!','e'); }
}
function bombCarrier(){ for(let i=0;i<planes.length;i++) if(planes[i].alive&&planes[i].hasBomb) return planes[i]; return null; }
function giveBomb(pref){
  let c=null;
  if(pref&&pref.alive&&pref.team==='A') c=pref;
  else if(player.alive&&player.team==='A') c=player;
  else { let bd=1e9; planes.forEach(p=>{ if(p.alive&&p.team==='A'){ const d=Math.hypot(p.pos.x-CITY.x,p.pos.z-CITY.z); if(d<bd){ bd=d; c=p; } } }); }
  if(!c) return;
  c.hasBomb=true; c.arm=0;
  if(c.isPlayer) alertMsg(''+ICO.bomb+' VOCÊ ESTÁ COM A BOMBA — SOLTE NA CIDADE [B]');
  else feed(''+ICO.bomb+' A bomba está com '+c.name,c.team===player.team?'p':'e');
}

/* ================= reparo, pouso, habilidades, utilitários e antiaérea ================= */
function hpFrac(p){ let s=0,m=0; for(const k in p.parts){ const q=p.parts[k]; m+=q.max; s+=q.alive?q.hp:0; } return m?s/m:0; }
function healPlane(q,frac){ for(const k in q.parts){ const p=q.parts[k]; if(!p.alive) continue; p.hp=Math.min(p.max,p.hp+p.max*frac); q.shade(p); if(p.hp/p.max>.66) p.s1=false; if(p.hp/p.max>.33) p.s2=false; } if(q.onFire&&q.parts.body.hp/q.parts.body.max>.4&&q.parts.engine.alive) q.onFire=false; }
const HEAL0=[.5,1,.6], HEAL1=[.1,.7,.3], SHD0=[.6,.85,1], SHD1=[.2,.4,1], MK0=[1,.35,.3], MK1=[.6,0,0], FL0=[1,1,.85], FL1=[1,.55,.2];
function healFx(q){ q.center(_cc); for(let i=0;i<26;i++) fireS.add(_cc.x,_cc.y,_cc.z,rand(-14,14),rand(-6,14),rand(-14,14),rand(.5,1),2.2,.4,HEAL0,HEAL1,.9,2,1.5); }
function shieldFx(q){ q.center(_cc); for(let i=0;i<30;i++){ _v1.set(rand(-1,1),rand(-1,1),rand(-1,1)).normalize().multiplyScalar(7*q.root.scale.x); fireS.add(_cc.x+_v1.x,_cc.y+_v1.y,_cc.z+_v1.z,q.vel.x,q.vel.y,q.vel.z,.6,2.6,.6,SHD0,SHD1,.9,0,0); } }
function pulseFx(p){ p.center(_cc); for(let i=0;i<70;i++){ const a=i/70*Math.PI*2; fireS.add(_cc.x,_cc.y,_cc.z,Math.cos(a)*160,rand(-4,4),Math.sin(a)*160,1.2,3,1,MK0,MK1,.8,0,.2); } }

/* --- pouso no porta-aviões --- */
const _dl={along:0,lat:0,h:0};
function deckLocal(B,p,out){ _c1.subVectors(p,B.td); out.along=_c1.dot(B.dir); out.lat=_c1.dot(B.side); out.h=p.y-B.deckY; return out; }
function nearOwnDeck(p,r){ const B=BASES[p.team]; return !!B&&Math.hypot(p.pos.x-B.td.x,p.pos.z-B.td.z)<(r||1400); }
function landCheck(p){
  if(p.landState||!p.alive) return;
  for(const t in BASES){ const B=BASES[t]; if(t===p.team&&time-(p.liftT||-99)<8) continue; deckLocal(B,p.pos,_dl); if(Math.abs(_dl.lat)<31&&_dl.along>-40&&_dl.along<405&&_dl.h<1.4&&_dl.h>-16){ p.kill(null,'crash'); return; } }
  const B=BASES[p.team]; deckLocal(B,p.pos,_dl); p.appr=null;
  if(_dl.along<-1800||_dl.along>60||Math.abs(_dl.lat)>500||_dl.h>450) return;
  const fwd=_v3.set(0,0,-1).applyQuaternion(p.q), hd=fwd.x*B.dir.x+fwd.z*B.dir.z, bot=!p.isPlayer;
  const a={along:_dl.along,lat:_dl.lat,h:_dl.h,hd,okLat:Math.abs(_dl.lat)<(bot?70:45),okH:_dl.h<(bot?110:80)&&_dl.h>-1,okHd:hd>(bot?.5:.8),okSp:p.speed<(bot?95:63),inZ:_dl.along>-340&&_dl.along<30};
  p.appr=a;
  if(p.repairCd>0) return;
  if(a.inZ&&a.okLat&&a.okH&&a.okHd&&a.okSp){
    p.landState='glide'; p.lt=0; p.l0=p.pos.clone(); p.q0=p.q.clone(); p.sp0=p.speed; p.turboOn=false; p.in.fire=false; p.zoom=false;
    if(p.isPlayer) alertMsg('GANCHO ABAIXADO — POUSANDO...');
  } else if(!bot&&a.inZ&&a.okLat&&a.okH&&a.okHd&&!a.okSp&&time-(p.spWarn||-9)>2.5){ p.spWarn=time; alertMsg('RÁPIDO DEMAIS PARA POUSAR — SEGURE X'); }
}
function landTick(p,dt){
  if(R.stage==='live'&&GSTATES[p.landState]){ liveGroundTick(p,dt); return; }
  const B=BASES[p.team], eng=p.parts.engine;
  if(p.landState==='glide'){
    p.lt=Math.min(1,p.lt+dt/1.5); const t=p.lt*p.lt*(3-2*p.lt);
    p.pos.copy(p.l0).lerp(B.tdP,t); p.q.copy(p.q0).slerp(B.qDeck,Math.min(1,t*1.3)); p.speed=p.sp0+(30-p.sp0)*t;
    if(p.lt>=1){ p.landState='roll'; p.rollV=30; for(let i=0;i<16;i++) pSpark(p.pos.x,p.pos.y-1.6,p.pos.z,25); pSmoke(p.pos.x,p.pos.y-1.5,p.pos.z,false,1.2); sfx.crunch(p.pos); if(p.isPlayer){ shake+=.25; alertMsg('TOQUE! O GANCHO PEGOU O CABO'); } }
  } else if(p.landState==='roll'){
    p.rollV=Math.max(0,p.rollV-26*dt); p.pos.addScaledVector(B.dir,p.rollV*dt); p.speed=p.rollV;
    if(p.rollV<=0){ p.landState='service'; p.svc=0; p.svcDone=false; p.relOk=false; if(p.isPlayer) alertMsg('POUSO PERFEITO! CONSERTANDO E REABASTECENDO'); }
  } else if(p.landState==='service'){
    if(p.svc<1){ const st=Math.min(dt/3.5,1-p.svc); healPlane(p,.5*st); p.fuel=Math.min(p.fuelCap,p.fuel+p.fuelCap*st); } p.svc=Math.min(1,p.svc+dt/3.5); p.boost=100; p.heat=0; p.speed=0;
    if(Math.random()<dt*10){ p.center(_cc); fireS.add(_cc.x+rand(-3,3),_cc.y,_cc.z+rand(-3,3),0,rand(2,5),0,.8,1.6,.3,HEAL0,HEAL1,.9,2,1.5); }
    if(p.svc>=1&&!p.svcDone){ p.svcDone=true; const c=CLASSES[p.cls]; p.ammo.rk=Math.max(p.ammo.rk,c.rk+(p.items.rockets?4:0)); p.ammo.sn=Math.max(p.ammo.sn,c.sn); if(p.isPlayer){ alertMsg('PRONTO! W OU SHIFT PARA DECOLAR'); sfx.heal(); } }
    const lk=!!(keys.KeyW||keys.ShiftLeft||keys.ShiftRight||keys.KeyR||keys.ArrowUp); if(!lk) p.relOk=true;
    if(p.launchDelay>0) p.launchDelay-=dt; const go=(p.isPlayer&&!LIVE.auto)?lk&&p.relOk:p.svc>=1&&!(p.launchDelay>0);
    if(go&&p.svc>.2&&R.stage==='live'){ p.landState='hold'; p.rpm=1; p.throttle=0; p.brake=true; p.rotP=0; p.lat=0; p.latV=0; p.gT=0; if(p.isPlayer&&!LIVE.auto) alertMsg('PRONTO — acelere (R) e solte o freio (ESPAÇO)'); }
    else if(go&&p.svc>.2){ p.landState='launch'; p.rollV=6; if(p.isPlayer) alertMsg(p.svc<1?'DECOLAGEM ANTECIPADA!':'CATAPULTA!'); }
  } else if(p.landState==='launch'){
    p.rollV+=36*dt; p.pos.addScaledVector(B.dir,p.rollV*dt); p.speed=p.rollV;
    if(Math.random()<dt*30) smokeS.add(p.pos.x,B.deckY+.5,p.pos.z,rand(-3,3),rand(2,5),rand(-3,3),rand(.8,1.4),2,7,SL0,SL1,.5,1,.8);
    deckLocal(B,p.pos,_dl);
    if(p.rollV>=62||_dl.along>200){ p.landState=null; p.liftT=time; p.speed=Math.max(58,p.rollV); p.throttle=Math.max(p.throttle,.8); _q1.setFromAxisAngle(AX,.14); p.q.copy(B.qDeck).multiply(_q1); p.repairCd=10; p.sm.p=p.sm.r=p.sm.y=0; p.in.roll=p.in.pitch=0; p.appr=null; if(p.isPlayer) alertMsg('DECOLOU!'); }
  }
  if(p.landState&&p.landState!=='glide') p.pos.y=B.tdP.y;
  _v1.set(0,0,-1).applyQuaternion(p.q); p.vel.copy(_v1).multiplyScalar(p.speed);
  if(eng.alive&&!eng.propGone){ p.propA+=(p.landState==='service'?20:60)*dt; eng.prop.rotation.z=p.propA; }
  if(p.parts.body.gear) p.parts.body.gear.visible=true;
  p.root.updateMatrixWorld(true);
}

/* --- habilidades de classe --- */
function salvo(p){ const w=Object.assign({},W_RKT,{spread:.07}); for(let i=0;i<6;i++) shoot(p,w); }
function useAbility(p,slot){
  if(!p.alive||p.landState) return false;
  const c=CLASSES[p.cls], ab=slot===2?c.ab2:c.ab, ck=slot===2?'ab2Cd':'abCd';
  if(p[ck]>0){ if(p.isPlayer) alertMsg(ab.name+' EM '+Math.ceil(p[ck])+' s'); return false; }
  const id=p.cls+slot;
  if(id==='suporte1'){
    let n=0; planes.forEach(q=>{ if(q.alive&&q.team===p.team&&q.pos.distanceTo(p.pos)<350){ healPlane(q,.3); healFx(q); n++; } });
    if(p.isPlayer) alertMsg('REPARO EM ÁREA: '+n+' AVIÃO'+(n>1?'ÕES':'')); else if(p.team===player.team&&player.alive&&player.pos.distanceTo(p.pos)<350) feed(p.name+' consertou você','p'); sfx.heal();
  } else if(id==='suporte2'){
    let n=0; planes.forEach(q=>{ if(q.alive&&q.team!==p.team&&q.pos.distanceTo(p.pos)<1500){ q.markT=8; n++; } });
    if(!n){ if(p.isPlayer) alertMsg('NENHUM INIMIGO NO ALCANCE DO PULSO'); return false; }
    pulseFx(p); sfx.pulse(p.pos);
    if(p.isPlayer) alertMsg('PULSO DE RADAR: '+n+' MARCADO'+(n>1?'S':'')); else if(p.team!==player.team&&player.markT>0) alertMsg('VOCÊ FOI MARCADO PELO RADAR INIMIGO!');
  } else if(id==='defesa2'){
    planes.forEach(q=>{ if(q.alive&&q.team===p.team&&q.pos.distanceTo(p.pos)<400){ q.shieldT=6; shieldFx(q); } });
    if(p.team===player.team&&player.alive&&player!==p&&player.shieldT>0) feed(p.name+' te protegeu com o escudo','p');
  } else if(id==='assalto2') salvo(p);
  else if(id==='sniper1'){ p.camoT=6; }
  else if(id==='sniper2'){ p.pierce=true; }
  else p.abT=ab.dur;
  p[ck]=ab.cd;
  if(p.isPlayer&&id!=='suporte1'&&id!=='suporte2') alertMsg(ab.name+'!');
  return true;
}
function abilityTick(p,dt){
  if(p.abCd>0) p.abCd=Math.max(0,p.abCd-dt); if(p.ab2Cd>0) p.ab2Cd=Math.max(0,p.ab2Cd-dt);
  if(p.abT>0) p.abT=Math.max(0,p.abT-dt); if(p.shieldT>0) p.shieldT=Math.max(0,p.shieldT-dt); if(p.markT>0) p.markT=Math.max(0,p.markT-dt);
  if(p.camoT>0) p.camoT=Math.max(0,p.camoT-dt); if(p.flareT>0) p.flareT=Math.max(0,p.flareT-dt); if(p.smokeT>0) p.smokeT=Math.max(0,p.smokeT-dt);
  if(p.blindT>0) p.blindT=Math.max(0,p.blindT-dt); if(p.utilCd>0) p.utilCd=Math.max(0,p.utilCd-dt);
  if(p.nitroT>0){ p.nitroT=Math.max(0,p.nitroT-dt); p.root.localToWorld(_cc.set(0,0,3.6)); for(let i=0;i<2;i++) fireS.add(_cc.x,_cc.y,_cc.z,p.vel.x*.5+rand(-3,3),p.vel.y*.5+rand(-3,3),p.vel.z*.5+rand(-3,3),.25,3.2,.6,NT0,NT1,1,0,0); }
  if(p.tailT>0){ p.tailT=Math.max(0,p.tailT-dt); p.tgCd=(p.tgCd||0)-dt; if(p.tgCd<=0){ const t=tailTarget(p); if(t){ tailShot(p,t); p.tgCd=.11; } else p.tgCd=.2; } }
  p.center(_cc); const sc=p.root.scale.x;
  if(p.abT>0&&p.cls==='defesa'&&Math.random()<dt*40){ _v1.set(rand(-1,1),rand(-1,1),rand(-1,1)).normalize().multiplyScalar(5*sc); fireS.add(_cc.x+_v1.x,_cc.y+_v1.y,_cc.z+_v1.z,p.vel.x,p.vel.y,p.vel.z,.35,2.2,.4,SHD0,SHD1,.8,0,0); }
  if(p.abT>0&&p.cls==='assalto'&&Math.random()<dt*20) fireS.add(_cc.x,_cc.y,_cc.z,p.vel.x,p.vel.y,p.vel.z,.3,1.6,.2,FIRE0,FIRE1,.8,0,0);
  if(p.shieldT>0&&Math.random()<dt*16){ _v1.set(rand(-1,1),rand(-1,1),rand(-1,1)).normalize().multiplyScalar(6*sc); fireS.add(_cc.x+_v1.x,_cc.y+_v1.y,_cc.z+_v1.z,p.vel.x,p.vel.y,p.vel.z,.4,2,.5,SHD0,SHD1,.6,0,0); }
  if(p.markT>0&&Math.random()<dt*12) fireS.add(_cc.x,_cc.y+4*sc,_cc.z,p.vel.x,p.vel.y,p.vel.z,.45,3.2,.6,MK0,MK1,.95,0,0);
  if(p.flareT>0){ p.fa2=(p.fa2||0)+dt*18; while(p.fa2>=1){ p.fa2-=1; fireS.add(_cc.x,_cc.y-1,_cc.z,p.vel.x*.3+rand(-25,25),rand(-14,6),p.vel.z*.3+rand(-25,25),rand(1.2,2),4.5,1.5,FL0,FL1,1,-12,.4); } }
  if(p.smokeT>0){ p.sa=(p.sa||0)+dt*45; while(p.sa>=1){ p.sa-=1; p.root.localToWorld(_cc.set(0,0,4)); smokeS.add(_cc.x,_cc.y,_cc.z,rand(-3,3),rand(-1,2),rand(-3,3),rand(5,8),8,34,SL0,SL1,.85,.3,.25); } }
}

/* --- utilitários (consumíveis) --- */
const missiles=[], mines=[];
const misGeo=new THREE.CylinderGeometry(.22,.22,2.6,8).rotateX(Math.PI/2), misNose=new THREE.ConeGeometry(.22,.7,8).rotateX(Math.PI/2).translate(0,0,1.65), misFin=new THREE.BoxGeometry(1,.05,.4).translate(0,0,-1.1);
const misM=new THREE.MeshStandardMaterial({color:0xe8e8e8,metalness:.4,roughness:.4}), misR=new THREE.MeshStandardMaterial({color:0xd62828});
const mineGeo=new THREE.IcosahedronGeometry(1.6,0), mineM=new THREE.MeshStandardMaterial({color:0x2b2d31,metalness:.6,roughness:.5,flatShading:true}), mineLGeo=new THREE.SphereGeometry(.35,6,5), mineLM=new THREE.MeshBasicMaterial({color:0xff2a2a,fog:false});
function useUtil(p,i){
  const u=p.utils[i]; if(!u||u.n<=0||!p.alive||p.landState) return false;
  const d=UTIL(u.k);
  if(u.k==='flare'){ p.flareT=3; missiles.forEach(m=>{ if(m.t===p) m.t=null; }); sfx.flare(p.pos); }
  else if(u.k==='missile'){ const t=missileTarget(p); if(!t){ if(p.isPlayer) alertMsg('MÍSSIL: NENHUM INIMIGO À FRENTE (ATÉ 1.300 m)'); return false; } fireMissile(p,t); }
  else if(u.k==='smoke') p.smokeT=6;
  else if(u.k==='tailgun'){ p.tailT=10; p.tgCd=0; }
  else if(u.k==='nitro'){ p.nitroT=6; sfx.nitro(p.pos); }
  else if(u.k==='medkit'){ healPlane(p,.35); healFx(p); sfx.heal(); }
  u.n--; if(p.isPlayer&&u.k!=='missile') alertMsg(d.name.toUpperCase()+'!');
  return true;
}
function missileTarget(p){
  let best=null,bs=.5; _v2.set(0,0,-1).applyQuaternion(p.q);
  for(let i=0;i<ALLU.length;i++){ const t=ALLU[i]; if(!t.alive||t.team===p.team||t.camoT>0||t.landState) continue; _v1.subVectors(t.pos,p.pos); const d=_v1.length(); if(d>1300||d<40) continue; const a=Math.acos(clamp(_v1.dot(_v2)/d,-1,1)); if(a<bs){ bs=a; best=t; } }
  return best;
}
function fireMissile(p,t){
  const g=new THREE.Group(); g.add(new THREE.Mesh(misGeo,misM)); g.add(new THREE.Mesh(misNose,misR)); const f1=new THREE.Mesh(misFin,misR); g.add(f1); const f2=new THREE.Mesh(misFin,misR); f2.rotation.z=Math.PI/2; g.add(f2); scene.add(g);
  g.position.copy(p.root.localToWorld(new V3(0,-1.2,-1)));
  missiles.push({g,pos:g.position,dir:new V3(0,0,-1).applyQuaternion(p.q),sp:p.speed+30,t,owner:p,life:9,a:0});
  sfx.missile(g.position);
  if(p.isPlayer) alertMsg('MÍSSIL DISPARADO EM '+t.name);
  else if(t.isPlayer) alertMsg(''+ICO.warn+' MÍSSIL TRAVADO EM VOCÊ! USE FLARES');
}
function updateMissiles(dt){
  for(let i=missiles.length-1;i>=0;i--){
    const m=missiles[i]; m.life-=dt; m.sp=Math.min(200,m.sp+90*dt);
    if(m.t&&(!m.t.alive||m.t.flareT>0)) m.t=null;
    if(m.t){ _v1.subVectors(m.t.pos,m.pos); const d=_v1.length(); _v1.addScaledVector(m.t.vel,d/m.sp*.8).normalize(); m.dir.lerp(_v1,Math.min(1,2.4*dt)).normalize(); }
    m.pos.addScaledVector(m.dir,m.sp*dt); _v2.copy(m.pos).add(m.dir); m.g.lookAt(_v2);
    m.a+=dt*60; while(m.a>=1){ m.a-=1; smokeS.add(m.pos.x,m.pos.y,m.pos.z,rand(-1,1),rand(-1,1),rand(-1,1),rand(1,1.8),1.2,5,SL0,SL1,.7,.5,.6); }
    pFire(m.pos.x,m.pos.y,m.pos.z,.6,.5);
    let boom=false, hp=null;
    for(let k=0;k<ALLU.length;k++){ const q=ALLU[k]; if(!q.alive||q.team===m.owner.team) continue; if(q.center(_c1).distanceTo(m.pos)<9*q.root.scale.x){ hp=q; break; } }
    if(hp){ const ks=Object.keys(hp.parts).filter(k=>hp.parts[k].alive); const mult=m.owner.isPlayer?1:hp.isPlayer?.35:.9; if(ks.length) hp.hit(hp.parts[pick(ks)],150*mult,m.owner,m.pos); if(hp.alive) hp.hit(hp.parts.body,30*mult,m.owner,m.pos); if(m.owner.isPlayer){ hitFlash=1; popup('MÍSSIL!',m.pos); } boom=true; }
    else if(m.pos.y<Math.max(0,terrainH(m.pos.x,m.pos.z))||m.life<=0) boom=true;
    if(boom){ explode(m.pos.clone(),.8); scene.remove(m.g); missiles.splice(i,1); }
  }
}
function dropMines(p){
  for(let i=0;i<3;i++){
    const g=new THREE.Group(); g.add(new THREE.Mesh(mineGeo,mineM)); const l=new THREE.Mesh(mineLGeo,mineLM); l.position.y=1.7; g.add(l);
    g.position.copy(p.root.localToWorld(new V3((i-1)*6,-2,4))); scene.add(g);
    mines.push({g,owner:p,life:30,vel:p.vel.clone().multiplyScalar(.25).add(new V3((i-1)*6,-3,0)),light:l,t:Math.random()*3});
  }
}
function updateMines(dt){
  for(let i=mines.length-1;i>=0;i--){
    const m=mines[i]; m.life-=dt; m.t+=dt; m.vel.multiplyScalar(Math.max(0,1-1.5*dt)); m.g.position.addScaledVector(m.vel,dt); m.g.position.y+=Math.sin(m.t*2)*.05; m.g.rotation.y+=dt; m.light.visible=Math.sin(m.t*8)>0;
    let hp=null; for(let k=0;k<planes.length;k++){ const q=planes[k]; if(!q.alive||q.team===m.owner.team) continue; if(q.center(_c1).distanceTo(m.g.position)<22*q.root.scale.x){ hp=q; break; } }
    if(hp||m.life<=0){ explode(m.g.position.clone(),.7); if(hp){ const mult=m.owner.isPlayer?1:hp.isPlayer?.35:.9; const ks=Object.keys(hp.parts).filter(k=>hp.parts[k].alive&&k!=='cockpit'); if(ks.length) hp.hit(hp.parts[pick(ks)],90*mult,m.owner,m.g.position); if(m.owner.isPlayer) popup('MINA!',m.g.position); } scene.remove(m.g); mines.splice(i,1); }
  }
}
const NT0=[.7,.9,1], NT1=[.2,.4,1];
function tailTarget(p){ _v2.set(0,0,-1).applyQuaternion(p.q); let best=null,bd=520; for(let i=0;i<planes.length;i++){ const q=planes[i]; if(!q.alive||q.team===p.team||q.camoT>0||q.flareT>0) continue; _v1.subVectors(q.pos,p.pos); const d=_v1.length(); if(d<bd&&_v1.dot(_v2)/d<-.35){ bd=d; best=q; } } return best; }
const tailMat=tracerMat(0xfff0b0);
function tailShot(p,t){
  const muz=p.root.localToWorld(new V3(0,.7,3.6)), sp=280; _v3.subVectors(t.pos,muz); const d0=_v3.length(); _v3.addScaledVector(_v4.subVectors(t.vel,p.vel),d0/sp); _v3.y+=.5*BG*Math.pow(d0/sp,2); _v3.normalize();
  const s=.012; _v3.x+=rand(-s,s); _v3.y+=rand(-s,s); _v3.z+=rand(-s,s); _v3.normalize();
  const vel=_v3.clone().multiplyScalar(sp).add(p.vel); p.tgN=(p.tgN||0)+1; let mesh=null;
  if(p.tgN%2===0){ mesh=new THREE.Mesh(G.bullet,tailMat); mesh.scale.set(.1,.1,8); mesh.position.copy(muz); scene.add(mesh); }
  bullets.push({mesh,tr:!!mesh,pos:muz,vel,life:2.2,owner:p,dmg:7}); pFire(muz.x,muz.y,muz.z,.5,.5); sfx.gun(muz,false);
}
function enemyBehind(b,r){ _v2.set(0,0,-1).applyQuaternion(b.q); for(let i=0;i<planes.length;i++){ const q=planes[i]; if(!q.alive||q.team===b.team) continue; _v1.subVectors(q.pos,b.pos); if(_v1.length()<r&&_v1.dot(_v2)<0) return true; } return false; }

/* --- antiaérea --- */
let aaT=0;
function flak(p){ for(let i=0;i<12;i++) smokeS.add(p.x,p.y,p.z,rand(-6,6),rand(-3,6),rand(-6,6),rand(1.5,2.5),3,10,SB0,SB1,.8,.5,.8); for(let i=0;i<8;i++) pSpark(p.x,p.y,p.z,30); pFire(p.x,p.y,p.z,2.2,4); noise(.4*att(p),.35,700,.8,'lowpass',120); }
function baseDefense(dt){
  for(const k in BASES){ const B=BASES[k]; if(B.radar) B.radar.rotation.y=time*1.6; }
  if(!inFlight()) return;
  aaT-=dt; if(aaT>0) return; aaT=.45;
  const LST=ALLU;
  for(const t in BASES){ const B=BASES[t];
    for(let i=0;i<LST.length;i++){ const p=LST[i];
      if(!p.alive||p.team===t) continue;
      if(Math.hypot(p.pos.x-B.pos.x,p.pos.z-B.pos.z)<650&&p.pos.y<750){
        _v1.copy(p.pos).add(_v2.set(rand(-16,16),rand(-8,16),rand(-16,16))); flak(_v1);
        if(Math.random()<.5){ const ks=Object.keys(p.parts).filter(k=>p.parts[k].alive&&k!=='cockpit'); if(ks.length) p.hit(p.parts[pick(ks)],p.isPlayer?7:12,null,null); }
        if(p.isPlayer&&time-(p.aaWarn||-9)>4){ p.aaWarn=time; alertMsg('ANTIAÉREA INIMIGA! SAIA DA BASE DELES'); }
      }
    }
  }
  if(!city.alive||R.stage!=='air') return;
  for(let i=0;i<planes.length;i++){ const p=planes[i];
    if(!p.alive||p.team!=='A') continue;
    const d=Math.hypot(p.pos.x-CITY.x,p.pos.z-CITY.z); if(d>700||p.pos.y>650) continue;
    _v1.copy(p.pos).add(_v2.set(rand(-22,22),rand(-10,22),rand(-22,22))); flak(_v1);
    if(Math.random()<.4){ const ks=Object.keys(p.parts).filter(k=>p.parts[k].alive&&k!=='cockpit'); if(ks.length) p.hit(p.parts[pick(ks)],p.isPlayer?5:9,null,null); }
    if(p.isPlayer&&time-(p.aaWarn||-9)>5){ p.aaWarn=time; alertMsg('ANTIAÉREA DA CIDADE! SOLTE A BOMBA E SAIA'); }
  }
}

/* ================= IA ================= */
function nearestEnemy(b,maxD){ let best=null,bd=maxD||1e9; for(let i=0;i<planes.length;i++){ const t=planes[i]; if(!t.alive||t.team===b.team) continue; let d=t.pos.distanceTo(b.pos); if(t.camoT>0&&d>150) continue; if(b.blindT>0&&b.blindOf===t) continue; if(t.landState) d+=600; if(t.hasBomb&&b.team==='D') d-=900; if(t.markT>0) d-=250; if(t.isPlayer&&!t.landState&&R.stage==='live'){ let n=0; for(const q of planes) if(q!==b&&q.alive&&!q.landState&&q.team===b.team&&q.aiTgt===t) n++; d+=n<2?-320:500; } /* no modo partida os bots caçam mais o avião do jogador: você sente que "vêm pra cima de você" no ar */ if(d<bd){ bd=d; best=t; } } for(let i=0;i<helis.length;i++){ const t=helis[i]; if(!t.alive||t.team===b.team) continue; let d=t.pos.distanceTo(b.pos); if(R.stage==='live'&&cityDist(t.pos)>1500) d+=1500; if(d<bd){ bd=d; best=t; } } return best; }
function travelAlt(b,to,alt){
  const L=Math.hypot(to.x,to.z)||1; let ah=-50; for(let k=1;k<=5;k++) ah=Math.max(ah,terrainH(b.pos.x+to.x/L*150*k,b.pos.z+to.z/L*150*k));
  const want=Math.max(alt,ah+150); to.y=clamp((want-b.pos.y)*2.5,-L*.6,L*.9);
}
const _sf=new V3(), _sr=new V3(), _su=new V3();
// pilotagem de avião de verdade: inclina para o lado da curva, puxa, e controla subida/descida pela linha do horizonte.
// (antes o bot só apontava o topo do avião para o alvo: virava de dorso e puxava para dentro do mar)
function steer(b,to,agg){
  const f=_sf.set(0,0,-1).applyQuaternion(b.q), r=_sr.set(1,0,0).applyQuaternion(b.q), u=_su.set(0,1,0).applyQuaternion(b.q);
  const tl=to.length()||1, ang=Math.acos(clamp(f.dot(to)/tl,-1,1)), hl=Math.hypot(f.x,f.z)||1e-3, hx=f.x/hl, hz=f.z/hl, L=Math.hypot(to.x,to.z);
  const he=L<1?0:Math.atan2(-to.x*hz+to.z*hx,to.x*hx+to.z*hz), el=Math.asin(clamp(f.y,-1,1)), we=clamp(Math.atan2(to.y,L),-.7,.7);
  const bank=Math.atan2(-r.y,u.y), wb=clamp(he*1.9,-1,1)*(agg>.9?1.30:1.08); let d=wb-bank; if(d>Math.PI) d-=6.2832; else if(d<-Math.PI) d+=6.2832;
  b.in.roll=clamp(d*1.9,-1,1);
  const same=wb*bank>0?1:0, turn=clamp(Math.abs(he)*1.8,0,1)*Math.abs(Math.sin(bank))*same;
  b.in.pitch=u.y<.05?0:clamp((we-el)*2.4*Math.max(.25,u.y)+turn*(.55+.45*agg),-.6,1);
  return ang;
}
// altura a evitar: em cima do centro conta o topo dos prédios
function roofH(x,z){ const h=terrainH(x,z), dx=x-CITY.x, dz=z-CITY.z; return dx*dx+dz*dz<205*205?Math.max(h,CITY.y+58):h; }
function ai(b,dt){
  const I=b.in; I.yaw=0; I.fire=false; if(b.grace>0) b.grace-=dt;
  const fwd=_v2.set(0,0,-1).applyQuaternion(b.q), right=_v1.set(1,0,0).applyQuaternion(b.q), up=_t.set(0,1,0).applyQuaternion(b.q);
  // recém-decolou do próprio porta-aviões: por ~3 s sobe reto, nivelando as asas, antes de ir atrás de alvo. Sem
  // isso o bot já bancava na saída e batia na ilha/torre do convés — "o bot tá batendo o avião no navio". A própria
  // subida (nariz pra cima) já tira ele de cima da água/navio; depois dos 3 s a IA normal (com desvio de terreno) volta.
  if(b.liftT!==undefined&&time-b.liftT<7&&(time-b.liftT<3.6||b.pos.y<175)){ _qi.copy(b.q).invert(); const lu=_s.set(0,1,0).applyQuaternion(_qi); I.roll=clamp(Math.atan2(lu.x,lu.y)*1.5,-1,1); I.pitch=clamp(.42-fwd.y*2.4,-1,1); I.yaw=0; b.throttle=1; b.turboOn=false; return; } // sobe nivelado (nariz ~10°) até ganhar altitude segura (y>175) ou 3,6s, antes de ir atrás de alvo — sem isso o steer puxava demais e dava loop/invertia
  const B=BASES[b.team], low=(hpFrac(b)<.42||b.fuel<18||(b.cls==='sniper'&&b.ammo.sn<=0))&&b.repairCd<=0;
  let landing=false; if(low){ deckLocal(B,b.pos,_dl); landing=_dl.along>-1500&&_dl.along<40&&Math.abs(_dl.lat)<240; }
  const gh=roofH(b.pos.x,b.pos.z);
  // desvio de terreno: olha à frente proporcional à velocidade (puxa ANTES de bater na montanha) e usa margem maior em alta velocidade
  const look=clamp(b.speed*2.8,340,780); let ahead=gh; for(let k=1;k<=6;k++){ const f=look*k/6; ahead=Math.max(ahead,roofH(b.pos.x+fwd.x*f,b.pos.z+fwd.z*f)); }
  const agl=b.pos.y-Math.max(0,gh), sink=Math.max(0,-b.vel.y), marg=clamp(b.speed*.6,90,190)+sink*1.6; // margem maior quando está afundando rápido: puxa antes de cravar
  if(landing?ahead>b.pos.y-40:(agl<marg||ahead>b.pos.y-marg)){ b.turboOn=false; I.pitch=up.y<.1?0:1; I.roll=up.y<0?(right.y>0?1:-1):clamp(right.y*2.4,-1,1); b.throttle=1; return; }
  const out=Math.abs(b.pos.x)>3650||Math.abs(b.pos.z)>2700;
  const to=_l; let tgt=null, wantThr=.55, agg=.7, wantTurbo=false;
  const sn=b.cls==='sniper', angLim=sn?.1:.36, rng=sn?1000:560; b.aiTgt=null;
  if(out){ to.set(-b.pos.x,0,-b.pos.z); travelAlt(b,to,280); }
  else if(b.breakT>0){ b.breakT-=dt; to.copy(fwd).multiplyScalar(300); to.y+=110; }
  else if(low){
    if(landing){ const ca=Math.min(-20,_dl.along+260); to.copy(B.td).addScaledVector(B.dir,ca); to.y=B.deckY+Math.max(0,-ca)*.12+4; to.sub(b.pos); wantThr=_dl.along>-600?0:.3; agg=1; }
    else { to.subVectors(B.app,b.pos); travelAlt(b,to,B.app.y); wantThr=.75; }
  }
  else if(b.hasBomb){
    to.set(CITY.x-b.pos.x,0,CITY.z-b.pos.z); travelAlt(b,to,CITY.y+170); wantThr=.72;
    const y0=b.pos.y-ZY(b.pos.x), vy=b.vel.y-4, tt=(vy+Math.sqrt(vy*vy+2*BOMBG*Math.max(0,y0)))/BOMBG;
    if(b.arm>=1&&Math.hypot(b.pos.x+b.vel.x*tt-CITY.x,b.pos.z+b.vel.z*tt-CITY.z)<70) dropBomb(b);
  } else {
    tgt=huntPick(b,nearestEnemy(b));
    if(R.stage==='live'&&b.team==='D'){ const car=bombCarrier(); if(car&&(personIdx(b)%2===1||!tgt||tgt.pos.distanceTo(b.pos)>600)) tgt=car; }
    if(tgt&&tgt.smokeT>0){ _v4.subVectors(b.pos,tgt.pos); _v3.set(0,0,-1).applyQuaternion(tgt.q); if(_v4.dot(_v3)<0&&_v4.length()<700){ b.blindT=3; b.blindOf=tgt; tgt=nearestEnemy(b); } }
    if(b.team==='A'){ const car=bombCarrier(); if(car&&car!==b&&(!tgt||tgt.pos.distanceTo(b.pos)>900)&&(!tgt||tgt.pos.distanceTo(car.pos)>900)){ tgt=null; _v4.set(0,0,1).applyQuaternion(car.q).multiplyScalar(90); to.copy(car.pos).add(_v4).sub(b.pos); to.x+=b.esc*60; wantThr=.6; } }
    else if(!tgt||(!tgt.hasBomb&&tgt.pos.distanceTo(CITY)>2300&&tgt.pos.distanceTo(b.pos)>1400)){ const a=time*.15+b.aiT; tgt=null; to.set(CITY.x+Math.cos(a)*600-b.pos.x,0,CITY.z+Math.sin(a)*600-b.pos.z); travelAlt(b,to,280); }
    if(tgt){ to.subVectors(tgt.pos,b.pos); const d0=to.length(); if(b.pos.y-Math.max(0,gh)<190&&to.y<0) to.y*=.15; if(d0>600) to.addScaledVector(tgt.vel,Math.min(25,d0/Math.max(40,b.speed))*.8); else to.addScaledVector(_s.subVectors(tgt.vel,b.vel),d0/WEAPONS[0].speed); wantThr=d0>300?1:.65; agg=d0<700?1:.8; if(d0<50||(d0<170&&b.vel.dot(tgt.vel)<0)) b.breakT=1.6; else if(d0>260&&d0<1800) wantTurbo=true; }
  }
  // separação entre aviões: desvia de outros aviões muito perto (aliados ou inimigos). Sem isso os bots se
  // amontoam no mesmo alvo/jogador e batem uns nos outros logo no começo do round — bug reportado.
  if(b.breakT<=0){
    let sx=0,sy=0,sz=0,ns=0; const RS=75;
    for(let i=0;i<planes.length;i++){ const q=planes[i]; if(q===b||!q.alive||q.landState) continue;
      const dx=b.pos.x-q.pos.x, dy=b.pos.y-q.pos.y, dz=b.pos.z-q.pos.z, d2=dx*dx+dy*dy+dz*dz;
      if(d2<RS*RS&&d2>1){ const d=Math.sqrt(d2), w=(RS-d)/d; sx+=dx*w; sy+=dy*w; sz+=dz*w; ns++; } }
    if(ns){ const tl=Math.max(to.length(),1), sl=Math.hypot(sx,sy,sz)||1, k=tl*clamp(sl/RS*1.8,.25,2.4);
      to.x+=sx/sl*k; to.y+=sy/sl*k; to.z+=sz/sl*k; if(sl/RS>.8) b.breakT=Math.max(b.breakT,0); }
  }
  b.aiTgt=tgt; const ang=steer(b,to,agg);
  // anti-loop (suave): ao se aproximar do vertical e de pé, segura o nariz — não dá a volta por cima e inverte
  if(up.y>0&&fwd.y>.55){ const ex=(fwd.y-.55)/.35; I.pitch=Math.min(I.pitch,clamp(.45-ex*1.1,-.22,.45)); }
  // piso de combate: se desceu demais, SOBE de volta em vez de rasar e cravar na montanha (principal causa de morte dos bots)
  if(b.breakT<=0){
    const floor=landing?25:170;
    if(agl<floor){ const u=clamp((floor-agl)/floor,0,1); I.pitch=Math.max(I.pitch,.3+u*.6); if(up.y<.1) I.pitch=0; const rl=clamp(agl/floor,.25,1); I.roll=clamp(I.roll,-rl,rl); }
    const diveLim=clamp((agl-70)/260,0,1); if(I.pitch<-diveLim) I.pitch=-diveLim; // quanto mais baixo, menos nariz pra baixo
  }
  b.throttle+=(wantThr-b.throttle)*Math.min(1,dt*(landing?2:1));
  b.turboOn=wantTurbo&&b.boost>5&&b.fuel>0; b.boost=clamp(b.boost+(b.turboOn?-30:b.boostRate)*dt,0,100);
  b.fireClock-=dt; if(b.fireClock<=0){ b.firing=!b.firing; b.fireClock=b.firing?rand(1.2,2):rand(.7,1.6); }
  const dT=tgt?b.pos.distanceTo(tgt.pos):1e9;
  if(tgt&&R.phase==='play'&&b.grace<=0&&tgt.flareT<=0&&(b.firing||!tgt.isPlayer)&&ang<angLim&&dT<rng) I.fire=true;
  if(R.phase!=='play'||b.grace>0) return;
  if(b.abCd<=0){
    if(b.cls==='assalto'&&I.fire) useAbility(b,1);
    else if(b.cls==='defesa'&&time-b.lastHitT<.3) useAbility(b,1);
    else if(b.cls==='sniper'&&time-b.lastHitT<.4) useAbility(b,1);
    else if(b.cls==='suporte'){ for(let i=0;i<planes.length;i++){ const q=planes[i]; if(q.alive&&q.team===b.team&&q.pos.distanceTo(b.pos)<350&&hpFrac(q)<.6){ useAbility(b,1); break; } } }
  }
  if(b.ab2Cd<=0){
    if((b.cls==='assalto'||b.cls==='sniper')&&tgt&&ang<.15&&dT<(sn?900:450)) useAbility(b,2);
    else if(b.cls==='defesa'&&time-b.lastHitT<.5) useAbility(b,2);
    else if(b.cls==='suporte'&&tgt&&dT<900) useAbility(b,2);
  }
  if(b.utilCd<=0) for(let i=0;i<b.utils.length;i++){
    const u=b.utils[i]; if(u.n<=0) continue; let use=false;
    if(u.k==='missile') use=!!tgt&&dT>250&&dT<1200&&ang<.4;
    else if(u.k==='flare') use=missiles.some(m=>m.t===b&&m.pos.distanceTo(b.pos)<500);
    else if(u.k==='medkit') use=hpFrac(b)<.45;
    else if(u.k==='tailgun') use=enemyBehind(b,450);
    else if(u.k==='nitro') use=(!!tgt&&dT>700)||(b.hasBomb&&enemyBehind(b,600))||(low&&enemyBehind(b,500));
    else if(u.k==='smoke') use=hpFrac(b)<.6&&enemyBehind(b,400);
    if(use&&useUtil(b,i)){ b.utilCd=5; break; }
  }
}

/* ================= entrada ================= */
const keys={}, lastTap={}; const mouse={x:0,y:0,use:false,down:false,armed:true,right:false,aimMode:true,locked:false,yaw:0,pitch:0}; let invert=false, camMode=0; mouse.sens=1;
const AIM=new V3();
const aimQ=new Q(), _aq=new Q(), _aM=new THREE.Matrix4(), _a0=new V3(), _a1=new V3(), _a2=new V3();
function aimDir(out){ return out.set(0,0,-1).applyQuaternion(aimQ); }
function syncAim(p){ _a0.set(0,0,-1).applyQuaternion(p.q); if(Math.abs(_a0.y)>.98) _a0.y=Math.sign(_a0.y)*.98; _aM.lookAt(_a1.set(0,0,0),_a0,AY); aimQ.setFromRotationMatrix(_aM); }
function aimTurn(dyaw,dpitch){ _aq.setFromAxisAngle(AY,dyaw); aimQ.multiply(_aq); _aq.setFromAxisAngle(AX,dpitch); aimQ.multiply(_aq); aimQ.normalize(); }
function aimLevel(dt){
  const f=_a0.set(0,0,-1).applyQuaternion(aimQ); if(Math.abs(f.y)>.9) return;
  const u=_a1.set(0,1,0).applyQuaternion(aimQ), d=_a2.set(0,1,0).addScaledVector(f,-f.y).normalize();
  const ang=Math.acos(clamp(u.dot(d),-1,1)); if(ang<1e-4) return; const sg=Math.sign(f.dot(_v4.crossVectors(u,d)))||1;
  _aq.setFromAxisAngle(f,sg*Math.min(ang,(ang>2?1.2:2.5)*dt)); aimQ.premultiply(_aq).normalize();
}
function lockMouse(){ try{ const c=renderer.domElement; if(c.requestPointerLock&&document.pointerLockElement!==c) c.requestPointerLock(); }catch(e){} }
function unlockMouse(){ try{ if(document.pointerLockElement&&document.exitPointerLock) document.exitPointerLock(); }catch(e){} }
document.addEventListener('pointerlockchange',()=>{ mouse.locked=document.pointerLockElement===renderer.domElement; });
document.addEventListener('pointerlockerror',()=>{ mouse.locked=false; mouse.lockFail=true; });
const inFlight=()=>R.phase==='play'||R.phase==='end';
addEventListener('keydown',e=>{
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','Tab'].includes(e.code)&&R.phase!=='menu') e.preventDefault();
  if(e.repeat){ keys[e.code]=true; return; }
  if(inFlight()&&pMode()==='plane'&&(e.code==='KeyQ'||e.code==='KeyE')){ const tn=performance.now(); if(tn-(lastTap[e.code]||-1e9)<300&&player.alive&&!player.landState&&player.flipT<=0&&player.flipCd<=0){ player.flip=e.code==='KeyE'?1:-1; player.flipT=.75; player.flipCd=1.8; } lastTap[e.code]=tn; }
  keys[e.code]=true;
  if(HNG.on&&hangarKey(e.code)) return;
  if(R.stage==='live'&&LIVE.panel&&(e.code==='KeyE'||e.code==='Escape'||e.code==='Enter'||e.code==='NumpadEnter')){ closePanel(); return; }
  if(R.phase==='buy'&&(e.code==='Enter'||e.code==='NumpadEnter')){ startRound(); return; }
  if(e.code==='KeyI') invert=!invert;
  if(e.code==='KeyL'&&inFlight()&&!mouse.aimMode){ player.assist=!player.assist; alertMsg(player.assist?'AUTO-NIVELAMENTO LIGADO':'AUTO-NIVELAMENTO DESLIGADO'); }
  if(e.code==='KeyT'&&inFlight()&&!(R.stage==='live'&&pMode()!=='plane')){ mouse.aimMode=!mouse.aimMode; player.mouseAim=mouse.aimMode; player.assist=!mouse.aimMode; syncAim(player); if(!mouse.aimMode) unlockMouse(); alertMsg(mouse.aimMode?'CONTROLE: MOUSE (ESTILO WAR THUNDER)':'CONTROLE: SÓ TECLADO'); }
  if(e.code==='BracketLeft'||e.code==='BracketRight'){ mouse.sens=clamp(Math.round((mouse.sens+(e.code==='BracketRight'?.1:-.1))*10)/10,.3,3); alertMsg('SENSIBILIDADE DO MOUSE: '+mouse.sens.toFixed(1)); }
  if(e.code==='KeyV'&&inFlight()&&pMode()==='plane'){ camMode=(camMode+1)%2; alertMsg(camMode?'CÂMERA: CABINE':'CÂMERA: PERSEGUIÇÃO'); }
  if(e.code==='KeyV'&&inFlight()&&pMode()==='heli'){ HCAM.fp=!HCAM.fp; alertMsg(HCAM.fp?'CÂMERA: CABINE':'CÂMERA: DE FORA'); }
  if(e.code==='KeyM'){ muted=!muted; if(master) master.gain.value=muted?0:.55; }
  if(e.code==='KeyP'&&inFlight()){ paused=!paused; if(paused) alertMsg('PAUSADO'); else alertT=.05; }
  if(inFlight()&&(R.stage==='melee'||(R.stage==='live'&&pMode()==='melee'))){ meleeKey(e.code); }
  if(inFlight()&&R.stage==='live'&&pMode()==='dead'&&(e.code==='Space'||e.code==='KeyE')) cycleSpec();
  if(inFlight()&&pMode()==='heli'){ const h=helis[0]; if(h.alive&&e.code==='KeyG'){ if(h.flares>0){ h.flares--; h.flareT=3; sfx.flare(h.pos); alertMsg('FLARES!'); } else alertMsg('SEM FLARES'); } }
  if(inFlight()&&pMode()==='plane'){
    if(player.alive){
      const n={Digit1:0,Digit2:1,Digit3:2}[e.code]; if(n!==undefined&&player.wl[n]) player.weapon=n;
      if(e.code==='KeyB'&&R.stage!=='live'){ if(player.hasBomb) dropBomb(player); else if(player.team==='A') alertMsg('VOCÊ NÃO ESTÁ COM A BOMBA'); }
      if(e.code==='KeyF') useAbility(player,1);
      if(e.code==='KeyC') useAbility(player,2);
      if(e.code==='KeyG'||e.code==='KeyH'){ const i=e.code==='KeyG'?0:1; if(!player.utils[i]) alertMsg('NENHUM UTILITÁRIO NO '+(i?'H':'G')+' — COMPRE NA LOJA'); else if(player.utils[i].n<=0) alertMsg(UTIL(player.utils[i].k).name.toUpperCase()+' ACABOU'); else useUtil(player,i); }
    } else if(e.code==='Space') cycleSpec();
  }
});
addEventListener('keyup',e=>{ keys[e.code]=false; });
addEventListener('blur',()=>{ for(const k in keys) keys[k]=false; mouse.down=false; mouse.right=false; });
addEventListener('mousemove',e=>{
  mouse.px=e.clientX; mouse.py=e.clientY;
  // com o painel de compra ($ PAINEL) aberto o mouse sai do "pointer lock" (pra poder clicar nos botões), mas o
  // mousemove continua disparando — sem esse corte, mexer o mouse pra clicar numa opção do painel também girava
  // a câmera/mira por baixo dele, que é o "o menu mexe a câmera e também mexe o mouse" que incomodava
  if(R.stage==='live'&&LIVE.panel) return;
  if(inFlight()&&(R.stage==='melee'||(R.stage==='live'&&(pMode()==='melee'||pMode()==='jump')))){ meleeMouse(e.movementX||0,e.movementY||0); return; }
  if(inFlight()&&R.stage==='live'&&pMode()==='gun'){ if(mouse.locked) gunMouse(e.movementX||0,e.movementY||0); return; }
  if(R.stage==='live'&&pMode()!=='plane'&&pMode()!=='heli') return;
  if(inFlight()&&mouse.locked&&pMode()==='heli'){ const h=helis[0]; if(h.alive){ if(h.parts.tail.alive) h.yaw-=(e.movementX||0)*.0022*mouse.sens; h.look=clamp(h.look-(e.movementY||0)*.002*mouse.sens*(invert?-1:1),-1,.55); } return; }
  if(R.stage==='live'&&mouse.locked&&(Math.abs(e.movementX||0)+Math.abs(e.movementY||0))>2) LIVE.mvT=time;
  if(R.stage==='live'&&player.landState==='roll'&&mouse.locked){ player.rotM=clamp((player.rotM||0)-(e.movementY||0)*.006*(invert?-1:1),0,1); return; }
  if(!inFlight()||!mouse.aimMode||!mouse.locked||!player.alive||player.landState) return;
  const sens=.0021*mouse.sens*(player.zoom?.35:1), dx=e.movementX||0, dy=e.movementY||0;
  if(Math.abs(dx)>300||Math.abs(dy)>300) return;
  aimTurn(-dx*sens,-dy*sens*(invert?-1:1));
});
addEventListener('mousedown',e=>{ if(!inFlight()) return; if(mouse.aimMode&&!mouse.locked&&!mouse.lockFail) lockMouse(); if(e.button===2) mouse.right=true; else { mouse.down=true; if(R.stage==='live'?pMode()==='dead':!player.alive) cycleSpec(); } });
addEventListener('mouseup',e=>{ if(e.button===2) mouse.right=false; else mouse.down=false; });
addEventListener('wheel',e=>{ if(inFlight()) player.throttle=clamp(player.throttle-Math.sign(e.deltaY)*.08,0,1); },{passive:true});
addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('mouseleave',()=>{ mouse.x=0; mouse.y=0; mouse.down=false; mouse.px=innerWidth/2; mouse.py=innerHeight/2; });
function readInput(dt){
  const kr=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);
  let kp=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0); if(invert) kp=-kp;
  const ky=(keys.KeyE?1:0)-(keys.KeyQ?1:0);
  const I=player.in; I.fire=!!(keys.Space||mouse.down);
  player.mouseAim=mouse.aimMode; player.assist=!mouse.aimMode;
  if(mouse.aimMode){
    if(!mouse.locked){
      _a0.set(0,0,-1).applyQuaternion(player.q); if(Math.abs(_a0.y)>.96) _a0.set(0,0,-1).applyQuaternion(aimQ); _a0.y=0; if(_a0.lengthSq()<1e-4) _a0.set(0,0,-1); _a0.normalize(); _a0.y=-.05; _a0.normalize(); _aM.lookAt(_a1.set(0,0,0),_a0,AY); _aq.setFromRotationMatrix(_aM); aimQ.slerp(_aq,1-Math.exp(-3*dt));
      const W=innerWidth,H=innerHeight, cx=mouse.px===undefined?W/2:mouse.px, cy=mouse.py===undefined?H/2:mouse.py;
      let nx=cx/W*2-1, ny=-(cy/H*2-1); const dz=v=>{ const av=Math.abs(v); return av<.04?0:Math.sign(v)*(av-.04)/.96; }; nx=dz(nx)*.85; ny=dz(ny)*.85;
      AIM.set(nx,ny,.5).unproject(camera).sub(camera.position).normalize();
    } else { aimLevel(dt); aimDir(AIM); } _qi.copy(player.q).invert(); const lc=_s.copy(AIM).applyQuaternion(_qi);
    const ang=Math.atan2(Math.hypot(lc.x,lc.y),-lc.z), rollErr=Math.atan2(lc.x,lc.y), ex=Math.atan2(lc.x,-lc.z), ey=Math.atan2(lc.y,-lc.z);
    const rv=_v1.set(1,0,0).applyQuaternion(player.q), uv=_v2.set(0,1,0).applyQuaternion(player.q), fv=_v3.set(0,0,-1).applyQuaternion(player.q);
    const level=uv.y>0?clamp(Math.asin(clamp(rv.y,-1,1))*2.5,-1,1):0;
    const bank=-Math.asin(clamp(rv.y,-1,1)), S=player.sm;
    const w=(lc.z>0||uv.y<0)?1:sstep(.95,1.4,ang);
    const wantBank=clamp(ex*3.6,-1.15,1.15)*sstep(.006,.05,Math.abs(ex));
    const rFine=clamp((wantBank-bank)*2.1-S.r*.55,-1,1), pFine=clamp(ey*6.5+Math.abs(Math.sin(bank))*Math.min(1,Math.abs(ex)*4)*.35-S.p*.3,-1,1);
    let roll=lerp(rFine,clamp(rollErr*1.5-S.r*.4,-1,1),w);
    let pitch=lerp(pFine,Math.abs(rollErr)<1?1:.2,w);
    let yaw=clamp(ex*3,-1,1)*.22*(1-w);
    const gh=Math.max(0,terrainH(player.pos.x,player.pos.z)), ah=terrainH(player.pos.x+fv.x*140,player.pos.z+fv.z*140);
    { const agl=player.pos.y-gh, sink=-player.vel.y, tHit=sink>1?agl/sink:99; if(!nearOwnDeck(player,1300)&&fv.y<.12&&(agl<10||tHit<1.1||ah>player.pos.y-8)){ pitch=Math.max(pitch,.8); if(agl<7||tHit<.6) roll=level; } }
    if(kr) roll=kr; if(kp) pitch=kp; if(ky) yaw=ky;
    I.roll=roll; I.pitch=pitch; I.yaw=yaw;
  } else {
    const rr=(Math.abs(kr)>Math.abs(I.roll)&&kr*I.roll>=0?4.2:8)*dt, pr=(Math.abs(kp)>Math.abs(I.pitch)&&kp*I.pitch>=0?3.4:7)*dt;
    I.roll+=clamp(kr-I.roll,-rr,rr); I.pitch+=clamp(kp-I.pitch,-pr,pr); I.yaw+=clamp(ky-I.yaw,-5*dt,5*dt);
  }
  // subida inicial assistida: logo após sair do convés, asas niveladas e nariz ~9° acima até o jogador mexer
  if(R.stage==='live'&&time-(player.liftT||-99)<4.5&&!kr&&!kp&&!(LIVE.mvT>player.liftT+.25)){ const rv=_v1.set(1,0,0).applyQuaternion(player.q), fv=_v3.set(0,0,-1).applyQuaternion(player.q);
    I.roll=clamp(Math.asin(clamp(rv.y,-1,1))*2.5-player.sm.r*.4,-1,1); I.pitch=clamp((.16-Math.asin(clamp(fv.y,-1,1)))*5-player.sm.p*.3,-1,1); I.yaw=0; syncAim(player); }
  if(keys.KeyR) player.throttle=Math.min(1,player.throttle+.6*dt);
  if(keys.KeyX) player.throttle=Math.max(0,player.throttle-.6*dt);
  player.turboOn=!!(keys.ShiftLeft||keys.ShiftRight)&&player.boost>4&&player.fuel>0; player.boost=clamp(player.boost+(player.turboOn?-30:player.boostRate)*dt,0,100);
  player.zoom=player.cls==='sniper'&&!!(keys.KeyZ||mouse.right);
}

/* ================= HUD ================= */
const partRows={};
/* o estado do avião virou o próprio avião em 3D no canto (veja pvTick em src_tko.js): sete barras com rótulo eram texto demais */
const _sc={x:0,y:0,behind:false};
function toScreen(w,out){
  _c1.copy(w).applyMatrix4(camera.matrixWorldInverse); const behind=_c1.z>0;
  _s.copy(w).project(camera); let x=(_s.x*.5+.5)*innerWidth, y=(-_s.y*.5+.5)*innerHeight; if(behind){ x=innerWidth-x; y=innerHeight-y; }
  out.x=x; out.y=y; out.behind=behind; return out;
}
function placeEl(el,wp,txt,edge){
  toScreen(wp,_sc); const W=innerWidth,H=innerHeight,mg=46; let x=_sc.x,y=_sc.y; const on=!_sc.behind&&x>mg&&x<W-mg&&y>mg&&y<H-mg;
  if(!on&&!edge){ el.style.display='none'; return; } el.style.display='block';
  if(!on){ const cx=W/2,cy=H/2; let dx=x-cx,dy=y-cy; if(Math.abs(dx)<1&&Math.abs(dy)<1) dy=1; const sc=Math.min((cx-mg)/Math.abs(dx||1e-6),(cy-mg)/Math.abs(dy||1e-6)); x=cx+dx*sc; y=cy+dy*sc; const a=el.querySelector('.arr'); if(a) a.style.transform='rotate('+Math.atan2(dy,dx)+'rad)'; }
  el.classList.toggle('off',!on); el.style.transform='translate('+x+'px,'+y+'px)'; const l=el.querySelector('.lab'); if(l&&l.dataset.t!==txt){ l.dataset.t=txt; l.innerHTML=txt; }
}
/* etiquetas sem poluição: longe vira um ponto, perto ganha moldura do tamanho do alvo, nome só no que está na mira; etiqueta que encosta em outra some */
const TAGS=[]; let tagF=-1;
function placeTag(el,wp,o){ if(tagF!==time){ tagF=time; TAGS.length=0; } const d=o.dist, near=o.near||1400, edge=!o.ally&&(o.imp||d<900);
  toScreen(wp,_sc); const W=innerWidth,H=innerHeight, bx=_sc.x,by=_sc.y,bh=_sc.behind, foc=!bh&&Math.hypot(bx-W/2,by-H/2)<Math.max(70,H*.11);
  placeEl(el,wp,o.imp?(o.pre||'')+o.name+' · '+Math.round(d)+' m':foc?o.name+(o.ally?'':' · '+Math.round(d)+' m'):(!o.ally&&d<near?Math.round(d)+' m':''),edge); if(el.style.display==='none') return;
  const far=!o.imp&&d>near&&!foc; if(el._dot!==far){ el._dot=far; el.classList.toggle('dot',far); }
  if(!o.ally){ const s=Math.round(clamp((o.size||13)/Math.max(8,d)*H/(2*Math.tan(camera.fov*Math.PI/360)),22,120)); if(el._s!==s){ el._s=s; el.style.setProperty('--s',s+'px'); } }
  let hide=far||bh; if(!hide){ const w=o.imp||foc?74:24, y=by+(o.ally?-38:(el._s||30)/2+12); for(const t of TAGS) if(Math.abs(t.x-bx)<t.w+w&&Math.abs(t.y-y)<17){ hide=true; break; } if(!hide) TAGS.push({x:bx,y,w}); } if(el._nl!==hide){ el._nl=hide; el.classList.toggle('nolab',hide); } }
function mkMarker(cls,inner){ const m=document.createElement('div'); m.className='mk '+cls; m.innerHTML=inner; $('marks').appendChild(m); return m; }
const ENEMY_MK='<div class="brk"></div><div class="arr">➤</div><div class="lab"></div><div class="hpb"><i></i></div>';
const ALLY_MK='<div class="chev">▼</div><div class="arr">➤</div><div class="lab"></div>';
const marks=[], smk=[]; 
const cityMk=mkMarker('obj','<div class="ring"></div><div class="arr">➤</div><div class="lab"></div>');
const repMk=mkMarker('rep','<div class="plus">'+ICO.medic+'</div><div class="arr">➤</div><div class="lab"></div>');
const bpip=document.createElement('div'); bpip.id='bpip'; bpip.innerHTML='<div class="dia"></div><div class="t">PONTO DA BOMBA</div>'; $('marks').appendChild(bpip);
for(let i=0;i<22;i++){ const m=mkMarker('en',ENEMY_MK); m.style.display='none'; smk.push({el:m,ally:false}); } // marcadores de soldado no HUD: até 20 pessoas (10 por time) + margem
for(let i=0;i<7;i++){ const el=document.createElement('div'); el.className='bub'; $('bubs').appendChild(el); bubEls.push({el,t:0,q:null}); }
const radar=$('radar'), rctx=radar.getContext('2d');
function drawRadar(){
  const R0=85, RANGE=player.cls==='suporte'?3400:2600; rctx.clearRect(0,0,170,170);
  rctx.strokeStyle='rgba(255,255,255,.14)'; rctx.lineWidth=1; for(let k=1;k<=2;k++){ rctx.beginPath(); rctx.arc(R0,R0,R0*k/3-1,0,6.283); rctx.stroke(); }
  rctx.beginPath(); rctx.moveTo(R0,4); rctx.lineTo(R0,166); rctx.moveTo(4,R0); rctx.lineTo(166,R0); rctx.stroke();
  const ref=player.alive?player:(R.spec&&R.spec.alive?R.spec:player);
  const f=_v2.set(0,0,-1).applyQuaternion(ref.q); const fl=Math.hypot(f.x,f.z)||1, fx=f.x/fl, fz=f.z/fl;
  function pt(wx,wz,col,sz,shape){ const dx=wx-ref.pos.x, dz=wz-ref.pos.z; let sx=dx*(-fz)+dz*fx, sy=-(dx*fx+dz*fz); const d=Math.hypot(sx,sy); if(d>RANGE){ sx*=RANGE/d; sy*=RANGE/d; } const px=R0+sx/RANGE*(R0-8), py=R0+sy/RANGE*(R0-8); rctx.fillStyle=col; rctx.strokeStyle=col;
    if(shape==='sq') rctx.fillRect(px-sz,py-sz,sz*2,sz*2); else if(shape==='+'){ rctx.fillRect(px-sz,py-1.5,sz*2,3); rctx.fillRect(px-1.5,py-sz,3,sz*2); } else if(shape==='ring'){ rctx.lineWidth=2; rctx.beginPath(); rctx.arc(px,py,sz,0,6.283); rctx.stroke(); } else { rctx.beginPath(); rctx.arc(px,py,sz,0,6.283); rctx.fill(); } }
  pt(CITY.x,CITY.z,city.alive?'#ffd24a':'#666','ring',7);
  pt(BASES[player.team].td.x,BASES[player.team].td.z,'#46ff8c','+',6);
  pt(BASES[player.team==='A'?'D':'A'].pos.x,BASES[player.team==='A'?'D':'A'].pos.z,'rgba(255,90,70,.6)','+',5);
  planes.forEach(p=>{ if(!p.alive||p===ref) return; const ally=p.team===player.team; if(!ally&&p.camoT>0&&p.markT<=0) return; pt(p.pos.x,p.pos.z,ally?'#6fb4ff':p.markT>0?'#ff9a3c':'#ff4a3d',p.hasBomb?5:p.markT>0?4.6:3.6,'o'); });
  rctx.fillStyle='#fff'; rctx.beginPath(); rctx.moveTo(R0,R0-7); rctx.lineTo(R0-5,R0+5); rctx.lineTo(R0+5,R0+5); rctx.closePath(); rctx.fill();
}
function teamDots(t){ let s=''; if(R.stage==='live'){ planes.forEach((p,i)=>{ if(p.team===t) s+='<i class="'+(personAlive(i)?'on':'')+(BOMB.state==='carried'&&BOMB.holder===i?' bomb':'')+'"></i>'; }); return s; } (R.stage==='melee'?fighters:R.stage==='heli'?planes.map((p,i)=>unitAt(i)):planes).forEach(p=>{ if(p.team===t) s+='<i class="'+(p.alive?'on':'')+(p.hasBomb?' bomb':'')+'"></i>'; }); return s; }
function hud(dt){
  const me=player, enemyT=me.team==='A'?'D':'A';
  if(DEV_FREE) me.money=99999; /* repõe o saldo a cada quadro: comprar não gasta */
  $('hud').dataset.stage=pMode()==='plane'?'air':R.stage==='live'?(pMode()==='heli'?'heli':'melee'):R.stage; $('sA').textContent=R.mA; $('sE').textContent=R.mE;
  $('tA').textContent=TEAMNAME[me.team]; $('tE').textContent=TEAMNAME[enemyT]; $('tA').className='tn '+me.team; $('tE').className='tn '+enemyT;
  $('dA').innerHTML=teamDots(me.team); $('dE').innerHTML=teamDots(enemyT);
  const t=Math.max(0,Math.ceil(R.timer)); $('clock').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0'); $('clock').classList.toggle('hot',t<=30&&R.phase==='play');
  $('rnd').textContent=R.stage==='live'?'PARTIDA '+R.partida+' · ROUND '+(R.ally+R.enemy+1)+' · ROUNDS '+R.ally+'×'+R.enemy+' · melhor de 5':'PARTIDA '+R.partida+' · ROUND '+(R.si+1)+'/3 '+STAGE_LBL[R.stage]+' · ROUNDS '+R.ally+'×'+R.enemy;
  if(pMode()!=='plane'){ stageHud(dt); if(R.stage==='live') liveHudExtra(dt); return; }
  smk.forEach(m=>{ m.el.style.display='none'; }); $('stance').style.display='none';
  if(R.stage!=='live') $('obj').innerHTML=me.team==='A'?(me.hasBomb?(me.arm>=1?''+ICO.bomb+' BOMBA ARMADA — SOLTE SOBRE A CIDADE [B]':me.arm>0?''+ICO.bomb+' ARMANDO A BOMBA '+Math.round(me.arm*100)+'% — FIQUE PERTO DA CIDADE':''+ICO.bomb+' VOCÊ ESTÁ COM A BOMBA — LEVE ATÉ A CIDADE PARA ARMAR'):'ATAQUE: ESCOLTE A BOMBA ATÉ A CIDADE'):'DEFESA: DERRUBE O PORTADOR DA BOMBA '+ICO.bomb+' ANTES QUE ELE CHEGUE';
  $('money').textContent='$'+me.money; $('k').textContent=me.kills; $('cname').innerHTML=CLASSES[me.cls].icon+' '+CLASSES[me.cls].name;
  const w=me.wl[me.weapon]; $('wname').textContent=w.name;
  const hb=$('heat'); hb.style.width=me.heat+'%'; hb.style.background=me.over?'var(--red)':me.heat>70?'var(--amber)':'var(--green)';
  $('ammo').textContent=me.wl.map((x,i)=>(i===me.weapon?'▸':'')+(i+1)+' '+x.short+(x.ammo?' ('+me.ammo[x.ammo]+')':'')).join('   ');
  const C=CLASSES[me.cls], st=(cd,act)=>act?' <span class="on">ATIVA</span>':cd>0?' <span class="cd">'+Math.ceil(cd)+' s</span>':' <span class="on">PRONTA</span>';
  const act1=me.abT>0||(me.cls==='sniper'&&me.camoT>0), act2=(me.cls==='defesa'&&me.shieldT>0)||(me.cls==='sniper'&&me.pierce);
  const abH='<b>F</b> '+C.ab.name+st(me.abCd,act1)+'<br><b>C</b> '+C.ab2.name+st(me.ab2Cd,act2)+(C.zoom?'<br><b>Z</b> ZOOM':'');
  setH('abil',abH);
  const uH=[0,1].map(i=>{ const u=me.utils[i]; if(!u) return '<span class="dim"><b>'+(i?'H':'G')+'</b> —</span>'; const d=UTIL(u.k); return '<b>'+(i?'H':'G')+'</b> '+d.icon+' '+d.name+' <span class="'+(u.n>0?'on':'cd')+'">×'+u.n+'</span>'; }).join('<br>');
  setH('utils',uH);
  const st2=[]; if(me.shieldT>0) st2.push('<span style="color:#9cc8ff">ESCUDO</span>'); if(me.markT>0) st2.push('<span style="color:#ff8c80">MARCADO</span>'); if(me.camoT>0) st2.push('<span style="color:#9ef0b8">CAMUFLADO</span>'); if(me.flareT>0) st2.push('<span style="color:#ffd24a">FLARES</span>'); if(me.smokeT>0) st2.push('FUMAÇA');
  $('status').innerHTML=st2.join(' · ');
  const mw=missiles.some(m=>m.t===me); $('mwarn').style.opacity=mw&&me.alive?(Math.sin(time*14)>0?1:.25):0; if(mw&&me.alive&&time-(me.beepT||-9)>.45){ me.beepT=time; tone(980,0,.11,'triangle',.045); }
  $('spd').textContent=Math.round(me.speed*3.6); $('alt').textContent=Math.max(0,Math.round(me.pos.y-Math.max(0,terrainH(me.pos.x,me.pos.z)))); $('thr').style.width=(me.throttle*100)+'%'; $('boost').style.width=me.boost+'%';
  if(typeof pvTick==='function') pvTick(me);
  const ff=me.fuel/me.fuelCap, fb=$('fbar'); if(fb){ fb.style.width=(ff*100).toFixed(1)+'%'; fb.style.background=ff>.15?'#e8a33c':'#d9534f'; const fw=$('fwrap'), on=ff<.45; if(fw&&fw._on!==on){ fw._on=on; fw.classList.toggle('on',on); } const lb=$('lbar'), lf=hpFrac(me); if(lb){ lb.style.width=(lf*100).toFixed(1)+'%'; lb.style.background=lf>.6?'#8ee6a0':lf>.3?'#e8a33c':'#ff5a4a'; } } /* a barra é a vida do avião; o combustível só aparece quando fica baixo */
  $('repst').textContent=me.landState?(me.landState==='apg'||me.landState==='apgland'?'NA BASE AÉREA':'NO PORTA-AVIÕES'):(hpFrac(me)<.6||ff<.35)?'⚓ POUSE PARA CONSERTAR':'';
  landPanel(me);
  let ft=''; for(let i=feedList.length-1;i>=0;i--){ const f=feedList[i]; f.t-=dt; if(f.t<=0) feedList.splice(i,1); }
  feedList.forEach(f=>{ ft+='<div class="'+f.cls+'">'+f.txt+'</div>'; }); if($('feed').innerHTML!==ft) $('feed').innerHTML=ft;
  if(alertT>0){ alertT-=dt; if(alertT<=0) $('alert').classList.remove('show'); }
  vigT=Math.max(0,vigT-dt*1.6); $('vig').style.opacity=vigT;
  hitFlash=Math.max(0,hitFlash-dt*5); $('hm').style.opacity=hitFlash;
  $('warn').style.opacity=me.oob&&me.alive?(Math.sin(time*8)>0?1:.3):0;
  if(me.alive&&me.fuel<me.fuelCap*.25&&time-(me.fuelWarn||-99)>8){ me.fuelWarn=time; alertMsg(me.fuel<=0?'SEM COMBUSTÍVEL!':'COMBUSTÍVEL BAIXO — POUSE NO PORTA-AVIÕES'); }
  if(mouse.aimMode&&me.alive&&!me.landState){ if(mouse.locked) aimDir(AIM); _v1.copy(camera.position).addScaledVector(AIM,600); toScreen(_v1,_sc); $('mouse').style.display=_sc.behind?'none':'block'; $('mouse').style.transform='translate('+_sc.x+'px,'+_sc.y+'px)'; } else $('mouse').style.display='none';
  $('lockhint').style.display=mouse.aimMode&&me.alive&&!me.landState&&!mouse.locked&&!mouse.lockFail&&!(R.stage==='live'&&LIVE.auto)?'block':'none';
  $('scope').style.opacity=me.zoom&&me.alive?1:0;
  if(me.alive){ _v1.set(0,0,-1).applyQuaternion(me.q).multiplyScalar(me.zoom?900:380).add(me.pos); toScreen(_v1,_sc); $('cross').style.transform='translate('+_sc.x+'px,'+_sc.y+'px)'; $('hm').style.transform='translate('+_sc.x+'px,'+_sc.y+'px)'; $('cross').style.display='block'; }
  else $('cross').style.display='none';
  // marcadores
  let best=null,bd=1e9; _v2.set(0,0,-1).applyQuaternion(me.q);
  bots.forEach((b0,i)=>{
    const b=unitAt(i+1), m=marks[i]; const ally=b.team===me.team;
    if(!ally&&b.camoT>0&&b.markT<=0&&b.pos.distanceTo(me.pos)>150){ m.el.style.display='none'; return; }
    if(m.ally!==ally){ m.ally=ally; m.el.className='mk '+(ally?'al':'en'); m.el.innerHTML=ally?ALLY_MK:ENEMY_MK; m.hp=m.el.querySelector('.hpb i'); }
    if(!b.alive){ m.el.style.display='none'; return; }
    const dist=b.pos.distanceTo(me.pos);
    if(me.landState||(b.landState&&dist>300)||(b.landed&&b.fromDeck&&dist>300)){ m.el.style.display='none'; return; }
    placeTag(m.el,b.pos,{ally,name:b.name,dist,imp:!!b.hasBomb,pre:b.hasBomb?ICO.bomb+' ':'',near:ally?260:1400,size:12*(b.root?b.root.scale.x:1)});
    m.el.classList.toggle('bomb',!!b.hasBomb); m.el.classList.toggle('mark',b.markT>0&&!ally);
    if(!ally&&m.hp) m.hp.style.width=(hpFrac(b)*100)+'%';
    if(!ally&&me.alive){ _v1.subVectors(b.pos,me.pos).normalize(); const a=Math.acos(clamp(_v1.dot(_v2),-1,1)); if(dist<(me.cls==='sniper'?1500:900)&&a<bd){ bd=a; best=b; } }
  });
  _v3.set(CITY.x,CITY.y+30,CITY.z); placeEl(cityMk,_v3,(me.team==='A'?'ALVO: CIDADE · ':'DEFENDA A CIDADE · ')+Math.round(Math.hypot(CITY.x-me.pos.x,CITY.z-me.pos.z))+' m',true);
  if(R.stage==='live'&&(me.landState||cityDist(me.pos)<1400)) cityMk.style.display='none';
  cityMk.classList.toggle('atk',me.team==='A'); if(R.stage==='heli'){ cityMk.style.display='none'; $('obj').innerHTML='OS CTs VIERAM DE HELICÓPTERO — DERRUBE TODOS'; }
  const needRep=me.alive&&!me.landState&&(hpFrac(me)<.6||me.fuel/me.fuelCap<.35);
  const BB=BASES[me.team]; if(!me.landState&&(needRep||nearOwnDeck(me,2500))) placeEl(repMk,BB.td,''+ICO.anchor+' POUSO · '+Math.round(me.pos.distanceTo(BB.td))+' m',needRep); else repMk.style.display='none';
  const lp=$('lead');
  if(best&&bd<1.1&&me.alive){ const ws=me.wl[me.weapon].speed; _v1.subVectors(best.pos,me.pos); const d0=_v1.length(); _v1.addScaledVector(_v3.subVectors(best.vel,me.vel),d0/ws); _v1.add(me.pos); toScreen(_v1,_sc); if(!_sc.behind){ lp.style.display='block'; lp.style.transform='translate('+_sc.x+'px,'+_sc.y+'px)'; } else lp.style.display='none'; }
  else lp.style.display='none';
  if(me.alive&&me.hasBomb&&R.stage!=='live'){
    const vy=me.vel.y-4, y0=me.pos.y-1-Math.max(0,terrainH(me.pos.x,me.pos.z)), tt=(vy+Math.sqrt(vy*vy+2*BOMBG*Math.max(0,y0)))/BOMBG;
    _v1.set(me.pos.x+me.vel.x*tt,0,me.pos.z+me.vel.z*tt); _v1.y=Math.max(0,terrainH(_v1.x,_v1.z)); toScreen(_v1,_sc);
    const onC=Math.hypot(_v1.x-CITY.x,_v1.z-CITY.z)<175&&me.arm>=1; bpip.querySelector('.t').textContent=me.arm>=1?(onC?'SOLTE AGORA [B]':'PONTO DA BOMBA'):'ARMANDO '+Math.round((me.arm||0)*100)+'%';
    if(!_sc.behind){ bpip.style.display='block'; bpip.classList.toggle('good',onC); bpip.style.transform='translate('+_sc.x+'px,'+_sc.y+'px)'; } else bpip.style.display='none';
  } else bpip.style.display='none';
  drawRadar();
  const dd=$('dmgdir'); if(me.alive&&me.lastAtt&&me.lastAtt.alive&&time-me.lastHitT<1.2){ toScreen(me.lastAtt.pos,_sc); let a=Math.atan2(_sc.y-innerHeight/2,_sc.x-innerWidth/2); if(_sc.behind) a+=0; dd.style.opacity=Math.min(1,(1.2-(time-me.lastHitT))*1.5); dd.style.transform='translate(-50%,-50%) rotate('+(a+Math.PI/2)+'rad)'; } else dd.style.opacity=0;
  if(R.stage==='live') liveHudExtra(dt);
  const sp=$('spec');
  if(!me.alive&&R.phase==='play'&&R.stage!=='live'){ const s=R.spec&&R.spec.alive&&R.deathT<=0?R.spec:null; sp.style.display='block'; sp.innerHTML=s?'VOCÊ CAIU · ASSISTINDO <b>'+s.name+'</b> ('+CLASSES[s.cls].name+') · ESPAÇO troca':'VOCÊ CAIU · aguarde o fim da rodada'; }
  else sp.style.display='none';
}
function landPanel(me){
  const el=$('land'); const a=me.appr, L=me.landState;
  if(GSTATES[L]&&R.stage==='live'&&!LIVE.auto) { if(el.style.display!=='none') el.style.display='none'; return; } // na decolagem o painel de pré-voo já diz tudo: dois painéis se cobriam
  if(!me.alive||(!L&&(!a||a.hd<.3||a.along>-15))){ if(el.style.display!=='none') el.style.display='none'; return; }
  el.style.display='block'; let html='';
  if(L){
    const RL={cold:'MOTOR DESLIGADO',warm:'AQUECENDO O MOTOR...',taxi:'TAXIANDO PARA A PISTA',hold:'NA PISTA — ACELERE E SOLTE O FREIO',glide:'POUSANDO...',service:'CONSERTANDO E REABASTECENDO '+Math.round((me.svc||0)*100)+'%',launch:'CATAPULTA!'};
    const t=L==='roll'?(me.brake?'FREANDO NO CABO':'DECOLANDO!'):(RL[L]||'NO CONVÉS');
    html='<div class="lt">'+ICO.anchor+' PORTA-AVIÕES</div><div class="big">'+t+'</div>'+(L==='service'?'<div class="bar"><i style="width:'+Math.round((me.svc||0)*100)+'%;background:#46ff8c"></i></div><div class="sm">'+(me.svcDone?'<b>W</b> ou <b>SHIFT</b> para decolar':'pode sair antes com W ou SHIFT')+'</div>':'');
  } else {
    const c=(ok,txt)=>'<div class="'+(ok?'ok':'no')+'">'+(ok?''+ICO.check+' ':''+ICO.x+' ')+txt+'</div>';
    const side=a.lat>0?'◀ esquerda':'direita ▶';
    html='<div class="lt">'+ICO.anchor+' APROXIMAÇÃO · '+Math.max(0,Math.round(-a.along))+' m</div>'
      +c(a.okHd,a.okHd?'Rumo certo':'Vire para a proa do navio')
      +c(a.okLat,a.okLat?'Alinhado':'Corrija '+side+' ('+Math.round(Math.abs(a.lat))+' m)')
      +c(a.okH,a.okH?'Altura boa ('+Math.round(a.h)+' m)':a.h>0?'Desça: '+Math.round(a.h)+' m (menos de 80)':'Muito baixo!')
      +c(a.okSp,a.okSp?'Velocidade boa':'Reduza: '+Math.round(me.speed*3.6)+' km/h (menos de 225, segure X)')
      +(me.repairCd>0?'<div class="sm">o convés libera em '+Math.ceil(me.repairCd)+' s</div>':'<div class="sm">tudo verde a menos de 340 m do navio = pouso</div>');
  }
  if(el._h!==html){ el._h=html; el.innerHTML=html; }
}
const STAGE_LBL={melee:'TIROTEIO',air:'AVIÕES',heli:'HELICÓPTEROS'};
function hpOf(f){ let s=0,m=0; for(const k in f.parts){ const p=f.parts[k]; m+=p.max; s+=p.alive?p.hp:0; } return m?s/m:0; }
function stageHud(dt){
  let ft=''; for(let i=feedList.length-1;i>=0;i--){ const f=feedList[i]; f.t-=dt; if(f.t<=0) feedList.splice(i,1); }
  feedList.forEach(f=>{ ft+='<div class="'+f.cls+'">'+f.txt+'</div>'; }); if($('feed').innerHTML!==ft) $('feed').innerHTML=ft;
  if(alertT>0){ alertT-=dt; if(alertT<=0) $('alert').classList.remove('show'); }
  vigT=Math.max(0,vigT-dt*1.6); $('vig').style.opacity=vigT; hitFlash=Math.max(0,hitFlash-dt*5); $('hm').style.opacity=hitFlash;
  marks.forEach(m=>{ m.el.style.display='none'; }); $('stance').style.display='none'; cityMk.style.display='none'; repMk.style.display='none'; bpip.style.display='none'; $('lead').style.display='none'; $('mouse').style.display='none'; $('land').style.display='none'; if(pMode()==='heli') $('dmgdir').style.opacity=0; /* a pé o arco de onde veio o tiro era apagado no mesmo quadro */ $('mwarn').style.opacity=0; $('scope').style.opacity=0;
  $('lockhint').style.display=!mouse.locked&&!mouse.lockFail&&!(R.stage==='live'&&(LIVE.auto||pMode()==='dead'))?'block':'none';
  const melee=R.stage==='live'?pMode()!=='heli':R.stage==='melee', L=melee?fighters:planes.map((p,i)=>unitAt(i)), me=melee?fighters[0]:helis[0];
  const bar=(lbl,f,alive)=>'<div class="pr'+(alive?'':' lost')+'"><span>'+lbl+'</span><div class="bar"><i style="width:'+Math.round(f*100)+'%;background:'+(f>.6?'var(--green)':f>.3?'var(--amber)':'var(--red)')+'"></i></div></div>';
  let html='<div class="t">'+(melee?'SOLDADO':'SEU HELICÓPTERO')+'</div>';
  if(melee){ const W=MWEAP[me.weapon], am=me.ammo&&me.ammo[me.weapon]; html+='<div class="bodies">'+bodySvg(me,'VOCÊ')+'<div class="hpbig"><b>'+Math.max(0,Math.ceil(me.hp||0))+'</b><small>VIDA</small>'+(me.items.armor?'<i>COLETE</i>':'')+(me.items.helmet?'<i>CAPACETE</i>':'')+'</div></div>'; { const hf=clamp((me.hp||0)/100,0,1); html+='<div class="hpl'+(hf<.3&&me.alive?' low':'')+'"><div class="lb"><span>VIDA</span><b>'+Math.max(0,Math.ceil(me.hp||0))+'</b></div><div class="tr"><i style="width:'+Math.round(hf*100)+'%;background:'+(hf>.6?'linear-gradient(90deg,#2fbf6b,#6dea8f)':hf>.3?'linear-gradient(90deg,#e0a020,#ffd04a)':'linear-gradient(90deg,#c22a1e,#ff5a48)')+'"></i></div></div>'; }
    html+='<div class="ammo"><span class="wn">'+W.name+'</span><span class="am"><b>'+(am?am.mag:0)+'</b> / '+(am?am.res:0)+'</span>'+(me.alive&&me.reloadT>0?'<span class="rl">RECARREGANDO…</span>':'')+'</div>';
    if(C4.on){ const need=R.stage==='live'?(me.items.kit?DEF_KIT:DEF_LIVE):(me.items.kit?3:5); html+='<div class="c4"><span>'+ICO.bomb+' BOMBA · PONTO '+C4.site.name+'</span><b class="'+(C4.t<10?'hot':'')+'">'+Math.max(0,C4.t).toFixed(1)+' s</b></div>'; if(C4.by===me) html+=bar('Desarmando',Math.min(1,C4.prog/need),true); else if(me.team==='D'&&me.alive&&me.pos.distanceTo(C4.pos)<6.5) html+='<div class="tip">Segure <b>E</b> para desarmar</div>'; } }
  const defs=melee?{}:HPARTS; for(const k in defs){ const p=me.parts&&me.parts[k]; if(!p) continue; html+=bar(defs[k].label,p.alive?p.hp/p.max:0,p.alive); }
  if(melee&&R.stage==='live'){ /* no modo missão o painel fica só com vida e arma */ }
  else if(melee){ html+='<div class="ctl"><b>CLIQUE</b> atira · <b>R</b> recarrega · <b>1/2/Q</b> troca de arma · <b>SHIFT</b> anda em silêncio · <b>CTRL/C</b> agacha · <b>ESPAÇO</b> pula · <b>E</b> desarma · <b>G</b> granada · <b>H</b> fumaça · <b>BOTÃO DIR.</b> mira apertada · <b>V</b> câmera</div>'; }
  else { const gh=Math.max(0,terrainH(me.pos.x,me.pos.z)); html+='<div class="hi"><b>ALT</b> '+Math.max(0,Math.round(me.pos.y-gh-2))+' m · <b>VEL</b> '+Math.round((me.speed||0)*3.6)+' km/h<br><b>FOGUETES</b> '+(me.rockets||0)+' · <b>FLARES</b> '+(me.flares||0)+'</div><div class="bar"><i style="width:'+(me.heat||0)+'%;background:'+(me.over?'var(--red)':'var(--amber)')+'"></i></div><div class="ctl"><b>W/S</b> frente/trás · <b>A/D</b> lados · <b>ESPAÇO/X</b> sobe/desce · <b>MOUSE</b> vira e mira · <b>CLIQUE</b> metralhadora · <b>BOTÃO DIR.</b> foguetes · <b>G</b> flares · <b>V</b> câmera</div>'; }
  setH('stp',html);
  if(R.stage!=='live') $('obj').innerHTML=melee?(me.team==='D'?'SUBA ATÉ O PONTO '+(C4.site?C4.site.name:'')+' E DESARME A BOMBA':'DEFENDA O ALTO DO PONTO '+(C4.site?C4.site.name:'')+' ATÉ A BOMBA EXPLODIR'):'DERRUBE OS AVIÕES DOS TERRORISTAS';
  if(melee&&C4.on&&C4.state==='armed'){ placeEl(cityMk,_v4.copy(C4.pos).setY(C4.pos.y+5),ICO.bomb+' BOMBA · '+Math.round(C4.pos.distanceTo(me.alive?me.pos:camera.position))+' m',true); cityMk.classList.toggle('atk',true); }
  if(!melee&&me.alive){ $('cross').style.display='block'; $('cross').style.transform='translate('+innerWidth/2+'px,'+innerHeight/2+'px)'; } else $('cross').style.display='none';
  for(let i=1;i<L.length;i++){ const f=L[i], m=smk[i-1]; const ally=f.team===me.team; if(m.ally!==ally){ m.ally=ally; m.el.className='mk '+(ally?'al':'en'); m.el.innerHTML=ally?ALLY_MK:ENEMY_MK; }
    if(!f.alive||(melee&&!ally&&!(me.alive&&canSee(me,f)))){ m.el.style.display='none'; continue; }
    if(melee&&(me.deck||f.deck)||melee&&!me.alive&&R.stage==='live'&&LIVE.spec===i){ m.el.style.display='none'; continue; }
    const fd=f.pos.distanceTo(me.alive?me.pos:camera.position), wp=melee?_v1.copy(f.pos).setY(f.pos.y+(ally?7.6:4)):f.pos; placeTag(m.el,wp,{ally,name:f.name,dist:fd,near:melee?(ally?45:260):1400,size:melee?7:28,imp:!!f.hasBomb&&ally,pre:ICO.bomb+' '});
    const hp=m.el.querySelector('.hpb i'); if(hp) hp.style.width=(hpOf(f)*100)+'%'; }
  const sp=$('spec'); const dead=R.stage==='live'?pMode()==='dead':!me.alive; if(dead&&R.phase==='play'){ const sn=R.stage==='live'&&LIVE.spec>=0?planes[LIVE.spec].name:(R.spec&&R.spec.alive?R.spec.name:''); sp.style.display='block'; sp.innerHTML='VOCÊ CAIU · '+(sn?'ASSISTINDO <b>'+sn+'</b> · ESPAÇO troca':(RND.rv[player.team]>0?'reforço a caminho':'aguarde o fim do round')); } else sp.style.display='none';
}
function cycleSpec(){ if(R.stage==='live'){ liveCycleSpec(); return; } const al=planes.filter(p=>p.alive&&p.team===player.team); const pool=al.length?al:planes.filter(p=>p.alive); if(!pool.length) return; const i=pool.indexOf(R.spec); R.spec=pool[(i+1)%pool.length]; R.deathT=0; }

/* ================= câmera ================= */
const camQ=new Q(), camOff=new V3(0,3.4,12.5), camM=new THREE.Matrix4(), camTQ=new Q(), V0=new V3(); let orbit=0, camFollow=null;
function updateCamera(dt){
  let fp=null, focus=R.stage==='melee'&&fighters[0].alive?fighters[0].pos:pMode()==='heli'&&helis[0].alive?helis[0].pos:player.pos, alive=pMode()==='plane'?player.alive:true;
  let LC=null; if(R.stage==='live'&&(R.phase==='buy')){ const m0=LIVE.mode[0]; if((m0==='navio'||m0==='chao')&&fighters[0].spawned) focus=fighters[0].pos; }
  if(R.stage==='live'&&inFlight()){ LC=liveCamPick(); LIVE.camKind=LC.kind; if(LC.kind==='plane') fp=LC.body; else if(LC.kind==='orbit'){ focus=LV4.copy(LIVE.last[0]||CITY); alive=false; } }
  else if(inFlight()){
    if(player.alive) fp=player;
    else if(R.deathT>0){ focus=player.wreck?player.wreck.position:player.pos; alive=false; }
    else { if(!R.spec||!R.spec.alive){ R.spec=null; cycleSpec(); } fp=R.spec; if(!fp){ focus=player.wreck?player.wreck.position:player.pos; alive=false; } }
  } else if(R.phase==='menu'){ if(!player.alive) focus=player.wreck?player.wreck.position:player.pos; }
  else if(R.phase==='over'){ focus=_v4.set(CITY.x,CITY.y+40,CITY.z); alive=true; }
  if(HNG.on) LC={kind:'hangar'}; else if(LC&&R.phase==='end'&&LIVE.hero&&LIVE.hero.alive&&LIVE.hero.pose) LC={kind:'hero'};
  const melCam=inFlight()&&(R.stage==='melee'||(LC&&LC.kind==='melee'));
  if(!melCam){ setNear(.5); const mc=$('mcross'); if(mc) mc.style.display='none'; }
  { const gx=document.getElementById('gunx'); if(gx) gx.style.display=LC&&LC.kind==='gun'?'block':'none'; }
  if(LC&&LC.kind==='hangar'){ focus=hangarCamera(dt); if(VM.g) VM.g.visible=false; }
  else if(LC&&LC.kind==='hero'){ focus=heroCamera(dt); if(VM.g) VM.g.visible=false; }
  else if(LC&&LC.kind==='boarding'){ focus=boardCamera(dt); }
  else if(LC&&LC.kind==='gun'){ focus=gunCamera(dt); }
  else if(LC&&(LC.kind==='melee'||LC.kind==='heli'||LC.kind==='jump')){ focus=LC.kind==='melee'?meleeCamera(dt):LC.kind==='heli'?heliCamera(dt):jumpCamera(dt,LC.body); }
  else if(!LC&&inFlight()&&pMode()!=='plane'){ focus=R.stage==='melee'?meleeCamera(dt):heliCamera(dt); } else {
  const pil=player.parts&&player.parts.cockpit&&player.parts.cockpit.pilot; if(pil) { if(fp===player&&camMode===1) pil.forEach(m=>{ m.visible=false; }); }
  if(fp===player&&!player.landState&&(mouse.aimMode||camMode===1)){
    const zoom=player.zoom, sc=player.root.scale.x;
    if(mouse.aimMode) camTQ.copy(aimQ); else camTQ.copy(player.q);
    if(fp!==camFollow){ camQ.copy(camTQ); camFollow=fp; }
    camQ.slerp(camTQ,1-Math.exp(-(camMode===1?30:16)*dt));
    if(camMode===1||zoom){ camera.position.copy(player.root.localToWorld(_o.set(0,1.28,-.15))); }
    else { _v1.set(0,2.8*sc,11.5*sc); camOff.lerp(_v1,1-Math.exp(-9*dt)); _o.copy(camOff).applyQuaternion(camQ); camera.position.copy(player.pos).add(_o); }
    camera.quaternion.copy(camQ);
    const fovT=zoom?22:(camMode===1?72:66)+clamp((player.speed-30)/45,0,1.2)*8+(player.turboOn?9:0); camera.fov+=(fovT-camera.fov)*Math.min(1,5*dt);
    if(player.turboOn&&!paused){ camera.position.x+=rand(-.06,.06); camera.position.y+=rand(-.06,.06); }
    focus=player.pos;
  } else if(fp){
    const zoom=fp===player&&player.zoom;
    if(zoom) camTQ.copy(fp.q);
    else { _v1.set(0,0,-1).applyQuaternion(fp.q); _v2.set(0,1,0).applyQuaternion(fp.q); _v3.set(0,1,0).lerp(_v2,.5); if(_v3.lengthSq()<.01) _v3.copy(_v2); _v3.normalize(); camM.lookAt(V0,_v1,_v3); camTQ.setFromRotationMatrix(camM); }
    if(fp!==camFollow){ camQ.copy(camTQ); camFollow=fp; }
    camQ.slerp(camTQ,1-Math.exp(-(zoom?16:6)*dt));
    const sc=fp.root.scale.x; _v1.set(0,zoom?1.4:3.4*sc,zoom?-2.2:12.5*sc); camOff.lerp(_v1,1-Math.exp(-9*dt));
    _o.copy(camOff).applyQuaternion(camQ); camera.position.copy(fp.pos).add(_o); camera.quaternion.copy(camQ);
    const fovT=zoom?22:64+clamp((fp.speed-30)/45,0,1.2)*9+(fp.turboOn?9:0); camera.fov+=(fovT-camera.fov)*Math.min(1,5*dt);
    if(fp.turboOn&&!paused){ camera.position.x+=rand(-.08,.08); camera.position.y+=rand(-.08,.08); }
    focus=fp.pos;
  } else {
    camFollow=null; orbit+=dt*.3;
    const rr=R.phase==='menu'?19:R.phase==='buy'?(R.stage==='melee'?30:R.stage==='heli'?30:24):R.phase==='over'?420:34, hh=R.phase==='menu'?5:R.phase==='buy'?(R.stage==='melee'?12:R.stage==='heli'?9:6):R.phase==='over'?160:14;
    _o.set(Math.cos(orbit)*rr,hh,Math.sin(orbit)*rr); _v1.copy(focus).add(_o);
    if(alive) camera.position.copy(_v1); else camera.position.lerp(_v1,1-Math.exp(-2.2*dt));
    if(R.phase==='menu'&&innerWidth>900){ const L=Math.hypot(_o.x,_o.z)||1; focus=_v2.copy(focus).add(_v3.set(-_o.z/L*5.2,-.6,_o.x/L*5.2)); }
    camera.lookAt(R.stage==='melee'&&R.phase==='buy'?_v2.copy(focus).setY(focus.y+5):focus); camera.fov+=(62-camera.fov)*Math.min(1,4*dt);
  }
  }
  // tremor da câmera mais contido e que passa mais rápido (antes era forte e demorava a assentar — dava sensação
  // de câmera "se mexendo muito"); fica como um toque sutil de impacto, não um chacoalhão
  if(shake>.001){ shake=Math.min(shake,.5); const _tk=.38*(typeof CAM2!=='undefined'?CAM2.trK:1); camera.position.x+=rand(-1,1)*shake*_tk; camera.position.y+=rand(-1,1)*shake*_tk; camera.position.z+=rand(-1,1)*shake*_tk; shake*=Math.exp(-9*dt); }
  camBlendTick(dt); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  sky.position.copy(camera.position);
  water.position.set(Math.round(camera.position.x/TILE)*TILE,0,Math.round(camera.position.z/TILE)*TILE);
  { const ml=melCam, sz=ml?55:110; if(sun.shadow.camera.right!==sz){ Object.assign(sun.shadow.camera,{left:-sz,right:sz,top:sz,bottom:-sz}); sun.shadow.camera.updateProjectionMatrix(); }
    const ff=ml?6200:7500; if(scene.fog.far!==ff) scene.fog.far=ff; scene.fog.near=NIGHT.v; }
  sun.position.set(focus.x+skyU.sunDir.value.x*200,focus.y+skyU.sunDir.value.y*200,focus.z+skyU.sunDir.value.z*200); sun.target.position.copy(focus); SFAR.f.copy(focus); sfarAim();
  const px=renderer.domElement.height/(2*Math.tan(camera.fov*Math.PI/360)); smokeS.mat.uniforms.scale.value=px; fireS.mat.uniforms.scale.value=px;
}

/* ================= times, rodadas e loja ================= */
const player=new Plane('VOCÊ',true,'A');
const allies=['ZÉ TURBINA','CAPITÃO PIPOCA','BIGODE','SOMBRA','TRUCO','PANTERA','FURACÃO','GAVIÃO','ZEPPELIN'].map(n=>new Plane(n,false,'A'));
const enemies=['MARRETA','DONA CREUSA','TOUCINHO','CABO MENDES','FAÍSCA','CANHOTO','VIÚVA','TREMELUZ','BODE','MORCEGO'].map(n=>new Plane(n,false,'D'));
const bots=[...allies,...enemies]; const TEAM_N={A:10,D:10};
planes.push(player,...bots);
planes.forEach(p=>{ fighters.push(new Fighter(p.name,p.isPlayer,p.team)); helis.push(new Heli(p.name,p.isPlayer,p.team)); });
const ALLU=planes.concat(helis);
function pMode(){ if(R.stage==='live') return liveMode(); return R.stage==='melee'?'melee':R.stage==='air'?'plane':(player.team==='A'?'plane':'heli'); }
function unitAt(i){ if(R.stage==='live') return bodyOf(i); return R.stage==='heli'&&helis[i].team==='D'?helis[i]:planes[i]; }
const STAGES=['melee','air','heli']; R.stage='melee'; R.si=0; R.partida=1; R.mA=0; R.mE=0;
(function decorateBases(){
  const r=mulberry(31); const vest=[new THREE.MeshStandardMaterial({color:0xffd23f}),new THREE.MeshStandardMaterial({color:0x2ec4b6}),new THREE.MeshStandardMaterial({color:0xe71d36})];
  for(const t in BASES){ const B=BASES[t];
    [[-24,85],[24,92],[-26,20],[22,-40]].forEach((pp,i)=>{ const c=makePerson(r,vest[i%3]); c.g.position.set(pp[0],12.4,pp[1]); c.g.rotation.y=pp[0]<0?Math.PI/2:-Math.PI/2; c.g.scale.setScalar(1.1); B.g.add(c.g); B.crew.push(c); });
    bake(B.g,[B.radar].concat(B.crew.map(c=>c.g)));
  }
})();
bots.forEach((b,i)=>{ b.esc=i%2?1:-1; marks.push({el:mkMarker('en',ENEMY_MK),ally:false,hp:null}); marks[i].hp=marks[i].el.querySelector('.hpb i'); });
enemies.forEach((e,k)=>{ e.cls=['assalto','defesa','sniper','suporte'][k%4]; }); allies.forEach((a,k)=>{ a.cls=['assalto','defesa','sniper','suporte'][k%4]; });
function setPhase(ph){ R.phase=ph; state=ph==='menu'?'menu':'play'; }
function assignTeams(){ player.team=R.side; const other=R.side==='A'?'D':'A', mine=(R.side==='A'?TEAM_N.A:TEAM_N.D)-1; bots.forEach((b,k)=>{ b.team=k<mine?R.side:other; }); planes.forEach((p,i)=>{ fighters[i].team=p.team; helis[i].team=p.team; }); }
function assignAllyClasses(){ const pool=['suporte','defesa','assalto','sniper'].filter(c=>c!==player.cls); allies[0].cls=pool[0]; allies[1].cls=pool[1]; }
function spawnTeams(only){
  ['A','D'].forEach(t=>{
    if(only&&t!==only) return;
    const list=planes.filter(p=>p.team===t);
    if(t==='A'&&!only){ // terroristas decolam do porta-aviões
      const B=BASES.A; list.forEach((p,i)=>{ const pos=B.tdP.clone().addScaledVector(B.side,(i-(list.length-1)/2)*15).addScaledVector(B.dir,-i*4); p.spawn(pos,0); p.q.copy(B.qDeck); p.speed=0; p.vel.set(0,0,0); p.landState='service'; p.svc=1; p.svcDone=true; p.relOk=false; p.launchDelay=1.5+i*1.6; if(p.root) p.root.updateMatrixWorld(true); });
      return; }
    if(t==='D'){
      if(R.stage==='heli'){ // CTs de helicóptero: ficam do MESMO lado de onde os aviões inimigos vêm, perto, pra já se verem
        const base2=RED_BASE, dir2=new V3(CITY.x-base2.x,0,CITY.z-base2.z).normalize(), side2=new V3(-dir2.z,0,dir2.x);
        list.forEach((p,i)=>{ const pos=new V3(CITY.x,0,CITY.z).addScaledVector(dir2,220).addScaledVector(side2,(i-(list.length-1)/2)*95); pos.y=Math.max(230,terrainH(pos.x,pos.z)+160)+i*14; p.spawn(pos,Math.atan2(dir2.x,dir2.z)); });
      } else { // CTs já estão voando em círculo sobre a cidade (fase do avião)
        list.forEach((p,i)=>{ const a=i/list.length*6.283+.6, pos=new V3(CITY.x+Math.cos(a)*520,0,CITY.z+Math.sin(a)*520); pos.y=Math.max(260,terrainH(pos.x,pos.z)+190)+i*14; p.spawn(pos,Math.atan2(Math.sin(a),-Math.cos(a))); });
      }
      return; }
    const base=RED_BASE, dir=new V3(CITY.x-base.x,0,CITY.z-base.z).normalize(), side=new V3(-dir.z,0,dir.x);
    const back=R.stage==='heli'?480:1900;
    list.forEach((p,i)=>{ const pos=new V3(CITY.x,0,CITY.z).addScaledVector(dir,-back).addScaledVector(side,(i-(list.length-1)/2)*(R.stage==='heli'?70:110)); pos.y=Math.max(R.stage==='heli'?200:280,terrainH(pos.x,pos.z)+(R.stage==='heli'?150:190))+i*12; p.spawn(pos,Math.atan2(-dir.x,-dir.z)); });
  });
  if(player.alive){ camQ.copy(player.q); camFollow=null; syncAim(player); }
}
function clearWorld(){
  for(let i=debris.length-1;i>=0;i--){ const o=debris[i].obj; scene.remove(o); if(!debris[i].flake) o.traverse(m=>{ if(m.isMesh&&m.material) m.material.dispose(); }); debris.splice(i,1); }
  for(let i=bullets.length-1;i>=0;i--) removeBullet(i);
  for(let i=bombs.length-1;i>=0;i--){ scene.remove(bombs[i].m); bombs.splice(i,1); }
  for(let i=missiles.length-1;i>=0;i--){ scene.remove(missiles[i].g); missiles.splice(i,1); }
  for(let i=mines.length-1;i>=0;i--){ scene.remove(mines[i].g); mines.splice(i,1); }
}
function botBuy(b){
  if(!b.items.guns&&b.money>=800&&Math.random()<.6){ b.money-=800; b.items.guns=true; }
  if(!b.items.armor&&b.money>=650){ b.money-=650; b.items.armor=true; }
  if(!b.items.engine&&b.money>=550&&Math.random()<.5){ b.money-=550; b.items.engine=true; }
  if(!b.items.rockets&&CLASSES[b.cls].rk>0&&b.money>=400){ b.money-=400; b.items.rockets=true; }
  if(!b.items.fuel&&b.money>=300&&Math.random()<.4){ b.money-=300; b.items.fuel=true; }
  const pref=['missile','flare','medkit','tailgun','nitro','smoke'].sort(()=>Math.random()-.5);
  for(const k of pref){ if(b.utils.length>=2) break; const d=UTIL(k); if(b.utils.some(x=>x.k===k)) continue; if(b.money>=d.price&&Math.random()<.6){ b.money-=d.price; b.utils.push({k,n:d.uses}); } }
}
function newMatch(side,si){
  initAudio(); R.side=side; R.round=0; R.ally=0; R.enemy=0; R.lastWin=null; R.si=2; R.stage='live'; LIVE.start=typeof si==='string'?si:'navio'; LIVE.auto=!!LIVE.autoNext||!!LIVE.forceAuto; LIVE.autoNext=false; R.partida=1; R.mA=0; R.mE=0; fighters.forEach(f=>{ f.items={}; }); helis.forEach(h=>{ h.items={}; });
  assignTeams(); assignAllyClasses();
  planes.forEach(p=>{ p.money=800; p.items={}; p.utils=[]; p.kills=0; p.deaths=0; }); if(R.stage==='live') liveResetGear();
  $('ov').classList.add('off'); demo=null;
  enterBuy();
}
function enterBuy(){
  unlockMouse(); setPhase('buy'); R.round++; if(DEV_FREE) player.money=99999; R.buyT=BUY_T; paused=false;
  clearWorld(); resetCity(); hideBubbles(); clearMelee(); clearHelis();
  if(R.stage==='live'){ liveRoles(); for(let i=LIVE.auto?0:1;i<planes.length;i++) liveBotBuy(i); LIVE.panel=false; liveSetupRound(); if(LIVE.start==='navio'&&!LIVE.auto){ $('hud').style.opacity=0; $('banner').classList.remove('show'); if(LIVE.noHangar) startRound(); else { $('buy').classList.add('hide'); hangarOpen(true); } return; } }
  else if(R.stage==='air'){ bots.forEach(botBuy); spawnTeams(); }
  else { planes.forEach(p=>{ p.alive=false; p.root.visible=false; }); if(R.stage==='melee'){ fighters.forEach((f,i)=>{ if(i>0){ f.weapon=pick(['fuzil','fuzil','smg','sniper']); f.items.armor=Math.random()<.65; f.items.helmet=Math.random()<.45; f.items.kit=f.team==='D'&&Math.random()<.5; } }); spawnFighters(); } else { helis.forEach((h,i)=>{ if(i>0){ h.items.armor=Math.random()<.5; h.items.flares=Math.random()<.5; } }); spawnHelis(); } }
  $('hud').style.opacity=0; $('buy').classList.remove('hide'); $('banner').classList.remove('show');
  renderBuy();
}
function renderLiveBuy(){
  const me=player, F=fighters[0], H=helis[0], T=me.team==='A', tab=LIVE.tab;
  const money=()=>DEV_FREE?'∞ (modo teste)':'$'+me.money;
  $('bside').textContent=(T?'TERRORISTAS':'POLÍCIA (CT)')+' · '+(T?TEAM_N.A:TEAM_N.D)+' contra '+(T?TEAM_N.D:TEAM_N.A); $('bside').className='tag '+me.team;
  $('btitle').textContent='PARTIDA '+R.partida+' · ROUND '+(R.ally+R.enemy+1);
  $('bobj').innerHTML=T?'Decole do seu navio, voe até a cidade e salte (segure J). Longe da cidade você salta de wingsuit; perto, de paraquedas. No chão, leve a bomba '+ICO.bomb+' até o ponto A, B ou C e segure E para plantar.':'Decole do seu navio e derrube quem leva a bomba '+ICO.bomb+'. Se eles saltarem, salte também e impeça o plantio — ou desarme a bomba (segure E). Helicópteros pousados na cidade podem ser pegos por qualquer um.';
  $('bscore').innerHTML='PARTIDAS <span class="'+me.team+'">'+R.mA+'</span> × <span>'+R.mE+'</span> · ROUNDS '+R.ally+' × '+R.enemy+' (melhor de 5)';
  $('bmoney').textContent=money();
  const tabs=[['veiculo','VEÍCULO'],['soldado','SOLDADO'],['aviao','AVIÃO'],['heli','HELICÓPTERO']].map(t=>'<button class="ltab'+(tab===t[0]?' on':'')+'" data-tab="'+t[0]+'">'+t[1]+'</button>').join('');
  $('secA').innerHTML='<div class="ltabs">'+tabs+'</div>';
  const card=(it,own,data)=>{ const can=!own&&(DEV_FREE||me.money>=it.price); return '<div class="card shop'+(own?' own':'')+(can||own?'':' no')+'" '+data+'><b>'+it.name+'</b><p>'+it.txt+'</p><div class="pr">'+(own?ICO.check+' COMPRADO <small>(clique p/ vender)</small>':'$'+it.price)+'</div></div>'; };
  if(tab==='veiculo'){ const cur=LIVE.role[0]||LIVE.wantRole||'assalto', T2=me.team, idx=[]; planes.forEach((p,k)=>{ if(p.team===T2) idx.push(k); });
    const ic={assalto:CLASSES.assalto.icon,biplace:CLASSES.defesa.icon,bi_art:ICO.target,heli:ICO.heli,heli_art:ICO.target};
    $('bclasses').innerHTML=[...new Set(ROLES)].map(r=>{ const own=cur===r, who=idx.find(k=>k!==0&&LIVE.role[k]===r); return '<div class="card shop'+(own?' sel own':'')+'" data-role="'+r+'"><div class="ic">'+ic[r]+'</div><b>'+ROLE_INFO[r].nm+'</b><p>'+ROLE_INFO[r].txt+' <b>'+ROLES.filter(q=>q===r).length+' vagas no time.</b></p><div class="pr">'+(own?ICO.check+' SUA FUNÇÃO':who!==undefined?'trocar com '+planes[who].name:'livre')+'</div></div>'; }).join('')
      +'<div class="card" style="grid-column:span 2"><b>10 CONTRA 10 · COMO SE VENCE</b><p>Morreu, volta de paraquedas em 6 s enquanto o time tiver reforços (15 terroristas, 11 policiais). Os terroristas têm 3 bombas e precisam destruir os pontos A e B. A polícia vence se salvar um deles. Caixas de suprimento caem no centro: vida, armas ou dinheiro.</p></div>';
    $('secB').textContent=''; $('bshop').innerHTML=''; $('secC').style.display='none'; $('butils').innerHTML='';
  } else if(tab==='soldado'){
    $('bclasses').innerHTML=['smg','fuzil','sniper'].map(k=>{ const w=MWEAP[k], st=(l,v)=>'<div class="st">'+l+' <span class="sb"><i style="width:'+Math.round(Math.min(1,v)*100)+'%"></i></span></div>', own=F.weapon===k, can=own||DEV_FREE||me.money>=WPRICE[k];
      return '<div class="card shop'+(own?' sel own':'')+(can?'':' no')+'" data-lw="'+k+'"><div class="ic">'+w.icon+'</div><b>'+w.name+'</b><p>'+w.txt+'</p>'+st('DANO',w.dmg/115)+st('CADÊNCIA',w.rate/13)+st('PRECISÃO',1-w.spread*120)+'<div class="pr">'+(own?ICO.check+' SUA ARMA <small>(clique p/ vender)</small>':'$'+WPRICE[k])+'</div></div>'; }).join('')
      +'<div class="card'+(F.weapon==='pistola'?' sel':'')+'"><div class="ic">'+MWEAP.pistola.icon+'</div><b>PISTOLA</b><p>Sempre grátis (tecla 2). Quem morre volta só com ela.</p></div>';
    $('secB').textContent='EQUIPAMENTO (continua se você sobreviver ao round)'; $('bshop').innerHTML=FSHOP.filter(it=>it.k!=='kit'||!T).map(it=>card(it,!!F.items[it.k],'data-lf="'+it.k+'"')).join('');
    $('secC').style.display='none'; $('butils').innerHTML='';
  } else if(tab==='aviao'){
    $('bclasses').innerHTML=Object.keys(CLASSES).map(k=>{ const c=CLASSES[k]; const bar=v=>'<span class="sb"><i style="width:'+Math.round(v/1.5*100)+'%"></i></span>'; return '<div class="card'+(me.cls===k?' sel':'')+'" data-c="'+k+'"><div class="ic">'+c.icon+'</div><b>'+c.name+'</b><p>'+c.desc+'</p><div class="st">VIDA '+bar(c.hp)+'</div><div class="st">VEL. '+bar(c.spd*1.3)+'</div><small><kbd>F</kbd> <b class="an">'+c.ab.name+'</b></small></div>'; }).join('');
    $('secB').textContent='MELHORIAS DO AVIÃO (classe é grátis)'; $('bshop').innerHTML=SHOP.map(it=>card(it,!!me.items[it.k],'data-s="'+it.k+'"')).join('');
    $('secC').style.display=''; $('secC').innerHTML='UTILITÁRIOS DO AVIÃO <small>(até 2 · teclas G e H)</small>';
    $('butils').innerHTML=UTILS.map(u=>{ const own=me.utils.find(x=>x.k===u.k), full=me.utils.length>=2, can=!own&&!full&&(DEV_FREE||me.money>=u.price); return '<div class="card shop util'+(own?' own':'')+(can||own?'':' no')+'" data-u="'+u.k+'"><div class="ic">'+u.icon+'</div><b>'+u.name+'</b><p>'+u.txt+'</p><div class="pr">'+(own?ICO.check+' ×'+own.n:full?'SLOTS CHEIOS':'$'+u.price)+'</div></div>'; }).join('');
  } else {
    $('bclasses').innerHTML='<div class="card sel" style="grid-column:span 4"><div class="ic">'+ICO.heli+'</div><b>HELICÓPTERO DE ATAQUE</b><p>Dois helicópteros ficam pousados na cidade (leste e oeste). Qualquer um pode entrar: chegue perto e segure <b>E</b>. Ele acerta aviões, gente saltando, soldados e casas. Quem leva a bomba não pode pilotar. Os itens abaixo são seus: valem em qualquer helicóptero que você pegar.</p></div>';
    $('secB').textContent='MELHORIAS DO HELICÓPTERO'; $('bshop').innerHTML=HSHOP.map(it=>card(it,!!H.items[it.k],'data-lh="'+it.k+'"')).join('');
    $('secC').style.display='none'; $('butils').innerHTML='';
  }
  $('bteam').innerHTML='<b>Seu time:</b> '+planes.filter(p=>p.team===me.team).map(p=>p.name).join(' · ')+'<br><b>Inimigos:</b> '+planes.filter(p=>p.team!==me.team).map(p=>p.name).join(' · ');
  const bg=$('bgo'); if(bg){ const want=LIVE.panel?'p':'b'; if(bg._lv!==want){ bg._lv=want; bg.innerHTML=LIVE.panel?'FECHAR PAINEL <small>E ou Esc · depois vá ao seu avião</small>':'COMEÇAR <small>Enter · <span id="btime">25</span> s</small>'; $C.delete('btime'); } }
}
function liveBuyClick(e){
  const me=player, F=fighters[0], H=helis[0], pay=n=>{ if(DEV_FREE) { if(n>0) sfx.uiBuy(); return true; } if(me.money<n){ sfx.uiErr(); return false; } me.money-=n; if(n>0) sfx.uiBuy(); return true; }, refund=n=>{ if(!DEV_FREE) me.money+=n; sfx.ui('sel',.7); };
  const vh=e.target.closest('[data-role]'), tb=e.target.closest('[data-tab]'), lw=e.target.closest('[data-lw]'), lf=e.target.closest('[data-lf]'), lh=e.target.closest('[data-lh]'), c=e.target.closest('[data-c]'), s=e.target.closest('[data-s]'), u=e.target.closest('[data-u]');
  if(vh){ if(LIVE.mode[0]==='navio') switchRole(vh.dataset.role); else LIVE.wantRole=vh.dataset.role; sfx.buy(); }
  else if(tb) LIVE.tab=tb.dataset.tab;
  else if(lw){ const k=lw.dataset.lw; if(F.weapon===k){ refund(WPRICE[k]); F.weapon='pistola'; } else { const old=F.weapon; refund(WPRICE[old]||0); if(pay(WPRICE[k])){ F.weapon=k; } else { pay(WPRICE[old]||0); } } }
  else if(lf){ const it=FSHOP.find(x=>x.k===lf.dataset.lf); if(F.items[it.k]){ F.items[it.k]=false; refund(it.price); } else if(pay(it.price)){ F.items[it.k]=true; } }
  else if(lh){ const it=HSHOP.find(x=>x.k===lh.dataset.lh); if(H.items[it.k]){ H.items[it.k]=false; refund(it.price); } else if(pay(it.price)){ H.items[it.k]=true; } }
  else if(c){ player.cls=c.dataset.c; assignAllyClasses(); }
  else if(s){ const it=SHOP.find(x=>x.k===s.dataset.s); if(!it) return; if(me.items[it.k]){ me.items[it.k]=false; refund(it.price); } else if(pay(it.price)){ me.items[it.k]=true; } }
  else if(u){ const d=UTIL(u.dataset.u); if(!d) return; const i=me.utils.findIndex(x=>x.k===d.k); if(i>=0){ const o=me.utils[i]; refund(Math.round(d.price*o.n/d.uses)); me.utils.splice(i,1); } else if(me.utils.length<2&&pay(d.price)){ me.utils.push({k:d.k,n:d.uses}); } }
  else return;
  if(lw||lf){ if(LIVE.mode[0]==='navio'||LIVE.mode[0]==='chao'){ const P=F.pos.clone(), y=F.yaw, dk=F.deck; F.spawn(P.x,P.z,y); F.deck=dk; F.spawned=true; } }
  renderLiveBuy();
}
function renderStageBuy(){
  const me=player, melee=R.stage==='melee', F=melee?fighters[0]:helis[0];
  $('bside').textContent=(melee?'ROUND 1 · TIROTEIO':'ROUND 3 · HELICÓPTEROS')+' · ESQUADRÃO '+TEAMNAME[me.team]; $('bside').className='tag '+me.team;
  $('btitle').textContent='PARTIDA '+R.partida+' DE 5';
  $('bobj').textContent=melee?(me.team==='D'?'A bomba está armada no alto do ponto (morro ou plataforma). Seu time precisa subir por uma rampa, escada ou andaime e desarmar (segure E) antes que exploda.':'A bomba está armada no alto do ponto. Seu time defende as subidas até ela explodir — de cima você vê tudo.')+' Tiro na cabeça mata.':'Decole do porta-aviões e derrube os 3 helicópteros inimigos. Você pilota de dentro da cabine (V mostra de fora).';
  $('bscore').innerHTML='PARTIDAS <span class="'+me.team+'">'+R.mA+'</span> × <span>'+R.mE+'</span> · ROUNDS NESTA PARTIDA '+R.ally+' × '+R.enemy;
  $('bmoney').textContent=DEV_FREE?'∞ (modo teste)':'$'+me.money;
  $('secA').textContent=melee?'ARMA PRINCIPAL (a pistola vem sempre, tecla 2)':'SEU HELICÓPTERO DE ATAQUE'; $('secB').textContent=melee?'EQUIPAMENTO':'MELHORIAS'; if(melee){ $('secC').style.display=''; $('secC').textContent='SEU AVIÃO NA FASE 2 (classe)'; $('butils').innerHTML=Object.keys(CLASSES).map(k=>{ const c=CLASSES[k]; return '<div class="card'+(me.cls===k?' sel':'')+'" data-c="'+k+'"><div class="ic">'+c.icon+'</div><b>'+c.name+'</b><p>'+c.desc+'</p></div>'; }).join(''); } else { $('secC').style.display='none'; $('butils').innerHTML=''; }
  if(melee) $('bclasses').innerHTML=Object.keys(MWEAP).filter(k=>k!=='pistola').map(k=>{ const w=MWEAP[k]; const st=(l,v)=>'<div class="st">'+l+' <span class="sb"><i style="width:'+Math.round(Math.min(1,v)*100)+'%"></i></span></div>'; return '<div class="card'+(F.weapon===k?' sel':'')+'" data-w="'+k+'"><div class="ic">'+w.icon+'</div><b>'+w.name+'</b><p>'+w.txt+'</p>'+st('DANO',w.dmg/115)+st('CADÊNCIA',w.rate/13)+st('PRECISÃO',1-w.spread*120)+'<small>'+w.mag+' balas por pente</small></div>'; }).join('');
  else $('bclasses').innerHTML='<div class="card sel" style="grid-column:span 4"><div class="ic">'+ICO.heli+'</div><b>HELICÓPTERO DE ATAQUE</b><p>Metralhadora no queixo que mira para onde você olha, 2 casulos com '+(14+(F.items.rockets?8:0))+' foguetes e flares. Cada peça quebra: sem rotor de cauda ele gira sem controle; sem o rotor principal ele cai.</p></div>';
  const IT=melee?[{k:'armor',name:'Colete',price:650,txt:'Tronco recebe 40% menos dano'},{k:'helmet',name:'Capacete',price:350,txt:'Tiro na cabeça tira bem menos'},{k:'kit',name:'Kit de desarme',price:400,txt:'Desarma a bomba em 3 s em vez de 5 (time azul)'}]:[{k:'armor',name:'Blindagem',price:700,txt:'+30% de vida em todas as peças'},{k:'rockets',name:'Foguetes +8',price:400,txt:'22 foguetes em vez de 14'},{k:'flares',name:'Flares extras',price:300,txt:'3 flares em vez de 1'}];
  $('bshop').innerHTML=IT.map(it=>{ const own=F.items[it.k], can=!own&&me.money>=it.price; return '<div class="card shop'+(own?' own':'')+(can||own?'':' no')+'" data-mi="'+it.k+'" data-price="'+it.price+'"><b>'+it.name+'</b><p>'+it.txt+'</p><div class="pr">'+(own?''+ICO.check+' COMPRADO <small>(clique p/ vender)</small>':'$'+it.price)+'</div></div>'; }).join('');
  $('bteam').innerHTML='<b>Seu time:</b> '+planes.filter(p=>p.team===me.team).map(p=>p.name).join(' · ')+'<br><b>Inimigos:</b> '+planes.filter(p=>p.team!==me.team).map(p=>p.name).join(' · ');
}
function renderBuy(){
  if(R.stage==='live'){ renderLiveBuy(); return; }
  if(R.stage!=='air'){ renderStageBuy(); return; }
  $('secA').textContent='ESCOLHA SUA CLASSE (grátis, pode trocar a cada rodada)'; $('secB').textContent='MELHORIAS (continuam se você sobreviver · clique de novo para vender)'; $('secC').style.display='';
  const me=player, atk=me.team==='A';
  $('bside').textContent=atk?'ATAQUE · ESQUADRÃO VERMELHO':'DEFESA · ESQUADRÃO AZUL'; $('bside').className='tag '+me.team;
  $('btitle').textContent='RODADA '+R.round+(R.round===HALF+1?' · TROCAMOS DE LADO':'');
  $('bobj').innerHTML=atk?'Seu time leva a bomba. Perto da cidade ela arma em 7 s; aí solte com B. Ou derrube todos os defensores.':'Proteja a cidade. Derrube o avião com a bomba '+ICO.bomb+' ou segure até o tempo acabar.';
  $('bscore').innerHTML='<span class="'+me.team+'">'+TEAMNAME[me.team]+' '+R.ally+'</span> × <span class="'+(atk?'D':'A')+'">'+R.enemy+' '+TEAMNAME[atk?'D':'A']+'</span>';
  $('bmoney').textContent=DEV_FREE?'∞ (modo teste)':'$'+me.money;
  $('bclasses').innerHTML=Object.keys(CLASSES).map(k=>{ const c=CLASSES[k]; const bar=v=>'<span class="sb"><i style="width:'+Math.round(v/1.5*100)+'%"></i></span>'; return '<div class="card'+(me.cls===k?' sel':'')+'" data-c="'+k+'"><div class="ic">'+c.icon+'</div><b>'+c.name+'</b><p>'+c.desc+'</p><div class="st">VIDA '+bar(c.hp)+'</div><div class="st">VEL. '+bar(c.spd*1.3)+'</div><small><kbd>F</kbd> <b class="an">'+c.ab.name+'</b> '+c.ab.txt+'</small><small><kbd>C</kbd> <b class="an">'+c.ab2.name+'</b> '+c.ab2.txt+'</small></div>'; }).join('');
  $('bshop').innerHTML=SHOP.map(it=>{ const own=me.items[it.k], can=!own&&me.money>=it.price; return '<div class="card shop'+(own?' own':'')+(can||own?'':' no')+'" data-s="'+it.k+'"><b>'+it.name+'</b><p>'+it.txt+'</p><div class="pr">'+(own?''+ICO.check+' COMPRADO <small>(clique p/ vender)</small>':'$'+it.price)+'</div></div>'; }).join('');
  $('butils').innerHTML=UTILS.map(u=>{ const own=me.utils.find(x=>x.k===u.k), full=me.utils.length>=2, can=!own&&!full&&me.money>=u.price; return '<div class="card shop util'+(own?' own':'')+(can||own?'':' no')+'" data-u="'+u.k+'"><div class="ic">'+u.icon+'</div><b>'+u.name+'</b><p>'+u.txt+' · '+u.uses+' uso'+(u.uses>1?'s':'')+'</p><div class="pr">'+(own?''+ICO.check+' TECLA '+(me.utils.indexOf(own)?'H':'G')+' ×'+own.n:full?'SLOTS CHEIOS':'$'+u.price)+'</div></div>'; }).join('');
  $('bteam').innerHTML='<b>Seu time:</b> '+planes.filter(p=>p.team===me.team).map(p=>p.name+' ('+CLASSES[p.cls].name+')').join(' · ')+'<br><b>Inimigos:</b> '+planes.filter(p=>p.team!==me.team).map(p=>p.name+' ('+CLASSES[p.cls].name+')').join(' · ');
}
$('buy').addEventListener('click',e=>{
  if(R.stage==='live'){ liveBuyClick(e); return; }
  const c=e.target.closest('[data-c]'), s=e.target.closest('[data-s]'), u=e.target.closest('[data-u]'), wv=e.target.closest('[data-w]'), mi=e.target.closest('[data-mi]');
  if(wv){ fighters[0].weapon=wv.dataset.w; spawnFighters(); }
  else if(mi){ const F=R.stage==='melee'?fighters[0]:helis[0], k=mi.dataset.mi, pr=+mi.dataset.price; if(F.items[k]){ F.items[k]=false; player.money+=pr; } else if(player.money>=pr){ player.money-=pr; F.items[k]=true; sfx.buy(); } if(R.stage==='melee') spawnFighters(); else spawnHelis(); }
  else if(c){ player.cls=c.dataset.c; assignAllyClasses(); }
  else if(s){ const it=SHOP.find(x=>x.k===s.dataset.s); if(!it) return; if(player.items[it.k]){ player.items[it.k]=false; player.money+=it.price; } else if(player.money>=it.price){ player.money-=it.price; player.items[it.k]=true; sfx.buy(); } }
  else if(u){ const d=UTIL(u.dataset.u); if(!d) return; const i=player.utils.findIndex(x=>x.k===d.k); if(i>=0){ const o=player.utils[i]; player.money+=Math.round(d.price*o.n/d.uses); player.utils.splice(i,1); } else if(player.utils.length<2&&player.money>=d.price){ player.money-=d.price; player.utils.push({k:d.k,n:d.uses}); sfx.buy(); } }
  else return;
  renderBuy();
});
$('bgo').addEventListener('click',()=>{ if(R.stage==='live'&&LIVE.panel) closePanel(); else startRound(); });
function startRound(){
  if(R.phase!=='buy') return;
  $('buy').classList.add('hide'); $('hud').style.opacity=1;
  if(R.stage==='live'){ if(HNG.on){ hangarClose(); camBlend(1.1); LIVE.t=0; LIVE.panelSeen=true; LIVE.prep[0]={fuel:1,ammo:1,check:1,rotor:1,gun:1}; } else liveSetupRound(); } else if(R.stage==='air') spawnTeams(); else if(R.stage==='melee') spawnFighters(); else { spawnHelis(); spawnTeams('A'); }
  if(R.stage==='live') LIVE.k0=planes.map((p,i)=>(p.kills||0)+(fighters[i].kills||0)+(helis[i].kills||0)); LIVE.hero=null;
  setPhase('play'); R.timer=R.stage==='live'?ROUND_LIVE:R.stage==='air'?ROUND_T:R.stage==='melee'?C4_TIME:150; R.bombT=0; R.bombOwner=null; R.spec=null; R.deathT=0;
  bots.forEach(b=>{ b.grace=5; b.fireClock=rand(.5,1.5); });
  if(R.stage==='air') giveBomb(null);
  { const T=player.team==='A', won=R.lastWin===player.team, bombed=!city.alive; let msg='';
    if(R.stage==='live') msg=LIVE.start==='navio'?(T?'PLANTE A BOMBA NA CIDADE':'NÃO DEIXE PLANTAREM A BOMBA'):LIVE.start==='ar'?(T?'VOE ATÉ A CIDADE, SALTE (segure J) E PLANTE A BOMBA':'DERRUBE QUEM LEVA A BOMBA'):(T?'LEVE A BOMBA AO PONTO A, B OU C E PLANTE (segure E)':'IMPEÇA A BOMBA');
    else if(R.stage==='air') msg=T?(R.lastWin==='A'?'A BOMBA EXPLODIU! AGORA É PELO AR':'PERDEMOS A BOMBA NO CHÃO — PLANO B: BOMBARDEAR')+'<br>DECOLE DO PORTA-AVIÕES E LEVE A BOMBA ATÉ A CIDADE':(R.lastWin==='D'?'BOMBA DESARMADA, MAS ELES FUGIRAM PARA OS AVIÕES':'A BOMBA EXPLODIU E ELES VÃO VOLTAR PELO AR')+'<br>VOCÊ JÁ ESTÁ VOANDO: DEFENDA A CIDADE';
    else if(R.stage==='heli') msg=T?(bombed?'CIDADE BOMBARDEADA! OS CTs MANDARAM HELICÓPTEROS ATRÁS DE VOCÊS':'O ATAQUE FALHOU E OS HELICÓPTEROS DOS CTs ESTÃO CAÇANDO VOCÊS')+'<br>DERRUBE TODOS':(bombed?'A CIDADE FOI BOMBARDEADA — VOCÊ CHEGOU DE HELICÓPTERO':'CIDADE SALVA — AGORA CACE OS AVIÕES DELES DE HELICÓPTERO')+'<br>DERRUBE OS AVIÕES';
    if(msg){ alertMsg(msg); alertT=5; sfx.horn(); } }
  if(R.stage==='live'&&R.round<=2){ const h=$('hint'); h.innerHTML='<b>WASD</b> anda · <b>MOUSE</b> gira a câmera (clique para travar) · <b>CLIQUE</b> atira · <b>BOTÃO DIREITO</b> mira · <b>ESPAÇO</b> pula · <b>E</b> interage'; h.style.opacity=1; setTimeout(()=>{ h.style.opacity=0; },8000); }
  else if(R.partida===1&&pMode()!=='plane'){ const h=$('hint'); h.innerHTML=R.stage==='melee'?'<b>W A S D</b> anda · <b>MOUSE</b> mira (clique para travar) · <b>CLIQUE</b> atira · <b>R</b> recarrega · <b>CTRL</b> agacha<br>A bomba está armada no alto! '+(player.team==='D'?'Suba pela rampa ou pela escada e segure <b>E</b> para desarmar':'Defenda o alto: quem sobe fica exposto')+' · tiro na cabeça mata · <b>V</b> câmera':'<b>W/S</b> frente e trás · <b>A/D</b> lados · <b>ESPAÇO</b> sobe · <b>X</b> desce · <b>MOUSE</b> vira e mira<br><b>CLIQUE</b> metralhadora · <b>BOTÃO DIREITO</b> foguetes · <b>G</b> flares · <b>V</b> câmera de fora · sem o rotor de cauda você gira!'; h.style.opacity=1; setTimeout(()=>{ h.style.opacity=0; },14000); }
  if(R.partida===1&&R.stage==='air'){ const h=$('hint'); h.innerHTML='<b>MOUSE</b> mira, o avião segue (clique para travar o mouse) · <b>CLIQUE</b> atira · <b>SHIFT</b> turbo · <b>V</b> câmera · <b>T</b> só teclado<br>'+(player.team==='A'?'Leve a '+ICO.bomb+' até a cidade: perto dela a bomba <b>arma em 7 s</b>, depois <b>B</b> solta (o losango mostra onde cai)':'Ache o inimigo com '+ICO.bomb+' no radar e derrube antes da cidade')+'<br>Pouca vida ou combustível? <b style="color:#46ff8c">Pouse no seu porta-aviões</b>: devagar (X), alinhado e baixo · <b>F</b>/<b>C</b> habilidades · <b>G</b>/<b>H</b> utilitários'; h.style.opacity=1; setTimeout(()=>{ h.style.opacity=0; },16000); }
}
function endRound(w,reason){
  if(R.phase!=='play') return;
  setPhase('end'); R.endT=R.si<2?3.6:5.5; R.lastWin=w; R.reason=reason;
  const win=w===player.team; if(win) R.ally++; else R.enemy++;
  planes.forEach(p=>{ p.ls=p.team===w?0:(p.ls||0)+1; /* derrota seguida paga mais, como no CS: dá para comprar fuzil e colete no round decisivo */ p.money=Math.min(16000,p.money+(p.team===w?3000:p.ls>1?2900:1700)); if(R.stage==='air'&&!p.alive){ p.items={}; p.utils=[]; } p.grace=99; }); helis.forEach(h=>{ h.grace=99; }); fighters.forEach(f=>{ if(f.ai) f.ai.t=99; });
  const b=$('banner'); b.className='show '+(win?'win':'lose'); $('bnT').textContent=LIVE.auto?(w==='A'?'Terroristas vencem':'Polícia vence'):R.si<2?(win?'Fase vencida':'Fase perdida'):(win?'Round vencido':'Round perdido'); $('bnS').textContent=reason; $('bnSc').textContent=R.ally+' × '+R.enemy;
  { let bj=$('bnJ'); if(!bj){ bj=document.createElement('div'); bj.id='bnJ'; b.appendChild(bj); } bj.innerHTML=R.stage==='live'?podiumHtml():''; }
  if(R.stage==='live') victoryPose(w);
  sfx.horn();
}
function afterEnd(){
  $('banner').classList.remove('show');
  if(R.stage==='live'){ liveKeepGear(); if(R.ally>=3||R.enemy>=3){ const won=R.ally>R.enemy; if(won) R.mA++; else R.mE++; R.ally=0; R.enemy=0; R.partida++; feed((won?'Seu time venceu':'O time inimigo venceu')+' a partida! ('+R.mA+' × '+R.mE+')',won?'p':'e'); if(R.mA>=3||R.mE>=3){ gameOver(); return; } R.side=R.side==='A'?'D':'A'; assignTeams(); liveResetGear(); } enterBuy(); return; }
  if(R.si>=2){
    const won=R.ally>R.enemy; if(won) R.mA++; else R.mE++; R.ally=0; R.enemy=0; R.si=0; R.partida++;
    feed((won?'Seu time venceu':'O time inimigo venceu')+' a partida! ('+R.mA+' × '+R.mE+')',won?'p':'e');
    if(R.mA>=3||R.mE>=3){ gameOver(); return; }
    R.side=R.side==='A'?'D':'A'; assignTeams();
  } else { R.si++; R.stage=STAGES[R.si]; chainStage(); return; }
  R.stage=STAGES[R.si]; enterBuy();
}
function chainStage(){
  { const fd=$('fade'); if(fd){ fd.style.transition='none'; fd.style.opacity=1; setTimeout(()=>{ fd.style.transition='opacity 1.1s'; fd.style.opacity=0; },120); } }
  setPhase('buy'); paused=false; clearWorld(); clearMelee(); clearHelis(); planes.forEach(p=>{ p.alive=false; p.root.visible=false; });
  if(R.stage==='air'){ bots.forEach(botBuy); if(!player.utils.length){ player.utils.push({k:'missile',n:UTIL('missile').uses},{k:'flare',n:UTIL('flare').uses}); } }
  else helis.forEach((h,i)=>{ if(i>0){ h.items.armor=Math.random()<.5; h.items.flares=Math.random()<.5; } });
  startRound();
}
function gameOver(){
  $('banner').classList.remove('show'); unlockMouse(); setPhase('over'); $('hud').style.opacity=0; clearWorld(); clearMelee(); clearHelis(); planes.forEach(p=>{ p.alive=false; p.root.visible=false; });
  const win=R.mA>R.mE; $('ovTag').textContent='Fim de jogo: '+R.mA+' partidas a '+R.mE; $('ovTitle').textContent=win?'VITÓRIA!':'DERROTA';
  $('ovText').textContent=win?'Seu esquadrão venceu. A cidade agradece (ou não).':'O outro esquadrão levou essa. Bora revanche?';
  $('ov').classList.remove('off','dim');
}
function roundUpdate(dt){
  if(R.phase==='buy'&&R.stage==='live'&&LIVE.auto&&R.buyT>4) R.buyT=4;
  if(R.phase==='buy'&&HNG.on) return;
  if(R.phase==='buy'){ R.buyT-=dt; $('btime').textContent=Math.max(0,Math.ceil(R.buyT)); if(R.buyT<=0) startRound(); return; }
  if(R.phase==='end'){ R.endT-=dt; if(R.endT<=0) afterEnd(); return; }
  if(R.phase!=='play') return;
  R.timer-=dt;
  if(R.stage==='live'){ liveRoundCheck(); return; }
  if(R.stage==='melee'){ if(C4.state==='exploded') return endRound('A','A BOMBA EXPLODIU!'); if(C4.state==='defused') return endRound('D','BOMBA DESARMADA!');
    let nD=0; fighters.forEach(f=>{ if(f.alive&&f.team==='D') nD++; }); if(nD===0) return endRound('A','O TIME AZUL FOI ELIMINADO'); return; }
  if(R.stage!=='air'){ const L=planes.map((p,i)=>unitAt(i)); let nA=0,nD=0,hA=0,hD=0; L.forEach(f=>{ if(f.alive){ if(f.team==='A'){ nA++; hA+=hpOf(f); } else { nD++; hD+=hpOf(f); } } });
    if(nD===0) return endRound('A','OS HELICÓPTEROS DOS CTs FORAM DERRUBADOS'); if(nA===0) return endRound('D','OS AVIÕES DOS TERRORISTAS FORAM DERRUBADOS');
    if(R.timer<=0) return endRound(hA>=hD?'A':'D','TEMPO! VENCEU QUEM TINHA MAIS VIDA'); return; }
  let aA=0,aD=0; planes.forEach(p=>{ if(p.alive){ if(p.team==='A') aA++; else aD++; } });
  if(!city.alive) return endRound('A','A CIDADE FOI BOMBARDEADA!');
  if(aD===0) return endRound('A','TODOS OS DEFENSORES FORAM ABATIDOS');
  if(aA===0&&!bombs.length) return endRound('D','TODOS OS ATACANTES FORAM ABATIDOS');
  if(R.timer<=0&&!bombs.length) return endRound('D','TEMPO ESGOTADO — A CIDADE ESTÁ SALVA');
  if(!bombCarrier()&&!bombs.length){ if(R.bombT>0) R.bombT-=dt; if(R.bombT<=0) giveBomb(R.bombOwner); }
}
function onDeath(v,by,why){
  if(!inFlight()) return;
  if(R.stage==='live'){ liveOnDeath(v,by,why); return; }
  if(by&&by!==v&&by.team!==v.team){ by.money=Math.min(16000,by.money+300); if(by.isPlayer) popup('+$300',v.center(new V3())); }
  if(!by||by===v) feed(v.name+(why==='crash'?' bateu no chão':why==='colisão'?' colidiu':' caiu'),v.team===player.team?'e':'p');
  if(v.hasBomb){ v.hasBomb=false; R.bombT=3; R.bombOwner=null; feed(''+ICO.bomb+' O portador da bomba caiu! Ela passa para outro em 3 s',v.team===player.team?'e':'p'); }
  if(v.isPlayer){ R.deathT=2.8; R.spec=null; }
}

/* ================= fluxo ================= */
function menuReset(){ demo=null; $('ov').classList.remove('dim'); clearWorld(); player.team='A'; player.cls='assalto'; player.items={}; player.utils=[]; player.spawn(MENU_POS.clone(),.4); }
$('goA').addEventListener('click',()=>newMatch('A'));
['tM','tAr','tH'].forEach((id,i)=>{ const b=$(id); if(b) b.addEventListener('click',()=>newMatch('A',['chao','ar','heli'][i])); });
$('goD').addEventListener('click',()=>newMatch('D'));
{ const w=$('watch'); if(w) w.addEventListener('click',()=>{ LIVE.autoNext=true; newMatch('A'); }); }
$('demo').addEventListener('click',()=>{
  initAudio(); if(R.phase!=='menu'){ setPhase('menu'); menuReset(); }
  if(demo||!player.alive) return; demo={t:0,step:0}; $('ov').classList.add('dim');
  Object.keys(player.parts).forEach(k=>{ const p=player.parts[k]; p.hp=p.max*.42; player.shade(p); });
});
const DEMO=[[.8,'wingL'],[2,'tail'],[3.2,'engine'],[4.4,'wingR'],[5.6,'body']];
function menuUpdate(dt){
  player.assist=true; player.mouseAim=false; player.in.pitch=player.in.yaw=0; player.in.roll=.25; player.throttle=.5;
  if(player.alive) player.fly(dt);
  if(demo){ demo.t+=dt; while(demo.step<DEMO.length&&demo.t>=DEMO[demo.step][0]){ const nm=DEMO[demo.step][1]; demo.step++; if(!player.alive) continue; if(nm==='body') player.kill(null,'demo'); else player.breakPart(player.parts[nm],false); } }
  if(!player.alive){ player.respawnT-=dt; if(player.respawnT<=0) menuReset(); }
  player.tickFx(dt);
}
const VT0=[1,1,1];
function planeStep(p,dt){
  if(p.landState){ landTick(p,dt); if(p.isPlayer) syncAim(p); }
  else { if(p.isPlayer&&!LIVE.auto) readInput(dt); else ai(p,dt); if(p.nitroT>0){ p.boost=100; p.turboOn=true; p.speed=Math.min(p.speed+14*dt,150); } p.fly(dt); if(!p.alive) return; weapons(p,dt); landCheck(p); }
  if(!p.alive) return;
  abilityTick(p,dt); armTick(p,dt);
  if(!p.landState&&p.speed>42&&(Math.abs(p.sm.p)>.5||Math.abs(p.sm.r)>.75)){ const sc=p.root.scale.x; [['wingL',-5.45],['wingR',5.45]].forEach(w=>{ if(!p.parts[w[0]].alive) return; p.root.localToWorld(_cc.set(w[1],-.2,0)); smokeS.add(_cc.x,_cc.y,_cc.z,0,0,0,.7,.35*sc,1.1*sc,VT0,VT0,.45,0,0); }); }
  if(!p.landState&&p.parts.body.gear) p.parts.body.gear.visible=!!(p.appr&&p.appr.along>-800&&p.speed<75);
}
function playUpdate(dt){
  if(R.stage==='live'){ liveUpdate(dt); return; }
  if(R.stage==='melee'){ meleeUpdate(dt); return; }
  if(R.stage==='heli') heliUpdate(dt);
  if(player.alive) planeStep(player,dt); else if(R.deathT>0&&pMode()==='plane') R.deathT-=dt;
  for(let i=0;i<bots.length;i++){
    const b=bots[i]; if(!b.alive) continue;
    planeStep(b,dt);
    if(b.alive&&!b.landState&&b.team!==player.team&&b.camoT<=0){ b.tr=(b.tr||0)+dt*14; while(b.tr>=1){ b.tr-=1; b.root.localToWorld(_cc.set(0,0,4.2)); pSmoke(_cc.x,_cc.y,_cc.z,false,.55); } }
  }
  for(let i=0;i<planes.length;i++) planes[i].tickFx(dt);
  for(let i=0;i<planes.length;i++) for(let j=i+1;j<planes.length;j++){
    const a=planes[i],b=planes[j]; if(!a.alive||!b.alive||a.team===b.team) continue;
    planeBump(a,b);
  }
  if(R.stage==='heli') for(const a of planes) for(const h of helis){ if(a.alive&&h.alive&&a.team!==h.team&&a.pos.distanceTo(h.pos)<11){ a.kill(h,'colisão'); h.kill(a,'colisão'); } }
  baseDefense(dt);
}
{ const eb=document.createElement('div'); eb.id='errbox'; eb.style.cssText='position:fixed;left:8px;bottom:8px;max-width:60vw;z-index:99;font:11px monospace;color:#ffb4a8;background:rgba(40,0,0,.75);padding:4px 8px;border-radius:6px;display:none;pointer-events:none;white-space:pre-wrap'; document.body.appendChild(eb);
  const show=(m)=>{ eb.style.display='block'; eb.textContent=('ERRO: '+m).slice(0,400); };
  addEventListener('error',e=>show((e.message||'')+' @'+(e.lineno||'?')+':'+(e.colno||'?')));
  window.__showErr=show; }
let last=performance.now();
const DQ={ema:1/60,t:0,good:0,L:[],cpu:0,wait:6,cap:0,pr:0};
// nitidez: sempre um pouco acima do pixel de tela, mesmo com o zoom do navegador reduzido
/* teto de pixels: janela larga não pode custar mais que a placa aguenta a 60 */ const dqCap=()=>Math.max(.55,Math.min(clamp((window.devicePixelRatio||1)*1.25,.88,1.5),Math.sqrt(1.8e6/Math.max(1,innerWidth*innerHeight)))); DQ.cap=DQ.pr=dqCap(); renderer.setPixelRatio(DQ.cap);
/* qualidade automática: mede a MEDIANA dos quadros (engasgo de carregamento não conta), nunca tira o antisserrilhado e só mexe na nitidez
   se a placa de vídeo for mesmo o gargalo. Antes, o engasgo da abertura derrubava a imagem para o pior nível e ela ficava serrilhada */
const QPR=[1,1,.94,.89,.84,.78,.7];
function dqLevel(n){ DQ.lv=n; FX.quality=n>=1?1:2; FX.ao=n<3;   /* oclusão de ambiente sai quando a placa já está no limite */ VGEO=n>=5?.5:n>=3?.68:n>=2?.84:1; const sm=n>=4?1024:2048; if(sun.shadow.mapSize.x!==sm){ sun.shadow.mapSize.set(sm,sm); if(sun.shadow.map){ sun.shadow.map.dispose(); sun.shadow.map=null; } } const pr=DQ.cap*QPR[Math.min(6,n)]; if(Math.abs(pr-DQ.pr)>.01){ DQ.pr=pr; renderer.setPixelRatio(pr); FX.resize(); } }
const LIM=1/55;
let _frErr=0;
function frame(now){
  const now0=performance.now();
  requestAnimationFrame(frame);
  const rawDt=(now-last)/1000;
  let dt=Math.min(rawDt,.05); last=now; if(!(dt>0)) dt=.016;
  try{
    if(R.phase!==DQ.ph){ DQ.ph=R.phase; DQ.wait=Math.max(DQ.wait,4); DQ.L.length=0; DQ.t=0; } // tela nova compila materiais: espera assentar
    if(rawDt>=.2){ DQ.wait=Math.max(DQ.wait,3); DQ.L.length=0; DQ.t=0; } // aba em segundo plano: o que foi medido não vale
    if(rawDt>0&&rawDt<.2&&!paused&&!document.hidden){ if(DQ.wait>0) DQ.wait-=rawDt; else { DQ.t+=rawDt; DQ.L.push(rawDt); if(DQ.t>3&&DQ.L.length>40){ const q=DQ.L.sort((a,b)=>a-b), n9=Math.floor(q.length*.94); let sm=0; for(let i=0;i<n9;i++) sm+=q[i]; const md=DQ.ema=sm/n9, /* média sem os piores 6%: engasgo alternado conta, travada de carregamento não */ lv=DQ.lv||0, gb=gpuMs()>10.5 /* a placa é o gargalo */, max=gb?6:DQ.cpu>.6*md?2:6; DQ.t=0; DQ.L=[];
        // com a placa no limite, o que manda é a fração de quadros perdidos (passaram de 25 ms); sobe só depois de um bom tempo limpo e não insiste no nível que falhou
        if(gb){ let ms=0; for(let i=0;i<q.length;i++) if(q[i]>.025) ms++; ms/=q.length; DQ.t0=0; if(ms>.04&&lv<6){ DQ.good=0; DQ.bad=lv; DQ.badT=time; dqLevel(Math.min(6,lv+(ms>.11?2:1))); DQ.wait=.6; } else if(ms<.012&&lv>0){ if(++DQ.good>=(DQ.bad>=lv-1&&time-DQ.badT<90?99:4)){ DQ.good=0; dqLevel(lv-1); DQ.wait=.6; } } else if(ms>.02) DQ.good=0; }
        else if(md>LIM&&DQ.t0&&lv>=max&&md>DQ.t0*.93&&md>.030){ dqLevel(DQ.l0); DQ.hold=time+45; DQ.t0=0; DQ.wait=1; }
        else if(md>LIM&&time<(DQ.hold||0)){}
        else if(md>LIM&&lv<max&&DQ.t0&&lv-DQ.l0>=2&&md>DQ.t0*.93){ dqLevel(max); DQ.wait=1; }
        else if(md>LIM&&lv<max){ if(!DQ.t0){ DQ.t0=md; DQ.l0=lv; } DQ.good=0; if(DQ.upAt&&time-DQ.upAt<15) DQ.up=Math.min(24,(DQ.up||2)*3); dqLevel(lv+1); DQ.wait=1; }
        else if(md<1/58.6){ DQ.t0=0; DQ.hold=0; if(++DQ.good>=(DQ.up||2)&&lv>0&&!(DQ.bad>=lv-1&&time-DQ.badT<90)){ DQ.good=0; DQ.upAt=time; dqLevel(lv-1); DQ.wait=1; } } else DQ.good=0; } } }
    if(!paused) wreckIdle();
    if(!paused) nightTick(dt);
    if(slowT>0&&!paused){ slowT-=dt; dt*=.3; }
    if(!paused){
      time+=dt;
      if(R.phase==='menu') menuUpdate(dt); else if(inFlight()) playUpdate(dt);
      roundUpdate(dt);
      updateBullets(dt); updateBombs(dt); updateMissiles(dt); updateMines(dt); updateDebris(dt); cityUpdate(dt);
      if(R.phase!=='play'&&R.phase!=='end') baseDefense(dt);
      smokeS.update(dt); fireS.update(dt);
      if(flashT>0){ flashT-=dt; flash.intensity=Math.max(0,flash.intensity-dt*28); if(flashT<=0) flash.intensity=0; }
    }
    hangarTick(paused?0:rawDt>.2?.016:dt); pilotsTick(dt); equipTick(dt); crewTick(paused?0:dt);
    updateCamera(paused?0:dt);
    if(inFlight()&&!HNG.on) hud(paused?0:dt); { const cn=HNG.on||(R.stage==='live'&&(!!LIVE.board||R.phase==='end')); if(cn!==LIVE.cine){ LIVE.cine=cn; $('hud').classList.toggle('cine',cn); $('alert').style.visibility=cn?'hidden':''; $('hint').style.visibility=cn?'hidden':''; } if((HNG.on||R.phase!=='play')&&LIVE.kp&&LIVE.kp._on){ LIVE.kp._on=false; LIVE.kp.style.display='none'; } if(HNG.on||R.phase!=='play'){ const ls=document.getElementById('lvsteps'); if(ls) ls.style.display='none'; } }
    if(R.stage==='live'){ liveCenterBar(); huntHud(); roundHud(); liveSteps(); takeoffHud(); } else { const lb=document.getElementById('lvbar'); if(lb) lb.style.display='none'; const ls=document.getElementById('lvsteps'); if(ls) ls.style.display='none'; if(LIVE.siteDeco) LIVE.siteDeco.forEach(d=>{ d.g.visible=false; }); }
    if(engA&&AC){
      const on=inFlight()&&pMode()==='plane'&&player.alive&&!paused, ea=player.parts?player.parts.engine.alive&&player.fuel>0:false;
      const rp=player.landState&&R.stage==='live'?(GSTATES[player.landState]?(player.rpm||0):1):1;
      const g=on?(ea?(.05+.05*player.throttle+(player.turboOn?.03:0))*rp:.012):(R.phase==='menu'&&player.alive?.03:0);
      engA.g.gain.setTargetAtTime(muted?0:g,AC.currentTime,.1);
      const f=on?(40+player.throttle*60+player.speed*.12)*(.35+.65*rp):70; engA.o1.frequency.setTargetAtTime(f,AC.currentTime,.1); engA.o2.frequency.setTargetAtTime(f*.5,AC.currentTime,.1);
    }
  }catch(e){
    // nunca deixa um erro de um quadro travar o jogo pra sempre: loga, tenta se recuperar e segue renderizando
    if(_frErr<12){ _frErr++; console.error('frame error',e); if(window.__showErr) window.__showErr((e&&e.message)+' | '+String(e&&e.stack||'').split('\n').slice(1,3).join(' | ')); }
    try{ if(R.phase!=='menu'&&R.phase!=='over'&&(!player)||(player&&!isFinite(player.pos.x))){ /* estado corrompido demais: nada a fazer além de seguir renderizando */ } }catch(e2){ /* ignore */ }
  }
  STK.c=performance.now()-now0; try{ renderScene(); DQ.cpu+=((performance.now()-now0)/1000-DQ.cpu)*.05; }catch(e){ if(_frErr<12){ _frErr++; console.error('render error',e); } }
}
function resize(){ const w=innerWidth,h=innerHeight; try{ document.documentElement.style.setProperty('--ui',clamp(Math.min(h/800,w/1300),.8,2).toFixed(2)); }catch(e){} renderer.setSize(w,h); camera.aspect=w/h; camera.updateProjectionMatrix(); FX.resize(); }
addEventListener('resize',()=>{ const c=dqCap(); if(Math.abs(c-DQ.cap)>.02){ DQ.cap=c; dqLevel(DQ.lv||0); DQ.L.length=0; DQ.t=0; DQ.wait=Math.max(DQ.wait,1); } resize(); }); resize();
menuReset(); camera.position.set(MENU_POS.x,MENU_POS.y+5,MENU_POS.z+22); camera.lookAt(player.pos);
BOOT.end=performance.now();
/* primeira abertura: a placa compila os materiais. Fazemos em fatias, com barra de progresso, em vez de travar numa tela cinza */
if(!FX.ok) requestAnimationFrame(frame); else (function(){
  const el=document.createElement('div'); el.style.cssText='position:fixed;inset:0;z-index:200;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:linear-gradient(#0c2f57,#2c7fae 62%,#0f6d7c);color:#fff;font:900 44px system-ui,sans-serif;letter-spacing:.12em;transition:opacity .5s'; el.innerHTML='DOGFIGHT<div style="width:min(420px,70vw);height:8px;border-radius:9px;background:rgba(0,0,0,.35);overflow:hidden"><div id="ldb" style="height:100%;width:3%;border-radius:9px;background:#ffc53d"></div></div><div id="ldt" style="font:600 14px system-ui;letter-spacing:.02em;opacity:.9">Preparando o arquipélago…</div>'; document.body.appendChild(el);
  const bar=el.querySelector('#ldb'), L=[], fc=[], N=26; scene.children.forEach(c=>{ if(!c.isLight&&c.visible) L.push(c); }); L.forEach(c=>c.traverse(o=>{ if(o.frustumCulled){ fc.push(o); o.frustumCulled=false; } }));
  let i=0; const vt=vegTick; const step=()=>{ const a=Math.floor(i/N*L.length), b=Math.floor((i+1)/N*L.length); L.forEach((c,k)=>{ c.visible=k>=a&&k<b; }); try{ FX.render(); }catch(e){ console.error(e); } i++; { const b0=BOOT.w0?BOOT.w0():3; bar.style.width=Math.round(b0+i/N*(100-b0))+'%'; }
    if(i<N) requestAnimationFrame(step); else { L.forEach(c=>{ c.visible=true; }); fc.forEach(o=>{ o.frustumCulled=true; }); last=performance.now(); requestAnimationFrame(frame); requestAnimationFrame(()=>{ el.style.opacity=0; setTimeout(()=>el.remove(),600); }); } };
  /* antes das fatias: manda a placa compilar TODOS os materiais ao mesmo tempo, sem esperar um por um. O three pergunta o resultado logo depois de cada
     programa e isso trava a fila; aqui as respostas são adiadas, a barra anda enquanto a placa trabalha, e depois os materiais são refeitos do cache pronto */
  const warm=done=>{ const gl=renderer.getContext(), px=gl.getExtension&&gl.getExtension('KHR_parallel_shader_compile'); if(!px||!gl.createProgram){ done(); return; }
    const P=[], own=['getProgramParameter','getProgramInfoLog','getShaderInfoLog','getShaderParameter','createProgram','deleteProgram'], sv={}; own.forEach(k=>{ sv[k]=gl[k]; }); const real=k=>sv[k].bind(gl), rp=real('getProgramParameter'), cp=real('createProgram'), dp=real('deleteProgram'), mats=new Set(), undo=()=>own.forEach(k=>{ delete gl[k]; if(gl[k]!==sv[k]) gl[k]=sv[k]; }), t0=performance.now();
    try{ gl.createProgram=()=>{ const p=cp(); P.push(p); return p; }; gl.deleteProgram=()=>{}; gl.getProgramParameter=(p,k)=>k===gl.ACTIVE_UNIFORMS||k===gl.ACTIVE_ATTRIBUTES?0:true; gl.getProgramInfoLog=gl.getShaderInfoLog=()=>''; gl.getShaderParameter=()=>true;
      try{ cityPrep(); }catch(e){ console.warn('preparo da cidade',e); } wreckWarm(); lateWarm(); renderer.setRenderTarget(FX.main); renderer.compile(scene,camera); renderer.setRenderTarget(null); scene.traverse(o=>{ if(o.material) (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>mats.add(m)); }); }catch(e){ console.warn('preaquecimento',e); renderer.setRenderTarget(null); }
    const fin=()=>{ try{ mats.forEach(m=>m.dispose()); }catch(e){} undo(); BOOT.warm=performance.now()-t0; BOOT.np=P.length; done(); setTimeout(()=>P.forEach(p=>{ try{ dp(p); }catch(e){} }),20000); };
    const poll=()=>{ let n=0; for(const p of P) if(rp(p,px.COMPLETION_STATUS_KHR)) n++; bar.style.width=Math.round(3+n/Math.max(1,P.length)*72)+'%'; if(n>=P.length||performance.now()-t0>45000) fin(); else setTimeout(poll,60); }; setTimeout(poll,30); };
  let w0=3; const st0=step; void st0; requestAnimationFrame(()=>requestAnimationFrame(()=>warm(()=>{ w0=75; requestAnimationFrame(step); }))); BOOT.w0=()=>w0; })();
