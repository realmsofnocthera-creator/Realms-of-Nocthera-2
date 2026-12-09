# REALMS OF NOCTHERA — PLANO DE IMPLEMENTAÇÃO DA LORE

**Para:** quem vai programar. **Data:** 09/12/2026. **Estado:** plano; nada daqui está implementado ainda.

Este documento diz **o que construir, em que ordem e como saber que ficou pronto** para levar ao jogo toda a narrativa aprovada: a campanha de 15 capítulos com duas rotas e quatro finais, as 60 missões secundárias, os sistemas de relacionamento, tendência e memória, os nomes do Guardião, o diário de lore, os epílogos e a herança para as atualizações.

**Anexos:**
- `ANEXO_A_CAPITULOS.md`: cada capítulo nó a nó (cenas, escolhas, opções, ramos, ecos), com o identificador sugerido para o Painel.
- `ANEXO_B_SECUNDARIAS.md`: as 60 missões secundárias com desbloqueio, rota, tendência, flags, ecos e NPCs.

---

## Sumário

1. Escopo
2. Fontes de verdade
3. O que o código já tem e o que falta
4. Decisões que precisam vir antes do código
5. Arquitetura
6. Conteúdo a produzir
7. Lore que já está no código: auditoria
8. Fases de trabalho
9. Testes e controle de qualidade
10. Riscos
11. Definição de pronto

---

## 1. Escopo

**Entra:**
- A campanha principal, Caps. I a XV, em cinco atos. O **Ato I** (Caps. I–III) está concluído na narrativa; é preciso conferir no Painel o que já foi publicado.
- As duas rotas (A, o Conselho; B, o campo com Edran), escolhidas no Cap. IV.
- As **dobradiças** e os **pontos fixos**: a invasão do Sul, a morte de Wren, a fissura que se abre em todos os finais, o Guardião que nunca morre.
- Os quatro finais (Laço, Saber, Fuga, Poder), cada um com três variantes, os epílogos modulares e a cena pós-créditos.
- O relacionamento oculto (0 a 50) com memória, a tendência (quatro contadores ocultos), 61 flags da campanha e 202 das secundárias, os contadores de mundo (Conselho, hostilidade, cerco, força do demônio, vozes).
- Os nomes do Guardião: as alcunhas dadas por cada pessoa e o nome público.
- As 60 missões secundárias, com janelas de capítulo, perdas, ecos na campanha, investigações e exploração.
- Um **diário de lore** (códex) com o mundo contado como as pessoas o conhecem.
- O registro de **herança** gravado ao fim da campanha, para as 8 atualizações.
- A correção da lore que já aparece no código (seção 7).

**Não entra:**
- O conteúdo das 8 atualizações. Só a herança e o gancho pós-créditos ficam prontos.
- A verdade sobre a Igreja. O jogo só mostra pistas pequenas (seção 5.17).

---

## 2. Fontes de verdade

| O quê | Onde | Para quê |
|---|---|---|
| Registro do cânone | `docs/narrativa/CANONE.md` | Mundo, personagens, decisões, o que está em aberto (seção 13) |
| Regras e flags | `docs/narrativa/SISTEMAS.md` | Relacionamento, flags, contadores, tendência, finais, herança. **É a especificação dos sistemas.** |
| Capítulos | `docs/narrativa/CAP_IV.md` a `CAP_XV.md` | Cenas, falas-chave, escolhas e efeitos |
| Árvore principal | `docs/narrativa/arvore_narrativa_nocthera.html` | A estrutura navegável; o Anexo A é gerado dela |
| Personagens | `ELENCO.md`, `FICHAS.md`, `FICHAS_PARTE2.md`, `FICHAS_PARTE3.md` | Quem é quem, valor inicial, como chama o Guardião |
| Secundárias | `SECUNDARIAS_PLANO.md`, os sete `SEC_*.md`, `arvore_missoes_secundarias.html` | As 60 missões; o Anexo B é gerado delas |
| Revisões | `REVISAO_CANONE.md`, `REVISAO_SECUNDARIAS.md` | O que foi corrigido e o que falta decidir |
| **Spoilers do autor** | `docs/narrativa/SEGREDOS_DO_AUTOR.md` | **Nunca entra no jogo, em texto nem em dados** |
| Geradores das árvores | `scripts/narrativa/` | Regerar e verificar as árvores e os anexos |

**Hierarquia em caso de conflito** (do `CANONE.md`): a árvore, depois as decisões do autor, depois os documentos de geografia e história, depois a lore do código. **O autor decide.** Se o código pedir algo que a narrativa não diz, pergunte; não invente.

**IDs de personagem com nome antigo.** Na árvore, alguns NPCs mantêm o id de antes da troca de nomes: `osric` é **Hugh**, `halric` é **Dunstan**, `aldric` é **Konrad**, `ilka` é **Danka**. No código, use os ids novos (`hugh`, `dunstan`, `konrad`, `danka`).

---

## 3. O que o código já tem e o que falta

A Campanha já existe (itens 5.5 do roadmap): mapas de tiles, objetos no mapa, cenas, missões, condições de acesso e progresso por personagem, tudo editado e publicado pelo **Painel do Mestre**, com o servidor como fonte da verdade.

