import type { CenaDaHistoria } from '../tipos';

/**
 * HC-02 — A Matilha Muda (`SEC_CONTRATOS.md`, aprovado em 29/11/2026). Nas duas rotas, do regresso da serra ao fim do
 * Cap. IX, no redil de Trigalva. Duas pistas (`hc02_clues`): os rastros retos e as ovelhas que não são comidas. De noite,
 * os lobos olham para o norte. Matar o líder (luta na arena), guardar o redil ou seguir a matilha; as duas últimas somam
 * em `eco_spared`, e seguir dá Saber +1 na Rota A. Nerys ou Vesemir comentam no conselho do Cap. IX. Textos:
 * **proposta, a confirmar**.
 */

const PASTOR: CenaDaHistoria = {
  id: 'sec-hc02-pastor',
  titulo: 'O redil',
  capitulo: 8,
  ponto: 'redil-de-trigalva',
  missao: 'sec-hc-02',
  fundo: 'campo',
  telas: [
    { tipo: 'narracao', texto: 'Um redil de pedra solta na saída de Trigalva. Faltam onze ovelhas, contadas a giz numa tábua.' },
    { tipo: 'fala', quem: 'pastor', texto: 'Ned Furrow. (estende a mão calejada) Lobo, {apelido:pastor}. Uma ovelha por noite. Trinta coroas pela matilha. (baixa a voz) E eles não uivam. Lobo que não uiva não é lobo direito.' },
    {
      tipo: 'investigar',
      id: 'redil',
      texto: 'O redil.',
      minimo: 2,
      pontos: [
        { id: 'rastros', rotulo: 'Os rastros', x: 30, y: 70, texto: 'Pegadas de lobo, muitas. Mas em linha reta, sem voltas, sem farejar. Bicho caçando anda em zigue-zague. Estes andavam como quem sabe aonde vai.', efeitos: [{ tipo: 'somar', id: 'hc02_clues', n: 1 }] },
        { id: 'cerca', rotulo: 'A cerca', x: 56, y: 50, texto: 'Nenhum sangue nas pedras. Nenhum pelo de ovelha preso nos espinhos. A cerca está inteira.' },
        { id: 'ovelha', rotulo: 'O morro', x: 78, y: 30, texto: 'Do outro lado do morro, uma das ovelhas sumidas pasta tranquila, sem um arranhão. Os lobos não comem o que levam. Só levam embora.', efeitos: [{ tipo: 'somar', id: 'hc02_clues', n: 1 }, { tipo: 'verbete', id: 'matilha-muda' }] },
      ],
    },
    {
      tipo: 'escolha',
      id: 'antes',
      pergunta: 'Antes da noite.',
      opcoes: [
        { id: 'a', texto: 'Contar ao pastor o que achou.', efeitos: [{ tipo: 'relacao', npc: 'pastor', n: 1 }], ir: 'pastor' },
        { id: 'b', texto: 'Escrever a Nerys.', condicao: { vivo: 'nerys' }, efeitos: [{ tipo: 'relacao', npc: 'nerys', n: 1 }], ir: 'nerys' },
        { id: 'c', texto: 'Perguntar a Vesemir.', condicao: { vivo: 'vesemir' }, efeitos: [{ tipo: 'relacao', npc: 'vesemir', n: 1 }], ir: 'vesemir' },
      ],
    },
    { rotulo: 'pastor', tipo: 'fala', quem: 'pastor', texto: '(coçando a nuca) Vivas? (olha o morro) Então por que eu ainda perco ovelha? Viva longe é igual a morta, para quem cuida.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'nerys', tipo: 'narracao', texto: 'A resposta de Nerys chega no fim da tarde, num bilhete curto: "Os bichos do pântano também andam assim. Não mate antes de ver para onde olham."' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'vesemir', tipo: 'fala', quem: 'vesemir', texto: '(lendo os rastros que você desenhou) Em linha reta. (fecha o papel) Já vi isso. Na trilha dos herbívoros, antes de tudo começar.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'O sol baixa. O pastor fecha o redil com uma corda, sabendo que não adianta.' },
  ],
};

