// REGRESSÃO: o avião destrói casas. Toda explosão perto do chão da cidade (foguete, bomba, queda) e as
// balas de metralhadora derrubam casas isoladas. Antes nada tirava o hp das casas fora da destruição total.
// Confere: casa atingida cai; é colateral (não zera a cidade nem vence o round); explosão no alto não derruba.
const {T,step}=require('./run_real.js');
const errs=[]; console.error=(...a)=>errs.push(String(a[0]));
let ok=0,bad=0; const chk=(n,c,e)=>{ console.log((c?'  ✓ ':'  ✗ ')+n+(e?' — '+e:'')); c?ok++:bad++; };
console.log('== REGRESSÃO: avião derruba casas');
// entra no modo partida (navio) só pra montar a cidade
T.LIVE.wantRole='assalto'; require('./run_real.js').click('goA'); step(5);
const C=T.CITY, houses=T.city.houses;
chk('cidade tem casas',houses.length>5,'n='+houses.length);
chk('cidade começa viva',T.city.alive===true);
chk('damageHousesAt existe',typeof T.damageHousesAt==='function');
const aliveBefore=houses.filter(h=>h.alive).length;
// mira numa casa COMUM gerada (hp 5), não a igreja/torre/celeiro que aguentam mais
const h=houses.find(h=>h.alive&&h.hp===5); const before=!!(h&&h.alive);
chk('achou casa comum',!!h);
// foguete explode bem em cima de uma casa, no chão
if(h) T.explode({x:C.x+h.x,y:C.y+5,z:C.z+h.z},.7); step(2);
chk('a casa atingida caiu',before&&!h.alive);
const aliveAfter=houses.filter(h=>h.alive).length;
chk('número de casas vivas diminuiu',aliveAfter<aliveBefore,aliveBefore+'→'+aliveAfter);
chk('não arrasou a cidade inteira numa explosão só (sem cascata)',aliveBefore-aliveAfter<6,'caíram '+(aliveBefore-aliveAfter));
chk('cidade continua viva (derrubar casa não vence o round)',T.city.alive===true);
// explosão lá no alto (avião no ar) NÃO derruba casa
const a2=houses.filter(h=>h.alive).length; const h2=houses.find(h=>h.alive);
if(h2) T.explode({x:C.x+h2.x,y:C.y+200,z:C.z+h2.z},1.5); step(2);
chk('explosão no alto não derruba casa',houses.filter(h=>h.alive).length===a2);
chk('nenhum erro de console',errs.length===0,JSON.stringify(errs.slice(0,3)));
console.log('OK '+ok+' · falhas '+bad);
process.exit(bad||errs.length?1:0);
