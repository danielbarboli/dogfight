# DECISÕES

## 2026-12-29 · Escala: encolher a pessoa, não aumentar o mapa
**Escolhido:** `UPM = 1,9` unidade por metro e `PSC = 0,52` como fator único do corpo
(`src/src_defs.js`). Tudo que é do tamanho de gente passou a sair desse par: malha (`FS`),
colisão (`BODY_R`), altura do corpo, olho, degrau, salto de apoio, escalada e velocidades.

**Por quê:** a medição mostrou que carro, rua, casa e prédio já estavam na escala certa
(carro de 4,3 m). Só a pessoa estava fora, com 3,67 m de altura e correndo a 11 m/s.
Mexer no mapa significaria refazer terreno, estrada, trilho, ilha e voo sem necessidade.

**Descartado:** aumentar o mundo (custo alto, risco alto, mexe no voo aprovado);
manter o boneco grande e só reduzir a velocidade (continuaria parecendo maquete).

**Efeito colateral aceito:** o convés deixou de ter redução própria (`DECK_SZ` de 0,62 para 1),
senão a pessoa ficaria encolhida duas vezes lá.

**Ganho inesperado:** com 0,96 m de largura (antes 1,84 m) a pessoa **passa pelas portas das
casas** — o teste que acusava "dentro da parede" agora acusa, corretamente, alguém dentro de casa.

## 2026-12-29 · Velocidades vieram do documento, não da escala
Correr virou 5,5 m/s (10,45 u/s) em vez de simplesmente multiplicar 21 por 0,52 (10,9).
A diferença é pequena e o número do documento é o de uma pessoa de verdade.

## 2026-12-29 · Testes que cobravam a escala velha foram corrigidos
`tMove` exigia escalar muro de 2,6 a 3,9 m e arrancar a 18 u/s. Na medida nova isso seria
um boneco de 2 m pulando um muro de quase 4. Os limites passaram a sair de `RUN`, `bodyR`,
`VLOW` e `VMAX`, e não de números soltos.