| A lore pede | Já existe | Onde | O que falta |
|---|---|---|---|
| Mapas e lugares | Sim: mapas versionados, portas, áreas de monstros | `src/rules/mapa.ts`, `objetosDoMapa.ts`, editor de mapa | Os mapas dos lugares (seção 6) |
| Cenas com falas e retratos | Sim, **lineares**: narração e fala, fundo, retrato, voz | `src/rules/cena.ts`, `CenaPlayer.tsx`, `EditorDeCena.tsx` | **Escolhas, ramos por estado e efeitos** (seção 5.5) |
| Missões | Sim: objetivos falar, cena, baú, derrotar, chegar, item; requisitos; recompensa | `src/rules/missao.ts`, `src/game/missoes.ts` | Tipo (principal, secundária), janela, desfechos, perda, objetivos de escolha e pista, recompensa narrativa (seção 5.6) |
| Condições | Sim: missão ativa ou concluída, cena vista, item, nível | `src/rules/condicao.ts` | Flag, relação, rota, capítulo (seção 5.4) |
| Progresso do jogador | Sim: posição, baús, cenas vistas (até 500), missões (até 200) | `ProgressoDaCampanha` em `src/game/campanha.ts`, salvo em `characters/{uid}.campanha` | O **estado narrativo** inteiro (seção 5.2); subir o teto de cenas vistas |
| Abertura e mapa inicial | Sim | `ConfiguracaoDeSistemas.campanha` | Liberação de capítulos (seção 5.8) |
| Relacionamento, tendência, flags | **Não** | | Tudo (seções 5.2, 5.9, 5.10) |
| Rotas, capítulos, pontos fixos | **Não** | | Tudo (seção 5.8) |
| Finais, epílogos, herança | **Não** | | Tudo (seções 5.10, 5.12) |
| Nomes do Guardião | **Não**; o falante "jogador" usa o nome da ficha | `ID_DO_JOGADOR` em `cena.ts` | Decisão D1 e seção 5.11 |
| Diário de lore | **Não** (o `diario.ts` atual é de missões diárias) | | Tipo de conteúdo `verbete` e tela (seção 5.14) |
| Correio, conquistas | Sim | `src/rules/correio.ts`, `conquistas.ts` | Usos opcionais: cartas de epílogo, conquistas de final |
| Liga e desliga sistemas | Sim | `src/rules/sistemas.ts` | Nada; `campanha` já é um sistema |

**Princípios do repositório que o plano segue** (do `README.md` e do próprio código):
- O **servidor é a fonte da verdade**. Nenhuma regra de jogo fica em componente React.
- Regras são **funções puras** em `src/rules` e `src/game`, testadas com Vitest.
- O conteúdo é **versionado no Painel** (rascunho, publicação, histórico) e o jogo só lê o publicado.
- **Poucas gravações no banco** (cota do Firebase): uma ação importante vira uma gravação.
- Leitura **tolerante** de documentos antigos (como `diarioDoDocumento`).

---

## 4. Decisões que precisam vir antes do código

São escolhas do autor que mudam o que se programa. Cada uma tem a recomendação do diretor narrativo.

| # | Decisão | Por que importa | Recomendação |
|---|---|---|---|
| **D1** | **O nome do Guardião diante do nome da ficha.** A lore diz que o Guardião **nunca tem nome**; o jogo pede um nome na criação do personagem e a cena mostra esse nome quando o jogador fala. | Define o rótulo do falante e se algum texto pode citar o nome | O **nome da ficha é só para o jogo online** (ranking, chat, guilda, mercado). Na campanha, ninguém o diz: o rótulo das falas do jogador é a **alcunha que o interlocutor usa** ("Quieto", "Parceiro", "Seu Guarda"…), ou "Você" quando não houver. |
| **D2** | **Raça e vocação do jogador no texto.** O jogador pode ser draconiano, vampiro, elfo… e a lore tem preconceito contra draconianos e magos. | Linhas variantes multiplicam o conteúdo | Texto **neutro** por padrão; **poucas** variantes onde a lore exige: Thalvar e Orruveth com um draconiano, as Ilhas com um mago ou não-humano, Cassian com um mago. No máximo uma fala por cena. |
| **D3** | **Mundo pessoal ou compartilhado.** Salgueira arde no Cap. X para quem chegou lá, mas o jogo é online. | Estado de mundo, mapas e chat | A **campanha é pessoal**: o estado do mundo (guerra, Salgueira, quem vive) é de cada personagem. O hub, o chat, o mercado e as guildas ficam **fora da campanha**. Mapas que mudam (Salgueira antes e depois) são **mapas distintos**, escolhidos pelo capítulo. |
| **D4** | **O que fica no código e o que fica no Painel.** | Testes, revisão, velocidade de escrita | **No código:** catálogos e regras (capítulos, NPCs, flags, contadores, tendência, finais, janelas das secundárias). **No Painel:** todo **texto** (cenas, missões, verbetes) e os mapas. O Painel valida o conteúdo contra os catálogos do código ao publicar. |
| **D5** | **Liberação progressiva dos capítulos.** | Lançar o Ato II antes de o Ato V estar pronto | Um campo novo na configuração da Campanha, `capituloMaximo`, editado pelo Dono. Quem chega ao limite vê "continua em breve". |
| **D6** | **Pendências das secundárias** (seção 5 de `REVISAO_SECUNDARIAS.md`): teto de +3, carga do Cap. VII, missões só da Rota B, Namar nas duas rotas, Dornavel | Regras do motor de secundárias | Manter o teto de +3 e a carga do Cap. VII; confirmar Namar e Dornavel. As missões extras da Rota B podem vir depois sem mudar o motor. |
| **D7** | **Nomes provisórios** de Alaric e Severan | Aparecem em centenas de telas | Decidir **antes** de escrever as cenas do Cap. IV (é texto, mas trocar depois custa caro). |
| **D8** | **O Ato I já publicado.** | Pode haver jogadores com progresso | Levantar no Painel quais mapas, cenas e missões do Ato I existem. O estado narrativo novo nasce **vazio e compatível** (seção 5.2), e quem já jogou entra no Cap. IV sem perder nada. |

---

## 5. Arquitetura

### 5.1 Camadas

| Camada | Pasta (proposta) | O que tem |
|---|---|---|
| Catálogo narrativo | `src/rules/narrativa/` | Dados fixos e tipados: capítulos, NPCs, flags, contadores, finais, epílogos, janelas das secundárias, verbetes (só ids e desbloqueio) |
| Motor narrativo | `src/game/narrativa/` | Funções puras: avaliar condição, aplicar efeitos, rodar uma cena com escolhas, mudar de capítulo, calcular finais, compor epílogo, gerar herança |
| Servidor | `src/server/narrativa.ts` e `characterService.ts` | Transações: concluir cena, escolher final, abrir e fechar secundárias, ler o diário |
| API | `src/app/api/campanha/*` | Rotas novas: `cena/concluir`, `final`, `diario-lore` (seção 5.7) |
| Conteúdo | Painel do Mestre | Cenas formato 2, missões formato 2, verbetes, mapas |
| Telas | `src/components/campanha/`, `src/components/cena/` | Escolhas, diário de missões, códex, final, epílogo |

