/**
 * Lotes de tradução. `node lote.cjs separar <area> <pasta>` grava os textos sem tradução em arquivos (um texto por linha, "#N" a cada 10);
 * `node lote.cjs juntar <area> <pasta>` lê os .en (mesmas linhas; "=" deixa igual, "-" ignora) e acrescenta ao dicionário, conferindo as lacunas.
 */
const fs = require('fs');
const path = require('path');
const { extrair, dicionario, RAIZ } = require('./textos.cjs');
const [, , acao, area, pasta] = process.argv;
const LIMITE = 27000;
const lacunas = (s) => [...new Set(s.match(/\{[\w:]+\}/g) ?? [])].sort().join();
const ignoradosEm = path.join(RAIZ, 'src/idiomas/en/ignorados.json');
const ignorados = new Set(JSON.parse(fs.existsSync(ignoradosEm) ? fs.readFileSync(ignoradosEm, 'utf8') : '[]'));

if (acao === 'separar') {
  fs.mkdirSync(pasta, { recursive: true });
  const tem = { ...dicionario('interface'), ...dicionario('catalogos'), ...dicionario('historia') };
  const vistos = new Set([...Object.keys(tem), ...ignorados]);
  let lote = [], tamanho = 0, n = 1;
  const gravar = () => { if (lote.length) fs.writeFileSync(path.join(pasta, `${area}-${String(n++).padStart(2, '0')}.pt`), lote.join('\n')); lote = []; tamanho = 0; };
  for (const [arquivo, textos] of Object.entries(extrair()[area])) {
    for (const t of textos) {
      if (vistos.has(t)) continue;
      vistos.add(t);
      if (tamanho + t.length > LIMITE) gravar();
      lote.push(t); tamanho += t.length + 1;
    }
  }
  gravar();
  console.log(`${n - 1} lotes`);
} else {
  const d = dicionario(area);
  let erros = 0;
  for (const f of fs.readdirSync(pasta).filter((x) => x.startsWith(`${area}-`) && x.endsWith('.en'))) {
    const pt = fs.readFileSync(path.join(pasta, f.replace('.en', '.pt')), 'utf8').split('\n');
    const en = [];
    for (const l of fs.readFileSync(path.join(pasta, f), 'utf8').replace(/\n+$/, '').split('\n')) {
      const m = /^#(\d+)$/.exec(l);
      if (m) { if (en.length !== Number(m[1])) { console.log(`${f}: #${m[1]} chegou na linha ${en.length}`); erros++; while (en.length < Number(m[1])) en.push('?'); en.length = Number(m[1]); } } else en.push(l);
    }
    if (en.length !== pt.length) { console.log(`${f}: ${pt.length} textos, ${en.length} traduções`); erros++; }
    pt.forEach((k, i) => {
      const v = (en[i] ?? '?').trim();
      if (v === '-') { ignorados.add(k); return; }
      if (!v || v === '?') return;
      const t = v === '=' ? k : v;
      if (lacunas(t) !== lacunas(k)) { console.log(`${f}:${i} lacunas\n  ${k}\n  ${t}`); erros++; return; }
      d[k] = t;
    });
  }
  fs.writeFileSync(path.join(RAIZ, 'src/idiomas/en', `${area}.json`), JSON.stringify(d, null, 1) + '\n');
  fs.writeFileSync(ignoradosEm, JSON.stringify([...ignorados], null, 1) + '\n');
  console.log(`${area}: ${Object.keys(d).length} traduções, ${erros} erros`);
}
