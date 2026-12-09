import { DESENHO_DO_CAMINHO, bonus, gancho, no, type CaminhoDaArvore, type EfeitoDoNo, type NoDaArvore } from '@/rules/arvoreBase';

/**
 * Árvore dos Caminhos das outras 5 classes (Bárbaro, Feiticeiro, Bandido, Profeta e Samurai). PROPOSTA DO CLAUDE, a confirmar
 * pelo Yuri (05/12/2026): textos, nomes e números são rascunho. Cada classe tem 3 Caminhos de 27 nós, com o mesmo desenho do
 * Cavaleiro (aprovado): um Caminho para cada subclasse e um terceiro, híbrido. Veja `docs/ARVORE_DOS_CAMINHOS.md`.
 *
 * Cada Caminho é uma lista de 27 entradas na ordem das 9 linhas (esquerda para a direita). A entrada é `[nome, efeito]`:
 * `'bonus-id'` (Menor ou Notável), `'bonus-a|bonus-b'` (Escolha) ou um gancho `g(id, texto, valor)` (condicional,
 * Modificador de habilidade ou Pedra angular).
 */

type Efeito = string | EfeitoDoNo;
type Entrada = readonly [string, Efeito];

const g = (id: string, texto: string, valor?: number): EfeitoDoNo => gancho(id, texto, valor);

function montar(id: string, classeId: string, nome: string, subclasseId: string | null, tema: string, entradas: readonly Entrada[]): CaminhoDaArvore {
  const desenho = DESENHO_DO_CAMINHO.flat();
  if (entradas.length !== desenho.length) throw new Error(`Caminho ${id}: ${entradas.length} nós em vez de ${desenho.length}.`);
  const nos: NoDaArvore[] = entradas.map(([nomeDoNo, efeito], i) => {
    const tipo = desenho[i];
    const linha = Math.floor(i / 3) + 1;
    const coluna = i % 3;
    if (typeof efeito !== 'string') return no(id, tipo, linha, coluna, nomeDoNo, efeito);
    return no(id, tipo, linha, coluna, nomeDoNo, ...efeito.split('|').map(bonus));
  });
  return { id, classeId, nome, subclasseId, tema, nos };
}

// ---------------------------------------------------------------------------------------------------------------------
// Bárbaro

const BERSERKER = montar('barbaro-furia', 'barbaro', 'Caminho da Fúria', 'berserker', 'O Bárbaro que quanto mais sangra mais bate: Frenesi, Investida Sangrenta e Sangramento.', [
  ['Músculos de Guerra', 'forca-pct'], ['Golpe Brutal', 'dano-fisico'], ['Pulmão de Aço', 'vigor-pct'],
  ['Sede de Briga', 'chance-de-critico'], ['Pele Grossa', 'vitalidade-pct'], ['Machado Rachador', 'penetracao-de-defesa'],
  ['Sangue Quente', 'hp-maximo-pct'], ['Fôlego Selvagem', 'dano-da-habilidade-especial'], ['Frenesi Crescente', g('bar-cond-hp-baixo-dano', '+8% de dano enquanto o seu HP estiver abaixo de 50%.', 8)],
  ['Sede de Sangue', 'roubo-de-vida'], ['Grito de Guerra', 'dano-da-ultimate'], ['Golpe Selvagem', 'dano-final'],
  ['Crítico Sangrento', 'dano-critico'], ['Esmagador de Chefes', 'dano-contra-chefes'], ['Ímpeto Cego', 'chance-de-repetir-o-golpe-com-50-do-dano'],
  ['Passo de Fera', 'iniciativa'], ['Caçador de Feridos', 'dano-em-alvo-com-pouca-vida-abaixo-de-30'], ['Fúria Prolongada', g('bar-furia-forca-mais', 'A Fúria Selvagem concede +1 de Força a mais (+4 em vez de +3).', 1)],
  ['Último Fôlego', g('bar-cond-hp-muito-baixo-dano', '+12% de dano enquanto o seu HP estiver abaixo de 25%.', 12)], ['Investida Rubra', g('bar-investida-ignora-defesa', 'A Investida Sangrenta ignora mais 15% da defesa do alvo.', 15)], ['Sangria Funda', g('bar-sangramento-dura-mais', 'O Sangramento da Investida Sangrenta dura +1 rodada.', 1)],
  ['Voto de Sangue', 'dano-final|roubo-de-vida'], ['Lições de Batalha', 'xp-ganho'], ['Voto de Ruptura', 'penetracao-de-defesa|dano-critico'],
  ['Ira Ampliada', g('bar-ira-mais-forte', 'A Ira do Bárbaro causa +20% de dano no golpe.', 20)], ['Fúria Imortal', g('bar-pedra-furia', 'Ao cair abaixo de 30% de HP: +25% de dano e +10% de roubo de vida por 3 rodadas (1× por luta).', 25)], ['Desvario Prolongado', g('bar-desvario-dura-mais', 'O Ímpeto Imprudente do Desvario Final dura +1 rodada.', 1)],
]);

