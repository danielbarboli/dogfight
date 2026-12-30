/* ================= PARTIDA CONTÍNUA 6 TR × 5 CT: cada pessoa tem um modo (navio, avião, salto, chão, helicóptero, morto) ================= */
const LIVE={veh:[],vPaid:[],ace:{A:-1,D:-1},boom:[],mode:[],last:[],log:[],spec:-1,t:0,start:'navio',jHold:0,eHold:0,nextLaunch:{A:0,D:0},landT:[],bd:[],heliBot:{A:-1,D:-1},heliPlan:{A:false,D:false},site:null,tab:'veiculo',auto:false,deadKind:'melee',camKind:'plane',jc:null,beam:null,siteMk:null,hbT:0,ePrompt:''};
let DEF_LIVE=9, DEF_KIT=5; const ROUND_LIVE=390, C4_LIVE=60, PLANT_T=4, SITE_R=12, HELI_SC=2.3, CITY_R=238;
const BOMB={state:'none',holder:-1,pos:new V3(),prog:0,hp0:0};
const LV1=new V3(), LV2=new V3(), LV3=new V3(), LV4=new V3();
const PADS=[];
const WPRICE={pistola:0,smg:1200,fuzil:2200,sniper:3500};
const HSHOP=[{k:'engine',name:'Turbinas maiores',price:550,txt:'+12% de velocidade e sobe mais rápido'},{k:'guns',name:'Miniguns laterais',price:800,txt:'Duas metralhadoras giratórias: +30% de dano'},{k:'armor',name:'Blindagem',price:700,txt:'+30% de vida em todas as peças do helicóptero'},{k:'rockets',name:'Foguetes +8',price:400,txt:'22 foguetes em vez de 14'},{k:'flares',name:'Flares extras',price:300,txt:'3 flares em vez de 1'}];
const FSHOP=[{k:'armor',name:'Colete',price:650,txt:'Tronco recebe 40% menos dano'},{k:'helmet',name:'Capacete',price:350,txt:'Tiro na cabeça tira bem menos'},{k:'kit',name:'Kit de desarme',price:400,txt:'Desarma a bomba em 3 s em vez de 5 (só CT)'}];

function isBotP(i){ return i>0||LIVE.auto; }
function liveMode(){ const m=LIVE.mode[0]; return m==='passageiro'?'gun':m==='aviao'?'plane':m==='saltando'?'jump':m==='heli'?'heli':m==='morto'?'dead':'melee'; }
function personAlive(i){ const m=LIVE.mode[i]; return !!m&&m!=='morto'; }
function bodyOf(i){ const m=LIVE.mode[i]; if(m==='passageiro') return hostBody(i)||fighters[i]; return m==='aviao'?planes[i]:m==='heli'?helis[i]:fighters[i]; }
function personIdx(b){ let i=planes.indexOf(b); if(i<0) i=fighters.indexOf(b); if(i<0) i=helis.indexOf(b); return i; }
function giveMoney(b,n){ const i=personIdx(b); if(i>=0) planes[i].money=Math.min(16000,(planes[i].money||0)+n); }
function clampCity(p,r){ if(APG.on) return apgClamp(p); const dx=p.x-CITY.x, dz=p.z-CITY.z, d=Math.hypot(dx,dz); if(d>(r||CITY_R)){ const k=(r||CITY_R)/d; p.x=CITY.x+dx*k; p.z=CITY.z+dz*k; } return p; }
/* modo "Operação Apagão": ilha inteira em jogo */
const APG={on:false};
const inIsle=(x,z)=>gridH(x,z)>.5;
function apgClamp(p){ return p; }
/* distância até a cidade; com a ilha inteira em jogo, até o lugar mais perto (238 = borda) */
function cityDist(p){ const d=Math.hypot(p.x-CITY.x,p.z-CITY.z); if(p.x>800||d<330) return d; const a=Math.hypot(p.x-ALTO.x,p.z-ALTO.z)+18, b=238+Math.max(Math.abs(p.x-BASEA.x)-BASEA.hx,Math.abs(p.z-BASEA.z)-BASEA.hz); return Math.min(d,APG.on||a<330?a:1e9,APG.on||b<330?b:1e9); }
function groundBelow(p){ return Math.max(0,terrainH(p.x,p.z)); }
function sitePos(s){ return new V3(CITY.x+s.x,ZY(CITY.x+s.x)+(s.y||0)+.3,CITY.z+s.z); }
function lvLog(i,a,b,why){ LIVE.log.push(time.toFixed(1)+' '+planes[i].name+': '+(a||'—')+' → '+b+(why?' ('+why+')':'')); if(LIVE.log.length>50) LIVE.log.shift(); }
function countMode(t,m){ let n=0; for(let i=0;i<planes.length;i++) if(planes[i].team===t&&LIVE.mode[i]===m) n++; return n; }
function teamAlive(t){ let n=0; for(let i=0;i<planes.length;i++) if(planes[i].team===t&&personAlive(i)) n++; return n; }
function angTo(a){ while(a>Math.PI) a-=Math.PI*2; while(a<-Math.PI) a+=Math.PI*2; return a; }

/* ---------- a única porta para trocar de modo ---------- */
function setMode(i,m,o){
  o=o||{}; const prev=LIVE.mode[i]; if(prev===m) return;
  const P=planes[i], F=fighters[i], H=helis[i];
  const pos=new V3(), vel=new V3();
  const HB=prev==='passageiro'?hostBody(i):null;
  if(o.pos) pos.copy(o.pos); else if(HB) pos.copy(HB.pos); else if(prev==='aviao') pos.copy(P.pos); else if(prev==='heli') pos.copy(H.pos); else pos.copy(F.pos);
  if(o.vel) vel.copy(o.vel); else if(HB) vel.copy(HB.vel); else if(prev==='aviao') vel.copy(P.vel); else if(prev==='heli') vel.copy(H.vel); else if(F.vel) vel.copy(F.vel);
  if(!isFinite(pos.x)||!isFinite(pos.y)||!isFinite(pos.z)) pos.copy(LIVE.last[i]||CITY);
  if(!isFinite(vel.x)||!isFinite(vel.y)||!isFinite(vel.z)) vel.set(0,0,0);
  const yaw=o.yaw!==undefined?o.yaw:(vel.x*vel.x+vel.z*vel.z>4?Math.atan2(vel.x,vel.z):(F.yaw||0));
  lvLog(i,prev,m,o.why); LIVE.mode[i]=m;
  // o corpo de antes sai de cena
  if(prev==='aviao'&&P.alive){ P.unmanned=true; P.hasBomb=false; }
  if(prev==='heli'&&H.alive){ if(m==='chao') parkHeli(i); else { H.unmanned=true; H.kill(null,'vazio'); } }
  if((prev==='chao'||prev==='navio'||prev==='saltando')&&(m==='aviao'||m==='heli')){ endJumpFx(F); F.jumping=null; F.alive=false; F.spawned=false; F.deck=null; F.g.visible=false; if(F.cshadow) F.cshadow.visible=false; }
  if(m==='saltando') startJump(i,pos,vel,yaw,o);
  else if(m==='chao'){ if(prev!=='saltando'){ const p2=clampCity(pos.clone()); spawnGround(i,p2,yaw,o.hp); } }
  else if(m==='aviao') boardPlane(i);
  else if(m==='passageiro') seatGunner(i);
  else if(m==='heli') enterHeli(i,o.pad,o.deck);
  else if(m==='morto'){
    if(BOMB.state==='carried'&&BOMB.holder===i){ const bp=pos.clone(); bp.y=groundBelow(bp); bombDrop(bp); }
    if(i===0){ R.deathT=3; R.spec=null; LIVE.spec=-1; LIVE.deadKind=(prev==='heli')?'heli':(F.spawned?'melee':'orbit');
      /* quem me matou, a que distância e de que lado: com uma vida só, morrer sem saber de onde veio é o pior que tem */
      let det=''; const by=F.lastAtt||(player&&player.lastAtt);
      if(by&&by.pos&&by!==F){ const dx=by.pos.x-pos.x, dz=by.pos.z-pos.z, d=Math.hypot(dx,dz), c=Math.cos(F.yaw||0), sn=Math.sin(F.yaw||0),
          fr=(dx/d)*sn+(dz/d)*c, lt=(dx/d)*c-(dz/d)*sn, lado=fr>.55?'pela frente':fr<-.55?'pelas costas':(lt>0?'pela direita':'pela esquerda');
        const arma=(by.weapon&&typeof MWEAP!=='undefined'&&MWEAP[by.weapon]?MWEAP[by.weapon].name:(by.weapon==='socos'?'NA MÃO':''));
        /* dano trocado: quanto eu tirei dele antes de cair, e quanto eu levei na rodada */
        let troca=''; try{ const nele=Math.round(RESP.alvo.get(by)||0); troca='<br>você tirou '+nele+' dele · levou '+Math.round(RESP.levado)+' na rodada'; }catch(e){}
        det='<br>'+(by.name||'inimigo')+(arma?' · '+arma:'')+' · '+Math.round(d)+' m · '+lado+troca; }
      alertMsg('<span class="bigcall">VOCÊ MORREU</span>'+det); }
    if(LIVE.heliBot[planes[i].team]===i) LIVE.heliBot[planes[i].team]=-1;
  }
  if((prev==='aviao'||prev==='heli')&&m!=='passageiro') crewLeave(i,m,o);
  if(i===0){ if(m==='saltando') alertMsg(o.why==='avião destruído'?'AVIÃO DESTRUÍDO — VOCÊ SALTOU!':'SALTOU!'); if(m==='chao'&&prev==='heli') alertMsg('VOCÊ SAIU DO HELICÓPTERO'); }
}
/* ---------- navio: avião estacionado e gente a pé no convés ---------- */
const DECKS=[]; const _dk=new V3();
function initDecks(){ if(DECKS.length) return; ['A','D'].forEach(t=>{ DECKS.push({t,B:BASES[t]}); }); }
function deckLocalXZ(B,x,z,out){ const dx=x-B.pos.x, dz=z-B.pos.z; out.x=dx*B.side.x+dz*B.side.z; out.z=-(dx*B.dir.x+dz*B.dir.z); return out; }
function deckWorld(B,lx,lz,out){ out.x=B.pos.x+B.side.x*lx-B.dir.x*lz; out.z=B.pos.z+B.side.z*lx-B.dir.z*lz; return out; }
function deckAt(x,z,out){ if(!DECKS.length) return null; for(const D of DECKS){ if(Math.abs(x-D.B.pos.x)>170||Math.abs(z-D.B.pos.z)>170) continue; deckLocalXZ(D.B,x,z,_dk); if(Math.abs(_dk.x)<29.5&&_dk.z>-328&&_dk.z<108.5){ if(out){ out.x=_dk.x; out.z=_dk.z; } return D; } } return null; }
/* pular da borda agora joga na água de verdade; o resgate devolve ao convés */
function manOverboard(f,B){ if(f.pos.y>-1.6&&!f.seaT) return; if(!f.seaT){ f.seaT=time; pSplash(f.pos.x,f.pos.z,2.2); f.vel.set(0,0,0); if(AC&&!muted) noise(.35,.5,500,.6,'lowpass',160); alertMsg('HOMEM AO MAR!'); } f.vy=0; f.pos.y=-2.4+Math.sin(time*2.4)*.35; f.vel.x*=.9; f.vel.z*=.9; if(time-f.seaT>1.7){ f.sea=0; f.seaT=0; const q=nearVeh(B)||[0,60], w=deckPoint(B,q[0],q[1]); f.pos.copy(w); f.vy=0; alertMsg('O RESGATE TROUXE VOCÊ DE VOLTA AO CONVÉS'); } }
function deckClamp(f){ const B=f.deck; if(!B) return; if(f.sea){ manOverboard(f,B); return; } if(f===fighters[0]&&!LIVE.auto&&!LIVE.board&&f.pos.y>B.deckY+.4){ deckLocalXZ(B,f.pos.x,f.pos.z,_dk); if(Math.abs(_dk.x)>27.4||_dk.z>106.4||_dk.z<-325.4){ f.sea=1; f.seaT=0; const k=Math.hypot(f.vel.x,f.vel.z)||1; f.vel.x*=1+4/k; f.vel.z*=1+4/k; f.kbT=2; return; } } deckLocalXZ(B,f.pos.x,f.pos.z,_dk); let x=clamp(_dk.x,-27,27), z=clamp(_dk.z,-325,106);
  if(x>14.5&&z>6&&z<54){ const ox=x-14.5, oz=Math.min(z-6,54-z); if(ox<oz) x=14.5; else z=z-6<54-z?6:54; }
  if(x>11.4&&z>26.8&&z<33.2){ const ox=x-11.4, oz=Math.min(z-26.8,33.2-z); if(ox<oz) x=11.4; else z=z-26.8<33.2-z?26.8:33.2; }
  if(x!==_dk.x||z!==_dk.z){ deckWorld(B,x,z,_dk); f.pos.x=_dk.x; f.pos.z=_dk.z; } }
function deckPoint(B,lx,lz){ const v=new V3(0,B.deckY,0); deckWorld(B,lx,lz,v); return v; }
/* vagas: atrás do ponto de alinhamento, dos dois lados da pista (bombordo primeiro) */
const PARK=[[-18,104],[18,104],[-18,60],[18,60],[-18,18],[18,18],[0,-26]], HPARK=[[-18,-60],[18,-96],[-18,-132],[18,-168],[-18,-204],[18,-240]] /* o rotor tem 42 m e o convés 78 m de largura: duas vagas lado a lado não cabem,
     os discos se cruzavam. Em zigue-zague a distância entre vizinhos fica em 50 m e nenhum disco encosta no outro */, LINEUP_Z=14, BOW_Z=-322, VR=58;
const VPRICE={aviao:1200,heli:600};
function parkDeckHeli(i,k){ const H=helis[i], B=BASES[planes[i].team], sl=HPARK[Math.min(k,HPARK.length-1)]; H.team=planes[i].team; H.sc=HELI_SC;
  const pos=deckPoint(B,sl[0],sl[1]); pos.y=B.deckY+2.15*HELI_SC+.05; const yaw=Math.atan2(-B.dir.x,-B.dir.z);
  H.spawn(pos,yaw); H.root.scale.setScalar(HELI_SC); H.alive=false; H.root.visible=true; H.deckPos=pos.clone(); H.deckYaw=yaw; H.pad=-1; H.root.updateMatrixWorld(true); }
function vehPos(i){ if(LIVE.veh[i]==='gun'){ const j=LIVE.host[i]; return j===undefined?null:vehPos(j); } return LIVE.veh[i]==='heli'?helis[i].deckPos:planes[i].parkPos; }
function hostOnDeck(i){ const j=LIVE.host[i]; if(j===undefined) return false; const m=LIVE.mode[j]; if(m==='navio') return true; if(m==='aviao') return !!GSTATES[planes[j].landState]; if(m==='heli'){ const H=helis[j]; return H.alive&&H.landed&&H.fromDeck&&cityDist(H.pos)>CITY_R; } return false; }
/* compra do veículo: avião $1.200 ou helicóptero $600; sem dinheiro, helicóptero reserva de graça */
function payVeh(i,v){ const P=planes[i]; if(DEV_FREE&&i===0){ LIVE.veh[i]=v; return true; } if(P.money>=VPRICE[v]){ P.money-=VPRICE[v]; LIVE.veh[i]=v; LIVE.vPaid[i]=VPRICE[v]; return true; } return false; }
function liveVehBuy(){ LIVE.veh=[]; LIVE.vPaid=[]; if(LIVE.start!=='navio') return;
  ['A','D'].forEach(t=>{ let q=t==='A'?4:3; const idx=[]; planes.forEach((p,i)=>{ if(p.team===t) idx.push(i); }); idx.sort((x,y)=>x===0?-1:y===0?1:0);
    idx.forEach(i=>{ const want=(i===0&&!LIVE.auto)?'aviao':(q>0?'aviao':'heli'); if(want==='aviao'&&payVeh(i,'aviao')){ q--; return; } if(!payVeh(i,'heli')){ LIVE.veh[i]='heli'; LIVE.vPaid[i]=0; } }); }); }
function switchVeh(v){ if(LIVE.veh[0]===v||LIVE.mode[0]!=='navio') return; const P=planes[0], back=LIVE.vPaid[0]||0; P.money+=back; LIVE.vPaid[0]=0;
  if(!payVeh(0,v)){ if(v==='heli'){ LIVE.veh[0]='heli'; } else { payVeh(0,LIVE.veh[0]) || (LIVE.vPaid[0]=0); return; } }
  if(LIVE.veh[0]==='heli'){ P.alive=false; P.root.visible=false; P.parkPos=null; parkDeckHeli(0,0); } else { helis[0].alive=false; helis[0].root.visible=false; helis[0].deckPos=null; parkPlane(0,0,1); } }
function parkPlane(i,k,n){ const p=planes[i], B=BASES[p.team], sl=PARK[Math.min(k,PARK.length-1)];
  const pos=deckPoint(B,sl[0],sl[1]); pos.y=B.tdP.y;
  p.spawn(pos,0); p.q.copy(B.qDeck); p.speed=0; p.vel.set(0,0,0); p.landState='cold'; p.rpm=0; p.svc=1; p.svcDone=true; p.relOk=false; p.launchDelay=0; p.unmanned=false; p.hasBomb=false;
  p.root.updateMatrixWorld(true); p.alive=false; p.root.visible=true; p.parkPos=pos.clone(); p.parkL=sl; }
/* ponto do convés ao lado do veículo do jogador: do aquecimento ele já sai perto do que montou */
function nearVeh(B){ const vp=vehPos(0); if(!vp) return null; deckLocalXZ(B,vp.x,vp.z,_dk); const x=_dk.x, z=_dk.z; return [x+(x<0?13:-13),clamp(z+(z>90?-8:8),-320,104)]; }
function deckSpawn(i,k,n){ const F=fighters[i], B=BASES[planes[i].team]; const col=k%5, row=(k/5)|0; let lx=-11+col*5.5, lz=76+row*6; if(i===0&&!LIVE.auto){ const q=nearVeh(B); if(q){ lx=q[0]; lz=q[1]; } } const w=deckPoint(B,lx,lz); // até 10 pessoas em 2 fileiras de 5, dentro do convés
  const tgt=vehPos(i)||B.tdP; F.spawn(w.x,w.z,Math.atan2(tgt.x-w.x,tgt.z-w.z)); F.deck=B; F.spawned=true; setSz(F,DECK_SZ); dressRobot(F); LIVE.mode[i]='navio'; }
function boardPlane(i){ const p=planes[i], t=p.team, B=BASES[t];
  const pos=p.parkPos?p.parkPos.clone():deckPoint(B,0,LINEUP_Z); pos.y=B.tdP.y; roleCls(i); p.spawn(pos,0); tunePlane(i); p.q.copy(B.qDeck); p.speed=0; p.vel.set(0,0,0); p.svc=1; p.svcDone=true; p.relOk=false; p.unmanned=false; p.grace=3;
  p.landState=p.parkPos?'cold':'hold'; p.rpm=p.parkPos?0:1; p.throttle=0; p.brake=true; p.rotP=0; p.lat=0; p.latV=0; p.rotM=0; p.gT=0; p.launchDelay=0;
  p.root.updateMatrixWorld(true);
  if(i===0){ camFollow=null; syncAim(player); if(!LIVE.auto) alertMsg('NA CABINE — segure <b>E</b> para ligar o motor'); } }
const _bd1=new V3(), _bd2=new V3(), _bd3=new V3(); // o embarque (animação completa) está em src_gear.js
/* ---------- decolagem de verdade: motor frio → aquece → taxia → alinha → acelera → roda ---------- */
const GSTATES={cold:1,warm:1,taxi:1,hold:1,roll:1}, _gq=new Q();
function rwyFree(t,i){ const h=LIVE.rwy[t]; if(i!==0&&!LIVE.auto&&planes[0].team===t&&LIVE.mode[0]==='aviao'&&planes[0].landState==='warm'&&planes[0].rpm>.45&&(h==null||h===0)) return false; if(h==null||h===i) return true; const q=planes[h]; if(LIVE.mode[h]!=='aviao'||!q.alive||!GSTATES[q.landState]){ LIVE.rwy[t]=null; return true; }
  if(q.landState==='roll'){ LIVE.rwy[t]=null; return true; } return false; }
function gAlong(B,p){ deckLocalXZ(B,p.pos.x,p.pos.z,_dk); return _dk; }
function setDeckPose(p,B,lx,lz,yawOff,pitch){ const w=deckPoint(B,lx,lz); p.pos.set(w.x,B.tdP.y,w.z); _q1.setFromAxisAngle(AY,yawOff||0); p.q.copy(B.qDeck).multiply(_q1); if(pitch){ _gq.setFromAxisAngle(AX,pitch); p.q.multiply(_gq); } }
function liftOff(p,B,why){ const i=planes.indexOf(p); p.liftT=time; p.landState=null; p.speed=Math.max(p.speed,40); p.throttle=Math.max(p.throttle,.85); p.repairCd=10; p.sm.p=p.sm.r=p.sm.y=0; p.in.roll=p.in.pitch=p.in.yaw=0; p.appr=null; p.brake=false;
  if(LIVE.rwy[p.team]===i) LIVE.rwy[p.team]=null; if(p.isPlayer){ camFollow=null; syncAim(p); if(!LIVE.auto) alertMsg(why||'DECOLOU! Recolhendo o trem de pouso'); } }
