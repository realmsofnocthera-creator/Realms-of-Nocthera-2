import type { CenaDaHistoria } from '../tipos';

/**
 * PE-06 — Quem Conhece o Doente (`SEC_PERSONAGEM_1.md`, aprovado em 29/11/2026: a cura de Edran ganha três memórias, e
 * com duas o limiar de "Parceiro" cai para 20). Só Rota A, no Cap. VIII, antes do ritual (`c08-voz`), com Nerys ≥ 10.
 * Cada memória é uma cena curta em um lugar (a viúva em Salgueira, Wren na casa dos Hawkins, Dunstan no pátio da
 * Estação) e soma `edran_known`; a conversa final com Nerys conclui a missão. Eco no ritual do Cap. VIII. Textos:
 * **proposta, a confirmar**.
 */

const PEDIDO: CenaDaHistoria = {
  id: 'sec-pe06-pedido',
  titulo: 'O que ele faz quando ninguém olha',
  capitulo: 8,
  ponto: 'horta-de-nerys',
  missao: 'sec-pe-06',
  fundo: 'pantano',
  telas: [
    { tipo: 'narracao', texto: 'Nerys arranca ervas daninhas da horta com as mãos, sem luva. Não levanta quando você chega.' },
    { tipo: 'fala', quem: 'nerys', texto: 'A flor chama a coisa. A resina prende. Mas quem segura o doente aqui é a voz. E a voz só segura se vier de quem conhece ele de verdade.' },
    { tipo: 'fala', quem: 'nerys', texto: '(olha para você, enfim) Então me diga, {apelido:nerys}: o que Edran faz quando acha que ninguém está olhando?' },
    { tipo: 'narracao', texto: 'Você abre a boca e percebe que não sabe.' },
    { tipo: 'fala', quem: 'nerys', texto: 'Foi o que pensei. Vá descobrir. Três coisas, pelo menos. Pergunte a quem viu ele de perto: no povoado, na casa da menina, na Estação. Volte antes do ritual.' },
  ],
};

