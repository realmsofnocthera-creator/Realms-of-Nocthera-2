# Configurações (16/12/2026)

A tela `/configuracoes` (feita com a arte do jogo: fundo, placa do título, cartões, botões dourados e pergaminho, na grade de pixel das telas sociais) abre pelo botão de engrenagem do topo da tela inicial (ao lado do Correio). Pedido do Yuri em 16/12/2026; contato do suporte: realmsofnocthera@gmail.com.

## O que tem

| Seção | O que faz |
| --- | --- |
| Som | O painel de volume que antes ficava no rodapé do Menu (música, efeitos, interface e mudo). Fica só no aparelho. |
| Acessibilidade | **Reduzir movimento**: para animações CSS, vídeos de efeito (entrada, aura, aberturas de luta, mapas animados) e brilhos. Vale também o pedido do aparelho (`prefers-reduced-motion`). Fica só no aparelho (`src/lib/movimento.ts`). |
| Privacidade | Aparecer no Ranking e na Busca (os mesmos interruptores das telas de Ranking e Busca). O desbloqueio de quem foi bloqueado no chat continua dentro do chat (botão "Bloqueados"). |
| Conta | Personagem e e-mail; **trocar a senha por e-mail** (só para conta com senha; conta do Google mostra "conectado com o Google"); **sair da conta**. |
| Termos, privacidade e reembolso | Links para `/termos`, `/privacidade` e `/reembolso` (o "Voltar" dessas páginas leva às Configurações). |
| Suporte | Link `mailto:` para o e-mail do suporte. |
| Excluir conta | LGPD. Pede o nome do personagem exatamente como é. Apaga personagem, progresso, nome reservado, mensagens do chat, sanções e o login; o jogador sai da guilda antes (a liderança passa adiante). Contas com papel no painel do Mestre não se excluem por aqui. |

## Regras da exclusão

- `POST /api/character/excluir-conta` com `{ confirmarNome }`; só apaga a conta de quem pediu (`src/server/contaPropria.ts`).
- **Compras com dinheiro real não são devolvidas** por excluir a conta (a tela avisa e manda pedir o reembolso antes pelo suporte). Os registros do pagamento ficam no Mercado Pago (obrigação fiscal deles). Se um pagamento chegar depois da exclusão, o aviso é recusado e fica no log (`mercadopago.pedido_desconhecido`) para reembolsar pelo painel.
- O log guarda só `conta.excluida_pelo_jogador` (sem nome nem e-mail).

## Pendências

- **Os textos de Termos de Uso, Política de Privacidade e Política de Reembolso ainda estão vazios** (as páginas mostram "em elaboração"): o texto jurídico deve vir de quem responde pelo projeto. Para publicar, preencha `src/content/termos.ts`, `src/content/privacidade.ts` e `src/content/reembolso.ts`.
- Exportar os próprios dados (portabilidade da LGPD) ainda não existe para o jogador (o Mestre exporta pelo painel).
- Fora desta entrega: notificações, idioma, tamanho do texto e modo daltônico.
