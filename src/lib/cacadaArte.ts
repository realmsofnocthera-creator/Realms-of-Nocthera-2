/**
 * Artes da tela de combate da Caçada. O que ainda não tem arte cai num substituto (retrato do personagem,
 * silhueta do monstro, fundo genérico), então dá para ir adicionando artes aos poucos.
 */

import { MAPAS_DA_CACADA } from '@/assets/mapasDaCacada';
import type { FolhaDeQuadros } from '@/components/cena/SpriteAnimado';
import heroisManifesto from '@/assets/heroisManifesto.json';
import monstrosManifesto from '@/assets/monstrosManifesto.json';
import chefesManifesto from '@/assets/chefesManifesto.json';
import batalhaChefesManifesto from '@/assets/batalhaChefesManifesto.json';
import guerreiroChefesManifesto from '@/assets/guerreiroChefesManifesto.json';
import guardioesManifesto from '@/assets/guardioesManifesto.json';
import labirintoChefesManifesto from '@/assets/labirintoChefesManifesto.json';
import dragoesManifesto from '@/assets/dragoesManifesto.json';

export interface SpriteLuta {
  src: string;
  /** largura / altura da imagem, para dimensionar sem esperar o carregamento */
  proporcao: number;
}

/** Personagem de corpo inteiro, virado para a direita (por classe). */
export const SPRITE_CLASSE: Readonly<Record<string, SpriteLuta>> = {
  barbaro: { src: '/images/cacada/barbaro.webp', proporcao: 634 / 520 },
};

/**
 * Os RETRATOS: as criaturas de corpo inteiro (pixel art do Yuri, de frente, fundo transparente e já cortadas rente à arte),
 * uma por id de monstro. Aparecem na página da direita (ficha da criatura) e na luta. Cada tamanho abaixo é [largura, altura] em pixels da arte. O tamanho de cada uma já carrega a escala da estrela (as de 5★ a 9★ são
 * mais altas), então na luta a altura na tela segue a altura da arte. Sempre com `image-rendering: pixelated`.
 */