function liveGroundTick(p,dt){
  const B=BASES[p.team], i=planes.indexOf(p), bot=!p.isPlayer||LIVE.auto, eng=p.parts.engine, st=p.landState;
  p.gT=(p.gT||0)+dt; const kr=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);
  if(!bot){ if(keys.KeyR||keys.ShiftLeft||keys.ShiftRight) p.throttle=Math.min(1,p.throttle+.9*dt); if(keys.KeyX) p.throttle=Math.max(0,p.throttle-.7*dt); }
  if(st==='cold'){ p.rpm=0; p.throttle=0; p.speed=0;
    if(bot&&LIVE.t>(LIVE.bd[i]||0)+.6&&(LIVE.t>45||crewOf(i).every(g=>LIVE.mode[g]!=='navio'))){ p.landState='warm'; p.gT=0; }
    if(!bot&&LIVE.eStart){ LIVE.eStart=false; p.landState='warm'; p.gT=0; alertMsg('LIGANDO O MOTOR...'); if(AC&&!muted) noise(.25,.5,180,.6,'lowpass'); } }
  else if(st==='warm'){ p.rpm=Math.min(1,p.rpm+dt/(bot?2.2:3)); p.speed=0;
    if(Math.random()<dt*(14-p.rpm*8)){ p.root.localToWorld(_cc.set(0,.3,-3.4)); smokeS.add(_cc.x,_cc.y,_cc.z,rand(-1,1),rand(1,3),rand(-1,1),rand(.8,1.6),1.2,4,SL0,SL1,.55,1,.8); }
    if(p.rpm>=.7&&(p.gT>14||crewOf(i).every(g=>LIVE.mode[g]!=='navio'))&&rwyFree(p.team,i)){ LIVE.rwy[p.team]=i; p.landState='taxi'; p.gT=0; deckLocalXZ(B,p.pos.x,p.pos.z,_dk); p.tx0={x:_dk.x,z:_dk.z}; p.txU=0; if(p.isPlayer&&!LIVE.auto) alertMsg('TAXIANDO PARA A PISTA'); } }
  else if(st==='taxi'){ p.rpm=Math.min(1,p.rpm+dt/6); const a=p.tx0, L=Math.hypot(a.x,a.z-LINEUP_Z)+8; p.txU=Math.min(1,p.txU+dt*(bot?22:18)/L); const u=p.txU, s=u*u*(3-2*u);
    const lx=a.x*(1-s), lz=a.z+(LINEUP_Z-a.z)*u, dx=-a.x*6*u*(1-u), dz=(LINEUP_Z-a.z); const yaw=Math.atan2(-dx,-dz); // derivada da curva → para onde o nariz aponta
    setDeckPose(p,B,lx,lz,clamp(yaw,-1.2,1.2)); p.speed=(bot?22:18)*(u<1?1:0);
    if(u>=1){ p.landState='hold'; p.gT=0; p.throttle=0; p.brake=true; p.lat=0; p.latV=0; if(p.isPlayer&&!LIVE.auto) alertMsg('ALINHADO NA PISTA — acelere (<b>R</b> ou <b>SHIFT</b>) e solte o freio com <b>ESPAÇO</b>'); } }
  else if(st==='hold'){ p.rpm=Math.min(1,p.rpm+dt/4); p.speed=0; const g=gAlong(B,p); setDeckPose(p,B,g.x,g.z,0);
    if(bot){ p.throttle=Math.min(1,p.throttle+dt*.8); let clear=true; for(const q of planes){ if(q!==p&&q.team===p.team&&q.alive&&(q.landState==='roll'||time-(q.liftT||-99)<3)) clear=false; } if(clear&&p.throttle>=1&&p.gT>1.6){ p.brake=false; p.landState='roll'; p.gT=0; } }
    else if(keys.Space&&p.rpm>.95){ p.brake=false; p.landState='roll'; p.gT=0; alertMsg(p.throttle<.6?'FREIO SOLTO — POUCA POTÊNCIA!':'FREIO SOLTO!'); }
    if(p.throttle>.5){ shake=Math.max(shake,.03*p.throttle); if(Math.random()<dt*20*p.throttle){ p.root.localToWorld(_cc.set(0,0,4)); smokeS.add(_cc.x,B.deckY+.4,_cc.z,rand(-2,2),rand(.5,2),rand(-2,2),rand(.6,1.2),1.5,5,SL0,SL1,.4,1,.8); } } }
  else if(st==='roll'){ const turbo=!bot&&(keys.ShiftLeft||keys.ShiftRight)&&p.boost>4; if(turbo) p.boost=Math.max(0,p.boost-25*dt);
    const v=p.speed, acc=(eng.alive?p.throttle*(17+(turbo?6:0)):0)-.0012*v*v-(v>0?.8:0); p.speed=Math.max(0,v+acc*dt);
    const g=gAlong(B,p); let lz=g.z-p.speed*dt;
    const wind=Math.sin(time*.63+i*1.7)*.9+Math.sin(time*1.9+i)*.5, steer=bot?clamp(-g.x*.6-p.latV*1.2,-1,1):-kr;
    p.latV+=(wind*Math.min(1,p.speed/25)+steer*4.5-p.latV*.9)*dt; let lx=g.x+p.latV*dt;
    if(!bot&&p.isPlayer) p.rotM=Math.max(0,(p.rotM||0)-dt*.8);
    const pull=bot?(p.speed>=VR+2?1:0):Math.max((keys.KeyW||keys.ArrowUp)?1:0,(keys.KeyS||keys.ArrowDown)&&invert?1:0,p.rotM>.15?1:0);
    if(pull&&p.speed>VR-12) p.rotP=Math.min(.2,p.rotP+dt*.22); else p.rotP=Math.max(0,p.rotP-dt*.3);
    setDeckPose(p,B,lx,lz,clamp(-p.latV*.04,-.15,.15),p.rotP*.9);
    shake=Math.max(shake,Math.min(.07,p.speed/900));
    if(Math.random()<dt*p.speed*.25){ p.root.localToWorld(_cc.set(rand(-2,2),-1.4,2)); smokeS.add(_cc.x,B.deckY+.3,_cc.z,0,rand(.3,1),0,rand(.3,.7),.8,3,SL0,SL1,.35,1,.8); }
    if(Math.abs(lx)>28){ liftOff(p,B,'SAIU DO CONVÉS!'); p.speed*=.6; p.pos.y-=2; if(!bot) shake+=.4; return true; }
    if(p.rotP>.09&&p.speed>=VR){ liftOff(p,B); _q1.setFromAxisAngle(AY,clamp(-p.latV*.04,-.15,.15)); _gq.setFromAxisAngle(AX,.16); p.q.copy(B.qDeck).multiply(_q1).multiply(_gq); return true; }
    if(lz<BOW_Z){ if(bot||p.speed>=VR-10){ if(bot) p.speed=Math.max(p.speed,VR+4); liftOff(p,B,p.isPlayer?'NO LIMITE DO CONVÉS! PUXE!':null); _gq.setFromAxisAngle(AX,bot?.15:.07); p.q.copy(B.qDeck).multiply(_gq); if(!bot) p.pos.y-=.6; }
      else { liftOff(p,B,'VELOCIDADE INSUFICIENTE — VOCÊ CAIU DO NAVIO!'); p.speed=Math.max(20,p.speed); p.throttle=1; _gq.setFromAxisAngle(AX,-.25); p.q.copy(B.qDeck).multiply(_gq); }
      return true; }
  }
  p.pos.y=B.tdP.y; _v1.set(0,0,-1).applyQuaternion(p.q); p.vel.copy(_v1).multiplyScalar(p.speed);
  if(eng.alive&&!eng.propGone){ p.propA+=(p.rpm>0?8+70*p.rpm*(.35+.65*p.throttle):0)*dt; eng.prop.rotation.z=p.propA; }
  if(p.parts.body.gear) p.parts.body.gear.visible=true;
  p.root.updateMatrixWorld(true); return true; }
function takeoffHud(){ let el=document.getElementById('toff'); const p=player, on=R.stage==='live'&&R.phase==='play'&&!LIVE.auto&&LIVE.mode[0]==='aviao'&&p.alive&&GSTATES[p.landState];
  if(!el){ el=document.createElement('div'); el.id='toff'; el.style.cssText='position:fixed;left:50%;bottom:92px;transform:translateX(-50%);width:420px;z-index:6;font:600 12px system-ui,sans-serif;color:#e9eef5;background:rgba(6,10,16,.72);border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:10px 14px;pointer-events:none;display:none'; document.body.appendChild(el); }
  if(!on){ el.style.display='none'; return; } el.style.display='block';
  const B=BASES[p.team], g=gAlong(B,p), left=Math.max(0,Math.round(g.z-BOW_Z)), kmh=Math.round(p.speed*3.6), vr=Math.round(VR*3.6);
  const bar=(l,f,c,ex)=>'<div style="display:flex;align-items:center;gap:8px;margin:3px 0"><span style="width:92px;opacity:.75">'+l+'</span><span style="flex:1;height:8px;border-radius:4px;background:rgba(255,255,255,.12);position:relative;overflow:hidden"><i style="position:absolute;left:0;top:0;bottom:0;width:'+Math.round(clamp(f,0,1)*100)+'%;background:'+c+'"></i>'+(ex||'')+'</span><b style="width:70px;text-align:right">'+(l==='VELOCIDADE'?kmh+' km/h':Math.round(f*100)+'%')+'</b></div>';
  const st=p.landState, msg=st==='cold'?'Segure <b>E</b> para ligar o motor':st==='warm'?(p.rpm<.7?'Motor aquecendo...':crewOf(0).some(g=>LIVE.mode[g]==='navio')?'Esperando o artilheiro sentar':LIVE.rwy[p.team]!=null&&LIVE.rwy[p.team]!==0?'Pista ocupada — aguarde a sua vez':'Liberado para taxiar'):st==='taxi'?'Taxiando até a pista':st==='hold'?(p.rpm<.95?'Motor estabilizando...':p.throttle<.9?'Segure <b>R</b> ou <b>SHIFT</b> até 100% · depois <b>ESPAÇO</b> solta o freio':'Potência máxima — <b>ESPAÇO</b> solta o freio'):p.speed<VR-12?'Acelerando — <b>A/D</b> mantêm o avião na linha central':p.speed<VR?'Quase lá...':'RODAR AGORA: <b>W</b> ou mouse para trás';
  const html='<div style="display:flex;justify-content:space-between;letter-spacing:.12em;font-size:10.5px;color:#ffc83a;margin-bottom:4px"><span>PRÉ-VOO · '+(st==='cold'?'MOTOR DESLIGADO':st==='warm'?'AQUECENDO':st==='taxi'?'TAXIANDO':st==='hold'?'FREIO ACIONADO':'CORRIDA DE DECOLAGEM')+'</span><span>PISTA '+left+' m</span></div>'
    +bar('MOTOR (RPM)',p.rpm||0,p.rpm<.7?'#ff9a3c':'#46ff8c')+bar('ACELERADOR',p.throttle,'#ffc83a')+bar('VELOCIDADE',p.speed/(VR*1.5),p.speed>=VR?'#46ff8c':'#46a8ff','<i style="position:absolute;left:66.6%;top:-2px;bottom:-2px;width:2px;background:#fff"></i>')
    +'<div style="margin-top:6px;font-size:13px;text-align:center">'+msg+'</div>';
  if(el._h!==html){ el._h=html; el.innerHTML=html; } }
function deckAI(f,dt){ const i=fighters.indexOf(f); if((LIVE.brd&&LIVE.brd[i])||(i===0&&LIVE.board)){ f.in.x=0; f.in.z=0; f.in.crouch=false; return; } f.in.x=0; f.in.z=0; f.in.walk=false; f.trig=false; f.in.crouch=false; if(R.phase!=='play'||i<0) return;
  if(LIVE.t<(LIVE.bd[i]||0)) return;
  const gun=LIVE.veh[i]==='gun'; if(gun){ const j=LIVE.host[i]; if(j===undefined||!hostOnDeck(i)&&LIVE.mode[j]!=='navio'){ setMode(i,'passageiro',{why:'embarcou'}); return; } }
  const hv=LIVE.veh[i]==='heli', tp=vehPos(i); if(!tp){ setMode(i,gun?'passageiro':hv?'heli':'aviao',{why:'embarcou',deck:true}); return; }
  let gx=tp.x, gz=tp.z; { const B=f.deck||BASES[planes[i].team]; deckLocalXZ(B,f.pos.x,f.pos.z,_dk); const fx=_dk.x, fz=_dk.z; deckLocalXZ(B,tp.x,tp.z,_dk); const tx=_dk.x, tz=_dk.z;
    // contorna a torre (lado direito, z 6..54): passa pelo corredor x≈8 antes de seguir
    let hitI=false; for(let k=1;k<10;k++){ const u=k/10, x=fx+(tx-fx)*u, z=fz+(tz-fz)*u; if(x>13.5&&z>5&&z<55) hitI=true; }
    if(hitI){ const w=deckPoint(B,8,Math.abs(fx-8)>2.5?clamp(fz,4,56):(tz<fz?2:58)); gx=w.x; gz=w.z; } }
  const dx=gx-f.pos.x, dz=gz-f.pos.z, d0=Math.hypot(tp.x-f.pos.x,tp.z-f.pos.z), d=d0;
  if(d<(hv?13:11)||(gun&&d<13)){ LIVE.prepT[i]=(LIVE.prepT[i]||0)+dt; f.in.crouch=Math.sin(LIVE.prepT[i]*2)>0; const need=gun?(LIVE.host[i]===0?.5:2):4.5+(i%3)*1.5; if(LIVE.prepT[i]<need) return; if(LIVE.brd&&LIVE.brd[i]) return; if(startBoard(i)) return; setMode(i,gun?'passageiro':hv?'heli':'aviao',{why:'embarcou',deck:true}); return; }
  const dyw=angTo(Math.atan2(dx,dz)-f.yaw); f.yaw+=clamp(dyw,-5*dt,5*dt); f.pitch*=.9; f.in.z=Math.abs(dyw)<1.2?1:.2; }
/* ---------- chão ---------- */
function spawnGround(i,pos,yaw,hp){ const F=fighters[i]; F.team=planes[i].team; F.spawn(pos.x,pos.z,yaw); F.spawned=true; F.deck=null; setSz(F,1); dressRobot(F); if(hp) F.hp=Math.min(100,hp); LIVE.landT[i]=time; }
/* ---------- salto: wingsuit e paraquedas ---------- */
const JGEO={};
function jumpGeo(T){ if(JGEO[T]) return JGEO[T]; const L=LIV[T], C=new THREE.Color(L.base).getHex(), W=0xf4efe2, D=new THREE.Color(L.dark).getHex(), o=JGEO[T]={}, A=[];
  // paraquedas de asa: gomos inflados, bordo de ataque aberto, linhas até os ombros
  const N=11, R=2.7, sp=1.12, at=(u,v,b)=>{ const a=(u-.5)*2*sp, r=R+b, ch=1.55*(1-.22*Math.pow(Math.abs(u-.5)*2,2.4)); return [Math.sin(a)*r*1.12,Math.cos(a)*r-R+1.05,(.5-v)*ch]; };
  for(let c=0;c<N;c++){ const top=[],bot=[]; for(let i=0;i<=6;i++){ const u=(c+i/6)/N, bl=Math.sin(i/6*Math.PI), tr=[],br=[]; for(let k=0;k<=8;k++){ const v=k/8, th=.30*Math.sqrt(v+.02)*Math.pow(1-v,.75)*1.7; tr.push(at(u,v,th+bl*.10*(1-v*.6))); br.push(at(u,v,-bl*.03)); } top.push(tr); bot.push(br); }
    const col=c===0||c===N-1?W:c===5?W:c%2?C:D===C?C:(c%4===2?D:C); A.push(vpaint(loft(top),col),vpaint(loft(bot),c%2?D:col)); }
  for(const s of [-1,1]) for(let k=0;k<4;k++) for(const v of [.12,.55,.92]){ const u=.5+s*(.06+k*.135), q=at(u,v,0); A.push(vrod([s*.50,-1.02,.06],q,.006,0xe9e4d8,4)); }
  o.can=vmerge(A);
  // macacão com asas: tecido do pulso ao tornozelo e entre as pernas, com barriga de vento
  const B=[]; for(const s of [-1,1]){ const rows=[], n=12; for(let i=0;i<=n;i++){ const t=i/n, a=[s*(.18+1.36*t),.86+.10*Math.sin(t*Math.PI)-.10*t,-.02+.05*t], b=[s*(.20+1.30*Math.pow(t,1.7)),.02+.70*Math.pow(t,2.3),-.05], R=[]; for(let k=0;k<=10;k++){ const v=k/10, bl=-Math.sin(v*Math.PI)*Math.pow(Math.sin(Math.min(1,t*1.02)*Math.PI),.7)*.16+Math.sin(v*24)*.006; R.push([a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v,a[2]+(b[2]-a[2])*v+bl]); } rows.push(R); }
    B.push(vpaint(loft(rows.slice(0,7)),C),vpaint(loft(rows.slice(6,9)),W),vpaint(loft(rows.slice(8)),D)); for(let i=0;i<n;i++) B.push(vrod(rows[i][0],rows[i+1][0],.022,D,6)); }
  { const rows=[]; for(let i=0;i<=6;i++){ const t=i/6, R=[]; for(let k=0;k<=6;k++){ const x=(k/6*2-1)*(.10+.24*t); R.push([x,.42-.36*t+(1-Math.pow(k/3-1,2))*.05*t,-.05-Math.sin(k/6*Math.PI)*.07*t]); } rows.push(R); } B.push(vpaint(loft(rows),D)); }
  o.suit=vmerge(B); return o; }
let JMAT=null;
function buildJumpGear(F){ const g=F.g, o=jumpGeo(F.team==='A'?'A':'D'), gear={}; JMAT=JMAT||new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,side:THREE.DoubleSide});
  const can=new THREE.Group(), m=new THREE.Mesh(o.can,JMAT); m.castShadow=true; m.receiveShadow=true; can.add(m); can.position.y=2.25; can.visible=false; g.add(can); gear.can=can;
  const suit=new THREE.Mesh(o.suit,JMAT); suit.castShadow=true; suit.visible=false; g.add(suit); gear.suit=suit; return gear; }
function endJumpFx(F){ const J=F&&F.jumping; if(!J||!J.gear) return; [J.gear.can,J.gear.suit].forEach(o=>{ if(!o) return; if(o.parent) o.parent.remove(o); }); J.gear=null; } // geometria e pintura são compartilhadas entre todos
function openChute(F,quiet){ const J=F.jumping; if(!J||J.kind==='chute') { if(J&&J.gear) J.gear.can.visible=true; return; } J.kind='chute'; J.open=0; if(J.gear){ J.gear.can.visible=true; J.gear.suit.visible=false; } if(!quiet&&AC&&!muted) noise(Math.min(.3,att(F.pos)*1.2),.25,700,.7,'bandpass'); if(fighters.indexOf(F)===0&&!quiet) alertMsg('PARAQUEDAS ABERTO'); }
function jumpGoal(i){ const t=planes[i].team;
  if(t==='A'){ const s=LIVE.site||(LIVE.site=pick(SITES)); const g=sitePos(s); if(BOMB.holder!==i){ g.x+=rand(-35,35); g.z+=rand(-35,35); } return g; }
  if(BOMB.state==='carried'&&BOMB.holder>=0&&LIVE.mode[BOMB.holder]==='chao') return fighters[BOMB.holder].pos.clone();
  if(BOMB.state==='dropped') return BOMB.pos.clone();
  const g=sitePos(Math.random()<.65?(LIVE.site||SITES[0]):pick(SITES)); g.x+=rand(-30,30); g.z+=rand(-30,30); return g; }
function startJump(i,pos,vel,yaw,o){ const F=fighters[i]; F.team=planes[i].team;
  F.spawn(pos.x,pos.z,yaw); F.pos.copy(pos); F.vel.copy(vel); F.vy=0; F.spawned=true; F.deck=null; setSz(F,1); dressRobot(F); if(o&&o.hp) F.hp=Math.min(100,o.hp);
  const kind=(o&&o.kind)||((cityDist(pos)>600||pos.y-groundBelow(pos)>260)?'wing':'chute');
  F.jumping={kind:'wing',t:0,open:0,gear:buildJumpGear(F),goal:jumpGoal(i),roll:0};
  if(kind==='chute') openChute(F,true); else F.jumping.gear.suit.visible=true;
  if(F.gunG) F.gunG.visible=false; }
function jumpPose(F,dt){ const j=F.j, J=F.jumping, k=Math.min(1,dt*6), T=time+F.seed; if(!j) return;
  if(J.kind==='wing'){ sm(j.hips,0,0,0,k); sm(j.abd,-.08,0,0,k); sm(j.spine,-.12,0,0,k); sm(j.neck,-1.05,0,0,k);
    sm(j.aL.sh,-.15,0,1.32,k); sm(j.aR.sh,-.15,0,-1.32,k); sm(j.aL.el,-.08,0,0,k); sm(j.aR.el,-.08,0,0,k);
    sm(j.lL.hp,.06,0,.2,k); sm(j.lR.hp,.06,0,-.2,k); sm(j.lL.kn,.08+Math.sin(T*9)*.03,0,0,k); sm(j.lR.kn,.08+Math.cos(T*9)*.03,0,0,k); sm(j.lL.an,.5,0,0,k); sm(j.lR.an,.5,0,0,k);
    j.hips.position.set(0,.95,0); }
  else { const sw=Math.sin(T*1.6); sm(j.hips,0,0,0,k); sm(j.abd,0,0,0,k); sm(j.spine,.05,0,0,k); sm(j.neck,.25,sw*.2,0,k);
    sm(j.aL.sh,-2.55,0,.38,k); sm(j.aR.sh,-2.55,0,-.38,k); sm(j.aL.el,-.35,0,0,k); sm(j.aR.el,-.35,0,0,k);
    sm(j.lL.hp,-.3+sw*.12,0,.12,k); sm(j.lR.hp,-.25-sw*.12,0,-.12,k); sm(j.lL.kn,.55,0,0,k); sm(j.lR.kn,.6,0,0,k); sm(j.lL.an,-.2,0,0,k); sm(j.lR.an,-.2,0,0,k);
    j.hips.position.set(0,.95,0); } }
