# PROGRESSO

Documento de trabalho do PROMPT MESTRE. Ponto de retorno: tag git `antes-escala`
(commit `5732c18`) e cópia completa em `/tmp/bk-antes-escala`.

## Feito
- **Parte 1 (parcial):** medição de todos os objetos da Parte 2 com as malhas reais do jogo
  (ver MEDIDAS.md). Lista de sistemas e ordem de execução: mapeada por leitura dos embrulhos
  (`physTick`, `fireRay`, `planeStep`, `physReset`, `updateCamera`, `buildCol`, `bulletWorld`).
- **Parte 2 (núcleo):** escala da pessoa corrigida — `UPM=1,9`, `PSC=0,52`.
  Pessoa 1,91 m, morador 1,75 m, olho a 1,62 m, correr 5,5 m/s, pulo 1,1 m.
  Convés sem redução dupla. `tMove` e `tClimb` passando na medida nova.

- **Parte 2 (cadeia):** deslizada, mergulho, pulo de parede, empurrão, topo de escada, atropelamento,
  solidez do helicóptero e colisão avião×paraquedista refeitos na medida nova. Posto remedido em metros
  (cobertura com 4,7 m de vão), contêiner de 40 pés de verdade (2,59 m) e uma pilha de dois na cidade.
  Fotos na altura dos olhos tiradas (pessoa × jipe × posto × casa).
- **Parte 3 (entrada):** menu com **como entrar** (Rápida no ar / A pé / Completa no porta-aviões,
  padrão Rápida) e **três kits prontos** (Assalto, Choque, Atirador) — ninguém precisa passar pela loja.
  Medido: entrada rápida deixa a pessoa pronta para atirar em **0 s** (já voando) e a pé em **0 s**,
  com inimigo ao alcance em 28 s. O caminho completo continua existindo como opção.
  Fim de jogo ganhou **DE NOVO** com placar curto, sem voltar ao menu.

- **Parte 4 (combate, movimento e câmera):**
  - **Armas na tabela do documento**, medido no teste: pistola 4 acertos no tronco · 348 tiros/min · 0,52 s;
    submetralhadora 5 · 852 · 0,28 s; fuzil 4 · 648 · 0,28 s; sniper 1 tiro. Colete dá **um acerto a mais**
    nas automáticas (5 / 6 / 5) e **não salva** de um tiro que já mataria sozinho (sniper e explosão).
    Capacete segura **um** tiro na cabeça, menos do sniper. Submetralhadora perde força a partir de 20 m.
  - **Quatro sinais e quatro sons** no acerto: corpo (branco), colete (cinza-azulado, baque seco),
    cabeça (vermelho, estalo agudo) e eliminação (X grosso com anel, dois tempos descendo).
  - **Tela de morte completa**: quem foi, com que arma, a quantos metros, de que lado e o dano trocado
    ("você tirou 77 dele · levou 123 na rodada"). A tela limpa cortava esse detalhe desde sempre —
    agora a tela de morte é a única mensagem que passa inteira.
  - **Fôlego** no deslize (0,34), esquiva (0,30) e salto de parede (0,22): dá para encadear duas jogadas,
    a terceira trava; volta tudo em ~2,5 s parado. Barra fina embaixo da mira só quando falta fôlego.
  - **Pulo guardado**: apertar até 0,12 s antes de encostar vira pulo no toque (antes, acima de 0,9 m
    o Space virava esquiva no ar e o pedido se perdia). A beirada já perdoava 0,13 s.
  - **Câmera**: troca de ombro no **X** (movimento suave, lembrada nas opções), **tremor em quatro níveis**
    (desligado/leve/normal/forte), **abertura de visão na corrida** ajustável (normal/reduzida/desligada) e
    **aviso de cano bloqueado** quando a mira vê o alvo mas o cano está contra a parede.
  - Testes novos: `tResp` (16), `tAgil` (11), `tCam` (13).

## Em andamento
- Parte 3: curva da partida (3.2) e o que fazer depois de cair (3.3 conflita com "uma vida só" — ver DECISOES).

## Próximo
1. Parte 3.2: curva da partida (começo, meio e fim com ritmos diferentes).
2. Parte 7 (correções graves dos bots): `apgUnstick` reposiciona bot na frente do jogador; bot de carro empaca (2/5).
3. Medir FPS por cenário (Parte 1.5) — ainda não feito.

## Bloqueios
- Sem teste humano: tudo aqui é simulação, medição e foto.
- Parte 1.4 (50 partidas automáticas) e 1.5 (FPS por cenário) ainda não rodadas.
- Letreiro de rua da cidade continua fora de escala (parece gigante ao lado da pessoa nova).
- Locomotiva com 8,5 m: aceitável para bitola métrica, mas abaixo do alvo do documento (20 m).
