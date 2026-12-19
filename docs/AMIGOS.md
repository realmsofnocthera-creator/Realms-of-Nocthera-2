# Amigos

**19/12/2026 · proposta a confirmar.** Pedido do Yuri: adicionar amigos, com o botão no Hub perto das Configurações; até 50 amigos; chamar o amigo direto para a guilda, para o Teste de Equipe e para o que mais vier.

## O que já está no jogo

- **Botão no Hub**, ao lado do Correio e das Configurações (ícone novo, feito por código, provisório). Um pontinho aparece quando há pedido de amizade esperando.
- **Tela `/amigos`** com três abas:
  - **Amigos (n/50):** a lista, com avatar, classe, nível e guilda. Em cada amigo: *Perfil*, *Chamar para a guilda*, *Chamar para o Teste de Equipe* e *Remover* (com confirmação).
  - **Pedidos:** os recebidos (Aceitar / Recusar), os enviados (Cancelar pedido) e a chave "Receber pedidos de amizade".
  - **Adicionar:** busca pelo começo do nome (a mesma Busca do jogo, que respeita quem se escondeu) e "Mandar pedido" pelo nome inteiro, que funciona até para quem se escondeu da Busca.
- **A amizade é dos dois lados:** um pede, o outro aceita. Se os dois pedem um ao outro, vira amizade na hora.
- **Chamar para a guilda / Teste de Equipe** usa os convites que já existem (`/api/guilda` e `/api/teste-equipe`, ação `convidar`). Nada mudou nessas regras: só Líder e Oficiais chamam para a guilda, só o líder da party chama para o Teste de Equipe, e o amigo precisa estar sem guilda / ter o nível 25. A tela só deixa o botão ativo quando faz sentido, e o servidor confere de novo.

## Números (proposta, a confirmar)

| Item | Valor |
| --- | --- |
| Amigos por jogador | 50 (decidido pelo Yuri) |
| Pedidos enviados esperando resposta | 20 |
| Pedidos recebidos esperando resposta | 30 |
| Validade de um pedido sem resposta | 30 dias |

Os limites de pedidos existem para ninguém encher a lista dos outros de pedidos (spam); sem a validade, eles travariam para sempre.

## Como funciona por dentro

- Regras puras em `src/rules/amigos.ts`; transações em `src/server/amigos.ts`; rota em `src/app/api/amigos/route.ts` (GET: a tela, ou `?resumo=1` para o pontinho do Hub; POST: `pedir`, `aceitar`, `recusar`, `cancelar`, `remover`, `receberPedidos`).
- A lista fica no documento `amigos/{uid}`, **só do servidor**. Ela não vai no personagem, porque o personagem inteiro vai para o navegador e carregaria os identificadores de outros jogadores. A tela só recebe nomes.
- Toda ação mexe nos dois documentos numa transação só.
- Quem excluiu a conta some das listas na próxima leitura.

## Correção de privacidade (LGPD)

Ao escrever isto vi que a exclusão da própria conta **não apagava o estado do Modo História** (`historias/{uid}`). Agora apaga, junto com `amigos/{uid}`.

## Ideias (não feitas, para o Yuri decidir)

1. **Indicador de online / visto por último.** Não existe hoje nenhum registro de presença no jogo; fazer exige gravar um sinal de vida do jogador de tempos em tempos (custo de gravações no Firestore). Fica para depois, se o Yuri quiser.
2. **Mais convites a partir da lista:** chamar o amigo para a Batalha Sangrenta, Torre e outros modos cooperativos quando existirem.
3. **Mensagem direta entre amigos** (hoje só há o chat da guilda e o geral).
4. **Bloquear jogador** (hoje só dá para recusar, remover ou parar de receber pedidos).
5. Presente entre amigos e bônus de amizade (por exemplo, um pequeno bônus por ter amigos na mesma guilda).
