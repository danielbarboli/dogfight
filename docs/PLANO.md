# Plano técnico — Dogfight

Regra de cada etapa: editar `src/`, montar com `python3 build/assemble.py`, conferir (`node --check tests/game.js`, nomes duplicados), rodar os testes do bloco, tirar prints com `tools/look.js`, commit, push, publicar.

## Etapa 1 — Som (src/index_v7src.html, src_snd.js, src_smp.js, build/assemble.py)
- [feito] Curva de volume por distância (`att`): cai rápido depois de 35 m, zero além de 1100 m. Explosão usa curva própria (`attB`), que alcança mais longe.
- [feito] Buzina de início de round em tom suave (estava em build/assemble.py, por isso a troca anterior não entrava).
- [já existia] Atraso pela distância, filtro de agudos, lado esquerdo/direito (`sndAt`), limite de 26 amostras simultâneas.
- [a fazer] Prioridade por tipo (passo, bomba, míssil nunca cortados), abafamento em interior e na cabine, mudança de tom do avião passando, ambiente por lugar, volumes separados no menu.
- Teste: tests/tSnd.js + registro dos primeiros segundos (cena `sn0`).

## Etapa 2 — Física dos prédios (src_ruin.js, src_demol.js, src_tko.js)
- [feito] Bloco que acorda e para no mesmo lugar mais de duas vezes vira lasca (não fica em laço).
- [já existia] Dano por bloco, tombo para o lado do impacto, vizinho atingido pelo tombo, esmagamento, poeira, monte de entulho.
- [feito] Onda de explosão estoura janelas dos prédios em volta (até 3 por explosão).
- [já existia] Hangar se desfaz em chapas e deixa ruína queimando.
- [feito] Incêndio em prédio: explosão na fachada pode pegar fogo, a chama sobe os andares, solta blocos e machuca quem chega perto (até 4 ao mesmo tempo).
- [a fazer], torres da usina e antena do radar em etapas, poste e árvore caindo.
- Teste: tests/tRuin2.js, tests/tFloat.js, tests/tDemol.js.

## Etapa 3 — Gráficos da cidade (src_world.js, src_altop.js, src_alto.js)
- [feito] Mobiliário de rua na praia (398 peças, 4 malhas, com colisor).
- [feito] Relevo de fachada nos prédios por mapa de normais gerado do desenho de vidro/parede (sem geometria nova, não pesa na demolição).
- [a fazer] mobiliário na vila; meio-fio; marcas de bala e poeira de pneu.
- Teste: prints st1–st4 e k1–k7, tests/tWalk.js, tests/tDrive.js.

## Etapa 4 — Desempenho (src_perf.js, src_base.js)
- [feito] Sombra renovada com menos frequência em voo alto.
- [já existia] Qualidade automática por FPS (nitidez, sombra, vegetação) e matrizes de bonecos distantes congeladas.
- [a fazer] Teto de partículas por FPS, pré-aquecer primeira explosão e paraquedas, escolha manual de qualidade no menu.
- Medida: tools/prof.js aqui; no PC do Daniel, print do F3.

## Etapa 5 — Jogabilidade (src_melee.js, src_crew.js, src_idea.js, src_apg.js)
- [a fazer] Teste do bot motorista (tCrew), bot na água rasa, pouso manual na base, amostra de balanceamento de 40 partidas, polícia levando a bomba, revisão do modo "Cidade da praia".
- Depois: classes, reviver, armas novas, mapa grande, menu de opções.

## Fora do alcance da página publicada
Multiplayer real (precisa de servidor).

## Etapa 6 — Interface
- [feito] Painel de opções (tecla O): volume, sensibilidade, eixo invertido, qualidade automática ou fixa; guardado no navegador.
- [já existia] Marca de bala na parede, pré-aquecimento da primeira explosão.
- [a fazer] Mapa grande, volumes separados por tipo, remapear teclas.
