import { RESPONSAVEL } from './identificacao';
import { EMAIL_DO_SUPORTE } from './suporte';
import type { SecaoDeTexto } from './termos';

/**
 * Política de Reembolso (página /reembolso). RASCUNHO escrito pelo Claude a pedido do Yuri em 17/12/2026, a partir do que a
 * loja faz hoje (docs/LOJA_PREMIUM_PAGAMENTOS.md). Não é parecer jurídico: revisar com advogado antes de abrir ao público.
 */
export const POLITICA_DE_REEMBOLSO: readonly SecaoDeTexto[] = [
  {
    titulo: '1. O que esta política cobre',
    paragrafos: [
      'Compras feitas com dinheiro real no jogo: Diamantes, Pacote do Iniciante, Pacotes mensais, Passes, Vaga Extra de Expedição, Expansão da Mochila, cosméticos e Conjuntos. O pagamento é feito no Mercado Pago, por Pix ou cartão.',
    ],
  },
  {
    titulo: '2. Direito de arrependimento (7 dias)',
    paragrafos: [
      'Como a compra é feita pela internet, você pode desistir em até 7 dias corridos contados da data da compra, sem precisar explicar o motivo (Código de Defesa do Consumidor, art. 49). Você recebe de volta o valor pago, pelo mesmo meio de pagamento.',
      `Para pedir, escreva para ${EMAIL_DO_SUPORTE} com o e-mail da conta, o nome do personagem, o produto e a data da compra.`,
    ],
  },
  {
    titulo: '3. O que acontece com o que você recebeu',
    paragrafos: [
      'Quando uma compra é reembolsada, o que ela entregou sai da conta: Diamantes, itens, cosméticos (que também são desequipados), vagas, expansões e o tempo de Passe. O valor da compra também deixa de contar para o seu nível de VIP.',
      'Se você já gastou os Diamantes de uma compra reembolsada, o valor gasto fica como saldo devedor de Diamantes: os próximos Diamantes que você ganhar ou comprar cobrem essa dívida antes de poderem ser usados. Itens obtidos com esses Diamantes continuam na conta. Os limites de espaço, como o da mochila, não removem o que você já guardou; apenas impedem guardar mais.',
    ],
  },
  {
    titulo: '4. Depois dos 7 dias',
    paragrafos: [
      'Passados os 7 dias, as compras de itens virtuais já entregues não são reembolsadas por simples arrependimento, porque o item foi entregue e está em uso. Isso não afeta os seus direitos quando houver defeito.',
      'Reembolsamos a qualquer tempo, em qualquer prazo, nestes casos: cobrança em duplicidade; pagamento feito sem que o item tenha sido entregue; cobrança sem a sua autorização; e compra feita por menor de 18 anos (que não poderia ter criado a conta), a pedido do responsável. Nesses casos, escreva para o suporte o quanto antes.',
    ],
  },
  {
    titulo: '5. Pagamento não entregue',
    paragrafos: [
      'Se o dinheiro saiu da sua conta e o item não chegou, aguarde alguns minutos e abra o jogo de novo; se não chegar, escreva para o suporte com o comprovante. Entregamos o que foi pago ou devolvemos o valor.',
    ],
  },
  {
    titulo: '6. Contestação de cobrança (chargeback)',
    paragrafos: [
      'Antes de contestar uma cobrança no banco ou no cartão, procure o suporte: resolvemos mais rápido. Quando uma contestação é aberta, o que a compra entregou sai da conta na hora, e se o Mercado Pago der a causa a nós, a conta pode ser restringida. Contestação indevida pode levar à suspensão da conta.',
    ],
  },
  {
    titulo: '7. Prazos',
    paragrafos: [
      'Respondemos o pedido em até 5 dias úteis. O dinheiro é devolvido pelo Mercado Pago ao mesmo meio de pagamento; o prazo para aparecer na sua fatura ou conta depende do cartão ou do banco.',
    ],
  },
  {
    titulo: '8. Leis em que esta política se apoia',
    paragrafos: [
      'Código de Defesa do Consumidor (Lei nº 8.078/1990): art. 49, direito de arrependimento em 7 dias nas compras feitas pela internet, com devolução imediata dos valores pagos; arts. 18 a 20, vício do produto ou do serviço; art. 42, parágrafo único, devolução em dobro do que foi cobrado indevidamente.',
      'Decreto nº 7.962/2013: informação clara sobre o fornecedor, o preço e como exercer o arrependimento, e atendimento por meio eletrônico.',
      'Código Civil (Lei nº 10.406/2002), arts. 3º e 4º: o menor de 18 anos é incapaz ou relativamente incapaz, e o negócio feito sem a representação do responsável pode ser desfeito.',
      `Fornecedor: ${RESPONSAVEL.nome}, ${RESPONSAVEL.documento}, ${RESPONSAVEL.cidadeUf}.`,
    ],
  },
  {
    titulo: '9. Exclusão da conta',
    paragrafos: [
      'Excluir a conta não devolve o dinheiro de compras já feitas. Se quiser exercer o direito de arrependimento, peça o reembolso antes de excluir a conta.',
    ],
  },
];
