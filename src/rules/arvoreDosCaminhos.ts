import { CAMINHOS_DE_OUTRAS_CLASSES } from '@/rules/arvoreOutrasClasses';
import { bonus, gancho, no, type CaminhoDaArvore, type TipoDeNo } from '@/rules/arvoreBase';

export * from '@/rules/arvoreBase';

// ---------------------------------------------------------------------------------------------------------------------
// Cavaleiro (piloto)

const ESTANDARTE = 'cavaleiro-estandarte';
const ESCUDO = 'cavaleiro-escudo';
const JURAMENTO = 'cavaleiro-juramento';

const CAMINHO_DO_ESTANDARTE: CaminhoDaArvore = {
  id: ESTANDARTE,
  classeId: 'cavaleiro',
  nome: 'Caminho do Estandarte',
  subclasseId: 'vanguarda',
  tema: 'O Cavaleiro que lidera o ataque: Marca no alvo, golpes pesados e o Estandarte de Guerra.',
  nos: [
    no(ESTANDARTE, 'menor', 1, 0, 'Punho Firme', bonus('forca-pct')),
    no(ESTANDARTE, 'menor', 1, 1, 'Golpe Pesado', bonus('dano-fisico')),
    no(ESTANDARTE, 'menor', 1, 2, 'Fôlego de Batalha', bonus('vigor-pct')),
    no(ESTANDARTE, 'menor', 2, 0, 'Olho de Marcha', bonus('chance-de-critico')),
    no(ESTANDARTE, 'menor', 2, 1, 'Peito de Ferro', bonus('vitalidade-pct')),
    no(ESTANDARTE, 'menor', 2, 2, 'Lâmina Afiada', bonus('penetracao-de-defesa')),
    no(ESTANDARTE, 'menor', 3, 0, 'Disciplina', bonus('hp-maximo-pct')),
    no(ESTANDARTE, 'menor', 3, 1, 'Carga Constante', bonus('dano-da-habilidade-especial')),
    no(ESTANDARTE, 'notavel', 3, 2, 'Ímpeto do Estandarte', bonus('dano-final')),
    no(ESTANDARTE, 'notavel', 4, 0, 'Sede de Vanguarda', bonus('roubo-de-vida')),
    no(ESTANDARTE, 'menor', 4, 1, 'Estandarte Erguido', bonus('dano-da-ultimate')),
    no(ESTANDARTE, 'notavel', 4, 2, 'Marca Cruel', bonus('dano-contra-chefes')),
    no(ESTANDARTE, 'menor', 5, 0, 'Crítico Brutal', bonus('dano-critico')),
    no(ESTANDARTE, 'notavel', 5, 1, 'Carga Incontida', bonus('chance-de-repetir-o-golpe-com-50-do-dano')),
    no(ESTANDARTE, 'notavel', 5, 2, 'Veterano de Guerra', gancho('cond-hp-alto-dano', '+6% de dano enquanto o seu HP estiver acima de 70%.', 6)),
    no(ESTANDARTE, 'menor', 6, 0, 'Passo de Marcha', bonus('iniciativa')),
    no(ESTANDARTE, 'notavel', 6, 1, 'Executor da Linha', bonus('dano-em-alvo-com-pouca-vida-abaixo-de-30')),
    no(ESTANDARTE, 'modificador', 6, 2, 'Marca Duradoura', gancho('marca-limite-mais', 'As Marcas da Vanguarda acumulam até 6 no alvo, em vez de 5 (+3% de dano por Marca).', 1)),
    no(ESTANDARTE, 'notavel', 7, 0, 'Primeiro Sangue', gancho('cond-rodadas-iniciais-dano', '+10% de dano nas 3 primeiras rodadas da luta.', 10)),
    no(ESTANDARTE, 'modificador', 7, 1, 'Carga sem Defesa', gancho('carga-ignora-defesa', 'A Carga Esmagadora ignora mais 15% da defesa do alvo.', 15)),
    no(ESTANDARTE, 'modificador', 7, 2, 'Estandarte Longo', gancho('estandarte-dura-mais', 'O Estandarte de Guerra dá a Força por +1 rodada.', 1)),
    no(ESTANDARTE, 'escolha', 8, 0, 'Voto de Ataque', bonus('dano-final'), bonus('dano-contra-chefes')),
    no(ESTANDARTE, 'menor', 8, 1, 'Escudo de Companhia', bonus('reducao-de-dano-fisico')),
    no(ESTANDARTE, 'escolha', 8, 2, 'Voto de Ruptura', bonus('penetracao-de-defesa'), bonus('dano-critico')),
    no(ESTANDARTE, 'modificador', 9, 0, 'Golpe de Misericórdia', gancho('especial-contra-fraco', 'A Habilidade Especial causa +25% de dano em alvo abaixo de 30% de HP.', 25)),
    no(ESTANDARTE, 'pedra', 9, 1, 'Estandarte Imortal', gancho('pedra-estandarte', 'Ao cair abaixo de 30% de HP: +20% de dano e −10% de dano recebido por 3 rodadas (1× por luta).', 20)),
    no(ESTANDARTE, 'modificador', 9, 2, 'Marca da Condenação', gancho('marcado-recebe-mais', 'O alvo Marcado recebe +8% de dano de todas as fontes.', 8)),
  ],
};

