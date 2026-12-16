# REALMS OF NOCTHERA — REVISÃO FINAL DAS MISSÕES SECUNDÁRIAS

**Data:** 30/11/2026. **Escopo:** as 60 missões (lotes 1 a 7), o plano, as duas árvores e o que as secundárias leem e escrevem na campanha principal. **Nada foi implementado no código do jogo.**

## 1. Resultado

As 60 missões estão escritas, aprovadas e consistentes entre si, **depois de oito correções** que fiz nesta revisão (seção 3). Restam **três decisões suas** (seção 5). A campanha principal não foi alterada: as secundárias só deixam **ecos** nela.

## 2. O que foi conferido

| Verificação | Resultado |
|---|---|
| 60 missões nos 7 documentos, com título único | Conforme |
| Todas com a linha **Desbloqueio** (capítulo em que abrem e em que fecham) | Conforme |
| Desbloqueio igual no documento, no quadro do plano e na árvore | Conforme |
| Árvores: 753 nós na de secundárias, 1002 na principal, nenhum inalcançável, nenhum erro de carga | Conforme |
| 71 ecos na campanha principal, todos com ponto de origem existente (35 pontos distintos) | Conforme |
| Nomes antigos (Aldric, Halric, Osric, Ilka, deuses antigos) nos documentos das secundárias | Nenhum |
| **Segredo da Igreja:** nenhuma menção a Lautrec, ao fragmento, ao Rito da Renovação ou a Ottilie nas missões (só a lore das eras, em EX) | Conforme |
| Pistas pequenas do plano de pistas: só duas (selo em IN-02, data em IN-08), ambas explicáveis | Conforme |
| Flags: 202 novas, sem duplicata entre missões (exceto os contadores `voices` e `eco_spared`, por desenho) | Conforme |
| Flags novas que colidem com a campanha | Só `south_ready` e `voices`, ambas de propósito |
| Máximo de +1 de tendência por missão | Conforme |
| Pares excludentes coerentes nos dois lados (PE-12 e IN-09) | Conforme |

## 3. Correções aplicadas

1. **Lote 1 sem campo de tendência.** PE-01 a PE-08 não tinham a linha **Tendência**, como os outros lotes. Adicionada: PE-03 soma Saber +1 (cartas compartilhadas, só Rota A) ou Laço +1 (queimadas); PE-08 soma Laço +1; as outras seis, nada.
2. **Fuga em missão só da Rota A.** PE-09 somava "Laço +1 ou Fuga +1", mas Fuga só existe na Rota B e a missão só existe na A. Passou a Laço +1, e nenhuma secundária soma Fuga.
3. **Saber fora da Rota A.** Cinco missões (EX-01, EX-04, EX-05, HC-02 e IN-08) somavam Saber em ambas as rotas; EX-09 já estava marcada. A regra do plano agora diz que **Saber só conta na Rota A**, e cada missão traz a marca.
4. **NPCs.** Os lotes 1 a 3 usavam SEC-n para todos. Reclassifiquei pela regra aprovada: **16 recorrentes (SEC-1 a SEC-16)** e **37 figurantes (FIG-1 a FIG-37)**. Os recorrentes ficam folgados dentro do limite de 25. Todos os resumos de lote foram corrigidos.
5. **Flag ausente do glossário.** `lysenne_bond` nasce no jardim (Cap. IV) e PE-09 a usa como porta, mas não estava no `SISTEMAS.md`. Adicionada.
6. **Portões de relação sem primeiro encontro.** NA-09, EX-03 e HC-03 exigem Odo ≥ 14, mas Odo só aparece na campanha no Cap. IX; IN-06 exige Piers ≥ 10 pelo mesmo motivo. Regra nova (3.9 do plano): o valor inicial vale na primeira aparição, e a missão pode ser o primeiro encontro. IN-06 passou a exigir ter conhecido Piers.
7. **Quando a missão pode ser feita.** Dezoito missões abrem no Cap. VII, que é a vigília (a morte do ancião). Regra nova (3.8): uma missão que abre no Cap. N fica disponível **a partir do fim da cena fixa**, nos intervalos entre capítulos.
8. **Plano e árvores.** As contagens por ato foram corrigidas (13 · 26 · 16 · 5); o texto da regra de tendência foi reescrito; o lote 7 foi marcado como aprovado; as duas árvores foram regeneradas.

## 4. Os números do conjunto

| Categoria | Qtd |
|---|---|
| Personagem | 15 |
| Contratos de caça | 7 |
| Investigações | 11 |
| Exploração | 11 |
| Narrativas independentes | 16 |
| **Total** | **60** |