### 5.2 O estado narrativo do personagem

Fica dentro de `ProgressoDaCampanha`, num campo novo e **opcional**, `narrativa`. Quem não tem o campo começa com o estado vazio, então jogadores antigos não quebram.

```ts
// src/game/narrativa/estado.ts (esboço)
export type Rota = 'A' | 'B';
export type Eixo = 'laco' | 'saber' | 'fuga' | 'poder';
export type ValorDeFlag = boolean | number | string; // B, N, E do SISTEMAS.md

export interface EstadoNarrativo {
  versao: 1;
  capitulo: number;                 // 1 a 15
  rota: Rota | null;                // fixada na escolha choice1 do Cap. IV
  flags: Record<string, ValorDeFlag>;
  relacoes: Record<string, { valor: number; teto?: 25 }>; // 0..50; teto 25 depois de ruptura marcada
  tendencia: Record<Eixo, number>;          // da campanha principal
  tendenciaSecundaria: Record<Eixo, number>; // das secundárias, limitada a +3 por eixo
  ultimoEixo?: Eixo;                // desempate do destaque do final
  apelidos: Record<string, string>; // quem → como chama o Guardião (o NPC ou o grupo)
  nomePublico?: string;             // public_name do Cap. XII
  mortos: string[];                 // NPCs mortos por escolha
  secundarias: Record<string, EstadoDaSecundaria>; // 'pe-01'...
  verbetes: string[];               // códex desbloqueado
  final?: { eixo: Eixo; variante: string; escolhidoEm: string };
  heranca?: Heranca;                // gravada uma vez, ao fim do Cap. XV
}

export type EstadoDaSecundaria =
  | { estado: 'disponivel' }
  | { estado: 'ativa'; pistas?: number; descobertas?: number }
  | { estado: 'concluida'; desfecho: string }
  | { estado: 'perdida'; motivo: 'prazo' | 'morte' | 'rota' | 'relacao' | 'excludente' };
```

**Tamanho:** cerca de 260 flags, 60 secundárias, 50 relações e algumas dezenas de verbetes ocupam **dezenas de kB**, bem abaixo de 1 MiB do documento. Duas providências:
- O teto de **cenas vistas** (`MAXIMO_DE_CENAS_VISTAS = 500`) não basta: a campanha e as secundárias passam de 400 cenas. Subir para 2000, ou guardar as vistas por capítulo.
- As flags das secundárias podem ficar **dentro de `secundarias[id]`** em vez de soltas em `flags`, como recomenda a revisão. A campanha lê só as que precisa.

**Leitura tolerante:** uma função `narrativaDoDocumento(bruto)`, no modelo de `diarioDoDocumento`, que descarta o que não reconhece e nunca lança erro.

**Os números nunca saem do servidor.** A API devolve só o que a tela mostra (seção 5.15). Relações, tendência e contadores são **ocultos** por regra da narrativa.

### 5.3 Catálogos em código (`src/rules/narrativa/`)

| Arquivo | Conteúdo | Fonte |
|---|---|---|
| `capitulos.ts` | Os 15 capítulos: número, ato, título, missão principal, mapas que valem (D3) | `CANONE.md` seção 6, Anexo A |
| `npcs.ts` | Id, nome, valor inicial de relação, âncora (não morre), alcunha padrão do Guardião, retrato | `SISTEMAS.md` 1.1, `ELENCO.md`, fichas |
| `flags.ts` | Glossário tipado: id, tipo (B, N com faixa, E com valores), capítulo onde nasce, quem lê | `SISTEMAS.md` seções 2 e 7 |
| `contadores.ts` | As regras do Conselho (H e C → R1/R2/R3), da hostilidade (P3/P4), do cerco, da força do demônio e das vozes | `SISTEMAS.md` seção 3 |
| `tendencia.ts` | Regras de rota (Saber só na A, Fuga só na B), teto das secundárias, destaque e desempate | `SISTEMAS.md` 4.1, `SECUNDARIAS_PLANO.md` 3.4 |
| `finais.ts` | Os 4 finais, a disponibilidade de cada um, as variantes, o "Poder por omissão" | `SISTEMAS.md` 4.1, `CAP_XIV.md`, `CAP_XV.md` |
| `epilogos.ts` | Os módulos de epílogo (Edran, Godric, Vesemir, Lysenne, Nerys, Rhys, Zofia, Igreja, Salgueira, draconianos, mundo, selo) e a condição de cada trecho | `CAP_XV.md`, nós `q_ep_*` da árvore |
| `secundarias.ts` | As 60 missões: categoria, janela (abre e último capítulo), rota, portões de relação, pares excludentes, eixo de tendência | Anexo B, `scripts/narrativa/desbloqueio.py` |
| `verbetes.ts` | Ids dos verbetes e quando cada um desbloqueia (o texto fica no Painel) | Seção 5.14 |

**Tudo isso é dado, não lógica.** Um teste confere que cada flag usada nas regras existe em `flags.ts`, e que cada missão de `secundarias.ts` bate com o Anexo B.

### 5.4 Efeitos e condições

Um vocabulário pequeno serve para tudo: cenas, missões, secundárias e finais.

```ts
// src/rules/narrativa/efeitos.ts (esboço)
export type Efeito =
  | { tipo: 'flag'; id: string; valor: ValorDeFlag }
  | { tipo: 'somar'; id: string; n: number }          // flag numérica (H, C, wren_lessons, voices...)
  | { tipo: 'relacao'; npc: string; n: number }        // ±1, ±2, ±3; +4 só em reconhecimento
  | { tipo: 'ruptura'; npc: string }                   // teto 25 e memória
  | { tipo: 'tendencia'; eixo: Eixo; n: number }       // a origem (principal ou secundária) vem do contexto
  | { tipo: 'apelido'; quem: string; nome: string }
  | { tipo: 'morte'; npc: string }                     // recusa âncoras
  | { tipo: 'rota'; rota: Rota }                       // só uma vez, no Cap. IV
  | { tipo: 'capitulo'; n: number }                    // só avança
  | { tipo: 'verbete'; id: string }
  | { tipo: 'secundaria'; id: string; acao: 'abrir' | 'concluir' | 'perder'; desfecho?: string };

export interface Condicao { // tudo em E; um nível de "ou" basta para a lore
  flag?: { id: string; igual?: ValorDeFlag; minimo?: number; maximo?: number };
  semFlag?: string;
  relacao?: { npc: string; minimo?: number; maximo?: number };
  rota?: Rota;
  capitulo?: { minimo?: number; maximo?: number };
  vivo?: string; morto?: string;
  secundaria?: { id: string; estado: EstadoDaSecundaria['estado']; desfecho?: string };
  ou?: Condicao[];
}
```

