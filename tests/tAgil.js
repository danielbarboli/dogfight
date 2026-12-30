// AGILIDADE: fôlego para deslize/esquiva/parede, pulo guardado antes do chão e perdão na beirada
const {T,step,key}=require('./run_real.js'); const er=[]; console.error=(...a)=>er.push(String(a[0])+' '+String(a[1]&&a[1].stack||a[1]||'').slice(0,400));
let ok=0,bad=0; const chk=(n,c,x)=>{ console.log((c?'  ✓ ':'  ✗ ')+n+(x!==undefined?' — '+x:'')); c?ok++:bad++; };
T.LIVE.start='solo'; T.newMatch('A','chao'); step(20); T.startRound(); step(20);
const f=T.fighters[0]; f.isPlayer=true; f.botCtl=false;
T.fighters.forEach((x,i)=>{ if(i){ x.alive=false; x.spawned=false; } });

// ---- fôlego
chk('começa com fôlego cheio',T.folGet(f)===1,T.folGet(f));
let n=0; for(let i=0;i<4;i++){ f.vel.set(0,0,T.RUN*1.2); f.grounded2=true; T.jSlide(f); if(f.sl){ n++; f.sl=null; } }
chk('deslize sem parar acaba travando',n>=2&&n<=3,n+' deslizes de 4 tentativas');
chk('o fôlego baixou',T.folGet(f)<.4,T.folGet(f).toFixed(2));
const f0=T.folGet(f); step(20); // 0,33 s: ainda na espera
chk('não recupera no mesmo instante',T.folGet(f)<=f0+.02,T.folGet(f).toFixed(2));
for(let i=0;i<200;i++) step(1);
chk('recupera tudo em poucos segundos',T.folGet(f)>.99,T.folGet(f).toFixed(2));
f.fol=.05; f.vel.set(0,0,T.RUN*1.2); f.grounded2=true; T.jSlide(f);
chk('sem fôlego não desliza',!f.sl); f.sl=null;
f.fol=.05; f.dv=null; T.jDive(f);
chk('sem fôlego não esquiva',!f.dv); f.dv=null;
f.fol=1;

// ---- pulo guardado e beirada
const g=T.mGroundY(f.pos.x,f.pos.z,f.pos.y+12);
f.pos.y=g+9; f.vy=0; f.sl=null; f.dv=null; f.jumpBuf=0; for(let i=0;i<14;i++) step(1);
let h=f.pos.y-g; while(h>-(f.vy||-1)*.11&&h>.1){ step(1); h=f.pos.y-g; }
const prazo=h/Math.max(1,-(f.vy||-1));
T.jSpace(f);
chk('apertar perto do chão guarda o pulo',!f.dv&&T.time-(f.jumpBuf||0)<.05,(prazo*1000).toFixed(0)+' ms do chão');
let pulou=false; for(let i=0;i<20;i++){ const v0=f.vy||0; step(1); if((f.vy||0)>v0+5){ pulou=true; break; } }
chk('o pulo sai ao encostar',pulou);
// beirada: saiu do chão agora, ainda pode pular
step(4); f.rl=null; f.vt=null; f.sl=null; f.dn=null; f.gu=null; f.fol=1;
f.pos.y=T.mGroundY(f.pos.x,f.pos.z,f.pos.y+3)+1.1; f.vy=-1; f.lastG=T.time-.05; f.jumpBuf=0; f.dv=null;
const vy0=f.vy; T.jSpace(f);
chk('logo depois da beirada ainda pula',(f.vy||0)>vy0+5,'vy '+(f.vy||0).toFixed(1));
// muito depois da beirada não pula mais
f.pos.y=T.mGroundY(f.pos.x,f.pos.z,f.pos.y+6)+4; f.vy=-9; f.lastG=T.time-1.2; f.dv=null; f.fol=1; f.jumpBuf=0;
const vy1=f.vy; T.jSpace(f);
chk('muito depois da beirada não pula',(f.vy||0)<=vy1+5,'vy '+(f.vy||0).toFixed(1));
console.log('OK '+ok+' · falhas '+bad+' · erros '+er.length, er.slice(0,2));
process.exit(bad||er.length?1:0);
