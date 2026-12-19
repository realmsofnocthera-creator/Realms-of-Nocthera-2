# Políticas legais (17/12/2026, rascunho a revisar)

Pedido do Yuri em 17/12/2026: escrever os Termos de Uso, a Política de Privacidade e a Política de Reembolso. Os três textos estão no jogo (`/termos`, `/privacidade`, `/reembolso`, em `src/content/`), escritos **a partir do que o jogo faz hoje**. **Não são parecer jurídico**: antes de abrir ao público, um advogado precisa revisar (principalmente os pontos da seção 3).

## 1. O que foi escrito

| Documento | Arquivo | Cobre |
| --- | --- | --- |
| Termos de Uso | `src/content/termos.ts` | quem somos, idade mínima (18), conta (uma por pessoa, sem venda de conta, exclusão), itens e moedas virtuais (licença de uso, sem valor fora do jogo), compras, conduta, punições, propriedade intelectual, limites de responsabilidade, mudanças, lei e foro |
| Política de Privacidade | `src/content/privacidade.ts` | controlador, dados coletados, finalidades e bases legais, compartilhamento (Google, Mercado Pago, outros jogadores), transferência internacional, retenção, direitos do titular (LGPD art. 18), crianças e adolescentes, segurança |
| Política de Reembolso | `src/content/reembolso.ts` | arrependimento de 7 dias (CDC art. 49), o que sai da conta no estorno, dívida de Diamantes, casos de reembolso a qualquer tempo, pagamento não entregue, contestação, prazos, exclusão da conta |

A página mostra "Atualizado em 17/12/2026" (`ATUALIZADO_EM`, em `src/content/identificacao.ts`). A versão gravada no aceite (`VERSAO_DOS_TERMOS`, `src/rules/termos.ts`) passou de `provisoria-1` para `2026-12-17`: **só quem cria a conta daqui para a frente aceita essa versão**; o jogo ainda não pede novo aceite de quem já tem conta (se quiser, é uma tela a fazer).

## 2. Identificação (preenchida em 17/12/2026)

Em `src/content/identificacao.ts`: **Yuri Ramos Leal, CPF 714.495.841-01, Goiânia, Goiás** (pessoa física, informados pelo Yuri). Aparecem nos três textos públicos. Atenção: **o CPF fica visível a qualquer visitante da página**. A lei do comércio eletrônico exige identificar o fornecedor, mas, se preferir, abra um MEI/CNPJ e troque aqui os campos (os três textos usam esses campos). O e-mail do encarregado de dados é `realmsofnocthera@gmail.com`.

## 3. O que decidi por conta própria (confirmar com o advogado e com o Yuri)

- **Uma conta por pessoa** e proibição de vender, comprar ou trocar conta e itens por dinheiro fora do jogo.
- **Idade mínima 18 anos** (decidido pelo Yuri em 17/12/2026; antes eram 16). O texto diz que o jogo é só para maiores, que conta de menor pode ser encerrada e que a compra de menor pode ser desfeita a pedido do responsável (reembolsável a qualquer tempo). Como o jogo é só para maiores, a maior parte das regras do ECA Digital (Lei 15.211/2025) sobre crianças e adolescentes deixa de ser o foco, mas o advogado deve confirmar se basta a **declaração da data de nascimento** ou se a lei exige verificação mais forte.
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

## 4.1. Leis citadas nos textos (adicionado em 17/12/2026)

| Lei | Onde entra |
| --- | --- |
| Código de Defesa do Consumidor (8.078/1990), arts. 18-20, 42 e 49 | arrependimento de 7 dias, vício, devolução em dobro |
| Decreto 7.962/2013 | identificação do fornecedor e atendimento eletrônico |
| Marco Civil da Internet (12.965/2014), arts. 13 e 15 | guarda de registros de acesso (6 meses) |
| LGPD (13.709/2018), arts. 7, 14, 18, 33, 34, 41 e 48 | bases legais, adolescentes, direitos, transferência internacional, encarregado, incidentes |
| ECA (8.069/1990) e ECA Digital (15.211/2025) | menores no ambiente digital |
| Lei de Direitos Autorais (9.610/1998) | conteúdo do jogo |
| Código Civil (10.406/2002), arts. 3 e 4 | compra de menor sem autorização |

Os Termos ganharam a seção **"Regras dos modos do jogo"** (Mercado e Leilão, chat, Correio, rankings e eventos, sorteios, códigos de presente, VIP e Passes) e a seção **"Leis que nos regem"**. Dado que o registro de acesso pelo Marco Civil (6 meses) é uma **obrigação de quem explora atividade econômica organizada**: confirme com o advogado se vale para pessoa física e se os logs do Cloud Logging cobrem isso.

## 5. O que ainda falta (fora dos textos)

- **Pedido de dados do jogador** (portabilidade): hoje é por e-mail e o Mestre exporta pelo painel; não há botão no jogo.
- **Novo aceite** dos Termos para quem já tem conta quando a versão mudar.
- **Probabilidades** dos sorteios na tela, se o advogado indicar.
- Link da Política de Reembolso na tela de login e na loja (hoje o login linka só Termos e Privacidade; as Configurações linkam os três).
