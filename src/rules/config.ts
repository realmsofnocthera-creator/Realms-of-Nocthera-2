import { Attributes } from './attributes';

export const GAME_CONFIG = {
  NIVEL_MAXIMO_GRAU_1: 30,
  PONTOS_INICIAIS: 10,
  PONTOS_POR_NIVEL: 3,
  VALOR_BASE_ATRIBUTOS: {
    vigor: 2,
    sorte: 2,
    forca: 0,
    vitalidade: 0,
    arcano: 0,
    inteligencia: 0,
    agilidade: 0,
  } as const satisfies Attributes,
  OURO_PERDIDO_MORTE: 50,
  DANO_MINIMO: 1,
  MAXIMO_ATAQUES_POR_TURNO: 2,
  // Balanceamento 2.2: o ataque extra por Agilidade é uma chance, não um corte seco. chance = (AGI atacante − AGI defensor) / (soma), no máximo isto
  // (com o dobro de Agilidade a chance é 33%; com o triplo ou mais, 40%). PROVISÓRIO até a validação final.
  CHANCE_ATAQUE_EXTRA_AGILIDADE_MAXIMA: 0.4,
  // O buff Sincronismo soma isto (pontos percentuais) à chance (antes baixava o limite de 2x para 1,5x). A definir com o Game Design.
  BONUS_SINCRONISMO_CHANCE_ATAQUE_EXTRA: 0.1,
  // Regra 1.2.2: reduções de dano recebido somadas nunca passam deste teto (só Imortalidade Breve zera o dano)
  TETO_REDUCAO_DANO_PERCENTUAL: 80,
  // Roadmap 1.3: tipo do golpe contra o corpo do alvo (fraqueza +25%, resistência −25%)
  MODIFICADOR_TIPO_DANO_PERCENTUAL: 25,
  // Marca (catálogo 1.2): +3% de dano por marca, no máximo +15%; dura até o fim da luta
  // Milagre Divino (Profeta nível 30): +15% de dano e de defesa por 2 rodadas depois de usar
  MILAGRE_DIVINO_BONUS_PERCENTUAL: 15,
  MILAGRE_DIVINO_BONUS_RODADAS: 2,
  MARCA_BONUS_POR_MARCA_PERCENTUAL: 3,
  MARCA_BONUS_MAXIMO_PERCENTUAL: 15,
  HP_POR_PONTO_VIGOR: 5,
  // Sorte: crítico (dobra o dano depois da defesa) e chance de drop
  CHANCE_CRITICO_BASE_PERCENTUAL: 2,
  CHANCE_CRITICO_POR_PONTO_SORTE: 0.1,
  MULTIPLICADOR_CRITICO: 2,
  CHANCE_DROP_POR_PONTO_SORTE: 0.1,
  // Contrapeso (catálogo 1.2): redução de dano recebido com HP cheio, caindo em linha reta até 0% com HP zerado
  CONTRAPESO_REDUCAO_MAXIMA_PERCENTUAL: 15,
  // Habilidades raciais ativas: sem custo, só recarga
  RECARGA_HABILIDADE_RACIAL_RODADAS: 8,
  // As habilidades raciais ativas disparam sozinhas quando o HP de quem as tem fica abaixo deste valor (% do máximo)
  LIMITE_HP_RACIAL_PERCENTUAL: 50,
  SOBREESCUDO_POR_PONTO_VITALIDADE: 2,
  CUSTO_RESET_ATRIBUTOS_DIAMANTES: 100,
  SUBCLASSE_NIVEL_MINIMO: 20,
  SUBCLASSE_CUSTO_RESET_DIAMANTES: 100,
  SUBCLASSE_BONUS_TOTAL_PONTOS: 40,
  SUBCLASSE_TIER_MAX: 4,
  // Monstro Enfurecido (Caçada): abaixo deste % de HP, ganha este % de dano (soma no grupo da regra 1.2.2)
  ENFURECIDO_LIMIAR_HP_PERCENTUAL: 50,
  ENFURECIDO_BONUS_DANO_PERCENTUAL: 20,
  // Todo monstro começa a luta com Sobreescudo igual a este % do HP dele (decidido pelo Yuri em 13/10/2026)
  SOBREESCUDO_MONSTRO_PERCENTUAL_HP: 10,
  // Caçada: XP cheio até o nível mínimo da estrela + 3; depois cai 25% por nível até o piso
  CACADA_XP_NIVEIS_CHEIOS: 3,
  CACADA_XP_QUEDA_POR_NIVEL_PERCENTUAL: 25,
  // Piso do XP da Caçada: a luta vencida nunca paga menos que 25% do XP dela (e pelo menos 1). Antes zerava 4 níveis depois
  // e o jogador via "0 XP" (BAL-03, ciclo de testes de 09/12/2026). Proposta, a confirmar pelo Yuri.
  CACADA_XP_PISO_PERCENTUAL: 25,
} as const;
