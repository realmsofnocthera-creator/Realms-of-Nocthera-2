# Exemplo de equipamentos 10★: o conjunto do Gravoskar

Versão de 01/12/2026. **Proposta do Claude, a confirmar pelo Yuri**: serve para aprovar o modelo antes de repetir nos outros 11 monstros. **Aprovado pelo Yuri em 01/12/2026 e já no jogo para os 4 monstros 10★ e os 4 da 11★** (ver "Estado no jogo" no fim).
Segue o conjunto Mítico do Dravakhar (9★) como padrão (`armasCatalogo.ts` e `armadurasCatalogo.ts`), com a base de dano da 10★ (144).
Regras já decididas: duas armas **Míticas** por monstro na 10★, um conjunto de armadura **Mítico** de 5 peças, **sem bônus de conjunto** (só o Divino tem) e **sem evolução
para Divino** (só os 12★ evoluem).

## As duas armas (as seis categorias recebem nomes próprios)
| | Arma 1 (posição 1) | Arma 2 (posição 2) |
| --- | --- | --- |
| Raridade | Mítica (101 a 150 pontos de atributo sorteado) | Mítica |
| Dano fixo | **144** | **151** (+5% por arma da árvore) |
| Elemento e status | terra | terra, mais status **Paralisia** (o tremor do Gravoskar) |
| Como se obtém | forjada direto dos materiais, sem consumir outra arma | **evolui da Arma 1**, que é consumida |
| Receita (proposta) | 3 Punhos de Rocha Viva, 3 Corações da Raiz Partida, 2 Ossos do Primeiro Colosso, 2 Minérios de Adamante, 1 Seiva de Yggdrasil, 2 diversos Míticos, 850 de ouro | 3 Punhos, 4 Corações, 3 Presas do Abismo Profundo, 3 Cristais das Raízes Primordiais, 1 Seiva de Yggdrasil, 2 diversos Míticos, 1.690 de ouro |
| Customização | até +20 pontos, 20.000 de ouro e 1 Bilhete de melhoria cada | igual |

Nomes por categoria (proposta): Arma 1, *Raiz Partida* (espada grande), *Corte da Casca* (katana), *Lança do Tronco Caído* (lança), *Baluarte de Raízes* (espada e escudo),
*Códice da Floresta Viva* (grimório), *Cajado do Titã Verde* (cajado). Arma 2, *Coração da Floresta* (espada grande), *Lâmina do Musgo Eterno* (katana), *Empaladora do
Titã* (lança), *Muralha Primordial* (espada e escudo), *Tratado das Raízes Partidas* (grimório), *Cetro da Ilhota Flutuante* (cajado).

## O conjunto de armadura Mítico (5 peças, estilo guardião)
| Peça | Atributo fixo (nível 0 → nível 30) | Habilidades de armadura (proposta) |
| --- | --- | --- |
| Elmo da Casca Partida | 144 de Vida → 187 | **Casca de Gravoskar** nível 3 (a habilidade exclusiva do conjunto) |
| Peitoral do Titã de Musgo | 43 de Defesa → 56 | Reforço de Defesa nível 2 e Reforço de Vida nível 1 |
| Luvas de Raiz Petrificada | 90 de Vida → 117 | Resistência a Tremor nível 2 |
| Perneiras do Tronco Caído | 36 de Defesa → 47 | Sobrevivente nível 2 |
| Botas de Seiva Fossilizada | 18 de Agilidade → 23 | Bloqueio nível 2 |

- Cada peça sorteia 30 a 45 pontos de Arcano, Vigor ou Vitalidade (a faixa do Mítico).
- Os níveis de habilidade somam **12** no conjunto (3 + 3 + 2 + 2 + 2), com pelo menos 1 por peça, como o Mítico do Oryndrak. Níveis iguais de peças e conjuntos diferentes se
  somam até o máximo da habilidade, e dá para misturar com peças de outros conjuntos.
- **Casca de Gravoskar** (exclusiva, proposta): nível 1 com 2 peças do conjunto, nível 2 com 4 peças, nível 3 com 5 peças (a mesma regra das exclusivas da 9★): o personagem
  começa a luta com Sobreescudo de 5%, 8% e 12% da Vida. Como toda exclusiva, é regra nova do motor de combate, então entra depois, com o golden master regravado.
- Receita de cada peça (proposta): Punhos de Rocha Viva e Corações da Raiz Partida (2 a 4 de cada, pela peça), materiais de mundo Lendários, ouro de 1.000 a 1.660.

## O que muda do modelo da 9★
1. As duas armas da 10★ são **Míticas** (na 9★ a árvore tem uma Lendária e uma Mítica).
2. A base de dano sobe de 141 para 144, e a faixa dos pontos de atributo é a mesma do Mítico da 9★.
3. Não há bônus de conjunto nem Divino neste conjunto.

## Perguntas para o Yuri
1. As duas armas Míticas do mesmo monstro formam uma árvore (a segunda consome a primeira) ou são duas armas independentes? Propus a árvore, como na 9★.
2. Os nomes e a distribuição das habilidades de armadura acima estão bons como modelo?
3. A Casca de Gravoskar com Sobreescudo no início da luta funciona como exclusiva do conjunto?

## Estado no jogo (01/12/2026)
- **Árvore aprovada:** a 2ª arma evolui da 1ª. Nomes, habilidades de armadura e a Casca de Gravoskar aprovados pelo Yuri; o mesmo padrão vale para Nythralis, Umbrakhaan e Morthalak.
- **No código:** 8 armas Míticas (`armasCatalogo.ts`), 20 peças (`armadurasCatalogo.ts`) e 4 habilidades exclusivas (`habilidadesArmadura.ts`, "Parte 7").
  O ouro das armas segue a regra do catálogo (850 e 1.690); o das peças é o da 9★ escalado pela base da 10★.
- **Materiais de mundo novos (decididos pelo Yuri):** 7 **Míticos** e 7 **Divinos**, no mesmo molde dos outros (2 ossos, 2 minérios, 1 planta, 2 diversos). **Fonte (decidida pelo Yuri em 14/12/2026):** os materiais de mundo caem dos monstros da Caçada, pela raridade (Mítico nos 10★ e 11★, Divino nos 12★); chances em `docs/MATERIAIS_DE_MUNDO_NA_CACADA.md`.
- **Efeito no combate:** as 20 exclusivas (10★ a 12★) já valem, na tabela de `habilidadesArmaduraCombate.ts` e `habilidadesArmaduraEfeitos.ts`: dano por elemento, chance de status, Agilidade, mitigação, resistência, cura pelo dano, dano devolvido e o Sobreescudo inicial da Casca de Gravoskar (que subiu o teto dele; o texto do nível 3 virou "mitigação +5%"). O golden master não mudou. Sem arte (armas e ícones).