**Onde abrem:** Ato II (Caps. IV–VI): 13 · Ato III (VII–IX): 26 · Ato IV (X–XII): 16 · Ato V (XIII): 5. **Por capítulo:** IV 8 · V 3 · VI 2 · VII 18 · VIII 6 · IX 2 · X 11 · XI 2 · XII 3 · XIII 5. **Nenhuma abre no XIV** (o clímax) nem no XV.

**Duração da janela:** 1 capítulo: 6 missões · 2 capítulos: 16 · 3 capítulos: 33 · 4 ou mais: 5. Metade das missões fica aberta por três capítulos.

**Só Rota A:** 7 (PE-03, PE-06, PE-09, PE-10, PE-11, IN-04, NA-11). Nenhuma é só Rota B, porque a Rota B perde Eldervar, e isso é desbalanceio de **conteúdo** (seção 5, item 3).

**Tendência (número de missões que somam):** Laço 37 · Poder 10 · Saber 8 · Fuga 0.

**Ecos na campanha principal:** 71, distribuídos nos Caps. IV (1), VIII (6), IX (11), X (4), XI (15), XII (14), XIII (6), XIV (6) e XV (8).

**Outros:** 11 verbetes do diário (um por lugar de exploração); 202 flags novas; 1 contador de ecologia (`eco_spared`, só no epílogo do mundo).

## 5. Decisões que dependem de você

1. **O teto de +3 na tendência.** Com 37 missões que somam Laço, o teto de +3 faz com que **a partir do terceiro ganho o resto valha zero** na tendência. As missões continuam entregando cenas, flags e ecos, mas o jogador que faz muitas secundárias de Laço não sente isso nos finais. Opções: **(a)** manter como está; **(b)** subir o teto para +5; **(c)** um teto por ato (+2 por ato). Minha recomendação: **(a)**, porque é o que protege as escolhas da campanha, e eu reforçaria na interface um aviso de que as secundárias "aprofundam, mas não decidem".
2. **Carga do Cap. VII.** Dezoito missões abrem no mesmo intervalo, depois da vigília, e seis no Cap. VIII. Metade delas tem janela de três capítulos, então nada força o jogador, mas o intervalo é denso. Opções: **(a)** manter; **(b)** mover para o Cap. VIII as 6 missões de uma só janela que abrem no VII. Minha recomendação: **(a)**.
3. **Rota B tem menos secundárias de personagem.** Sete missões são só da Rota A (Eldervar), e nenhuma é só da B. Propostas: **(a)** aceitar, já que a Rota B tem Namar e o campo, mais perto das criaturas; **(b)** criar até três missões novas só da Rota B nas 5 vagas de reserva (por exemplo, uma de Rhys no campo, uma de Namar e uma com Edran na estrada). Minha recomendação: **(b)**, em um próximo passo.
4. **Namar nas duas rotas.** IN-01 e EX-02 supõem que Namar é acessível na Rota A (com Nerys, a partir do Cap. VII). O cânone não diz isso. Se não for assim, as duas passam a ser só da Rota B. **Preciso da sua confirmação.**
5. **Dornavel como porto da costa sul** (PE-15). O cânone só cita Dornavel como lugar usado. Aprova?

## 6. Riscos e observações

- **Efeitos de eco em capítulos já aprovados.** Os ecos mudam falas e cenas curtas, **nunca pontos fixos**. Os documentos `CAP_IV.md` a `CAP_XV.md` **não** citam os ecos (eles vivem na árvore principal e no `SISTEMAS.md`). Posso acrescentar uma seção "Ecos das secundárias" em cada capítulo, se você quiser a campanha documentada nos dois lugares.
- **Contagem de flags.** 202 flags é muito para implementar. Sugiro, na implementação, agrupar por missão (um `quest_state` por missão) e só expor como flags independentes as que a campanha lê.
- **Tom.** O Ato IV concentra o luto (NA-10 a NA-14). É de propósito, mas vale conferir o ritmo no jogo.
- **Reserva de 5 vagas.** Ninguém usou: a contagem final é 60.

## 7. Próximos passos recomendados

1. Decidir os cinco itens da seção 5.
2. Se aprovar o item 3(b), escrever até três missões da Rota B.
3. Planejar as **8 atualizações pós-lançamento**, a começar pelo mapa de pistas e pela missão do demônio encontrado.
4. **Implementar** os sistemas de `SISTEMAS.md` (relacionamento, tendência, flags) e o diário de missões.
