#!/usr/bin/env node
/**
 * Tira print das telas do jogo com personagens de teste (sem login), para ver como as mudanças ficaram.
 * Uso: node scripts/previa/capturar.cjs <pasta de saída> [cena[?opcoes] ...]
 *   ex.: node scripts/previa/capturar.cjs /tmp/prints "livro?e=11" "grau2?estado=liberado"
 * Sobe o `next dev` na porta 3100 (ou usa o que já estiver rodando), abre cada cena num celular (450 x 800, 2x) e grava PNGs.
 * As cenas ficam em src/components/previa/Previa.tsx; a rota /previa só existe em desenvolvimento.
 */
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const PORTA = 3100;
const BASE = `http://localhost:${PORTA}`;
const [saida, ...cenas] = process.argv.slice(2);
if (!saida) { console.error('Uso: capturar.cjs <pasta> [cena ...]'); process.exit(1); }
fs.mkdirSync(saida, { recursive: true });
const PADRAO = ['livro?e=10', 'livro?e=11', 'bestiario', 'mochila', 'grau2?estado=faltam', 'grau2?estado=pronto', 'grau2?estado=liberado'];

async function no_ar() { try { return (await fetch(`${BASE}/previa/livro`)).status < 500; } catch { return false; } }

(async () => {
  let servidor = null;
  if (!(await no_ar())) {
    servidor = spawn('npx', ['next', 'dev', '-p', String(PORTA)], { cwd: path.join(__dirname, '..', '..'), env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' }, stdio: 'ignore' });
    for (let i = 0; i < 120 && !(await no_ar()); i++) await new Promise((r) => setTimeout(r, 1000));
  }
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 450, height: 800 }, deviceScaleFactor: 2 });
  for (const cena of cenas.length ? cenas : PADRAO) {
    const page = await ctx.newPage();
    const erros = [];
    page.on('pageerror', (e) => erros.push(e.message));
    await page.goto(`${BASE}/previa/${cena}`, { waitUntil: 'networkidle', timeout: 120000 });
    await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' }); // o indicador do Next.js em desenvolvimento
    await page.waitForTimeout(1500);
    const arquivo = path.join(saida, cena.replace(/[?=&]/g, '-') + '.png');
    await page.screenshot({ path: arquivo, fullPage: true });
    console.log(arquivo, erros.length ? `ERROS: ${erros.slice(0, 2).join(' | ')}` : 'ok');
    await page.close();
  }
  await browser.close();
  if (servidor) servidor.kill('SIGTERM');
})().catch((e) => { console.error(e); process.exit(1); });