function jumpUpdate(i,dt){
  const F=fighters[i], J=F.jumping; if(!J) return; J.t+=dt;
  const gy=mGroundY(F.pos.x,F.pos.z,F.pos.y+1);
  if(!F.alive){ // corpo caindo
    F.vel.x*=Math.max(0,1-dt*.6); F.vel.z*=Math.max(0,1-dt*.6); F.vel.y=Math.max(-55,F.vel.y-30*dt); F.pos.addScaledVector(F.vel,dt);
    F.g.rotation.set(F.g.rotation.x+dt*2.2,F.yaw,F.g.rotation.z+dt*.7); if(J.gear) J.gear.can.visible=false;
    if(F.pos.y<=gy){ if(isBotP(i)) clampCity(F.pos); F.pos.y=mGroundY(F.pos.x,F.pos.z,F.pos.y+3); endJumpFx(F); F.jumping=null; F.deathT=0; F.vel.set(0,0,0); }
    return; }
  const bot=isBotP(i); let steer=0, dive=0;
  if(!bot){ steer=(keys.KeyA?1:0)-(keys.KeyD?1:0); dive=(keys.KeyW?1:0)-(keys.KeyS?1:0);
    if(!mouse.locked&&mouse.px!==undefined){ const nx=mouse.px/innerWidth*2-1; if(Math.abs(nx)>.12) steer-=Math.sign(nx)*(Math.abs(nx)-.12)*1.3; }
    if(keys.Space&&J.kind==='wing'&&J.t>.7) openChute(F);
    if(J.kind==='wing'&&J.t>1&&(F.pos.y-gy<9+Math.max(0,-F.vel.y)*1.05||(J.rv&&cityDist(F.pos)<150))) openChute(F); }
  else { const G=J.goal||CITY; const dg=Math.hypot(G.x-F.pos.x,G.z-F.pos.z), alt=F.pos.y-gy;
    F.yaw=angTo(F.yaw); const want=Math.atan2(G.x-F.pos.x,G.z-F.pos.z), dA=angTo(want-F.yaw); if(Math.abs(dA)>2.4){ if(!J.turn) J.turn=dA>0?1:-1; steer=J.turn; } else { J.turn=0; steer=clamp(dA*2,-1,1); }
    if(J.kind==='wing'){ dive=alt>dg*.22+60?1:alt<dg*.1?-1:0; if((dg<170&&alt<100)||alt<45+Math.max(0,-F.vel.y)*.72) openChute(F); }
    else dive=dg>30?1:0; }
  const wing=J.kind==='wing'; F.yaw+=steer*(wing?1.25:1.5)*dt; J.roll+=(-steer*(wing?.55:.25)-J.roll)*Math.min(1,dt*4);
  let spd=dive>0?34:24, fall=dive<0?10:dive>0?26:20;
  const alt=F.pos.y-gy, hd=cityDist(F.pos);
  if(!wing&&alt>140) fall=Math.max(fall,36);
  if(J.torn){ fall=46; spd=14; }
  if(wing){ // energia: mergulhar troca altura por velocidade, puxar troca velocidade por altura; devagar demais, perde sustentação
    if(!J.sp){ J.sp=clamp(F.vel.length(),58,120); J.ga=.2; } let g=dive>0?1.0:dive<0?-.16:.34; if(J.sp<48) g=Math.max(g,.7); J.ga+=(g-J.ga)*Math.min(1,dt*(dive?2.4:1.5));
    { const lo=!bot&&alt<30&&J.sp>58&&J.t>1.5; J.sk=lo?(J.sk||0)+dt:0; /* rasante: o colchão de ar empurra */ J.sp=Math.max(38,J.sp+(41*Math.sin(J.ga)-.00100*J.sp*J.sp-Math.abs(steer)*6+(lo?17*(1-alt/40):0))*dt); if(lo){ shake=Math.max(shake,.05+J.sp*.0006); if(J.sk>.8&&!J.skd){ J.skd=true; popup('RASANTE!',F.pos.clone()); } if(Math.random()<dt*22){ const g=terrainH(F.pos.x,F.pos.z); smokeS.add(F.pos.x+rand(-4,4),Math.max(.3,g+.6),F.pos.z+rand(-4,4),F.vel.x*.2,rand(2,5),F.vel.z*.2,rand(.6,1.1),1.4,5,g<1?[.9,.95,1]:[.62,.55,.42],g<1?[.8,.88,.95]:[.6,.55,.45],.42,-.3,.8); } } else if(alt>60) J.skd=false; } spd=J.sp*Math.cos(J.ga); fall=J.sp*Math.sin(J.ga); if(bot) spd=J.sp=APG.on?122:108; }
  if(wing&&bot&&J.goal){ const dg=Math.hypot(J.goal.x-F.pos.x,J.goal.z-F.pos.z); fall=clamp((alt-95)/Math.max(4,dg/(spd*.85)),4,78); }
  // sempre dá para chegar na cidade: quanto mais longe, menos cai
  const solto=bot||(!steer&&!dive&&!(J.kind==='wing'&&keys.Space)); /* mão fora do comando */
  if(solto&&hd>150&&alt>8&&!J.torn){ const need=(hd-120)/spd; fall=Math.min(fall,Math.max(wing?.8:1.2,(alt-15)/Math.max(1,need))); if(!wing) spd=Math.max(spd,Math.min(30,(hd-120)/Math.max(1,(alt-10)/fall))); }
  // perto da borda e baixo: curva automática de volta para a cidade
  const pland=LV4.set(F.pos.x+Math.sin(F.yaw)*spd*alt/fall,0,F.pos.z+Math.cos(F.yaw)*spd*alt/fall);
  if(solto&&!APG.on&&cityDist(pland)>CITY_R&&alt<(wing?220:140)){ const want=Math.atan2(CITY.x-F.pos.x,CITY.z-F.pos.z); F.yaw+=clamp(angTo(want-F.yaw),-1,1)*(bot?1.5:.8)*dt; }
  const kk=Math.min(1,dt*(J.open<1?1.6:1.2)); J.open=Math.min(1,(J.open||0)+dt);
  F.vel.x+=(Math.sin(F.yaw)*spd-F.vel.x)*kk; F.vel.z+=(Math.cos(F.yaw)*spd-F.vel.z)*kk; F.vel.y+=(-fall-F.vel.y)*Math.min(1,dt*(wing?2.6:2.2));
  F.pos.addScaledVector(F.vel,dt);
  if(Math.abs(F.pos.x)>3600||Math.abs(F.pos.z)>2900){ F.pos.x=clamp(F.pos.x,-3600,3600); F.pos.z=clamp(F.pos.z,-2900,2900); }
  const bp=wing?1.38+clamp(((J.ga||.3)-.34)*.75,-.4,.6):.06; F.g.rotation.set(bp,F.yaw,J.roll); jumpPose(F,dt);
  if(J.gear&&!wing){ J.gear.can.rotation.z=-J.roll*.6; J.gear.can.scale.setScalar(.4+.6*Math.min(1,J.open*2.5)); }
  if(wing&&Math.random()<dt*8&&camera.position.distanceTo(F.pos)<220){ F.g.localToWorld(LV3.set(1.5,.76,0)); smokeS.add(LV3.x,LV3.y,LV3.z,0,0,0,.5,.25,.9,[1,1,1],[1,1,1],.35,0,0); F.g.localToWorld(LV3.set(-1.5,.76,0)); smokeS.add(LV3.x,LV3.y,LV3.z,0,0,0,.5,.25,.9,[1,1,1],[1,1,1],.35,0,0); }
  if(F.cshadow){ F.cshadow.visible=alt<120; F.cshadow.position.set(F.pos.x,Math.max(ZY(F.pos.x)+.66,gy+.35),F.pos.z); }
  if(F.pos.y<=gy+.05) landJump(i);
}
function landJump(i){ const F=fighters[i]; endJumpFx(F); F.jumping=null;
  const far=cityDist(F.pos)>CITY_R; if(isBotP(i)) clampCity(F.pos); /* o jogador pousa onde pousou: nada de puxão para a borda */ F.pos.y=mGroundY(F.pos.x,F.pos.z,F.pos.y+3); F.vel.set(0,0,0); F.vy=0; F.g.rotation.set(0,F.yaw,0); F.pitch=0;
  if(F.gunG) F.gunG.visible=true; if(F.an) F.an.land=1; F.ai.path=null; F.ai.repath=0;
  LIVE.mode[i]='chao'; LIVE.landT[i]=time; lvLog(i,'saltando','chao',far?'pousou (borda)':'pousou');
  if(i===0&&!LIVE.auto) alertMsg(BOMB.holder===0&&BOMB.state==='carried'?'NO CHÃO! LEVE A BOMBA ATÉ O PONTO A, B OU C':'NO CHÃO!');
  if(AC&&!muted) noise(Math.min(.25,att(F.pos)*1),.12,300,.8,'lowpass',120); }
function jumpCamera(dt,F){ setNear(.5); if(VM.g) VM.g.visible=false; const J=F.jumping, w=J&&J.kind==='wing';
  const c=Math.cos(F.yaw), s=Math.sin(F.yaw), back=w?28:26, up=w?8:10;
  LV3.set(F.pos.x-s*back,F.pos.y+up,F.pos.z-c*back); if(!LIVE.jc||LIVE.jc.distanceTo(LV3)>90) LIVE.jc=LV3.clone(); LIVE.jc.lerp(LV3,1-Math.exp(-6*dt)); camera.position.copy(LIVE.jc);
  LV2.set(F.pos.x+s*34,F.pos.y-(w?12:5),F.pos.z+c*34); camera.lookAt(LV2); camera.fov+=((w?80+clamp((F.vel.length()-80)*.2,0,17):68)-camera.fov)*Math.min(1,3*dt);
  if(F.g) F.g.visible=true; return F.pos; }
/* ---------- bomba ---------- */
/* nunca deixa a bomba dentro ou em cima de prédio, casa ou muro: vai para o ponto de caminhada mais perto */
function freeSpotNear(p){ let b=null,bd=1e9; const bad=COL.some(o=>!o.dyn&&!(o.house&&!o.house.alive)&&o.y1-o.y0>STEPUP&&Math.abs(p.x-o.x)<o.hx+2.2&&Math.abs(p.z-o.z)<o.hz+2.2); if(!bad&&NAV.some(n=>Math.hypot(n.x-p.x,n.z-p.z)<13&&n.n.length>1)) return p; for(const n of NAV){ if(n.n.length<2) continue; const d=(n.x-p.x)*(n.x-p.x)+(n.z-p.z)*(n.z-p.z); if(d<bd){ bd=d; b=n; } } if(b){ p.x=b.x; p.z=b.z; } return p; }
function bombDrop(p){ BOMB.state='dropped'; BOMB.holder=-1; BOMB.prog=0; clampCity(p,195); freeSpotNear(p); p.y=mGroundY(p.x,p.z,ZY(p.x)+22)+.45; BOMB.pos.copy(p);
  const m=c4Mesh(); m.visible=true; m.position.copy(BOMB.pos); C4.state='dropped'; C4.on=false; if(C4.led) C4.led.material.color.setHex(0x331000);
  feed(ICO.bomb+' A bomba caiu no chão!',player.team==='A'?'e':'p'); }
function bombPick(i){ BOMB.state='carried'; BOMB.holder=i; BOMB.prog=0; C4.state=''; if(C4.mesh) C4.mesh.visible=false;
  if(i===0) alertMsg(ICO.bomb+' VOCÊ PEGOU A BOMBA — LEVE ATÉ O PONTO A, B OU C'); else feed(ICO.bomb+' '+planes[i].name+' pegou a bomba',planes[i].team===player.team?'p':'e'); }
function plantLive(i){ const F=fighters[i]; if(i===0&&LIVE.jour) LIVE.jour.plantou=true; let best=SITES.find(q=>!siteDone(q))||SITES[0], bd=1e9; SITES.forEach(s=>{ if(siteDone(s)) return; const d=Math.hypot(CITY.x+s.x-F.pos.x,CITY.z+s.z-F.pos.z); if(d<bd){ bd=d; best=s; } });
  RND.saved=R.timer; C4.site=best; C4.keep=true; C4.handled=false; C4.pos.set(F.pos.x,F.pos.y+.45,F.pos.z); C4.on=true; C4.t=C4_LIVE; C4.tMax=C4_LIVE; C4.beepT=0; C4.prog=0; C4.by=null; C4.state='armed';
  const m=c4Mesh(); m.visible=true; m.position.copy(C4.pos); m.rotation.y=rand(0,6);
  const a=rand(0,6.283); C4.dAng=a; C4.dAng2=Math.atan2(Math.cos(a),Math.sin(a));
  BOMB.state='armed'; BOMB.holder=-1; BOMB.prog=0; giveMoney(F,300);
  alertMsg('<span class="bigcall">BOMBA PLANTADA</span><br>PONTO '+best.name+' · '+C4_LIVE+' s'); alertT=4; sfx.horn&&sfx.horn();
  feed(ICO.bomb+' '+planes[i].name+' plantou a bomba no ponto '+best.name,planes[i].team===player.team?'p':'e'); }
function siteDone(s){ return !!(LIVE.boom&&LIVE.boom.indexOf(s)>=0); }
function nearSiteOK(F){ for(const s of SITES){ if(siteDone(s)) continue; const sp=sitePos(s); if(Math.hypot(F.pos.x-sp.x,F.pos.z-sp.z)<SITE_R&&Math.abs(F.pos.y-sp.y)<5) return s; } return null; }
/* ---------- helicópteros pousados ---------- */
function setupPads(){
  if(!PADS.length){ [[-212,4,'A'],[212,-4,'D']].forEach(q=>{ const h=new Heli('',false,q[2]); h.build(); h.root.scale.setScalar(HELI_SC); h.tiltP=0; h.tiltR=0; h.spin=0; PADS.push({h,home:new V3(CITY.x+q[0],ZY(CITY.x+q[0])+2.15*HELI_SC+.2,CITY.z+q[1]),yaw:q[0]<0?-Math.PI/2:Math.PI/2,taken:-1,gone:false}); }); }
  PADS.forEach(P=>{ P.taken=-1; P.gone=false; P.h.pos.copy(P.home); P.h.yaw=P.yaw; P.h.updateQ(); P.h.root.visible=true; P.h.root.updateMatrixWorld(true); }); }
function enterHeli(i,k,deck){ const H=helis[i];
  if(deck&&H.deckPos){ H.team=planes[i].team; H.sc=HELI_SC; H.spawn(H.deckPos.clone(),H.deckYaw); H.root.scale.setScalar(HELI_SC); H.landed=true; H.grace=2; H.pad=-1; H.unmanned=false; H.rotW=0; H.fromDeck=true;
    if(i===0&&!LIVE.auto) alertMsg('NO HELICÓPTERO! O rotor está ligando — <b>ESPAÇO</b> sobe · <b>W</b> frente · <b>J</b> salta'); return; }
  const P=PADS[k]; if(!P) return; H.fromDeck=false; H.team=planes[i].team; H.sc=HELI_SC; H.spawn(P.h.pos.clone(),P.h.yaw); H.root.scale.setScalar(HELI_SC); H.landed=true; H.grace=1; H.pad=k; H.unmanned=false; P.taken=i; P.h.root.visible=false;
  if(i===0&&!LIVE.auto) alertMsg('NO HELICÓPTERO! <b>ESPAÇO</b> sobe · <b>E</b> (pousado) sai · <b>J</b> salta'); }
function parkHeli(i){ const H=helis[i], P=PADS[H.pad]; H.alive=false; H.root.visible=false; if(!P){ H.root.visible=true; const s=Math.cos(H.yaw), c=-Math.sin(H.yaw); LV1.set(H.pos.x+s*9,0,H.pos.z+c*9); clampCity(LV1); spawnGround(i,LV1,H.yaw,fighters[i].hp>0?fighters[i].hp:100); return; } P.taken=-1; P.h.pos.copy(H.pos); P.h.yaw=H.yaw; P.h.updateQ(); P.h.root.updateMatrixWorld(true); P.h.root.visible=true;
  const s=Math.cos(H.yaw), c=-Math.sin(H.yaw); LV1.set(H.pos.x+s*14,0,H.pos.z+c*14); clampCity(LV1); spawnGround(i,LV1,H.yaw,fighters[i].hp>0?fighters[i].hp:100); }
function padNear(F,r){ let best=-1, bd=r||16; PADS.forEach((P,k)=>{ if(P.gone||P.taken>=0) return; const d=Math.hypot(P.h.pos.x-F.pos.x,P.h.pos.z-F.pos.z); if(d<bd){ bd=d; best=k; } }); return best; }
/* ---------- montagem do round ---------- */
function liveSetupRound(){
  if(R.round<=1) mcam.fp=false;
  // se a rodada terminou com alguém no meio da animação de embarcar no avião, esse estado não pode
  // sobreviver para a rodada seguinte: senão, no início da próxima rodada ele tenta terminar de "subir"
  // usando posições do avião/convés da rodada anterior (já desmontados) e acaba teleportando o personagem
  // e forçando ele pra dentro do avião sem o jogador ter pedido
  LIVE.board=null; LIVE.brd={}; LIVE.boardCamPos=null; fighters.forEach(f=>{ f.brdClip=null; f.pose=null; });
  initDecks(); nightReset(); nightBuild(); buildCol(); houseTight(); buildNav(); meleePrep=0; LIVE.t=0; LIVE.spec=-1; LIVE.jHold=0; LIVE.eHold=0; LIVE.nextLaunch={A:0,D:0}; LIVE.rwy={A:null,D:null}; LIVE.eStart=false; LIVE.panel=false; LIVE.panelSeen=false; LIVE.jour={}; LIVE.appr=null; LIVE.prep=[]; LIVE.prepT=[]; LIVE.hLast={A:-99,D:-99}; LIVE.boom=[]; RND.hot=0; supClear(); LIVE.site=null; LIVE.heliBot={A:-1,D:-1}; LIVE.heliPlan={A:Math.random()<.75,D:Math.random()<.45}; LIVE.jc=null; LIVE.log.length=0;
  BOMB.state='none'; BOMB.holder=-1; BOMB.prog=0; C4.on=false; C4.state=''; C4.keep=false; if(C4.mesh) C4.mesh.visible=false; if(LIVE.beam) LIVE.beam.visible=false;
  // o controle de voo volta pro padrão (mouse/cursor estilo War Thunder) a cada round. A tecla T alterna pra
  // "só teclado", mas isso é um interruptor global que ficava grudado: se fosse apertado uma vez, TODO voo
  // seguinte virava WASD ("o WASD está controlando o avião"). Resetando aqui, o voo sempre começa pelo cursor.
  mouse.aimMode=true; if(typeof player!=='undefined'&&player){ player.mouseAim=true; player.assist=false; }
  planes.forEach(p=>{ p.alive=false; p.unmanned=false; p.root.visible=false; p.hasBomb=false; p.landState=null; });
  fighters.forEach(f=>{ endJumpFx(f); f.alive=false; f.spawned=false; f.jumping=null; f.deck=null; f.g.visible=false; if(f.cshadow) f.cshadow.visible=false; });
  helis.forEach(h=>{ h.alive=false; h.root.visible=false; h.unmanned=false; });
  setupPads(); siteDecor(); buildTerminals(); prepProps();
  cityMerge();
  city.people.forEach(q=>{ q.g.visible=false; }); // a multidão antiga (simplificada) sai: quem anda na cidade agora são os moradores de verdade
  spawnGuards();
  fighters[0].botCtl=LIVE.auto;
  for(let i=0;i<planes.length;i++){ LIVE.mode[i]=null; LIVE.bd[i]=rand(.3,1.8); LIVE.landT[i]=0; fighters[i].team=planes[i].team; helis[i].team=planes[i].team; }
  const st=LIVE.start;
  ['A','D'].forEach(t=>{ const idx=[]; planes.forEach((p,i)=>{ if(p.team===t) idx.push(i); }); const n=idx.length; idx.sort((x,y)=>x===0?-1:y===0?1:0);
    idx.forEach((i,k)=>{
      if(st==='navio'){ if(!LIVE.role[i]){ LIVE.role[i]='assalto'; LIVE.veh[i]='aviao'; } planes[i].parkPos=null; helis[i].deckPos=null; parkByRole(i); deckSpawn(i,k,n); }
      else if(st==='ar'){ const B=BASES[t], dir=new V3(CITY.x-B.pos.x,0,CITY.z-B.pos.z).normalize(), side=new V3(-dir.z,0,dir.x); const far=t==='A'?1500:900;
        const pos=new V3(CITY.x,0,CITY.z).addScaledVector(dir,-far).addScaledVector(side,(k-(n-1)/2)*90); pos.y=Math.max(240,terrainH(pos.x,pos.z)+190)+k*12;
        LIVE.mode[i]='aviao'; planes[i].spawn(pos,Math.atan2(-dir.x,-dir.z)); planes[i].unmanned=false; }
      else { const a=(t==='A'?Math.PI*.15:Math.PI*1.15)+(k-(n-1)/2)*.22, r=st==='heli'?190:175; const pos=new V3(CITY.x+Math.cos(a)*r,0,CITY.z+Math.sin(a)*r);
        LIVE.mode[i]='chao'; spawnGround(i,pos,Math.atan2(CITY.x-pos.x,CITY.z-pos.z)); }
    }); });
  if(st==='heli'){ const F=fighters[0], P=PADS[player.team==='A'?0:1]; LV1.set(P.h.pos.x+(P.h.pos.x<CITY.x?16:-16),0,P.h.pos.z+12); F.pos.set(LV1.x,mGroundY(LV1.x,LV1.z,ZY(LV1.x)+80),LV1.z); F.yaw=Math.atan2(P.h.pos.x-F.pos.x,P.h.pos.z-F.pos.z); }
  const trs=planes.map((p,i)=>i).filter(i=>planes[i].team==='A');
  { const pl=trs.filter(i=>i!==0&&LIVE.role[i]==='assalto').concat(trs.filter(i=>i!==0&&LIVE.veh[i]==='aviao')); BOMB.holder=(player.team==='A'&&!LIVE.auto)?0:(pl.length?pl[0]:pick(trs)); } BOMB.state='carried'; LIVE.bd[BOMB.holder]=0;
  LIVE.site=pick(SITES);
  { const pickAce=t=>{ const c=[]; planes.forEach((p,i)=>{ if(p.team===t&&isBotP(i)&&i!==0&&i!==BOMB.holder) c.push(i); }); return c.length?pick(c):-1; }; LIVE.ace={A:Math.random()<.45?pickAce('A'):-1,D:pickAce('D')}; }
  if(player.alive&&LIVE.mode[0]==='aviao'){ camQ.copy(player.q); camFollow=null; syncAim(player); }
}
function liveBotBuy(i){ const F=fighters[i], P=planes[i]; let m=P.money;
  F.weapon=F.buyW||F.weapon; if(F.weapon==='pistola'||!F.weapon){ const opts=[['fuzil',2200],['fuzil',2200],['smg',1200],['sniper',3500]].filter(o=>o[1]<=m); if(opts.length){ const o=pick(opts); F.weapon=o[0]; m-=o[1]; } else F.weapon='pistola'; } F.buyW=F.weapon==='pistola'?null:F.weapon;
  F.items=F.items||{}; if(!F.items.armor&&m>=650){ F.items.armor=true; m-=650; } if(!F.items.helmet&&m>=900){ F.items.helmet=true; m-=350; } if(P.team==='D'&&!F.items.kit&&m>=1000){ F.items.kit=true; m-=400; }
  P.money=m; if(LIVE.veh[i]==='heli'){ const H=helis[i]; H.items=H.items||{}; HSHOP.slice().sort(()=>Math.random()-.5).forEach(it=>{ if(!H.items[it.k]&&P.money>=it.price){ P.money-=it.price; H.items[it.k]=true; } }); } else botBuy(P); }