const CAMINHO_DO_ESCUDO: CaminhoDaArvore = {
  id: ESCUDO,
  classeId: 'cavaleiro',
  nome: 'Caminho do Escudo',
  subclasseId: 'bastiao',
  tema: 'O Cavaleiro que não cai: Sobreescudo, resistência e o Último Juramento.',
  nos: [
    no(ESCUDO, 'menor', 1, 0, 'Pele de Ferro', bonus('reducao-de-dano-fisico')),
    no(ESCUDO, 'menor', 1, 1, 'Véu Rúnico', bonus('reducao-de-dano-magico')),
    no(ESCUDO, 'menor', 1, 2, 'Coração Firme', bonus('vitalidade-pct')),
    no(ESCUDO, 'menor', 2, 0, 'Escudo Pesado', bonus('sobreescudo-maximo')),
    no(ESCUDO, 'menor', 2, 1, 'Fôlego do Guardião', bonus('vigor-pct')),
    no(ESCUDO, 'menor', 2, 2, 'Muralha Viva', bonus('hp-maximo-pct')),
    no(ESCUDO, 'menor', 3, 0, 'Postura Sólida', bonus('sobreescudo-no-comeco-da-luta')),
    no(ESCUDO, 'menor', 3, 1, 'Mente Calma', bonus('resistencia-a-status')),
    no(ESCUDO, 'notavel', 3, 2, 'Cravado no Chão', bonus('chance-de-ignorar-o-primeiro-golpe-recebido')),
    no(ESCUDO, 'notavel', 4, 0, 'Sob a Sombra do Escudo', gancho('cond-sobreescudo-reducao', '−8% de dano recebido enquanto houver Sobreescudo.', 8)),
    no(ESCUDO, 'menor', 4, 1, 'Cota de Malha', bonus('reducao-de-dano-de-critico')),
    no(ESCUDO, 'notavel', 4, 2, 'Pele de Pedra', bonus('regeneracao-por-rodada')),
    no(ESCUDO, 'menor', 5, 0, 'Aço Temperado', bonus('resistencia-elemental-todos')),
    no(ESCUDO, 'notavel', 5, 1, 'Contragolpe', bonus('reflexo-de-dano')),
    no(ESCUDO, 'notavel', 5, 2, 'Provação Sobrevivida', bonus('cura-ao-vencer-a-luta')),
    no(ESCUDO, 'menor', 6, 0, 'Joelho Dobrado', bonus('cura-recebida')),
    no(ESCUDO, 'notavel', 6, 1, 'Barreira Reforçada', bonus('mitigacao')),
    no(ESCUDO, 'modificador', 6, 2, 'Postura Reflexiva', gancho('postura-reflete', 'A Postura do Guardião também reflete 10% do dano recebido.', 10)),
    no(ESCUDO, 'notavel', 7, 0, 'Último Alento', gancho('cond-hp-baixo-cura', 'Abaixo de 30% de HP, recupera 4% do HP máximo por rodada.', 4)),
    no(ESCUDO, 'modificador', 7, 1, 'Muralha Prolongada', gancho('muralha-dura-mais', 'A Muralha Inabalável dura +1 rodada.', 1)),
    no(ESCUDO, 'modificador', 7, 2, 'Golpe de Escudo Atordoante', gancho('golpe-escudo-enfraquece', 'O Golpe de Escudo tem 15% de chance de enfraquecer o alvo por 2 rodadas (−10% do dano dele).', 15)),
    no(ESCUDO, 'escolha', 8, 0, 'Juramento de Defesa', bonus('cura-recebida'), bonus('sobreescudo-maximo')),
    no(ESCUDO, 'menor', 8, 1, 'Lições da Guerra', bonus('xp-ganho')),
    no(ESCUDO, 'escolha', 8, 2, 'Juramento de Resistência', bonus('reducao-de-dano-magico'), bonus('resistencia-elemental-todos')),
    no(ESCUDO, 'modificador', 9, 0, 'Juramento Selado', gancho('ultimo-juramento-cura', 'O Último Juramento também cura 10% do HP máximo.', 10)),
    no(ESCUDO, 'pedra', 9, 1, 'Bastião Final', gancho('pedra-escudo', 'Ao cair abaixo de 30% de HP: −20% de dano recebido por 2 rodadas (1× por luta).', 20)),
    no(ESCUDO, 'modificador', 9, 2, 'Escudo Eterno', gancho('sobreescudo-regenera', 'O Sobreescudo se regenera 2% do máximo por rodada.', 2)),
  ],
};