const VIUVA: CenaDaHistoria = {
  id: 'sec-pe06-viuva',
  titulo: 'A jarra',
  capitulo: 8,
  ponto: 'casa-da-viuva',
  missao: 'sec-pe-06',
  condicao: { vista: 'sec-pe06-pedido' },
  fundo: 'cozinha',
  telas: [
    { tipo: 'narracao', texto: 'Hedda Lark mora numa casa de dois cômodos na saída do povoado. O marido dela marchou com Edran no norte, há muitos anos, e não voltou.' },
    { tipo: 'fala', quem: 'viuva', texto: 'Ele manda metade da paga para mim. Todo mês, desde aquele inverno. Nunca falta. (vai até o armário) E eu nunca gastei um tostão.' },
    { tipo: 'narracao', texto: 'Ela põe na mesa uma jarra de barro, pesada, cheia de moedas até a boca.' },
    { tipo: 'fala', quem: 'viuva', texto: 'É para o terreno dele. Quando ele comprar, eu devolvo. Ele não sabe. Ia ficar bravo, aquele teimoso.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'flag', id: 'widow_jar', valor: true }, { tipo: 'somar', id: 'edran_known', n: 1 }] },
    {
      tipo: 'escolha',
      id: 'jarra',
      pergunta: 'A jarra está entre vocês na mesa.',
      opcoes: [
        { id: 'a', texto: 'Contar a Edran.', efeitos: [{ tipo: 'flag', id: 'edran_told_jar', valor: true }, { tipo: 'relacao', npc: 'edran', n: 2 }], ir: 'contar' },
        { id: 'b', texto: 'Guardar o segredo. A jarra é dela.', efeitos: [{ tipo: 'relacao', npc: 'viuva', n: 1 }], ir: 'guardar' },
        { id: 'c', texto: 'Pedir que ela mesma conte.', ir: 'ela' },
      ],
    },
    { rotulo: 'contar', tipo: 'narracao', texto: 'No leito, Edran escuta de testa franzida. Diz que ela é uma velha teimosa, que aquele dinheiro era para ela comer. Depois vira o rosto para a parede e chora sem barulho, o ombro tremendo.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'guardar', tipo: 'fala', quem: 'viuva', texto: '(guardando a jarra de volta) Obrigada. Um dia eu mesma entrego, com laço de fita e tudo.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'ela', tipo: 'fala', quem: 'viuva', expressao: 'feliz', texto: '(ri) Quando ele sarar. Doente, ele ia brigar comigo de deitado.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Uma memória: Edran paga, há anos, uma dívida que ninguém cobrou.' },
  ],
};

const WREN: CenaDaHistoria = {
  id: 'sec-pe06-wren',
  titulo: 'De volta ao começo',
  capitulo: 8,
  ponto: 'casa-dos-hawkins',
  missao: 'sec-pe-06',
  condicao: { vista: 'sec-pe06-pedido' },
  fundo: 'vila',
  telas: [
    { tipo: 'narracao', texto: 'Wren está sentada no degrau da porta, com o caderno no joelho.' },
    { tipo: 'fala', quem: 'wren', texto: 'O Edran? Ele me ensinou uma coisa. (vira a página, acha a anotação) "Se achar um rastro, tem que seguir de volta até o começo, pra nunca se perder." Ele disse que é a regra mais importante. Mais que a dos lobos.' },
    { tipo: 'fala', quem: 'wren', texto: '(baixinho) Ele ensina devagar. Como se tivesse medo de eu esquecer.' },
    { tipo: 'narracao', texto: 'Você só ouve. Ela já está desenhando outra coisa.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'edran_known', n: 1 }] },
  ],
};

const DUNSTAN: CenaDaHistoria = {
  id: 'sec-pe06-dunstan',
  titulo: 'Onze quilômetros',
  capitulo: 8,
  ponto: 'patio-da-estacao',
  missao: 'sec-pe-06',
  condicao: { vista: 'sec-pe06-pedido' },
  fundo: 'estacao',
  telas: [
    { tipo: 'narracao', texto: 'Dunstan conserta uma roda de carroça no pátio. Quando você pergunta de Edran, ele larga a ferramenta.' },
    { tipo: 'fala', quem: 'dunstan', texto: 'Uma noite, no norte. Um rapaz ferido, a perna aberta. Edran carregou ele nas costas por onze quilômetros, na neve.' },
    { tipo: 'fala', quem: 'dunstan', texto: 'No meio do caminho, o rapaz perguntou se ia viver. E Edran disse a verdade: "Você não passa da ponte." (pausa) E sentou com ele até o fim.' },
    { tipo: 'fala', quem: 'dunstan', texto: 'Disse a verdade e ficou. Isso é pior e melhor, {apelido:dunstan}. Pouca gente faz as duas coisas.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'somar', id: 'edran_known', n: 1 }] },
  ],
};

const NERYS: CenaDaHistoria = {
  id: 'sec-pe06-nerys',
  titulo: 'O que você sabe',
  capitulo: 8,
  ponto: 'horta-de-nerys',
  missao: 'sec-pe-06',
  condicao: { vista: 'sec-pe06-pedido', ou: [{ vista: 'sec-pe06-viuva' }, { vista: 'sec-pe06-wren' }, { vista: 'sec-pe06-dunstan' }] },
  fundo: 'pantano',
  telas: [
    { tipo: 'fala', quem: 'nerys', texto: 'E então?' },
    { tipo: 'ramo', casos: [{ condicao: { flag: { id: 'edran_known', minimo: 3 } }, ir: 'tres' }, { condicao: { flag: { id: 'edran_known', minimo: 2 } }, ir: 'duas' }], senao: 'uma' },
    { rotulo: 'tres', tipo: 'narracao', texto: 'Você conta da jarra, do rastro de volta ao começo, da ponte. Nerys para de arrancar ervas no meio da segunda história.' },
    { tipo: 'fala', quem: 'nerys', texto: '(devagar) Agora você conhece ele. Na hora, não chame só o nome. Chame o caminho de volta.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'duas', tipo: 'fala', quem: 'nerys', texto: 'Duas. (pensa) Já é mais do que a maioria sabe dos próprios irmãos. Vai ajudar.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'uma', tipo: 'fala', quem: 'nerys', texto: 'Uma. (suspira) Melhor que nada. Vai ter que bastar.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Ao longe, as lanternas do lago acendem uma a uma. Logo será a hora da flor.' },
  ],
};

export const CENAS_DE_PE06: readonly CenaDaHistoria[] = [PEDIDO, VIUVA, WREN, DUNSTAN, NERYS];