const COLOSSO = montar('barbaro-pedra', 'barbaro', 'Caminho da Pedra', 'colosso', 'O Bárbaro que não cai: Casca de Pedra, Sobreescudo e cura no impacto.', [
  ['Pele de Pedra', 'reducao-de-dano-fisico'], ['Coração de Rocha', 'hp-maximo-pct'], ['Costas Largas', 'vitalidade-pct'],
  ['Couro Duro', 'sobreescudo-maximo'], ['Fôlego Pesado', 'vigor-pct'], ['Escudo Natural', 'sobreescudo-no-comeco-da-luta'],
  ['Passo Firme', 'resistencia-a-status'], ['Golpe Pesado', 'dano-fisico'], ['Montanha Viva', 'regeneracao-por-rodada'],
  ['Casca Rachada', 'reflexo-de-dano'], ['Carne Dura', 'reducao-de-dano-magico'], ['Raiz Profunda', 'chance-de-ignorar-o-primeiro-golpe-recebido'],
  ['Pedra Bruta', 'resistencia-elemental-todos'], ['Sangue Lento', 'cura-recebida'], ['Sob a Pedra', g('bar-cond-sobreescudo-reducao', '−8% de dano recebido enquanto houver Sobreescudo.', 8)],
  ['Pé de Chumbo', 'forca-pct'], ['Muralha Natural', 'mitigacao'], ['Casca Reforçada', g('bar-casca-reduz-mais', 'A Casca de Pedra reduz mais 4% do dano físico recebido.', 4)],
  ['Cura Teimosa', g('bar-cond-hp-baixo-cura', 'Abaixo de 30% de HP, recupera 4% do HP máximo por rodada.', 4)], ['Impacto Maior', g('bar-impacto-cura-mais', 'O Impacto Sísmico cura +5% do HP máximo.', 5)], ['Golpe que Cura', g('bar-golpe-esmagador-cura-mais', 'O Golpe Esmagador cura +5% do dano causado.', 5)],
  ['Voto de Pedra', 'cura-recebida|sobreescudo-maximo'], ['Lições da Rocha', 'xp-ganho'], ['Voto de Granito', 'reducao-de-dano-magico|resistencia-elemental-todos'],
  ['Escudo do Impacto', g('bar-impacto-escudo-maior', 'O Escudo Temporário do Impacto Sísmico absorve +25%.', 25)], ['Colosso Eterno', g('bar-pedra-colosso', 'Ao cair abaixo de 30% de HP: −20% de dano recebido e cura 8% do HP máximo (1× por luta).', 20)], ['Fúria Duradoura', g('bar-furia-colosso-dura-mais', 'A resistência da Fúria do Colosso dura +1 rodada.', 1)],
]);

const BARBARO_HIBRIDO = montar('barbaro-sangue-e-pedra', 'barbaro', 'Caminho do Sangue e da Pedra', null, 'O Bárbaro híbrido: a fúria que protege e o sangue que cura.', [
  ['Mão de Ferro', 'forca-pct'], ['Couro Grosso', 'reducao-de-dano-fisico'], ['Alma Forte', 'hp-maximo-pct'],
  ['Golpe de Machado', 'dano-fisico'], ['Escudo de Sangue', 'sobreescudo-maximo'], ['Fôlego de Ferro', 'vigor-pct'],
  ['Olhar Firme', 'resistencia-a-status'], ['Começo Forte', 'sobreescudo-no-comeco-da-luta'], ['Dor que Alimenta', 'roubo-de-vida'],
  ['Sangue Teimoso', 'regeneracao-por-rodada'], ['Rugido', 'dano-da-ultimate'], ['Golpe Final', 'dano-final'],
  ['Crítico Pesado', 'dano-critico'], ['Quebra-Osso', 'penetracao-de-defesa'], ['Pele Ressentida', 'reflexo-de-dano'],
  ['Pressa Bárbara', 'iniciativa'], ['Cacique', 'dano-contra-chefes'], ['Fúria que Protege', g('bar-furia-da-escudo', 'A Fúria Selvagem também dá 4% de Sobreescudo máximo.', 4)],
  ['Lutar Ferido', g('bar-cond-hp-baixo-dano-hibrido', '+8% de dano e −5% de dano recebido enquanto o seu HP estiver abaixo de 50%.', 8)], ['Instinto Afiado', g('bar-instinto-maior', 'O Instinto de Sobrevivência dá +5% de dano físico a mais.', 5)], ['Ira Defensiva', g('bar-ira-reduz', 'A Ira do Bárbaro também reduz 15% do dano recebido por 2 rodadas.', 15)],
  ['Voto de Fúria', 'dano-final|dano-critico'], ['Lições do Clã', 'xp-ganho'], ['Voto de Muralha', 'reducao-de-dano-fisico|cura-recebida'],
  ['Resistência Maior', g('bar-resistencia-maior', 'A Resistência Bárbara dá +5% de HP máximo a mais.', 5)], ['Último Rugido', g('bar-pedra-rugido', 'Ao cair abaixo de 30% de HP: +20% de dano, −10% de dano recebido e cura 8% do HP máximo (1× por luta).', 20)], ['Fúria Selvagem Maior', g('bar-furia-selvagem-dano', 'A Fúria Selvagem causa +10% de dano no golpe.', 10)],
]);

// ---------------------------------------------------------------------------------------------------------------------
// Feiticeiro

