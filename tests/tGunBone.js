// Regressão (estática): o robô animado (modelo RobotExpressive) só carrega de verdade dentro de um navegador de
// verdade — o loader de glTF não funciona neste ambiente de teste sem tela (headless Node), então não dá pra
// simular aqui o personagem virando robô e conferir o osso da mão se mexendo frame a frame.
//
// O que dá pra garantir automaticamente é que ninguém troque "Palm2.R"/"Palm2.L" de volta pro "Hand.R"/"Hand.L"
// por engano: esses dois ossos existem no arquivo do modelo mas são "ossos mortos" — não fazem parte do skin e
// não têm nenhum canal de animação em nenhum clipe (Idle/Walking/Running/etc), então ficam sempre parados na
// pose de descanso. Era exatamente ali que a arma ficava presa, por isso ela parecia flutuar separada da mão
// de verdade enquanto o braço se mexia nas animações. Conferido lendo o próprio arquivo glTF embutido (ver
// RBP em src/src_robot.js) — não é um palpite.
const fs=require('fs');
const errs=[]; let ok=0, bad=0;
const chk=(nome,c,extra)=>{ console.log((c?'  ✓ ':'  ✗ ')+nome+(extra?' — '+extra:'')); c?ok++:bad++; };
console.log('== REGRESSÃO (estática): arma não pode voltar a grudar no osso morto da mão');
const src=fs.readFileSync(__dirname+'/../src/src_robot.js','utf8');
const m=src.match(/const RBP=\{[^;]*\};/);
chk('achou a definição de RBP em src_robot.js',!!m);
const rbp=m&&m[0]||'';
// o GLTFLoader tira os pontos dos nomes dos ossos: procurar "Palm2.R" nunca acha nada e a arma cai no peito
chk('nomes de RBP sem ponto (o carregador tira os pontos)',!/'[^']*\.[^']*'/.test(rbp));
const gear=fs.readFileSync(__dirname+'/../src/src_gear.js','utf8');
chk('braços seguram a arma pelos ossos animados',/UpperArmR/.test(gear)&&/LowerArmR/.test(gear)&&/Palm2R/.test(gear)&&/Palm2L/.test(gear));
chk('nada usa HandR/HandL como osso da arma',!/g\('Hand[RL]'\)/.test(gear));
console.log('OK '+ok+' · falhas '+bad);
process.exit(bad?1:0);
