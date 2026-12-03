# Labirinto das Raízes — proposta do modo (03/12/2026)

**Proposta do Claude, a confirmar pelo Yuri.** Nenhum número aqui está decidido. Base: `GRAU_2_MODOS_E_MECANICAS.md` (modo 1: 15 salas, mesma semente para todos, HP que passa de sala, Bênção das Raízes, 12 pontos da Árvore, 4 gemas exclusivas). Os textos (salas, bênçãos, Árvore) o Claude escreve como rascunho e o Yuri revisa.

## 1. A ideia em uma frase
Uma descida de 15 salas por uma floresta-catacumba viva. Em cada sala o jogador escolhe entre 2 ou 3 portas, o HP não volta sozinho e cada altar dá uma bênção que só vale naquela corrida. Quem mais fundo chega, ganha mais; quem chega ao fim enfrenta o Guardião das Raízes.

## 2. Como funciona
- **Entrada:** nível 31 (Grau II liberado). **Uma corrida por semana** (renova na segunda 0h, horário de Brasília) e **uma segunda chance** por semana gasta com 20 Diamantes (proposta). A semente da semana é a mesma para todos: mesmo mapa, mesmos monstros e mesmas ofertas, o que permite comparar rankings e trocar dicas.
- **Mapa:** 15 salas em andares. Em cada andar há 2 ou 3 portas e o jogador vê só o **tipo** (luta, elite, fonte, altar, mercador, evento), não o monstro. A sala 5 e a 10 são **fixas** (elite e altar) para dar ritmo; a 15 é sempre o Guardião.
- **HP e escudo passam de sala.** Não há descanso entre salas, só as fontes. Morreu, a corrida acaba e vale a sala mais funda.
- **Ficha congelada na entrada:** equipamento, gemas, emblemas e cartas do momento. Não dá para trocar no meio (anti-abuso). O motor de combate é o mesmo de hoje; o Labirinto só passa HP e modificadores de uma luta para a outra (usa `modificadoresDeLuta.ts`).

### Tipos de sala
| Sala | O que acontece | Frequência (proposta) |
| --- | --- | --- |
| Luta | 1 monstro do Grau II (10★ a 12★ conforme a profundidade), sem bônus especial | ~45% |
| Elite | monstro com +30% de HP e +15% de dano; **garante 1 relíquia** | ~15% |
| Fonte | cura 30% do HP máximo (ou remove 1 maldição) | ~12% |
| Altar | escolhe **1 entre 3 Bênçãos das Raízes** (a "build" da corrida) | ~14% |
| Mercador | gasta **Seiva** (moeda só da corrida, ganha-se nas lutas) em cura, bênção ou reroll | ~8% |
| Evento | escolha com risco: "beber da raiz negra: +20% de dano, −15% de HP máximo" | ~6% |

## 3. Bênçãos das Raízes (o coração do modo)
Efeitos que valem só na corrida, em 3 raridades (Comum, Rara, Lendária), com **sinergias por tag** (Sangue, Casca, Veneno, Luz, Tempo). Exemplos de rascunho:
- **Seiva Amarga (Comum, Veneno):** seus golpes têm 10% de chance de envenenar.
- **Casca Dupla (Comum, Casca):** começa cada luta com Sobreescudo de 8% do HP.
- **Raiz Faminta (Rara, Sangue):** cura 4% do dano causado.
- **Galho Rachado (Rara):** crítico causa +25% de dano, mas −10% de Defesa.
- **Coração da Floresta (Lendária):** ao cair abaixo de 25% de HP, cura 40% uma vez por luta.
- **Duas Faces (Lendária, Tempo):** a Especial dispara no 2º ataque, não no 3º.
Regras: máximo 8 bênçãos por corrida; as do mesmo tag dão bônus de sinergia (3 do mesmo tag = bônus extra); o jogador pode **recusar** e pegar 15 de Seiva.

Também há **relíquias** (das Elites): itens passivos fixos, sem escolha, 12 no total (rascunho).

