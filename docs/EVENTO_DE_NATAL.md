# Evento de Natal — O Inverno das Mil Estrelas (planejamento, 21/12/2026, proposta a confirmar)

Evento de **24/12 00:00 a 30/12 23:59** (Brasília), 7 dias, com uma atividade nova por dia; as anteriores continuam abertas até o fim. Moeda: **Fragmentos Estelares**. Loja: **Loja do Solstício**. Passe: **Passe de Natal**. Chefe final: **Devorador do Solstício**. A Caçada à Meia-Noite foi removida.

Este documento junta a proposta do Yuri (a lista dos 7 dias) com o que já existe no jogo, a ordem de entrega e as decisões que faltam. Tudo que é número ou texto novo é **proposta, a confirmar**.

## 1. O que já existe e se reaproveita

| Peça do evento | O que já existe | Como entra |
| --- | --- | --- |
| Tela do evento, botão no Hub | Hub de **Eventos** (`/eventos`, `src/rules/eventos.ts`, `src/server/eventos.ts`) | Um cartão novo "O Inverno das Mil Estrelas" e uma tela própria `/eventos/natal` |
| Datas e dias liberados | `Temporada` (pontos com `liberaEm`) e `diaDeBrasilia` | Um módulo `src/rules/natal.ts` com a janela e a data de abertura de cada atividade |
| Entrega de prêmios | **Correio** (`PresenteDoCorreio`, `entregarPresente`) | Prêmios de ranking, marcos e globais saem pelo Correio |
| Chefes com fases | **Chefe Mundial** (`src/server/chefeMundial.ts`) e o replay | O Boneco de Neve e o Devorador reaproveitam o motor de luta e o ranking de dano |
| Pagamento real do Passe Premium | **Loja Premium / Mercado Pago** (`docs/LOJA_PREMIUM_PAGAMENTOS.md`) | O Passe Premium vira um item pago novo |
| Avatares, molduras, títulos, skins | `cosmeticos`, `COSMETICOS_DE_PRESENTE`, `PersonalizarPerfil` | Os cosméticos de Natal entram como presente (sem preço na loja paga) |
| Convidar e presentear outros jogadores | **Amigos** (`docs/AMIGOS.md`) | O Natal Secreto pode usar a lista de amigos como destinatários |
| Crafting | Forja de armas e armaduras | A Oficina de Presentes é um sistema novo e pequeno (receitas fixas) |
| Missões diárias | Missões diárias do Crescimento | Lista nova própria do evento |

**Não existe nada de Natal** (arte, textos, itens). Todos os cosméticos, os dois chefes, a árvore, o sino, as embalagens e a armadura nova precisam de arte.

## 2. Pontos de atenção antes de começar

1. **A Temporada 0 abre em 27/12 às 20:00**, no meio do Natal, com seus próprios chefes (Divergência maligna), check-in de 14 dias e loja (Abismo). Dois eventos com chefe, check-in e loja ao mesmo tempo podem confundir o jogador. Decidir se são lançados juntos ou se a Temporada muda de data.
2. **Nada de arte natalina existe.** O prazo de 24/12 só é possível com arte provisória (feita por código, como a do Seguir) nas primeiras entregas.
3. **O Passe Premium com dinheiro real** depende do Mercado Pago já estar aberto ao público. O documento da Loja Premium ainda lista o checklist para abrir. Sem isso, o Premium do Natal não pode ser vendido.
4. **A "vida do chefe" é coletiva** em duas atividades (a Árvore e o Devorador "se a comunidade derrotar"). Um valor global que todos os jogadores alteram ao mesmo tempo precisa de cuidado (contagem por jogador somada, e não um único documento). Já resolvi isso no ranking do Chefe Mundial; a mesma técnica serve.
5. **O Natal Secreto troca itens entre contas**, o caminho clássico de abuso (várias contas do mesmo dono). Proposta de proteção na seção 4.
6. A palavra **"Moedas"** aparece como recompensa em vários dias. Entendi como **ouro**; confirmar.

## 3. Ordem de entrega proposta

Como cada dia libera uma atividade nova, o jogo pode ser publicado em partes, sempre antes do dia em que a atividade abre. Isso reduz o risco: se uma parte atrasar, as outras já estão no ar.

| Entrega | Vai ao ar até | O que contém |
| --- | --- | --- |
| **N1: base** | 23/12 | Tela do evento, Fragmentos Estelares, **Calendário do Advento**, **Loja do Solstício** (itens simples), **Passe de Natal** (grátis), missões diárias, Correio |
| **N2** | 24/12 | **Árvore do Solstício** (global, marcos, ranking) |
| **N3** | 25/12 | **Caça aos Sinos** |
| **N4** | 26/12 | **Oficina de Presentes** |
| **N5** | 27/12 | **Pesadelo do Boneco de Neve** (5 fases, ranking, materiais da armadura) |
| **N6** | 28/12 | **Natal Secreto** |
| **N7** | 29/12 | **A Última Noite de Natal** (Devorador do Solstício, 5 fases, recompensas globais) |
| **N8** | a definir | **Passe Premium** (depende do Mercado Pago e da arte) |