const TAMANHO_DA_ARTE: Readonly<Record<string, readonly [number, number]>> = {
  'abysskar': [114, 102],
  'abysskar-abissal': [159, 102],
  'cryovarn': [87, 75],
  'cryovarn-abissal': [108, 105],
  'cryovarn-furioso': [114, 92],
  'dravakhar': [237, 134],
  'dravoryx': [166, 110],
  'dravoryx-tempestuoso': [205, 110],
  'drazhkar': [83, 102],
  'drazhkar-de-obsidiana': [80, 114],
  'drazhkar-sismico': [80, 105],
  'dromvark': [149, 118],
  'dromvark-devastador': [141, 118],
  'esqueleto': [86, 101],
  'esqueleto-amaldicoado': [83, 104],
  'esqueleto-flamejante': [88, 87],
  'floragoth': [110, 102],
  'floragoth-abissal': [97, 100],
  'floragoth-carmesim': [99, 90],
  'ghorvazul': [176, 126],
  'gravorn': [180, 110],
  'gravorn-magmatico': [184, 110],
  'grizzharn': [95, 92],
  'grizzharn-ancestral': [105, 106],
  'grizzharn-glacial': [123, 101],
  'kharvok': [97, 118],
  'kharvok-de-obsidiana': [113, 118],
  'lobo-carmesim': [120, 83],
  'lobo-cinzento': [111, 83],
  'lobo-gelido': [122, 79],
  'matriarca-putrefata': [156, 102],
  'murdrax': [129, 74],
  'murdrax-corrosivo': [147, 92],
  'murdrax-de-basalto': [90, 98],
  'nershaga': [128, 126],
  'noctyrr': [123, 89],
  'noctyrr-abissal': [133, 82],
  'noctyrr-tempestuoso': [122, 92],
  'nythrakka': [119, 97],
  'nythrakka-fantasma': [80, 69],
  'nythrakka-matriarca-do-casulo': [149, 102],
  'nythrakka-venenosa': [99, 95],
  'oryndrak': [188, 134],
  'pesthyr': [139, 86],
  'pesthyr-carmesim': [122, 89],
  'pesthyr-glacial': [122, 85],
  'raizark': [189, 110],
  'raizark-fulminante': [179, 110],
  'rathmorn': [241, 118],
  'rathmorn-abissal': [240, 118],
  'rato-da-floresta': [81, 66],
  'rato-das-cinzas': [76, 84],
  'rato-pestilento': [88, 65],
  'reydras': [234, 134],
  'rhazkida': [85, 80],
  'rhazkida-cristalina': [103, 103],
  'rhazkida-escarlate': [104, 98],
  'thalassyr': [161, 110],
  'thalassyr-abissal': [177, 110],
  'tharvok': [150, 126],
  'urdumor': [234, 134],
  'urso-colerico': [120, 89],
  'urso-gigante': [120, 86],
  'urso-glacial': [114, 84],
  'vaelgrun': [224, 126],
  'vargheist': [122, 92],
  'vargheist-albino': [143, 85],
  'vargheist-alfa': [111, 89],
  'vargheist-alfa-carmesim': [134, 91],
  'vargheist-alfa-vulcanico': [131, 81],
  'vargheist-vulcanico': [123, 92],
  'vorthak': [171, 102],
  'vorthak-carmesim': [124, 102],
  'zaryth': [120, 79],
  'zaryth-abissal': [117, 82],
  'zaryth-vulcanico': [115, 81],
  'zyrak': [274, 118],
  'zyrak-carmesim': [242, 118],
  // Grau II (02/12/2026): arte provisória do ElevenLabs em 3/4, com pixelagem leve (scripts/arte/pixelar-monstros.cjs); sem folhas de animação ainda, ficam no retrato parado.
  'gravoskar': [180, 139],
  'nythralis': [212, 140],
  'umbrakhaan': [230, 139],
  'morthalak': [230, 139],
  'aurelhion': [243, 148],
  'nhyssara': [250, 139],
  'veyranthor': [268, 150],
  'valdrakhor': [246, 150],
  'seraphyel': [231, 151],
  'kragmoor': [235, 156],
  'ishvaleth': [179, 157],
  'thyrmakar': [270, 155],
  'vhorgrim': [224, 157],
  'nyxarael': [220, 155],
  'cryshanth': [268, 157],
  'zhallurex': [262, 157],
  'morgaroth': [208, 150],
  'elythrael': [169, 149],
  'drazhkorath': [253, 157],
  'ozrakhael': [247, 158],
};

/** A altura de arte (px) que vale a altura padrão do monstro na cena da luta. */
export const ALTURA_DE_REFERENCIA_DA_ARTE = 118;

/**
 * Os ÍCONES: o quadro quadrado de cada criatura (pixel art do Yuri). Ficam na página da esquerda da Caçada e como base do
 * Bestiário. São outra arte, diferente do retrato.
 */
export const ICONE_MONSTRO: Readonly<Record<string, string>> = Object.fromEntries(Object.keys(TAMANHO_DA_ARTE).map((id) => [id, `/images/cacada/criaturas/${id}.webp`]));

export interface SpriteDaCriatura extends SpriteLuta {
  /** a altura da arte, em pixels */
  altura: number;
}

export const SPRITE_MONSTRO: Readonly<Record<string, SpriteDaCriatura>> = Object.fromEntries(
  Object.entries(TAMANHO_DA_ARTE).map(([id, [l, a]]) => [id, { src: `/images/cacada/retratos/${id}.webp`, proporcao: l / a, altura: a }])
);

/** A capa (imagem parada) do mapa de cada estrela; os mapas animados ficam em `mapasDaCacada`. */
export const CENARIO_ESTRELA: Readonly<Record<number, string>> = Object.fromEntries(Object.entries(MAPAS_DA_CACADA).map(([estrela, m]) => [estrela, m.imagem]));

