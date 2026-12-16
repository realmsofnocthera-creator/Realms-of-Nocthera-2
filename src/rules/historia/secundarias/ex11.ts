import type { CenaDaHistoria } from '../tipos';

/**
 * EX-11 — A Fonte Que Não Congela (`SEC_EXPLORACAO.md`, aprovado). Nas duas rotas e em qualquer estrada, nos Caps.
 * XIII e XIV, até o Anel (`c14-anel`). Uma nascente quente onde o zumbido da Chamada cessa; à noite, o Guardião ouve
 * em sonho as vozes que lhe deram um nome, e de manhã há um nome novo riscado na pedra. Descobertas `ex11_found`
 * (0 a 3). Dormir ao lado da nascente (`fount_rested`, Laço +1), beber e seguir (`fount_drunk`) ou passar. Eco no
 * Anel: quem dormiu responde com mais firmeza. A vantagem é emocional, não numérica. Textos: **proposta, a confirmar**.
 */

const FONTE: CenaDaHistoria = {
  id: 'sec-ex11-fonte',
  titulo: 'A Fonte Que Não Congela',
  capitulo: 13,
  ponto: 'fonte-quente',
  missao: 'sec-ex-11',
  fundo: 'fonte',
  telas: [
    { tipo: 'fala', quem: 'vesemir', texto: 'Há uma água que não congela, a um dia do Anel. Os vigias a evitam. (dá de ombros) Eu nunca soube por quê.' },
    { tipo: 'narracao', texto: 'A trilha é só gelo e pedra nua. O vento corta o rosto de lado.' },
    {
      tipo: 'escolha',
      id: 'trilha',
      pergunta: 'Como achar a água?',
      opcoes: [
        { id: 'a', texto: 'Seguir o vapor que sobe entre as pedras.', ir: 'vapor' },
        { id: 'b', texto: 'Seguir o som da água.', ir: 'som' },
        { id: 'c', texto: 'Pedir a Orruveth que mostre.', condicao: { flag: { id: 'caminho', igual: 'dragoes' } }, efeitos: [{ tipo: 'relacao', npc: 'orruveth', n: 1 }], ir: 'vigia' },
      ],
    },
    { rotulo: 'vapor', tipo: 'narracao', texto: 'Um fio branco sobe reto, sem vento, de uma fenda. Você o segue até ele virar uma nuvem baixa, morna.' },
    { tipo: 'ir', ir: 'nascente' },
    { rotulo: 'som', tipo: 'narracao', texto: 'No meio do silêncio da neve, um barulho de água corrente, impossível. Você anda de olhos fechados até ele.' },
    { tipo: 'ir', ir: 'nascente' },
    { rotulo: 'vigia', tipo: 'fala', quem: 'orruveth', texto: '(sem vontade) Por ali. A gente não chega perto. Ali ninguém é chamado, e um vigia precisa ouvir.' },
    { rotulo: 'nascente', tipo: 'narracao', texto: 'Uma bacia de pedra redonda, cheia de água clara que fumega. Nenhum gelo nas bordas. Nenhum vento.' },
    { tipo: 'narracao', texto: 'E o zumbido para. O zumbido da Chamada, que você nem percebia mais, de tão constante, simplesmente para.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'ex11_found', n: 1 }, { tipo: 'verbete', id: 'fonte-que-nao-congela' }] },
    { tipo: 'narracao', texto: 'A caravana faz fogo à beira da bacia. Ninguém fala muito. Um a um, dormem.' },
    { tipo: 'narracao', texto: 'Você sonha com vozes. Uma de cada vez, cada uma dizendo o nome que lhe deu.' },
    { tipo: 'narracao', texto: '"{apelido:edran}." "{apelido:lysenne}." "{apelido:nerys}." "{apelido:thalvar}." E, por último, baixinho, "{apelido:wren}."' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'ex11_found', n: 1 }] },
    { tipo: 'narracao', texto: 'De manhã, na pedra da borda, um nome que não estava lá ontem. Riscado fundo, com a ponta de alguma coisa. Sem assinatura. Ninguém da caravana diz que foi.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'ex11_found', n: 1 }] },
    {
      tipo: 'escolha',
      id: 'fonte',
      importante: true,
      pergunta: 'O Anel fica a um dia daqui.',
      opcoes: [
        { id: 'a', texto: 'Dormir mais uma noite ao lado da nascente.', efeitos: [{ tipo: 'flag', id: 'fount_rested', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'dormir' },
        { id: 'b', texto: 'Beber da água e seguir já.', efeitos: [{ tipo: 'flag', id: 'fount_drunk', valor: true }], ir: 'beber' },
        { id: 'c', texto: 'Passar sem parar, com pressa.', ir: 'passar' },
      ],
    },
    { rotulo: 'dormir', tipo: 'narracao', texto: 'Mais uma noite. Mais uma vez as vozes, e desta vez você responde a cada uma, em sonho. De manhã, o grupo acorda firme, como quem sabe o próprio nome.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'beber', tipo: 'narracao', texto: 'A água é morna e tem gosto de ferro. Você bebe, enche o cantil e segue. Fica acordado a noite inteira, sem sono nenhum. O sono vai cobrar depois.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'passar', tipo: 'narracao', texto: 'Não há tempo. Você olha a água uma última vez e retoma a trilha.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Cem passos acima, o zumbido volta. Mais alto do que antes.' },
  ],
};

export const CENAS_DE_EX11: readonly CenaDaHistoria[] = [FONTE];
