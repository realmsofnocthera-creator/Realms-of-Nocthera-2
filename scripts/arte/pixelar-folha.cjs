// Divide uma folha de 6 armas (3 colunas x 2 linhas, gerada no ElevenLabs) e pixela cada uma (arte provisória de 01/12/2026).
// Ordem das células: espadaGrande, katana, lanca (em cima) e espadaEscudo, grimorio, cajado (embaixo).
// Uso: node scripts/arte/pixelar-folha.cjs <folha.png> <pasta-de-saida> <prefixo> [cores=28]
const fs = require('fs');
const { pixelarArma, P } = require('./pixelar-arma.cjs');
const [, , entrada, pasta, prefixo, coresArg] = process.argv;
const CATEGORIAS = ['espadaGrande', 'katana', 'lanca', 'espadaEscudo', 'grimorio', 'cajado'];
fs.mkdirSync(pasta, { recursive: true });
const folha = P.load(entrada);
const cw = Math.floor(folha.w / 3), ch = Math.floor(folha.h / 2);
CATEGORIAS.forEach((cat, i) => {
  const celula = P.crop(folha, (i % 3) * cw, Math.floor(i / 3) * ch, cw, ch);
  const tela = pixelarArma(celula, 96, Number(coresArg || 28), Number(process.env.TOL || 14));
  P.save(tela, `${pasta}/${prefixo}-${cat}-96.png`);
  P.save(tela.scaled(2), `${pasta}/${prefixo}-${cat}-192.png`);
  console.log(cat, 'cores', P.colorCount(tela).length);
});