function liveKeepGear(){ for(let i=0;i<planes.length;i++){ if(personAlive(i)) continue; const F=fighters[i]; F.weapon='pistola'; F.buyW=null; F.items={}; planes[i].items={}; planes[i].utils=[]; helis[i].items={}; } }
function liveResetGear(){ for(let i=0;i<planes.length;i++){ fighters[i].weapon='pistola'; fighters[i].buyW=null; fighters[i].items={}; planes[i].items={}; planes[i].utils=[]; helis[i].items={}; planes[i].money=3000; planes[i].ls=0; } }
/* ---------- comandos do jogador que valem em qualquer modo ---------- */
function livePlayerHolds(dt){
  LIVE.ePrompt=''; if(LIVE.auto||R.phase!=='play') return;
  if(LIVE.board){ LIVE.ePrompt='EMBARCANDO...'; LIVE.eHold=0; return; }
  const m=LIVE.mode[0];
  // J: saltar do avião ou do helicóptero
  if(keys.KeyJ&&((m==='aviao'&&player.alive&&!player.landState)||(m==='heli'&&helis[0].alive&&!helis[0].landed)||(m==='passageiro'&&!hostOnDeck(0)))){ LIVE.jHold+=dt; if(LIVE.jHold>=.6){ LIVE.jHold=0; setMode(0,'saltando',{why:'saltou'}); } } else LIVE.jHold=0;
  // E: embarcar, entrar e sair do helicóptero (plantar/desarmar têm a vez)
  const F=fighters[0]; let act=null;
  if(LIVE.panel){ LIVE.ePrompt=''; LIVE.eHold=0; return; }
  if(m==='navio'&&F.alive){ // assumir outro veículo do time que ainda está parado no convés (troca de função na hora)
    let take=null; for(let j=0;j<planes.length;j++){ if(j===0||planes[j].team!==player.team||LIVE.mode[j]!=='navio') continue; const r=LIVE.role[j]; if(r!=='heli'&&r!=='assalto'&&r!=='biplace') continue; const vp=vehPos(j); if(!vp) continue; const dd=Math.hypot(vp.x-F.pos.x,vp.z-F.pos.z); if(dd<(r==='heli'?17:12)&&(!take||dd<take.d)) take={j,r,d:dd}; }
    const own=vehPos(0), dOwn=own?Math.hypot(own.x-F.pos.x,own.z-F.pos.z):1e9;
    if(take&&take.d<dOwn&&termNear(F)>5.5){ act='swap'; LIVE.swapRole=take.r; LIVE.ePrompt='Segure <b>E</b> para assumir '+(take.r==='heli'?'o HELICÓPTERO':take.r==='assalto'?'o CAÇA DE ASSALTO':'o BIPLACE')+' (você troca de função com '+planes[take.j].name+')'; }
  }
  if(m==='navio'&&F.alive&&act!=='swap'){ const tp=vehPos(0), dp=tp?Math.hypot(tp.x-F.pos.x,tp.z-F.pos.z)*(LIVE.veh[0]==='heli'?.72:1):1e9, dt2=termNear(F);
    if(dt2<5.5&&dt2<dp){ act='panel'; LIVE.ePrompt='Aperte <b>E</b> para abrir o PAINEL DE MISSÃO (compras)'; }
    else if((dp<12||(LIVE.veh[0]==='gun'&&!hostOnDeck(0)))&&prepNext(0)){ const k=prepNext(0), L=prepList(0); act='task'; LIVE.task=k; LIVE.ePrompt='PREPARAÇÃO '+(L.indexOf(k)+1)+'/'+L.length+' — segure <b>E</b> para <b>'+PREP_T[k][0]+'</b>'; }
    else if(dp<12||(LIVE.veh[0]==='gun'&&!hostOnDeck(0))){ act='board'; LIVE.ePrompt=LIVE.veh[0]==='gun'?'Segure <b>E</b> para sentar no banco do artilheiro':'Segure <b>E</b> para entrar no seu '+(LIVE.veh[0]==='heli'?'helicóptero':'avião'); }
    else LIVE.ePrompt=LIVE.panelSeen?'':'Compre no <b>PAINEL</b> ao lado da torre, depois vá ao seu avião'; }
  else if(m==='aviao'&&player.alive&&player.landState==='cold'){ act='engine'; LIVE.ePrompt='Segure <b>E</b> para ligar o motor'; }
  else if(m==='chao'&&F.alive){ const nearBomb=player.team==='D'&&C4.on&&C4.state==='armed'&&F.pos.distanceTo(C4.pos)<6.5, planting=BOMB.state==='carried'&&BOMB.holder===0&&nearSiteOK(F);
    if(!nearBomb&&!planting){ const k=padNear(F,16); if(k>=0){ if(BOMB.holder===0&&BOMB.state==='carried') LIVE.ePrompt='Quem leva a bomba não pode pilotar'; else { act='heli'; LIVE.ePrompt='Segure <b>E</b> para entrar no helicóptero'; } } } else if(nearBomb) LIVE.ePrompt='Segure <b>E</b> para desarmar a bomba'; }
  else if(m==='saltando'&&F.jumping&&F.jumping.torn&&!F.jumping.res) LIVE.ePrompt='<b>ESPAÇO</b> abre o paraquedas reserva';
  else if(m==='heli'&&helis[0].alive&&helis[0].landed&&cityDist(helis[0].pos)<CITY_R+40){ act='exit'; LIVE.ePrompt='Segure <b>E</b> para sair do helicóptero'; }
  else if(m==='heli'&&helis[0].alive&&(keys.KeyJ||(!helis[0].landed&&(cityDist(helis[0].pos)<520||hpFrac(helis[0])<.35)))) LIVE.ePrompt='Segure <b>J</b> para saltar de paraquedas';
  else if(m==='aviao'&&player.alive&&!player.landState&&(keys.KeyJ||cityDist(player.pos)<800||hpFrac(player)<.35)) LIVE.ePrompt='Segure <b>J</b> para saltar';
  if(act&&keys.KeyE){ LIVE.eHold+=dt; const need=act==='swap'?.6:act==='panel'?.12:act==='task'?PREP_T[LIVE.task][1]:act==='board'?.5:act==='engine'?.8:1; LIVE.eNeed=need; if(LIVE.eHold>=need){ LIVE.eHold=0;
      if(act==='swap'){ switchRole(LIVE.swapRole); alertMsg('AGORA VOCÊ É '+ROLE_INFO[LIVE.swapRole].nm); }
      else if(act==='task'){ (LIVE.prep[0]||(LIVE.prep[0]={}))[LIVE.task]=true; sfx.uiDone&&sfx.uiDone(); alertMsg(PREP_T[LIVE.task][0]+' ✓'+(prepDone(0)?' — TUDO PRONTO, PODE EMBARCAR':'')); }
      else if(act==='panel') openPanel(); else if(act==='engine') LIVE.eStart=true; else if(act==='board'){ if(LIVE.veh[0]==='gun'){ closePanel(); if(!hostOnDeck(0)||!startBoard(0)) setMode(0,'passageiro',{why:'embarcou',deck:true}); } else if(LIVE.veh[0]==='heli'){ startBoard(0); } else startBoard(0); } else if(act==='heli') setMode(0,'heli',{pad:padNear(F,16),why:'pegou helicóptero'}); else setMode(0,'chao',{why:'saiu do helicóptero'}); } }
  else LIVE.eHold=0;
  if(m==='aviao'&&player.alive&&!player.landState&&player.fuel<=0) LIVE.ePrompt='SEM MOTOR: plane e pouse de barriga na praia ou na grama · segure <b>J</b> para saltar';
}
/* ---------- bots: quando saltar do avião, quando pegar helicóptero ---------- */
function liveBrains(dt){
  const late=LIVE.t>170;
  for(let i=0;i<planes.length;i++){ if(!isBotP(i)||LIVE.mode[i]!=='aviao') continue; const p=planes[i]; if(!p.alive||p.landState) continue;
    if(time-(p.liftT||-99)<9&&hpFrac(p)>.25&&p.fuel>0) continue; // acabou de decolar: não abandona o avião em cima do próprio navio
    const hd=cityDist(p.pos), hp=hpFrac(p), t=p.team; if(BOMB.state==='carried'&&crewOf(i).indexOf(BOMB.holder)>=0&&LIVE.mode[BOMB.holder]==='passageiro'){ if((hd<800&&!airTime(BOMB.holder))||hp<.3) setMode(i,'saltando',{why:'saltou com a bomba'}); continue; } if(LIVE.ace[t]===i&&BOMB.holder!==i){ if(hp<.2||p.fuel<=0) setMode(i,'saltando',{why:'saltou'}); continue; } let go=late||p.fuel<=0; const dog=airTime(i)&&hp>.3&&p.fuel>0; // primeiro a briga no ar, depois o salto
    if(!go){ if(t==='A'){ if(BOMB.holder===i) go=hd<800||hp<.35; else go=((BOMB.state!=='carried'||LIVE.mode[BOMB.holder]!=='aviao')&&hd<(C4.on&&C4.state==='armed'?3500:2400))||hp<.35; }
      else { const bombOff=BOMB.state!=='carried'||LIVE.mode[BOMB.holder]!=='aviao'; go=(bombOff&&hd<2200)||(countMode('A','aviao')===0&&hd<1500)||hp<.25; } }
    if(go&&!dog&&(hd<2700||late||p.fuel<=0)) setMode(i,'saltando',{why:'saltou'}); }
  for(let i=0;i<planes.length;i++){ if(!isBotP(i)||LIVE.mode[i]!=='heli') continue; const H=helis[i]; if(H.alive&&!H.landed&&(!H.parts.rotor.alive||!H.parts.engine.alive||hpFrac(H)<.22)) setMode(i,'saltando',{why:'helicóptero avariado'}); }
  for(let i=0;i<planes.length;i++){ if(!isBotP(i)||LIVE.mode[i]!=='heli'||!(BOMB.holder===i||(BOMB.state==='carried'&&crewOf(i).indexOf(BOMB.holder)>=0))) continue; const H=helis[i]; if(H.alive&&cityDist(H.pos)<300) setMode(i,'saltando',{why:'saltou com a bomba'}); }
  // time sem ninguém no chão e sem reforço: quem está de helicóptero desce para lutar
  ['A','D'].forEach(t=>{ if(RND.rv[t]>0||countMode(t,'chao')+countMode(t,'saltando')+countMode(t,'aviao')>0) return; for(let i=0;i<planes.length;i++) if(isBotP(i)&&planes[i].team===t&&LIVE.mode[i]==='heli'&&helis[i].alive&&!helis[i].landed&&cityDist(helis[i].pos)<420){ setMode(i,'saltando',{why:'desceu para lutar'}); break; } });
  // helicóptero para bots: no máximo um por time
  LIVE.hbT-=dt; if(LIVE.hbT<=0){ LIVE.hbT=1;
    ['A','D'].forEach(t=>{ const cur=LIVE.heliBot[t]; if(cur>=0&&!(LIVE.mode[cur]==='chao'||LIVE.mode[cur]==='heli')) LIVE.heliBot[t]=-1; if(LIVE.heliBot[t]>=0) return;
      const ft=t==='A'?'D':'A', foeAir=countMode(ft,'aviao')+countMode(ft,'heli')+countMode(ft,'saltando'); if(!foeAir&&!LIVE.heliPlan[t]) return;
      let best=-1, bd=180; for(let i=0;i<planes.length;i++){ if(!isBotP(i)||planes[i].team!==t||LIVE.mode[i]!=='chao'||BOMB.holder===i) continue; if(time-(LIVE.landT[i]||0)<5) continue; const F=fighters[i]; if(!F.alive) continue; const k=padNear(F,400); if(k<0) continue; const d=Math.hypot(PADS[k].h.pos.x-F.pos.x,PADS[k].h.pos.z-F.pos.z); if(d<bd){ bd=d; best=i; } }
      if(best>=0){ LIVE.heliBot[t]=best; F_padGoal(best); } }); }
}
function F_padGoal(i){ const F=fighters[i], mine=planes[i].team==='A'?0:1, P=PADS[mine]; let k=(P&&!P.gone&&P.taken<0)?mine:padNear(F,400); if(k>=0&&F.ai) F.ai.padK=k; }
/* meta do bot no chão antes da bomba ser plantada */
function liveGoal(f){ const i=fighters.indexOf(f), T=f.team==='A';
  if(LIVE.heliBot[f.team]===i&&f.ai&&f.ai.padK!==undefined){ const P=PADS[f.ai.padK]; if(P&&!P.gone&&P.taken<0){ if(Math.hypot(P.h.pos.x-f.pos.x,P.h.pos.z-f.pos.z)<15&&BOMB.holder!==i){ setMode(i,'heli',{pad:f.ai.padK,why:'pegou helicóptero'}); return {stop:true}; } return {goal:P.h.pos,run:true,heliGo:true}; } LIVE.heliBot[f.team]=-1; }
  if(T){
    if(BOMB.state==='carried'&&BOMB.holder===i){ const s=LIVE.site||(LIVE.site=pick(SITES)), sp=sitePos(s); if(nearSiteOK(f)&&(Math.hypot(f.pos.x-sp.x,f.pos.z-sp.z)<7||(f.ai.nearT=(f.ai.nearT||0)+.016)>2)) return {plant:true}; f.ai.nearT=0; return {goal:sp,run:true}; }
    if(C4.on&&C4.state==='armed'){ if(!f.ai.gd) f.ai.gd=new V3(rand(-5,5),0,rand(-5,5)); return {goal:LV1.copy(C4.pos).add(f.ai.gd),run:true}; }
    if(BOMB.state==='dropped') return {goal:BOMB.pos,run:true};
    const h=BOMB.holder>=0?fighters[BOMB.holder]:null;
    if(h&&h.alive&&LIVE.mode[BOMB.holder]==='chao'){ if(!f.ai.esc) f.ai.esc=new V3(rand(-14,14),0,rand(-14,14)); return {goal:LV1.copy(h.pos).add(f.ai.esc),run:true}; }
    const g=sitePos(LIVE.site||SITES[0]); if(!f.ai.esc) f.ai.esc=new V3(rand(-14,14),0,rand(-14,14)); return {goal:g.add(f.ai.esc),run:true};
  }
  if(BOMB.state==='dropped') return {goal:BOMB.pos,run:true};
  const h=BOMB.holder>=0?fighters[BOMB.holder]:null;
  if(h&&h.alive&&LIVE.mode[BOMB.holder]==='chao') return {goal:h.pos,run:true};
  if(!f.ai.watchSite) f.ai.watchSite=Math.random()<.6?(LIVE.site||SITES[0]):pick(SITES); return {goal:sitePos(f.ai.watchSite),run:true};
}
/* junta e corta a cidade; roda no carregamento (cityPrep) para o clique em jogar ser imediato */
function cityMerge(){if(!LIVE.merged){ LIVE.merged=true; city.houses.forEach(h=>{ h.g.updateMatrixWorld(true); mergeJointMeshes(h.g); }); batchCity(); flatCity(); city.houses.forEach(h=>{ if(!h.W) wreckBuild(h); }); /* todo o corte das casas fica no carregamento */ } }
function cityPrep(){ initDecks(); nightBuild(); buildCol(); houseTight(); buildNav(); cityMerge(); }
/* ---------- laço principal ---------- */
function liveUpdate(dt){
  LIVE.t+=dt;
  livePlayerHolds(dt);
  for(let i=0;i<planes.length;i++){ const p=planes[i]; if(!p.alive) continue;
    if(p.unmanned){ p.in.pitch=-.4; p.in.roll=.3; p.in.yaw=0; p.in.fire=false; p.throttle=Math.max(0,p.throttle-dt*.25); p.turboOn=false; p.assist=false; p.mouseAim=false; p.fly(dt); continue; }
    if(LIVE.mode[i]!=='aviao') continue;
    planeStep(p,dt);
    if(p.alive&&!p.landState&&p.team!==player.team&&p.camoT<=0){ p.tr=(p.tr||0)+dt*14; while(p.tr>=1){ p.tr-=1; p.root.localToWorld(LV3.set(0,0,4.2)); pSmoke(LV3.x,LV3.y,LV3.z,false,.55); } } }
  for(let i=0;i<planes.length;i++) if(LIVE.mode[i]==='passageiro') gunnerUpdate(i,dt);
  for(let i=0;i<planes.length;i++) planes[i].tickFx(dt);
  // helicópteros
  for(let i=0;i<helis.length;i++){ const h=helis[i]; if(!h.alive||LIVE.mode[i]!=='heli') continue; if(isBotP(i)) heliAI(h,dt); else readHeliInput(h,dt); }
  for(let i=0;i<helis.length;i++){ const h=helis[i]; if(h.alive&&LIVE.mode[i]==='heli') h.update(dt); }
  baseDefense(dt);
  liveBrains(dt);
  for(let i=0;i<fighters.length;i++) if(fighters[i].jumping) jumpUpdate(i,dt);
  meleeUpdate(dt);
  solidTick(dt); liveGround(dt); huntTick(dt);
  roundTick(dt);
  boardTick(dt);
  liveSync(dt);
}
function liveGround(dt){
  // mortes no chão / no ar
  for(let i=0;i<fighters.length;i++){ const m=LIVE.mode[i], F=fighters[i]; if((m==='chao'||m==='saltando'||m==='navio')&&F.spawned&&!F.alive) setMode(i,'morto',{why:F.jumping?'abatido no ar':'morreu'}); }
  // bomba solta: o primeiro TR que passa pega
  if(BOMB.state==='dropped'){ for(let i=0;i<fighters.length;i++){ const F=fighters[i]; if(LIVE.mode[i]!=='chao'||!F.alive||F.team!=='A') continue; if(F.pos.distanceTo(BOMB.pos)<7){ bombPick(i); break; } }
    if(!LIVE.beam){ LIVE.beam=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,80,10,1,true),new THREE.MeshBasicMaterial({color:0xffb400,transparent:true,opacity:.28,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide})); scene.add(LIVE.beam); }
    LIVE.beam.visible=Math.hypot(camera.position.x-BOMB.pos.x,camera.position.z-BOMB.pos.z)>16; LIVE.beam.position.set(BOMB.pos.x,BOMB.pos.y+40,BOMB.pos.z); LIVE.beam.material.opacity=.2+.1*Math.sin(time*5); }
  else if(LIVE.beam) LIVE.beam.visible=false;
  // portador da bomba (bot) travado: libera o helicóptero e, se não sair do lugar em 8 s, dá um passo pelo caminho até o ponto
  if(BOMB.state==='carried'&&BOMB.holder>=0&&isBotP(BOMB.holder)&&LIVE.mode[BOMB.holder]==='chao'){ const i=BOMB.holder, F=fighters[i]; if(LIVE.heliBot.A===i) LIVE.heliBot.A=-1;
    if(F.alive){ const gd=F.pos.distanceTo(sitePos(LIVE.site||SITES[0])); if(!LIVE.cP||LIVE.cI!==i||gd<LIVE.cD-5){ LIVE.cP=F.pos.clone(); LIVE.cI=i; LIVE.cT=time; LIVE.cD=gd; }
      else if(time-LIVE.cT>9){ const sp=sitePos(LIVE.site||SITES[0]);
        // ponto de acesso do ponto: um nó do caminho que sai do centro da cidade e chega no alto do ponto
        if(!LIVE.appr) LIVE.appr=new Map(); let ap=LIVE.appr.get(LIVE.site); if(!ap){ const P=navPath(new V3(CITY.x,mGroundY(CITY.x,CITY.z,CITY.y+3),CITY.z),sp); ap=P.find(q=>q.distanceTo(sp)<70)||P[Math.max(0,P.length-4)]||sp; LIVE.appr.set(LIVE.site,ap); }
        if(F.pos.distanceTo(ap)>12&&F.pos.distanceTo(sp)>F.pos.distanceTo(ap)*.5){ F.pos.set(ap.x,mGroundY(ap.x,ap.z,ap.y+3),ap.z); }
        else { const P=navPath(F.pos,sp); let n=null; for(const q of P){ if(q.distanceTo(F.pos)>6){ n=q; break; } } if(n){ LV1.subVectors(n,F.pos); LV1.y=0; LV1.setLength(Math.min(LV1.length(),20)); F.pos.x+=LV1.x; F.pos.z+=LV1.z; F.pos.y=mGroundY(F.pos.x,F.pos.z,n.y+3); } }
        F.vel.set(0,0,0); if(F.ai){ F.ai.repath=0; F.ai.path=null; } LIVE.cT=time; LIVE.cP.copy(F.pos); LIVE.cD=F.pos.distanceTo(sp); } } }
  // plantio
  if(BOMB.state==='carried'&&BOMB.holder>=0&&LIVE.mode[BOMB.holder]==='chao'){ const i=BOMB.holder, F=fighters[i];
    const site=F.alive?nearSiteOK(F):null, still=Math.hypot(F.vel.x,F.vel.z)<2.5;
    const want=isBotP(i)?!!F.planting:!!keys.KeyE;
    if(site&&want&&still&&R.phase==='play'){ if(BOMB.prog===0) BOMB.hp0=F.hp; BOMB.prog+=dt; if(F.hp<BOMB.hp0-20){ BOMB.prog=0; BOMB.hp0=F.hp; if(i===0) alertMsg('PLANTIO INTERROMPIDO!'); }
      if(BOMB.prog>=PLANT_T) plantLive(i); }
    else BOMB.prog=0; }
}
function liveSync(dt){ { const L=fighters.concat(civs,GUARDS); for(const F of L) if(F.robo&&F.spawned) robotTick(F,dt||1/60); } liveLockHint(); siteDecorTick(); bombOnBack(); termTick(); gunnerVisuals(); cartoonTick(1/60); perfTick(1/60); journeyTick(); for(let i=0;i<planes.length;i++){ const m=LIVE.mode[i], carrying=BOMB.state==='carried'&&BOMB.holder===i; planes[i].hasBomb=carrying&&m==='aviao'&&planes[i].alive; fighters[i].hasBomb=carrying; helis[i].hasBomb=false;
    if(personAlive(i)){ const b=bodyOf(i); if(b&&b.pos&&isFinite(b.pos.x)) (LIVE.last[i]||(LIVE.last[i]=new V3())).copy(b.pos); } } }