Regras do motor (testadas uma a uma):
- **Relação:** limitada a 0–50, e ao teto de 25 depois de uma ruptura.
- **Tendência:** um ponto de Saber fora da Rota A, ou de Fuga fora da B, **fica dormente** (é guardado, não conta). Nas secundárias, o eixo para de subir em +3.
- **Morte de âncora:** o Guardião e os governantes não morrem, e o efeito é recusado.
- **Capítulo** só avança, **rota** só se define uma vez.
- **Flag fora do glossário** é erro, já na publicação do conteúdo no Painel.

A `CondicaoDeAcesso` atual (`condicao.ts`) ganha os mesmos campos, para que portas, baús e ativadores dos mapas respondam ao estado narrativo.

### 5.5 Cena, formato 2

Hoje a cena é uma lista linear de telas. O formato 2 acrescenta **quatro tipos de tela** e um rótulo, sem mudar as telas existentes. O formato 1 continua válido.

| Tela | Faz |
|---|---|
| `escolha` | Mostra de 2 a 5 opções. Cada opção tem texto, condição opcional (some se não atende), efeitos e o rótulo para onde vai |
| `ramo` | Sem interface: vai para o primeiro rótulo cuja condição o estado atende (destinos condicionais e **ecos**) |
| `efeito` | Sem interface: aplica efeitos (por exemplo, a morte de Wren, que é ponto fixo) |
| `ir` | Pula para um rótulo (fecha os ramos) |

Toda tela pode ter um `rotulo`. O texto aceita a marca `{apelido}`, que vira o nome que o interlocutor da cena usa para o Guardião (D1).

```json
{ "formato": 2, "titulo": "O jardim: Lysenne",
  "personagens": [{ "id": "lysenne", "nome": "Lysenne" }],
  "telas": [
    { "tipo": "fala", "personagem": "lysenne", "texto": "Você também fugiu da sala?" },
    { "tipo": "escolha", "opcoes": [
      { "id": "a", "texto": "Precisava de ar.", "efeitos": [{ "tipo": "relacao", "npc": "lysenne", "n": 2 }], "ir": "fim" },
      { "id": "b", "texto": "Eu não fujo. Só não quero ser visto.",
        "efeitos": [{ "tipo": "relacao", "npc": "lysenne", "n": 3 }, { "tipo": "flag", "id": "lysenne_bond", "valor": true },
                    { "tipo": "tendencia", "eixo": "fuga", "n": 1 }], "ir": "dois" },
      { "id": "c", "texto": "(Ficar em silêncio)", "efeitos": [{ "tipo": "relacao", "npc": "lysenne", "n": 1 }], "ir": "fim" } ] },
    { "rotulo": "dois", "tipo": "fala", "personagem": "lysenne", "texto": "Então somos dois, {apelido}." },
    { "rotulo": "fim", "tipo": "narracao", "texto": "Na árvore, Caelith não se mexe." }
  ] }
```

**Limites:** o máximo de telas (60) pode subir para 120 no formato 2, porque as escolhas e os ramos dividem as telas entre os caminhos. O validador recusa um rótulo inexistente, um laço sem saída, um efeito com flag ou NPC fora dos catálogos, e uma escolha sem opção sempre visível. **Toda escolha precisa de pelo menos uma opção sem condição**, para o jogador nunca ficar preso.

### 5.6 Missão, formato 2

| Campo novo | Para |
|---|---|
| `tipo`: `principal` ou `secundaria` | O diário separa as duas |
| `capitulo` (principal) ou `codigo` (secundária, ex.: `PE-01`) | Liga a missão ao catálogo; a janela vem de `secundarias.ts` |
| Objetivo `escolha` (`cenaId` + opção) | Missões que pedem uma decisão |
| Objetivo `pista` e `descoberta` (contagem) | Investigações (3 a 4 pistas) e exploração (3 descobertas) |
| `desfechos[]`: id, condição, efeitos | As saídas de cada secundária (2 a 4); a recompensa narrativa entra aqui |
| `requisitos` estendidos | Aceitam a `Condicao` da seção 5.4 (rota, flag, relação), além de missões e nível |

A recompensa em XP, ouro e itens continua como está. A **recompensa narrativa** (flag, relação, verbete) vem dos efeitos dos desfechos.

### 5.7 O fluxo de uma cena no servidor

O jogador decide **no celular**, sem gravar nada a cada toque, e o servidor confere tudo no fim.

1. O jogador aciona um NPC ou um ativador (`/api/campanha/acionar`, como hoje). O servidor devolve a cena **filtrada pelo estado**: os ramos que o estado já decide são resolvidos ali, e o texto dos caminhos que o jogador não pode ver **não é enviado** (evita spoiler no tráfego). Junto vai um `cenaEmCurso` (id da cena, versão publicada e um código de uso único).
2. O celular toca a cena e guarda as opções escolhidas.
3. No fim, o celular chama `/api/campanha/cena/concluir` com o `cenaEmCurso` e a lista de opções.
4. O servidor **reexecuta a cena** com a função pura do motor, a partir do estado salvo, e confere se cada opção existia e era visível naquele ponto. Caminho impossível é recusado.
5. Numa **única transação**, o servidor aplica os efeitos, marca a cena como vista, anda as missões, roda a mudança de capítulo (seção 5.8) se houver, e grava. **É uma gravação por cena**, no mesmo espírito do `salvamentoCampanha.ts`.

O código de uso único torna a conclusão **idempotente**: repetir o pedido (rede ruim) devolve o mesmo resultado sem aplicar os efeitos duas vezes.

### 5.8 Capítulos, rotas e pontos fixos

