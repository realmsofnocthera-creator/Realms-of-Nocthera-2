# Ferramentas da narrativa

| Arquivo | Uso |
|---|---|
| `gerar_arvores.py` | `python3 scripts/narrativa/gerar_arvores.py` regera `docs/narrativa/arvore_missoes_secundarias.html` e o bloco de ecos de `arvore_narrativa_nocthera.html` a partir dos `docs/narrativa/SEC_*.md`. |
| `verificar_arvores.cjs` | `node scripts/narrativa/verificar_arvores.cjs` abre as duas árvores sem tela e falha se houver erro de carga, nó solto ou eco desligado. Precisa do Playwright (`npx -y playwright@1 install chromium`), que não é dependência do projeto. |
| `desbloqueio.py` | O capítulo em que cada missão secundária abre e o último em que fica disponível. É a fonte de `src/rules/narrativa/secundarias.ts` (ver `docs/implementacao/PLANO_DA_LORE.md`). |
| `plano_missoes.json` | A lista aprovada das 60 missões (título, janela, local, gancho), usada para as missões ainda sem documento. |

Os anexos `docs/implementacao/ANEXO_A_CAPITULOS.md` e `ANEXO_B_SECUNDARIAS.md` saem das árvores e desses arquivos.
