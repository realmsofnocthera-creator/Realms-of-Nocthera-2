# Configurações (16/12/2026)

A tela `/configuracoes` (feita com a arte do jogo: fundo, placa do título, cartões, botões dourados e pergaminho, na grade de pixel das telas sociais) abre pelo botão de engrenagem do topo da tela inicial (ao lado do Correio). Pedido do Yuri em 16/12/2026; contato do suporte: realmsofnocthera@gmail.com.

## O que tem

| Seção | O que faz |
| --- | --- |
| Códigos de presente | No topo. O jogador digita o código e toca em **Resgatar**; o presente chega pelo **Correio** (onde ele resgata, com os limites de sempre). Ver a seção abaixo. |
| Som | O painel de volume que antes ficava no rodapé do Menu (música, efeitos, interface e mudo). Fica só no aparelho. |
| Acessibilidade | **Reduzir movimento**: para animações CSS, vídeos de efeito (entrada, aura, aberturas de luta, mapas animados) e brilhos. Vale também o pedido do aparelho (`prefers-reduced-motion`). Fica só no aparelho (`src/lib/movimento.ts`). |
| Privacidade | Aparecer no Ranking e na Busca (os mesmos interruptores das telas de Ranking e Busca). O desbloqueio de quem foi bloqueado no chat continua dentro do chat (botão "Bloqueados"). |
| Conta | Personagem e e-mail; **trocar a senha por e-mail** (só para conta com senha; conta do Google mostra "conectado com o Google"); **sair da conta**. |
| Termos, privacidade e reembolso | Links para `/termos`, `/privacidade` e `/reembolso` (o "Voltar" dessas páginas leva às Configurações). |
| Suporte | Link `mailto:` para o e-mail do suporte. |
| Excluir conta | LGPD. Pede o nome do personagem exatamente como é. Apaga personagem, progresso, nome reservado, mensagens do chat, sanções e o login; o jogador sai da guilda antes (a liderança passa adiante). Contas com papel no painel do Mestre não se excluem por aqui. |

## Códigos de presente (16/12/2026, proposta a confirmar)

- **Jogador:** `POST /api/codigos` com `{ codigo }` (`src/server/codigosDePresente.ts`). O código vale sem diferenciar maiúsculas, acentos ou espaços. Numa só transação o servidor confere o código, conta o uso, marca que o jogador já usou e põe a mensagem com o presente no Correio dele (válida por 30 dias, como as outras).
- **Regras:** cada jogador usa um código **uma vez**; todo código tem **limite de usos** (1 a 5.000) e pode ter **validade** (1 a 365 dias). Código desligado, vencido ou que não existe dão **a mesma resposta** ("Código inválido ou vencido"), para não ajudar quem tenta adivinhar. **5 erros em 10 minutos travam a conta por 10 minutos** (além dos limites por IP e por conta das rotas).
- **Mestre (só o Dono, `jogadores.ajustar`):** no Painel do Mestre, aba Jogadores, cartão "Códigos de presente": cria o código (nome, título, texto, presente, usos, validade), vê quantos usaram e liga ou desliga. Criar e desligar ficam no log administrativo (`codigo.criar`, `codigo.ativar`, `codigo.desativar`). O presente aceita os mesmos itens da mensagem do Correio (ouro, Diamantes, Essência de Soberano, Selos, Fragmentos, Pedras, Avanços, materiais e títulos).
- **Dados:** coleção `codigosDePresente/{CODIGO}`; guarda os uids de quem usou (no máximo 5.000 por código). O painel não mostra os uids.
- **Decidido por mim, a confirmar:** presente sempre pelo Correio (e não direto na mochila), um uso por jogador, limite de usos obrigatório. Códigos que dão arma, armadura, runa, carta ou emblema ainda não são criáveis pelo painel (o Correio já os entrega; falta o campo no formulário).

## Regras da exclusão

- `POST /api/character/excluir-conta` com `{ confirmarNome }`; só apaga a conta de quem pediu (`src/server/contaPropria.ts`).
- **Compras com dinheiro real não são devolvidas** por excluir a conta (a tela avisa e manda pedir o reembolso antes pelo suporte). Os registros do pagamento ficam no Mercado Pago (obrigação fiscal deles). Se um pagamento chegar depois da exclusão, o aviso é recusado e fica no log (`mercadopago.pedido_desconhecido`) para reembolsar pelo painel.
- O log guarda só `conta.excluida_pelo_jogador` (sem nome nem e-mail).

## Pendências

- **Os textos de Termos de Uso, Política de Privacidade e Política de Reembolso ainda estão vazios** (as páginas mostram "em elaboração"): o texto jurídico deve vir de quem responde pelo projeto. Para publicar, preencha `src/content/termos.ts`, `src/content/privacidade.ts` e `src/content/reembolso.ts`.
- Exportar os próprios dados (portabilidade da LGPD) ainda não existe para o jogador (o Mestre exporta pelo painel).
- Fora desta entrega: notificações, idioma, tamanho do texto e modo daltônico.
