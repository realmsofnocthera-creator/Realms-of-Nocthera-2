import { EMAIL_DO_SUPORTE } from './suporte';
import { RESPONSAVEL } from './identificacao';
import type { SecaoDeTexto } from './termos';

/**
 * Política de Privacidade (página /privacidade). RASCUNHO escrito pelo Claude a pedido do Yuri em 17/12/2026, a partir do
 * que o código guarda hoje (docs/POLITICAS_LEGAIS.md traz o inventário). Não é parecer jurídico: revisar com advogado.
 */
export const POLITICA_DE_PRIVACIDADE: readonly SecaoDeTexto[] = [
  {
    titulo: '1. Quem é o responsável pelos seus dados',
    paragrafos: [
      `O controlador dos dados pessoais tratados no jogo Realms of Nocthera é ${RESPONSAVEL.nome} (${RESPONSAVEL.documento}). Esta política explica quais dados usamos, para quê e quais são os seus direitos, conforme a Lei Geral de Proteção de Dados (LGPD, Lei nº 13.709/2018).`,
      `Contato do encarregado pelos dados pessoais: ${RESPONSAVEL.emailDoEncarregado}.`,
    ],
  },
  {
    titulo: '2. Que dados coletamos',
    paragrafos: [
      'Dados da conta: seu e-mail e a senha (a senha fica guardada de forma protegida pelo Firebase Authentication, do Google; nós não vemos a senha). Se você entrar com o Google, recebemos o e-mail e o identificador da conta Google.',
      'Idade: no cadastro você informa a data de nascimento, só para conferir a idade mínima de 16 anos. A data não é guardada. Guardamos apenas a versão dos Termos que você aceitou e a data e hora do aceite.',
      'Dados do jogo: nome do personagem, raça, classe, nível, progresso, itens, moedas, histórico de transações do jogo, combates, conquistas, guilda, anúncios no Mercado, mensagens do Correio, mensagens do chat e as suas preferências de privacidade (aparecer ou não no ranking e na busca). O nome do personagem e do que você publica no jogo podem ser vistos por outros jogadores.',
      'Compras: o produto, o valor, o estado do pedido e os identificadores do pagamento. Os dados do cartão, do Pix e do seu cadastro no Mercado Pago ficam com o Mercado Pago; não os recebemos. Ao Mercado Pago enviamos só o nome do produto, o valor e uma referência interna do pedido.',
      'Dados de segurança: para impedir abusos, guardamos por 24 horas uma marca curta calculada a partir do seu endereço de rede (IP), que não permite voltar ao IP original, para limitar a criação de várias contas; registros técnicos do servidor (com o identificador da conta e dados do erro ou da ação); punições aplicadas, com o motivo; e um registro das ações da equipe do jogo.',
      'No seu aparelho: o navegador guarda a sua sessão de login e as suas preferências de som e de reduzir movimento. Não usamos cookies de publicidade nem ferramentas de análise de comportamento de terceiros.',
    ],
  },
  {
    titulo: '3. Para que usamos os dados e em que base legal',
    paragrafos: [
      'Para criar e manter a sua conta e fazer o jogo funcionar (execução do contrato). Para processar compras, entregar o que foi comprado e tratar reembolsos e estornos (execução do contrato e obrigação legal). Para prevenir fraude, trapaça e abuso, proteger a conta e a comunidade e aplicar os Termos de Uso (legítimo interesse e exercício regular de direitos). Para atender pedidos seus e responder ao suporte (execução do contrato). Para cumprir obrigações legais e regulatórias, inclusive fiscais.',
      'Não vendemos os seus dados e não os usamos para publicidade de terceiros.',
    ],
  },
  {
    titulo: '4. Com quem compartilhamos',
    paragrafos: [
      'Google (Firebase Authentication, Firestore, Cloud Run e Cloud Logging): hospeda o jogo e guarda os dados, como operador, em servidores que podem estar fora do Brasil (o jogo roda na região us-central1, nos Estados Unidos).',
      'Mercado Pago: processa os pagamentos. Ele trata os seus dados de pagamento como controlador próprio, conforme a política dele.',
      'Outros jogadores: veem o nome do seu personagem, nível, guilda, ranking (se você deixar visível), mensagens e anúncios que você publica.',
      'Autoridades: podemos informar dados quando a lei, uma ordem judicial ou uma autoridade competente exigir.',
      'Transferência internacional: ao usar serviços do Google, dados podem ser tratados no exterior, com as garantias previstas na LGPD, como cláusulas contratuais padrão do provedor.',
    ],
  },
  {
    titulo: '5. Por quanto tempo guardamos',
    paragrafos: [
      'Guardamos os dados da conta e do personagem enquanto a conta existir. Se você a excluir, o personagem, o progresso, o nome reservado, as mensagens do chat, as punições e o login são apagados do jogo.',
      'Alguns registros podem continuar por mais tempo quando a lei exigir ou para nos defender: os registros de pagamento (guardados também pelo Mercado Pago para fins fiscais e antifraude) e os registros técnicos do servidor, que expiram sozinhos conforme o prazo de retenção do provedor.',
      'Fazemos cópias de segurança diárias do banco de dados, mantidas por 14 dias; dados apagados podem permanecer nelas até esse prazo vencer, e não são usados para outro fim.',
    ],
  },
  {
    titulo: '6. Seus direitos',
    paragrafos: [
      'Você pode pedir, a qualquer momento: confirmação de que tratamos seus dados; acesso aos dados; correção de dados incompletos ou errados; anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desacordo com a lei; portabilidade; informação sobre com quem compartilhamos; informação sobre a possibilidade de não consentir e suas consequências; e revogação de consentimento, quando for essa a base.',
      `Você mesmo exclui a conta em Configurações, e controla ali se aparece no ranking e na busca. Para os demais pedidos, escreva para ${RESPONSAVEL.emailDoEncarregado} usando o e-mail da conta; respondemos em até 15 dias.`,
      'Se não ficar satisfeito, você pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).',
    ],
  },
  {
    titulo: '7. Crianças e adolescentes',
    paragrafos: [
      'O jogo é permitido a partir de 16 anos. Não coletamos conscientemente dados de menores de 16 anos. Se soubermos que uma conta é de alguém abaixo dessa idade, podemos encerrá-la e apagar os dados.',
      'Adolescentes de 16 a 17 anos devem usar o jogo com o conhecimento do responsável, que pode pedir a revisão e a exclusão dos dados pelo mesmo contato acima.',
    ],
  },
  {
    titulo: '8. Segurança',
    paragrafos: [
      'Usamos conexão segura (HTTPS), validamos tudo no servidor, limitamos tentativas abusivas, restringimos o acesso da equipe, mantemos registro das ações administrativas e fazemos cópias de segurança. Nenhum sistema é totalmente invulnerável. Se houver um incidente que possa causar risco relevante a você, avisaremos você e a ANPD, como a lei exige.',
    ],
  },
  {
    titulo: '9. Leis em que esta política se apoia',
    paragrafos: [
      'Lei Geral de Proteção de Dados (Lei nº 13.709/2018): define os direitos do titular (art. 18), as bases legais (art. 7º), a transferência internacional (arts. 33 e 34), o tratamento de dados de crianças e adolescentes (art. 14) e o aviso de incidentes (art. 48).',
      'Marco Civil da Internet (Lei nº 12.965/2014): trata da guarda de registros de conexão e de acesso a aplicações (arts. 13 e 15) e do dever de cumprir ordens judiciais de fornecimento de dados. Podemos guardar os registros de acesso pelo prazo de 6 meses, como prevê a lei, e entregá-los apenas por ordem judicial.',
      'Código de Defesa do Consumidor (Lei nº 8.078/1990) e Decreto nº 7.962/2013: informação clara sobre quem vende e como falar com o fornecedor. ECA (Lei nº 8.069/1990) e ECA Digital (Lei nº 15.211/2025): proteção de crianças e adolescentes no ambiente digital.',
    ],
  },
  {
    titulo: '10. Mudanças nesta política',
    paragrafos: [
      `Podemos atualizar esta política. A versão em vigor é a desta página. Dúvidas: ${EMAIL_DO_SUPORTE}. Responsável: ${RESPONSAVEL.nome}, ${RESPONSAVEL.cidadeUf}.`,
    ],
  },
];
