# Poder Total: o que conta e o máximo hoje

03/12/2026. **Proposta do Claude, a confirmar pelo Yuri.** Pedido: tudo o que muda atributo, % etc. tem que dar Poder, e uma simulação do Poder máximo até agora.

## 1. Como o Poder é calculado

Poder Total = soma dos 7 atributos finais + habilidades de armadura + **Poder dos bônus** (novo).

Régua do Poder dos bônus: o valor **máximo** (pico da gema Divina) de qualquer bônus secundário vale **20 de Poder**, o mesmo de 20 pontos de atributo. O preço por unidade sai do pico de cada bônus. Bônus de economia (XP, ouro, material raro) valem **8** no pico, porque não ajudam a lutar.

| Fonte | Peso |
| --- | --- |
| Pontos de atributo (base, Reforço, equipamento, gemas, cartas, emblemas, colecionáveis) | 1 por ponto (já era assim) |
| Habilidades de armadura | 2 por nível (exclusivas de monstro 4) |
| HP das peças | 1 de Poder a cada 5 de HP |
| Defesa das peças | 1 por 1 |
| Dano físico/mágico %, crítico, chance de status, HP %, resistência elemental, Sobreescudo | pelo pico do bônus equivalente (20 no pico) |
| Bônus de gema que não são atributo (Dano final, Dano crítico, Penetração, Mitigação, Reduções, Roubo de vida...) | valor ÷ pico × 20 |
| Habilidade principal das gemas de assinatura | 4 por nível |
| Emblemas (Defesa %, dano elemental, reduções, efeitos de luta, status) | pelo pico equivalente; efeito condicional vale metade |
| Habilidade de gatilho de emblema | 10 cada |
| Bônus de conjunto Divino | 25 por passiva (2, 4 e 5 peças); 60 a passiva única das 6 peças |

Sem contar duas vezes: bônus de gema que já viram atributo, HP, dano % etc. na ficha (por exemplo Força em pontos ou %, Dano físico) entram só pelo caminho deles. As cartas da Alma, a coleção, a maestria e o Reforço já entravam pelos atributos e percentuais e continuam assim.

Código: `src/rules/poderTotal.ts` (pesos), `src/game/poderDosBonus.ts` (cálculo, com a lista de partes), ligado em `derivadosComReforco` e `poderTotalDe` (`characterService`). O Poder guardado muda no próximo cálculo de cada personagem.

## 2. Poder máximo hoje (simulação)

Nível 60 com todos os pontos na distribuição da classe, conjunto Divino 12★ completo (Seraphyel, 6 peças no nível máximo, atributos no meio da faixa, arma de 175 pontos), 11 gemas Divinas com os 5 bônus da classe **no pico**. Código: `src/game/poderMaximoSimulacao.ts`.

| Classe | Atributos | Hab. de armadura | Bônus (novo) | **Total** |
| --- | ---: | ---: | ---: | ---: |
| Bárbaro | 1103 | 32 | 1312 | **2447** |
| Cavaleiro | 892 | 32 | 1492 | **2416** |
| Feiticeiro | 1107 | 32 | 1297 | **2436** |
| Bandido | 1104 | 32 | 1286 | **2422** |
| Profeta | 1103 | 32 | 1307 | **2442** |
| Samurai | 1110 | 32 | 1297 | **2439** |

Partes do bônus do Bárbaro (1312): HP das peças 86, Defesa das peças 145, Dano físico % 260, resistência elemental 26, bônus secundários das gemas 660, conjunto Divino 135. No Cavaleiro (1492), as gemas defensivas somam 1100.

### Árvore dos Caminhos (05/12/2026, proposta a confirmar)

Os nós de gancho da Árvore contam no Poder: Modificador 12, Condicional 7, Pedra Angular 20 (`poderDosGanchosDaArvore`). No melhor caso (60 pontos) a Árvore soma de +527 a +552 por classe; veja `docs/ARVORE_MELHOR_CASO.md`.

### Runas de Habilidade (08/12/2026, pesos aprovados pelo Yuri)

Cada runa equipada (até 3, da classe ou da subclasse atual) soma pela raridade: Comum 4, Raro 6, Muito raro 8, Épico 10, Lendário 13,
Mítico 16, Divino 20 (`poderDasRunas`). Com 3 Divinas, +60. A Ritmo não soma aqui: a Agilidade dela já conta como atributo. Detalhes em
`docs/POCO_SEM_FUNDO.md`, seção 13.

## 3. Leitura e pontos a decidir

- Os bônus passam a ser **~54% do Poder máximo**; as 11 gemas Divinas sozinhas valem 1100 (55 bônus no pico × 20). Se for demais, baixe o `PODER_NO_PICO_DO_BONUS`.
- As classes ficam a ~1% uma da outra (2416 a 2447): o peso por pico equilibra os builds.
- **Fora desta simulação** (entram sozinhos no Poder de quem os tem, mas o teto ainda não foi simulado): cartas da Alma no máximo, emblemas Míticos, colecionáveis, maestria, Reforço no máximo, Customização e gemas de assinatura nas peças. O Poder máximo real é, portanto, maior que a tabela.
- Decidir: pesos de economia (8), passivas de conjunto (25 e 60) e gatilho de emblema (10) são chutes iniciais.
