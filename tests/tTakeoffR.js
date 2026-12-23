const {T,key,click,step}=require('./run_real.js');
const errs=[]; console.error=(...a)=>errs.push(String(a[0])+' '+(a[1]&&a[1].stack||a[1]));
const F=T.fighters[0], P=T.planes[0];
function run(label,pull,thrOnly){
  console.log('== '+label);
  click('goA'); step(3);
  console.log('fase',T.R.phase,'modo',T.LIVE.mode[0],'buy escondido?',document.getElementById('buy').classList.contains('hide'));
  const tw=T.LIVE.terms[P.team].w; F.pos.x=tw.x; F.pos.z=tw.z; step(2); console.log('dist painel',T.termNear(F).toFixed(1));
  key('KeyE',true); step(12); key('KeyE',false); step(2); console.log('painel aberto',T.LIVE.panel,'buy visível',!document.getElementById('buy').classList.contains('hide'));
  key('KeyE',true); step(1); key('KeyE',false); step(2); console.log('painel fechado',!T.LIVE.panel);
  F.pos.x=P.parkPos.x+3; F.pos.z=P.parkPos.z+3; T.LIVE.prep[0]={fuel:1,ammo:1,check:1,rotor:1,gun:1}; step(2);
  key('KeyE',true); step(40); key('KeyE',false); step(230); console.log('embarcou',T.LIVE.mode[0],P.landState);
  key('KeyE',true); step(60); key('KeyE',false); console.log('motor',P.landState,'rpm',P.rpm.toFixed(2));
  let n=0; while(P.landState!=='hold'&&n<60*60){ step(1); n++; } console.log('alinhou em',(n/60).toFixed(1),'s', P.landState, 'rwy',JSON.stringify(T.LIVE.rwy));
  const B=T.BASES[P.team], o={}; T.deckLocalXZ(B,P.pos.x,P.pos.z,o); console.log('pos local',o.x.toFixed(1),o.z.toFixed(1));
  key('KeyR',true); n=0; while(P.throttle<(thrOnly||1)&&n<600){ step(1); n++; } key('KeyR',false); step(60); key('Space',true); step(2); key('Space',false);
  console.log('freio solto',P.landState,'thr',P.throttle.toFixed(2));
  n=0; let maxLat=0; while(P.landState==='roll'&&n<60*60){ if(pull&&P.speed>58) key('KeyW',true); step(1); n++; T.deckLocalXZ(B,P.pos.x,P.pos.z,o); maxLat=Math.max(maxLat,Math.abs(o.x)); }
  key('KeyW',false);
  console.log('saiu do chão após',(n/60).toFixed(1),'s · pista usada',(14-o.z).toFixed(0),'· vel',(P.speed*3.6).toFixed(0),'km/h · lat máx',maxLat.toFixed(1),'· state',P.landState);
  const y0=P.pos.y; step(180); const fw=new T.THREE.Vector3(0,0,-1).applyQuaternion(P.q), up=new T.THREE.Vector3(0,1,0).applyQuaternion(P.q);
  console.log('3s depois: vivo',P.alive,'Δalt',(P.pos.y-y0).toFixed(1),'vel',(P.speed*3.6).toFixed(0),'nariz y',fw.y.toFixed(2),'asa up.y',up.y.toFixed(2),'modo',T.LIVE.mode[0]);
}
run('decolagem normal',true);
run('sem puxar',false);
run('pouca potência',true,.45);
// bots
let ok=0; for(let i=1;i<T.planes.length;i++) if(T.LIVE.mode[i]==='aviao'&&!T.planes[i].landState) ok++;
console.log('bots no ar',ok,'estados',T.planes.map(p=>p.landState).join(','));
console.log('erros',errs.length,errs.slice(0,3));