const CAMINHO_DO_JURAMENTO: CaminhoDaArvore = {
  id: JURAMENTO,
  classeId: 'cavaleiro',
  nome: 'Caminho do Juramento',
  subclasseId: null,
  tema: 'O Cavaleiro híbrido, de retaliação e apoio: devolve o que recebe e se fortalece com o Sobreescudo.',
  nos: [
    no(JURAMENTO, 'menor', 1, 0, 'Mão Firme', bonus('forca-pct')),
    no(JURAMENTO, 'menor', 1, 1, 'Guarda Alta', bonus('reducao-de-dano-fisico')),
    no(JURAMENTO, 'menor', 1, 2, 'Vigília', bonus('hp-maximo-pct')),
    no(JURAMENTO, 'menor', 2, 0, 'Voto de Sangue', bonus('dano-fisico')),
    no(JURAMENTO, 'menor', 2, 1, 'Voto de Ferro', bonus('sobreescudo-maximo')),
    no(JURAMENTO, 'menor', 2, 2, 'Voto de Paciência', bonus('cura-recebida')),
    no(JURAMENTO, 'menor', 3, 0, 'Escudeiro Fiel', bonus('resistencia-a-status')),
    no(JURAMENTO, 'menor', 3, 1, 'Olhar de Juiz', bonus('chance-de-aplicar-status')),
    no(JURAMENTO, 'notavel', 3, 2, 'Retaliação', bonus('reflexo-de-dano')),
    no(JURAMENTO, 'notavel', 4, 0, 'Pacto de Guerra', bonus('dano-final')),
    no(JURAMENTO, 'menor', 4, 1, 'Voz do Estandarte', bonus('dano-da-ultimate')),
    no(JURAMENTO, 'notavel', 4, 2, 'Sangue do Juramento', bonus('roubo-de-vida')),
    no(JURAMENTO, 'menor', 5, 0, 'Marcha do Pacto', bonus('iniciativa')),
    no(JURAMENTO, 'notavel', 5, 1, 'Eco do Juramento', bonus('chance-de-repetir-o-golpe-com-50-do-dano')),
    no(JURAMENTO, 'notavel', 5, 2, 'Pele do Pacto', bonus('chance-de-ignorar-o-primeiro-golpe-recebido')),
    no(JURAMENTO, 'menor', 6, 0, 'Selo de Resina', bonus('sobreescudo-no-comeco-da-luta')),
    no(JURAMENTO, 'notavel', 6, 1, 'Voto Quebrado', bonus('dano-contra-chefes')),
    no(JURAMENTO, 'modificador', 6, 2, 'Juramento Retaliador', gancho('juramento-devolve-mais', 'O Juramento do Guardião devolve 40% do dano recebido, em vez de 30%.', 10)),
    no(JURAMENTO, 'notavel', 7, 0, 'Aliança de Aço', gancho('cond-sobreescudo-dano', '+8% de dano enquanto houver Sobreescudo.', 8)),
    no(JURAMENTO, 'modificador', 7, 1, 'Postura do Pacto', gancho('postura-da-dano', 'A Postura do Guardião também dá +5% de dano por 2 rodadas.', 5)),
    no(JURAMENTO, 'modificador', 7, 2, 'Voz Alta', gancho('juramento-gatilho-curto', 'O Juramento do Guardião ativa a cada 6 ataques básicos (em vez de 7), com −15% de efeito.', 6)),
    no(JURAMENTO, 'escolha', 8, 0, 'Voto Final', bonus('dano-final'), bonus('reducao-de-dano-fisico')),
    no(JURAMENTO, 'menor', 8, 1, 'Lições do Pacto', bonus('xp-ganho')),
    no(JURAMENTO, 'escolha', 8, 2, 'Voto de Cura', bonus('cura-ao-vencer-a-luta'), bonus('regeneracao-por-rodada')),
    no(JURAMENTO, 'modificador', 9, 0, 'Retaliação Total', gancho('retaliacao-enfraquece', 'A Retaliação do Juramento também enfraquece o atacante por 2 rodadas (−10% do dano dele).', 10)),
    no(JURAMENTO, 'pedra', 9, 1, 'Pacto Inquebrável', gancho('pedra-juramento', 'Ao cair abaixo de 30% de HP: devolve 25% do dano recebido por 3 rodadas e cura 10% do HP máximo (1× por luta).', 25)),
    no(JURAMENTO, 'modificador', 9, 2, 'Escudo Partilhado', gancho('especial-sobreescudo', 'A Habilidade Especial dá +4% de Sobreescudo máximo (até 3 vezes por luta).', 4)),
  ],
};

