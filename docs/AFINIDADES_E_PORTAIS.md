# Afinidades Elementais e Portais Dimensionais (Fase E, parte 1)

Começado em 08/12/2026. As decisões do Yuri estão em `GRAU_2_MODOS_E_MECANICAS.md` (seção 7 e modo 6); **números e o que não estava definido são proposta do Claude, a confirmar.**

## O que é, em uma frase

Todo dia da semana abre **um portal de um elemento** (segunda fogo, terça gelo, quarta relâmpago, quinta terra, sexta vento, sábado sagrado, domingo sombrio). Cada portal tem **uma regra de luta** diferente. Vencer dá **Cristais de Afinidade** daquele elemento, que sobem a **Afinidade** (nível 0 a 10) do elemento, de toda a conta.

## Portais (regras em `src/rules/portais.ts`, funções em `src/game/portais.ts`)

- **3 entradas por dia**, sem acúmulo. Abrir o portal de outro dia custa 1 Chave de Fenda (50 Diamantes). Dia e virada seguem Brasília.
- **Dificuldades:** Normal, Difícil e Pesadelo, com 3, 5 e 8 cristais por vitória.
- **Regras** (viram `ModificadoresDeLuta`, uma transformação antes da luta, sem tocar o motor):

| Portal | Regra | Estado |
| --- | --- | --- |
| Fogo (Cinzas) | Sem cura para os dois lados | **falta o gancho "sem cura" no motor** (entra com o golden master verde); por enquanto não muda nada |
| Gelo (Geada) | Agilidade dos dois −30% | pronto |
| Relâmpago (Tempestade) | Dano de todos +30% | pronto |
| Terra (Pedra) | Dano mágico dos dois −50% | pronto |
| Vento (Vendaval) | O monstro alterna dois elementos | pronto (proposta: Vento e Relâmpago) |
| Sagrado (Aurora) | Sem críticos | pronto |
| Sombrio (Eclipse) | Dano físico dos dois −50% | pronto |

## Afinidades (`src/rules/afinidades.ts`, `src/game/afinidades.ts`)

- **7 trilhas**, nível 0 a 10, uma por elemento. Subir do nível n−1 para n custa **5 × n cristais** (275 até o 10).
- **+1% de dano e +1% de resistência** ao elemento por nível (+10% no 10). **Marco no 5:** +10% de chance relativa de aplicar o status do elemento. **Marco no 10:** a assinatura do elemento (Fogo: Queimadura +1 rodada; Gelo: Congelamento tira +10% de Agilidade; Relâmpago: +10% de Paralisia; Terra: +10% de Sobreescudo máximo; Vento: +10% de Agilidade; Sagrado: +10% de cura e dano extra contra Sombrio; Sombrio: 3% de vida roubada nos golpes sombrios). Nomes e textos provisórios.
- Soma com as gemas de Ataque e Resistência elemental e a Runa Elemental (de propósito).

## Lotes

| Lote | Entrega | Estado |
| --- | --- | --- |
| E1 | Regras como dados e funções puras (Afinidades, Portais, regra → modificador), testes | **Feito (08/12/2026)** |
| E2 | Servidor do portal: entradas por dia, Chave de Fenda, luta com o modificador, cristais; rota | falta |
| E3 | Afinidades na ficha e no motor (dano, resistência, marcos, assinaturas), Poder e simulação do melhor caso; gancho "sem cura" para o Portal das Cinzas | falta |
| E4 | Telas: Portais (no livro das Provações, como o Poço) e Afinidades (seção do Desenvolvimento), prévia e prints; arte provisória por código | falta |

## Pontos a conferir com o Yuri

1. Os dois elementos do Vendaval (proposta: Vento e Relâmpago).
2. O Portal das Cinzas só vale depois do gancho "sem cura" no motor; se preferir, a regra pode mudar para uma que já exista.
3. Onde fica a entrada: nas Provações (como o Poço e o Labirinto) ou num ícone próprio.
4. Nomes dos portais e das assinaturas (provisórios).
