#!/usr/bin/env node
/**
 * Abre as telas da prévia em inglês e mostra o que apareceu sem tradução e o que passou da largura da tela.
 * Uma cena que começa com "/" é uma página do jogo ("/login").
 * Uso: node scripts/idiomas/auditar.cjs [--prints=<pasta>] [--celular=<largura>] [--clicar=<toques>] [cena ...]   (com o `npx next dev -p 3100` ligado)
 */
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const opcao = (n) => args.find((a) => a.startsWith(`--${n}=`))?.split('=')[1];
const prints = opcao('prints');
const largura = Number(opcao('celular') ?? 390);
const clicar = Number(opcao('clicar') ?? 0);
const PADRAO = ['hub?vip=3', 'livro?e=9', 'livro?e=12', 'bestiario', 'mochila', 'armaduras', 'ficha?pecas=5&arma=1', 'arma?pecas=5', 'minha-arma', 'minha-peca', 'arvore', 'runas', 'ferreiro',
  'gemas?aba=purificar', 'gemas?aba=gemas', 'gemas?aba=lapidar&gema=g1', 'resgate', 'perfil?aba=titulo', 'perfil?aba=avatar', 'configuracoes', 'configuracoes?excluir=1', 'temporada?quando=aberta', 'temporada?quando=oraculo',
  'dragoes?dragao=kaldrun&aba=cacar', 'dragoes?dragao=devorador-de-essencia&aba=forja', 'luta?monstro=besta-das-raizes', 'luta?monstro=dragao&dragao=kaldrun&e=9', 'chefe-mundial-luta',
  'eventos', 'eventos-crescimento?e=7&dia=3', 'eventos-seguir', 'eventos-recrutamento?recrutados=3', 'eventos-gastos?reais=50', 'eventos-escada', 'amigos?aba=amigos', 'amigos?aba=adicionar', 'chat', 'vip?nivel=5',
  'grau2?estado=faltam', 'grau2?estado=pronto', 'labirinto?estado=inicio', 'labirinto?estado=portas', 'labirinto?estado=altar', 'labirinto?estado=mercador', 'labirinto?estado=fim', 'provacoes?nivel=50', 'poco', 'torre-invertida',
  '/', '/login', 'historia?tela=continente', 'historia?tela=regiao', 'historia?tela=local', 'historia?tela=diario', 'historia?tela=cena', 'historia?tela=resumo', 'historia?tela=fim'];
const cenas = args.filter((a) => !a.startsWith('--'));
if (prints) fs.mkdirSync(prints, { recursive: true });

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: largura, height: 800 }, deviceScaleFactor: prints ? 2 : 1, locale: 'en-US' });
  await ctx.addInitScript(() => localStorage.setItem('nocthera:idioma', 'en'));
  const faltas = new Map(); // texto -> cenas em que apareceu
  const cortes = new Map();
  const juntar = (m, t, cena) => m.set(t, (m.get(t) ?? new Set()).add(cena));
  const ler = async (page, cena) => {
    const { faltam, cortados } = await page.evaluate(() => {
      const cortados = [];
      for (const el of document.querySelectorAll('button, a, h1, h2, h3, p, span, label')) {
        if (el.children.length || !el.textContent.trim() || el.clientWidth < 5) continue;
        if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflowX !== 'visible') cortados.push(el.textContent.trim());
      }
      return { faltam: [...(window.__semTraducao ?? [])], cortados };
    });
    for (const t of faltam) juntar(faltas, t, cena);
    for (const t of cortados) juntar(cortes, t, cena);
  };
  const auditar = async (cena) => {
    const page = await ctx.newPage();
    page.on('pageerror', (e) => console.log(`${cena} ERRO: ${e.message.split('\n')[0]}`));
    page.on('dialog', (d) => d.dismiss());
    try {
      await page.goto(`http://localhost:3100${cena.startsWith('/') ? cena : `/previa/${cena}`}`, { waitUntil: 'load', timeout: 180000 });
      await page.waitForFunction(() => document.documentElement.hasAttribute('data-traduzido'), null, { timeout: 60000 });
      await page.waitForTimeout(1000);
      await ler(page, cena);
      if (prints) await page.screenshot({ path: path.join(prints, `${cena.replace(/[?=&/]/g, '-')}.png`), fullPage: true });
      // toca nos botões que estão na tela, para ver as abas, as janelas e os detalhes que eles abrem
      for (let i = 0; i < clicar; i++) {
        const tocou = await page.evaluate((n) => {
          const b = [...document.querySelectorAll('button:not([disabled]), summary')][n];
          b?.click();
          return !!b;
        }, i);
        if (!tocou) break;
        await page.waitForTimeout(80);
      }
      if (clicar) await ler(page, cena);
    } catch (e) {
      console.log(`${cena} FALHOU: ${e.message.split('\n')[0]}`);
    }
    await page.close();
  };
  const fila = [...(cenas.length ? cenas : PADRAO)];
  await Promise.all(Array.from({ length: 4 }, async () => { while (fila.length) await auditar(fila.shift()); }));
  const mostrar = (titulo, m) => {
    console.log(`\n## ${titulo}: ${m.size}`);
    for (const [t, c] of m) console.log(`  ${t.slice(0, 200)}   [${[...c][0]}${c.size > 1 ? ` +${c.size - 1}` : ''}]`);
  };
  mostrar('Sem tradução (ou só em parte)', faltas);
  mostrar('Texto cortado', cortes);
  await browser.close();
})();