function liveOnDeath(v,by,why){
  if(by&&by!==v&&by.team!==v.team){ giveMoney(by,300); if(by.isPlayer&&!LIVE.auto) popup('+$300',v.center(new V3())); }
  if(v instanceof Heli){ const i=helis.indexOf(v); const P=PADS[v.pad]; if(P){ P.gone=true; P.taken=-1; }
    if(v.unmanned){ v.unmanned=false; return; } if(i<0||LIVE.mode[i]!=='heli') return;
    const alt=v.pos.y-2.15*(v.sc||1)-groundBelow(v.pos);
    if(alt<15&&cityDist(v.pos)<CITY_R+30){ setMode(i,'chao',{hp:50,why:'helicóptero caiu baixo',pos:clampCity(v.pos.clone())}); if(i===0) alertMsg('HELICÓPTERO DESTRUÍDO — VOCÊ SOBREVIVEU'); }
    else if(alt<15) setMode(i,'morto',{why:'helicóptero caiu'});
    else { setMode(i,'saltando',{why:'helicóptero destruído',pos:v.pos.clone(),vel:v.vel.clone()}); if(i===0) alertMsg('HELICÓPTERO DESTRUÍDO — VOCÊ SALTOU!'); }
    return; }
  const i=planes.indexOf(v); if(i<0) return;
  if(v.unmanned){ v.unmanned=false; return; }
  if(LIVE.mode[i]!=='aviao') return;
  const alt=v.pos.y-groundBelow(v.pos), hd=cityDist(v.pos);
  if(why==='crash'||alt<30){ if(hd<CITY_R) setMode(i,'chao',{hp:50,why:'caiu baixo'}); else setMode(i,'morto',{why:why==='crash'?'bateu':'abatido baixo'}); }
  else setMode(i,'saltando',{why:'avião destruído'});
}
function siteBoom(st){ LIVE.boom.push(st); const sp=sitePos(st);
  // o lado da cidade em volta do ponto vai abaixo
  city.houses.forEach(h=>{ if(!h.alive) return; const d=Math.hypot(CITY.x+h.x-sp.x,CITY.z+h.z-sp.z); if(d<150) city.queue.push({t:d/160+rand(0,.4),h}); });
  civs.forEach(c=>{ if(c.alive&&c.pos.distanceTo(sp)<120){ c.hp=0; c.die(null,'bomba'); } });
  GUARDS.forEach(g=>{ if(g.alive&&g.pos.distanceTo(sp)<70){ g.hp=0; g.die(null,'bomba'); } });
  for(let i=0;i<planes.length;i++) if(planes[i].team==='A') giveMoney(planes[i]===player?fighters[0]:fighters[i],800);
  if(LIVE.boom.length>=2) return endRound('A','CIDADE DESTRUÍDA! DOIS PONTOS EXPLODIRAM');
  const next=SITES.find(q=>!siteDone(q)); LIVE.site=next;
  C4.on=false; C4.state=''; C4.keep=false; C4.by=null; C4.prog=0;
  // a próxima bomba vai para um terrorista vivo, de preferência quem está no chão mais perto do outro ponto
  let best=-1, bd=1e9; const np=sitePos(next);
  for(let i=0;i<planes.length;i++){ if(planes[i].team!=='A'||!personAlive(i)) continue; const b=bodyOf(i); const d=(b&&b.pos?b.pos.distanceTo(np):5000)+(LIVE.mode[i]==='chao'?0:3000); if(d<bd){ bd=d; best=i; } }
  if(best<0||RND.ch<=0){ BOMB.state='none'; BOMB.holder=-1; if(RND.ch>0) RND.next=6; return; }
  BOMB.state='carried'; BOMB.holder=best; BOMB.prog=0;
  const T=player.team==='A';
  alertMsg('<span class="bigcall">PONTO '+st.name.split(' ')[0]+' DESTRUÍDO!</span><br>'+(T?(best===0?'VOCÊ RECEBEU A 2ª BOMBA — LEVE AO PONTO '+next.name:'2ª BOMBA COM '+planes[best].name+' — AGORA O PONTO '+next.name):'ELES TÊM OUTRA BOMBA — DEFENDA O PONTO '+next.name)); alertT=5; sfx.horn&&sfx.horn();
  feed(ICO.bomb+' 2ª bomba com '+planes[best].name,T?'p':'e'); }
function liveRoundCheck(){ return roundCheck(); }
/* ---------- câmera de quem está jogando ou assistindo ---------- */
function liveSpec(){ const ok=i=>personAlive(i)&&planes[i].team===player.team; if(LIVE.spec>=0&&ok(LIVE.spec)) return LIVE.spec;
  for(let i=1;i<planes.length;i++) if(ok(i)){ LIVE.spec=i; return i; } for(let i=1;i<planes.length;i++) if(personAlive(i)){ LIVE.spec=i; return i; } LIVE.spec=-1; return -1; }
function liveCycleSpec(){ const n=planes.length; for(let k=1;k<=n;k++){ const i=((LIVE.spec<0?0:LIVE.spec)+k)%n; if(i!==0&&personAlive(i)&&planes[i].team===player.team){ LIVE.spec=i; R.deathT=0; return; } } }
function liveCamPick(){ let s=0;
  if(LIVE.board) return {kind:'boarding'};
  if(!personAlive(0)){ if(R.deathT>0) return {kind:LIVE.deadKind==='orbit'?'orbit':LIVE.deadKind}; s=liveSpec(); if(s<0) return {kind:'orbit'}; }
  const m=LIVE.mode[s];
  if(m==='passageiro'){ if(s===0) return {kind:'gun'}; const V=hostBody(s); if(V instanceof Heli){ R.spec=V; return {kind:'heli'}; } return {kind:'plane',body:V}; }
  if(m==='aviao') return {kind:'plane',body:planes[s]};
  if(m==='heli'){ if(s>0) R.spec=helis[s]; return {kind:'heli'}; }
  if(m==='saltando') return {kind:'jump',body:fighters[s]};
  if(s>0) R.spec=fighters[s]; return {kind:'melee'}; }
/* ---------- HUD extra da partida contínua ---------- */
function liveObjective(){ const me=player, T=me.team==='A', m=LIVE.mode[0];
  const pr=SITES.map(q=>(siteDone(q)?'✓ ':'')+q.name.split(' ')[0]).join(' · '), pre=LIVE.boom&&LIVE.boom.length?'['+pr+'] ':''; const o=liveObjective0(); return pre+o; }
function liveObjective0(){ const me=player, T=me.team==='A', m=LIVE.mode[0];
  if(C4.on&&C4.state==='armed') return T?ICO.bomb+' BOMBA PLANTADA NO PONTO '+C4.site.name+' — DEFENDA ATÉ EXPLODIR':ICO.bomb+' BOMBA NO PONTO '+C4.site.name+' — DESARME (segure E)';
  if(LIVE.auto) return 'ASSISTINDO OS BOTS · '+(T?'TERRORISTAS PLANTAM':'POLÍCIA DEFENDE');
  if(m==='navio') return (LIVE.veh[0]==='gun'?'SENTE NO POSTO DE ARTILHEIRO':LIVE.veh[0]==='heli'?'VÁ ATÉ O SEU HELICÓPTERO':'VÁ ATÉ O SEU AVIÃO');
  if(m==='aviao'&&GSTATES[player.landState]) return 'DECOLAGEM: MOTOR → TAXI → ACELERAR → SOLTAR O FREIO → PUXAR';
  if(m==='passageiro'){ const V=hostBody(0); const cd=V?cityDist(V.pos):9999; return (cd<CITY_R+250?'SOBRE A CIDADE — ':'')+(T?'ATIRE EM QUEM AMEAÇA O SEU PILOTO':'ATIRE NOS TERRORISTAS')+' · '+(cd>CITY_R+250?'CIDADE A '+(cd/1000).toFixed(1)+' km':'J salta'); }
  if(m==='heli'&&!(T&&BOMB.holder===0)){ const st=LIVE.site||SITES[0]; return T?'HELICÓPTERO: LIMPE OS GUARDAS E DERRUBE AS CASAS EM VOLTA DO PONTO '+st.name.split(' ')[0]:'HELICÓPTERO: CACE O HELICÓPTERO INIMIGO E QUEM LEVA A BOMBA '+ICO.bomb; }
  if(T){ if(BOMB.state==='carried'&&BOMB.holder===0) return m==='aviao'?ICO.bomb+' VOCÊ LEVA A BOMBA — VOE ATÉ A CIDADE E SALTE (segure J)':m==='saltando'?ICO.bomb+' DESÇA PERTO DO PONTO '+(LIVE.boom.length?SITES.filter(q=>!siteDone(q)).map(q=>q.name[0]).join(' OU '):'A, B OU C'):ICO.bomb+' LEVE A BOMBA AO PONTO '+(LIVE.boom.length?SITES.filter(q=>!siteDone(q)).map(q=>q.name[0]).join(' OU '):'A, B OU C')+' E SEGURE E PARA PLANTAR';
    if(BOMB.state==='dropped') return ICO.bomb+' A BOMBA CAIU — PEGUE ELA (marcador amarelo)';
    return 'ESCOLTE QUEM LEVA A BOMBA '+ICO.bomb+' ATÉ A CIDADE'; }
  if(BOMB.state==='dropped') return 'A BOMBA CAIU NO CHÃO — NÃO DEIXE PEGAREM';
  return m==='aviao'?'DERRUBE QUEM LEVA A BOMBA '+ICO.bomb+' ANTES DA CIDADE':'IMPEÇA A BOMBA DE SER PLANTADA — PROTEJA OS PONTOS A, B E C'; }
function liveHudExtra(dt){
  const me=fighters[0], m=LIVE.mode[0];
  if(m==='chao'&&BOMB.state==='carried'&&BOMB.holder===0&&me.alive){ if(nearSiteOK(me)) LIVE.ePrompt=BOMB.prog>0?'PLANTANDO '+Math.round(BOMB.prog/PLANT_T*100)+'% — não se mexa':'Segure <b>E</b> parado para plantar a bomba'; else if(!LIVE.ePrompt) LIVE.ePrompt=typeof APG!=='undefined'&&APG.on?'Leve a bomba até o círculo amarelo: usina (praia) ou radar (alto)':'Siga o marcador do ponto A ou B'; }
  setH('obj',liveObjective()); keyPrompt();
  if(!LIVE.siteMk){ LIVE.siteMk=SITES.map(()=>mkMarker('obj','<div class="ring"></div><div class="arr">➤</div><div class="lab"></div>')); LIVE.bombMk=mkMarker('obj','<div class="ring"></div><div class="arr">➤</div><div class="lab"></div>'); LIVE.planeMk=mkMarker('al','<div class="chev">▼</div><div class="arr">➤</div><div class="lab"></div>'); }
  const ref=personAlive(0)?bodyOf(0).pos:camera.position;
  const showSites=m==='saltando'||(m==='chao'&&player.team==='A'&&BOMB.state==='carried')||(m==='aviao'&&cityDist(ref)<1400);
  SITES.forEach((s,k)=>{ const el=LIVE.siteMk[k]; if(!showSites||siteDone(s)||(C4.on&&C4.state==='armed')){ el.style.display='none'; return; } const p=sitePos(s); p.y+=10; placeEl(el,p,'PONTO '+s.name+' · '+Math.round(p.distanceTo(ref))+' m',true); el.classList.toggle('atk',true); });
  if(BOMB.state==='dropped'){ const p=LV3.copy(BOMB.pos); p.y+=6; placeEl(LIVE.bombMk,p,ICO.bomb+' BOMBA NO CHÃO · '+Math.round(p.distanceTo(ref))+' m',true); } else LIVE.bombMk.style.display='none';
  if(m==='navio'&&vehPos(0)&&!LIVE.board){ const vp=vehPos(0); placeEl(LIVE.planeMk,LV3.copy(vp).setY(vp.y+8),(LIVE.veh[0]==='heli'?'SEU HELICÓPTERO':'SEU AVIÃO')+' · '+Math.round(vp.distanceTo(me.pos))+' m',true); } else LIVE.planeMk.style.display='none';
  // salto
  if(m==='saltando'&&me.jumping){ const J=me.jumping, gy=mGroundY(me.pos.x,me.pos.z,me.pos.y+1), alt=Math.max(0,me.pos.y-gy), hs=Math.hypot(me.vel.x,me.vel.z), fall=Math.max(.5,-me.vel.y);
    setH('stp','<div class="t">'+(J.kind==='wing'?'WINGSUIT':'PARAQUEDAS')+'</div><div class="hi"><b>ALT</b> '+Math.round(alt)+' m · <b>VEL</b> '+Math.round(hs*3.6)+' km/h · <b>QUEDA</b> '+Math.round(Math.max(0,-me.vel.y))+' m/s<br><b>CIDADE</b> '+Math.round(cityDist(me.pos))+' m'+(BOMB.holder===0&&BOMB.state==='carried'?'<br>'+ICO.bomb+' <b>VOCÊ LEVA A BOMBA</b>':'')+'</div><div class="ctl"><b>MOUSE</b> ou <b>A/D</b> vira · <b>W</b> mergulha · <b>S</b> freia'+(J.kind==='wing'?' · <b>ESPAÇO</b> abre o paraquedas':J.torn&&!J.res?' · <b>ESPAÇO</b> RESERVA':'')+' · <b>CLIQUE</b> atira · <b>SHIFT</b> esquiva'+'</div>');
    const tt=alt/fall; LV3.set(me.pos.x+me.vel.x*tt,gy,me.pos.z+me.vel.z*tt); toScreen(LV3,_sc); if(!_sc.behind){ bpip.style.display='block'; bpip.classList.toggle('good',cityDist(LV3)<CITY_R); bpip.querySelector('.t').textContent=cityDist(LV3)<CITY_R?'POUSO':'FORA DA CIDADE'; bpip.style.transform='translate('+_sc.x+'px,'+_sc.y+'px)'; } else bpip.style.display='none';
    $('cross').style.display='none'; const xh=$('xhair'); if(xh) xh.style.display='none'; }
  gunnerHud();
}
/* ---------- objetivo visível: pontos A/B no mundo, bomba nas costas, barra central e passos ---------- */
function letterTex(txt,col){ const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'); g.fillStyle='rgba(20,14,0,.55)'; g.beginPath(); g.arc(64,64,58,0,7); g.fill(); g.lineWidth=7; g.strokeStyle=col; g.beginPath(); g.arc(64,64,55,0,7); g.stroke(); g.fillStyle=col; g.font='bold 74px Arial'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(txt,64,68); const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; return t; }
function siteDecor(){
  if(!LIVE.siteDeco){ LIVE.siteDeco=SITES.map((s,k)=>{ const g=new THREE.Group(), p=sitePos(s), y=mGroundY(p.x,p.z,p.y+3)+.4;
      const ring=new THREE.Mesh(new THREE.RingGeometry(SITE_R-1.3,SITE_R,64),new THREE.MeshBasicMaterial({color:0xffc83a,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false})); ring.rotation.x=-Math.PI/2; ring.position.set(p.x,y,p.z); ring.renderOrder=2; g.add(ring);
      const fill=new THREE.Mesh(new THREE.CircleGeometry(SITE_R-1.3,64),new THREE.MeshBasicMaterial({color:0xffc83a,transparent:true,opacity:.1,side:THREE.DoubleSide,depthWrite:false})); fill.rotation.x=-Math.PI/2; fill.position.set(p.x,y-.05,p.z); g.add(fill);
      const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:letterTex(s.name[0],'#ffc83a'),transparent:true,depthWrite:false})); sp.position.set(p.x,y+24,p.z); sp.scale.set(11,11,1); g.add(sp);
      scene.add(g); return {g,ring,fill,sp}; }); }
  LIVE.siteDeco.forEach(d=>{ d.g.visible=R.stage==='live'; }); }
function siteDecorTick(){ if(!LIVE.siteDeco) return; const near=BOMB.state==='carried'&&BOMB.holder>=0&&LIVE.mode[BOMB.holder]==='chao'?fighters[BOMB.holder]:null;
  LIVE.siteDeco.forEach((d,k)=>{ const s=SITES[k], planted=C4.on&&C4.state==='armed'&&C4.site===s; const hot=planted||(near&&nearSiteOK(near)===s);
    if(siteDone(s)){ d.ring.material.color.setHex(0x3a3a3a); d.fill.material.color.setHex(0x111111); d.ring.material.opacity=.5; d.fill.material.opacity=.25; d.sp.visible=false; return; } d.sp.visible=true;
    d.ring.material.color.setHex(planted?0xff3b30:0xffc83a); d.fill.material.color.setHex(planted?0xff3b30:0xffc83a); d.sp.material.color.setHex(planted?0xff6a5a:0xffffff);
    d.ring.material.opacity=hot?.6+.4*Math.abs(Math.sin(time*6)):.75; d.fill.material.opacity=hot?.18+.12*Math.abs(Math.sin(time*6)):.1; }); }
function bombOnBack(){ for(let i=0;i<fighters.length;i++){ const F=fighters[i], want=!!F.hasBomb&&F.alive&&F.j;
  if(want&&(!F.bombMesh||F.bombMesh.parent!==F.j.spine)){ const g=new THREE.Group(); const b=new THREE.Mesh(new THREE.BoxGeometry(.3,.22,.12),new THREE.MeshStandardMaterial({color:0x6b6450,roughness:.8})); g.add(b);
    const led=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),new THREE.MeshBasicMaterial({color:0xff2010})); led.position.set(.09,.06,-.07); g.add(led); g.position.set(0,.12,-.3); F.j.spine.add(g); F.bombMesh=g; F.bombLed=led; }
  if(!want&&F.bombMesh){ if(F.bombMesh.parent) F.bombMesh.parent.remove(F.bombMesh); F.bombMesh=null; }
  if(F.bombLed) F.bombLed.visible=Math.sin(time*7+i)>0; } }
function liveCenterBar(){ let el=document.getElementById('lvbar'); if(!el){ el=document.createElement('div'); el.id='lvbar'; el.style.cssText='position:fixed;left:50%;top:62%;transform:translateX(-50%);width:320px;display:none;z-index:6;text-align:center;font:800 13px system-ui,sans-serif;letter-spacing:.14em;color:#fff;text-shadow:0 1px 4px #000;pointer-events:none'; el.innerHTML='<div class="l"></div><div style="margin-top:6px;height:10px;border-radius:6px;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.25);overflow:hidden"><i style="display:block;height:100%;width:0;background:#ffc83a"></i></div>'; document.body.appendChild(el); LIVE.barL=el.querySelector('.l'); LIVE.barI=el.querySelector('i'); }
  const me=fighters[0]; let lab='', f=0, col='#ffc83a';
  if(R.phase==='play'&&BOMB.holder===0&&BOMB.state==='carried'&&BOMB.prog>0){ lab=ICO.bomb+' PLANTANDO A BOMBA'; f=BOMB.prog/PLANT_T; }
  else if(R.phase==='play'&&C4.on&&C4.state==='armed'&&C4.by===me&&C4.prog>0){ lab='DESARMANDO A BOMBA'+(typeof APG!=='undefined'&&APG.on?' · <small>K: CORTAR O FIO (50% EXPLODE)</small>':''); f=C4.prog/(me.items&&me.items.kit?DEF_KIT:DEF_LIVE); col='#46a8ff'; }
  if(!lab){ el.style.display='none'; return; } if(!LIVE.barL||!LIVE.barI) return; el.style.display='block'; if(LIVE.barL.innerHTML!==lab) LIVE.barL.innerHTML=lab; LIVE.barI.style.width=Math.round(Math.min(1,f)*100)+'%'; LIVE.barI.style.background=col; }
/* aviso de tecla: um só lugar, grande, perto do centro, com o anel enchendo enquanto segura */
function keyPrompt(){ let el=LIVE.kp; if(!el){ el=LIVE.kp=document.createElement('div'); el.id='kp'; el.style.cssText='position:fixed;left:50%;bottom:7%;transform:translateX(-50%);z-index:6;display:none;align-items:center;gap:13px;pointer-events:none;font:700 16px Inter,"Segoe UI",system-ui,sans-serif;color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.85)'; el.innerHTML='<div class="r" style="width:52px;height:52px;border-radius:50%;display:grid;place-items:center"><div class="c" style="width:42px;height:42px;border-radius:50%;background:#0d1c30;display:grid;place-items:center;font-weight:900;font-size:19px;text-shadow:none"></div></div><div class="t"></div>'; document.body.appendChild(el); LIVE.kpR=el.querySelector('.r'); LIVE.kpC=el.querySelector('.c'); LIVE.kpT=el.querySelector('.t'); }
  const p=R.phase==='play'&&!LIVE.board&&!LIVE.panel&&!HNG.on?LIVE.ePrompt:''; if(!p||(LIVE.mode[0]==='aviao'&&player.landState)){ if(el._on){ el._on=false; el.style.display='none'; } return; } if(!el._on){ el._on=true; el.style.display='flex'; }
  const lo=LIVE.mode[0]==='aviao'||LIVE.mode[0]==='passageiro'?'104px':'7%'; if(el._lo!==lo){ el._lo=lo; el.style.bottom=lo; }
  if(el._p!==p){ el._p=p; const m=/(?:Segure|Aperte) <b>([^<]+)<\/b>(?: parado)?(?: para)? ?/.exec(p); let k=m?m[1]:'', t=m?p.replace(m[0],''):p; t=t.charAt(0).toUpperCase()+t.slice(1); if(LIVE.kpC) LIVE.kpC.textContent=k; if(LIVE.kpR) LIVE.kpR.style.display=k?'grid':'none'; if(LIVE.kpT) LIVE.kpT.innerHTML=t+(m&&m[0].indexOf('Segure')===0?'<div style="font-size:12px;font-weight:600;opacity:.75">segure</div>':''); }
  const f=clamp(LIVE.jHold>0?LIVE.jHold/.6:LIVE.eHold>0?LIVE.eHold/(LIVE.eNeed||1):0,0,1); if(LIVE.kpR) LIVE.kpR.style.background='conic-gradient(#ffc53d '+(f*360).toFixed(0)+'deg,rgba(255,255,255,.28) 0)'; }
