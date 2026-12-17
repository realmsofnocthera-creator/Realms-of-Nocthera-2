# Temporada (17/12/2026)

Decisão do Yuri: a Temporada tem **duas mecânicas**.

1. **Temporada**: todo o conteúdo do período (minigames, modos novos, lojas e o que vier).
2. **Passe de temporada**: como nos outros jogos, **60 níveis, versão Free e Premium**. Vem depois.

Começamos pela Temporada, pelo Hub.

## O que já está no jogo

- **Botão no Hub**, embaixo do botão "Eventos" (`src/components/hud/BotaoTemporada.tsx`, ligado em `HudMenu.tsx`). A arte é do Yuri (zip `convergencia_draconica_botao`): 12 quadros de 100 ms em `src/assets/images/temporada/botao-folha.webp`; a animação anda a folha em passos (`globals.css`, `.botao-temporada-folha`). Com **Reduzir movimento** (Configurações) ou o pedido do aparelho, fica o 1º quadro. Leva a `/temporada`. O botão antigo passou a se chamar só "Eventos" (continua travado).
- **Tela `/temporada`** (`src/components/temporada/TemporadaScreen.tsx`): faixa com a arte, o número e o prazo ("Datas em breve" enquanto não há datas) e as quatro partes (Minigames, Modos da temporada, Loja da temporada, Passe de temporada), todas travadas com "Em breve". Prévia: `/previa/temporada`.
- **Definição** em `src/rules/temporada.ts`: `TEMPORADA_ATUAL` (id `convergencia-draconica`, nº 1, **Convergência Dracônica**, sem datas), `temporadaAberta` e `diasParaOFimDaTemporada`.

## Decisões em aberto (propostas, a confirmar)

- **Datas** da temporada e **duração** (Diablo IV usa 2 a 3 meses).
- O que cada parte contém: quais minigames, quais modos, o que vende a loja e com que moeda (moeda da temporada?).
- O que acontece no **fim** (o que some, o que fica, o que vira recompensa).
- Quem pode entrar (nível mínimo?) e se o botão some entre temporadas.
- O Passe de temporada (60 níveis, Free e Premium) é a próxima etapa; o Premium vai pela Loja paga (Mercado Pago).
- A arte do zip traz os dois dragões separados (Kaldrun e "Devorador", pelos nomes dos arquivos): se "Devorador" for o nome do dragão demoníaco, me diga para registrar.
