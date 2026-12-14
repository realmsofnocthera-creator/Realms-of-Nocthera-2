import type { NpcDaHistoria } from './tipos';

/**
 * Elenco do modo História. Valor inicial da relação: `docs/narrativa/SISTEMAS.md` 1.1; alcunha (como chama o
 * Guardião): as fichas (`FICHAS*.md`) e o `CANONE.md`. O Guardião nunca tem nome (D1): nas cenas, as falas dele saem
 * como "Você", e os outros o chamam pela alcunha (`{apelido:<npc>}` no texto).
 * As cores só servem ao retrato provisório (a arte final de cada retrato ainda falta).
 */
export const NPCS_DA_HISTORIA: readonly NpcDaHistoria[] = [
  // Estação de Velária
  { id: 'godric', nome: 'Godric Hawkins', inicial: 15, ancora: true, apelido: 'Guardião', cor: '#8a6a3b' },
  { id: 'vesemir', nome: 'Vesemir Novak', inicial: 20, apelido: 'Guardião', cor: '#4d6b5a' },
  { id: 'edran', nome: 'Edran Valtor', inicial: 10, apelido: 'Novato', cor: '#6b4a3a' },
  { id: 'wren', nome: 'Wren Hawkins', inicial: 15, apelido: 'Seu Guarda', cor: '#b07a4a' },
  { id: 'maren', nome: 'Maren Hawkins', inicial: 12, apelido: 'o Guardião do meu marido', cor: '#8a5a6b' },
  { id: 'dunstan', nome: 'Dunstan Stroud', inicial: 10, apelido: 'rapaz', cor: '#5a5f6b' },
  { id: 'ansel', nome: 'Ansel Pryce', inicial: 8, apelido: 'Guarda', cor: '#6b6b4a' },
  // O Sul
  { id: 'alaric', nome: 'Alaric Veyrond', inicial: 15, ancora: true, apelido: 'o rapaz de Velária', cor: '#a8893a' },
  { id: 'brenna', nome: 'Brenna Rathmore', inicial: 12, apelido: 'recruta', cor: '#8a3b3b' },
  { id: 'hugh', nome: 'Hugh Delaval', inicial: 10, apelido: 'senhor Guardião', cor: '#5a4a7a' },
  { id: 'ilaria', nome: 'Ilaria Veyrond', inicial: 10, apelido: 'senhor Guardião', cor: '#c9a85a' },
  { id: 'piers', nome: 'Piers Tallowmere', inicial: 10, apelido: 'cliente', cor: '#7a6a3a' },
  // Nocthera
  { id: 'evelyne', nome: 'Evelyne Duskryn', inicial: 12, ancora: true, apelido: 'o Sem-Nome', cor: '#5a3b7a' },
  { id: 'lysenne', nome: 'Lysenne Duskryn', inicial: 10, apelido: 'Quieto', cor: '#7a5a9a' },
  { id: 'orlan', nome: 'Orlan Mereth', inicial: 8, apelido: 'o Sem-Sombra', cor: '#3b4a7a' },
  { id: 'caelith', nome: 'Caelith Ravenor', inicial: 8, apelido: 'Silêncio', cor: '#2f3a4a' },
  { id: 'tobias', nome: 'Tobias Quillon', inicial: 10, apelido: 'irmão', cor: '#4a6a8a' },
  // Império e Igreja
  { id: 'severan', nome: 'Severan Dravik', inicial: 5, ancora: true, apelido: 'o garoto do Sul', cor: '#7a2a2a' },
  { id: 'lucan', nome: 'Lucan Ardelis', inicial: 8, apelido: 'senhor Guardião', cor: '#c9b98a' },
  { id: 'aurelian', nome: 'Aurelian Vael', inicial: 15, apelido: 'meu filho', cor: '#d9c98a' },
  { id: 'cassian', nome: 'Cassian Torvell', inicial: 5, apelido: 'o Sem-Nome', cor: '#5a2a2a' },
  { id: 'ottilie', nome: 'Ottilie Marrow', inicial: 12, apelido: 'o Anônimo', cor: '#6a5a4a' },
  { id: 'konrad', nome: 'Konrad Vorsk', inicial: 8, apelido: 'soldado', cor: '#4a3a3a' },
  // Campo
  { id: 'rhys', nome: 'Rhys Ashcombe', inicial: 12, apelido: 'veterano', cor: '#6a8a5a' },
  { id: 'nerys', nome: 'Nerys Aldermere', inicial: 10, apelido: 'Pé-Leve', cor: '#5a8a7a' },
  { id: 'corvin', nome: 'Corvin Hask', inicial: 6, apelido: 'novato', cor: '#5a4a3a' },
  { id: 'odo', nome: 'Odo Wickham', inicial: 14, apelido: 'passageiro', cor: '#4a6a7a' },
  { id: 'zofia', nome: 'Zofia Karst', inicial: 8, apelido: 'civil', cor: '#6a4a5a' },
  // Nythara
  { id: 'morvarias', nome: 'As Morvárias', inicial: 5, ancora: true, apelido: 'o Ausente', cor: '#3a5a4a' },
  { id: 'tamsyn', nome: 'Tamsyn Ulwen', inicial: 8, apelido: 'Visitante', cor: '#4a5a4a' },
  { id: 'bram', nome: 'Bram Ostrel', inicial: 12, apelido: 'forasteiro', cor: '#8a7a3a' },
  // Ilhas
  { id: 'ingvar', nome: 'Ingvar Skarholt', inicial: 3, ancora: true, apelido: 'forasteiro', cor: '#3a3a5a' },
  { id: 'solva', nome: 'Sölva Hartt', inicial: 10, apelido: 'o Calado', cor: '#5a6a8a' },
  // Draconianos e outros
  { id: 'thalvar', nome: 'Thalvar Kess', inicial: 6, apelido: 'o Mudo', cor: '#7a4a2a' },
  { id: 'orruveth', nome: 'Orruveth', inicial: 5, apelido: 'o Caminhante', cor: '#8a5a2a' },
  { id: 'ilse', nome: 'Ilse Corrow', inicial: 10, apelido: 'o Que Procura', cor: '#6a3a6a' },
  { id: 'teodor', nome: 'Irmão Teodor Ames', inicial: 10, apelido: 'senhor Guardião', cor: '#5a5a5a' },
  // Cap. XIII: a criatura com o rosto da irmã de Vesemir (âncora: não morre por efeito; não chama o Guardião)
  { id: 'danka', nome: 'Danka', inicial: 0, ancora: true, cor: '#9aa6b4' },
  // Cap. VI: os batedores locais (fichas na árvore, nós "tomm" e "pell"); valor inicial proposto, a confirmar
  { id: 'tomm', nome: 'Tomm Brack', inicial: 10, apelido: 'Guardião', cor: '#4a4a3a' },
  { id: 'pell', nome: 'Pell', inicial: 10, apelido: 'senhor', cor: '#7a6a4a' },
  // Missões secundárias. Os nomes são proposta, a confirmar (os documentos só dão o código).
  // NA-02: a sineira de Salgueira (SEC-11, recorrente no Cap. X)
  { id: 'sineira', nome: 'Agnes Tolley', inicial: 10, apelido: 'moço', cor: '#8a8a9a' },
  // NA-03: o estalajadeiro do Ganso Cego (FIG-34) e o fantasma credor (uma entidade da história: não morre por efeito)
  { id: 'estalajadeiro', nome: 'Hobb Fennick', inicial: 10, apelido: 'hóspede', cor: '#7a5a3a' },
  { id: 'credor', nome: 'O credor', inicial: 10, ancora: true, cor: '#9ab0b8' },
  // IN-04: a copeira do paço (FIG-18)
  { id: 'copeira', nome: 'Elsie Marrow', inicial: 10, apelido: 'senhor', cor: '#8a6a5a' },
  // NA-01: a noiva do rio (SEC-9) e o noivo barqueiro (SEC-10)
  { id: 'noiva', nome: 'Ysolde Varr', inicial: 10, apelido: 'forasteiro', cor: '#6a8a9a' },
  { id: 'noivo', nome: 'Tam Rendle', inicial: 10, apelido: 'forasteiro', cor: '#5a6a4a' },
  // NA-04: os irmãos do moinho de Trigalva (FIG-35 e FIG-36)
  { id: 'moleiro', nome: 'Bertil Haske', inicial: 10, apelido: 'freguês', cor: '#9a8a6a' },
  { id: 'irma-do-moleiro', nome: 'Nell Haske', inicial: 10, apelido: 'freguês', cor: '#7a6a8a' },
  // PE-07: o menestrel da taverna (SEC-5), que volta como voz da balada
  { id: 'menestrel', nome: 'Corin Bellweather', inicial: 10, apelido: 'amigo', cor: '#a87a3a' },
  // IN-03: o ajudante do escriturário morto (FIG-14)
  { id: 'ajudante', nome: 'Wat Ferrow', inicial: 10, apelido: 'senhor', cor: '#6a5a4a' },
  // IN-01: a mulher do pescador desaparecido de Namar (FIG-9)
  { id: 'mulher-do-pescador', nome: 'Mirri Mossop', inicial: 10, apelido: 'forasteiro', cor: '#5a7a6a' },
  // PE-05: o escrivão da paróquia de Eldraven (SEC-3)
  { id: 'escrivao', nome: 'Silas Brook', inicial: 10, apelido: 'senhor', cor: '#5a5a7a' },
  // PE-06: a viúva do antigo companheiro de Edran (SEC-4)
  { id: 'viuva', nome: 'Hedda Lark', inicial: 10, apelido: 'moço', cor: '#7a5a5a' },
  // PE-08: o clérigo itinerante, sincero, que coleta os nomes (SEC-6)
  { id: 'clerigo-itinerante', nome: 'Irmão Mathis Oren', inicial: 10, apelido: 'irmão', cor: '#b8a878' },
  // IN-08: o cartógrafo e a impressora de Eldraven (FIG-23 e FIG-24)
  { id: 'cartografo', nome: 'Bastian Orme', inicial: 10, apelido: 'senhor', cor: '#4a6a5a' },
  { id: 'impressora', nome: 'Ida Fell', inicial: 10, apelido: 'freguês', cor: '#6a4a6a' },
  // lote S5, Bacia de Elaris: a neta que recebe a carta (FIG-27, EX-03), o primo de Odo e o mascarado (FIG-1 e FIG-2,
  // NA-09), a irmã de enfermaria de Aurelian (SEC-7, PE-14), o carcereiro e o prefeito (FIG-10 e figurante, IN-02)
  { id: 'neta', nome: 'Tilde Marsh', inicial: 10, apelido: 'moço', cor: '#8a7a6a' },
  { id: 'primo-de-odo', nome: 'Pip Wickham', inicial: 10, apelido: 'amigo', cor: '#5a7a8a' },
  { id: 'mascarado', nome: 'O mascarado', inicial: 5, apelido: 'freguês', cor: '#d8d0c0' },
  { id: 'irma-de-enfermaria', nome: 'Irmã Brígida Hale', inicial: 10, apelido: 'Guardião', cor: '#c8c0a8' },
  { id: 'carcereiro', nome: 'Hamm Coll', inicial: 10, apelido: 'senhor', cor: '#5a4a3a' },
  { id: 'prefeito', nome: 'Osric Venn', inicial: 10, apelido: 'Guardião', cor: '#7a6a5a' },
  // lote S6, Trigalva e Arvend: o carroceiro (IN-05), a menina da lã e o professor (FIG-19 e FIG-20), o pastor (HC-02),
  // a viúva do cão e o chefe do povoado (FIG-37 e figurante, NA-06) e o lavrador de Arvend (SEC-13, NA-07)
  { id: 'carroceiro', nome: 'Tad Rook', inicial: 10, apelido: 'amigo', cor: '#7a6040' },
  { id: 'menina-da-la', nome: 'Mira Dell', inicial: 10, apelido: 'moço', cor: '#c8b898' },
  { id: 'professor', nome: 'Aldous Crane', inicial: 10, apelido: 'senhor', cor: '#4a4a5a' },
  { id: 'pastor', nome: 'Ned Furrow', inicial: 10, apelido: 'caçador', cor: '#6a7a4a' },
  { id: 'viuva-do-cao', nome: 'Hester Moss', inicial: 10, apelido: 'juiz', cor: '#6a5a6a' },
  { id: 'chefe-de-trigalva', nome: 'Garrick Holt', inicial: 10, apelido: 'forasteiro', cor: '#8a6a3a' },
  { id: 'lavrador', nome: 'Oswin Barrow', inicial: 10, apelido: 'rapaz', cor: '#9a8a4a' },
  // lote S7: o contrabandista (FIG-21, IN-06), a pintora (SEC-12, NA-05), a diretora (SEC-14, NA-08), a viúva do moleiro
  // (SEC-1, PE-01), a dona do terreno (SEC-2, PE-04), o chefe da aldeia de fronteira (FIG-30, PE-10), o caçador e o
  // mercador de escamas (FIG-25 e FIG-26, IN-11), o mestre-de-porto e a criança marcada (FIG-33 e SEC-8, PE-15)
  { id: 'contrabandista', nome: 'Corr Vasko', inicial: 10, apelido: 'freguês', cor: '#5a5a3a' },
  { id: 'pintora', nome: 'Odile Varenne', inicial: 10, apelido: 'modelo', cor: '#8a5a7a' },
  { id: 'diretora', nome: 'Mabel Thorne', inicial: 10, apelido: 'testemunha', cor: '#9a4a3a' },
  { id: 'viuva-do-moleiro', nome: 'Ada Fenwick', inicial: 10, apelido: 'filho', cor: '#7a6a7a' },
  { id: 'dona-do-terreno', nome: 'Wilma Thorpe', inicial: 10, apelido: 'moço', cor: '#8a7a5a' },
  { id: 'chefe-da-fronteira', nome: 'Bors Kettle', inicial: 10, apelido: 'primo', cor: '#6a5a3a' },
  { id: 'cacador-de-escamas', nome: 'Rolf Harrow', inicial: 10, apelido: 'amigo', cor: '#4a5a3a' },
  { id: 'mercador-de-escamas', nome: 'Simeon Gilt', inicial: 10, apelido: 'senhor', cor: '#a08a4a' },
  { id: 'mestre-de-porto', nome: 'Ulric Brand', inicial: 10, apelido: 'estrangeiro', cor: '#3a4a5a' },
  { id: 'crianca-marcada', nome: 'Lia', inicial: 10, apelido: 'senhor', cor: '#c8a8a8' },
  // lote S8 (IN-07, NA-10, HC-04, HC-05): nomes propostos, a confirmar
  { id: 'mensageiro-de-eldervar', nome: 'Cole Ashby', inicial: 10, apelido: 'senhor', cor: '#6a5a3a' },
  { id: 'escriba', nome: 'Lothar Fenn', inicial: 8, apelido: 'senhor', cor: '#5a5a6a' },
  { id: 'soldado-ferido', nome: 'O soldado ferido', inicial: 8, apelido: 'senhor', cor: '#4a4a3a' },
  { id: 'mae-do-celeiro', nome: 'Greta Moor', inicial: 10, apelido: 'moço', cor: '#7a5a4a' },
  { id: 'refugiada', nome: 'Nan Shaw', inicial: 10, apelido: 'caçador', cor: '#6a6a5a' },
  { id: 'intendente', nome: 'Intendente Albrecht Voss', inicial: 8, apelido: 'mercenário', cor: '#3a3a4a' },
  { id: 'capitao-de-eldervar', nome: 'Capitão Harlan Reed', inicial: 10, apelido: 'Guardião', cor: '#7a6a3a' },
  // lote S9: a padeira de Eldervar (NA-11) e o sacristão de Trigalva (NA-14); nomes são proposta
  { id: 'padeira', nome: 'Elsa Corbin', inicial: 10, apelido: 'moço', cor: '#8a6a4a' },
  { id: 'sacristao', nome: 'Cuthbert Lane', inicial: 10, apelido: 'viajante', cor: '#5a4a5a' },
  // lote S10: a estalajadeira da estrada do norte (NA-15); nome é proposta
  { id: 'estalajadeira', nome: 'Hilde Brask', inicial: 10, apelido: 'Neve', cor: '#6a5a6a' },
  // lote S11: o sinaleiro da última torre (EX-10, FIG-29); nome é proposta
  { id: 'sinaleiro', nome: 'Aldo Krenn', inicial: 10, apelido: 'senhor', cor: '#4a5a7a' },
];

export const NPCS_DA_HISTORIA_MAP: Readonly<Record<string, NpcDaHistoria>> = Object.fromEntries(NPCS_DA_HISTORIA.map((n) => [n.id, n]));

/** Quem fala como o jogador nas cenas. */
export const GUARDIAO = 'guardiao';
