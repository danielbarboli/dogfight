// RITMO: os momentos da partida com suas perguntas, e o jogo mexendo o mundo depois de 20 s parados
const {T,step,key,els}=require('./run_real.js'); const er=[]; console.error=(...a)=>er.push(String(a[0])+' '+String(a[1]&&a[1].stack||a[1]||'').slice(0,400));
let ok=0,bad=0; const chk=(n,c,x)=>{ console.log((c?'  ✓ ':'  ✗ ')+n+(x!==undefined?' — '+x:'')); c?ok++:bad++; };
T.LIVE.start='solo'; T.LIVE.forceAuto=false; T.LIVE.auto=false; T.newMatch('A','chao'); step(20); T.startRound(); step(10);
const me=T.fighters[0]; me.isPlayer=true; me.botCtl=false;

// ---- a tabela de momentos é a do documento
const F=T.RITMO.F;
chk('seis momentos',F.length===6,F.length);
chk('entrada em 0:00',F[0][0]===0&&/ENTRADA/.test(F[0][1]));
chk('disputa em 0:45',F[1][0]===45);
chk('fuga em 2:30',F[2][0]===150);
chk('cidade em 4:30',F[3][0]===270);
chk('virada em 6:30',F[4][0]===390);
chk('cada momento tem uma pergunta',F.every(f=>/\?$/.test(f[2])));
chk('o relógio escolhe o momento certo',T.ritmoFaseDe(0)===0&&T.ritmoFaseDe(100)===1&&T.ritmoFaseDe(200)===2&&T.ritmoFaseDe(600)===5);

// ---- tiro, dano e explosão contam como ação
T.RITMO.acao=T.time-999; const vel=T.RITMO.acao;
const V=T.THREE.Vector3; T.fireRay(me,me.pos.clone().setY(me.pos.y+1.5),new V(0,0,1),T.MWEAP.fuzil);
chk('atirar conta como ação',T.RITMO.acao>vel,'idade '+(T.time-T.RITMO.acao).toFixed(2)+' s');
const v2=T.RITMO.acao-100; T.RITMO.acao=v2;
me.hit(me.P&&me.P.torso?me.P.torso:{name:'torso',hp:999,alive:true,obj:me.g},5,null,me.pos.clone());
chk('levar dano conta como ação',T.RITMO.acao>v2);

// ---- 20 s parados: o mundo vem até você
const alvo=T.fighters.find(f=>f!==me&&f.alive&&f.team!==me.team);
chk('tem inimigo vivo',!!alvo);
if(alvo){ alvo.pos.set(me.pos.x+140,alvo.pos.y,me.pos.z); if(alvo.ai){ alvo.ai.heard=null; alvo.ai.heardT=0; } }
T.RITMO.acao=T.time-21; T.RITMO.interv=T.time-30; const n0=T.RITMO.n;
step(4);
chk('depois de 20 s o jogo age',T.RITMO.n>n0,'intervenções '+T.RITMO.n);
chk('o inimigo mais perto vem atrás de você',!!(alvo&&alvo.ai&&alvo.ai.heard),alvo&&alvo.ai&&alvo.ai.heardT&&alvo.ai.heardT.toFixed(1)+' s');
const msg=String((els['alert']&&els['alert'].innerHTML)||'');
chk('e a tela diz de onde vem',/INIMIGO VINDO|A BOMBA ESTÁ SOZINHA/.test(msg),msg.replace(/<[^>]*>/g,' ').slice(0,60));
chk('não repete sem parar',(T.RITMO.interv>T.time-2),'último empurrão agora');
const n1=T.RITMO.n; step(60);
chk('espera antes do próximo empurrão',T.RITMO.n===n1,'intervenções '+T.RITMO.n);
// ação nova reseta o relógio
T.ritmoAcao(); chk('ação nova zera o relógio de tédio',T.time-T.RITMO.acao<.1);
console.log('OK '+ok+' · falhas '+bad+' · erros '+er.length, er.slice(0,2));
process.exit(bad||er.length?1:0);
