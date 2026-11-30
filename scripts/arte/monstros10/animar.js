#!/usr/bin/env node
/**
 * Pixela e anima os 4 monstros 10★ (Grau II) a partir dos recortes das referências (segmentar.py).
 * Segue a skill `codixel`: anima a imagem em tamanho grande, quantiza o primeiro quadro, usa a MESMA paleta nos outros
 * e só então reduz cada quadro para pixel art (resize com `mode: true`).
 *
 * Uso: node scripts/arte/monstros10/animar.js <pasta com os recortes> <pasta de saída> [id ...] [--final]
 * Sem `--final` grava só o PREVIEW (folhas de quadros e GIFs). Com `--final` grava também os quadros prontos para o jogo.
 * Arte PROVISÓRIA: o Yuri troca pela final.
 */
const fs = require('fs');
const path = require('path');
const P = require(path.join(__dirname, '../../../.claude/skills/codixel/core/pixel.js'));

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const FINAL = process.argv.includes('--final');
const [ENTRADA, SAIDA, ...SO] = args;
fs.mkdirSync(SAIDA, { recursive: true });

// ---------- movimento ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const T = (t) => Math.PI * 2 * t;

/** Quanto do golpe cada quadro do ataque está (negativo = recuar para pegar impulso). 16 quadros. */
const ATAQUE = [0, -0.12, -0.25, -0.36, -0.36, 0.4, 1, 1, 0.86, 0.62, 0.46, 0.32, 0.2, 0.12, 0.05, 0];
const ATAQUE_MS = [90, 90, 100, 120, 120, 40, 40, 90, 70, 70, 70, 80, 80, 80, 80, 100];
const IMPACTO_MS = ATAQUE_MS.slice(0, 6).reduce((s, n) => s + n, 0); // o golpe acerta quando o quadro 6 começa
const IDLE_QUADROS = 8;
const IDLE_MS = 120;

/** Cada monstro: o tamanho do quadro e da arte (em pixels do jogo), e os campos de deslocamento (frações da imagem). */
const MONSTROS = {
  nythralis: {
    quadro: [372, 144], arte: [300, 115], margem: { esq: 64, dir: 8, base: 6 }, cores: 28,
    // a cabeça e o pescoço (à esquerda) mexem mais; o corpo emplumado ondula
    peso: (x) => Math.pow(clamp(1 - x / 0.55), 1.6),
    idle: (x, y, t, w) => [0.004 * Math.sin(T(t)) * w, 0.016 * Math.sin(T(t)) * w + 0.007 * Math.sin(T(x * 2.6 - t)) * suave((x - 0.25) / 0.25) * (1 - w)],
    golpe: (x, y, a, w) => [-0.17 * a * w, 0.075 * a * w - 0.012 * a * Math.abs(a) * w],
  },
  umbrakhaan: {
    quadro: [172, 144], arte: [136, 130], margem: { esq: 28, dir: 6, base: 6 }, cores: 26,
    peso: (x, y) => Math.pow(1 - y, 0.9),
    idle: (x, y, t, w) => [0.013 * Math.sin(T(y * 2.1 - t)) * (1 - 0.4 * y) + 0.02 * Math.sin(T(t) + x * 6) * Math.max(0, 0.45 - y) * 2, 0.011 * Math.sin(T(x * 2.7 + t))],
    golpe: (x, y, a, w) => [-0.12 * a * w + 0.085 * a * (x - 0.5), 0.05 * a * w + 0.012 * a * Math.sin(T(x * 3))],
  },
  morthalak: {
    quadro: [236, 144], arte: [178, 120], margem: { esq: 46, dir: 6, base: 6 }, cores: 26,
    // a cabeça (esquerda) mexe mais; o arco do corpo, menos
    peso: (x) => Math.pow(suave(1 - (x - 0.1) / 0.75), 1.3),
    idle: (x, y, t, w) => [0.005 * Math.sin(T(t)) * w, 0.014 * Math.sin(T(t)) * w + (y > 0.5 && x < 0.55 ? 0.008 * Math.sin(T(t) + 1.2) * w : 0)],
    golpe: (x, y, a, w) => [-0.2 * a * w, 0.09 * a * w - (y > 0.52 && x < 0.55 && a > 0 ? 0.06 * a * w : 0)],
  },
  gravoskar: {
    quadro: [176, 144], arte: [106, 140], margem: { esq: 40, dir: 14, base: 4 }, cores: 34,
    // o alto (cabeça e ombros) balança mais que a base; o braço de baixo à direita faz a pancada
    peso: (x, y) => Math.pow(1 - y, 1.3),
    idle: (x, y, t, w) => [0.013 * Math.sin(T(t)) * w, 0.006 * Math.sin(T(t) + 1.4) * w + 0.01 * Math.sin(T(t) + 1) * suave((y - 0.5) / 0.2) * suave((x - 0.35) / 0.2)],
    golpe: (x, y, a, w) => {
      const braco = suave((y - 0.5) / 0.2) * suave((x - 0.3) / 0.25);
      return [-0.1 * a * w - 0.15 * a * braco, 0.05 * a * w + 0.02 * a - (a < 0 ? 0.08 * a * braco : -0.05 * a * braco)];
    },
  },
};

