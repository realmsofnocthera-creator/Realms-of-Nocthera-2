# Políticas legais (17/12/2026, rascunho a revisar)

Pedido do Yuri em 17/12/2026: escrever os Termos de Uso, a Política de Privacidade e a Política de Reembolso. Os três textos estão no jogo (`/termos`, `/privacidade`, `/reembolso`, em `src/content/`), escritos **a partir do que o jogo faz hoje**. **Não são parecer jurídico**: antes de abrir ao público, um advogado precisa revisar (principalmente os pontos da seção 3).

## 1. O que foi escrito

| Documento | Arquivo | Cobre |
| --- | --- | --- |
| Termos de Uso | `src/content/termos.ts` | quem somos, idade mínima (16) e menores, conta (uma por pessoa, sem venda de conta, exclusão), itens e moedas virtuais (licença de uso, sem valor fora do jogo), compras, conduta, punições, propriedade intelectual, limites de responsabilidade, mudanças, lei e foro |
| Política de Privacidade | `src/content/privacidade.ts` | controlador, dados coletados, finalidades e bases legais, compartilhamento (Google, Mercado Pago, outros jogadores), transferência internacional, retenção, direitos do titular (LGPD art. 18), crianças e adolescentes, segurança |
| Política de Reembolso | `src/content/reembolso.ts` | arrependimento de 7 dias (CDC art. 49), o que sai da conta no estorno, dívida de Diamantes, casos de reembolso a qualquer tempo, pagamento não entregue, contestação, prazos, exclusão da conta |

A página mostra "Atualizado em 17/12/2026" (`ATUALIZADO_EM`, em `src/content/identificacao.ts`). A versão gravada no aceite (`VERSAO_DOS_TERMOS`, `src/rules/termos.ts`) passou de `provisoria-1` para `2026-12-17`: **só quem cria a conta daqui para a frente aceita essa versão**; o jogo ainda não pede novo aceite de quem já tem conta (se quiser, é uma tela a fazer).

## 2. O que o Yuri precisa preencher (não inventei)

Em `src/content/identificacao.ts`, campo `RESPONSAVEL`; hoje aparece "[a preencher]" nos textos:

1. **Nome completo ou razão social** de quem responde pelo jogo.
2. **CPF ou CNPJ**.
3. **Cidade e estado** (foro).
4. E-mail do encarregado pelos dados (hoje `realmsofnocthera@gmail.com`, o mesmo do suporte).

Sem isso, **não abra ao público**: os textos saem com o marcador.

## 3. O que decidi por conta própria (confirmar com o advogado e com o Yuri)

- **Uma conta por pessoa** e proibição de vender, comprar ou trocar conta e itens por dinheiro fora do jogo.
- **Menores:** jogo a partir de 16 anos (já era a regra do código); de 16 a 17 anos, só com conhecimento do responsável, e compra paga de menor sem autorização é **reembolsável a qualquer tempo**. A lei do ECA Digital (Lei 15.211/2025) pode pedir mais (verificação de idade, consentimento do responsável, regras de loja e de caixas de recompensa): **pergunte ao advogado**.
- **Arrependimento de 7 dias** vale para todos os itens virtuais, mesmo já usados. É a leitura mais segura do CDC (art. 49); depois dos 7 dias só reembolsamos duplicidade, não entrega, cobrança sem autorização e compra de menor. Compras gastas viram **dívida de Diamantes** (é o que o estorno já faz hoje).
- **Prazo de resposta** do reembolso: 5 dias úteis; dos pedidos de privacidade: 15 dias (prazo da LGPD).
- **Dados:** a política diz que **não usamos cookies de publicidade nem análise de terceiros** (conferido no código: não há), que os servidores ficam em `us-central1` (EUA) e que as **cópias de segurança duram 14 dias** (script `configurar-backup-firestore.sh`). Se algo disso mudar, atualize o texto.
- **Bases legais** (execução de contrato, legítimo interesse, obrigação legal): escolha minha; o advogado confirma.
- **Foro:** do domicílio do consumidor (CDC); a cidade do Yuri só vale para quem não é consumidor.
- **Chaves e caixas:** o jogo tem sorteios (gemas, drops). Os textos **não** citam probabilidades; a regra do ECA Digital sobre caixas de recompensa pode exigir isso. Perguntar ao advogado.

## 4. Inventário dos dados (de onde saiu a política)

| Dado | Onde fica | Observação |
| --- | --- | --- |
| E-mail, senha (hash), login Google | Firebase Authentication (Google) | a senha nunca passa pelo nosso código |
| Data de nascimento | não é guardada | só confere a idade mínima |
| Aceite dos termos | personagem (`aceiteLegal`: versão e data) | |
| Personagem, progresso, itens, moedas, transações, combates, chat, correio, guilda, Mercado | Firestore | o chat e o personagem são apagados na exclusão da conta |
| Pedidos e pagamentos | Firestore + Mercado Pago | ao Mercado Pago vão só nome do produto, valor e referência; nenhum dado pessoal |
| Marca da rede (hash curto do IP) | Firestore, 24 horas | limita contas novas por rede; não volta ao IP |
| Logs técnicos | Cloud Logging | expiram pela retenção do projeto |
| Sanções, fila de revisão, log administrativo | Firestore | sanções saem na exclusão da conta |
| Preferências de som e movimento, sessão | no navegador | nada vai ao servidor |

## 5. O que ainda falta (fora dos textos)

- **Pedido de dados do jogador** (portabilidade): hoje é por e-mail e o Mestre exporta pelo painel; não há botão no jogo.
- **Novo aceite** dos Termos para quem já tem conta quando a versão mudar.
- **Probabilidades** dos sorteios na tela, se o advogado indicar.
- Link da Política de Reembolso na tela de login e na loja (hoje o login linka só Termos e Privacidade; as Configurações linkam os três).
