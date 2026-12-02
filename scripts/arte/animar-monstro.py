#!/usr/bin/env python3
"""Anima por CÓDIGO, quadro a quadro, os monstros do Grau II (10★ a 12★) a partir do retrato parado (arte provisória de 02/12/2026; sem IA de vídeo).
Faz as folhas `<id>-idle.webp` (respiração e brilho pulsando, em loop) e `<id>-ataque.webp` (recuo, investida para a ESQUERDA, flash no impacto e volta)
em public/images/cacada/monstros/ e acrescenta/atualiza a entrada no `src/assets/monstrosManifesto.json` (o jogo espelha a arte, que olha para a esquerda).
Uso: python3 scripts/arte/animar-monstro.py <estrela> id1 id2 ..."""
import json, math, os, sys
import numpy as np
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SAIDA = f'{RAIZ}/public/images/cacada/monstros'
MANIFESTO = f'{RAIZ}/src/assets/monstrosManifesto.json'
LIMITE = 330 * 1024
PAD, TOPO = 26, 14

def suave(t): return t * t * (3 - 2 * t)

def interpolar(chaves, i):
    """chaves: [(quadro, {param: valor})] ordenadas; interpola com suavização entre as duas vizinhas."""
    for (a, pa), (b, pb) in zip(chaves, chaves[1:]):
        if a <= i <= b:
            t = suave((i - a) / (b - a)) if b > a else 1
            return {k: pa[k] + (pb[k] - pa[k]) * t for k in pa}
    return dict(chaves[-1][1])

def quadro(src, w, h, W, H, p, glow, fase_brilho, glow_fase):
    """Desenha um quadro: escala (sx, sy) e giro (rot, graus) em torno do pé, deslocamento (dx, dy), flash (0..1) e pulso do brilho."""
    px0, py0 = PAD + w / 2, H - 1               # o pé no quadro
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
    X, Y = xs - px0 - p['dx'], ys - py0 - p['dy']
    c, s = math.cos(math.radians(-p['rot'])), math.sin(math.radians(-p['rot']))
    Xr, Yr = (X * c - Y * s) / p['sx'], (X * s + Y * c) / p['sy']
    sx = np.rint(Xr + w / 2).astype(int); sy = np.rint(Yr + h - 1).astype(int)
    dentro = (sx >= 0) & (sx < w) & (sy >= 0) & (sy < h)
    out = np.zeros((H, W, 4), dtype=np.float32)
    cx, cy = np.clip(sx, 0, w - 1), np.clip(sy, 0, h - 1)
    amostra = src[cy, cx].astype(np.float32)
    amostra[~dentro] = 0
    gl = glow[cy, cx] * dentro
    k = p.get('pulso', 0) * (0.5 + 0.5 * np.sin(fase_brilho + glow_fase[cy, cx])) * gl
    rgb = amostra[..., :3]
    rgb = rgb * (1 + 0.55 * k[..., None]) + 30 * k[..., None]
    f = p.get('flash', 0)
    if f: rgb = rgb * (1 - f) + np.array([255, 235, 200], dtype=np.float32) * f
    out[..., :3] = np.clip(rgb, 0, 255); out[..., 3] = amostra[..., 3]
    return out.astype(np.uint8)

def salvar(quadros, arq):
    W, H = quadros[0].size
    folha = Image.new('RGBA', (W * len(quadros), H), (0, 0, 0, 0))
    for i, q in enumerate(quadros): folha.paste(q, (i * W, 0))
    for qual in (None, 95, 90, 85, 80, 70, 60, 50):
        if qual is None: folha.save(arq, 'WEBP', lossless=True, quality=100, method=6)
        else: folha.save(arq, 'WEBP', quality=qual, alpha_quality=100, method=6)
        if os.path.getsize(arq) <= LIMITE: break

estrela, ids = int(sys.argv[1]), sys.argv[2:]
manifesto = json.load(open(MANIFESTO))
for id_ in ids:
    im = Image.open(f'{RAIZ}/public/images/cacada/retratos/{id_}.webp').convert('RGBA')
    src = np.asarray(im); h, w = src.shape[:2]
    W, H = w + 2 * PAD, h + TOPO
    # o que brilha: pixels bem saturados e claros (chamas, olhos, raios, runas)
    rgb = src[..., :3].astype(np.float32) / 255; mx, mn = rgb.max(-1), rgb.min(-1)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    glow = ((sat > 0.45) & (mx > 0.72) & (src[..., 3] > 0)).astype(np.float32)
    rng = np.random.default_rng(abs(hash(id_)) % 10000)
    glow_fase = np.asarray(Image.fromarray((rng.random((h // 6 + 2, w // 6 + 2)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC), dtype=np.float32) / 255 * 2 * math.pi

    base = dict(dx=0, dy=0, sx=1, sy=1, rot=0, flash=0, pulso=0)
    # PARADO: 24 quadros de 80 ms (1,9 s), respiração e brilho
    idle, N = [], 24
    for i in range(N):
        a = 2 * math.pi * i / N
        p = dict(base, sy=1 + 0.024 * math.sin(a), sx=1 - 0.010 * math.sin(a), rot=0.7 * math.sin(a + 1.2), pulso=0.8)
        idle.append(Image.fromarray(quadro(src, w, h, W, H, p, glow, a * 2, glow_fase)))
    # ATAQUE: 20 quadros; recuo (0-6), investida (7-9), impacto (9), segura (10-12), volta (13-19)
    def K(dx, sx, sy, rot, flash=0, pulso=0): return dict(dx=dx, dy=0, sx=sx, sy=sy, rot=rot, flash=flash, pulso=pulso)
    chaves = [(0, K(0, 1, 1, 0)), (6, K(11, 1.05, 0.93, 3.5, 0, 0.6)), (7, K(11, 1.05, 0.93, 3.5, 0, 0.8)), (9, K(-26, 0.97, 1.08, -4.5, 0.0, 1.0)),
              (10, K(-28, 0.97, 1.08, -5, 0.45, 1.0)), (12, K(-24, 0.98, 1.06, -4, 0.15, 0.8)), (19, K(0, 1, 1, 0, 0, 0))]
    ms = [70] * 7 + [25, 25, 45, 80, 70, 70, 70, 60, 60, 60, 60, 60, 60]
    ata = [Image.fromarray(quadro(src, w, h, W, H, interpolar(chaves, i), glow, i * 0.6, glow_fase)) for i in range(20)]
    impacto = sum(ms[:10])
    salvar(idle, f'{SAIDA}/{id_}-idle.webp'); salvar(ata, f'{SAIDA}/{id_}-ataque.webp')
    manifesto[id_] = {'estrela': estrela,
                      'idle': {'quadros': 24, 'largura': W, 'altura': H, 'ms': [80] * 24},
                      'ataque': {'quadros': 20, 'largura': W, 'altura': H, 'ms': ms, 'impacto': impacto}}
    print(id_, f'{W}x{H}', os.path.getsize(f'{SAIDA}/{id_}-idle.webp') // 1024, 'KB idle', os.path.getsize(f'{SAIDA}/{id_}-ataque.webp') // 1024, 'KB ataque')
json.dump(manifesto, open(MANIFESTO, 'w'), indent=1, ensure_ascii=False)