- **Cada capítulo tem uma missão principal** (`principal-c04` etc.) cujos objetivos são as cenas fixas do capítulo (Anexo A). Ao concluí-la, o efeito `capitulo` avança.
- A **rota** é fixada pela escolha `choice1` do Cap. IV. Missões e cenas exclusivas de uma rota têm a condição `rota`.
- **Pontos fixos** (invasão no Cap. X, morte de Wren, fissura no Cap. XV, o Guardião vivo) são efeitos **sem escolha** dentro das cenas, e um teste garante que **todo caminho** os atravessa.
- **Mudar de capítulo** dispara `atualizarSecundarias`: abre as que começam no capítulo novo (depois da cena fixa, seção 5.13), fecha as que venceram e as marca como `perdida`, e devolve os avisos "a situação mudou".
- **Liberação** (D5): `ConfiguracaoDeSistemas.campanha.capituloMaximo`. Quem conclui o último capítulo liberado vê uma tela de "continua em breve", e o progresso fica guardado.
- **Mapas por capítulo** (D3): o capítulo diz qual mapa de Salgueira vale (antes ou depois do fogo). Uma porta pode levar a mapas diferentes conforme o capítulo.

### 5.9 Relacionamento

Regras em `SISTEMAS.md` seção 1:
- Valor de 0 a 50 por personagem, com o **valor inicial** da tabela 1.1. Um portão de relação usa o valor inicial na primeira vez em que o NPC aparece.
- Magnitudes: ±1, ±2, ±3, e +4 só em reconhecimento.
- **Faixas** (1.4): 0–9 reserva, 10–19 neutra, 20–29 confiança, 30–39 vínculo, 40–50 laço profundo.
- Depois de uma **ruptura marcada**, o teto cai para 25, e a memória fica.
- Os **limiares** que destravam cenas estão na tabela 1.3 e nas cenas.
- A **memória** são flags (`promise_*`, `lied_to`…): o valor e a lembrança são independentes.
- **Interface:** nunca o número. Só sinais narrativos: o NPC confia uma tarefa, conta algo pessoal, oferece ajuda, ou o contrário. Na tela de personagens, um texto curto por faixa, sem barra (seção 5.15).

### 5.10 Tendência, finais e variantes

Regras em `SISTEMAS.md` seção 4:
- Quatro eixos ocultos. Os pontos de cada escolha estão nas tabelas 4.2 e 4.3 e nos nós da árvore.
- **Disponibilidade no Cap. XIV:**
  - **Laço:** três vozes vivas, sem `voice_lost`, chamados ainda vivos.
  - **Saber** (só Rota A): Godric presente, a resina, e `demon_nameable` ou `danka_truth`.
  - **Fuga** (só Rota B): Edran vivo com `edran_land_invite`, ou Lysenne e Caelith presentes.
  - **Poder:** um patrocinador (Cassian, Evelyne ou Alaric).
  - **Sem nenhum disponível:** Poder por omissão.
- **Destaque:** entre os disponíveis, o de maior soma (principal + secundária limitada) aparece destacado; o empate vai para o eixo que recebeu ponto por último. **Qualquer disponível pode ser escolhido.**
- **Variantes:** três por final (pelos vigias, pelo companheiro, pelo nome público…), conforme `CAP_XV.md`. A **força do demônio** (`demon_weaker − demon_stronger`, 3.4) acrescenta ou tira uma perda no clímax.
- **Escolha do final:** rota nova `/api/campanha/final`. O servidor recalcula a disponibilidade, recusa um final indisponível e grava o final e a variante.

### 5.11 Os nomes do Guardião

- `apelidos[quem]`: cada NPC ou grupo tem a sua alcunha ("Quieto" para Lysenne, "Parceiro" para Edran com relação ≥ 25, "Pé-Leve" para Nerys, "o Mudo" para Thalvar, "o Ausente" para as Morvárias…). Fichas e `ELENCO.md` dão a alcunha inicial, e as cenas mudam com o efeito `apelido`.
- `{apelido}` no texto da cena usa a alcunha do interlocutor; o rótulo do falante "jogador" também (D1).
- `nomePublico`: o enumerado `public_name` do Cap. XII, que muda o tom do nome final no Cap. XV.
- Os apelidos entram na **herança**.

### 5.12 Epílogos, pós-créditos e herança

- **Epílogo modular:** uma sequência de cenas curtas, uma por módulo (`epilogos.ts`). Cada módulo escolhe o trecho pela condição (vivo ou morto, desfecho das secundárias, final). São as cenas `q_ep_*` do Anexo A, com os ecos das secundárias.
- **Pós-créditos:** o coveiro de Arvend encontra um demônio dormindo. É uma cena fixa depois do epílogo.
- **Herança** (`SISTEMAS.md` seção 5): ao fim do Cap. XV o servidor grava **uma vez** um objeto imutável, `heranca`, com final e variante; quem vive, morreu ou partiu; estado do mundo (guerra, Sul, Igreja e magia, Nocthera, Nythara, selo); alcunhas e nome público; dívidas (`morvaria_debt`, `evelyne_favor`) e promessas; conhecimentos (`demon_nameable`, `danka_truth`, `read_chest`); os valores de relacionamento; o desfecho das secundárias. Esse é o contrato com as 8 atualizações: o formato tem número de versão e só cresce.

### 5.13 Motor das missões secundárias

Regras em `SECUNDARIAS_PLANO.md` (seções 3.2 a 3.9) e na revisão:
- **Janela:** abre no capítulo indicado, **depois da cena fixa** dele, e fecha ao começar o capítulo seguinte ao último disponível. Exceções de dia: PE-06 e PE-13 fecham no dia 3 do Cap. VIII; NA-08 só existe no dia da festa. Use um marcador de "momento" no capítulo para essas exceções.
- **Perda:** prazo, morte do NPC, rota, relação mínima não atingida, flag, ou par excludente (PE-12 e IN-09). Ao perder, o diário mostra **"a situação mudou"** sem dizer o que se perdeu.
- **Portões de relação** usam o valor inicial na primeira aparição; uma missão pode ser o **primeiro encontro** com o NPC (Odo, Piers).
- **Teto de tendência:** +1 por missão, +3 por eixo somando todas as secundárias.
- **Investigação:** contador de pistas; a dedução final só mostra as opções que as pistas permitem; o palpite errado tem custo.
- **Exploração:** obstáculo de caminho, três descobertas, um **verbete** por lugar.
- **Contratos:** o contador `eco_spared` (0 a 7) só aparece no epílogo do mundo.
- **Ecos na campanha:** cada eco (71 no total; colunas do Anexo B) é um `ramo` numa cena principal, com a condição da flag da secundária.