const ARQUIMAGO = montar('feiticeiro-fogo', 'feiticeiro', 'Caminho do Fogo e do Raio', 'arquimago', 'O Feiticeiro de dano puro: Bola de Fogo, Tempestade de Raios e Meteoro.', [
  ['Mente Afiada', 'inteligencia-pct'], ['Chama Viva', 'dano-magico'], ['Fôlego Arcano', 'vigor-pct'],
  ['Olho Arcano', 'chance-de-critico'], ['Corpo de Brasa', 'vitalidade-pct'], ['Centelha Perfurante', 'penetracao-de-resistencia-magica'],
  ['Mana Funda', 'hp-maximo-pct'], ['Magia Concentrada', 'dano-da-habilidade-especial'], ['Poder Crescente', 'dano-elemental'],
  ['Fogo Vampírico', 'roubo-de-vida'], ['Meteoro Menor', 'dano-da-ultimate'], ['Arcano Absoluto', 'dano-final'],
  ['Crítico Arcano', 'dano-critico'], ['Caçador de Titãs', 'dano-contra-chefes'], ['Eco Arcano', 'chance-de-repetir-o-golpe-com-50-do-dano'],
  ['Passo Etéreo', 'iniciativa'], ['Carrasco Arcano', 'dano-em-alvo-com-pouca-vida-abaixo-de-30'], ['Queima Duradoura', g('arq-queimadura-dura-mais', 'A Queimadura que o Arquimago aplica dura +1 rodada.', 1)],
  ['Fôlego de Mana', g('arq-cond-hp-alto-dano', '+6% de dano mágico enquanto o seu HP estiver acima de 70%.', 6)], ['Raios Encadeados', g('arq-tempestade-mais', 'A Tempestade de Raios causa +10% de dano por golpe.', 10)], ['Meteoro Pesado', g('arq-meteoro-ignora-mais', 'O Meteoro ignora mais 15% da defesa do alvo.', 15)],
  ['Voto de Chama', 'dano-final|dano-elemental'], ['Lições Arcanas', 'xp-ganho'], ['Voto de Ruptura', 'penetracao-de-resistencia-magica|dano-critico'],
  ['Explosão Ampliada', g('arq-explosao-ignora-mais', 'A Explosão Arcana ignora mais 15% da Defesa Mágica do alvo.', 15)], ['Supernova', g('arq-pedra-supernova', 'Ao cair abaixo de 30% de HP: +25% de dano mágico e Queimadura garantida no próximo golpe (1× por luta).', 25)], ['Cataclismo Maior', g('arq-cataclismo-mais', 'O Cataclismo Arcano causa 450% do dano mágico em vez de 400%.', 50)],
]);

const SABIO = montar('feiticeiro-gelo', 'feiticeiro', 'Caminho do Gelo e da Mente', 'sabio_arcano', 'O Feiticeiro de controle: Lança de Gelo, Sono e Loucura.', [
  ['Mente Gélida', 'inteligencia-pct'], ['Frio Cortante', 'dano-magico'], ['Calma Interior', 'vigor-pct'],
  ['Olhar Sereno', 'chance-de-aplicar-status'], ['Corpo Frio', 'vitalidade-pct'], ['Véu Mental', 'reducao-de-dano-magico'],
  ['Reserva Arcana', 'hp-maximo-pct'], ['Sabedoria Prática', 'dano-da-habilidade-especial'], ['Geada Profunda', 'dano-dos-status-que-voce-aplica'],
  ['Mente Aberta', 'chance-de-1-rodada-nos-status-que-voce-aplica'], ['Eclipse Menor', 'dano-da-ultimate'], ['Poder Sutil', 'dano-final'],
  ['Foco Gélido', 'resistencia-a-status'], ['Estudo de Fraquezas', 'dano-contra-chefes'], ['Eco Gélido', 'chance-de-repetir-o-golpe-com-50-do-dano'],
  ['Passo Sereno', 'iniciativa'], ['Quebra-Gelo', 'dano-em-alvo-com-pouca-vida-abaixo-de-30'], ['Torpor Profundo', g('sab-sono-dura-mais', 'O Sono do Feitiço do Torpor dura +1 rodada.', 1)],
  ['Mestre do Controle', g('sab-cond-alvo-sob-status-dano', '+8% de dano contra alvo sob algum status negativo.', 8)], ['Gelo Rachante', g('sab-congela-mais', 'A Lança de Gelo tem +10% de chance de Congelamento.', 10)], ['Loucura Funda', g('sab-loucura-mais', 'A chance de Loucura do Eclipse da Mente sobe +15%.', 15)],
  ['Voto da Mente', 'dano-final|chance-de-aplicar-status'], ['Lições do Sábio', 'xp-ganho'], ['Voto do Gelo', 'dano-dos-status-que-voce-aplica|dano-elemental'],
  ['Sabedoria Plena', g('sab-sabedoria-reduz-mais', 'A Sabedoria Arcana reduz mais 4% do dano mágico recebido.', 4)], ['Eclipse Eterno', g('sab-pedra-eclipse', 'Ao cair abaixo de 30% de HP: o inimigo perde a próxima ação e você recebe −15% de dano por 2 rodadas (1× por luta).', 15)], ['Cataclismo Gélido', g('sab-cataclismo-congela', 'O Cataclismo Arcano tem 25% de chance de aplicar Congelamento.', 25)],
]);