function liveSteps(){ let el=document.getElementById('lvsteps'); if(!el){ el=document.createElement('div'); el.id='lvsteps'; el.style.cssText='position:fixed;right:14px;top:200px;z-index:5;font:600 11.5px system-ui,sans-serif;color:#e9eef5;background:rgba(8,12,20,.55);border:1px solid rgba(255,255,255,.12);border-radius:10px;padding:8px 12px;line-height:1.7;pointer-events:none;max-width:240px'; document.body.appendChild(el); }
  if(R.stage!=='live'||R.phase!=='play'||LIVE.auto){ el.style.display='none'; return; } el.style.display='block';
  const T=player.team==='A', m=LIVE.mode[0], mine=BOMB.holder===0&&BOMB.state==='carried', armed=C4.on&&C4.state==='armed';
  const gnd=m==='aviao'&&GSTATES[player.landState], pre=LIVE.start!=='navio'?[]:LIVE.veh[0]==='gun'?[['Escolha a função no PAINEL (tela ao lado da torre)',LIVE.panelSeen||m!=='navio'],['Sente no banco do artilheiro (segure E)',m!=='navio'],['Atire com o mouse enquanto o piloto voa',m!=='navio'&&m!=='passageiro']]:LIVE.veh[0]==='heli'?[['Escolha a função e compre no PAINEL',LIVE.panelSeen||m!=='navio'],['Entre no helicóptero (segure E)',m!=='navio'],['Espere o rotor e suba (ESPAÇO)',m!=='navio'&&!(m==='heli'&&helis[0].landed&&helis[0].fromDeck&&cityDist(helis[0].pos)>CITY_R)]]:[['Escolha a função e compre no PAINEL',LIVE.panelSeen||m!=='navio'],['Entre no avião (segure E)',m!=='navio'],['Ligue o motor (segure E) e espere aquecer',m!=='navio'&&!(gnd&&(player.landState==='cold'||player.landState==='warm'))],['Acelere (R), solte o freio (ESPAÇO) e puxe (W)',m!=='navio'&&!gnd]];
  const st=T?[...pre,['Voe até a cidade',m!=='navio'&&m!=='aviao'],[m==='saltando'?'Desça na cidade (ESPAÇO abre o paraquedas)':'Salte (segure J)',m==='chao'||m==='heli'||(armed&&m!=='saltando')],[mine||armed?'Plante no ponto A, B ou C (segure E)':'Proteja quem leva a bomba',armed],['Defenda a bomba até explodir',false]]
    :[...pre,['Derrube quem leva a bomba',BOMB.state!=='carried'||LIVE.mode[BOMB.holder]!=='aviao'],[m==='saltando'?'Desça na cidade (ESPAÇO abre o paraquedas)':'Salte (segure J)',m==='chao'||m==='heli'],[armed?'Desarme a bomba (segure E)':'Impeça o plantio nos pontos A e B',false]];
  let cur=st.findIndex(x=>!x[1]); if(m==='morto') cur=-1;
  if(LIVE.board||R.round>2||cur<0){ el.style.display='none'; return; }
  const html='<div style="color:#ffc83a;font-size:11px;margin-bottom:2px">Passo '+(cur+1)+' de '+st.length+'</div>'+st.map((x,k)=>k<cur||k>cur+1?'':'<div style="opacity:'+(x[1]?'.45':k===cur?'1':'.7')+';'+(k===cur?'color:#fff;font-weight:800':'')+'">'+(x[1]?'✓ ':k===cur?'▸ ':'· ')+x[0]+'</div>').join('');
  if(el._h!==html){ el._h=html; el.innerHTML=html; } }

/* ---------- painel de missão no convés: a loja fica num terminal ao lado da torre ---------- */
const TERM_L={x:12.6,z:30};
function textSprite(txt,col,w){ const c=document.createElement('canvas'); c.width=256; c.height=64; const g=c.getContext('2d'); g.fillStyle='rgba(8,14,22,.78)'; g.fillRect(0,0,256,64); g.strokeStyle=col; g.lineWidth=4; g.strokeRect(2,2,252,60); g.fillStyle=col; g.font='bold 30px Arial'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(txt,128,34);
  const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false})); sp.scale.set(w||7,(w||7)/4,1); return sp; }
function buildTerminals(){ if(LIVE.terms) return; LIVE.terms={};
  for(const t in BASES){ const B=BASES[t], g=new THREE.Group(); g.position.set(TERM_L.x,12.2,TERM_L.z);
    const dk=new THREE.MeshStandardMaterial({color:0x30363e,roughness:.6,metalness:.5});
    const base=new THREE.Mesh(new THREE.BoxGeometry(1.4,2.6,3.6),dk); base.position.set(.3,1.3,0); base.castShadow=true; g.add(base);
    // tela holográfica (combina com o painel de compra novo). Antes era FrontSide, então de um lado você só via a
    // moldura escura por trás — parecia "tela apagada". Agora é DoubleSide e bem mais viva, visível dos dois lados.
    const c=document.createElement('canvas'); c.width=320; c.height=200; const x=c.getContext('2d'); const gr=x.createLinearGradient(0,0,0,200); gr.addColorStop(0,'#0a2a3a'); gr.addColorStop(1,'#04121c'); x.fillStyle=gr; x.fillRect(0,0,320,200);
    x.strokeStyle='rgba(91,230,255,.5)'; for(let yy=0;yy<200;yy+=4){ x.beginPath(); x.moveTo(0,yy); x.lineTo(320,yy); x.globalAlpha=.06; x.stroke(); } x.globalAlpha=1; // scanlines
    x.strokeStyle='#5be6ff'; x.lineWidth=4; x.strokeRect(6,6,308,188); // borda ciano
    x.fillStyle='#8fefff'; x.font='bold 40px Arial'; x.textAlign='center'; x.shadowColor='#5be6ff'; x.shadowBlur=14; x.fillText('$ PAINEL',160,56); x.shadowBlur=0;
    x.fillStyle='#bfeaff'; x.font='bold 17px Arial'; x.fillText('SEGURE  E  PARA ABRIR',160,88);
    x.font='15px Arial'; x.fillStyle='#cfe9ff'; ['▸ SOLDADO · AVIÃO · HELICÓPTERO','▸ armas · coletes · melhorias'].forEach((l,k)=>x.fillText(l,160,122+k*24)); x.fillStyle='#ffc83a'; x.fillRect(80,166,160,5);
    const tx=new THREE.CanvasTexture(c); tx.encoding=THREE.sRGBEncoding;
    const scrM=new THREE.MeshBasicMaterial({map:tx,side:THREE.DoubleSide});
    const scr=new THREE.Mesh(new THREE.PlaneGeometry(3.2,2),scrM); scr.position.set(-.42,2.7,0); scr.rotation.y=-Math.PI/2; scr.rotation.x=0; g.add(scr);
    // segunda tela na face oposta: a base/moldura tapavam a tela de um dos lados, então quem chegava pelo convés
    // só via a caixa preta ("tela apagada"). Agora dá pra ler o painel dos dois lados.
    const scr2=new THREE.Mesh(new THREE.PlaneGeometry(3.2,2),scrM); scr2.position.set(-.04,2.7,0); scr2.rotation.y=Math.PI/2; g.add(scr2);
    const fr=new THREE.Mesh(new THREE.BoxGeometry(.3,2.3,3.5),dk); fr.position.set(-.25,2.7,0); g.add(fr);
    const sp=textSprite('$ PAINEL','#ffc83a',6); sp.position.set(-.4,5.6,0); g.add(sp);
    B.g.add(g); g.updateMatrixWorld(true); LIVE.terms[t]={g,sp,w:g.localToWorld(new V3(-1.2,0,0))}; } }
function termNear(F){ const T=LIVE.terms&&LIVE.terms[F.team]; if(!T) return 1e9; return Math.hypot(T.w.x-F.pos.x,T.w.z-F.pos.z); }
function openPanel(){ if(LIVE.panel) return; LIVE.panel=true; LIVE.panelSeen=true; unlockMouse(); hangarOpen(false); sfx.buy&&sfx.buy(); }
function closePanel(){ if(!LIVE.panel) return; LIVE.panel=false; hangarClose(); }
function termTick(){ if(!LIVE.terms) return; for(const t in LIVE.terms){ const T=LIVE.terms[t]; T.sp.visible=R.stage==='live'&&t===player.team&&LIVE.mode[0]==='navio'&&!LIVE.auto; if(T.sp.visible) T.sp.position.y=5.6+Math.sin(time*2.4)*.25; } }
/* ---------- guardas da cidade: polícia local parada nos pontos, atira só em terrorista (dano baixo) ---------- */
const GUARDS=[]; const _gv1=new V3(), _gv2=new V3();
function guardPosts(){ const out=[];
  SITES.forEach((st,k)=>{ const sp=sitePos(st);
    const angs=[0.3,2.4,4.4,1.4]; let n=0;
    for(const a0 of angs){ if(n>=(APG.on?1:3)) break; for(let tr=0;tr<10;tr++){ const a=a0+tr*.35, r=44+tr*3, x=sp.x+Math.cos(a)*r, z=sp.z+Math.sin(a)*r;
      if(!APG.on&&Math.hypot(x-CITY.x,z-CITY.z)>232) continue; const gy=mGroundY(x,z,ZY(x)+3);
      if(COL.some(o=>!(o.house&&!o.house.alive)&&o.y1>gy+1.5&&Math.abs(x-o.x)<o.hx+3&&Math.abs(z-o.z)<o.hz+3)) continue;
      out.push({x,z}); n++; break; } } });
  // dois na rua principal, entre os pontos
  (APG.on?[]:[[-20,10],[30,-12]]).forEach(q=>{ const x=CITY.x+q[0], z=CITY.z+q[1]; out.push({x,z}); });
  return out; }
function spawnGuards(){ const posts=guardPosts();
  while(GUARDS.length<posts.length){ const g=new Fighter('GUARDA',false,'D'); g.guard=true; GUARDS.push(g); }
  GUARDS.forEach((g,k)=>{ const P=posts[k]; if(!P){ g.alive=false; g.g.visible=false; return; }
    g.team='D'; g.weapon=k%3===2?'smg':'fuzil'; g.items={armor:true}; const sp=sitePos(SITES[k<3?0:k<6?1:0]);
    g.spawn(P.x,P.z,Math.atan2(sp.x-P.x,sp.z-P.z)+Math.PI); if(P.top){ g.pos.y=mGroundY(P.x,P.z,ZY(P.x)+80); }
    g.hp=70; g.post=new V3(P.x,g.pos.y,P.z); g.gai={t:rand(0,.3),tgt:null,seeT:0,bt:0,fire:false,err:new V3(),scan:rand(0,6)}; }); }
function guardAI(g,dt){ const A=g.gai; g.in.x=0; g.in.z=0; g.in.walk=true; g.in.crouch=false; g.trig=false; g.defusing=false;
  if(R.phase!=='play'||!g.alive) return;
  A.t-=dt; if(A.t<=0){ A.t=g._culled?.7:.3; let best=null,bd=1e9; g.eye(_gv1);
    for(let i=0;i<fighters.length;i++){ const e=fighters[i]; if(!e.alive||e.team!=='A'||e.jumping||e.deck||!e.spawned) continue; const d=e.pos.distanceTo(g.pos); if(d>125||d>=bd) continue; if(!losClear(_gv1,_gv2.set(e.pos.x,e.pos.y+EYE*.75,e.pos.z))) continue; best=e; bd=d; }
    for(const h of helis){ if(!h.alive||h.team!=='A') continue; const d=h.pos.distanceTo(g.pos); if(d<230&&d<bd&&losClear(_gv1,h.pos)){ best=h; bd=d; } }
    if(best!==A.tgt){ A.tgt=best; A.seeT=0; A.err.set(rand(-1,1),rand(-.4,1),rand(-1,1)).multiplyScalar(3); } }
  const e=A.tgt&&A.tgt.alive?A.tgt:null;
  if(e){ A.seeT+=dt; const tp=e.j?_gv2.set(e.pos.x,e.pos.y+EYE*.72,e.pos.z):_gv2.copy(e.pos); tp.addScaledVector(A.err,Math.max(.35,1.6-A.seeT*.5)*(1+e.pos.distanceTo(g.pos)/80));
    g.eye(_gv1); const wy=Math.atan2(tp.x-_gv1.x,tp.z-_gv1.z), wp=Math.atan2(tp.y-_gv1.y,Math.hypot(tp.x-_gv1.x,tp.z-_gv1.z));
    g.yaw+=clamp(angTo(wy-g.yaw),-4*dt,4*dt); g.pitch+=(wp-g.pitch)*Math.min(1,dt*5);
    A.bt-=dt; if(A.bt<=0){ A.fire=!A.fire; A.bt=A.fire?rand(.5,1):rand(1,2); }
    if(A.seeT>.8&&A.fire&&Math.abs(angTo(wy-g.yaw))<.25) g.trig=true; g.in.crouch=A.seeT>1.5&&!e.rotor; return; }
  // sem alvo: volta pro posto e vigia
  const dp=Math.hypot(g.post.x-g.pos.x,g.post.z-g.pos.z);
  if(dp>3){ const wy=Math.atan2(g.post.x-g.pos.x,g.post.z-g.pos.z); g.yaw+=clamp(angTo(wy-g.yaw),-5*dt,5*dt); g.in.z=1; }
  else { A.scan+=dt*.35; g.yaw+=Math.sin(A.scan)*.6*dt; g.pitch*=.95; } }
function guardsUpdate(dt){ if(R.stage!=='live') { GUARDS.forEach(g=>{ if(g.g.visible){ g.alive=false; g.g.visible=false; if(g.cshadow) g.cshadow.visible=false; } }); return; }
  for(const g of GUARDS){ if(!g.spawned||!g.j) continue; if(g.alive){ guardAI(g,dt); if(g.trig&&R.phase==='play'){ const a=g.ammo[g.weapon]; if(a&&a.mag<=0){ a.res=Math.max(a.res,60); g.reload(); } else g.shoot(); } } g.update(dt); } }
function liveFoes(f){ return f.team==='A'?GUARDS:[]; }
/* ---------- tripulação 5×5: caça de assalto (1 lugar), biplace (piloto + artilheiro), helicóptero (piloto + artilheiro) ---------- */
const ROLES=['assalto','biplace','bi_art','heli','assalto','heli','biplace','bi_art','assalto','heli']; // por time: 3 caças de assalto, 2 biplaces com piloto E artilheiro, 3 helicópteros
const ROLE_INFO={
  assalto:{nm:'PILOTO DO CAÇA DE ASSALTO',veh:'aviao',txt:'Vai sozinho no avião mais rápido e que mais bate. Bom para levar a bomba e caçar.'},
  biplace:{nm:'PILOTO DO BIPLACE',veh:'aviao',txt:'Avião mais lento e mais resistente. Atrás vai um artilheiro cobrindo a sua cauda.'},
  bi_art:{nm:'ARTILHEIRO DO BIPLACE',veh:'gun',host:'biplace',txt:'Banco de trás do biplace: metralhadora que gira para todo lado (menos para a frente).'},
  heli:{nm:'PILOTO DO HELICÓPTERO',veh:'heli',txt:'Sobe direto do heliponto, para no ar e derruba casas, guardas e soldados.'},
  heli_art:{nm:'ARTILHEIRO DO HELICÓPTERO',veh:'gun',host:'heli',txt:'Na porta do helicóptero com a metralhadora pesada: limpa o chão e espanta avião.'}};
const GUNW={range:650,dmg:16,spread:0,see:300};
function liveRoles(){ LIVE.role=[]; LIVE.veh=[]; LIVE.host=[]; LIVE.gun=[];
  ['A','D'].forEach(t=>{ const idx=[]; planes.forEach((p,i)=>{ if(p.team===t) idx.push(i); }); idx.sort((x,y)=>x===0?-1:y===0?1:0);
    const free=ROLES.slice(); if(idx[0]===0&&!LIVE.auto){ const w=LIVE.wantRole||'assalto'; LIVE.role[0]=w; const k=free.indexOf(w); free.splice(k>=0?k:free.lastIndexOf('assalto'),1); }
    idx.forEach(i=>{ if(!LIVE.role[i]) LIVE.role[i]=free.shift()||'assalto'; });
    pairCrews(idx); }); }
/* cada artilheiro ganha um veículo só dele: ninguém divide o banco de trás. Sem veículo livre, vira piloto de assalto */
function pairCrews(idx){ const used=new Set(), ord=idx.slice().sort((a,b)=>a===0?-1:b===0?1:0); ord.forEach(i=>{ const inf=ROLE_INFO[LIVE.role[i]]; LIVE.veh[i]=inf.veh; LIVE.host[i]=undefined; if(!inf.host) return; const j=idx.find(q=>LIVE.role[q]===inf.host&&!used.has(q)); if(j===undefined){ LIVE.role[i]='assalto'; LIVE.veh[i]='aviao'; } else { used.add(j); LIVE.host[i]=j; } }); }
function crewOf(j){ const c=[]; for(let i=0;i<planes.length;i++) if(LIVE.host[i]===j&&LIVE.veh[i]==='gun') c.push(i); return c; }
function hostBody(i){ const j=LIVE.host[i]; if(j===undefined) return null; return LIVE.veh[j]==='heli'?helis[j]:planes[j]; }
function tunePlane(i){ const p=planes[i], r=LIVE.role[i]; if(r==='assalto'){ p.spdMul*=1.12; p.dmgMul=1.3; } else if(r==='biplace'){ p.spdMul*=.88; p.dmgMul=1; for(const k in p.parts){ const q=p.parts[k]; q.max*=1.3; q.hp=q.max; } } else p.dmgMul=1; if(p.items&&p.items.guns) p.dmgMul*=1.25; }
function roleCls(i){ const r=LIVE.role[i]; if(r==='assalto') planes[i].cls='assalto'; else if(r==='biplace') planes[i].cls='defesa'; }
/* troca de função no painel, só enquanto o time inteiro ainda está no convés */
function switchRole(r){ const T=player.team, idx=[]; planes.forEach((p,i)=>{ if(p.team===T) idx.push(i); });
  if(idx.some(i=>LIVE.mode[i]!=='navio')){ alertMsg('ALGUÉM DO SEU TIME JÁ SAIU — A TROCA VALE NO PRÓXIMO ROUND'); return; }
  LIVE.wantRole=r; const other=idx.find(i=>LIVE.role[i]===r), mine=LIVE.role[0]; if(other!==undefined&&other!==0) LIVE.role[other]=mine; LIVE.role[0]=r;
  pairCrews(idx);
  idx.forEach(i=>{ planes[i].alive=false; planes[i].root.visible=false; planes[i].parkPos=null; helis[i].alive=false; helis[i].root.visible=false; helis[i].deckPos=null; });
  idx.forEach(i=>parkByRole(i)); }
function parkByRole(i){ const r=LIVE.role[i], t=planes[i].team;
  if(r==='assalto'||r==='biplace'){ roleCls(i);
    let k=0; for(let j=0;j<i;j++){ if(planes[j].team!==t) continue; const rj=LIVE.role[j]; if(rj==='assalto'||rj==='biplace') k++; } // slot único entre os aviões do time
    parkPlane(i,k,PARK.length); }
  else if(r==='heli'){ let k=0; for(let j=0;j<i;j++){ if(planes[j].team===t&&LIVE.role[j]==='heli') k++; } parkDeckHeli(i,k); } }
/* artilheiro: entra no veículo do piloto e fica atirando */
function seatGunner(i,quiet){ const F=fighters[i]; endJumpFx(F); F.jumping=null; F.alive=false; F.spawned=false; F.deck=null; F.g.visible=false; if(F.cshadow) F.cshadow.visible=false;
  const V=hostBody(i), fv=V?new V3(0,0,-1).applyQuaternion(V.q):new V3(0,0,1); LIVE.gun[i]={yaw:Math.atan2(-fv.x,-fv.z),pitch:0,bt:0,fire:false,cd:0,tgt:null,t:0};
  if(i===0&&!quiet&&!LIVE.auto) alertMsg('VOCÊ É O ARTILHEIRO — <b>MOUSE</b> mira · <b>CLIQUE</b> atira · <b>J</b> salta'); }
function crewLeave(j,m,o){ // o piloto saiu do veículo: quem está atrás sai junto
  for(const g of crewOf(j)){ if(LIVE.mode[g]!=='passageiro') continue; const V=LIVE.veh[j]==='heli'?helis[j]:planes[j];
    if(m==='morto') setMode(g,'morto',{why:'caiu junto'});
    else if(m==='chao'){ const p=(o&&o.pos?o.pos.clone():V.pos.clone()); p.x+=rand(-6,6); p.z+=rand(-6,6); setMode(g,'chao',{pos:clampCity(p),why:'desceu junto'}); }
    else if(m==='saltando'){ const p=V.pos.clone(); p.y+=3; p.x+=rand(-4,4); p.z+=rand(-4,4); setMode(g,'saltando',{pos:p,vel:V.vel.clone(),why:'saltou junto'}); } } }
const _gw1=new V3(), _gw2=new V3(), _gw3=new V3();
function gunOrigin(V,out){ const sc=V.root.scale.x; return out.copy(V.pos).add(_gw3.set(0,(V instanceof Heli?.4:1.6)*sc,0)); }
function gunShot(i,V,o,dir,player){
  // ar: aviões e helicópteros inimigos no caminho do tiro
  let best=GUNW.range, hit=null; const end=_gw2.copy(o).addScaledVector(dir,GUNW.range);
  for(const t of ALLU){ if(!t.alive||t.team===V.team||t===V||t.landState) continue; const c=t.center?t.center(_gw1):_gw1.copy(t.pos); const r=(t instanceof Heli?6:5)*t.root.scale.x*(player?1.4:1);
    if(segDist(c,o,end)>r) continue; const along=_gw3.subVectors(c,o).dot(dir); if(along>0&&along<best){ best=along; hit=t; } }
  if(hit){ const ks=Object.keys(hit.parts).filter(k=>hit.parts[k].alive); const part=hit.parts[pick(ks)]; const e=o.clone().addScaledVector(dir,best);
    hit.hit(part,(player?11:7)*(hit.isPlayer?.5:1),V,e); tracer(o.clone(),e); for(let k=0;k<4;k++) pSpark(e.x,e.y,e.z,22); if(player) hitMark&&hitMark(false); return; }
  fireRay(V,o.clone(),dir.clone(),GUNW); }