// ---------- imagem ----------
function deformar(src, cw, ch, ox, oy, campo) {
  const out = new P.Buf(cw, ch);
  for (let Y = 0; Y < ch; Y++) {
    for (let X = 0; X < cw; X++) {
      const x = X - ox, y = Y - oy;
      const [dx, dy] = campo(x / src.w, y / src.h);
      const sx = Math.round(x - dx * src.w), sy = Math.round(y - dy * src.h);
      if (sx < 0 || sy < 0 || sx >= src.w || sy >= src.h) continue;
      const c = src.px[sy * src.w + sx];
      if (c >>> 24) out.px[Y * cw + X] = c;
    }
  }
  return out;
}

function quadros(id, cfg, src) {
  const [fw, fh] = cfg.quadro;
  const k = cfg.arte[1] / src.h;                           // pixels do jogo por pixel da imagem
  const cw = Math.round(fw / k), ch = Math.round(fh / k);
  const ox = Math.round(cw - src.w - cfg.margem.dir / k), oy = Math.round(ch - src.h - cfg.margem.base / k);
  const fazer = (campo) => deformar(src, cw, ch, ox, oy, campo);
  const idle = [], ataque = [];
  for (let i = 0; i < IDLE_QUADROS; i++) {
    const t = i / IDLE_QUADROS;
    idle.push(fazer((x, y) => cfg.idle(x, y, t, cfg.peso(x, y))));
  }
  for (const a of ATAQUE) ataque.push(fazer((x, y) => cfg.golpe(x, y, a, cfg.peso(x, y))));
  return { idle, ataque, k, fw, fh };
}

/** Quantiza o 1º quadro em tamanho grande, usa a mesma paleta nos outros e reduz cada um com `mode: true`. */
function pixelar(lista, cfg, fw, fh) {
  const { palette } = P.quantize(lista[0], cfg.cores);
  return lista.map((q) => {
    const { buf } = P.quantize(q, cfg.cores, { palette });
    let p = P.resize(buf, fw, fh, { mode: true });
    p = P.cleanup(p, { tol: 20 });
    return P.smoothEdge(p);
  });
}

function fundoEscuro(buf) {
  const b = new P.Buf(buf.w, buf.h);
  b.clear([28, 36, 51]);
  b.sprite ? b.sprite(buf, 0, 0) : buf.px.forEach((c, i) => { if (c >>> 24) b.px[i] = c; });
  return b;
}

for (const id of Object.keys(MONSTROS)) {
  if (SO.length && !SO.includes(id)) continue;
  const cfg = MONSTROS[id];
  const src = P.trim(P.load(path.join(ENTRADA, id + '.png')));
  console.log(`${id}: recorte ${src.w}x${src.h}, quadro ${cfg.quadro.join('x')}`);
  const g = quadros(id, cfg, src);
  const idle = pixelar(g.idle, cfg, g.fw, g.fh);
  const ataque = pixelar(g.ataque, cfg, g.fw, g.fh);

  const s = 3;
  // folha-resumo: o parado em 4 pontos e o ataque nos quadros que contam
  const resumo = [...[0, 2, 4, 6].map((i) => ({ buf: idle[i], label: 'I' + i })), ...[0, 3, 5, 6, 7, 9, 12, 15].map((i) => ({ buf: ataque[i], label: 'A' + i }))];
  P.save(P.sheet(resumo, { cols: 4, scale: 2, gap: 4 }), path.join(SAIDA, `${id}-resumo.png`));
  P.save(P.sheet(idle.map((b, i) => ({ buf: b, label: 'I' + i })), { cols: 4, scale: s, gap: 4 }), path.join(SAIDA, `${id}-idle-quadros.png`));
  P.save(P.sheet(ataque.map((b, i) => ({ buf: b, label: 'A' + i })), { cols: 4, scale: 2, gap: 4 }), path.join(SAIDA, `${id}-ataque-quadros.png`));
  fs.writeFileSync(path.join(SAIDA, `${id}-idle.gif`), P.gif(idle.map(fundoEscuro), { delay: IDLE_MS, scale: 3 }));
  fs.writeFileSync(path.join(SAIDA, `${id}-ataque.gif`), P.gif(ataque.map(fundoEscuro), { delay: ATAQUE_MS, scale: 3 }));
  console.log(`  cores no 1º quadro: ${P.colorCount(idle[0]).length}`);

  if (FINAL) {
    const pasta = path.join(SAIDA, 'final', id);
    fs.mkdirSync(path.join(pasta, 'idle'), { recursive: true });
    fs.mkdirSync(path.join(pasta, 'ataque'), { recursive: true });
    idle.forEach((b, i) => P.save(b, path.join(pasta, 'idle', `idle_${i}.png`)));
    ataque.forEach((b, i) => P.save(b, path.join(pasta, 'ataque', `ataque_${i}.png`)));
    fs.writeFileSync(path.join(pasta, 'tempos.json'), JSON.stringify({
      quadro: [g.fw, g.fh], idle: { quadros: idle.length, ms: idle.map(() => IDLE_MS) }, ataque: { quadros: ataque.length, ms: ATAQUE_MS, impacto: IMPACTO_MS },
    }, null, 1));
  }
}