const FEITICEIRO_HIBRIDO = montar('feiticeiro-chama-gelada', 'feiticeiro', 'Caminho da Chama Gelada', null, 'O Feiticeiro híbrido: o Acúmulo Arcano e o Cataclismo, sem escolher entre fogo e gelo.', [
  ['Mente Dupla', 'inteligencia-pct'], ['Chama Fria', 'dano-magico'], ['Corpo Arcano', 'vitalidade-pct'],
  ['Olho Duplo', 'chance-de-critico'], ['Véu Quente', 'reducao-de-dano-magico'], ['Fôlego Frio', 'vigor-pct'],
  ['Fonte Arcana', 'hp-maximo-pct'], ['Foco Oculto', 'penetracao-de-resistencia-magica'], ['Gume Duplo', 'dano-elemental'],
  ['Chama Sedenta', 'roubo-de-vida'], ['Grande Obra', 'dano-da-ultimate'], ['Conjunção', 'dano-final'],
  ['Crítico Duplo', 'dano-critico'], ['Quebra-Pacto', 'dano-contra-chefes'], ['Eco da Fonte', 'chance-de-repetir-o-golpe-com-50-do-dano'],
  ['Passo de Brasa', 'iniciativa'], ['Veneno Frio', 'dano-dos-status-que-voce-aplica'], ['Acúmulo Pleno', g('feit-acumulo-mais-carga', 'O Acúmulo Arcano acumula até 4 cargas (em vez de 3).', 1)],
  ['Mente Firme', g('feit-cond-hp-alto-dano', '+6% de dano mágico enquanto o seu HP estiver acima de 70%.', 6)], ['Explosão Constante', g('feit-explosao-mais', 'A Explosão Arcana causa +20% de dano.', 20)], ['Cataclismo Rápido', g('feit-cataclismo-cada-6', 'O Cataclismo Arcano dispara a cada 6 ataques básicos (em vez de 7).', 6)],
  ['Voto Arcano', 'dano-final|penetracao-de-resistencia-magica'], ['Lições Duplas', 'xp-ganho'], ['Voto de Sombra', 'reducao-de-dano-magico|cura-recebida'],
  ['Fluxo Ampliado', g('feit-fluxo-mais', 'O Fluxo Arcano dá +5% de dano mágico a mais.', 5)], ['Conjunção Final', g('feit-pedra-conjuncao', 'Ao cair abaixo de 30% de HP: o próximo Cataclismo dispara na hora e você recebe −10% de dano por 3 rodadas (1× por luta).', 10)], ['Faísca Dupla', g('feit-faisca-dupla', 'A Faísca Arcana tem 15% de chance de atacar duas vezes.', 15)],
]);

// ---------------------------------------------------------------------------------------------------------------------
// Bandido

const ASSASSINO = montar('bandido-sombra', 'bandido', 'Caminho da Sombra', 'assassino', 'O Bandido de golpe preciso: Ponto Fraco, Sangramento e Execução.', [
  ['Mão Leve', 'forca-pct'], ['Lâmina Fina', 'dano-fisico'], ['Pés Silenciosos', 'agilidade-pct'],
  ['Olho de Falcão', 'chance-de-critico'], ['Pele Curtida', 'vitalidade-pct'], ['Ponta Envenenada', 'penetracao-de-defesa'],
  ['Fôlego Curto', 'vigor-pct'], ['Golpe Preparado', 'dano-da-habilidade-especial'], ['Ponto Cego', 'dano-critico'],
  ['Lâmina Faminta', 'roubo-de-vida'], ['Execução Menor', 'dano-da-ultimate'], ['Golpe Letal', 'dano-final'],
  ['Veneno Lento', 'dano-dos-status-que-voce-aplica'], ['Caçador de Chefes', 'dano-contra-chefes'], ['Lâmina Dupla', 'chance-de-repetir-o-golpe-com-50-do-dano'],
  ['Passo de Sombra', 'iniciativa'], ['Carrasco', 'dano-em-alvo-com-pouca-vida-abaixo-de-30'], ['Ponto Fraco Duradouro', g('ban-ponto-fraco-mais', 'O Ponto Fraco da Estocada Furtiva dá +5% de dano a mais no golpe seguinte.', 5)],
  ['Emboscada', g('ban-cond-rodadas-iniciais-dano', '+10% de dano nas 3 primeiras rodadas da luta.', 10)], ['Sangria Mortal', g('ban-sangramento-mais', 'O Sangramento do Golpe nas Sombras tem +15% de chance.', 15)], ['Execução Profunda', g('ban-execucao-ignora-mais', 'A Execução Silenciosa ignora mais 15% da defesa do alvo.', 15)],
  ['Voto da Lâmina', 'dano-final|dano-critico'], ['Lições da Rua', 'xp-ganho'], ['Voto da Sombra', 'penetracao-de-defesa|chance-de-aplicar-status'],
  ['Rajada Veloz', g('ban-rajada-mais', 'A Rajada de Golpes causa +20% de dano.', 20)], ['Sombra Mortal', g('ban-pedra-sombra', 'Ao cair abaixo de 30% de HP: +25% de dano e +15% de chance de crítico por 3 rodadas (1× por luta).', 25)], ['Dança Letal', g('ban-danca-ignora-mais', 'A Dança das Lâminas ignora 10% da defesa em cada golpe (em vez de 5%).', 10)],
]);