function gunnerUpdate(i,dt){ const G=LIVE.gun[i]; if(!G) return; const V=hostBody(i); if(!V||!V.alive) return;
  const flying=!(V.landState)&&!(V instanceof Heli&&V.landed&&V.fromDeck&&cityDist(V.pos)>CITY_R); if(!flying||R.phase!=='play') return;
  const o=gunOrigin(V,new V3()), me=i===0&&!LIVE.auto, fwd=_gw1.set(0,0,-1).applyQuaternion(V.q);
  G.cd-=dt;
  if(me){ if(mouse.down&&G.cd<=0){ G.cd=.085; const d=new V3(Math.sin(G.yaw)*Math.cos(G.pitch),Math.sin(G.pitch),Math.cos(G.yaw)*Math.cos(G.pitch));
      if(V instanceof Plane&&d.dot(fwd)>.92){ return; } d.x+=rand(-.012,.012); d.y+=rand(-.012,.012); d.z+=rand(-.012,.012); d.normalize(); gunShot(i,V,o,d,true); sfx.gun&&sfx.gun(V.pos); } return; }
  G.t-=dt; if(G.t<=0){ G.t=.35; let best=null,bd=1e9; const heliGun=V instanceof Heli;
    for(const t of ALLU){ if(!t.alive||t.team===V.team||t.landState) continue; const d=t.pos.distanceTo(V.pos)*(heliGun?1.4:1); if(d<620&&d<bd){ bd=d; best=t; } }
    const grnd=fighters.concat(V.team==='A'?GUARDS:[]); for(const f of grnd){ if(!f.alive||f.team===V.team||!f.spawned||f.jumping||f.deck) continue; const d=f.pos.distanceTo(V.pos)*(heliGun?.8:1.6); if(d<420&&d<bd&&losClear(o,_gw2.set(f.pos.x,f.pos.y+EYE*.7,f.pos.z))){ bd=d; best=f; } }
    G.tgt=best; }
  const t=G.tgt; if(!t||!t.alive){ G.fire=false; return; }
  const tp=t.j?_gw2.set(t.pos.x,t.pos.y+EYE*.7,t.pos.z):_gw2.copy(t.pos); const dd=tp.distanceTo(o); if(t.vel&&!t.j) tp.addScaledVector(t.vel,dd/900);
  const d=_gw3.subVectors(tp,o).normalize(); if(V instanceof Plane&&d.dot(fwd)>.9) return;
  G.bt-=dt; if(G.bt<=0){ G.fire=!G.fire; G.bt=G.fire?rand(.7,1.4):rand(.5,1.2); }
  if(G.fire&&G.cd<=0){ G.cd=.11; const sp=.05; d.x+=rand(-sp,sp); d.y+=rand(-sp,sp); d.z+=rand(-sp,sp); d.normalize(); gunShot(i,V,o,d.clone(),false); } }
function gunCamera(dt){ const G=LIVE.gun[0], V=hostBody(0); if(!G||!V) return player.pos; const sc=V.root.scale.x;
  const d=_gw1.set(Math.sin(G.yaw)*Math.cos(G.pitch),Math.sin(G.pitch),Math.cos(G.yaw)*Math.cos(G.pitch));
  const want=_gw2.copy(V.pos).add(_gw3.set(0,4.5*sc,0)).addScaledVector(d,-15*sc);
  camera.position.lerp(want,1-Math.exp(-14*dt)); camera.lookAt(_gw3.copy(camera.position).addScaledVector(d,100)); camera.fov+=(66-camera.fov)*Math.min(1,4*dt);
  let x=document.getElementById('gunx'); if(!x){ x=document.createElement('div'); x.id='gunx'; x.style.cssText='position:fixed;left:50%;top:50%;width:26px;height:26px;margin:-13px 0 0 -13px;border:2px solid rgba(255,220,120,.9);border-radius:50%;z-index:5;pointer-events:none'; document.body.appendChild(x); }
  return V.pos; }
function gunMouse(dx,dy){ const G=LIVE.gun[0]; if(!G) return; G.yaw-=dx*.0024*(mouse.sens||1); G.pitch=clamp(G.pitch-dy*.0024*(mouse.sens||1)*(invert?-1:1),-1.2,1.1); }

/* ---------- boneco do artilheiro no banco de trás / na porta ---------- */
function gunnerMesh(team){ const tc=TEAMCOL[team]||TEAMCOL.A, g=new THREE.Group();
  const body=new THREE.Mesh(new THREE.BoxGeometry(.6,.62,.42),new THREE.MeshStandardMaterial({color:tc.body,roughness:.7})); body.position.y=.31; g.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),new THREE.MeshStandardMaterial({color:0xd9a77a,roughness:.8})); head.position.y=.78; g.add(head);
  const hel=new THREE.Mesh(new THREE.SphereGeometry(.23,10,6,0,Math.PI*2,0,Math.PI*.55),new THREE.MeshStandardMaterial({color:0x2a2f35,roughness:.6})); hel.position.y=.8; g.add(hel);
  const gun=new THREE.Group(); gun.position.y=.55; const bar=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1.5,8).rotateX(Math.PI/2),new THREE.MeshStandardMaterial({color:0x1f2226,metalness:.6,roughness:.4})); bar.position.z=-.75; gun.add(bar);
  const box=new THREE.Mesh(new THREE.BoxGeometry(.18,.2,.4),bar.material); gun.add(box); g.add(gun); g.userData.gun=gun; return g; }
function gunnerVisuals(){ for(let i=0;i<planes.length;i++){ const F=fighters[i]; const on=LIVE.mode[i]==='passageiro'; const V=on?hostBody(i):null;
    if(F.gunVis&&(!on||F.gunVis.parent!==(V&&V.root))){ if(F.gunVis.parent) F.gunVis.parent.remove(F.gunVis); F.gunVis=null; }
    if(on&&V&&V.root&&!F.gunVis){ const m=gunnerRobot(planes[i].team)||gunnerMesh(planes[i].team); if(V instanceof Heli){ m.position.set(1.32,-.55,.15); m.rotation.y=-Math.PI/2; } else { if(m.userData.bot) m.userData.bot.scale.multiplyScalar(RSEAT.s/1.62); m.position.set(0,RSEAT.y+.55,RSEAT.z); m.rotation.y=Math.PI; } V.root.add(m); F.gunVis=m; }
    if(F.gunVis&&LIVE.gun[i]){ const G=LIVE.gun[i], gn=F.gunVis.userData.gun; LV4.set(Math.sin(G.yaw)*Math.cos(G.pitch),Math.sin(G.pitch),Math.cos(G.yaw)*Math.cos(G.pitch));
      if(i!==0||LIVE.auto){ const t=G.tgt; if(t&&t.alive){ LV4.subVectors(t.pos,V.pos).normalize(); } }
      gn.getWorldPosition(LV2); LV2.add(LV4); gn.lookAt(LV2); gn.rotateY(Math.PI); if(F.gunVis.userData.arms){ const d=_gw3.set(0,0,-1).applyQuaternion(gn.quaternion), yw=Math.atan2(-d.x,-d.z); F.gunVis.userData.bot.rotation.y=Math.PI+yw; gn.position.set(-Math.sin(yw)*.30,.30,-Math.cos(yw)*.30); gunnerArms(F.gunVis); } } } }
function gunnerHud(){ if(LIVE.mode[0]!=='passageiro') return; const V=hostBody(0); if(!V) return; const j=LIVE.host[0];
  const alt=Math.max(0,V.pos.y-Math.max(0,terrainH(V.pos.x,V.pos.z))), hp=Math.round(hpFrac(V)*100);
  setH('stp','<div class="t">ARTILHEIRO · '+(V instanceof Heli?'HELICÓPTERO':'BIPLACE')+'</div><div class="hi"><b>PILOTO</b> '+planes[j].name+'<br><b>VEÍCULO</b> '+hp+'% · <b>ALT</b> '+Math.round(alt)+' m · <b>VEL</b> '+Math.round((V.speed||0)*3.6)+' km/h<br><b>CIDADE</b> '+Math.round(cityDist(V.pos))+' m'+(V.cruise?' · <b>CRUZEIRO</b>':'')+'<br><small>MOUSE mira · CLIQUE atira · J salta</small></div>');
  $('cross').style.display='none'; const xh=$('xhair'); if(xh) xh.style.display='none'; }
/* ================= ESTILO DESENHO: aviões e helicópteros de madeira, bonecos engraçados que soltam pum ================= */
let WOODT=null; const WOOD_C=new THREE.Color(0xc08a52), _wc=new THREE.Color();
// madeira de verniz "premium": alta resolução, grão longo e rico, estrias de verniz e nós — além de brilho que
// reflete o céu (envMap) pra dar sensação 3D/profissional em vez de madeira fosca tipo papelão.
function woodTex(){ if(WOODT) return WOODT; const N=512, c=document.createElement('canvas'); c.width=c.height=N; const g=c.getContext('2d');
  const R=Math.random; const PL=7, ph=N/PL;                          // 7 tábuas largas
  for(let k=0;k<PL;k++){ const y=k*ph;
    // base de cada tábua: gradiente vertical (mel claro → âmbar) com variação por tábua
    const t0=.5+(R()-.5)*.35, hue=28+R()*8; const topc='hsl('+hue+','+(55+R()*12)+'%,'+(60+R()*8)+'%)', botc='hsl('+(hue-4)+','+(58+R()*12)+'%,'+(44+R()*8)+'%)';
    const lg=g.createLinearGradient(0,y,0,y+ph); lg.addColorStop(0,topc); lg.addColorStop(t0,'hsl('+hue+',60%,54%)'); lg.addColorStop(1,botc); g.fillStyle=lg; g.fillRect(0,y,N,ph);
    // grão: muitas linhas longas, finas, de tons variados, acompanhando o comprimento
    for(let i=0;i<13;i++){ const dark=R()>.45; g.strokeStyle=dark?'rgba(78,46,20,'+(.10+R()*.20).toFixed(2)+')':'rgba(255,228,180,'+(.05+R()*.12).toFixed(2)+')'; g.lineWidth=.7+R()*2.2; g.beginPath(); let yy=y+R()*ph; g.moveTo(-4,yy); for(let x=0;x<=N+4;x+=18){ yy+=(R()-.5)*2.4; g.lineTo(x,yy); } g.stroke(); }
    // nós ocasionais com halo de grão em volta
    if(R()<.5){ const kx=R()*N, ky=y+ph*.3+R()*ph*.4, rr=3+R()*5; for(let h=4;h>0;h--){ g.strokeStyle='rgba(70,40,18,'+(.5/h).toFixed(2)+')'; g.lineWidth=1; g.beginPath(); g.ellipse(kx,ky,rr+h*2.2,(rr+h*2.2)*.6,0,0,7); g.stroke(); } g.fillStyle='rgba(55,30,14,.8)'; g.beginPath(); g.ellipse(kx,ky,rr,rr*.6,0,0,7); g.fill(); }
    // emenda entre tábuas (sulco escuro + brilho embaixo)
    g.fillStyle='rgba(45,25,10,.65)'; g.fillRect(0,y,N,2.5); g.fillStyle='rgba(255,236,196,.28)'; g.fillRect(0,y+2.5,N,1.3);
    // parafusos de latão nas pontas
    g.fillStyle='rgba(60,35,15,.7)'; [18,N-18].forEach(x=>{ g.beginPath(); g.arc(x,y+ph*.5,2.4,0,7); g.fill(); g.fillStyle='rgba(255,220,150,.6)'; g.beginPath(); g.arc(x-.7,y+ph*.5-.7,1,0,7); g.fill(); g.fillStyle='rgba(60,35,15,.7)'; });
  }
  // estrias longas de verniz (highlights suaves no sentido do comprimento) — leitura de superfície polida
  for(let i=0;i<28;i++){ g.strokeStyle='rgba(255,240,205,'+(.03+R()*.06).toFixed(2)+')'; g.lineWidth=1+R()*3; g.beginPath(); let yy=R()*N; g.moveTo(0,yy); for(let x=0;x<=N;x+=28){ yy+=(R()-.5)*3; g.lineTo(x,yy); } g.stroke(); }
  WOODT=new THREE.CanvasTexture(c); WOODT.wrapS=WOODT.wrapT=THREE.RepeatWrapping; WOODT.encoding=THREE.sRGBEncoding; WOODT.anisotropy=8; return WOODT; }
function woodMat(m,keepMetal){ if(!m||!m.isMeshStandardMaterial||m.transparent||m.userData.wood) return; if(keepMetal&&m.metalness>.55) { m.color.lerp(_wc.set(0x3a2a1c),.5); m.userData.wood=true; return; }
  m.map=woodTex(); m.bumpMap=m.map; m.bumpScale=.5; m.metalness=.14; m.roughness=.52; m.envMapIntensity=1.15; m.color.lerp(WOOD_C,.42); m.userData.wood=true; m.needsUpdate=true; }
function woodParts(parts){ for(const k in parts){ const p=parts[k]; (p.mats||[]).forEach(e=>{ if(e.m.transparent) return; woodMat(e.m,!e.dark); e.base=e.m.color.clone(); e.panel=null; }); } }
function woodRoot(root){ const share=new Map(); root.traverse(o=>{ if(!o.isMesh||Array.isArray(o.material)) return; woodMat(o.material,true); const m=o.material; if(m.transparent||!m.isMeshStandardMaterial) return; const key=m.color.getHexString().slice(0,4)+(m.map?m.map.uuid:'-'); const s=share.get(key); if(!s) share.set(key,m); else o.material=s; }); }
/* pum: nuvenzinha verde atrás do boneco + barulhinho */
const FART0=[.55,.75,.25], FART1=[.35,.45,.15];
function fartSfx(pos,big){ if(!AC||muted) return; const a=Math.min(.35,att(pos)*(big?1.6:1.1)); if(a<.01) return; const t0=AC.currentTime, n=big?5:3;
  for(let k=0;k<n;k++){ const o=AC.createOscillator(), gn=AC.createGain(); o.type='sawtooth'; const f=rand(70,120)*(big?.8:1); o.frequency.setValueAtTime(f,t0+k*.07); o.frequency.linearRampToValueAtTime(f*rand(.6,1.4),t0+k*.07+.09);
    gn.gain.setValueAtTime(0,t0+k*.07); gn.gain.linearRampToValueAtTime(a*(1-k/n*.5),t0+k*.07+.015); gn.gain.linearRampToValueAtTime(0,t0+k*.07+.1); o.connect(gn); gn.connect(AC.destination); o.start(t0+k*.07); o.stop(t0+k*.07+.12); } }
function fart(F,big){ if(!F.j) return; F.j.hips.localToWorld(_gw1.set(0,0,-.22)); for(let k=0;k<(big?14:7);k++) smokeS.add(_gw1.x,_gw1.y,_gw1.z,rand(-2,2)-Math.sin(F.yaw)*3,rand(.5,2.5),rand(-2,2)-Math.cos(F.yaw)*3,rand(.8,1.6),big?3.2:2,big?6:4,FART0,FART1,.55,1,.6);
  fartSfx(F.pos,big); F.fartT=rand(5,12); if(F===fighters[0]&&!LIVE.auto&&Math.random()<.25) popup(pick(['PRRRT!','PFFF...','OPS!','PUM!']),_gw1.clone().setY(_gw1.y+3)); }
function cartoonTick(dt){ const L=fighters.concat(GUARDS); for(const F of L){ if(!F.alive||!F.spawned||F.jumping||!F.j) continue;
  // a piadinha do "peido" sintetizado (som estridente tipo serrote + nuvem verde) enquanto corre foi removida:
  // num personagem robô isso soa como "um barulho esquisito tipo de robô", sem contexto nenhum — era exatamente
  // o barulho irritante que o Daniel reportou. fart()/fartSfx() ficam definidas mas sem nada mais chamando elas.
  const spd=Math.hypot(F.vel.x,F.vel.z);
  squashTick(F,1/60);
  // corrida engraçada: inclina para frente e balança
  if(F.dog){ if(F.g.rotation.order!=='YXZ') F.g.rotation.order='YXZ'; F.g.rotation.x=Math.min(1,spd/RUN)*.12; }
  if(F.tail) F.tail.rotation.y=Math.sin(time*(spd>2?16:7)+F.pos.x)*(spd>2?.7:.4);
  if(F.limp){ F.g.rotation.z=Math.sin(time*9)*.09*Math.min(1,spd/RUN); } else F.g.rotation.z*=.9; } }

/* ---------- desempenho: gente longe some, sombra real só para quem está perto ---------- */
let perfT=0;
function perfTick(dt){ perfT-=dt; if(perfT>0) return; perfT=.25; const cp=camera.position, L=fighters.concat(civs,GUARDS);
  for(const F of L){ if(!F.g) continue; const d2=F.pos.distanceToSquared(cp), far=d2>430*430&&F!==fighters[0];
    if(far&&F.g.visible){ F.g.visible=false; F._culled=true; } else if(!far&&F._culled){ F._culled=false; if(F.alive||F.spawned) F.g.visible=true; }
    if(F._shG!==F.g){ F._shG=F.g; F._sh=undefined; }
    const want=F===fighters[0]||d2<95*95; if(F._sh!==want){ F._sh=want; F.g.traverse(o=>{ if(o.isMesh) o.castShadow=want; }); } } }

/* ---------- jornada da missão: o que você já fez neste round, mostrado no fim ---------- */
function journeyTick(){ const J=LIVE.jour||(LIVE.jour={}), m=LIVE.mode[0]; if(LIVE.auto||R.phase!=='play') return;
  if(LIVE.panelSeen) J.painel=true; if(m&&m!=='navio'&&m!=='morto') J.embarcou=true;
  const b=personAlive(0)?bodyOf(0):null;
  if(b&&b.pos&&(m==='aviao'&&!player.landState||m==='heli'&&!helis[0].landed||m==='passageiro'&&!hostOnDeck(0)||m==='saltando')) J.decolou=true;
  if(b&&b.pos&&cityDist(b.pos)<CITY_R+60) J.cidade=true; if(m==='chao') J.chao=true;
  // zona de salto: aviso uma vez por round
  if((m==='aviao'&&!player.landState||m==='passageiro')&&b&&cityDist(b.pos)<750&&!J.avisoSalto){ J.avisoSalto=true; alertMsg('<span class="bigcall">ZONA DE SALTO</span><br>segure <b>J</b> para saltar sobre a cidade'); }
  // marcador da cidade enquanto voa longe
  if(!LIVE.cityMk) LIVE.cityMk=mkMarker('obj','<div class="ring"></div><div class="arr">➤</div><div class="lab"></div>');
  const air=b&&b.pos&&(m==='aviao'||m==='heli'||m==='passageiro')&&cityDist(b.pos)>1100;
  if(air){ const cp=LV3.set(CITY.x,CITY.y+40,CITY.z), spd=Math.max(20,b.speed||Math.hypot(b.vel.x,b.vel.z)||40); placeEl(LIVE.cityMk,cp,'CIDADE · '+(cityDist(b.pos)/1000).toFixed(1)+' km · ~'+Math.round(cityDist(b.pos)/spd)+' s',true); } else LIVE.cityMk.style.display='none'; }
function journeyHtml(){ const J=LIVE.jour||{}, T=player.team==='A', me=fighters[0];
  const it=[['Escolheu e comprou no painel',J.painel],['Embarcou',J.embarcou],['Saiu do navio',J.decolou],['Chegou na cidade',J.cidade],['Pisou no chão',J.chao]];
  if(T) it.push(['Plantou a bomba',J.plantou]); else it.push(['Desarmou a bomba',J.desarmou]);
  return '<div style="margin-top:10px;font:600 12px system-ui;opacity:.92;line-height:1.6">'+it.map(x=>(x[1]?'✓ ':'· ')+x[0]).join(' &nbsp; ')+'<br>Abates: <b>'+((me.kills||0)+(player.kills||0))+'</b> &nbsp; Dinheiro: <b>$'+player.money+'</b></div>'; }
