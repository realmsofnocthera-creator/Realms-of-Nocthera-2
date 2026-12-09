import { HABILIDADES_ARMADURA_MAP } from '@/rules/habilidadesArmadura';
import type { CategoriaDeDesejo, TipoDeGema } from '@/rules/gemas';

/**
 * Habilidades que podem cair como habilidade principal de uma gema (classificação aprovada pelo Yuri em 02/12/2026).
 * São as 82 habilidades de armadura que não são exclusivas de conjunto (essas ficam só nas armaduras) e as 30 gemas de
 * assinatura (que só caem como habilidade principal, nunca como secundário e valem em todos os modos).
 */
export interface HabilidadeDeGema {
  id: string;
  nome: string;
  tipo: TipoDeGema;
  /** 1 básica, 2 útil, 3 forte, 4 cobiçada. */
  categoria: CategoriaDeDesejo;
}

export interface HabilidadeDeGemaCompleta extends HabilidadeDeGema {
  origem: 'armadura' | 'assinatura';
}

const DE_ARMADURA: readonly HabilidadeDeGema[] = [
  { id: 'desempenho-maximo', nome: 'Desempenho Máximo', tipo: 'ofensiva', categoria: 4 },
  { id: 'exploracao-de-fraqueza', nome: 'Exploração de Fraqueza', tipo: 'ofensiva', categoria: 4 },
  { id: 'olho-critico', nome: 'Olho Crítico', tipo: 'ofensiva', categoria: 4 },
  { id: 'reforco-critico', nome: 'Reforço Crítico', tipo: 'ofensiva', categoria: 4 },
  { id: 'reforco-de-ataque', nome: 'Reforço de Ataque', tipo: 'ofensiva', categoria: 4 },
  { id: 'poder-maximo', nome: 'Poder Máximo', tipo: 'suporte', categoria: 4 },
  { id: 'bloqueio', nome: 'Bloqueio', tipo: 'defensiva', categoria: 3 },
  { id: 'bencao-divina', nome: 'Bênção Divina', tipo: 'defensiva', categoria: 4 },
  { id: 'reforco-de-defesa', nome: 'Reforço de Defesa', tipo: 'defensiva', categoria: 3 },
  { id: 'reforco-de-vida', nome: 'Reforço de Vida', tipo: 'defensiva', categoria: 3 },
  { id: 'sobrevivente', nome: 'Sobrevivente', tipo: 'defensiva', categoria: 4 },
  { id: 'ataque-de-dragao', nome: 'Ataque de Dragão', tipo: 'magica', categoria: 4 },
  { id: 'ataque-de-fogo', nome: 'Ataque de Fogo', tipo: 'magica', categoria: 3 },
  { id: 'ataque-de-gelo', nome: 'Ataque de Gelo', tipo: 'magica', categoria: 3 },
  { id: 'ataque-de-raio', nome: 'Ataque de Raio', tipo: 'magica', categoria: 3 },
  { id: 'ataque-de-agua', nome: 'Ataque de Água', tipo: 'magica', categoria: 3 },
  { id: 'bombardeiro', nome: 'Bombardeiro', tipo: 'magica', categoria: 3 },
  { id: 'agitador', nome: 'Agitador', tipo: 'ofensiva', categoria: 3 },
  { id: 'brilho-critico', nome: 'Brilho Crítico', tipo: 'ofensiva', categoria: 3 },
  { id: 'coalescencia', nome: 'Coalescência', tipo: 'ofensiva', categoria: 3 },
  { id: 'heroismo', nome: 'Heroísmo', tipo: 'ofensiva', categoria: 3 },
  { id: 'indignacao', nome: 'Indignação', tipo: 'ofensiva', categoria: 3 },
  { id: 'ladrao-de-vigor', nome: 'Ladrão de Vigor', tipo: 'ofensiva', categoria: 3 },
  { id: 'poder-de-diablos', nome: 'Poder de Diablos', tipo: 'ofensiva', categoria: 3 },
  { id: 'quebra-parte', nome: 'Quebra-parte', tipo: 'ofensiva', categoria: 3 },
  { id: 'saque-critico', nome: 'Saque Crítico', tipo: 'ofensiva', categoria: 3 },
  { id: 'aura-gelida', nome: 'Aura Gélida', tipo: 'suporte', categoria: 3 },
  { id: 'chama-restauradora', nome: 'Chama Restauradora', tipo: 'suporte', categoria: 3 },
  { id: 'frenesi', nome: 'Frenesi', tipo: 'suporte', categoria: 3 },
  { id: 'fulgor-critico', nome: 'Fulgor Crítico', tipo: 'suporte', categoria: 3 },
  { id: 'ressuscitar', nome: 'Ressuscitar', tipo: 'suporte', categoria: 3 },
  { id: 'surto-de-vigor', nome: 'Surto de Vigor', tipo: 'suporte', categoria: 3 },
  { id: 'aumento-de-regeneracao', nome: 'Aumento de Regeneração', tipo: 'defensiva', categoria: 2 },
  { id: 'bateria', nome: 'Bateria', tipo: 'defensiva', categoria: 2 },
  { id: 'espancador', nome: 'Espancador', tipo: 'defensiva', categoria: 2 },
  { id: 'extensor-de-agilidade', nome: 'Extensor de Agilidade', tipo: 'defensiva', categoria: 2 },
  { id: 'resistencia-a-dragao', nome: 'Resistência a Dragão', tipo: 'defensiva', categoria: 2 },
  { id: 'resistencia-a-fogo', nome: 'Resistência a Fogo', tipo: 'defensiva', categoria: 2 },
  { id: 'resistencia-a-gelo', nome: 'Resistência a Gelo', tipo: 'defensiva', categoria: 2 },
  { id: 'resistencia-a-raio', nome: 'Resistência a Raio', tipo: 'defensiva', categoria: 2 },
  { id: 'resistencia-a-agua', nome: 'Resistência a Água', tipo: 'defensiva', categoria: 2 },
  { id: 'velocidade-de-regeneracao', nome: 'Velocidade de Regeneração', tipo: 'defensiva', categoria: 2 },
  { id: 'ataque-de-explosao', nome: 'Ataque de Explosão', tipo: 'magica', categoria: 2 },
  { id: 'ataque-de-paralisia', nome: 'Ataque de Paralisia', tipo: 'magica', categoria: 2 },
  { id: 'ataque-de-sono', nome: 'Ataque de Sono', tipo: 'magica', categoria: 2 },
  { id: 'ataque-de-veneno', nome: 'Ataque de Veneno', tipo: 'magica', categoria: 2 },
  { id: 'atordoante', nome: 'Atordoante', tipo: 'ofensiva', categoria: 2 },
  { id: 'bloqueio-ofensivo', nome: 'Bloqueio Ofensivo', tipo: 'ofensiva', categoria: 2 },
  { id: 'fortificar', nome: 'Fortificar', tipo: 'ofensiva', categoria: 2 },
  { id: 'no-ar', nome: 'No Ar', tipo: 'ofensiva', categoria: 2 },
  { id: 'adicao-de-explosao', nome: 'Adição de Explosão', tipo: 'suporte', categoria: 2 },
  { id: 'adicao-de-paralisia', nome: 'Adição de Paralisia', tipo: 'suporte', categoria: 2 },
  { id: 'adicao-de-sono', nome: 'Adição de Sono', tipo: 'suporte', categoria: 2 },
  { id: 'adicao-de-veneno', nome: 'Adição de Veneno', tipo: 'suporte', categoria: 2 },
  { id: 'artesanato', nome: 'Artesanato', tipo: 'suporte', categoria: 2 },
  { id: 'aumento-de-bloqueio', nome: 'Aumento de Bloqueio', tipo: 'suporte', categoria: 2 },
  { id: 'polimento-protetor', nome: 'Polimento Protetor', tipo: 'suporte', categoria: 2 },
  { id: 'reforco-nao-elemental', nome: 'Reforço Não Elemental', tipo: 'suporte', categoria: 2 },
  { id: 'regeneracao-veloz', nome: 'Regeneração Veloz', tipo: 'suporte', categoria: 2 },
  { id: 'pouso-seguro', nome: 'Pouso Seguro', tipo: 'defensiva', categoria: 1 },
  { id: 'resistencia-a-atordoamento', nome: 'Resistência a Atordoamento', tipo: 'defensiva', categoria: 1 },
  { id: 'resistencia-a-efluvios', nome: 'Resistência a Eflúvios', tipo: 'defensiva', categoria: 1 },
  { id: 'resistencia-a-explosao', nome: 'Resistência a Explosão', tipo: 'defensiva', categoria: 1 },
  { id: 'resistencia-a-flagelo', nome: 'Resistência a Flagelo', tipo: 'defensiva', categoria: 1 },
  { id: 'resistencia-a-paralisia', nome: 'Resistência a Paralisia', tipo: 'defensiva', categoria: 1 },
  { id: 'resistencia-a-sangramento', nome: 'Resistência a Sangramento', tipo: 'defensiva', categoria: 1 },
  { id: 'resistencia-a-sono', nome: 'Resistência a Sono', tipo: 'defensiva', categoria: 1 },
  { id: 'resistencia-a-veneno', nome: 'Resistência a Veneno', tipo: 'defensiva', categoria: 1 },
  { id: 'antifrio', nome: 'Antifrio', tipo: 'suporte', categoria: 1 },
  { id: 'antivento', nome: 'Antivento', tipo: 'suporte', categoria: 1 },
  { id: 'bloqueio-de-calor', nome: 'Bloqueio de Calor', tipo: 'suporte', categoria: 1 },
  { id: 'botanica', nome: 'Botânica', tipo: 'suporte', categoria: 1 },
  { id: 'cacador-de-mel', nome: 'Caçador de Mel', tipo: 'suporte', categoria: 1 },
  { id: 'cientista', nome: 'Cientista', tipo: 'suporte', categoria: 1 },
  { id: 'detector', nome: 'Detector', tipo: 'suporte', categoria: 1 },
  { id: 'entomologista', nome: 'Entomologista', tipo: 'suporte', categoria: 1 },
  { id: 'especialista-em-efluvios', nome: 'Especialista em Eflúvios', tipo: 'suporte', categoria: 1 },
  { id: 'geologia', nome: 'Geologia', tipo: 'suporte', categoria: 1 },
  { id: 'mestre-de-coleta', nome: 'Mestre de Coleta', tipo: 'suporte', categoria: 1 },
  { id: 'mobilidade-aquatica-polar', nome: 'Mobilidade Aquática/Polar', tipo: 'suporte', categoria: 1 },
  { id: 'resistencia-a-tremor', nome: 'Resistência a Tremor', tipo: 'suporte', categoria: 1 },
  { id: 'sorte-do-forrageador', nome: 'Sorte do Forrageador', tipo: 'suporte', categoria: 1 },
];