const DUELISTA = montar('bandido-finta', 'bandido', 'Caminho da Finta', 'duelista', 'O Bandido de velocidade e controle: estocadas, fintas e Sincronismo.', [
  ['Passo Leve', 'agilidade-pct'], ['Estocada Rápida', 'dano-fisico'], ['Fôlego de Esgrima', 'vigor-pct'],
  ['Olho Atento', 'chance-de-critico'], ['Postura Baixa', 'reducao-de-dano-fisico'], ['Ponta Fina', 'penetracao-de-defesa'],
  ['Corpo Elástico', 'hp-maximo-pct'], ['Ritmo Constante', 'dano-da-habilidade-especial'], ['Defesa Ágil', 'chance-de-ignorar-o-primeiro-golpe-recebido'],
  ['Sincronia', 'dano-final'], ['Duelo Menor', 'dano-da-ultimate'], ['Pele de Seda', 'mitigacao'],
  ['Crítico Fino', 'dano-critico'], ['Rival de Chefes', 'dano-contra-chefes'], ['Segunda Lâmina', 'chance-de-repetir-o-golpe-com-50-do-dano'],
  ['Rapidez', 'iniciativa'], ['Finta Cruel', 'chance-de-aplicar-status'], ['Distração Longa', g('due-distracao-mais', 'A Distração da Finta tem +15% de chance de durar uma rodada a mais.', 15)],
  ['Duelo Aberto', g('due-cond-hp-alto-dano', '+6% de dano enquanto o seu HP estiver acima de 70%.', 6)], ['Estocada Letal', g('due-estocada-mais', 'A Estocada Dupla causa +10% de dano.', 10)], ['Golpes Extras', g('due-golpe-extra', 'A Finta tem 20% de chance de desferir um golpe a mais.', 20)],
  ['Voto de Esgrima', 'dano-final|dano-critico'], ['Lições de Duelo', 'xp-ganho'], ['Voto de Guarda', 'reducao-de-dano-fisico|cura-recebida'],
  ['Postura Dourada', g('due-postura-mais', 'A Postura de Duelo reduz mais 4% do dano físico recebido.', 4)], ['Duelo Eterno', g('due-pedra-duelo', 'Ao cair abaixo de 30% de HP: o inimigo perde a próxima ação e você causa +20% de dano por 2 rodadas (1× por luta).', 20)], ['Sincronismo Longo', g('due-sincronismo-mais', 'O Sincronismo do Duelo Final dura +1 rodada.', 1)],
]);

const BANDIDO_HIBRIDO = montar('bandido-ladrao-de-vidas', 'bandido', 'Caminho do Ladrão de Vidas', null, 'O Bandido híbrido: Sede de Sangue, roubo de vida e golpes sujos.', [
  ['Dedos Ágeis', 'agilidade-pct'], ['Faca Curta', 'dano-fisico'], ['Pulmões Fundos', 'vigor-pct'],
  ['Olho Esperto', 'chance-de-critico'], ['Capa Escura', 'reducao-de-dano-fisico'], ['Veneno Barato', 'dano-dos-status-que-voce-aplica'],
  ['Sorte do Ladrão', 'sorte'], ['Bolsa Cheia', 'ouro-ganho'], ['Gume Roubado', 'roubo-de-vida'],
  ['Esquiva Final', 'chance-de-ignorar-o-primeiro-golpe-recebido'], ['Golpe Sujo', 'dano-da-ultimate'], ['Trato Sujo', 'dano-final'],
  ['Alvo Fácil', 'dano-critico'], ['Contrato de Chefe', 'dano-contra-chefes'], ['Mãos Rápidas', 'chance-de-repetir-o-golpe-com-50-do-dano'],
  ['Passo Furtivo', 'iniciativa'], ['Faro de Sangue', 'dano-em-alvo-com-pouca-vida-abaixo-de-30'], ['Sede Duradoura', g('ban-sede-mais-carga', 'A Sede de Sangue acumula até 4 cargas (em vez de 3).', 1)],
  ['Golpe Baixo', g('ban-cond-alvo-sob-status-dano', '+8% de dano contra alvo sob algum status negativo.', 8)], ['Rajada Dupla', g('ban-rajada-terceiro-golpe', 'A Rajada de Golpes ganha um terceiro golpe de 50% do dano.', 50)], ['Dança Rápida', g('ban-danca-cada-6', 'A Dança das Lâminas dispara a cada 6 ataques básicos (em vez de 7).', 6)],
  ['Voto do Ladrão', 'dano-final|roubo-de-vida'], ['Lições do Beco', 'xp-ganho'], ['Voto da Fuga', 'reducao-de-dano-fisico|resistencia-a-status'],
  ['Passos Ligeiros', g('ban-passos-mais', 'Os Passos Rápidos dão +1 de Agilidade a mais.', 1)], ['Último Golpe', g('ban-pedra-ladrao', 'Ao cair abaixo de 30% de HP: +10% de roubo de vida e +20% de dano por 3 rodadas (1× por luta).', 20)], ['Mãos Sujas', g('ban-sede-ignora', 'Os golpes que gastam Sede de Sangue ignoram +5% da defesa.', 5)],
]);

// ---------------------------------------------------------------------------------------------------------------------
// Profeta

