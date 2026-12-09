# Exemplo de equipamentos 12★: o conjunto Divino do Seraphyel

Versão de 01/12/2026. **Proposta do Claude, a confirmar pelo Yuri**: serve para aprovar o modelo antes de repetir nos outros 11 monstros 12★. **Aprovado pelo Yuri em 01/12/2026 e já no jogo para os 12 monstros 12★** (ver "Estado no jogo" no fim).
Regras decididas pelo Yuri: no 12★ cada monstro tem **uma arma Mítica e uma Divina** (em árvore, a Divina evolui da Mítica) e **só armadura Divina** (sem Mítica), com **bônus de
conjunto** de 2 a 6 peças, **um encaixe de gema extra por peça Divina** e os materiais de mundo Divinos como pedidos. Base de dano da 12★: **204**.

## As duas armas
| | Arma 1, Mítica (posição 1) | Arma 2, Divina (posição 2) |
| --- | --- | --- |
| Atributo sorteado | 101 a 150 pontos | **151 a 220 pontos** |
| Dano fixo | 204 | 214 (+5%) |
| Elemento e status | fogo | fogo e sagrado, mais Queimadura |
| Como se obtém | forjada direto dos materiais | **evolui da Mítica**, que é consumida |
| Receita (proposta) | 3 Gemas da Chama Celeste, 3 Corações do Serafim Caído, 2 Ossos do Primeiro Colosso, 2 Minérios de Adamante, 1 Seiva de Yggdrasil, 2 diversos Míticos, 1.200 de ouro | 3 Gemas, 4 Corações, **2 Essências do Serafim Caído**, 3 Chifres Celestes, 3 Cristais do Último Céu, 1 Flor do Último Sol, 2 diversos Divinos, 2.400 de ouro |
| Customização | até +20 pontos (Bilhete de melhoria) | até **+40 pontos** (Bilhete de customização divina), 20.000 de ouro cada |
| Gemas | os encaixes normais | os encaixes normais **mais 1 extra** |

Nomes por categoria (proposta): Mítica, *Asa Queimada* (espada grande), *Katana da Pena Ardente*, *Lança do Hino Rubro*, *Égide das Seis Asas*, *Grimório do Coro Incandescente*,
*Cajado do Serafim*. Divina, *Queda do Serafim*, *Lâmina da Última Nota*, *Lança do Céu Rachado*, *Baluarte da Auréola Eterna*, *Códice do Hino da Queda*, *Cetro do Serafim Caído*.

## O conjunto de armadura Divino (5 peças, estilo veloz)
| Peça | Atributo fixo (nível 0 → 30) | Habilidades de armadura (proposta) |
| --- | --- | --- |
| Elmo da Auréola Queimada | 204 de Vida → 265 | **Asas de Seraphyel** nível 3 (a exclusiva do conjunto) |
| Peitoral das Seis Asas | 61 de Defesa → 79 | Olho Crítico nível 2 e Ataque de Fogo nível 1 |
| Luvas da Pluma Incandescente | 128 de Vida → 166 | Extensor de Agilidade nível 2 |
| Perneiras do Hino da Queda | 51 de Defesa → 66 | Resistência a Fogo nível 2 |
| Botas das Cinzas Sagradas | 26 de Agilidade → 34 | Bênção Divina nível 3 |

- Cada peça sorteia **45 a 60 pontos** de Arcano, Vigor ou Vitalidade; o conjunto soma **13 níveis** de habilidade de armadura (3 + 3 + 2 + 2 + 3), com pelo menos 1 por peça.
- **Receita por peça (proposta):** monstro (Gema da Chama Celeste, Coração do Serafim Caído, **Essência do Serafim Caído**, esta Divina: 1 no elmo, nas luvas e nas botas, 2 no peitoral e
  nas perneiras) e mundo Divino (Osso de Deus Caído ou Chifre Celeste, Minério Divino ou Cristal do Último Céu, Flor do Último Sol), com 2 diversos Divinos no peitoral e nas
  perneiras. Ouro: 1.450, 2.400, 950, 1.920 e 950. Forjada **direto** dos materiais.
