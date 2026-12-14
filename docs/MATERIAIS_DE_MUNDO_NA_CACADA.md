# Materiais de mundo na Caçada

**Data:** 14/12/2026. **Decisão do Yuri:** os materiais de mundo (ossos, minérios, plantas e diversos) podem cair dos monstros da Caçada de 1★ a 12★, de acordo com as raridades. **As chances abaixo são proposta, a confirmar.**

## Como funciona (já no código: `sortearMateriaisDeMundo`, em `src/game/cacada.ts`)

- A cada vitória, para **cada raridade de material que o monstro dropa**, há um sorteio. Se acertar, cai **um** osso, minério ou planta daquela raridade (um dos 5; os diversos seguem a regra antiga de 1%).
- Os monstros **10★ e 11★** sorteiam também a raridade **Mítica**: um osso, minério ou planta Mítico e, à parte, 1% de um dos dois diversos Míticos (que também não tinham fonte).
- Os monstros **12★** sorteiam a raridade **Divina** pelos próprios drops.
- Os sorteios usam índices só deles: os outros drops e o golden master não mudam.

| Raridade | Chance por vitória (proposta) | Cada material (1 de 5) | Vitórias esperadas para 1 de um material específico |
| --- | --- | --- | --- |
| Comum | 5% | 1,0% | 100 |
| Raro | 4% | 0,8% | 125 |
| Muito raro | 3% | 0,6% | 167 |
| Épico | 2% | 0,4% | 250 |
| Lendário | 1,5% | 0,3% | 333 |
| Mítico (10★ e 11★) | 1% | 0,2% | 500 |
| Divino (12★) | 0,5% | 0,1% | 1.000 |

Comum a Épico também vêm da Expedição (já existia); Lendário, Mítico e Divino passam a ter fonte só na Caçada.

## Ponto de atenção

As receitas pedem de 2 a 4 de cada material. No Divino, 1.000 vitórias por unidade de um material específico é muito: se parecer demais, subir a chance Divina para 1% (500 vitórias) ou dar mais de uma unidade por drop. O Entomologista (bônus do diverso) e a Sorte do caçador **não** afetam este sorteio; dá para ligar depois.

## Onde aparece

A Mochila, no detalhe do item, mostra "Onde conseguir" com a raridade e a chance.