const SACERDOTE = montar('profeta-luz', 'profeta', 'Caminho da Luz', 'sacerdote', 'O Profeta de cura e sustentação: Bênção, Prece de Cura e Graça Redentora.', [
  ['Fé Firme', 'inteligencia-pct'], ['Luz Pura', 'dano-magico'], ['Corpo Abençoado', 'vitalidade-pct'],
  ['Mãos Curadoras', 'cura-recebida'], ['Véu Sagrado', 'reducao-de-dano-magico'], ['Vigília', 'vigor-pct'],
  ['Alma Larga', 'hp-maximo-pct'], ['Prece Forte', 'dano-da-habilidade-especial'], ['Graça Contínua', 'regeneracao-por-rodada'],
  ['Vida Devolvida', 'cura-ao-vencer-a-luta'], ['Graça Menor', 'dano-da-ultimate'], ['Escudo da Fé', 'sobreescudo-no-comeco-da-luta'],
  ['Fé Inabalada', 'resistencia-a-status'], ['Aura Ampla', 'mitigacao'], ['Eco Sagrado', 'chance-de-repetir-o-golpe-com-50-do-dano'],
  ['Passo de Luz', 'iniciativa'], ['Luz Contra Chefes', 'dano-contra-chefes'], ['Prece Duradoura', g('sac-prece-cura-mais', 'A Prece de Cura cura +5% do HP máximo.', 5)],
  ['Fé Ferida', g('sac-cond-hp-baixo-cura', 'Abaixo de 30% de HP, recupera 4% do HP máximo por rodada.', 4)], ['Bênção Maior', g('sac-bencao-mais', 'A Bênção Divina recupera +5% do HP máximo.', 5)], ['Fé Acumulada', g('sac-fe-mais-carga', 'A Fé Inabalável acumula até 3 cargas (em vez de 2).', 1)],
  ['Voto de Cura', 'cura-recebida|regeneracao-por-rodada'], ['Lições da Fé', 'xp-ganho'], ['Voto de Luz', 'dano-final|dano-critico'],
  ['Milagre Maior', g('sac-milagre-mais', 'O Milagre Divino recupera +10% do HP máximo.', 10)], ['Ressurreição', g('sac-pedra-ressurreicao', 'Ao cair abaixo de 30% de HP: recupera 20% do HP máximo e remove os efeitos negativos (1× por luta).', 20)], ['Graça Longa', g('sac-graca-dura-mais', 'A cura contínua da Graça Redentora dura +1 rodada.', 1)],
]);

const INQUISIDOR = montar('profeta-julgamento', 'profeta', 'Caminho do Julgamento', 'inquisidor', 'O Profeta de punição: Sentença, Fogo Sagrado e golpes contra o Sombrio.', [
  ['Fé Ardente', 'inteligencia-pct'], ['Pena Dura', 'dano-magico'], ['Fôlego da Pira', 'vigor-pct'],
  ['Olho Julgador', 'chance-de-critico'], ['Hábito de Ferro', 'vitalidade-pct'], ['Luz Perfurante', 'penetracao-de-resistencia-magica'],
  ['Resolução', 'hp-maximo-pct'], ['Fogo Controlado', 'dano-da-habilidade-especial'], ['Culpa', 'dano-dos-status-que-voce-aplica'],
  ['Chama Devota', 'roubo-de-vida'], ['Sentença Final', 'dano-da-ultimate'], ['Veredito', 'dano-final'],
  ['Crítico Sagrado', 'dano-critico'], ['Cruzada', 'dano-contra-chefes'], ['Eco da Pena', 'chance-de-repetir-o-golpe-com-50-do-dano'],
  ['Passo do Juiz', 'iniciativa'], ['Execução Pública', 'dano-em-alvo-com-pouca-vida-abaixo-de-30'], ['Queima Sagrada', g('inq-queimadura-dura-mais', 'A Queimadura do Fogo Sagrado dura +1 rodada.', 1)],
  ['Peso da Culpa', g('inq-cond-alvo-sob-status-dano', '+8% de dano contra alvo sob algum status negativo.', 8)], ['Sentença Ardente', g('inq-sentenca-sombrio-mais', 'A Sentença causa +15% de dano extra contra Sombrio.', 15)], ['Fogo Maior', g('inq-fogo-enfraquece-mais', 'O Enfraquecimento do Fogo Sagrado é +5% mais forte (25% em vez de 20%).', 5)],
  ['Voto de Fogo', 'dano-final|dano-dos-status-que-voce-aplica'], ['Lições do Santo Ofício', 'xp-ganho'], ['Voto da Fé', 'penetracao-de-resistencia-magica|dano-critico'],
  ['Olhar Severo', g('inq-olhar-mais', 'O Olhar Julgador dá +4% de dano mágico a mais contra alvo com status negativo.', 4)], ['Julgamento Eterno', g('inq-pedra-julgamento', 'Ao cair abaixo de 30% de HP: +25% de dano mágico e Queimadura garantida no próximo golpe (1× por luta).', 25)], ['Julgamento Curativo', g('inq-julgamento-cura-mais', 'O Julgamento Final cura +10% do dano causado.', 10)],
]);