Cada entrega traz: regras em `src/rules/`, transações em `src/server/`, rota, tela, testes, cena de prévia com print.

## 4. Proposta de regras e números (a confirmar)

### Fragmentos Estelares (a moeda)
- **Ganho:** login diário 20; cada missão diária 10 a 30; Árvore (não gasta, é entregue); Sinos 5 a 15 cada; vitória/participação nos chefes (ver abaixo); Calendário (cresce com o login seguido, ver abaixo).
- Guardados no personagem (`natal.fragmentos`), com extrato igual ao das outras moedas. Servidor é a fonte da verdade.
- Ao fim do evento os pontos deixam de ser dados, e a **Loja do Solstício fica aberta por mais 24 horas** só para gastar, como você sugeriu (até 31/12 23:59). Sobra de Fragmentos depois disso vira nada (decisão: ou converte em ouro, ou expira; recomendo expirar).

### 24/12 — Calendário do Advento
- 7 espaços, um por dia. **O espaço do dia N abre quando o jogador faz login no dia N.** Quem perde um dia pode abrir o espaço atrasado **até o fim do evento** (recomendo, para não punir), mas o bônus de sequência só conta dias seguidos.
- **Sequência:** a cada dia seguido, +10% nos Fragmentos do calendário (proposta: 50, 55, 60, 66, 73, 80, 88).
- Prêmios dos espaços: 24 = 50 Fragmentos; 25 = 5.000 de ouro; 26 = materiais de evolução (a escolher); 27 = Presente de Natal (caixa do evento); 28 = **emblema épico exclusivo de Natal** (arte nova); 29 = **avatar natalino** (arte nova); 30 = **Baú especial de Natal**.

### 25/12 — Árvore do Solstício (cooperativo global)
- O jogador **entrega Fragmentos Estelares** (qualquer quantidade, com um teto de entrega por dia para não zerar a loja de uma vez; proposta: 500 por dia por jogador).
- **Meta global** em Fragmentos somados (proposta, a ajustar pelo número de jogadores ativos: 20% = X, 40% = 2X ... 100% = 5X, com X = 50 vezes o número de jogadores no dia 24/12; ou um valor fixo, a decidir).
- Marcos pagam **todos que contribuíram** (mínimo de 1 Fragmento entregue) pelo Correio: 20% ouro; 40% experiência; 60% materiais de evolução; 80% baú natalino; 100% **moldura exclusiva** + recompensa especial.
- **Ranking de contribuições** (top 10 na tela, posição própria). Prêmio do ranking no fim, pelo Correio.
- A árvore **muda de arte** em cada marco (5 estados).

### 26/12 — Caça aos Sinos
- Sinos são **botões escondidos em telas do jogo** (Arena, Torre Celestial, Perfil, Passe etc.). Cada sino tem um **id**, uma **pista** em texto e uma **tela**; o servidor valida o resgate. Alguns pedem uma **tarefa** (por exemplo, vencer uma luta) antes de poderem ser coletados.
- **Novos sinos por dia** (proposta: 3 no dia 26, mais 3 por dia até o fim do evento: 15 no total).
- Cada sino dá pontos e Fragmentos. **Coleção completa:** avatar **Sino Encantado**, título **Caçador de Estrelas**, baú de coleção.
- **Cuidado de design:** o sino aparece como um pequeno ícone em um canto da tela. Cada tela tocada precisa de um ponto para o sino (um componente `<SinoEscondido id="arena" />`).

### 27/12 — Oficina de Presentes
- **Materiais:** Papel Encantado, Fita Carmesim, Pó Estelar, Cristal de Inverno, Selo do Solstício. Vêm das atividades (missões, sinos, chefes) e da Loja do Solstício.
- **Receitas** (as da sua tabela). Cada receita tem **limite de fabricação por jogador** (proposta: Comum 20, Raro 10, Épico 5, Lendário 2, Divino 1) para a economia não escapar.
- **Recompensas dos presentes** (proposta): Comum = ouro; Raro = materiais de evolução; Épico = Diamantes e materiais; Lendário = emblema/carta; Divino = cosmético do evento. Números e tabela de sorteio na confirmação.

