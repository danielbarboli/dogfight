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
chk('armR usa "Palm2.R" (osso real, animado)',/armR:\[[^\]]*'Palm2\.R'/.test(rbp));
chk('armL usa "Palm2.L" (osso real, animado)',/armL:\[[^\]]*'Palm2\.L'/.test(rbp));
chk('armR não referencia mais o "Hand.R" (osso morto)',!/armR:\[[^\]]*'Hand\.R'/.test(rbp));
chk('armL não referencia mais o "Hand.L" (osso morto)',!/armL:\[[^\]]*'Hand\.L'/.test(rbp));
console.log('OK '+ok+' · falhas '+bad);
process.exit(bad?1:0);
