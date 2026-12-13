const {T,key,click,step}=require('./run_real.js');
const errs=[]; console.error=(...a)=>errs.push(String(a[0])+' '+(a[1]&&a[1].stack||a[1]));
const F=T.fighters[0], P=T.planes[0];
// 1) navio → avião
click('goA'); key('Enter'); step(2);
F.pos.x=P.parkPos.x+3; F.pos.z=P.parkPos.z+3; step(2);
key('KeyE',true); step(45); key('KeyE',false); console.log('1 navio→', T.LIVE.mode[0],'service:',P.landState);
key('KeyW',true); step(20); key('KeyW',false); step(150); console.log('  decolagem landState',P.landState);
// 2) começa no ar → J → pouso
T.newMatch('A','ar'); key('Enter'); step(5); console.log('2 modo',T.LIVE.mode[0],'alt',(P.pos.y-T.CITY.y).toFixed(0),'dist',Math.hypot(P.pos.x-T.CITY.x,P.pos.z-T.CITY.z).toFixed(0));
key('KeyJ',true); step(45); key('KeyJ',false); console.log('  J →',T.LIVE.mode[0],F.jumping&&F.jumping.kind,'avião vazio',P.unmanned);
key('KeyW',true); let n=0; while(T.LIVE.mode[0]==='saltando'&&n<60*200){ step(1); n++; if(n===300) key('Space',true); } key('KeyW',false); key('Space',false);
console.log('  pousou em',(n/60).toFixed(0),'s, modo',T.LIVE.mode[0],'dist cidade',Math.hypot(F.pos.x-T.CITY.x,F.pos.z-T.CITY.z).toFixed(0));
// 3) começa no chão: plantar
T.newMatch('A','chao'); key('Enter'); step(5);
const s=T.SITES[1]; F.pos.set(T.CITY.x+s.x,T.CITY.y+s.y+1,T.CITY.z+s.z); F.vel.set(0,0,0); step(8); console.log('3 no ponto: alt rel',(F.pos.y-T.CITY.y-s.y).toFixed(1),'modo',T.LIVE.mode[0],'bomba com',T.BOMB.holder);
key('KeyE',true); step(200); key('KeyE',false); console.log('  plantou:',T.BOMB.state,T.C4.state,'tempo',T.C4.t.toFixed(1),'R.timer',T.R.timer.toFixed(1));
// 4) helicóptero
const pad=T.PADS[0]; F.pos.set(pad.h.pos.x+8,T.CITY.y,pad.h.pos.z); step(3); key('KeyE',true); step(70); key('KeyE',false); console.log('4 heli:',T.LIVE.mode[0],'vivo',T.helis[0].alive,'pad',pad.taken,'escala',T.helis[0].root.scale.x);
key('Space',true); step(240); key('Space',false); console.log('  sobe: alt',(T.helis[0].pos.y-T.CITY.y).toFixed(0),'landed',T.helis[0].landed);
key('KeyJ',true); step(45); key('KeyJ',false); console.log('  J →',T.LIVE.mode[0],F.jumping&&F.jumping.kind,'pad gone',pad.gone);
n=0; while(T.LIVE.mode[0]==='saltando'&&n<60*120){ step(1); n++; } console.log('  pousou',T.LIVE.mode[0],'em',(n/60).toFixed(0),'s');
const pad2=T.PADS[1]; F.pos.set(pad2.h.pos.x-8,T.CITY.y,pad2.h.pos.z); step(3); key('KeyE',true); step(70); key('KeyE',false); console.log('5 heli 2:',T.LIVE.mode[0]); step(60); key('KeyE',true); step(70); key('KeyE',false); console.log('  sai pousado:',T.LIVE.mode[0],'pad livre',pad2.taken,'decor visível',pad2.h.root.visible);
console.log('log',T.LIVE.log.slice(-12).join(' | '));
console.log('erros',errs.length,errs.slice(0,3));
