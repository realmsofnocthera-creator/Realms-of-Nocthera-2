import type { DefinicaoDeFlag } from './tipos';

/**
 * Glossário das flags do modo História (`docs/narrativa/SISTEMAS.md` seções 2, 3 e 7). Uma flag fora daqui é erro:
 * o teste do conteúdo recusa a cena. Vai crescendo a cada capítulo implementado.
 * As marcadas "proposta" nasceram na implementação e esperam o Yuri; as do Cap. IV foram aprovadas em 09/12/2026 e as dos Caps. V e VI em 10/12/2026.
 */
export const FLAGS_DA_HISTORIA: readonly DefinicaoDeFlag[] = [
  // 3.1: contadores do Conselho (H = a favor da caça; C = a favor da cautela)
  { id: 'H', tipo: 'N', capitulo: 4, maximo: 20 },
  { id: 'C', tipo: 'N', capitulo: 4, maximo: 20 },
  // 2.1: Conselho e primeiras escolhas
  { id: 'wren_notebook', tipo: 'B', capitulo: 4 },
  { id: 'lucan_notice', tipo: 'B', capitulo: 4 },
  { id: 'godric_support', tipo: 'B', capitulo: 4 },
  { id: 'godric_letter', tipo: 'B', capitulo: 4 },
  { id: 'edran_hardened', tipo: 'B', capitulo: 4 },
  { id: 'report_dragon', tipo: 'B', capitulo: 4 },
  { id: 'report_victims', tipo: 'B', capitulo: 4 },
  { id: 'lysenne_bond', tipo: 'B', capitulo: 4 },
  // nó e4_arrival_observe da árvore: ele nota os estandartes da Igreja e as ruas vazias ao entardecer
  { id: 'eldervar_observada', tipo: 'B', capitulo: 4 },
  // aprovada pelo Yuri em 09/12/2026: a resolução do Conselho guardada (SISTEMAS.md 3.1 e 3.2: a hostilidade do Cap. VII lê R1, R2 ou R3)
  { id: 'conselho', tipo: 'E', capitulo: 4, valores: ['R1', 'R2', 'R3'] },
  // aprovada pelo Yuri em 09/12/2026: como foi a despedida de Edran na Rota A (CAP_V.md, "O rastro de Edran", lê as três)
  { id: 'edran_despedida', tipo: 'E', capitulo: 4, valores: ['promessa', 'fria', 'reconheceu'] },
  // aprovada pelo Yuri em 09/12/2026: Wren foi mandada embora da sala da cria (ela fica ressentida)
  { id: 'wren_ressentida', tipo: 'B', capitulo: 4 },
  // aprovadas pelo Yuri em 09/12/2026: o que o Guardião examinou na sala da cria e no acampamento (só memória, sem peso no Conselho)
  { id: 'viu_marcas_da_cria', tipo: 'B', capitulo: 4 },
  { id: 'leu_carta_de_alaric', tipo: 'B', capitulo: 4 },
  // aprovada pelo Yuri em 09/12/2026: Edran contou do terreno perto de Trigalva (Rota B); prepara edran_land_invite (Cap. VIII)
  { id: 'edran_terreno', tipo: 'B', capitulo: 4 },
  // aprovada em 10/12/2026: o que o Guardião fez com o pescador na Chamada (Rota B); o estágio de Rhys no Cap. V lê isto (CAP_V.md, B6)
  { id: 'pescador', tipo: 'E', capitulo: 4, valores: ['segurou', 'seguiu', 'bram'] },

  // ---- Capítulo V (SISTEMAS.md 2.2 e 2.3) ----
  { id: 'promise_wren_edran', tipo: 'B', capitulo: 5 },
  { id: 'promise_broken_edran', tipo: 'B', capitulo: 5 },
  { id: 'saber_early', tipo: 'B', capitulo: 5 },
  { id: 'aurelian_secret', tipo: 'B', capitulo: 5 },
  { id: 'church_knows_host', tipo: 'B', capitulo: 5 },
  { id: 'cocoon_lair', tipo: 'B', capitulo: 5 },
  { id: 'cocoon_prevented', tipo: 'B', capitulo: 5 },
  { id: 'cocoon_samples', tipo: 'B', capitulo: 5 },
  { id: 'corvin_met', tipo: 'E', capitulo: 5, valores: ['mentiu', 'calou', 'verdade'] },
  { id: 'kaldrun_bond', tipo: 'N', capitulo: 5, maximo: 3 },
  { id: 'rhys_infected', tipo: 'B', capitulo: 5 },
  // aprovada em 10/12/2026: a dobradiça 2A guardada (o Cap. VI abre a viagem à serra de três jeitos: CAP_VI.md, w_a_v1…v3)
  { id: 'dobradica_2a', tipo: 'E', capitulo: 5, valores: ['namar', 'mandato', 'todos'] },
  // aprovada em 10/12/2026: a dobradiça 2B guardada ("local reportado" soma na hostilidade do Cap. VII, SISTEMAS.md 3.2; o reencontro do Cap. VI lê as três)
  { id: 'caverna_relatada', tipo: 'E', capitulo: 5, valores: ['reportou', 'segredo', 'godric'] },
  // aprovada em 10/12/2026: o estágio da doença de Rhys na Rota B (1 a 3; CAP_V.md, B6)
  { id: 'rhys_estagio', tipo: 'N', capitulo: 5, maximo: 3 },

  // ---- Capítulo VI (SISTEMAS.md 2.2 e 2.4) ----
  // camp_trust vai de −1 a +1: é gravado direto (a soma do motor não desce de 0)
  { id: 'camp_trust', tipo: 'N', capitulo: 6, maximo: 1 },
  { id: 'church_knows_nerys', tipo: 'B', capitulo: 6 },
  { id: 'promise_wren_teach', tipo: 'B', capitulo: 6 },
  { id: 'promise_wren_north', tipo: 'B', capitulo: 6 },
  // aprovada em 10/12/2026: quem se perdeu na Noite dos Nomes ("Tomm perdido +1" na hostilidade do Cap. VII, SISTEMAS.md 3.2)
  { id: 'tomm_perdido', tipo: 'B', capitulo: 6 },
  { id: 'pell_perdido', tipo: 'B', capitulo: 6 },
  // aprovada em 10/12/2026: o amigo (Edran na A, Rhys na B) piorou um estágio na Noite dos Nomes
  { id: 'amigo_piorou', tipo: 'B', capitulo: 6 },

  // ---- Capítulo VII (CAP_VII.md e SISTEMAS.md 2.2 e 3.2) ----
  // proposta: quem entra na caverna (a hostilidade lê isto)
  { id: 'expedicao', tipo: 'E', capitulo: 7, valores: ['poucos', 'forca', 'dois'] },
  { id: 'kaldrun_name', tipo: 'B', capitulo: 7 },
  // proposta: as runas dos vigias lidas, a resina colhida e o que o ancião guarda visto
  { id: 'runas_lidas', tipo: 'B', capitulo: 7 },
  { id: 'resina_colhida', tipo: 'B', capitulo: 7 },
  { id: 'guarda_vista', tipo: 'B', capitulo: 7 },
  // proposta: a hostilidade da caverna (SISTEMAS.md 3.2) guardada com 5 de base, porque a soma do motor não desce
  // de 0: "≥ 4" vira "≥ 9" e "≤ 3" vira "≤ 8"
  { id: 'hostilidade', tipo: 'N', capitulo: 7, maximo: 20 },
  // a dobradiça 3: o destino do protetor (P1 a P4)
  { id: 'protetor', tipo: 'E', capitulo: 7, valores: ['P1', 'P2', 'P3', 'P4'] },

  // SISTEMAS.md 3.4 (aprovado): o demônio que escapa ferido no P3 conta como mais fraco
  { id: 'demon_weaker', tipo: 'N', capitulo: 7, maximo: 20 },
  { id: 'demon_stronger', tipo: 'N', capitulo: 7, maximo: 20 },

  // ---- Capítulo VIII (CAP_VIII.md e SISTEMAS.md 2.3 e 2.4) ----
  { id: 'nythara_respect', tipo: 'B', capitulo: 8 },
  { id: 'lake_harmed', tipo: 'B', capitulo: 8 },
  { id: 'cure_for_all', tipo: 'B', capitulo: 8 },
  { id: 'parasite_kept', tipo: 'B', capitulo: 8 },
  { id: 'tobias_hidden', tipo: 'B', capitulo: 8 },
  { id: 'wren_lessons', tipo: 'N', capitulo: 8, maximo: 3 },
  { id: 'wren_tracks', tipo: 'B', capitulo: 8 },
  { id: 'godric_stayed', tipo: 'B', capitulo: 8 },
  { id: 'edran_land_invite', tipo: 'B', capitulo: 8 },
  // proposta: o amigo curado pelo ritual, Tobias mandado a Namar e o mapa do norte no caderno de Wren (reaparece no Ato IV)
  { id: 'amigo_curado', tipo: 'B', capitulo: 8 },
  { id: 'tobias_namar', tipo: 'B', capitulo: 8 },
  { id: 'wren_mapa_norte', tipo: 'B', capitulo: 8 },

  // ---- Capítulo IX (CAP_IX.md e SISTEMAS.md 2.4 e 3.3) ----
  { id: 'dragons_spared', tipo: 'N', capitulo: 9, maximo: 20 },
  { id: 'dragon_shot', tipo: 'B', capitulo: 9 },
  { id: 'intel_depots', tipo: 'B', capitulo: 9 },
  { id: 'south_ready', tipo: 'N', capitulo: 9, maximo: 20 },
  { id: 'nocthera_ally', tipo: 'B', capitulo: 9 },
  { id: 'evelyne_favor', tipo: 'N', capitulo: 9, maximo: 20 },
  { id: 'draconian_ally', tipo: 'B', capitulo: 9 },
  { id: 'aurelian_ally', tipo: 'B', capitulo: 9 },
  { id: 'salgueira_prepared', tipo: 'B', capitulo: 9 },
  // proposta: o que se fez na ponte (Thalvar reage "mais tarde"), a informação parcial de Piers, a leitura de Ilse,
  // a verdade sobre os dragões e o aliado escolhido (onde o Guardião está no Cap. X)
  { id: 'ponte', tipo: 'E', capitulo: 9, valores: ['impediu', 'povo', 'autoridade'] },
  { id: 'intel_parcial', tipo: 'B', capitulo: 9 },
  { id: 'leitura_de_ilse', tipo: 'B', capitulo: 9 },
  { id: 'dragoes_vigiam', tipo: 'B', capitulo: 9 },
  { id: 'aliado', tipo: 'E', capitulo: 9, valores: ['alaric', 'evelyne', 'orruveth', 'aurelian', 'salgueira'] },

  // ---- Capítulo X (CAP_X.md e SISTEMAS.md 2.4) ----
  { id: 'salgueira_evacuated', tipo: 'B', capitulo: 10 },
  { id: 'first_blood', tipo: 'B', capitulo: 10 },
  // SISTEMAS.md lista as três como uma flag E; aqui são três booleanas com os mesmos nomes
  { id: 'teodor_killed', tipo: 'B', capitulo: 10 },
  { id: 'teodor_spared', tipo: 'B', capitulo: 10 },
  { id: 'teodor_witness', tipo: 'B', capitulo: 10 },
  // proposta: onde o Guardião está (a dobradiça 4), as doze horas, a escola, as crianças salvas, o caderno, a ordem
  // escrita, Teodor que hesitou, a culpa de Maren e o que ficou de Godric
  { id: 'presenca', tipo: 'E', capitulo: 10, valores: ['salgueira', 'perto', 'longe'] },
  { id: 'doze_horas', tipo: 'E', capitulo: 10, valores: ['evacuar', 'capitao', 'emboscar', 'mensageiros'] },
  { id: 'escola', tipo: 'E', capitulo: 10, valores: ['entrou', 'portao', 'maren'] },
  { id: 'criancas_salvas', tipo: 'N', capitulo: 10, maximo: 5 },
  { id: 'caderno_de_wren', tipo: 'B', capitulo: 10 },
  { id: 'ordem_de_zofia', tipo: 'B', capitulo: 10 },
  { id: 'teodor_hesitou', tipo: 'B', capitulo: 10 },
  { id: 'maren_culpa', tipo: 'B', capitulo: 10 },
  { id: 'godric_obcecado', tipo: 'B', capitulo: 10 },
  { id: 'ficou_com_godric', tipo: 'B', capitulo: 10 },
  { id: 'godric_amparado', tipo: 'B', capitulo: 10 },
  { id: 'seguiu_vanguarda', tipo: 'B', capitulo: 10 },

  // ---- Capítulo XI (CAP_XI.md e SISTEMAS.md 2.4 e 3.3) ----
  { id: 'named_wren', tipo: 'B', capitulo: 11 },
  { id: 'outlawed', tipo: 'B', capitulo: 11 },
  { id: 'read_chest', tipo: 'B', capitulo: 11 },
  // proposta: o destino de Edran e a herança do terreno, o corpo queimado, o que Godric se torna, o baú queimado, a
  // saída de Konrad, a escolha de Lysenne, o placar e o desfecho do cerco e Alaric capturado
  { id: 'edran_destino', tipo: 'E', capitulo: 11, valores: ['morreu', 'norte', 'ficou'] },
  { id: 'heranca_do_terreno', tipo: 'B', capitulo: 11 },
  { id: 'edran_queimado', tipo: 'B', capitulo: 11 },
  { id: 'godric_destino', tipo: 'E', capitulo: 11, valores: ['amparado', 'corrompido', 'obcecado'] },
  { id: 'bau_queimado', tipo: 'B', capitulo: 11 },
  { id: 'konrad', tipo: 'E', capitulo: 11, valores: ['voltado', 'endurecido', 'conselho'] },
  { id: 'lysenne', tipo: 'E', capitulo: 11, valores: ['fugiu', 'ficou', 'avisou'] },
  { id: 'cerco_pontos', tipo: 'N', capitulo: 11, maximo: 10 },
  { id: 'cerco', tipo: 'E', capitulo: 11, valores: ['resiste', 'rendicao', 'cai'] },
  { id: 'alaric_capturado', tipo: 'B', capitulo: 11 },

  // ---- Capítulo XII (CAP_XII.md e SISTEMAS.md 2.4 e 3.5) ----
  { id: 'demon_nameable', tipo: 'B', capitulo: 12 },
  { id: 'morvaria_debt', tipo: 'B', capitulo: 12 },
  { id: 'voices', tipo: 'E', capitulo: 12, valores: ['poucas', 'algumas', 'muitas'] },
  { id: 'public_name', tipo: 'E', capitulo: 12, valores: ['chamou_wren', 'poupou', 'carrasco', 'procurado', 'sem_nome'] },
  // proposta: o desenho de Wren, o demônio que escapa (P4), a estrada, a resposta a Cassian, a lanterna e Maren junto
  { id: 'desenho_de_wren', tipo: 'B', capitulo: 12 },
  { id: 'demonio_escapou', tipo: 'B', capitulo: 12 },
  { id: 'caminho', tipo: 'E', capitulo: 12, valores: ['imperial', 'dragoes', 'pantano', 'aldeias'] },
  { id: 'cassian', tipo: 'E', capitulo: 12, valores: ['marcha', 'a_parte', 'desenho'] },
  { id: 'lanterna_das_morvarias', tipo: 'B', capitulo: 12 },
  { id: 'maren_acompanha', tipo: 'B', capitulo: 12 },

  // ---- Capítulo XIII (CAP_XIII.md e CANONE.md) ----
  { id: 'dragons_trust', tipo: 'B', capitulo: 13 },
  { id: 'danka_truth', tipo: 'B', capitulo: 13 },
  // proposta: o que se fez na congregação, Ansel (livre ou morto) e quem o chamou, o diário, a saída com Danka, o
  // grau de esvaziamento de Vesemir e a primeira chama
  { id: 'congregacao', tipo: 'E', capitulo: 13, valores: ['todos', 'conhecidos', 'subiu'] },
  { id: 'ansel', tipo: 'E', capitulo: 13, valores: ['livre', 'morto'] },
  { id: 'quem_chamou_ansel', tipo: 'E', capitulo: 13, valores: ['godric', 'dunstan', 'rhys', 'vesemir'] },
  { id: 'diario_de_ansel', tipo: 'B', capitulo: 13 },
  // 'nomeou' vem do eco do PE-05 (A Irmã Sem Túmulo): com `danka_named`, Vesemir resiste sozinho (proposta)
  { id: 'danka', tipo: 'E', capitulo: 13, valores: ['segurou', 'ouviu', 'perguntou', 'nomeou'] },
  { id: 'vesemir_esvaziado', tipo: 'N', capitulo: 13, maximo: 3 },
  { id: 'primeira_chama', tipo: 'B', capitulo: 13 },

  // ---- Capítulo XIV (CAP_XIV.md e SISTEMAS.md 3.4, 3.5 e 4) ----
  { id: 'mercy_fire', tipo: 'B', capitulo: 14 },
  { id: 'voice_lost', tipo: 'B', capitulo: 14 },
  { id: 'final', tipo: 'E', capitulo: 14, valores: ['laco', 'saber', 'fuga', 'poder'] },
  // proposta: a escolha na pira, a resposta aos nomes, o destino de Vesemir e o Poder por omissão (a rede de segurança)
  { id: 'pira', tipo: 'E', capitulo: 14, valores: ['chamou', 'queimou', 'metade'] },
  { id: 'nomes', tipo: 'E', capitulo: 14, valores: ['respondeu', 'esperou', 'negou'] },
  { id: 'vesemir', tipo: 'E', capitulo: 14, valores: ['salvo', 'tomado', 'ficou'] },
  { id: 'final_por_omissao', tipo: 'B', capitulo: 14 },

  // ---- Capítulo XV (CAP_XV.md; a herança para as atualizações, seção 6) ----
  // proposta: a variante do final, o destino de Kaldrun (P4), o relicário do Saber, o estado do selo, com quem partiu
  // (Fuga), o patrocinador do Poder, o nome que o mundo dá ao Guardião e a campanha concluída
  { id: 'final_variante', tipo: 'E', capitulo: 15, valores: ['a', 'b', 'c'] },
  { id: 'kaldrun_destino', tipo: 'E', capitulo: 15, valores: ['dorme', 'morreu', 'queimado'] },
  { id: 'relicario', tipo: 'E', capitulo: 15, valores: ['fragil', 'seguro', 'kaldrun'] },
  { id: 'selo', tipo: 'E', capitulo: 15, valores: ['aberta', 'entreaberta', 'sem_vigilia'] },
  { id: 'partiu_com', tipo: 'E', capitulo: 15, valores: ['edran', 'lysenne'] },
  { id: 'patrocinador', tipo: 'E', capitulo: 15, valores: ['cassian', 'evelyne', 'alaric', 'omissao'] },
  { id: 'nome_final', tipo: 'E', capitulo: 15, valores: ['quem_chamou', 'quem_abriu_a_porta', 'sem_rastro', 'espada_do_sol', 'lamina_de_evelyne', 'braco_de_alaric', 'quem_assistiu'] },
  { id: 'campanha_concluida', tipo: 'B', capitulo: 15 },

  // Missões secundárias (lote S1: as do Cap. IV), nomes do `SEC_*.md`; `na03_recibo` é da implementação
  { id: 'ex01_found', tipo: 'N', capitulo: 4, maximo: 3 },
  { id: 'observatory_diary', tipo: 'B', capitulo: 4 },
  { id: 'hc01_clues', tipo: 'N', capitulo: 4, maximo: 2 },
  { id: 'boar_killed', tipo: 'B', capitulo: 4 },
  { id: 'boar_passed', tipo: 'B', capitulo: 4 },
  { id: 'boar_led', tipo: 'B', capitulo: 4 },
  // as criaturas poupadas nos contratos (0 a 7): só aparece no epílogo do mundo
  { id: 'eco_spared', tipo: 'N', capitulo: 4, maximo: 7 },
  { id: 'bell_restored', tipo: 'B', capitulo: 4 },
  { id: 'bell_hidden', tipo: 'B', capitulo: 4 },
  { id: 'bell_pattern', tipo: 'B', capitulo: 4 },
  { id: 'ghost_gone', tipo: 'B', capitulo: 4 },
  { id: 'ghost_guest', tipo: 'B', capitulo: 4 },
  { id: 'na03_recibo', tipo: 'B', capitulo: 4 },
  // Lote S2: IN-04 (só Rota A), NA-01, NA-04 e PE-07
  { id: 'in04_clues', tipo: 'N', capitulo: 4, maximo: 4 },
  { id: 'poison_alaric', tipo: 'B', capitulo: 4 },
  { id: 'poison_accident', tipo: 'B', capitulo: 4 },
  { id: 'poison_blame', tipo: 'B', capitulo: 4 },
  { id: 'river_home', tipo: 'B', capitulo: 4 },
  { id: 'river_bridge', tipo: 'B', capitulo: 4 },
  { id: 'bride_landed', tipo: 'B', capitulo: 4 },
  { id: 'mill_buyout', tipo: 'B', capitulo: 4 },
  { id: 'mill_year', tipo: 'B', capitulo: 4 },
  { id: 'mill_sold', tipo: 'B', capitulo: 4 },
  { id: 'mill_stay', tipo: 'B', capitulo: 4 },
  { id: 'rhys_name', tipo: 'E', capitulo: 5, valores: ['killed', 'spared', 'borrowed'] },
  { id: 'rhys_known', tipo: 'B', capitulo: 5 },
  // Lote S3: IN-03, IN-01, PE-09, PE-11 e PE-13; `namar_dragged` e `in01_nickname` são da implementação
  { id: 'in03_clues', tipo: 'N', capitulo: 5, maximo: 4 },
  { id: 'piers_exposed', tipo: 'B', capitulo: 5 },
  { id: 'piers_covered', tipo: 'B', capitulo: 5 },
  { id: 'piers_handed', tipo: 'B', capitulo: 5 },
  { id: 'in01_clues', tipo: 'N', capitulo: 6, maximo: 4 },
  { id: 'in01_nickname', tipo: 'B', capitulo: 6 },
  { id: 'namar_called', tipo: 'B', capitulo: 6 },
  { id: 'namar_lost', tipo: 'B', capitulo: 6 },
  { id: 'namar_dragged', tipo: 'B', capitulo: 6 },
  { id: 'lysenne_letter', tipo: 'E', capitulo: 4, valores: ['read', 'refused', 'lied'] },
  { id: 'caelith_promise', tipo: 'B', capitulo: 4 },
  { id: 'evelyne_told_truth', tipo: 'B', capitulo: 4 },
  { id: 'evelyne_mill', tipo: 'B', capitulo: 4 },
  { id: 'orlan_field', tipo: 'B', capitulo: 4 },
  { id: 'orlan_glass', tipo: 'B', capitulo: 4 },
  { id: 'orlan_notes', tipo: 'E', capitulo: 4, valores: ['evelyne', 'godric', 'none'] },
  { id: 'tobias_ward', tipo: 'B', capitulo: 6 },
  { id: 'tobias_book', tipo: 'B', capitulo: 6 },
  { id: 'seen_by_church', tipo: 'B', capitulo: 6 },
  { id: 'tobias_ward_stay', tipo: 'B', capitulo: 8 },
  // lote S4 (missões do Cap. VIII; o Cap. VII inteiro é na serra)
  { id: 'pe02_recado', tipo: 'E', capitulo: 8, valores: ['seco', 'verdade', 'mentira'] },
  { id: 'godric_came', tipo: 'B', capitulo: 8 },
  { id: 'godric_came_late', tipo: 'B', capitulo: 8 },
  { id: 'maren_chair', tipo: 'E', capitulo: 8, valores: ['kept', 'ended'] },
  { id: 'maren_lied_to', tipo: 'B', capitulo: 8 },
  { id: 'loric_letters_shared', tipo: 'B', capitulo: 8 },
  { id: 'loric_letters_burned', tipo: 'B', capitulo: 8 },
  { id: 'danka_grave', tipo: 'B', capitulo: 8 },
  { id: 'danka_named', tipo: 'B', capitulo: 8 },
  { id: 'danka_stone', tipo: 'E', capitulo: 8, valores: ['pago', 'esculpido', 'nada'] },
  { id: 'edran_known', tipo: 'N', capitulo: 8, maximo: 3 },
  { id: 'widow_jar', tipo: 'B', capitulo: 8 },
  { id: 'edran_told_jar', tipo: 'B', capitulo: 8 },
  { id: 'dunstan_lied', tipo: 'B', capitulo: 8 },
  { id: 'dunstan_obeyed', tipo: 'B', capitulo: 8 },
  { id: 'in08_clues', tipo: 'N', capitulo: 8, maximo: 3 },
  { id: 'map_restored', tipo: 'B', capitulo: 8 },
  { id: 'map_hidden', tipo: 'B', capitulo: 8 },
  { id: 'map_private', tipo: 'B', capitulo: 8 },
  // lote S5 (as missões da Bacia de Elaris, também no regresso da serra)
  { id: 'ex03_found', tipo: 'N', capitulo: 8, maximo: 3 },
  { id: 'ships_letters', tipo: 'B', capitulo: 8 },
  { id: 'ships_diary', tipo: 'B', capitulo: 8 },
  { id: 'hc03_clues', tipo: 'N', capitulo: 8, maximo: 2 },
  { id: 'siluro_killed', tipo: 'B', capitulo: 8 },
  { id: 'siluro_moved', tipo: 'B', capitulo: 8 },
  { id: 'siluro_waited', tipo: 'B', capitulo: 8 },
  { id: 'dice_exposed', tipo: 'B', capitulo: 8 },
  { id: 'dice_won', tipo: 'B', capitulo: 8 },
  { id: 'dice_paid', tipo: 'B', capitulo: 8 },
  { id: 'hospital_names', tipo: 'N', capitulo: 8, maximo: 11 },
  { id: 'hospital_truth', tipo: 'E', capitulo: 8, valores: ['truth', 'lie', 'ask'] },
  { id: 'aurelian_told_cure', tipo: 'B', capitulo: 8 },
  { id: 'in02_clues', tipo: 'N', capitulo: 8, maximo: 3 },
  { id: 'condemned_report', tipo: 'E', capitulo: 8, valores: ['cassian', 'aurelian', 'town', 'none'] },
  // lote S6 (as outras missões que o plano abre no Cap. VII: Namar, Arvend e Trigalva, no regresso da serra)
  { id: 'ex02_found', tipo: 'N', capitulo: 8, maximo: 3 },
  { id: 'gruta_lantern', tipo: 'B', capitulo: 8 },
  { id: 'gruta_named', tipo: 'B', capitulo: 8 },
  { id: 'ex04_found', tipo: 'N', capitulo: 8, maximo: 3 },
  { id: 'marks_godric', tipo: 'B', capitulo: 8 },
  { id: 'marks_thalvar', tipo: 'B', capitulo: 8 },
  { id: 'ex05_found', tipo: 'N', capitulo: 8, maximo: 3 },
  { id: 'chapel_copied', tipo: 'B', capitulo: 8 },
  { id: 'chapel_buried', tipo: 'B', capitulo: 8 },
  { id: 'hc02_clues', tipo: 'N', capitulo: 8, maximo: 2 },
  { id: 'wolves_killed', tipo: 'B', capitulo: 8 },
  { id: 'wolves_guarded', tipo: 'B', capitulo: 8 },
  { id: 'wolves_followed', tipo: 'B', capitulo: 8 },
  { id: 'in05_clues', tipo: 'N', capitulo: 8, maximo: 4 },
  { id: 'in05_wool', tipo: 'B', capitulo: 8 },
  { id: 'in05_names', tipo: 'B', capitulo: 8 },
  { id: 'in05_move', tipo: 'B', capitulo: 8 },
  { id: 'dog_cleared', tipo: 'B', capitulo: 8 },
  { id: 'dog_quiet', tipo: 'B', capitulo: 8 },
  { id: 'dog_condemned', tipo: 'B', capitulo: 8 },
  { id: 'farmer_grain', tipo: 'B', capitulo: 8 },
  { id: 'farmer_left', tipo: 'B', capitulo: 8 },
  // lote S7 (as que o plano abre no Cap. VIII e no IX: fecham o Ato III)
  { id: 'in06_clues', tipo: 'N', capitulo: 8, maximo: 3 },
  { id: 'depots_brenna', tipo: 'B', capitulo: 8 },
  { id: 'depots_alaric', tipo: 'B', capitulo: 8 },
  { id: 'depots_rumor', tipo: 'B', capitulo: 8 },
  { id: 'depots_kept', tipo: 'B', capitulo: 8 },
  { id: 'portrait_face', tipo: 'B', capitulo: 8 },
  { id: 'portrait_faceless', tipo: 'B', capitulo: 8 },
  { id: 'portrait_none', tipo: 'B', capitulo: 8 },
  { id: 'legend_true', tipo: 'B', capitulo: 8 },
  { id: 'legend_heroic', tipo: 'B', capitulo: 8 },
  { id: 'legend_soft', tipo: 'B', capitulo: 8 },
  { id: 'wren_mirantes', tipo: 'N', capitulo: 8, maximo: 3 },
  { id: 'light_code', tipo: 'B', capitulo: 8 },
  { id: 'wren_hope', tipo: 'B', capitulo: 8 },
  { id: 'pe01_refused', tipo: 'B', capitulo: 8 },
  { id: 'edran_deed', tipo: 'B', capitulo: 8 },
  { id: 'edran_deed_shared', tipo: 'B', capitulo: 8 },
  { id: 'ilaria_visit', tipo: 'E', capitulo: 8, valores: ['exposed', 'threatened', 'noted'] },
  { id: 'ilaria_list', tipo: 'B', capitulo: 8 },
  { id: 'pe10_refused', tipo: 'B', capitulo: 8 },
  { id: 'in11_clues', tipo: 'N', capitulo: 9, maximo: 2 },
  { id: 'dragon_healed', tipo: 'B', capitulo: 9 },
  { id: 'dragon_mercy', tipo: 'B', capitulo: 9 },
  { id: 'dragon_left', tipo: 'B', capitulo: 9 },
  { id: 'mage_families_namar', tipo: 'B', capitulo: 9 },
  { id: 'solva_smuggle', tipo: 'E', capitulo: 9, valores: ['done', 'seen'] },
  { id: 'ingvar_notes', tipo: 'B', capitulo: 9 },
  { id: 'pe15_refused', tipo: 'B', capitulo: 9 },
  // lote S8 (Cap. X): IN-09, PE-12, NA-10, HC-04, HC-05, IN-07
  { id: 'in09_clues', tipo: 'N', capitulo: 10, maximo: 3 },
  { id: 'named_burners', tipo: 'B', capitulo: 10 },
  { id: 'burners_konrad', tipo: 'B', capitulo: 10 },
  { id: 'burners_alaric', tipo: 'B', capitulo: 10 },
  { id: 'burners_survivors', tipo: 'B', capitulo: 10 },
  { id: 'burners_kept', tipo: 'B', capitulo: 10 },
  { id: 'zofia_papers', tipo: 'E', capitulo: 10, valores: ['konrad', 'south', 'burned', 'kept'] },
  { id: 'soldier_name', tipo: 'B', capitulo: 10 },
  { id: 'soldier_sheltered', tipo: 'B', capitulo: 10 },
  { id: 'soldier_witness', tipo: 'B', capitulo: 10 },
  { id: 'soldier_returned', tipo: 'B', capitulo: 10 },
  { id: 'soldier_hanged', tipo: 'B', capitulo: 10 },
  { id: 'hc04_clues', tipo: 'N', capitulo: 10, maximo: 2 },
  { id: 'stag_mercy', tipo: 'B', capitulo: 10 },
  { id: 'stag_led', tipo: 'B', capitulo: 10 },
  { id: 'stag_bait', tipo: 'B', capitulo: 10 },
  { id: 'hc05_clues', tipo: 'N', capitulo: 10, maximo: 2 },
  { id: 'bear_empire', tipo: 'B', capitulo: 10 },
  { id: 'bear_south', tipo: 'B', capitulo: 10 },
  { id: 'bear_burned', tipo: 'B', capitulo: 10 },
  { id: 'bear_spared', tipo: 'B', capitulo: 10 },
  { id: 'in07_clues', tipo: 'N', capitulo: 10, maximo: 3 },
  { id: 'forger_konrad', tipo: 'B', capitulo: 10 },
  { id: 'forger_alaric', tipo: 'B', capitulo: 10 },
  { id: 'forger_free', tipo: 'B', capitulo: 10 },
  { id: 'forger_burned', tipo: 'B', capitulo: 10 },
  // lote S9 (Caps. X–XII): EX-06, EX-07, EX-08, NA-11, NA-14
  { id: 'ex06_found', tipo: 'N', capitulo: 10, maximo: 2 },
  { id: 'kharven_shelter', tipo: 'B', capitulo: 10 },
  { id: 'kharven_led', tipo: 'B', capitulo: 10 },
  { id: 'kharven_bone', tipo: 'B', capitulo: 10 },
  { id: 'ex07_found', tipo: 'N', capitulo: 10, maximo: 3 },
  { id: 'ex07_wren_name', tipo: 'E', capitulo: 10, valores: ['left', 'signed', 'copied'] },
  { id: 'ex08_found', tipo: 'N', capitulo: 10, maximo: 3 },
  { id: 'salt_caches', tipo: 'N', capitulo: 10, maximo: 6 },
  { id: 'salt_shared', tipo: 'B', capitulo: 10 },
  { id: 'salt_caravan', tipo: 'B', capitulo: 10 },
  { id: 'salt_taken', tipo: 'B', capitulo: 10 },
  { id: 'siege_morale', tipo: 'E', capitulo: 11, valores: ['alto', 'medio'] },
  { id: 'siege_requisition', tipo: 'B', capitulo: 11 },
  { id: 'sacristan_stays', tipo: 'B', capitulo: 10 },
  { id: 'sacristan_testimony', tipo: 'B', capitulo: 10 },
  { id: 'sacristan_left', tipo: 'B', capitulo: 10 },
];

export const FLAGS_DA_HISTORIA_MAP: Readonly<Record<string, DefinicaoDeFlag>> = Object.fromEntries(FLAGS_DA_HISTORIA.map((f) => [f.id, f]));