/* ================= CACHORROS: no modo missão os soldados viram cães de desenho (corpo redondo, cabeção, orelha caída, rabo) ================= */
let TOON_GRAD=null; function toonGrad(){ if(TOON_GRAD) return TOON_GRAD; const d=new Uint8Array([96,96,96,255,118,118,118,255,182,182,182,255,255,255,255,255]); TOON_GRAD=new THREE.DataTexture(d,4,1,THREE.RGBAFormat); TOON_GRAD.minFilter=TOON_GRAD.magFilter=THREE.NearestFilter; TOON_GRAD.needsUpdate=true; return TOON_GRAD; }
const DOG_FUR=[[0xd9a15b,0xf3dcb2],[0x8a5a3b,0xd9b48a],[0xf1ede6,0xffffff],[0x3a3330,0xb9aea2],[0xe9d2a7,0xfff4dc],[0x9b9b9b,0xe2e2e2],[0xb5652f,0xf0c58e],[0x5c4033,0xa88b6e]];
const OUT_M=new THREE.MeshBasicMaterial({color:0x1b1410,side:THREE.BackSide});
function toonM(c){ return new THREE.MeshToonMaterial({color:c,gradientMap:toonGrad()}); }
const DOGG={};
function dogGeo(){ if(DOGG.s) return DOGG; DOGG.s=new THREE.SphereGeometry(1,20,14); DOGG.sl=new THREE.SphereGeometry(1,12,9); DOGG.cyl=new THREE.CylinderGeometry(1,1,1,16); DOGG.cone=new THREE.ConeGeometry(1,1,10); return DOGG; }
function dogify(F){ const j=F.j; if(!j) return; const G=dogGeo(); const r=Math.random;
  // tira o corpo humano (as juntas ficam: a animação e os acertos continuam iguais)
  const strip=o=>{ for(let k=o.children.length-1;k>=0;k--){ const c=o.children[k]; if(c.isMesh) o.remove(c); } };
  [j.hips,j.abd,j.spine,j.neck].forEach(strip); [j.aL,j.aR].forEach(a=>{ strip(a.sh); strip(a.el); strip(a.wr); strip(a.hd); }); [j.lL,j.lR].forEach(l=>{ Object.values(l).forEach(o=>{ if(o&&o.isObject3D) strip(o); }); });
  const fur=F.civ?DOG_FUR[(F.name||'').length%DOG_FUR.length]:DOG_FUR[Math.floor(r()*DOG_FUR.length)];
  const team=F.team==='A'?0xe2533d:F.team==='D'?0x3d7be2:F.guard?0x2f5fb8:[0x6cc070,0xe6b84a,0xb07fe0,0x48b6c9][Math.floor(r()*4)];
  const furM=toonM(fur[0]), lightM=toonM(fur[1]), vestM=toonM(team), darkM=toonM(0x2a2420), noseM=new THREE.MeshToonMaterial({color:0x1a1412,gradientMap:toonGrad()}), whiteM=new THREE.MeshBasicMaterial({color:0xffffff}), pawM=toonM(0x3b302a);
  const B=(geo,mat,parent,x,y,z,sx,sy,sz,out)=>{ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.scale.set(sx,sy,sz); m.castShadow=true; parent.add(m); if(out){ const o=new THREE.Mesh(geo,OUT_M); o.position.copy(m.position); o.scale.set(sx*1.07+.006,sy*1.07+.006,sz*1.07+.006); parent.add(o); } return m; };
  // quadril e barriga (short do time)
  B(G.s,vestM,j.hips,0,.0,0,.17,.12,.15,true);
  B(G.s,furM,j.abd,0,.02,0,.17,.14,.15);
  // peito: colete do time + barriga clara
  B(G.s,vestM,j.spine,0,.08,0,.2,.23,.17,true); B(G.s,lightM,j.spine,0,.05,.09,.12,.15,.1);
  if(F.team==='D'||F.guard){ B(G.cyl,toonM(0xf4d03f),j.spine,.09,.15,.15,.03,.012,.03).rotation.x=Math.PI/2; } // distintivo
  if(F.team==='A'&&!F.civ){ B(G.s,toonM(0x5a4a34),j.spine,0,.08,-.17,.15,.17,.08); } // mochila
  // cabeça: bola grande, focinho, nariz, olhos brilhando, orelhas caídas
  const hy=.17; B(G.s,furM,j.neck,0,hy,0,.2,.19,.19,true);
  B(G.s,lightM,j.neck,0,hy-.06,.13,.11,.085,.11,true); B(G.s,noseM,j.neck,0,hy-.03,.235,.042,.032,.035);
  B(G.sl,darkM,j.neck,0,hy-.115,.19,.045,.012,.02); // boquinha
  [-1,1].forEach(s=>{ B(G.s,noseM,j.neck,s*.075,hy+.03,.165,.032,.04,.02); B(G.sl,whiteM,j.neck,s*.07,hy+.045,.182,.011,.013,.008);
    const ear=B(G.s,F.civ&&r()<.3?lightM:darkM,j.neck,s*.165,hy+.04,-.01,.05,.12,.035,true); ear.rotation.z=s*.45; ear.rotation.x=.15;
    B(G.sl,darkM,j.neck,s*.075,hy+.095,.16,.035,.008,.012).rotation.z=-s*.25; });
  // chapéu: CT boné de polícia, TR bandana
  if(F.team==='D'||F.guard){ B(G.cyl,toonM(0x1f3e7a),j.neck,0,hy+.15,-.01,.17,.07,.17,true); B(G.cyl,noseM,j.neck,0,hy+.115,.09,.13,.012,.1); B(G.cyl,toonM(0xf4d03f),j.neck,0,hy+.17,.135,.025,.025,.006).rotation.x=Math.PI/2; }
  else if(F.team==='A'&&!F.civ){ B(G.s,vestM,j.neck,0,hy+.06,-.005,.205,.13,.2); B(G.s,vestM,j.neck,0,hy+.02,-.2,.05,.05,.07); }
  // braços e patas
  [j.aL,j.aR].forEach(a=>{ B(G.s,vestM,a.sh,0,-.03,0,.07,.08,.07); B(G.s,furM,a.sh,0,-.15,0,.055,.13,.055); B(G.s,furM,a.el,0,-.12,0,.05,.13,.05); B(G.s,lightM,a.hd,0,-.04,0,.06,.055,.06,true); });
  [j.lL,j.lR].forEach(l=>{ const hp=l.hp||l.hip||l.th; if(hp) B(G.s,vestM,hp,0,-.13,0,.08,.15,.08); if(l.kn) B(G.s,furM,l.kn,0,-.12,0,.06,.13,.06); if(l.an) B(G.s,pawM,l.an,0,-.02,.04,.075,.05,.1,true); });
  // rabo que abana
  const tail=new THREE.Group(); tail.position.set(0,.05,-.14); j.hips.add(tail); const tm=B(G.cone,furM,tail,0,.07,-.03,.035,.17,.035); tm.rotation.x=-.9; F.tail=tail;
  F.clothM=[vestM,furM,lightM]; F.dog=true; }

/* ---------- preparação no convés: cada um monta o seu veículo antes de embarcar ---------- */
const PREP_T={fuel:['ABASTECER',2.4],ammo:['MUNICIAR',2.2],check:['CHECAR O VEÍCULO',1.8],rotor:['CHECAR O ROTOR',1.8],gun:['MUNICIAR A METRALHADORA',2.2]};
function prepList(i){ const r=LIVE.role[i]; return r==='heli'?['fuel','rotor','ammo']:(r==='bi_art'||r==='heli_art')?['gun']:['fuel','ammo','check']; }
function prepNext(i){ const P=LIVE.prep[i]||(LIVE.prep[i]={}); return prepList(i).find(k=>!P[k]); }
function prepDone(i){ return !prepNext(i); }
let DRUMT=null; function drumTex(hex){ if(DRUMT&&DRUMT.hex===hex) return DRUMT; const c=document.createElement('canvas'); c.width=256; c.height=256; const g=c.getContext('2d'); const rr=mulberry(hex);
  const base=new THREE.Color(hex); g.fillStyle='#'+base.getHexString(); g.fillRect(0,0,256,256);
  for(let y=0;y<256;y++){ const sh=.88+Math.sin(y*.19)*.05+(rr()-.5)*.05; g.fillStyle='rgba(0,0,0,'+Math.max(0,1-sh).toFixed(2)+')'; g.fillRect(0,y,256,1); }
  g.fillStyle='rgba(0,0,0,.4)'; [26,96,160,230].forEach(y=>g.fillRect(0,y,256,7));
  g.fillStyle='rgba(255,255,255,.14)'; [29,99,163,233].forEach(y=>g.fillRect(0,y,256,2));
  for(let i=0;i<9;i++){ const x=rr()*256; g.fillStyle='rgba(60,38,20,'+(.12+rr()*.18).toFixed(2)+')'; g.fillRect(x,rr()*120,2+rr()*3,60+rr()*90); }
  g.save(); g.translate(128,60); g.strokeStyle='rgba(255,255,255,.75)'; g.lineWidth=5; g.beginPath(); g.arc(0,0,34,0,Math.PI*2); g.stroke(); g.restore();
  const t=new THREE.CanvasTexture(c); t.wrapS=THREE.RepeatWrapping; t.wrapT=THREE.ClampToEdgeWrapping; t.repeat.set(3,1); t.hex=hex; DRUMT=t; return t; }
function prepProps(){ if(LIVE.props) return; LIVE.props=true;
  const dt=drumTex(0xb23a28), drumM=new THREE.MeshStandardMaterial({color:0xffffff,map:dt,roughness:.55,metalness:.3});
  const wt=woodTex(), crateM=new THREE.MeshStandardMaterial({color:0x9c9484,map:wt,roughness:.85});
  const capM=new THREE.MeshStandardMaterial({color:0xd9a628,roughness:.5});
  for(const t in BASES){ const B=BASES[t]; const add=(lx,lz)=>{ const g=new THREE.Group(); const d=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,2.6,14),drumM); d.position.set(0,1.3,0); d.castShadow=true; g.add(d); const c=new THREE.Mesh(new THREE.CylinderGeometry(1.12,1.12,.25,14),capM); c.position.set(0,2.2,0); g.add(c);
      const k=new THREE.Mesh(new THREE.BoxGeometry(2.4,1.5,1.6),crateM); k.position.set(2.8,.75,0); k.castShadow=true; g.add(k); g.position.set(lx,12,lz); B.g.add(g); };
    [[-26,82],[24.5,82],[-26,-84]].forEach(sl=>add(sl[0],sl[1])); } }
/* ================= CONTROLE DE AÇÃO EM 3ª PESSOA: câmera orbital no mouse, boneco vira para onde anda, mira trava ao atirar ================= */
const TPC={yaw:0,p:-.22,init:null,fireT:-9,aimK:0,pos:null};
const _tc1=new V3(), _tc2=new V3(), _tc3=new V3(), _tc4=new V3();
function liveMouse(dx,dy){ const me=fighters[0]; const z=me&&me.scoped?.5:1; TPC.yaw-=dx*.0024*(mouse.sens||1)*z; TPC.p=clamp(TPC.p-dy*.0024*(mouse.sens||1)*z,-1.05,.75); }
function tpAiming(me){ return !!(mouse.right||mouse.down||time-TPC.fireT<.8||me.scoped||me.defusing||me.planting); }
function liveMoveInput(me,dt){
  if(TPC.init!==me.g){ TPC.init=me.g; TPC.yaw=me.yaw; TPC.p=-.22; }
  // com o mouse SOLTO (sem travar), a câmera girava sozinha conforme o cursor chegava perto da borda — forte demais,
  // dava a sensação de "câmera se mexendo muito" por conta própria. Zona morta maior e giro mais calmo.
  if(!mouse.locked&&mouse.px!==undefined){ const nx=mouse.px/innerWidth*2-1, ny=mouse.py/innerHeight*2-1; if(Math.abs(nx)>.3) TPC.yaw-=Math.sign(nx)*(Math.abs(nx)-.3)*1.7*dt; TPC.p+=(-ny*.5-.18-TPC.p)*Math.min(1,dt*2.2); }
  if(mouse.down) TPC.fireT=time;
  const kx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0), kz=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0);
  const aim=tpAiming(me), sy=Math.sin(TPC.yaw), cy=Math.cos(TPC.yaw);
  me.pitch=clamp(TPC.p+.06,-1.2,1.2); // o corpo aponta quase junto com a câmera
  if(meleePrep>0||LIVE.panel){ me.in.x=0; me.in.z=0; return; }
  // mirando/atirando: gira rápido (mas suave, não teleporta) até encarar exatamente a câmera, pra precisão
  if(aim){ me.yaw+=clamp(angTo(TPC.yaw-me.yaw),-20*dt,20*dt); me.in.z=kz; me.in.x=-kx; if(kx||kz){ const l=Math.hypot(kx,kz); me.in.wd=[(sy*kz-cy*kx)/l,(cy*kz+sy*kx)/l]; } return; }
  // só andando, sem mirar: o corpo gira pra encarar pra onde está indo de verdade — assim a animação de
  // correr/andar bate com o movimento (antes o corpo sempre travava na câmera e podia "deslizar" de lado/costas)
  if(kx||kz){ const mx=sy*kz-cy*kx, mz=cy*kz+sy*kx, want=Math.atan2(mx,mz), d=angTo(want-me.yaw);
    const l=Math.hypot(mx,mz)||1; me.yaw+=clamp(d*Math.min(1,dt*16),-18*dt,18*dt); me.in.z=1; me.in.x=0; me.in.wd=[mx/l,mz/l]; } else { me.in.x=0; me.in.z=0; } }
function liveTPCamera(f,dt){
  if(TPC.init!==f.g&&f!==fighters[0]){ /* assistindo outro: a câmera segue o olhar dele */ TPC.yaw+=angTo(f.yaw-TPC.yaw)*Math.min(1,dt*3); }
  const me=fighters[0], aim=f===me&&f.alive&&!!(mouse.right||me.scoped); TPC.aimK+=((aim?1:0)-TPC.aimK)*Math.min(1,dt*9);
  const k=TPC.aimK, dist=(f.car?22:f.alive?15-(f.scoped?6.6:6)*k:20)*(f.deck?.74:1), side=f.car?2.5:3.2-(f.scoped?.35:0)*k, cp=Math.cos(TPC.p), fx=Math.sin(TPC.yaw)*cp, fy=Math.sin(TPC.p), fz=Math.cos(TPC.yaw)*cp;
  const _lk=(typeof CAM2!=='undefined'?CAM2.k:1); const rx=-Math.cos(TPC.yaw)*_lk, rz=Math.sin(TPC.yaw)*_lk; // ombro direito (1) ou esquerdo (-1)
  const piv=_tc1.set(f.pos.x,f.pos.y+(6.4-k*.4)*(f.sz||1),f.pos.z); // o ombro só sai para o lado até onde não há parede
  { let sd=side; if(!f.deck){ CAMR=true; const w=rayWorld(piv,_tc4.set(rx,0,rz),side+1); CAMR=false; if(w.hit&&w.hit!=='ground') sd=Math.max(0,w.t-1); } piv.x+=rx*sd; piv.z+=rz*sd; }
  const want=_tc2.set(piv.x-fx*dist,piv.y-fy*dist,piv.z-fz*dist);
  // colisão de câmera: se há parede (contêiner, muro, casa) entre o personagem e onde a câmera quer ficar, puxa a
  // câmera pra frente da parede pra ela não atravessar. O lerp abaixo suaviza o puxão. Ignora o "chão" (já tratado).
  _tc4.subVectors(want,piv); const cDist=_tc4.length(); if(cDist>.1){ _tc4.multiplyScalar(1/cDist);
    CAMR=true; const ch=rayWorld(piv,_tc4,cDist+.4); CAMR=false; /* poste e tronco finos não puxam a câmera */ if(ch.hit&&ch.hit!=='ground') want.copy(piv).addScaledVector(_tc4,Math.max(.5,ch.t-.7));
    if(!f.deck){ const wd=want.distanceTo(piv), q=trunkRay(piv,_tc4,obsRay(piv,_tc4,wd)); if(q<wd) want.copy(piv).addScaledVector(_tc4,Math.max(.5,q)); } }
  { let bt=cDist; const L=mvNear(piv.x,piv.z)||[], L2=mvNear(want.x,want.z)||[]; for(const A of [L,L2]) for(const o of A){ if(!o.house||!o.house.alive) continue; const e=2.1; if(Math.abs(piv.x-o.x)<o.hx+e&&Math.abs(piv.z-o.z)<o.hz+e) continue; const t=rayBox(piv,_tc4,{x:o.x,z:o.z,hx:o.hx+e,hz:o.hz+e,y0:o.y0,y1:o.y1+1},bt); if(t>0&&t<bt) bt=t; } if(bt<cDist){ const wd=want.distanceTo(piv); /* medir antes de mexer no want */ want.copy(piv).addScaledVector(_tc4,Math.max(.5,Math.min(bt-.4,wd))); } } // beiral do telhado não entra na câmera
  const gy=Math.max(mGroundY(want.x,want.z,want.y+2),f.deck?f.deck.deckY:-99); if(want.y<gy+1.6) want.y=gy+1.6;
  // seguimento um pouco mais suave: absorve o tremidinho da posição do personagem (colisão/passo) em vez de copiar
  // cada micro-movimento, deixando a câmera mais estável/"profissional", sem ficar lenta a ponto de desgrudar
  /* encostou em parede: a câmera chega perto na hora; livre de novo: volta devagar, sem pulo */
  { const wd=want.distanceTo(piv); if(TPC.d===undefined||TPC.dF!==f) { TPC.d=wd; TPC.dF=f; } TPC.d=wd<TPC.d?wd:Math.min(wd,TPC.d+dt*(9+TPC.d*.5)); if(TPC.d<wd-.01){ _tc4.subVectors(want,piv).multiplyScalar(1/wd); want.copy(piv).addScaledVector(_tc4,TPC.d); const g2=Math.max(mGroundY(want.x,want.z,want.y+2),f.deck?f.deck.deckY:-99); if(want.y<g2+1.6) want.y=g2+1.6; }
    /* espremida: sobe um pouco para olhar por cima da cabeça em vez de colar no capacete */ const sq=clamp(1-TPC.d/Math.max(1,dist),0,1); if(sq>.18&&!f.car&&!f.deck) want.y+=(sq-.18)*2.8; }
  if(!TPC.pos||TPC.pos.distanceTo(want)>40) TPC.pos=want.clone(); TPC.pos.lerp(want,1-Math.exp(-14*dt));
  if(!f.deck){ _tc4.subVectors(TPC.pos,piv); const L=_tc4.length(); if(L>.3){ _tc4.multiplyScalar(1/L); CAMR=true; const w=rayWorld(piv,_tc4,L+.3); CAMR=false; if(w.hit&&w.hit!=='ground'&&w.t-.45<L) TPC.pos.copy(piv).addScaledVector(_tc4,Math.max(.2,w.t-.45)); } } // nem no meio do movimento suave ela atravessa
  if(!f.deck){ const P=TPC.pos, L=mvNear(P.x,P.z); if(L) for(const o of L){ if(o.r||o.y1<P.y-.6||o.y0>P.y+.6||o.house&&(!o.house.alive||wOpen(o.house))) continue; if(mvBox(P.x,P.z,.6,o)&&MHIT.d<=.6){ P.x+=MHIT.nx*MHIT.d; P.z+=MHIT.nz*MHIT.d; } } }
  camera.position.copy(TPC.pos); camHide(f,Math.hypot(TPC.pos.x-f.pos.x,TPC.pos.y-f.pos.y-4.3,TPC.pos.z-f.pos.z));
  // olha sempre na direção exata do mouse (fx,fy,fz), a partir da própria posição (já suavizada) da câmera —
  // antes mirava a partir do "piv" (sem suavização), o que descolava o olhar da posição real da câmera a cada frame
  // e fazia a mira tremer enquanto a câmera ainda estava alcançando seu lugar (ex.: andando/virando rápido)
  camera.lookAt(_tc3.set(TPC.pos.x+fx*40,TPC.pos.y+fy*40,TPC.pos.z+fz*40));
  { const run=f===me&&f.alive&&!f.car&&(f.sprinting||f.sl)?(f.sl?5:3.2):0; TPC.fk=(TPC.fk||0)+(run-(TPC.fk||0))*Math.min(1,dt*4); }
  camera.fov+=((f.scoped?36:62-6*k+(TPC.fk||0)*(1-k)*(typeof CAM2!=='undefined'?CAM2.fovK:1))-camera.fov)*Math.min(1,(f.scoped?9:7)*dt);
  // mira: no centro da tela, que é exatamente para onde camAim manda a bala
  const ch=$('xhair'); if(ch&&f===me&&me.alive){ ch.style.left='50%'; ch.style.top='50%'; ch.style.opacity=aim||mouse.down?1:.75; }
  return f.pos; }
/* câmera espremida contra a parede: o próprio boneco some da frente em vez de tapar a tela com o capacete (camada 5 = a câmera não desenha) */
let CHF=null; function camLayer(f,n){ f.g.traverse(o=>o.layers.set(n)); }
function camHide(f,d){ if(CHF&&CHF!==f){ camLayer(CHF,0); CHF=null; } if(!CHF&&d<5.2){ CHF=f; camLayer(f,5); } else if(CHF&&d>6.2){ camLayer(CHF,0); CHF=null; } CHT=frameId; }
let CHT=0; function camHideTick(){ if(CHF&&(frameId-CHT>3||!CHF.alive||CHF.jumping)){ camLayer(CHF,0); CHF=null; } }
/* sensação: poeirinha ao pular e cair, achatar ao pousar */
const TDU0=[.86,.8,.7], TDU1=[.7,.65,.56];
function liveJumpFx(F){ for(let k=0;k<6;k++) smokeS.add(F.pos.x+rand(-1,1),F.pos.y+.3,F.pos.z+rand(-1,1),rand(-3,3),rand(.5,2),rand(-3,3),rand(.6,1.1),.9,3,TDU0,TDU1,.5,1,.6); F.sq=-.6; if(AC&&!muted&&F===fighters[0]) noise(.05,.08,900,.8,'bandpass',300); }
function liveLandFx(F,v){ const n=Math.min(14,Math.round(-v/2)); for(let k=0;k<n;k++) smokeS.add(F.pos.x+rand(-1.5,1.5),F.pos.y+.3,F.pos.z+rand(-1.5,1.5),rand(-5,5),rand(.5,2.5),rand(-5,5),rand(.7,1.4),1,3,TDU0,TDU1,.5,1,.6); F.sq=Math.min(1,-v/22); }
function squashTick(F,dt){ if(!F.sq) return; F.sq*=Math.exp(-dt*9); if(Math.abs(F.sq)<.01) F.sq=0; const q=F.sq; F.g.scale.set(FS*(1+.12*q),FS*(1-.2*q),FS*(1+.12*q)); }

/* ---------- estilo único de desenho: o mundo inteiro passa a usar o mesmo sombreado em faixas dos cachorros ---------- */
const TOONC=new Map();
function toonOf(m){ if(!m||!m.isMeshStandardMaterial||m.transparent||m.userData.wood) return m; let t=TOONC.get(m); if(t) return t;
  t=new THREE.MeshToonMaterial({color:m.color.clone().offsetHSL(0,.06,.03),map:m.map||null,gradientMap:toonGrad(),vertexColors:m.vertexColors,side:m.side,emissive:m.emissive?m.emissive.clone():undefined,emissiveIntensity:m.emissiveIntensity||1,emissiveMap:m.emissiveMap||null,bumpMap:m.bumpMap||null,bumpScale:m.bumpScale||1,normalMap:m.normalMap||null});
  TOONC.set(m,t); return t; }
function toonify(root){ if(!root||root.userData.toon) return; root.userData.toon=true; root.traverse(o=>{ if(o.isMesh&&!Array.isArray(o.material)) o.material=toonOf(o.material); }); }

function liveLockHint(){ const lh=$('lockhint'); if(lh) lh.style.visibility=R.stage==='live'&&LIVE.mode[0]!=='aviao'?'hidden':''; }
