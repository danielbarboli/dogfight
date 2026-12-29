// TREM DE POUSO: Z abaixa e levanta, a roda segura o avião, aguenta pouso normal e arrebenta no exagero
process.env.APG='1'; const {T,step,key}=require('./run_real.js'); const er=[]; console.error=(...a)=>er.push(String(a[0])+' '+String(a[1]&&a[1].stack||a[1]||'').slice(0,400));
let ok=0,bad=0; const chk=(n,c,x)=>{ console.log((c?'  ✓ ':'  ✗ ')+n+(x!==undefined?' — '+x:'')); c?ok++:bad++; };
const V=T.THREE.Vector3, Q=T.THREE.Quaternion, M4=T.THREE.Matrix4, R=T.RWY, K=T.keys;
/* piloto de teste: segura a descida em ~3 m/s e a velocidade perto de 52 m/s */
function pilota(p,vsAlvo){ const vs=p.vel.y, sp=p.speed;
  K.KeyW=vs<(vsAlvo-.6); K.KeyS=vs>(vsAlvo+1.2)&&p.gnd<=0;
  K.KeyR=sp<50; K.KeyX=sp>58; }
const limpa=()=>{ for(const k of ['KeyR','KeyX','KeyA','KeyD','KeyS','KeyW','Space','KeyZ']) K[k]=false; };

function board(){ T.LIVE.forceAuto=false; T.LIVE.auto=false; T.newMatch('A'); step(5); T.startRound(); step(10);
  T.fighters.forEach((f,i)=>{ if(i) f.hp=1e6; });
  T.setMode(0,'chao',{pos:new V(T.BSLOT[0][0]+6,T.CITY.y+1,T.BSLOT[0][1]),why:'t'}); step(5); T.takePlane(0,0); step(3); return T.planes[0]; }
function noAr(p,x,y,z,vx,vy,vz){ p.tko=null; p.landState=null; p.alive=true; p.gnd=0; p.rollT=0; p.gearGone=false; p.gHurt=0; p.stopT=0;
  for(const k in p.parts){ const q=p.parts[k]; q.alive=true; q.hp=q.max; } p.onFire=false;
  p.pos.set(x,y,z); p.vel.set(vx,vy,vz); p.speed=p._sp=Math.hypot(vx,vy,vz); p.throttle=.45; p.rpm=1;
  const m=new M4(); m.lookAt(new V(0,0,0),new V(vx,vy,vz).normalize(),new V(0,1,0)); p.q.setFromRotationMatrix(m);
  p.root.position.copy(p.pos); p.root.quaternion.copy(p.q); p.root.updateMatrixWorld(true); T.LIVE.mode[0]='aviao';
  T.mouse.aimMode=false; T.player.mouseAim=false; T.player.assist=false; limpa(); }
const corpo=p=>Math.round(p.parts.body.hp/p.parts.body.max*100);

console.log('--- o botão');
{ const p=board(); p.tko=null; p.landState=null; p.gw=0; p.gwT=0; T.LIVE.mode[0]='aviao'; noAr(p,R.x,T.CITY.y+300,R.z0-400,0,0,60);
  chk('no ar a roda nasce recolhida',p.gw<.05,'gw='+(p.gw||0).toFixed(2));
  key('KeyZ'); step(2); const indo=p.gwT===1; step(150);
  chk('Z manda a roda descer',indo&&p.gw>.98,'gw='+p.gw.toFixed(2));
  key('KeyZ'); step(2); const subindo=p.gwT===0; step(150);
  chk('Z de novo recolhe',subindo&&p.gw<.02,'gw='+p.gw.toFixed(2));
  chk('a roda aparece e some junto',!!p.parts.body.gear&&p.parts.body.gear.visible===false); }

console.log('--- a roda segura o avião');
{ const p=board(); noAr(p,R.x,T.CITY.y+300,R.z0-400,0,0,70); p.gw=0; p.gwT=0; step(180); const semRoda=p.speed;
  noAr(p,R.x,T.CITY.y+300,R.z0-400,0,0,70); p.gw=1; p.gwT=1; step(180); const comRoda=p.speed;
  chk('com a roda fora o avião fica mais lento',comRoda<semRoda-4,'sem '+semRoda.toFixed(0)+' m/s · com '+comRoda.toFixed(0)+' m/s'); }

console.log('--- pouso de verdade na pista');
/* desce em linha reta, nivelado, até o pneu encostar; depois é física pura (rolagem e freio) */
/* acha um campo plano e livre, longe da pista, para o pouso fora de casa */
function achaCampo(){ for(let x=-1400;x<1900;x+=120){ for(let z=-700;z<1300;z+=120){ const h0=T.terrainH(x,z); if(h0<3) continue;
  let bom=true; for(let d=-40;d<=300&&bom;d+=20){ const h=T.terrainH(x,z+d); if(Math.abs(h-h0)>2.2){ bom=false; break; }
    for(const lx of [-14,0,14]) if(T.boxAt(new V(x+lx,h+2.5,z+d),7)){ bom=false; break; } }
  if(bom) return [x,z,h0]; } } return null; }
