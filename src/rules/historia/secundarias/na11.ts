import type { CenaDaHistoria } from '../tipos';

/**
 * NA-11 — O Pão de Eldervar (`SEC_NARRATIVAS_2.md`, aprovado em 29/11/2026). Só na Rota A, em Eldervar, na véspera do
 * cerco: abre depois de Konrad (c11-konrad) e se perde quando o cerco começa (c11-cerco). A ficha diz "Eldervar
 * sitiada"; a janela no Cap. XI, entre as fogueiras e as escadas, é **proposta**. A padeira Elsa Corbin esconde o último
 * saco de farinha (vinte quilos); a filha, Pim, está doente. Pão para todos (`siege_morale` = alto, Laço +1), para a
 * filha e os doentes (`siege_morale` = medio) ou entregar o saco a Brenna (`siege_requisition`). Brenna fala disso no
 * cerco. Textos: **proposta, a confirmar**.
 */

const PAO: CenaDaHistoria = {
  id: 'sec-na11-pao',
  titulo: 'O Pão de Eldervar',
  capitulo: 11,
  ponto: 'padaria-de-eldervar',
  missao: 'sec-na-11',
  fundo: 'padaria',
  telas: [
    { tipo: 'narracao', texto: 'A padaria da Rua do Forno está de porta fechada, mas o forno está aceso. Dá para ver pela fresta. E dá para sentir o cheiro na rua inteira, que não come pão há três dias.' },
    { tipo: 'fala', quem: 'padeira', texto: '(abrindo só um palmo da porta) Não tem pão. (pausa) Não tem. Pode dizer para a guarda.' },
    { tipo: 'narracao', texto: 'Atrás dela, num catre perto do forno, uma menina de uns seis anos tosse embaixo de dois cobertores.' },
    {
      tipo: 'escolha',
      id: 'conversa',
      pergunta: 'Como falar com ela?',
      opcoes: [
        { id: 'a', texto: '"Eu não sou da guarda. Me conta."', efeitos: [{ tipo: 'relacao', npc: 'padeira', n: 2 }], ir: 'ouvir' },
        { id: 'b', texto: '"Amanhã eles sobem a muralha. A cidade inteira precisa comer."', efeitos: [{ tipo: 'relacao', npc: 'padeira', n: -1 }], ir: 'lembrar' },
        { id: 'c', texto: 'Pedir para ver a menina.', ir: 'filha' },
      ],
    },
    { rotulo: 'ouvir', tipo: 'fala', quem: 'padeira', texto: 'Elsa Corbin. (abre a porta) Tem um saco. O último. Vinte quilos. (olha para a filha) A Pim está com febre faz quatro dias. Se eu der o saco, sobra o quê para ela?' },
    { tipo: 'ir', ir: 'escolha' },
    { rotulo: 'lembrar', tipo: 'fala', quem: 'padeira', texto: '(fria) Eu sei o que é amanhã. (abre a porta) Tem um saco. Vinte quilos. E tem a minha filha. Agora você sabe as duas coisas.' },
    { tipo: 'ir', ir: 'escolha' },
    { rotulo: 'filha', tipo: 'narracao', texto: 'Você se ajoelha ao lado do catre. A febre é alta, mas a menina respira bem. É fome, mais que doença. Um pão por dia e ela sai dessa.' },
    { tipo: 'fala', quem: 'padeira', texto: '(atrás de você, mais baixo) Elsa. Elsa Corbin. (pausa) Tem um saco. Vinte quilos. Era para ela.' },
    {
      rotulo: 'escolha',
      tipo: 'escolha',
      id: 'pao',
      importante: true,
      pergunta: 'O último saco de farinha de Eldervar.',
      opcoes: [
        { id: 'a', texto: 'Assar tudo e dar na muralha, um pedaço para cada um.', efeitos: [{ tipo: 'flag', id: 'siege_morale', valor: 'alto' }, { tipo: 'tendencia', eixo: 'laco', n: 1 }], ir: 'todos' },
        { id: 'b', texto: 'Assar para Pim e para os doentes do hospital.', efeitos: [{ tipo: 'flag', id: 'siege_morale', valor: 'medio' }], ir: 'doentes' },
        { id: 'c', texto: 'Levar o saco a Brenna, para a guarnição decidir.', condicao: { vivo: 'brenna' }, efeitos: [{ tipo: 'flag', id: 'siege_requisition', valor: true }], ir: 'brenna' },
      ],
    },
    { rotulo: 'todos', tipo: 'narracao', texto: 'Elsa assa a noite inteira, e você carrega. Na muralha, os homens recebem um pedaço do tamanho da mão. Pim come o primeiro, ainda quente. Ninguém fala muito. Mas ninguém dorme de estômago vazio.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'doentes', tipo: 'narracao', texto: 'Elsa assa vinte pães. Você leva dezenove ao hospital, nos braços, como quem leva gente. O último fica no catre. Pim come devagar, olhando para você.' },
    { tipo: 'ir', ir: 'fim' },
    { rotulo: 'brenna', tipo: 'narracao', texto: 'Você leva o saco nas costas até o quartel. Brenna anota o peso num caderno de couro e manda dois soldados guardarem. Elsa fica na porta da padaria, de braços cruzados, até você sumir na esquina.' },
    { rotulo: 'fim', tipo: 'narracao', texto: 'Do alto da cidade, as fogueiras do acampamento imperial parecem estrelas caídas no campo. Amanhã elas sobem.' },
  ],
};

export const CENAS_DE_NA11: readonly CenaDaHistoria[] = [PAO];