/** Tamanho do monstro sem arte na cena (% da altura da arena): a silhueta. */
export const ALTURA_MONSTRO_PADRAO = 22;

/** Uma animação do herói (de costas ou de frente): a folha do parado (idle) e a do ataque, e o tamanho de cada quadro. */
export interface AnimacaoDoHeroi {
  parado: FolhaDeQuadros;
  ataque: FolhaDeQuadros;
  /** o tamanho de cada quadro, em pixels da arte */
  largura: number;
  altura: number;
  /** largura / altura de cada quadro */
  proporcao: number;
  /** o instante (ms desde o começo do ataque) em que o golpe acerta */
  impacto: number;
}

type Lado = 'costas' | 'frente';

function montarAnimacao(id: string, lado: Lado): AnimacaoDoHeroi {
  const m = (heroisManifesto as unknown as Record<string, Record<Lado, { idle: { quadros: number; largura: number; altura: number; ms: number[] }; ataque: { quadros: number; ms: number[]; impacto: number } }>>)[id][lado];
  return {
    parado: { src: `/images/cacada/herois/${id}-${lado}-idle.webp`, quadros: m.idle.quadros, ms: m.idle.ms },
    ataque: { src: `/images/cacada/herois/${id}-${lado}-ataque.webp`, quadros: m.ataque.quadros, ms: m.ataque.ms },
    largura: m.idle.largura,
    altura: m.idle.altura,
    proporcao: m.idle.largura / m.idle.altura,
    impacto: m.ataque.impacto,
  };
}

/**
 * Os heróis animados (pixel art do Yuri, em folhas de quadros): parado e ataque, de costas (na luta: o herói olha para o
 * monstro) e de frente (para as telas em que ele encara o jogador). Uma entrada por classe (barbaro, cavaleiro, feiticeiro,
 * bandido, profeta, samurai) e por subclasse (berserker, colosso, vanguarda, bastiao, arquimago, sabio_arcano, duelista,
 * assassino, inquisidor, sacerdote, kensei, ronin). Gerado de `heroisManifesto.json` (`scripts/herois/empacotar.py`).
 */
export const ANIMACAO_DO_HEROI: Readonly<Record<string, { costas: AnimacaoDoHeroi; frente: AnimacaoDoHeroi }>> = Object.fromEntries(
  Object.keys(heroisManifesto).map((id) => [id, { costas: montarAnimacao(id, 'costas'), frente: montarAnimacao(id, 'frente') }])
);

/** A animação do herói: a da subclasse que ele usa, ou a da classe quando não tem subclasse. */
export function animacaoDoHeroi(classeId: string, subclasseId?: string | null): { costas: AnimacaoDoHeroi; frente: AnimacaoDoHeroi } | undefined {
  return (subclasseId ? ANIMACAO_DO_HEROI[subclasseId] : undefined) ?? ANIMACAO_DO_HEROI[classeId];
}

/** A animação de um monstro: a folha do parado (idle) e a do ataque, o tamanho de cada quadro e o instante do golpe. */
export type AnimacaoDoMonstro = AnimacaoDoHeroi & {
  /** A animação de quando ele leva um golpe (só alguns chefes têm). */
  reacao?: FolhaDeQuadros;
  /** A folha do parado enfurecido (os Dragões, ao entrar em Fúria). */
  furia?: FolhaDeQuadros;
};

type FolhaDoManifesto = { quadros: number; largura: number; altura: number; ms: number[] };

type EntradaDoManifesto = { idle: FolhaDoManifesto; ataque: FolhaDoManifesto & { impacto: number }; golpe?: FolhaDoManifesto; furia?: FolhaDoManifesto };