### 5.14 Diário de lore (códex)

- Tipo de conteúdo novo no Painel: `verbete` (título, texto, categoria, imagem opcional). O desbloqueio fica em `verbetes.ts`.
- **Regra de ouro:** o códex conta o mundo **como as pessoas o conhecem**, e não a verdade cosmológica. O `CANONE.md` registra que a versão das civilizações é distorcida. Nada de `SEGREDOS_DO_AUTOR.md` entra.
- **Lista mínima** (cada item vira um verbete escrito a partir da seção indicada do `CANONE.md`):

| Categoria | Verbetes | Fonte | Desbloqueio |
|---|---|---|---|
| Cosmologia (versão contada) | Yggdrasil; os deuses (Lautrec, Lana, Vulkhar, Gorthuun); a Chama Primordial; o selo | 1 | Cap. I, ou por cenas e colecionáveis |
| Os 12 mundos | Um por mundo; **Vanaheim** só com "pouco se sabe" | 2 | Progressivo |
| Vhaldoria | O Continente; Valdren; Ilhas do Sol Negro; Nocthera; Nythara; o Sul | 3.1–3.3 | Ao conhecer cada região |
| Instituições | O Conselho das Coroas; a Igreja (versão pública); a magia e a perseguição; os draconianos | 3.4–3.7 | Caps. IV–IX |
| História | As Eras (Ouro, Prata, Bronze); 1252 D.E.P.; o Dia em que Vhaldoria Sangrou; a Guerra dos Três Sóis | 4.2–4.4 | Caps. IV–VIII |
| Raças | As seis raças | 4.1 | Desde o início |
| Lugares | Estação de Velária, Salgueira, Eldervar, Namar e o Lago das Lanternas, Caverna Muda, Althor… | 5 | Ao visitar |
| Criaturas | O parasita ("a Chamada"); os dragões ancestrais e a vigília | 8 | Caps. V–IX |
| Exploração | Os 11 verbetes de EX-01 a EX-11 | `SEC_EXPLORACAO.md` | Pela missão |

### 5.15 Telas

| Tela | O que mostra | Cuidados |
|---|---|---|
| **CenaPlayer** com escolhas | Opções em botões grandes (celular), sem dica de efeito | Nunca mostrar número; voltar atrás não desfaz uma escolha |
| **Diário de missões** | Principal do capítulo; secundárias ativas, disponíveis, concluídas e "a situação mudou" | Não revelar o que se perdeu, nem o que uma missão faz na história |
| **Códex** | Verbetes por categoria | Só o que foi desbloqueado |
| **Pessoas** | Retrato, alcunha que a pessoa usa, uma frase por faixa ("Confia em você", "Guarda distância") | Sem número e sem barra; mortos aparecem como lembrança |
| **Escolha do final** | Os finais disponíveis, um destacado | Os indisponíveis não aparecem |
| **Epílogo e créditos** | A sequência de epílogo, o nome final, os créditos, o pós-créditos | Pode virar cartas no **correio** (opcional) |

O menu ganha uma entrada para a Campanha que mostra o capítulo atual (o sistema já existe e pode ser desligado no painel).

### 5.16 Painel do Mestre

1. **Editor de cena, formato 2:** telas de escolha, ramo, efeito e ir; seletor de flags e NPCs vindo dos catálogos; validação na hora; **pré-visualização com estado simulado** (escolher rota, capítulo, flags e relações e ver a cena como o jogador veria).
2. **Editor de missão, formato 2:** os campos da seção 5.6.
3. **Editor de verbete.**
4. **Catálogo narrativo**, somente leitura: capítulos, flags, NPCs, finais e secundárias, para quem escreve no Painel consultar sem abrir o código.
5. **Simulador de estado** para um personagem de teste, com permissão própria: pular para um capítulo, definir rota, flags e relações. **Bloqueado em personagens de jogadores.**
6. **Relatório de consistência:** cenas e missões publicadas que citam flag inexistente, eco sem a cena principal, missão principal de capítulo faltando, escolha sem opção sem condição.
7. **Liberação de capítulos** (D5), junto da configuração da Campanha.

### 5.17 Segredo da Igreja e spoilers

- `SEGREDOS_DO_AUTOR.md` **nunca** entra em código, conteúdo, testes visíveis ao jogador ou mensagens de log enviadas ao cliente.
- Só as **pistas pequenas** do plano de pistas aparecem na campanha, e já estão nas cenas: o selo do escritório dos arquivos (IN-02, Tobias) e a data com um ano de diferença (IN-08). As demais são das atualizações.
- Cada um dos quatro Arcebispos tem uma **estranheza inocente** (está nas fichas). Todas entram como detalhes comuns, com o mesmo peso, para que nenhuma se destaque.
- O estado oculto (relações, tendência, contadores) **não vai para o cliente**, nem dentro de outra resposta.
- O texto de ramos que o jogador não pode ver **não é enviado** (seção 5.7).

### 5.18 Persistência e custos

- **Uma gravação por cena concluída.** Escolhas não gravam a cada toque, e a mudança de capítulo e as secundárias vão na mesma transação.
- **Leituras:** a cena, as missões e os verbetes publicados se leem por id, como hoje; um cache curto em memória no servidor reduz leituras repetidas.
- O documento `characters/{uid}` continua com folga (seção 5.2). O teto de cenas vistas precisa subir.
- As regras do Firestore não mudam: o campo `campanha` só é escrito pelo servidor.

---

## 6. Conteúdo a produzir

A narrativa aprovada é de **projeto**: cenas, falas-chave, escolhas e efeitos. **As cenas ainda precisam ser roteirizadas tela a tela** (todas as falas) antes de entrar no Painel. Esse roteiro é trabalho narrativo e anda em paralelo ao código.