const PROFETA_HIBRIDO = montar('profeta-fe-dupla', 'profeta', 'Caminho da Fé Dupla', null, 'O Profeta híbrido: o Milagre Divino e a Luz Sagrada que ferem e curam.', [
  ['Fé Dupla', 'inteligencia-pct'], ['Luz Quente', 'dano-magico'], ['Corpo Santo', 'vitalidade-pct'],
  ['Mãos Firmes', 'cura-recebida'], ['Véu de Fogo', 'reducao-de-dano-magico'], ['Alento', 'vigor-pct'],
  ['Alma Nobre', 'hp-maximo-pct'], ['Prece Ardente', 'dano-da-habilidade-especial'], ['Graça e Pena', 'regeneracao-por-rodada'],
  ['Sangue Santo', 'roubo-de-vida'], ['Milagre Menor', 'dano-da-ultimate'], ['Dogma', 'dano-final'],
  ['Crítico da Fé', 'dano-critico'], ['Cruzado', 'dano-contra-chefes'], ['Eco Santo', 'chance-de-repetir-o-golpe-com-50-do-dano'],
  ['Passo Santo', 'iniciativa'], ['Luz Rasteira', 'dano-em-alvo-com-pouca-vida-abaixo-de-30'], ['Fé que Cura', g('prof-fe-cura-mais', 'A Fé Inabalável dá +5% de eficácia de cura a mais por carga.', 5)],
  ['Fé em Pé', g('prof-cond-hp-alto-dano', '+6% de dano mágico enquanto o seu HP estiver acima de 70%.', 6)], ['Bênção Ardente', g('prof-bencao-dano', 'A Bênção Divina também causa 80% de dano sagrado.', 80)], ['Milagre Rápido', g('prof-milagre-cada-6', 'O Milagre Divino dispara a cada 6 ataques básicos (em vez de 7).', 6)],
  ['Voto Duplo', 'dano-final|cura-recebida'], ['Lições Sagradas', 'xp-ganho'], ['Voto de Escudo', 'reducao-de-dano-magico|resistencia-a-status'],
  ['Graça Maior', g('prof-graca-mais', 'A Graça Divina dá +5% de HP máximo a mais.', 5)], ['Milagre Final', g('prof-pedra-milagre', 'Ao cair abaixo de 30% de HP: recupera 15% do HP máximo e +15% de dano por 3 rodadas (1× por luta).', 15)], ['Luz Dupla', g('prof-luz-dupla', 'A Luz Sagrada tem 15% de chance de atacar duas vezes.', 15)],
]);

// ---------------------------------------------------------------------------------------------------------------------
// Samurai

const KENSEI = montar('samurai-lamina', 'samurai', 'Caminho da Lâmina Perfeita', 'kensei', 'O Samurai do golpe único: Iaijutsu, Foco Absoluto e Corte do Vazio.', [
  ['Mão Firme', 'forca-pct'], ['Corte Limpo', 'dano-fisico'], ['Respiração', 'vigor-pct'],
  ['Olho Sereno', 'chance-de-critico'], ['Quimono Firme', 'vitalidade-pct'], ['Gume Perfeito', 'penetracao-de-defesa'],
  ['Alma Calma', 'hp-maximo-pct'], ['Estocada Perfeita', 'dano-da-habilidade-especial'], ['Foco Pleno', 'dano-critico'],
  ['Lâmina Faminta', 'roubo-de-vida'], ['Decisivo Menor', 'dano-da-ultimate'], ['Perfeição', 'dano-final'],
  ['Mira Fria', 'iniciativa'], ['Caçador de Grandes', 'dano-contra-chefes'], ['Eco da Lâmina', 'chance-de-repetir-o-golpe-com-50-do-dano'],
  ['Passo Leve', 'agilidade-pct'], ['Fim Honrado', 'dano-em-alvo-com-pouca-vida-abaixo-de-30'], ['Foco Duradouro', g('ken-foco-mais-carga', 'O Foco Absoluto acumula até 4 cargas (em vez de 3).', 1)],
  ['Primeiro Corte', g('ken-cond-rodadas-iniciais-dano', '+10% de dano nas 3 primeiras rodadas da luta.', 10)], ['Iaijutsu Maior', g('ken-iaijutsu-ignora-mais', 'O Iaijutsu ignora mais 15% da defesa do alvo.', 15)], ['Desembainhar Longo', g('ken-desembainhada-foco-mais', 'O Foco da Lâmina Desembainhada ignora +10% de defesa no ataque seguinte.', 10)],
  ['Voto da Lâmina', 'dano-final|dano-critico'], ['Lições do Mestre', 'xp-ganho'], ['Voto do Vazio', 'penetracao-de-defesa|dano-da-ultimate'],
  ['Vazio Maior', g('ken-vazio-mais', 'O Corte do Vazio causa 500% do dano físico em vez de 450%.', 50)], ['Lâmina Imortal', g('ken-pedra-lamina', 'Ao cair abaixo de 30% de HP: +25% de dano e +15% de chance de crítico por 3 rodadas (1× por luta).', 25)], ['Perfeição Decisiva', g('ken-decisivo-mais', 'O Corte Decisivo causa +25% contra alvo abaixo de 30% de HP (em vez de +20%).', 5)],
]);

