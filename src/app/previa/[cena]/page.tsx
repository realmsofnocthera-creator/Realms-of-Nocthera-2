import { CHEFES_DA_TORRE_INVERTIDA } from '@/rules/chefesDaTorreInvertida';
import { montarMonstroDaTorreInvertida } from '@/game/torreInvertida';
import { notFound } from 'next/navigation';
import { Previa } from '@/components/previa/Previa';
import { resolverCombate, type Combatente } from '@/game/combat';
import { MONSTROS_CACADA } from '@/rules/cacada';
import { monstroDoDragao } from '@/game/cacadaDosDragoes';
import { ehDragao, ehEstrelaDoDragao } from '@/rules/cacadaDosDragoes';
import { guardiaoDoLabirinto } from '@/game/labirinto';
import { GUARDIAO } from '@/rules/labirinto';
import { historiaDaPrevia } from '@/game/historia/roteiroDeTeste';
import { inimigoDaHistoria } from '@/game/historia/luta';
import { montarChefeMundial } from '@/rules/chefeMundial';

/**
 * Prévia das telas para tirar print (scripts/previa/capturar.cjs): renderiza a tela de verdade com um personagem de teste, sem login.
 * Só existe em desenvolvimento: em produção a rota devolve 404.
 */
export default async function PaginaDePrevia({ params, searchParams }: { params: Promise<{ cena: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  if (process.env.NODE_ENV === 'production') notFound();
  const { cena } = await params;
  const opcoes = await searchParams;
  // a luta de verdade (o motor puro) de um herói de teste contra o monstro pedido: ?monstro=<id>, para ver a arte animada no combate
  // os Guardiões do Labirinto também: ?monstro=besta-das-raizes ou viuva-alada (a luta usa o mapa do Labirinto)
  const guardiao = (['normal', 'infernal'] as const).find((d) => GUARDIAO[d].id === opcoes.monstro);
  // os dragões: ?monstro=dragao&dragao=kaldrun|devorador-de-essencia&e=6..12
  const estrelaDoDragao = Number(opcoes.e ?? 12);
  const dragaoDaLuta = opcoes.monstro === 'dragao' && ehDragao(opcoes.dragao) && ehEstrelaDoDragao(estrelaDoDragao) ? monstroDoDragao(opcoes.dragao, estrelaDoDragao) : undefined;
  // a luta do Chefe Mundial: ?dia=AAAA-MM-DD (o chefe do dia) e fraco=1 (um herói que cai em poucas rodadas, para ver a tela de morte)
  const chefeMundial = cena === 'chefe-mundial-luta' ? montarChefeMundial(opcoes.dia ?? '2026-12-20') : undefined;
  const monstro = chefeMundial ? chefeMundial : cena !== 'luta' ? undefined : dragaoDaLuta ? dragaoDaLuta : guardiao ? guardiaoDoLabirinto(guardiao) : (CHEFES_DA_TORRE_INVERTIDA.some((m) => m.id === opcoes.monstro) ? montarMonstroDaTorreInvertida((CHEFES_DA_TORRE_INVERTIDA.findIndex((m) => m.id === opcoes.monstro) + 1) * 10) : MONSTROS_CACADA.find((m) => m.id === (opcoes.monstro ?? 'kragmoor')));
  if (cena === 'luta' && !monstro) notFound();
  const heroiDeTeste: Combatente | null = monstro
    ? chefeMundial && opcoes.fraco
      ? { nome: 'Aria', hp: 900, hpMax: 900, sobreescudo: 0, classeId: 'cavaleiro', racaId: 'humano', nivel: 50, atributos: { vigor: 20, sorte: 5, forca: 60, vitalidade: 20, arcano: 0, inteligencia: 0, agilidade: 10 } }
      : { nome: 'Aria', hp: 60000, hpMax: 60000, sobreescudo: 0, classeId: 'cavaleiro', racaId: 'humano', nivel: 50, atributos: { vigor: 300, sorte: 20, forca: 900, vitalidade: 300, arcano: 0, inteligencia: 0, agilidade: 60 },
        // ?runas=1: com runas equipadas (Escudo, Perfurante, Barreira, Renascimento, Grito), para ver o efeito na luta
        ...(opcoes.runas ? { equipamento: { bonusDanoFisicoPercentual: 0, bonusDanoMagicoPercentual: 0, bonusChanceCriticoPontos: 0, bonusChanceEfeitosPontos: 0, statusArma: [], elementosArma: [], sobreescudoMaximo: 20000, habilidadesArmadura: { 'runa:escudo': 4, 'runa:perfurante': 8, 'runa:barreira': 8, 'runa:renasc': 8, 'runa:grito': 12 } } } : {}) }
    : null;
  const luta = monstro && heroiDeTeste ? { resultado: resolverCombate(heroiDeTeste, monstro, 7), monstro } : undefined;
  // o modo História: o estado vem de um caminho fixo pelo Cap. IV, calculado aqui no servidor
  const historia = cena === 'historia' ? historiaDaPrevia(opcoes) : undefined;
  // uma luta da história pendente: resolvida com um herói de teste do nível 30 (a Previa põe o personagem de teste)
  const ultimo = historia?.tela.tipo === 'cena' ? historia.tela.cena.passos[historia.tela.cena.passos.length - 1] : undefined;
  if (ultimo?.tipo === 'luta' && !ultimo.combate) {
    const heroi: Combatente = { nome: 'Aria', hp: 9000, hpMax: 9000, sobreescudo: 0, classeId: 'cavaleiro', racaId: 'humano', nivel: 30, atributos: { vigor: 120, sorte: 10, forca: 260, vitalidade: 120, arcano: 0, inteligencia: 0, agilidade: 30 } };
    const monstroDaHistoria = inimigoDaHistoria(ultimo.inimigo, 30);
    ultimo.combate = { resultado: resolverCombate(heroi, monstroDaHistoria, 7), monstro: monstroDaHistoria, hpInicial: heroi.hpMax, personagem: null as never };
  }
  return <Previa cena={cena} opcoes={opcoes} luta={luta} historia={historia} />;
}