/** As 30 gemas de assinatura. `Olhar do Abismo` será "+% de dano contra monstros 10★–12★" (decidido em 02/12/2026). */
const DE_ASSINATURA: readonly HabilidadeDeGema[] = [
  { id: 'gema-couraca-abissal', nome: 'Couraça Abissal', tipo: 'defensiva', categoria: 3 },
  { id: 'gema-pele-de-obsidiana', nome: 'Pele de Obsidiana', tipo: 'defensiva', categoria: 3 },
  { id: 'gema-garra-rasgante', nome: 'Garra Rasgante', tipo: 'ofensiva', categoria: 3 },
  { id: 'gema-veneno-abissal', nome: 'Veneno Abissal', tipo: 'magica', categoria: 3 },
  { id: 'gema-brasa-voraz', nome: 'Brasa Voraz', tipo: 'magica', categoria: 3 },
  { id: 'gema-mordida-congelante', nome: 'Mordida Congelante', tipo: 'magica', categoria: 3 },
  { id: 'gema-veu-das-sombras', nome: 'Véu das Sombras', tipo: 'defensiva', categoria: 2 },
  { id: 'gema-coracao-de-magma', nome: 'Coração de Magma', tipo: 'defensiva', categoria: 3 },
  { id: 'gema-olhar-do-abismo', nome: 'Olhar do Abismo', tipo: 'ofensiva', categoria: 2 },
  { id: 'gema-seiva-vital', nome: 'Seiva Vital', tipo: 'defensiva', categoria: 2 },
  { id: 'gema-casca-viva', nome: 'Casca Viva', tipo: 'defensiva', categoria: 3 },
  { id: 'gema-raiz-profunda', nome: 'Raiz Profunda', tipo: 'defensiva', categoria: 2 },
  { id: 'gema-floresta-eterna', nome: 'Floresta Eterna', tipo: 'defensiva', categoria: 3 },
  { id: 'gema-pressa-fatal', nome: 'Pressa Fatal', tipo: 'ofensiva', categoria: 3 },
  { id: 'gema-ritmo-furioso', nome: 'Ritmo Furioso', tipo: 'ofensiva', categoria: 3 },
  { id: 'gema-golpe-de-misericordia', nome: 'Golpe de Misericórdia', tipo: 'ofensiva', categoria: 3 },
  { id: 'gema-sede-de-velocidade', nome: 'Sede de Velocidade', tipo: 'suporte', categoria: 2 },
  { id: 'gema-concentracao-total', nome: 'Concentração Total', tipo: 'ofensiva', categoria: 4 },
  { id: 'gema-derradeiro', nome: 'Derradeiro', tipo: 'ofensiva', categoria: 4 },
  { id: 'gema-mestre-das-rodadas', nome: 'Mestre das Rodadas', tipo: 'defensiva', categoria: 3 },
  { id: 'gema-memoria-perfeita', nome: 'Memória Perfeita', tipo: 'suporte', categoria: 3 },
  { id: 'gema-quebra-barreira', nome: 'Quebra-Barreira', tipo: 'ofensiva', categoria: 3 },
  { id: 'gema-janela-de-ouro', nome: 'Janela de Ouro', tipo: 'ofensiva', categoria: 3 },
  { id: 'gema-ruptura-elemental', nome: 'Ruptura Elemental', tipo: 'magica', categoria: 4 },
  { id: 'gema-marca-do-apocalipse', nome: 'Marca do Apocalipse', tipo: 'suporte', categoria: 3 },
  { id: 'gema-prisma-elemental', nome: 'Prisma Elemental', tipo: 'magica', categoria: 4 },
  { id: 'gema-escudo-prismatico', nome: 'Escudo Prismático', tipo: 'defensiva', categoria: 3 },
  { id: 'gema-eco-elemental', nome: 'Eco Elemental', tipo: 'magica', categoria: 4 },
  { id: 'gema-fenda-estavel', nome: 'Fenda Estável', tipo: 'suporte', categoria: 3 },
  { id: 'gema-dimensao-propria', nome: 'Dimensão Própria', tipo: 'suporte', categoria: 2 },
];

