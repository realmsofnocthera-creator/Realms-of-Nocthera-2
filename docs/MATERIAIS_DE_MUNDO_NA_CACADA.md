# Materiais de mundo na Caçada

**Data:** 14/12/2026. **Decisão do Yuri:** os materiais de mundo (ossos, minérios, plantas e diversos) podem cair dos monstros da Caçada de 1★ a 12★, de acordo com as raridades. **As chances abaixo são proposta, a confirmar.** Em 15/12/2026 o Yuri subiu o Divino para 1% e limitou cada drop a **no máximo 3 unidades** (1 a 3, sorteadas por igual).

## Como funciona (já no código: `sortearMateriaisDeMundo`, em `src/game/cacada.ts`)

- A cada vitória, para **cada raridade de material que o monstro dropa**, há um sorteio. Se acertar, caem **de 1 a 3 unidades** de um osso, minério ou planta daquela raridade (um dos 5; os diversos seguem a regra antiga de 1%).
- Os monstros **10★ e 11★** sorteiam também a raridade **Mítica**: um osso, minério ou planta Mítico e, à parte, 1% de um dos dois diversos Míticos (que também não tinham fonte).
- Os monstros **12★** sorteiam a raridade **Divina** pelos próprios drops.
- Os sorteios usam índices só deles: os outros drops e o golden master não mudam.

| Raridade | Chance por vitória (proposta) | Cada material (1 de 5) | Vitórias esperadas para 1 unidade de um material específico (sem contar as 1 a 3 unidades por drop) |
| --- | --- | --- | --- |
| Comum | 5% | 1,0% | 100 |
| Raro | 4% | 0,8% | 125 |
| Muito raro | 3% | 0,6% | 167 |
| Épico | 2% | 0,4% | 250 |
| Lendário | 1,5% | 0,3% | 333 |
| Mítico (10★ e 11★) | 1% | 0,2% | 500 |
| Divino (12★) | 1% | 0,2% | 500 |

Comum a Épico também vêm da Expedição (já existia); Lendário, Mítico e Divino passam a ter fonte só na Caçada.

## Efeito das 1 a 3 unidades

Cada drop rende em média **2 unidades**, então os números da coluna acima caem pela metade na prática: um material Divino específico sai, em média, a cada ~250 vitórias (1 unidade por drop em média 2), e um Mítico a cada ~250. O Entomologista (bônus do diverso) e a Sorte do caçador **não** afetam este sorteio; dá para ligar depois.

## Onde aparece

A Mochila, no detalhe do item, mostra "Onde conseguir" com a raridade e a chance.
