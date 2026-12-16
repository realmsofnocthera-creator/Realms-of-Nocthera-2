import type { CenaDaHistoria } from '../tipos';

/**
 * EX-08 — A Rota do Sal (`SEC_EXPLORACAO.md`, aprovado em 29/11/2026). Nas duas rotas, do Dia da Brasa ao fim do
 * Cap. XII, saindo de Eldraven, para quem tem a confiança de Piers (relação 10 ou mais). Os seis depósitos dos
 * contrabandistas de sal. Três descobertas (`ex08_found`): o livro de passagem, a última entrada (o nome de uma criança,
 * antes da invasão) e a família que mora num depósito. Seguir os seis (3 dias), os três mais perto ou ir direto ao mais
 * fundo (conta como 3 depósitos, **proposta**). Dividir o sal com a família (Laço +1), trazê-la na caravana (Laço +1) ou
 * levar tudo. Na caravana do Cap. XII, 3 depósitos ou mais = ninguém passa fome. Textos: **proposta, a confirmar**.
 */

const ROTA: CenaDaHistoria = {
  id: 'sec-ex08-rota',
  titulo: 'A Rota do Sal',
  capitulo: 10,
  ponto: 'rota-do-sal',
  missao: 'sec-ex-08',
  fundo: 'estrada',
  telas: [
    { tipo: 'fala', quem: 'piers', texto: '(baixinho, por cima da balança) Sal, {apelido:piers}. Antes do Império pôr taxa até no ar, a gente levava sal pelos morros. Seis depósitos. (pausa) Eu sei onde ficam. Você sabe o que vem por aí.' },
    { tipo: 'narracao', texto: 'Ele desenha o caminho num pedaço de couro com a ponta de um prego: seis cruzes, ligadas por uma trilha que evita todas as estradas.' },
    {
      tipo: 'escolha',
      id: 'caminho',
      pergunta: 'Quantos depósitos procurar?',
      opcoes: [
        { id: 'a', texto: 'Os seis. Três dias de trilha.', efeitos: [{ tipo: 'somar', id: 'salt_caches', n: 6 }], ir: 'seis' },
        { id: 'b', texto: 'Os três mais perto.', efeitos: [{ tipo: 'somar', id: 'salt_caches', n: 3 }], ir: 'tres' },
        { id: 'c', texto: 'Direto ao mais fundo, onde ninguém foi.', efeitos: [{ tipo: 'somar', id: 'salt_caches', n: 3 }], ir: 'fundo' },
      ],
    },
    { rotulo: 'seis', tipo: 'narracao', texto: 'Três dias de morro, de grota e de rio raso. Seis buracos na rocha, tampados com pedra chata. Em cada um, sacos de sal enrolados em couro engraxado, secos como no dia em que foram guardados.' },
    { tipo: 'ir', ir: 'livro' },
    { rotulo: 'tres', tipo: 'narracao', texto: 'Um dia e meio de trilha. Três buracos na rocha, tampados com pedra chata, e o sal seco dentro deles. Os outros três ficam no couro de Piers, para outra vez.' },
    { tipo: 'ir', ir: 'livro' },
    { rotulo: 'fundo', tipo: 'narracao', texto: 'Você atravessa a trilha inteira sem parar e desce à última cruz: uma gruta funda, com sal empilhado até o teto. O depósito grande. O de quem nunca voltou para buscar.' },
    { rotulo: 'livro', tipo: 'narracao', texto: 'No último depósito, num nicho na parede, um livro de capa de couro. Datas, pesos, nomes. Quem passou, quanto levou, para onde. Trinta anos de contrabando com letra caprichada.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'ex08_found', n: 1 }, { tipo: 'verbete', id: 'rota-do-sal' }] },
    { tipo: 'narracao', texto: 'A última entrada é de antes da invasão. Não tem peso nem destino. Só um nome, numa letra torta de criança: "Ivo, 7 anos. Eu também passei."' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'ex08_found', n: 1 }] },
    { tipo: 'narracao', texto: 'Na saída, uma fumaça fina. No depósito ao lado, uma família do Sul: um homem, uma mulher, dois meninos. Um deles se chama Ivo. Estão aqui desde o outono, comendo o sal com o que acham.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'ex08_found', n: 1 }] },
    {
      tipo: 'escolha',
      id: 'sal',
      importante: true,
      pergunta: 'O que fazer com o sal?',
      opcoes: [
        { id: 'a', texto: 'Dividir com a família e deixar o resto onde está.', efeitos: [{ tipo: 'flag', id: 'salt_shared', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'dividir' },
        { id: 'b', texto: 'Levar o sal e a família junto, na caravana.', efeitos: [{ tipo: 'flag', id: 'salt_caravan', valor: true }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'caravana' },
        { id: 'c', texto: 'Levar todo o sal para o Sul. Vão precisar.', efeitos: [{ tipo: 'flag', id: 'salt_taken', valor: true }], ir: 'levar' },
      ],
    },
    { rotulo: 'dividir', tipo: 'narracao', texto: 'Você separa metade para eles. O pai conta os sacos duas vezes e não diz nada. Ivo, sim: "Eu escrevi no livro. Agora você também está nele." Você escreve.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'caravana', tipo: 'narracao', texto: 'Os quatro carregam sacos com você até a estrada. Ivo vai na frente, apontando as pedras soltas como se a trilha fosse dele. E é.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'levar', tipo: 'narracao', texto: 'Você carrega tudo. A família olha da porta do depósito. A mulher diz: "Que chegue a quem precisa." Não é uma bênção. Também não é uma praga.' },
    { rotulo: 'fim', tipo: 'fala', quem: 'piers', expressao: 'feliz', texto: '(de volta a Eldraven, pesando um saco na mão) Sal da trilha velha. (sorri) Não conta para ninguém de onde veio, {apelido:piers}. Nem para mim.' },
  ],
};

export const CENAS_DE_EX08: readonly CenaDaHistoria[] = [ROTA];