const CAMPO=achaCampo(); console.log('   campo plano em',CAMPO?CAMPO.map(v=>Math.round(v)).join(' / '):'não achou');
function aproxima(p,vs,comRoda){ const [cx,cz,g]=CAMPO, z0=cz-40;
  noAr(p,cx,g+9,z0,0,vs,50); p.gw=comRoda?1:0; p.gwT=p.gw; p.throttle=.3;
  const qn=p.q.clone(); let t=0, tocou=0, vmin=99, vToque=0;
  if(process.env.DBG){ const c0=p.crash.bind(p), k0=p.kill.bind(p);
    p.crash=(a,b)=>{ console.log('   CRASH',a,(b||0).toFixed(1),'y',p.pos.y.toFixed(1),'vy',p.vel.y.toFixed(1),'gnd',p.gnd,'gw',p.gw.toFixed(2)); return c0(a,b); };
    p.kill=(a,b)=>{ console.log('   KILL',b,'y',p.pos.y.toFixed(1),'z',p.pos.z.toFixed(0)); return k0(a,b); }; }
  while(t<60*30&&p.alive){
    if(!tocou){ p.q.copy(qn); p.root.quaternion.copy(qn); p.vel.set(0,vs,50); p.speed=p._sp=Math.hypot(vs,50); }
    step(1); t++;
    if(!tocou&&p.gnd>0){ tocou=t; vToque=p.vel.y; limpa(); p.throttle=0; }
    if(tocou){ vmin=Math.min(vmin,p.speed); K.KeyX=true; K.KeyS=p.speed>2; p.throttle=0; if(p.speed<1.2||t-tocou>60*20) break; } }
  limpa(); return {tocou,vmin,t,vToque}; }
{ const p=board(), r=aproxima(p,-2.2,true);
  chk('o avião tocou e ficou inteiro',p.alive&&r.tocou>0,'tocou em '+(r.tocou/60).toFixed(1)+' s · vivo='+p.alive);
  chk('não explodiu nem arrastou a barriga',p.alive&&corpo(p)>70&&!p.gearGone,'casco '+corpo(p)+'% · trem '+(p.gearGone?'quebrado':'inteiro'));
  chk('freou até parar',r.vmin<2,'menor velocidade '+r.vmin.toFixed(1)+' m/s');
  chk('parou com as rodas no chão, não enterrado',p.alive&&Math.abs(p.pos.y-(Math.max(0,T.terrainH(p.pos.x,p.pos.z))+1.45))<1.6,'y='+p.pos.y.toFixed(1)+' · chão '+T.terrainH(p.pos.x,p.pos.z).toFixed(1));
  // e dá para decolar de novo do mesmo lugar
  const y0=p.pos.y; let t2=0; limpa(); K.KeyR=true; p.throttle=1;
  while(t2<60*40&&p.alive){ step(1); t2++; p.throttle=1; if(p.speed>50) K.KeyW=true; if(p.pos.y>y0+22) break; }
  limpa(); chk('acelera e decola de novo do mesmo lugar',p.alive&&p.pos.y>y0+18,'subiu '+(p.pos.y-y0).toFixed(1)+' m em '+(t2/60).toFixed(1)+' s · '+Math.round(p.speed*3.6)+' km/h'); }

console.log('--- o mesmo pouso sem o trem');
{ const p=board(), r=aproxima(p,-2.2,false);
  chk('sem roda é barriga: machuca ou destrói',!p.alive||corpo(p)<70,'vivo='+p.alive+' · casco '+(p.alive?corpo(p):0)+'% · tocou em '+(r.tocou/60).toFixed(1)+' s'); }

console.log('--- exageros');
{ const p=board(), r=aproxima(p,-13.5,true);
  chk('pancada forte arrebenta o trem',p.gearGone||!p.alive,'trem '+(p.gearGone?'quebrou':'inteiro')+' · vivo='+p.alive); }
{ const p=board(); noAr(p,R.x,T.CITY.y+320,R.z0-400,0,0,70); p.gw=1; p.gwT=1; p.speed=118; p.vel.set(0,0,118);
  let t=0; while(t<60*25&&!p.gearGone&&p.alive){ step(1); t++; p.speed=Math.max(p.speed,112); p.vel.setLength(p.speed); }
  chk('voar rápido demais com a roda fora arranca ela',p.gearGone,'em '+(t/60).toFixed(1)+' s'); }

console.log('OK',ok,'· falhas',bad,'· erros',er.length,er.slice(0,2)); process.exit(bad||er.length?1:0);
