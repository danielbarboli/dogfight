# MEDIDAS

Escala do mundo: **1 metro = 1,9 unidade** (`UPM` em `src/src_defs.js`).
Medida de referência: o carro tem 8,2 u de comprimento, e um jipe real tem 4,3 m → 8,2 / 4,3 = 1,9.

## Parte 2 — proporção

Medições feitas com `Box3.setFromObject` nas malhas de verdade, em partida rodando
(`/tmp/med.js`, `/tmp/med2.js`). "Antes" = commit `5732c18`.

| Objeto | Antes (u) | Antes (m) | Depois (u) | Depois (m) | Alvo (m) |
| --- | --- | --- | --- | --- | --- |
| Soldado (topo da cabeça) | 6,97 | 3,67 | 3,63 | **1,91** | 1,75 a 1,9 |
| Morador | 3,99* | 2,10 | 3,32 | **1,75** | 1,75 |
| Olho (EYE) | 6,1 | 3,21 | 3,08 | **1,62** | 1,62 |
| Raio de colisão | 1,75 | 0,92 | 0,91 | 0,48 | 0,4 a 0,5 |
| Degrau automático (STEPUP) | 2,4 | 1,26 | 1,25 | 0,66 | 0,6 a 0,7 |
| Mureta que pula correndo (VLOW) | 4,7 | 2,47 | 2,44 | 1,29 | 0,9 a 1,3 |
| Muro mais alto que escala (VMAX) | 8,4 | 4,42 | 4,37 | 2,30 | 2,2 a 2,5 |
| Correr | 21 u/s | 11,1 m/s | 10,45 | **5,5** | 5,5 |
| Andar mirando | 10 u/s | 5,3 | 5,70 | 3,0 | 3,0 |
| Agachado | 7 u/s | 3,7 | 3,80 | 2,0 | 2,0 |
| Altura do pulo | 2,50 | 1,32 | 2,09 | 1,10 | 1,1 |
| Carro (comp × larg × alt) | 8,2 × 3,9 × 3,24 | 4,3 × 2,05 × 1,7 | igual | igual | 4,2 × 1,9 × 1,8 |
| Casa (altura mediana) | 11,8 | 6,2 | igual | igual | 4,5 a 9 |
| Prédio (altura mediana) | 31,6 | 16,6 | igual | igual | 19 a 21 (6 andares) |
| Rua interna | 13 | 6,8 | igual | igual | 7 a 8,5 |
| Estrada | 8 | 4,2 | igual | igual | 7 a 8,5 |
| Locomotiva (comp × alt × larg) | 16,1 × 5,4 × 4,3 | 8,5 × 2,85 × 2,26 | igual | igual | 20 × 3,8 × 2,9 |
| Avião (envergadura × comp) | 18,1 × 14,7 | 9,5 × 7,7 | igual | igual | 11 × 9 |
| Posto: pé-direito da cobertura | 5,66 | 2,98 | igual | igual | 4,5 a 5 |

\* o morador já nascia com `sz` entre 0,92 e 1,05; o valor é o de um adulto médio.

### Conclusão da medição
O mundo construído (carro, rua, casa, prédio) já estava **na escala certa**. Quem estava fora era
**a pessoa**, quase o dobro do tamanho — e as velocidades, que eram de gigante (11 m/s correndo).
Por isso a correção foi feita só no boneco (`PSC = 0,52`), e não no mapa.

### Ainda fora de medida (fila de correção)
1. **Estrada com 4,2 m** de largura: cabe uma faixa e meia. Alvo 7 a 8,5 m.
2. **Locomotiva com 8,5 m** de comprimento: metade de um vagão real (20 m).
3. **Posto: pé-direito de 2,98 m** na cobertura — caminhão não passa. Alvo 4,5 a 5 m.
4. **Avião com 9,5 m de envergadura**: perto do alvo (11 m), mas o comprimento (7,7 m) está curto.
5. **Prédios com 16,6 m medianos**: equivale a 5 andares; os de "12 andares" têm 33 m (alvo 38 a 42).