const RONIN = montar('samurai-ventos', 'samurai', 'Caminho dos Quatro Ventos', 'ronin', 'O Samurai errante de golpes rápidos: Corte Relâmpago, Dança Solitária e Sincronismo.', [
  ['Passo Livre', 'agilidade-pct'], ['Vento Cortante', 'dano-fisico'], ['Pulmão de Vento', 'vigor-pct'],
  ['Olho de Andarilho', 'chance-de-critico'], ['Capa Gasta', 'reducao-de-dano-fisico'], ['Gume Rápido', 'penetracao-de-defesa'],
  ['Corpo Leve', 'hp-maximo-pct'], ['Dança Solitária', 'dano-da-habilidade-especial'], ['Sincronia de Ventos', 'chance-de-repetir-o-golpe-com-50-do-dano'],
  ['Sede do Caminho', 'roubo-de-vida'], ['Ventos Menores', 'dano-da-ultimate'], ['Quatro Lâminas', 'dano-final'],
  ['Crítico Errante', 'dano-critico'], ['Matador de Mestres', 'dano-contra-chefes'], ['Pele de Vento', 'chance-de-ignorar-o-primeiro-golpe-recebido'],
  ['Passo do Vento', 'iniciativa'], ['Fim do Caminho', 'dano-em-alvo-com-pouca-vida-abaixo-de-30'], ['Exaustão Longa', g('ron-exaustao-mais', 'A Exaustão da Dança da Lâmina Solitária dura +1 rodada.', 1)],
  ['Ronda', g('ron-cond-hp-alto-dano', '+6% de dano enquanto o seu HP estiver acima de 70%.', 6)], ['Corte Duplo', g('ron-corte-mais', 'O Corte Relâmpago causa +10% de dano.', 10)], ['Sincronismo Raro', g('ron-sincronismo-mais', 'A chance de Sincronismo do Quatro Ventos sobe +15%.', 15)],
  ['Voto do Vento', 'dano-final|dano-critico'], ['Lições da Estrada', 'xp-ganho'], ['Voto Solitário', 'reducao-de-dano-fisico|cura-recebida'],
  ['Dança Maior', g('ron-danca-quarto-golpe', 'A Dança da Lâmina Solitária desfere um quarto golpe de 55%.', 55)], ['Vento Final', g('ron-pedra-vento', 'Ao cair abaixo de 30% de HP: +20% de dano e +1 golpe de 55% no Corte Relâmpago por 3 rodadas (1× por luta).', 20)], ['Ventos Longos', g('ron-ventos-mais', 'O bônus de Agilidade do Quatro Ventos dura +1 rodada.', 1)],
]);

const SAMURAI_HIBRIDO = montar('samurai-disciplina', 'samurai', 'Caminho do Disciplinado', null, 'O Samurai híbrido: a disciplina do Iaijutsu e do Corte do Vazio, com a calma que dura.', [
  ['Mão Disciplinada', 'forca-pct'], ['Corte Preciso', 'dano-fisico'], ['Meditação', 'vigor-pct'],
  ['Olho Treinado', 'chance-de-critico'], ['Armadura de Laca', 'reducao-de-dano-fisico'], ['Gume Firme', 'penetracao-de-defesa'],
  ['Alma Serena', 'hp-maximo-pct'], ['Técnica Refinada', 'dano-da-habilidade-especial'], ['Postura Firme', 'chance-de-ignorar-o-primeiro-golpe-recebido'],
  ['Honra', 'dano-final'], ['Golpe Final', 'dano-da-ultimate'], ['Sede de Duelo', 'roubo-de-vida'],
  ['Crítico Honrado', 'dano-critico'], ['Desafio ao Mestre', 'dano-contra-chefes'], ['Lâmina Repetida', 'chance-de-repetir-o-golpe-com-50-do-dano'],
  ['Passo Disciplinado', 'iniciativa'], ['Misericórdia', 'dano-em-alvo-com-pouca-vida-abaixo-de-30'], ['Foco Sereno', g('sam-foco-mais-dano', 'Cada carga do Foco Absoluto dá +2% de dano a mais.', 2)],
  ['Calma na Batalha', g('sam-cond-hp-alto-dano', '+6% de dano enquanto o seu HP estiver acima de 70%.', 6)], ['Iaijutsu Rápido', g('sam-iaijutsu-mais', 'O Iaijutsu causa +10% de dano.', 10)], ['Vazio Rápido', g('sam-vazio-cada-6', 'O Corte do Vazio dispara a cada 6 ataques básicos (em vez de 7).', 6)],
  ['Voto de Honra', 'dano-final|dano-critico'], ['Lições do Dojo', 'xp-ganho'], ['Voto de Calma', 'reducao-de-dano-fisico|resistencia-a-status'],
  ['Disciplina Maior', g('sam-disciplina-mais', 'A Disciplina do Guerreiro dá +1 de Agilidade a mais.', 1)], ['Honra Final', g('sam-pedra-honra', 'Ao cair abaixo de 30% de HP: +20% de dano, −10% de dano recebido e o próximo Iaijutsu dispara na hora (1× por luta).', 20)], ['Corte Final', g('sam-corte-final-mais', 'Se o Corte do Vazio deixar o inimigo com 20% ou menos de HP, o golpe adicional causa +50% de dano.', 50)],
]);

export const CAMINHOS_DE_OUTRAS_CLASSES: readonly CaminhoDaArvore[] = [
  BERSERKER, COLOSSO, BARBARO_HIBRIDO,
  ARQUIMAGO, SABIO, FEITICEIRO_HIBRIDO,
  ASSASSINO, DUELISTA, BANDIDO_HIBRIDO,
  SACERDOTE, INQUISIDOR, PROFETA_HIBRIDO,
  KENSEI, RONIN, SAMURAI_HIBRIDO,
];