function montarAnimacaoDoMonstro(id: string, manifesto: Record<string, EntradaDoManifesto>, pasta: string): AnimacaoDoMonstro {
  const m = manifesto[id];
  return {
    parado: { src: `${pasta}/${id}-idle.webp`, quadros: m.idle.quadros, ms: m.idle.ms },
    ataque: { src: `${pasta}/${id}-ataque.webp`, quadros: m.ataque.quadros, ms: m.ataque.ms },
    largura: m.idle.largura,
    altura: m.idle.altura,
    proporcao: m.idle.largura / m.idle.altura,
    impacto: m.ataque.impacto,
    ...(m.furia ? { furia: { src: `${pasta}/${id}-furia.webp`, quadros: m.furia.quadros, ms: m.furia.ms } } : {}),
    ...(m.golpe ? { reacao: { src: `${pasta}/${id}-golpe.webp`, quadros: m.golpe.quadros, ms: m.golpe.ms } } : {}),
  };
}

/**
 * Os monstros animados (pixel art do Yuri, em folhas de quadros): parado e ataque, desenhados olhando para a ESQUERDA (oeste): na luta o monstro fica à esquerda do herói, então o jogo espelha a arte (`espelhado`) para ele olhar para a direita, para o herói.
 * Gerado de `monstrosManifesto.json` (`scripts/monstros/empacotar.py`). Um monstro sem entrada aqui segue com o retrato parado.
 */
export const ANIMACAO_DO_MONSTRO: Readonly<Record<string, AnimacaoDoMonstro>> = Object.fromEntries([
  // os 6 chefes da Batalha Sangrenta (`batalhaChefesManifesto.json`, `scripts/batalha-sangrenta/chefes.py`), com a animação de levar um golpe
  ...Object.keys(batalhaChefesManifesto).map((id) => [id, montarAnimacaoDoMonstro(id, batalhaChefesManifesto as unknown as Record<string, EntradaDoManifesto>, '/images/batalha-sangrenta/chefes')]),
  ...Object.keys(monstrosManifesto).map((id) => [id, montarAnimacaoDoMonstro(id, monstrosManifesto as unknown as Record<string, EntradaDoManifesto>, '/images/cacada/monstros')]),
  // os 30 chefes da Torre Celestial (`chefesManifesto.json`, `scripts/torre/empacotarChefes.py`)
  ...Object.keys(chefesManifesto).map((id) => [id, montarAnimacaoDoMonstro(id, chefesManifesto as unknown as Record<string, EntradaDoManifesto>, '/images/torre/chefes')]),
  // os 10 chefes da Provação do Guerreiro (`guerreiroChefesManifesto.json`, `scripts/guerreiro/empacotarChefes.py`)
  // os 3 guardiões do Teste de Equipe (`guardioesManifesto.json`, `scripts/teste-equipe/guardioes.py`)
  ...Object.keys(guardioesManifesto).map((id) => [id, montarAnimacaoDoMonstro(id, guardioesManifesto as unknown as Record<string, EntradaDoManifesto>, '/images/teste-equipe/guardioes')]),
  // os 2 Guardiões do Labirinto das Raízes (`labirintoChefesManifesto.json`, `scripts/labirinto/empacotar-chefes.py`)
  ...Object.keys(labirintoChefesManifesto).map((id) => [id, montarAnimacaoDoMonstro(id, labirintoChefesManifesto as unknown as Record<string, EntradaDoManifesto>, '/images/labirinto/chefes')]),
  // os 2 Dragões da Temporada 0 (`dragoesManifesto.json`, `scripts/arte/instalar-dragoes.py`)
  ...Object.keys(dragoesManifesto).map((id) => [id, montarAnimacaoDoMonstro(id, dragoesManifesto as unknown as Record<string, EntradaDoManifesto>, '/images/cacada-dragoes')]),
  ...Object.keys(guerreiroChefesManifesto).map((id) => [id, montarAnimacaoDoMonstro(id, guerreiroChefesManifesto as unknown as Record<string, EntradaDoManifesto>, '/images/guerreiro/chefes')]),
]);