export const HABILIDADES_DE_GEMA: readonly HabilidadeDeGemaCompleta[] = [
  ...DE_ARMADURA.map((h) => ({ ...h, origem: 'armadura' as const })),
  ...DE_ASSINATURA.map((h) => ({ ...h, origem: 'assinatura' as const })),
];

/**
 * Habilidades que entram no sorteio hoje: as de armadura que o motor já aplica (`motorAtual`). As que precisam de gancho
 * ou de sistema futuro, e as gemas de assinatura, entram quando o gancho de cada uma existir (basta listar o id aqui).
 */
export const IDS_DE_ASSINATURA_ATIVOS: readonly string[] = DE_ASSINATURA.map((h) => h.id);

export const HABILIDADES_DE_GEMA_ATIVAS: readonly HabilidadeDeGemaCompleta[] = HABILIDADES_DE_GEMA.filter((h) =>
  h.origem === 'armadura' ? HABILIDADES_ARMADURA_MAP[h.id]?.situacao === 'motorAtual' : IDS_DE_ASSINATURA_ATIVOS.includes(h.id),
);

/** Ids das 30 gemas de assinatura (o motor aplica todas elas). */
export const IDS_DAS_GEMAS_DE_ASSINATURA: ReadonlySet<string> = new Set(DE_ASSINATURA.map((h) => h.id));
