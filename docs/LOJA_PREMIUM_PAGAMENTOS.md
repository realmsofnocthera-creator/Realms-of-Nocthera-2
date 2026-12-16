# Loja Premium: compras com dinheiro real

Estado em 15/12/2026. Decisões do Yuri: o provedor é o **Mercado Pago** (Pix e cartão); a Vaga Extra, a Expansão da Mochila e os cosméticos entram agora; o estorno também vale para cosméticos (o item sai da conta e do que está equipado). Números novos abaixo são **proposta, a confirmar**.

## 1. O que já dá para comprar

| Produto | Regra | Estorno |
|---|---|---|
| Diamantes (6 pacotes), Pacote do Iniciante, Pacotes mensais, Passes | Já existiam (provedor de teste); agora também pelo Mercado Pago | Já existia: tira o que entregou; o que já foi gasto vira dívida de Diamantes |
| **Vaga Extra de Expedição** (R$ 9,99) | +1 vaga por 30 dias (o dia da compra conta); comprar de novo antes do fim soma mais 30; **nunca passa de 5 vagas** (se a maestria já dá as 5, a compra é recusada); se a vaga acaba com uma expedição nela, essa ainda pode ser coletada | Tira os 30 dias do fim; sem nada antes, a vaga some |
| **Expansão da Mochila** (10 pacotes, R$ 2,99 a R$ 11,99) | Em ordem, +20 espaços por pacote, **nas três mochilas (cartas, armas e armaduras)**: proposta, a confirmar (o plano deixava "qual mochila" em aberto); soma com os +20 do VIP 3; o pacote conta no gasto do VIP | Tira um pacote; o que já passou do limite continua com o jogador (só não dá para guardar mais) |
| **Cosméticos** (molduras, efeitos, auras, skins, decorações; o avatar alternativo saiu da loja por decisão do Yuri em 15/12/2026) | Cada item só 1 vez; um item de cada tipo pode ficar equipado | Tira só os itens daquela compra e desequipa |
| **Conjuntos** (Raro R$ 20,99, Épico R$ 62,99, Lendário R$ 121,99: moldura + efeito (+ aura no Épico e no Lendário), cerca de 25% de desconto; preços recalculados sem o avatar, **proposta, a confirmar**) | Entrega todos os itens do Conjunto. **Se o jogador já tem algum item dele, a compra é recusada** (para não pagar de novo por algo que já tem): ele compra os que faltam avulsos | Tira os itens do Conjunto |

Ainda **em breve**: o **Passe do Iniciante** (R$ 14,99), porque o que ele entrega por dia continua sem definição.

## 2. O Mercado Pago

1. O jogador toca em "Comprar" (a tela pede um segundo toque para confirmar). O servidor cria o pedido (`criado`) e uma preferência de pagamento; a tela leva o jogador ao Mercado Pago.
2. O Mercado Pago avisa o servidor em `POST /api/compras/mercadopago`. O aviso **só vale com a assinatura certa** (HMAC-SHA256 com o segredo do webhook, até 10 minutos de idade). **Mesmo assim o servidor não confia no corpo**: consulta o pagamento na API do Mercado Pago e confere status `approved`, moeda BRL, valor igual ao do pedido e o pedido (a referência `uid:pedido` vem do próprio pagamento).
3. Entrega e estorno são idempotentes: o mesmo aviso chegando de novo não entrega duas vezes. Reembolso (`refunded`) e contestação (`charged_back`) estornam o pedido. O aviso de **Contestações** do Mercado Pago (`topic_chargebacks_wh`, `POST` no mesmo endereço, mesma assinatura) também é tratado: o servidor consulta a contestação em `/v1/chargebacks/<id>` e estorna **na hora** a compra de cada pagamento contestado (Diamantes, itens e VIP saem), sem esperar a decisão; se o Mercado Pago der a causa ao vendedor, o Yuri devolve pelo painel (o log `mercadopago.contestacao` avisa). Para valer, marcar também o tópico **Contestações** nos Webhooks do painel.
4. O pedido cancelado por excesso de pedidos abertos (limite de 5) **ainda entrega** se o dinheiro entrou.
5. Se o dinheiro entrou mas a regra não deixa entregar (ex.: dois pagamentos do mesmo pacote), nada é entregue e o log registra `mercadopago.pago_sem_entrega` com o pedido e o pagamento, para reembolsar pelo painel do Mercado Pago.
6. Ao Mercado Pago vão só o nome do produto, o valor e a referência interna; nenhum dado pessoal do jogador.

O modo de teste (entrega na hora) **não funciona** quando o ambiente está em `mercadopago`.

## 3. Para abrir ao público (checklist)

