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

## Em andamento
- Parte 2: cadeia do corpo — câmera, arma na mão, assento de veículo, paraquedas, tela.
- Parte 2: objetos fora de medida (estrada estreita, locomotiva curta, cobertura do posto baixa).

## Próximo
1. Fotos de comparação com régua (Parte 2.8).
2. Bateria completa de testes depois da escala.
3. Parte 3 (ritmo da partida): entrada rápida e primeiro tiro em 45 s.

## Bloqueios
- Sem teste humano: tudo aqui é simulação, medição e foto.