const NOITE: CenaDaHistoria = {
  id: 'sec-hc02-noite',
  titulo: 'Os lobos que olham o norte',
  capitulo: 8,
  ponto: 'redil-de-trigalva',
  missao: 'sec-hc-02',
  condicao: { vista: 'sec-hc02-pastor' },
  fundo: 'campo',
  telas: [
    { tipo: 'narracao', texto: 'Meia-noite. A matilha chega sem um som: sete lobos magros, em fila. Um mais velho na frente, com o focinho branco.' },
    { tipo: 'narracao', texto: 'Eles param no alto do morro. Não olham o redil. Não olham você. Olham todos para o norte, parados, as orelhas em pé, como quem escuta uma voz longe.' },
    { tipo: 'narracao', texto: 'Depois, o velho desce, empurra uma ovelha com o focinho, sem morder, e a leva devagar morro acima. Para o norte.' },
    {
      tipo: 'escolha',
      id: 'matilha',
      importante: true,
      pergunta: 'O que fazer com a matilha?',
      opcoes: [
        { id: 'a', texto: 'Matar o líder. Sem ele, a matilha se espalha.', efeitos: [{ tipo: 'flag', id: 'wolves_killed', valor: true }], ir: 'matar' },
        { id: 'b', texto: 'Guardar o redil até a matilha desistir.', efeitos: [{ tipo: 'flag', id: 'wolves_guarded', valor: true }, { tipo: 'somar', id: 'eco_spared', n: 1 }, { tipo: 'relacao', npc: 'pastor', n: 1 }], ir: 'guardar' },
        { id: 'c', texto: 'Seguir a matilha.', efeitos: [{ tipo: 'flag', id: 'wolves_followed', valor: true }, { tipo: 'somar', id: 'eco_spared', n: 1 }], ir: 'seguir' },
      ],
    },
    { rotulo: 'matar', tipo: 'narracao', texto: 'Você desce o morro. O velho larga a ovelha e se vira, os dentes à mostra, ainda sem fazer um som.' },
    { tipo: 'luta', id: 'lobo-lider', inimigo: 'lobo-lider', texto: 'Ele luta calado, até o fim.', vitoria: 'Ele cai sem um ganido.', derrota: 'Ele te morde o braço e só solta quando o pastor o acerta com o cajado, três vezes.' },
    { tipo: 'narracao', texto: 'Os outros seis ficam parados no alto do morro, olhando o norte, até o sol nascer. Depois se espalham, cada um para um lado.' },
    { tipo: 'fala', quem: 'pastor', texto: '(contando as trinta coroas, sem olhar para o lobo morto) Pronto. (pausa) Engraçado. Esperava sentir alguma coisa.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'guardar', tipo: 'narracao', texto: 'Três noites de vigia, com fogo aceso e Ned Furrow cochilando ao seu lado. Na quarta, a matilha passa longe, sem parar, rumo ao norte.' },
    { tipo: 'fala', quem: 'pastor', texto: '(enrolando o cobertor) Foram embora sozinhos. (pausa) Fico com as dez que sobraram. E com a sua companhia, que não estava no contrato.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'seguir', tipo: 'narracao', texto: 'Você segue a matilha até o amanhecer. Ela não caça, não bebe, não descansa. Para na beira das Planícies de Arvend e fica ali, olhando o norte, com as ovelhas deitadas no meio.' },
    { tipo: 'ramo', casos: [{ condicao: { rota: 'A' }, ir: 'anotar' }], senao: 'fim' },
    { rotulo: 'anotar', tipo: 'narracao', texto: 'Você anota a direção exata, a hora e o vento, do jeito que Godric ensinou. Os lobos apontam para o mesmo lugar que as migrações.' },
    { tipo: 'efeito', efeitos: [{ tipo: 'tendencia', eixo: 'saber', n: 1 }] },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Em Trigalva, ninguém mais conta ovelhas a giz. A tábua fica encostada no redil, com os onze riscos.' },
  ],
};

export const CENAS_DE_HC02: readonly CenaDaHistoria[] = [PASTOR, NOITE];