- Cada peça tem **1 encaixe de gema extra**, e **sobe do nível 0 ao 30 com orbes**, como as outras armaduras.
- **Asas de Seraphyel** (exclusiva, proposta): nível 1 com 2 peças, 2 com 4 peças, 3 com 5 peças: dano de Fogo e de Sagrado +5%, +10% e +15%, Agilidade +4%, +8% e +12%, e no nível 3
  chance de Queimadura +10% (relativo). É regra nova do motor (como as outras exclusivas).

## Os bônus de conjunto Divino (só o Divino; degrau inicial em 2 peças, decidido pelo Claude)
Contam as 5 peças de armadura **e a arma Divina** (6 peças do mesmo conjunto); os degraus somam.

| Peças | Passiva (proposta) |
| --- | --- |
| 2 | +15% de resistência a fogo e a sagrado |
| 4 | +10% de dano de fogo e +10 pontos na chance de Queimadura |
| 5 | a cada 3 golpes dados, o próximo ignora 15% da defesa |
| 6 | **passiva única, *Seis Asas*:** a cada 4 rodadas, um golpe extra de 60% de dano, alternando fogo e sagrado |

A passiva única exige as 6 peças do **mesmo** conjunto (peças misturadas não contam). As passivas são regras novas do motor (golden master regravado, uma de cada vez).

## Perguntas para o Yuri
1. As duas armas (Mítica e Divina) e as 5 peças Divinas com essas receitas e habilidades servem de modelo?
2. Os 4 degraus (2, 4, 5 e 6 peças) estão bons, ou prefere os degraus em 2, 3, 4, 5 e 6?
3. A Divina evolui da Mítica e a armadura é forjada direto: ok?

## Estado no jogo (01/12/2026)
- **Armas:** 12 Míticas e 12 Divinas em árvore (a Divina consome a Mítica), todas com ouro de 1.200 e 2.400 (base 204). Nomes das 6 categorias de cada uma em `armasCatalogo.ts`.
- **Armaduras:** 60 peças Divinas (12 conjuntos de 5), forjadas direto dos materiais, com 13 níveis de habilidade de armadura e uma exclusiva por conjunto (12 novas, "Parte 9").
- **Bônus de conjunto:** os 12 conjuntos, com as 4 passivas e o degrau inicial (2 ou 3), em `src/rules/bonusDeConjunto.ts`, só dados por ora (sem efeito no combate).
- **Exclusivas:** as 12 do 12★ já valem no combate (como as outras 8 da 10★ e da 11★).
- **Passivas de conjunto: as 48 valem.** As 19 periódicas (a cada N rodadas ou golpes e ao receber um golpe) agem no fim de cada rodada, em `combate/passivasPeriodicas.ts`: o golpe extra é um % do **golpe médio** que o personagem deu (sem defesa), o Sobreescudo é % da Vida até o teto, e as de "ignora a defesa" viraram golpes extras equivalentes (Hino Penetrante 25%, Ruína 30%, Monte Esquecido e Inverno/Fim dos Mundos sem o "ignora"). Valem em **qualquer modo**: contra monstros (Caçada, torres, chefes), em grupo (cada aliado usa as suas) e no PvP (Arena e Campeonato, nos dois lados). As 29 fixas: resistências, dano por elemento, pontos de chance de status, Agilidade, mitigação, cura pelo dano e dano com pouca vida, contando as peças do **mesmo** conjunto (as 5 de armadura e a arma Divina como 6ª). O golden master não mudou.
- **Telas (01/12/2026):** a Ficha (aba Equipamentos) tem o bloco "Conjunto Divino" com a contagem (3/6), as 6 marcas, os 4 degraus (ativos e bloqueados, com quantas peças faltam) e o próximo degrau; a tela de Armaduras e a de armas mostram o mesmo bloco no painel da peça e da arma Divinas. Arte provisória em `scripts/arte/conjunto.px.js`. **Arte das 40 armas** (10★ a 12★): ver `docs/ARTE_DAS_ARMAS_GRAU_2.md`.
- **Falta:** as gemas extras (o sistema de gemas vem depois), mostrar os bônus ativos na ficha e a arte.
