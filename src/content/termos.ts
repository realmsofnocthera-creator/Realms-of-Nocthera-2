import { EMAIL_DO_SUPORTE } from './suporte';
import { RESPONSAVEL } from './identificacao';

/**
 * Termos de Uso (página /termos). RASCUNHO escrito pelo Claude a pedido do Yuri em 17/12/2026, a partir do que o jogo
 * faz hoje. Não é parecer jurídico: deve ser revisado por advogado antes de abrir ao público (docs/POLITICAS_LEGAIS.md).
 * Se a lista ficar vazia, a página mostra "em elaboração".
 */
export interface SecaoDeTexto {
  titulo: string;
  paragrafos: readonly string[];
}

export const TERMOS_DE_USO: readonly SecaoDeTexto[] = [
  {
    titulo: '1. Quem somos e o que são estes termos',
    paragrafos: [
      `Realms of Nocthera ("o jogo") é um RPG online de dark fantasy, jogado pelo navegador, mantido por ${RESPONSAVEL.nome} (${RESPONSAVEL.documento}), a quem estes termos chamam de "nós". Ao criar uma conta ou jogar, você concorda com estes Termos de Uso e com a Política de Privacidade e a Política de Reembolso. Se não concordar, não use o jogo.`,
      `Fale conosco em ${EMAIL_DO_SUPORTE}.`,
    ],
  },
  {
    titulo: '2. Quem pode jogar',
    paragrafos: [
      'O jogo é permitido apenas para maiores de 18 anos. Ao criar o personagem você informa sua data de nascimento, que o servidor só confere e não guarda, e declara ter a idade mínima.',
      'Se descobrirmos que uma conta pertence a alguém com menos de 18 anos, podemos encerrá-la e apagar os dados. Um responsável pode nos avisar pelo suporte, e a compra feita por menor de idade pode ser desfeita, nos termos da Política de Reembolso.',
      'Você declara que as informações da sua conta são verdadeiras e que tem capacidade para aceitar estes termos.',
    ],
  },
  {
    titulo: '3. Sua conta',
    paragrafos: [
      'Cada pessoa pode ter uma conta. Criar contas extras para pegar recompensas de início, ou para burlar uma punição, é proibido. O jogo limita a quantidade de contas novas criadas numa mesma rede em 24 horas.',
      'Você cuida do seu login e da sua senha e responde pelo que acontece na sua conta. Se achar que alguém entrou nela, troque a senha e avise o suporte. Não vendemos, emprestamos nem recuperamos contas de terceiros; contas não podem ser vendidas, trocadas ou transferidas.',
      'Você pode excluir sua conta quando quiser, em Configurações. A exclusão apaga o personagem e o progresso e não tem volta.',
    ],
  },
  {
    titulo: '4. O jogo, os itens e as moedas virtuais',
    paragrafos: [
      'Ouro, Diamantes, Selos, materiais, armas, armaduras, gemas, cartas, cosméticos, títulos, vagas, passes e qualquer outro item do jogo são direitos de uso dentro do jogo, concedidos a você enquanto a conta existir. Eles não são dinheiro, não são investimento, não rendem juros, não têm valor fora do jogo e não podem ser trocados por dinheiro por nós.',
      'Os itens e as moedas permanecem de nossa propriedade ou licença; você recebe apenas uma licença pessoal, limitada, revogável e intransferível de uso dentro do jogo.',
      'Podemos ajustar o equilíbrio do jogo (valores, custos, chances, regras, recompensas) para mantê-lo justo e funcionando. Quando um ajuste for necessário para corrigir um erro, podemos corrigir o que foi entregue por engano.',
      'O jogo pode ter eventos, modos e recursos que mudam, saem do ar ou são encerrados. Faremos o possível para avisar com antecedência quando isso afetar compras já feitas.',
    ],
  },
  {
    titulo: '5. Compras com dinheiro real',
    paragrafos: [
      'Algumas coisas podem ser compradas com dinheiro real (por exemplo, Diamantes, Passes, Vaga Extra de Expedição, Expansão da Mochila, cosméticos e Conjuntos). O preço, em reais, aparece antes da compra, e a tela pede uma confirmação.',
      'O pagamento é feito no Mercado Pago, por Pix ou cartão. Nós não recebemos nem guardamos os dados do seu cartão. A entrega acontece depois que o Mercado Pago confirma o pagamento, em geral em poucos instantes.',
      'Os itens comprados valem para a conta que comprou. Alguns itens têm regras próprias, mostradas na tela de compra (por exemplo, duração de 30 dias, limite de vagas, ou só poder comprar uma vez).',
      'O reembolso, o direito de arrependimento e o estorno de uma compra seguem a Política de Reembolso.',
    ],
  },
  {
    titulo: '6. Regras dos modos do jogo',
    paragrafos: [
      'Mercado e Leilão: jogadores podem anunciar e comprar itens uns dos outros usando Ouro ou Diamantes (a moeda é escolhida pelo vendedor), dentro do jogo e sem taxa; só se vendem itens do próprio jogador, e não se vendem Ouro, Diamantes, Essência de Soberano, colecionáveis nem itens equipados. O anúncio dura um prazo definido, e há nível mínimo (10) para vender e comprar. Preços e prazos são das telas do jogo; são proibidos acordos para manipular preços, usar várias contas para se favorecer e qualquer pagamento em dinheiro fora do jogo.',
      'Chat, Guilda e Correio: o chat Global exige nível mínimo e tem intervalo entre mensagens; cada mensagem tem tamanho máximo. Você pode bloquear até 100 jogadores e denunciar mensagens em até 48 horas. As mensagens do Correio têm prazo de 30 dias e os presentes precisam ser resgatados dentro dele.',
      'Rankings, Torre, Chefe Mundial, Poço sem Fundo, Arena e eventos: as posições e recompensas seguem as regras mostradas em cada tela e são calculadas pelo servidor. Quem estiver com punição, ou tiver obtido pontos de forma irregular, pode ser retirado do ranking e perder as recompensas.',
      'Sorteios (gemas, drops, caixas e outros): o resultado é sorteado no servidor, e não pode ser influenciado por você. Algumas recompensas têm garantia progressiva, descrita na tela. Os itens sorteados são virtuais e não têm valor em dinheiro.',
      'Códigos de presente: cada código vale uma vez por jogador, tem limite total de usos e pode ter validade. O presente chega pelo Correio. Códigos divulgados por nós podem ser desligados a qualquer momento; quem usou antes mantém o presente.',
      'VIP e Passes: o nível de VIP é calculado pelo valor pago em compras, e muda se uma compra for estornada. Os benefícios de cada nível e a duração dos Passes aparecem na tela correspondente.',
    ],
  },
  {
    titulo: '7. Regras de conduta',
    paragrafos: [
      'Você concorda em não: usar programas, scripts, robôs ou qualquer automação para jogar por você; explorar erros do jogo em benefício próprio (avise o suporte); alterar ou tentar acessar o servidor, o banco de dados ou a conta de outra pessoa; atrapalhar o funcionamento do jogo; vender ou comprar itens, moedas ou contas por dinheiro fora do jogo.',
      'No chat, na guilda, nos nomes de personagem e de guilda, e em tudo que outros jogadores veem, não é permitido: assédio, ameaça, discriminação, discurso de ódio, conteúdo sexual, conteúdo ilegal, divulgação de dados pessoais de outras pessoas, spam e propaganda. Respeite a todos.',
      'Você pode bloquear jogadores no chat e denunciar mensagens. Moderadores podem silenciar quem descumprir as regras e apagar mensagens.',
    ],
  },
  {
    titulo: '8. Punições',
    paragrafos: [
      'Quem descumprir estes termos pode receber advertência, silêncio no chat, suspensão por um período, banimento da conta, remoção de itens ou moedas obtidos de forma irregular, e perder o acesso ao ranking. A punição leva em conta a gravidade e o histórico, e é registrada com o motivo.',
      `Se você achar que a punição foi um engano, escreva para ${EMAIL_DO_SUPORTE} com o nome do personagem e o que aconteceu. Analisaremos e responderemos.`,
      'Quando houver estorno de uma compra paga, o que foi entregue por ela sai da conta (veja a Política de Reembolso).',
    ],
  },
  {
    titulo: '9. Conteúdo do jogo e o que você cria',
    paragrafos: [
      'Todo o conteúdo do jogo (textos, histórias, personagens, nomes, imagens, músicas, vídeos, programas e o conjunto da obra) pertence a nós ou a quem nos licenciou, e é protegido pela legislação de direitos autorais. Você não pode copiar, vender ou distribuir esse conteúdo, nem usar o nome e a marca do jogo para outros fins sem autorização.',
      'Ao escrever mensagens no chat ou escolher o nome do personagem e da guilda, você continua sendo o autor, mas nos dá permissão para exibir esse conteúdo no jogo, para o fim de fazer o jogo funcionar.',
    ],
  },
  {
    titulo: '10. Disponibilidade e limites de responsabilidade',
    paragrafos: [
      'O jogo é oferecido como está. Fazemos o possível para mantê-lo no ar e seguro, mas podem ocorrer falhas, manutenções e indisponibilidades. Salvo o que a lei determinar de outra forma, não respondemos por prejuízos indiretos decorrentes dessas interrupções, nem por falhas de terceiros (internet, aparelho, serviços de pagamento ou de hospedagem).',
      'Nada nestes termos limita os seus direitos como consumidor garantidos pelo Código de Defesa do Consumidor.',
    ],
  },
  {
    titulo: '11. Mudanças nestes termos',
    paragrafos: [
      'Podemos atualizar estes termos. A versão em vigor é a publicada nesta página, com a data. Mudanças importantes serão avisadas no jogo ou por e-mail; continuar jogando depois do aviso significa que você aceitou a nova versão. Se não concordar, pode excluir a conta.',
    ],
  },
  {
    titulo: '12. Leis que nos regem',
    paragrafos: [
      'Estes termos e o funcionamento do jogo seguem a legislação brasileira, em especial: o Código de Defesa do Consumidor (Lei nº 8.078/1990), incluindo o direito de arrependimento nas compras pela internet (art. 49); o Decreto nº 7.962/2013, sobre contratação no comércio eletrônico; o Marco Civil da Internet (Lei nº 12.965/2014); a Lei Geral de Proteção de Dados (Lei nº 13.709/2018); o Estatuto da Criança e do Adolescente (Lei nº 8.069/1990) e a Lei nº 15.211/2025 (ECA Digital), no que cobrem a proteção de crianças e adolescentes no ambiente digital; a Lei de Direitos Autorais (Lei nº 9.610/1998); e o Código Civil (Lei nº 10.406/2002).',
      `Informações do fornecedor, como pede a lei do comércio eletrônico: ${RESPONSAVEL.nome}, ${RESPONSAVEL.documento}, ${RESPONSAVEL.cidadeUf}. Atendimento e reclamações: ${EMAIL_DO_SUPORTE}. Respondemos em até 5 dias úteis.`,
    ],
  },
  {
    titulo: '13. Lei aplicável e foro',
    paragrafos: [
      `Estes termos seguem as leis do Brasil. Se não houver acordo, o foro é o da comarca do seu domicílio, como garante o Código de Defesa do Consumidor. Para quem não for consumidor, o foro é o de ${RESPONSAVEL.cidadeUf}.`,
    ],
  },
];
