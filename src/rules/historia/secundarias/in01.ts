import type { CenaDaHistoria } from '../tipos';

/**
 * IN-01 — O Desaparecido de Namar (`SEC_INVESTIGACOES.md`, aprovado em 29/11/2026). Caps. VI–VII, nos Charcos de Namar.
 * Planta o princípio do nome antes do ritual do Cap. VIII: quem é chamado pelo nome responde ao nome. O pescador só
 * *ouve*; nada mostra o parasita.
 *
 * Propostas da implementação: ouvir a mulher sem pressa não dá tendência (a linha de Tendência da missão só lista
 * "chamado de volta", e o teto é +1 por eixo); chamar pelo nome de batismo funciona com 3 pistas ou mais (o Guardião
 * conhece a regra de Namar); segurá-lo à força é uma **luta na arena** (`namar_dragged`). Textos: **proposta, a
 * confirmar**.
 */

const CASA: CenaDaHistoria = {
  id: 'sec-in01-casa',
  titulo: 'A lanterna acesa',
  capitulo: 6,
  ponto: 'casa-do-pescador',
  missao: 'sec-in-01',
  fundo: 'pantano',
  telas: [
    { tipo: 'narracao', texto: 'Uma casa de palafita na borda norte dos charcos. Na porta, uma lanterna acesa em pleno dia. No varal, uma rede ainda molhada.' },
    { tipo: 'ramo', casos: [{ condicao: { vivo: 'bram', relacao: { npc: 'bram', minimo: 12 } }, ir: 'bram' }], senao: 'casa' },
    { rotulo: 'bram', tipo: 'fala', quem: 'bram', texto: '(apontando com o queixo) Ele acendia as lanternas do lado norte. Não voltou.' },
    {
      rotulo: 'casa',
      tipo: 'investigar',
      id: 'casa',
      texto: 'A casa.',
      minimo: 1,
      pontos: [
        { id: 'pes', rotulo: 'A lama', x: 30, y: 74, texto: 'Pegadas de pés descalços saem da casa em linha reta, para o norte. Não desviam de poça nenhuma.', efeitos: [{ tipo: 'somar', id: 'in01_clues', n: 1 }] },
        { id: 'cadela', rotulo: 'A cadela', x: 60, y: 70, texto: 'A cadela dele não seguiu as pegadas. Fica na soleira, de costas para a casa, rosnando baixo para o norte.' },
        { id: 'lanterna', rotulo: 'A lanterna', x: 80, y: 40, texto: 'A mulher troca o pavio todo dia. "Para ele achar o caminho."' },
      ],
    },
    { tipo: 'fala', quem: 'mulher-do-pescador', texto: 'Ele dormia de olhos abertos, {apelido:mulher-do-pescador}. Nas últimas noites, ria sozinho. Eu perguntava do quê, e ele dizia que alguém contava uma piada lá longe.' },
    {
      tipo: 'escolha',
      id: 'mulher',
      pergunta: 'Como você fala com ela?',
      opcoes: [
        { id: 'a', texto: 'Ouvir sem apressar.', efeitos: [{ tipo: 'somar', id: 'in01_clues', n: 1 }, { tipo: 'flag', id: 'in01_nickname', valor: true }, { tipo: 'relacao', npc: 'mulher-do-pescador', n: 1 }], ir: 'ouvir' },
        { id: 'b', texto: 'Perguntar do último dia.', ir: 'ultimo' },
        { id: 'c', texto: 'Pedir o caminho que ele tomou.', ir: 'caminho' },
      ],
    },
    { rotulo: 'ouvir', tipo: 'narracao', texto: 'Você senta no degrau e espera. Ela fala do casamento, da cadela, das lanternas. No fim, sem perceber, conta que o chamava de "Lontra", porque ele nadava antes de andar. Ninguém mais o chama assim.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'ultimo', tipo: 'fala', quem: 'mulher-do-pescador', texto: 'No último dia ele foi ao túmulo do pai. Disse que o velho tinha respondido. (aperta o avental) Ele sempre gostou de conversar com os mortos. Nunca tinha ouvido resposta.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'caminho', tipo: 'narracao', texto: 'Ela aponta para o norte, para o brejo. Depois cobre o rosto com as mãos e chora sem barulho.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'As pegadas seguem para o norte, até onde a lama vira água.' },
  ],
};

const LIMITE: CenaDaHistoria = {
  id: 'sec-in01-limite',
  titulo: 'O limite de Namar',
  capitulo: 6,
  ponto: 'casa-do-pescador',
  missao: 'sec-in-01',
  condicao: { vista: 'sec-in01-casa' },
  fundo: 'pantano',
  telas: [
    { tipo: 'narracao', texto: 'A trilha atravessa o brejo até o limite de Namar, onde as lanternas acabam.' },
    {
      tipo: 'investigar',
      id: 'trilha',
      texto: 'O brejo.',
      minimo: 1,
      pontos: [
        { id: 'agua', rotulo: 'A água', x: 40, y: 70, texto: 'A água está parada como vidro. Nem um peixe, nem um sapo. Até os mosquitos foram embora.', efeitos: [{ tipo: 'somar', id: 'in01_clues', n: 1 }] },
        { id: 'junco', rotulo: 'O junco', x: 72, y: 58, texto: 'O junco está todo deitado para o norte, como se um vento passasse só para um lado.' },
      ],
    },
    { tipo: 'ramo', casos: [{ condicao: { vivo: 'bram', relacao: { npc: 'bram', minimo: 12 } }, ir: 'regra' }], senao: 'pescador' },
    { rotulo: 'regra', tipo: 'fala', quem: 'bram', texto: 'Em Namar a gente tem uma regra, a chamada. Quem é chamado pelo nome responde ao nome. (pausa) Pelo nome certo.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'in01_clues', n: 1 }] },
    { rotulo: 'pescador', tipo: 'narracao', texto: 'O pescador está de pé na água, até o peito, de costas para você, olhando o norte. A boca se mexe. Ele está ouvindo alguma coisa.' },
    {
      rotulo: 'chamar',
      tipo: 'escolha',
      id: 'chamar',
      importante: true,
      pergunta: 'O pescador não ouve você chegar.',
      opcoes: [
        {
          id: 'a',
          texto: 'Chamá-lo pelo apelido que só a mulher usava.',
          trancada: { condicao: { flag: { id: 'in01_nickname' } }, razao: 'Você não sabe como ela o chamava.' },
          efeitos: [{ tipo: 'flag', id: 'namar_called', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }],
          ir: 'apelido',
        },
        { id: 'b', texto: 'Chamá-lo pelo nome de batismo.', ir: 'nome' },
        { id: 'c', texto: 'Segurá-lo à força.', ir: 'segurar' },
        { id: 'd', texto: 'Deixá-lo ir.', efeitos: [{ tipo: 'flag', id: 'namar_lost', valor: true }], ir: 'ir' },
      ],
    },
    { rotulo: 'apelido', tipo: 'fala', quem: 'guardiao', texto: 'Lontra.' },
    { tipo: 'narracao', texto: 'Ele vira o rosto devagar, como quem acorda num quarto estranho. Olha a água, olha você. "A Mirri... ela ainda me chama assim?" E começa a tremer de frio.' },
    { tipo: 'narracao', texto: 'Você o traz pela mão até a margem. A lanterna da casa ainda está acesa quando vocês chegam.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'nome', tipo: 'fala', quem: 'guardiao', texto: 'Hal Mossop.' },
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'in01_clues', minimo: 3 } }, ir: 'nome-volta' }], senao: 'nome-falha' },
    { rotulo: 'nome-volta', tipo: 'narracao', texto: 'Você chama de novo, firme, do jeito que se chama em Namar. Ele hesita. Na terceira vez, vira a cabeça, mas não o corpo. Você o puxa pelo braço enquanto ele ainda está virado, e ele vem.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'namar_called', valor: true }] },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'nome-falha', tipo: 'narracao', texto: 'Ele hesita. A cabeça inclina, como quem ouve dois chamados ao mesmo tempo. Depois volta a olhar o norte e dá mais um passo.' },
    {
      tipo: 'escolha',
      id: 'de-novo',
      pergunta: 'Ele não virou.',
      opcoes: [
        { id: 'a', texto: 'Segurá-lo à força.', ir: 'segurar' },
        { id: 'b', texto: 'Deixá-lo ir.', efeitos: [{ tipo: 'flag', id: 'namar_lost', valor: true }], ir: 'ir' },
      ],
    },
    { rotulo: 'segurar', tipo: 'narracao', texto: 'Você entra na água e o agarra pelos ombros. Ele se debate com uma força que não é dele, de olhos abertos, sem ver você.' },
    { tipo: 'luta', id: 'pescador', inimigo: 'pescador-chamado', texto: 'Ele luta para voltar à água.', vitoria: 'Você o segura pela cintura e não solta.', derrota: 'Ele te puxa para a água até o peito. Você quase solta. Quase.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'namar_dragged', valor: true }] },
    { tipo: 'narracao', texto: 'Você o arrasta até a margem, desacordado. Ele vai para casa vivo. Mas dorme cada vez mais, e acorda cada vez menos.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'ir', tipo: 'narracao', texto: 'Você fica parado. Ele anda para o norte, a água sobe até o pescoço, até a boca, e ele não para. Quando a névoa fecha, não há mais ninguém.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Em Namar, naquela noite, apagam uma lanterna do lado norte. Ou não apagam.' },
  ],
};

export const CENAS_DE_IN01: readonly CenaDaHistoria[] = [CASA, LIMITE];
