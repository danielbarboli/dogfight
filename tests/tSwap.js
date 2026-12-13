const {T,key,click,step}=require('./run_real.js');
const errs=[]; console.error=(...a)=>errs.push(String(a[0]));
const F=T.fighters[0]; T.LIVE.wantRole='assalto'; click('goA'); step(5);
const j=T.planes.findIndex((p,i)=>p.team===T.planes[0].team&&T.LIVE.role[i]==='heli'); const H=T.helis[j];
F.pos.x=H.deckPos.x+10; F.pos.z=H.deckPos.z+6; step(3);
key('KeyE',true); step(50); key('KeyE',false); step(3);
console.log('função agora',T.LIVE.role[0],'(antes do bot:',T.LIVE.role[j]+')');
for(let k=0;k<3;k++){ key('KeyE',true); step(160); key('KeyE',false); step(3); }
key('KeyE',true); step(50); key('KeyE',false); step(3);
console.log('modo',T.LIVE.mode[0],'heli vivo',T.helis[0].alive, 'erros',errs.length);
