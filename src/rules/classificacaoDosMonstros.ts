import type { ClassificacaoDeMonstro } from '@/rules/maestrias';
import { mapaDeEntradas } from '@/lib/mapaSeguro';

/**
 * A classificação de cada criatura da Caçada nas 13 classificações do bestiário (as do Yuri, 23/10/2026; os ícones já existem
 * em `maestriasUi`). (proposta, a confirmar: o Yuri ainda não tinha dito quais criaturas ficam em cada uma.)
 * As subespécies seguem a criatura base. Espectros ganhou o Umbrakhaan (10★) e Amaldiçoados, o Aurelhion (11★).
 */
const POR_CLASSIFICACAO: Readonly<Record<ClassificacaoDeMonstro, readonly string[]>> = {
  necrofagos: ['esqueleto', 'esqueleto-flamejante', 'esqueleto-amaldicoado', 'pesthyr', 'pesthyr-carmesim', 'pesthyr-glacial'],
  espectros: ['nyxarael','umbrakhaan'], // 10★ (Grau II): o colosso feito de almas e sombras
  feras: [
    'morgaroth',
    'rato-da-floresta', 'rato-das-cinzas', 'rato-pestilento',
    'lobo-cinzento', 'lobo-gelido', 'lobo-carmesim',
    'urso-gigante', 'urso-glacial', 'urso-colerico',
    'vargheist', 'vargheist-vulcanico', 'vargheist-albino',
    'grizzharn', 'grizzharn-glacial', 'grizzharn-ancestral',
  ],
  amaldicoados: ['elythrael','aurelhion', 'ishvaleth'], // 11★ (Grau II): o campeão de luz corrompida
  hibridos: ['vargheist-alfa', 'vargheist-alfa-carmesim', 'vargheist-alfa-vulcanico'],
  insectoides: ['zhallurex','rhazkida', 'rhazkida-escarlate', 'rhazkida-cristalina', 'nhyssara', 'nythrakka', 'nythrakka-venenosa', 'nythrakka-fantasma', 'nythrakka-matriarca-do-casulo', 'matriarca-putrefata'],
  elementais: ['vhorgrim','drazhkar', 'drazhkar-de-obsidiana', 'drazhkar-sismico', 'kharvok', 'kharvok-de-obsidiana'],
  relictos: ['floragoth', 'floragoth-carmesim', 'floragoth-abissal', 'gravoskar', 'kragmoor'],
  ogroides: ['cryovarn', 'cryovarn-abissal', 'cryovarn-furioso'],
  draconideos: ['cryshanth', 'drazhkorath',
    'zaryth', 'zaryth-vulcanico', 'zaryth-abissal',
    'vorthak', 'vorthak-carmesim',
    'dravoryx', 'dravoryx-tempestuoso',
    'gravorn', 'gravorn-magmatico',
    'raizark', 'raizark-fulminante',
    'rathmorn', 'rathmorn-abissal',
    'zyrak', 'zyrak-carmesim',
    'dromvark', 'dromvark-devastador',
    'nythralis',
    'veyranthor',
    'seraphyel',
  ],
  vampiros: ['noctyrr', 'noctyrr-tempestuoso', 'noctyrr-abissal'],
  leviatas: ['thyrmakar','murdrax', 'murdrax-corrosivo', 'murdrax-de-basalto', 'abysskar', 'abysskar-abissal', 'thalassyr', 'thalassyr-abissal', 'urdumor', 'morthalak'],
  primordiais: ['vaelgrun', 'nershaga', 'ghorvazul', 'tharvok', 'dravakhar', 'oryndrak', 'reydras', 'valdrakhor', 'ozrakhael'],
};

export const CLASSIFICACAO_DO_MONSTRO: Readonly<Record<string, ClassificacaoDeMonstro>> = mapaDeEntradas(
  (Object.entries(POR_CLASSIFICACAO) as [ClassificacaoDeMonstro, readonly string[]][]).flatMap(([classificacao, ids]) => ids.map((id) => [id, classificacao]))
);
