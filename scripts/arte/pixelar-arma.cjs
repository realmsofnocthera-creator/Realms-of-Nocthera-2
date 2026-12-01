// Pixelagem de uma arma gerada no ElevenLabs (arte provisória de 01/12/2026): tira o fundo, ajusta ao quadrado, reduz, limita as cores, limpa o contorno e sobe 2x para os 192x192 das armas.
// Uso: node scripts/arte/pixelar-arma.cjs <entrada.png> <saida-sem-extensao> [lado=96] [cores=28]
const P = require('../../.claude/skills/codixel/core/pixel.js');
const [, , entrada, saida, ladoArg, coresArg] = process.argv;
const LADO = Number(ladoArg || 96), CORES = Number(coresArg || 28);
let b = P.load(entrada);
b = P.removeBg(b, { tol: 26 });
b = P.trim(b, 0);
// as cores primeiro no tamanho cheio e só depois a redução (modo "cor mais comum"), para os detalhes finos (o punho, as penas) sobreviverem
const q = P.quantize(b, CORES, { dither: false });
b = q.buf;
// cabe num quadrado de LADO-2 (sobra 1 pixel para o contorno de cada lado), mantendo a proporção
const f = Math.min((LADO - 2) / b.w, (LADO - 2) / b.h);
b = P.resize(b, Math.max(1, Math.round(b.w * f)), Math.max(1, Math.round(b.h * f)), { mode: true });
b = P.cleanup(b, { tol: 20 });
b = P.smoothEdge(b);
b = P.outline(b, '#1a0f14');
// centraliza na tela de LADO x LADO
const tela = new P.Buf(LADO, LADO);
tela.sprite(b, Math.floor((LADO - b.w) / 2), Math.floor((LADO - b.h) / 2));
P.save(tela, saida + '-96.png');
P.save(tela.scaled(Math.round(192 / LADO)), saida + '-192.png');
console.log('ok', b.w + 'x' + b.h, 'cores', P.colorCount(tela).length, 'bordas', JSON.stringify(Object.fromEntries(Object.entries(P.edgeCheck(tela)).map(([k, v]) => [k, v.length]))));