/** As Árvores prontas: por enquanto só o Cavaleiro (piloto); as outras 5 classes vêm depois da aprovação dele. */
/** Todas as Árvores: o Cavaleiro (aprovado em 05/12/2026) e as outras 5 classes (propostas, a confirmar). */
export const CAMINHOS_DA_ARVORE: readonly CaminhoDaArvore[] = [CAMINHO_DO_ESTANDARTE, CAMINHO_DO_ESCUDO, CAMINHO_DO_JURAMENTO, ...CAMINHOS_DE_OUTRAS_CLASSES];

export const CAMINHOS_DA_ARVORE_MAP: Readonly<Record<string, CaminhoDaArvore>> = Object.fromEntries(CAMINHOS_DA_ARVORE.map((c) => [c.id, c]));

export const caminhosDaClasse = (classeId: string): CaminhoDaArvore[] => CAMINHOS_DA_ARVORE.filter((c) => c.classeId === classeId);

/** O tipo do nó que traz o gancho (o primeiro que o usa): o Poder dos ganchos depende dele. */
export function tipoDoNoDoGancho(gancho: string): TipoDeNo | undefined {
  for (const c of CAMINHOS_DA_ARVORE) for (const n of c.nos) if (n.efeitos.some((e) => e.tipo === 'gancho' && e.gancho === gancho)) return n.tipo;
  return undefined;
}

/** Gancho condicional: só vale enquanto uma condição da luta for verdadeira (o id tem `cond-`). */
export const ehGanchoCondicional = (gancho: string): boolean => /(^|-)cond-/.test(gancho);

/** O nó que traz o gancho (o primeiro que o usa) e o texto dele: para mostrar o nome legível do efeito na ficha. */
export function noDoGancho(gancho: string): { nome: string; texto: string } | undefined {
  for (const c of CAMINHOS_DA_ARVORE)
    for (const n of c.nos) {
      const e = n.efeitos.find((x) => x.tipo === 'gancho' && x.gancho === gancho);
      if (e && e.tipo === 'gancho') return { nome: n.nome, texto: e.texto };
    }
  return undefined;
}

/** Todos os ganchos que os nós pedem ao motor (sem repetir), com o texto: a lista de trabalho da etapa de combate. */
export function ganchosDaArvore(): { gancho: string; caminho: string; no: string; texto: string }[] {
  const lista: { gancho: string; caminho: string; no: string; texto: string }[] = [];
  for (const c of CAMINHOS_DA_ARVORE) for (const n of c.nos) for (const e of n.efeitos) if (e.tipo === 'gancho') lista.push({ gancho: e.gancho, caminho: c.nome, no: n.nome, texto: e.texto });
  return lista;
}
