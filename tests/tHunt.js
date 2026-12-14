// Verifica o viés de "caçar o avião do jogador" no modo partida (nearestEnemy).
const {T}=require('./run_real.js');
const P=T.planes, V3=T.THREE.Vector3;
function setup(){ // bot D na origem; 5 inimigos (time A), um é o jogador
  const bot=P[1]; bot.team='D'; bot.alive=true; bot.pos.set(0,200,0); bot.q.identity(); bot.blindT=0; bot.camoT=0;
  const en=[P[0],P[5],P[6],P[7],P[8]];
  en.forEach((e,i)=>{ e.team='A'; e.alive=true; e.landState=null; e.hasBomb=false; e.markT=0; e.camoT=0; });
  P[0].isPlayer=true;
  T.R.stage='live';
  return {bot,en};
}
let pass=true;
// Caso 1: jogador e um bot inimigo à MESMA distância -> deve escolher o jogador (viés -320)
{ const {bot,en}=setup();
  P[0].pos.set(500,200,0);      // jogador a 500
  P[5].pos.set(0,200,500);      // bot inimigo a 500 (empatado)
  P[6].pos.set(900,200,900); P[7].pos.set(-900,200,900); P[8].pos.set(900,200,-900);
  const t=T.nearestEnemy(bot);
  const ok = t===P[0];
  console.log('caso1 (empate 500x500):', ok?'OK -> jogador':'FALHOU -> '+(t&&t.name));
  pass=pass&&ok; }
// Caso 2: jogador 250 mais LONGE que o inimigo mais próximo -> ainda deve ser preferido (bias 320 > 250)
{ const {bot}=setup();
  P[0].pos.set(0,200,750);      // jogador a 750
  P[5].pos.set(500,200,0);      // bot inimigo a 500 (250 mais perto)
  P[6].pos.set(900,200,900); P[7].pos.set(-900,200,900); P[8].pos.set(900,200,-900);
  const t=T.nearestEnemy(bot);
  const ok = t===P[0];
  console.log('caso2 (jogador 250 mais longe):', ok?'OK -> jogador':'FALHOU -> '+(t&&t.name));
  pass=pass&&ok; }
// Caso 3: jogador 500 mais LONGE que o inimigo -> NÃO deve ser preferido (bias 320 < 500); escolhe o bot
{ const {bot}=setup();
  P[0].pos.set(0,200,1000);     // jogador a 1000
  P[5].pos.set(500,200,0);      // bot inimigo a 500 (500 mais perto)
  P[6].pos.set(1500,200,1500); P[7].pos.set(-1500,200,1500); P[8].pos.set(1500,200,-1500);
  const t=T.nearestEnemy(bot);
  const ok = t===P[5];
  console.log('caso3 (jogador 500 mais longe):', ok?'OK -> bot mais perto':'FALHOU -> '+(t&&t.name));
  pass=pass&&ok; }
// Caso 4: jogador na água/base (landState) -> viés NÃO se aplica; escolhe o bot mais perto
{ const {bot}=setup();
  P[0].pos.set(500,200,0); P[0].landState='deck';
  P[5].pos.set(0,200,520);
  P[6].pos.set(900,200,900); P[7].pos.set(-900,200,900); P[8].pos.set(900,200,-900);
  const t=T.nearestEnemy(bot);
  const ok = t===P[5];
  console.log('caso4 (jogador pousado, sem viés):', ok?'OK -> bot':'FALHOU -> '+(t&&t.name));
  pass=pass&&ok; }
console.log(pass?'TUDO OK':'ALGUM CASO FALHOU');
process.exit(pass?0:1);
