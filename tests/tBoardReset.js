const {T,key,click,step}=require('./run_real.js');
const errs=[]; console.error=(...a)=>errs.push(String(a[0]));
const F=T.fighters[0], P=T.planes[0], C=T.CITY; let ok=0, bad=0;
const chk=(nome,c,extra)=>{ console.log((c?'  ✓ ':'  ✗ ')+nome+(extra?' — '+extra:'')); c?ok++:bad++; };
function hold(k,f){ key(k,true); step(f); key(k,false); step(2); }
console.log('== REGRESSÃO: embarque interrompido por fim de rodada');
T.LIVE.wantRole='assalto'; click('goA'); step(5);
F.pos.x=P.parkPos.x+3; F.pos.z=P.parkPos.z+3; step(2);
for(let k=0;k<3;k++) hold('KeyE',160); // abastece, municia, checa
// segura E o suficiente pra DISPARAR a animação de embarque mas NÃO terminar os 1.15s dela
hold('KeyE',40);
chk('animação de embarque começou (ainda não entrou no avião)',!!T.LIVE.board&&T.LIVE.mode[0]!=='aviao');
const posAntes=F.pos.clone();
// round acaba abruptamente (bomba, timer etc.) com o embarque ainda no meio
T.R.phase='buy';
T.startRound(); // isso é o que roda no início da rodada seguinte
chk('o estado de embarque não sobrevive pra rodada seguinte',T.LIVE.board===null);
step(30);
chk('personagem não ficou preso tentando completar o embarque antigo (não virou modo avião sozinho)',T.LIVE.mode[0]!=='aviao');
chk('nenhum erro de console',errs.length===0,JSON.stringify(errs.slice(0,3)));
console.log('OK '+ok+' · falhas '+bad+' · erros de console '+errs.length,errs.slice(0,5));
process.exit(bad||errs.length?1:0);
