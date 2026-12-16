import type { CenaDaHistoria } from '../tipos';

/**
 * PE-15 — O Barco Sem Bandeira (`SEC_PERSONAGEM_2.md`, aprovado em 29/11/2026). Nas duas rotas, dos Caps. IX a XI, em
 * Dornavel, o porto da costa sul (nome do SEC, proposta); Sölva viva e com relação 10 ou mais. Ela tira famílias de magos
 * das Ilhas e chama o Guardião de "o Calado". Recusar encerra a missão (`pe15_refused`). O mestre-de-porto (FIG-33) e a
 * criança marcada (SEC-8): distrair, subornar ou intervir de frente (`ingvar_notes`). Esconder a família em Namar (Laço
 * +1; elas aparecem na caravana do Cap. XII), na Estação (só até o Cap. IX) ou numa estrada sem rumo. Textos:
 * **proposta, a confirmar**.
 */

const DOCA: CenaDaHistoria = {
  id: 'sec-pe15-doca',
  titulo: 'Lua nova em Dornavel',
  capitulo: 9,
  ponto: 'doca-de-dornavel',
  missao: 'sec-pe-15',
  fundo: 'porto',
  telas: [
    { tipo: 'narracao', texto: 'Dornavel, lua nova. O farol está apagado. No fim da doca, uma mulher alta de casaco de marinheiro fuma um cachimbo sem acender.' },
    { tipo: 'fala', quem: 'solva', texto: 'Sölva Hartt. (não estende a mão) Você é {apelido:solva}. Me disseram que você fala pouco. Ótimo. (aponta o mar) Três famílias, num barco sem bandeira. Um mestre-de-porto que não gosta de magos. Você só precisa ficar parado onde ele olha.' },
    {
      tipo: 'escolha',
      id: 'pedido',
      pergunta: 'O pedido de Sölva.',
      opcoes: [
        { id: 'a', texto: 'Aceitar.', efeitos: [{ tipo: 'relacao', npc: 'solva', n: 2 }], ir: 'aceitar' },
        { id: 'b', texto: 'Perguntar por que ela faz isso.', efeitos: [{ tipo: 'relacao', npc: 'solva', n: 1 }], ir: 'porque' },
        { id: 'c', texto: 'Recusar.', efeitos: [{ tipo: 'flag', id: 'pe15_refused', valor: true }], ir: 'recusar' },
      ],
    },
    { rotulo: 'aceitar', tipo: 'fala', quem: 'solva', texto: '(guardando o cachimbo) Sem perguntas. Gosto disso. Volte amanhã, quando a maré virar.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'porque', tipo: 'fala', quem: 'solva', texto: '(depois de um tempo) Porque o povo das Ilhas não é um bloco. (bate no próprio peito) E eu sou a prova. (pausa) Amanhã, quando a maré virar.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'recusar', tipo: 'fala', quem: 'solva', texto: '(dando de ombros) Então você nunca esteve aqui, Calado. (vira as costas) Nem eu.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'O mar bate nas pedras da doca. Longe, uma vela sem bandeira espera a escuridão.' },
  ],
};

const NOITE: CenaDaHistoria = {
  id: 'sec-pe15-noite',
  titulo: 'O barco sem bandeira',
  capitulo: 9,
  ponto: 'doca-de-dornavel',
  missao: 'sec-pe-15',
  condicao: { vista: 'sec-pe15-doca', semFlag: 'pe15_refused' },
  fundo: 'porto',
  telas: [
    { tipo: 'narracao', texto: 'A maré vira. O barco encosta sem lanterna. Gente desce em silêncio: velhos, mulheres com trouxas, crianças de olhos grandes.' },
    { tipo: 'narracao', texto: 'O mestre-de-porto chega com um lampião e um livro. Ulric Brand. Ele olha cada rosto como quem confere uma carga.' },
    { tipo: 'fala', quem: 'mestre-de-porto', texto: '(parando diante de uma menina) Mostre as mãos. (a menina esconde uma delas) As duas, eu disse.' },
    { tipo: 'narracao', texto: 'A mão esquerda da menina tem uma marca escura, como uma queimadura de dentro para fora. Marca de quem usou magia cedo demais.' },
    {
      tipo: 'escolha',
      id: 'inspetor',
      importante: true,
      pergunta: 'O mestre-de-porto vai olhar a mão.',
      opcoes: [
        { id: 'a', texto: 'Puxar conversa e prender a atenção dele.', efeitos: [{ tipo: 'relacao', npc: 'solva', n: 1 }, { tipo: 'flag', id: 'solva_smuggle', valor: 'done' }], ir: 'distrair' },
        { id: 'b', texto: 'Subornar.', efeitos: [{ tipo: 'relacao', npc: 'solva', n: 1 }, { tipo: 'flag', id: 'solva_smuggle', valor: 'done' }], ir: 'subornar' },
        { id: 'c', texto: 'Dizer a ele quem você é.', efeitos: [{ tipo: 'relacao', npc: 'solva', n: -1 }, { tipo: 'flag', id: 'solva_smuggle', valor: 'seen' }, { tipo: 'flag', id: 'ingvar_notes', valor: true }], ir: 'frente' },
      ],
    },
    { rotulo: 'distrair', tipo: 'narracao', texto: 'Você pergunta do farol apagado. Ulric tem muito a dizer sobre o farol. Muito. Quando ele termina, o barco já está vazio.' },
    { tipo: 'fala', quem: 'mestre-de-porto', texto: '(fechando o livro, desconfiado) Eu lembro de rostos, {apelido:mestre-de-porto}. Do seu também.' },
    { tipo: 'ir', ir: 'esconder' },
    { rotulo: 'subornar', tipo: 'ramo', casos: [{ condicao: { relacao: { npc: 'piers', minimo: 10 } }, ir: 'piers' }], senao: 'bolso' },
    { rotulo: 'piers', tipo: 'narracao', texto: 'Uma bolsa com o selo de Piers, que ele mandou "para imprevistos", troca de mão. Ulric pesa, guarda e olha o mar.' },
    { tipo: 'ir', ir: 'esconder' },
    { rotulo: 'bolso', tipo: 'narracao', texto: 'Tudo o que vocês juntaram desde a serra, numa bolsa só. Ulric pesa, guarda e olha o mar.' },
    { tipo: 'ir', ir: 'esconder' },
    { rotulo: 'frente', tipo: 'narracao', texto: 'Você diz quem é: o Guardião de Velária. Ulric empalidece, fecha o livro e deixa passar. Atrás dele, dois estivadores e um escrivão ouvem tudo.' },
    { tipo: 'fala', quem: 'solva', texto: '(entre os dentes, sem olhar para você) Não era para ser visto, Calado.' },
    { rotulo: 'esconder', tipo: 'narracao', texto: 'Duas famílias têm parentes no Sul. A terceira, a da menina, não tem ninguém. Sölva olha para você.' },
    { tipo: 'fala', quem: 'crianca-marcada', texto: 'Lia. (escondendo a mão de novo) Eu não faço mais. Juro.' },
    {
      tipo: 'escolha',
      id: 'familia',
      pergunta: 'Para onde levar a família de Lia?',
      opcoes: [
        { id: 'a', texto: 'Para Namar. Nythara não persegue magos.', efeitos: [{ tipo: 'flag', id: 'mage_families_namar', valor: true }, { tipo: 'relacao', npc: 'bram', n: 1 }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'namar' },
        { id: 'b', texto: 'Para a Estação de Velária.', condicao: { capitulo: { maximo: 9 } }, efeitos: [{ tipo: 'relacao', npc: 'dunstan', n: -1 }], ir: 'estacao' },
        { id: 'c', texto: 'Pela estrada, para onde ela levar.', ir: 'estrada' },
      ],
    },
    { rotulo: 'namar', tipo: 'narracao', texto: 'Uma semana depois, Bram recebe a família na beira do lago sem perguntar nada. Acende uma lanterna nova para cada um deles.' },
    { tipo: 'ir', ir: 'despedida' },
    { rotulo: 'estacao', tipo: 'fala', quem: 'dunstan', texto: '(olhando a mão de Lia, depois o santuário) Aqui, não. (pausa longa) Tá. Por enquanto. Só por enquanto.' },
    { tipo: 'ir', ir: 'despedida' },
    { rotulo: 'estrada', tipo: 'narracao', texto: 'A família vai embora a pé, ao amanhecer, pela estrada da costa. Lia acena com a mão boa.' },
    { rotulo: 'despedida', tipo: 'narracao', texto: 'Quando você se vira para Sölva, ela já está no barco, de costas, soltando a amarra. Não espera obrigado. Nunca espera.' },
  ],
};

export const CENAS_DE_PE15: readonly CenaDaHistoria[] = [DOCA, NOITE];