| Item | Quantidade | Fonte |
|---|---|---|
| Cenas da campanha principal | cerca de **160** nós de cena, com **60 escolhas** (169 opções), **82 destinos condicionais** e **71 ecos** | Anexo A |
| Cenas das secundárias | cerca de **280** cenas (os passos numerados dos `SEC_*.md`) | Anexo B |
| Missões principais | 15, uma por capítulo | Anexo A |
| Missões secundárias | 60 | Anexo B |
| Epílogos | 12 módulos, cada um com um trecho por situação | `CAP_XV.md`, nós `q_ep_*` |
| Finais | 4 finais × 3 variantes + a cena "Obrigado" + o pós-créditos | `CAP_XV.md` |
| Verbetes | cerca de **50** (seção 5.14) | `CANONE.md`, `SEC_EXPLORACAO.md` |
| **Retratos** | cerca de **45** personagens com nome (os 40 da árvore, mais Caelith, Sölva, Ottilie, Ysmera, Oweth, Nerlith) e os **16 secundários** recorrentes (SEC-1 a SEC-16). Os **37 figurantes** podem usar retratos genéricos por tipo | `ELENCO.md`, fichas |
| Vozes "bip" | uma por personagem recorrente | `src/rules/voz.ts` |

**Mapas** (os que a campanha e as secundárias visitam):
- **Velária:** a Estação; a floresta; Salgueira, antes e depois do fogo.
- **O Sul:** Eldervar (a cidade, o palácio do Conselho, o jardim), Trigalva, Eldraven, a Ponte de Avelorn, o Posto de Reth, as Planícies de Arvend, a Bacia de Elaris, Dornavel.
- **Nythara:** os Charcos de Namar e o Lago das Lanternas; o Pântano de Nythara e as Morvárias.
- **Cavernas:** a Caverna Muda; a Caverna do Casulo.
- **Noroeste e norte:** os Altos de Kharven, os Picos (Orruveth), as quatro estradas do norte (Imperial, dos Dragões, das Aldeias, o Pântano), o Portão de Neve, as Montanhas de Althor (a bacia dos chamados e o Anel dos Vigias).
- **Lugares das secundárias:** o Observatório, a Gruta das Lanternas, o Cemitério de Navios, os Marcos de Arvend, a Capela Selada, a Escada de Kharven, o Mirante dos Mil Nomes, a Rota do Sal, as Raízes Expostas, a Torre de Sinais, a Fonte Que Não Congela, Brejo-Alto, o Campo dos Sem-Pedra, a Estalagem do Ganso Cego, a Colina das Três Estacas.

Vários lugares pequenos podem ser **salas de um mesmo mapa**, ligadas por portas.

---

## 7. Lore que já está no código: auditoria

| Onde | O que está lá | Problema | Ação |
|---|---|---|---|
| `src/components/landing/HistoriaDeNocthera.tsx` | "Um mundo sem deuses / Nocthera já viu seus deuses partirem" | No cânone, **Nocthera é um ducado**; o mundo é **Vhaldoria**. Os deuses recuaram ao Caos, e Lautrec está selado | Trocar para Vhaldoria, ou para algo neutro como "o mundo de Realms of Nocthera". **Pedir o texto ao autor** |
| Mesmo arquivo | Era de Ouro: "Os deuses caminhavam entre os mortais" | O cânone diz que a Era de Ouro vai do **aprisionamento de Lautrec** até a Era de Prata | Compatível; conferir com o autor |
| `src/assets/landing.ts` | Os seis deuses, com ids e arquivos de imagem antigos (`azgher`, `nimb`, `gwyndolin`) | Os nomes exibidos já foram trocados; ids e arquivos ficaram | Opcional: renomear os arquivos `deus-*.webp`. Conferir se **Yggdrasil e Gorthuun** são "deuses" na página (Gorthuun é uma força criada por Lautrec) |
| `src/rules/emblemasCatalogo.ts` | "**Vulkhar, o Senhor das Tempestades**" | No cânone, **Vulkhar é o deus do Caos e do Fogo**; a tempestade era de outro deus | **Pedir ao autor** um novo epíteto (por exemplo, "o Senhor da Chama") |
| `src/rules/colecionaveis.ts` | "Vulkhar, o Caos Primordial", "O Despertar de Lana", "Dragão das Raízes Eternas"… | Coerentes com o cânone | Nenhuma |
| `src/rules/races.ts` e `classes.ts` | Lore de raças e vocações | O `CANONE.md` (seção 4) já os toma como cânone | Conferir menções ao "Continente" e às Eras |
| Monstros, chefes, armas e emblemas | Lore não lida | Pode haver conflito | **Auditoria pendente** (`CANONE.md`, seção 13) |

---

## 8. Fases de trabalho

As estimativas são em **semanas de um desenvolvedor** e são uma ordem de grandeza, não um prazo. O roteiro das cenas e a arte andam em paralelo.

| Fase | O que entrega | Depende de | Estimativa |
|---|---|---|---|
| **F0. Preparação** | Decisões D1–D8; `src/rules/narrativa/` com capítulos, NPCs, flags e contadores; testes de consistência contra `SISTEMAS.md` | Autor | 1–2 |
| **F1. Motor narrativo** | `EstadoNarrativo` e leitura tolerante; efeitos e condições; cena formato 2 (validador, reexecução); `cena/concluir`; `CenaPlayer` com escolhas | F0 | 3–4 |
| **F2. Campanha** | Capítulos, rota, missão principal por capítulo, pontos fixos, mapas por capítulo, liberação de capítulos, diário de missões | F1 | 2–3 |
| **F3. Painel** | Editores de cena e missão formato 2, editor de verbete, catálogo somente leitura, simulador de estado, relatório de consistência | F1 | 3–4 |
| **F4. Fatia vertical: Cap. IV** | O Cap. IV inteiro nas duas rotas, com arte provisória, jogável do início ao fim e testado | F2, F3, roteiro do Cap. IV | 2 |
| **F5. Relacionamento, tendência e finais** | Faixas e tela de Pessoas; tendência com rota e teto; disponibilidade e escolha do final; variantes; força do demônio; vozes | F2 | 2–3 |
| **F6. Caps. V a XV** | Conteúdo capítulo a capítulo, na ordem; cada capítulo liberado quando passa na definição de pronto | F4, F5, roteiro | Conforme o roteiro |
| **F7. Secundárias** | Motor de janelas e perdas; aviso "a situação mudou"; pistas e descobertas; as 60 missões, na ordem dos lotes; os ecos | F2; conteúdo dos capítulos onde ficam os ecos | 2–3 do motor, mais o conteúdo |
| **F8. Códex e auditoria** | Tela do códex, os cerca de 50 verbetes, correções da seção 7 | F3 | 1–2 |
| **F9. Epílogos e herança** | Epílogos modulares, pós-créditos, gravação da herança, créditos | F5, F6 | 1–2 |
| **F10. Qualidade** | Simulação das rotas e finais, testes de regressão, telemetria de escolhas (contagens anônimas) | Todas | Contínua |