### 28/12 — Pesadelo do Boneco de Neve
- Usa o **motor do Chefe Mundial**: o jogador luta quantas vezes quiser, vale o **maior dano**; o ranking do dia premia no Correio.
- **5 fases** (a lista do Yuri): I Corrompido; II Guardião Congelado (+defesa); III Colosso da Nevasca (+dano); IV Coração do Inverno (regeneração e sobre-escudo); V Soberano da Geada (Ultimate). **Proposta de funcionamento:** as fases são pelo **dano acumulado no dia** (o jogador avança para a fase seguinte ao cruzar um valor de dano), cada fase derrotada paga uma recompensa **uma vez** e os Fragmentos.
- **Materiais exclusivos** para a **armadura nova** (peças e a forja são trabalho novo; sugiro entregar só os materiais e o ranking no dia 28, e a forja da armadura depois).

### 29/12 — Natal Secreto
- 3 caixas grátis por jogador. O jogador escolhe **um amigo da lista de Amigos** (não qualquer conta, para barrar contas falsas), a embalagem e o tipo (Simples, Encantado, Estelar, Solstício). O destinatário recebe pelo Correio e pode retribuir.
- **Proteções contra abuso:** só entre amigos; limite diário de envios e de recebimentos por conta; presentes pagos com Fragmentos têm **teto de valor por dia**; conta com menos de 7 dias não participa; o ranking de generosidade conta **destinatários diferentes**, não presentes repetidos para o mesmo.
- **Ranking de generosidade** e recompensas (título **Espírito Natalino**, moldura de presente, avatar exclusivo, Fragmentos).

### 30/12 — A Última Noite de Natal (Devorador do Solstício)
- Como o Boneco de Neve (motor do Chefe Mundial), com **5 fases** e as mecânicas da sua tabela: Eclipse Invernal (reduz a defesa dos jogadores), Fome Estelar (o chefe cura), Ruptura do Solstício (poder crescente), Devorador Ascendido (habilidades especiais).
- **Recompensas individuais:** pontos de participação, Fragmentos, materiais de evolução, marcos de dano.
- **Recompensas globais** se a comunidade derrotar o chefe antes do fim: skin de Natal, moldura animada, título **Herdeiro do Solstício**, Relíquia Icônica, baú. **Vida total do chefe:** o dano de todos os jogadores soma em um total global.

### Sistemas do evento todo
- **Loja do Solstício:** materiais de evolução, equipamentos, avatares, molduras, títulos, relíquias, skins e materiais de crafting. Preço em Fragmentos. Limites por item.
- **Passe de Natal (20 níveis):** pontos vêm das atividades; recompensas grátis nos níveis 1, 5, 10, 15 e 20 (as da sua tabela); **Premium pago** com dinheiro real (depende do Mercado Pago aberto).
- **Missões diárias** (as 6 da sua lista). As que dependem de atividade ainda fechada ficam indisponíveis até abrir.

## 5. O que preciso que você decida

1. **Escopo de 24/12:** posso entregar a **N1** (base + Calendário + Loja + Passe grátis + missões) até a noite de 23/12 e as demais dia a dia? Ou prefere lançar tudo junto no dia 24 (arriscado)?
2. **Temporada 0 (27/12 20h):** manter nas mesmas datas ou adiar?
3. **Arte:** quem faz a arte de Natal (avatar natalino, avatar do Sino, moldura da Árvore, moldura de presente, skins, os 2 chefes, a árvore em 5 estados, sinos, embalagens)? Eu posso gerar **provisórias por código** para o dia 24 e você troca pelas finais. Os dois chefes (Boneco de Neve e Devorador) precisam de arte do Yuri (3/4, como os outros).
4. **"Moedas"** = ouro? E o "Presente de Natal" e o "Baú especial de Natal" têm o que dentro (tabela de sorteio)?
5. **Passe Premium:** preço em reais e o que ele dá a mais; só entra quando o Mercado Pago estiver aberto?
6. **Meta da Árvore:** número fixo de Fragmentos ou proporcional ao número de jogadores?
7. **Boneco de Neve:** fases por **dano acumulado no dia** (minha proposta) ou por **luta** (cada luta cobre uma fase)?
8. **Fragmentos que sobrarem** depois da loja fechada: expiram ou viram ouro?

## 6. Riscos

- **Prazo:** 7 atividades, uma loja e um passe em 3 dias. A ordem em entregas parciais (seção 3) existe para reduzir isso, mas a arte é a maior incerteza.
- **Economia:** muita recompensa nova em poucos dias. Por isso a proposta tem tetos por jogador (entrega à Árvore, fabricação, envios) e limite por item na loja.
- **Abuso no Natal Secreto:** coberto na seção 4; as regras mais duras valem mais que a conveniência.
- **Concorrência no valor global** (Árvore e Devorador): somar por jogador e agregar, em vez de um único documento.
