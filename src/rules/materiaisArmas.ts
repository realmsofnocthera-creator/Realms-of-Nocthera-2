import type { RaridadeMaterial } from './raridades';
import { mapaDeEntradas } from '@/lib/mapaSeguro';

/**
 * Materiais de mundo das armas (aprovados pelo Yuri em 12/10/2026): 35, 7 por raridade.
 * Ossos, minérios e plantas vêm da Expedição (até o Épico) e dos monstros da Caçada (todas as raridades, desde 14/12/2026).
 * Os materiais dos monstros e das subespécies ficam em `materiais.ts`.
 */
export type TipoMaterialMundo = 'osso' | 'minerio' | 'planta' | 'diverso';

/** Os de mundo também têm a raridade Mítica (a dos itens Míticos do Grau II). */
export type RaridadeMundo = RaridadeMaterial | 'mitico';

export interface MaterialMundo {
  id: string;
  nome: string;
  raridade: RaridadeMundo;
  tipo: TipoMaterialMundo;
}

/** Ossos, minérios e plantas vêm do mundo; os diversos caem de qualquer monstro da raridade (1% por vitória, um dos dois). */
export const MATERIAIS_MUNDO: readonly MaterialMundo[] = [
  { id: 'mundo-osso-bruto', nome: 'Osso Bruto', raridade: 'comum', tipo: 'osso' },
  { id: 'mundo-presa-gasta', nome: 'Presa Gasta', raridade: 'comum', tipo: 'osso' },
  { id: 'mundo-minerio-de-ferro-bruto', nome: 'Minério de Ferro Bruto', raridade: 'comum', tipo: 'minerio' },
  { id: 'mundo-minerio-de-cobre', nome: 'Minério de Cobre', raridade: 'comum', tipo: 'minerio' },
  { id: 'mundo-fibra-silvestre', nome: 'Fibra Silvestre', raridade: 'comum', tipo: 'planta' },
  { id: 'mundo-couro-grosseiro', nome: 'Couro Grosseiro', raridade: 'comum', tipo: 'diverso' },
  { id: 'mundo-garra-rachada', nome: 'Garra Rachada', raridade: 'comum', tipo: 'diverso' },
  { id: 'mundo-osso-reforcado', nome: 'Osso Reforçado', raridade: 'raro', tipo: 'osso' },
  { id: 'mundo-presa-dentada', nome: 'Presa Dentada', raridade: 'raro', tipo: 'osso' },
  { id: 'mundo-minerio-de-prata', nome: 'Minério de Prata', raridade: 'raro', tipo: 'minerio' },
  { id: 'mundo-cristal-bruto', nome: 'Cristal Bruto', raridade: 'raro', tipo: 'minerio' },
  { id: 'mundo-raiz-medicinal', nome: 'Raiz Medicinal', raridade: 'raro', tipo: 'planta' },
  { id: 'mundo-glandula-venenosa', nome: 'Glândula Venenosa', raridade: 'raro', tipo: 'diverso' },
  { id: 'mundo-escama-resistente', nome: 'Escama Resistente', raridade: 'raro', tipo: 'diverso' },
  { id: 'mundo-osso-ancestral', nome: 'Osso Ancestral', raridade: 'muitoRaro', tipo: 'osso' },
  { id: 'mundo-presa-draconica', nome: 'Presa Dracônica', raridade: 'muitoRaro', tipo: 'osso' },
  { id: 'mundo-minerio-de-sangue', nome: 'Minério de Sangue', raridade: 'muitoRaro', tipo: 'minerio' },
  { id: 'mundo-cristal-arcano', nome: 'Cristal Arcano', raridade: 'muitoRaro', tipo: 'minerio' },
  { id: 'mundo-raiz-ancestral', nome: 'Raiz Ancestral', raridade: 'muitoRaro', tipo: 'planta' },
  { id: 'mundo-coracao-de-serpe', nome: 'Coração de Serpe', raridade: 'muitoRaro', tipo: 'diverso' },
  { id: 'mundo-nucleo-elemental', nome: 'Núcleo Elemental', raridade: 'muitoRaro', tipo: 'diverso' },
  { id: 'mundo-osso-de-colosso', nome: 'Osso de Colosso', raridade: 'epico', tipo: 'osso' },
  { id: 'mundo-chifre-de-dragao', nome: 'Chifre de Dragão', raridade: 'epico', tipo: 'osso' },
  { id: 'mundo-minerio-de-mithril', nome: 'Minério de Mithril', raridade: 'epico', tipo: 'minerio' },
  { id: 'mundo-geodo-primordial', nome: 'Geodo Primordial', raridade: 'epico', tipo: 'minerio' },
  { id: 'mundo-flor-celestial', nome: 'Flor Celestial', raridade: 'epico', tipo: 'planta' },
  { id: 'mundo-coracao-de-dragao', nome: 'Coração de Dragão', raridade: 'epico', tipo: 'diverso' },
  { id: 'mundo-gema-de-monstro', nome: 'Gema de Monstro', raridade: 'epico', tipo: 'diverso' },
  { id: 'mundo-osso-de-dragao-anciao', nome: 'Osso de Dragão Ancião', raridade: 'lendario', tipo: 'osso' },
  { id: 'mundo-chifre-do-soberano', nome: 'Chifre do Soberano', raridade: 'lendario', tipo: 'osso' },
  { id: 'mundo-minerio-estelar', nome: 'Minério Estelar', raridade: 'lendario', tipo: 'minerio' },
  { id: 'mundo-cristal-do-vazio', nome: 'Cristal do Vazio', raridade: 'lendario', tipo: 'minerio' },
  { id: 'mundo-raiz-da-arvore-mundial', nome: 'Raiz da Árvore Mundial', raridade: 'lendario', tipo: 'planta' },
  { id: 'mundo-gema-de-dragao', nome: 'Gema de Dragão', raridade: 'lendario', tipo: 'diverso' },
  { id: 'mundo-essencia-primordial', nome: 'Essência Primordial', raridade: 'lendario', tipo: 'diverso' },
  // Grau II (01/12/2026): materiais de mundo Míticos (itens Míticos 10★ e 11★) e Divinos (itens Divinos 12★). Todos caem dos monstros da Caçada (decidido pelo Yuri em
  // 14/12/2026): os Míticos dos 10★ e 11★, os Divinos dos 12★ (ver `sortearMateriaisDeMundo` em `game/cacada.ts`). Chances: proposta, a confirmar.
  { id: 'mundo-osso-do-primeiro-colosso', nome: 'Osso do Primeiro Colosso', raridade: 'mitico', tipo: 'osso' },
  { id: 'mundo-presa-do-abismo-profundo', nome: 'Presa do Abismo Profundo', raridade: 'mitico', tipo: 'osso' },
  { id: 'mundo-minerio-de-adamante', nome: 'Minério de Adamante', raridade: 'mitico', tipo: 'minerio' },
  { id: 'mundo-cristal-das-raizes-primordiais', nome: 'Cristal das Raízes Primordiais', raridade: 'mitico', tipo: 'minerio' },
  { id: 'mundo-seiva-de-yggdrasil', nome: 'Seiva de Yggdrasil', raridade: 'mitico', tipo: 'planta' },
  { id: 'mundo-coracao-do-vazio', nome: 'Coração do Vazio', raridade: 'mitico', tipo: 'diverso' },
  { id: 'mundo-essencia-do-abismo', nome: 'Essência do Abismo', raridade: 'mitico', tipo: 'diverso' },
  { id: 'mundo-osso-de-deus-caido', nome: 'Osso de Deus Caído', raridade: 'divino', tipo: 'osso' },
  { id: 'mundo-chifre-celeste', nome: 'Chifre Celeste', raridade: 'divino', tipo: 'osso' },
  { id: 'mundo-minerio-divino', nome: 'Minério Divino', raridade: 'divino', tipo: 'minerio' },
  { id: 'mundo-cristal-do-ultimo-ceu', nome: 'Cristal do Último Céu', raridade: 'divino', tipo: 'minerio' },
  { id: 'mundo-flor-do-ultimo-sol', nome: 'Flor do Último Sol', raridade: 'divino', tipo: 'planta' },
  { id: 'mundo-gema-divina', nome: 'Gema Divina', raridade: 'divino', tipo: 'diverso' },
  { id: 'mundo-essencia-celestial', nome: 'Essência Celestial', raridade: 'divino', tipo: 'diverso' },
];

export const MATERIAIS_MUNDO_MAP: Readonly<Record<string, MaterialMundo>> = mapaDeEntradas(
  MATERIAIS_MUNDO.map((m) => [m.id, m])
);