**Comece pelo Cap. IV (F4).** Ele exercita quase tudo: as duas rotas, escolhas importantes, relações, as contas do Conselho (H e C → R1, R2, R3), a primeira alcunha ("Quieto") e a primeira secundária que abre (HC-01, NA-01…). Se a fatia funcionar, o resto é volume.

---

## 9. Testes e controle de qualidade

**Testes de unidade** (Vitest, junto aos que já existem):
- Cada regra de `SISTEMAS.md`, com os números da tabela:
  - o Conselho, com as fronteiras R1, R2 e R3;
  - a hostilidade (≥ 4 dá P3; ≤ 3 dá P4);
  - o cerco (≥ 3, 1–2, ≤ 0);
  - a força do demônio (≥ +3, 0 a +2, ≤ −1);
  - as vozes (poucas, algumas, muitas);
  - as faixas de relação e o teto de ruptura.
- Tendência: Saber e Fuga dormentes fora da sua rota; o teto de +3 das secundárias; o desempate pelo último eixo.
- Finais: a disponibilidade de cada um e o **Poder por omissão** quando nenhum está disponível.
- Cena formato 2: o validador; a reexecução aceita o caminho certo e recusa o impossível; a conclusão é idempotente.
- Secundárias: abrir e fechar nas fronteiras exatas da janela; perda por morte, rota, relação e par excludente.

**Testes de consistência** (rodam no CI):
- Toda flag citada em `contadores.ts`, `finais.ts`, `epilogos.ts` e `secundarias.ts` existe em `flags.ts`.
- `secundarias.ts` bate com o Anexo B (60 missões, mesmas janelas).
- Nenhum texto de `SEGREDOS_DO_AUTOR.md` aparece no código.

**Simulação de jogadas** (o teste mais importante): um roteiro é uma lista de escolhas do Cap. IV ao XV, jogada pelo motor puro sobre um conteúdo de teste. Roteiros mínimos:
- os 4 finais em cada rota em que existem (Laço A, Saber A, Poder A, Laço B, Fuga B, Poder B);
- o caminho "nada disponível", que precisa cair em Poder;
- P1, P2, P3 e P4 na dobradiça 3;
- R1, R2 e R3 no Conselho;
- Eldervar resiste, rende-se ou cai.

Cada roteiro confere os pontos fixos, os finais disponíveis e a herança gravada.

**Testes manuais** por capítulo, antes de liberar (seção 11).

**Regressão:** um personagem com o progresso antigo (sem `narrativa`) entra na Campanha sem erro e começa do capítulo certo.

---

## 10. Riscos

| Risco | Efeito | Mitigação |
|---|---|---|
| **Volume de conteúdo** (cerca de 440 cenas) | O código fica pronto muito antes do texto | Roteirizar por capítulo, na ordem; a fatia do Cap. IV mede o ritmo real; liberar capítulo a capítulo (D5) |
| **Combinações de estado** | Um caminho raro quebra a cena | Simulação de jogadas; toda escolha com uma opção sem condição; ramos sempre com saída padrão |
| **Spoiler no tráfego** | Quem inspeciona a rede lê os outros caminhos | Enviar só os ramos possíveis (seção 5.7) |
| **Trapaça** | O cliente manda uma escolha impossível | Reexecução da cena no servidor |
| **Cota de gravações** | Muitas gravações por jogador | Uma gravação por cena; nada grava a cada toque |
| **Mudança de conteúdo depois de publicado** | Jogadores no meio de uma cena alterada | `cenaEmCurso` guarda a versão; a conclusão usa a versão que o jogador viu |
| **Texto da lore no código errado** | Contradição na página inicial e nos itens | Auditoria (seção 7) antes do lançamento |
| **Nome do Guardião** (D1) | Personagem chamado pelo nome da ficha | Rótulo do falante pela alcunha; revisão de texto |

---

## 11. Definição de pronto

**Um capítulo está pronto para liberar quando:**
1. Todas as cenas do capítulo no Anexo A estão publicadas, e o relatório de consistência do Painel está limpo.
2. A missão principal do capítulo conclui nas **duas rotas**.
3. Cada escolha importante foi jogada em cada opção, ao menos uma vez, com o simulador de estado.
4. Os pontos fixos do capítulo acontecem em todos os caminhos.
5. As secundárias que abrem nele aparecem no diário, e as que fecham são marcadas "a situação mudou".
6. Os ecos das secundárias que caem nele tocam com a flag e somem sem ela.
7. Nenhum número oculto aparece na tela nem nas respostas da API.
8. O verbete do capítulo (se houver) desbloqueia.
9. Os testes do CI passam.

**A campanha está pronta quando** os 15 capítulos estão prontos, os 6 roteiros de final da simulação passam, os epílogos e a herança são gravados e a auditoria da seção 7 está concluída.

---

## Ferramentas narrativas no repositório

- `scripts/narrativa/gerar_arvores.py`: regera a árvore de secundárias e os ecos da principal a partir dos `SEC_*.md`.
- `scripts/narrativa/verificar_arvores.cjs`: abre as duas árvores num navegador sem tela e confere erros, nós soltos e ecos (precisa do Playwright).
- `scripts/narrativa/desbloqueio.py`: a tabela de janelas das secundárias, que é a fonte de `secundarias.ts`.
- Os anexos A e B foram gerados dessas fontes. Ao mudar a narrativa, gere de novo as árvores e os anexos.
