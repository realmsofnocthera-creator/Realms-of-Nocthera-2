#!/usr/bin/env node
// Balanço do XP do Grau 2 (níveis 31 a 60). SÓ LEITURA: imprime a proposta, não altera src/rules/xpTable.ts.
// Uso: node scripts/balanco-xp.mjs [--taxa=5.5] [--xpm=120]
//   --taxa  crescimento por nível (%) sobre o XP do nível anterior; o Grau 1 termina em 4.200 no nível 30.
//   --xpm   XP por minuto médio do jogador (para estimar minutos por nível). Sem ele, só mostra o XP.
import { readFileSync } from 'node:fs';

const arg = (nome, padrao) => {
  const a = process.argv.find((x) => x.startsWith(`--${nome}=`));
  return a ? Number(a.split('=')[1]) : padrao;
};
const taxa = arg('taxa', 5.5);
const xpm = arg('xpm', 0);

const fonte = readFileSync(new URL('../src/rules/xpTable.ts', import.meta.url), 'utf8');
const grau1 = Object.fromEntries([...fonte.matchAll(/^\s*(\d+):\s*([\d_]+),/gm)].map((m) => [Number(m[1]), Number(m[2].replace(/_/g, ''))]));
const total1 = Object.values(grau1).reduce((s, n) => s + n, 0);

let acumulado = total1;
const linhas = [];
let anterior = grau1[30];
for (let n = 31; n <= 60; n++) {
  const xp = Math.round((anterior * (1 + taxa / 100)) / 10) * 10;
  acumulado += xp;
  linhas.push({ nivel: n, xp, razao: (xp / anterior).toFixed(3), acumulado, minutos: xpm > 0 ? Math.round(xp / xpm) : '—' });
  anterior = xp;
}

console.log(`Grau 1: níveis 1 a 30 somam ${total1.toLocaleString('pt-BR')} XP (o nível 30 pede ${grau1[30]}).`);
console.log(`Proposta do Grau 2: +${taxa}% por nível${xpm > 0 ? `, ${xpm} XP/min` : ''}.\n`);
console.table(linhas);
const soma2 = linhas.reduce((s, l) => s + l.xp, 0);
console.log(`\nGrau 2 inteiro: ${soma2.toLocaleString('pt-BR')} XP (${(soma2 / total1).toFixed(1)}× o Grau 1).`);