1. Conta do Mercado Pago com a aplicação criada (Checkout Pro) e as **credenciais de produção** (as de teste servem antes).
2. No Cloud Run: `PAGAMENTOS_MODO=mercadopago`, `MERCADOPAGO_ACCESS_TOKEN`, `MERCADOPAGO_WEBHOOK_SECRET`, `URL_DO_SITE` (https). Nada disso entra no código nem no chat.
3. No painel do Mercado Pago, em Webhooks: URL `https://<site>/api/compras/mercadopago`, eventos **Pagamentos** e **Contestações**; copiar a assinatura secreta para a variável acima.
4. Primeiro com as credenciais de **teste** e usuários de teste do Mercado Pago: comprar um pacote, ver a entrega, reembolsar e ver o estorno.
5. Ligar a **Loja VIP** no Painel do Mestre (ela nasce desligada).
6. Termos de uso, política de reembolso e o direito de arrependimento (7 dias, Código de Defesa do Consumidor) revisados por quem entende do assunto antes de vender.

## 3.1. Estado dos testes (16/12/2026)

- **Testado em produção com credenciais de teste do Mercado Pago:** compra com cartão de teste (`APRO`), aviso assinado aceito, entrega e reembolso com estorno, tudo funcionando.
- **Entrega na volta do pagamento:** o Mercado Pago devolve `payment_id` na URL de retorno; o jogo chama `{ acao: 'conferirPagamento', pagamentoId }` e o servidor confere o pagamento na API (só o do próprio jogador) e entrega na hora. O aviso (webhook) continua valendo e não duplica.
- **Armadilhas encontradas no teste:** (1) no celular o link abre o app do Mercado Pago com a conta real do jogador, e a conta real não paga um vendedor de teste (use computador e janela anônima); (2) o 401 do webhook vinha da assinatura secreta errada: ela é diferente no modo teste e no de produção e muda se for recarregada no painel.
- **Falta para produção:** trocar para o Access Token e a assinatura de **produção** no Cloud Run, cadastrar o webhook na aba de produção (`https://realmsofnochtera.com/api/compras/mercadopago`, **Pagamentos (legacy)** e **Contestações**), uma compra real de centavos (cartão e Pix, com reembolso), ligar a Loja VIP, termos de uso e política de reembolso.

## 4. O que ainda falta (antes de vender cosméticos)

- **Moldura, aura, efeito de entrada e skin já aparecem no jogo (15/12/2026).** A moldura equipada vira a moldura do perfil (animada, no Hub, no perfil público e nos rankings); a aura, o efeito de entrada e a skin aparecem em toda luta do jogador. Estorno remove e desequipa. Os 3 Conjuntos já estão à venda.
- **Skins do VIP (15/12/2026):** VIP 4, 7 e 10 dão uma skin cada (arte do Yuri em `public/images/vip`). Resgata-se no baú da tela VIP e equipa-se ali mesmo; servem a **qualquer classe**, como as skins da loja (são personagens próprios, decidido pelo Yuri em 15/12/2026). A posse é derivada do nível: se um estorno fizer o jogador cair abaixo do nível, a skin some e é desequipada. Todo valor pago (cosmético, Conjunto, utilidade) entra no gasto que define o nível do VIP, e o estorno desconta.
- **Tela inicial e VIP completo (15/12/2026):** o Hub mostra o retrato de corpo inteiro da skin equipada (nas 4 skins da loja; nas do VIP, o busto) (a aura só aparece nas lutas, a pedido do Yuri) e o **emblema VIP** (VIP 7 em diante) ao lado do nome. O VIP 6 e o VIP 10 dão um **efeito de entrada** (vídeo de tela cheia, arte do Yuri) que toca antes da luta, e o VIP 9 dá uma **aura**; os três se resgatam no baú e se equipam na tela VIP. O efeito do VIP 10 era "no perfil" e passou a ser de entrada em combate. Retratos gerados por `scripts/loja/retratos-skins.py`.
- **Emblema e decoração no chat e na guilda (16/12/2026):** o **emblema** (VIP 7) e a **decoração** (VIP 8) agora se resgatam no baú da tela VIP. O emblema aparece ao lado do nome nas mensagens do chat Global e da Guilda; a decoração (equipada na tela VIP) põe o balão do Yuri em volta da mensagem e a cor `#FFD65A` (sombra `#3A1B6B`) no nome. O que a mensagem leva é gravado na hora do envio, pelo servidor. Prévia: `/previa/chat`.
- **Passe (16/12/2026):** corrigido o bug que deixava comprar o mesmo Passe várias vezes: com o Passe ativo e **mais de 3 dias** sobrando, o servidor recusa o pedido e o botão mostra "Já ativo"; a **renovação** só abre nos últimos 3 dias (proposta, a confirmar). Se um pagamento já feito chegar com o Passe ainda ativo (aviso atrasado), ele soma 30 dias em vez de perder o dinheiro do jogador.
- **Limites:** (1) a decoração não tem arte na loja (só no VIP); (2) o efeito de entrada ainda não toca na tela inicial.
- Os nomes dos cosméticos são provisórios.
- Passe do Iniciante: definir o que dá por dia.
- Tabela dos Diamantes: o Yuri confirmou a ordem de grandeza; os pacotes seguem como proposta até ele fechar.
- Pendências que o log do Mercado Pago pode gerar (`pago_sem_entrega`) ainda não têm tela no Painel do Mestre.
