# Dogfight 5v5

Jogo de avião/missão (caça, biplace e helicóptero) em terceira pessoa, com
5 terroristas (TR) contra 5 policiais (CT): decolar do porta-aviões, voar
até a cidade, plantar/desarmar bombas em dois pontos.

Até agora este projeto viveu inteiramente como um artifact de arquivo único
no claude.ai. Este repositório é o ponto de partida para desenvolvê-lo num
ambiente normal (editor, versionamento de verdade, assets reais, servidor
multiplayer no futuro).

## Estrutura

- `src/` — código-fonte atual do jogo, em fragmentos JS/HTML que o script de
  build concatena num único `index.html` jogável.
  - `src_head.html` — `<head>`, CSS e esqueleto do menu/HUD
  - `src_world.js`, `src_melee.js`, `src_civ.js`, `src_heli.js`, `src_live.js`,
    `src_game.js` — motor do jogo (mundo, lutadores/aviões, civis, helicóptero,
    modo missão 5v5, loop principal)
  - `src_robot.js` / `src_robot_data.js` — personagens (modelo 3D RobotExpressive,
    da biblioteca de exemplos do three.js, licença CC0, embutido em base64)
  - `index_v7src.html`, `src_defs.js` — insumos históricos que o build ainda lê
    para montar certos trechos (mundo/armas); fazem parte do pipeline de build,
    não eram para serem editados diretamente
- `build/assemble.py` — monta tudo isso em `index.html` (na raiz do repo) e em
  `tests/game.js` (para os testes automatizados)
- `tests/` — suíte de testes automatizados: `run_real.js` é o "mock" do
  navegador/three.js que carrega `game.js` fora de um browser de verdade;
  os `t*.js` são cenários roteirizados (missão completa, rodadas só com bots,
  decolagem, troca de veículo, etc.)
- `index.html` — último build publicado (o mesmo que está no ar no claude.ai)

## Build

```bash
python3 build/assemble.py
```

Gera `index.html` (abra direto no navegador pra jogar) e `tests/game.js`.

## Testes

```bash
cd tests
npm install        # baixa o three.js real (0.128.0) usado pelo mock
node run_real.js    # sanity check básico
node tMission.js    # playthrough roteirizado de uma missão completa (TR e CT)
node tLiveR.js       # várias rodadas só com bots, checando invariantes
node tCrew.js tManualR.js tSwap.js tTakeoffR.js   # cenários específicos
```

Todos esperam 0 erros de console e "falhas 0" na saída.

## O que ficou de fora de propósito

O histórico de versões anteriores (`index_v1.html` … `index_v7src.html` fora
do que o build ainda usa, `src_*_v8.js` … `src_*_v12.js`, variantes
medievais/pré-história) e dezenas de scripts de depuração avulsos
(`dbg*.js`, `t1.js`…`t50.js` etc.) não vieram para este repositório — eram
rascunhos de uma única sessão. A partir de agora o Git é o histórico.

## Próximos passos possíveis

- Trocar texturas/geometria 100% procedural por modelos e texturas reais
  (prédios, veículos, terreno)
- Multiplayer de verdade (servidor com WebSocket) no lugar de bots
- Separar o motor do jogo em módulos de verdade (import/export) em vez de
  um único `<script>` concatenado