## 4. Dificuldade
Escala por profundidade, no nível do Grau II, **calibrada para um jogador com equipamento Mítico médio chegar à sala 10 e só o equipamento Divino bem montado chegar à 15**.
| Salas | Monstros | Multiplicador de vida/dano (proposta) |
| --- | --- | --- |
| 1–4 | 10★ | ×1,0 |
| 5–9 | 10★ e 11★ | ×1,15 a ×1,35 |
| 10–14 | 11★ e 12★ | ×1,5 a ×1,9 |
| 15 | **Guardião das Raízes** (chefe novo, 3 fases) | ×2,2 |
- **Níveis de dificuldade (Calor, como no Hades):** depois de concluir a 1ª vez, abrem **Calor 1 a 5**. Cada Calor adiciona uma maldição fixa (monstros +10% de HP, sem fontes, elites em toda sala par…) e +20% de recompensa. Dá dificuldade infinita sem criar conteúdo.
- **Meta de tuning:** vitória até a sala 10 em ~50% para Mítico e ~80% para Divino; sala 15 em ~15% e ~50%. Medir com a simulação em lote (`resolverCombate`), como fiz nas gemas.

## 5. Recompensas
- **Pontos da Árvore dos Caminhos:** 1 por semana ao passar da sala 10 (até 12 no total, como decidido).
- **Gemas exclusivas:** as 4 do Labirinto (Seiva Vital, Casca Viva, Raiz Profunda, Floresta Eterna) caem em marcos: sala 10, 12, 14 e 15.
- **Por sala vencida:** ouro, Gemas Brutas e Pó Prismático em pequenas quantidades; **baú do Guardião** com material dos monstros 12★.
- **Ranking semanal** pela sala mais funda, desempate por menos rodadas; ranking por classe. Prêmio de posição (Diamantes e Pó) no fechamento.

## 6. Anti-abuso e justiça
- Resultado de cada luta calculado **no servidor**; o cliente só escolhe a porta.
- Mesma semente para todos, mas a **semente é só da semana**: o jogador não vê o mapa inteiro antes (só os tipos de sala do andar).
- Desistir (sair) conta como morte. Sem refazer a sala.
- Ficha congelada na entrada; teste de contrato garante que bônus de gema e Poder entram uma vez só.

## 7. Como construir (tamanho M)
1. `src/rules/labirinto.ts`: tipos de sala, tabelas, bênçãos, relíquias, escalas (dados).
2. `src/game/labirinto.ts`: gerador do mapa por semente (puro), regras de oferta, sinergias.
3. `src/server/labirinto.ts`: estado da corrida em transação (sala atual, HP, bênçãos, Seiva), rota `/api/labirinto`.
4. Tela `/labirinto` (mapa em andares, escolha de porta, altar, mercador), cena de prévia e prints.
5. Testes: gerador determinístico, sinergias, escalas, corrida completa simulada.
6. Simulação de balanço em `docs/` (50% sala 10 etc.).

## 8. Árvore dos Caminhos (o que o Labirinto alimenta)
3 Caminhos por classe, 27 nós cada (12 menores, 7 notáveis, 5 modificadores de habilidade, 2 escolhas, 1 pedra angular), 46 pontos, ninguém completa os 3. **Texto dos nós:** em vez de o Yuri escrever 486, o Claude gera o rascunho **por classe** (81 nós) a partir dos Caminhos já decididos (ex.: Cavaleiro: Estandarte, Escudo, Juramento) e o Yuri só aprova ou corrige. Começamos pelo **Cavaleiro** como piloto.

## 9. Decisões para o Yuri
1. Uma corrida por semana (com 2ª chance paga) ou **uma por dia** (menos pressão, mais engajamento)?
2. O **Calor** (dificuldade infinita) entra já ou depois?
3. Monstros do Grau II usando os mesmos 20 da Caçada, ou um bestiário próprio do Labirinto (mais arte)? Sugestão: os mesmos 20 + o Guardião novo.
4. Pode haver **morte permanente de bênçãos**? (hoje não: a corrida só acaba na morte)
5. Aprova o Cavaleiro como piloto da Árvore?
