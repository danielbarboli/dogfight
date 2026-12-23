const {T,key,click,step}=require('./run_real.js');
const errs=[]; console.error=(...a)=>errs.push(String(a[0]));
const F=T.fighters[0];
// 1) artilheiro do biplace
T.LIVE.wantRole='bi_art'; click('goA'); step(3);
console.log('função',T.LIVE.role[0],'veh',T.LIVE.veh[0],'host',T.LIVE.host[0],T.LIVE.role[T.LIVE.host[0]]);
const hp=T.planes[T.LIVE.host[0]].parkPos; F.pos.x=hp.x+3; F.pos.z=hp.z+3; T.LIVE.prep[0]={fuel:1,ammo:1,check:1,rotor:1,gun:1}; step(2);
key('KeyE',true); step(40); key('KeyE',false); console.log('modo',T.LIVE.mode[0]);
let n=0; while(T.planes[T.LIVE.host[0]].landState!==null&&n<60*60){ step(1); n++; } console.log('piloto decolou em',(n/60).toFixed(0),'s');
T.mouse.down=true; step(240); T.mouse.down=false; console.log('atirou ok, modo',T.LIVE.mode[0],'gun',JSON.stringify(T.LIVE.gun[0]).slice(0,60));
key('KeyJ',true); step(45); key('KeyJ',false); console.log('J →',T.LIVE.mode[0],'piloto',T.LIVE.mode[T.LIVE.host[0]]);
// 2) piloto do helicóptero
T.LIVE.wantRole='heli'; T.newMatch('A','navio'); step(3);
console.log('função',T.LIVE.role[0],'artilheiro',T.planes.findIndex((p,i)=>T.LIVE.host[i]===0));
const H=T.helis[0]; F.pos.x=H.deckPos.x+4; F.pos.z=H.deckPos.z+4; T.LIVE.prep[0]={fuel:1,ammo:1,check:1,rotor:1,gun:1}; step(2); key('KeyE',true); step(40); key('KeyE',false); step(140);
console.log('modo',T.LIVE.mode[0],'landed',H.landed,'rotW',H.rotW.toFixed(1)); step(60); const y0=H.pos.y; key('Space',true); step(60); console.log('com rotor parado? subiu',(H.pos.y-y0).toFixed(1)); step(240); key('Space',false); console.log('subiu total',(H.pos.y-y0).toFixed(1),'rotW',H.rotW.toFixed(0),'vivo',H.alive);
step(120); const g=T.planes.findIndex((p,i)=>T.LIVE.host[i]===0); console.log('artilheiro do heli:',T.LIVE.mode[g]);
console.log('erros',errs.length,errs.slice(0,3));
