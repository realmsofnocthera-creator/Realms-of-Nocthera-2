/**
 * Os textos dos bônus de conjunto Divino (Ficha, Armaduras e Forja), todos em código para a futura tradução. Os modelos usam {chave}
 * e são preenchidos com `textoDaFicha(modelo, valores)`.
 */
export const TEXTOS_DO_CONJUNTO = {
  titulo: 'Bônus de conjunto',
  /** O título na tela (em maiúsculas, a fonte do kit não desenha bem o acento circunflexo). */
  tituloVisivel: 'Conjunto Divino',
  conjunto: 'Conjunto {nome}',
  contagem: '{n}/{total}',
  contagemAria: '{n} de {total} peças do conjunto equipadas',
  pecasDoDegrau: '{n} peças',
  ativa: 'Ativa',
  faltam1: 'Falta 1 peça',
  faltamN: 'Faltam {n} peças',
  unica: 'Passiva única',
  marcaEquipada: '{peca}: equipada',
  marcaFalta: '{peca}: não equipada',
  completo: 'Conjunto completo: todos os bônus estão valendo.',
  proximo1: 'Próximo: {nome}, com mais 1 peça.',
  proximoN: 'Próximo: {nome}, com mais {n} peças.',
  regra: 'Conta só peças do mesmo conjunto: as 5 de armadura e a arma Divina de {nome}.',
  /** A Ficha, sem nenhuma peça Divina equipada. */
  semConjunto: 'Equipe peças Divinas de um mesmo conjunto para ligar os bônus de conjunto.',
  /** Nos painéis de peça e de arma. */
  vocePossui: 'Equipadas: {n}/{total}',
} as const;
